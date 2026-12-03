-- =============================================================================
-- 0101 — Salida de un vendedor: traspaso de clientes y boletas
--        (V2-P-15, D-292, BR-TP01..BR-TP16). SOLO LOCAL. ADITIVA: no cambia ningun
--        dato al aplicarse.
--
-- QUE CAMBIA.
--   * Una capacidad nueva, `sellers.handover`, solo del Dueno (D-200).
--   * Paso 1: el Dueno resuelve las compras protegidas de un vendedor SIN acceso
--     con las funciones de siempre (venta, «Resolver sin venta», abono), que ahora
--     separan a QUIEN RECIBIO el dinero (el vendedor) de QUIEN REGISTRA (el Dueno).
--   * Paso 2: el traspaso. Las boletas sin vender pasan con «Cambiar vendedor»;
--     las vendidas sin pagar pasan a un cliente de la cartera de quien recibe, sin
--     tocar un solo abono; las pagadas solo cambian de contacto.
--   * La ganancia de una boleta heredada se reparte en proporcion a lo que cobro
--     cada vendedor, cada uno con SU tarifa (BR-TP05). La rebaja la sigue asumiendo
--     quien la dio. Una heredada no cuenta en ningun tramo.
--   * El cierre de cuentas cuenta, en las heredadas, lo que recibio cada uno, y no
--     deja cerrar la cuenta de quien tiene abonos en boletas que ahora atiende otro
--     y aun no estan pagadas (BR-TP08).
--   * El portal del comprador muestra a quien lo atiende hoy, sus cuentas y todos
--     sus abonos, tambien los de antes del traspaso.
--
-- LO QUE NO CAMBIA: una boleta que nunca cambio de vendedor se calcula EXACTAMENTE
-- como antes (todas las formulas nuevas filtran `original_seller_id is not null`),
-- y ningun cierre guardado se toca.
--
-- `alloc_ticket_client_fk` se sustituye por dos disparadores que hacen lo mismo,
-- con una unica excepcion: el cambio de cliente que registro un traspaso. Sin esa
-- excepcion, una boleta abonada no podria pasar a la cartera de otro vendedor sin
-- reescribir sus abonos, y reescribirlos es justo lo que el contrato prohibe.
--
-- Nota de reversion
--
-- `supabase/recovery/0101_a_0100.sql` devuelve las funciones de la 0100, la clave
-- ajena y las restricciones, y quita las tablas, columnas, disparadores y funciones
-- nuevas. Antes BORRA los dos avisos nuevos y el registro de los traspasos, y
-- recalcula con la regla de antes la ganancia de las rifas con boletas traspasadas.
-- SE DETIENE sin cambiar nada si un traspaso paso una boleta con abonos: esos
-- abonos son del cliente anterior y la 0100 no lo admite. El valor
-- `inherited_share` del enum se queda. Ensayado en QA (D-292).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. La capacidad (D-200). Solo el Dueno la tiene por omision.
-- -----------------------------------------------------------------------------
create or replace function app_capability_catalog()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select array['raffles.prizes.manage', 'sellers.earnings.manage', 'settlements.manage',
               'raffles.holds.manage', 'raffles.promo.manage', 'members.suspend',
               'sellers.handover']::text[]
$$;

-- -----------------------------------------------------------------------------
-- 2. Tipos y restricciones que admiten lo nuevo
-- -----------------------------------------------------------------------------
alter type commission_movement add value if not exists 'inherited_share';

alter table buyer_client_links drop constraint buyer_client_links_origin;
alter table buyer_client_links add constraint buyer_client_links_origin
  check (origin = any (array['request'::text, 'seller_proposal'::text, 'handover'::text]));

alter table buyer_notifications drop constraint buyer_notifications_kind_check;
alter table buyer_notifications add constraint buyer_notifications_kind_check
  check (kind = any (array[
    'purchase.confirmed'::text, 'purchase.partially_confirmed'::text,
    'purchase.tickets_returned'::text, 'purchase.payment_not_found'::text,
    'purchase.expired'::text, 'purchase.cancelled'::text, 'payment.registered'::text,
    'payment.ticket_paid'::text, 'purchase.refund_pending'::text,
    'purchase.seller_changed'::text]));

alter table notifications drop constraint notifications_kind_check;
alter table notifications add constraint notifications_kind_check
  check (kind = any (array[
    'team.member_added'::text, 'team.sale'::text, 'lottery.result'::text,
    'lottery.schedule_change'::text, 'payment_reminder.due'::text,
    'raffle_prize.changed'::text, 'raffle.dates_changed'::text,
    'buyer_request.submitted'::text, 'buyer_request.payment_reported'::text,
    'buyer_request.review_overdue'::text, 'buyer_request.cancelled'::text,
    'buyer_purchase.payment_reported'::text, 'buyer_request.payment_resent'::text,
    'buyer_request.review_second_reminder'::text, 'sales.attention_escalation'::text,
    'seller.handover_received'::text]));

-- -----------------------------------------------------------------------------
-- 3. El traspaso y sus filas
-- -----------------------------------------------------------------------------
create table seller_handovers (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references organizations (id) on delete restrict,
  from_seller_id        uuid not null,
  to_seller_id          uuid not null,
  actor_id              uuid not null references profiles (id) on delete restrict,
  operation_id          uuid not null,
  fingerprint           text not null,
  groups                text[] not null,
  manual_authorized     boolean not null default false,
  result                jsonb not null default '{}'::jsonb,
  created_at            timestamptz not null default now(),
  constraint seller_handovers_operation_key unique (organization_id, operation_id),
  constraint seller_handovers_from_fk foreign key (from_seller_id, organization_id)
    references memberships (profile_id, organization_id) on delete restrict,
  constraint seller_handovers_to_fk foreign key (to_seller_id, organization_id)
    references memberships (profile_id, organization_id) on delete restrict,
  constraint seller_handovers_two_people check (from_seller_id <> to_seller_id),
  constraint seller_handovers_groups check (
    groups <@ array['unsold', 'unpaid', 'partial', 'paid']::text[]
    and cardinality(groups) between 1 and 4)
);

comment on table seller_handovers is
  'V2-P-15 (D-292): un traspaso de boletas y clientes de un vendedor sin acceso a otro. '
  'Una fila por operacion (idempotencia). Solo lo escribe seller_handover_apply.';

create index seller_handovers_from_idx on seller_handovers (organization_id, from_seller_id, created_at desc);
create index seller_handovers_to_idx on seller_handovers (organization_id, to_seller_id, created_at desc);

create table seller_handover_items (
  id               uuid primary key default gen_random_uuid(),
  handover_id      uuid not null references seller_handovers (id) on delete restrict,
  organization_id  uuid not null references organizations (id) on delete restrict,
  ticket_id        uuid not null references tickets (id) on delete restrict,
  kind             text not null,
  from_seller_id   uuid not null,
  to_seller_id     uuid not null,
  from_client_id   uuid references clients (id) on delete restrict,
  to_client_id     uuid references clients (id) on delete restrict,
  purchase_id      uuid references buyer_purchases (id) on delete restrict,
  created_at       timestamptz not null default now(),
  constraint seller_handover_items_kind check (kind = any (array['unsold', 'sold', 'contact'])),
  constraint seller_handover_items_clients check (
    (kind = 'unsold' and from_client_id is null and to_client_id is null)
    or (kind <> 'unsold' and from_client_id is not null and to_client_id is not null)),
  constraint seller_handover_items_once unique (handover_id, ticket_id)
);

comment on table seller_handover_items is
  'V2-P-15 (D-292): cada boleta de un traspaso, con su cliente de antes y el de ahora. '
  'Es la unica prueba que aceptan los disparadores para cambiar el cliente de una '
  'boleta abonada sin reescribir sus abonos.';

create index seller_handover_items_ticket_idx on seller_handover_items (ticket_id, from_client_id, to_client_id);
create index seller_handover_items_purchase_idx on seller_handover_items (purchase_id) where purchase_id is not null;
create index seller_handover_items_to_client_idx on seller_handover_items (to_client_id) where kind = 'contact';

alter table seller_handovers enable row level security;
alter table seller_handovers force row level security;
alter table seller_handover_items enable row level security;
alter table seller_handover_items force row level security;
revoke all on seller_handovers from public, anon, authenticated, service_role;
revoke all on seller_handover_items from public, anon, authenticated, service_role;
grant select on seller_handovers to service_role;
grant select on seller_handover_items to service_role;

-- -----------------------------------------------------------------------------
-- 4. Columnas nuevas
-- -----------------------------------------------------------------------------
alter table tickets add column original_seller_id uuid;
alter table tickets add column contact_seller_id uuid;
alter table tickets add constraint tickets_original_seller_fk
  foreign key (original_seller_id, organization_id)
  references memberships (profile_id, organization_id) on delete restrict;
alter table tickets add constraint tickets_contact_seller_fk
  foreign key (contact_seller_id, organization_id)
  references memberships (profile_id, organization_id) on delete restrict;

comment on column tickets.original_seller_id is
  'V2-P-15: el vendedor que vendio la boleta, si despues paso a otro con un traspaso. '
  'Vacio si nunca cambio de vendedor. Marca la boleta como heredada (BR-TP03).';
comment on column tickets.contact_seller_id is
  'V2-P-15: quien atiende al comprador de una boleta PAGADA de un vendedor que salio. '
  'Vacio significa su vendedor. No cambia la venta, la ganancia ni el cierre (BR-TP10).';

create index tickets_original_seller_idx on tickets (raffle_id, original_seller_id)
  where original_seller_id is not null;
create index tickets_contact_seller_idx on tickets (contact_seller_id)
  where contact_seller_id is not null;

alter table clients add column handover_id uuid references seller_handovers (id) on delete restrict;
comment on column clients.handover_id is
  'V2-P-15: el traspaso que creo este cliente (cliente heredado). Solo nombre y telefono.';

alter table seller_commissions add column inherited_earned bigint not null default 0;
alter table seller_commissions add column inherited_tickets integer not null default 0;
alter table seller_commissions add constraint seller_commissions_inherited_earned_check
  check (inherited_earned >= 0);
alter table seller_commissions add constraint seller_commissions_inherited_tickets_check
  check (inherited_tickets >= 0);

comment on column seller_commissions.inherited_earned is
  'V2-P-15 (BR-TP05): la parte de la ganancia de las boletas heredadas ya pagadas que '
  'le toca a este vendedor por lo que cobro, con su tarifa. Ya esta sumada en earned.';

alter table buyer_line_resolutions add column actor_id uuid references profiles (id) on delete restrict;
comment on column buyer_line_resolutions.actor_id is
  'V2-P-15: quien registro la resolucion. Igual al vendedor, salvo cuando la registra '
  'el Dueno por un vendedor sin acceso (paso 1).';

-- -----------------------------------------------------------------------------
-- 5. Quien actua por un vendedor sin acceso (paso 1)
--
-- Las funciones de venta, resolucion y abono preguntaban `require_auth()`. Ahora
-- preguntan `acting_seller()`: el mismo usuario, salvo que la RPC del Dueno haya
-- abierto, en ESTA transaccion, una actuacion por un vendedor. La actuacion solo
-- vale si quien la pide tiene `sellers.handover` en la organizacion de ese
-- vendedor y el vendedor esta SIN acceso. La variable es local a la transaccion y
-- ninguna RPC expuesta la deja fijar a un usuario.
-- -----------------------------------------------------------------------------
create function seller_handover_without_access(p_org uuid, p_seller uuid)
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
     where m.organization_id = p_org
       and m.profile_id = p_seller
       and m.role = 'seller'
       and not (m.is_active and p.is_active)
  )
$$;

create function acting_seller()
returns uuid
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid    uuid := require_auth();
  v_raw    text := nullif(current_setting('rifas.acting_seller', true), '');
  v_org    uuid;
  v_seller uuid;
begin
  if v_raw is null then
    return v_uid;
  end if;
  -- «org:vendedor», lo fija solo el paso 1 del traspaso, dentro de su transaccion.
  v_org := split_part(v_raw, ':', 1)::uuid;
  v_seller := split_part(v_raw, ':', 2)::uuid;
  if seller_handover_without_access(v_org, v_seller)
     and has_org_capability(v_org, 'sellers.handover') then
    return v_seller;
  end if;
  raise exception 'No tienes permiso para atender las compras de este vendedor.'
    using errcode = 'insufficient_privilege';
end;
$$;

create function acting_seller_role(p_org uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if nullif(current_setting('rifas.acting_seller', true), '') is null then
    return has_org_role(p_org, array['seller']::app_role[]);
  end if;
  return p_org = split_part(current_setting('rifas.acting_seller', true), ':', 1)::uuid
     and exists (
       select 1 from memberships m
        where m.organization_id = p_org and m.profile_id = acting_seller() and m.role = 'seller'
     );
end;
$$;

-- -----------------------------------------------------------------------------
-- 6. La boleta: cliente, paz y salvo, precio, compra del comprador
-- -----------------------------------------------------------------------------

-- Un cambio de cliente que registro un traspaso (la unica excepcion).
create function seller_handover_item_exists(p_ticket uuid, p_from uuid, p_to uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from seller_handover_items i
     where i.ticket_id = p_ticket
       and i.kind = 'sold'
       and i.from_client_id = p_from
       and i.to_client_id = p_to
  )
$$;

-- Lo que hacia `alloc_ticket_client_fk`, lado del abono: un abono nuevo es del
-- cliente que la boleta tiene AHORA.
create function payment_allocations_match_ticket_client()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from tickets t where t.id = new.ticket_id and t.client_id = new.client_id
  ) then
    raise exception 'insert or update on table "payment_allocations" violates foreign key constraint "alloc_ticket_client_fk"'
      using errcode = 'foreign_key_violation';
  end if;
  return new;
end;
$$;

-- Lado de la boleta: no cambia de cliente si tiene abonos de su cliente actual,
-- salvo dentro de un traspaso.
create function tickets_keep_allocation_client()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.client_id is not null
     and new.client_id is distinct from old.client_id
     and exists (
       select 1 from payment_allocations pa
        where pa.ticket_id = old.id and pa.client_id = old.client_id
     )
     and not (new.client_id is not null
              and seller_handover_item_exists(old.id, old.client_id, new.client_id)) then
    raise exception 'update or delete on table "tickets" violates foreign key constraint "alloc_ticket_client_fk" on table "payment_allocations"'
      using errcode = 'foreign_key_violation';
  end if;
  return null;
end;
$$;

alter table payment_allocations drop constraint alloc_ticket_client_fk;
alter table payment_allocations add constraint payment_allocations_ticket_fk
  foreign key (ticket_id) references tickets (id) on delete restrict;

create trigger payment_allocations_match_ticket_client
  before insert or update of ticket_id, client_id on payment_allocations
  for each row execute function payment_allocations_match_ticket_client();

create trigger tickets_keep_allocation_client
  after update of client_id on tickets
  for each row execute function tickets_keep_allocation_client();

-- Las columnas del traspaso solo las escribe el traspaso. Al liberar la boleta
-- (sin cliente) se borran: si vuelve a venderse, es una venta nueva.
create function tickets_guard_handover_columns()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    if (new.original_seller_id is not null or new.contact_seller_id is not null)
       and current_setting('rifas.handover_apply', true) is distinct from '1' then
      raise exception 'Solo un traspaso puede marcar una boleta como heredada.'
        using errcode = 'insufficient_privilege';
    end if;
    return new;
  end if;

  if new.client_id is null and old.client_id is not null then
    new.original_seller_id := null;
    new.contact_seller_id := null;
    return new;
  end if;

  if (new.original_seller_id is distinct from old.original_seller_id
      or new.contact_seller_id is distinct from old.contact_seller_id)
     and current_setting('rifas.handover_apply', true) is distinct from '1' then
    raise exception 'Solo un traspaso puede cambiar quién atiende una boleta.'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;

create trigger tickets_guard_handover_columns
  before insert or update on tickets
  for each row execute function tickets_guard_handover_columns();

create function clients_guard_handover_column()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    if new.handover_id is not null
       and current_setting('rifas.handover_apply', true) is distinct from '1' then
      raise exception 'Solo un traspaso puede crear un cliente heredado.'
        using errcode = 'insufficient_privilege';
    end if;
  elsif new.handover_id is distinct from old.handover_id then
    new.handover_id := old.handover_id;
  end if;
  return new;
end;
$$;

create trigger clients_guard_handover_column
  before insert or update on clients
  for each row execute function clients_guard_handover_column();

-- Cambiar el cliente con pagos activos sigue prohibido, salvo en un traspaso.
create or replace function tickets_protect_client_change()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.client_id is not distinct from old.client_id then
    return new;
  end if;

  -- V2-P-15 (BR-TP04): el traspaso cambia el cliente sin tocar un solo abono.
  if old.client_id is not null and new.client_id is not null
     and seller_handover_item_exists(old.id, old.client_id, new.client_id) then
    return new;
  end if;

  if exists (
    select 1
    from payment_allocations pa
    join payments p on p.id = pa.payment_id
    where pa.ticket_id = old.id
      and p.voided_at is null
  ) then
    raise exception 'No se puede cambiar el cliente de una boleta con pagos activos. Anula los pagos primero.'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

