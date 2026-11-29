-- =============================================================================
-- 0091 — Purchase & Sales Experience V2, fase P01: la experiencia del comprador
--
-- D-272 (decisiones del dueño del 2026-11-29), BR-Y46..BR-Y58. SOLO EN LOCAL,
-- detras del doble interruptor del portal del comprador (BR-Y30).
--
-- QUE AÑADE
--
--   1. La DECLARACION DE PAGO (BR-Y47..BR-Y50). El comprador dice que pago; la
--      compra pasa a «Por confirmar» y sus boletas quedan protegidas durante un
--      plazo de revision (24 horas por omision, configurable por rifa). Vencido
--      ese plazo NO se libera nada: la compra pasa a «Requiere atencion» y se le
--      recuerda al vendedor. Declarar no mueve ni un peso y no dice que un
--      mensaje se envio.
--   2. La CANCELACION por el comprador (BR-Y51), solo mientras la compra esta
--      «Pendiente de pago»: sin declaracion, sin nada asignado y con la reserva
--      vigente.
--   3. La ETAPA VISIBLE de una compra (BR-Y46): una funcion nueva,
--      `buyer_request_stage`. `buyer_request_state` y sus cuatro valores NO se
--      tocan: «Carritos» del vendedor sigue funcionando igual hasta P02.
--   4. Las lecturas de «Mis boletas»: compras en proceso, resumen y catalogos.
--   5. Las cuentas del vendedor para una compra en proceso o para abonar una
--      boleta ya confirmada, y la declaracion de ese abono (BR-Y54, BR-Y55).
--   6. LIMITES contra el abuso (BR-Y52): compras en proceso, compras en
--      revision y compras vencidas por comprador y vendedor.
--
-- COMO SE PROTEGEN LAS BOLETAS DE UN PAGO DECLARADO
--
-- «Vigente» sigue siendo `ended_at is null and expires_at > now()` en todas
-- las funciones que ya existen. Al declarar, el apartado publico de cada linea
-- pendiente pasa a `expires_at = 'infinity'`: ninguna lectura lo da por
-- vencido, el catalogo no lo publica y nadie mas lo puede pedir, sin reescribir
-- una sola de esas funciones. Lo cierra el vendedor al asignar o devolver.
-- `buyer_requests.expires_at` pasa a ser el fin del plazo de revision, que es lo
-- que las pantallas ensenan.
--
-- Va DESPUES de la 0090. Las tablas del comprador no existen en produccion
-- (D-263 a D-269 son solo locales), asi que alterarlas no espera a nadie. Lo
-- que toca tablas que SI estan vivas —`notifications`, `payment_allocations`,
-- `ticket_holds`— va al final, en un bloque, como en la 0085.
-- =============================================================================

-- =============================================================================
-- 1. Constantes
-- =============================================================================

-- El plazo para revisar un pago declarado, si la rifa no fija otro.
create function buyer_review_default_minutes()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 1440 $$;

-- Cuantas compras en proceso puede tener a la vez un comprador con un vendedor.
create function buyer_open_requests_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 10 $$;

-- Cuantas compras con el pago declarado, sin resolver, puede tener a la vez un
-- comprador con un vendedor: lo que acota las boletas protegidas sin plazo.
create function buyer_review_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 3 $$;

-- Cuantas compras de un comprador con un vendedor pueden vencer sin pago en 24
-- horas antes de que tenga que hablar con el.
create function buyer_expired_requests_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 20 $$;

-- Cuantos abonos declarados, sin resolver, puede tener un comprador con un vendedor.
create function buyer_installment_reports_limit()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 5 $$;

-- =============================================================================
-- 2. Datos
-- =============================================================================

alter table raffle_public_reservation_settings
  add column review_minutes integer,
  add constraint raffle_public_reservation_settings_review check (
    review_minutes is null or review_minutes between 60 and 10080
  );

comment on column raffle_public_reservation_settings.review_minutes is
  'BR-Y48: minutos para revisar un pago declarado. Nulo = 1.440 (24 horas).';

alter table buyer_requests
  add column payment_declared_at         timestamptz,
  add column review_due_at               timestamptz,
  add column review_overdue_notified_at  timestamptz,
  add column cancelled_at                timestamptz,
  add column cancelled_by                text,
  add constraint buyer_requests_review check (
    (payment_declared_at is null) = (review_due_at is null)
  ),
  add constraint buyer_requests_cancelled check (
    (cancelled_at is null) = (cancelled_by is null)
    and (cancelled_by is null or cancelled_by in ('buyer'))
  );

comment on column buyer_requests.payment_declared_at is
  'BR-Y47: cuando el comprador declaro que pago, la primera vez. No es un pago.';
comment on column buyer_requests.review_due_at is
  'BR-Y48: hasta cuando se espera que el vendedor revise el pago declarado. Vencido, la compra requiere atencion; nada se libera solo.';

create index buyer_requests_review_due_idx
  on buyer_requests (review_due_at)
  where payment_declared_at is not null and review_overdue_notified_at is null;

