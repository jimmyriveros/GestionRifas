-- =============================================================================
-- 0096 — I-234: un aviso por ACONTECIMIENTO, y ninguna marca sin su aviso
--        (D-284; corrige la 0095 y la 0091 en el Notification Engine de V2)
--
-- El defecto tenia dos caras, con una causa comun:
--
--   1. LA CLAVE NO IDENTIFICABA EL HECHO. «Tu compra vencio» se guardaba con la
--      clave fija 'expired' por cuenta de comprador; la cancelacion por la salida
--      del vendedor, con 'cancelled'; «no encuentra tu pago», con el segundo de la
--      marca. Y el primer recordatorio al vendedor de una compra con el pago
--      avisado era unico por compra PARA SIEMPRE, aunque «No encuentro el pago» y
--      un reenvio del comprobante abren un plazo nuevo. Resultado: un hecho nuevo
--      y legitimo chocaba con uno anterior y se descartaba en silencio.
--
--   2. LA MARCA SE PONIA AUNQUE EL AVISO NO QUEDARA GUARDADO. Los trabajos
--      marcaban la compra (avisada, recordada, escalada) sin comprobar que su
--      aviso existiera: por un choque de clave, por un fallo al guardar, o —en
--      el escalamiento— porque el aviso del dia ya existia y la compra nueva no
--      entraba en su recuento.
--
-- La regla que queda (purchase-sales-v2/ARCHITECTURE.md §13.3):
--
--   * La clave de deduplicacion es la IDENTIDAD DEL ACONTECIMIENTO: la entidad
--     afectada y, si el mismo hecho puede repetirse sobre ella, lo que distingue
--     cada vez (la operacion, el pago, la marca, el ciclo de revision, el dia).
--     Nunca solo el tipo y el destinatario.
--   * Un trabajo que marca algo COMO AVISADO lo hace en la misma transaccion que
--     el aviso y solo si el aviso de ESE acontecimiento quedo guardado; cada
--     compra (o cada vendedor) va en su propia subtransaccion: si su aviso
--     falla, su marca no se pone y la siguiente ejecucion lo reintenta.
--   * Un aviso agrupado (el escalamiento) se ACTUALIZA en vez de descartarse:
--     el mismo aviso del dia con el recuento nuevo y otra vez sin leer.
--
-- Lo que NO cambia: los textos (no viven aqui, I-030), los destinatarios, la
-- politica de plazos (`purchase_followup_policy`), Realtime (las senales siguen
-- saliendo de los disparadores de la 0094), el envio al telefono (`push_outbox`
-- solo recibe un aviso nuevo o uno que vuelve a estar sin leer), ninguna compra,
-- boleta, pago ni saldo. No se reenvia ningun aviso historico ni se borra
-- ninguna marca: lo ya marcado sigue marcado.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Avisos del comprador: la compra en la clave
-- -----------------------------------------------------------------------------
create or replace function buyer_notify_request_changes()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  begin
    -- Cada marca es un hecho propio: la compra y el instante de la marca.
    if old.attention_flagged_at is null and new.attention_flagged_at is not null then
      perform buyer_notify(
        new.buyer_account_id, 'purchase.payment_not_found', 'purchase', new.id,
        'flag:' || new.id::text || ':' ||
          (extract(epoch from new.attention_flagged_at) * 1000000)::bigint::text,
        buyer_notification_context(new)
      );
    end if;

    -- Una compra se cancela una vez.
    if old.cancelled_at is null and new.cancelled_at is not null and new.cancelled_by = 'seller_inactive' then
      perform buyer_notify(
        new.buyer_account_id, 'purchase.cancelled', 'purchase', new.id,
        'cancelled:' || new.id::text,
        buyer_notification_context(new) || jsonb_build_object('reason', 'seller_inactive')
      );
    end if;

    -- Una compra vence una vez.
    if old.expiry_notified_at is null and new.expiry_notified_at is not null then
      perform buyer_notify(
        new.buyer_account_id, 'purchase.expired', 'purchase', new.id,
        'expired:' || new.id::text,
        buyer_notification_context(new)
      );
    end if;
  exception when others then
    -- El hecho ya esta guardado: un aviso que falla no lo revierte. Los TRABAJOS
    -- que marcan una compra comprueban despues que su aviso exista.
    raise warning 'buyer_notify_request_changes: %', sqlerrm;
  end;
  return null;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. El primer recordatorio al vendedor: uno por CICLO de revision
