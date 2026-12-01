-- =============================================================================
-- 0095 — Rifas Notification Engine: la bandeja del comprador, el segundo
-- recordatorio y el escalamiento agregado (P03 de V2, D-281; V2-P-09, V2-P-13)
--
-- REUTILIZA el motor de avisos (0023, 0052, 0054, 0091): la misma forma de fila,
-- la misma deduplicacion por indice unico y el mismo criterio —el texto NO vive
-- en la base (I-030)—. Lo nuevo:
--
--   1. `buyer_notifications`: la bandeja de una cuenta de comprador. No cabe en
--      `notifications`, que exige perfil, organizacion y membresia (V2-D-05).
--   2. Los avisos del comprador salen de DISPARADORES sobre lo que ya guardaron
--      las transacciones de siempre: ninguna funcion financiera cambia
--      (`seller_process_buyer_request`, `create_payment`, `buyer_submit_cart`).
--   3. Una compra vencida sin pago se MARCA una vez (cron, cada minuto): eso
--      avisa al comprador y —por la 0094— actualiza las pantallas abiertas.
--      Vencer sigue decidiendose en cada lectura; la marca no libera nada.
--   4. Segundo recordatorio al vendedor y escalamiento por RECUENTOS a su
--      vendedor a cargo o, si no tiene, al Dueno y los Administradores
--      (BR-Y100..BR-Y103). Nada se libera, nadie gana permisos.
--   5. Lo que lee la pantalla «Compra confirmada»: el estado de pago de cada
--      boleta confirmada de una compra.
--
-- UN AVISO QUE FALLA NO REVIERTE NADA: cada insercion va en su bloque, y un
-- error queda como WARNING. La venta o el abono ya estan guardados.
--
-- Compatibilidad: objetos nuevos, tres columnas nulas en `buyer_requests` y dos
-- `kind` mas en `notifications`. Reverso: `supabase/recovery/0095_a_0094.sql`.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. La bandeja del comprador
-- -----------------------------------------------------------------------------
create table buyer_notifications (
  id               uuid primary key default gen_random_uuid(),
  buyer_account_id uuid not null references buyer_accounts (id) on delete cascade,
  kind             text not null,
  entity_type      text not null,
  entity_id        uuid not null,
  -- Lo que hace unico al hecho: la operacion, el pago, la marca. Repetir no avisa dos veces.
  dedupe_key       text not null,
  data             jsonb not null default '{}'::jsonb,
  created_at       timestamptz not null default now(),
  read_at          timestamptz,
  constraint buyer_notifications_kind_check check (kind in (
    'purchase.confirmed',
    'purchase.partially_confirmed',
    'purchase.tickets_returned',
    'purchase.payment_not_found',
    'purchase.expired',
    'purchase.cancelled',
    'payment.registered',
    'payment.ticket_paid'
  )),
  constraint buyer_notifications_entity_check check (entity_type in ('purchase', 'ticket', 'tickets')),
  constraint buyer_notifications_once unique (buyer_account_id, kind, dedupe_key)
);

comment on table buyer_notifications is
  'La bandeja de avisos de una cuenta de comprador (0095, BR-Y98). Sin acceso directo: se lee y se marca con buyer_notification_feed y buyer_mark_notifications_read. El texto no vive aqui (I-030). Sin importes, telefonos ni cuentas.';

create index buyer_notifications_recipient_idx
  on buyer_notifications (buyer_account_id, created_at desc);
create index buyer_notifications_unread_idx
  on buyer_notifications (buyer_account_id)
  where read_at is null;

alter table buyer_notifications enable row level security;
alter table buyer_notifications force row level security;
revoke all on table buyer_notifications from public, anon, authenticated;
grant all on table buyer_notifications to service_role;

