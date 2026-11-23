-- =============================================================================
-- 0089 — La boleta promocional: plantilla versionada por rifa, sus imágenes y
--        el afiche de un cliente (D-268; BR-Y33..BR-Y40)
--
-- Referencia: docs/BUYER_CHECKOUT_DELIVERIES.md §3 y §5 (Entrega 2);
--             docs/BUSINESS_RULES.md BR-Y33..BR-Y40; docs/DECISIONS.md D-268;
--             docs/DATA_MODEL.md §4.30; docs/SECURITY.md §4.31.
--
-- QUE ES
--
-- La imagen que un cliente recibe con sus boletas de una rifa. La composición
-- (el arte) vive en el código —`boleta_v1`, la primera variante—; aquí viven:
--
--   * `promo_assets`: las imágenes que sube el Dueño (la ilustración del premio
--     mayor y las de las tarjetas de premios). INMUTABLES: reemplazar una imagen
--     es subir otra, y la versión que apuntaba a la anterior la conserva.
--   * `raffle_promo_versions`: cada versión de la boleta de una rifa, con sus
--     textos editables y sus tres imágenes. Un BORRADOR se edita; la primera vez
--     que se activa queda BLOQUEADA para siempre (`locked_at`), así lo que se
--     generó con ella se puede volver a generar igual.
--   * `raffle_promo_selections`: la versión EN USO de cada rifa. Una fila por
--     rifa (clave primaria) y una llave compuesta que impide apuntar a la
--     versión de otra rifa.
--
-- QUIÉN
--
--   * El Dueño gestiona (capacidad nueva `raffles.promo.manage`, solo él por
--     omisión, como `raffles.holds.manage`): crea desde la plantilla, duplica,
--     edita un borrador, sube imágenes, previsualiza con DATOS DE EJEMPLO y activa.
--   * El vendedor genera el afiche REAL de un cliente SUYO (BR-Q01: la cartera es
--     del vendedor; el personal no ve clientes, D-198). Solo boletas asignadas a
--     ese cliente, en esa rifa, hoy (BR-Y35), en un orden fijo (BR-Y36).
--   * Nadie lee las tablas: RLS forzada, sin políticas y sin privilegios para una
--     sesión. Todo pasa por funciones SECURITY DEFINER (el patrón de 0085).
--
-- LO QUE NO HACE
--
--   * No guarda imágenes generadas: el PNG se compone al pedirlo (BR-Y39).
--   * No toca ventas, pagos, reservas, apartados ni paz y salvo: las funciones
--     del vendedor y del personal que leen boletas son `stable`.
--   * No devuelve precio, abonos, saldo ni estado de pago: el afiche no los usa
--     y no deben poder llegar a él (BR-Y37).
--   * Con el portal del comprador apagado (`app_feature_flags.buyer_portal`)
--     ninguna responde: el afiche remite al portal del cliente (BR-Y38).
--
-- Va DESPUÉS de la 0088. Sin datos que mover ni cerrojos sobre tablas vivas:
-- crea tablas, funciones y actualiza el catálogo de capacidades.
-- =============================================================================

-- =============================================================================
-- 1. La capacidad del Dueño para la boleta promocional (BR-Y33)
--
-- `raffles.promo.manage`. Solo el Dueño por omisión: el encargo pide la gestión
-- para él y delimitar los permisos antes de abrirla a otros roles. Los mismos
-- dos espejos de siempre (`src/lib/auth/capabilities.ts`), comparados por J1-06
-- y J1-08 de `tests/db/raffle-prizes.test.ts`.
-- =============================================================================

create or replace function app_capability_catalog()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select array['raffles.prizes.manage', 'sellers.earnings.manage', 'settlements.manage',
               'raffles.holds.manage', 'raffles.promo.manage']::text[]
$$;

create or replace function app_role_default_capabilities(p_role app_role)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select case p_role
    when 'owner' then app_capability_catalog()
    -- El Administrador conserva exactamente las tres de antes (D-241).
    when 'admin' then array['raffles.prizes.manage', 'sellers.earnings.manage', 'settlements.manage']::text[]
    else array[]::text[]
  end
$$;

-- =============================================================================
-- 2. Las imágenes del Dueño (BR-Y34)
--
-- Solo PNG y JPEG: es lo que dibuja el motor de las imágenes (Satori). El
-- servidor ya las recibe re-codificadas, sin metadatos y con el lado mayor
-- acotado; aquí se vuelve a comprobar lo que se puede comprobar sin decodificar:
-- la firma del formato y el tamaño. La huella se calcula AQUÍ, no se recibe.
-- =============================================================================

create table promo_assets (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete restrict,
  mime_type       text not null,
  byte_size       integer not null,
  sha256          text not null,
  data            bytea not null,
  created_by      uuid references profiles (id) on delete restrict,
  created_at      timestamptz not null default now(),
  constraint promo_assets_mime check (mime_type in ('image/png', 'image/jpeg')),
  constraint promo_assets_size check (byte_size = octet_length(data) and byte_size between 1 and 3145728),
  constraint promo_assets_org_sha_key unique (organization_id, sha256),
  constraint promo_assets_id_org_key unique (id, organization_id)
);