--
-- El ciclo es el plazo de revision persistido de la compra (`review_due_at`, en
-- microsegundos): «No encuentro el pago» y un reenvio del comprobante abren uno
-- nuevo, y su recordatorio es otro hecho. El aviso del pago declarado sigue
-- siendo uno por compra.
-- -----------------------------------------------------------------------------
create or replace function buyer_review_cycle_key(p_review_due_at timestamptz)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select (extract(epoch from p_review_due_at) * 1000000)::bigint::text
$$;

comment on function buyer_review_cycle_key(timestamptz) is
  'I-234 (0096): la clave del ciclo de revision de una compra: su review_due_at en microsegundos. Interna.';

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
  v_data         jsonb;
begin
  select * into v_request from buyer_requests r where r.id = p_request_id;
  select r.name into v_raffle_name from raffles r where r.id = v_request.raffle_id;

  v_data := jsonb_build_object(
    'reference', v_request.reference,
    'pending_count', v_request.line_count - v_request.assigned_count - v_request.returned_count,
    'raffle_name', v_raffle_name,
    'buyer_first_name', split_part(v_request.buyer_name, ' ', 1)
  );
  if p_kind = 'buyer_request.review_overdue' then
    v_data := v_data || jsonb_build_object('cycle', buyer_review_cycle_key(v_request.review_due_at));
  end if;

  insert into notifications (
    organization_id, recipient_profile_id, actor_profile_id,
    kind, entity_type, entity_id, data
  ) values (
    v_request.organization_id, v_request.seller_id, null,
    p_kind, 'buyer_request', v_request.id, v_data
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

-- -----------------------------------------------------------------------------
-- 3. La compra vencida sin pago: la marca, solo con su aviso guardado
-- -----------------------------------------------------------------------------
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
    select r.id, r.buyer_account_id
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
    begin
      -- El aviso lo escribe `buyer_notify_request_changes` al poner la marca.
      update buyer_requests r set expiry_notified_at = now() where r.id = v_request.id;
      if not exists (
        select 1 from buyer_notifications n
         where n.buyer_account_id = v_request.buyer_account_id
           and n.kind = 'purchase.expired'
           and n.dedupe_key = 'expired:' || v_request.id::text
      ) then
        raise exception 'I-234: el aviso de vencida de la compra % no quedo guardado', v_request.id;
      end if;
      v_count := v_count + 1;
    exception when others then
      raise warning 'process_expired_buyer_requests(%): %', v_request.id, sqlerrm;
    end;
  end loop;
  return v_count;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. Segundo recordatorio y escalamiento: cada marca, con su aviso
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 5. Privilegios (los de siempre; la funcion nueva, interna)
-- -----------------------------------------------------------------------------
revoke all on function buyer_review_cycle_key(timestamptz) from public, anon, authenticated;
revoke all on function buyer_notify_request_changes() from public, anon, authenticated;
revoke all on function buyer_notify_payment_report(uuid, text) from public, anon, authenticated;
revoke all on function process_due_payment_reviews() from public, anon, authenticated;
grant execute on function process_due_payment_reviews() to service_role;
revoke all on function process_expired_buyer_requests() from public, anon, authenticated;
revoke all on function process_purchase_followups() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 6. Lo que toca tablas vivas, al final (convencion de la 0085)
--
-- El primer recordatorio pasa de unico por compra a unico por compra y CICLO.
-- Los avisos de antes no llevan ciclo (`data ->> 'cycle'` nulo) y ya eran unicos
-- por compra: siguen siendolo. Nada se reescribe.
-- -----------------------------------------------------------------------------
do $seccion6$
begin
  drop index notifications_buyer_review_overdue_once;
  create unique index notifications_buyer_review_overdue_cycle_once
    on notifications (recipient_profile_id, entity_id, (data ->> 'cycle'))
    where kind = 'buyer_request.review_overdue';
  comment on index notifications_buyer_review_overdue_cycle_once is
    'I-234 (0096): un primer recordatorio por compra y ciclo de revision. Los de antes de la 0096 no tienen ciclo.';
end
$seccion6$;

-- =============================================================================
-- Nota de reversion
--
-- `supabase/recovery/0096_a_0095.sql` devuelve las cinco funciones a la 0091 y
-- la 0095, quita `buyer_review_cycle_key` y, si no hay dos recordatorios de la
-- misma compra en ciclos distintos, vuelve a crear el indice de antes (si los
-- hay, conserva el nuevo y lo dice). No toca avisos, marcas, compras ni pagos.
-- =============================================================================
