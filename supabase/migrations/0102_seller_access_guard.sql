-- =============================================================================
-- 0102 — Quien quedo sin acceso no sigue operando (P04, I-239, D-293, BR-A04).
--        SOLO LOCAL (QA). No cambia ningun dato al aplicarse.
--
-- EL PROBLEMA. Cinco funciones de escritura del vendedor solo comprobaban que la
-- boleta (o el abono) fuera de quien llama, no que conservara el acceso. Un
-- vendedor suspendido, o con la cuenta desactivada, con la pantalla abierta y el
-- token vigente seguia vendiendo, cambiando clientes y precios, liberando boletas y
-- corrigiendo abonos (tests/db/seller-suspended-writes.test.ts, SA-01 y SA-02). Y un
-- perfil desactivado se reactivaba a si mismo por la API (SA-04).
--
-- QUE CAMBIA.
--   * `require_seller_access(org, accion)`: la guarda unica de BR-A04 para lo que
--     un vendedor escribe sobre SUS boletas y SUS abonos. Se apoya en
--     `acting_seller_role` (0101): pasa un vendedor con acceso activo y, en el paso 1
--     del traspaso, el Dueño que actua por un vendedor sin acceso. Nadie mas.
--   * La usan: vender (`assign_ticket_row`, que sirve a `assign_ticket` y
--     `bulk_assign_tickets`), cambiar el cliente, liberar, cambiar el precio de venta
--     y corregir un abono. `create_payment` ya lo hacia desde la 0101, con el mismo
--     mensaje, y se queda como esta.
--   * `profiles_guard_api_columns`: por la API (`authenticated`, `anon`) no se cambia
--     el estado, el correo, la fecha de activacion, la de creacion ni el
--     identificador de una cuenta. La aplicacion nunca escribe esas columnas por la
--     API: el estado de una persona se cambia en su membresia (BR-U02), el correo
--     con su cambio de correo y la activacion con `mark_profile_activated`. Las
--     funciones SECURITY DEFINER y el servidor (service_role) no pasan por aqui.
--
-- LO QUE NO CAMBIA: ninguna regla, ninguno de los mensajes que ya existian ni lo que
-- puede hacer quien conserva el acceso. `return_ticket_hold` queda igual: la
-- suspension y la desactivacion terminan los apartados del vendedor
-- (`memberships_end_ticket_holds`, `profiles_end_ticket_holds`) y devolver uno
-- terminado no escribe nada. Las politicas de escritura directa ya exigian el
-- acceso (`has_org_role`).
--
-- Las cinco funciones son las de la 0101, copiadas por un script
-- (build/purchase-sales-v2/p04/gen-0102.mjs) desde pg_get_functiondef, con UNA
-- insercion cada una, justo despues de comprobar de quien es la fila: a quien no
-- es el dueño de la boleta se le sigue diciendo que no existe.
--
-- Nota de reversion: supabase/recovery/0102_a_0101.sql devuelve las cinco funciones
-- de la 0101 y quita la guarda y el disparador del perfil. Ensayado en QA (D-293).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. La guarda
-- -----------------------------------------------------------------------------
create function require_seller_access(p_org uuid, p_action text)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if not acting_seller_role(p_org) then
    raise exception 'Ya no tienes acceso como vendedor en esta organización, así que no puedes %. Si crees que es un error, habla con el Dueño.',
      p_action
      using errcode = 'insufficient_privilege';
  end if;
end;
$$;

comment on function require_seller_access(uuid, text) is
  'BR-A04 (0102, I-239): una escritura del vendedor exige que conserve el acceso; en el paso 1 del traspaso, el Dueño actua por un vendedor sin acceso (acting_seller_role).';

-- -----------------------------------------------------------------------------
-- 2. Las cinco escrituras
-- -----------------------------------------------------------------------------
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

  -- BR-A04 (0102, I-239): quien quedo sin acceso no sigue vendiendo con una sesion anterior; en el
  -- paso 1 del traspaso vende el Dueño a nombre del vendedor (acting_seller).
  perform require_seller_access(v_ticket.organization_id, 'vender boletas');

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

