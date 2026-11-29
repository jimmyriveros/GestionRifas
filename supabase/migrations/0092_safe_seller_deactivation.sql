-- =============================================================================
-- 0092 — Desactivacion segura de vendedores (BR-Y59..BR-Y66, D-274, V2-P-14)
-- =============================================================================
-- Decision del dueño (2026-11-29): desactivar a un vendedor NO puede cerrar ni
-- liberar la reserva de una compra con el pago declarado, ni dejar dinero por
-- verificar sin nadie que lo verifique.
--
-- Hasta aqui (0081, BR-I26) desactivar era un UPDATE directo de `memberships`
-- y un disparador cerraba TODOS los apartados del vendedor, sin distinguir.
--
-- Lo que cambia, todo en la base —vale igual desde la pantalla, la API o un
-- cliente directo—:
--
--   1. Una sola definicion de «lo pendiente de una persona» (`member_exit_counts`).
--   2. Una guarda ANTES de desactivar o de cambiar el rol: con dinero por
--      verificar se rechaza y dice cuantas operaciones son.
--   3. Al salir, las compras PENDIENTES DE PAGO —sin declaracion— se cancelan y
--      liberan; las de pago declarado conservan su reserva.
--   4. Una suspension inmediata, con motivo, solo con la capacidad
--      `members.suspend`: quita el acceso saltandose la guarda (2) y NADA mas;
--      por (3), lo protegido sigue protegido.
--   5. Declarar un pago y empezar una compra toman un candado compartido sobre
--      la membresia del vendedor: se serializan con la desactivacion.
--
-- Sin tablas nuevas. No concede a nadie lectura de clientes, comprobantes,
-- abonos ni saldos: lo que el personal lee son CANTIDADES.
--
-- Nota de reversion: supabase/recovery/0092_a_0091.sql, ensayado en QA. Conserva
-- todos los datos; vuelve a valer el cierre ciego de apartados de la 0081.
-- =============================================================================

-- =============================================================================
-- 1. La capacidad de suspender (D-200: se autoriza por capacidad, no por rol)
-- =============================================================================
-- El Dueño tiene todo el catalogo; el Administrador conserva exactamente las
-- tres de antes y NO recibe esta.
create or replace function app_capability_catalog()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select array['raffles.prizes.manage', 'sellers.earnings.manage', 'settlements.manage',
               'raffles.holds.manage', 'raffles.promo.manage', 'members.suspend']::text[]
$$;

-- =============================================================================
-- 2. Lo pendiente de una persona, contado
-- =============================================================================
-- INTERNA. Tres clases, y solo cantidades:
--   awaiting_payment     compras con boletas por atender, SIN pago declarado y
--                        con la reserva vigente: se cancelan al salir.
--   payment_review       compras con boletas por atender y pago declarado
--                        (Por confirmar o Requiere atencion): BLOQUEAN.
--   installment_reports  avisos de abono de boletas confirmadas que el vendedor
--                        no ha registrado: BLOQUEAN.
create function member_exit_counts(p_org uuid, p_profile uuid)
returns table (awaiting_payment integer, payment_review integer, installment_reports integer)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    (select count(*)::integer
       from buyer_requests r
      where r.organization_id = p_org and r.seller_id = p_profile
        and r.assigned_count + r.returned_count < r.line_count
        and r.payment_declared_at is null
        and r.expires_at > now()),
    (select count(*)::integer
       from buyer_requests r
      where r.organization_id = p_org and r.seller_id = p_profile
        and r.assigned_count + r.returned_count < r.line_count
        and r.payment_declared_at is not null),
    (select count(*)::integer
       from buyer_payment_reports p
      where p.organization_id = p_org and p.seller_id = p_profile
        and p.kind = 'installment' and p.resolved_at is null)
$$;

comment on function member_exit_counts(uuid, uuid) is
  'BR-Y60: cuantas operaciones tiene pendientes una persona como vendedora. Solo cantidades. La usan la guarda, la suspension y la lectura del personal: una sola definicion.';