comment on table promo_assets is
  'D-268, BR-Y34: imágenes de la boleta promocional. Inmutables: reemplazar es subir otra. Solo por funciones.';

create function promo_assets_immutable()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  raise exception 'Una imagen de la boleta promocional no se modifica ni se borra: se sube otra.'
    using errcode = 'check_violation';
end;
$$;

create trigger promo_assets_immutable
  before update or delete on promo_assets
  for each row execute function promo_assets_immutable();

-- =============================================================================
-- 3. Las versiones de la boleta de una rifa (BR-Y33, BR-Y34)
-- =============================================================================

create table raffle_promo_versions (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null,
  raffle_id           uuid not null,
  -- La variante de composición. Hoy solo existe la primera; una variante nueva
  -- es código nuevo y amplía este CHECK con otra migración.
  layout              text not null default 'boleta_v1',
  version_number      integer not null,
  based_on_version_id uuid,
  -- Lo que edita el Dueño. Lo demás —nombre de la rifa, premios y números— sale
  -- de la configuración y de las ventas, y no se escribe aquí (BR-Y34).
  kicker              text not null,
  daily_label         text not null,
  weekly_label        text not null,
  main_asset_id       uuid,
  daily_asset_id      uuid,
  weekly_asset_id     uuid,
  request_key         uuid not null,
  -- La primera activación la bloquea para siempre.
  locked_at           timestamptz,
  created_by          uuid references profiles (id) on delete restrict,
  created_at          timestamptz not null default now(),
  updated_by          uuid references profiles (id) on delete restrict,
  updated_at          timestamptz not null default now(),
  constraint raffle_promo_versions_layout check (layout in ('boleta_v1')),
  constraint raffle_promo_versions_number check (version_number >= 1),
  constraint raffle_promo_versions_raffle_org_fk
    foreign key (raffle_id, organization_id) references raffles (id, organization_id) on delete restrict,
  constraint raffle_promo_versions_based_on_fk
    foreign key (based_on_version_id, raffle_id) references raffle_promo_versions (id, raffle_id) on delete restrict,
  constraint raffle_promo_versions_main_asset_fk
    foreign key (main_asset_id, organization_id) references promo_assets (id, organization_id) on delete restrict,
  constraint raffle_promo_versions_daily_asset_fk
    foreign key (daily_asset_id, organization_id) references promo_assets (id, organization_id) on delete restrict,
  constraint raffle_promo_versions_weekly_asset_fk
    foreign key (weekly_asset_id, organization_id) references promo_assets (id, organization_id) on delete restrict,
  constraint raffle_promo_versions_number_key unique (raffle_id, version_number),
  constraint raffle_promo_versions_request_key unique (raffle_id, request_key),
  constraint raffle_promo_versions_id_raffle_key unique (id, raffle_id)
);

create index raffle_promo_versions_main_asset_idx on raffle_promo_versions (main_asset_id) where main_asset_id is not null;
create index raffle_promo_versions_daily_asset_idx on raffle_promo_versions (daily_asset_id) where daily_asset_id is not null;
create index raffle_promo_versions_weekly_asset_idx on raffle_promo_versions (weekly_asset_id) where weekly_asset_id is not null;

comment on table raffle_promo_versions is
  'D-268, BR-Y33: versiones de la boleta promocional de una rifa. Un borrador se edita; activada una vez, queda bloqueada.';

-- Una versión bloqueada no cambia, y la identidad de ninguna cambia nunca. No
-- se borra ninguna. Lo comprueba un disparador y no solo las funciones: la
-- service role tampoco puede rehacer una versión que ya se usó.
create function raffle_promo_versions_guard()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'Las versiones de la boleta promocional no se borran.'
      using errcode = 'check_violation';
  end if;

  if new.id <> old.id or new.organization_id <> old.organization_id
     or new.raffle_id <> old.raffle_id or new.version_number <> old.version_number
     or new.layout <> old.layout or new.request_key <> old.request_key
     or new.based_on_version_id is distinct from old.based_on_version_id
     or new.created_at <> old.created_at or new.created_by is distinct from old.created_by then
    raise exception 'La identidad de una versión de la boleta promocional no cambia.'
      using errcode = 'check_violation';
  end if;

  if old.locked_at is not null then
    raise exception 'Esta versión ya se usó y no se cambia. Duplícala para hacer cambios.'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

create trigger raffle_promo_versions_guard
  before update or delete on raffle_promo_versions
  for each row execute function raffle_promo_versions_guard();

-- =============================================================================
-- 4. La versión en uso de cada rifa (BR-Y33)
-- =============================================================================

create table raffle_promo_selections (
  raffle_id       uuid primary key,
  organization_id uuid not null,
  version_id      uuid not null,
  activated_by    uuid references profiles (id) on delete restrict,
  activated_at    timestamptz not null default now(),
  constraint raffle_promo_selections_raffle_org_fk
    foreign key (raffle_id, organization_id) references raffles (id, organization_id) on delete restrict,
  -- La versión tiene que ser de ESTA rifa: activar en una rifa nunca toca otra.
  constraint raffle_promo_selections_version_fk
    foreign key (version_id, raffle_id) references raffle_promo_versions (id, raffle_id) on delete restrict
);

