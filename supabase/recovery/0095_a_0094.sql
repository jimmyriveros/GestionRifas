-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0095 al de la 0094 (D-281)
--
-- NO es una migración: vive fuera de `supabase/migrations/` para que la CLI no la
-- aplique nunca sola. Se ejecuta a mano, y ANTES que `0094_a_0093.sql` si se van a
-- deshacer las dos. La 0095 es SOLO LOCAL.
--
-- QUÉ CONSERVA: compras, líneas, boletas, apartados, pagos, clientes, bitácora y
-- todos los avisos internos de los tipos anteriores.
--
-- QUÉ SE PIERDE, a sabiendas: la bandeja de los compradores (`buyer_notifications`),
-- los avisos de segundo recordatorio y de escalamiento, y las tres marcas de
-- `buyer_requests` (vencimiento avisado, segundo recordatorio, escalamiento). Nada
-- de eso es dinero ni inventario.
--
-- Se ejecuta entero o nada (una transacción). Después hay que volver al código
-- anterior a P03.
-- =============================================================================
begin;

-- 1. Los trabajos programados.
select cron.unschedule('buyer-purchases-expired')
 where exists (select 1 from cron.job where jobname = 'buyer-purchases-expired');
select cron.unschedule('buyer-purchase-followups')
 where exists (select 1 from cron.job where jobname = 'buyer-purchase-followups');

-- 2. Los disparadores.
drop trigger buyer_notify_operation on buyer_request_operations;
drop trigger buyer_notify_payment on payments;
drop trigger buyer_notify_request_changes on buyer_requests;
drop trigger notifications_name_installment_client on notifications;
drop trigger sync_buyer_notifications on buyer_notifications;

-- 3. Los avisos que la restricción anterior no admite.
delete from push_outbox o
 using notifications n
 where n.id = o.notification_id
   and n.kind in ('buyer_request.review_second_reminder', 'sales.attention_escalation');
delete from notifications
 where kind in ('buyer_request.review_second_reminder', 'sales.attention_escalation');

drop index notifications_buyer_review_second_reminder_once;
drop index notifications_sales_escalation_once;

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
    'buyer_request.submitted',
    'buyer_request.payment_reported',
    'buyer_request.review_overdue',
    'buyer_request.cancelled',
    'buyer_purchase.payment_reported',
    'buyer_request.payment_resent'
  ));
comment on constraint notifications_kind_check on notifications is
  'Kinds de equipo (0023), de loteria (0037), de recordatorio de pago (0052), de premios (0058), de fechas de una rifa (0064), de solicitudes del catalogo (0085), de pagos declarados, revision vencida y cancelacion (0091) y del comprobante reenviado (0093). El texto no vive aqui (I-030).';

-- 4. La función de la 0094 que la 0095 redefinió, como era.
create or replace function sync_buyer_requests()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform sync_emit_user(new.seller_id, 'purchase', new.id);
  perform sync_emit_buyer(new.buyer_account_id, 'purchase', new.id);

  -- La disponibilidad del catalogo solo se mueve cuando se reserva, se atiende,
  -- se cancela o se cierra por vencimiento.
  if tg_op = 'INSERT'
     or new.assigned_count is distinct from old.assigned_count
     or new.returned_count is distinct from old.returned_count
     or new.cancelled_at is distinct from old.cancelled_at
     or new.expires_at is distinct from old.expires_at then
    perform sync_emit_catalog(new.organization_id, new.seller_id);
  end if;
  return null;
end;
$$;

-- 5. Lo que añadió la 0095.
drop function process_purchase_followups();
drop function process_expired_buyer_requests();
drop function purchase_followup_policy();
drop function buyer_request_line_payments(uuid);
drop function buyer_mark_notifications_read(uuid[]);
drop function buyer_notifications_unread_count();
drop function buyer_notification_feed(integer);
drop function buyer_notify_request_changes();
drop function buyer_notify_payment();
drop function buyer_notify_operation();
drop function notifications_name_installment_client();
drop function sync_buyer_notifications();
drop function buyer_notification_context(buyer_requests);
drop function buyer_notify(uuid, text, text, uuid, text, jsonb);

drop table buyer_notifications;

alter table buyer_requests
  drop column expiry_notified_at,
  drop column review_second_reminder_at,
  drop column review_escalated_at;

commit;