-- Cada declaracion: de una compra en proceso o de un abono de una boleta ya
-- confirmada. No lleva monto ni comprobante (BR-Y47).
create table buyer_payment_reports (
  id               uuid primary key default gen_random_uuid(),
  buyer_account_id uuid not null references buyer_accounts (id) on delete restrict,
  organization_id  uuid not null,
  seller_id        uuid not null,
  raffle_id        uuid not null,
  kind             text not null,
  request_id       uuid references buyer_requests (id) on delete restrict,
  purchase_id      uuid references buyer_purchases (id) on delete restrict,
  -- Repetir la MISMA declaracion devuelve la misma fila.
  report_key       uuid not null,
  declared_at      timestamptz not null default now(),
  -- Cuantas veces volvio a abrir WhatsApp despues: no reinicia nada ni avisa otra vez.
  reopened_count   integer not null default 0,
  last_opened_at   timestamptz,
  resolved_at      timestamptz,
  resolution       text,
  constraint buyer_payment_reports_kind check (kind in ('purchase', 'installment')),
  constraint buyer_payment_reports_target check (
    (kind = 'purchase' and request_id is not null and purchase_id is null)
    or (kind = 'installment' and purchase_id is not null and request_id is null)
  ),
  constraint buyer_payment_reports_resolved check ((resolved_at is null) = (resolution is null)),
  constraint buyer_payment_reports_resolution check (
    resolution is null or resolution in ('attended', 'payment_registered', 'purchase_ended')
  ),
  constraint buyer_payment_reports_key unique (buyer_account_id, report_key)
);

create unique index buyer_payment_reports_one_per_request
  on buyer_payment_reports (request_id) where kind = 'purchase';
create unique index buyer_payment_reports_one_open_per_purchase
  on buyer_payment_reports (purchase_id) where kind = 'installment' and resolved_at is null;
create index buyer_payment_reports_seller_open_idx
  on buyer_payment_reports (seller_id, buyer_account_id) where resolved_at is null;

comment on table buyer_payment_reports is
  'D-272, BR-Y47..BR-Y55: lo que el comprador DECLARO haber pagado, de una compra en proceso o de un abono. No registra dinero: el dinero lo confirma el vendedor.';

alter table buyer_payment_reports enable row level security;
alter table buyer_payment_reports force row level security;
revoke all on buyer_payment_reports from public, anon, authenticated, service_role;
grant select on buyer_payment_reports to service_role;

-- =============================================================================
-- 3. La etapa visible de una compra (BR-Y46)
--
-- DERIVADA, como el estado de la solicitud: nunca se guarda.
--   confirmed         todo atendido y alguna boleta asignada
--   cancelled         todo atendido y ninguna asignada (la cancelo el comprador
--                     o el vendedor devolvio todas)
--   attention         quedan pendientes, hay pago declarado y vencio el plazo
--                     de revision
--   reported          quedan pendientes y hay pago declarado
--   awaiting_payment  quedan pendientes, sin pago declarado, con la reserva vigente
--   expired           quedan pendientes, sin pago declarado y la reserva termino
-- =============================================================================
create function buyer_request_stage(
  p_line_count          integer,
  p_assigned_count      integer,
  p_returned_count      integer,
  p_expires_at          timestamptz,
  p_payment_declared_at timestamptz,
  p_review_due_at       timestamptz
)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select case
    when p_assigned_count + p_returned_count >= p_line_count then
      case when p_assigned_count > 0 then 'confirmed' else 'cancelled' end
    when p_payment_declared_at is not null then
      case when p_review_due_at <= now() then 'attention' else 'reported' end
    when p_expires_at > now() then 'awaiting_payment'
    else 'expired'
  end
$$;

-- El plazo de revision de una rifa: el suyo o el predeterminado.
create function buyer_review_minutes_for(p_raffle_id uuid)
returns integer
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(
    (select s.review_minutes from raffle_public_reservation_settings s where s.raffle_id = p_raffle_id),
    buyer_review_default_minutes()
  )
$$;

-- =============================================================================
-- 4. Limites al iniciar una compra (BR-Y52)
--
-- En un disparador y no dentro de `buyer_submit_cart`: asi valen para cualquier
-- camino que cree una solicitud, y la funcion de la 0085 no se reescribe. El
-- mensaje dice que pasa y como seguir.
-- =============================================================================
create function buyer_requests_guard_limits()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_open    integer;
  v_expired integer;
begin
  select count(*) filter (
           where buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                                     r.payment_declared_at, r.review_due_at)
                 in ('awaiting_payment', 'reported', 'attention')),
         count(*) filter (
           where r.payment_declared_at is null
             and r.assigned_count = 0
             and r.cancelled_at is null
             and r.assigned_count + r.returned_count < r.line_count
             and r.expires_at <= now()
             and r.expires_at > now() - interval '24 hours')
    into v_open, v_expired
    from buyer_requests r
   where r.buyer_account_id = new.buyer_account_id
     and r.seller_id = new.seller_id
     and r.organization_id = new.organization_id;

  if v_open >= buyer_open_requests_limit() then
    raise exception 'Ya tienes % compras en proceso con este vendedor. Termina o cancela alguna antes de iniciar otra.',
      v_open;
  end if;
  if v_expired >= buyer_expired_requests_limit() then
    raise exception 'Varias de tus compras con este vendedor vencieron sin pago hoy. Escríbele para continuar.';
  end if;
  return new;
end;
$$;

create trigger buyer_requests_guard_limits
  before insert on buyer_requests
  for each row execute function buyer_requests_guard_limits();