-- Guardar un aviso del comprador. Nunca lanza.
create function buyer_notify(
  p_buyer_account_id uuid,
  p_kind             text,
  p_entity_type      text,
  p_entity_id        uuid,
  p_dedupe_key       text,
  p_data             jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
begin
  if p_buyer_account_id is null or p_entity_id is null then
    return null;
  end if;
  begin
    insert into buyer_notifications (buyer_account_id, kind, entity_type, entity_id, dedupe_key, data)
    values (p_buyer_account_id, p_kind, p_entity_type, p_entity_id, p_dedupe_key, coalesce(p_data, '{}'::jsonb))
    on conflict on constraint buyer_notifications_once do nothing
    returning id into v_id;
  exception when others then
    -- El hecho ya esta guardado: un aviso que no se pudo escribir no lo revierte.
    raise warning 'buyer_notify(%): %', p_kind, sqlerrm;
    return null;
  end;
  return v_id;
end;
$$;

-- Lo comun de todos los avisos de una compra: quien vende, que rifa, que referencia.
create function buyer_notification_context(p_request buyer_requests)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'reference', p_request.reference,
    'seller_name', p.full_name,
    'seller_alias', p.alias,
    'raffle_name', r.name,
    'line_count', p_request.line_count,
    'assigned_count', p_request.assigned_count,
    'returned_count', p_request.returned_count,
    'pending_count', p_request.line_count - p_request.assigned_count - p_request.returned_count
  )
    from profiles p, raffles r
   where p.id = p_request.seller_id
     and r.id = p_request.raffle_id
$$;

-- -----------------------------------------------------------------------------
-- 2. De donde salen los avisos del comprador
-- -----------------------------------------------------------------------------

-- 2.1 El vendedor atendio la compra. Se evalua AL CONFIRMAR la transaccion
-- (disparador diferido): para entonces los contadores de la compra ya son los
-- finales, sea cual sea el orden en que la RPC los escribio.
create function buyer_notify_operation()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_request buyer_requests%rowtype;
  v_pending integer;
  v_kind    text;
begin
  begin
    select * into v_request from buyer_requests r where r.id = new.request_id;
    if not found then
      return null;
    end if;
    v_pending := v_request.line_count - v_request.assigned_count - v_request.returned_count;

    if new.assigned_count > 0 then
      v_kind := case when v_pending = 0 then 'purchase.confirmed' else 'purchase.partially_confirmed' end;
    elsif new.returned_count > 0 and v_pending = 0 and v_request.assigned_count = 0 then
      v_kind := 'purchase.cancelled';
    elsif new.returned_count > 0 then
      v_kind := 'purchase.tickets_returned';
    else
      return null;
    end if;

    perform buyer_notify(
      v_request.buyer_account_id, v_kind, 'purchase', v_request.id, new.id::text,
      buyer_notification_context(v_request) || jsonb_build_object(
        'operation_assigned', new.assigned_count,
        'operation_returned', new.returned_count,
        'reason', case when v_kind = 'purchase.cancelled' then 'returned' end
      )
    );
  exception when others then
    raise warning 'buyer_notify_operation: %', sqlerrm;
  end;
  return null;
end;
$$;

