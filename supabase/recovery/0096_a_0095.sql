-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0096 al de la 0095 (I-234, D-284)
--
-- NO es una migración: vive fuera de `supabase/migrations/` para que la CLI no la
-- aplique nunca sola. Se ejecuta a mano, y ANTES que `0095_a_0094.sql` si se van a
-- deshacer las dos. La 0096 es SOLO LOCAL.
--
-- QUÉ CONSERVA: todos los avisos (internos y del comprador), todas las marcas de
-- `buyer_requests`, compras, boletas, pagos y saldos. No reescribe ni borra nada.
--
-- QUÉ VUELVE, a sabiendas: el defecto I-234 —la clave fija del aviso de compra
-- vencida y de la cancelación por salida del vendedor, el primer recordatorio único
-- por compra y el escalamiento que marca compras sin actualizar el aviso del día—.
--
-- El índice del primer recordatorio: si después de la 0096 una compra ya tiene dos
-- recordatorios de ciclos distintos, el índice de antes (único por compra) no se
-- puede volver a crear; entonces se CONSERVA el de la 0096 y se avisa. Con el índice
-- nuevo y las funciones de antes no se duplica nada: la marca de la compra sigue
-- impidiendo un segundo aviso del mismo ciclo.
--
-- Las cinco funciones de abajo son las de la 0091 y la 0095, copiadas tal cual por
-- un script (build/purchase-sales-v2/p03-revision/gen-reverso-0096.mjs).
--
-- Se ejecuta entero o nada (una transacción). El código de la aplicación no cambia
-- con la 0096: no hay que volver a otro código.
-- =============================================================================
begin;

-- buyer_notify_request_changes, como en la 0095.
create or replace function buyer_notify_request_changes()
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

-- buyer_notify_payment_report, como en la 0091.
create or replace function buyer_notify_payment_report(p_request_id uuid, p_kind text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_request      buyer_requests%rowtype;
  v_raffle_name  text;
  v_notification uuid;
begin
  select * into v_request from buyer_requests r where r.id = p_request_id;
  select r.name into v_raffle_name from raffles r where r.id = v_request.raffle_id;

  insert into notifications (
    organization_id, recipient_profile_id, actor_profile_id,
    kind, entity_type, entity_id, data
  ) values (
    v_request.organization_id, v_request.seller_id, null,
    p_kind, 'buyer_request', v_request.id,
    jsonb_build_object(
      'reference', v_request.reference,
      'pending_count', v_request.line_count - v_request.assigned_count - v_request.returned_count,
      'raffle_name', v_raffle_name,
      'buyer_first_name', split_part(v_request.buyer_name, ' ', 1)
    )
  )
  on conflict do nothing
  returning id into v_notification;

  -- Solo el pago declarado y su recordatorio llegan al telefono; la cancelacion
  -- se queda en la campana.
  if v_notification is not null
     and p_kind in ('buyer_request.payment_reported', 'buyer_request.review_overdue')
     and exists (
       select 1 from push_subscriptions s
        where s.profile_id = v_request.seller_id and s.revoked_at is null
     ) then
    insert into push_outbox (notification_id, payload)
    values (v_notification, jsonb_build_object('kind', p_kind, 'entity_id', v_request.id));
  end if;
end;
$$;

-- process_due_payment_reviews, como en la 0091.
create or replace function process_due_payment_reviews()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_request record;
  v_count   integer := 0;
begin
  for v_request in
    select r.id
      from buyer_requests r
     where r.payment_declared_at is not null
       and r.review_overdue_notified_at is null
       and r.review_due_at <= now()
       and r.assigned_count + r.returned_count < r.line_count
     order by r.review_due_at
     limit 200
       for update skip locked
  loop
    perform buyer_notify_payment_report(v_request.id, 'buyer_request.review_overdue');
    update buyer_requests r set review_overdue_notified_at = now() where r.id = v_request.id;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- process_expired_buyer_requests, como en la 0095.
create or replace function process_expired_buyer_requests()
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

-- process_purchase_followups, como en la 0095.
create or replace function process_purchase_followups()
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

-- La clave del ciclo deja de existir (solo la usaban las funciones de la 0096).
drop function buyer_review_cycle_key(timestamptz);

-- Los privilegios, como estaban.
revoke all on function buyer_notify_request_changes() from public, anon, authenticated;
revoke all on function buyer_notify_payment_report(uuid, text) from public, anon, authenticated;
revoke all on function process_due_payment_reviews() from public, anon, authenticated;
grant execute on function process_due_payment_reviews() to service_role;
revoke all on function process_expired_buyer_requests() from public, anon, authenticated;
revoke all on function process_purchase_followups() from public, anon, authenticated;

-- El índice del primer recordatorio.
do $indice$
begin
  if exists (
    select 1
      from notifications n
     where n.kind = 'buyer_request.review_overdue'
     group by n.recipient_profile_id, n.entity_id
    having count(*) > 1
  ) then
    raise warning '0096_a_0095: hay compras con recordatorios de dos ciclos; se conserva el índice de la 0096 (notifications_buyer_review_overdue_cycle_once).';
  else
    drop index notifications_buyer_review_overdue_cycle_once;
    create unique index notifications_buyer_review_overdue_once
      on notifications (recipient_profile_id, entity_id)
      where kind = 'buyer_request.review_overdue';
  end if;
end
$indice$;

delete from supabase_migrations.schema_migrations where version = '0096';

commit;
