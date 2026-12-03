-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0101 al de la 0100 (V2-P-15, D-292)
--
-- NO es una migración: se ejecuta a mano, entero o nada (una transacción). La 0101
-- es SOLO DE QA (encargo del 2026-12-02): todavía no está en la base habitual.
--
-- CUÁNDO SE PUEDE: mientras ningún traspaso haya pasado una boleta vendida CON
-- ABONOS. Esos abonos siguen siendo del cliente del vendedor que los recibió
-- (BR-TP06), y la 0100 exige que cada abono sea del cliente actual de su boleta
-- (`alloc_ticket_client_fk`). Deshacer eso sería reescribir abonos o devolver
-- boletas a quien ya no vende, y eso lo decide el dueño, no un reverso: si existe
-- un caso así, el reverso se detiene sin cambiar nada y dice cuántos son.
--
-- QUÉ BORRA, a sabiendas: el registro de los traspasos (`seller_handovers` y
-- sus filas) y los dos avisos nuevos —«Te pasaron clientes y boletas» y «Cambió tu
-- vendedor»—, con sus entregas pendientes: en el esquema de antes no son filas
-- válidas. Las marcas de las boletas (vendedor original y de contacto) y la de los
-- clientes creados por un traspaso.
--
-- QUÉ CONSERVA: las boletas, los clientes y las compras donde están hoy (con quien
-- las recibió), todos los pagos, todos los cierres. Un vínculo de comprador creado
-- por un traspaso queda como «propuesto por el vendedor», el origen más cercano de
-- la 0100. El valor `inherited_share` del tipo `commission_movement` se queda:
-- PostgreSQL no quita valores de un enum, y sus movimientos son historia.
--
-- QUÉ VUELVE: las reglas de dinero de la 0100. Una boleta que se traspasó sin
-- abonos cuenta entera para quien la atiende hoy —también en su tramo— y la rebaja
-- la paga él. Por eso se recalcula la ganancia de cada vendedor de las rifas con
-- boletas traspasadas, con la regla de antes; el libro anota la diferencia.
--
-- Las funciones de abajo son las de la 0100, copiadas tal cual por un script
-- (build/purchase-sales-v2/v2p15/gen-reverso.mjs) desde pg_get_functiondef.
-- =============================================================================
begin;

-- -----------------------------------------------------------------------------
-- 0. Precondición: ningún abono de una boleta que cambió de cliente
-- -----------------------------------------------------------------------------
do $$
declare
  v_n integer;
begin
  select count(*) into v_n
    from payment_allocations pa
    join tickets t on t.id = pa.ticket_id
   where t.client_id is distinct from pa.client_id;
  if v_n > 0 then
    raise exception 'No se puede volver a la 0100: % abonos son de boletas que un traspaso pasó a otro cliente. Esos traspasos se resuelven antes con el dueño.', v_n;
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. Lo que hay que recalcular, antes de perder las marcas
-- -----------------------------------------------------------------------------
create temp table reverso_0101_recalculo on commit drop as
select distinct x.organization_id, x.raffle_id, x.seller_id
  from (
    select sc.organization_id, sc.raffle_id, sc.seller_id
      from seller_commissions sc
     where exists (select 1 from tickets t
                    where t.raffle_id = sc.raffle_id and t.original_seller_id is not null)
    union
    select t.organization_id, t.raffle_id, t.seller_id
      from tickets t where t.original_seller_id is not null
  ) x;

-- -----------------------------------------------------------------------------
-- 2. Filas que el esquema de antes no admite
-- -----------------------------------------------------------------------------
delete from push_outbox
 where notification_id in (select id from notifications where kind = 'seller.handover_received');
delete from notifications where kind = 'seller.handover_received';
delete from buyer_notifications where kind = 'purchase.seller_changed';
update buyer_client_links set origin = 'seller_proposal' where origin = 'handover';

