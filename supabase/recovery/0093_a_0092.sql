-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0093 al de la 0092 (D-275)
--
-- NO es una migración: vive fuera de `supabase/migrations/` para que la CLI no la
-- aplique nunca sola. Se ejecuta a mano, y ANTES que `0092_a_0091.sql` si se van a
-- deshacer las dos. La 0093 es SOLO LOCAL.
--
-- QUÉ CONSERVA: compras, líneas, boletas, apartados, pagos, clientes y bitácora
-- —también las filas `buyer_request.flag` y `buyer_request.payment_resend`—.
--
-- QUÉ SE PIERDE, a sabiendas: qué compras estaban marcadas como «No encuentro el
-- pago» —siguen en Requiere atención, porque su plazo de revisión quedó cumplido— y
-- los avisos de «comprobante reenviado», que el esquema de la 0092 no admite.
--
-- Los cuerpos de las funciones que la 0093 redefinió se copiaron tal cual de la
-- 0091 y la 0092 (lo genera un script: no se escribieron a mano).
--
-- Se ejecuta entero o nada (una transacción). Después hay que volver al código
-- anterior a P02.
-- =============================================================================
begin;

-- 1. Los avisos que la restricción anterior no admite.
delete from push_outbox o
 using notifications n
 where n.id = o.notification_id and n.kind = 'buyer_request.payment_resent';
delete from notifications where kind = 'buyer_request.payment_resent';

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
    'buyer_purchase.payment_reported'
  ));
comment on constraint notifications_kind_check on notifications is
  'Kinds de equipo (0023), de loteria (0037), de recordatorio de pago (0052), de premios (0058), de fechas de una rifa (0064), de solicitudes del catalogo (0085) y de pagos declarados, revision vencida y cancelacion (0091). El texto no vive aqui (I-030).';

-- 2. Lo que añadió la 0093.
drop function seller_purchase_progress(uuid);
drop function seller_installment_reports(integer);
drop function seller_recent_closed_sales(integer);
drop function seller_pending_sales_count();
drop function seller_pending_sales(integer, integer);
drop function seller_flag_buyer_request(uuid, text);

-- 3. Las funciones que redefinió, como eran.
create or replace function buyer_open_requests_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 10 $$;

create or replace function buyer_review_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 3 $$;

create or replace function buyer_expired_requests_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 20 $$;

create or replace function buyer_installment_reports_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 5 $$;

drop function buyer_abuse_policy();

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
  v_buyer    buyer_accounts%rowtype := require_buyer();
  v_org      uuid;
  v_seller   uuid;
  v_declared timestamptz;
begin
  select r.organization_id, r.seller_id, r.payment_declared_at
    into v_org, v_seller, v_declared
    from buyer_requests r
   where r.id = p_request_id and r.buyer_account_id = v_buyer.id;
  if found
     and not seller_receiving_lock(v_org, v_seller)
     and v_declared is null then
    -- A un vendedor que ya no esta no se le abre una revision nueva.
    return query select 'seller_inactive'::text, null::timestamptz, null::timestamptz;
    return;
  end if;
  return query select * from buyer_declare_payment_unlocked(p_request_id, p_report_key);
end;
$$;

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
  server_now          timestamptz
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
         now();
end;
$$;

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
  else
    select p.organization_id, p.seller_id, p.raffle_id
      into v_org, v_seller, v_raffle
      from buyer_purchases p
      join tickets t on t.id = p.ticket_id
     where p.id = p_purchase_id
       and p.buyer_account_id = v_buyer.id
       and p.ended_at is null
       and t.paid_amount < t.sale_price;
  end if;

  if v_seller is null or not buyer_catalog_open(v_org, v_seller, v_raffle) then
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

revoke execute on function buyer_declare_payment(uuid, uuid) from public, anon;
grant execute on function buyer_declare_payment(uuid, uuid) to authenticated;
revoke execute on function buyer_purchase_progress(uuid) from public, anon;
grant execute on function buyer_purchase_progress(uuid) to authenticated;
revoke execute on function buyer_payable_accounts(uuid, uuid) from public, anon;
grant execute on function buyer_payable_accounts(uuid, uuid) to authenticated;

-- 4. Las columnas de la marca.
alter table buyer_requests
  drop constraint buyer_requests_attention,
  drop column attention_flagged_at,
  drop column attention_reason,
  drop column attention_flagged_by;

-- 5. El historial de migraciones.
delete from supabase_migrations.schema_migrations where version = '0093';

commit;
