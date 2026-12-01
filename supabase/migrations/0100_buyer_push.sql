-- =============================================================================
-- 0100 — Avisos en el telefono del comprador, sin cruzar cuentas
--        (V2-P-19, Decision 6 del cierre de P03, D-288). SOLO LOCAL. ADITIVA.
--
-- QUE CAMBIA. Hasta aqui una suscripcion de push era de un PERFIL (personal o
-- vendedor) y la cola solo llevaba avisos internos. El comprador no tiene perfil
-- (BR-Y01), asi que no podia recibir nada en su telefono.
--
--   * `push_subscriptions` admite como dueno una cuenta de comprador. Una misma
--     fila puede tener los DOS duenos solo si son la misma persona (el vendedor
--     que tambien compra): lo deciden las RPC, que nunca mezclan personas.
--   * Cada cambio de dueno sube `owner_epoch`. El despachador lo lleva desde que
--     toma un aviso hasta que lo manda, y antes de mandarlo pregunta a la base si
--     el dispositivo sigue siendo de quien debe recibirlo (`push_delivery_check`).
--     Un aviso pendiente de una cuenta anterior nunca sale a la cuenta nueva.
--   * `push_outbox` admite un aviso de la bandeja del comprador. Uno por aviso
--     (indice unico): la deduplicacion de I-234 llega intacta al telefono.
--   * Lo que se manda al telefono del comprador son los seis acontecimientos del
--     encargo: compra confirmada, confirmacion parcial, abono registrado, boleta
--     pagada, requiere atencion y vencida o cancelada. El texto lo compone la
--     aplicacion y es generico (BR-V05): sin importes, telefonos ni cuentas.
--   * Al cerrar sesion y al entrar con otra cuenta en el mismo navegador, la
--     aplicacion libera el dispositivo (`release_push_endpoint`). Si eso no llega
--     —sin conexion, una pestana cerrada—, la comprobacion al entregar sigue
--     impidiendo el cruce: la base no depende de que el cierre de sesion funcione.
--
-- LO QUE SE CONSERVA: todas las suscripciones y todos los avisos en cola. Ninguna
-- fila existente cambia de dueno; las de antes empiezan en la epoca 1.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Quien puede recibir un aviso hoy
-- -----------------------------------------------------------------------------
create function push_profile_can_receive(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
      from profiles p
      join memberships m on m.profile_id = p.id and m.is_active
     where p.id = p_profile_id and p.is_active
  )
$$;