-- 2.2 Entro un pago. Uno por comprador y pago: si con el quedaron pagadas todas
-- sus boletas del pago, se dice «quedo pagada»; si no, «registro un abono». Nunca
-- los dos (BR-Y99). El dinero de una venta recien confirmada no se repite: ya lo
-- dijo el aviso de la compra.
create function buyer_notify_payment()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_row record;
begin
  begin
    if new.voided_at is not null
       or exists (select 1 from buyer_request_operations o where o.payment_id = new.id) then
      return null;
    end if;

    for v_row in
      select bp.buyer_account_id,
             count(*)::integer as ticket_count,
             count(*) filter (where t.paid_amount >= t.sale_price)::integer as paid_count,
             (array_agg(bp.id order by bp.started_at))[1] as purchase_id,
             (array_agg(buyer_ticket_numbers_label(t.daily_number, t.weekly_number) order by bp.started_at))[1] as ticket_label,
             (array_agg(t.raffle_id order by bp.started_at))[1] as raffle_id
        from payment_allocations a
        join buyer_purchases bp on bp.ticket_id = a.ticket_id and bp.ended_at is null
        join tickets t on t.id = a.ticket_id
       where a.payment_id = new.id
       group by bp.buyer_account_id
    loop
      perform buyer_notify(
        v_row.buyer_account_id,
        case when v_row.paid_count = v_row.ticket_count then 'payment.ticket_paid' else 'payment.registered' end,
        case when v_row.ticket_count = 1 then 'ticket' else 'tickets' end,
        case when v_row.ticket_count = 1 then v_row.purchase_id else new.id end,
        new.id::text,
        jsonb_build_object(
          'seller_name', (select p.full_name from profiles p where p.id = new.seller_id),
          'seller_alias', (select p.alias from profiles p where p.id = new.seller_id),
          'raffle_name', (select r.name from raffles r where r.id = v_row.raffle_id),
          'ticket_label', v_row.ticket_label,
          'ticket_count', v_row.ticket_count,
          'paid_count', v_row.paid_count
        )
      );
    end loop;
  exception when others then
    raise warning 'buyer_notify_payment: %', sqlerrm;
  end;
  return null;
end;
$$;

-- 2.3 La compra cambio sin venta: el vendedor no encuentra el pago, el vendedor
-- salio y la compra se cancelo, o la reserva vencio sin pago.
create function buyer_notify_request_changes()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  begin
    if old.attention_flagged_at is null and new.attention_flagged_at is not null then
      perform buyer_notify(
        new.buyer_account_id, 'purchase.payment_not_found', 'purchase', new.id,
        'flag:' || extract(epoch from new.attention_flagged_at)::bigint::text,
        buyer_notification_context(new)
      );
    end if;

    if old.cancelled_at is null and new.cancelled_at is not null and new.cancelled_by = 'seller_inactive' then
      perform buyer_notify(
        new.buyer_account_id, 'purchase.cancelled', 'purchase', new.id, 'cancelled',
        buyer_notification_context(new) || jsonb_build_object('reason', 'seller_inactive')
      );
    end if;

    if old.expiry_notified_at is null and new.expiry_notified_at is not null then
      perform buyer_notify(
        new.buyer_account_id, 'purchase.expired', 'purchase', new.id, 'expired',
        buyer_notification_context(new)
      );
    end if;
  exception when others then
    raise warning 'buyer_notify_request_changes: %', sqlerrm;
  end;
  return null;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. Leer y marcar la bandeja (solo su dueno)
