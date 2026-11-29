-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0091 al de la 0090 (D-272)
--
-- NO es una migración: vive fuera de `supabase/migrations/` para que la CLI no la
-- aplique nunca sola. Se ejecuta a mano. La 0091 es SOLO LOCAL —el portal del
-- comprador no existe en producción—, así que esto es para una base local o de QA.
--
-- QUÉ CONSERVA: solicitudes, líneas, compras, boletas, pagos, clientes y la
-- bitácora. Ninguna venta ni abono cambia.
--
-- QUÉ SE PIERDE, a sabiendas: las declaraciones de pago (`buyer_payment_reports`),
-- cuándo se declaró cada una y quién canceló cada compra. Las líneas canceladas
-- por el comprador quedan como «devueltas», que es lo que son.
--
-- LAS BOLETAS PROTEGIDAS: una compra con el pago declarado tiene sus apartados sin
-- vencimiento. El esquema de la 0090 no sabe de eso, así que aquí se cierran como
-- VENCIDOS y la boleta vuelve al catálogo. Si alguna de esas compras tiene un pago
-- real, el vendedor debe atenderla ANTES de ejecutar esto: el script se niega si
-- queda alguna, salvo que se ponga `rifas.recovery_force = 'on'` en la sesión.
--
-- Se ejecuta entero o nada (una transacción). Después hay que volver al código
-- anterior a P01 y borrar la fila `0091` de `supabase_migrations.schema_migrations`,
-- que este script también hace.
-- =============================================================================
begin;

do $recuperacion$
declare
  v_protected integer;
begin
  select count(*) into v_protected
    from buyer_requests r
   where r.payment_declared_at is not null
     and r.assigned_count + r.returned_count < r.line_count;

  if v_protected > 0 and coalesce(current_setting('rifas.recovery_force', true), '') <> 'on' then
    raise exception
      'Hay % compras con el pago declarado sin atender. Atiéndelas antes, o ejecuta «set rifas.recovery_force = ''on''» en esta sesión para cerrar sus apartados como vencidos.',
      v_protected;
  end if;
end
$recuperacion$;

-- 1. El cron.
select cron.unschedule('buyer-payment-reviews-due')
 where exists (select 1 from cron.job where jobname = 'buyer-payment-reviews-due');

-- 2. Los apartados sin vencimiento vuelven a tener uno: ya pasado.
update ticket_holds h
   set ended_at = now(), end_reason = 'expired', expires_at = now()
 where h.kind = 'public' and h.ended_at is null and h.expires_at = 'infinity';

update ticket_holds h
   set expires_at = h.ended_at
 where h.kind = 'public' and h.expires_at = 'infinity';

-- Las solicitudes declaradas vuelven a un vencimiento pasado: con el esquema de
-- la 0090 son «Reserva vencida» si les quedan pendientes.
update buyer_requests r
   set expires_at = least(r.expires_at, now())
 where r.payment_declared_at is not null
   and r.assigned_count + r.returned_count < r.line_count;

-- 3. Disparadores.
drop trigger if exists payment_allocations_resolve_installment_report on payment_allocations;
drop trigger if exists buyer_purchases_close_reports on buyer_purchases;
drop trigger if exists buyer_request_lines_resolve_report on buyer_request_lines;
drop trigger if exists buyer_requests_guard_limits on buyer_requests;

-- 4. Avisos: los de los tipos nuevos se van con su tipo.
delete from push_outbox o
 using notifications n
 where n.id = o.notification_id
   and n.kind in ('buyer_request.payment_reported', 'buyer_request.review_overdue',
                  'buyer_request.cancelled', 'buyer_purchase.payment_reported');
delete from notifications
 where kind in ('buyer_request.payment_reported', 'buyer_request.review_overdue',
                'buyer_request.cancelled', 'buyer_purchase.payment_reported');

drop index if exists notifications_buyer_payment_reported_once;
drop index if exists notifications_buyer_review_overdue_once;
drop index if exists notifications_buyer_request_cancelled_once;

alter table notifications drop constraint notifications_kind_check;
alter table notifications
  add constraint notifications_kind_check
  check (kind in (
    'team.member_added',
    'team.sale',
    'lottery.result',
    'lottery.schedule_change',
    'payment_reminder.due',
    'raffle_prize.changed',
    'raffle.dates_changed',
    'buyer_request.submitted'
  ));

comment on constraint notifications_kind_check on notifications is
  'Kinds de equipo (0023), de loteria (0037), de recordatorio de pago (0052), de premios (0058), de fechas de una rifa (0064) y de solicitudes del catalogo (0085). El texto no vive aqui (I-030).';

-- 5. `seller_ticket_reservations`, como en la 0085.
create or replace function seller_ticket_reservations(p_ticket_ids uuid[])
returns table (ticket_id uuid, request_id uuid, reference text, expires_at timestamptz)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select t.id, r.id, r.reference, h.expires_at
    from tickets t
    join buyer_request_lines l on l.ticket_id = t.id and l.status = 'pending'
    join ticket_holds h on h.id = l.hold_id and h.ended_at is null and h.expires_at > now()
    join buyer_requests r on r.id = l.request_id
   where t.id = any (coalesce(p_ticket_ids, array[]::uuid[]))
     and t.seller_id = auth.uid()
     and r.seller_id = auth.uid()
$$;

-- 6. Funciones.
drop function if exists set_raffle_payment_review_minutes(uuid, integer);
drop function if exists raffle_payment_review_minutes_for(uuid);
drop function if exists process_due_payment_reviews();
drop function if exists buyer_purchases_close_reports();
drop function if exists payment_allocations_resolve_installment_report();
drop function if exists buyer_purchase_report(uuid);
drop function if exists buyer_declare_installment(uuid, uuid);
drop function if exists buyer_payable_accounts(uuid, uuid);
drop function if exists buyer_catalogs();
drop function if exists buyer_purchase_progress(uuid);
drop function if exists buyer_tickets_summary();
drop function if exists buyer_purchases_in_process();
drop function if exists buyer_request_lines_resolve_report();
drop function if exists buyer_cancel_request(uuid);
drop function if exists buyer_declare_payment(uuid, uuid);
drop function if exists buyer_notify_payment_report(uuid, text);
drop function if exists buyer_requests_guard_limits();
drop function if exists buyer_review_minutes_for(uuid);
drop function if exists buyer_request_stage(integer, integer, integer, timestamptz, timestamptz, timestamptz);
drop function if exists buyer_installment_reports_limit();
drop function if exists buyer_expired_requests_limit();
drop function if exists buyer_review_limit();
drop function if exists buyer_open_requests_limit();
drop function if exists buyer_review_default_minutes();

-- 7. Tabla y columnas.
drop table if exists buyer_payment_reports;

drop index if exists buyer_requests_review_due_idx;
alter table buyer_requests
  drop constraint if exists buyer_requests_review,
  drop constraint if exists buyer_requests_cancelled,
  drop column if exists payment_declared_at,
  drop column if exists review_due_at,
  drop column if exists review_overdue_notified_at,
  drop column if exists cancelled_at,
  drop column if exists cancelled_by;

alter table raffle_public_reservation_settings
  drop constraint if exists raffle_public_reservation_settings_review,
  drop column if exists review_minutes;

-- 8. El historial de migraciones.
delete from supabase_migrations.schema_migrations where version = '0091';

commit;