create function push_buyer_can_receive(p_buyer_account_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select app_feature_enabled('buyer_portal')
     and exists (select 1 from buyer_accounts b where b.id = p_buyer_account_id)
$$;

-- La cuenta de comprador de quien llama, para la politica de lectura de sus
-- dispositivos. Solo devuelve la PROPIA (la de `auth.uid()`), o nada.
create function current_buyer_account_id()
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select b.id from buyer_account_for_user((select auth.uid())) b
$$;

comment on function current_buyer_account_id() is
  'V2-P-19 (0100): la cuenta de comprador verificada de quien llama, o null. Para politicas de RLS.';

comment on function push_profile_can_receive(uuid) is
  'V2-P-19 (0100): el perfil sigue activo con alguna membresia activa. Al entregar, no al guardar. Interna.';
comment on function push_buyer_can_receive(uuid) is
  'V2-P-19 (0100): la cuenta de comprador existe y el portal esta encendido. Interna.';

-- -----------------------------------------------------------------------------
-- 2. Registrar el dispositivo: personal o vendedor (la 0053, con la epoca)
--
-- Igual que en la 0053, mas dos cosas: la cuenta de comprador de la MISMA persona
-- se conserva en la fila (el vendedor que tambien compra), la de otra persona se
-- quita; y si el dueno cambia, sube la epoca.
-- -----------------------------------------------------------------------------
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
  v_own_buyer uuid;
begin
  select org into v_org from current_org_ids() as org limit 1;
  if v_org is null then
    raise exception 'Tu cuenta no está activa en ninguna organización.'
      using errcode = 'insufficient_privilege';
  end if;

  select b.id into v_own_buyer from buyer_accounts b where b.auth_user_id = v_uid;

  insert into push_subscriptions (profile_id, endpoint, p256dh, auth, user_agent)
  values (v_uid, btrim(p_endpoint), btrim(p_p256dh), btrim(p_auth), left(p_user_agent, 400))
  on conflict (endpoint) do update
     set profile_id      = excluded.profile_id,
         buyer_account_id = case
           when push_subscriptions.buyer_account_id = v_own_buyer then v_own_buyer
         end,
         -- Sube solo si cambia la PERSONA: otro perfil, o una cuenta de comprador
         -- que no es la suya.
         owner_epoch     = push_subscriptions.owner_epoch + case
           when (push_subscriptions.profile_id is not null
                 and push_subscriptions.profile_id <> excluded.profile_id)
             or (push_subscriptions.buyer_account_id is not null
                 and push_subscriptions.buyer_account_id is distinct from v_own_buyer)
           then 1 else 0 end,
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

  perform write_audit_log(
    v_org, 'push_subscription.enable', 'push_subscription', v_row.id,
    null, null
  );

  return v_row;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. Registrar el dispositivo: comprador
-- -----------------------------------------------------------------------------
create function upsert_buyer_push_subscription(
  p_endpoint   text,
  p_p256dh     text,
  p_auth       text,
  p_user_agent text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
  v_id    uuid;
begin
  insert into push_subscriptions (buyer_account_id, endpoint, p256dh, auth, user_agent)
  values (v_buyer.id, btrim(p_endpoint), btrim(p_p256dh), btrim(p_auth), left(p_user_agent, 400))
  on conflict (endpoint) do update
     set buyer_account_id = excluded.buyer_account_id,
         -- El perfil de la MISMA persona se conserva; el de otra, no.
         profile_id      = case
           when push_subscriptions.profile_id = v_buyer.auth_user_id then push_subscriptions.profile_id
         end,
         -- Sube solo si cambia la PERSONA: otra cuenta de comprador, o un perfil
         -- que no es el suyo.
         owner_epoch     = push_subscriptions.owner_epoch + case
           when (push_subscriptions.buyer_account_id is not null
                 and push_subscriptions.buyer_account_id <> excluded.buyer_account_id)
             or (push_subscriptions.profile_id is not null
                 and push_subscriptions.profile_id <> v_buyer.auth_user_id)
           then 1 else 0 end,
         p256dh          = excluded.p256dh,
         auth            = excluded.auth,
         user_agent      = excluded.user_agent,
         success_count   = 0,
         failure_count   = 0,
         last_success_at = null,
         last_failure_at = null,
         revoked_at      = null,
         revoked_reason  = null
  returning id into v_id;
  return v_id;
end;
$$;

comment on function upsert_buyer_push_subscription(text, text, text, text) is
  'V2-P-19 (0100): registra o reasigna la suscripcion de ESTE dispositivo para la cuenta de comprador que llama. No recibe identificador de persona.';

-- «Este dispositivo ya no», del comprador. Borra solo si la fila es suya; si
-- tambien es de su perfil (la misma persona), se borra igual: es el mismo
-- navegador y la misma sesion.
create function delete_buyer_push_subscription(p_endpoint text)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
  v_id    uuid;
begin
  delete from push_subscriptions s
   where s.endpoint = btrim(p_endpoint)
     and s.buyer_account_id = v_buyer.id
  returning s.id into v_id;
  return v_id is not null;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. Liberar el dispositivo al cambiar de cuenta
--
-- Quien tiene el navegador en la mano tiene su direccion de push: es la prueba de
-- que puede apagarlo. Si la fila es de OTRA persona, se revoca y sube la epoca;
-- si es suya, nada. Solo responde `mine`, `released` o `none`: nunca de quien era.
-- -----------------------------------------------------------------------------
create function release_push_endpoint(p_endpoint text)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid   uuid := require_auth();
  v_buyer uuid;
  v_row   push_subscriptions%rowtype;
begin
  select b.id into v_buyer from buyer_accounts b where b.auth_user_id = v_uid;
  select * into v_row from push_subscriptions s where s.endpoint = btrim(p_endpoint) for update;
  if not found then
    return 'none';
  end if;
  if v_row.revoked_at is null
     and (v_row.profile_id = v_uid or (v_buyer is not null and v_row.buyer_account_id = v_buyer)) then
    return 'mine';
  end if;
  if v_row.revoked_at is null then
    update push_subscriptions s
       set revoked_at = now(),
           revoked_reason = 'Otra cuenta ingresó en este navegador.',
           owner_epoch = s.owner_epoch + 1
     where s.id = v_row.id;
  end if;
  return 'released';
end;
$$;

comment on function release_push_endpoint(text) is
  'V2-P-19 (0100): al entrar con otra cuenta en el mismo navegador, revoca la suscripcion de la anterior. Responde mine, released o none; nunca de quien era.';

-- -----------------------------------------------------------------------------
-- 5. Tomar avisos: internos y del comprador, al dueno de HOY
-- -----------------------------------------------------------------------------
drop function claim_push_outbox(integer);
create function claim_push_outbox(p_limit integer default 50)
returns table (
  outbox_id       uuid,
  attempts        integer,
  payload         jsonb,
  notification_id uuid,
  subscription_id uuid,
  endpoint        text,
  p256dh          text,
  auth            text,
  owner_epoch     integer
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
    returning o.id, o.attempts, o.payload, o.notification_id, o.buyer_notification_id
  )
  select m.id, m.attempts, m.payload, coalesce(m.notification_id, m.buyer_notification_id),
         s.id, s.endpoint, s.p256dh, s.auth, s.owner_epoch
    from marcadas m
    left join notifications n on n.id = m.notification_id
    left join buyer_notifications bn on bn.id = m.buyer_notification_id
    left join push_subscriptions s
      on s.revoked_at is null
     and (
       (n.id is not null and s.profile_id = n.recipient_profile_id
        and push_profile_can_receive(n.recipient_profile_id))
       or
       (bn.id is not null and s.buyer_account_id = bn.buyer_account_id
        and push_buyer_can_receive(bn.buyer_account_id))
     )
   order by m.id;
end;
$$;

comment on function claim_push_outbox(integer) is
  'BR-V02, V2-P-19 (0100): toma un lote con skip locked y devuelve una fila por (aviso, dispositivo) del destinatario de HOY, con la epoca del dispositivo.';

-- -----------------------------------------------------------------------------
-- 6. La ultima comprobacion, justo antes de mandar
-- -----------------------------------------------------------------------------
create function push_delivery_check(p_outbox_id uuid, p_subscription_id uuid, p_owner_epoch integer)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  return exists (
    select 1
      from push_outbox o
      join push_subscriptions s on s.id = p_subscription_id
      left join notifications n on n.id = o.notification_id
      left join buyer_notifications bn on bn.id = o.buyer_notification_id
     where o.id = p_outbox_id
       and o.status = 'sending'
       and s.revoked_at is null
       and s.owner_epoch = p_owner_epoch
       and (
         (n.id is not null and s.profile_id = n.recipient_profile_id
          and push_profile_can_receive(n.recipient_profile_id))
         or
         (bn.id is not null and s.buyer_account_id = bn.buyer_account_id
          and push_buyer_can_receive(bn.buyer_account_id))
       )
  );
end;
$$;

comment on function push_delivery_check(uuid, uuid, integer) is
  'V2-P-19 (0100): el dispositivo sigue siendo de quien debe recibir este aviso, con la misma epoca que cuando se tomo. Solo service_role.';

-- -----------------------------------------------------------------------------
-- 7. Del aviso del comprador a la cola: uno por aviso, solo los del encargo
-- -----------------------------------------------------------------------------
create function buyer_push_kinds()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select array[
    'purchase.confirmed',          -- compra confirmada
    'purchase.partially_confirmed',-- confirmacion parcial
    'payment.registered',          -- abono registrado
    'payment.ticket_paid',         -- boleta pagada
    'purchase.payment_not_found',  -- requiere atencion
    'purchase.expired',            -- vencida
    'purchase.cancelled'           -- cancelada
  ]
$$;

create function buyer_notifications_enqueue_push()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  begin
    if new.kind = any(buyer_push_kinds()) and exists (
      select 1 from push_subscriptions s
       where s.buyer_account_id = new.buyer_account_id and s.revoked_at is null
    ) then
      insert into push_outbox (buyer_notification_id, payload)
      values (new.id, jsonb_build_object(
        'kind', new.kind, 'entity_id', new.entity_id, 'entity_type', new.entity_type))
      on conflict do nothing;
    end if;
  exception when others then
    -- La campana ya esta guardada: el telefono es una mejora y no la revierte.
    raise warning 'buyer_notifications_enqueue_push(%): %', new.id, sqlerrm;
  end;
  return null;
end;
$$;

-- -----------------------------------------------------------------------------
-- 8. Privilegios
-- -----------------------------------------------------------------------------
revoke all on function current_buyer_account_id() from public, anon;
grant execute on function current_buyer_account_id() to authenticated;
revoke all on function push_profile_can_receive(uuid) from public, anon, authenticated;
revoke all on function push_buyer_can_receive(uuid) from public, anon, authenticated;
revoke all on function buyer_push_kinds() from public, anon, authenticated;
revoke all on function buyer_notifications_enqueue_push() from public, anon, authenticated;
revoke all on function upsert_buyer_push_subscription(text, text, text, text) from public, anon;
grant execute on function upsert_buyer_push_subscription(text, text, text, text) to authenticated;
revoke all on function delete_buyer_push_subscription(text) from public, anon;
grant execute on function delete_buyer_push_subscription(text) to authenticated;
revoke all on function release_push_endpoint(text) from public, anon;
grant execute on function release_push_endpoint(text) to authenticated;
revoke all on function claim_push_outbox(integer) from public, anon, authenticated;
grant execute on function claim_push_outbox(integer) to service_role;
revoke all on function push_delivery_check(uuid, uuid, integer) from public, anon, authenticated;
grant execute on function push_delivery_check(uuid, uuid, integer) to service_role;

-- -----------------------------------------------------------------------------
-- 9. Lo que toca tablas vivas, al final (convencion de la 0085). Todo aditivo.
-- -----------------------------------------------------------------------------
do $seccion9$
begin
  alter table push_subscriptions
    alter column profile_id drop not null,
    add column buyer_account_id uuid references buyer_accounts (id) on delete cascade,
    add column owner_epoch integer not null default 1,
    add constraint push_subscriptions_has_owner check (
      profile_id is not null or buyer_account_id is not null
    ),
    add constraint push_subscriptions_owner_epoch_positive check (owner_epoch >= 1);
  comment on column push_subscriptions.buyer_account_id is
    'V2-P-19 (0100): la cuenta de comprador duena del dispositivo. Con perfil a la vez, solo si es la misma persona.';
  comment on column push_subscriptions.owner_epoch is
    'V2-P-19 (0100): sube con cada cambio de dueno. El despachador la compara al entregar.';

  create index push_subscriptions_buyer_idx
    on push_subscriptions (buyer_account_id)
    where revoked_at is null;

  -- Cada comprador ve SOLO sus dispositivos, como el personal los suyos.
  create policy push_subscriptions_select_buyer on push_subscriptions
    for select to authenticated
    using (buyer_account_id = (select current_buyer_account_id()));

  alter table push_outbox
    alter column notification_id drop not null,
    -- En cascada: una entrega sin su aviso no significa nada, y los avisos del
    -- comprador no se borran desde la aplicacion (solo una limpieza de pruebas).
    add column buyer_notification_id uuid references buyer_notifications (id) on delete cascade,
    add constraint push_outbox_one_source check (
      (notification_id is null) <> (buyer_notification_id is null)
    );
  create unique index push_outbox_buyer_notification_once
    on push_outbox (buyer_notification_id) where buyer_notification_id is not null;

  create trigger buyer_notifications_enqueue_push
    after insert on buyer_notifications
    for each row execute function buyer_notifications_enqueue_push();
end
$seccion9$;

-- =============================================================================
-- Nota de reversion
--
-- `supabase/recovery/0100_a_0099.sql` devuelve `upsert_push_subscription` y
-- `claim_push_outbox` a la 0053 y la 0054, quita las funciones, la politica, el
-- disparador y las columnas nuevas. Antes BORRA las suscripciones de compradores
-- (solo un comprador; si tambien eran de su perfil, quedan como del perfil) y la
-- cola de avisos del comprador: sin dueno ni aviso interno, no serian validas en
-- el esquema de antes. Ningun aviso de la bandeja se pierde.
-- =============================================================================