-- -----------------------------------------------------------------------------
create function buyer_notification_feed(p_limit integer default 10)
returns table (
  id           uuid,
  kind         text,
  entity_type  text,
  entity_id    uuid,
  data         jsonb,
  created_at   timestamptz,
  read_at      timestamptz,
  unread_count bigint
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
begin
  return query
  select n.id, n.kind, n.entity_type, n.entity_id, n.data, n.created_at, n.read_at,
         (select count(*) from buyer_notifications u
           where u.buyer_account_id = v_buyer.id and u.read_at is null)
    from buyer_notifications n
   where n.buyer_account_id = v_buyer.id
   order by n.created_at desc, n.id
   limit least(greatest(coalesce(p_limit, 10), 1), 50);
end;
$$;

-- Sin filas en la bandeja el recuento no viajaria con ninguna: se lee aparte.
create function buyer_notifications_unread_count()
returns integer
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
begin
  return (select count(*)::integer from buyer_notifications n
           where n.buyer_account_id = v_buyer.id and n.read_at is null);
end;
$$;

create function buyer_mark_notifications_read(p_ids uuid[] default null)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
  v_count integer;
begin
  update buyer_notifications n
     set read_at = now()
   where n.buyer_account_id = v_buyer.id
     and n.read_at is null
     and (p_ids is null or n.id = any (p_ids));
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. El estado de pago de las boletas confirmadas de una compra
--
-- «Compra confirmada» dice de cada boleta si quedo Pagada, Abonada o Sin pagar y
-- cuanto falta: es dinero del propio comprador, el mismo que ya lee en «Mis
-- boletas» (BR-Y57). Solo las boletas que siguen siendo suyas.
-- -----------------------------------------------------------------------------
create function buyer_request_line_payments(p_request_id uuid)
returns table (
  line_id        uuid,
  purchase_id    uuid,
  sale_price     bigint,
  paid_amount    bigint,
  payment_status text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
begin
  return query
  select l.id, bp.id, t.sale_price, t.paid_amount, t.payment_status::text
    from buyer_request_lines l
    join buyer_requests r on r.id = l.request_id
    join buyer_purchases bp on bp.request_line_id = l.id
                           and bp.buyer_account_id = v_buyer.id
                           and bp.ended_at is null
    join tickets t on t.id = bp.ticket_id
   where l.request_id = p_request_id
     and r.buyer_account_id = v_buyer.id
     and l.status = 'assigned'
   order by l.position;
end;
$$;

-- -----------------------------------------------------------------------------
-- 5. Recordatorios y escalamiento de lo que nadie resuelve (V2-P-13, V2-P-15)
--
-- LA FRECUENCIA Y LOS LIMITES, EN UN SOLO SITIO. Decision tecnica reversible,
-- pendiente de revision del dueno (V2-D-58): cambiar una cifra es reemplazar
-- esta funcion.
-- -----------------------------------------------------------------------------
create function purchase_followup_policy()
returns table (
  -- Tiempo desde que vencio el plazo de revision hasta el segundo recordatorio.
  second_reminder_after interval,
  -- Tiempo desde que vencio el plazo de revision hasta escalar.
  escalation_after      interval,
  -- Cuanto se mira hacia atras una compra vencida sin pago para avisarla.
  expiry_lookback       interval,
  -- Tope de filas por pasada de cada tarea.
  batch_limit           integer
)
language sql
immutable
as $$
  select interval '24 hours', interval '48 hours', interval '24 hours', 200
$$;

comment on function purchase_followup_policy() is
  'P03 (0095): plazos del segundo recordatorio (24 h tras vencer la revision) y del escalamiento agregado (48 h). Decision tecnica pendiente de revision del dueno (V2-D-58).';

-- 5.1 La compra vencida sin pago: se marca UNA vez. El disparador de arriba
-- avisa al comprador y la 0094 actualiza las pantallas. No libera nada: los
-- apartados vencidos ya no cuentan en ninguna lectura.
create function process_expired_buyer_requests()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_policy  record;
  v_request record;
  v_count   integer := 0;
begin
  select * into v_policy from purchase_followup_policy();
  for v_request in
    select r.id
      from buyer_requests r
     where r.payment_declared_at is null
       and r.cancelled_at is null
       and r.expiry_notified_at is null
       and r.expires_at <= now()
       and r.expires_at > now() - v_policy.expiry_lookback
       and r.assigned_count + r.returned_count < r.line_count
     order by r.expires_at
     limit v_policy.batch_limit
       for update skip locked
  loop
    update buyer_requests r set expiry_notified_at = now() where r.id = v_request.id;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- 5.2 Segundo recordatorio al vendedor y escalamiento por recuentos.
create function process_purchase_followups()
returns table (second_reminders integer, escalations integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_policy       record;
  v_request      record;
  v_seller       record;
  v_recipient    record;
  v_notification uuid;
  v_second       integer := 0;
  v_escalated    integer := 0;
  v_count        integer;
  v_day          text := to_char(now() at time zone 'America/Bogota', 'YYYY-MM-DD');
begin
  select * into v_policy from purchase_followup_policy();

  -- (a) El segundo recordatorio: una vez por compra, solo a un vendedor que
  -- todavia puede entrar a resolverla.
  for v_request in
    select r.id, r.organization_id, r.seller_id, r.reference, r.buyer_name, r.raffle_id,
           r.line_count - r.assigned_count - r.returned_count as pending_count
      from buyer_requests r
      join memberships m on m.organization_id = r.organization_id and m.profile_id = r.seller_id
      join profiles p on p.id = r.seller_id
     where r.payment_declared_at is not null
       and r.review_overdue_notified_at is not null
       and r.review_second_reminder_at is null
       and r.review_due_at + v_policy.second_reminder_after <= now()
       and r.assigned_count + r.returned_count < r.line_count
       and m.is_active and p.is_active
     order by r.review_due_at
     limit v_policy.batch_limit
       for update of r skip locked
  loop
    v_notification := null;
    insert into notifications (
      organization_id, recipient_profile_id, actor_profile_id, kind, entity_type, entity_id, data
    ) values (
      v_request.organization_id, v_request.seller_id, null,
      'buyer_request.review_second_reminder', 'buyer_request', v_request.id,
      jsonb_build_object(
        'reference', v_request.reference,
        'pending_count', v_request.pending_count,
        'raffle_name', (select r.name from raffles r where r.id = v_request.raffle_id),
        'buyer_first_name', split_part(v_request.buyer_name, ' ', 1)
      )
    )
    on conflict do nothing
    returning id into v_notification;

    if v_notification is not null and exists (
      select 1 from push_subscriptions s
       where s.profile_id = v_request.seller_id and s.revoked_at is null
    ) then
      insert into push_outbox (notification_id, payload)
      values (v_notification, jsonb_build_object(
        'kind', 'buyer_request.review_second_reminder', 'entity_id', v_request.id));
    end if;

    update buyer_requests r set review_second_reminder_at = now() where r.id = v_request.id;
    v_second := v_second + 1;
  end loop;

  -- (b) El escalamiento: por vendedor, con CUANTAS compras lleva sin resolver.
  -- Lo recibe su vendedor a cargo; si no tiene —o no esta activo—, el Dueno y
  -- los Administradores. Sin clientes, importes ni referencias (BR-Y102).
  for v_seller in
    select r.organization_id, r.seller_id
      from buyer_requests r
     where r.payment_declared_at is not null
       and r.review_escalated_at is null
       and r.review_due_at + v_policy.escalation_after <= now()
       and r.assigned_count + r.returned_count < r.line_count
     group by r.organization_id, r.seller_id
     limit v_policy.batch_limit
  loop
    select count(*)::integer into v_count
      from buyer_requests r
     where r.organization_id = v_seller.organization_id
       and r.seller_id = v_seller.seller_id
       and r.payment_declared_at is not null
       and r.review_due_at <= now()
       and r.assigned_count + r.returned_count < r.line_count;

    for v_recipient in
      with parent as (
        select pm.profile_id
          from memberships sm
          join memberships pm on pm.organization_id = sm.organization_id
                             and pm.profile_id = sm.parent_seller_id
                             and pm.is_active
          join profiles pp on pp.id = pm.profile_id and pp.is_active
         where sm.organization_id = v_seller.organization_id
           and sm.profile_id = v_seller.seller_id
      )
      select profile_id, 'team'::text as audience from parent
      union all
      select m.profile_id, 'staff'::text
        from memberships m
        join profiles p on p.id = m.profile_id and p.is_active
       where m.organization_id = v_seller.organization_id
         and m.role in ('owner', 'admin')
         and m.is_active
         and not exists (select 1 from parent)
    loop
      v_notification := null;
      insert into notifications (
        organization_id, recipient_profile_id, actor_profile_id, kind, entity_type, entity_id, data
      ) values (
        v_seller.organization_id, v_recipient.profile_id, null,
        'sales.attention_escalation', 'seller', v_seller.seller_id,
        jsonb_build_object(
          'seller_name', (select p.full_name from profiles p where p.id = v_seller.seller_id),
          'count', v_count,
          'day', v_day,
          'audience', v_recipient.audience
        )
      )
      on conflict do nothing
      returning id into v_notification;

      if v_notification is not null then
        v_escalated := v_escalated + 1;
        if exists (select 1 from push_subscriptions s
                    where s.profile_id = v_recipient.profile_id and s.revoked_at is null) then
          insert into push_outbox (notification_id, payload)
          values (v_notification, jsonb_build_object(
            'kind', 'sales.attention_escalation', 'entity_id', v_seller.seller_id));
        end if;
      end if;
    end loop;

    -- Cada compra escala una vez: el aviso siguiente llega cuando OTRA cruza el plazo.
    update buyer_requests r
       set review_escalated_at = now()
     where r.organization_id = v_seller.organization_id
       and r.seller_id = v_seller.seller_id
       and r.payment_declared_at is not null
       and r.review_escalated_at is null
       and r.review_due_at + v_policy.escalation_after <= now()
       and r.assigned_count + r.returned_count < r.line_count;
  end loop;

  return query select v_second, v_escalated;
end;
$$;

-- 5.3 El aviso de un abono avisado dice de QUE CLIENTE es. Lo lee su vendedor,
-- que ya lo tiene en su cartera. Se completa al guardar el aviso, sin tocar
-- `buyer_declare_installment` (0091).
create function notifications_name_installment_client()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_name text;
begin
  begin
    select split_part(c.name, ' ', 1) into v_name
      from buyer_payment_reports rp
      join buyer_purchases bp on bp.id = rp.purchase_id
      join clients c on c.id = bp.client_id
     where rp.id = (new.data ->> 'report_id')::uuid
       and bp.seller_id = new.recipient_profile_id;
    if v_name is not null and v_name <> '' then
      new.data := new.data || jsonb_build_object('client_first_name', v_name);
    end if;
  exception when others then
    -- Sin el nombre el aviso sigue siendo cierto.
    null;
  end;
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 6. Realtime Sync: la bandeja del comprador y la compra vencida (0094)
-- -----------------------------------------------------------------------------
create function sync_buyer_notifications()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform sync_emit_buyer(new.buyer_account_id, 'notification', null);
  return null;
end;
$$;

-- -----------------------------------------------------------------------------
-- 7. Privilegios
-- -----------------------------------------------------------------------------
revoke all on function buyer_notify(uuid, text, text, uuid, text, jsonb) from public, anon, authenticated;
revoke all on function buyer_notification_context(buyer_requests) from public, anon, authenticated;
revoke all on function buyer_notify_operation() from public, anon, authenticated;
revoke all on function buyer_notify_payment() from public, anon, authenticated;
revoke all on function buyer_notify_request_changes() from public, anon, authenticated;
revoke all on function sync_buyer_notifications() from public, anon, authenticated;
revoke all on function notifications_name_installment_client() from public, anon, authenticated;
revoke all on function purchase_followup_policy() from public, anon, authenticated;
revoke all on function process_expired_buyer_requests() from public, anon, authenticated;
revoke all on function process_purchase_followups() from public, anon, authenticated;

revoke execute on function buyer_notification_feed(integer) from public, anon;
grant execute on function buyer_notification_feed(integer) to authenticated;
revoke execute on function buyer_notifications_unread_count() from public, anon;
grant execute on function buyer_notifications_unread_count() to authenticated;
revoke execute on function buyer_mark_notifications_read(uuid[]) from public, anon;
grant execute on function buyer_mark_notifications_read(uuid[]) to authenticated;
revoke execute on function buyer_request_line_payments(uuid) from public, anon;
grant execute on function buyer_request_line_payments(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 8. Lo que toca tablas vivas, al final (convencion de la 0085)
-- -----------------------------------------------------------------------------
do $seccion8$
begin
  alter table buyer_requests
    add column expiry_notified_at        timestamptz,
    add column review_second_reminder_at timestamptz,
    add column review_escalated_at       timestamptz;

  comment on column buyer_requests.expiry_notified_at is
    'Cuando se aviso al comprador de que su reserva vencio sin pago (0095). Una marca: no decide el vencimiento.';
  comment on column buyer_requests.review_second_reminder_at is
    'Cuando se envio el segundo recordatorio al vendedor (0095, V2-P-13). Una vez por compra.';
  comment on column buyer_requests.review_escalated_at is
    'Cuando esta compra entro en un escalamiento agregado (0095, V2-P-13). Una vez por compra.';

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
      'buyer_request.payment_resent',
      'buyer_request.review_second_reminder',
      'sales.attention_escalation'
    ));

  comment on constraint notifications_kind_check on notifications is
    'Kinds de equipo (0023), de loteria (0037), de recordatorio de pago (0052), de premios (0058), de fechas de una rifa (0064), de solicitudes del catalogo (0085), de pagos declarados, revision vencida y cancelacion (0091), del comprobante reenviado (0093) y del segundo recordatorio y el escalamiento agregado (0095). El texto no vive aqui (I-030).';

  -- Una vez por compra, y un escalamiento por vendedor, destinatario y dia.
  create unique index notifications_buyer_review_second_reminder_once
    on notifications (recipient_profile_id, entity_id)
    where kind = 'buyer_request.review_second_reminder';
  create unique index notifications_sales_escalation_once
    on notifications (recipient_profile_id, entity_id, (data ->> 'day'))
    where kind = 'sales.attention_escalation';

  -- Los avisos del comprador.
  create constraint trigger buyer_notify_operation
    after insert on buyer_request_operations
    deferrable initially deferred
    for each row execute function buyer_notify_operation();

  create constraint trigger buyer_notify_payment
    after insert on payments
    deferrable initially deferred
    for each row execute function buyer_notify_payment();

  create trigger buyer_notify_request_changes
    after update on buyer_requests
    for each row
    when (
      old.attention_flagged_at is distinct from new.attention_flagged_at
      or old.cancelled_at is distinct from new.cancelled_at
      or old.expiry_notified_at is distinct from new.expiry_notified_at
    )
    execute function buyer_notify_request_changes();

  create trigger notifications_name_installment_client
    before insert on notifications
    for each row
    when (new.kind = 'buyer_purchase.payment_reported')
    execute function notifications_name_installment_client();

  create trigger sync_buyer_notifications
    after insert or update of read_at on buyer_notifications
    for each row execute function sync_buyer_notifications();
end
$seccion8$;

-- La compra vencida tambien mueve la disponibilidad del catalogo (0094).
create or replace function sync_buyer_requests()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform sync_emit_user(new.seller_id, 'purchase', new.id);
  perform sync_emit_buyer(new.buyer_account_id, 'purchase', new.id);

  if tg_op = 'INSERT'
     or new.assigned_count is distinct from old.assigned_count
     or new.returned_count is distinct from old.returned_count
     or new.cancelled_at is distinct from old.cancelled_at
     or new.expires_at is distinct from old.expires_at
     or new.expiry_notified_at is distinct from old.expiry_notified_at then
    perform sync_emit_catalog(new.organization_id, new.seller_id);
  end if;
  return null;
end;
$$;

-- `cron.schedule` REEMPLAZA el job del mismo nombre (patron de la 0052).
select cron.schedule(
  'buyer-purchases-expired',
  '* * * * *',
  $cron$select public.process_expired_buyer_requests()$cron$
);
select cron.schedule(
  'buyer-purchase-followups',
  '*/5 * * * *',
  $cron$select public.process_purchase_followups()$cron$
);

-- =============================================================================
-- Nota de reversion
--
-- `supabase/recovery/0095_a_0094.sql` deshace esta migracion: quita los dos
-- trabajos programados, los disparadores, las funciones, la tabla
-- `buyer_notifications` y las tres columnas de `buyer_requests`, y devuelve la
-- restriccion de `notifications.kind` y `sync_buyer_requests` a como estaban.
-- Se pierden la bandeja de los compradores y los avisos de segundo recordatorio
-- y de escalamiento; ninguna compra, boleta ni pago cambia.
-- =============================================================================
