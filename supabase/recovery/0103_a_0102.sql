-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0103 al de la 0102 (P04, I-240, D-293)
--
-- NO es una migración: se ejecuta a mano, entero o nada (una transacción). La 0103
-- es SOLO DE QA. No toca datos: la 0103 solo cambió lo que se lee.
--
-- Las vistas y la función de equipo son las de la 0102, copiadas por
-- build/purchase-sales-v2/p04/gen-0103.mjs desde pg_get_viewdef y pg_get_functiondef.
-- Una vista no pierde una columna con CREATE OR REPLACE: se borra y se vuelve a
-- crear, con su permiso de lectura.
-- =============================================================================
begin;

drop function inherited_ticket_shares(uuid);

drop view v_seller_summary;
create view v_seller_summary with (security_invoker = true) as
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
    COALESCE(sum(sale_price - paid_amount) FILTER (WHERE inventory_status = 'assigned'::ticket_inventory_status), 0::numeric)::bigint AS pending_amount
   FROM tickets t
  GROUP BY organization_id, raffle_id, seller_id;;
grant select on v_seller_summary to authenticated;
grant all on v_seller_summary to service_role;

drop view v_raffle_summary;
create view v_raffle_summary with (security_invoker = true) as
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
    COALESCE(sum(t.sale_price - t.paid_amount) FILTER (WHERE t.inventory_status = 'assigned'::ticket_inventory_status), 0::numeric)::bigint AS pending_amount
   FROM raffles r
     LEFT JOIN tickets t ON t.raffle_id = r.id
  GROUP BY r.id;;
grant select on v_raffle_summary to authenticated;
grant all on v_raffle_summary to service_role;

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
    coalesce(sum(t.paid_amount) filter (where t.inventory_status = 'assigned'), 0)::bigint,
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

drop function ticket_paid_before_handover(uuid);

delete from supabase_migrations.schema_migrations where version = '0103';

commit;
