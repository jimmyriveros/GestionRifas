-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0099 al de la 0098 (V2-P-18, D-287)
--
-- NO es una migración: se ejecuta a mano, ANTES que `0098_a_0097.sql` si se van a
-- deshacer las dos. La 0099 es SOLO LOCAL.
--
-- SE NIEGA si hay devoluciones de dinero pendientes abiertas: sin la tabla, esa
-- boleta parecería una pendiente cualquiera y se perdería que hay dinero que
-- devolver. Primero se confirman («Dinero devuelto») o se venden.
--
-- QUÉ CONSERVA: compras, líneas, boletas, pagos, saldos y avisos. Las boletas que
-- ya volvieron al catálogo con una resolución siguen devueltas; solo se pierde el
-- registro de la resolución (motivo, confirmaciones y evidencia).
--
-- QUÉ VUELVE, a sabiendas: I-232. Una boleta con el pago avisado vuelve a poder
-- devolverse al catálogo sin resolución. La aplicación tiene que volver al código
-- de antes (el menú vuelve a ofrecer «Devolver al catálogo»).
--
-- Las funciones de abajo son las de la 0095, la 0096 y la 0097, copiadas tal cual
-- por un script (build/purchase-sales-v2/p03-cierre/gen-reversos.mjs).
--
-- Se ejecuta entero o nada (una transacción).
-- =============================================================================
begin;

do $abiertas$
declare
  v_open integer;
begin
  select count(*) into v_open
    from buyer_line_resolutions
   where kind = 'refund_pending' and closed_at is null;
  if v_open > 0 then
    raise exception '0099_a_0098: hay % devoluciones de dinero pendientes abiertas. Confírmalas o véndelas antes de deshacer la 0099.', v_open;
  end if;
end
$abiertas$;

drop trigger buyer_request_lines_guard_declared_return on buyer_request_lines;

-- buyer_notify_operation, como en la 0095.
create or replace function buyer_notify_operation()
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

-- process_due_payment_reviews, como en la 0096.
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
    select r.id, r.seller_id, r.review_due_at
      from buyer_requests r
     where r.payment_declared_at is not null
       and r.review_overdue_notified_at is null
       and r.review_due_at <= now()
       and r.assigned_count + r.returned_count < r.line_count
     order by r.review_due_at
     limit 200
       for update skip locked
  loop
    begin
      perform buyer_notify_payment_report(v_request.id, 'buyer_request.review_overdue');
      -- La marca solo con el aviso de ESTE ciclo guardado.
      if not exists (
        select 1 from notifications n
         where n.kind = 'buyer_request.review_overdue'
           and n.recipient_profile_id = v_request.seller_id
           and n.entity_id = v_request.id
           and n.data ->> 'cycle' = buyer_review_cycle_key(v_request.review_due_at)
      ) then
        raise exception 'I-234: el recordatorio de la compra % no quedo guardado', v_request.id;
      end if;
      update buyer_requests r set review_overdue_notified_at = now() where r.id = v_request.id;
      v_count := v_count + 1;
    exception when others then
      -- Sin aviso no hay marca: la siguiente ejecucion lo reintenta.
      raise warning 'process_due_payment_reviews(%): %', v_request.id, sqlerrm;
    end;
  end loop;
  return v_count;
end;
$$;

