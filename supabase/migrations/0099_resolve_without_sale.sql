-- =============================================================================
-- 0099 — Resolver sin venta: ninguna boleta con un pago avisado vuelve al catalogo
--        sin una resolucion explicita (V2-P-18, Decision 4 del cierre de P03,
--        D-287). SOLO LOCAL.
--
-- EL PROBLEMA (I-232). Con el pago avisado, el vendedor podia devolver una boleta al
-- catalogo como cualquier otra. Si el dinero si habia llegado, la boleta podia
-- venderse a otra persona mientras el comprador esperaba su devolucion, y nada en el
-- sistema lo decia.
--
-- LA REGLA. Una boleta de una compra con el pago avisado solo vuelve al catalogo con
-- una RESOLUCION registrada para esa boleta, por el vendedor, con su motivo:
--
--   A. Sin pago avisado: las reglas de siempre (esta migracion no las toca).
--   B. Pago no encontrado (`payment_not_found`) y
--   C. Comprobante incorrecto (`receipt_incorrect`): exigen «No encuentro el pago»
--      antes, motivo, que revisaste tus cuentas y que no encontraste dinero.
--   D. Cancelacion acordada (`agreed_cancellation`): motivo y que no recibiste dinero.
--      No exige «No encuentro el pago».
--   E. Dinero recibido que hay que devolver (`refund_pending`): la boleta NO vuelve
--      al catalogo; queda protegida con una devolucion pendiente. No se registra
--      ningun pago ni se toca ningun saldo: el dinero se devuelve por fuera.
--   F. Dinero devuelto (`refund_done`): con la devolucion pendiente, el resultado, la
--      evidencia (medio y referencia), quien y cuando. Entonces si vuelve al catalogo.
--   G. Pago que aparece despues: nada nuevo. La resolucion queda en el historial; la
--      boleta, si sigue libre, se vende por el camino normal; nunca se le quita a otro.
--   H. Por boleta: cada resolucion es de UNA boleta. No se extiende sola a las demas.
--
-- LA GARANTIA. La impone un disparador en `buyer_request_lines`: cualquier camino que
-- devuelva al catalogo una boleta de una compra con el pago avisado —el de la venta
-- (`seller_process_buyer_request`) o cualquiera futuro— necesita esa resolucion sin
-- usar. Sin ella, no hay devolucion.
--
-- Funciones que se redefinen: `buyer_notify_operation` (0095), para que el aviso del
-- comprador sepa con que resolucion se devolvio; `process_due_payment_reviews` (0096) y
-- `process_purchase_followups` (0097), para no recordar la revision de una compra que
-- solo espera una devolucion de dinero (el escalamiento si la sigue contando).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. La tabla de resoluciones (sus llaves foraneas, al final: tablas vivas)
-- -----------------------------------------------------------------------------
create table buyer_line_resolutions (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null,
  request_id        uuid not null,
  line_id           uuid not null,
  ticket_id         uuid not null,
  -- Quien resolvio: la sesion del vendedor de la compra.
  seller_id         uuid not null,
  operation_id      uuid not null,
  kind              text not null,
  reason            text not null,
  accounts_reviewed boolean not null,
  no_money_declared boolean not null,
  refund_evidence   text,
  -- `refund_done`: la devolucion pendiente que cierra.
  resolves_id       uuid references buyer_line_resolutions (id) on delete restrict,
  -- Las que autorizan la devolucion al catalogo: cuando se uso.
  consumed_at       timestamptz,
  -- `refund_pending`: cuando dejo de estar pendiente y por que.
  closed_at         timestamptz,
  closed_reason     text,
  created_at        timestamptz not null default now(),

  constraint buyer_line_resolutions_kind check (kind in (
    'payment_not_found', 'receipt_incorrect', 'agreed_cancellation', 'refund_pending', 'refund_done'
  )),
  constraint buyer_line_resolutions_reason check (length(btrim(reason)) between 3 and 500),
  -- B y C: revisaste y no encontraste dinero.
  constraint buyer_line_resolutions_not_found check (
    kind not in ('payment_not_found', 'receipt_incorrect') or (accounts_reviewed and no_money_declared)
  ),
  -- D: no recibiste dinero.
  constraint buyer_line_resolutions_agreed check (kind <> 'agreed_cancellation' or no_money_declared),
  -- E: revisaste y SI recibiste dinero.
  constraint buyer_line_resolutions_refund_pending check (
    kind <> 'refund_pending' or (accounts_reviewed and not no_money_declared)
  ),
  -- F: con evidencia y la devolucion que cierra.
  constraint buyer_line_resolutions_refund_done check (
    kind <> 'refund_done'
    or (resolves_id is not null and length(btrim(coalesce(refund_evidence, ''))) between 3 and 300)
  ),
  constraint buyer_line_resolutions_evidence_only_refund check (
    refund_evidence is null or kind = 'refund_done'
  ),
  constraint buyer_line_resolutions_closed check (
    (closed_at is null) = (closed_reason is null)
    and (closed_at is null or kind = 'refund_pending')
    and (closed_reason is null or closed_reason in ('refunded', 'sold'))
  ),
  constraint buyer_line_resolutions_consumed check (
    consumed_at is null or kind in ('payment_not_found', 'receipt_incorrect', 'agreed_cancellation', 'refund_done')
  ),
  constraint buyer_line_resolutions_operation_key unique (operation_id, line_id)
);

