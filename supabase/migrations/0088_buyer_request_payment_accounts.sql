-- =============================================================================
-- 0088 — «Cómo pagar»: las cuentas del vendedor de UNA solicitud del comprador
--        (D-267; BR-Y31, BR-Y32; BR-M02, BR-M10)
--
-- Referencia: docs/BUYER_CHECKOUT_DELIVERIES.md §4 (Entrega 1);
--             docs/BUSINESS_RULES.md BR-Y31 y BR-Y32; docs/DECISIONS.md D-267;
--             docs/DATA_MODEL.md §4.29; docs/SECURITY.md §4.30.
--
-- QUE ES
--
-- Una funcion de LECTURA para el detalle de una solicitud del comprador: las
-- cuentas activas donde el vendedor de esa solicitud recibe pagos, en su orden,
-- con lo justo para pagarle —forma, titular y el dato de destino— y nada mas.
--
-- POR QUE UNA FUNCION Y NO UNA POLITICA
--
-- `seller_payment_accounts` tiene UNA politica de lectura, `seller_id =
-- current_profile_id()` (0051, BR-M02): un comprador no tiene perfil y no lee
-- ninguna fila. Abrirle la tabla con otra politica le daria las cuentas de
-- cualquier vendedor y la columna privada `label` («El Nequi de mi esposa»),
-- que es del vendedor y nunca viaja a sus clientes. Esta funcion no recibe
-- vendedor, organizacion ni cuenta: solo la solicitud. Resuelve el comprador
-- con `require_buyer()` —sesion, correo confirmado y portal encendido— y el
-- vendedor y la organizacion DESDE la solicitud, que tiene que ser suya.
--
-- CUANDO DEVUELVE CUENTAS (BR-Y31)
--
-- Solo mientras la solicitud invita a pagar:
--
--   * es del comprador de la sesion;
--   * su estado es `new` —nada atendido todavia y la reserva sigue— segun
--     `buyer_request_state`, la unica definicion (0085);
--   * el catalogo del vendedor sigue abierto para esa rifa, segun
--     `buyer_catalog_open`, la misma regla que deja enviar solicitudes:
--     vendedor y organizacion activos, catalogo publicado y rifa activa.
--
-- En cualquier otro caso devuelve CERO filas, igual que con una solicitud
-- ajena o inexistente: la pantalla sabe por su detalle en que estado esta y
-- dice lo que corresponde (confirmar antes de pagar, revisar sus boletas o
-- escribirle al vendedor). Asi una solicitud vencida, atendida o de un vendedor
-- que ya no vende no reparte las cuentas, y una ajena no revela nada.
--
-- LO QUE NO HACE
--
--   * No registra pagos, no confirma dinero, no reserva ni alarga nada: es
--     `stable` y solo lee. Copiar un dato o abrir WhatsApp no deja rastro.
--   * No devuelve `id`, `label`, `archived_at` ni fechas: no hacen falta para
--     pagar, y el identificador de una cuenta no sirve aqui para pedir nada.
--   * No normaliza nada: el telefono, el numero de cuenta, la llave y el
--     identificador salen TAL COMO SE GUARDARON (BR-M10).
--
-- Va DESPUES de la 0085 (tablas y funciones del comprador) y de la 0074
-- (`identifier`). Sin datos que mover ni cerrojos sobre tablas vivas: solo crea
-- una funcion de lectura.
-- =============================================================================

create function buyer_request_payment_accounts(p_request_id uuid)
returns table (
  sort_order     smallint,
  kind           payment_account_kind,
  holder_name    text,
  phone          text,
  bank_name      text,
  account_type   bank_account_type,
  account_number text,
  identifier     text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer   buyer_accounts%rowtype := require_buyer();
  v_request buyer_requests%rowtype;
begin
  select * into v_request
    from buyer_requests r
   where r.id = p_request_id
     and r.buyer_account_id = v_buyer.id;
  if not found then
    return;
  end if;

  if buyer_request_state(v_request.line_count, v_request.assigned_count,
                         v_request.returned_count, v_request.expires_at) <> 'new'
     or not buyer_catalog_open(v_request.organization_id, v_request.seller_id,
                               v_request.raffle_id) then
    return;
  end if;

  return query
  select a.sort_order, a.kind, a.holder_name, a.phone, a.bank_name, a.account_type,
         a.account_number, a.identifier
    from seller_payment_accounts a
   where a.seller_id = v_request.seller_id
     and a.organization_id = v_request.organization_id
     and a.archived_at is null
   order by a.sort_order;
end;
$$;

revoke execute on function buyer_request_payment_accounts(uuid) from public, anon;
grant execute on function buyer_request_payment_accounts(uuid) to authenticated;

-- =============================================================================
-- Nota de reversion (manual, no ejecutable)
--
-- Revertir es una migracion NUEVA con `drop function
-- buyer_request_payment_accounts(uuid)`. El detalle de la solicitud tendria que
-- dejar de llamarla: sin ella, «Cómo pagar» diria que no pudo cargar las
-- cuentas. No hay datos que deshacer: la funcion solo lee.
-- =============================================================================
