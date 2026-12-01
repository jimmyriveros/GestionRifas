-- =============================================================================
-- 0098 — Un abono, una vez: la operacion idempotente del abono manual
--        (V2-P-17, Decision 3 del cierre de P03, D-286). SOLO LOCAL.
--
-- EL PROBLEMA (I-229). Registrar un abono era UNA llamada a `create_payment`. Si la
-- respuesta se perdia —la red, un doble toque, una pantalla cerrada a medias— no
-- habia forma segura de reintentar: reintentar podia registrar el mismo dinero dos
-- veces, y no reintentar podia dejar sin registrar uno que nunca llego.
--
-- LA SOLUCION. `register_payment` envuelve a `create_payment` —la de siempre, con
-- todas sus comprobaciones— con un identificador de operacion:
--
--   * La pantalla genera el identificador UNA vez por abono y lo conserva entre
--     reintentos, tambien si se cierra y se vuelve a abrir la pantalla.
--   * El identificador es del VENDEDOR que llama (`seller_id`, de la sesion): otro
--     vendedor con el mismo numero no encuentra nada y no aprende nada.
--   * Queda ligado a los datos del abono por una huella. El mismo identificador con
--     otros datos se rechaza; con los mismos datos devuelve el abono original y no
--     registra nada mas.
--   * El abono y su operacion se guardan en la MISMA transaccion: o los dos o
--     ninguno. Un fallo dentro de `create_payment` o al guardar la operacion deshace
--     todo.
--   * Dos llamadas a la vez con el mismo identificador se ordenan con un candado de
--     transaccion; la segunda espera y devuelve el abono de la primera. La
--     restriccion unica es la red de abajo.
--
-- EL AVISO DE 10 MINUTOS. Un identificador nuevo no puede saber que el mismo dinero
-- ya se registro desde otro telefono o desde otra pantalla. Por eso, si en los
-- ultimos 10 minutos el mismo vendedor registro para el mismo cliente un abono
-- activo del MISMO valor que toca alguna de las mismas boletas, la operacion se
-- detiene (`RFDUP`) y la pantalla pregunta «¿Es un nuevo abono?». Solo con la
-- confirmacion expresa (`p_confirm_new`) se registra. Es un aviso: los 10 minutos
-- no son la vida del identificador, que no caduca.
--
-- `create_payment` deja de poder llamarse directamente desde la API: la unica
-- puerta del abono manual es `register_payment`. La venta del catalogo
-- (`seller_process_buyer_request`) sigue usando `create_payment` por dentro, con
-- su propia operacion idempotente (0085).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. La tabla de operaciones (sus llaves foraneas, al final: apuntan a tablas vivas)
--
-- Nadie la lee ni la escribe desde la API: solo `register_payment`, por dentro.
-- -----------------------------------------------------------------------------
create table payment_operations (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  seller_id       uuid not null,
  operation_id    uuid not null,
  fingerprint     text not null,
  payment_id      uuid not null,
  created_at      timestamptz not null default now(),
  constraint payment_operations_key unique (seller_id, operation_id),
  constraint payment_operations_payment_key unique (payment_id),
  constraint payment_operations_fingerprint_shape check (fingerprint ~ '^[0-9a-f]{32}$')
);

comment on table payment_operations is
  'V2-P-17 (0098): cada abono manual registrado con su identificador de operacion y la huella de sus datos. Sin acceso desde la API.';

alter table payment_operations enable row level security;
alter table payment_operations force row level security;
revoke all on payment_operations from public, anon, authenticated, service_role;
grant select on payment_operations to service_role;

-- -----------------------------------------------------------------------------
-- 1. La politica del aviso
-- -----------------------------------------------------------------------------
create function payment_duplicate_window()
returns interval
language sql
immutable
set search_path = public, pg_temp
as $$ select interval '10 minutes' $$;

comment on function payment_duplicate_window() is
  'V2-P-17 (0098): cuanto tiempo un abono igual hace preguntar «¿Es un nuevo abono?». Es un aviso, no la vida del identificador. Interna.';

