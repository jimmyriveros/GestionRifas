-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0092 al de la 0091 (D-274)
--
-- NO es una migración: vive fuera de `supabase/migrations/` para que la CLI no la
-- aplique nunca sola. Se ejecuta a mano, y ANTES que `0091_a_0090.sql` si se van a
-- deshacer las dos. La 0092 es SOLO LOCAL.
--
-- QUÉ CONSERVA: todo. Personas, compras, boletas, apartados, pagos y bitácora
-- —también las filas `user.suspend` y `buyer_request.cancel_seller_exit`—.
--
-- QUÉ VUELVE A PASAR, a sabiendas: desactivar a un vendedor vuelve a cerrar TODOS
-- sus apartados, también el de un pago declarado (BR-I26 de la 0081), y deja de
-- existir la suspensión inmediata. Quien esté inactivo sigue inactivo.
--
-- LAS COMPRAS CANCELADAS POR LA SALIDA DE SU VENDEDOR: el esquema de la 0091 solo
-- conoce `cancelled_by = 'buyer'`. Decir que las canceló el comprador sería falso,
-- así que el script se niega si hay alguna, salvo que se ponga
-- `rifas.recovery_force = 'on'` en la sesión: entonces se les borra QUIÉN canceló
-- (quedan como devueltas, sin fecha de cancelación) y la bitácora conserva por qué.
--
-- Se ejecuta entero o nada (una transacción).
-- =============================================================================
begin;

do $recuperacion$
declare
  v_exit integer;
begin
  select count(*) into v_exit from buyer_requests r where r.cancelled_by = 'seller_inactive';
  if v_exit > 0 and coalesce(current_setting('rifas.recovery_force', true), '') <> 'on' then
    raise exception
      'Hay % compras canceladas por la salida de su vendedor. Ejecuta «set rifas.recovery_force = ''on''» en esta sesión para dejarlas como devueltas sin fecha de cancelación; no se cambió nada.',
      v_exit;
  end if;
end
$recuperacion$;

update buyer_requests r
   set cancelled_at = null, cancelled_by = null
 where r.cancelled_by = 'seller_inactive';

-- 1. Los disparadores nuevos y la restricción.
drop trigger if exists memberships_guard_safe_exit on memberships;
drop trigger if exists profiles_guard_safe_exit on profiles;
drop trigger if exists buyer_requests_require_active_seller on buyer_requests;

alter table buyer_requests drop constraint buyer_requests_cancelled;
alter table buyer_requests
  add constraint buyer_requests_cancelled check (
    (cancelled_at is null) = (cancelled_by is null)
    and (cancelled_by is null or cancelled_by in ('buyer'))
  );

-- 2. El cierre de apartados de la 0081, tal como era.
create or replace function memberships_end_ticket_holds()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if (new.is_active is distinct from old.is_active and not new.is_active)
     or (new.role is distinct from old.role and new.role <> 'seller') then
    update ticket_holds h
       set ended_at = least(now(), h.expires_at),
           end_reason = case when h.expires_at <= now() then 'expired' else 'seller_inactive' end
     where h.organization_id = new.organization_id
       and h.seller_id = new.profile_id
       and h.ended_at is null;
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
begin
  if new.is_active is distinct from old.is_active and not new.is_active then
    update ticket_holds h
       set ended_at = least(now(), h.expires_at),
           end_reason = case when h.expires_at <= now() then 'expired' else 'seller_inactive' end
     where h.seller_id = new.id
       and h.ended_at is null;
  end if;
  return null;
end;
$$;

-- 3. Las dos declaraciones vuelven a su nombre.
drop function buyer_declare_payment(uuid, uuid);
drop function buyer_declare_installment(uuid, uuid);
alter function buyer_declare_payment_unlocked(uuid, uuid) rename to buyer_declare_payment;
alter function buyer_declare_installment_unlocked(uuid, uuid) rename to buyer_declare_installment;
revoke execute on function buyer_declare_payment(uuid, uuid) from public, anon, service_role;
grant execute on function buyer_declare_payment(uuid, uuid) to authenticated;
revoke execute on function buyer_declare_installment(uuid, uuid) from public, anon, service_role;
grant execute on function buyer_declare_installment(uuid, uuid) to authenticated;

-- 4. Lo demás que añadió la 0092.
drop function suspend_member(uuid, uuid, text);
drop function member_deactivation_blockers(uuid, uuid);
drop function buyer_requests_require_active_seller();
drop function seller_receiving_lock(uuid, uuid);
drop function member_exit_release(uuid, uuid);
drop function profiles_guard_safe_exit();
drop function memberships_guard_safe_exit();
drop function member_exit_blocked_message(integer, integer);
drop function member_exit_counts(uuid, uuid);

-- 5. El catálogo de capacidades, sin `members.suspend`.
create or replace function app_capability_catalog()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select array['raffles.prizes.manage', 'sellers.earnings.manage', 'settlements.manage',
               'raffles.holds.manage', 'raffles.promo.manage']::text[]
$$;

-- 6. El historial de migraciones.
delete from supabase_migrations.schema_migrations where version = '0092';

commit;
