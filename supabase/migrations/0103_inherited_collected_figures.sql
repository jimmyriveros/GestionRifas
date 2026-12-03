-- =============================================================================
-- 0103 — Lo que cobro cada vendedor en las boletas que pasaron de uno a otro
--        (P04, I-240, D-293, BR-TP12). SOLO LOCAL (QA). No cambia ningun dato ni
--        ninguna regla de dinero: solo lo que se LEE.
--
-- EL PROBLEMA. Una boleta heredada lleva en `paid_amount` todo lo abonado, tambien
-- lo que recibio el vendedor anterior. Las cifras que el vendedor lee como SUYAS
-- —«Ya cobraste» del panel, «Total recaudado» de «Mis pagos» y de «Boletas por
-- estado», «Recaudado» de «Boletas por rifa» y de «Mi equipo»— lo sumaban todo:
-- Laura, que recibio $70.000 de una boleta en la que Julian ya habia recibido
-- $50.000, leia $120.000. Y en el cierre y las ganancias, «N boletas × tarifa» no
-- cuadraba y la pantalla deducia una rebaja que no hubo.
--
-- QUE CAMBIA.
--   * `ticket_paid_before_handover(boleta)`: de una boleta heredada DEL VENDEDOR QUE
--     LLAMA, lo que otro vendedor recibio antes (la misma suma que ya devuelve
--     `seller_inherited_tickets`, 0101). De cualquier otra boleta, 0. SECURITY
--     DEFINER porque los pagos del anterior no son visibles para quien recibe.
--   * `v_seller_summary` y `v_raffle_summary`: una columna al final,
--     `collected_before_handover`. `total_collected` NO cambia: sigue siendo lo
--     abonado a las boletas, y `pending_amount = total_sold - total_collected` sigue
--     valiendo (D-172). Lo propio es `total_collected - collected_before_handover`.
--   * `team_sales_summary`: su «recaudado» es lo que recibio cada integrante.
--   * `inherited_ticket_shares(rifa)`: por vendedor, la parte de la ganancia de
--     las boletas que pasaron de un vendedor a otro (`seller_commissions.inherited_*`,
--     0101) y su vendedor a cargo, para que el cierre y las ganancias no lean una
--     rebaja donde hubo un reparto. La leen quien gestiona los cierres, el propio
--     vendedor y su vendedor a cargo: los mismos que ya leen esa cuenta.
--
-- LO QUE NO CAMBIA: la ganancia, el cierre, sus fotos y huellas, ningun pago.
--
-- Nota de reversion: supabase/recovery/0103_a_0102.sql devuelve las vistas y
-- team_sales_summary de antes y quita las dos funciones nuevas. Ensayado en QA (D-293).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Lo abonado antes del traspaso, de una boleta propia
-- -----------------------------------------------------------------------------
create function ticket_paid_before_handover(p_ticket_id uuid)
returns bigint
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(sum(pa.amount), 0)::bigint
    from tickets t
    join payment_allocations pa on pa.ticket_id = t.id
    join payments p on p.id = pa.payment_id and p.voided_at is null
   where t.id = p_ticket_id
     and t.seller_id = (select auth.uid())
     and t.original_seller_id is not null
     and p.seller_id <> t.seller_id
$$;

comment on function ticket_paid_before_handover(uuid) is
  'I-240 (0103): de una boleta heredada del vendedor que llama, lo que otro vendedor recibio antes. 0 en cualquier otra.';