comment on table raffle_promo_selections is
  'D-268, BR-Y33: la versión de la boleta promocional en uso de cada rifa. Una por rifa.';

alter table promo_assets enable row level security;
alter table promo_assets force row level security;
alter table raffle_promo_versions enable row level security;
alter table raffle_promo_versions force row level security;
alter table raffle_promo_selections enable row level security;
alter table raffle_promo_selections force row level security;

-- I-111: una tabla nueva nace legible por `authenticated`. Aquí nadie la lee
-- directamente; la service role solo puede mirar.
revoke all on promo_assets, raffle_promo_versions, raffle_promo_selections
  from public, anon, authenticated, service_role;
grant select on promo_assets, raffle_promo_versions, raffle_promo_selections to service_role;

-- =============================================================================
-- 5. Reglas internas
-- =============================================================================

-- Los textos que edita el Dueño. Las MISMAS frases que `PROMO_TEXT_MESSAGES`
-- (`src/features/promo-posters/rules.ts`); una prueba de base las compara.
create function promo_text_problem(p_field text, p_value text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  with f as (
    select case p_field
             when 'kicker' then 'el texto sobre el nombre de la rifa'
             when 'daily_label' then 'el título de los premios diarios'
             when 'weekly_label' then 'el título de los premios semanales'
           end as phrase,
           case p_field when 'kicker' then 28 else 24 end as max_length
  )
  select case
    when f.phrase is null then 'Ese texto no se puede cambiar.'
    when p_value is null or btrim(p_value) = '' then 'Escribe ' || f.phrase || '.'
    when p_value ~ '[[:cntrl:]]' then
      upper(left(f.phrase, 1)) || substr(f.phrase, 2) || ' va en una sola línea, sin caracteres invisibles.'
    when char_length(btrim(p_value)) not between 2 and f.max_length then
      upper(left(f.phrase, 1)) || substr(f.phrase, 2) || ' tiene de 2 a ' || f.max_length || ' caracteres.'
  end
  from f
$$;

comment on function promo_text_problem(text, text) is
  'D-268, BR-Y34: por qué no vale un texto de la boleta promocional, con las mismas frases que la pantalla. NULL = vale.';

-- Qué categorías de premios tiene una rifa HOY: solo las de premios
-- configurables vigentes. Una rifa heredada no anuncia ninguna (BR-Y35).
create function promo_raffle_categories(p_raffle_id uuid)
returns table (has_main boolean, daily_count integer, weekly_count integer)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(bool_or(v.category = 'main'), false),
         (count(*) filter (where v.category = 'daily'))::integer,
         (count(*) filter (where v.category = 'weekly'))::integer
    from raffles r
    left join raffle_prizes p
      on p.raffle_id = r.id and p.organization_id = r.organization_id
     and p.status = 'active' and r.prize_mode = 'configurable'
    left join raffle_prize_versions v on v.id = p.current_version_id
   where r.id = p_raffle_id
$$;

-- El conjunto de un afiche (BR-Y35, BR-Y36): las boletas ASIGNADAS hoy a ese
-- cliente, de ese vendedor, en esa rifa. Ni solicitudes pendientes, ni boletas
-- devueltas, liberadas, cambiadas de cliente o anuladas, ni ajenas. El orden es
-- fijo: la asignación más reciente primero —como «Mis boletas» del comprador—,
-- y dentro de la misma asignación por sus números de menor a mayor; el id
-- desempata. El total sale de la MISMA consulta que las filas.
create function promo_client_tickets(p_org uuid, p_seller uuid, p_client uuid, p_raffle uuid)
returns table (ticket_id uuid, daily_number text, weekly_number text, ordinal bigint, total_count bigint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select s.id, s.daily_number, s.weekly_number, s.ordinal, s.total_count
    from (
      select t.id, t.daily_number, t.weekly_number,
             row_number() over (
               order by t.assigned_at desc nulls last, t.daily_number, t.weekly_number nulls first, t.id
             ) as ordinal,
             count(*) over () as total_count
        from tickets t
       where t.organization_id = p_org
         and t.raffle_id = p_raffle
         and t.seller_id = p_seller
         and t.client_id = p_client
         and t.inventory_status = 'assigned'
    ) s
   order by s.ordinal
$$;

-- Lo que se dibuja de una versión: sus textos, la rifa y sus números, las
-- categorías de premios y las imágenes (en base64). Nada de dinero ni de
-- clientes. Lo usan la vista previa del Dueño y el afiche del vendedor.
create function promo_render_payload(p_version_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'version', jsonb_build_object(
      'id', v.id, 'version_number', v.version_number, 'layout', v.layout,
      'kicker', v.kicker, 'daily_label', v.daily_label, 'weekly_label', v.weekly_label
    ),
    'raffle', jsonb_build_object(
      'id', r.id, 'name', r.name, 'short_code', r.short_code, 'status', r.status,
      'number_group_count', r.number_group_count,
      'first_group_name', r.first_group_name, 'first_group_digits', r.first_group_digits,
      'second_group_name', r.second_group_name, 'second_group_digits', r.second_group_digits
    ),
    'categories', jsonb_build_object(
      'main', c.has_main, 'daily', c.daily_count > 0, 'weekly', c.weekly_count > 0
    ),
    'assets', jsonb_build_object(
      'main', (select jsonb_build_object('mime', a.mime_type, 'data', encode(a.data, 'base64'))
                 from promo_assets a where a.id = v.main_asset_id),
      'daily', (select jsonb_build_object('mime', a.mime_type, 'data', encode(a.data, 'base64'))
                  from promo_assets a where a.id = v.daily_asset_id),
      'weekly', (select jsonb_build_object('mime', a.mime_type, 'data', encode(a.data, 'base64'))
                   from promo_assets a where a.id = v.weekly_asset_id)
    )
  )
    from raffle_promo_versions v
    join raffles r on r.id = v.raffle_id and r.organization_id = v.organization_id
    cross join lateral promo_raffle_categories(r.id) c
   where v.id = p_version_id
$$;

-- La rifa de una versión, si quien llama puede gestionar su boleta. Una
-- versión ajena o inexistente da lo mismo: nada.
create function promo_managed_version(p_version_id uuid)
returns raffle_promo_versions
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_version raffle_promo_versions%rowtype;
begin
  select * into v_version from raffle_promo_versions v where v.id = p_version_id;
  if not found or not has_org_capability(v_version.organization_id, 'raffles.promo.manage') then
    raise exception 'No encontramos esta versión de la boleta promocional.'
;
  end if;
  return v_version;
end;
$$;

create function promo_managed_raffle(p_raffle_id uuid)
returns raffles
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_raffle raffles%rowtype;
begin
  select * into v_raffle from raffles r where r.id = p_raffle_id;
  if not found or not has_org_capability(v_raffle.organization_id, 'raffles.promo.manage') then
    raise exception 'No encontramos esta rifa.';
  end if;
  return v_raffle;
end;
$$;

create function promo_require_editable_raffle(p_raffle raffles)
returns void
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  if p_raffle.status not in ('draft', 'active') then
    raise exception 'La rifa ya no está activa: su boleta promocional no se cambia.'
      using errcode = 'check_violation';
  end if;
end;
$$;

-- =============================================================================
-- 6. Lo que lee el Dueño (BR-Y33)
-- =============================================================================

-- La rifa y lo que el afiche puede anunciar de ella. Cero filas si no es de su
-- organización o no tiene la capacidad.
create function staff_promo_raffle(p_raffle_id uuid)
returns table (
  raffle_id         uuid,
  raffle_name       text,
  short_code        text,
  status            raffle_status,
  prize_mode        raffle_prize_mode,
  number_group_count smallint,
  first_group_name  text,
  first_group_digits smallint,
  second_group_name text,
  second_group_digits smallint,
  has_main_prize    boolean,
  daily_prize_count integer,
  weekly_prize_count integer,
  active_version_id uuid
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  perform buyer_portal_require_enabled();
  return query
  select r.id, r.name, r.short_code, r.status, r.prize_mode, r.number_group_count,
         r.first_group_name, r.first_group_digits, r.second_group_name, r.second_group_digits,
         c.has_main, c.daily_count, c.weekly_count,
         (select s.version_id from raffle_promo_selections s where s.raffle_id = r.id)
    from raffles r
    cross join lateral promo_raffle_categories(r.id) c
   where r.id = p_raffle_id
     and has_org_capability(r.organization_id, 'raffles.promo.manage');
end;
$$;

create function staff_promo_versions(p_raffle_id uuid)
returns table (
  version_id              uuid,
  version_number          integer,
  layout                  text,
  based_on_version_number integer,
  kicker                  text,
  daily_label             text,
  weekly_label            text,
  has_main_asset          boolean,
  has_daily_asset         boolean,
  has_weekly_asset        boolean,
  locked_at               timestamptz,
  is_active               boolean,
  activated_at            timestamptz,
  created_at              timestamptz,
  updated_at              timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  perform buyer_portal_require_enabled();
  return query
  select v.id, v.version_number, v.layout, b.version_number, v.kicker, v.daily_label,
         v.weekly_label, v.main_asset_id is not null, v.daily_asset_id is not null,
         v.weekly_asset_id is not null, v.locked_at, s.version_id is not null, s.activated_at,
         v.created_at, v.updated_at
    from raffle_promo_versions v
    join raffles r on r.id = v.raffle_id and r.organization_id = v.organization_id
    left join raffle_promo_versions b on b.id = v.based_on_version_id
    left join raffle_promo_selections s on s.raffle_id = v.raffle_id and s.version_id = v.id
   where v.raffle_id = p_raffle_id
     and has_org_capability(r.organization_id, 'raffles.promo.manage')
   order by v.version_number desc;
end;
$$;

-- Lo que la vista previa del Dueño dibuja de una versión, también de un
-- borrador. Los números los pone la aplicación y son DE EJEMPLO (BR-Y39).
create function staff_promo_preview_input(p_version_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_version raffle_promo_versions%rowtype;
begin
  perform buyer_portal_require_enabled();
  v_version := promo_managed_version(p_version_id);
  return promo_render_payload(v_version.id);
end;
$$;

-- =============================================================================
-- 7. Lo que escribe el Dueño (BR-Y33, BR-Y34)
-- =============================================================================

-- Una versión nueva: desde la plantilla (`p_source_version_id` nulo, con los
-- textos de siempre) o copiando otra de la MISMA rifa, imágenes incluidas.
-- Idempotente por `p_request_key`: un reintento devuelve la misma versión.
create function staff_promo_create_version(
  p_raffle_id         uuid,
  p_source_version_id uuid,
  p_request_key       uuid
)
returns table (version_id uuid, version_number integer, created boolean)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid    uuid := require_auth();
  v_raffle raffles%rowtype;
  v_source raffle_promo_versions%rowtype;
  v_number integer;
  v_id     uuid;
begin
  perform buyer_portal_require_enabled();
  v_raffle := promo_managed_raffle(p_raffle_id);
  perform promo_require_editable_raffle(v_raffle);

  if p_request_key is null then
    raise exception 'Falta la clave de la operación.';
  end if;

  -- Una rifa a la vez: la numeración de sus versiones no se pisa.
  perform pg_advisory_xact_lock(hashtextextended('raffle_promo:' || v_raffle.id::text, 0));

  select v.id, v.version_number into v_id, v_number
    from raffle_promo_versions v
   where v.raffle_id = v_raffle.id and v.request_key = p_request_key;
  if found then
    return query select v_id, v_number, false;
    return;
  end if;

  if p_source_version_id is not null then
    select * into v_source
      from raffle_promo_versions v
     where v.id = p_source_version_id and v.raffle_id = v_raffle.id;
    if not found then
      raise exception 'No encontramos la versión que quieres duplicar.';
    end if;
  end if;

  select coalesce(max(v.version_number), 0) + 1 into v_number
    from raffle_promo_versions v where v.raffle_id = v_raffle.id;

  if v_number > 100 then
    raise exception 'Esta rifa ya tiene 100 versiones de la boleta promocional.'
      using errcode = 'check_violation';
  end if;

  insert into raffle_promo_versions (
    organization_id, raffle_id, layout, version_number, based_on_version_id,
    kicker, daily_label, weekly_label, main_asset_id, daily_asset_id, weekly_asset_id,
    request_key, created_by, updated_by
  ) values (
    v_raffle.organization_id, v_raffle.id, coalesce(v_source.layout, 'boleta_v1'), v_number,
    v_source.id,
    coalesce(v_source.kicker, 'Premio mayor'),
    coalesce(v_source.daily_label, 'Premios diarios'),
    coalesce(v_source.weekly_label, 'Premios semanales'),
    v_source.main_asset_id, v_source.daily_asset_id, v_source.weekly_asset_id,
    p_request_key, v_uid, v_uid
  )
  returning id into v_id;

  perform write_audit_log(
    v_raffle.organization_id, 'raffle.promo_version_created', 'raffle', v_raffle.id, null,
    jsonb_build_object('version_id', v_id, 'version_number', v_number,
                       'based_on_version_number', v_source.version_number, 'layout', 'boleta_v1')
  );

  return query select v_id, v_number, true;
end;
$$;

-- Los tres textos de un BORRADOR. Las imágenes van aparte: se suben con
-- `staff_promo_store_asset` y se quitan con `staff_promo_clear_asset`.
create function staff_promo_update_texts(
  p_version_id   uuid,
  p_kicker       text,
  p_daily_label  text,
  p_weekly_label text
)
returns void
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := require_auth();
  v_version raffle_promo_versions%rowtype;
  v_raffle  raffles%rowtype;
  v_problem text;
begin
  perform buyer_portal_require_enabled();
  v_version := promo_managed_version(p_version_id);
  select * into v_raffle from raffles r where r.id = v_version.raffle_id;
  perform promo_require_editable_raffle(v_raffle);

  -- La misma fila, bloqueada: una activación a la vez no se cruza con esto.
  select * into v_version from raffle_promo_versions v where v.id = p_version_id for update;
  if v_version.locked_at is not null then
    raise exception 'Esta versión ya se usó y no se cambia. Duplícala para hacer cambios.'
      using errcode = 'check_violation';
  end if;

  v_problem := coalesce(promo_text_problem('kicker', p_kicker),
                        promo_text_problem('daily_label', p_daily_label),
                        promo_text_problem('weekly_label', p_weekly_label));
  if v_problem is not null then
    raise exception '%', v_problem using errcode = 'check_violation';
  end if;

  if btrim(p_kicker) = v_version.kicker and btrim(p_daily_label) = v_version.daily_label
     and btrim(p_weekly_label) = v_version.weekly_label then
    return;
  end if;

  update raffle_promo_versions v
     set kicker = btrim(p_kicker),
         daily_label = btrim(p_daily_label),
         weekly_label = btrim(p_weekly_label),
         updated_by = v_uid,
         updated_at = now()
   where v.id = v_version.id;

  perform write_audit_log(
    v_version.organization_id, 'raffle.promo_version_updated', 'raffle', v_version.raffle_id,
    jsonb_build_object('version_id', v_version.id, 'kicker', v_version.kicker,
                       'daily_label', v_version.daily_label, 'weekly_label', v_version.weekly_label),
    jsonb_build_object('version_id', v_version.id, 'kicker', btrim(p_kicker),
                       'daily_label', btrim(p_daily_label), 'weekly_label', btrim(p_weekly_label))
  );
end;
$$;

-- Quita la imagen de un hueco de un BORRADOR. La imagen NO se borra: otra
-- versión puede seguir apuntándola, y las imágenes son inmutables.
create function staff_promo_clear_asset(p_version_id uuid, p_slot text)
returns void
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := require_auth();
  v_version raffle_promo_versions%rowtype;
  v_raffle  raffles%rowtype;
  v_old     uuid;
begin
  perform buyer_portal_require_enabled();
  v_version := promo_managed_version(p_version_id);
  select * into v_raffle from raffles r where r.id = v_version.raffle_id;
  perform promo_require_editable_raffle(v_raffle);

  if p_slot is null or p_slot not in ('main', 'daily', 'weekly') then
    raise exception 'Ese espacio de la boleta no lleva imagen.';
  end if;

  select * into v_version from raffle_promo_versions v where v.id = p_version_id for update;
  if v_version.locked_at is not null then
    raise exception 'Esta versión ya se usó y no se cambia. Duplícala para hacer cambios.'
      using errcode = 'check_violation';
  end if;

  v_old := case p_slot when 'main' then v_version.main_asset_id
                       when 'daily' then v_version.daily_asset_id
                       else v_version.weekly_asset_id end;
  if v_old is null then
    return;
  end if;

  update raffle_promo_versions v
     set main_asset_id = case when p_slot = 'main' then null else v.main_asset_id end,
         daily_asset_id = case when p_slot = 'daily' then null else v.daily_asset_id end,
         weekly_asset_id = case when p_slot = 'weekly' then null else v.weekly_asset_id end,
         updated_by = v_uid,
         updated_at = now()
   where v.id = v_version.id;

  perform write_audit_log(
    v_version.organization_id, 'raffle.promo_asset_set', 'raffle', v_version.raffle_id,
    jsonb_build_object('version_id', v_version.id, 'slot', p_slot, 'asset_id', v_old),
    jsonb_build_object('version_id', v_version.id, 'slot', p_slot, 'asset_id', null)
  );
end;
$$;

-- Guarda una imagen y la pone en un hueco de un BORRADOR, todo junto. La misma
-- imagen dos veces es la misma fila (huella). La anterior del hueco no se toca:
-- otra versión puede seguir apuntándola.
create function staff_promo_store_asset(
  p_version_id  uuid,
  p_slot        text,
  p_mime_type   text,
  p_data_base64 text
)
returns uuid
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := require_auth();
  v_version raffle_promo_versions%rowtype;
  v_raffle  raffles%rowtype;
  v_data    bytea;
  v_sha     text;
  v_asset   uuid;
  v_old     uuid;
begin
  perform buyer_portal_require_enabled();
  v_version := promo_managed_version(p_version_id);
  select * into v_raffle from raffles r where r.id = v_version.raffle_id;
  perform promo_require_editable_raffle(v_raffle);

  if p_slot is null or p_slot not in ('main', 'daily', 'weekly') then
    raise exception 'Ese espacio de la boleta no lleva imagen.';
  end if;

  select * into v_version from raffle_promo_versions v where v.id = p_version_id for update;
  if v_version.locked_at is not null then
    raise exception 'Esta versión ya se usó y no se cambia. Duplícala para hacer cambios.'
      using errcode = 'check_violation';
  end if;

  begin
    v_data := decode(coalesce(p_data_base64, ''), 'base64');
  exception when others then
    v_data := null;
  end;

  if v_data is null or octet_length(v_data) = 0
     or p_mime_type is null or p_mime_type not in ('image/png', 'image/jpeg')
     or (p_mime_type = 'image/png'
         and substring(v_data from 1 for 8) <> '\x89504e470d0a1a0a'::bytea)
     or (p_mime_type = 'image/jpeg' and substring(v_data from 1 for 3) <> '\xffd8ff'::bytea) then
    raise exception 'No pudimos leer la imagen. Elige un archivo PNG o JPG.'
      using errcode = 'check_violation';
  end if;

  if octet_length(v_data) > 3145728 then
    raise exception 'La imagen pesa demasiado. Elige una de hasta 3 MB.' using errcode = 'check_violation';
  end if;

  v_sha := encode(sha256(v_data), 'hex');

  insert into promo_assets (organization_id, mime_type, byte_size, sha256, data, created_by)
  values (v_version.organization_id, p_mime_type, octet_length(v_data), v_sha, v_data, v_uid)
  on conflict on constraint promo_assets_org_sha_key do nothing
  returning id into v_asset;

  if v_asset is null then
    select a.id into v_asset
      from promo_assets a
     where a.organization_id = v_version.organization_id and a.sha256 = v_sha;
  end if;

  v_old := case p_slot when 'main' then v_version.main_asset_id
                       when 'daily' then v_version.daily_asset_id
                       else v_version.weekly_asset_id end;

  update raffle_promo_versions v
     set main_asset_id = case when p_slot = 'main' then v_asset else v.main_asset_id end,
         daily_asset_id = case when p_slot = 'daily' then v_asset else v.daily_asset_id end,
         weekly_asset_id = case when p_slot = 'weekly' then v_asset else v.weekly_asset_id end,
         updated_by = v_uid,
         updated_at = now()
   where v.id = v_version.id;

  perform write_audit_log(
    v_version.organization_id, 'raffle.promo_asset_set', 'raffle', v_version.raffle_id,
    jsonb_build_object('version_id', v_version.id, 'slot', p_slot, 'asset_id', v_old),
    jsonb_build_object('version_id', v_version.id, 'slot', p_slot, 'asset_id', v_asset,
                       'mime_type', p_mime_type, 'byte_size', octet_length(v_data))
  );

  return v_asset;
end;
$$;

-- Pone una versión en uso. Una sola por rifa, siempre: la clave primaria de la
-- selección y el cerrojo de la rifa. Reintentar la misma activación no hace
-- nada (`changed = false`). Si la versión en uso no es la que la pantalla vio
-- (`p_expected_active_id`), se rechaza en vez de pisar el cambio de otro.
create function staff_promo_activate_version(p_version_id uuid, p_expected_active_id uuid)
returns table (version_id uuid, version_number integer, changed boolean)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid     uuid := require_auth();
  v_version raffle_promo_versions%rowtype;
  v_raffle  raffles%rowtype;
  v_current uuid;
  v_previous_number integer;
begin
  perform buyer_portal_require_enabled();
  v_version := promo_managed_version(p_version_id);
  select * into v_raffle from raffles r where r.id = v_version.raffle_id;
  perform promo_require_editable_raffle(v_raffle);

  perform pg_advisory_xact_lock(hashtextextended('raffle_promo:' || v_raffle.id::text, 0));

  select s.version_id into v_current from raffle_promo_selections s where s.raffle_id = v_raffle.id;

  if v_current = v_version.id then
    return query select v_version.id, v_version.version_number, false;
    return;
  end if;

  if v_current is distinct from p_expected_active_id then
    raise exception 'La boleta promocional de esta rifa cambió mientras la revisabas. Vuelve a cargar la página.'
;
  end if;

  select v.version_number into v_previous_number from raffle_promo_versions v where v.id = v_current;

  update raffle_promo_versions v
     set locked_at = now()
   where v.id = v_version.id and v.locked_at is null;

  insert into raffle_promo_selections (raffle_id, organization_id, version_id, activated_by, activated_at)
  values (v_raffle.id, v_raffle.organization_id, v_version.id, v_uid, now())
  on conflict (raffle_id) do update
     set version_id = excluded.version_id,
         activated_by = excluded.activated_by,
         activated_at = excluded.activated_at;

  perform write_audit_log(
    v_raffle.organization_id, 'raffle.promo_version_activated', 'raffle', v_raffle.id,
    jsonb_build_object('version_id', v_current, 'version_number', v_previous_number),
    jsonb_build_object('version_id', v_version.id, 'version_number', v_version.version_number)
  );

  return query select v_version.id, v_version.version_number, true;
end;
$$;

-- =============================================================================
-- 8. Lo que genera el vendedor: el afiche REAL de un cliente suyo (BR-Y35..BR-Y37)
-- =============================================================================

-- Las rifas activas en las que el cliente tiene boletas asignadas hoy, con su
-- total y si tienen una boleta promocional en uso. Cero filas si el cliente no
-- es de quien llama.
create function seller_promo_client_raffles(p_client_id uuid)
returns table (
  raffle_id     uuid,
  raffle_name   text,
  short_code    text,
  ticket_count  bigint,
  has_template  boolean
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid    uuid := require_auth();
  v_client clients%rowtype;
begin
  perform buyer_portal_require_enabled();

  select * into v_client from clients c where c.id = p_client_id and c.seller_id = v_uid;
  if not found or not has_org_role(v_client.organization_id, array['seller']::app_role[]) then
    return;
  end if;

  return query
  select r.id, r.name, r.short_code, count(t.id),
         exists (select 1 from raffle_promo_selections s where s.raffle_id = r.id)
    from raffles r
    join tickets t
      on t.raffle_id = r.id and t.organization_id = r.organization_id
     and t.seller_id = v_uid and t.client_id = v_client.id and t.inventory_status = 'assigned'
   where r.organization_id = v_client.organization_id
     and r.status = 'active'
   group by r.id, r.name, r.short_code, r.start_date
   order by r.start_date desc, r.name;
end;
$$;

-- Lo que dibuja el afiche de un cliente en una rifa: la versión en uso, las
-- tres primeras boletas del conjunto y su total. `null` si el cliente o la rifa
-- no son de quien llama (igual que si no existieran).
create function seller_promo_poster_input(p_client_id uuid, p_raffle_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := require_auth();
  v_client  clients%rowtype;
  v_raffle  raffles%rowtype;
  v_version uuid;
  v_tickets jsonb;
  v_total   bigint;
begin
  perform buyer_portal_require_enabled();

  select * into v_client from clients c where c.id = p_client_id and c.seller_id = v_uid;
  if not found or not has_org_role(v_client.organization_id, array['seller']::app_role[]) then
    return null;
  end if;

  select * into v_raffle
    from raffles r
   where r.id = p_raffle_id and r.organization_id = v_client.organization_id;
  if not found then
    return null;
  end if;

  if v_raffle.status <> 'active' then
    return jsonb_build_object('status', 'raffle_inactive');
  end if;

  select s.version_id into v_version from raffle_promo_selections s where s.raffle_id = v_raffle.id;
  if v_version is null then
    return jsonb_build_object('status', 'no_template');
  end if;

  select coalesce(jsonb_agg(jsonb_build_object('daily_number', x.daily_number,
                                               'weekly_number', x.weekly_number)
                            order by x.ordinal) filter (where x.ordinal <= 3), '[]'::jsonb),
         coalesce(max(x.total_count), 0)
    into v_tickets, v_total
    from promo_client_tickets(v_client.organization_id, v_uid, v_client.id, v_raffle.id) x;

  if v_total = 0 then
    return jsonb_build_object('status', 'no_tickets');
  end if;

  return promo_render_payload(v_version)
         || jsonb_build_object('status', 'ready', 'tickets', v_tickets, 'total', v_total);
end;
$$;

-- =============================================================================
-- 9. Quién ejecuta cada función
-- =============================================================================

revoke execute on function promo_assets_immutable() from public, anon, authenticated, service_role;
revoke execute on function raffle_promo_versions_guard() from public, anon, authenticated, service_role;
revoke execute on function promo_text_problem(text, text) from public, anon, authenticated, service_role;
revoke execute on function promo_raffle_categories(uuid) from public, anon, authenticated, service_role;
revoke execute on function promo_client_tickets(uuid, uuid, uuid, uuid) from public, anon, authenticated, service_role;
revoke execute on function promo_render_payload(uuid) from public, anon, authenticated, service_role;
revoke execute on function promo_managed_version(uuid) from public, anon, authenticated, service_role;
revoke execute on function promo_managed_raffle(uuid) from public, anon, authenticated, service_role;
revoke execute on function promo_require_editable_raffle(raffles) from public, anon, authenticated, service_role;

revoke execute on function staff_promo_raffle(uuid) from public, anon;
revoke execute on function staff_promo_versions(uuid) from public, anon;
revoke execute on function staff_promo_preview_input(uuid) from public, anon;
revoke execute on function staff_promo_create_version(uuid, uuid, uuid) from public, anon;
revoke execute on function staff_promo_update_texts(uuid, text, text, text) from public, anon;
revoke execute on function staff_promo_clear_asset(uuid, text) from public, anon;
revoke execute on function staff_promo_store_asset(uuid, text, text, text) from public, anon;
revoke execute on function staff_promo_activate_version(uuid, uuid) from public, anon;
revoke execute on function seller_promo_client_raffles(uuid) from public, anon;
revoke execute on function seller_promo_poster_input(uuid, uuid) from public, anon;

grant execute on function staff_promo_raffle(uuid) to authenticated;
grant execute on function staff_promo_versions(uuid) to authenticated;
grant execute on function staff_promo_preview_input(uuid) to authenticated;
grant execute on function staff_promo_create_version(uuid, uuid, uuid) to authenticated;
grant execute on function staff_promo_update_texts(uuid, text, text, text) to authenticated;
grant execute on function staff_promo_clear_asset(uuid, text) to authenticated;
grant execute on function staff_promo_store_asset(uuid, text, text, text) to authenticated;
grant execute on function staff_promo_activate_version(uuid, uuid) to authenticated;
grant execute on function seller_promo_client_raffles(uuid) to authenticated;
grant execute on function seller_promo_poster_input(uuid, uuid) to authenticated;

-- =============================================================================
-- Nota de reversion (manual, no ejecutable)
--
-- Revertir es una migracion NUEVA que: retira las diez funciones de sesion y
-- las nueve internas de esta migracion; borra `raffle_promo_selections`,
-- `raffle_promo_versions` y `promo_assets` (en ese orden, por sus llaves) con
-- sus disparadores; y devuelve `app_capability_catalog()` a las cuatro
-- capacidades de la 0081, con `app_role_default_capabilities` igual. Se pierden
-- las versiones y las imagenes subidas: si hay que conservarlas, exportarlas
-- antes con la service role (que puede leer las tres tablas). Ninguna venta,
-- pago, reserva ni boleta depende de ellas.
-- =============================================================================
