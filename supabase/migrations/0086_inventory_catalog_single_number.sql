-- =============================================================================
-- 0086 — El catalogo interno de los apartados, tambien en las rifas de UN numero
--        (I-218; D-257, D-261)
--
-- `seller_inventory_tickets` (0081, y la 0085 solo la acoto a `kind = 'seller'`)
-- exigia `t.weekly_number is not null`, y la 0084 de D-261 no la ajusto: en una
-- rifa de un solo numero ninguna boleta tiene segundo numero, asi que el
-- vendedor no veia ninguna —ni libres, ni las suyas, ni las que tenia
-- apartadas— y solo podia apartar sabiendo el identificador.
--
-- La condicion pasa a ser la de la rifa: con dos numeros, la boleta los necesita
-- los dos —una a medias es un borrador, no algo que apartar—; con uno, basta el
-- primero (el CHECK de la 0084 ya impide que una boleta de un numero lleve
-- segundo). Nada mas cambia: firma, columnas, orden, privacidad de lo ajeno y
-- privilegios son los de la 0085 (`create or replace` los conserva).
--
-- Sin datos que mover y sin cerrojos sobre tablas vivas: solo reemplaza el
-- cuerpo de una funcion de lectura.
--
-- Va DESPUES de la 0085 porque lee `ticket_holds.kind`. Publicarla sin la 0085
-- exigiria otra version sin `kind`, numerada antes de ella.
-- =============================================================================

create or replace function seller_inventory_tickets(
  p_raffle_id uuid,
  p_daily     text default null,
  p_weekly    text default null,
  p_only_free boolean default true,
  p_limit     integer default 25,
  p_offset    integer default 0
)
returns table (
  ticket_id       uuid,
  daily_number    text,
  weekly_number   text,
  availability    text,
  hold_id         uuid,
  hold_expires_at timestamptz,
  total_count     bigint
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid    uuid := require_auth();
  v_raffle raffles%rowtype;
  v_daily  text := nullif(btrim(coalesce(p_daily, '')), '');
  v_weekly text := nullif(btrim(coalesce(p_weekly, '')), '');
begin
  select * into v_raffle from raffles r where r.id = p_raffle_id;
  if not found
     or v_raffle.status <> 'active'
     or not has_org_role(v_raffle.organization_id, array['seller']::app_role[]) then
    return;
  end if;

  if (v_daily is not null and v_daily !~ '^[0-9]{1,4}$')
     or (v_weekly is not null and v_weekly !~ '^[0-9]{1,4}$') then
    return;
  end if;

  return query
  with matching as (
    select t.id, t.daily_number, t.weekly_number, t.seller_id, t.inventory_status, h.id as hold_id,
           case when h.kind = 'seller' then h.seller_id end as hold_seller,
           h.expires_at as hold_expires_at
      from tickets t
      left join ticket_holds h
        on h.ticket_id = t.id and h.ended_at is null and h.expires_at > now()
     where t.raffle_id = p_raffle_id
       and t.organization_id = v_raffle.organization_id
       and t.daily_number is not null
       -- I-218: el segundo numero solo se exige en una rifa que lo tiene.
       and (v_raffle.number_group_count = 1 or t.weekly_number is not null)
       and (v_daily is null or t.daily_number like '%' || v_daily || '%')
       and (v_weekly is null or t.weekly_number like '%' || v_weekly || '%')
       and (not coalesce(p_only_free, true)
            or (t.seller_id is null and t.inventory_status = 'available' and h.id is null))
  )
  select
    case
      when m.seller_id is null and m.inventory_status = 'available' and m.hold_id is null then m.id
      when m.hold_seller = v_uid then m.id
      when m.seller_id = v_uid then m.id
    end,
    m.daily_number,
    m.weekly_number,
    case
      when m.seller_id is null and m.inventory_status = 'available' and m.hold_id is null then 'free'
      when m.hold_seller = v_uid then 'held_by_me'
      when m.seller_id = v_uid then 'mine'
      else 'unavailable'
    end,
    case when m.hold_seller = v_uid then m.hold_id end,
    case when m.hold_seller = v_uid then m.hold_expires_at end,
    count(*) over ()
  from matching m
  order by m.daily_number, m.weekly_number, m.id
  limit least(greatest(coalesce(p_limit, 25), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- =============================================================================
-- Nota de reversion (manual, no ejecutable)
--
-- Revertir es una migracion NUEVA que vuelva a crear `seller_inventory_tickets`
-- como en la 0085 (con `and t.weekly_number is not null`). No hay datos que
-- deshacer.
-- =============================================================================
