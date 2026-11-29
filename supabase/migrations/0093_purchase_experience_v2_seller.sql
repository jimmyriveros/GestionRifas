-- =============================================================================
-- 0093 — Purchase & Sales Experience V2, P02: la experiencia del vendedor
--        (BR-Y68..BR-Y78, D-275)
-- =============================================================================
-- Lo que añade, sin tocar la transaccion de confirmar
-- (`seller_process_buyer_request` sigue igual):
--
--   1. «Ventas pendientes»: lo que el vendedor tiene por atender, con la ETAPA
--      de cada compra (la misma `buyer_request_stage` del comprador), su
--      contador, las cerradas hace poco y los abonos avisados sin registrar.
--   2. «No encuentro el pago» (V2-P-04): el vendedor marca una compra con el pago
--      avisado; pasa a Requiere atencion, CONSERVA sus boletas y el comprador lee
--      que revise o reenvie el comprobante. Reenviarlo la devuelve a Por
--      confirmar con un plazo nuevo. No registra pagos ni libera nada.
--   3. Las cuentas para abonar una boleta ya adquirida se enseñan aunque el
--      catalogo este cerrado (V2-P-11): basta el vendedor activo y la rifa sin
--      anular.
--   4. Los limites contra el abuso, en UNA politica (V2-P-12).
--
-- Solo local. Sin tablas nuevas: tres columnas en `buyer_requests`.
--
-- Nota de reversion: supabase/recovery/0093_a_0092.sql, ensayado en QA. Conserva
-- compras, boletas, pagos y bitacora; se pierde que compras se marcaron como
-- «no encuentro el pago».
-- =============================================================================

-- =============================================================================
-- 1. Los limites contra el abuso, en una sola politica (BR-Y52, V2-P-12)
-- =============================================================================
-- Por comprador y vendedor. Se revisan con datos de uso antes de producir (P04).
--   open_requests        10  compras en proceso a la vez: nadie compra en diez
--                            tandas simultaneas con el mismo vendedor
--   in_review             3  compras con el pago avisado sin confirmar: frena el
--                            aviso falso repetido para retener boletas
--   expired_per_day      20  compras vencidas sin pago en 24 horas: frena reservar
--                            y dejar vencer en bucle
--   installment_reports   5  abonos avisados sin registrar
-- Ningun limite libera la reserva de un pago ya declarado: solo impiden EMPEZAR.
create function buyer_abuse_policy()
returns table (
  open_requests       integer,
  in_review           integer,
  expired_per_day     integer,
  installment_reports integer
)
language sql
immutable
set search_path = public, pg_temp
as $$ select 10, 3, 20, 5 $$;

create or replace function buyer_open_requests_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select open_requests from buyer_abuse_policy() $$;

create or replace function buyer_review_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select in_review from buyer_abuse_policy() $$;

create or replace function buyer_expired_requests_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select expired_per_day from buyer_abuse_policy() $$;

create or replace function buyer_installment_reports_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select installment_reports from buyer_abuse_policy() $$;

-- =============================================================================
-- 2. «No encuentro el pago» (BR-Y70)
-- =============================================================================
create function seller_flag_buyer_request(p_request_id uuid, p_reason text default 'payment_not_found')
returns table (outcome text, review_due_at timestamptz)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid     uuid := require_auth();
  v_request buyer_requests%rowtype;
  v_now     timestamptz := now();
begin
  if p_reason is null or p_reason not in ('payment_not_found') then
    raise exception 'El motivo no es válido.';
  end if;

  select * into v_request
    from buyer_requests r
   where r.id = p_request_id
     and r.seller_id = v_uid
     and app_feature_enabled('buyer_portal')
     and has_org_role(r.organization_id, array['seller']::app_role[])
     for update;
  if not found then
    return query select 'not_found'::text, null::timestamptz;
    return;
  end if;
  if v_request.assigned_count + v_request.returned_count >= v_request.line_count then
    return query select 'closed'::text, null::timestamptz;
    return;
  end if;
  if v_request.payment_declared_at is null then
    -- Sin aviso de pago no hay pago que no encontrar.
    return query select 'not_declared'::text, null::timestamptz;
    return;
  end if;
  if v_request.attention_flagged_at is not null then
    return query select 'already_flagged'::text, v_request.review_due_at;
    return;
  end if;

  -- La etapa pasa a Requiere atencion por la regla de siempre: el plazo de
  -- revision se da por cumplido. Las reservas NO se tocan: siguen sin vencer.
  -- El recordatorio del plazo vencido se da por enviado: quien marca ya lo sabe.
  update buyer_requests r
     set attention_flagged_at = v_now,
         attention_reason = p_reason,
         attention_flagged_by = v_uid,
         review_due_at = least(r.review_due_at, v_now),
         review_overdue_notified_at = coalesce(r.review_overdue_notified_at, v_now),
         last_operation_at = v_now
   where r.id = v_request.id;

  perform buyer_write_audit(v_request.organization_id, 'buyer_request.flag', 'buyer_request',
    v_request.id,
    jsonb_build_object('reference', v_request.reference, 'reason', p_reason,
                       'pending_count', v_request.line_count - v_request.assigned_count - v_request.returned_count));

  return query select 'flagged'::text, v_now;
