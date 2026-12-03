-- =============================================================================
-- 0104 — Una pagada que ya tiene quien la atienda no vuelve a pasar (P04, I-241,
--        D-293, BR-TP03, BR-TP10, BR-TP13). SOLO LOCAL (QA). No cambia ningun dato.
--
-- EL PROBLEMA. Una boleta PAGADA no cambia de vendedor en un traspaso: solo de
-- contacto (`contact_seller_id`, BR-TP10). Pero `seller_handover_tickets` la seguia
-- clasificando como «pagada por pasar» mientras fuera del vendedor que salio, asi
-- que despues del traspaso:
--   * la ficha del vendedor seguia ofreciendo «Pasar sus boletas a otro vendedor»
--     con «N pagadas cambian solo de contacto», y nunca decia «No le quedan…»;
--   * una segunda pestaña del Dueño que llegaba tarde, o un traspaso nuevo, la
--     volvia a pasar: otro traspaso registrado, otro aviso a cada comprador
--     («{vendedor} atendera ahora tus boletas…») y el contacto cambiado sin que
--     quien la atendia hubiera salido. Lo encontro la E2E de P04.
--
-- QUE CAMBIA. Solo la clasificacion: una pagada cuenta como «por pasar» mientras
-- NADIE CON ACCESO la atienda, es decir, sin contacto o con un contacto que tambien
-- perdio el acceso (`seller_handover_without_access`). Asi, si quien la atendia
-- sale despues, el Dueño la vuelve a encontrar en la ficha de quien la vendio. Las
-- demas pasan a «other», el grupo que ya existia para lo que no se pasa.
--
-- LO QUE NO CAMBIA: ni un dato, ni el traspaso de las vendidas sin pagar, abonadas
-- o sin vender, ni la idempotencia por operacion, ni quien puede llamar la funcion
-- (sigue cerrada a `authenticated`, como en la 0101).
--
-- Nota de reversion: supabase/recovery/0104_a_0103.sql devuelve seller_handover_tickets
-- de la 0101. Ensayado en QA (D-293).
-- =============================================================================

create or replace function seller_handover_tickets(p_org uuid, p_seller uuid)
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
           -- I-241: una pagada solo pasa si nadie con acceso la atiende.
           when t.inventory_status = 'assigned' and t.payment_status = 'paid' then
             case when t.contact_seller_id is null
                    or seller_handover_without_access(p_org, t.contact_seller_id) then 'paid'
                  else 'other' end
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

revoke all on function seller_handover_tickets(uuid, uuid) from public, anon, authenticated;