CREATE OR REPLACE FUNCTION public.reassign_ticket_client(p_ticket_id uuid, p_expected_client_id uuid, p_new_client_id uuid, p_reason text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid    uuid := require_auth();
  v_ticket tickets%rowtype;
  v_client clients%rowtype;
  v_reason text := btrim(coalesce(p_reason, ''));
begin
  if length(v_reason) < 5 then
    raise exception 'Escribe el motivo de la corrección: al menos 5 caracteres.';
  end if;

  if p_new_client_id is null then
    raise exception 'Selecciona el cliente correcto.';
  end if;

  select * into v_ticket from tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  -- D-198: solo el vendedor dueno de la boleta. Un id ajeno recibe el MISMO
  -- mensaje que uno inexistente.
  if v_ticket.seller_id <> v_uid then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  -- BR-A04 (0102, I-239): quien quedo sin acceso no sigue cambiando clientes con una sesion anterior.
  perform require_seller_access(v_ticket.organization_id, 'cambiar el cliente de una boleta');

  if v_ticket.inventory_status <> 'assigned' or v_ticket.client_id is null then
    raise exception 'Solo se puede cambiar el cliente de una boleta vendida.';
  end if;

  if v_ticket.client_id is distinct from p_expected_client_id then
    raise exception 'Esta boleta ya cambió de cliente. Recarga la pantalla y vuelve a intentar.';
  end if;

  if p_new_client_id = v_ticket.client_id then
    raise exception 'Esta boleta ya es de ese cliente. Elige otro.';
  end if;

  select * into v_client from clients where id = p_new_client_id;
  if not found or v_client.organization_id <> v_ticket.organization_id then
    raise exception 'El cliente no existe o no pertenece a tu organizacion.';
  end if;

  if v_client.archived_at is not null then
    raise exception 'El cliente esta archivado. Restauralo antes de asignarle boletas.';
  end if;

  if v_client.seller_id <> v_ticket.seller_id then
    raise exception 'El cliente pertenece a otro vendedor.';
  end if;

  if exists (select 1 from payment_allocations pa where pa.ticket_id = v_ticket.id) then
    raise exception 'Esta boleta tiene abonos en su historial y ya no puede cambiar de cliente.';
  end if;

  if exists (select 1 from lottery_ticket_matches m where m.ticket_id = v_ticket.id) then
    raise exception 'Esta boleta ya hace parte de un resultado registrado y no puede cambiar de cliente.';
  end if;

  update tickets
     set client_id = p_new_client_id
   where id = p_ticket_id;

  perform write_audit_log(
    v_ticket.organization_id,
    'ticket.reassign_client',
    'ticket',
    p_ticket_id,
    jsonb_build_object(
      'client_id', v_ticket.client_id,
      'seller_id', v_ticket.seller_id,
      'inventory_status', v_ticket.inventory_status,
      'sale_price', v_ticket.sale_price,
      'sale_date', v_ticket.sale_date
    ),
    jsonb_build_object(
      'client_id', p_new_client_id,
      'seller_id', v_ticket.seller_id,
      'inventory_status', v_ticket.inventory_status,
      'sale_price', v_ticket.sale_price,
      'sale_date', v_ticket.sale_date,
      'reason', v_reason
    )
  );

  return v_ticket.id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.release_ticket_client(p_ticket_id uuid, p_expected_client_id uuid, p_reason text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid       uuid := require_auth();
  v_ticket    tickets%rowtype;
  v_raffle    raffles%rowtype;
  v_reason    text := btrim(coalesce(p_reason, ''));
  v_to_common boolean;
begin
  if length(v_reason) < 5 then
    raise exception 'Escribe el motivo de la liberación: al menos 5 caracteres.';
  end if;

  select * into v_ticket from tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  -- D-198: solo el vendedor dueno de la boleta.
  if v_ticket.seller_id is distinct from v_uid then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  -- BR-A04 (0102, I-239): quien quedo sin acceso no sigue liberando boletas con una sesion anterior.
  perform require_seller_access(v_ticket.organization_id, 'liberar boletas');

  if v_ticket.inventory_status <> 'assigned' or v_ticket.client_id is null then
    raise exception 'Solo se puede liberar una boleta vendida.';
  end if;

  if v_ticket.client_id is distinct from p_expected_client_id then
    raise exception 'Esta boleta ya cambió de cliente. Recarga la pantalla y vuelve a intentar.';
  end if;

  select * into v_raffle from raffles where id = v_ticket.raffle_id;
  if v_raffle.status <> 'active' then
    raise exception 'La rifa no está activa. No se pueden liberar boletas.';
  end if;

  if exists (select 1 from payment_allocations pa where pa.ticket_id = v_ticket.id) then
    raise exception 'Esta boleta tiene abonos en su historial y ya no puede liberarse.';
  end if;

  if exists (select 1 from lottery_ticket_matches m where m.ticket_id = v_ticket.id) then
    raise exception 'Esta boleta ya hace parte de un resultado registrado y no puede liberarse.';
  end if;

  v_to_common := v_ticket.sold_from_hold;

  update tickets
     set inventory_status = 'available',
         client_id        = null,
         sale_price       = null,
         base_price       = null,
         sale_date        = null,
         assigned_at      = null,
         seller_id        = case when v_to_common then null else seller_id end,
         sold_from_hold   = false
   where id = p_ticket_id;

  perform write_audit_log(
    v_ticket.organization_id,
    'ticket.release_client',
    'ticket',
    p_ticket_id,
    jsonb_build_object(
      'client_id', v_ticket.client_id,
      'seller_id', v_ticket.seller_id,
      'inventory_status', v_ticket.inventory_status,
      'sale_price', v_ticket.sale_price,
      'base_price', v_ticket.base_price,
      'sale_date', v_ticket.sale_date,
      'assigned_at', v_ticket.assigned_at,
      'daily_number', v_ticket.daily_number,
      'weekly_number', v_ticket.weekly_number,
      'sold_from_hold', v_ticket.sold_from_hold
    ),
    jsonb_build_object(
      'client_id', null,
      'seller_id', case when v_to_common then null else v_ticket.seller_id end,
      'inventory_status', 'available',
      'sale_price', null,
      'base_price', null,
      'sale_date', null,
      'assigned_at', null,
      'daily_number', v_ticket.daily_number,
      'weekly_number', v_ticket.weekly_number,
      'to_common_inventory', v_to_common,
      'reason', v_reason
    )
  );

  return v_ticket.id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.update_ticket_sale_price(p_ticket_id uuid, p_sale_price bigint, p_expected_sale_price bigint)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid       uuid := require_auth();
  v_ticket    tickets%rowtype;
  v_raffle    raffles%rowtype;
  v_official  bigint;
  v_min       bigint;
  v_old       bigint;
begin
  if p_sale_price is null or p_sale_price <= 0 then
    raise exception 'El precio de venta debe ser mayor que cero.';
  end if;

  if p_expected_sale_price is null or p_expected_sale_price <= 0 then
    raise exception 'El precio de venta debe ser mayor que cero.';
  end if;

  select * into v_ticket from tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  -- D-198: solo el vendedor dueno de la boleta. El vendedor padre tampoco
  -- entra (D-092, D-134).
  if v_ticket.seller_id <> v_uid then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  -- BR-A04 (0102, I-239): quien quedo sin acceso no sigue cambiando precios con una sesion anterior.
  perform require_seller_access(v_ticket.organization_id, 'cambiar el precio de venta');

  if v_ticket.inventory_status <> 'assigned' then
    raise exception 'Solo se puede editar el precio de una boleta asignada.';
  end if;

  if v_ticket.sale_price is null then
    raise exception 'Solo se puede editar el precio de una boleta asignada.';
  end if;

  v_old := v_ticket.sale_price;

  if v_old is distinct from p_expected_sale_price then
    raise exception 'Esta boleta ya fue modificada. Recarga la pantalla y vuelve a intentar.';
  end if;

  if v_old = p_sale_price then
    return v_ticket.id;
  end if;

  select * into v_raffle from raffles where id = v_ticket.raffle_id;

  if v_raffle.status <> 'active' then
    raise exception 'La rifa no está activa. No se puede cambiar el precio de venta.';
  end if;

  v_official := coalesce(v_ticket.base_price, v_ticket.sale_price);

  select l.min_sale_price into v_min from ticket_sale_price_limits(p_ticket_id) l;

  if p_sale_price > v_official then
    raise exception 'El precio de venta no puede ser mayor que el precio de la rifa (%). Puedes vender más barato, no más caro.',
      format_cop(v_official);
  end if;

  if p_sale_price < v_ticket.paid_amount then
    raise exception 'El precio de venta no puede ser menor que el total abonado de la boleta.';
  end if;

  if p_sale_price < v_min then
    raise exception 'La rebaja es mayor de lo que puedes asumir. Para esta boleta puedes vender desde % hasta %.',
      format_cop(v_min), format_cop(v_official);
  end if;

  perform set_config('rifas.allow_sale_price_edit', '1', true);

  update tickets
     set sale_price = p_sale_price,
         base_price = coalesce(base_price, v_official)
   where id = p_ticket_id;

  perform write_audit_log(
    v_ticket.organization_id,
    'ticket.update_sale_price',
    'ticket',
    p_ticket_id,
    jsonb_build_object(
      'sale_price', v_old,
      'base_price', v_ticket.base_price,
      'paid_amount', v_ticket.paid_amount,
      'client_id', v_ticket.client_id,
      'seller_id', v_ticket.seller_id
    ),
    jsonb_build_object(
      'sale_price', p_sale_price,
      'base_price', coalesce(v_ticket.base_price, v_official),
      'paid_amount', v_ticket.paid_amount,
      'client_id', v_ticket.client_id,
      'seller_id', v_ticket.seller_id
    )
  );

  return v_ticket.id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.update_payment_allocation(p_payment_id uuid, p_ticket_id uuid, p_amount bigint, p_expected_amount bigint)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid           uuid := require_auth();
  v_payment       payments%rowtype;
  v_alloc         payment_allocations%rowtype;
  v_ticket        tickets%rowtype;
  v_raffle_status raffle_status;
  v_old           bigint;
  v_new_total     bigint;
begin
  -- D-158: el cero SI se acepta aqui; el negativo no.
  if p_amount is null or p_expected_amount is null then
    raise exception 'Ingresa el valor del abono.';
  end if;

  if p_amount < 0 or p_expected_amount < 0 then
    raise exception 'El valor del abono no puede ser negativo.';
  end if;

  select * into v_payment from payments where id = p_payment_id for update;
  if not found then
    raise exception 'El pago no existe o no tienes acceso a él.';
  end if;

  -- D-198: solo el vendedor dueno del cliente. payments.seller_id =
  -- clients.seller_id por FK.
  if v_payment.seller_id <> v_uid then
    raise exception 'El pago no existe o no tienes acceso a él.';
  end if;

  -- BR-A04 (0102, I-239): quien quedo sin acceso no sigue corrigiendo abonos con una sesion anterior.
  perform require_seller_access(v_payment.organization_id, 'corregir abonos');

  -- D-013 / BR-F15: un pago anulado no se vuelve a tocar.
  if v_payment.voided_at is not null then
    raise exception 'El pago está anulado y no se puede modificar.';
  end if;

  select * into v_alloc
    from payment_allocations
   where payment_id = p_payment_id
     and ticket_id = p_ticket_id
   for update;

  if not found then
    raise exception 'Este abono no está aplicado a esa boleta.';
  end if;

  v_old := v_alloc.amount;

  if v_old is distinct from p_expected_amount then
    raise exception 'Este abono ya fue modificado. Recarga la pantalla y vuelve a intentar.';
  end if;

  if v_old = p_amount then
    return v_payment.id;
  end if;

  select * into v_ticket from tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'Una de las boletas indicadas no existe.';
  end if;

  if v_ticket.client_id is distinct from v_payment.client_id then
    raise exception 'La boleta % no pertenece a este cliente.', v_ticket.internal_code;
  end if;

  if v_ticket.inventory_status <> 'assigned' then
    raise exception 'La boleta % no está asignada y no admite pagos.', v_ticket.internal_code;
  end if;

  -- BR-R09: en una rifa cerrada SI se puede cobrar (y por tanto corregir).
  select status into v_raffle_status from raffles where id = v_ticket.raffle_id;
  if v_raffle_status = 'cancelled' then
    raise exception 'La rifa está anulada. No se pueden registrar pagos.';
  end if;

  -- BR-F12: el tope es lo que cabe REEMPLAZANDO este valor.
  if v_ticket.paid_amount - v_old + p_amount > v_ticket.sale_price then
    raise exception 'El valor aplicado a la boleta % supera su saldo pendiente (%).',
      v_ticket.internal_code, v_ticket.sale_price - (v_ticket.paid_amount - v_old);
  end if;

  v_new_total := v_payment.total_amount - v_old + p_amount;

  update payment_allocations
     set amount = p_amount
   where id = v_alloc.id;

  update payments
     set total_amount = v_new_total
   where id = v_payment.id;

  perform write_audit_log(
    v_payment.organization_id,
    'payment.update',
    'payment',
    v_payment.id,
    jsonb_build_object(
      'ticket_id', p_ticket_id,
      'amount', v_old,
      'total_amount', v_payment.total_amount
    ),
    jsonb_build_object(
      'ticket_id', p_ticket_id,
      'amount', p_amount,
      'total_amount', v_new_total
    )
  );

  return v_payment.id;
end;
$function$;

-- -----------------------------------------------------------------------------
-- 3. Las columnas de una cuenta que no se cambian por la API
-- -----------------------------------------------------------------------------
-- SECURITY INVOKER a proposito, como `tickets_guard_inventory` (0081): `current_user`
-- es el rol de quien escribe. Una peticion de la API corre como `authenticated`;
-- dentro de una funcion SECURITY DEFINER, como su dueño.
create function profiles_guard_api_columns()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if current_user in ('authenticated', 'anon')
     and (new.id is distinct from old.id
          or new.is_active is distinct from old.is_active
          or new.email is distinct from old.email
          or new.activated_at is distinct from old.activated_at
          or new.created_at is distinct from old.created_at) then
    raise exception 'Estos datos de la cuenta no se pueden cambiar desde aquí. Si necesitas cambiarlos, habla con el Dueño.'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_api_columns
  before update on profiles
  for each row execute function profiles_guard_api_columns();

-- -----------------------------------------------------------------------------
-- 4. Privilegios: las dos son internas
-- -----------------------------------------------------------------------------
revoke all on function require_seller_access(uuid, text) from public, anon, authenticated;
revoke all on function profiles_guard_api_columns() from public, anon, authenticated;
