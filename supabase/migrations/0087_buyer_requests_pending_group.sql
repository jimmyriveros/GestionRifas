-- =============================================================================
-- 0087 — «Mis solicitudes»: el grupo «Pendientes» se filtra en la base
--        (D-265; BR-Y16, BR-Y21)
--
-- El filtro «Estado» del comprador pasa a tener dos grupos: «Pendientes» y
-- «Finalizadas». Finalizadas es el estado `done` de siempre —cada boleta quedo
-- asignada o devuelta—. Pendientes junta `new`, `partial` y `expired`: una
-- solicitud con la reserva vencida SIGUE pendiente, porque el vendedor todavia
-- puede asignar las boletas que sigan disponibles (BR-Y21).
--
-- El grupo tiene que aplicarse ANTES de `limit`/`offset` y de `count(*) over ()`,
-- o la pagina y el total contarian otra cosa; por eso vive aqui y no en la
-- pantalla. `buyer_requests_list` acepta un valor nuevo, `pending`; los que ya
-- aceptaba —`open` (Nueva y Atendida en parte) y cada estado suelto— significan
-- lo mismo que antes. No se toca `seller_buyer_requests`: su `open` es el del
-- portal del vendedor y no cambia.
--
-- Nada mas cambia: firma, columnas, orden, privacidad y privilegios son los de
-- la 0085 (`create or replace` los conserva). Sin datos que mover ni cerrojos
-- sobre tablas vivas: solo reemplaza el cuerpo de una funcion de lectura.
--
-- Va DESPUES de la 0085, que crea la funcion.
-- =============================================================================

create or replace function buyer_requests_list(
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
          -- D-265: «Pendientes», con la reserva vencida incluida.
          or (p_state = 'pending' and buyer_request_state(r.line_count, r.assigned_count,
                                                           r.returned_count, r.expires_at)
                                      in ('new', 'partial', 'expired'))
          or (p_state = 'open' and buyer_request_state(r.line_count, r.assigned_count,
                                                        r.returned_count, r.expires_at) in ('new', 'partial'))
          or buyer_request_state(r.line_count, r.assigned_count, r.returned_count, r.expires_at) = p_state)
   order by r.submitted_at desc, r.id desc
   limit least(greatest(coalesce(p_limit, 20), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

comment on function buyer_requests_list(text, uuid, uuid, integer, integer) is
  'D-263, D-265: las solicitudes del comprador. p_state: pending (new, partial y expired), done, open (new y partial) o un estado suelto; el filtro se aplica antes de paginar y contar.';

-- =============================================================================
-- Nota de reversion (manual, no ejecutable)
--
-- Revertir es una migracion NUEVA que vuelva a crear `buyer_requests_list` como
-- en la 0085 (sin el caso `pending`) y quite el comentario. La pantalla de
-- «Mis solicitudes» tendria que volver a ofrecer los estados sueltos. No hay
-- datos que deshacer.
-- =============================================================================
