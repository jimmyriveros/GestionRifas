-- =============================================================================
-- 0090 — Compartir la boleta promocional: si el cliente puede entrar a su portal
--        (D-269; BR-Y41..BR-Y45)
--
-- Referencia: docs/BUYER_CHECKOUT_DELIVERIES.md §6 (Entrega 3);
--             docs/BUSINESS_RULES.md BR-Y41..BR-Y45; docs/DECISIONS.md D-269;
--             docs/DATA_MODEL.md §4.31; docs/SECURITY.md §4.32.
--
-- POR QUÉ HACE FALTA
--
-- La imagen y el mensaje que el vendedor comparte remiten al portal del
-- comprador («Consulta todas tus boletas en tu portal»). Eso solo es verdad si
-- el cliente de la cartera tiene una cuenta de comprador VINCULADA —propuesta o
-- activa—: sin ella no hay a dónde entrar, y prometerlo sería falso. Ese
-- vínculo vive en `buyer_client_links`, que tiene RLS forzada sin políticas
-- (0085) y que ninguna función expone por cliente: el detalle de una solicitud
-- lo da solo para su cliente y su comprador. La ficha del cliente lo necesita
-- para decidir si ofrece el enlace, y la ruta de la imagen, si escribe el aviso.
--
-- QUÉ ES
--
-- Una función de LECTURA, `stable` y `security definer`: el estado del vínculo
-- del cliente con una cuenta de comprador —`active`, `proposed`, el último
-- `rejected` o nulo si nunca lo tuvo—, solo si el cliente es del vendedor de la
-- sesión y el portal está encendido. Un cliente ajeno o inexistente responde
-- nulo, igual que uno sin vínculo. No dice QUIÉN es el comprador.
--
-- Va DESPUÉS de la 0089. Sin tablas, columnas, datos ni cerrojos.
-- =============================================================================

create function seller_client_portal_status(p_client_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid    uuid := require_auth();
  v_client clients%rowtype;
begin
  perform buyer_portal_require_enabled();

  select * into v_client from clients c where c.id = p_client_id and c.seller_id = v_uid;
  if not found or not has_org_role(v_client.organization_id, array['seller']::app_role[]) then
    return null;
  end if;

  -- Un cliente tiene como mucho UN vínculo vivo (`buyer_client_links_one_live_per_client`);
  -- si no lo tiene, cuenta el último rechazado.
  return (
    select k.status
      from buyer_client_links k
     where k.client_id = v_client.id
       and k.seller_id = v_uid
       and k.organization_id = v_client.organization_id
     order by (k.status in ('proposed', 'active')) desc, k.created_at desc, k.id
     limit 1
  );
end;
$$;

comment on function seller_client_portal_status(uuid) is
  'D-269, BR-Y42: el vínculo del cliente del vendedor de la sesión con una cuenta de comprador (active, proposed, rejected o nulo). Ajeno = nulo.';

revoke execute on function seller_client_portal_status(uuid) from public, anon;
grant execute on function seller_client_portal_status(uuid) to authenticated;

-- =============================================================================
-- Nota de reversion (manual, no ejecutable)
--
-- Revertir es una migracion NUEVA con `drop function
-- seller_client_portal_status(uuid)`. La ficha del cliente y la ruta de la
-- imagen tendrian que dejar de llamarla: sin ella, no sabrian si el cliente
-- tiene portal y deberian callar el enlace y el aviso. No hay datos que
-- deshacer: la funcion solo lee.
-- =============================================================================
