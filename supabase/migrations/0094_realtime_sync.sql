-- =============================================================================
-- 0094 — Rifas Realtime Sync (P03 de Purchase & Sales Experience V2, D-280)
--
-- Que hace: cada cambio YA CONFIRMADO en las tablas de la compra, los pagos, las
-- boletas, los avisos y el acceso publica una SENAL SIN DATOS por un canal
-- privado de Supabase Realtime (Broadcast). El navegador que la recibe vuelve a
-- pedir su pantalla con los permisos de siempre.
--
-- Lo que NO hace, a proposito (BR-Y92..BR-Y97):
--   * no transporta nombres, importes, telefonos ni estados: solo «esta entidad
--     cambio» (id del evento, tipo, entidad, id de la entidad, fecha, version);
--   * no escribe en ninguna tabla de negocio y ninguna funcion financiera cambia:
--     son disparadores AFTER sobre las tablas, asi que cubren TODAS las rutas de
--     escritura (RPC, cron, mantenimiento) sin tocarlas;
--   * no puede confirmar una venta ni mover dinero: un cliente no puede publicar
--     (no hay politica de INSERT sobre realtime.messages);
--   * no puede revertir una operacion: si publicar falla, queda un WARNING y la
--     transaccion sigue.
--
-- Por que llega solo si la transaccion confirma: `realtime.send` INSERTA en
-- `realtime.messages` dentro de la misma transaccion; Realtime lo entrega al leer
-- el WAL, es decir, despues del COMMIT. Un ROLLBACK no publica nada.
--
-- Canales (topics):
--   sync:user:{auth.uid}     privado; lo escucha SOLO esa persona, y solo si su
--                            acceso sigue vigente (`sync_can_listen`).
--   sync:catalog:{slug}      la disponibilidad de un catalogo publicado. Lo
--                            escucha quien tiene el enlace Y una sesion; la
--                            senal no dice que boleta cambio. Sin sesion no hay
--                            canal (I-020: ninguna funcion propia se abre a
--                            `anon`): esa visita revalida al volver, como antes.
--
-- Compatibilidad: solo objetos nuevos. Codigo anterior + esta base funciona
-- igual (nadie escucha). Reverso: `supabase/recovery/0094_a_0093.sql`.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Publicar una senal
--
-- Una sola por (canal, entidad, id) y transaccion: asignar 1.000 boletas publica
-- UNA senal al vendedor, no mil. La memoria vive en un ajuste local a la
-- transaccion.
-- -----------------------------------------------------------------------------
create function sync_emit(p_topic text, p_entity text, p_entity_id uuid default null)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_key  text;
  v_sent text;
begin
  if p_topic is null or p_entity is null then
    return;
  end if;

  v_key  := '<' || p_topic || '|' || p_entity || '|' || coalesce(p_entity_id::text, '') || '>';
  v_sent := coalesce(current_setting('rifas.sync_sent', true), '');
  if position(v_key in v_sent) > 0 then
    return;
  end if;
  perform set_config('rifas.sync_sent', v_sent || v_key, true);

  begin
    perform realtime.send(
      jsonb_build_object(
        'id', gen_random_uuid(),
        'v', 1,
        'type', p_entity || '.changed',
        'entity', p_entity,
        'entity_id', p_entity_id,
        'at', clock_timestamp()
      ),
      'sync',
      p_topic,
      true
    );
  exception when others then
    -- Publicar nunca revierte la operacion que lo origino.
    raise warning 'sync_emit: no se pudo publicar en %: %', p_topic, sqlerrm;
  end;
end;
$$;

comment on function sync_emit(text, text, uuid) is
  'Realtime Sync (0094): publica una senal sin datos por un canal privado. Interna: la llaman los disparadores sync_*.';

-- ¿Sigue teniendo acceso esta persona? Lo mismo decide quien puede ESCUCHAR
-- (`sync_can_listen`) y a quien se le PUBLICA: a un acceso revocado no se le
-- envia nada mas, aunque conserve una conexion abierta de antes.
create function sync_user_active(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
           select 1
             from memberships m
             join profiles p on p.id = m.profile_id
            where m.profile_id = p_user_id
              and m.is_active
              and p.is_active
         )
      or exists (select 1 from buyer_accounts b where b.auth_user_id = p_user_id)
$$;

create function sync_emit_user(p_user_id uuid, p_entity text, p_entity_id uuid default null)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  -- `access` se publica siempre: es la senal con la que su pantalla se entera
  -- de que el acceso cambio y vuelve a preguntarle al servidor.
  select sync_emit('sync:user:' || p_user_id::text, p_entity, p_entity_id)
   where p_user_id is not null
     and (p_entity = 'access' or sync_user_active(p_user_id))