-- -----------------------------------------------------------------------------
-- 2. La huella de un abono: los datos que lo hacen el mismo
-- -----------------------------------------------------------------------------
create function payment_operation_fingerprint(
  p_client_id      uuid,
  p_total_amount   bigint,
  p_allocations    jsonb,
  p_payment_date   date,
  p_payment_method payment_method,
  p_notes          text
)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select md5(concat_ws('|',
    p_client_id::text,
    coalesce(p_total_amount::text, ''),
    coalesce(p_payment_date::text, ''),
    coalesce(p_payment_method::text, ''),
    coalesce(nullif(btrim(coalesce(p_notes, '')), ''), ''),
    (select string_agg(lower(coalesce(a ->> 'ticket_id', '')) || ':' || coalesce(a ->> 'amount', ''),
                       ',' order by lower(coalesce(a ->> 'ticket_id', '')), a ->> 'amount')
       from jsonb_array_elements(p_allocations) a)
  ))
$$;

comment on function payment_operation_fingerprint(uuid, bigint, jsonb, date, payment_method, text) is
  'V2-P-17 (0098): la huella de los datos de un abono. El mismo identificador con otra huella se rechaza. Interna.';

-- -----------------------------------------------------------------------------
-- 3. La unica puerta del abono manual
-- -----------------------------------------------------------------------------
create function register_payment(
  p_operation_id   uuid,
  p_client_id      uuid,
  p_total_amount   bigint,
  p_allocations    jsonb,
  p_payment_date   date default null,
  p_payment_method payment_method default 'cash',
  p_notes          text default null,
  p_confirm_new    boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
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
$$;

comment on function register_payment(uuid, uuid, bigint, jsonb, date, payment_method, text, boolean) is
  'V2-P-17 (0098): registra un abono manual una sola vez por identificador de operacion del vendedor, en la misma transaccion que create_payment. Con un abono igual en los ultimos 10 minutos pide confirmacion (RFDUP).';

-- -----------------------------------------------------------------------------
-- 4. Privilegios: `register_payment` es la puerta; `create_payment`, interna
-- -----------------------------------------------------------------------------
revoke all on function payment_duplicate_window() from public, anon, authenticated;
revoke all on function payment_operation_fingerprint(uuid, bigint, jsonb, date, payment_method, text)
  from public, anon, authenticated;
revoke all on function register_payment(uuid, uuid, bigint, jsonb, date, payment_method, text, boolean)
  from public, anon;
grant execute on function register_payment(uuid, uuid, bigint, jsonb, date, payment_method, text, boolean)
  to authenticated;
revoke execute on function create_payment(uuid, bigint, jsonb, date, payment_method, text)
  from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 5. Lo que toca tablas vivas, al final (convencion de la 0085)
--
-- Las llaves foraneas de la tabla de operaciones: apuntan a `payments`,
-- `profiles` y `organizations`, que estan vivas. La del pago es en cascada: la
-- operacion no significa nada sin su pago, y los pagos no se borran nunca desde la
-- aplicacion (D-038); solo una limpieza de pruebas los borra.
-- -----------------------------------------------------------------------------
alter table payment_operations
  add constraint payment_operations_organization_fk
    foreign key (organization_id) references organizations (id) on delete restrict,
  -- En cascada, como la del pago: la operación no significa nada sin su vendedor, y
  -- la aplicación no borra perfiles (D-038). Una limpieza de pruebas que borra pagos
  -- sin disparadores (`session_replication_role = replica`) deja la operación, y el
  -- perfil se tiene que poder borrar igual.
  add constraint payment_operations_seller_fk
    foreign key (seller_id) references profiles (id) on delete cascade,
  add constraint payment_operations_payment_fk
    foreign key (payment_id) references payments (id) on delete cascade;

-- =============================================================================
-- Nota de reversion
--
-- `supabase/recovery/0098_a_0097.sql` devuelve el permiso de `create_payment` a
-- `authenticated`, borra las tres funciones nuevas y la tabla de operaciones. Los
-- abonos registrados con `register_payment` se CONSERVAN: son pagos de siempre;
-- solo se pierde su identificador de operacion. La aplicacion tiene que volver al
-- codigo de antes (la accion llama a `create_payment`).
-- =============================================================================
