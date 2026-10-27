-- =============================================================================
-- 0085 — Portal del comprador: su cuenta, los carritos del catalogo publico,
--        las solicitudes con reserva y su gestion por el vendedor
--        (D-263, D-264; reglas BR-Y01..BR-Y30)
--
-- SOLO EN LOCAL Y APAGADO POR OMISION. Todo lo de esta migracion queda detras de
-- la bandera `buyer_portal` de `app_feature_flags`, que nace en `false`: con ella
-- apagada ninguna funcion del comprador ni de los carritos hace nada, aunque se
-- la llame por la API. La enciende la siembra local (`npm run seed:local`) y las
-- pruebas. Producción no la tiene encendida, y encenderla no esta autorizado:
-- sigue pendiente validar la reserva de 15 minutos y el registro con las reglas
-- del canal de venta por internet (D-263).
--
-- UNA CUENTA DE COMPRADOR NO ES UNA PERSONA INTERNA. La identidad de acceso es
-- el usuario de Supabase Auth (correo y contraseña); la del comprador, una fila
-- de `buyer_accounts`. Un comprador no tiene membresia, ni rol, ni perfil
-- interno: registrarse nunca concede acceso a una organizacion. Una persona que
-- ya tiene acceso interno puede activar ademas su cuenta de comprador con la
-- misma identidad (`buyer_activate_account`).
--
-- LA CARTERA SIGUE SIENDO DEL VENDEDOR. Cada vendedor conserva sus clientes
-- privados; el comprador se vincula con ellos de forma explicita
-- (`buyer_client_links`) y ve solo las ventas que le corresponden
-- (`buyer_purchases`). Ningun vendedor ve lo de otro, el personal no ve nada de
-- esto y las notas internas no salen nunca.
--
-- UNA SOLA DISPONIBILIDAD (BR-I30). La reserva de una solicitud es un apartado
-- de `ticket_holds` con `kind = 'public'`, sobre una boleta del propio vendedor:
-- el indice unico de siempre sigue impidiendo dos apartados abiertos por boleta,
-- y la hora de la base decide si sigue vigente. Al vencer no hay nada que
-- deshacer: la boleta vuelve a verse en el catalogo de su vendedor.
--
-- ORDEN (D-259, D-262). Funciones y tablas nuevas primero: no bloquean tablas
-- vivas. TODO lo que toca `tickets`, `ticket_holds`, `notifications`,
-- `auth.users` y las llaves foraneas hacia tablas que ya existian, al final y en
-- un solo bloque `do` (seccion 15), junto con las funciones SQL que leen la
-- columna nueva de `ticket_holds`.
-- =============================================================================

-- =============================================================================
-- 1. La bandera del portal (D-263)
--
-- Una tabla de banderas y no una variable de entorno de la base: la leen las
-- funciones en cada llamada, la cambia solo `service_role` y no exige desplegar
-- nada. Nadie la lee desde una sesion.
-- =============================================================================

create table app_feature_flags (
  key        text primary key,
  enabled    boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint app_feature_flags_key check (key ~ '^[a-z][a-z0-9_]{2,40}$')
);

comment on table app_feature_flags is
  'D-263: funciones que existen en la base pero no estan encendidas. buyer_portal nace en false; la enciende solo service_role.';

alter table app_feature_flags enable row level security;
alter table app_feature_flags force row level security;
revoke all on app_feature_flags from public, anon, authenticated, service_role;
grant select on app_feature_flags to service_role;

insert into app_feature_flags (key, enabled) values ('buyer_portal', false);

create function app_feature_enabled(p_key text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select f.enabled from app_feature_flags f where f.key = p_key), false)
$$;

create function set_app_feature_flag(p_key text, p_enabled boolean)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update app_feature_flags f
     set enabled = coalesce(p_enabled, false), updated_at = now()
   where f.key = p_key;
  if not found then
    raise exception 'La bandera % no existe.', p_key;
  end if;
  return coalesce(p_enabled, false);
end;
$$;

create function buyer_portal_require_enabled()
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if not app_feature_enabled('buyer_portal') then
    raise exception 'Las compras desde el catálogo todavía no están disponibles.'
      using errcode = 'feature_not_supported';
  end if;
end;
$$;

-- =============================================================================
-- 2. Constantes y reglas, con su espejo en TypeScript (`src/features/buyers/rules.ts`)
--
-- Una prueba de base de datos compara las dos versiones letra por letra.
-- =============================================================================

-- La reserva de una solicitud, si el Dueño no la cambio (BR-Y11).
create function buyer_reservation_default_minutes()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 15 $$;

-- Tope TECNICO de una solicitud: el lote de siempre (BR-B07). No es un limite
-- comercial: un carrito mayor sale en varias solicitudes, cada una completa.
create function buyer_request_max_lines()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 1000 $$;

-- Boletas que el vendedor atiende en una sola operacion atomica (BR-Y20).
create function buyer_operation_max_lines()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 100 $$;

-- Selecciones que se guardan en la cuenta por llamada al pasar del navegador a
-- la base (BR-Y08). El navegador manda las demas en llamadas seguidas.
create function buyer_cart_merge_max_items()
returns integer language sql immutable set search_path = public, pg_temp
as $$ select 500 $$;

-- Las versiones de los textos que la persona acepta. BORRADORES: ninguno es un
-- texto juridico aprobado (BR-Y04).
create function buyer_consent_version(p_document text)
returns text language sql immutable set search_path = public, pg_temp
as $$
  select case p_document
    when 'terms' then 'terminos-borrador-2026-10'
    when 'privacy' then 'datos-borrador-2026-10'
    when 'marketing' then 'comercial-borrador-2026-10'
  end
$$;