end;
$$;

comment on function seller_flag_buyer_request(uuid, text) is
  'BR-Y70: el vendedor indica que no encuentra el pago avisado. La compra pasa a Requiere atencion, conserva sus boletas y no registra ni libera nada.';

-- Reenviar el comprobante de una compra marcada la devuelve a Por confirmar, con
-- un plazo nuevo y UN aviso al vendedor. Sin marca, volver a abrir WhatsApp sigue
-- sin reiniciar nada (BR-Y47): el ciclo lo abre el vendedor al marcar.
create or replace function buyer_declare_payment(p_request_id uuid, p_report_key uuid)
returns table (
  outcome             text,
  payment_declared_at timestamptz,
  review_due_at       timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer   buyer_accounts%rowtype := require_buyer();
  v_org     uuid;
  v_seller  uuid;
  v_request buyer_requests%rowtype;
  v_active  boolean;
  v_now     timestamptz := now();
  v_due     timestamptz;
begin
  select r.organization_id, r.seller_id
    into v_org, v_seller
    from buyer_requests r
   where r.id = p_request_id and r.buyer_account_id = v_buyer.id;
  if not found then
    return query select * from buyer_declare_payment_unlocked(p_request_id, p_report_key);
    return;
  end if;

  v_active := seller_receiving_lock(v_org, v_seller);

  select * into v_request
    from buyer_requests r
   where r.id = p_request_id and r.buyer_account_id = v_buyer.id
     for update;

  if not v_active and v_request.payment_declared_at is null then
    -- A un vendedor que ya no esta no se le abre una revision nueva.
    return query select 'seller_inactive'::text, null::timestamptz, null::timestamptz;
    return;
  end if;

  if v_request.attention_flagged_at is not null
     and v_request.assigned_count + v_request.returned_count < v_request.line_count then
    v_due := v_now + make_interval(mins => buyer_review_minutes_for(v_request.raffle_id));
    update buyer_requests r
       set attention_flagged_at = null,
           attention_reason = null,
           attention_flagged_by = null,
           review_due_at = v_due,
           expires_at = v_due,
           review_overdue_notified_at = null
     where r.id = v_request.id;
    update buyer_payment_reports p
       set reopened_count = p.reopened_count + 1, last_opened_at = v_now
     where p.request_id = v_request.id and p.kind = 'purchase';
    perform buyer_notify_payment_report(v_request.id, 'buyer_request.payment_resent');
    perform buyer_write_audit(v_request.organization_id, 'buyer_request.payment_resend',
      'buyer_request', v_request.id,
      jsonb_build_object('buyer_account_id', v_buyer.id, 'reference', v_request.reference));
    return query select 'resent'::text, v_request.payment_declared_at, v_due;
    return;
  end if;

  return query select * from buyer_declare_payment_unlocked(p_request_id, p_report_key);
end;
$$;

-- =============================================================================
-- 3. Lo que lee el comprador: por que requiere atencion
-- =============================================================================
drop function buyer_purchase_progress(uuid);
create function buyer_purchase_progress(p_request_id uuid)
returns table (
  stage               text,
  pending_count       integer,
  pending_value       bigint,
  payment_declared_at timestamptz,
  review_due_at       timestamptz,
  cancelled_by        text,
  can_declare         boolean,
  can_cancel          boolean,
  catalog_open        boolean,
  server_now          timestamptz,
  attention_reason    text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer   buyer_accounts%rowtype := require_buyer();
  v_request buyer_requests%rowtype;
  v_stage   text;
  v_pending integer;
  v_price   bigint;
begin
  select * into v_request
    from buyer_requests r
   where r.id = p_request_id and r.buyer_account_id = v_buyer.id;
  if not found then
    return;
  end if;

  v_stage := buyer_request_stage(v_request.line_count, v_request.assigned_count,
                                 v_request.returned_count, v_request.expires_at,
                                 v_request.payment_declared_at, v_request.review_due_at);
  v_pending := v_request.line_count - v_request.assigned_count - v_request.returned_count;
  select r.ticket_price into v_price from raffles r where r.id = v_request.raffle_id;

  return query
  select v_stage, v_pending, v_pending * v_price,
         v_request.payment_declared_at, v_request.review_due_at, v_request.cancelled_by,
         v_stage = 'awaiting_payment',
         v_stage = 'awaiting_payment' and v_request.assigned_count = 0,
         buyer_catalog_open(v_request.organization_id, v_request.seller_id, v_request.raffle_id),
         now(),
         case when v_stage = 'attention' then v_request.attention_reason end;
end;
$$;

-- =============================================================================
-- 4. Las cuentas para abonar, aunque el catalogo este cerrado (BR-Y54, V2-P-11)
-- =============================================================================
-- Para una COMPRA EN PROCESO sigue haciendo falta el catalogo abierto. Para el
-- abono de una boleta que ya es del comprador basta lo que de verdad importa:
-- que el vendedor siga activo —el va a recibir el dinero— y que la rifa no este
-- anulada. Que el vendedor no reciba compras nuevas no impide pagarle lo debido.
create or replace function buyer_payable_accounts(p_request_id uuid default null, p_purchase_id uuid default null)
returns table (
  sort_order     smallint,
  kind           payment_account_kind,
  holder_name    text,
  phone          text,
  bank_name      text,
  account_type   bank_account_type,
  account_number text,
  identifier     text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer  buyer_accounts%rowtype := require_buyer();
  v_org    uuid;
  v_seller uuid;
  v_raffle uuid;
  v_open   boolean;
begin
  if (p_request_id is null) = (p_purchase_id is null) then
    return;
  end if;

  if p_request_id is not null then
    select r.organization_id, r.seller_id, r.raffle_id
      into v_org, v_seller, v_raffle
      from buyer_requests r
     where r.id = p_request_id
       and r.buyer_account_id = v_buyer.id
       and buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                               r.payment_declared_at, r.review_due_at)
           in ('awaiting_payment', 'reported', 'attention');
    v_open := v_seller is not null and buyer_catalog_open(v_org, v_seller, v_raffle);
  else
    select p.organization_id, p.seller_id, p.raffle_id
      into v_org, v_seller, v_raffle
      from buyer_purchases p
      join tickets t on t.id = p.ticket_id
     where p.id = p_purchase_id
       and p.buyer_account_id = v_buyer.id
       and p.ended_at is null
       and t.paid_amount < t.sale_price;
    v_open := v_seller is not null
      and app_feature_enabled('buyer_portal')
      and exists (
        select 1
          from memberships m
          join profiles pr on pr.id = m.profile_id
          join organizations o on o.id = m.organization_id
         where m.organization_id = v_org and m.profile_id = v_seller
           and m.role = 'seller' and m.is_active and pr.is_active and o.is_active
      )
      and exists (
        select 1 from raffles rf where rf.id = v_raffle and rf.status in ('active', 'closed')
      );
  end if;

  if not coalesce(v_open, false) then
    return;
  end if;

  return query
  select a.sort_order, a.kind, a.holder_name, a.phone, a.bank_name, a.account_type,
         a.account_number, a.identifier
    from seller_payment_accounts a
   where a.seller_id = v_seller
     and a.organization_id = v_org
     and a.archived_at is null
   order by a.sort_order;
end;
$$;

-- =============================================================================
-- 5. «Ventas pendientes» (BR-Y68, BR-Y69)
-- =============================================================================
-- Lo que el vendedor tiene por atender, primero lo que le toca a el: Requiere
-- atencion y Por confirmar; despues lo que espera al comprador. Lo confirmado,
-- lo vencido y lo cancelado NO estan: salen solos.
create function seller_pending_sales(p_limit integer default 25, p_offset integer default 0)
returns table (
  request_id          uuid,
  reference           text,
  buyer_name          text,
  raffle_id           uuid,
  raffle_name         text,
  stage               text,
  attention_reason    text,
  line_count          integer,
  assigned_count      integer,
  pending_count       integer,
  pending_value       bigint,
  payment_declared_at timestamptz,
  review_due_at       timestamptz,
  submitted_at        timestamptz,
  expires_at          timestamptz,
  server_now          timestamptz,
  total_count         bigint
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  -- plpgsql y no SQL: usa columnas que esta migracion añade al final.
  return query
  with mine as (
    select r.*,
           buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                               r.payment_declared_at, r.review_due_at) as stage
      from buyer_requests r
     where r.seller_id = auth.uid()
       and app_feature_enabled('buyer_portal')
       and has_org_role(r.organization_id, array['seller']::app_role[])
       and r.assigned_count + r.returned_count < r.line_count
  ), live as (
    select * from mine where stage in ('attention', 'reported', 'awaiting_payment')
  )
  select l.id, l.reference, l.buyer_name, l.raffle_id, rf.name, l.stage,
         case when l.stage = 'attention' then l.attention_reason end,
         l.line_count, l.assigned_count,
         l.line_count - l.assigned_count - l.returned_count,
         (l.line_count - l.assigned_count - l.returned_count)::bigint * rf.ticket_price,
         l.payment_declared_at, l.review_due_at, l.submitted_at, l.expires_at, now(),
         count(*) over ()
    from live l
    join raffles rf on rf.id = l.raffle_id
   order by case l.stage when 'attention' then 0 when 'reported' then 1 else 2 end,
            coalesce(l.payment_declared_at, l.submitted_at),
            l.id
   limit least(greatest(coalesce(p_limit, 25), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- El contador: SOLO lo que requiere una accion del vendedor. Una compra que
-- espera al comprador no cuenta, ni una cerrada.
create function seller_pending_sales_count()
returns table (needs_action integer, awaiting_buyer integer, installment_reports integer)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with mine as (
    select buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                               r.payment_declared_at, r.review_due_at) as stage
      from buyer_requests r
     where r.seller_id = auth.uid()
       and app_feature_enabled('buyer_portal')
       and has_org_role(r.organization_id, array['seller']::app_role[])
       and r.assigned_count + r.returned_count < r.line_count
  )
  select
    (select count(*)::integer from mine where stage in ('attention', 'reported')),
    (select count(*)::integer from mine where stage = 'awaiting_payment'),
    (select count(*)::integer
       from buyer_payment_reports p
      where p.seller_id = auth.uid()
        and p.kind = 'installment' and p.resolved_at is null
        and app_feature_enabled('buyer_portal')
        and has_org_role(p.organization_id, array['seller']::app_role[]))
$$;

-- Las que se cerraron sin venta en los ultimos 7 dias: vencidas o canceladas.
-- Son historia reciente, no trabajo: la pantalla las pliega.
create function seller_recent_closed_sales(p_limit integer default 20)
returns table (
  request_id   uuid,
  reference    text,
  buyer_name   text,
  raffle_name  text,
  stage        text,
  cancelled_by text,
  line_count   integer,
  closed_at    timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select r.id, r.reference, r.buyer_name, rf.name, s.stage, r.cancelled_by, r.line_count,
         case when s.stage = 'expired' then r.expires_at
              else coalesce(r.cancelled_at, r.last_operation_at, r.expires_at) end
    from buyer_requests r
    join raffles rf on rf.id = r.raffle_id
    cross join lateral (
      select buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                                 r.payment_declared_at, r.review_due_at) as stage
    ) s
   where r.seller_id = auth.uid()
     and app_feature_enabled('buyer_portal')
     and has_org_role(r.organization_id, array['seller']::app_role[])
     and s.stage in ('expired', 'cancelled')
     and case when s.stage = 'expired' then r.expires_at
              else coalesce(r.cancelled_at, r.last_operation_at, r.expires_at) end
         > now() - interval '7 days'
   order by 8 desc
   limit least(greatest(coalesce(p_limit, 20), 1), 50)
$$;

-- Los abonos que un comprador aviso y el vendedor no ha registrado. La boleta y
-- el cliente son SUYOS: no se cruza ninguna cartera.
create function seller_installment_reports(p_limit integer default 50)
returns table (
  report_id      uuid,
  purchase_id    uuid,
  ticket_id      uuid,
  client_id      uuid,
  client_name    text,
  raffle_name    text,
  daily_number   text,
  weekly_number  text,
  group_count    smallint,
  pending_amount bigint,
  declared_at    timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p.id, p.purchase_id, t.id, c.id, c.name, rf.name, t.daily_number, t.weekly_number,
         rf.number_group_count::smallint, (t.sale_price - t.paid_amount)::bigint, p.declared_at
    from buyer_payment_reports p
    join buyer_purchases bp on bp.id = p.purchase_id
    join tickets t on t.id = bp.ticket_id
    join raffles rf on rf.id = t.raffle_id
    left join clients c on c.id = t.client_id
   where p.seller_id = auth.uid()
     and p.kind = 'installment' and p.resolved_at is null
     and t.seller_id = auth.uid()
     and app_feature_enabled('buyer_portal')
     and has_org_role(p.organization_id, array['seller']::app_role[])
   order by p.declared_at
   limit least(greatest(coalesce(p_limit, 50), 1), 100)
$$;

-- Lo que la pantalla de una compra necesita ademas de `seller_buyer_request_detail`.
create function seller_purchase_progress(p_request_id uuid)
returns table (
  stage               text,
  attention_reason    text,
  pending_count       integer,
  pending_value       bigint,
  payment_declared_at timestamptz,
  review_due_at       timestamptz,
  cancelled_by        text,
  can_flag            boolean,
  server_now          timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  return query
  select s.stage,
         case when s.stage = 'attention' then r.attention_reason end,
         r.line_count - r.assigned_count - r.returned_count,
         (r.line_count - r.assigned_count - r.returned_count)::bigint * rf.ticket_price,
         r.payment_declared_at, r.review_due_at, r.cancelled_by,
         s.stage in ('reported', 'attention') and r.attention_flagged_at is null,
         now()
    from buyer_requests r
    join raffles rf on rf.id = r.raffle_id
    cross join lateral (
      select buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                                 r.payment_declared_at, r.review_due_at) as stage
    ) s
   where r.id = p_request_id
     and r.seller_id = auth.uid()
     and app_feature_enabled('buyer_portal')
     and has_org_role(r.organization_id, array['seller']::app_role[]);
end;
$$;

-- =============================================================================
-- 6. Privilegios
-- =============================================================================
revoke execute on function buyer_abuse_policy() from public, anon, authenticated, service_role;

revoke execute on function seller_flag_buyer_request(uuid, text) from public, anon;
grant execute on function seller_flag_buyer_request(uuid, text) to authenticated;
revoke execute on function buyer_declare_payment(uuid, uuid) from public, anon;
grant execute on function buyer_declare_payment(uuid, uuid) to authenticated;
revoke execute on function buyer_purchase_progress(uuid) from public, anon;
grant execute on function buyer_purchase_progress(uuid) to authenticated;
revoke execute on function buyer_payable_accounts(uuid, uuid) from public, anon;
grant execute on function buyer_payable_accounts(uuid, uuid) to authenticated;
revoke execute on function seller_pending_sales(integer, integer) from public, anon;
grant execute on function seller_pending_sales(integer, integer) to authenticated;
revoke execute on function seller_pending_sales_count() from public, anon;
grant execute on function seller_pending_sales_count() to authenticated;
revoke execute on function seller_recent_closed_sales(integer) from public, anon;
grant execute on function seller_recent_closed_sales(integer) to authenticated;
revoke execute on function seller_installment_reports(integer) from public, anon;
grant execute on function seller_installment_reports(integer) to authenticated;
revoke execute on function seller_purchase_progress(uuid) from public, anon;
grant execute on function seller_purchase_progress(uuid) to authenticated;

-- =============================================================================
-- 7. Lo que toca tablas vivas, al final y en un solo bloque
-- =============================================================================
do $seccion7$
begin
  alter table buyer_requests
    add column attention_flagged_at timestamptz,
    add column attention_reason     text,
    add column attention_flagged_by uuid references profiles (id),
    add constraint buyer_requests_attention check (
      (attention_flagged_at is null) = (attention_reason is null)
      and (attention_flagged_at is null) = (attention_flagged_by is null)
      and (attention_reason is null or attention_reason in ('payment_not_found'))
      and (attention_flagged_at is null or payment_declared_at is not null)
    );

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
end
$seccion7$;
