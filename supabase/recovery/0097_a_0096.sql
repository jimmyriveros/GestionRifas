-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0097 al de la 0096 (D-285)
--
-- NO es una migración: vive fuera de `supabase/migrations/` para que la CLI no la
-- aplique nunca sola. Se ejecuta a mano, y ANTES que `0096_a_0095.sql` si se van a
-- deshacer las dos. La 0097 es SOLO LOCAL.
--
-- QUÉ CONSERVA: todos los avisos, todas las marcas de `buyer_requests`, compras,
-- boletas, pagos y saldos. No reescribe ni borra ningún aviso.
--
-- QUÉ VUELVE, a sabiendas: el segundo recordatorio y el escalamiento, una sola vez
-- por compra aunque el comprador reenvíe el comprobante; y el reenvío vuelve a
-- poder aplazar el escalamiento. Se pierde la columna `review_cycle` (el número
-- de ciclo se puede volver a contar en la bitácora: `buyer_request.payment_resend`).
--
-- El índice del segundo recordatorio: si después de la 0097 una compra ya tiene dos
-- segundos recordatorios de ciclos distintos, el índice de antes (único por compra)
-- no se puede volver a crear; entonces se CONSERVA el de la 0097 y se avisa.
--
-- Las funciones de abajo son las de la 0093 y la 0096, copiadas tal cual por un
-- script (build/purchase-sales-v2/p03-cierre/gen-reversos.mjs).
--
-- Se ejecuta entero o nada (una transacción).
-- =============================================================================
begin;

-- buyer_declare_payment, como en la 0093.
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

-- process_purchase_followups, como en la 0096.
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
  v_existing     record;
  v_notification uuid;
  v_data         jsonb;
  v_crossing     uuid[];
  v_resurfaced   boolean;
  v_recipients   integer;
  v_second       integer := 0;
  v_escalated    integer := 0;
  v_count        integer;
  v_day          text := to_char(now() at time zone 'America/Bogota', 'YYYY-MM-DD');