-- -----------------------------------------------------------------------------
-- 3. Disparadores y restricciones de la 0101
-- -----------------------------------------------------------------------------
drop trigger payment_allocations_match_ticket_client on payment_allocations;
drop trigger tickets_keep_allocation_client on tickets;
drop trigger tickets_guard_handover_columns on tickets;
drop trigger clients_guard_handover_column on clients;

alter table payment_allocations drop constraint payment_allocations_ticket_fk;
alter table payment_allocations add constraint alloc_ticket_client_fk
  foreign key (ticket_id, client_id) references tickets (id, client_id) on delete restrict;

alter table buyer_client_links drop constraint buyer_client_links_origin;
alter table buyer_client_links add constraint buyer_client_links_origin
  check (origin = any (array['request'::text, 'seller_proposal'::text]));

alter table buyer_notifications drop constraint buyer_notifications_kind_check;
alter table buyer_notifications add constraint buyer_notifications_kind_check
  check (kind = any (array[
    'purchase.confirmed'::text, 'purchase.partially_confirmed'::text,
    'purchase.tickets_returned'::text, 'purchase.payment_not_found'::text,
    'purchase.expired'::text, 'purchase.cancelled'::text, 'payment.registered'::text,
    'payment.ticket_paid'::text, 'purchase.refund_pending'::text]));

alter table notifications drop constraint notifications_kind_check;
alter table notifications add constraint notifications_kind_check
  check (kind = any (array[
    'team.member_added'::text, 'team.sale'::text, 'lottery.result'::text,
    'lottery.schedule_change'::text, 'payment_reminder.due'::text,
    'raffle_prize.changed'::text, 'raffle.dates_changed'::text,
    'buyer_request.submitted'::text, 'buyer_request.payment_reported'::text,
    'buyer_request.review_overdue'::text, 'buyer_request.cancelled'::text,
    'buyer_purchase.payment_reported'::text, 'buyer_request.payment_resent'::text,
    'buyer_request.review_second_reminder'::text, 'sales.attention_escalation'::text]));

-- -----------------------------------------------------------------------------
-- 4. Las funciones de la 0100, tal cual
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.app_capability_catalog()
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select array['raffles.prizes.manage', 'sellers.earnings.manage', 'settlements.manage',
               'raffles.holds.manage', 'raffles.promo.manage', 'members.suspend']::text[]
$function$;

CREATE OR REPLACE FUNCTION public.tickets_protect_client_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if new.client_id is not distinct from old.client_id then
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
$function$;

CREATE OR REPLACE FUNCTION public.tickets_reset_clearance_receipt()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if new.client_id is distinct from old.client_id
     or (new.inventory_status = 'available' and old.inventory_status <> 'available') then
    new.clearance_receipt_delivered_at      := null;
    new.clearance_receipt_assumed_delivered := false;
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.tickets_protect_sale_price()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if new.sale_price is not distinct from old.sale_price then
    return new;
  end if;

  if old.paid_amount > 0 then
    -- Solo `update_ticket_sale_price` enciende este GUC, y solo dentro de su
    -- transaccion (`is_local = true`). Cualquier otro UPDATE —PostgREST,
    -- service role, un script— sigue bloqueado (BR-P05).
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
$function$;

CREATE OR REPLACE FUNCTION public.tickets_track_buyer_purchases()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_line       uuid;
  v_buyer      uuid;
  v_link       uuid;
  v_link_buyer uuid;
  v_source     text;
begin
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

    -- `select into` sin filas deja NULL: por eso el comprador del vinculo va en
    -- su propia variable y no pisa el de la solicitud.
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
$function$;

