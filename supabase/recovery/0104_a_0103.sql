-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0104 al de la 0103 (P04, I-241, D-293)
--
-- NO es una migración: se ejecuta a mano, entero o nada (una transacción). La 0104
-- es SOLO DE QA y no toca datos: solo cambió cómo se clasifica una pagada que ya
-- tiene quién la atienda. La función vuelve, tal cual, a la de la 0101 (ni la 0102
-- ni la 0103 la cambiaron).
-- =============================================================================
begin;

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

revoke all on function seller_handover_tickets(uuid, uuid) from public, anon, authenticated;

delete from supabase_migrations.schema_migrations where version = '0104';

commit;
