-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0100 al de la 0099 (V2-P-19, D-288)
--
-- NO es una migración: se ejecuta a mano, ANTES que `0099_a_0098.sql` si se van a
-- deshacer las dos. La 0100 es SOLO LOCAL.
--
-- QUÉ BORRA, a sabiendas: las suscripciones que son SOLO de un comprador y la cola
-- de entregas de avisos del comprador. En el esquema de antes no tienen dueño ni
-- aviso interno, así que no serían filas válidas. Una suscripción que también era
-- del perfil de la misma persona se queda como del perfil.
--
-- QUÉ CONSERVA: todos los avisos de la bandeja del comprador y del personal, todas
-- las suscripciones del personal y su cola. Ningún dato de negocio.
--
-- QUÉ VUELVE: el comprador deja de recibir avisos en el teléfono, y el despachador
-- deja de comprobar la época al entregar. La aplicación tiene que volver al código
-- de antes (el despachador lee `owner_epoch` de `claim_push_outbox`).
--
-- Las funciones de abajo son las de la 0053 y la 0054, copiadas tal cual por un
-- script (build/purchase-sales-v2/p03-cierre/gen-reversos.mjs).
--
-- Se ejecuta entero o nada (una transacción).
-- =============================================================================
begin;

delete from push_outbox where buyer_notification_id is not null;
delete from push_subscriptions where profile_id is null;
update push_subscriptions set buyer_account_id = null where buyer_account_id is not null;

drop trigger buyer_notifications_enqueue_push on buyer_notifications;
drop policy push_subscriptions_select_buyer on push_subscriptions;
drop function claim_push_outbox(integer);

-- upsert_push_subscription, como en la 0053.
create or replace function upsert_push_subscription(
  p_endpoint   text,
  p_p256dh     text,
  p_auth       text,
  p_user_agent text default null
)
returns push_subscriptions
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := require_auth();
  v_org uuid;
  v_row push_subscriptions;
begin
  -- Cualquier rol ACTIVO, no solo un vendedor: la campana la tiene todo el
  -- mundo. `current_org_ids()` ya comprueba de una vez que la membresia, el
  -- perfil y la organizacion siguen activos (BR-A04).
  select org into v_org from current_org_ids() as org limit 1;
  if v_org is null then
    raise exception 'Tu cuenta no está activa en ninguna organización.'
      using errcode = 'insufficient_privilege';
  end if;

  -- El `user_agent` se acota aqui y no con un CHECK: llega del navegador, es
  -- informativo y no vale la pena rechazar una suscripcion buena porque alguien
  -- tenga una cadena larguisima.
  insert into push_subscriptions (profile_id, endpoint, p256dh, auth, user_agent)
  values (v_uid, btrim(p_endpoint), btrim(p_p256dh), btrim(p_auth), left(p_user_agent, 400))
  on conflict (endpoint) do update
     set profile_id      = excluded.profile_id,
         p256dh          = excluded.p256dh,
         auth            = excluded.auth,
         user_agent      = excluded.user_agent,
         success_count   = 0,
         failure_count   = 0,
         last_success_at = null,
         last_failure_at = null,
         revoked_at      = null,
         revoked_reason  = null
  returning * into v_row;

  -- La bitacora anota QUE se activo y en que fila, nunca el endpoint ni las
  -- claves: `audit_logs` la lee el personal entero (BR-D04).
  perform write_audit_log(
    v_org, 'push_subscription.enable', 'push_subscription', v_row.id,
    null, null
  );

  return v_row;
end;
$$;

-- claim_push_outbox, como en la 0054.
create or replace function claim_push_outbox(p_limit integer default 50)
returns table (
  outbox_id       uuid,
  attempts        integer,
  payload         jsonb,
  notification_id uuid,
  subscription_id uuid,
  endpoint        text,
  p256dh          text,
  auth            text
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update push_outbox o
     set status = 'queued',
         last_error = 'Un despachador la dejó a medias.'
   where o.status = 'sending'
     and o.claimed_at < now() - push_claim_timeout();

  return query
  with tomadas as (
    select o.id
      from push_outbox o
     where o.status = 'queued'
       and o.next_attempt_at <= now()
     order by o.next_attempt_at
     limit greatest(coalesce(p_limit, 50), 1)
     for update skip locked
  ),
  marcadas as (
    update push_outbox o
       set status = 'sending',
           attempts = o.attempts + 1,
           claimed_at = now()
      from tomadas t
     where o.id = t.id
    returning o.id, o.attempts, o.payload, o.notification_id
  )
  select m.id, m.attempts, m.payload, m.notification_id,
         s.id, s.endpoint, s.p256dh, s.auth
    from marcadas m
    join notifications n on n.id = m.notification_id
    left join push_subscriptions s
      on s.profile_id = n.recipient_profile_id
     and s.revoked_at is null
   order by m.id;
end;
$$;

-- El comentario de la 0054 (se pierde al recrear la función).
comment on function claim_push_outbox(integer) is
  'BR-V02: toma un lote con skip locked y devuelve una fila por (aviso, dispositivo). Recupera antes las abandonadas.';

drop function upsert_buyer_push_subscription(text, text, text, text);
drop function delete_buyer_push_subscription(text);
drop function release_push_endpoint(text);
drop function push_delivery_check(uuid, uuid, integer);
drop function buyer_notifications_enqueue_push();
drop function buyer_push_kinds();
drop function push_buyer_can_receive(uuid);
drop function push_profile_can_receive(uuid);
drop function if exists current_buyer_account_id();

revoke execute on function claim_push_outbox(integer) from public, anon;
grant execute on function claim_push_outbox(integer) to service_role;

alter table push_outbox
  drop constraint push_outbox_one_source,
  drop column buyer_notification_id,
  alter column notification_id set not null;

alter table push_subscriptions
  drop constraint push_subscriptions_has_owner,
  drop constraint push_subscriptions_owner_epoch_positive,
  drop column buyer_account_id,
  drop column owner_epoch,
  alter column profile_id set not null;

delete from supabase_migrations.schema_migrations where version = '0100';

commit;