$$;

create function sync_emit_buyer(p_buyer_account_id uuid, p_entity text, p_entity_id uuid default null)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  select sync_emit('sync:user:' || b.auth_user_id::text, p_entity, p_entity_id)
    from buyer_accounts b
   where b.id = p_buyer_account_id
$$;

-- La disponibilidad del catalogo publicado de un vendedor, si lo tiene encendido.
create function sync_emit_catalog(p_organization_id uuid, p_seller_id uuid)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  select sync_emit('sync:catalog:' || m.public_slug, 'ticket', null)
    from memberships m
   where m.organization_id = p_organization_id
     and m.profile_id = p_seller_id
     and m.public_catalog_enabled
     and m.public_slug is not null
$$;

-- -----------------------------------------------------------------------------
-- 2. Quien puede escuchar un canal (la autorizacion real, en la base)
--
-- La evalua Realtime al unirse a un canal privado, con el JWT de quien se une.
-- Un identificador ajeno en el nombre del canal no sirve de nada: el canal de
-- una persona lleva SU `auth.uid()`. Y un acceso revocado deja de poder unirse.
-- -----------------------------------------------------------------------------
create function sync_can_listen(p_topic text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when p_topic like 'sync:user:%' then
      (select auth.uid()) is not null
      and p_topic = 'sync:user:' || (select auth.uid())::text
      and sync_user_active((select auth.uid()))
    when p_topic like 'sync:catalog:%' then
      (select auth.uid()) is not null
      and exists (
        select 1
          from memberships m
         where m.public_catalog_enabled
           and m.public_slug is not null
           and 'sync:catalog:' || m.public_slug = p_topic
      )
    else false
  end
$$;

comment on function sync_can_listen(text) is
  'Realtime Sync (0094): autoriza la escucha de un canal. La usa la politica rifas_sync_listen de realtime.messages.';

-- -----------------------------------------------------------------------------
-- 3. Los disparadores: que cambio y a quien le importa
--
-- Entidades del contrato (el cliente decide que pantallas las escuchan):
--   purchase      una compra del catalogo y sus avisos de pago
--   payment       un pago o un abono
--   ticket        boletas, apartados y disponibilidad
--   notification  la bandeja de avisos
--   access        el acceso de la persona (rol, activacion, suspension)
-- -----------------------------------------------------------------------------

-- 3.1 La compra ----------------------------------------------------------------
create function sync_buyer_requests()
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

create function sync_buyer_payment_reports()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform sync_emit_user(new.seller_id, 'purchase', coalesce(new.request_id, new.purchase_id));
  perform sync_emit_buyer(new.buyer_account_id, 'purchase', coalesce(new.request_id, new.purchase_id));
  return null;
end;
$$;

-- 3.2 Las boletas confirmadas del comprador -------------------------------------
create function sync_buyer_purchases()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform sync_emit_buyer(new.buyer_account_id, 'ticket', null);
  perform sync_emit_user(new.seller_id, 'ticket', null);
  return null;
end;
$$;

create function sync_buyer_client_links()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform sync_emit_buyer(new.buyer_account_id, 'ticket', null);
  return null;
end;
$$;

-- 3.3 El dinero ------------------------------------------------------------------
create function sync_payments()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform sync_emit_user(new.seller_id, 'payment', null);
  perform sync_emit_buyer(x.buyer_account_id, 'payment', null)
     from (
       select distinct bp.buyer_account_id
         from buyer_purchases bp
        where bp.client_id = new.client_id
          and bp.seller_id = new.seller_id
          and bp.ended_at is null
     ) x;
  return null;
end;
$$;

create function sync_payment_allocations()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ticket_id uuid := case when tg_op = 'DELETE' then old.ticket_id else new.ticket_id end;
begin
  perform sync_emit_user(t.seller_id, 'payment', null)
     from tickets t
    where t.id = v_ticket_id;
  perform sync_emit_buyer(x.buyer_account_id, 'payment', null)
     from (
       select distinct bp.buyer_account_id
         from buyer_purchases bp
        where bp.ticket_id = v_ticket_id
          and bp.ended_at is null
     ) x;
  return null;
end;
$$;

-- 3.4 Inventario y disponibilidad --------------------------------------------------
create function sync_tickets()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform sync_emit_user(new.seller_id, 'ticket', null);
  perform sync_emit_catalog(new.organization_id, new.seller_id);
  if old.seller_id is distinct from new.seller_id then
    perform sync_emit_user(old.seller_id, 'ticket', null);
    perform sync_emit_catalog(old.organization_id, old.seller_id);
  end if;
  return null;
end;
$$;

create function sync_ticket_holds()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_hold ticket_holds%rowtype;
begin
  if tg_op = 'DELETE' then
    v_hold := old;
  else
    v_hold := new;
  end if;

  -- Quien aparto (un vendedor en el inventario comun, o el vendedor de la compra).
  perform sync_emit_user(v_hold.seller_id, 'ticket', null);
  -- Y el catalogo publicado del vendedor que tiene la boleta.
  perform sync_emit_user(t.seller_id, 'ticket', null),
          sync_emit_catalog(t.organization_id, t.seller_id)
     from tickets t
    where t.id = v_hold.ticket_id
      and t.seller_id is not null;
  return null;
end;
$$;

-- 3.5 Avisos y acceso ----------------------------------------------------------------
create function sync_notifications()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform sync_emit_user(new.recipient_profile_id, 'notification', null);
  return null;
end;
$$;

create function sync_memberships()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform sync_emit_user(new.profile_id, 'access', null);
  return null;
end;
$$;

-- Internas: nadie las llama por la API.
revoke all on function sync_emit(text, text, uuid) from public, anon, authenticated;
revoke all on function sync_user_active(uuid) from public, anon, authenticated;
revoke all on function sync_emit_user(uuid, text, uuid) from public, anon, authenticated;
revoke all on function sync_emit_buyer(uuid, text, uuid) from public, anon, authenticated;
revoke all on function sync_emit_catalog(uuid, uuid) from public, anon, authenticated;
revoke all on function sync_buyer_requests() from public, anon, authenticated;
revoke all on function sync_buyer_payment_reports() from public, anon, authenticated;
revoke all on function sync_buyer_purchases() from public, anon, authenticated;
revoke all on function sync_buyer_client_links() from public, anon, authenticated;
revoke all on function sync_payments() from public, anon, authenticated;
revoke all on function sync_payment_allocations() from public, anon, authenticated;
revoke all on function sync_tickets() from public, anon, authenticated;
revoke all on function sync_ticket_holds() from public, anon, authenticated;
revoke all on function sync_notifications() from public, anon, authenticated;
revoke all on function sync_memberships() from public, anon, authenticated;

-- La politica la evalua el rol de quien se une.
revoke all on function sync_can_listen(text) from public, anon;
grant execute on function sync_can_listen(text) to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 4. Lo que toca tablas vivas, al final (convencion de la 0085)
-- -----------------------------------------------------------------------------
do $seccion4$
begin
  create trigger sync_buyer_requests
    after insert or update on buyer_requests
    for each row execute function sync_buyer_requests();

  create trigger sync_buyer_payment_reports
    after insert or update on buyer_payment_reports
    for each row execute function sync_buyer_payment_reports();

  create trigger sync_buyer_purchases
    after insert or update on buyer_purchases
    for each row execute function sync_buyer_purchases();

  create trigger sync_buyer_client_links
    after insert or update on buyer_client_links
    for each row execute function sync_buyer_client_links();

  create trigger sync_payments
    after insert or update on payments
    for each row execute function sync_payments();

  create trigger sync_payment_allocations
    after insert or update or delete on payment_allocations
    for each row execute function sync_payment_allocations();

  -- Solo cuando cambia lo que otra pantalla ensena: dueno, cliente o estado.
  create trigger sync_tickets
    after update on tickets
    for each row
    when (
      old.seller_id is distinct from new.seller_id
      or old.client_id is distinct from new.client_id
      or old.inventory_status is distinct from new.inventory_status
      or old.sale_price is distinct from new.sale_price
    )
    execute function sync_tickets();

  create trigger sync_ticket_holds
    after insert or update or delete on ticket_holds
    for each row execute function sync_ticket_holds();

  create trigger sync_notifications
    after insert or update of read_at on notifications
    for each row execute function sync_notifications();

  create trigger sync_memberships
    after update on memberships
    for each row
    when (old.is_active is distinct from new.is_active or old.role is distinct from new.role)
    execute function sync_memberships();

  -- La autorizacion de los canales privados. Sin politica de INSERT: ningun
  -- navegador puede publicar una senal.
  create policy rifas_sync_listen on realtime.messages
    for select
    to authenticated
    using (extension = 'broadcast' and public.sync_can_listen((select realtime.topic())));
end
$seccion4$;

-- =============================================================================
-- Nota de reversion
--
-- `supabase/recovery/0094_a_0093.sql` deshace esta migracion: quita la politica
-- de `realtime.messages`, los diez disparadores y las funciones. No hay datos
-- que conservar: la 0094 no guarda nada de negocio. Si la 0095 esta aplicada, se
-- deshace primero con `0095_a_0094.sql`.
-- =============================================================================