-- =============================================================================
-- 3. La guarda: con dinero por verificar no se desactiva de la forma normal
-- =============================================================================
create function member_exit_blocked_message(p_review integer, p_reports integer)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select 'No se puede desactivar todavía a esta persona: tiene '
      || case when p_review + p_reports = 1 then '1 operación con dinero por verificar'
              else (p_review + p_reports) || ' operaciones con dinero por verificar' end
      || '. Pídele que las resuelva antes, o usa la suspensión inmediata si es una urgencia de seguridad.'
$$;

create function memberships_guard_safe_exit()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_counts record;
begin
  if old.role = 'seller'
     and ((old.is_active and not new.is_active) or new.role <> 'seller') then
    -- La suspension inmediata (seccion 6) salta ESTA guarda, y solo para quitar
    -- el acceso: nunca para cambiar el rol.
    if coalesce(current_setting('rifas.member_suspension', true), '') = 'on'
       and new.role = old.role then
      return new;
    end if;
    -- Para cuando se llega aqui la fila de la membresia ya esta bloqueada: quien
    -- estaba declarando un pago termino, y lo que conto ya se ve.
    select * into v_counts from member_exit_counts(old.organization_id, old.profile_id);
    if v_counts.payment_review + v_counts.installment_reports > 0 then
      raise exception '%', member_exit_blocked_message(v_counts.payment_review, v_counts.installment_reports)
        using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;

-- Desactivar el PERFIL entero cierra todas sus membresias de hecho: misma regla.
create function profiles_guard_safe_exit()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_review  integer := 0;
  v_reports integer := 0;
  m record;
  c record;
begin
  if old.is_active and not new.is_active then
    for m in
      select ms.organization_id
        from memberships ms
       where ms.profile_id = old.id and ms.role = 'seller'
       order by ms.id
         for update
    loop
      select * into c from member_exit_counts(m.organization_id, old.id);
      v_review := v_review + c.payment_review;
      v_reports := v_reports + c.installment_reports;
    end loop;
    if v_review + v_reports > 0 then
      raise exception '%', member_exit_blocked_message(v_review, v_reports)
        using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;