revoke all on function ticket_paid_before_handover(uuid) from public, anon;
grant execute on function ticket_paid_before_handover(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 2. Las dos vistas de resumen: una columna al final
-- -----------------------------------------------------------------------------
create or replace view v_seller_summary with (security_invoker = true) as
 SELECT organization_id,
    raffle_id,
    seller_id,
    count(*) AS tickets_total,
    count(*) FILTER (WHERE inventory_status = 'available'::ticket_inventory_status) AS tickets_available,
    count(*) FILTER (WHERE inventory_status = 'assigned'::ticket_inventory_status) AS tickets_assigned,
    count(*) FILTER (WHERE inventory_status = 'pending_approval'::ticket_inventory_status) AS tickets_pending_approval,
    count(*) FILTER (WHERE inventory_status = 'draft'::ticket_inventory_status) AS tickets_draft,
    count(*) FILTER (WHERE inventory_status = 'cancelled'::ticket_inventory_status) AS tickets_cancelled,
    count(*) FILTER (WHERE inventory_status = 'assigned'::ticket_inventory_status AND payment_status = 'unpaid'::ticket_payment_status) AS tickets_unpaid,
    count(*) FILTER (WHERE payment_status = 'partial'::ticket_payment_status) AS tickets_partial,
    count(*) FILTER (WHERE payment_status = 'paid'::ticket_payment_status) AS tickets_paid,
    COALESCE(sum(sale_price) FILTER (WHERE inventory_status = 'assigned'::ticket_inventory_status), 0::numeric)::bigint AS total_sold,
    COALESCE(sum(paid_amount) FILTER (WHERE inventory_status = 'assigned'::ticket_inventory_status), 0::numeric)::bigint AS total_collected,
    COALESCE(sum(sale_price - paid_amount) FILTER (WHERE inventory_status = 'assigned'::ticket_inventory_status), 0::numeric)::bigint AS pending_amount,
    -- I-240 (0103): de `total_collected`, lo que recibio OTRO vendedor antes de que
    -- la boleta pasara a este. CASE para no llamar a la funcion en las demas.
    COALESCE(sum(
        CASE
            WHEN inventory_status = 'assigned'::ticket_inventory_status AND original_seller_id IS NOT NULL
            THEN ticket_paid_before_handover(id)
            ELSE NULL::bigint
        END), 0::numeric)::bigint AS collected_before_handover
   FROM tickets t
  GROUP BY organization_id, raffle_id, seller_id;;

create or replace view v_raffle_summary with (security_invoker = true) as
 SELECT r.id AS raffle_id,
    r.organization_id,
    r.short_code,
    r.name,
    r.status,
    r.ticket_price,
    r.start_date,
    r.end_date,
    r.allow_seller_ticket_creation,
    count(t.id) AS tickets_total,
    count(t.id) FILTER (WHERE t.inventory_status = 'available'::ticket_inventory_status) AS tickets_available,
    count(t.id) FILTER (WHERE t.inventory_status = 'assigned'::ticket_inventory_status) AS tickets_assigned,
    count(t.id) FILTER (WHERE t.inventory_status = 'pending_approval'::ticket_inventory_status) AS tickets_pending_approval,
    count(t.id) FILTER (WHERE t.inventory_status = 'cancelled'::ticket_inventory_status) AS tickets_cancelled,
    count(t.id) FILTER (WHERE t.inventory_status = 'assigned'::ticket_inventory_status AND t.payment_status = 'unpaid'::ticket_payment_status) AS tickets_unpaid,
    count(t.id) FILTER (WHERE t.payment_status = 'partial'::ticket_payment_status) AS tickets_partial,
    count(t.id) FILTER (WHERE t.payment_status = 'paid'::ticket_payment_status) AS tickets_paid,
    COALESCE(sum(t.sale_price) FILTER (WHERE t.inventory_status = 'assigned'::ticket_inventory_status), 0::numeric)::bigint AS total_sold,
    COALESCE(sum(t.paid_amount) FILTER (WHERE t.inventory_status = 'assigned'::ticket_inventory_status), 0::numeric)::bigint AS total_collected,
    COALESCE(sum(t.sale_price - t.paid_amount) FILTER (WHERE t.inventory_status = 'assigned'::ticket_inventory_status), 0::numeric)::bigint AS pending_amount,
    COALESCE(sum(
        CASE
            WHEN t.inventory_status = 'assigned'::ticket_inventory_status AND t.original_seller_id IS NOT NULL
            THEN ticket_paid_before_handover(t.id)
            ELSE NULL::bigint
        END), 0::numeric)::bigint AS collected_before_handover
   FROM raffles r
     LEFT JOIN tickets t ON t.raffle_id = r.id
  GROUP BY r.id;;

-- -----------------------------------------------------------------------------
-- 3. «Recaudado» de un equipo: lo que recibio cada integrante
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.team_sales_summary(p_raffle_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(seller_id uuid, tickets_total bigint, tickets_assigned bigint, tickets_paid bigint, total_sold bigint, total_collected bigint, pending_amount bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select
    t.seller_id,
    count(*)::bigint,
    count(*) filter (where t.inventory_status = 'assigned')::bigint,
    count(*) filter (where t.inventory_status = 'assigned' and t.payment_status = 'paid')::bigint,
    coalesce(sum(t.sale_price)  filter (where t.inventory_status = 'assigned'), 0)::bigint,
    -- I-240 (0103): «Recaudado» es lo que recibio CADA integrante. En una boleta que
    -- recibio de otro vendedor, sin lo que ese otro cobro antes (BR-TP12).
    (coalesce(sum(t.paid_amount) filter (where t.inventory_status = 'assigned'), 0)
     - coalesce(sum(case
                      when t.inventory_status = 'assigned' and t.original_seller_id is not null then
                        (select coalesce(sum(pa.amount), 0)
                           from payment_allocations pa
                           join payments p on p.id = pa.payment_id and p.voided_at is null
                          where pa.ticket_id = t.id and p.seller_id <> t.seller_id)
                    end), 0))::bigint,
    coalesce(sum(t.sale_price - t.paid_amount)
               filter (where t.inventory_status = 'assigned'), 0)::bigint
  from tickets t
  join memberships m
    on m.profile_id = t.seller_id
   and m.organization_id = t.organization_id
  where m.parent_seller_id = auth.uid()
    -- Quien llama tiene que seguir siendo miembro activo: la funcion omite RLS,
    -- asi que una sesion desactivada no puede colarse por aqui (BR-A04).
    and t.organization_id in (select current_org_ids())
    and (p_raffle_id is null or t.raffle_id = p_raffle_id)
  group by t.seller_id
$function$;

-- -----------------------------------------------------------------------------
-- 4. La parte de la ganancia que salio de boletas que cambiaron de vendedor
-- -----------------------------------------------------------------------------
create function inherited_ticket_shares(p_raffle_id uuid)
returns table(seller_id uuid, parent_seller_id uuid, inherited_earned bigint, inherited_tickets integer)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select c.seller_id, m.parent_seller_id, c.inherited_earned, c.inherited_tickets
    from seller_commissions c
    left join memberships m
      on m.organization_id = c.organization_id and m.profile_id = c.seller_id
   where c.raffle_id = p_raffle_id
     and c.inherited_tickets > 0
     and c.organization_id in (select current_org_ids())
     and (has_org_capability(c.organization_id, 'settlements.manage')
          or c.seller_id = (select auth.uid())
          or c.seller_id in (select current_team_seller_ids()))
$$;

comment on function inherited_ticket_shares(uuid) is
  'I-240 (0103): por vendedor, la ganancia de boletas que pasaron de un vendedor a otro (BR-TP05) y su vendedor a cargo. Para el cierre y las ganancias.';

revoke all on function inherited_ticket_shares(uuid) from public, anon;
grant execute on function inherited_ticket_shares(uuid) to authenticated;