comment on table buyer_line_resolutions is
  'V2-P-18 (0099): como se resolvio, sin venta, una boleta de una compra con el pago avisado. Sin acceso desde la API: se escribe con seller_resolve_without_sale y se lee con seller_purchase_resolutions y buyer_purchase_resolutions.';

-- Una devolucion de dinero pendiente a la vez por boleta, y cada una se cierra una vez.
create unique index buyer_line_resolutions_open_refund
  on buyer_line_resolutions (line_id) where kind = 'refund_pending' and closed_at is null;
create unique index buyer_line_resolutions_refund_once
  on buyer_line_resolutions (resolves_id) where kind = 'refund_done';
create index buyer_line_resolutions_request_idx on buyer_line_resolutions (request_id);

alter table buyer_line_resolutions enable row level security;
alter table buyer_line_resolutions force row level security;
revoke all on buyer_line_resolutions from public, anon, authenticated, service_role;
grant select on buyer_line_resolutions to service_role;

-- -----------------------------------------------------------------------------
-- 1. Lo que todavia espera una devolucion de dinero
-- -----------------------------------------------------------------------------
create function buyer_request_awaiting_refund_only(p_request_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  -- Hay boletas pendientes y TODAS esperan la devolucion de su dinero.
  select exists (
           select 1 from buyer_request_lines l
            where l.request_id = p_request_id and l.status = 'pending'
         )
     and not exists (
           select 1 from buyer_request_lines l
            where l.request_id = p_request_id and l.status = 'pending'
              and not exists (
                select 1 from buyer_line_resolutions x
                 where x.line_id = l.id and x.kind = 'refund_pending' and x.closed_at is null
              )
         )
$$;

comment on function buyer_request_awaiting_refund_only(uuid) is
  'V2-P-18 (0099): la compra tiene boletas pendientes y todas esperan la devolucion de su dinero. Interna.';

-- -----------------------------------------------------------------------------
-- 2. La garantia: ninguna devolucion al catalogo con el pago avisado sin resolucion
-- -----------------------------------------------------------------------------
create function buyer_request_lines_guard_declared_return()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.status = 'pending' and new.status <> 'pending' then
    if new.status = 'returned' and exists (
      select 1 from buyer_requests r
       where r.id = new.request_id and r.payment_declared_at is not null
    ) then
      update buyer_line_resolutions x
         set consumed_at = now()
       where x.line_id = new.id
         and x.consumed_at is null
         and x.kind in ('payment_not_found', 'receipt_incorrect', 'agreed_cancellation', 'refund_done');
      if not found then
        raise exception 'Esta boleta tiene un pago avisado: para devolverla al catálogo usa «Resolver sin venta».';
      end if;
    end if;
    -- La devolucion de dinero pendiente se cierra cuando la boleta deja de estar
    -- pendiente: devuelta (con su dinero devuelto) o vendida al final.
    update buyer_line_resolutions x
       set closed_at = now(),
           closed_reason = case when new.status = 'assigned' then 'sold' else 'refunded' end
     where x.line_id = new.id and x.kind = 'refund_pending' and x.closed_at is null;
  end if;
  return new;
end;
$$;

comment on function buyer_request_lines_guard_declared_return() is
  'V2-P-18 (0099): una boleta de una compra con el pago avisado solo vuelve al catalogo con una resolucion sin usar (pago no encontrado, comprobante incorrecto, cancelacion acordada o dinero devuelto).';

-- -----------------------------------------------------------------------------
-- 3. Registrar la resolucion de UNA boleta
-- -----------------------------------------------------------------------------
create function seller_resolve_without_sale(
  p_request_id        uuid,
  p_operation_id      uuid,
  p_line_id           uuid,
  p_kind              text,
  p_reason            text,
  p_accounts_reviewed boolean default false,
  p_no_money          boolean default false,
  p_evidence          text default null
)
returns table (outcome text, returned_count integer, pending_count integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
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
$$;

comment on function seller_resolve_without_sale(uuid, uuid, uuid, text, text, boolean, boolean, text) is
  'V2-P-18 (0099): el vendedor resuelve sin venta UNA boleta de una compra con el pago avisado. B, C, D y F la devuelven al catalogo; E la deja protegida con una devolucion de dinero pendiente. Idempotente por identificador de operacion.';

-- -----------------------------------------------------------------------------
-- 4. Las lecturas
-- -----------------------------------------------------------------------------
-- El vendedor: todas las resoluciones de SU compra, con su motivo.
create function seller_purchase_resolutions(p_request_id uuid)
returns table (
  line_id         uuid,
  kind            text,
  reason          text,
  refund_evidence text,
  is_open         boolean,
  created_at      timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select x.line_id, x.kind, x.reason, x.refund_evidence,
         (x.kind = 'refund_pending' and x.closed_at is null), x.created_at
    from buyer_line_resolutions x
    join buyer_requests r on r.id = x.request_id
   where x.request_id = p_request_id
     and r.seller_id = auth.uid()
     and app_feature_enabled('buyer_portal')
     and has_org_role(r.organization_id, array['seller']::app_role[])
   order by x.created_at
$$;

-- El comprador: solo lo que le toca saber de su dinero, sin el motivo del vendedor.
create function buyer_purchase_resolutions(p_request_id uuid)
returns table (line_id uuid, state text, at timestamptz)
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
  select x.line_id,
         case when x.kind = 'refund_pending' then 'refund_pending' else 'refund_done' end,
         x.created_at
    from buyer_line_resolutions x
    join buyer_requests r on r.id = x.request_id
   where x.request_id = p_request_id
     and r.buyer_account_id = v_buyer.id
     and (
       (x.kind = 'refund_pending' and x.closed_at is null)
       or x.kind = 'refund_done'
     )
   order by x.created_at;
end;
$$;

-- -----------------------------------------------------------------------------
-- 5. El aviso de la devolucion, en la operacion de siempre
-- -----------------------------------------------------------------------------
create or replace function buyer_notify_operation()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_request buyer_requests%rowtype;
  v_pending integer;
  v_kind    text;
begin
  begin
    select * into v_request from buyer_requests r where r.id = new.request_id;
    if not found then
      return null;
    end if;
    v_pending := v_request.line_count - v_request.assigned_count - v_request.returned_count;

    if new.assigned_count > 0 then
      v_kind := case when v_pending = 0 then 'purchase.confirmed' else 'purchase.partially_confirmed' end;
    elsif new.returned_count > 0 and v_pending = 0 and v_request.assigned_count = 0 then
      v_kind := 'purchase.cancelled';
    elsif new.returned_count > 0 then
      v_kind := 'purchase.tickets_returned';
    else
      return null;
    end if;

    perform buyer_notify(
      v_request.buyer_account_id, v_kind, 'purchase', v_request.id, new.id::text,
      buyer_notification_context(v_request) || jsonb_build_object(
        'operation_assigned', new.assigned_count,
        'operation_returned', new.returned_count,
        'reason', case when v_kind = 'purchase.cancelled' then 'returned' end,
        -- V2-P-18 (0099): la resolucion con la que se devolvio, si la hubo.
        'resolution', nullif(current_setting('rifas.line_resolution', true), '')
      )
    );
  exception when others then
    raise warning 'buyer_notify_operation: %', sqlerrm;
  end;
  return null;
end;
$$;

-- -----------------------------------------------------------------------------
-- 6. Sin recordatorio de revisar una compra que solo espera una devolucion
-- -----------------------------------------------------------------------------
create or replace function process_due_payment_reviews()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_request record;
  v_count   integer := 0;
begin
  for v_request in
    select r.id, r.seller_id, r.review_due_at
      from buyer_requests r
     where r.payment_declared_at is not null
       and r.review_overdue_notified_at is null
       and r.review_due_at <= now()
       and r.assigned_count + r.returned_count < r.line_count
       -- V2-P-18 (0099): si todo lo pendiente espera una devolucion de dinero, la
       -- revision ya se hizo: no se recuerda revisarla.
       and not buyer_request_awaiting_refund_only(r.id)
     order by r.review_due_at
     limit 200
       for update skip locked
  loop
    begin
      perform buyer_notify_payment_report(v_request.id, 'buyer_request.review_overdue');
      -- La marca solo con el aviso de ESTE ciclo guardado.
      if not exists (
        select 1 from notifications n
         where n.kind = 'buyer_request.review_overdue'
           and n.recipient_profile_id = v_request.seller_id
           and n.entity_id = v_request.id
           and n.data ->> 'cycle' = buyer_review_cycle_key(v_request.review_due_at)
      ) then
        raise exception 'I-234: el recordatorio de la compra % no quedo guardado', v_request.id;
      end if;
      update buyer_requests r set review_overdue_notified_at = now() where r.id = v_request.id;
      v_count := v_count + 1;
    exception when others then
      -- Sin aviso no hay marca: la siguiente ejecucion lo reintenta.
      raise warning 'process_due_payment_reviews(%): %', v_request.id, sqlerrm;
    end;
  end loop;
  return v_count;
end;
$$;

create or replace function process_purchase_followups()
returns table (second_reminders integer, escalations integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_policy       record;
  v_cycles       record;
  v_request      record;
  v_seller       record;
  v_recipient    record;
  v_existing     record;
  v_notification uuid;
  v_data         jsonb;
  v_cycle_key    text;
  v_crossing     uuid[];
  v_resurfaced   boolean;
  v_recipients   integer;
  v_second       integer := 0;
  v_escalated    integer := 0;
  v_count        integer;
  v_day          text := to_char(now() at time zone 'America/Bogota', 'YYYY-MM-DD');
begin
  select * into v_policy from purchase_followup_policy();
  select * into v_cycles from purchase_review_cycle_policy();

  -- (a) El segundo recordatorio: uno por compra y CICLO, solo a un vendedor que
  -- todavia puede entrar a resolverla, y solo marcado si su aviso existe.
  for v_request in
    select r.id, r.organization_id, r.seller_id, r.reference, r.buyer_name, r.raffle_id,
           r.review_due_at,
           r.line_count - r.assigned_count - r.returned_count as pending_count
      from buyer_requests r
      join memberships m on m.organization_id = r.organization_id and m.profile_id = r.seller_id
      join profiles p on p.id = r.seller_id
     where r.payment_declared_at is not null
       and r.review_overdue_notified_at is not null
       and r.review_second_reminder_at is null
       and r.review_due_at + v_policy.second_reminder_after <= now()
       and r.assigned_count + r.returned_count < r.line_count
       -- V2-P-18 (0099): revisada y con la devolucion pendiente: sin recordatorio.
       -- El escalamiento si la sigue contando: hay dinero que devolver.
       and not buyer_request_awaiting_refund_only(r.id)
       and m.is_active and p.is_active
     order by r.review_due_at
     limit v_policy.batch_limit
       for update of r skip locked
  loop
    begin
      v_notification := null;
      v_cycle_key := buyer_review_cycle_key(v_request.review_due_at);
      insert into notifications (
        organization_id, recipient_profile_id, actor_profile_id, kind, entity_type, entity_id, data
      ) values (
        v_request.organization_id, v_request.seller_id, null,
        'buyer_request.review_second_reminder', 'buyer_request', v_request.id,
        jsonb_build_object(
          'reference', v_request.reference,
          'pending_count', v_request.pending_count,
          'raffle_name', (select r.name from raffles r where r.id = v_request.raffle_id),
          'buyer_first_name', split_part(v_request.buyer_name, ' ', 1),
          'cycle', v_cycle_key
        )
      )
      on conflict do nothing
      returning id into v_notification;

      if v_notification is null and not exists (
        select 1 from notifications n
         where n.kind = 'buyer_request.review_second_reminder'
           and n.recipient_profile_id = v_request.seller_id
           and n.entity_id = v_request.id
           and n.data ->> 'cycle' = v_cycle_key
      ) then
        raise exception 'D-285: el segundo recordatorio de la compra % no quedo guardado', v_request.id;
      end if;

      if v_notification is not null and exists (
        select 1 from push_subscriptions s
         where s.profile_id = v_request.seller_id and s.revoked_at is null
      ) then
        insert into push_outbox (notification_id, payload)
        values (v_notification, jsonb_build_object(
          'kind', 'buyer_request.review_second_reminder', 'entity_id', v_request.id));
      end if;

      update buyer_requests r set review_second_reminder_at = now() where r.id = v_request.id;
      v_second := v_second + 1;
    exception when others then
      raise warning 'process_purchase_followups, segundo recordatorio (%): %', v_request.id, sqlerrm;
    end;
  end loop;

  -- (b) El escalamiento: por vendedor, con CUANTAS compras lleva sin resolver.
  -- Lo recibe su vendedor a cargo; si no tiene —o no esta activo—, el Dueno y
  -- los Administradores. Sin clientes, importes ni referencias (BR-Y102).
  -- Una compra cruza a las 48 horas de SU plazo o, desde el ciclo del tope, en la
  -- siguiente pasada (D-285).
  for v_seller in
    select distinct r.organization_id, r.seller_id
      from buyer_requests r
     where r.payment_declared_at is not null
       and r.review_escalated_at is null
       and (r.review_due_at + v_policy.escalation_after <= now()
            or r.review_cycle >= v_cycles.escalate_from_cycle)
       and r.assigned_count + r.returned_count < r.line_count
     limit v_policy.batch_limit
  loop
    begin
      -- Las que cruzan, bloqueadas: una ejecucion a la vez las cuenta.
      select coalesce(array_agg(c.id), '{}') into v_crossing
        from (
          select r.id
            from buyer_requests r
           where r.organization_id = v_seller.organization_id
             and r.seller_id = v_seller.seller_id
             and r.payment_declared_at is not null
             and r.review_escalated_at is null
             and (r.review_due_at + v_policy.escalation_after <= now()
                  or r.review_cycle >= v_cycles.escalate_from_cycle)
             and r.assigned_count + r.returned_count < r.line_count
             for update skip locked
        ) c;
      if cardinality(v_crossing) = 0 then
        continue;
      end if;

      -- Las que requieren atencion: plazo vencido, o en el ciclo del tope.
      select count(*)::integer into v_count
        from buyer_requests r
       where r.organization_id = v_seller.organization_id
         and r.seller_id = v_seller.seller_id
         and r.payment_declared_at is not null
         and (r.review_due_at <= now() or r.review_cycle >= v_cycles.escalate_from_cycle)
         and r.assigned_count + r.returned_count < r.line_count;

      v_recipients := 0;
      for v_recipient in
        with parent as (
          select pm.profile_id
            from memberships sm
            join memberships pm on pm.organization_id = sm.organization_id
                               and pm.profile_id = sm.parent_seller_id
                               and pm.is_active
            join profiles pp on pp.id = pm.profile_id and pp.is_active
           where sm.organization_id = v_seller.organization_id
             and sm.profile_id = v_seller.seller_id
        )
        select profile_id, 'team'::text as audience from parent
        union all
        select m.profile_id, 'staff'::text
          from memberships m
          join profiles p on p.id = m.profile_id and p.is_active
         where m.organization_id = v_seller.organization_id
           and m.role in ('owner', 'admin')
           and m.is_active
           and not exists (select 1 from parent)
      loop
        v_data := jsonb_build_object(
          'seller_name', (select p.full_name from profiles p where p.id = v_seller.seller_id),
          'count', v_count,
          'day', v_day,
          'audience', v_recipient.audience
        );

        select n.id, n.read_at into v_existing
          from notifications n
         where n.kind = 'sales.attention_escalation'
           and n.recipient_profile_id = v_recipient.profile_id
           and n.entity_id = v_seller.seller_id
           and n.data ->> 'day' = v_day;

        if not found then
          insert into notifications (
            organization_id, recipient_profile_id, actor_profile_id, kind, entity_type, entity_id, data
          ) values (
            v_seller.organization_id, v_recipient.profile_id, null,
            'sales.attention_escalation', 'seller', v_seller.seller_id, v_data
          )
          returning id into v_notification;
          v_resurfaced := true;
        else
          update notifications n
             set data = v_data, read_at = null, created_at = now()
           where n.id = v_existing.id
          returning n.id into v_notification;
          v_resurfaced := v_existing.read_at is not null;
        end if;

        if v_resurfaced and exists (
          select 1 from push_subscriptions s
           where s.profile_id = v_recipient.profile_id and s.revoked_at is null
        ) then
          insert into push_outbox (notification_id, payload)
          values (v_notification, jsonb_build_object(
            'kind', 'sales.attention_escalation', 'entity_id', v_seller.seller_id));
        end if;

        v_recipients := v_recipients + 1;
        v_escalated := v_escalated + 1;
      end loop;

      if v_recipients = 0 then
        raise exception 'I-234: nadie puede recibir el escalamiento del vendedor %', v_seller.seller_id;
      end if;

      update buyer_requests r
         set review_escalated_at = now()
       where r.id = any(v_crossing);
    exception when others then
      raise warning 'process_purchase_followups, escalamiento (%): %', v_seller.seller_id, sqlerrm;
    end;
  end loop;

  return query select v_second, v_escalated;
end;
$$;

-- -----------------------------------------------------------------------------
-- 7. Privilegios
-- -----------------------------------------------------------------------------
revoke all on function buyer_request_awaiting_refund_only(uuid) from public, anon, authenticated;
revoke all on function buyer_request_lines_guard_declared_return() from public, anon, authenticated;
revoke all on function seller_resolve_without_sale(uuid, uuid, uuid, text, text, boolean, boolean, text)
  from public, anon;
grant execute on function seller_resolve_without_sale(uuid, uuid, uuid, text, text, boolean, boolean, text)
  to authenticated;
revoke all on function seller_purchase_resolutions(uuid) from public, anon;
grant execute on function seller_purchase_resolutions(uuid) to authenticated;
revoke all on function buyer_purchase_resolutions(uuid) from public, anon;
grant execute on function buyer_purchase_resolutions(uuid) to authenticated;
revoke all on function buyer_notify_operation() from public, anon, authenticated;
revoke all on function process_due_payment_reviews() from public, anon, authenticated;
grant execute on function process_due_payment_reviews() to service_role;
revoke all on function process_purchase_followups() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 8. Lo que toca tablas vivas, al final (convencion de la 0085)
-- -----------------------------------------------------------------------------
do $seccion8$
begin
  alter table buyer_line_resolutions
    add constraint buyer_line_resolutions_request_fk
      foreign key (request_id) references buyer_requests (id) on delete restrict,
    add constraint buyer_line_resolutions_line_fk
      foreign key (line_id) references buyer_request_lines (id) on delete restrict,
    add constraint buyer_line_resolutions_ticket_fk
      foreign key (ticket_id) references tickets (id) on delete restrict,
    add constraint buyer_line_resolutions_seller_fk
      foreign key (seller_id) references profiles (id) on delete restrict,
    add constraint buyer_line_resolutions_organization_fk
      foreign key (organization_id) references organizations (id) on delete restrict;

  -- El aviso del comprador de la devolucion pendiente.
  alter table buyer_notifications drop constraint buyer_notifications_kind_check;
  alter table buyer_notifications add constraint buyer_notifications_kind_check check (kind in (
    'purchase.confirmed',
    'purchase.partially_confirmed',
    'purchase.tickets_returned',
    'purchase.payment_not_found',
    'purchase.expired',
    'purchase.cancelled',
    'payment.registered',
    'payment.ticket_paid',
    'purchase.refund_pending'
  ));

  create trigger buyer_request_lines_guard_declared_return
    before update of status on buyer_request_lines
    for each row execute function buyer_request_lines_guard_declared_return();
end
$seccion8$;

-- =============================================================================
-- Nota de reversion
--
-- `supabase/recovery/0099_a_0098.sql` quita el disparador, las cuatro funciones
-- nuevas y la tabla de resoluciones; devuelve `buyer_notify_operation` a la 0095,
-- `process_due_payment_reviews` a la 0096 y `process_purchase_followups` a la 0097; y
-- el tipo de aviso `purchase.refund_pending` solo si no hay ninguno guardado. Una
-- boleta con la devolucion de dinero pendiente quedaria, sin la tabla, como una
-- boleta pendiente de siempre: protegida, sin pago registrado. Por eso el reverso se
-- NIEGA si hay devoluciones pendientes abiertas: primero se confirman o se venden.
-- =============================================================================