-- =============================================================================
-- 4. Al salir: lo pendiente de pago se cancela; lo declarado se conserva
-- =============================================================================
-- El orden de los candados es el de siempre: la compra y despues sus apartados.
create function member_exit_release(p_org uuid, p_profile uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_now       timestamptz := now();
  v_request   buyer_requests%rowtype;
  v_pending   integer;
  v_operation uuid;
begin
  for v_request in
    select r.*
      from buyer_requests r
     where r.organization_id = p_org and r.seller_id = p_profile
       and r.assigned_count + r.returned_count < r.line_count
       and r.payment_declared_at is null
       and r.expires_at > v_now
     order by r.id
       for update
  loop
    v_pending := v_request.line_count - v_request.assigned_count - v_request.returned_count;
    v_operation := gen_random_uuid();

    perform 1
       from buyer_request_lines l
       join ticket_holds h on h.id = l.hold_id
      where l.request_id = v_request.id and l.status = 'pending'
      order by l.ticket_id
        for update of h;

    update ticket_holds h
       set ended_at = least(v_now, h.expires_at),
           end_reason = case when h.expires_at <= v_now then 'expired' else 'seller_inactive' end
      from buyer_request_lines l
     where l.request_id = v_request.id and l.status = 'pending'
       and h.id = l.hold_id and h.ended_at is null;

    update buyer_request_lines l
       set status = 'returned', resolved_at = v_now, operation_id = v_operation
     where l.request_id = v_request.id and l.status = 'pending';

    update buyer_requests r
       set returned_count = r.returned_count + v_pending,
           cancelled_at = v_now,
           cancelled_by = 'seller_inactive',
           last_operation_at = v_now
     where r.id = v_request.id;

    perform buyer_write_audit(p_org, 'buyer_request.cancel_seller_exit', 'buyer_request',
      v_request.id,
      jsonb_build_object('reference', v_request.reference, 'released_count', v_pending,
                         'seller_id', p_profile));
  end loop;

  -- Lo demas que tenia apartado. La reserva de un pago declarado NO: se reconoce
  -- en la propia fila —no vence (V2-D-14)—, asi que la condicion se vuelve a
  -- evaluar bien aunque otra transaccion la acabe de escribir.
  update ticket_holds h
     set ended_at = least(v_now, h.expires_at),
         end_reason = case when h.expires_at <= v_now then 'expired' else 'seller_inactive' end
   where h.organization_id = p_org
     and h.seller_id = p_profile
     and h.ended_at is null
     and not (h.kind = 'public' and h.expires_at = 'infinity');
end;
$$;

comment on function member_exit_release(uuid, uuid) is
  'BR-Y59: lo que pasa con lo apartado cuando alguien deja de vender. Cancela las compras pendientes de pago y cierra sus apartados; la reserva de un pago declarado se conserva.';

create or replace function memberships_end_ticket_holds()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if (new.is_active is distinct from old.is_active and not new.is_active)
     or (new.role is distinct from old.role and new.role <> 'seller') then
    perform member_exit_release(new.organization_id, new.profile_id);
  end if;
  return null;
end;
$$;

create or replace function profiles_end_ticket_holds()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  m record;
begin
  if new.is_active is distinct from old.is_active and not new.is_active then
    for m in
      select distinct h.organization_id
        from ticket_holds h
       where h.seller_id = new.id and h.ended_at is null
       order by h.organization_id
    loop
      perform member_exit_release(m.organization_id, new.id);
    end loop;
  end if;
  return null;
end;
$$;

-- =============================================================================
-- 5. Declarar y comprar se serializan con la desactivacion
-- =============================================================================
-- Candado COMPARTIDO sobre la membresia del vendedor, y lo PRIMERO que toma
-- quien declara: la desactivacion —que escribe esa fila— espera a que termine,
-- y su guarda ya ve la declaracion; al reves, quien declara espera y encuentra
-- al vendedor inactivo. Sin esto las dos pasarian a la vez.
create function seller_receiving_lock(p_org uuid, p_seller uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_active boolean;
begin
  select (m.is_active and m.role = 'seller') into v_active
    from memberships m
   where m.organization_id = p_org and m.profile_id = p_seller
     for share;
  return coalesce(v_active, false)
     and exists (select 1 from profiles p where p.id = p_seller and p.is_active)
     and exists (select 1 from organizations o where o.id = p_org and o.is_active);
end;
$$;

-- Las dos declaraciones de la 0091 pasan a ser el interior de una envoltura que
-- toma ese candado. Su cuerpo no cambia.
alter function buyer_declare_payment(uuid, uuid) rename to buyer_declare_payment_unlocked;
alter function buyer_declare_installment(uuid, uuid) rename to buyer_declare_installment_unlocked;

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
  v_buyer    buyer_accounts%rowtype := require_buyer();
  v_org      uuid;
  v_seller   uuid;
  v_declared timestamptz;
begin
  select r.organization_id, r.seller_id, r.payment_declared_at
    into v_org, v_seller, v_declared
    from buyer_requests r
   where r.id = p_request_id and r.buyer_account_id = v_buyer.id;
  if found
     and not seller_receiving_lock(v_org, v_seller)
     and v_declared is null then
    -- A un vendedor que ya no esta no se le abre una revision nueva.
    return query select 'seller_inactive'::text, null::timestamptz, null::timestamptz;
    return;
  end if;
  return query select * from buyer_declare_payment_unlocked(p_request_id, p_report_key);
end;
$$;

create function buyer_declare_installment(p_purchase_id uuid, p_report_key uuid)
returns table (outcome text, declared_at timestamptz)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_buyer  buyer_accounts%rowtype := require_buyer();
  v_org    uuid;
  v_seller uuid;
  v_open   boolean;
begin
  select p.organization_id, p.seller_id,
         exists (select 1 from buyer_payment_reports r
                  where r.purchase_id = p.id and r.kind = 'installment' and r.resolved_at is null)
    into v_org, v_seller, v_open
    from buyer_purchases p
   where p.id = p_purchase_id and p.buyer_account_id = v_buyer.id;
  if found
     and not seller_receiving_lock(v_org, v_seller)
     and not v_open then
    return query select 'seller_inactive'::text, null::timestamptz;
    return;
  end if;
  return query select * from buyer_declare_installment_unlocked(p_purchase_id, p_report_key);
end;
$$;

-- Empezar una compra: el mismo candado, para que una desactivacion que llega a
-- la vez vea la compra nueva —y la cancele— o la impida.
create function buyer_requests_require_active_seller()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not seller_receiving_lock(new.organization_id, new.seller_id) then
    raise exception 'Este vendedor ya no recibe compras. Busca tus boletas en otro catálogo.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

-- =============================================================================
-- 6. Lo que lee el personal, y la suspension inmediata
-- =============================================================================
-- CANTIDADES de una persona de la organizacion de quien pregunta. Nada de
-- clientes, referencias, importes ni boletas (BR-Y62, D-198).
create function member_deactivation_blockers(p_organization_id uuid, p_profile_id uuid)
returns table (
  is_active           boolean,
  awaiting_payment    integer,
  payment_review      integer,
  installment_reports integer,
  settlement_open     integer,
  can_suspend         boolean
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_member memberships%rowtype;
  v_counts record;
  v_open   integer := 0;
  r record;
begin
  if not has_org_role(p_organization_id, array['owner', 'admin']::app_role[]) then
    return;
  end if;
  select * into v_member
    from memberships m
   where m.organization_id = p_organization_id and m.profile_id = p_profile_id;
  if not found then
    return;
  end if;

  select * into v_counts from member_exit_counts(p_organization_id, p_profile_id);

  -- El cierre de cuentas pendiente (BR-Z21) es un AVISO aparte: no bloquea.
  if v_member.role = 'seller' then
    for r in
      select rf.id from raffles rf
       where rf.organization_id = p_organization_id and rf.status in ('active', 'closed')
    loop
      if exists (
        select 1 from settlement_account_rows(p_organization_id, r.id) a
         where a.holder_id = p_profile_id and a.status not in ('no_activity', 'closed')
      ) then
        v_open := v_open + 1;
      end if;
    end loop;
  end if;

  return query select
    v_member.is_active,
    v_counts.awaiting_payment,
    v_counts.payment_review,
    v_counts.installment_reports,
    v_open,
    (has_org_capability(p_organization_id, 'members.suspend')
       and v_member.role <> 'owner'
       and v_member.profile_id <> auth.uid()
       and v_member.is_active);
end;
$$;

comment on function member_deactivation_blockers(uuid, uuid) is
  'BR-Y60, BR-Y62: lo que una persona tiene pendiente, en cantidades, para explicar al personal antes de desactivarla. No devuelve clientes, importes ni boletas.';

-- La suspension inmediata por seguridad (BR-Y61). Quita el acceso; por la
-- seccion 4, lo protegido por un pago declarado sigue protegido. No reactiva,
-- no libera y no concede nada.
create function suspend_member(p_organization_id uuid, p_profile_id uuid, p_reason text)
returns table (payment_review integer, installment_reports integer, cancelled_requests integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid    uuid := require_auth();
  v_member memberships%rowtype;
  v_reason text := btrim(coalesce(p_reason, ''));
  v_before record;
  v_after  record;
begin
  if not has_org_capability(p_organization_id, 'members.suspend') then
    raise exception 'No tienes permiso para suspender a esta persona.'
      using errcode = 'insufficient_privilege';
  end if;
  if char_length(v_reason) < 10 then
    raise exception 'Escribe el motivo de la suspensión, con al menos 10 caracteres.';
  end if;
  if char_length(v_reason) > 500 then
    raise exception 'El motivo es demasiado largo. Usa 500 caracteres como máximo.';
  end if;
  if p_profile_id = v_uid then
    raise exception 'No puedes suspender tu propia cuenta.';
  end if;

  select * into v_member
    from memberships m
   where m.organization_id = p_organization_id and m.profile_id = p_profile_id
     for update;
  if not found then
    raise exception 'No encontramos a esta persona en tu organización.';
  end if;
  if v_member.role = 'owner' then
    raise exception 'El Dueño no se puede suspender.';
  end if;
  if not v_member.is_active then
    raise exception 'Esta persona ya no tiene acceso.';
  end if;

  select * into v_before from member_exit_counts(p_organization_id, p_profile_id);

  perform set_config('rifas.member_suspension', 'on', true);
  update memberships m set is_active = false where m.id = v_member.id;
  perform set_config('rifas.member_suspension', 'off', true);

  select * into v_after from member_exit_counts(p_organization_id, p_profile_id);

  perform write_audit_log(
    p_organization_id, 'user.suspend', 'membership', v_member.id,
    jsonb_build_object('is_active', true),
    jsonb_build_object('is_active', false, 'profile_id', p_profile_id, 'reason', v_reason,
                       'payment_review', v_after.payment_review,
                       'installment_reports', v_after.installment_reports,
                       'cancelled_requests', v_before.awaiting_payment));

  return query select v_after.payment_review, v_after.installment_reports, v_before.awaiting_payment;
end;
$$;

comment on function suspend_member(uuid, uuid, text) is
  'BR-Y61: suspension inmediata por seguridad. Solo con la capacidad members.suspend y con motivo. Quita el acceso sin liberar lo protegido por un pago declarado.';

-- =============================================================================
-- 7. Privilegios
-- =============================================================================
revoke execute on function member_exit_counts(uuid, uuid) from public, anon, authenticated, service_role;
revoke execute on function member_exit_blocked_message(integer, integer) from public, anon, authenticated, service_role;
revoke execute on function memberships_guard_safe_exit() from public, anon, authenticated, service_role;
revoke execute on function profiles_guard_safe_exit() from public, anon, authenticated, service_role;
revoke execute on function member_exit_release(uuid, uuid) from public, anon, authenticated, service_role;
revoke execute on function seller_receiving_lock(uuid, uuid) from public, anon, authenticated, service_role;
revoke execute on function buyer_requests_require_active_seller() from public, anon, authenticated, service_role;
revoke execute on function buyer_declare_payment_unlocked(uuid, uuid) from public, anon, authenticated, service_role;
revoke execute on function buyer_declare_installment_unlocked(uuid, uuid) from public, anon, authenticated, service_role;

revoke execute on function buyer_declare_payment(uuid, uuid) from public, anon;
grant execute on function buyer_declare_payment(uuid, uuid) to authenticated;
revoke execute on function buyer_declare_installment(uuid, uuid) from public, anon;
grant execute on function buyer_declare_installment(uuid, uuid) to authenticated;
revoke execute on function member_deactivation_blockers(uuid, uuid) from public, anon;
grant execute on function member_deactivation_blockers(uuid, uuid) to authenticated;
revoke execute on function suspend_member(uuid, uuid, text) from public, anon;
grant execute on function suspend_member(uuid, uuid, text) to authenticated;

-- =============================================================================
-- 8. Lo que toca tablas vivas, al final y en un solo bloque
-- =============================================================================
do $seccion8$
begin
  alter table buyer_requests drop constraint buyer_requests_cancelled;
  alter table buyer_requests
    add constraint buyer_requests_cancelled check (
      (cancelled_at is null) = (cancelled_by is null)
      and (cancelled_by is null or cancelled_by in ('buyer', 'seller_inactive'))
    );

  create trigger memberships_guard_safe_exit
    before update on memberships
    for each row execute function memberships_guard_safe_exit();
  create trigger profiles_guard_safe_exit
    before update on profiles
    for each row execute function profiles_guard_safe_exit();
  create trigger buyer_requests_require_active_seller
    before insert on buyer_requests
    for each row execute function buyer_requests_require_active_seller();
end
$seccion8$;