-- process_purchase_followups, como en la 0097.
create or replace function process_purchase_followups()
returns table (second_reminders integer, escalations integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_policy       record;
  v_cycles       record;
  v_request      record;
  v_seller       record;
  v_recipient    record;
  v_existing     record;
  v_notification uuid;
  v_data         jsonb;
  v_cycle_key    text;
  v_crossing     uuid[];
  v_resurfaced   boolean;
  v_recipients   integer;
  v_second       integer := 0;
  v_escalated    integer := 0;
  v_count        integer;
  v_day          text := to_char(now() at time zone 'America/Bogota', 'YYYY-MM-DD');
begin
  select * into v_policy from purchase_followup_policy();
  select * into v_cycles from purchase_review_cycle_policy();

  -- (a) El segundo recordatorio: uno por compra y CICLO, solo a un vendedor que
  -- todavia puede entrar a resolverla, y solo marcado si su aviso existe.
  for v_request in
    select r.id, r.organization_id, r.seller_id, r.reference, r.buyer_name, r.raffle_id,
           r.review_due_at,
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
      v_cycle_key := buyer_review_cycle_key(v_request.review_due_at);
      insert into notifications (
        organization_id, recipient_profile_id, actor_profile_id, kind, entity_type, entity_id, data
      ) values (
        v_request.organization_id, v_request.seller_id, null,
        'buyer_request.review_second_reminder', 'buyer_request', v_request.id,
        jsonb_build_object(
          'reference', v_request.reference,
          'pending_count', v_request.pending_count,
          'raffle_name', (select r.name from raffles r where r.id = v_request.raffle_id),
          'buyer_first_name', split_part(v_request.buyer_name, ' ', 1),
          'cycle', v_cycle_key
        )
      )
      on conflict do nothing
      returning id into v_notification;

      if v_notification is null and not exists (
        select 1 from notifications n
         where n.kind = 'buyer_request.review_second_reminder'
           and n.recipient_profile_id = v_request.seller_id
           and n.entity_id = v_request.id
           and n.data ->> 'cycle' = v_cycle_key
      ) then
        raise exception 'D-285: el segundo recordatorio de la compra % no quedo guardado', v_request.id;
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
  -- Una compra cruza a las 48 horas de SU plazo o, desde el ciclo del tope, en la
  -- siguiente pasada (D-285).
  for v_seller in
    select distinct r.organization_id, r.seller_id
      from buyer_requests r
     where r.payment_declared_at is not null
       and r.review_escalated_at is null
       and (r.review_due_at + v_policy.escalation_after <= now()
            or r.review_cycle >= v_cycles.escalate_from_cycle)
       and r.assigned_count + r.returned_count < r.line_count
     limit v_policy.batch_limit
  loop
    begin
      -- Las que cruzan, bloqueadas: una ejecucion a la vez las cuenta.
      select coalesce(array_agg(c.id), '{}') into v_crossing
        from (
          select r.id
            from buyer_requests r
           where r.organization_id = v_seller.organization_id
             and r.seller_id = v_seller.seller_id
             and r.payment_declared_at is not null
             and r.review_escalated_at is null
             and (r.review_due_at + v_policy.escalation_after <= now()
                  or r.review_cycle >= v_cycles.escalate_from_cycle)
             and r.assigned_count + r.returned_count < r.line_count
             for update skip locked
        ) c;
      if cardinality(v_crossing) = 0 then
        continue;
      end if;

      -- Las que requieren atencion: plazo vencido, o en el ciclo del tope.
      select count(*)::integer into v_count
        from buyer_requests r
       where r.organization_id = v_seller.organization_id
         and r.seller_id = v_seller.seller_id
         and r.payment_declared_at is not null
         and (r.review_due_at <= now() or r.review_cycle >= v_cycles.escalate_from_cycle)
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
      raise warning 'process_purchase_followups, escalamiento (%): %', v_seller.seller_id, sqlerrm;
    end;
  end loop;

  return query select v_second, v_escalated;
end;
$$;

drop function seller_resolve_without_sale(uuid, uuid, uuid, text, text, boolean, boolean, text);
drop function seller_purchase_resolutions(uuid);
drop function buyer_purchase_resolutions(uuid);
drop function buyer_request_lines_guard_declared_return();
drop function buyer_request_awaiting_refund_only(uuid);

revoke all on function buyer_notify_operation() from public, anon, authenticated;
revoke all on function process_due_payment_reviews() from public, anon, authenticated;
grant execute on function process_due_payment_reviews() to service_role;
revoke all on function process_purchase_followups() from public, anon, authenticated;

do $tipo$
begin
  if exists (select 1 from buyer_notifications where kind = 'purchase.refund_pending') then
    raise warning '0099_a_0098: hay avisos de devolución pendiente guardados; se conserva el tipo en la restricción.';
  else
    alter table buyer_notifications drop constraint buyer_notifications_kind_check;
    alter table buyer_notifications add constraint buyer_notifications_kind_check check (kind in (
      'purchase.confirmed',
      'purchase.partially_confirmed',
      'purchase.tickets_returned',
      'purchase.payment_not_found',
      'purchase.expired',
      'purchase.cancelled',
      'payment.registered',
      'payment.ticket_paid'
    ));
  end if;
end
$tipo$;

drop table buyer_line_resolutions;

delete from supabase_migrations.schema_migrations where version = '0099';

commit;