create function buyer_name_problem(p_name text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when p_name is null or btrim(p_name) = '' then 'Escribe tu nombre.'
    when p_name ~ '[[:cntrl:]]'
      then 'El nombre tiene saltos de línea o caracteres invisibles. Escríbelo de nuevo en una sola línea.'
    when p_name <> btrim(p_name) then 'Quita los espacios del principio y del final del nombre.'
    when char_length(p_name) < 2 then 'Escribe tu nombre completo.'
    when char_length(p_name) > 120 then 'El nombre es demasiado largo. Usa 120 caracteres como máximo.'
  end
$$;

-- Un celular para ingresar, siempre en formato internacional E.164 y sin
-- ambiguedad (BR-Y03). Colombia es la opcion inicial y la unica que se valida
-- por su forma: 10 cifras que empiezan por 3.
create function buyer_phone_problem(p_phone text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when p_phone is null or p_phone = '' then 'Escribe tu celular.'
    when p_phone !~ '^\+[1-9][0-9]{7,14}$'
      then 'Escribe el celular con el indicativo del país. Por ejemplo: +57 300 123 4567.'
    when p_phone like '+57%' and p_phone !~ '^\+573[0-9]{9}$'
      then 'Un celular de Colombia tiene 10 cifras y empieza por 3.'
  end
$$;

-- La politica de pago al asignar una boleta de una solicitud (BR-Y22). Hoy,
-- `allow_unpaid`: se asigna con o sin abono. Las otras dos estan escritas para
-- poder activarlas sin tocar la operacion, y NINGUNA pantalla las elige.
create function buyer_payment_policy()
returns text language sql immutable set search_path = public, pg_temp
as $$ select 'allow_unpaid' $$;

create function buyer_payment_problem(p_policy text, p_amount bigint, p_sale_price bigint)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select case
    when p_policy is null or p_policy not in ('allow_unpaid', 'require_deposit', 'require_full')
      then 'La forma de cobro de esta solicitud no es válida.'
    when p_amount is null or p_amount < 0 then 'El valor recibido no puede ser negativo.'
    when p_sale_price is not null and p_amount > p_sale_price
      then 'El valor recibido no puede ser mayor que el precio de la boleta (' || format_cop(p_sale_price) || ').'
    when p_policy = 'require_deposit' and p_amount = 0
      then 'Para asignar esta boleta hace falta un abono.'
    when p_policy = 'require_full' and p_amount is distinct from p_sale_price
      then 'Para asignar esta boleta hace falta el pago completo.'
  end
$$;

-- Como se nombra una boleta en un mensaje: sus numeros (BR-N11, D-261).
create function buyer_ticket_numbers_label(p_daily text, p_weekly text)
returns text language sql immutable set search_path = public, pg_temp
as $$ select coalesce(p_daily, '—') || coalesce(' / ' || p_weekly, '') $$;

-- =============================================================================
-- 3. Tablas nuevas
--
-- Todas con RLS forzada y SIN politicas: no se leen ni se escriben desde una
-- sesion, solo a traves de las funciones de abajo (mismo patron que la 0080 y
-- la 0081). Las llaves foraneas hacia tablas que ya existian, en la seccion 15.
-- =============================================================================

-- 3.1 La cuenta del comprador: su identidad --------------------------------------
create table buyer_accounts (
  id            uuid primary key default gen_random_uuid(),
  auth_user_id  uuid not null,
  full_name     text not null,
  -- Copia del correo de acceso, en minusculas. La fuente de verdad es Auth.
  email         text not null,
  phone_e164    text not null,
  phone_country text not null,
  origin        text not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint buyer_accounts_auth_user_key unique (auth_user_id),
  constraint buyer_accounts_name check (buyer_name_problem(full_name) is null),
  constraint buyer_accounts_email check (
    email = lower(btrim(email)) and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint buyer_accounts_phone check (buyer_phone_problem(phone_e164) is null),
  constraint buyer_accounts_country check (phone_country ~ '^[A-Z]{2}$'),
  constraint buyer_accounts_origin check (origin in ('signup', 'existing_identity'))
);

create trigger buyer_accounts_set_updated_at
  before update on buyer_accounts
  for each row execute function set_updated_at();

comment on table buyer_accounts is
  'D-263, BR-Y01: la identidad de un comprador, una por usuario de Auth. No es una persona interna: no tiene membresia, rol ni perfil.';

-- 3.2 Los identificadores con los que se ingresa (BR-Y02) -------------------------
-- Separados de la identidad para que mañana un codigo de acceso verifique el
-- MISMO identificador sin crear otra cuenta ni perder historia. Hoy el correo lo
-- verifica Auth y el celular NO se verifica: `verified_at` de un celular tiene
-- que ser nulo mientras no exista una forma de comprobar su titularidad.
create table buyer_identifiers (
  id               uuid primary key default gen_random_uuid(),
  buyer_account_id uuid not null references buyer_accounts (id) on delete restrict,
  kind             text not null,
  value            text not null,
  verified_at      timestamptz,
  -- Sirve para ingresar. Un celular solo lo consigue la primera cuenta con el
  -- correo verificado que lo declara (BR-Y03).
  login_enabled    boolean not null default false,
  -- Otra cuenta ya ingresa con este celular. No se dice cual.
  in_conflict      boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint buyer_identifiers_kind check (kind in ('email', 'phone')),
  constraint buyer_identifiers_one_per_kind unique (buyer_account_id, kind),
  constraint buyer_identifiers_value check (
    (kind = 'email' and value = lower(btrim(value)) and value like '%_@_%')
    or (kind = 'phone' and buyer_phone_problem(value) is null)
  ),
  constraint buyer_identifiers_phone_unverified check (kind <> 'phone' or verified_at is null),
  constraint buyer_identifiers_conflict check (not (login_enabled and in_conflict))
);

create unique index buyer_identifiers_login_value
  on buyer_identifiers (kind, value) where login_enabled;

create trigger buyer_identifiers_set_updated_at
  before update on buyer_identifiers
  for each row execute function set_updated_at();

comment on table buyer_identifiers is
  'D-263, BR-Y02/BR-Y03: correo y celular de un comprador. login_enabled = sirve para ingresar; un celular nunca figura como verificado hasta que exista un codigo de acceso.';

-- 3.3 Lo que acepto, con su version (BR-Y04) --------------------------------------
-- Solo se anade. La vigente de cada documento es la ultima fila.
create table buyer_consents (
  id               bigint primary key generated always as identity,
  buyer_account_id uuid not null references buyer_accounts (id) on delete restrict,
  document         text not null,
  version          text not null,
  accepted         boolean not null,
  source           text not null,
  recorded_at      timestamptz not null default now(),
  constraint buyer_consents_document check (document in ('terms', 'privacy', 'marketing')),
  constraint buyer_consents_version check (version ~ '^[a-z0-9][a-z0-9.-]{2,60}$'),
  constraint buyer_consents_source check (source in ('signup', 'activation', 'account')),
  -- Los terminos y el tratamiento de datos se aceptan o no hay cuenta; la
  -- autorizacion comercial es opcional y aparte.
  constraint buyer_consents_required check (document = 'marketing' or accepted)
);

create index buyer_consents_account_idx
  on buyer_consents (buyer_account_id, document, recorded_at desc, id desc);

-- 3.4 La bitacora de la cuenta: no es de ninguna organizacion ---------------------
create table buyer_account_events (
  id               bigint primary key generated always as identity,
  buyer_account_id uuid not null references buyer_accounts (id) on delete restrict,
  action           text not null,
  old_values       jsonb,
  new_values       jsonb,
  created_at       timestamptz not null default now()
);

create index buyer_account_events_account_idx
  on buyer_account_events (buyer_account_id, created_at desc);

-- 3.5 La reserva publica de una rifa (BR-Y11) -------------------------------------
-- Sin fila = 15 minutos y sin prorrogas. La prorroga automatica queda APAGADA
-- por un CHECK: sus parametros se pueden guardar, pero encenderla exige una
-- migracion nueva, no un clic. Es otra cosa que los apartados internos de 30
-- minutos (`raffle_hold_settings`).
create table raffle_public_reservation_settings (
  raffle_id              uuid primary key,
  organization_id        uuid not null,
  duration_minutes       integer not null,
  auto_extension_enabled boolean not null default false,
  extension_minutes      integer,
  max_extensions         integer not null default 0,
  updated_by             uuid not null,
  updated_at             timestamptz not null default now(),
  constraint raffle_public_reservation_settings_duration check (duration_minutes between 5 and 180),
  constraint raffle_public_reservation_settings_no_auto_extension check (not auto_extension_enabled),
  constraint raffle_public_reservation_settings_extension check (
    extension_minutes is null or extension_minutes between 5 and 180
  ),
  constraint raffle_public_reservation_settings_max_extensions check (max_extensions between 0 and 10)
);

comment on table raffle_public_reservation_settings is
  'D-263, BR-Y11: cuanto dura la reserva de una solicitud del catalogo publico. Sin fila, 15 minutos. La prorroga automatica no se puede encender (CHECK).';

-- 3.6 Los carritos: uno por comprador, vendedor y rifa (BR-Y07) --------------------
-- Añadir al carrito NO reserva nada: es una lista guardada en la cuenta.
create table buyer_carts (
  id               uuid primary key default gen_random_uuid(),
  buyer_account_id uuid not null references buyer_accounts (id) on delete restrict,
  organization_id  uuid not null,
  seller_id        uuid not null,
  raffle_id        uuid not null,
  -- El enlace con el que se armo. El vigente sale de la membresia.
  catalog_slug     text not null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint buyer_carts_owner_key unique (buyer_account_id, seller_id, raffle_id)
);

create index buyer_carts_buyer_idx on buyer_carts (buyer_account_id, updated_at desc);

create table buyer_cart_items (
  id              uuid primary key default gen_random_uuid(),
  cart_id         uuid not null references buyer_carts (id) on delete cascade,
  organization_id uuid not null,
  ticket_id       uuid not null,
  added_at        timestamptz not null default now(),
  -- Un numero no se repite dentro del mismo carrito.
  constraint buyer_cart_items_ticket_key unique (cart_id, ticket_id)
);

create index buyer_cart_items_ticket_idx on buyer_cart_items (ticket_id);

-- 3.7 Las solicitudes y sus lineas (BR-Y12..BR-Y16) --------------------------------
create table buyer_requests (
  id                  uuid primary key default gen_random_uuid(),
  -- La referencia que se lee por WhatsApp. No es un secreto.
  reference           text not null,
  buyer_account_id    uuid not null references buyer_accounts (id) on delete restrict,
  organization_id     uuid not null,
  seller_id           uuid not null,
  raffle_id           uuid not null,
  cart_id             uuid references buyer_carts (id) on delete set null,
  -- Repetir la MISMA confirmacion devuelve la misma solicitud (BR-Y13).
  request_key         uuid not null,
  -- Los datos de contacto TAL COMO ESTABAN al enviarla: cambiar el perfil
  -- despues no reescribe lo que el vendedor recibio (BR-Y06).
  buyer_name          text not null,
  buyer_email         text not null,
  buyer_phone         text not null,
  line_count          integer not null,
  assigned_count      integer not null default 0,
  returned_count      integer not null default 0,
  -- El plazo con el que se confirmo. Cambiar la configuracion no lo toca.
  reservation_minutes integer not null,
  submitted_at        timestamptz not null,
  expires_at          timestamptz not null,
  -- El cliente de la cartera del vendedor al que van sus boletas. Lo fija la
  -- primera asignacion; despues no cambia (un abono es de un cliente).
  client_id           uuid,
  last_operation_at   timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint buyer_requests_reference_key unique (reference),
  constraint buyer_requests_reference check (reference ~ '^S[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$'),
  constraint buyer_requests_key unique (buyer_account_id, request_key),
  constraint buyer_requests_counts check (
    line_count between 1 and 1000
    and assigned_count >= 0 and returned_count >= 0
    and assigned_count + returned_count <= line_count
  ),
  constraint buyer_requests_minutes check (reservation_minutes between 5 and 180),
  constraint buyer_requests_expires check (expires_at > submitted_at)
);

create index buyer_requests_seller_idx on buyer_requests (seller_id, submitted_at desc, id desc);
create index buyer_requests_buyer_idx on buyer_requests (buyer_account_id, submitted_at desc, id desc);
create index buyer_requests_raffle_idx on buyer_requests (organization_id, raffle_id);

create trigger buyer_requests_set_updated_at
  before update on buyer_requests
  for each row execute function set_updated_at();

comment on table buyer_requests is
  'D-263, BR-Y12..BR-Y16: una solicitud confirmada de un comprador a un vendedor, con su plazo y los datos de contacto de ese momento. Su estado se deriva de sus lineas.';

create table buyer_request_lines (
  id              uuid primary key default gen_random_uuid(),
  request_id      uuid not null references buyer_requests (id) on delete restrict,
  organization_id uuid not null,
  ticket_id       uuid not null,
  -- El apartado publico de esta linea (`ticket_holds`, kind = 'public').
  hold_id         uuid not null,
  position        integer not null,
  status          text not null default 'pending',
  resolved_at     timestamptz,
  resolved_by     uuid,
  operation_id    uuid,
  -- Al asignarla: lo que el vendedor dijo haber recibido (0 = sin abono) y el
  -- precio con el que se vendio.
  received_amount bigint,
  sale_price      bigint,
  constraint buyer_request_lines_ticket_key unique (request_id, ticket_id),
  constraint buyer_request_lines_hold_key unique (hold_id),
  constraint buyer_request_lines_position_key unique (request_id, position),
  constraint buyer_request_lines_status check (status in ('pending', 'assigned', 'returned')),
  constraint buyer_request_lines_resolved check (
    (status = 'pending') = (resolved_at is null)
    and (status = 'pending') = (operation_id is null)
  ),
  constraint buyer_request_lines_assigned check (
    (status = 'assigned') = (received_amount is not null and sale_price is not null)
  ),
  constraint buyer_request_lines_amount check (received_amount is null or received_amount >= 0)
);

create index buyer_request_lines_ticket_idx on buyer_request_lines (ticket_id);

-- 3.8 Cada operacion del vendedor sobre una solicitud (BR-Y20, BR-Y21) --------------
-- Su identificador es el de la pantalla: repetir la misma operacion no vende,
-- no cobra, no audita ni avisa dos veces.
create table buyer_request_operations (
  id              uuid primary key,
  request_id      uuid not null references buyer_requests (id) on delete restrict,
  organization_id uuid not null,
  seller_id       uuid not null,
  client_id       uuid,
  payment_id      uuid,
  assigned_count  integer not null,
  returned_count  integer not null,
  received_total  bigint not null,
  line_ids        uuid[] not null,
  fingerprint     text not null,
  created_at      timestamptz not null default now()
);

create index buyer_request_operations_request_idx
  on buyer_request_operations (request_id, created_at);

-- 3.9 El vinculo entre un comprador y un cliente privado de un vendedor (BR-Y17) ---
-- Un cliente esta vinculado, como mucho, con UNA cuenta. Un comprador puede
-- estarlo con varios clientes del mismo vendedor (duplicados en su cartera).
create table buyer_client_links (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null,
  seller_id        uuid not null,
  client_id        uuid not null,
  buyer_account_id uuid not null references buyer_accounts (id) on delete restrict,
  status           text not null,
  origin           text not null,
  request_id       uuid references buyer_requests (id) on delete restrict,
  proposed_by      uuid,
  proposed_at      timestamptz not null default now(),
  activated_at     timestamptz,
  rejected_at      timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint buyer_client_links_status check (status in ('proposed', 'active', 'rejected')),
  constraint buyer_client_links_origin check (origin in ('request', 'seller_proposal')),
  constraint buyer_client_links_dates check (
    (status = 'active') = (activated_at is not null)
    and (status = 'rejected') = (rejected_at is not null)
  )
);

create unique index buyer_client_links_one_live_per_client
  on buyer_client_links (client_id) where status in ('proposed', 'active');
create index buyer_client_links_buyer_idx
  on buyer_client_links (buyer_account_id, seller_id) where status in ('proposed', 'active');

create trigger buyer_client_links_set_updated_at
  before update on buyer_client_links
  for each row execute function set_updated_at();

comment on table buyer_client_links is
  'D-263, BR-Y17..BR-Y19: vinculo explicito entre una cuenta de comprador y un cliente de la cartera de UN vendedor. Las compras anteriores solo se ven tras la aceptacion autenticada del comprador.';

-- 3.10 Las ventas que le corresponden al comprador (BR-Y26, BR-Y27) ---------------
-- Una fila por venta y por tramo: empieza cuando la boleta se vende a un cliente
-- vinculado o desde una solicitud, y termina si se libera, cambia de cliente o
-- se anula. La venta posterior a otra persona es otra fila, de otra cuenta o de
-- ninguna.
create table buyer_purchases (
  id               uuid primary key default gen_random_uuid(),
  buyer_account_id uuid not null references buyer_accounts (id) on delete restrict,
  organization_id  uuid not null,
  seller_id        uuid not null,
  raffle_id        uuid not null,
  ticket_id        uuid not null,
  client_id        uuid not null,
  source           text not null,
  request_line_id  uuid references buyer_request_lines (id) on delete restrict,
  link_id          uuid references buyer_client_links (id) on delete restrict,
  started_at       timestamptz not null,
  -- Lo de la venta. Mientras sigue vigente se lee de la boleta; al terminar se
  -- guarda aqui como quedo.
  sale_date        date not null,
  sale_price       bigint not null,
  daily_number     text not null,
  weekly_number    text,
  ended_at         timestamptz,
  end_reason       text,
  created_at       timestamptz not null default now(),
  constraint buyer_purchases_source check (source in ('request', 'link')),
  constraint buyer_purchases_source_line check ((source = 'request') = (request_line_id is not null)),
  constraint buyer_purchases_end check ((ended_at is null) = (end_reason is null)),
  constraint buyer_purchases_end_reason check (
    end_reason is null or end_reason in ('released', 'client_changed', 'cancelled')
  )
);

create unique index buyer_purchases_one_open_per_ticket
  on buyer_purchases (ticket_id) where ended_at is null;
create index buyer_purchases_buyer_idx
  on buyer_purchases (buyer_account_id, started_at desc, id desc);

comment on table buyer_purchases is
  'D-263, BR-Y26/BR-Y27: las ventas atribuidas a un comprador, con su inicio y su fin. Una reventa a otra persona no entra aqui.';

-- 3.11 RLS y privilegios de las tablas nuevas --------------------------------------
alter table buyer_accounts enable row level security;
alter table buyer_accounts force row level security;
alter table buyer_identifiers enable row level security;
alter table buyer_identifiers force row level security;
alter table buyer_consents enable row level security;
alter table buyer_consents force row level security;
alter table buyer_account_events enable row level security;
alter table buyer_account_events force row level security;
alter table raffle_public_reservation_settings enable row level security;
alter table raffle_public_reservation_settings force row level security;
alter table buyer_carts enable row level security;
alter table buyer_carts force row level security;
alter table buyer_cart_items enable row level security;
alter table buyer_cart_items force row level security;
alter table buyer_requests enable row level security;
alter table buyer_requests force row level security;
alter table buyer_request_lines enable row level security;
alter table buyer_request_lines force row level security;
alter table buyer_request_operations enable row level security;
alter table buyer_request_operations force row level security;
alter table buyer_client_links enable row level security;
alter table buyer_client_links force row level security;
alter table buyer_purchases enable row level security;
alter table buyer_purchases force row level security;

-- I-111: una tabla nueva nace legible por `authenticated`. Aqui nadie la lee
-- directamente; la service role solo puede mirar.
revoke all on buyer_accounts, buyer_identifiers, buyer_consents, buyer_account_events,
  raffle_public_reservation_settings, buyer_carts, buyer_cart_items, buyer_requests,
  buyer_request_lines, buyer_request_operations, buyer_client_links, buyer_purchases
  from public, anon, authenticated, service_role;
grant select on buyer_accounts, buyer_identifiers, buyer_consents, buyer_account_events,
  raffle_public_reservation_settings, buyer_carts, buyer_cart_items, buyer_requests,
  buyer_request_lines, buyer_request_operations, buyer_client_links, buyer_purchases
  to service_role;

-- =============================================================================
-- 4. Lecturas y reglas internas
-- =============================================================================

-- La cuenta de comprador de un usuario, solo si su correo ya esta verificado
-- (BR-Y05). Es la UNICA definicion: la usan todas las funciones del comprador.
create function buyer_account_for_user(p_uid uuid)
returns setof buyer_accounts
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select b.*
    from buyer_accounts b
    join auth.users u on u.id = b.auth_user_id
   where b.auth_user_id = p_uid
     and u.email_confirmed_at is not null
$$;

create function require_buyer()
returns buyer_accounts
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid   uuid := require_auth();
  v_buyer buyer_accounts%rowtype;
begin
  perform buyer_portal_require_enabled();
  select * into v_buyer from buyer_account_for_user(v_uid);
  if not found then
    raise exception 'Ingresa con tu cuenta de comprador para continuar.'
      using errcode = 'insufficient_privilege';
  end if;
  return v_buyer;
end;
$$;

create function buyer_write_event(p_account uuid, p_action text, p_old jsonb, p_new jsonb)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  insert into buyer_account_events (buyer_account_id, action, old_values, new_values)
  values (p_account, p_action, p_old, p_new)
$$;

-- La bitacora de la organizacion, cuando quien actua puede ser un comprador sin
-- perfil interno: `audit_logs.actor_profile_id` apunta a `profiles`, asi que el
-- actor queda nulo y la cuenta va en los valores. Sin datos de contacto.
create function buyer_write_audit(
  p_org         uuid,
  p_action      text,
  p_entity_type text,
  p_entity_id   uuid,
  p_new         jsonb
)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  insert into audit_logs (organization_id, actor_profile_id, action, entity_type, entity_id,
                          old_values, new_values)
  values (p_org, (select p.id from profiles p where p.id = auth.uid()), p_action, p_entity_type,
          p_entity_id, null, p_new)
$$;

-- Si el catalogo de un vendedor sigue recibiendo solicitudes de una rifa: los
-- mismos filtros de `public_catalog_membership` (BR-K10), sin pasar por el
-- enlace, que se puede regenerar (BR-K03).
create function buyer_catalog_open(p_org uuid, p_seller uuid, p_raffle uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
      from memberships m
      join organizations o on o.id = m.organization_id
      join profiles p      on p.id = m.profile_id
      join raffles r       on r.id = m.public_raffle_id and r.organization_id = m.organization_id
     where m.organization_id = p_org
       and m.profile_id = p_seller
       and m.public_raffle_id = p_raffle
       and m.public_catalog_enabled
       and m.public_slug is not null
       and m.role = 'seller'
       and m.is_active
       and p.is_active
       and o.is_active
       and r.status = 'active'
  )
$$;

-- El celular para ingresar lo consigue la primera cuenta con el correo verificado
-- que lo declara (BR-Y03). Si otra ya ingresa con el, se marca el conflicto y no
-- se dice de quien es.
create function buyer_claim_phone(p_account uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ident buyer_identifiers%rowtype;
begin
  select * into v_ident
    from buyer_identifiers i
   where i.buyer_account_id = p_account and i.kind = 'phone'
   for update;

  if not found or v_ident.login_enabled then
    return;
  end if;

  if not exists (
    select 1 from buyer_accounts b join auth.users u on u.id = b.auth_user_id
     where b.id = p_account and u.email_confirmed_at is not null
  ) then
    return;
  end if;

  begin
    update buyer_identifiers i
       set login_enabled = true, in_conflict = false
     where i.id = v_ident.id;
  exception when unique_violation then
    update buyer_identifiers i
       set in_conflict = true
     where i.id = v_ident.id;
  end;
end;
$$;

-- La reserva de una rifa: su fila o los valores predeterminados.
create function buyer_reservation_policy(p_raffle_id uuid)
returns table (
  duration_minutes       integer,
  auto_extension_enabled boolean,
  extension_minutes      integer,
  max_extensions         integer,
  is_default             boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(s.duration_minutes, buyer_reservation_default_minutes()),
         coalesce(s.auto_extension_enabled, false),
         s.extension_minutes,
         coalesce(s.max_extensions, 0),
         s.raffle_id is null
    from (select p_raffle_id as raffle_id) x
    left join raffle_public_reservation_settings s on s.raffle_id = x.raffle_id
$$;

-- El estado de una solicitud, DERIVADO de sus lineas y de la hora de la base
-- (BR-Y16): nunca se guarda, asi que no puede quedarse viejo.
--   new       nada atendido y la reserva sigue
--   partial   algo atendido, algo pendiente y la reserva sigue
--   expired   quedan pendientes y la reserva termino
--   done      todas atendidas
create function buyer_request_state(
  p_line_count     integer,
  p_assigned_count integer,
  p_returned_count integer,
  p_expires_at     timestamptz
)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select case
    when p_assigned_count + p_returned_count >= p_line_count then 'done'
    when p_expires_at <= now() then 'expired'
    when p_assigned_count + p_returned_count = 0 then 'new'
    else 'partial'
  end
$$;

create function buyer_request_new_reference()
returns text
language plpgsql
volatile
set search_path = public, pg_temp
as $$
declare
  v_alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  v_reference text;
begin
  loop
    v_reference := 'S';
    for i in 1..6 loop
      v_reference := v_reference
        || substr(v_alphabet, 1 + floor(random() * length(v_alphabet))::integer, 1);
    end loop;
    exit when not exists (select 1 from buyer_requests r where r.reference = v_reference);
  end loop;
  return v_reference;
end;
$$;

-- Lo que hay que comprobar antes de crear una cuenta. Lanza la primera frase.
create function buyer_assert_account_data(
  p_full_name       text,
  p_phone           text,
  p_phone_country   text,
  p_terms_version   text,
  p_privacy_version text
)
returns void
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_problem text;
begin
  v_problem := coalesce(buyer_name_problem(p_full_name), buyer_phone_problem(p_phone));
  if v_problem is not null then
    raise exception '%', v_problem;
  end if;
  if p_phone_country is null or p_phone_country !~ '^[A-Z]{2}$' then
    raise exception 'Elige el país de tu celular.';
  end if;
  if p_terms_version is distinct from buyer_consent_version('terms')
     or p_privacy_version is distinct from buyer_consent_version('privacy') then
    raise exception 'Los textos que aceptaste cambiaron. Vuelve a cargar la página y revísalos.';
  end if;
end;
$$;

create function buyer_record_consents(
  p_account   uuid,
  p_marketing boolean,
  p_source    text
)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  insert into buyer_consents (buyer_account_id, document, version, accepted, source)
  values (p_account, 'terms', buyer_consent_version('terms'), true, p_source),
         (p_account, 'privacy', buyer_consent_version('privacy'), true, p_source),
         (p_account, 'marketing', buyer_consent_version('marketing'), coalesce(p_marketing, false), p_source)
$$;

-- =============================================================================
-- 5. Disparadores (las funciones; los disparadores se crean en la seccion 15)
-- =============================================================================

-- 5.1 Un comprador no nace con perfil interno (BR-Y01) ------------------------
-- El usuario de Auth de un comprador lo crea el SERVIDOR con la clave de servicio
-- y `rifas_account = 'buyer'` en sus datos: el registro publico de Auth sigue
-- cerrado (D-254), asi que nadie mas puede crear un usuario con esa marca. La
-- marca solo se lee aqui, al insertar; nunca decide un permiso despues. Todo lo
-- demas, como en la 0026.
create or replace function handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.raw_user_meta_data ->> 'rifas_account' = 'buyer' then
    return new;
  end if;

  insert into public.profiles (id, full_name, alias, phone, email, activated_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'alias',
    coalesce(new.raw_user_meta_data ->> 'phone', '0000000'),
    new.email,
    case when coalesce(new.encrypted_password, '') <> '' then now() end
  );
  return new;
end;
$$;

-- 5.2 Lo que Auth dice del correo llega a la cuenta del comprador (BR-Y05) -----
-- Al verificarse el correo, el identificador queda verificado y la cuenta
-- reclama su celular para ingresar. Si cambia el correo de acceso, cambia la
-- copia. No toca ningun cliente de ningun vendedor (BR-Y06).
create function buyer_sync_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_account uuid;
begin
  select b.id into v_account from buyer_accounts b where b.auth_user_id = new.id;
  if v_account is null then
    return null;
  end if;

  if new.email is distinct from old.email and new.email is not null then
    update buyer_accounts b set email = lower(btrim(new.email)) where b.id = v_account;
    update buyer_identifiers i
       set value = lower(btrim(new.email)), verified_at = new.email_confirmed_at
     where i.buyer_account_id = v_account and i.kind = 'email';
    perform buyer_write_event(v_account, 'buyer.email_changed', null, null);
  end if;

  if new.email_confirmed_at is not null
     and new.email_confirmed_at is distinct from old.email_confirmed_at then
    update buyer_identifiers i
       set verified_at = new.email_confirmed_at
     where i.buyer_account_id = v_account and i.kind = 'email';
    perform buyer_write_event(v_account, 'buyer.email_verified', null, null);
    perform buyer_claim_phone(v_account);
  end if;

  return null;
end;
$$;

-- 5.3 Una boleta con una solicitud en curso no se toca (BR-Y14) ----------------
-- Como `tickets_guard_hold` (BR-I23), para las boletas CON vendedor: mientras su
-- reserva publica esta vigente, ningun cambio ni borrado pasa —venderla por el
-- camino de siempre, anularla, recuperarla, cambiarle el vendedor o los
-- numeros—. La unica salida es la propia solicitud: el vendedor la asigna o la
-- devuelve, y la operacion termina la reserva ANTES de tocar la boleta. Solo
-- corre para boletas disponibles con vendedor, las unicas que se pueden pedir.
create function tickets_guard_public_reservation()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1 from ticket_holds h
     where h.ticket_id = old.id
       and h.kind = 'public'
       and h.ended_at is null
       and h.expires_at > now()
  ) then
    raise exception 'Esta boleta tiene una solicitud de compra en curso. Atiéndela en «Carritos» o espera a que venza la reserva.'
      using errcode = 'check_violation';
  end if;

  -- La que vencio y nadie cerro, se cierra ahora con su hora de vencimiento.
  perform ticket_hold_close_expired(old.id);

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

-- 5.4 Las ventas del comprador siguen a la boleta (BR-Y26, BR-Y27) --------------
-- Una venta que deja de ser —se libera, cambia de cliente o se anula— termina su
-- fila con los datos que tenia. Una venta nueva empieza una fila si sale de una
-- solicitud (la marca de la transaccion `rifas.buyer_request_line`, que pone
-- solo `seller_process_buyer_request`) o si el cliente esta vinculado con una
-- cuenta. Nada mas: una venta a otra persona no le llega a nadie.
create function tickets_track_buyer_purchases()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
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
$$;

-- =============================================================================
-- 6. Los apartados internos ya no ven las reservas publicas (D-257, BR-I24..BR-I26)
--
-- Una reserva publica lleva como `seller_id` al vendedor de la boleta. Sin estos
-- cambios, ese vendedor la contaria en su cupo, la veria como «Apartada por ti»
-- y podria extenderla, devolverla o venderla con las funciones de los apartados
-- internos, saltandose la solicitud. Cada funcion se copia tal cual de la 0081
-- (o de la 0082) y solo gana `kind = 'seller'` donde mira un apartado propio.
-- `seller_inventory_summary` y `seller_ticket_holds` son SQL y leen la columna
-- nueva al crearse: van en la seccion 15.
-- =============================================================================

create or replace function take_ticket_hold(p_ticket_id uuid, p_request_id uuid)
returns table (
  outcome       text,
  hold_id       uuid,
  ticket_id     uuid,
  daily_number  text,
  weekly_number text,
  started_at    timestamptz,
  expires_at    timestamptz,
  extended      boolean,
  is_active     boolean,
  active_count  bigint,
  max_active    integer
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := require_auth();
  v_ticket  tickets%rowtype;
  v_raffle  raffles%rowtype;
  v_hold    ticket_holds%rowtype;
  v_policy  record;
  v_active  bigint;
  v_outcome text;
begin
  if p_request_id is null then
    raise exception 'Falta el identificador de la solicitud. Vuelve a cargar la página.';
  end if;

  select * into v_ticket from tickets t where t.id = p_ticket_id;
  if not found
     or not has_org_role(v_ticket.organization_id, array['seller']::app_role[]) then
    raise exception 'La boleta no existe o no tienes acceso a ella.';
  end if;

  select * into v_raffle from raffles r where r.id = v_ticket.raffle_id;
  select * into v_policy from raffle_hold_policy(v_ticket.raffle_id);

  perform pg_advisory_xact_lock(
    hashtextextended('ticket_hold:' || v_ticket.raffle_id::text || ':' || v_uid::text, 0)
  );

  select * into v_hold
    from ticket_holds h
   where h.organization_id = v_ticket.organization_id
     and h.seller_id = v_uid
     and h.request_id = p_request_id
     and h.kind = 'seller';

  if found then
    if v_hold.ticket_id <> p_ticket_id then
      raise exception 'Esta solicitud ya se usó para otra boleta. Vuelve a cargar la página.';
    end if;
    v_outcome := 'already_requested';
  else
    if v_raffle.status <> 'active' then
      raise exception 'La rifa no está activa: no se pueden apartar boletas.';
    end if;

    select * into v_ticket from tickets t where t.id = p_ticket_id for update;

    select * into v_hold
      from ticket_holds h
     where h.ticket_id = p_ticket_id
       and h.ended_at is null
       and h.expires_at > now()
       and h.seller_id = v_uid
       and h.kind = 'seller';

    if found then
      v_outcome := 'already_mine';
    else
      perform ticket_hold_close_expired(p_ticket_id);

      if v_ticket.seller_id is not null
         or v_ticket.client_id is not null
         or v_ticket.inventory_status <> 'available'
         or ticket_hold_is_active(p_ticket_id) then
        raise exception 'Esta boleta ya no está disponible. Busca otra libre.';
      end if;

      select count(*) into v_active
        from ticket_holds h
       where h.raffle_id = v_ticket.raffle_id
         and h.seller_id = v_uid
         and h.kind = 'seller'
         and h.ended_at is null
         and h.expires_at > now();

      if v_active >= v_policy.max_active_per_seller then
        if v_policy.max_active_per_seller = 0 then
          raise exception 'En esta rifa no se pueden apartar boletas por ahora.';
        end if;
        raise exception 'Ya tienes % en esta rifa, que es el máximo. Vende o devuelve alguna para apartar otra.',
          case when v_active = 1 then '1 boleta apartada'
               else format_count(v_active) || ' boletas apartadas' end;
      end if;

      insert into ticket_holds (
        organization_id, raffle_id, ticket_id, seller_id, request_id, started_at, expires_at
      ) values (
        v_ticket.organization_id, v_ticket.raffle_id, p_ticket_id, v_uid, p_request_id, now(),
        now() + make_interval(mins => v_policy.duration_minutes)
      )
      returning * into v_hold;

      perform write_audit_log(
        v_ticket.organization_id, 'ticket.hold_take', 'ticket', p_ticket_id, null,
        jsonb_build_object('hold_id', v_hold.id, 'seller_id', v_uid,
                           'expires_at', v_hold.expires_at, 'request_id', p_request_id)
      );
      v_outcome := 'taken';
    end if;
  end if;

  select count(*) into v_active
    from ticket_holds h
   where h.raffle_id = v_ticket.raffle_id
     and h.seller_id = v_uid
     and h.kind = 'seller'
     and h.ended_at is null
     and h.expires_at > now();

  return query
  select v_outcome, v_hold.id, v_hold.ticket_id, v_ticket.daily_number, v_ticket.weekly_number,
         v_hold.started_at, v_hold.expires_at, v_hold.extended_at is not null,
         (v_hold.ended_at is null and v_hold.expires_at > now()),
         v_active, v_policy.max_active_per_seller;
end;
$$;

create or replace function extend_ticket_hold(p_hold_id uuid)
returns table (outcome text, hold_id uuid, expires_at timestamptz, extended boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := require_auth();
  v_hold    ticket_holds%rowtype;
  v_outcome text;
begin
  select * into v_hold from ticket_holds h where h.id = p_hold_id;
  if not found or v_hold.kind <> 'seller' or v_hold.seller_id <> v_uid
     or not has_org_role(v_hold.organization_id, array['seller']::app_role[]) then
    raise exception 'El apartado no existe o no es tuyo.';
  end if;

  perform 1 from tickets t where t.id = v_hold.ticket_id for update;
  select * into v_hold from ticket_holds h where h.id = p_hold_id for update;

  if v_hold.ended_at is not null or v_hold.expires_at <= now() then
    raise exception 'Este apartado ya terminó. Si la boleta sigue libre, vuelve a apartarla.';
  end if;

  if not exists (select 1 from raffles r where r.id = v_hold.raffle_id and r.status = 'active') then
    raise exception 'La rifa no está activa: el apartado no se puede extender.';
  end if;

  if v_hold.extended_at is not null then
    v_outcome := 'already_extended';
  else
    update ticket_holds h
       set expires_at = h.expires_at + make_interval(mins => ticket_hold_extension_minutes()),
           extended_at = now()
     where h.id = p_hold_id
    returning * into v_hold;

    perform write_audit_log(
      v_hold.organization_id, 'ticket.hold_extend', 'ticket', v_hold.ticket_id, null,
      jsonb_build_object('hold_id', v_hold.id, 'expires_at', v_hold.expires_at)
    );
    v_outcome := 'extended';
  end if;

  return query select v_outcome, v_hold.id, v_hold.expires_at, v_hold.extended_at is not null;
end;
$$;

create or replace function return_ticket_hold(p_hold_id uuid)
returns table (outcome text, hold_id uuid, ticket_id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := require_auth();
  v_hold    ticket_holds%rowtype;
  v_outcome text;
begin
  select * into v_hold from ticket_holds h where h.id = p_hold_id;
  if not found or v_hold.kind <> 'seller' or v_hold.seller_id <> v_uid then
    raise exception 'El apartado no existe o no es tuyo.';
  end if;

  perform 1 from tickets t where t.id = v_hold.ticket_id for update;
  select * into v_hold from ticket_holds h where h.id = p_hold_id for update;

  if v_hold.ended_at is not null then
    v_outcome := 'already_ended';
  elsif v_hold.expires_at <= now() then
    perform ticket_hold_close_expired(v_hold.ticket_id);
    v_outcome := 'already_ended';
  else
    update ticket_holds h
       set ended_at = now(), end_reason = 'returned'
     where h.id = p_hold_id;

    perform write_audit_log(
      v_hold.organization_id, 'ticket.hold_return', 'ticket', v_hold.ticket_id, null,
      jsonb_build_object('hold_id', v_hold.id)
    );
    v_outcome := 'returned';
  end if;

  return query select v_outcome, v_hold.id, v_hold.ticket_id;
end;
$$;

create or replace function sell_ticket_hold(
  p_hold_id    uuid,
  p_client_id  uuid,
  p_sale_date  date default null,
  p_sale_price bigint default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid    uuid := require_auth();
  v_hold   ticket_holds%rowtype;
  v_ticket tickets%rowtype;
begin
  select * into v_hold from ticket_holds h where h.id = p_hold_id;
  if not found or v_hold.kind <> 'seller' or v_hold.seller_id <> v_uid
     or not has_org_role(v_hold.organization_id, array['seller']::app_role[]) then
    raise exception 'El apartado no existe o no es tuyo.';
  end if;

  select * into v_ticket from tickets t where t.id = v_hold.ticket_id for update;
  select * into v_hold from ticket_holds h where h.id = p_hold_id for update;

  if v_hold.ended_at is not null then
    if v_hold.end_reason = 'sold'
       and v_ticket.seller_id = v_uid
       and v_ticket.client_id = p_client_id
       and v_ticket.inventory_status = 'assigned' then
      return v_ticket.id;
    end if;
    raise exception 'Este apartado ya terminó. Si la boleta sigue libre, vuelve a apartarla para venderla.';
  end if;

  if v_hold.expires_at <= now() then
    raise exception 'El apartado de esta boleta venció. Si sigue libre, vuelve a apartarla para venderla.';
  end if;

  update ticket_holds h
     set ended_at = now(), end_reason = 'sold'
   where h.id = p_hold_id;

  update tickets t
     set seller_id = v_uid
   where t.id = v_hold.ticket_id;

  perform assign_ticket_row(v_hold.ticket_id, p_client_id, p_sale_date, p_sale_price);

  update tickets t
     set sold_from_hold = true
   where t.id = v_hold.ticket_id;

  perform write_audit_log(
    v_hold.organization_id, 'ticket.hold_sell', 'ticket', v_hold.ticket_id, null,
    jsonb_build_object('hold_id', v_hold.id, 'client_id', p_client_id)
  );

  return v_hold.ticket_id;
end;
$$;

-- El catalogo interno: una reserva publica de una boleta MIA no es «Apartada por
-- ti» ni enseña su identificador. Sigue siendo «mine», como cualquier boleta mia.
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
       and t.weekly_number is not null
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
-- 7. La cuenta del comprador (BR-Y01..BR-Y06)
-- =============================================================================

-- 7.1 Lo que necesita saber la aplicacion de una sesion, sin lanzar nada --------
-- La portada, el ingreso y el portal deciden con esto a donde va cada persona:
-- un comprador sin acceso interno no se trata como una cuenta inactiva.
create function buyer_session_state()
returns table (
  portal_enabled      boolean,
  has_account         boolean,
  email_confirmed     boolean,
  has_internal_access boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select app_feature_enabled('buyer_portal'),
         exists (select 1 from buyer_accounts b where b.auth_user_id = auth.uid()),
         coalesce((select u.email_confirmed_at is not null from auth.users u where u.id = auth.uid()), false),
         exists (
           select 1 from memberships m
             join profiles p on p.id = m.profile_id
             join organizations o on o.id = m.organization_id
            where m.profile_id = auth.uid() and m.is_active and p.is_active and o.is_active
         )
$$;

-- 7.2 El alta desde el registro publico (solo el servidor) -----------------------
-- La llama la Server Action del registro, con la clave de servicio, justo despues
-- de crear el usuario de Auth (sin verificar). Repetirla para el mismo usuario
-- devuelve la misma cuenta.
create function buyer_register_account(
  p_auth_user_id    uuid,
  p_full_name       text,
  p_phone           text,
  p_phone_country   text,
  p_terms_version   text,
  p_privacy_version text,
  p_marketing       boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_email     text;
  v_confirmed timestamptz;
  v_id        uuid;
begin
  perform buyer_portal_require_enabled();

  select lower(btrim(u.email)), u.email_confirmed_at into v_email, v_confirmed
    from auth.users u where u.id = p_auth_user_id;
  if v_email is null then
    raise exception 'La cuenta de acceso no existe.';
  end if;

  select b.id into v_id from buyer_accounts b where b.auth_user_id = p_auth_user_id;
  if found then
    return v_id;
  end if;

  perform buyer_assert_account_data(p_full_name, p_phone, p_phone_country,
                                    p_terms_version, p_privacy_version);

  insert into buyer_accounts (auth_user_id, full_name, email, phone_e164, phone_country, origin)
  values (p_auth_user_id, p_full_name, v_email, p_phone, p_phone_country, 'signup')
  returning id into v_id;

  insert into buyer_identifiers (buyer_account_id, kind, value, verified_at, login_enabled)
  values (v_id, 'email', v_email, v_confirmed, true),
         (v_id, 'phone', p_phone, null, false);

  perform buyer_record_consents(v_id, p_marketing, 'signup');
  perform buyer_write_event(v_id, 'buyer.register', null,
                            jsonb_build_object('origin', 'signup', 'phone_country', p_phone_country,
                                               'marketing', coalesce(p_marketing, false)));
  perform buyer_claim_phone(v_id);

  return v_id;
end;
$$;

-- 7.3 Una persona con acceso interno activa su cuenta de comprador (BR-Y01) -----
-- Misma identidad de Auth, sin crear otro usuario. No toca su perfil ni su
-- membresia, y no da acceso a ninguna otra organizacion.
create function buyer_activate_account(
  p_full_name       text,
  p_phone           text,
  p_phone_country   text,
  p_terms_version   text,
  p_privacy_version text,
  p_marketing       boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid       uuid := require_auth();
  v_email     text;
  v_confirmed timestamptz;
  v_id        uuid;
begin
  perform buyer_portal_require_enabled();

  select lower(btrim(u.email)), u.email_confirmed_at into v_email, v_confirmed
    from auth.users u where u.id = v_uid;
  if v_confirmed is null then
    raise exception 'Verifica tu correo antes de continuar.';
  end if;

  select b.id into v_id from buyer_accounts b where b.auth_user_id = v_uid;
  if found then
    return v_id;
  end if;

  perform buyer_assert_account_data(p_full_name, p_phone, p_phone_country,
                                    p_terms_version, p_privacy_version);

  insert into buyer_accounts (auth_user_id, full_name, email, phone_e164, phone_country, origin)
  values (v_uid, p_full_name, v_email, p_phone, p_phone_country, 'existing_identity')
  returning id into v_id;

  insert into buyer_identifiers (buyer_account_id, kind, value, verified_at, login_enabled)
  values (v_id, 'email', v_email, v_confirmed, true),
         (v_id, 'phone', p_phone, null, false);

  perform buyer_record_consents(v_id, p_marketing, 'activation');
  perform buyer_write_event(v_id, 'buyer.activate', null,
                            jsonb_build_object('origin', 'existing_identity',
                                               'phone_country', p_phone_country,
                                               'marketing', coalesce(p_marketing, false)));
  perform buyer_claim_phone(v_id);

  return v_id;
end;
$$;

-- 7.4 El correo con el que ingresa un celular (solo el servidor, BR-Y03) --------
-- El ingreso por celular se resuelve en el servidor: este correo NUNCA viaja al
-- navegador, y un celular que no existe recibe el mismo error que una contraseña
-- equivocada. Solo un celular con `login_enabled` resuelve.
create function buyer_login_email_for_phone(p_phone text)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select b.email
    from buyer_identifiers i
    join buyer_accounts b on b.id = i.buyer_account_id
   where i.kind = 'phone'
     and i.value = p_phone
     and i.login_enabled
     and app_feature_enabled('buyer_portal')
$$;

-- 7.5 Lo que ve el comprador de su cuenta ----------------------------------------
create function buyer_profile()
returns table (
  account_id          uuid,
  full_name           text,
  email               text,
  phone_e164          text,
  phone_country       text,
  phone_login_enabled boolean,
  phone_in_conflict   boolean,
  terms_version       text,
  privacy_version     text,
  marketing_accepted  boolean,
  has_internal_access boolean,
  created_at          timestamptz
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
  select b.id, b.full_name, b.email, b.phone_e164, b.phone_country,
         coalesce(ph.login_enabled, false), coalesce(ph.in_conflict, false),
         (select c.version from buyer_consents c
           where c.buyer_account_id = b.id and c.document = 'terms'
           order by c.recorded_at desc, c.id desc limit 1),
         (select c.version from buyer_consents c
           where c.buyer_account_id = b.id and c.document = 'privacy'
           order by c.recorded_at desc, c.id desc limit 1),
         coalesce((select c.accepted from buyer_consents c
                    where c.buyer_account_id = b.id and c.document = 'marketing'
                    order by c.recorded_at desc, c.id desc limit 1), false),
         (select s.has_internal_access from buyer_session_state() s),
         b.created_at
    from buyer_accounts b
    left join buyer_identifiers ph on ph.buyer_account_id = b.id and ph.kind = 'phone'
   where b.id = v_buyer.id;
end;
$$;

-- 7.6 Cambiar nombre o celular (BR-Y06) --------------------------------------------
-- Cambia la cuenta y NADA MAS: los clientes de los vendedores y los datos de las
-- solicitudes ya enviadas se quedan como estaban. Un celular nuevo vuelve a
-- reclamarse para ingresar.
create function buyer_update_profile(p_full_name text, p_phone text, p_phone_country text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer   buyer_accounts%rowtype := require_buyer();
  v_problem text;
begin
  v_problem := coalesce(buyer_name_problem(p_full_name), buyer_phone_problem(p_phone));
  if v_problem is not null then
    raise exception '%', v_problem;
  end if;
  if p_phone_country is null or p_phone_country !~ '^[A-Z]{2}$' then
    raise exception 'Elige el país de tu celular.';
  end if;

  if p_full_name = v_buyer.full_name and p_phone = v_buyer.phone_e164
     and p_phone_country = v_buyer.phone_country then
    return;
  end if;

  update buyer_accounts b
     set full_name = p_full_name, phone_e164 = p_phone, phone_country = p_phone_country
   where b.id = v_buyer.id;

  if p_phone <> v_buyer.phone_e164 then
    update buyer_identifiers i
       set value = p_phone, login_enabled = false, in_conflict = false, verified_at = null
     where i.buyer_account_id = v_buyer.id and i.kind = 'phone';
    perform buyer_claim_phone(v_buyer.id);
  end if;

  perform buyer_write_event(
    v_buyer.id, 'buyer.update_profile',
    jsonb_build_object('name_changed', p_full_name <> v_buyer.full_name,
                       'phone_changed', p_phone <> v_buyer.phone_e164),
    null
  );
end;
$$;

-- 7.7 La autorizacion comercial, opcional y aparte (BR-Y04) ------------------------
create function buyer_set_marketing_consent(p_accepted boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
begin
  insert into buyer_consents (buyer_account_id, document, version, accepted, source)
  values (v_buyer.id, 'marketing', buyer_consent_version('marketing'), coalesce(p_accepted, false), 'account');
  perform buyer_write_event(v_buyer.id, 'buyer.marketing_consent', null,
                            jsonb_build_object('accepted', coalesce(p_accepted, false)));
end;
$$;

-- =============================================================================
-- 8. Los carritos (BR-Y07..BR-Y10)
--
-- Un carrito es una lista guardada en la cuenta, por vendedor y rifa. Añadir no
-- reserva nada; solo se añade lo que el catalogo publica en ese momento, y se
-- nombra por sus numeros, que identifican la boleta dentro de su rifa (BR-N04).
-- =============================================================================

-- 8.1 Añadir una boleta, con la cuenta ya resuelta (uso interno) ----------------
create function buyer_cart_add_for(
  p_buyer_id uuid,
  p_slug     text,
  p_daily    text,
  p_weekly   text
)
returns table (outcome text, cart_id uuid, item_id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_profile uuid;
  v_org     uuid;
  v_raffle  uuid;
  v_ticket  tickets%rowtype;
  v_weekly  text := nullif(btrim(coalesce(p_weekly, '')), '');
  v_daily   text := btrim(coalesce(p_daily, ''));
  v_cart    uuid;
  v_item    uuid;
begin
  if v_daily !~ '^[0-9]{1,4}$' or (v_weekly is not null and v_weekly !~ '^[0-9]{1,4}$') then
    return query select 'not_found'::text, null::uuid, null::uuid;
    return;
  end if;

  select c.profile_id, c.organization_id, c.raffle_id
    into v_profile, v_org, v_raffle
    from public_catalog_membership(p_slug) c;

  if v_profile is null then
    return query select 'catalog_closed'::text, null::uuid, null::uuid;
    return;
  end if;

  select t.* into v_ticket
    from tickets t
   where t.raffle_id = v_raffle
     and t.organization_id = v_org
     and t.seller_id = v_profile
     and t.daily_number = v_daily
     and t.weekly_number is not distinct from v_weekly;

  if not found then
    return query select 'not_found'::text, null::uuid, null::uuid;
    return;
  end if;

  insert into buyer_carts (buyer_account_id, organization_id, seller_id, raffle_id, catalog_slug)
  values (p_buyer_id, v_org, v_profile, v_raffle, p_slug)
  on conflict (buyer_account_id, seller_id, raffle_id)
  do update set catalog_slug = excluded.catalog_slug, updated_at = now()
  returning id into v_cart;

  select i.id into v_item from buyer_cart_items i where i.cart_id = v_cart and i.ticket_id = v_ticket.id;
  if v_item is not null then
    return query select 'already'::text, v_cart, v_item;
    return;
  end if;

  if v_ticket.inventory_status <> 'available' or v_ticket.client_id is not null
     or ticket_hold_is_active(v_ticket.id) then
    return query select 'unavailable'::text, v_cart, null::uuid;
    return;
  end if;

  insert into buyer_cart_items (cart_id, organization_id, ticket_id)
  values (v_cart, v_org, v_ticket.id)
  on conflict (cart_id, ticket_id) do nothing
  returning id into v_item;

  if v_item is null then
    select i.id into v_item from buyer_cart_items i where i.cart_id = v_cart and i.ticket_id = v_ticket.id;
    return query select 'already'::text, v_cart, v_item;
    return;
  end if;

  return query select 'added'::text, v_cart, v_item;
end;
$$;

create function buyer_cart_add(p_slug text, p_daily text, p_weekly text default null)
returns table (outcome text, cart_id uuid, item_id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
begin
  return query select * from buyer_cart_add_for(v_buyer.id, p_slug, p_daily, p_weekly);
end;
$$;

-- 8.2 Pasar a la cuenta lo elegido sin sesion (BR-Y08) ---------------------------
-- Cada elemento dice que paso con el, en el mismo orden: «added», «already»,
-- «unavailable» (ya no se publica), «not_found» o «catalog_closed». Nada se
-- sustituye por otro numero.
create function buyer_cart_merge(p_items jsonb)
returns table (item_index integer, outcome text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
  v_item  record;
  v_out   text;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'No llegaron las boletas elegidas. Vuelve a intentarlo.';
  end if;
  if jsonb_array_length(p_items) > buyer_cart_merge_max_items() then
    raise exception 'Se pueden guardar hasta % boletas por vez.', buyer_cart_merge_max_items();
  end if;

  for v_item in
    select (e.ordinality - 1)::integer as idx, e.value as value
      from jsonb_array_elements(p_items) with ordinality e
  loop
    if jsonb_typeof(v_item.value) <> 'object' then
      v_out := 'not_found';
    else
      select a.outcome into v_out
        from buyer_cart_add_for(v_buyer.id, v_item.value ->> 'slug', v_item.value ->> 'daily',
                                v_item.value ->> 'weekly') a;
    end if;
    item_index := v_item.idx;
    outcome := v_out;
    return next;
  end loop;
end;
$$;

-- Lo mismo justo despues del registro, cuando el correo todavia no esta
-- verificado y no hay sesion: lo llama SOLO el servidor, con el usuario de Auth
-- que acaba de crear. Asi lo elegido sigue en la cuenta aunque el correo se abra
-- en otro telefono (BR-Y08).
create function buyer_cart_merge_for_new_account(p_auth_user_id uuid, p_items jsonb)
returns table (item_index integer, outcome text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_account uuid;
  v_item    record;
  v_out     text;
begin
  perform buyer_portal_require_enabled();

  select b.id into v_account from buyer_accounts b where b.auth_user_id = p_auth_user_id;
  if v_account is null then
    raise exception 'La cuenta de comprador no existe.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    return;
  end if;
  if jsonb_array_length(p_items) > buyer_cart_merge_max_items() then
    raise exception 'Se pueden guardar hasta % boletas por vez.', buyer_cart_merge_max_items();
  end if;

  for v_item in
    select (e.ordinality - 1)::integer as idx, e.value as value
      from jsonb_array_elements(p_items) with ordinality e
  loop
    if jsonb_typeof(v_item.value) <> 'object' then
      v_out := 'not_found';
    else
      select a.outcome into v_out
        from buyer_cart_add_for(v_account, v_item.value ->> 'slug', v_item.value ->> 'daily',
                                v_item.value ->> 'weekly') a;
    end if;
    item_index := v_item.idx;
    outcome := v_out;
    return next;
  end loop;
end;
$$;

-- 8.3 Quitar ---------------------------------------------------------------------
create function buyer_cart_remove(p_item_ids uuid[])
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer   buyer_accounts%rowtype := require_buyer();
  v_removed integer;
begin
  delete from buyer_cart_items i
   using buyer_carts c
   where i.cart_id = c.id
     and c.buyer_account_id = v_buyer.id
     and i.id = any (coalesce(p_item_ids, array[]::uuid[]));
  get diagnostics v_removed = row_count;
  return v_removed;
end;
$$;

-- Quitar por sus numeros, desde el catalogo.
create function buyer_cart_remove_numbers(p_slug text, p_daily text, p_weekly text default null)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer   buyer_accounts%rowtype := require_buyer();
  v_removed integer;
begin
  delete from buyer_cart_items i
   using buyer_carts c, tickets t, public_catalog_membership(p_slug) m
   where i.cart_id = c.id
     and c.buyer_account_id = v_buyer.id
     and c.seller_id = m.profile_id
     and c.raffle_id = m.raffle_id
     and t.id = i.ticket_id
     and t.daily_number = btrim(coalesce(p_daily, ''))
     and t.weekly_number is not distinct from nullif(btrim(coalesce(p_weekly, '')), '');
  get diagnostics v_removed = row_count;
  return v_removed;
end;
$$;

create function buyer_cart_remove_unavailable(p_cart_id uuid)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer   buyer_accounts%rowtype := require_buyer();
  v_removed integer;
begin
  delete from buyer_cart_items i
   using buyer_carts c
   where i.cart_id = c.id
     and c.id = p_cart_id
     and c.buyer_account_id = v_buyer.id
     and not exists (
       select 1 from tickets t
        where t.id = i.ticket_id
          and t.seller_id = c.seller_id
          and t.raffle_id = c.raffle_id
          and t.inventory_status = 'available'
          and t.client_id is null
          and not ticket_hold_is_active(t.id)
     );
  get diagnostics v_removed = row_count;
  return v_removed;
end;
$$;

-- 8.4 Los carritos de la cuenta ---------------------------------------------------
-- Uno por vendedor y rifa, con su catalogo vigente si sigue abierto. Los vacios
-- no se listan.
create function buyer_cart_list(p_cart_id uuid default null)
returns table (
  cart_id             uuid,
  catalog_slug        text,
  catalog_open        boolean,
  seller_name         text,
  seller_alias        text,
  seller_whatsapp     text,
  organization_name   text,
  raffle_name         text,
  ticket_price        bigint,
  item_count          bigint,
  available_count     bigint,
  number_group_count  smallint,
  first_group_name    text,
  first_group_digits  smallint,
  second_group_name   text,
  second_group_digits smallint,
  reservation_minutes integer,
  updated_at          timestamptz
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
  select c.id,
         case when buyer_catalog_open(c.organization_id, c.seller_id, c.raffle_id)
              then m.public_slug end,
         buyer_catalog_open(c.organization_id, c.seller_id, c.raffle_id),
         sp.full_name, sp.alias, m.public_whatsapp_number, o.name, r.name, r.ticket_price,
         s.item_count, s.available_count,
         r.number_group_count, r.first_group_name, r.first_group_digits,
         r.second_group_name, r.second_group_digits,
         (select p.duration_minutes from buyer_reservation_policy(c.raffle_id) p),
         c.updated_at
    from buyer_carts c
    join profiles sp on sp.id = c.seller_id
    join organizations o on o.id = c.organization_id
    join raffles r on r.id = c.raffle_id
    left join memberships m on m.profile_id = c.seller_id and m.organization_id = c.organization_id
    cross join lateral (
      select count(*) as item_count,
             count(*) filter (
               where t.seller_id = c.seller_id
                 and t.inventory_status = 'available'
                 and t.client_id is null
                 and not exists (select 1 from ticket_holds h
                                  where h.ticket_id = t.id and h.ended_at is null
                                    and h.expires_at > now())
             ) as available_count
        from buyer_cart_items i
        join tickets t on t.id = i.ticket_id
       where i.cart_id = c.id
    ) s
   where c.buyer_account_id = v_buyer.id
     and (p_cart_id is null or c.id = p_cart_id)
     and (p_cart_id is not null or s.item_count > 0)
   order by c.updated_at desc, c.id;
end;
$$;

create function buyer_cart_item_list(p_cart_id uuid, p_limit integer default 50, p_offset integer default 0)
returns table (
  item_id       uuid,
  daily_number  text,
  weekly_number text,
  availability  text,
  added_at      timestamptz,
  total_count   bigint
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
  select i.id, t.daily_number, t.weekly_number,
         case
           when t.seller_id = c.seller_id and t.raffle_id = c.raffle_id
                and t.inventory_status = 'available' and t.client_id is null
                and not exists (select 1 from ticket_holds h
                                 where h.ticket_id = t.id and h.ended_at is null
                                   and h.expires_at > now())
             then 'available'
           else 'unavailable'
         end,
         i.added_at,
         count(*) over ()
    from buyer_cart_items i
    join buyer_carts c on c.id = i.cart_id
    join tickets t on t.id = i.ticket_id
   where c.id = p_cart_id
     and c.buyer_account_id = v_buyer.id
   order by t.daily_number, t.weekly_number nulls first, i.id
   limit least(greatest(coalesce(p_limit, 50), 1), 200)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- Cuales de las boletas que se estan viendo en un catalogo ya estan en el carrito.
-- Recibe solo las de la pagina: nunca recorre el carrito entero.
create function buyer_cart_marks(p_slug text, p_numbers jsonb)
returns table (daily_number text, weekly_number text, cart_count bigint)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer  buyer_accounts%rowtype := require_buyer();
  v_cart   uuid;
  v_count  bigint;
begin
  select c.id into v_cart
    from buyer_carts c
    join public_catalog_membership(p_slug) m
      on m.profile_id = c.seller_id and m.raffle_id = c.raffle_id
   where c.buyer_account_id = v_buyer.id;

  if v_cart is null then
    return;
  end if;

  select count(*) into v_count from buyer_cart_items i where i.cart_id = v_cart;

  return query
  select t.daily_number, t.weekly_number, v_count
    from buyer_cart_items i
    join tickets t on t.id = i.ticket_id
    join jsonb_array_elements(case when jsonb_typeof(p_numbers) = 'array' then p_numbers else '[]'::jsonb end) n
      on t.daily_number = n.value ->> 'daily'
     and t.weekly_number is not distinct from nullif(n.value ->> 'weekly', '')
   where i.cart_id = v_cart;

  -- Sin ninguna marca en esta pagina, la cifra del carrito sigue haciendo falta.
  if not found then
    return query select null::text, null::text, v_count;
  end if;
end;
$$;

-- =============================================================================
-- 9. La solicitud: confirmar el carrito y reservar (BR-Y12..BR-Y15)
--
-- La reserva empieza cuando ESTA funcion confirma, con la hora de la base. Todo
-- o nada: si una sola boleta del bloque ya no se puede pedir, no se crea nada y
-- se devuelve cuales, para que el comprador las revise (BR-Y15). Nada se
-- sustituye por otro numero. Repetir la misma confirmacion —recargar, otra
-- pestaña, una respuesta perdida— devuelve la misma solicitud con su mismo plazo.
-- =============================================================================

create function buyer_notify_request(p_request_id uuid)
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

  -- La campana es la fuente durable (BR-V01). `data` lleva lo que la frase
  -- necesita y nada del dinero ni del contacto.
  insert into notifications (
    organization_id, recipient_profile_id, actor_profile_id,
    kind, entity_type, entity_id, data
  ) values (
    v_request.organization_id, v_request.seller_id, null,
    'buyer_request.submitted', 'buyer_request', v_request.id,
    jsonb_build_object(
      'reference', v_request.reference,
      'line_count', v_request.line_count,
      'raffle_name', v_raffle_name,
      'buyer_first_name', split_part(v_request.buyer_name, ' ', 1)
    )
  )
  on conflict do nothing
  returning id into v_notification;

  -- La cola del push, en la misma transaccion y solo si hay a quien enviarselo
  -- (BR-V02). Lleva el tipo y la solicitud, nada personal (BR-V05). Si el envio
  -- falla despues, la solicitud y su campana siguen ahi.
  if v_notification is not null and exists (
    select 1 from push_subscriptions s
     where s.profile_id = v_request.seller_id and s.revoked_at is null
  ) then
    insert into push_outbox (notification_id, payload)
    values (v_notification,
            jsonb_build_object('kind', 'buyer_request.submitted', 'entity_id', v_request.id));
  end if;
end;
$$;

create function buyer_submit_cart(p_cart_id uuid, p_request_key uuid)
returns table (
  outcome           text,
  request_id        uuid,
  reference         text,
  expires_at        timestamptz,
  line_count        integer,
  remaining_count   bigint,
  unavailable_items jsonb,
  server_now        timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer   buyer_accounts%rowtype := require_buyer();
  v_cart    buyer_carts%rowtype;
  v_request buyer_requests%rowtype;
  v_items   uuid[];
  v_tickets uuid[];
  v_bad     jsonb;
  v_minutes integer;
  v_now     timestamptz := now();
  v_count   integer;
begin
  if p_request_key is null then
    raise exception 'Falta el identificador de la solicitud. Vuelve a cargar la página.';
  end if;

  -- La misma confirmacion otra vez: la misma respuesta, sin tocar nada.
  select * into v_request
    from buyer_requests r
   where r.buyer_account_id = v_buyer.id and r.request_key = p_request_key;
  if found then
    return query
    select 'already_submitted'::text, v_request.id, v_request.reference, v_request.expires_at,
           v_request.line_count,
           (select count(*) from buyer_cart_items i where i.cart_id = v_request.cart_id),
           '[]'::jsonb, v_now;
    return;
  end if;

  -- El carrito, bloqueado: dos confirmaciones del mismo carrito van en fila.
  select * into v_cart
    from buyer_carts c
   where c.id = p_cart_id and c.buyer_account_id = v_buyer.id
   for update;
  if not found then
    raise exception 'Este carrito no existe o no es tuyo.';
  end if;

  -- La primera que pidio lo mismo pudo terminar mientras esta esperaba.
  select * into v_request
    from buyer_requests r
   where r.buyer_account_id = v_buyer.id and r.request_key = p_request_key;
  if found then
    return query
    select 'already_submitted'::text, v_request.id, v_request.reference, v_request.expires_at,
           v_request.line_count,
           (select count(*) from buyer_cart_items i where i.cart_id = v_request.cart_id),
           '[]'::jsonb, v_now;
    return;
  end if;

  if not buyer_catalog_open(v_cart.organization_id, v_cart.seller_id, v_cart.raffle_id) then
    raise exception 'Este catálogo ya no recibe solicitudes. Escríbele al vendedor para saber si sigue vendiendo.';
  end if;

  -- El bloque: las primeras boletas del carrito en orden de numero, hasta el
  -- tope tecnico de una solicitud.
  select array_agg(x.id), array_agg(x.ticket_id order by x.ticket_id)
    into v_items, v_tickets
    from (
      select i.id, i.ticket_id
        from buyer_cart_items i
        join tickets t on t.id = i.ticket_id
       where i.cart_id = v_cart.id
       order by t.daily_number, t.weekly_number nulls first, i.id
       limit buyer_request_max_lines()
    ) x;

  if v_items is null then
    raise exception 'Tu carrito está vacío. Elige al menos una boleta.';
  end if;

  -- Las boletas, bloqueadas en orden de id: frente a otra solicitud, a una venta
  -- del vendedor o a un cambio del personal, gana la primera en confirmar.
  perform 1 from tickets t where t.id = any (v_tickets) order by t.id for update;

  -- Los apartados vencidos que nadie cerro, se cierran ahora (BR-I22).
  update ticket_holds h
     set ended_at = h.expires_at, end_reason = 'expired'
   where h.ticket_id = any (v_tickets)
     and h.ended_at is null
     and h.expires_at <= v_now;

  select coalesce(jsonb_agg(jsonb_build_object('item_id', i.id,
                                               'daily_number', t.daily_number,
                                               'weekly_number', t.weekly_number)
                            order by t.daily_number, t.weekly_number), '[]'::jsonb)
    into v_bad
    from buyer_cart_items i
    join tickets t on t.id = i.ticket_id
   where i.id = any (v_items)
     and not (
       t.seller_id = v_cart.seller_id
       and t.raffle_id = v_cart.raffle_id
       and t.organization_id = v_cart.organization_id
       and t.inventory_status = 'available'
       and t.client_id is null
       and not exists (select 1 from ticket_holds h
                        where h.ticket_id = t.id and h.ended_at is null and h.expires_at > v_now)
     );

  if jsonb_array_length(v_bad) > 0 then
    return query
    select 'unavailable'::text, null::uuid, null::text, null::timestamptz, null::integer,
           (select count(*) from buyer_cart_items i where i.cart_id = v_cart.id),
           v_bad, v_now;
    return;
  end if;

  select p.duration_minutes into v_minutes from buyer_reservation_policy(v_cart.raffle_id) p;
  v_count := array_length(v_items, 1);

  insert into buyer_requests (
    reference, buyer_account_id, organization_id, seller_id, raffle_id, cart_id, request_key,
    buyer_name, buyer_email, buyer_phone, line_count, reservation_minutes, submitted_at, expires_at
  ) values (
    buyer_request_new_reference(), v_buyer.id, v_cart.organization_id, v_cart.seller_id,
    v_cart.raffle_id, v_cart.id, p_request_key, v_buyer.full_name, v_buyer.email,
    v_buyer.phone_e164, v_count, v_minutes, v_now, v_now + make_interval(mins => v_minutes)
  )
  returning * into v_request;

  -- Cada linea con su apartado publico. Los identificadores se generan una vez
  -- (la CTE se materializa) y el apartado usa el de la linea como solicitud. Una
  -- CTE que escribe se ejecuta siempre, se lea o no.
  with picked as materialized (
    select i.ticket_id,
           row_number() over (order by t.daily_number, t.weekly_number nulls first, i.id)::integer as pos,
           gen_random_uuid() as line_id,
           gen_random_uuid() as hold_id
      from buyer_cart_items i
      join tickets t on t.id = i.ticket_id
     where i.id = any (v_items)
  ), holds as (
    insert into ticket_holds (id, organization_id, raffle_id, ticket_id, seller_id, request_id,
                              kind, started_at, expires_at)
    select p.hold_id, v_cart.organization_id, v_cart.raffle_id, p.ticket_id, v_cart.seller_id,
           p.line_id, 'public', v_now, v_request.expires_at
      from picked p
    returning 1
  )
  insert into buyer_request_lines (id, request_id, organization_id, ticket_id, hold_id, position)
  select p.line_id, v_request.id, v_cart.organization_id, p.ticket_id, p.hold_id, p.pos
    from picked p;

  delete from buyer_cart_items i where i.id = any (v_items);
  update buyer_carts c set updated_at = v_now where c.id = v_cart.id;

  perform buyer_notify_request(v_request.id);

  perform buyer_write_audit(
    v_request.organization_id, 'buyer_request.submit', 'buyer_request', v_request.id,
    jsonb_build_object('buyer_account_id', v_buyer.id, 'seller_id', v_request.seller_id,
                       'raffle_id', v_request.raffle_id, 'line_count', v_count,
                       'reservation_minutes', v_minutes, 'expires_at', v_request.expires_at)
  );
  perform buyer_write_event(v_buyer.id, 'buyer.request_submit', null,
                            jsonb_build_object('request_id', v_request.id, 'line_count', v_count));

  return query
  select 'submitted'::text, v_request.id, v_request.reference, v_request.expires_at, v_count,
         (select count(*) from buyer_cart_items i where i.cart_id = v_cart.id),
         '[]'::jsonb, v_now;
end;
$$;

-- =============================================================================
-- 10. Lo que ve el comprador: solicitudes, compras, coincidencias y vinculos
-- =============================================================================

-- 10.1 Sus solicitudes ------------------------------------------------------------
create function buyer_requests_list(
  p_state     text default null,
  p_seller_id uuid default null,
  p_raffle_id uuid default null,
  p_limit     integer default 20,
  p_offset    integer default 0
)
returns table (
  request_id        uuid,
  reference         text,
  seller_id         uuid,
  seller_name       text,
  seller_alias      text,
  organization_name text,
  raffle_id         uuid,
  raffle_name       text,
  line_count        integer,
  assigned_count    integer,
  returned_count    integer,
  state             text,
  submitted_at      timestamptz,
  expires_at        timestamptz,
  server_now        timestamptz,
  total_count       bigint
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
  select r.id, r.reference, r.seller_id, sp.full_name, sp.alias, o.name, r.raffle_id, ra.name,
         r.line_count, r.assigned_count, r.returned_count,
         buyer_request_state(r.line_count, r.assigned_count, r.returned_count, r.expires_at),
         r.submitted_at, r.expires_at, now(), count(*) over ()
    from buyer_requests r
    join profiles sp on sp.id = r.seller_id
    join organizations o on o.id = r.organization_id
    join raffles ra on ra.id = r.raffle_id
   where r.buyer_account_id = v_buyer.id
     and (p_seller_id is null or r.seller_id = p_seller_id)
     and (p_raffle_id is null or r.raffle_id = p_raffle_id)
     and (p_state is null
          or (p_state = 'open' and buyer_request_state(r.line_count, r.assigned_count,
                                                        r.returned_count, r.expires_at) in ('new', 'partial'))
          or buyer_request_state(r.line_count, r.assigned_count, r.returned_count, r.expires_at) = p_state)
   order by r.submitted_at desc, r.id desc
   limit least(greatest(coalesce(p_limit, 20), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- 10.2 Una solicitud y sus lineas -------------------------------------------------
create function buyer_request_detail(p_request_id uuid)
returns table (
  request_id          uuid,
  reference           text,
  seller_name         text,
  seller_alias        text,
  seller_whatsapp     text,
  organization_name   text,
  raffle_name         text,
  ticket_price        bigint,
  number_group_count  smallint,
  first_group_name    text,
  first_group_digits  smallint,
  second_group_name   text,
  second_group_digits smallint,
  line_count          integer,
  assigned_count      integer,
  returned_count      integer,
  reserved_count      bigint,
  state               text,
  reservation_minutes integer,
  submitted_at        timestamptz,
  expires_at          timestamptz,
  catalog_slug        text,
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
  select r.id, r.reference, sp.full_name, sp.alias, m.public_whatsapp_number, o.name, ra.name,
         ra.ticket_price, ra.number_group_count, ra.first_group_name, ra.first_group_digits,
         ra.second_group_name, ra.second_group_digits,
         r.line_count, r.assigned_count, r.returned_count,
         (select count(*) from buyer_request_lines l
            join ticket_holds h on h.id = l.hold_id
           where l.request_id = r.id and l.status = 'pending'
             and h.ended_at is null and h.expires_at > now()),
         buyer_request_state(r.line_count, r.assigned_count, r.returned_count, r.expires_at),
         r.reservation_minutes, r.submitted_at, r.expires_at,
         case when buyer_catalog_open(r.organization_id, r.seller_id, r.raffle_id)
              then m.public_slug end,
         now()
    from buyer_requests r
    join profiles sp on sp.id = r.seller_id
    join organizations o on o.id = r.organization_id
    join raffles ra on ra.id = r.raffle_id
    left join memberships m on m.profile_id = r.seller_id and m.organization_id = r.organization_id
   where r.id = p_request_id
     and r.buyer_account_id = v_buyer.id;
end;
$$;

-- Lo que el comprador ve de cada linea: reservada, reserva vencida, asignada o
-- devuelta, y la compra que salio de ella mientras siga siendo suya.
create function buyer_request_line_list(p_request_id uuid, p_limit integer default 50, p_offset integer default 0)
returns table (
  line_id       uuid,
  daily_number  text,
  weekly_number text,
  status        text,
  purchase_id   uuid,
  total_count   bigint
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
  if not exists (select 1 from buyer_requests r
                  where r.id = p_request_id and r.buyer_account_id = v_buyer.id) then
    return;
  end if;

  return query
  select l.id, t.daily_number, t.weekly_number,
         case
           when l.status = 'assigned' then 'assigned'
           when l.status = 'returned' then 'returned'
           when h.ended_at is null and h.expires_at > now() then 'reserved'
           else 'expired'
         end,
         (select p.id from buyer_purchases p
           where p.request_line_id = l.id and p.buyer_account_id = v_buyer.id
           order by p.started_at desc limit 1),
         count(*) over ()
    from buyer_request_lines l
    join tickets t on t.id = l.ticket_id
    join ticket_holds h on h.id = l.hold_id
   where l.request_id = p_request_id
   order by l.position
   limit least(greatest(coalesce(p_limit, 50), 1), 200)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- 10.3 Sus boletas (BR-Y26..BR-Y28) -------------------------------------------------
-- Una vigente se lee de la boleta: numeros, precio, abonado y saldo de HOY. Una
-- que dejo de ser suya conserva lo que tenia, sin nada de lo que paso despues.
create function buyer_tickets(
  p_seller_id      uuid default null,
  p_raffle_id      uuid default null,
  p_payment_status text default null,
  p_current        text default null,
  p_limit          integer default 20,
  p_offset         integer default 0
)
returns table (
  purchase_id         uuid,
  seller_id           uuid,
  seller_name         text,
  seller_alias        text,
  organization_name   text,
  raffle_id           uuid,
  raffle_name         text,
  number_group_count  smallint,
  first_group_name    text,
  first_group_digits  smallint,
  second_group_name   text,
  second_group_digits smallint,
  daily_number        text,
  weekly_number       text,
  sale_date           date,
  sale_price          bigint,
  paid_amount         bigint,
  pending_amount      bigint,
  payment_status      text,
  is_current          boolean,
  ended_at            timestamptz,
  end_reason          text,
  total_count         bigint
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
$$;

-- Los vendedores y las rifas de las que tiene algo, para los filtros.
create function buyer_filter_options()
returns table (kind text, id uuid, label text, detail text)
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
$$;

create function buyer_ticket_detail(p_purchase_id uuid)
returns table (
  purchase_id         uuid,
  seller_name         text,
  seller_alias        text,
  seller_whatsapp     text,
  organization_name   text,
  raffle_name         text,
  raffle_status       raffle_status,
  number_group_count  smallint,
  first_group_name    text,
  first_group_digits  smallint,
  second_group_name   text,
  second_group_digits smallint,
  daily_number        text,
  weekly_number       text,
  sale_date           date,
  sale_price          bigint,
  paid_amount         bigint,
  pending_amount      bigint,
  payment_status      text,
  is_current          boolean,
  started_at          timestamptz,
  ended_at            timestamptz,
  end_reason          text,
  source              text,
  request_reference   text,
  request_id          uuid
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
$$;

-- Los abonos de una compra VIGENTE: fecha, valor, forma y si se anulo. Nunca las
-- notas del vendedor (BR-Y25). Una boleta con abonos no cambia de cliente ni se
-- libera (BR-I13, BR-I14), asi que todos sus abonos son de esta venta.
create function buyer_ticket_payments(p_purchase_id uuid)
returns table (
  payment_date   date,
  amount         bigint,
  payment_method payment_method,
  is_voided      boolean,
  recorded_at    timestamptz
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
  select pay.payment_date, pa.amount, pay.payment_method, pay.voided_at is not null, pay.created_at
    from buyer_purchases p
    join payment_allocations pa on pa.ticket_id = p.ticket_id
    join payments pay on pay.id = pa.payment_id and pay.client_id = p.client_id
   where p.id = p_purchase_id
     and p.buyer_account_id = v_buyer.id
     and p.ended_at is null
   order by pay.payment_date desc, pay.created_at desc, pa.id desc;
end;
$$;

-- Las coincidencias de una compra vigente, con los textos de siempre: una
-- coincidencia no es un premio confirmado (BR-L15). El premio, si el sistema lo
-- relaciono, con la version que se aplico (BR-J09).
create function buyer_ticket_matches(p_purchase_id uuid)
returns table (
  lottery_code     lottery_code,
  draw_number      text,
  reference_date   date,
  winning_number   text,
  in_conflict      boolean,
  match_field      lottery_match_field,
  matched_number   text,
  prize_title      text,
  prize_digits     raffle_prize_digits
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
  select s.lottery_code, s.draw_number, s.reference_date, lr.winning_number,
         (lr.validation_status = 'conflict' or lr.conflicting_winning_number is not null),
         m.match_field, m.matched_number, v.title, v.digits
    from buyer_purchases p
    join lottery_ticket_matches m
      on m.ticket_id = p.ticket_id and m.client_id = p.client_id and m.assignment_status = 'sold'
    join lottery_results lr on lr.id = m.result_id
    join lottery_draw_schedules s on s.id = lr.schedule_id
    left join lottery_ticket_match_prizes mp on mp.match_id = m.id
    left join raffle_prize_versions v on v.id = mp.prize_version_id
   where p.id = p_purchase_id
     and p.buyer_account_id = v_buyer.id
     and p.ended_at is null
   order by s.reference_date desc, s.lottery_code, m.match_field;
end;
$$;

-- 10.4 Vincular compras anteriores (BR-Y17..BR-Y19) ---------------------------------
-- El vendedor lo propone desde una solicitud; el comprador lo acepta o lo
-- rechaza con su sesion. Antes de aceptar ve quien lo propone, cuantas boletas
-- vigentes tiene ese cliente y si el celular que el vendedor tiene registrado
-- coincide con el suyo: ni el nombre ni el celular de ese cliente salen de la
-- cartera.
create function buyer_link_proposals()
returns table (
  link_id           uuid,
  seller_name       text,
  seller_alias      text,
  organization_name text,
  proposed_at       timestamptz,
  ticket_count      bigint,
  phone_matches     boolean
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
  select k.id, sp.full_name, sp.alias, o.name, k.proposed_at,
         (select count(*) from tickets t
           where t.client_id = k.client_id and t.inventory_status = 'assigned'),
         regexp_replace(c.phone, '[^0-9]', '', 'g') in (
           regexp_replace(v_buyer.phone_e164, '[^0-9]', '', 'g'),
           case when v_buyer.phone_e164 like '+57%' then substr(v_buyer.phone_e164, 4) end
         )
    from buyer_client_links k
    join clients c on c.id = k.client_id
    join profiles sp on sp.id = k.seller_id
    join organizations o on o.id = k.organization_id
   where k.buyer_account_id = v_buyer.id
     and k.status = 'proposed'
   order by k.proposed_at desc;
end;
$$;

create function buyer_respond_link(p_link_id uuid, p_accept boolean)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer buyer_accounts%rowtype := require_buyer();
  v_link  buyer_client_links%rowtype;
  v_count integer := 0;
begin
  select * into v_link
    from buyer_client_links k
   where k.id = p_link_id and k.buyer_account_id = v_buyer.id
   for update;
  if not found then
    raise exception 'Esta propuesta no existe o no es para ti.';
  end if;

  if v_link.status = 'active' and coalesce(p_accept, false) then
    return 'already_accepted';
  end if;
  if v_link.status = 'rejected' and not coalesce(p_accept, false) then
    return 'already_rejected';
  end if;
  if v_link.status <> 'proposed' then
    raise exception 'Esta propuesta ya se respondió.';
  end if;

  if coalesce(p_accept, false) then
    update buyer_client_links k
       set status = 'active', activated_at = now()
     where k.id = v_link.id;

    -- Las ventas vigentes de ese cliente pasan a verse en la cuenta. Las que ya
    -- se ven —por una solicitud— no se duplican.
    insert into buyer_purchases (
      buyer_account_id, organization_id, seller_id, raffle_id, ticket_id, client_id, source,
      link_id, started_at, sale_date, sale_price, daily_number, weekly_number
    )
    select v_buyer.id, t.organization_id, t.seller_id, t.raffle_id, t.id, t.client_id, 'link',
           v_link.id, coalesce(t.assigned_at, now()), coalesce(t.sale_date, today_bogota()),
           coalesce(t.sale_price, 0), t.daily_number, t.weekly_number
      from tickets t
     where t.client_id = v_link.client_id
       and t.inventory_status = 'assigned'
    on conflict (ticket_id) where ended_at is null do nothing;
    get diagnostics v_count = row_count;
  else
    update buyer_client_links k
       set status = 'rejected', rejected_at = now()
     where k.id = v_link.id;
  end if;

  perform buyer_write_audit(
    v_link.organization_id,
    case when coalesce(p_accept, false) then 'buyer_link.accept' else 'buyer_link.reject' end,
    'buyer_client_link', v_link.id,
    jsonb_build_object('buyer_account_id', v_buyer.id, 'client_id', v_link.client_id,
                       'seller_id', v_link.seller_id, 'purchases_added', v_count)
  );
  perform buyer_write_event(
    v_buyer.id,
    case when coalesce(p_accept, false) then 'buyer.link_accept' else 'buyer.link_reject' end,
    null, jsonb_build_object('link_id', v_link.id, 'purchases_added', v_count)
  );

  return case when coalesce(p_accept, false) then 'accepted' else 'rejected' end;
end;
$$;

-- =============================================================================
-- 11. El vendedor: «Carritos» (BR-Y20..BR-Y24)
--
-- Solo el vendedor de la solicitud la ve y la atiende. El personal no tiene
-- ninguna de estas funciones: una solicitud es cartera (BR-Q01).
-- =============================================================================

create function seller_buyer_requests(
  p_state     text default null,
  p_raffle_id uuid default null,
  p_from      date default null,
  p_to        date default null,
  p_search    text default null,
  p_limit     integer default 25,
  p_offset    integer default 0
)
returns table (
  request_id     uuid,
  reference      text,
  buyer_name     text,
  raffle_id      uuid,
  raffle_name    text,
  line_count     integer,
  assigned_count integer,
  returned_count integer,
  state          text,
  submitted_at   timestamptz,
  expires_at     timestamptz,
  server_now     timestamptz,
  total_count    bigint
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid    uuid := require_auth();
  v_search text := nullif(btrim(coalesce(p_search, '')), '');
begin
  perform buyer_portal_require_enabled();

  return query
  select r.id, r.reference, r.buyer_name, r.raffle_id, ra.name,
         r.line_count, r.assigned_count, r.returned_count,
         buyer_request_state(r.line_count, r.assigned_count, r.returned_count, r.expires_at),
         r.submitted_at, r.expires_at, now(), count(*) over ()
    from buyer_requests r
    join raffles ra on ra.id = r.raffle_id
   where r.seller_id = v_uid
     and has_org_role(r.organization_id, array['seller']::app_role[])
     and (p_raffle_id is null or r.raffle_id = p_raffle_id)
     and (p_from is null or (r.submitted_at at time zone 'America/Bogota')::date >= p_from)
     and (p_to is null or (r.submitted_at at time zone 'America/Bogota')::date <= p_to)
     and (v_search is null
          or r.reference ilike '%' || v_search || '%'
          or r.buyer_name ilike '%' || v_search || '%')
     and (p_state is null
          or (p_state = 'open' and buyer_request_state(r.line_count, r.assigned_count,
                                                        r.returned_count, r.expires_at) in ('new', 'partial'))
          or buyer_request_state(r.line_count, r.assigned_count, r.returned_count, r.expires_at) = p_state)
   order by r.submitted_at desc, r.id desc
   limit least(greatest(coalesce(p_limit, 25), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- Cuantas solicitudes tiene abiertas, para el menu.
create function seller_buyer_requests_open_count()
returns bigint
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select count(*)
    from buyer_requests r
   where r.seller_id = auth.uid()
     and app_feature_enabled('buyer_portal')
     and has_org_role(r.organization_id, array['seller']::app_role[])
     and r.assigned_count + r.returned_count < r.line_count
     and r.expires_at > now()
$$;

create function seller_buyer_request_detail(p_request_id uuid)
returns table (
  request_id            uuid,
  reference             text,
  buyer_name            text,
  buyer_email           text,
  buyer_phone           text,
  raffle_id             uuid,
  raffle_name           text,
  raffle_status         raffle_status,
  ticket_price          bigint,
  min_sale_price        bigint,
  number_group_count    smallint,
  first_group_name      text,
  first_group_digits    smallint,
  second_group_name     text,
  second_group_digits   smallint,
  line_count            integer,
  assigned_count        integer,
  returned_count        integer,
  reserved_count        bigint,
  state                 text,
  reservation_minutes   integer,
  submitted_at          timestamptz,
  expires_at            timestamptz,
  client_id             uuid,
  client_name           text,
  client_link_status    text,
  suggested_client_id   uuid,
  suggested_client_name text,
  server_now            timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid uuid := require_auth();
begin
  perform buyer_portal_require_enabled();

  return query
  select r.id, r.reference, r.buyer_name, r.buyer_email, r.buyer_phone, r.raffle_id, ra.name,
         ra.status, ra.ticket_price,
         greatest(ra.ticket_price - commission_floor_rate(r.organization_id, r.raffle_id, r.seller_id), 1)::bigint,
         ra.number_group_count, ra.first_group_name, ra.first_group_digits,
         ra.second_group_name, ra.second_group_digits,
         r.line_count, r.assigned_count, r.returned_count,
         (select count(*) from buyer_request_lines l
            join ticket_holds h on h.id = l.hold_id
           where l.request_id = r.id and l.status = 'pending'
             and h.ended_at is null and h.expires_at > now()),
         buyer_request_state(r.line_count, r.assigned_count, r.returned_count, r.expires_at),
         r.reservation_minutes, r.submitted_at, r.expires_at,
         r.client_id, rc.name,
         (select k.status from buyer_client_links k
           where k.client_id = r.client_id and k.buyer_account_id = r.buyer_account_id
           order by k.created_at desc limit 1),
         sg.id, sg.name,
         now()
    from buyer_requests r
    join raffles ra on ra.id = r.raffle_id
    left join clients rc on rc.id = r.client_id
    left join lateral (
      select c.id, c.name
        from buyer_client_links k
        join clients c on c.id = k.client_id
       where k.buyer_account_id = r.buyer_account_id
         and k.seller_id = r.seller_id
         and k.organization_id = r.organization_id
         and k.status = 'active'
         and c.archived_at is null
       order by k.activated_at desc, k.id
       limit 1
    ) sg on r.client_id is null
   where r.id = p_request_id
     and r.seller_id = v_uid
     and has_org_role(r.organization_id, array['seller']::app_role[]);
end;
$$;

-- Los clientes de su cartera ya vinculados con esta cuenta: la primera opcion al
-- asignar, para no crear un cliente nuevo cada vez (BR-Y18).
create function seller_buyer_request_clients(p_request_id uuid)
returns table (client_id uuid, client_name text, client_phone text, activated_at timestamptz)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid uuid := require_auth();
begin
  perform buyer_portal_require_enabled();

  return query
  select c.id, c.name, c.phone, k.activated_at
    from buyer_requests r
    join buyer_client_links k
      on k.buyer_account_id = r.buyer_account_id
     and k.seller_id = r.seller_id
     and k.organization_id = r.organization_id
     and k.status = 'active'
    join clients c on c.id = k.client_id and c.archived_at is null
   where r.id = p_request_id
     and r.seller_id = v_uid
     and has_org_role(r.organization_id, array['seller']::app_role[])
   order by k.activated_at desc, c.name;
end;
$$;

create function seller_buyer_request_lines(
  p_request_id uuid,
  p_status     text default null,
  p_limit      integer default 50,
  p_offset     integer default 0
)
returns table (
  line_id         uuid,
  ticket_id       uuid,
  daily_number    text,
  weekly_number   text,
  status          text,
  received_amount bigint,
  sale_price      bigint,
  resolved_at     timestamptz,
  can_assign      boolean,
  total_count     bigint
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid uuid := require_auth();
begin
  perform buyer_portal_require_enabled();

  if not exists (
    select 1 from buyer_requests r
     where r.id = p_request_id and r.seller_id = v_uid
       and has_org_role(r.organization_id, array['seller']::app_role[])
  ) then
    return;
  end if;

  return query
  with lines as (
    select l.*, t.daily_number as dn, t.weekly_number as wn,
           case
             when l.status = 'assigned' then 'assigned'
             when l.status = 'returned' then 'returned'
             when h.ended_at is null and h.expires_at > now() then 'reserved'
             else 'expired'
           end as line_status,
           (l.status = 'pending'
            and t.seller_id = v_uid
            and t.inventory_status = 'available'
            and t.client_id is null
            and not exists (select 1 from ticket_holds h2
                             where h2.ticket_id = t.id and h2.id <> l.hold_id
                               and h2.ended_at is null and h2.expires_at > now())) as assignable
      from buyer_request_lines l
      join tickets t on t.id = l.ticket_id
      join ticket_holds h on h.id = l.hold_id
     where l.request_id = p_request_id
  )
  select l.id, l.ticket_id, l.dn, l.wn, l.line_status, l.received_amount, l.sale_price,
         l.resolved_at, l.assignable, count(*) over ()
    from lines l
   where p_status is null
      or l.line_status = p_status
      or (p_status = 'pending' and l.line_status in ('reserved', 'expired'))
   order by l.position
   limit least(greatest(coalesce(p_limit, 50), 1), 200)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- Cuales de mis boletas tienen ahora una solicitud en curso. Recibe las de la
-- pagina que se esta viendo: «Mis boletas» marca esas y no deja venderlas por
-- el camino de siempre.
create function seller_ticket_reservations(p_ticket_ids uuid[])
returns table (ticket_id uuid, request_id uuid, reference text, expires_at timestamptz)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select t.id, r.id, r.reference, h.expires_at
    from tickets t
    join buyer_request_lines l on l.ticket_id = t.id and l.status = 'pending'
    join ticket_holds h on h.id = l.hold_id and h.ended_at is null and h.expires_at > now()
    join buyer_requests r on r.id = l.request_id
   where t.id = any (coalesce(p_ticket_ids, array[]::uuid[]))
     and t.seller_id = auth.uid()
     and r.seller_id = auth.uid()
$$;

-- 11.1 Atender boletas de una solicitud (BR-Y20..BR-Y24) ---------------------------
-- UNA operacion atomica de hasta 100 lineas: asignar (con o sin abono) o
-- devolver al catalogo. Todo o nada: si una venta, un abono o una regla falla,
-- no queda ni la venta, ni el abono, ni el estado de la linea. La asignacion es
-- la venta de siempre (`assign_ticket_row`: cliente de su cartera, rifa activa,
-- precio y rebaja) y el abono es el de siempre (`create_payment`: sin sobrepago,
-- reparto exacto), en la misma transaccion. Asignar termina la reserva; despues
-- la boleta es una venta vigente y no vence.
--
-- El cliente: el que ya tiene la solicitud; si todavia no tiene, el que elige el
-- vendedor —uno ya vinculado con esta cuenta, uno nuevo con los datos de la
-- solicitud, o uno de su cartera, que queda PROPUESTO hasta que el comprador lo
-- acepte (BR-Y17)—.
create function seller_process_buyer_request(
  p_request_id     uuid,
  p_operation_id   uuid,
  p_lines          jsonb,
  p_client_mode    text default null,
  p_client_id      uuid default null,
  p_payment_date   date default null,
  p_payment_method payment_method default 'cash',
  p_payment_notes  text default null
)
returns table (
  outcome        text,
  assigned_count integer,
  returned_count integer,
  received_total bigint,
  payment_id     uuid,
  client_id      uuid,
  pending_count  integer
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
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
$$;

-- =============================================================================
-- 12. La reserva publica de una rifa: la configura el Dueño (BR-Y11)
--
-- La misma capacidad que los apartados internos, `raffles.holds.manage`: las dos
-- son la disponibilidad de una rifa y la tiene solo el Dueño. Un cambio vale
-- para las solicitudes NUEVAS; las enviadas conservan su vencimiento.
-- =============================================================================

create function raffle_public_reservation_settings_for(p_raffle_id uuid)
returns table (
  raffle_id              uuid,
  duration_minutes       integer,
  auto_extension_enabled boolean,
  extension_minutes      integer,
  max_extensions         integer,
  is_default             boolean,
  can_manage             boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select r.id, p.duration_minutes, p.auto_extension_enabled, p.extension_minutes,
         p.max_extensions, p.is_default,
         has_org_capability(r.organization_id, 'raffles.holds.manage')
    from raffles r
    cross join lateral buyer_reservation_policy(r.id) p
   where r.id = p_raffle_id
     and has_org_role(r.organization_id, array['owner', 'admin']::app_role[])
$$;

create function set_raffle_public_reservation_settings(
  p_raffle_id         uuid,
  p_duration_minutes  integer,
  p_extension_minutes integer default null,
  p_max_extensions    integer default 0
)
returns table (
  raffle_id              uuid,
  duration_minutes       integer,
  auto_extension_enabled boolean,
  extension_minutes      integer,
  max_extensions         integer,
  is_default             boolean,
  can_manage             boolean
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid    uuid := require_auth();
  v_raffle raffles%rowtype;
  v_old    record;
begin
  select * into v_raffle from raffles r where r.id = p_raffle_id;
  if not found or not has_org_role(v_raffle.organization_id, array['owner', 'admin']::app_role[]) then
    raise exception 'La rifa no existe o no tienes acceso a ella.';
  end if;

  if not has_org_capability(v_raffle.organization_id, 'raffles.holds.manage') then
    raise exception 'No tienes permiso para cambiar la reserva del catálogo de esta rifa.'
      using errcode = 'insufficient_privilege';
  end if;

  if p_duration_minutes is null or p_duration_minutes not between 5 and 180 then
    raise exception 'La reserva debe durar entre 5 y 180 minutos.';
  end if;
  if p_extension_minutes is not null and p_extension_minutes not between 5 and 180 then
    raise exception 'Cada prórroga debe durar entre 5 y 180 minutos.';
  end if;
  if p_max_extensions is null or p_max_extensions not between 0 and 10 then
    raise exception 'Las prórrogas deben estar entre 0 y 10.';
  end if;

  select * into v_old from buyer_reservation_policy(p_raffle_id);

  insert into raffle_public_reservation_settings as s (
    raffle_id, organization_id, duration_minutes, extension_minutes, max_extensions,
    updated_by, updated_at
  ) values (
    p_raffle_id, v_raffle.organization_id, p_duration_minutes, p_extension_minutes,
    p_max_extensions, v_uid, now()
  )
  on conflict on constraint raffle_public_reservation_settings_pkey do update
     set duration_minutes  = excluded.duration_minutes,
         extension_minutes = excluded.extension_minutes,
         max_extensions    = excluded.max_extensions,
         updated_by        = excluded.updated_by,
         updated_at        = excluded.updated_at;

  perform write_audit_log(
    v_raffle.organization_id, 'raffle.public_reservation_settings', 'raffle', p_raffle_id,
    jsonb_build_object('duration_minutes', v_old.duration_minutes,
                       'extension_minutes', v_old.extension_minutes,
                       'max_extensions', v_old.max_extensions),
    jsonb_build_object('duration_minutes', p_duration_minutes,
                       'extension_minutes', p_extension_minutes,
                       'max_extensions', p_max_extensions)
  );

  return query select * from raffle_public_reservation_settings_for(p_raffle_id);
end;
$$;

-- =============================================================================
-- 13. El catalogo publico no enseña lo reservado (BR-K08, BR-Y14)
--
-- Una boleta con una solicitud en curso no se publica: no se puede pedir dos
-- veces. Al vencer la reserva vuelve sola, sin ningun proceso. Todo lo demas,
-- palabra por palabra como en la 0046. `public_catalog_seller` (SQL) va en la
-- seccion 15: lee la columna nueva de `ticket_holds`.
-- =============================================================================

create or replace function public_catalog_tickets(
  p_slug   text,
  p_search text default null,
  p_limit  int  default 50,
  p_offset int  default 0
)
returns table (
  daily_number   text,
  weekly_number  text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_profile uuid;
  v_org     uuid;
  v_raffle  uuid;
  v_limit   int  := least(greatest(coalesce(p_limit, 50), 1), 61);
  v_offset  int  := greatest(coalesce(p_offset, 0), 0);
  v_search  text := nullif(btrim(coalesce(p_search, '')), '');
begin
  select c.profile_id, c.organization_id, c.raffle_id
    into v_profile, v_org, v_raffle
  from public.public_catalog_membership(p_slug) c;

  if v_profile is null then
    return;
  end if;

  if v_search is not null and v_search !~ '^[0-9]{1,4}$' then
    return;
  end if;

  return query
  select t.daily_number, t.weekly_number
  from public.tickets t
  where t.seller_id = v_profile
    and t.raffle_id = v_raffle
    and t.organization_id = v_org
    and t.inventory_status = 'available'
    and not exists (
      select 1 from public.ticket_holds h
       where h.ticket_id = t.id and h.ended_at is null and h.expires_at > now()
    )
    and (
      v_search is null
      or t.daily_number  like '%' || v_search || '%'
      or t.weekly_number like '%' || v_search || '%'
    )
  order by (t.daily_number)::int, (t.weekly_number)::int
  limit v_limit offset v_offset;
end;
$$;

-- =============================================================================
-- 14. Privilegios
--
-- Internas: nadie. Del comprador y del vendedor: sesion. Del servidor: solo
-- service_role. `anon` no ejecuta ninguna.
-- =============================================================================

-- Las auxiliares puras y la bandera: ninguna sesion las ejecuta (I-078), como
-- `ticket_numbers_problem` de la 0084. Las llaman funciones SECURITY DEFINER,
-- que se ejecutan con los privilegios de su dueño, y las pruebas, como postgres.
revoke execute on function app_feature_enabled(text) from public, anon, authenticated, service_role;
revoke execute on function set_app_feature_flag(text, boolean) from public, anon, authenticated;
grant execute on function set_app_feature_flag(text, boolean) to service_role;

revoke execute on function buyer_portal_require_enabled() from public, anon, authenticated, service_role;
revoke execute on function buyer_reservation_default_minutes() from public, anon, authenticated, service_role;
revoke execute on function buyer_request_max_lines() from public, anon, authenticated, service_role;
revoke execute on function buyer_operation_max_lines() from public, anon, authenticated, service_role;
revoke execute on function buyer_cart_merge_max_items() from public, anon, authenticated, service_role;
revoke execute on function buyer_consent_version(text) from public, anon, authenticated, service_role;
revoke execute on function buyer_name_problem(text) from public, anon, authenticated, service_role;
revoke execute on function buyer_phone_problem(text) from public, anon, authenticated, service_role;
revoke execute on function buyer_payment_policy() from public, anon, authenticated, service_role;
revoke execute on function buyer_payment_problem(text, bigint, bigint) from public, anon, authenticated, service_role;
revoke execute on function buyer_ticket_numbers_label(text, text) from public, anon, authenticated, service_role;

revoke execute on function buyer_account_for_user(uuid) from public, anon, authenticated, service_role;
revoke execute on function require_buyer() from public, anon, authenticated, service_role;
revoke execute on function buyer_write_event(uuid, text, jsonb, jsonb) from public, anon, authenticated, service_role;
revoke execute on function buyer_write_audit(uuid, text, text, uuid, jsonb) from public, anon, authenticated, service_role;
revoke execute on function buyer_catalog_open(uuid, uuid, uuid) from public, anon, authenticated, service_role;
revoke execute on function buyer_claim_phone(uuid) from public, anon, authenticated, service_role;
revoke execute on function buyer_reservation_policy(uuid) from public, anon, authenticated, service_role;
revoke execute on function buyer_request_state(integer, integer, integer, timestamptz) from public, anon, authenticated, service_role;
revoke execute on function buyer_request_new_reference() from public, anon, authenticated, service_role;
revoke execute on function buyer_assert_account_data(text, text, text, text, text) from public, anon, authenticated, service_role;
revoke execute on function buyer_record_consents(uuid, boolean, text) from public, anon, authenticated, service_role;
revoke execute on function buyer_cart_add_for(uuid, text, text, text) from public, anon, authenticated, service_role;
revoke execute on function buyer_notify_request(uuid) from public, anon, authenticated, service_role;

revoke execute on function handle_new_auth_user() from public, anon, authenticated, service_role;
revoke execute on function buyer_sync_auth_user() from public, anon, authenticated, service_role;
revoke execute on function tickets_guard_public_reservation() from public, anon, authenticated, service_role;
revoke execute on function tickets_track_buyer_purchases() from public, anon, authenticated, service_role;

-- La sesion del comprador.
revoke execute on function buyer_session_state() from public, anon;
grant execute on function buyer_session_state() to authenticated;
revoke execute on function buyer_activate_account(text, text, text, text, text, boolean) from public, anon;
grant execute on function buyer_activate_account(text, text, text, text, text, boolean) to authenticated;
revoke execute on function buyer_profile() from public, anon;
grant execute on function buyer_profile() to authenticated;
revoke execute on function buyer_update_profile(text, text, text) from public, anon;
grant execute on function buyer_update_profile(text, text, text) to authenticated;
revoke execute on function buyer_set_marketing_consent(boolean) from public, anon;
grant execute on function buyer_set_marketing_consent(boolean) to authenticated;
revoke execute on function buyer_cart_add(text, text, text) from public, anon;
grant execute on function buyer_cart_add(text, text, text) to authenticated;
revoke execute on function buyer_cart_merge(jsonb) from public, anon;
grant execute on function buyer_cart_merge(jsonb) to authenticated;
revoke execute on function buyer_cart_remove(uuid[]) from public, anon;
grant execute on function buyer_cart_remove(uuid[]) to authenticated;
revoke execute on function buyer_cart_remove_numbers(text, text, text) from public, anon;
grant execute on function buyer_cart_remove_numbers(text, text, text) to authenticated;
revoke execute on function buyer_cart_remove_unavailable(uuid) from public, anon;
grant execute on function buyer_cart_remove_unavailable(uuid) to authenticated;
revoke execute on function buyer_cart_list(uuid) from public, anon;
grant execute on function buyer_cart_list(uuid) to authenticated;
revoke execute on function buyer_cart_item_list(uuid, integer, integer) from public, anon;
grant execute on function buyer_cart_item_list(uuid, integer, integer) to authenticated;
revoke execute on function buyer_cart_marks(text, jsonb) from public, anon;
grant execute on function buyer_cart_marks(text, jsonb) to authenticated;
revoke execute on function buyer_submit_cart(uuid, uuid) from public, anon;
grant execute on function buyer_submit_cart(uuid, uuid) to authenticated;
revoke execute on function buyer_requests_list(text, uuid, uuid, integer, integer) from public, anon;
grant execute on function buyer_requests_list(text, uuid, uuid, integer, integer) to authenticated;
revoke execute on function buyer_request_detail(uuid) from public, anon;
grant execute on function buyer_request_detail(uuid) to authenticated;
revoke execute on function buyer_request_line_list(uuid, integer, integer) from public, anon;
grant execute on function buyer_request_line_list(uuid, integer, integer) to authenticated;
revoke execute on function buyer_tickets(uuid, uuid, text, text, integer, integer) from public, anon;
grant execute on function buyer_tickets(uuid, uuid, text, text, integer, integer) to authenticated;
revoke execute on function buyer_filter_options() from public, anon;
grant execute on function buyer_filter_options() to authenticated;
revoke execute on function buyer_ticket_detail(uuid) from public, anon;
grant execute on function buyer_ticket_detail(uuid) to authenticated;
revoke execute on function buyer_ticket_payments(uuid) from public, anon;
grant execute on function buyer_ticket_payments(uuid) to authenticated;
revoke execute on function buyer_ticket_matches(uuid) from public, anon;
grant execute on function buyer_ticket_matches(uuid) to authenticated;
revoke execute on function buyer_link_proposals() from public, anon;
grant execute on function buyer_link_proposals() to authenticated;
revoke execute on function buyer_respond_link(uuid, boolean) from public, anon;
grant execute on function buyer_respond_link(uuid, boolean) to authenticated;

-- Solo el servidor: el alta del registro y la resolucion de un celular.
revoke execute on function buyer_register_account(uuid, text, text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function buyer_register_account(uuid, text, text, text, text, text, boolean) to service_role;
revoke execute on function buyer_login_email_for_phone(text) from public, anon, authenticated;
grant execute on function buyer_login_email_for_phone(text) to service_role;
revoke execute on function buyer_cart_merge_for_new_account(uuid, jsonb) from public, anon, authenticated;
grant execute on function buyer_cart_merge_for_new_account(uuid, jsonb) to service_role;

-- El vendedor.
revoke execute on function seller_buyer_requests(text, uuid, date, date, text, integer, integer) from public, anon;
grant execute on function seller_buyer_requests(text, uuid, date, date, text, integer, integer) to authenticated;
revoke execute on function seller_buyer_requests_open_count() from public, anon;
grant execute on function seller_buyer_requests_open_count() to authenticated;
revoke execute on function seller_buyer_request_detail(uuid) from public, anon;
grant execute on function seller_buyer_request_detail(uuid) to authenticated;
revoke execute on function seller_buyer_request_clients(uuid) from public, anon;
grant execute on function seller_buyer_request_clients(uuid) to authenticated;
revoke execute on function seller_buyer_request_lines(uuid, text, integer, integer) from public, anon;
grant execute on function seller_buyer_request_lines(uuid, text, integer, integer) to authenticated;
revoke execute on function seller_ticket_reservations(uuid[]) from public, anon;
grant execute on function seller_ticket_reservations(uuid[]) to authenticated;
revoke execute on function seller_process_buyer_request(uuid, uuid, jsonb, text, uuid, date, payment_method, text) from public, anon;
grant execute on function seller_process_buyer_request(uuid, uuid, jsonb, text, uuid, date, payment_method, text) to authenticated;

-- El Dueño (y el Administrador, que la lee).
revoke execute on function raffle_public_reservation_settings_for(uuid) from public, anon;
grant execute on function raffle_public_reservation_settings_for(uuid) to authenticated;
revoke execute on function set_raffle_public_reservation_settings(uuid, integer, integer, integer) from public, anon;
grant execute on function set_raffle_public_reservation_settings(uuid, integer, integer, integer) to authenticated;

-- `create or replace` conserva los privilegios de las que ya existian
-- (take_ticket_hold, extend_ticket_hold, return_ticket_hold, sell_ticket_hold,
-- seller_inventory_tickets y public_catalog_tickets).

-- =============================================================================
-- 15. Lo que toca tablas vivas, al final y en un solo bloque (D-259, D-262)
-- =============================================================================

do $seccion15$
begin
  -- 15.1 La reserva publica es un apartado mas, de otra clase ---------------------
  alter table ticket_holds
    add column kind text not null default 'seller',
    add constraint ticket_holds_kind check (kind in ('seller', 'public'));

  comment on column ticket_holds.kind is
    'D-263: seller = apartado interno de un vendedor (BR-I24); public = reserva de una solicitud del catalogo publico sobre una boleta del propio vendedor (BR-Y14).';

  create index ticket_holds_public_open_idx
    on ticket_holds (seller_id, expires_at)
    where kind = 'public' and ended_at is null;

  -- Las dos funciones SQL de los apartados internos, con `kind = 'seller'`
  -- (seccion 6): leen la columna al crearse.
  create or replace function seller_inventory_summary()
  returns table (
    raffle_id             uuid,
    raffle_name           text,
    raffle_short_code     text,
    ticket_price          bigint,
    free_count            bigint,
    my_active_holds       bigint,
    duration_minutes      integer,
    max_active_per_seller integer,
    extension_minutes     integer
  )
  language sql
  stable
  security definer
  set search_path = public, pg_temp
  as $$
    select r.id, r.name, r.short_code, r.ticket_price,
           (select count(*)
              from tickets t
             where t.raffle_id = r.id
               and t.organization_id = r.organization_id
               and t.seller_id is null
               and t.inventory_status = 'available'
               and not exists (
                 select 1 from ticket_holds h
                  where h.ticket_id = t.id and h.ended_at is null and h.expires_at > now()
               )),
           (select count(*)
              from ticket_holds h
             where h.raffle_id = r.id
               and h.seller_id = auth.uid()
               and h.kind = 'seller'
               and h.ended_at is null
               and h.expires_at > now()),
           p.duration_minutes, p.max_active_per_seller, ticket_hold_extension_minutes()
      from raffles r
      cross join lateral raffle_hold_policy(r.id) p
     where r.status = 'active'
       and has_org_role(r.organization_id, array['seller']::app_role[])
     order by r.start_date desc, r.name
  $$;

  create or replace function seller_ticket_holds(p_raffle_id uuid default null)
  returns table (
    hold_id        uuid,
    ticket_id      uuid,
    raffle_id      uuid,
    daily_number   text,
    weekly_number  text,
    started_at     timestamptz,
    expires_at     timestamptz,
    extended       boolean,
    base_price     bigint,
    min_sale_price bigint,
    server_now     timestamptz
  )
  language sql
  stable
  security definer
  set search_path = public, pg_temp
  as $$
    select h.id, h.ticket_id, h.raffle_id, t.daily_number, t.weekly_number,
           h.started_at, h.expires_at, h.extended_at is not null,
           r.ticket_price,
           greatest(r.ticket_price - commission_floor_rate(h.organization_id, h.raffle_id, h.seller_id), 1)::bigint,
           now()
      from ticket_holds h
      join tickets t on t.id = h.ticket_id
      join raffles r on r.id = h.raffle_id
     where h.seller_id = auth.uid()
       and h.kind = 'seller'
       and h.ended_at is null
       and h.expires_at > now()
       and (p_raffle_id is null or h.raffle_id = p_raffle_id)
       and has_org_role(h.organization_id, array['seller']::app_role[])
     order by h.expires_at, h.id
  $$;

  -- Las cifras del catalogo: lo reservado no esta disponible y cuenta como
  -- tomado mientras dure (BR-K14: total = disponibles + tomadas).
  create or replace function public_catalog_seller(p_slug text)
  returns table (
    seller_name         text,
    seller_alias        text,
    whatsapp_number     text,
    raffle_name         text,
    ticket_price        bigint,
    available_count     bigint,
    taken_count         bigint,
    number_group_count  smallint,
    first_group_name    text,
    first_group_digits  smallint,
    second_group_name   text,
    second_group_digits smallint
  )
  language sql
  stable
  security definer
  set search_path = public, pg_temp
  as $$
  select
    c.full_name,
    c.alias,
    c.whatsapp_number,
    c.raffle_name,
    c.ticket_price,
    s.available_count,
    s.taken_count,
    r.number_group_count,
    r.first_group_name,
    r.first_group_digits,
    r.second_group_name,
    r.second_group_digits
  from public.public_catalog_membership(p_slug) c
  join public.raffles r on r.id = c.raffle_id
  cross join lateral (
    select
      count(*) filter (where t.inventory_status = 'available' and not x.held) as available_count,
      count(*) filter (where t.inventory_status = 'assigned' or x.held)       as taken_count
    from public.tickets t
    cross join lateral (
      select exists (
        select 1 from public.ticket_holds h
         where h.ticket_id = t.id and h.ended_at is null and h.expires_at > now()
      ) as held
    ) x
    where t.seller_id = c.profile_id
      and t.raffle_id = c.raffle_id
      and t.organization_id = c.organization_id
      and t.inventory_status in ('available', 'assigned')
  ) s;
  $$;

  -- 15.2 Disparadores de la boleta ------------------------------------------------
  create trigger tickets_guard_public_reservation
    before update or delete on tickets
    for each row
    when (old.seller_id is not null and old.inventory_status = 'available')
    execute function tickets_guard_public_reservation();

  create trigger tickets_track_buyer_purchases
    after update of client_id, inventory_status on tickets
    for each row
    when (old.client_id is distinct from new.client_id
          or old.inventory_status is distinct from new.inventory_status)
    execute function tickets_track_buyer_purchases();

  -- 15.3 Auth: el correo verificado o cambiado llega a la cuenta -------------------
  create trigger on_auth_user_buyer_sync
    after update of email, email_confirmed_at on auth.users
    for each row execute function buyer_sync_auth_user();

  -- 15.4 El aviso de una solicitud nueva ---------------------------------------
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
      'buyer_request.submitted'
    ));

  comment on constraint notifications_kind_check on notifications is
    'Kinds de equipo (0023), de loteria (0037), de recordatorio de pago (0052), de premios (0058), de fechas de una rifa (0064) y de solicitudes del catalogo (0085). El texto no vive aqui (I-030).';

  -- Un aviso por solicitud: repetir la confirmacion no avisa dos veces.
  create unique index notifications_buyer_request_once
    on notifications (recipient_profile_id, entity_id)
    where kind = 'buyer_request.submitted';

  -- 15.5 Llaves foraneas hacia tablas que ya existian -----------------------------
  alter table buyer_accounts
    add constraint buyer_accounts_auth_user_fkey
      foreign key (auth_user_id) references auth.users (id) on delete restrict;

  alter table raffle_public_reservation_settings
    add constraint raffle_public_reservation_settings_raffle_org_fk
      foreign key (raffle_id, organization_id) references raffles (id, organization_id) on delete restrict,
    add constraint raffle_public_reservation_settings_updated_by_fkey
      foreign key (updated_by) references profiles (id) on delete restrict;

  alter table buyer_carts
    add constraint buyer_carts_seller_org_fk
      foreign key (seller_id, organization_id) references memberships (profile_id, organization_id) on delete restrict,
    add constraint buyer_carts_raffle_org_fk
      foreign key (raffle_id, organization_id) references raffles (id, organization_id) on delete restrict;

  -- Borrar una boleta cargada por error (D-084) la saca de los carritos.
  alter table buyer_cart_items
    add constraint buyer_cart_items_ticket_org_fk
      foreign key (ticket_id, organization_id) references tickets (id, organization_id) on delete cascade;

  alter table buyer_requests
    add constraint buyer_requests_seller_org_fk
      foreign key (seller_id, organization_id) references memberships (profile_id, organization_id) on delete restrict,
    add constraint buyer_requests_raffle_org_fk
      foreign key (raffle_id, organization_id) references raffles (id, organization_id) on delete restrict,
    add constraint buyer_requests_client_seller_fk
      foreign key (client_id, seller_id) references clients (id, seller_id) on delete restrict;

  -- Una boleta que hizo parte de una solicitud es historia: no se elimina.
  alter table buyer_request_lines
    add constraint buyer_request_lines_ticket_org_fk
      foreign key (ticket_id, organization_id) references tickets (id, organization_id) on delete restrict,
    add constraint buyer_request_lines_hold_fkey
      foreign key (hold_id) references ticket_holds (id) on delete restrict,
    add constraint buyer_request_lines_resolved_by_fkey
      foreign key (resolved_by) references profiles (id) on delete restrict;

  alter table buyer_request_operations
    add constraint buyer_request_operations_payment_fkey
      foreign key (payment_id) references payments (id) on delete restrict,
    add constraint buyer_request_operations_client_seller_fk
      foreign key (client_id, seller_id) references clients (id, seller_id) on delete restrict;

  alter table buyer_client_links
    add constraint buyer_client_links_client_seller_fk
      foreign key (client_id, seller_id) references clients (id, seller_id) on delete restrict,
    add constraint buyer_client_links_seller_org_fk
      foreign key (seller_id, organization_id) references memberships (profile_id, organization_id) on delete restrict,
    add constraint buyer_client_links_proposed_by_fkey
      foreign key (proposed_by) references profiles (id) on delete restrict;

  alter table buyer_purchases
    add constraint buyer_purchases_ticket_org_fk
      foreign key (ticket_id, organization_id) references tickets (id, organization_id) on delete restrict,
    add constraint buyer_purchases_client_seller_fk
      foreign key (client_id, seller_id) references clients (id, seller_id) on delete restrict,
    add constraint buyer_purchases_raffle_org_fk
      foreign key (raffle_id, organization_id) references raffles (id, organization_id) on delete restrict;
end
$seccion15$;

-- Las SQL de la seccion 15: `create or replace` conserva sus privilegios.

-- =============================================================================
-- Nota de reversion (manual, no ejecutable)
--
-- Revertir es una migracion NUEVA:
--   1. Apagar la bandera: select set_app_feature_flag('buyer_portal', false).
--   2. Comprobar: select count(*) from ticket_holds where kind = 'public' and
--      ended_at is null; esperar a que venzan o terminarlas.
--   3. Exportar buyer_* y raffle_public_reservation_settings: son historia de
--      compradores (cuentas, consentimientos, solicitudes, compras y vinculos).
--   4. Retirar los disparadores tickets_guard_public_reservation,
--      tickets_track_buyer_purchases y on_auth_user_buyer_sync; volver a crear
--      handle_new_auth_user como en la 0026, public_catalog_tickets y
--      public_catalog_seller como en la 0046 y la 0084, y take_ticket_hold,
--      extend_ticket_hold, return_ticket_hold, sell_ticket_hold,
--      seller_inventory_summary, seller_inventory_tickets y seller_ticket_holds
--      como en la 0081 y la 0082.
--   5. Restituir notifications_kind_check como en la 0064 (antes, borrar o
--      archivar los avisos buyer_request.submitted) y retirar
--      notifications_buyer_request_once.
--   6. alter table ticket_holds drop column kind (con el indice parcial).
--   7. drop de las funciones de las secciones 4, 7..12 y de las tablas nuevas.
-- Los usuarios de Auth de los compradores no tienen perfil: se borran desde
-- Auth una vez exportada su cuenta.
-- =============================================================================