-- El traspaso conserva el paz y salvo (BR-TP04). Ahora es SECURITY DEFINER porque
-- consulta las filas del traspaso, que ningun usuario lee directamente.
create or replace function tickets_reset_clearance_receipt()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.client_id is not null and new.client_id is not null
     and new.client_id <> old.client_id
     and seller_handover_item_exists(old.id, old.client_id, new.client_id) then
    return new;
  end if;

  if new.client_id is distinct from old.client_id
     or (new.inventory_status = 'available' and old.inventory_status <> 'available') then
    new.clearance_receipt_delivered_at      := null;
    new.clearance_receipt_assumed_delivered := false;
  end if;
  return new;
end;
$$;

-- El precio de una heredada es el acordado con el comprador: ya no se edita (BR-TP06).
create or replace function tickets_protect_sale_price()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.sale_price is not distinct from old.sale_price then
    return new;
  end if;

  if old.original_seller_id is not null then
    raise exception 'El precio de esta boleta lo acordó el vendedor que la vendió y ya no se puede cambiar.'
      using errcode = 'check_violation';
  end if;

  if old.paid_amount > 0 then
    if current_setting('rifas.allow_sale_price_edit', true) is distinct from '1' then
      raise exception 'No se puede cambiar el precio de una boleta con pagos registrados. Anula los pagos primero.'
        using errcode = 'check_violation';
    end if;

    if new.sale_price is null or new.sale_price < old.paid_amount then
      raise exception 'El precio de venta no puede ser menor que el total abonado de la boleta.';
    end if;
  end if;

  return new;
end;
$$;

-- La compra del comprador se actualiza EN LA MISMA FILA en un traspaso (BR-TP11):
-- ni «Ya no es tuya» ni una boleta repetida.
create or replace function tickets_track_buyer_purchases()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_line       uuid;
  v_buyer      uuid;
  v_link       uuid;
  v_link_buyer uuid;
  v_source     text;
begin
  if old.inventory_status = 'assigned' and new.inventory_status = 'assigned'
     and old.client_id is not null and new.client_id is not null
     and new.client_id <> old.client_id
     and seller_handover_item_exists(old.id, old.client_id, new.client_id) then
    update buyer_purchases p
       set seller_id = new.seller_id,
           client_id = new.client_id,
           link_id = (
             select k.id from buyer_client_links k
              where k.client_id = new.client_id
                and k.buyer_account_id = p.buyer_account_id
                and k.status = 'active'
              order by k.activated_at desc
              limit 1)
     where p.ticket_id = old.id
       and p.ended_at is null;
    return null;
  end if;

  if old.inventory_status = 'assigned' and old.client_id is not null
     and (new.client_id is distinct from old.client_id or new.inventory_status <> 'assigned') then
    update buyer_purchases p
       set ended_at = now(),
           end_reason = case
             when new.inventory_status = 'cancelled' then 'cancelled'
             when new.client_id is null then 'released'
             else 'client_changed'
           end,
           sale_price = coalesce(old.sale_price, p.sale_price),
           sale_date = coalesce(old.sale_date, p.sale_date),
           daily_number = coalesce(old.daily_number, p.daily_number),
           weekly_number = old.weekly_number
     where p.ticket_id = old.id
       and p.ended_at is null;
  end if;

  if new.inventory_status = 'assigned' and new.client_id is not null
     and (old.inventory_status <> 'assigned' or old.client_id is distinct from new.client_id) then
    v_line := nullif(current_setting('rifas.buyer_request_line', true), '')::uuid;

    if v_line is not null then
      select r.buyer_account_id into v_buyer
        from buyer_request_lines l
        join buyer_requests r on r.id = l.request_id
       where l.id = v_line and l.ticket_id = new.id;
      if v_buyer is not null then
        v_source := 'request';
      else
        v_line := null;
      end if;
    end if;

    select k.id, k.buyer_account_id
      into v_link, v_link_buyer
      from buyer_client_links k
     where k.client_id = new.client_id
       and k.status = 'active'
       and (v_buyer is null or k.buyer_account_id = v_buyer)
     limit 1;

    v_buyer := coalesce(v_buyer, v_link_buyer);

    if v_buyer is not null then
      insert into buyer_purchases (
        buyer_account_id, organization_id, seller_id, raffle_id, ticket_id, client_id,
        source, request_line_id, link_id, started_at, sale_date, sale_price,
        daily_number, weekly_number
      ) values (
        v_buyer, new.organization_id, new.seller_id, new.raffle_id, new.id, new.client_id,
        coalesce(v_source, 'link'), v_line, v_link, coalesce(new.assigned_at, now()),
        coalesce(new.sale_date, today_bogota()), coalesce(new.sale_price, 0),
        new.daily_number, new.weekly_number
      );
    end if;
  end if;

  return null;
end;
$$;