-- =============================================================================
-- 5. Declarar el pago de una compra (BR-Y47..BR-Y50)
--
-- UNA transaccion, con la solicitud bloqueada (el mismo cerrojo que toma el
-- vendedor al atenderla y el comprador al cancelarla):
--   * la compra es del comprador de la sesion y le quedan boletas pendientes;
--   * si ya se habia declarado, no cambia NADA mas que el contador de
--     reaperturas: ni el plazo, ni los apartados, ni un aviso nuevo;
--   * la reserva sigue vigente y TODAS las boletas pendientes siguen apartadas
--     para esta compra; si no, responde `expired` y no protege nada: una boleta
--     que ya volvio al catalogo —o que ya es de otro— no se recupera;
--   * los apartados dejan de vencer y la solicitud pasa al plazo de revision;
--   * se avisa al vendedor una vez.
-- =============================================================================
create function buyer_notify_payment_report(p_request_id uuid, p_kind text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_request      buyer_requests%rowtype;
  v_raffle_name  text;
  v_notification uuid;
begin
  select * into v_request from buyer_requests r where r.id = p_request_id;
  select r.name into v_raffle_name from raffles r where r.id = v_request.raffle_id;

  insert into notifications (
    organization_id, recipient_profile_id, actor_profile_id,
    kind, entity_type, entity_id, data
  ) values (
    v_request.organization_id, v_request.seller_id, null,
    p_kind, 'buyer_request', v_request.id,
    jsonb_build_object(
      'reference', v_request.reference,
      'pending_count', v_request.line_count - v_request.assigned_count - v_request.returned_count,
      'raffle_name', v_raffle_name,
      'buyer_first_name', split_part(v_request.buyer_name, ' ', 1)
    )
  )
  on conflict do nothing
  returning id into v_notification;

  -- Solo el pago declarado y su recordatorio llegan al telefono; la cancelacion
  -- se queda en la campana.
  if v_notification is not null
     and p_kind in ('buyer_request.payment_reported', 'buyer_request.review_overdue')
     and exists (
       select 1 from push_subscriptions s
        where s.profile_id = v_request.seller_id and s.revoked_at is null
     ) then
    insert into push_outbox (notification_id, payload)
    values (v_notification, jsonb_build_object('kind', p_kind, 'entity_id', v_request.id));
  end if;
end;
$$;

create function buyer_declare_payment(p_request_id uuid, p_report_key uuid)
returns table (
  outcome             text,
  payment_declared_at timestamptz,
  review_due_at       timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer   buyer_accounts%rowtype := require_buyer();
  v_request buyer_requests%rowtype;
  v_now     timestamptz := now();
  v_pending integer;
  v_live    integer;
  v_review  integer;
  v_minutes integer;
  v_due     timestamptz;
begin
  if p_report_key is null then
    raise exception 'Falta el identificador de la declaración.';
  end if;

  select * into v_request
    from buyer_requests r
   where r.id = p_request_id
     and r.buyer_account_id = v_buyer.id
     for update;
  if not found then
    return query select 'not_found'::text, null::timestamptz, null::timestamptz;
    return;
  end if;

  v_pending := v_request.line_count - v_request.assigned_count - v_request.returned_count;
  if v_pending <= 0 then
    return query select 'closed'::text, v_request.payment_declared_at, v_request.review_due_at;
    return;
  end if;

  -- Ya declarada: volver a abrir WhatsApp no reinicia el plazo ni avisa otra vez.
  if v_request.payment_declared_at is not null then
    update buyer_payment_reports p
       set reopened_count = p.reopened_count + 1, last_opened_at = v_now
     where p.request_id = v_request.id and p.kind = 'purchase';
    return query select 'already_declared'::text, v_request.payment_declared_at, v_request.review_due_at;
    return;
  end if;

  if v_request.expires_at <= v_now then
    return query select 'expired'::text, null::timestamptz, null::timestamptz;
    return;
  end if;

  -- Los apartados de las lineas pendientes, bloqueados en el orden de siempre.
  perform 1
     from buyer_request_lines l
     join ticket_holds h on h.id = l.hold_id
    where l.request_id = v_request.id and l.status = 'pending'
    order by l.ticket_id
      for update of h;

  select count(*) into v_live
    from buyer_request_lines l
    join ticket_holds h on h.id = l.hold_id
   where l.request_id = v_request.id and l.status = 'pending'
     and h.kind = 'public' and h.ended_at is null and h.expires_at > v_now;
  if v_live <> v_pending then
    return query select 'expired'::text, null::timestamptz, null::timestamptz;
    return;
  end if;

  select count(*) into v_review
    from buyer_requests r
   where r.buyer_account_id = v_buyer.id
     and r.seller_id = v_request.seller_id
     and r.organization_id = v_request.organization_id
     and r.payment_declared_at is not null
     and r.assigned_count + r.returned_count < r.line_count;
  if v_review >= buyer_review_limit() then
    return query select 'limit'::text, null::timestamptz, null::timestamptz;
    return;
  end if;

  v_minutes := buyer_review_minutes_for(v_request.raffle_id);
  v_due := v_now + make_interval(mins => v_minutes);

  insert into buyer_payment_reports (
    buyer_account_id, organization_id, seller_id, raffle_id, kind, request_id, report_key,
    declared_at
  ) values (
    v_buyer.id, v_request.organization_id, v_request.seller_id, v_request.raffle_id,
    'purchase', v_request.id, p_report_key, v_now
  );

  update ticket_holds h
     set expires_at = 'infinity'
    from buyer_request_lines l
   where l.request_id = v_request.id and l.status = 'pending'
     and h.id = l.hold_id and h.ended_at is null;

  update buyer_requests r
     set payment_declared_at = v_now, review_due_at = v_due, expires_at = v_due
   where r.id = v_request.id;

  perform buyer_notify_payment_report(v_request.id, 'buyer_request.payment_reported');
  perform buyer_write_event(v_buyer.id, 'payment_declare', null,
    jsonb_build_object('request_id', v_request.id, 'reference', v_request.reference,
                       'pending_count', v_pending, 'review_due_at', v_due));
  perform buyer_write_audit(v_request.organization_id, 'buyer_request.payment_declare',
    'buyer_request', v_request.id,
    jsonb_build_object('buyer_account_id', v_buyer.id, 'reference', v_request.reference,
                       'pending_count', v_pending, 'review_minutes', v_minutes));

  return query select 'declared'::text, v_now, v_due;
end;
$$;

-- =============================================================================
-- 6. Cancelar una compra (BR-Y51)
--
-- Solo «Pendiente de pago»: nada asignado, sin pago declarado y con la reserva
-- vigente. El estado se decide AQUI, con la solicitud bloqueada: cancelar
-- compite con declarar, con el vencimiento y con la confirmacion del vendedor,
-- y gana el primero que toma el cerrojo. Las boletas vuelven al catalogo.
-- =============================================================================
create function buyer_cancel_request(p_request_id uuid)
returns table (outcome text, released_count integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer     buyer_accounts%rowtype := require_buyer();
  v_request   buyer_requests%rowtype;
  v_now       timestamptz := now();
  v_pending   integer;
  v_operation uuid := gen_random_uuid();
begin
  select * into v_request
    from buyer_requests r
   where r.id = p_request_id
     and r.buyer_account_id = v_buyer.id
     for update;
  if not found then
    return query select 'not_found'::text, 0;
    return;
  end if;

  if v_request.cancelled_at is not null then
    return query select 'already_cancelled'::text, 0;
    return;
  end if;

  v_pending := v_request.line_count - v_request.assigned_count - v_request.returned_count;
  if v_pending <= 0 then
    return query select 'closed'::text, 0;
    return;
  end if;
  if v_request.payment_declared_at is not null then
    return query select 'declared'::text, 0;
    return;
  end if;
  if v_request.assigned_count > 0 then
    return query select 'has_assigned'::text, 0;
    return;
  end if;
  if v_request.expires_at <= v_now then
    return query select 'expired'::text, 0;
    return;
  end if;

  perform 1
     from buyer_request_lines l
     join ticket_holds h on h.id = l.hold_id
    where l.request_id = v_request.id and l.status = 'pending'
    order by l.ticket_id
      for update of h;

  update ticket_holds h
     set ended_at = least(v_now, h.expires_at),
         end_reason = case when h.expires_at <= v_now then 'expired' else 'returned' end
    from buyer_request_lines l
   where l.request_id = v_request.id and l.status = 'pending'
     and h.id = l.hold_id and h.ended_at is null;

  update buyer_request_lines l
     set status = 'returned', resolved_at = v_now, operation_id = v_operation
   where l.request_id = v_request.id and l.status = 'pending';

  update buyer_requests r
     set returned_count = r.returned_count + v_pending,
         cancelled_at = v_now,
         cancelled_by = 'buyer',
         last_operation_at = v_now
   where r.id = v_request.id;

  perform buyer_notify_payment_report(v_request.id, 'buyer_request.cancelled');
  perform buyer_write_event(v_buyer.id, 'request_cancel', null,
    jsonb_build_object('request_id', v_request.id, 'reference', v_request.reference,
                       'released_count', v_pending));
  perform buyer_write_audit(v_request.organization_id, 'buyer_request.cancel',
    'buyer_request', v_request.id,
    jsonb_build_object('buyer_account_id', v_buyer.id, 'reference', v_request.reference,
                       'released_count', v_pending));

  return query select 'cancelled'::text, v_pending;
end;
$$;

-- Cuando a una compra no le queda ninguna boleta pendiente, su declaracion
-- queda resuelta: el vendedor ya dijo que hizo con cada una.
create function buyer_request_lines_resolve_report()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.status <> 'pending' and old.status = 'pending'
     and not exists (
       select 1 from buyer_request_lines l
        where l.request_id = new.request_id and l.status = 'pending'
     ) then
    update buyer_payment_reports p
       set resolved_at = now(), resolution = 'attended'
     where p.request_id = new.request_id and p.kind = 'purchase' and p.resolved_at is null;
  end if;
  return null;
end;
$$;

create trigger buyer_request_lines_resolve_report
  after update of status on buyer_request_lines
  for each row execute function buyer_request_lines_resolve_report();

-- =============================================================================
-- 7. Lo que lee «Mis boletas»
-- =============================================================================

-- 7.1 Las compras en proceso, y las que se cerraron sin boletas en los ultimos
-- siete dias —vencidas o canceladas—, para que el comprador sepa que paso y
-- pueda volver a intentarlo.
create function buyer_purchases_in_process()
returns table (
  request_id          uuid,
  reference           text,
  seller_id           uuid,
  seller_name         text,
  seller_alias        text,
  organization_name   text,
  raffle_id           uuid,
  raffle_name         text,
  ticket_price        bigint,
  line_count          integer,
  pending_count       integer,
  assigned_count      integer,
  stage               text,
  submitted_at        timestamptz,
  expires_at          timestamptz,
  payment_declared_at timestamptz,
  review_due_at       timestamptz,
  cancelled_by        text,
  closed_at           timestamptz,
  server_now          timestamptz
)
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
  with mine as (
    select r.*,
           buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                               r.payment_declared_at, r.review_due_at) as stage_now
      from buyer_requests r
     where r.buyer_account_id = v_buyer.id
  ), shown as (
    select m.*,
           case m.stage_now
             when 'expired' then m.expires_at
             when 'cancelled' then coalesce(m.cancelled_at, m.last_operation_at, m.updated_at)
           end as closed_moment
      from mine m
     where m.stage_now in ('awaiting_payment', 'reported', 'attention')
        or (m.stage_now = 'expired' and m.expires_at > now() - interval '7 days')
        or (m.stage_now = 'cancelled'
            and coalesce(m.cancelled_at, m.last_operation_at, m.updated_at) > now() - interval '7 days')
  )
  select s.id, s.reference, s.seller_id, sp.full_name, sp.alias, o.name, s.raffle_id, ra.name,
         ra.ticket_price, s.line_count,
         s.line_count - s.assigned_count - s.returned_count,
         s.assigned_count, s.stage_now, s.submitted_at, s.expires_at,
         s.payment_declared_at, s.review_due_at, s.cancelled_by, s.closed_moment, now()
    from shown s
    join profiles sp on sp.id = s.seller_id
    join organizations o on o.id = s.organization_id
    join raffles ra on ra.id = s.raffle_id
   order by case s.stage_now
              when 'attention' then 0
              when 'awaiting_payment' then 1
              when 'reported' then 2
              else 3
            end,
            s.submitted_at desc, s.id desc
   limit 50;
end;
$$;

-- 7.2 El resumen: cuantas boletas confirmadas tiene y cuanto debe por ellas.
create function buyer_tickets_summary()
returns table (confirmed_count bigint, pending_amount bigint)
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
  select count(*), coalesce(sum(greatest(t.sale_price - t.paid_amount, 0)), 0)::bigint
    from buyer_purchases p
    join tickets t on t.id = p.ticket_id
   where p.buyer_account_id = v_buyer.id
     and p.ended_at is null;
end;
$$;

-- 7.3 Lo que la pantalla de una compra necesita ademas de `buyer_request_detail`:
-- su etapa y lo que el comprador puede hacer AHORA, decidido en la base.
create function buyer_purchase_progress(p_request_id uuid)
returns table (
  stage               text,
  pending_count       integer,
  pending_value       bigint,
  payment_declared_at timestamptz,
  review_due_at       timestamptz,
  cancelled_by        text,
  can_declare         boolean,
  can_cancel          boolean,
  catalog_open        boolean,
  server_now          timestamptz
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
  v_stage   text;
  v_pending integer;
  v_price   bigint;
begin
  select * into v_request
    from buyer_requests r
   where r.id = p_request_id and r.buyer_account_id = v_buyer.id;
  if not found then
    return;
  end if;

  v_stage := buyer_request_stage(v_request.line_count, v_request.assigned_count,
                                 v_request.returned_count, v_request.expires_at,
                                 v_request.payment_declared_at, v_request.review_due_at);
  v_pending := v_request.line_count - v_request.assigned_count - v_request.returned_count;
  select r.ticket_price into v_price from raffles r where r.id = v_request.raffle_id;

  return query
  select v_stage, v_pending, v_pending * v_price,
         v_request.payment_declared_at, v_request.review_due_at, v_request.cancelled_by,
         v_stage = 'awaiting_payment',
         v_stage = 'awaiting_payment' and v_request.assigned_count = 0,
         buyer_catalog_open(v_request.organization_id, v_request.seller_id, v_request.raffle_id),
         now();
end;
$$;

-- 7.4 Los catalogos donde el comprador puede volver a comprar: los de los
-- vendedores con los que ya tiene carritos, compras o boletas, si siguen
-- publicados. No existe un catalogo general (BR-K): cada uno es de un vendedor.
create function buyer_catalogs()
returns table (
  seller_id         uuid,
  seller_name       text,
  seller_alias      text,
  organization_name text,
  raffle_name       text,
  catalog_slug      text
)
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
  with known as (
    select c.seller_id, c.organization_id from buyer_carts c where c.buyer_account_id = v_buyer.id
    union
    select r.seller_id, r.organization_id from buyer_requests r where r.buyer_account_id = v_buyer.id
    union
    select p.seller_id, p.organization_id from buyer_purchases p where p.buyer_account_id = v_buyer.id
  )
  select m.profile_id, sp.full_name, sp.alias, o.name, ra.name, m.public_slug
    from known k
    join memberships m on m.profile_id = k.seller_id and m.organization_id = k.organization_id
    join profiles sp on sp.id = m.profile_id
    join organizations o on o.id = m.organization_id
    join raffles ra on ra.id = m.public_raffle_id
   where buyer_catalog_open(m.organization_id, m.profile_id, m.public_raffle_id)
   order by sp.full_name, m.profile_id;
end;
$$;

-- =============================================================================
-- 8. Las cuentas del vendedor para pagar (BR-Y54)
--
-- Por la compra en proceso —mientras le queden boletas pendientes y no haya
-- vencido— o por una boleta confirmada con saldo. Siempre del vendedor de ESA
-- compra, resuelto aqui; nunca de un identificador que mande el navegador.
-- Las mismas columnas y el mismo silencio que la 0088: sin `id` ni etiqueta
-- privada, y cero filas para lo ajeno, lo cerrado o un vendedor que ya no vende.
-- =============================================================================
create function buyer_payable_accounts(p_request_id uuid default null, p_purchase_id uuid default null)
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
  v_buyer  buyer_accounts%rowtype := require_buyer();
  v_org    uuid;
  v_seller uuid;
  v_raffle uuid;
begin
  if (p_request_id is null) = (p_purchase_id is null) then
    return;
  end if;

  if p_request_id is not null then
    select r.organization_id, r.seller_id, r.raffle_id
      into v_org, v_seller, v_raffle
      from buyer_requests r
     where r.id = p_request_id
       and r.buyer_account_id = v_buyer.id
       and buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                               r.payment_declared_at, r.review_due_at)
           in ('awaiting_payment', 'reported', 'attention');
  else
    select p.organization_id, p.seller_id, p.raffle_id
      into v_org, v_seller, v_raffle
      from buyer_purchases p
      join tickets t on t.id = p.ticket_id
     where p.id = p_purchase_id
       and p.buyer_account_id = v_buyer.id
       and p.ended_at is null
       and t.paid_amount < t.sale_price;
  end if;

  if v_seller is null or not buyer_catalog_open(v_org, v_seller, v_raffle) then
    return;
  end if;

  return query
  select a.sort_order, a.kind, a.holder_name, a.phone, a.bank_name, a.account_type,
         a.account_number, a.identifier
    from seller_payment_accounts a
   where a.seller_id = v_seller
     and a.organization_id = v_org
     and a.archived_at is null
   order by a.sort_order;
end;
$$;

-- =============================================================================
-- 9. Declarar un abono de una boleta confirmada (BR-Y55)
--
-- Una declaracion abierta por boleta: repetirla no avisa otra vez. La cierra el
-- siguiente abono que el vendedor registre en esa boleta, o que la venta deje
-- de ser del comprador. No cambia el saldo.
-- =============================================================================
create function buyer_declare_installment(p_purchase_id uuid, p_report_key uuid)
returns table (outcome text, declared_at timestamptz)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer        buyer_accounts%rowtype := require_buyer();
  v_purchase     buyer_purchases%rowtype;
  v_ticket       tickets%rowtype;
  v_report       buyer_payment_reports%rowtype;
  v_open         integer;
  v_now          timestamptz := now();
  v_raffle_name  text;
  v_notification uuid;
begin
  if p_report_key is null then
    raise exception 'Falta el identificador de la declaración.';
  end if;

  select * into v_purchase
    from buyer_purchases p
   where p.id = p_purchase_id and p.buyer_account_id = v_buyer.id
     for update;
  if not found or v_purchase.ended_at is not null then
    return query select 'not_found'::text, null::timestamptz;
    return;
  end if;

  select * into v_ticket from tickets t where t.id = v_purchase.ticket_id;
  if v_ticket.paid_amount >= v_ticket.sale_price then
    return query select 'paid'::text, null::timestamptz;
    return;
  end if;

  select * into v_report
    from buyer_payment_reports p
   where p.purchase_id = v_purchase.id and p.kind = 'installment' and p.resolved_at is null;
  if found then
    update buyer_payment_reports p
       set reopened_count = p.reopened_count + 1, last_opened_at = v_now
     where p.id = v_report.id;
    return query select 'already_declared'::text, v_report.declared_at;
    return;
  end if;

  select count(*) into v_open
    from buyer_payment_reports p
   where p.buyer_account_id = v_buyer.id
     and p.seller_id = v_purchase.seller_id
     and p.kind = 'installment'
     and p.resolved_at is null;
  if v_open >= buyer_installment_reports_limit() then
    return query select 'limit'::text, null::timestamptz;
    return;
  end if;

  insert into buyer_payment_reports (
    buyer_account_id, organization_id, seller_id, raffle_id, kind, purchase_id, report_key,
    declared_at
  ) values (
    v_buyer.id, v_purchase.organization_id, v_purchase.seller_id, v_purchase.raffle_id,
    'installment', v_purchase.id, p_report_key, v_now
  )
  returning * into v_report;

  select r.name into v_raffle_name from raffles r where r.id = v_purchase.raffle_id;

  insert into notifications (
    organization_id, recipient_profile_id, actor_profile_id,
    kind, entity_type, entity_id, data
  ) values (
    v_purchase.organization_id, v_purchase.seller_id, null,
    'buyer_purchase.payment_reported', 'ticket', v_purchase.ticket_id,
    jsonb_build_object(
      'report_id', v_report.id,
      'raffle_name', v_raffle_name,
      'ticket_label', buyer_ticket_numbers_label(v_ticket.daily_number, v_ticket.weekly_number)
    )
  )
  returning id into v_notification;

  if exists (
    select 1 from push_subscriptions s
     where s.profile_id = v_purchase.seller_id and s.revoked_at is null
  ) then
    insert into push_outbox (notification_id, payload)
    values (v_notification,
            jsonb_build_object('kind', 'buyer_purchase.payment_reported',
                               'entity_id', v_purchase.ticket_id));
  end if;

  perform buyer_write_event(v_buyer.id, 'installment_declare', null,
    jsonb_build_object('purchase_id', v_purchase.id, 'ticket_id', v_purchase.ticket_id));
  perform buyer_write_audit(v_purchase.organization_id, 'buyer_purchase.payment_declare',
    'ticket', v_purchase.ticket_id,
    jsonb_build_object('buyer_account_id', v_buyer.id, 'purchase_id', v_purchase.id));

  return query select 'declared'::text, v_now;
end;
$$;

-- Si una boleta confirmada tiene un abono declarado sin resolver, y desde cuando.
create function buyer_purchase_report(p_purchase_id uuid)
returns table (declared_at timestamptz)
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
  select p.declared_at
    from buyer_payment_reports p
   where p.purchase_id = p_purchase_id
     and p.buyer_account_id = v_buyer.id
     and p.kind = 'installment'
     and p.resolved_at is null;
end;
$$;

-- Un abono registrado en la boleta resuelve la declaracion abierta.
create function payment_allocations_resolve_installment_report()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update buyer_payment_reports p
     set resolved_at = now(), resolution = 'payment_registered'
    from buyer_purchases b
   where b.id = p.purchase_id
     and b.ticket_id = new.ticket_id
     and p.kind = 'installment'
     and p.resolved_at is null;
  return null;
end;
$$;

-- Si la venta deja de ser del comprador, su declaracion ya no espera nada.
create function buyer_purchases_close_reports()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.ended_at is not null and old.ended_at is null then
    update buyer_payment_reports p
       set resolved_at = now(), resolution = 'purchase_ended'
     where p.purchase_id = new.id and p.kind = 'installment' and p.resolved_at is null;
  end if;
  return null;
end;
$$;

create trigger buyer_purchases_close_reports
  after update of ended_at on buyer_purchases
  for each row execute function buyer_purchases_close_reports();

-- =============================================================================
-- 10. El plazo de revision vencido (BR-Y49)
--
-- Nada se libera. La compra pasa a «Requiere atencion» sola —la etapa se
-- deriva— y esta funcion le recuerda al vendedor UNA vez. La llama el cron cada
-- cinco minutos; llamarla de mas no hace nada.
-- =============================================================================
create function process_due_payment_reviews()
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
    select r.id
      from buyer_requests r
     where r.payment_declared_at is not null
       and r.review_overdue_notified_at is null
       and r.review_due_at <= now()
       and r.assigned_count + r.returned_count < r.line_count
     order by r.review_due_at
     limit 200
       for update skip locked
  loop
    perform buyer_notify_payment_report(v_request.id, 'buyer_request.review_overdue');
    update buyer_requests r set review_overdue_notified_at = now() where r.id = v_request.id;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- =============================================================================
-- 11. El plazo de revision de una rifa: lo cambia quien cambia la reserva
-- =============================================================================
create function raffle_payment_review_minutes_for(p_raffle_id uuid)
returns table (raffle_id uuid, review_minutes integer, is_default boolean, can_manage boolean)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select r.id, buyer_review_minutes_for(r.id),
         not exists (select 1 from raffle_public_reservation_settings s
                      where s.raffle_id = r.id and s.review_minutes is not null),
         has_org_capability(r.organization_id, 'raffles.holds.manage')
    from raffles r
   where r.id = p_raffle_id
     and has_org_role(r.organization_id, array['owner', 'admin']::app_role[])
$$;

create function set_raffle_payment_review_minutes(p_raffle_id uuid, p_review_minutes integer)
returns table (raffle_id uuid, review_minutes integer, is_default boolean, can_manage boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid    uuid := require_auth();
  v_raffle raffles%rowtype;
  v_old    integer;
begin
  select * into v_raffle from raffles r where r.id = p_raffle_id;
  if not found or not has_org_role(v_raffle.organization_id, array['owner', 'admin']::app_role[]) then
    raise exception 'La rifa no existe o no tienes acceso a ella.';
  end if;
  if not has_org_capability(v_raffle.organization_id, 'raffles.holds.manage') then
    raise exception 'No tienes permiso para cambiar la reserva del catálogo de esta rifa.'
      using errcode = 'insufficient_privilege';
  end if;
  if p_review_minutes is null or p_review_minutes not between 60 and 10080 then
    raise exception 'El plazo para revisar un pago debe estar entre 1 hora y 7 días.';
  end if;

  v_old := buyer_review_minutes_for(p_raffle_id);

  insert into raffle_public_reservation_settings as s (
    raffle_id, organization_id, duration_minutes, review_minutes, updated_by, updated_at
  ) values (
    p_raffle_id, v_raffle.organization_id,
    (select p.duration_minutes from buyer_reservation_policy(p_raffle_id) p),
    p_review_minutes, v_uid, now()
  )
  on conflict on constraint raffle_public_reservation_settings_pkey do update
     set review_minutes = excluded.review_minutes,
         updated_by     = excluded.updated_by,
         updated_at     = excluded.updated_at;

  perform write_audit_log(
    v_raffle.organization_id, 'raffle.payment_review_minutes', 'raffle', p_raffle_id,
    jsonb_build_object('review_minutes', v_old),
    jsonb_build_object('review_minutes', p_review_minutes)
  );

  return query select * from raffle_payment_review_minutes_for(p_raffle_id);
end;
$$;

-- =============================================================================
-- 12. Lo que ya existia y tiene que seguir diciendo la verdad
--
-- `seller_ticket_reservations` le dice al vendedor hasta cuando esta reservada
-- una boleta. Con el pago declarado el apartado ya no vence: lo que se ensena
-- es el fin del plazo de revision de la compra, nunca «infinity».
-- =============================================================================
create or replace function seller_ticket_reservations(p_ticket_ids uuid[])
returns table (ticket_id uuid, request_id uuid, reference text, expires_at timestamptz)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select t.id, r.id, r.reference,
         case when h.expires_at = 'infinity' then r.expires_at else h.expires_at end
    from tickets t
    join buyer_request_lines l on l.ticket_id = t.id and l.status = 'pending'
    join ticket_holds h on h.id = l.hold_id and h.ended_at is null and h.expires_at > now()
    join buyer_requests r on r.id = l.request_id
   where t.id = any (coalesce(p_ticket_ids, array[]::uuid[]))
     and t.seller_id = auth.uid()
     and r.seller_id = auth.uid()
$$;

-- =============================================================================
-- 13. Privilegios
-- =============================================================================
revoke execute on function buyer_review_default_minutes() from public, anon, authenticated, service_role;
revoke execute on function buyer_open_requests_limit() from public, anon, authenticated, service_role;
revoke execute on function buyer_review_limit() from public, anon, authenticated, service_role;
revoke execute on function buyer_expired_requests_limit() from public, anon, authenticated, service_role;
revoke execute on function buyer_installment_reports_limit() from public, anon, authenticated, service_role;
revoke execute on function buyer_request_stage(integer, integer, integer, timestamptz, timestamptz, timestamptz) from public, anon, authenticated, service_role;
revoke execute on function buyer_review_minutes_for(uuid) from public, anon, authenticated, service_role;
revoke execute on function buyer_requests_guard_limits() from public, anon, authenticated, service_role;
revoke execute on function buyer_notify_payment_report(uuid, text) from public, anon, authenticated, service_role;
revoke execute on function buyer_request_lines_resolve_report() from public, anon, authenticated, service_role;
revoke execute on function payment_allocations_resolve_installment_report() from public, anon, authenticated, service_role;
revoke execute on function buyer_purchases_close_reports() from public, anon, authenticated, service_role;

revoke execute on function buyer_declare_payment(uuid, uuid) from public, anon;
grant execute on function buyer_declare_payment(uuid, uuid) to authenticated;
revoke execute on function buyer_cancel_request(uuid) from public, anon;
grant execute on function buyer_cancel_request(uuid) to authenticated;
revoke execute on function buyer_purchases_in_process() from public, anon;
grant execute on function buyer_purchases_in_process() to authenticated;
revoke execute on function buyer_tickets_summary() from public, anon;
grant execute on function buyer_tickets_summary() to authenticated;
revoke execute on function buyer_purchase_progress(uuid) from public, anon;
grant execute on function buyer_purchase_progress(uuid) to authenticated;
revoke execute on function buyer_catalogs() from public, anon;
grant execute on function buyer_catalogs() to authenticated;
revoke execute on function buyer_payable_accounts(uuid, uuid) from public, anon;
grant execute on function buyer_payable_accounts(uuid, uuid) to authenticated;
revoke execute on function buyer_declare_installment(uuid, uuid) from public, anon;
grant execute on function buyer_declare_installment(uuid, uuid) to authenticated;
revoke execute on function buyer_purchase_report(uuid) from public, anon;
grant execute on function buyer_purchase_report(uuid) to authenticated;

-- Solo el cron (que corre como dueño de la base) y el servidor.
revoke execute on function process_due_payment_reviews() from public, anon, authenticated;
grant execute on function process_due_payment_reviews() to service_role;

revoke execute on function raffle_payment_review_minutes_for(uuid) from public, anon;
grant execute on function raffle_payment_review_minutes_for(uuid) to authenticated;
revoke execute on function set_raffle_payment_review_minutes(uuid, integer) from public, anon;
grant execute on function set_raffle_payment_review_minutes(uuid, integer) to authenticated;

-- `create or replace` conserva los privilegios de `seller_ticket_reservations`.

-- =============================================================================
-- 14. Lo que toca tablas vivas, al final y en un solo bloque
-- =============================================================================
do $seccion14$
begin
  -- 14.1 Los avisos nuevos del vendedor ------------------------------------------
  alter table notifications drop constraint notifications_kind_check;
  alter table notifications
    add constraint notifications_kind_check
    check (kind in (
      'team.member_added',
      'team.sale',
      'lottery.result',
      'lottery.schedule_change',
      'payment_reminder.due',
      'raffle_prize.changed',
      'raffle.dates_changed',
      'buyer_request.submitted',
      'buyer_request.payment_reported',
      'buyer_request.review_overdue',
      'buyer_request.cancelled',
      'buyer_purchase.payment_reported'
    ));

  comment on constraint notifications_kind_check on notifications is
    'Kinds de equipo (0023), de loteria (0037), de recordatorio de pago (0052), de premios (0058), de fechas de una rifa (0064), de solicitudes del catalogo (0085) y de pagos declarados, revision vencida y cancelacion (0091). El texto no vive aqui (I-030).';

  -- Uno por compra y por tipo: repetir no avisa dos veces.
  create unique index notifications_buyer_payment_reported_once
    on notifications (recipient_profile_id, entity_id)
    where kind = 'buyer_request.payment_reported';
  create unique index notifications_buyer_review_overdue_once
    on notifications (recipient_profile_id, entity_id)
    where kind = 'buyer_request.review_overdue';
  create unique index notifications_buyer_request_cancelled_once
    on notifications (recipient_profile_id, entity_id)
    where kind = 'buyer_request.cancelled';

  -- 14.2 Un abono registrado resuelve el abono declarado ---------------------------
  create trigger payment_allocations_resolve_installment_report
    after insert on payment_allocations
    for each row execute function payment_allocations_resolve_installment_report();
end
$seccion14$;

-- 14.3 El recordatorio del plazo vencido. `cron.schedule` REEMPLAZA el job del
-- mismo nombre: volver a aplicar no duplica nada (patron de la 0052).
select cron.schedule(
  'buyer-payment-reviews-due',
  '*/5 * * * *',
  $cron$select public.process_due_payment_reviews()$cron$
);

-- =============================================================================
-- Nota de reversion
--
-- `supabase/recovery/0091_a_0090.sql` deshace esta migracion: quita el cron, los
-- disparadores, las funciones, la tabla y las columnas, y devuelve a su plazo
-- original los apartados que quedaron sin vencimiento (los cierra como
-- vencidos). Solo tiene sentido en local: lo declarado se pierde.
-- =============================================================================