begin
  select * into v_policy from purchase_followup_policy();

  -- (a) El segundo recordatorio: una vez por compra, solo a un vendedor que
  -- todavia puede entrar a resolverla, y solo marcado si su aviso existe.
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
    begin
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

      if v_notification is null and not exists (
        select 1 from notifications n
         where n.kind = 'buyer_request.review_second_reminder'
           and n.recipient_profile_id = v_request.seller_id
           and n.entity_id = v_request.id
      ) then
        raise exception 'I-234: el segundo recordatorio de la compra % no quedo guardado', v_request.id;
      end if;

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
    exception when others then
      raise warning 'process_purchase_followups, segundo recordatorio (%): %', v_request.id, sqlerrm;
    end;
  end loop;

  -- (b) El escalamiento: por vendedor, con CUANTAS compras lleva sin resolver.
  -- Lo recibe su vendedor a cargo; si no tiene —o no esta activo—, el Dueno y
  -- los Administradores. Sin clientes, importes ni referencias (BR-Y102).
  -- El aviso es UNO por destinatario, vendedor y dia: si otra compra cruza el
  -- plazo ese mismo dia, ese aviso se ACTUALIZA con el recuento nuevo y vuelve
  -- a quedar sin leer. Las compras se marcan solo con todos los avisos al dia.
  for v_seller in
    select distinct r.organization_id, r.seller_id
      from buyer_requests r
     where r.payment_declared_at is not null
       and r.review_escalated_at is null
       and r.review_due_at + v_policy.escalation_after <= now()
       and r.assigned_count + r.returned_count < r.line_count
     limit v_policy.batch_limit
  loop
    begin
      -- Las que cruzan el plazo, bloqueadas: una ejecucion a la vez las cuenta.
      select coalesce(array_agg(c.id), '{}') into v_crossing
        from (
          select r.id
            from buyer_requests r
           where r.organization_id = v_seller.organization_id
             and r.seller_id = v_seller.seller_id
             and r.payment_declared_at is not null
             and r.review_escalated_at is null
             and r.review_due_at + v_policy.escalation_after <= now()
             and r.assigned_count + r.returned_count < r.line_count
             for update skip locked
        ) c;
      if cardinality(v_crossing) = 0 then
        -- Otra ejecucion las tiene en este momento.
        continue;
      end if;

      select count(*)::integer into v_count
        from buyer_requests r
       where r.organization_id = v_seller.organization_id
         and r.seller_id = v_seller.seller_id
         and r.payment_declared_at is not null
         and r.review_due_at <= now()
         and r.assigned_count + r.returned_count < r.line_count;

      v_recipients := 0;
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
        v_data := jsonb_build_object(
          'seller_name', (select p.full_name from profiles p where p.id = v_seller.seller_id),
          'count', v_count,
          'day', v_day,
          'audience', v_recipient.audience
        );

        select n.id, n.read_at into v_existing
          from notifications n
         where n.kind = 'sales.attention_escalation'
           and n.recipient_profile_id = v_recipient.profile_id
           and n.entity_id = v_seller.seller_id
           and n.data ->> 'day' = v_day;

        if not found then
          insert into notifications (
            organization_id, recipient_profile_id, actor_profile_id, kind, entity_type, entity_id, data
          ) values (
            v_seller.organization_id, v_recipient.profile_id, null,
            'sales.attention_escalation', 'seller', v_seller.seller_id, v_data
          )
          returning id into v_notification;
          v_resurfaced := true;
        else
          update notifications n
             set data = v_data, read_at = null, created_at = now()
           where n.id = v_existing.id
          returning n.id into v_notification;
          -- Solo vuelve al telefono si ya lo habia leido: sin leer, ya lo tiene.
          v_resurfaced := v_existing.read_at is not null;
        end if;

        if v_resurfaced and exists (
          select 1 from push_subscriptions s
           where s.profile_id = v_recipient.profile_id and s.revoked_at is null
        ) then
          insert into push_outbox (notification_id, payload)
          values (v_notification, jsonb_build_object(
            'kind', 'sales.attention_escalation', 'entity_id', v_seller.seller_id));
        end if;

        v_recipients := v_recipients + 1;
        v_escalated := v_escalated + 1;
      end loop;

      if v_recipients = 0 then
        raise exception 'I-234: nadie puede recibir el escalamiento del vendedor %', v_seller.seller_id;
      end if;

      update buyer_requests r
         set review_escalated_at = now()
       where r.id = any(v_crossing);
    exception when others then
      -- Ni avisos a medias ni compras marcadas: la siguiente ejecucion lo reintenta.
      raise warning 'process_purchase_followups, escalamiento (%): %', v_seller.seller_id, sqlerrm;
    end;
  end loop;

  return query select v_second, v_escalated;
end;
$$;

drop function purchase_review_cycle_policy();

revoke all on function process_purchase_followups() from public, anon, authenticated;
revoke execute on function buyer_declare_payment(uuid, uuid) from public, anon;
grant execute on function buyer_declare_payment(uuid, uuid) to authenticated;

do $indice$
begin
  if exists (
    select 1
      from notifications n
     where n.kind = 'buyer_request.review_second_reminder'
     group by n.recipient_profile_id, n.entity_id
    having count(*) > 1
  ) then
    raise warning '0097_a_0096: hay compras con segundos recordatorios de dos ciclos; se conserva el índice de la 0097 (notifications_buyer_review_second_reminder_cycle_once).';
  else
    drop index notifications_buyer_review_second_reminder_cycle_once;
    create unique index notifications_buyer_review_second_reminder_once
      on notifications (recipient_profile_id, entity_id)
      where kind = 'buyer_request.review_second_reminder';
  end if;
end
$indice$;

alter table buyer_requests drop constraint buyer_requests_review_cycle_positive;
alter table buyer_requests drop column review_cycle;

delete from supabase_migrations.schema_migrations where version = '0097';

commit;