CREATE OR REPLACE FUNCTION public.set_ticket_clearance_delivery(p_ticket_id uuid, p_delivered boolean, p_expected_delivered_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS TABLE(clearance_receipt_delivered_at timestamp with time zone, clearance_receipt_assumed_delivered boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid    uuid := require_auth();
  v_ticket tickets%rowtype;
begin
  if p_delivered is null then
    raise exception 'Indica si el paz y salvo se entregó o no.';
  end if;

  -- Con la fila bloqueada: entre que la pantalla se pinto y llega esta llamada,
  -- la boleta pudo cambiar de cliente, liberarse o anularse.
  select * into v_ticket from tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  -- El personal SI ve esta boleta, asi que se le dice el motivo de verdad; a
  -- quien no deberia saber que existe se le da el mismo mensaje que si no
  -- existiera.
  if is_org_staff(v_ticket.organization_id) then
    raise exception 'Solo el vendedor de la boleta puede registrar la entrega del paz y salvo.'
      using errcode = 'insufficient_privilege';
  end if;

  if v_ticket.seller_id <> v_uid
     or not has_org_role(v_ticket.organization_id, array['seller']::app_role[]) then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  if v_ticket.inventory_status <> 'assigned' or v_ticket.client_id is null then
    raise exception 'Solo se puede registrar el paz y salvo de una boleta vendida.';
  end if;

  if v_ticket.clearance_receipt_delivered_at is distinct from p_expected_delivered_at then
    raise exception 'La entrega del paz y salvo cambió en otro dispositivo. Recarga la pantalla y vuelve a intentar.';
  end if;

  -- Ya esta como se pide: se devuelve tal cual, sin escribir.
  if p_delivered = (v_ticket.clearance_receipt_delivered_at is not null) then
    return query
    select v_ticket.clearance_receipt_delivered_at, v_ticket.clearance_receipt_assumed_delivered;
    return;
  end if;

  -- Encender siempre deja un registro MANUAL: una fila heredada que se apaga y
  -- se vuelve a encender pasa a tener fecha real y deja de ser heredada.
  -- Apagar borra las dos cosas.
  return query
  update tickets t
     set clearance_receipt_delivered_at      = case when p_delivered then now() end,
         clearance_receipt_assumed_delivered = false
   where t.id = p_ticket_id
  returning t.clearance_receipt_delivered_at, t.clearance_receipt_assumed_delivered;
end;
$function$;

CREATE OR REPLACE FUNCTION public.recalc_seller_commission(p_organization_id uuid, p_raffle_id uuid, p_seller_id uuid, p_movement commission_movement DEFAULT NULL::commission_movement, p_ticket_id uuid DEFAULT NULL::uuid, p_team_source uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_n_before       integer;
  v_rate_before    bigint;
  v_earned_before  bigint;
  v_team_n_before  integer;
  v_team_before    bigint;
  v_tier_n_before  integer;
  v_short_before   bigint;
  v_n_after        integer;
  v_rate_after     bigint;
  v_earned_after   bigint;
  v_descuentos     bigint;
  v_padre          uuid;
  v_mode           commission_agreement_mode;
  v_fixed          bigint;
  v_list           uuid;
  v_price          bigint;
  v_hijos_n        integer[] := '{}';
  v_hijos_rate     bigint[] := '{}';
  v_team_n         integer := 0;
  v_team_earned    bigint := 0;
  v_short          bigint := 0;
  v_tier_n         integer;
  i                integer;
  v_delta          integer;
  v_movement       commission_movement;
  v_anotado        bigint := 0;
  v_resto          bigint;
begin
  if p_seller_id is null or p_raffle_id is null then
    return;
  end if;

  insert into seller_commissions (organization_id, raffle_id, seller_id)
  values (p_organization_id, p_raffle_id, p_seller_id)
  on conflict (raffle_id, seller_id) do nothing;

  select tickets_paid, rate, earned, team_tickets_paid, team_earned, tier_tickets_paid, team_shortfall
    into v_n_before, v_rate_before, v_earned_before, v_team_n_before, v_team_before,
         v_tier_n_before, v_short_before
  from seller_commissions
  where raffle_id = p_raffle_id and seller_id = p_seller_id
  for update;

  -- Lo que vendio el mismo, con sus rebajas, en UNA lectura (0028).
  select
    count(*)::integer,
    coalesce(sum(coalesce(t.base_price, t.sale_price) - t.sale_price), 0)::bigint
    into v_n_after, v_descuentos
  from tickets t
  where t.raffle_id = p_raffle_id
    and t.seller_id = p_seller_id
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
  -- uno ya calculada con SU conteo, en la misma lectura. Solo un jefe tiene
  -- equipo (dos niveles, BR-E03): a un integrante no se le pregunta.
  if v_mode is not null and v_padre is null then
    select coalesce(array_agg(h.n order by h.seller_id), '{}'),
           coalesce(array_agg(
             commission_agreement_rate(commission_team_mode(h.commission_model),
                                       h.fixed_commission_amount, h.team_tier_list_id,
                                       v_price, h.n)
             order by h.seller_id), '{}'),
           coalesce(sum(h.n), 0)::integer
      into v_hijos_n, v_hijos_rate, v_team_n
    from (
      select t.seller_id, m.commission_model, m.fixed_commission_amount, m.team_tier_list_id,
             count(*)::integer as n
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
    ) as h;
  end if;

  -- BR-G27: el tramo de un jefe cuenta lo suyo y lo de su equipo.
  v_tier_n := v_n_after + v_team_n;
  v_rate_after := coalesce(commission_agreement_rate(v_mode, v_fixed, v_list, v_price, v_tier_n), 0);

  v_earned_after := greatest(0, v_n_after::bigint * v_rate_after - v_descuentos);

  -- BR-G20: por cada boleta de un integrante, la tarifa del padre menos la del
  -- integrante, cada uno con SU conteo. Las rebajas del integrante no entran: las
  -- asume el (BR-G17).
  for i in 1 .. coalesce(array_length(v_hijos_n, 1), 0) loop
    v_team_earned := v_team_earned + v_hijos_n[i]::bigint * greatest(0, v_rate_after - v_hijos_rate[i]);
    v_short := v_short + v_hijos_n[i]::bigint * greatest(0, v_hijos_rate[i] - v_rate_after);
  end loop;

  if v_earned_after = v_earned_before
     and v_n_after = v_n_before
     and v_team_earned = v_team_before
     and v_team_n = v_team_n_before
     and v_rate_after = v_rate_before
     and v_tier_n = v_tier_n_before
     and v_short = v_short_before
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

  -- Lo que falte para cuadrar lo PROPIO: la rebaja y el recorte a cero, como
  -- resto (0028).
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
         updated_at        = now()
   where raffle_id = p_raffle_id and seller_id = p_seller_id;

  -- La cascada al padre, al final y con freno (0031).
  if p_team_source is null and v_padre is not null then
    perform recalc_seller_commission(
      p_organization_id, p_raffle_id, v_padre, null, p_ticket_id, p_seller_id
    );
  end if;
end;
$function$;

CREATE OR REPLACE FUNCTION public.tickets_sync_commission()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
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

  perform recalc_seller_commission(
    new.organization_id, new.raffle_id, new.seller_id, null, new.id
  );
  return null;
end;
$function$;

CREATE OR REPLACE FUNCTION public.settlement_confirm_close(p_raffle_id uuid, p_seller_id uuid, p_fingerprint text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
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
      else 'no tiene boletas pagadas.'
    end;
  end if;

  v_closed := settlement_try_close(v_org, p_raffle_id, p_seller_id, v_parent, 'manual', null);
  return case when v_closed then 'closed' else 'changed' end;
end;
$function$;

CREATE OR REPLACE FUNCTION public.buyer_ticket_payments(p_purchase_id uuid)
 RETURNS TABLE(payment_date date, amount bigint, payment_method payment_method, is_voided boolean, recorded_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
#variable_conflict use_column
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
begin
  return query
  select pay.payment_date, pa.amount, pay.payment_method, pay.voided_at is not null, pay.created_at
    from buyer_purchases p
    join payment_allocations pa on pa.ticket_id = p.ticket_id
    join payments pay on pay.id = pa.payment_id and pay.client_id = p.client_id
   where p.id = p_purchase_id
     and p.buyer_account_id = v_buyer.id
     and p.ended_at is null
   order by pay.payment_date desc, pay.created_at desc, pa.id desc;
end;
$function$;

CREATE OR REPLACE FUNCTION public.buyer_ticket_detail(p_purchase_id uuid)
 RETURNS TABLE(purchase_id uuid, seller_name text, seller_alias text, seller_whatsapp text, organization_name text, raffle_name text, raffle_status raffle_status, number_group_count smallint, first_group_name text, first_group_digits smallint, second_group_name text, second_group_digits smallint, daily_number text, weekly_number text, sale_date date, sale_price bigint, paid_amount bigint, pending_amount bigint, payment_status text, is_current boolean, started_at timestamp with time zone, ended_at timestamp with time zone, end_reason text, source text, request_reference text, request_id uuid)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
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
    join profiles sp on sp.id = p.seller_id
    join organizations o on o.id = p.organization_id
    join raffles ra on ra.id = p.raffle_id
    left join memberships m on m.profile_id = p.seller_id and m.organization_id = p.organization_id
    left join buyer_request_lines l on l.id = p.request_line_id
    left join buyer_requests rq on rq.id = l.request_id
   where p.id = p_purchase_id
     and p.buyer_account_id = v_buyer.id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.buyer_tickets(p_seller_id uuid DEFAULT NULL::uuid, p_raffle_id uuid DEFAULT NULL::uuid, p_payment_status text DEFAULT NULL::text, p_current text DEFAULT NULL::text, p_limit integer DEFAULT 20, p_offset integer DEFAULT 0)
 RETURNS TABLE(purchase_id uuid, seller_id uuid, seller_name text, seller_alias text, organization_name text, raffle_id uuid, raffle_name text, number_group_count smallint, first_group_name text, first_group_digits smallint, second_group_name text, second_group_digits smallint, daily_number text, weekly_number text, sale_date date, sale_price bigint, paid_amount bigint, pending_amount bigint, payment_status text, is_current boolean, ended_at timestamp with time zone, end_reason text, total_count bigint)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
#variable_conflict use_column
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
begin
  return query
  with mine as (
    select p.*,
           (p.ended_at is null) as current_sale,
           case when p.ended_at is null then t.payment_status::text end as pay_status
      from buyer_purchases p
      join tickets t on t.id = p.ticket_id
     where p.buyer_account_id = v_buyer.id
  )
  select p.id, p.seller_id, sp.full_name, sp.alias, o.name, p.raffle_id, ra.name,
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
    join profiles sp on sp.id = p.seller_id
    join organizations o on o.id = p.organization_id
    join raffles ra on ra.id = p.raffle_id
   where (p_seller_id is null or p.seller_id = p_seller_id)
     and (p_raffle_id is null or p.raffle_id = p_raffle_id)
     and (p_payment_status is null or p.pay_status = p_payment_status)
     and (p_current is null
          or (p_current = 'current' and p.current_sale)
          or (p_current = 'ended' and not p.current_sale))
   order by p.current_sale desc, p.started_at desc, p.id desc
   limit least(greatest(coalesce(p_limit, 20), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$function$;

CREATE OR REPLACE FUNCTION public.buyer_filter_options()
 RETURNS TABLE(kind text, id uuid, label text, detail text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
#variable_conflict use_column
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
begin
  return query
  with ids as (
    select p.seller_id, p.raffle_id, p.organization_id from buyer_purchases p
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
$function$;

CREATE OR REPLACE FUNCTION public.buyer_push_kinds()
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select array[
    'purchase.confirmed',          -- compra confirmada
    'purchase.partially_confirmed',-- confirmacion parcial
    'payment.registered',          -- abono registrado
    'payment.ticket_paid',         -- boleta pagada
    'purchase.payment_not_found',  -- requiere atencion
    'purchase.expired',            -- vencida
    'purchase.cancelled'           -- cancelada
  ]
$function$;

CREATE OR REPLACE FUNCTION public.create_payment(p_client_id uuid, p_total_amount bigint, p_allocations jsonb, p_payment_date date DEFAULT NULL::date, p_payment_method payment_method DEFAULT 'cash'::payment_method, p_notes text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid        uuid := require_auth();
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
    v_uid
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
  v_uid      uuid := require_auth();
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
  v_uid         uuid := require_auth();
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
     or not has_org_role(v_request.organization_id, array['seller']::app_role[]) then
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
  v_uid        uuid := require_auth();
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
     or not has_org_role(v_request.organization_id, array['seller']::app_role[]) then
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
    accounts_reviewed, no_money_declared, refund_evidence, resolves_id
  ) values (
    v_request.organization_id, v_request.id, v_line.id, v_line.ticket_id, v_uid, p_operation_id,
    p_kind, v_reason,
    case when p_kind = 'refund_done' then v_open.accounts_reviewed else coalesce(p_accounts_reviewed, false) end,
    case when p_kind = 'refund_done' then false else coalesce(p_no_money, false) end,
    case when p_kind = 'refund_done' then v_evidence end,
    case when p_kind = 'refund_done' then v_open.id end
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
  v_uid         uuid := require_auth();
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

drop function settlement_account_rows(uuid, uuid);
drop function settlement_seller_figures(uuid, uuid);

CREATE OR REPLACE FUNCTION public.settlement_seller_figures(p_org uuid, p_raffle uuid)
 RETURNS TABLE(seller_id uuid, seller_name text, seller_role app_role, seller_active boolean, parent_id uuid, tickets_active integer, tickets_sold integer, tickets_paid integer, collected bigint, partial_paid bigint, earned bigint, team_earned bigint, rate bigint, prizes_paid bigint, prize_cost bigint, prize_cost_org bigint, sent_org bigint, back_org bigint, sent_heads bigint, back_heads bigint, sent_parent bigint, back_parent bigint, got_members bigint, paid_members bigint, awards integer, awards_unpaid integer, awards_blocked integer, payments_orphaned integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  with
  tk as (
    select t.seller_id,
           count(*) filter (where t.inventory_status in ('available', 'assigned'))::integer as tickets_active,
           count(*) filter (where t.inventory_status = 'assigned')::integer as tickets_sold,
           count(*) filter (where t.inventory_status = 'assigned' and t.payment_status = 'paid')::integer as tickets_paid,
           coalesce(sum(t.sale_price) filter (where t.inventory_status = 'assigned' and t.payment_status = 'paid'), 0)::bigint as collected,
           coalesce(sum(t.paid_amount) filter (where t.inventory_status = 'assigned' and t.payment_status <> 'paid'), 0)::bigint as partial_paid
    from tickets t
    where t.organization_id = p_org and t.raffle_id = p_raffle
    group by t.seller_id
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
         coalesce(tk.collected, 0),
         coalesce(tk.partial_paid, 0),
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
         coalesce(pp_ticket.payments_orphaned, 0)
  from ids i
  join memberships m on m.organization_id = p_org and m.profile_id = i.seller_id
  join profiles p on p.id = i.seller_id
  left join tk on tk.seller_id = i.seller_id
  left join cm on cm.seller_id = i.seller_id
  left join aw_s on aw_s.seller_id = i.seller_id
  left join pp_payer on pp_payer.seller_id = i.seller_id
  left join pp_ticket on pp_ticket.seller_id = i.seller_id
  left join tr_out on tr_out.seller_id = i.seller_id
  left join tr_parent on tr_parent.seller_id = i.seller_id
  left join tr_in on tr_in.seller_id = i.seller_id
$function$;

CREATE OR REPLACE FUNCTION public.settlement_account_rows(p_org uuid, p_raffle uuid)
 RETURNS TABLE(holder_id uuid, counterpart_id uuid, holder_name text, holder_role app_role, holder_active boolean, counterpart_name text, members integer, tickets_active integer, tickets_sold integer, tickets_paid integer, own_tickets_paid integer, team_tickets_paid integer, collected bigint, holder_earned bigint, holder_team_earned bigint, members_earned bigint, owner_share bigint, prizes_paid bigint, other_movements bigint, total_due bigint, delivered bigint, refunded bigint, balance bigint, awards integer, awards_unpaid integer, awards_blocked integer, payments_orphaned integer, prize_cost bigint, prize_cost_org bigint, owner_gain bigint, holder_partial_paid bigint, holder_tickets_sold integer, holder_rate bigint, status settlement_account_status, fingerprint text, figures jsonb, closing_version integer, closing_figures jsonb, closed_at timestamp with time zone, closed_by_name text, changed_after_close boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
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
           coalesce(max(f.rate) filter (where f.parent_id is null), 0)::bigint as holder_rate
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
           f.rate as holder_rate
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
           when fig.tickets_paid = 0 and fig.delivered = 0 and fig.refunded = 0 and fig.prizes_paid = 0
                and fig.other_movements = 0 and fig.awards = 0 and fig.payments_orphaned = 0
                and fig.prize_cost = 0 and cl.version is null
             then 'no_activity'::settlement_account_status
           when fig.awards_unpaid > 0 or fig.payments_orphaned > 0
             then 'missing_info'::settlement_account_status
           when fig.balance > 0 and fig.delivered > 0 then 'partial'::settlement_account_status
           when fig.balance > 0 then 'pending'::settlement_account_status
           when fig.balance < 0 then 'in_favor'::settlement_account_status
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
         (cl.version is not null and cl.fingerprint <> md5(fig.figures::text))
  from fig
  join memberships hm on hm.organization_id = p_org and hm.profile_id = fig.holder_id
  join profiles hp on hp.id = fig.holder_id
  left join profiles cp on cp.id = fig.counterpart_id
  left join cl on cl.seller_id = fig.holder_id and cl.counterpart_id is not distinct from fig.counterpart_id
  left join profiles cb on cb.id = cl.closed_by
$function$;

-- Como en la 0080: son internas.
revoke execute on function settlement_seller_figures(uuid, uuid) from public, anon, authenticated, service_role;
revoke execute on function settlement_account_rows(uuid, uuid) from public, anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 5. Lo que la 0101 creó
-- -----------------------------------------------------------------------------
drop function seller_handover_overview(uuid, uuid, uuid, text[], boolean);
drop function seller_handover_protected(uuid, uuid);
drop function seller_handover_resolve(uuid, uuid, uuid, text, uuid, text, text, bigint, payment_method, date, boolean);
drop function seller_handover_apply(uuid, uuid, uuid, uuid, text[], boolean);
drop function seller_inherited_tickets(uuid);
drop function seller_contact_tickets(uuid);
drop function seller_handover_org(uuid, uuid);
drop function seller_handover_tickets(uuid, uuid);
drop function seller_handover_reusable_client(uuid, uuid, uuid);
drop function handover_recalc_participants(uuid, uuid, uuid);
drop function handover_collected(uuid, uuid);
drop function handover_share(bigint, bigint, bigint);
drop function tickets_guard_handover_columns();
drop function clients_guard_handover_column();
drop function payment_allocations_match_ticket_client();
drop function tickets_keep_allocation_client();
drop function seller_handover_item_exists(uuid, uuid, uuid);
drop function acting_seller_role(uuid);
drop function acting_seller();
drop function seller_handover_without_access(uuid, uuid);

alter table tickets drop column original_seller_id, drop column contact_seller_id;
alter table clients drop column handover_id;
alter table seller_commissions drop column inherited_earned, drop column inherited_tickets;
alter table buyer_line_resolutions drop column actor_id;

drop table seller_handover_items;
drop table seller_handovers;

-- -----------------------------------------------------------------------------
-- 6. La ganancia con la regla de antes, donde hubo boletas traspasadas
-- -----------------------------------------------------------------------------
select recalc_seller_commission(r.organization_id, r.raffle_id, r.seller_id)
  from reverso_0101_recalculo r
 order by r.raffle_id, r.seller_id;

delete from supabase_migrations.schema_migrations where version = '0101';

commit;