-- Quien atiende una pagada tambien registra la entrega de su paz y salvo (BR-TP10).
create or replace function set_ticket_clearance_delivery(
  p_ticket_id uuid,
  p_delivered boolean,
  p_expected_delivered_at timestamptz default null
)
returns table (clearance_receipt_delivered_at timestamptz, clearance_receipt_assumed_delivered boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid    uuid := require_auth();
  v_ticket tickets%rowtype;
begin
  if p_delivered is null then
    raise exception 'Indica si el paz y salvo se entregó o no.';
  end if;

  select * into v_ticket from tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  if is_org_staff(v_ticket.organization_id) then
    raise exception 'Solo el vendedor de la boleta puede registrar la entrega del paz y salvo.'
      using errcode = 'insufficient_privilege';
  end if;

  if (v_ticket.seller_id <> v_uid and v_ticket.contact_seller_id is distinct from v_uid)
     or not has_org_role(v_ticket.organization_id, array['seller']::app_role[]) then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  if v_ticket.inventory_status <> 'assigned' or v_ticket.client_id is null then
    raise exception 'Solo se puede registrar el paz y salvo de una boleta vendida.';
  end if;

  if v_ticket.clearance_receipt_delivered_at is distinct from p_expected_delivered_at then
    raise exception 'La entrega del paz y salvo cambió en otro dispositivo. Recarga la pantalla y vuelve a intentar.';
  end if;

  if p_delivered = (v_ticket.clearance_receipt_delivered_at is not null) then
    return query
    select v_ticket.clearance_receipt_delivered_at, v_ticket.clearance_receipt_assumed_delivered;
    return;
  end if;

  return query
  update tickets t
     set clearance_receipt_delivered_at      = case when p_delivered then now() end,
         clearance_receipt_assumed_delivered = false
   where t.id = p_ticket_id
  returning t.clearance_receipt_delivered_at, t.clearance_receipt_assumed_delivered;
end;
$$;

-- -----------------------------------------------------------------------------
-- 7. La ganancia (BR-TP05..BR-TP07)
-- -----------------------------------------------------------------------------

-- Lo que cobro un vendedor en cada boleta heredada YA PAGADA de una rifa: la suma
-- de sus abonos vigentes. Cada abono sabe quien lo recibio (payments.seller_id).
create function handover_collected(p_raffle uuid, p_seller uuid)
returns table (ticket_id uuid, collected bigint, price bigint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select t.id, sum(pa.amount)::bigint, t.sale_price
    from tickets t
    join payment_allocations pa on pa.ticket_id = t.id
    join payments p on p.id = pa.payment_id and p.voided_at is null
   where t.raffle_id = p_raffle
     and t.original_seller_id is not null
     and t.inventory_status = 'assigned'
     and t.payment_status = 'paid'
     and p.seller_id = p_seller
   group by t.id, t.sale_price
  having sum(pa.amount) > 0
$$;

-- Una parte: tarifa x (lo cobrado / el precio), en pesos enteros, al peso mas
-- cercano y las mitades hacia arriba. Se calcula con enteros: es exacta y siempre
-- da lo mismo. No depende de nadie mas: el tramo de un vendedor nunca mueve la
-- parte de otro (BR-TP05).
create function handover_share(p_collected bigint, p_rate bigint, p_price bigint)
returns bigint
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when p_price is null or p_price <= 0 or p_collected <= 0 or p_rate <= 0 then 0::bigint
    else floor((2::numeric * p_collected * p_rate + p_price) / (2::numeric * p_price))::bigint
  end
$$;

create or replace function recalc_seller_commission(
  p_organization_id uuid,
  p_raffle_id uuid,
  p_seller_id uuid,
  p_movement commission_movement default null,
  p_ticket_id uuid default null,
  p_team_source uuid default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n_before       integer;
  v_rate_before    bigint;
  v_earned_before  bigint;
  v_team_n_before  integer;
  v_team_before    bigint;
  v_tier_n_before  integer;
  v_short_before   bigint;
  v_inh_before     bigint;
  v_inh_n_before   integer;
  v_n_after        integer;
  v_rate_after     bigint;
  v_earned_after   bigint;
  v_descuentos     bigint;
  v_rebajas_dadas  bigint := 0;
  v_inh_after      bigint := 0;
  v_inh_n_after    integer := 0;
  v_padre          uuid;
  v_mode           commission_agreement_mode;
  v_fixed          bigint;
  v_list           uuid;
  v_price          bigint;
  v_hijos_id       uuid[] := '{}';
  v_hijos_n        integer[] := '{}';
  v_hijos_rate     bigint[] := '{}';
  v_hijos_rate_inh bigint[] := '{}';
  v_inh_rate       bigint;
  v_team_n         integer := 0;
  v_team_earned    bigint := 0;
  v_short          bigint := 0;
  v_tier_n         integer;
  i                integer;
  v_delta          integer;
  v_movement       commission_movement;
  v_anotado        bigint := 0;
  v_resto          bigint;
  v_x              bigint;
  v_y              bigint;
begin
  if p_seller_id is null or p_raffle_id is null then
    return;
  end if;

  insert into seller_commissions (organization_id, raffle_id, seller_id)
  values (p_organization_id, p_raffle_id, p_seller_id)
  on conflict (raffle_id, seller_id) do nothing;

  select tickets_paid, rate, earned, team_tickets_paid, team_earned, tier_tickets_paid, team_shortfall,
         inherited_earned, inherited_tickets
    into v_n_before, v_rate_before, v_earned_before, v_team_n_before, v_team_before,
         v_tier_n_before, v_short_before, v_inh_before, v_inh_n_before
  from seller_commissions
  where raffle_id = p_raffle_id and seller_id = p_seller_id
  for update;

  -- Lo que vendio el mismo, con sus rebajas, en UNA lectura (0028). Una heredada
  -- no es venta de nadie: no entra en el recuento ni en el tramo (BR-TP07).
  select
    count(*)::integer,
    coalesce(sum(coalesce(t.base_price, t.sale_price) - t.sale_price), 0)::bigint
    into v_n_after, v_descuentos
  from tickets t
  where t.raffle_id = p_raffle_id
    and t.seller_id = p_seller_id
    and t.inventory_status = 'assigned'
    and t.payment_status = 'paid'
    and t.original_seller_id is null;

  -- BR-TP06: la rebaja de una boleta que vendio y despues paso a otro la sigue
  -- asumiendo el, cuando la boleta queda pagada.
  select coalesce(sum(coalesce(t.base_price, t.sale_price) - t.sale_price), 0)::bigint
    into v_rebajas_dadas
  from tickets t
  where t.raffle_id = p_raffle_id
    and t.original_seller_id = p_seller_id
    and t.inventory_status = 'assigned'
    and t.payment_status = 'paid';

  -- El acuerdo que rige y el precio vigente de la rifa, en UNA lectura (la
  -- misma regla que `commission_effective_agreement`, escrita en la consulta).
  -- Sin membresia no hay acuerdo y la tarifa es cero, como en 0024.
  select m.parent_seller_id,
         case when m.parent_seller_id is null then m.direct_commission_mode
              else commission_team_mode(m.commission_model) end,
         case when m.parent_seller_id is null then m.direct_fixed_amount
              else m.fixed_commission_amount end,
         case when m.parent_seller_id is null then m.direct_tier_list_id
              else m.team_tier_list_id end,
         r.ticket_price
    into v_padre, v_mode, v_fixed, v_list, v_price
  from memberships m
  join raffles r on r.id = p_raffle_id
  where m.profile_id = p_seller_id
    and m.organization_id = p_organization_id;

  -- Lo que vendio su equipo, integrante por integrante y con la tarifa de cada
  -- uno ya calculada con SU conteo. Solo un jefe tiene equipo (dos niveles,
  -- BR-E03). Entra tambien el integrante que solo cobro heredadas (V2-P-15).
  if v_mode is not null and v_padre is null then
    select coalesce(array_agg(h.seller_id order by h.seller_id), '{}'),
           coalesce(array_agg(h.n order by h.seller_id), '{}'),
           coalesce(array_agg(
             commission_agreement_rate(commission_team_mode(h.commission_model),
                                       h.fixed_commission_amount, h.team_tier_list_id,
                                       v_price, h.n)
             order by h.seller_id), '{}'),
           coalesce(array_agg(
             commission_agreement_rate(commission_team_mode(h.commission_model),
                                       h.fixed_commission_amount, h.team_tier_list_id,
                                       v_price, greatest(h.n, 1))
             order by h.seller_id), '{}'),
           coalesce(sum(h.n), 0)::integer
      into v_hijos_id, v_hijos_n, v_hijos_rate, v_hijos_rate_inh, v_team_n
    from (
      select t.seller_id, m.commission_model, m.fixed_commission_amount, m.team_tier_list_id,
             count(*) filter (where t.original_seller_id is null)::integer as n
      from tickets t
      join memberships m
        on m.profile_id = t.seller_id
       and m.organization_id = t.organization_id
      where t.raffle_id = p_raffle_id
        and t.organization_id = p_organization_id
        and t.inventory_status = 'assigned'
        and t.payment_status = 'paid'
        and m.parent_seller_id = p_seller_id
      group by t.seller_id, m.commission_model, m.fixed_commission_amount, m.team_tier_list_id
      union all
      select m.profile_id, m.commission_model, m.fixed_commission_amount, m.team_tier_list_id, 0
      from memberships m
      where m.organization_id = p_organization_id
        and m.parent_seller_id = p_seller_id
        and not exists (
          select 1 from tickets t
           where t.raffle_id = p_raffle_id and t.seller_id = m.profile_id
             and t.inventory_status = 'assigned' and t.payment_status = 'paid')
        and exists (select 1 from handover_collected(p_raffle_id, m.profile_id))
    ) as h;
  end if;

  -- BR-G27: el tramo de un jefe cuenta lo suyo y lo de su equipo.
  v_tier_n := v_n_after + v_team_n;
  v_rate_after := coalesce(commission_agreement_rate(v_mode, v_fixed, v_list, v_price, v_tier_n), 0);

  -- BR-TP05: su parte de cada heredada pagada, con SU tarifa: la de su acuerdo con
  -- el recuento de sus ventas propias (y las de su equipo, si es jefe). Quien aun
  -- no tiene ventas propias pagadas cobra la del primer tramo: el motor da cero
  -- a un recuento de cero, y eso dejaria sin ganancia a quien recibe una cartera.
  v_inh_rate := coalesce(commission_agreement_rate(v_mode, v_fixed, v_list, v_price,
                                                   greatest(v_tier_n, 1)), 0);
  select coalesce(sum(handover_share(c.collected, v_inh_rate, c.price)), 0)::bigint,
         count(*)::integer
    into v_inh_after, v_inh_n_after
    from handover_collected(p_raffle_id, p_seller_id) c;

  v_earned_after := greatest(0, v_n_after::bigint * v_rate_after + v_inh_after
                                - v_descuentos - v_rebajas_dadas);

  -- BR-G20: por cada boleta de un integrante, la tarifa del padre menos la del
  -- integrante, cada uno con SU conteo. Las rebajas del integrante no entran: las
  -- asume el (BR-G17). En una heredada, la misma diferencia por la parte del
  -- dinero que cobro el integrante (BR-TP05).
  for i in 1 .. coalesce(array_length(v_hijos_n, 1), 0) loop
    v_team_earned := v_team_earned + v_hijos_n[i]::bigint * greatest(0, v_rate_after - v_hijos_rate[i]);
    v_short := v_short + v_hijos_n[i]::bigint * greatest(0, v_hijos_rate[i] - v_rate_after);

    select coalesce(sum(handover_share(c.collected, greatest(0, v_inh_rate - v_hijos_rate_inh[i]), c.price)), 0),
           coalesce(sum(handover_share(c.collected, greatest(0, v_hijos_rate_inh[i] - v_inh_rate), c.price)), 0)
      into v_x, v_y
      from handover_collected(p_raffle_id, v_hijos_id[i]) c;
    v_team_earned := v_team_earned + v_x;
    v_short := v_short + v_y;
  end loop;

  if v_earned_after = v_earned_before
     and v_n_after = v_n_before
     and v_team_earned = v_team_before
     and v_team_n = v_team_n_before
     and v_rate_after = v_rate_before
     and v_tier_n = v_tier_n_before
     and v_short = v_short_before
     and v_inh_after = v_inh_before
     and v_inh_n_after = v_inh_n_before
  then
    -- Nada que registrar: el camino de la idempotencia. Tampoco cascadea: si
    -- nada cambio para este vendedor, tampoco cambio para su padre por su culpa.
    return;
  end if;

  v_delta := v_n_after - v_n_before;

  if v_delta <> 0 then
    v_movement := coalesce(
      p_movement,
      case when v_delta > 0 then 'sale'::commission_movement
           else 'sale_reverted'::commission_movement
      end
    );

    v_anotado := v_anotado + v_delta::bigint * v_rate_after;

    insert into commission_ledger (
      organization_id, raffle_id, seller_id, movement, amount,
      tickets_paid, rate, ticket_id
    )
    values (
      p_organization_id, p_raffle_id, p_seller_id, v_movement,
      v_delta::bigint * v_rate_after, v_n_after, v_rate_after, p_ticket_id
    );
  end if;

  -- Ajuste retroactivo por cambio de tarifa: de tramo —ahora tambien porque
  -- vendio el equipo—, de precio en la mitad o de acuerdo.
  if v_rate_after <> v_rate_before and v_n_before > 0 then
    v_anotado := v_anotado + v_n_before::bigint * (v_rate_after - v_rate_before);

    insert into commission_ledger (
      organization_id, raffle_id, seller_id, movement, amount,
      tickets_paid, rate, ticket_id
    )
    values (
      p_organization_id, p_raffle_id, p_seller_id, 'tier_adjustment',
      v_n_before::bigint * (v_rate_after - v_rate_before),
      v_n_after, v_rate_after, p_ticket_id
    );
  end if;

  -- V2-P-15: su parte de las heredadas, en su propio movimiento.
  if v_inh_after <> v_inh_before then
    v_anotado := v_anotado + (v_inh_after - v_inh_before);

    insert into commission_ledger (
      organization_id, raffle_id, seller_id, movement, amount,
      tickets_paid, rate, ticket_id
    )
    values (
      p_organization_id, p_raffle_id, p_seller_id, 'inherited_share',
      v_inh_after - v_inh_before, v_n_after, v_rate_after, p_ticket_id
    );
  end if;

  -- Lo que falte para cuadrar lo PROPIO: la rebaja y el recorte a cero, como
  -- resto (0028). La suma de los movimientos sigue siendo la ganancia (BR-G10).
  v_resto := (v_earned_after - v_earned_before) - v_anotado;

  if v_resto <> 0 then
    insert into commission_ledger (
      organization_id, raffle_id, seller_id, movement, amount,
      tickets_paid, rate, ticket_id
    )
    values (
      p_organization_id, p_raffle_id, p_seller_id, 'discount',
      v_resto, v_n_after, v_rate_after, p_ticket_id
    );
  end if;

  -- El movimiento del equipo: una linea con la diferencia, siempre marcada como
  -- de equipo (BR-G22), con el integrante que la provoco cuando se sabe.
  if v_team_earned <> v_team_before then
    insert into commission_ledger (
      organization_id, raffle_id, seller_id, movement, amount,
      tickets_paid, rate, ticket_id, team_movement, from_seller_id
    )
    values (
      p_organization_id, p_raffle_id, p_seller_id,
      case when v_team_earned > v_team_before then 'sale'::commission_movement
           else 'sale_reverted'::commission_movement
      end,
      v_team_earned - v_team_before,
      v_team_n,
      case when v_team_n > 0 then v_team_earned / v_team_n else 0 end,
      p_ticket_id,
      true,
      p_team_source
    );
  end if;

  update seller_commissions
     set tickets_paid      = v_n_after,
         rate              = v_rate_after,
         earned            = v_earned_after,
         team_tickets_paid = v_team_n,
         team_earned       = v_team_earned,
         tier_tickets_paid = v_tier_n,
         team_shortfall    = v_short,
         inherited_earned  = v_inh_after,
         inherited_tickets = v_inh_n_after,
         updated_at        = now()
   where raffle_id = p_raffle_id and seller_id = p_seller_id;

  -- La cascada al padre, al final y con freno (0031).
  if p_team_source is null and v_padre is not null then
    perform recalc_seller_commission(
      p_organization_id, p_raffle_id, v_padre, null, p_ticket_id, p_seller_id
    );
  end if;
end;
$$;

-- Un cambio en una heredada recalcula a TODOS los que la cobraron, a quien la
-- vendio (su rebaja) y a quien la tiene. En orden de id: dos transacciones que
-- tocan la misma boleta bloquean a los vendedores en el mismo orden.
create function handover_recalc_participants(p_org uuid, p_raffle uuid, p_ticket uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_seller uuid;
begin
  for v_seller in
    select s from (
      select t.seller_id as s from tickets t where t.id = p_ticket
      union
      select t.original_seller_id from tickets t where t.id = p_ticket
      union
      select p.seller_id
        from payment_allocations pa
        join payments p on p.id = pa.payment_id
       where pa.ticket_id = p_ticket
    ) x
    where s is not null
    order by s
  loop
    perform recalc_seller_commission(p_org, p_raffle, v_seller, null, p_ticket);
  end loop;
end;
$$;

create or replace function tickets_sync_commission()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    perform recalc_seller_commission(old.organization_id, old.raffle_id, old.seller_id);
    return null;
  end if;

  if tg_op = 'UPDATE' and old.seller_id is distinct from new.seller_id then
    -- Reasignacion: los DOS vendedores cambian. El de origen pierde la boleta y
    -- puede bajar de tramo; el de destino la gana y puede subir. Cada uno se
    -- recuenta por separado y cada uno recibe su propio movimiento.
    perform recalc_seller_commission(
      old.organization_id, old.raffle_id, old.seller_id, 'seller_change', old.id
    );
    perform recalc_seller_commission(
      new.organization_id, new.raffle_id, new.seller_id, 'seller_change', new.id
    );
    return null;
  end if;

  -- V2-P-15: una heredada mueve a todos los que la cobraron.
  if new.original_seller_id is not null
     or (tg_op = 'UPDATE' and old.original_seller_id is not null) then
    perform handover_recalc_participants(new.organization_id, new.raffle_id, new.id);
    return null;
  end if;

  perform recalc_seller_commission(
    new.organization_id, new.raffle_id, new.seller_id, null, new.id
  );
  return null;
end;
$$;

-- -----------------------------------------------------------------------------
-- 8. El cierre de cuentas (BR-TP08)
--
-- En las heredadas, «cobrado» es lo que recibio cada uno, y lo abonado a boletas
-- sin pagar cuenta solo lo propio. `handed_pending` cuenta las boletas que ahora
-- atiende otro vendedor y en las que esta persona recibio abonos que todavia no
-- son exigibles: mientras haya alguna, la cuenta no se puede cerrar. Es un
-- RECUENTO: el personal no ve abonos de boletas sin pagar (BR-Z13).
-- `figures` (la huella del cierre) NO cambia de forma: los cierres guardados
-- conservan su huella.
-- -----------------------------------------------------------------------------
drop function settlement_account_rows(uuid, uuid);
drop function settlement_seller_figures(uuid, uuid);

create function settlement_seller_figures(p_org uuid, p_raffle uuid)
returns table (
  seller_id uuid, seller_name text, seller_role app_role, seller_active boolean, parent_id uuid,
  tickets_active integer, tickets_sold integer, tickets_paid integer, collected bigint,
  partial_paid bigint, earned bigint, team_earned bigint, rate bigint, prizes_paid bigint,
  prize_cost bigint, prize_cost_org bigint, sent_org bigint, back_org bigint, sent_heads bigint,
  back_heads bigint, sent_parent bigint, back_parent bigint, got_members bigint,
  paid_members bigint, awards integer, awards_unpaid integer, awards_blocked integer,
  payments_orphaned integer, handed_pending integer
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with
  tk as (
    select t.seller_id,
           count(*) filter (where t.inventory_status in ('available', 'assigned'))::integer as tickets_active,
           count(*) filter (where t.inventory_status = 'assigned')::integer as tickets_sold,
           count(*) filter (where t.inventory_status = 'assigned' and t.payment_status = 'paid')::integer as tickets_paid,
           coalesce(sum(t.sale_price) filter (where t.inventory_status = 'assigned' and t.payment_status = 'paid'
                                                and t.original_seller_id is null), 0)::bigint as collected,
           coalesce(sum(t.paid_amount) filter (where t.inventory_status = 'assigned' and t.payment_status <> 'paid'
                                                 and t.original_seller_id is null), 0)::bigint as partial_paid
    from tickets t
    where t.organization_id = p_org and t.raffle_id = p_raffle
    group by t.seller_id
  ),
  hc as (
    select p.seller_id,
           coalesce(sum(pa.amount) filter (where t.payment_status = 'paid'), 0)::bigint as collected,
           coalesce(sum(pa.amount) filter (where t.payment_status <> 'paid'), 0)::bigint as partial_paid,
           (count(distinct t.id) filter (where t.payment_status <> 'paid' and t.seller_id <> p.seller_id))::integer as handed_pending
    from tickets t
    join payment_allocations pa on pa.ticket_id = t.id
    join payments p on p.id = pa.payment_id and p.voided_at is null
    where t.organization_id = p_org and t.raffle_id = p_raffle
      and t.original_seller_id is not null
      and t.inventory_status = 'assigned'
      and pa.amount > 0
    group by p.seller_id
  ),
  cm as (
    select sc.seller_id, sc.earned, sc.team_earned, sc.rate
    from seller_commissions sc
    where sc.organization_id = p_org and sc.raffle_id = p_raffle
  ),
  tr as (
    select x.kind, x.seller_id, x.counterpart_id, x.amount
    from settlement_transfers x
    where x.organization_id = p_org and x.raffle_id = p_raffle and x.voided_at is null
  ),
  aw as (
    select distinct on (a.match_id, a.prize_id) a.match_id, a.prize_id, a.seller_id, a.result_conflict
    from prize_award_rows(array[p_org], null, p_raffle, null, null, null) a
    order by a.match_id, a.prize_id, a.origin desc
  ),
  pp as (
    select y.match_id, y.prize_id, y.ticket_seller_id, y.payer, y.payer_id, y.amount
    from settlement_prize_payments y
    where y.organization_id = p_org and y.raffle_id = p_raffle and y.voided_at is null
  ),
  aw_s as (
    select aw.seller_id,
           count(*)::integer as awards,
           count(*) filter (where pp.match_id is null)::integer as awards_unpaid,
           count(*) filter (where pp.match_id is null and aw.result_conflict)::integer as awards_blocked
    from aw
    left join pp on pp.match_id = aw.match_id and pp.prize_id = aw.prize_id
    group by aw.seller_id
  ),
  pp_payer as (
    select pp.payer_id as seller_id, sum(pp.amount)::bigint as prizes_paid
    from pp
    where pp.payer = 'seller'
    group by pp.payer_id
  ),
  pp_ticket as (
    select pp.ticket_seller_id as seller_id,
           sum(pp.amount)::bigint as prize_cost,
           coalesce(sum(pp.amount) filter (where pp.payer = 'organization'), 0)::bigint as prize_cost_org,
           count(*) filter (where aw.match_id is null)::integer as payments_orphaned
    from pp
    left join aw on aw.match_id = pp.match_id and aw.prize_id = pp.prize_id
    group by pp.ticket_seller_id
  ),
  tr_out as (
    select tr.seller_id,
           coalesce(sum(tr.amount) filter (where tr.kind = 'delivery' and tr.counterpart_id is null), 0)::bigint as sent_org,
           coalesce(sum(tr.amount) filter (where tr.kind = 'refund' and tr.counterpart_id is null), 0)::bigint as back_org,
           coalesce(sum(tr.amount) filter (where tr.kind = 'delivery' and tr.counterpart_id is not null), 0)::bigint as sent_heads,
           coalesce(sum(tr.amount) filter (where tr.kind = 'refund' and tr.counterpart_id is not null), 0)::bigint as back_heads
    from tr
    group by tr.seller_id
  ),
  tr_parent as (
    select tr.seller_id,
           coalesce(sum(tr.amount) filter (where tr.kind = 'delivery'), 0)::bigint as sent_parent,
           coalesce(sum(tr.amount) filter (where tr.kind = 'refund'), 0)::bigint as back_parent
    from tr
    join memberships m
      on m.organization_id = p_org
     and m.profile_id = tr.seller_id
     and m.role = 'seller'
     and m.parent_seller_id = tr.counterpart_id
    group by tr.seller_id
  ),
  tr_in as (
    select tr.counterpart_id as seller_id,
           coalesce(sum(tr.amount) filter (where tr.kind = 'delivery'), 0)::bigint as got_members,
           coalesce(sum(tr.amount) filter (where tr.kind = 'refund'), 0)::bigint as paid_members
    from tr
    where tr.counterpart_id is not null
    group by tr.counterpart_id
  ),
  ids as (
    select tk.seller_id from tk
    union select hc.seller_id from hc
    union select cm.seller_id from cm
    union select tr.seller_id from tr
    union select tr.counterpart_id from tr where tr.counterpart_id is not null
    union select aw.seller_id from aw
    union select pp.ticket_seller_id from pp
    union select pp.payer_id from pp where pp.payer_id is not null
  )
  select i.seller_id,
         coalesce(nullif(btrim(p.full_name), ''), 'Vendedor'),
         m.role,
         (m.is_active and p.is_active),
         case when m.role = 'seller' then m.parent_seller_id end,
         coalesce(tk.tickets_active, 0),
         coalesce(tk.tickets_sold, 0),
         coalesce(tk.tickets_paid, 0),
         coalesce(tk.collected, 0) + coalesce(hc.collected, 0),
         coalesce(tk.partial_paid, 0) + coalesce(hc.partial_paid, 0),
         coalesce(cm.earned, 0),
         coalesce(cm.team_earned, 0),
         coalesce(cm.rate, 0),
         coalesce(pp_payer.prizes_paid, 0),
         coalesce(pp_ticket.prize_cost, 0),
         coalesce(pp_ticket.prize_cost_org, 0),
         coalesce(tr_out.sent_org, 0),
         coalesce(tr_out.back_org, 0),
         coalesce(tr_out.sent_heads, 0),
         coalesce(tr_out.back_heads, 0),
         coalesce(tr_parent.sent_parent, 0),
         coalesce(tr_parent.back_parent, 0),
         coalesce(tr_in.got_members, 0),
         coalesce(tr_in.paid_members, 0),
         coalesce(aw_s.awards, 0),
         coalesce(aw_s.awards_unpaid, 0),
         coalesce(aw_s.awards_blocked, 0),
         coalesce(pp_ticket.payments_orphaned, 0),
         coalesce(hc.handed_pending, 0)
  from ids i
  join memberships m on m.organization_id = p_org and m.profile_id = i.seller_id
  join profiles p on p.id = i.seller_id
  left join tk on tk.seller_id = i.seller_id
  left join hc on hc.seller_id = i.seller_id
  left join cm on cm.seller_id = i.seller_id
  left join aw_s on aw_s.seller_id = i.seller_id
  left join pp_payer on pp_payer.seller_id = i.seller_id
  left join pp_ticket on pp_ticket.seller_id = i.seller_id
  left join tr_out on tr_out.seller_id = i.seller_id
  left join tr_parent on tr_parent.seller_id = i.seller_id
  left join tr_in on tr_in.seller_id = i.seller_id
$$;

create function settlement_account_rows(p_org uuid, p_raffle uuid)
returns table (
  holder_id uuid, counterpart_id uuid, holder_name text, holder_role app_role,
  holder_active boolean, counterpart_name text, members integer, tickets_active integer,
  tickets_sold integer, tickets_paid integer, own_tickets_paid integer,
  team_tickets_paid integer, collected bigint, holder_earned bigint,
  holder_team_earned bigint, members_earned bigint, owner_share bigint, prizes_paid bigint,
  other_movements bigint, total_due bigint, delivered bigint, refunded bigint, balance bigint,
  awards integer, awards_unpaid integer, awards_blocked integer, payments_orphaned integer,
  prize_cost bigint, prize_cost_org bigint, owner_gain bigint, holder_partial_paid bigint,
  holder_tickets_sold integer, holder_rate bigint, status settlement_account_status,
  fingerprint text, figures jsonb, closing_version integer, closing_figures jsonb,
  closed_at timestamptz, closed_by_name text, changed_after_close boolean,
  handed_pending integer
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with
  f as (
    select * from settlement_seller_figures(p_org, p_raffle)
  ),
  top_accounts as (
    select coalesce(f.parent_id, f.seller_id) as holder_id,
           null::uuid as counterpart_id,
           (count(*) filter (where f.parent_id is not null))::integer as members,
           sum(f.tickets_active)::integer as tickets_active,
           sum(f.tickets_sold)::integer as tickets_sold,
           sum(f.tickets_paid)::integer as tickets_paid,
           coalesce(sum(f.tickets_paid) filter (where f.parent_id is null), 0)::integer as own_tickets_paid,
           coalesce(sum(f.tickets_paid) filter (where f.parent_id is not null), 0)::integer as team_tickets_paid,
           sum(f.collected)::bigint as collected,
           coalesce(sum(f.earned) filter (where f.parent_id is null), 0)::bigint as holder_earned,
           coalesce(sum(f.team_earned) filter (where f.parent_id is null), 0)::bigint as holder_team_earned,
           coalesce(sum(f.earned + f.team_earned) filter (where f.parent_id is not null), 0)::bigint as members_earned,
           sum(f.prizes_paid)::bigint as prizes_paid,
           sum(f.back_heads - f.sent_heads + f.got_members - f.paid_members)::bigint as other_movements,
           sum(f.sent_org)::bigint as delivered,
           sum(f.back_org)::bigint as refunded,
           sum(f.awards)::integer as awards,
           sum(f.awards_unpaid)::integer as awards_unpaid,
           sum(f.awards_blocked)::integer as awards_blocked,
           sum(f.payments_orphaned)::integer as payments_orphaned,
           sum(f.prize_cost)::bigint as prize_cost,
           sum(f.prize_cost_org)::bigint as prize_cost_org,
           coalesce(sum(f.partial_paid) filter (where f.parent_id is null), 0)::bigint as holder_partial_paid,
           coalesce(sum(f.tickets_sold) filter (where f.parent_id is null), 0)::integer as holder_tickets_sold,
           coalesce(max(f.rate) filter (where f.parent_id is null), 0)::bigint as holder_rate,
           sum(f.handed_pending)::integer as handed_pending
    from f
    group by coalesce(f.parent_id, f.seller_id)
  ),
  team_accounts as (
    select f.seller_id as holder_id,
           f.parent_id as counterpart_id,
           0 as members,
           f.tickets_active,
           f.tickets_sold,
           f.tickets_paid,
           f.tickets_paid as own_tickets_paid,
           0 as team_tickets_paid,
           f.collected,
           f.earned as holder_earned,
           f.team_earned as holder_team_earned,
           0::bigint as members_earned,
           f.prizes_paid,
           ((f.back_heads - f.back_parent) - (f.sent_heads - f.sent_parent)
             + f.got_members - f.paid_members - f.sent_org + f.back_org)::bigint as other_movements,
           f.sent_parent as delivered,
           f.back_parent as refunded,
           f.awards,
           f.awards_unpaid,
           f.awards_blocked,
           f.payments_orphaned,
           f.prize_cost,
           f.prize_cost_org,
           f.partial_paid as holder_partial_paid,
           f.tickets_sold as holder_tickets_sold,
           f.rate as holder_rate,
           f.handed_pending
    from f
    where f.parent_id is not null
  ),
  base as (
    select * from top_accounts
    union all
    select * from team_accounts
  ),
  calc as (
    select b.*,
           (b.collected - b.holder_earned - b.holder_team_earned - b.members_earned)::bigint as owner_share,
           (b.collected - b.holder_earned - b.holder_team_earned - b.members_earned
             - b.prizes_paid + b.other_movements)::bigint as total_due
    from base b
  ),
  fig as (
    select c.*,
           (c.total_due - c.delivered + c.refunded)::bigint as balance,
           jsonb_build_object(
             'tickets_paid', c.tickets_paid,
             'collected', c.collected,
             'earned', c.holder_earned + c.holder_team_earned + c.members_earned,
             'prizes_paid', c.prizes_paid,
             'other_movements', c.other_movements,
             'total_due', c.total_due,
             'delivered', c.delivered,
             'refunded', c.refunded,
             'balance', c.total_due - c.delivered + c.refunded,
             'awards', c.awards,
             'awards_unpaid', c.awards_unpaid,
             'prize_cost', c.prize_cost
           ) as figures
    from calc c
  ),
  cl as (
    select distinct on (s.seller_id, s.counterpart_id)
           s.seller_id, s.counterpart_id, s.version, s.fingerprint, s.figures, s.closed_at, s.closed_by
    from settlement_closings s
    where s.organization_id = p_org and s.raffle_id = p_raffle
    order by s.seller_id, s.counterpart_id, s.version desc
  )
  select fig.holder_id,
         fig.counterpart_id,
         coalesce(nullif(btrim(hp.full_name), ''), 'Vendedor'),
         hm.role,
         (hm.is_active and hp.is_active),
         case when fig.counterpart_id is not null
              then coalesce(nullif(btrim(cp.full_name), ''), 'Vendedor') end,
         fig.members,
         fig.tickets_active,
         fig.tickets_sold,
         fig.tickets_paid,
         fig.own_tickets_paid,
         fig.team_tickets_paid,
         fig.collected,
         fig.holder_earned,
         fig.holder_team_earned,
         fig.members_earned,
         fig.owner_share,
         fig.prizes_paid,
         fig.other_movements,
         fig.total_due,
         fig.delivered,
         fig.refunded,
         fig.balance,
         fig.awards,
         fig.awards_unpaid,
         fig.awards_blocked,
         fig.payments_orphaned,
         fig.prize_cost,
         fig.prize_cost_org,
         case when fig.counterpart_id is null then fig.owner_share - fig.prize_cost end,
         fig.holder_partial_paid,
         fig.holder_tickets_sold,
         fig.holder_rate,
         case
           when fig.tickets_paid = 0 and fig.collected = 0 and fig.handed_pending = 0
                and fig.delivered = 0 and fig.refunded = 0 and fig.prizes_paid = 0
                and fig.other_movements = 0 and fig.awards = 0 and fig.payments_orphaned = 0
                and fig.prize_cost = 0 and cl.version is null
             then 'no_activity'::settlement_account_status
           when fig.awards_unpaid > 0 or fig.payments_orphaned > 0
             then 'missing_info'::settlement_account_status
           when fig.balance > 0 and fig.delivered > 0 then 'partial'::settlement_account_status
           when fig.balance > 0 then 'pending'::settlement_account_status
           when fig.balance < 0 then 'in_favor'::settlement_account_status
           -- BR-TP08: abonos en boletas que ahora atiende otro y aun no estan pagadas.
           when fig.handed_pending > 0 then 'pending'::settlement_account_status
           when cl.fingerprint = md5(fig.figures::text) then 'closed'::settlement_account_status
           else 'to_close'::settlement_account_status
         end,
         md5(fig.figures::text),
         fig.figures,
         cl.version,
         cl.figures,
         cl.closed_at,
         case when cl.version is not null
              then coalesce(nullif(btrim(cb.full_name), ''), 'Alguien de la organización') end,
         (cl.version is not null and cl.fingerprint <> md5(fig.figures::text)),
         fig.handed_pending
  from fig
  join memberships hm on hm.organization_id = p_org and hm.profile_id = fig.holder_id
  join profiles hp on hp.id = fig.holder_id
  left join profiles cp on cp.id = fig.counterpart_id
  left join cl on cl.seller_id = fig.holder_id and cl.counterpart_id is not distinct from fig.counterpart_id
  left join profiles cb on cb.id = cl.closed_by
$$;

revoke all on function settlement_seller_figures(uuid, uuid) from public, anon, authenticated, service_role;
revoke all on function settlement_account_rows(uuid, uuid) from public, anon, authenticated, service_role;

-- La razon, dicha al cerrar.
create or replace function settlement_confirm_close(p_raffle_id uuid, p_seller_id uuid, p_fingerprint text)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_actor  uuid := auth.uid();
  v_org    uuid;
  v_parent uuid;
  v_row    record;
  v_closed boolean;
begin
  if v_actor is null then
    raise exception 'Tu sesión terminó. Vuelve a ingresar.' using errcode = 'insufficient_privilege';
  end if;

  select r.organization_id into v_org from raffles r where r.id = p_raffle_id;
  if v_org is null or not exists (select 1 from current_org_ids() o where o = v_org) then
    raise exception 'No encontramos esa cuenta. Vuelve a abrir el cierre de cuentas.'
      using errcode = 'insufficient_privilege';
  end if;

  select case when m.role = 'seller' then m.parent_seller_id end into v_parent
  from memberships m
  where m.organization_id = v_org and m.profile_id = p_seller_id
  for share;
  if not found then
    raise exception 'No encontramos esa cuenta. Vuelve a abrir el cierre de cuentas.'
      using errcode = 'insufficient_privilege';
  end if;

  if v_parent is null then
    if v_actor = p_seller_id or not has_org_capability(v_org, 'settlements.manage') then
      raise exception 'Solo el dueño o un administrador cierra la cuenta de un vendedor.'
        using errcode = 'insufficient_privilege';
    end if;
  elsif v_actor is distinct from v_parent or not current_profile_leads_team(v_org) then
    raise exception '%',
      format('La cuenta de %s la cierra su vendedor a cargo, %s.',
             commission_person_name(p_seller_id), commission_person_name(v_parent))
      using errcode = 'insufficient_privilege';
  end if;

  perform settlement_lock(p_raffle_id, coalesce(v_parent, p_seller_id));

  select a.* into v_row
  from settlement_account_rows(v_org, p_raffle_id) a
  where a.holder_id = p_seller_id and a.counterpart_id is not distinct from v_parent;
  if not found then
    raise exception 'Esta cuenta todavía no se puede cerrar: no tiene boletas pagadas.';
  end if;

  if v_row.status = 'closed' then
    return 'already_closed';
  end if;
  if p_fingerprint is distinct from v_row.fingerprint then
    return 'changed';
  end if;
  if v_row.status <> 'to_close' then
    raise exception '%', 'Esta cuenta todavía no se puede cerrar: ' || case
      when v_row.status = 'missing_info' then 'falta registrar quién pagó un premio.'
      when v_row.balance > 0 then format('aún falta recibir %s.', format_cop(v_row.balance))
      when v_row.balance < 0 then format('hay %s a favor del vendedor.', format_cop(-v_row.balance))
      when v_row.handed_pending > 0 then format(
        '%s que ahora atiende otro vendedor %s abonos sin pagar del todo. Se puede cerrar cuando queden pagadas.',
        case when v_row.handed_pending = 1 then '1 boleta' else v_row.handed_pending || ' boletas' end,
        case when v_row.handed_pending = 1 then 'tiene' else 'tienen' end)
      else 'no tiene boletas pagadas.'
    end;
  end if;

  v_closed := settlement_try_close(v_org, p_raffle_id, p_seller_id, v_parent, 'manual', null);
  return case when v_closed then 'closed' else 'changed' end;
end;
$$;

-- -----------------------------------------------------------------------------
-- 9. El portal del comprador (BR-TP11..BR-TP13)
-- -----------------------------------------------------------------------------

-- Sus abonos, tambien los que hizo antes de un traspaso.
create or replace function buyer_ticket_payments(p_purchase_id uuid)
returns table (payment_date date, amount bigint, payment_method payment_method, is_voided boolean,
               recorded_at timestamptz)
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
  select pay.payment_date, pa.amount, pay.payment_method, pay.voided_at is not null, pay.created_at
    from buyer_purchases p
    join payment_allocations pa on pa.ticket_id = p.ticket_id
    join payments pay on pay.id = pa.payment_id
   where p.id = p_purchase_id
     and p.buyer_account_id = v_buyer.id
     and p.ended_at is null
     and (pay.client_id = p.client_id
          or pay.client_id in (select i.from_client_id from seller_handover_items i
                                where i.purchase_id = p.id))
   order by pay.payment_date desc, pay.created_at desc, pa.id desc;
end;
$$;

-- A quien ve el comprador: el vendedor de la compra o, en una pagada de alguien
-- que salio, quien la atiende ahora.
create or replace function buyer_ticket_detail(p_purchase_id uuid)
returns table (
  purchase_id uuid, seller_name text, seller_alias text, seller_whatsapp text,
  organization_name text, raffle_name text, raffle_status raffle_status,
  number_group_count smallint, first_group_name text, first_group_digits smallint,
  second_group_name text, second_group_digits smallint, daily_number text,
  weekly_number text, sale_date date, sale_price bigint, paid_amount bigint,
  pending_amount bigint, payment_status text, is_current boolean,
  started_at timestamptz, ended_at timestamptz, end_reason text, source text,
  request_reference text, request_id uuid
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
  select p.id, sp.full_name, sp.alias, m.public_whatsapp_number, o.name, ra.name, ra.status,
         ra.number_group_count, ra.first_group_name, ra.first_group_digits,
         ra.second_group_name, ra.second_group_digits,
         case when p.ended_at is null then t.daily_number else p.daily_number end,
         case when p.ended_at is null then t.weekly_number else p.weekly_number end,
         case when p.ended_at is null then t.sale_date else p.sale_date end,
         case when p.ended_at is null then t.sale_price else p.sale_price end,
         case when p.ended_at is null then t.paid_amount else 0::bigint end,
         case when p.ended_at is null then greatest(t.sale_price - t.paid_amount, 0) end,
         case when p.ended_at is null then t.payment_status::text end,
         p.ended_at is null, p.started_at, p.ended_at, p.end_reason, p.source,
         rq.reference, rq.id
    from buyer_purchases p
    join tickets t on t.id = p.ticket_id
    cross join lateral (
      select coalesce(case when p.ended_at is null then t.contact_seller_id end, p.seller_id) as id
    ) w
    join profiles sp on sp.id = w.id
    join organizations o on o.id = p.organization_id
    join raffles ra on ra.id = p.raffle_id
    left join memberships m on m.profile_id = w.id and m.organization_id = p.organization_id
    left join buyer_request_lines l on l.id = p.request_line_id
    left join buyer_requests rq on rq.id = l.request_id
   where p.id = p_purchase_id
     and p.buyer_account_id = v_buyer.id;
end;
$$;

create or replace function buyer_tickets(
  p_seller_id uuid default null,
  p_raffle_id uuid default null,
  p_payment_status text default null,
  p_current text default null,
  p_limit integer default 20,
  p_offset integer default 0
)
returns table (
  purchase_id uuid, seller_id uuid, seller_name text, seller_alias text,
  organization_name text, raffle_id uuid, raffle_name text, number_group_count smallint,
  first_group_name text, first_group_digits smallint, second_group_name text,
  second_group_digits smallint, daily_number text, weekly_number text, sale_date date,
  sale_price bigint, paid_amount bigint, pending_amount bigint, payment_status text,
  is_current boolean, ended_at timestamptz, end_reason text, total_count bigint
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
  with mine as (
    select p.*,
           (p.ended_at is null) as current_sale,
           case when p.ended_at is null then t.payment_status::text end as pay_status,
           coalesce(case when p.ended_at is null then t.contact_seller_id end, p.seller_id) as attending_id
      from buyer_purchases p
      join tickets t on t.id = p.ticket_id
     where p.buyer_account_id = v_buyer.id
  )
  select p.id, p.attending_id, sp.full_name, sp.alias, o.name, p.raffle_id, ra.name,
         ra.number_group_count, ra.first_group_name, ra.first_group_digits,
         ra.second_group_name, ra.second_group_digits,
         case when p.current_sale then t.daily_number else p.daily_number end,
         case when p.current_sale then t.weekly_number else p.weekly_number end,
         case when p.current_sale then t.sale_date else p.sale_date end,
         case when p.current_sale then t.sale_price else p.sale_price end,
         case when p.current_sale then t.paid_amount else 0::bigint end,
         case when p.current_sale then greatest(t.sale_price - t.paid_amount, 0) else null::bigint end,
         p.pay_status, p.current_sale, p.ended_at, p.end_reason,
         count(*) over ()
    from mine p
    join tickets t on t.id = p.ticket_id
    join profiles sp on sp.id = p.attending_id
    join organizations o on o.id = p.organization_id
    join raffles ra on ra.id = p.raffle_id
   where (p_seller_id is null or p.attending_id = p_seller_id)
     and (p_raffle_id is null or p.raffle_id = p_raffle_id)
     and (p_payment_status is null or p.pay_status = p_payment_status)
     and (p_current is null
          or (p_current = 'current' and p.current_sale)
          or (p_current = 'ended' and not p.current_sale))
   order by p.current_sale desc, p.started_at desc, p.id desc
   limit least(greatest(coalesce(p_limit, 20), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

create or replace function buyer_filter_options()
returns table (kind text, id uuid, label text, detail text)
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
  with ids as (
    select coalesce(case when p.ended_at is null then t.contact_seller_id end, p.seller_id) as seller_id,
           p.raffle_id, p.organization_id
      from buyer_purchases p
      join tickets t on t.id = p.ticket_id
     where p.buyer_account_id = v_buyer.id
    union
    select r.seller_id, r.raffle_id, r.organization_id from buyer_requests r
     where r.buyer_account_id = v_buyer.id
  )
  select distinct 'seller'::text, i.seller_id, sp.full_name, o.name
    from ids i join profiles sp on sp.id = i.seller_id join organizations o on o.id = i.organization_id
  union all
  select distinct 'raffle'::text, i.raffle_id, ra.name, o.name
    from ids i join raffles ra on ra.id = i.raffle_id join organizations o on o.id = i.organization_id
  order by 1, 3;
end;
$$;

-- El aviso del traspaso tambien llega al telefono, con texto generico (D-288).
create or replace function buyer_push_kinds()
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
    'purchase.cancelled',          -- cancelada
    'purchase.seller_changed'      -- V2-P-15: otro vendedor atiende sus boletas
  ]
$$;

-- -----------------------------------------------------------------------------
-- 10. Las funciones de siempre, con quien recibio separado de quien registra
--     (paso 1). Se generan desde las definiciones de la 0100 cambiando solo
--     `require_auth()` por `acting_seller()` y la comprobacion de rol de vendedor
--     por `acting_seller_role()`; `create_payment` guarda como autor a quien
--     registra; la resolucion guarda su `actor_id`.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_payment(p_client_id uuid, p_total_amount bigint, p_allocations jsonb, p_payment_date date DEFAULT NULL::date, p_payment_method payment_method DEFAULT 'cash'::payment_method, p_notes text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid        uuid := acting_seller();
  v_client     clients%rowtype;
  v_payment_id uuid;
  v_sum        bigint;
  v_alloc      record;
  v_ticket     tickets%rowtype;
  v_raffle_status raffle_status;
begin
  -- ---------------------------------------------------------------- validacion
  if p_total_amount is null or p_total_amount <= 0 then
    raise exception 'El valor del pago debe ser mayor que cero.';
  end if;

  if p_allocations is null or jsonb_typeof(p_allocations) <> 'array'
     or jsonb_array_length(p_allocations) = 0 then
    raise exception 'Debes indicar al menos una boleta a la cual aplicar el pago.';
  end if;

  select * into v_client from clients where id = p_client_id;
  if not found then
    raise exception 'El cliente no existe o no tienes acceso a el.';
  end if;

  -- BR-F02 y D-198: el pago lo registra el vendedor dueno del cliente.
  if v_client.seller_id <> v_uid then
    raise exception 'El cliente no existe o no tienes acceso a el.';
  end if;

  -- BR-A04 (0101, BR-TP15): quien quedo sin acceso no sigue cobrando con una sesion
  -- anterior. En el paso 1 del traspaso cobra el Dueño a su nombre (acting_seller).
  if not acting_seller_role(v_client.organization_id) then
    raise exception 'Ya no tienes acceso como vendedor en esta organización, así que no puedes registrar abonos. Si crees que es un error, habla con el Dueño.'
      using errcode = 'insufficient_privilege';
  end if;

  -- BR-F03: montos individuales positivos
  if exists (
    select 1 from jsonb_array_elements(p_allocations) a
    where coalesce((a ->> 'amount')::bigint, 0) <= 0
  ) then
    raise exception 'Cada valor aplicado debe ser mayor que cero.';
  end if;

  -- BR-F05: el reparto debe cuadrar EXACTAMENTE con el total
  select coalesce(sum((a ->> 'amount')::bigint), 0) into v_sum
    from jsonb_array_elements(p_allocations) a;

  if v_sum <> p_total_amount then
    raise exception 'La suma de los valores aplicados (%) debe ser igual al total del pago (%).',
      v_sum, p_total_amount;
  end if;

  -- ------------------------------------------------------------------ el pago
  insert into payments (
    organization_id, seller_id, client_id, total_amount,
    payment_date, payment_method, notes, created_by
  )
  values (
    v_client.organization_id,
    v_client.seller_id,
    p_client_id,
    p_total_amount,
    coalesce(p_payment_date, today_bogota()),
    coalesce(p_payment_method, 'cash'),
    nullif(btrim(coalesce(p_notes, '')), ''),
    coalesce(auth.uid(), v_uid)
  )
  returning id into v_payment_id;

  -- ------------------------------------------------------------ asignaciones
  -- Ordenadas por ticket_id: dos pagos concurrentes bloquean en el mismo orden.
  for v_alloc in
    select (a ->> 'ticket_id')::uuid as ticket_id,
           (a ->> 'amount')::bigint  as amount
      from jsonb_array_elements(p_allocations) a
     order by 1
  loop
    select * into v_ticket from tickets where id = v_alloc.ticket_id for update;

    if not found then
      raise exception 'Una de las boletas indicadas no existe.';
    end if;

    if v_ticket.client_id is distinct from p_client_id then
      raise exception 'La boleta % no pertenece a este cliente.', v_ticket.internal_code;
    end if;

    if v_ticket.inventory_status <> 'assigned' then
      raise exception 'La boleta % no esta asignada y no admite pagos.', v_ticket.internal_code;
    end if;

    -- BR-R09: en una rifa cerrada SI se pueden cobrar deudas; en una anulada no.
    select status into v_raffle_status from raffles where id = v_ticket.raffle_id;
    if v_raffle_status = 'cancelled' then
      raise exception 'La rifa esta anulada. No se pueden registrar pagos.';
    end if;

    -- BR-F12: bloqueo de sobrepago con mensaje claro.
    if v_ticket.paid_amount + v_alloc.amount > v_ticket.sale_price then
      raise exception 'El valor aplicado a la boleta % supera su saldo pendiente (%).',
        v_ticket.internal_code, v_ticket.sale_price - v_ticket.paid_amount;
    end if;

    insert into payment_allocations (
      payment_id, ticket_id, client_id, organization_id, amount
    )
    values (
      v_payment_id, v_alloc.ticket_id, p_client_id,
      v_client.organization_id, v_alloc.amount
    );
  end loop;

  perform write_audit_log(
    v_client.organization_id, 'payment.create', 'payment', v_payment_id, null,
    jsonb_build_object('client_id', p_client_id, 'total_amount', p_total_amount,
                       'allocations', p_allocations)
  );

  return v_payment_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.assign_ticket_row(p_ticket_id uuid, p_client_id uuid, p_sale_date date DEFAULT NULL::date, p_sale_price bigint DEFAULT NULL::bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid      uuid := acting_seller();
  v_ticket   tickets%rowtype;
  v_client   clients%rowtype;
  v_raffle   raffles%rowtype;
  v_base     bigint;
  v_min      bigint;
  v_price    bigint;
begin
  select * into v_ticket from tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  -- BR-I07 y D-198: la boleta debe ser del vendedor autenticado. La
  -- autorizacion administrativa desaparece: el personal no vende a clientes.
  -- D-257: una del inventario comun no es de nadie.
  if v_ticket.seller_id is null or v_ticket.seller_id <> v_uid then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  if v_ticket.inventory_status <> 'available' then
    raise exception 'Solo se pueden asignar boletas disponibles. Estado actual: %.',
      v_ticket.inventory_status;
  end if;

  select * into v_client from clients where id = p_client_id;
  if not found or v_client.organization_id <> v_ticket.organization_id then
    raise exception 'El cliente no existe o no pertenece a tu organizacion.';
  end if;

  if v_client.archived_at is not null then
    raise exception 'El cliente esta archivado. Restauralo antes de asignarle boletas.';
  end if;

  -- BR-C05: la cartera es del vendedor; la boleta y el cliente deben coincidir.
  if v_client.seller_id <> v_ticket.seller_id then
    raise exception 'El cliente pertenece a otro vendedor.';
  end if;

  select * into v_raffle from raffles where id = v_ticket.raffle_id;

  -- BR-R08: no se asignan boletas en rifas cerradas o anuladas.
  if v_raffle.status <> 'active' then
    raise exception 'La rifa no esta activa. No se pueden asignar boletas.';
  end if;

  -- BR-P09/BR-P11: el precio de venta. Sin precio explicito, el oficial.
  v_base  := v_raffle.ticket_price;
  v_price := coalesce(p_sale_price, v_base);

  select l.min_sale_price into v_min from ticket_sale_price_limits(p_ticket_id) l;

  if v_price <= 0 then
    raise exception 'El precio de venta debe ser mayor que cero.';
  end if;

  if v_price > v_base then
    raise exception 'El precio de venta no puede ser mayor que el precio de la rifa (%). Puedes vender más barato, no más caro.',
      format_cop(v_base);
  end if;

  if v_price < v_min then
    raise exception 'La rebaja es mayor de lo que puedes asumir. Para esta boleta puedes vender desde % hasta %.',
      format_cop(v_min), format_cop(v_base);
  end if;

  update tickets
     set client_id        = p_client_id,
         sale_price       = v_price,
         base_price       = v_base,
         sale_date        = coalesce(p_sale_date, today_bogota()),
         assigned_at      = now(),
         inventory_status = 'assigned'
   where id = p_ticket_id;

  perform write_audit_log(
    v_ticket.organization_id,
    'ticket.assign_client',
    'ticket',
    p_ticket_id,
    jsonb_build_object('client_id', v_ticket.client_id, 'inventory_status', v_ticket.inventory_status),
    jsonb_build_object('client_id', p_client_id, 'inventory_status', 'assigned',
                       'sale_price', v_price, 'base_price', v_base,
                       'discount', v_base - v_price)
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.seller_process_buyer_request(p_request_id uuid, p_operation_id uuid, p_lines jsonb, p_client_mode text DEFAULT NULL::text, p_client_id uuid DEFAULT NULL::uuid, p_payment_date date DEFAULT NULL::date, p_payment_method payment_method DEFAULT 'cash'::payment_method, p_payment_notes text DEFAULT NULL::text)
 RETURNS TABLE(outcome text, assigned_count integer, returned_count integer, received_total bigint, payment_id uuid, client_id uuid, pending_count integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
#variable_conflict use_column
declare
  v_uid         uuid := acting_seller();
  v_request     buyer_requests%rowtype;
  v_op          buyer_request_operations%rowtype;
  v_fingerprint text;
  v_line        record;
  v_client      uuid;
  v_client_row  clients%rowtype;
  v_link        buyer_client_links%rowtype;
  v_ticket      tickets%rowtype;
  v_hold        ticket_holds%rowtype;
  v_price       bigint;
  v_problem     text;
  v_policy      text := buyer_payment_policy();
  v_assigned    integer := 0;
  v_returned    integer := 0;
  v_total       bigint := 0;
  v_allocations jsonb := '[]'::jsonb;
  v_payment     uuid;
  v_line_ids    uuid[];
  v_count       integer;
  v_has_assign  boolean;
begin
  perform buyer_portal_require_enabled();

  if p_operation_id is null then
    raise exception 'Falta el identificador de la operación. Vuelve a cargar la página.';
  end if;

  select * into v_request from buyer_requests r where r.id = p_request_id;
  if not found or v_request.seller_id <> v_uid
     or not acting_seller_role(v_request.organization_id) then
    raise exception 'La solicitud no existe o no es tuya.';
  end if;

  -- Una operacion a la vez por solicitud.
  select * into v_request from buyer_requests r where r.id = p_request_id for update;

  if p_lines is null or jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) = 0 then
    raise exception 'Elige al menos una boleta de la solicitud.';
  end if;

  if jsonb_array_length(p_lines) > buyer_operation_max_lines() then
    raise exception 'Puedes atender hasta % boletas a la vez. Guarda estas y sigue con las demás.',
      buyer_operation_max_lines();
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_lines) e
     where jsonb_typeof(e) <> 'object'
        or coalesce(e ->> 'line_id', '') !~ '^[0-9a-fA-F-]{36}$'
        or coalesce(e ->> 'action', '') not in ('assign', 'return')
        or (e ? 'amount' and jsonb_typeof(e -> 'amount') <> 'null'
            and coalesce(e ->> 'amount', '') !~ '^[0-9]{1,12}$')
        or (e ? 'sale_price' and jsonb_typeof(e -> 'sale_price') <> 'null'
            and coalesce(e ->> 'sale_price', '') !~ '^[0-9]{1,12}$')
  ) then
    raise exception 'Revisa las boletas y los valores de la operación, y vuelve a intentarlo.';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_lines) e
     where e ->> 'action' = 'return' and coalesce((e ->> 'amount')::bigint, 0) > 0
  ) then
    raise exception 'Una boleta que devuelves al catálogo no lleva abono.';
  end if;

  if (select count(distinct lower(e ->> 'line_id')) from jsonb_array_elements(p_lines) e)
     <> jsonb_array_length(p_lines) then
    raise exception 'Una boleta aparece dos veces en la operación.';
  end if;

  -- Lo pedido, en una huella: el mismo identificador con otros datos se rechaza.
  v_fingerprint := md5(concat_ws('|',
    p_request_id, coalesce(p_client_mode, ''), coalesce(p_client_id::text, ''),
    coalesce(p_payment_date::text, ''), coalesce(p_payment_method::text, ''),
    coalesce(p_payment_notes, ''),
    (select string_agg(concat_ws(':', lower(e ->> 'line_id'), e ->> 'action',
                                 coalesce(e ->> 'amount', '0'), coalesce(e ->> 'sale_price', '')),
                       ',' order by lower(e ->> 'line_id'))
       from jsonb_array_elements(p_lines) e)
  ));

  select * into v_op from buyer_request_operations o where o.id = p_operation_id;
  if found then
    if v_op.request_id <> p_request_id or v_op.fingerprint <> v_fingerprint then
      raise exception 'Esta operación ya se registró con otros datos. Vuelve a abrir la solicitud.';
    end if;
    return query
    select 'already_processed'::text, v_op.assigned_count, v_op.returned_count, v_op.received_total,
           v_op.payment_id, v_op.client_id,
           v_request.line_count - v_request.assigned_count - v_request.returned_count;
    return;
  end if;

  select count(*) into v_count
    from jsonb_array_elements(p_lines) e
    join buyer_request_lines l on l.id = (e ->> 'line_id')::uuid and l.request_id = p_request_id;
  if v_count <> jsonb_array_length(p_lines) then
    raise exception 'Una de las boletas no es de esta solicitud. Vuelve a abrirla.';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_lines) e
      join buyer_request_lines l on l.id = (e ->> 'line_id')::uuid
     where l.status <> 'pending'
  ) then
    raise exception 'Una de las boletas ya se atendió. Vuelve a abrir la solicitud para ver cómo quedó.';
  end if;

  v_has_assign := exists (select 1 from jsonb_array_elements(p_lines) e where e ->> 'action' = 'assign');

  -- El cliente de la cartera ----------------------------------------------------
  if v_has_assign then
    if v_request.client_id is not null then
      v_client := v_request.client_id;
    else
      if p_client_mode = 'linked' then
        if not exists (
          select 1 from buyer_client_links k
           where k.client_id = p_client_id
             and k.buyer_account_id = v_request.buyer_account_id
             and k.seller_id = v_uid
             and k.status = 'active'
        ) then
          raise exception 'Ese cliente no está vinculado con esta cuenta. Elige otro.';
        end if;
        v_client := p_client_id;

      elsif p_client_mode = 'new' then
        insert into clients (organization_id, seller_id, name, phone, email)
        values (v_request.organization_id, v_uid, v_request.buyer_name, v_request.buyer_phone,
                v_request.buyer_email)
        returning id into v_client;

        insert into buyer_client_links (
          organization_id, seller_id, client_id, buyer_account_id, status, origin, request_id,
          proposed_by, proposed_at, activated_at
        ) values (
          v_request.organization_id, v_uid, v_client, v_request.buyer_account_id, 'active',
          'request', v_request.id, v_uid, now(), now()
        )
        returning * into v_link;

        perform write_audit_log(
          v_request.organization_id, 'buyer_link.create', 'buyer_client_link', v_link.id, null,
          jsonb_build_object('client_id', v_client, 'buyer_account_id', v_request.buyer_account_id,
                             'request_id', v_request.id)
        );

      elsif p_client_mode = 'existing' then
        select * into v_client_row
          from clients c
         where c.id = p_client_id and c.seller_id = v_uid
           and c.organization_id = v_request.organization_id
         for update;
        if not found then
          raise exception 'El cliente no existe o no es tuyo.';
        end if;
        if v_client_row.archived_at is not null then
          raise exception 'El cliente está archivado. Restáuralo o elige otro.';
        end if;

        select * into v_link
          from buyer_client_links k
         where k.client_id = p_client_id and k.status in ('proposed', 'active');

        if found and v_link.buyer_account_id <> v_request.buyer_account_id then
          raise exception 'Ese cliente ya está vinculado con otra cuenta de comprador. Elige otro o crea uno nuevo.';
        end if;

        if not found then
          insert into buyer_client_links (
            organization_id, seller_id, client_id, buyer_account_id, status, origin, request_id,
            proposed_by, proposed_at
          ) values (
            v_request.organization_id, v_uid, p_client_id, v_request.buyer_account_id, 'proposed',
            'seller_proposal', v_request.id, v_uid, now()
          )
          returning * into v_link;

          perform write_audit_log(
            v_request.organization_id, 'buyer_link.propose', 'buyer_client_link', v_link.id, null,
            jsonb_build_object('client_id', p_client_id,
                               'buyer_account_id', v_request.buyer_account_id,
                               'request_id', v_request.id)
          );
        end if;
        v_client := p_client_id;

      else
        raise exception 'Elige a qué cliente de tu cartera se asignan las boletas.';
      end if;

      update buyer_requests r set client_id = v_client where r.id = v_request.id;
    end if;
  end if;

  -- Las lineas, en orden de boleta: dos operaciones que se cruzan bloquean en el
  -- mismo orden.
  for v_line in
    select l.id as line_id, l.ticket_id, l.hold_id, e ->> 'action' as action,
           coalesce((e ->> 'amount')::bigint, 0) as amount,
           (e ->> 'sale_price')::bigint as sale_price
      from jsonb_array_elements(p_lines) e
      join buyer_request_lines l on l.id = (e ->> 'line_id')::uuid
     order by l.ticket_id
  loop
    select * into v_ticket from tickets t where t.id = v_line.ticket_id for update;
    select * into v_hold from ticket_holds h where h.id = v_line.hold_id for update;
    v_line_ids := array_append(v_line_ids, v_line.line_id);

    if v_line.action = 'return' then
      if v_hold.ended_at is null then
        update ticket_holds h
           set ended_at = least(now(), h.expires_at),
               end_reason = case when h.expires_at <= now() then 'expired' else 'returned' end
         where h.id = v_hold.id;
      end if;

      update buyer_request_lines l
         set status = 'returned', resolved_at = now(), resolved_by = v_uid,
             operation_id = p_operation_id
       where l.id = v_line.line_id;
      v_returned := v_returned + 1;
    else
      if v_hold.ended_at is null and v_hold.expires_at > now() then
        update ticket_holds h set ended_at = now(), end_reason = 'sold' where h.id = v_hold.id;
      elsif v_hold.ended_at is null then
        update ticket_holds h set ended_at = h.expires_at, end_reason = 'expired' where h.id = v_hold.id;
      end if;

      -- Con la reserva vencida se puede asignar igual, si la boleta sigue libre y
      -- nadie mas la pidio: es del vendedor (BR-Y21).
      if v_ticket.seller_id is distinct from v_uid
         or v_ticket.inventory_status <> 'available'
         or v_ticket.client_id is not null
         or ticket_hold_is_active(v_ticket.id) then
        raise exception 'La boleta % ya no está disponible. Devuélvela para cerrar esta línea.',
          buyer_ticket_numbers_label(v_ticket.daily_number, v_ticket.weekly_number);
      end if;

      select ra.ticket_price into v_price from raffles ra where ra.id = v_ticket.raffle_id;
      v_problem := buyer_payment_problem(v_policy, v_line.amount, coalesce(v_line.sale_price, v_price));
      if v_problem is not null then
        raise exception 'Boleta %: %',
          buyer_ticket_numbers_label(v_ticket.daily_number, v_ticket.weekly_number), v_problem;
      end if;

      perform set_config('rifas.buyer_request_line', v_line.line_id::text, true);
      perform assign_ticket_row(v_ticket.id, v_client, null, v_line.sale_price);
      perform set_config('rifas.buyer_request_line', '', true);

      update buyer_request_lines l
         set status = 'assigned', resolved_at = now(), resolved_by = v_uid,
             operation_id = p_operation_id, received_amount = v_line.amount,
             sale_price = (select t.sale_price from tickets t where t.id = v_ticket.id)
       where l.id = v_line.line_id;
      v_assigned := v_assigned + 1;

      if v_line.amount > 0 then
        v_allocations := v_allocations
          || jsonb_build_array(jsonb_build_object('ticket_id', v_ticket.id, 'amount', v_line.amount));
        v_total := v_total + v_line.amount;
      end if;
    end if;
  end loop;

  -- El dinero recibido, UN abono repartido entre las boletas (BR-F05), con las
  -- reglas de siempre. Si falla, nada de lo anterior queda.
  if v_total > 0 then
    v_payment := create_payment(v_client, v_total, v_allocations, p_payment_date,
                                coalesce(p_payment_method, 'cash'), p_payment_notes);
  end if;

  update buyer_requests r
     set assigned_count = r.assigned_count + v_assigned,
         returned_count = r.returned_count + v_returned,
         last_operation_at = now()
   where r.id = v_request.id
  returning * into v_request;

  insert into buyer_request_operations (
    id, request_id, organization_id, seller_id, client_id, payment_id,
    assigned_count, returned_count, received_total, line_ids, fingerprint
  ) values (
    p_operation_id, v_request.id, v_request.organization_id, v_uid, v_client, v_payment,
    v_assigned, v_returned, v_total, v_line_ids, v_fingerprint
  );

  perform write_audit_log(
    v_request.organization_id, 'buyer_request.process', 'buyer_request', v_request.id, null,
    jsonb_build_object('operation_id', p_operation_id, 'assigned', v_assigned,
                       'returned', v_returned, 'received_total', v_total,
                       'payment_id', v_payment, 'client_id', v_client, 'line_ids', to_jsonb(v_line_ids))
  );

  return query
  select 'processed'::text, v_assigned, v_returned, v_total, v_payment, v_client,
         v_request.line_count - v_request.assigned_count - v_request.returned_count;
end;
$function$;

CREATE OR REPLACE FUNCTION public.seller_resolve_without_sale(p_request_id uuid, p_operation_id uuid, p_line_id uuid, p_kind text, p_reason text, p_accounts_reviewed boolean DEFAULT false, p_no_money boolean DEFAULT false, p_evidence text DEFAULT NULL::text)
 RETURNS TABLE(outcome text, returned_count integer, pending_count integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
#variable_conflict use_column
declare
  v_uid        uuid := acting_seller();
  v_request    buyer_requests%rowtype;
  v_line       buyer_request_lines%rowtype;
  v_existing   buyer_line_resolutions%rowtype;
  v_open       buyer_line_resolutions%rowtype;
  v_resolution uuid;
  v_reason     text := btrim(coalesce(p_reason, ''));
  v_evidence   text := nullif(btrim(coalesce(p_evidence, '')), '');
begin
  perform buyer_portal_require_enabled();

  if p_operation_id is null then
    raise exception 'Falta el identificador de la operación. Vuelve a cargar la página.';
  end if;

  select * into v_request from buyer_requests r where r.id = p_request_id;
  if not found or v_request.seller_id <> v_uid
     or not acting_seller_role(v_request.organization_id) then
    raise exception 'La solicitud no existe o no es tuya.';
  end if;

  -- Una operacion a la vez por compra, como al confirmar una venta.
  select * into v_request from buyer_requests r where r.id = p_request_id for update;

  -- El reintento de la misma resolucion: lo guardado, sin repetir nada.
  select * into v_existing from buyer_line_resolutions x where x.operation_id = p_operation_id;
  if found then
    if v_existing.line_id <> p_line_id or v_existing.kind <> p_kind then
      raise exception 'Esta operación ya se registró con otros datos. Vuelve a abrir la compra.';
    end if;
    return query select 'already_resolved'::text, v_request.returned_count,
                        v_request.line_count - v_request.assigned_count - v_request.returned_count;
    return;
  end if;

  if p_kind is null or p_kind not in (
    'payment_not_found', 'receipt_incorrect', 'agreed_cancellation', 'refund_pending', 'refund_done'
  ) then
    raise exception 'Elige qué pasó con el dinero de esta boleta.';
  end if;
  if length(v_reason) < 3 then
    raise exception 'Escribe el motivo.';
  end if;
  if length(v_reason) > 500 then
    raise exception 'El motivo puede tener hasta 500 caracteres.';
  end if;

  select * into v_line
    from buyer_request_lines l
   where l.id = p_line_id and l.request_id = p_request_id
     for update;
  if not found then
    raise exception 'Esta boleta no es de esta compra. Vuelve a abrirla.';
  end if;
  if v_line.status <> 'pending' then
    raise exception 'Esta boleta ya se atendió. Vuelve a abrir la compra para ver cómo quedó.';
  end if;

  -- A. Sin pago avisado no hay nada que resolver aqui: las reglas de siempre.
  if v_request.payment_declared_at is null then
    raise exception 'Esta compra no tiene un pago avisado: devuelve la boleta desde «Confirmar venta».';
  end if;

  select * into v_open
    from buyer_line_resolutions x
   where x.line_id = p_line_id and x.kind = 'refund_pending' and x.closed_at is null;

  if p_kind in ('payment_not_found', 'receipt_incorrect') then
    if v_open.id is not null then
      raise exception 'Esta boleta tiene una devolución de dinero pendiente: confírmala antes de devolverla.';
    end if;
    if v_request.attention_flagged_at is null then
      raise exception 'Primero indica «No encuentro el pago». Después podrás devolver la boleta.';
    end if;
    if not (coalesce(p_accounts_reviewed, false) and coalesce(p_no_money, false)) then
      raise exception 'Confirma que revisaste tus cuentas y que no encontraste el dinero.';
    end if;
  elsif p_kind = 'agreed_cancellation' then
    if v_open.id is not null then
      raise exception 'Esta boleta tiene una devolución de dinero pendiente: confírmala antes de devolverla.';
    end if;
    if not coalesce(p_no_money, false) then
      raise exception 'Confirma que no recibiste dinero por esta boleta. Si lo recibiste, elige «Recibí dinero y lo voy a devolver».';
    end if;
  elsif p_kind = 'refund_pending' then
    if v_open.id is not null then
      raise exception 'Esta boleta ya tiene una devolución de dinero pendiente.';
    end if;
    if not coalesce(p_accounts_reviewed, false) or coalesce(p_no_money, false) then
      raise exception 'Confirma que revisaste tus cuentas y que recibiste dinero que vas a devolver.';
    end if;
  else -- refund_done
    if v_open.id is null then
      raise exception 'Esta boleta no tiene una devolución de dinero pendiente.';
    end if;
    if v_evidence is null or length(v_evidence) < 3 then
      raise exception 'Escribe cómo devolviste el dinero: el medio y la referencia.';
    end if;
    if length(v_evidence) > 300 then
      raise exception 'La referencia de la devolución puede tener hasta 300 caracteres.';
    end if;
  end if;

  insert into buyer_line_resolutions (
    organization_id, request_id, line_id, ticket_id, seller_id, operation_id, kind, reason,
    accounts_reviewed, no_money_declared, refund_evidence, resolves_id, actor_id
  ) values (
    v_request.organization_id, v_request.id, v_line.id, v_line.ticket_id, v_uid, p_operation_id,
    p_kind, v_reason,
    case when p_kind = 'refund_done' then v_open.accounts_reviewed else coalesce(p_accounts_reviewed, false) end,
    case when p_kind = 'refund_done' then false else coalesce(p_no_money, false) end,
    case when p_kind = 'refund_done' then v_evidence end,
    case when p_kind = 'refund_done' then v_open.id end,
    auth.uid()
  )
  returning id into v_resolution;

  -- La bitacora: que se resolvio, sin el motivo ni la evidencia (los lee el
  -- personal, y la cartera es del vendedor: D-198).
  perform buyer_write_audit(v_request.organization_id, 'buyer_request.resolve_without_sale',
    'buyer_request', v_request.id,
    jsonb_build_object('reference', v_request.reference, 'line_id', v_line.id,
                       'ticket_id', v_line.ticket_id, 'kind', p_kind, 'resolution_id', v_resolution));

  if p_kind = 'refund_pending' then
    -- E. La boleta sigue protegida; el comprador lo sabe y las pantallas se actualizan.
    perform buyer_notify(
      v_request.buyer_account_id, 'purchase.refund_pending', 'purchase', v_request.id,
      'refund_pending:' || v_resolution::text,
      buyer_notification_context(v_request)
    );
    perform sync_emit_user(v_request.seller_id, 'purchase', v_request.id);
    perform sync_emit_buyer(v_request.buyer_account_id, 'purchase', v_request.id);
    return query select 'refund_pending'::text, v_request.returned_count,
                        v_request.line_count - v_request.assigned_count - v_request.returned_count;
    return;
  end if;

  -- B, C, D y F: la devolucion de siempre, con su operacion idempotente, su aviso y
  -- sus senales. El disparador de la seccion 2 consume la resolucion recien guardada.
  perform set_config('rifas.line_resolution', p_kind, true);
  perform 1
    from seller_process_buyer_request(
      p_request_id, p_operation_id,
      jsonb_build_array(jsonb_build_object('line_id', p_line_id, 'action', 'return'))
    );
  select * into v_request from buyer_requests r where r.id = p_request_id;
  return query select case when p_kind = 'refund_done' then 'refunded' else 'returned' end,
                      v_request.returned_count,
                      v_request.line_count - v_request.assigned_count - v_request.returned_count;
end;
$function$;

CREATE OR REPLACE FUNCTION public.register_payment(p_operation_id uuid, p_client_id uuid, p_total_amount bigint, p_allocations jsonb, p_payment_date date DEFAULT NULL::date, p_payment_method payment_method DEFAULT 'cash'::payment_method, p_notes text DEFAULT NULL::text, p_confirm_new boolean DEFAULT false)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid         uuid := acting_seller();
  v_fingerprint text;
  v_operation   payment_operations%rowtype;
  v_client      clients%rowtype;
  v_recent      uuid;
  v_payment     uuid;
begin
  if p_operation_id is null then
    raise exception 'Falta el identificador de la operación. Vuelve a cargar la página.';
  end if;

  -- La misma comprobacion que `create_payment`, antes de calcular la huella.
  if p_allocations is null or jsonb_typeof(p_allocations) <> 'array'
     or jsonb_array_length(p_allocations) = 0 then
    raise exception 'Debes indicar al menos una boleta a la cual aplicar el pago.';
  end if;

  v_fingerprint := payment_operation_fingerprint(
    p_client_id, p_total_amount, p_allocations, p_payment_date, p_payment_method, p_notes);

  -- Una operacion a la vez por vendedor e identificador: la segunda espera aqui y
  -- encuentra la fila de la primera.
  perform pg_advisory_xact_lock(
    hashtextextended('payment_operation:' || v_uid::text || ':' || p_operation_id::text, 0));

  select * into v_operation
    from payment_operations o
   where o.seller_id = v_uid and o.operation_id = p_operation_id;
  if found then
    if v_operation.fingerprint <> v_fingerprint then
      raise exception 'Este abono ya se había enviado con otros datos. Vuelve a abrir el abono para registrarlo.';
    end if;
    -- El reintento de una operacion ya guardada: el abono original, sin repetir nada.
    return v_operation.payment_id;
  end if;

  -- El cliente, con la misma respuesta de siempre para uno ajeno: antes del aviso,
  -- para que nadie aprenda nada de los abonos de otra cartera.
  select * into v_client from clients c where c.id = p_client_id;
  if not found or v_client.seller_id <> v_uid then
    raise exception 'El cliente no existe o no tienes acceso a el.';
  end if;

  -- Dos operaciones DISTINTAS del mismo cliente, una a la vez: el aviso no se
  -- puede saltar enviandolas a la vez desde dos telefonos.
  perform pg_advisory_xact_lock(hashtextextended('payment_client:' || p_client_id::text, 0));

  if not coalesce(p_confirm_new, false) then
    select p.id into v_recent
      from payments p
     where p.client_id = p_client_id
       and p.seller_id = v_uid
       and p.voided_at is null
       and p.total_amount = p_total_amount
       and p.created_at > now() - payment_duplicate_window()
       and exists (
         select 1
           from payment_allocations a
          where a.payment_id = p.id
            and a.amount > 0
            and a.ticket_id in (
              select (x ->> 'ticket_id')::uuid from jsonb_array_elements(p_allocations) x
            )
       )
     order by p.created_at desc
     limit 1;
    if found then
      raise exception 'Hace unos minutos registraste un abono igual para este cliente. Confirma si es un abono nuevo.'
        using errcode = 'RFDUP', detail = v_recent::text;
    end if;
  end if;

  v_payment := create_payment(p_client_id, p_total_amount, p_allocations,
                              p_payment_date, p_payment_method, p_notes);

  insert into payment_operations (organization_id, seller_id, operation_id, fingerprint, payment_id)
  values (v_client.organization_id, v_uid, p_operation_id, v_fingerprint, v_payment);

  return v_payment;
end;
$function$;

-- -----------------------------------------------------------------------------
-- 11. Las RPC del Dueno: ver, resolver lo protegido y traspasar
-- -----------------------------------------------------------------------------
-- El Dueno que pregunta, con la capacidad, y la organizacion del vendedor.
create function seller_handover_org(p_org uuid, p_seller_id uuid)
returns uuid
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_org uuid;
begin
  perform require_auth();
  select m.organization_id into v_org
    from memberships m
   where m.organization_id = p_org
     and m.profile_id = p_seller_id
     and m.role = 'seller'
     and m.organization_id in (select current_org_ids())
     and has_org_capability(m.organization_id, 'sellers.handover');
  if v_org is null then
    raise exception 'No encontramos a ese vendedor o no tienes permiso para pasar sus boletas.'
      using errcode = 'insufficient_privilege';
  end if;
  return v_org;
end;
$$;

-- Cada boleta del vendedor, en su grupo. «protected»: una compra con dinero sin
-- verificar (pago avisado, requiere atencion, devolucion pendiente, abono avisado)
-- o esperando el pago. «other»: nada que pasar (sin vender en una rifa cerrada,
-- apartada en un carrito).
create function seller_handover_tickets(p_org uuid, p_seller uuid)
returns table (ticket_id uuid, grp text, client_id uuid, discounted boolean, raffle_id uuid)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with prot as (
    select l.ticket_id
      from buyer_request_lines l
      join buyer_requests r on r.id = l.request_id
     where r.organization_id = p_org
       and r.seller_id = p_seller
       and l.status = 'pending'
       and buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                               r.payment_declared_at, r.review_due_at)
           in ('awaiting_payment', 'reported', 'attention')
    union
    select b.ticket_id
      from buyer_payment_reports x
      join buyer_purchases b on b.id = x.purchase_id
     where x.organization_id = p_org
       and x.seller_id = p_seller
       and x.kind = 'installment'
       and x.resolved_at is null
  )
  select t.id,
         case
           when exists (select 1 from prot where prot.ticket_id = t.id) then 'protected'
           when t.inventory_status in ('draft', 'pending_approval', 'available') then
             case when ra.status = 'active' and not ticket_hold_is_active(t.id) then 'unsold'
                  else 'other' end
           when t.inventory_status = 'assigned' and t.payment_status = 'paid' then 'paid'
           when t.inventory_status = 'assigned' and t.paid_amount > 0 then 'partial'
           when t.inventory_status = 'assigned' then 'unpaid'
           else 'other'
         end,
         t.client_id,
         coalesce(t.base_price, t.sale_price) > t.sale_price,
         t.raffle_id
    from tickets t
    join raffles ra on ra.id = t.raffle_id
   where t.organization_id = p_org
     and t.seller_id = p_seller
     and t.inventory_status <> 'cancelled'
     and ra.status <> 'cancelled'
$$;

-- El cliente que tendra la boleta en la cartera de quien recibe, SIN crearlo:
-- el que ya este vinculado a la misma cuenta de comprador, o ninguno.
create function seller_handover_reusable_client(p_org uuid, p_from_client uuid, p_to_seller uuid)
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select k2.client_id
    from buyer_client_links k
    join buyer_client_links k2
      on k2.buyer_account_id = k.buyer_account_id
     and k2.seller_id = p_to_seller
     and k2.organization_id = p_org
     and k2.status = 'active'
    join clients c on c.id = k2.client_id and c.archived_at is null
   where k.client_id = p_from_client
     and k.status = 'active'
     and (select count(*) from buyer_client_links k3
           where k3.client_id = p_from_client and k3.status = 'active') = 1
   order by k2.activated_at desc
   limit 1
$$;

-- Lo que ve el Dueno antes de decidir: SOLO recuentos, sin nombres de clientes
-- ni abonos (D-198, BR-Z13). Con quien recibe y los grupos, tambien lo que pasara.
create function seller_handover_overview(
  p_organization_id uuid,
  p_seller_id uuid,
  p_to_seller_id uuid default null,
  p_groups text[] default null,
  p_manual_authorized boolean default false
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_org      uuid := seller_handover_org(p_organization_id, p_seller_id);
  v_groups   text[] := coalesce(p_groups, array['unsold', 'unpaid', 'partial', 'paid']);
  v_counts   jsonb;
  v_clients  jsonb;
  v_receiver jsonb := null;
  v_prot     jsonb;
begin
  select jsonb_build_object(
           'unsold', count(*) filter (where h.grp = 'unsold'),
           'unpaid', count(*) filter (where h.grp = 'unpaid'),
           'partial', count(*) filter (where h.grp = 'partial'),
           'paid', count(*) filter (where h.grp = 'paid'),
           'protected', count(*) filter (where h.grp = 'protected'),
           'discounted', count(*) filter (where h.grp in ('unpaid', 'partial') and h.discounted)
         )
    into v_counts
    from seller_handover_tickets(v_org, p_seller_id) h;

  select jsonb_build_object(
           'purchases', (
             select count(*) from buyer_requests r
              where r.organization_id = v_org and r.seller_id = p_seller_id
                and exists (select 1 from buyer_request_lines l
                             where l.request_id = r.id and l.status = 'pending')
                and buyer_request_stage(r.line_count, r.assigned_count, r.returned_count,
                                        r.expires_at, r.payment_declared_at, r.review_due_at)
                    in ('awaiting_payment', 'reported', 'attention')),
           'installments', (
             select count(*) from buyer_payment_reports x
              where x.organization_id = v_org and x.seller_id = p_seller_id
                and x.kind = 'installment' and x.resolved_at is null),
           'next_draw_at', (
             select min(s.official_scheduled_at) from lottery_draw_schedules s
              where s.official_scheduled_at > now()
                and s.schedule_status not in ('suspended', 'cancelled'))
         )
    into v_prot;

  with c as (
    select distinct h.client_id,
           exists (select 1 from buyer_client_links k
                    where k.client_id = h.client_id and k.status = 'active') as has_buyer
      from seller_handover_tickets(v_org, p_seller_id) h
     where h.grp = any (v_groups) and h.grp in ('unpaid', 'partial', 'paid')
  )
  select jsonb_build_object(
           'with_buyer', count(*) filter (where c.has_buyer),
           'manual', count(*) filter (where not c.has_buyer),
           'reused', case when p_to_seller_id is null then null else count(*) filter (
             where c.has_buyer
               and seller_handover_reusable_client(v_org, c.client_id, p_to_seller_id) is not null) end,
           'possible_duplicates', case when p_to_seller_id is null then null else count(*) filter (
             where (c.has_buyer or coalesce(p_manual_authorized, false))
               and (not c.has_buyer
                    or seller_handover_reusable_client(v_org, c.client_id, p_to_seller_id) is null)
               and exists (
                 select 1 from clients mine, clients theirs
                  where theirs.id = c.client_id
                    and mine.seller_id = p_to_seller_id
                    and mine.organization_id = v_org
                    and mine.archived_at is null
                    and right(regexp_replace(mine.phone, '[^0-9]', '', 'g'), 10)
                        = right(regexp_replace(
                              coalesce((select a.phone_e164 from buyer_client_links k
                                          join buyer_accounts a on a.id = k.buyer_account_id
                                         where k.client_id = c.client_id and k.status = 'active'
                                         order by k.activated_at desc limit 1),
                                       theirs.phone), '[^0-9]', '', 'g'), 10))) end,
           'manual_tickets', (
             select count(*) from seller_handover_tickets(v_org, p_seller_id) h
              where h.grp = any (v_groups) and h.grp in ('unpaid', 'partial', 'paid')
                and not exists (select 1 from buyer_client_links k
                                 where k.client_id = h.client_id and k.status = 'active')),
           -- Las mismas, por grupo y sin filtrar por los elegidos: sin autorización
           -- se quedan TODAS las de un cliente sin cuenta, sea cual sea su grupo.
           'manual_by_group', (
             select jsonb_build_object(
                      'unpaid', count(*) filter (where h.grp = 'unpaid'),
                      'partial', count(*) filter (where h.grp = 'partial'),
                      'paid', count(*) filter (where h.grp = 'paid'))
               from seller_handover_tickets(v_org, p_seller_id) h
              where h.grp in ('unpaid', 'partial', 'paid')
                and not exists (select 1 from buyer_client_links k
                                 where k.client_id = h.client_id and k.status = 'active'))
         )
    into v_clients
    from c;

  if p_to_seller_id is not null then
    select jsonb_build_object(
             'id', m.profile_id,
             'name', coalesce(nullif(btrim(p.full_name), ''), 'Vendedor'),
             'active', m.is_active and p.is_active,
             'has_accounts', exists (select 1 from seller_payment_accounts a
                                      where a.seller_id = m.profile_id
                                        and a.organization_id = v_org
                                        and a.archived_at is null))
      into v_receiver
      from memberships m
      join profiles p on p.id = m.profile_id
     where m.organization_id = v_org and m.profile_id = p_to_seller_id and m.role = 'seller';
  end if;

  return jsonb_build_object(
    'seller', (select jsonb_build_object(
                 'id', p.id,
                 'name', coalesce(nullif(btrim(p.full_name), ''), 'Vendedor'),
                 'without_access', seller_handover_without_access(v_org, p.id))
               from profiles p where p.id = p_seller_id),
    'tickets', v_counts,
    'protected', v_prot,
    'clients', v_clients,
    'receiver', v_receiver,
    'receivers', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', m.profile_id,
               'name', coalesce(nullif(btrim(p.full_name), ''), 'Vendedor'),
               'has_accounts', exists (select 1 from seller_payment_accounts a
                                        where a.seller_id = m.profile_id
                                          and a.organization_id = v_org
                                          and a.archived_at is null))
             order by p.full_name), '[]'::jsonb)
        from memberships m
        join profiles p on p.id = m.profile_id
       where m.organization_id = v_org and m.role = 'seller'
         and m.is_active and p.is_active and m.profile_id <> p_seller_id),
    'last_handover', (
      select jsonb_build_object('id', h.id, 'created_at', h.created_at, 'to_seller_id', h.to_seller_id,
                                'to_name', coalesce(nullif(btrim(p.full_name), ''), 'Vendedor'),
                                'result', h.result)
        from seller_handovers h join profiles p on p.id = h.to_seller_id
       where h.organization_id = v_org and h.from_seller_id = p_seller_id
       order by h.created_at desc limit 1)
  );
end;
$$;

-- Paso 1: lo protegido, compra por compra. Sin datos del comprador ni abonos.
create function seller_handover_protected(p_organization_id uuid, p_seller_id uuid)
returns table (
  kind text, item_id uuid, reference text, raffle_name text, numbers text,
  ticket_count integer, ticket_total bigint, stage text, declared_at timestamptz,
  refund_pending boolean
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_org uuid := seller_handover_org(p_organization_id, p_seller_id);
begin
  return query
  select 'purchase'::text, r.id, r.reference, ra.name,
         string_agg(buyer_ticket_numbers_label(t.daily_number, t.weekly_number), ', '
                    order by l.position),
         count(*)::integer,
         sum(coalesce(l.sale_price, ra.ticket_price))::bigint,
         buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                             r.payment_declared_at, r.review_due_at),
         r.payment_declared_at,
         bool_or(exists (select 1 from buyer_line_resolutions x
                          where x.line_id = l.id and x.kind = 'refund_pending' and x.closed_at is null))
    from buyer_requests r
    join raffles ra on ra.id = r.raffle_id
    join buyer_request_lines l on l.request_id = r.id and l.status = 'pending'
    join tickets t on t.id = l.ticket_id
   where r.organization_id = v_org
     and r.seller_id = p_seller_id
     and buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                             r.payment_declared_at, r.review_due_at)
         in ('awaiting_payment', 'reported', 'attention')
   group by r.id, r.reference, ra.name, r.line_count, r.assigned_count, r.returned_count,
            r.expires_at, r.payment_declared_at, r.review_due_at
  union all
  select 'installment'::text, x.id, null::text, ra.name,
         buyer_ticket_numbers_label(t.daily_number, t.weekly_number),
         1, t.sale_price, 'installment'::text, x.declared_at, false
    from buyer_payment_reports x
    join buyer_purchases b on b.id = x.purchase_id
    join tickets t on t.id = b.ticket_id
    join raffles ra on ra.id = t.raffle_id
   where x.organization_id = v_org
     and x.seller_id = p_seller_id
     and x.kind = 'installment'
     and x.resolved_at is null
  order by 9 nulls last, 2;
end;
$$;

-- Paso 1: la decision del Dueno sobre una compra protegida o un abono avisado.
--   compra: keep | close (cerrar sin venta) | confirm (con el abono que recibio el vendedor)
--   abono avisado: keep | close (cerrar el aviso sin abono) | register (registrar el abono)
-- Todo a nombre del vendedor: el lo recibio. Quien registra queda en la bitacora.
create function seller_handover_resolve(
  p_operation_id uuid,
  p_organization_id uuid,
  p_seller_id uuid,
  p_kind text,
  p_item_id uuid,
  p_decision text,
  p_note text default null,
  p_amount bigint default null,
  p_payment_method payment_method default 'cash',
  p_payment_date date default null,
  p_no_money_confirmed boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_org      uuid := seller_handover_org(p_organization_id, p_seller_id);
  v_note     text := nullif(btrim(coalesce(p_note, '')), '');
  v_request  buyer_requests%rowtype;
  v_report   buyer_payment_reports%rowtype;
  v_purchase buyer_purchases%rowtype;
  v_line     record;
  v_lines    jsonb := '[]'::jsonb;
  v_left     bigint;
  v_amt      bigint;
  v_client   uuid;
  v_n        integer := 0;
  v_res      record;
  v_payment  uuid;
begin
  if p_operation_id is null then
    raise exception 'Falta el identificador de la operación. Vuelve a cargar la página.';
  end if;
  if not seller_handover_without_access(v_org, p_seller_id) then
    raise exception 'Primero suspende o desactiva a este vendedor. Mientras tenga acceso, sus compras las atiende él.';
  end if;
  if p_kind not in ('purchase', 'installment')
     or p_decision not in ('keep', 'close', 'confirm', 'register')
     or (p_kind = 'purchase' and p_decision = 'register')
     or (p_kind = 'installment' and p_decision = 'confirm') then
    raise exception 'Elige qué hacer con esta compra.';
  end if;
  if v_note is not null and length(v_note) > 500 then
    raise exception 'La nota puede tener hasta 500 caracteres.';
  end if;

  if p_kind = 'purchase' then
    select * into v_request from buyer_requests r
     where r.id = p_item_id and r.organization_id = v_org and r.seller_id = p_seller_id
       for update;
    if not found then
      raise exception 'Esta compra ya no es de este vendedor. Vuelve a abrir la lista.';
    end if;
  else
    select * into v_report from buyer_payment_reports x
     where x.id = p_item_id and x.organization_id = v_org and x.seller_id = p_seller_id
       and x.kind = 'installment'
       for update;
    if not found then
      raise exception 'Este abono avisado ya no es de este vendedor. Vuelve a abrir la lista.';
    end if;
    if v_report.resolved_at is not null then
      return jsonb_build_object('outcome', 'already_done');
    end if;
    select * into v_purchase from buyer_purchases b where b.id = v_report.purchase_id;
  end if;

  -- Mantener pendiente: nada cambia; una linea de bitacora.
  if p_decision = 'keep' then
    perform write_audit_log(v_org, 'seller.handover.keep', p_kind, p_item_id, null,
      jsonb_build_object('seller_id', p_seller_id, 'note', v_note, 'operation_id', p_operation_id));
    return jsonb_build_object('outcome', 'kept');
  end if;

  if p_decision = 'close' then
    if not coalesce(p_no_money_confirmed, false) then
      raise exception 'Confirma que no queda dinero pendiente de devolver.';
    end if;
    if v_note is null or length(v_note) < 3 then
      raise exception 'Escribe el motivo.';
    end if;

    if p_kind = 'installment' then
      update buyer_payment_reports x
         set resolved_at = now(), resolution = 'attended'
       where x.id = v_report.id and x.resolved_at is null;
      perform write_audit_log(v_org, 'seller.handover.close_report', 'buyer_payment_report',
        v_report.id, null,
        jsonb_build_object('seller_id', p_seller_id, 'note', v_note, 'operation_id', p_operation_id));
      return jsonb_build_object('outcome', 'closed', 'lines', 1);
    end if;

    perform set_config('rifas.acting_seller', v_org::text || ':' || p_seller_id::text, true);

    -- Sin pago avisado no hay dinero que resolver: las boletas vuelven al catalogo.
    if v_request.payment_declared_at is null then
      select jsonb_agg(jsonb_build_object('line_id', l.id, 'action', 'return') order by l.position)
        into v_lines
        from buyer_request_lines l
       where l.request_id = v_request.id and l.status = 'pending';
      if v_lines is null then
        perform set_config('rifas.acting_seller', '', true);
        return jsonb_build_object('outcome', 'already_done');
      end if;
      select * into v_res from seller_process_buyer_request(v_request.id, p_operation_id, v_lines);
      perform set_config('rifas.acting_seller', '', true);
      perform write_audit_log(v_org, 'seller.handover.close', 'buyer_request', v_request.id, null,
        jsonb_build_object('seller_id', p_seller_id, 'note', v_note, 'operation_id', p_operation_id));
      return jsonb_build_object('outcome', 'closed', 'lines', v_res.returned_count);
    end if;

    for v_line in
      select l.id,
             exists (select 1 from buyer_line_resolutions x
                      where x.line_id = l.id and x.kind = 'refund_pending' and x.closed_at is null)
               as refund_open
        from buyer_request_lines l
       where l.request_id = v_request.id and l.status = 'pending'
       order by l.position
    loop
      perform 1 from seller_resolve_without_sale(
        v_request.id,
        md5(p_operation_id::text || ':' || v_line.id::text)::uuid,
        v_line.id,
        case when v_line.refund_open then 'refund_done' else 'agreed_cancellation' end,
        v_note,
        false,
        true,
        case when v_line.refund_open then v_note end
      );
      v_n := v_n + 1;
    end loop;
    perform set_config('rifas.acting_seller', '', true);

    if v_n = 0 then
      return jsonb_build_object('outcome', 'already_done');
    end if;
    return jsonb_build_object('outcome', 'closed', 'lines', v_n);
  end if;

  -- Confirmar o registrar: con el dinero que de verdad recibio el vendedor.
  if p_amount is null or p_amount <= 0 then
    raise exception 'Escribe cuánto recibió el vendedor. Si no recibió nada, cierra la compra sin venta.';
  end if;

  if p_kind = 'installment' then
    if v_purchase.id is null or v_purchase.ended_at is not null then
      raise exception 'La compra de este abono avisado ya terminó. Vuelve a abrir la lista.';
    end if;
    perform set_config('rifas.acting_seller', v_org::text || ':' || p_seller_id::text, true);
    v_payment := register_payment(
      p_operation_id, v_purchase.client_id, p_amount,
      jsonb_build_array(jsonb_build_object('ticket_id', v_purchase.ticket_id, 'amount', p_amount)),
      p_payment_date, coalesce(p_payment_method, 'cash'), v_note, true);
    perform set_config('rifas.acting_seller', '', true);
    perform write_audit_log(v_org, 'seller.handover.register', 'payment', v_payment, null,
      jsonb_build_object('seller_id', p_seller_id, 'report_id', v_report.id, 'amount', p_amount,
                         'operation_id', p_operation_id));
    return jsonb_build_object('outcome', 'registered', 'payment_id', v_payment);
  end if;

  -- Confirmar compra: el abono se reparte en el orden de la compra, hasta el
  -- precio de cada boleta.
  v_left := p_amount;
  for v_line in
    select l.id, coalesce(l.sale_price, ra.ticket_price) as price,
           exists (select 1 from buyer_line_resolutions x
                    where x.line_id = l.id and x.kind = 'refund_pending' and x.closed_at is null)
             as refund_open
      from buyer_request_lines l
      join tickets t on t.id = l.ticket_id
      join raffles ra on ra.id = t.raffle_id
     where l.request_id = v_request.id and l.status = 'pending'
     order by l.position
  loop
    if v_line.refund_open then
      raise exception 'Esta compra tiene una devolución de dinero pendiente. Ciérrala sin venta cuando se haya devuelto.';
    end if;
    v_amt := least(v_left, v_line.price);
    v_left := v_left - v_amt;
    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'line_id', v_line.id, 'action', 'assign', 'amount', v_amt));
    v_n := v_n + 1;
  end loop;

  if v_n = 0 then
    select o.id into v_payment from buyer_request_operations o where o.id = p_operation_id;
    if found then
      return jsonb_build_object('outcome', 'already_done');
    end if;
    raise exception 'Esta compra ya no tiene boletas pendientes. Vuelve a abrir la lista.';
  end if;
  if v_left > 0 then
    raise exception 'El abono es mayor que el valor de la compra (%).',
      format_cop(p_amount - v_left);
  end if;

  select k.client_id into v_client
    from buyer_client_links k
    join clients c on c.id = k.client_id and c.archived_at is null
   where k.seller_id = p_seller_id
     and k.organization_id = v_org
     and k.buyer_account_id = v_request.buyer_account_id
     and k.status = 'active'
   order by k.activated_at desc
   limit 1;

  perform set_config('rifas.acting_seller', v_org::text || ':' || p_seller_id::text, true);
  select * into v_res
    from seller_process_buyer_request(
      v_request.id, p_operation_id, v_lines,
      case when v_client is null then 'new' else 'linked' end, v_client,
      p_payment_date, coalesce(p_payment_method, 'cash'), v_note);
  perform set_config('rifas.acting_seller', '', true);

  perform write_audit_log(v_org, 'seller.handover.confirm', 'buyer_request', v_request.id, null,
    jsonb_build_object('seller_id', p_seller_id, 'amount', p_amount, 'operation_id', p_operation_id,
                       'assigned', v_res.assigned_count));
  return jsonb_build_object('outcome', case when v_res.outcome = 'already_processed'
                                            then 'already_done' else 'confirmed' end,
                            'assigned', v_res.assigned_count, 'received_total', v_res.received_total);
end;
$$;

-- Paso 2: el traspaso. Todo o nada, una vez por operacion.
create function seller_handover_apply(
  p_operation_id uuid,
  p_organization_id uuid,
  p_seller_id uuid,
  p_to_seller_id uuid,
  p_groups text[],
  p_manual_authorized boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_actor       uuid := require_auth();
  v_org         uuid := seller_handover_org(p_organization_id, p_seller_id);
  v_groups      text[];
  v_fp          text;
  v_existing    seller_handovers%rowtype;
  v_handover    uuid;
  v_row         record;
  v_cur_client  uuid := null;
  v_first       boolean := true;
  v_to_client   uuid;
  v_buyers      uuid[];
  v_name        text;
  v_phone       text;
  v_purchase    uuid;
  v_unsold      uuid[];
  v_chunk       uuid[];
  i             integer;
  v_moved_unpaid   integer := 0;
  v_moved_partial  integer := 0;
  v_contact        integer := 0;
  v_unsold_n       integer := 0;
  v_reused         integer := 0;
  v_new_buyer      integer := 0;
  v_new_manual     integer := 0;
  v_left_clients   integer := 0;
  v_left_tickets   integer := 0;
  v_protected      integer := 0;
  v_buyers_notified integer := 0;
  v_result      jsonb;
  v_to_name     text;
  v_to_alias    text;
  v_from_name   text;
  v_buyer       record;
begin
  if p_operation_id is null then
    raise exception 'Falta el identificador de la operación. Vuelve a cargar la página.';
  end if;

  select array_agg(distinct g order by g) into v_groups
    from unnest(coalesce(p_groups, '{}'::text[])) g;
  if v_groups is null
     or not v_groups <@ array['unsold', 'unpaid', 'partial', 'paid']::text[] then
    raise exception 'Elige qué boletas pasan.';
  end if;

  v_fp := md5(concat_ws('|', p_seller_id, p_to_seller_id, array_to_string(v_groups, ','),
                        coalesce(p_manual_authorized, false)));

  -- Un traspaso a la vez por vendedor: un doble clic o dos sesiones esperan aqui.
  perform pg_advisory_xact_lock(hashtextextended('seller_handover:' || p_seller_id::text, 0));

  select * into v_existing from seller_handovers h
   where h.organization_id = v_org and h.operation_id = p_operation_id;
  if found then
    if v_existing.fingerprint <> v_fp then
      raise exception 'Este traspaso ya se registró con otros datos. Vuelve a abrir la pantalla.';
    end if;
    return v_existing.result || jsonb_build_object('outcome', 'already_done',
                                                   'handover_id', v_existing.id);
  end if;

  if not seller_handover_without_access(v_org, p_seller_id) then
    raise exception 'Primero suspende o desactiva a este vendedor: solo se pasan las boletas de alguien sin acceso.';
  end if;

  select coalesce(nullif(btrim(p.full_name), ''), 'Vendedor'), nullif(btrim(p.alias), '')
    into v_to_name, v_to_alias
    from memberships m join profiles p on p.id = m.profile_id
   where m.organization_id = v_org and m.profile_id = p_to_seller_id
     and m.role = 'seller' and m.is_active and p.is_active;
  if v_to_name is null or p_to_seller_id = p_seller_id then
    raise exception 'Elige un vendedor activo para recibir las boletas.';
  end if;
  select coalesce(nullif(btrim(p.full_name), ''), 'Vendedor') into v_from_name
    from profiles p where p.id = p_seller_id;

  -- Las boletas del vendedor, bloqueadas en orden: un abono o un cambio que
  -- llegue a la vez espera a que el traspaso termine (o al reves).
  perform 1 from tickets t
   where t.organization_id = v_org and t.seller_id = p_seller_id
     and t.inventory_status <> 'cancelled'
   order by t.id
     for update;

  perform set_config('rifas.handover_apply', '1', true);

  insert into seller_handovers (
    organization_id, from_seller_id, to_seller_id, actor_id, operation_id, fingerprint,
    groups, manual_authorized
  ) values (
    v_org, p_seller_id, p_to_seller_id, v_actor, p_operation_id, v_fp,
    v_groups, coalesce(p_manual_authorized, false)
  ) returning id into v_handover;

  select count(*) into v_protected
    from seller_handover_tickets(v_org, p_seller_id) h where h.grp = 'protected';

  -- Las vendidas: cliente por cliente.
  for v_row in
    select h.ticket_id, h.grp, h.client_id
      from seller_handover_tickets(v_org, p_seller_id) h
     where h.grp = any (v_groups) and h.grp in ('unpaid', 'partial', 'paid')
     order by h.client_id, h.ticket_id
  loop
    if v_first or v_row.client_id is distinct from v_cur_client then
      v_first := false;
      v_cur_client := v_row.client_id;
      v_to_client := null;

      select array_agg(k.buyer_account_id order by k.activated_at desc) into v_buyers
        from buyer_client_links k
       where k.client_id = v_cur_client and k.status = 'active';

      if v_buyers is not null then
        v_to_client := seller_handover_reusable_client(v_org, v_cur_client, p_to_seller_id);
        if v_to_client is not null then
          v_reused := v_reused + 1;
        else
          -- Un cliente heredado con el nombre y el celular que esa persona
          -- registro en Rifas. Nada mas.
          select a.full_name, a.phone_e164 into v_name, v_phone
            from buyer_accounts a where a.id = v_buyers[1];
          insert into clients (organization_id, seller_id, name, phone, handover_id)
          values (v_org, p_to_seller_id, v_name, v_phone, v_handover)
          returning id into v_to_client;

          insert into buyer_client_links (
            organization_id, seller_id, client_id, buyer_account_id, status, origin,
            proposed_by, proposed_at, activated_at
          )
          select v_org, p_to_seller_id, v_to_client, b, 'active', 'handover', v_actor, now(), now()
            from unnest(v_buyers) b;
          v_new_buyer := v_new_buyer + 1;
        end if;
      elsif coalesce(p_manual_authorized, false) then
        -- Cliente sin cuenta de comprador: solo nombre y telefono (BR-TP09).
        select c.name, c.phone into v_name, v_phone from clients c where c.id = v_cur_client;
        insert into clients (organization_id, seller_id, name, phone, handover_id)
        values (v_org, p_to_seller_id, v_name, v_phone, v_handover)
        returning id into v_to_client;
        v_new_manual := v_new_manual + 1;
      else
        v_left_clients := v_left_clients + 1;
      end if;
    end if;

    if v_to_client is null then
      v_left_tickets := v_left_tickets + 1;
      continue;
    end if;

    if v_row.grp = 'paid' then
      insert into seller_handover_items (
        handover_id, organization_id, ticket_id, kind, from_seller_id, to_seller_id,
        from_client_id, to_client_id
      ) values (
        v_handover, v_org, v_row.ticket_id, 'contact', p_seller_id, p_to_seller_id,
        v_cur_client, v_to_client
      );
      update tickets t set contact_seller_id = p_to_seller_id where t.id = v_row.ticket_id;
      v_contact := v_contact + 1;
    else
      select b.id into v_purchase
        from buyer_purchases b where b.ticket_id = v_row.ticket_id and b.ended_at is null;
      insert into seller_handover_items (
        handover_id, organization_id, ticket_id, kind, from_seller_id, to_seller_id,
        from_client_id, to_client_id, purchase_id
      ) values (
        v_handover, v_org, v_row.ticket_id, 'sold', p_seller_id, p_to_seller_id,
        v_cur_client, v_to_client, v_purchase
      );
      update tickets t
         set seller_id = p_to_seller_id,
             client_id = v_to_client,
             original_seller_id = coalesce(t.original_seller_id, p_seller_id),
             contact_seller_id = null
       where t.id = v_row.ticket_id;
      if v_row.grp = 'partial' then
        v_moved_partial := v_moved_partial + 1;
      else
        v_moved_unpaid := v_moved_unpaid + 1;
      end if;
    end if;
  end loop;

  -- Las sin vender, con «Cambiar vendedor» de siempre, en lotes de hasta 1.000.
  if 'unsold' = any (v_groups) then
    select array_agg(h.ticket_id order by h.ticket_id) into v_unsold
      from seller_handover_tickets(v_org, p_seller_id) h where h.grp = 'unsold';
    if v_unsold is not null then
      insert into seller_handover_items (
        handover_id, organization_id, ticket_id, kind, from_seller_id, to_seller_id
      )
      select v_handover, v_org, u, 'unsold', p_seller_id, p_to_seller_id from unnest(v_unsold) u;
      i := 1;
      while i <= array_length(v_unsold, 1) loop
        v_chunk := v_unsold[i : i + 999];
        perform bulk_change_ticket_seller(v_chunk, p_to_seller_id);
        i := i + 1000;
      end loop;
      v_unsold_n := array_length(v_unsold, 1);
    end if;
  end if;

  if v_moved_unpaid + v_moved_partial + v_contact + v_unsold_n = 0 then
    raise exception 'No quedan boletas para pasar con lo que elegiste. Vuelve a abrir la pantalla para ver cómo quedó.';
  end if;

  -- Un aviso por comprador y por traspaso (dedupe: el traspaso).
  for v_buyer in
    select b.buyer_account_id,
           count(*)::integer as tickets,
           array_agg(distinct ra.name order by ra.name) as raffles
      from seller_handover_items i
      join buyer_purchases b on b.ticket_id = i.ticket_id and b.ended_at is null
      join raffles ra on ra.id = b.raffle_id
     where i.handover_id = v_handover and i.kind in ('sold', 'contact')
     group by b.buyer_account_id
  loop
    perform buyer_notify(
      v_buyer.buyer_account_id, 'purchase.seller_changed', 'tickets', v_handover,
      'handover:' || v_handover::text,
      jsonb_build_object('seller_name', v_to_name, 'seller_alias', v_to_alias,
                         'tickets', v_buyer.tickets,
                         'raffles', to_jsonb(v_buyer.raffles)));
    perform sync_emit_buyer(v_buyer.buyer_account_id, 'purchase', v_handover);
    v_buyers_notified := v_buyers_notified + 1;
  end loop;

  -- La cartera de quien recibe cambia: sus pantallas abiertas se refrescan solas.
  perform sync_emit_user(p_to_seller_id, 'ticket', v_handover);
  perform sync_emit_user(p_seller_id, 'ticket', v_handover);

  v_result := jsonb_build_object(
    'outcome', 'done',
    'handover_id', v_handover,
    'to_seller_id', p_to_seller_id,
    'to_name', v_to_name,
    'moved_unpaid', v_moved_unpaid,
    'moved_partial', v_moved_partial,
    'contact_changed', v_contact,
    'unsold_moved', v_unsold_n,
    'clients_reused', v_reused,
    'clients_new_buyer', v_new_buyer,
    'clients_new_manual', v_new_manual,
    'manual_left_clients', v_left_clients,
    'manual_left_tickets', v_left_tickets,
    'protected_left', v_protected,
    'buyers_notified', v_buyers_notified
  );

  update seller_handovers h set result = v_result where h.id = v_handover;

  perform notify_profiles(
    v_org, array[p_to_seller_id], 'seller.handover_received', v_actor,
    'seller_handover', v_handover,
    jsonb_build_object('from_name', v_from_name,
                       'tickets', v_moved_unpaid + v_moved_partial + v_contact + v_unsold_n,
                       'clients', v_reused + v_new_buyer + v_new_manual));

  perform write_audit_log(v_org, 'seller.handover', 'seller_handover', v_handover, null,
    v_result || jsonb_build_object('from_seller_id', p_seller_id, 'groups', to_jsonb(v_groups),
                                   'manual_authorized', coalesce(p_manual_authorized, false)));

  perform set_config('rifas.handover_apply', '', true);
  return v_result;
end;
$$;

-- Quien recibio: sus boletas heredadas, con lo abonado ANTES de que las atendiera
-- (una suma; nunca los abonos ni la cartera del anterior, BR-TP12).
create function seller_inherited_tickets(p_client_id uuid default null)
returns table (ticket_id uuid, client_id uuid, paid_before bigint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select t.id, t.client_id,
         coalesce((select sum(pa.amount)
                     from payment_allocations pa
                     join payments p on p.id = pa.payment_id and p.voided_at is null
                    where pa.ticket_id = t.id and p.seller_id <> t.seller_id), 0)::bigint
    from tickets t
   where t.seller_id = (select auth.uid())
     and t.original_seller_id is not null
     and t.inventory_status = 'assigned'
     and (p_client_id is null or t.client_id = p_client_id)
     and has_org_role(t.organization_id, array['seller']::app_role[])
$$;

-- Quien recibio: las PAGADAS que solo atiende, en la ficha de su cliente heredado.
-- Numeros, rifa, «Pagada» y el paz y salvo. Nada de dinero ni del cliente anterior.
create function seller_contact_tickets(p_client_id uuid default null)
returns table (
  ticket_id uuid, client_id uuid, raffle_id uuid, raffle_name text,
  number_group_count smallint, daily_number text, weekly_number text,
  clearance_receipt_delivered_at timestamptz, clearance_receipt_assumed_delivered boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select t.id, i.to_client_id, t.raffle_id, ra.name, ra.number_group_count,
         t.daily_number, t.weekly_number,
         t.clearance_receipt_delivered_at, t.clearance_receipt_assumed_delivered
    from tickets t
    join raffles ra on ra.id = t.raffle_id
    cross join lateral (
      select x.to_client_id from seller_handover_items x
       where x.ticket_id = t.id and x.kind = 'contact' and x.to_seller_id = t.contact_seller_id
       order by x.created_at desc limit 1
    ) i
   where t.contact_seller_id = (select auth.uid())
     and t.inventory_status = 'assigned'
     and (p_client_id is null or i.to_client_id = p_client_id)
     and has_org_role(t.organization_id, array['seller']::app_role[])
   order by ra.name, t.daily_number, t.weekly_number
$$;

-- Permisos: lo interno no se expone; las RPC, a usuarios con sesion.
revoke all on function seller_handover_without_access(uuid, uuid) from public, anon, authenticated;
revoke all on function acting_seller() from public, anon, authenticated;
revoke all on function acting_seller_role(uuid) from public, anon, authenticated;
revoke all on function seller_handover_item_exists(uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function payment_allocations_match_ticket_client() from public, anon, authenticated;
revoke all on function tickets_keep_allocation_client() from public, anon, authenticated;
revoke all on function tickets_guard_handover_columns() from public, anon, authenticated;
revoke all on function clients_guard_handover_column() from public, anon, authenticated;
revoke all on function handover_collected(uuid, uuid) from public, anon, authenticated;
revoke all on function handover_share(bigint, bigint, bigint) from public, anon, authenticated;
revoke all on function handover_recalc_participants(uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function seller_handover_org(uuid, uuid) from public, anon, authenticated;
revoke all on function seller_handover_tickets(uuid, uuid) from public, anon, authenticated;
revoke all on function seller_handover_reusable_client(uuid, uuid, uuid) from public, anon, authenticated;

revoke all on function seller_handover_overview(uuid, uuid, uuid, text[], boolean) from public, anon;
revoke all on function seller_handover_protected(uuid, uuid) from public, anon;
revoke all on function seller_handover_resolve(uuid, uuid, uuid, text, uuid, text, text, bigint, payment_method, date, boolean) from public, anon;
revoke all on function seller_handover_apply(uuid, uuid, uuid, uuid, text[], boolean) from public, anon;
revoke all on function seller_inherited_tickets(uuid) from public, anon;
revoke all on function seller_contact_tickets(uuid) from public, anon;
grant execute on function seller_handover_overview(uuid, uuid, uuid, text[], boolean) to authenticated;
grant execute on function seller_handover_protected(uuid, uuid) to authenticated;
grant execute on function seller_handover_resolve(uuid, uuid, uuid, text, uuid, text, text, bigint, payment_method, date, boolean) to authenticated;
grant execute on function seller_handover_apply(uuid, uuid, uuid, uuid, text[], boolean) to authenticated;
grant execute on function seller_inherited_tickets(uuid) to authenticated;
grant execute on function seller_contact_tickets(uuid) to authenticated;
