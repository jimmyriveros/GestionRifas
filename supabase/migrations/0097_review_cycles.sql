-- =============================================================================
-- 0097 — La secuencia de recordatorios, completa en CADA ciclo de revision
--        (Decision 2 del cierre de P03, D-285, V2-P-20). SOLO LOCAL.
--
-- QUE ES UN CICLO. El tiempo que el vendedor tiene para revisar UN aviso de pago:
-- empieza cuando el comprador declara el pago y vuelve a empezar SOLO cuando,
-- despues de «No encuentro el pago», el comprador reenvia el comprobante
-- (`buyer_declare_payment`, rama `resent`, de la 0093). Nada mas abre un ciclo:
-- volver a abrir WhatsApp o reintentar la declaracion responde `already_declared`
-- y no toca ninguna marca (BR-Y47).
--
-- QUE CAMBIA.
--   1. Cada ciclo tiene su secuencia entera, contada desde SU plazo persistido
--      (`review_due_at`): primer recordatorio al vencer (ya por ciclo desde la
--      0096), segundo a las 24 horas y escalamiento a las 48. Hasta aqui el
--      segundo y el escalamiento se enviaban una sola vez por compra: un reenvio
--      dejaba el ciclo nuevo sin ellos.
--   2. Un reenvio no puede aplazar el escalamiento para siempre. Desde el TERCER
--      ciclo de una compra (el segundo reenvio), el escalamiento no espera las 48
--      horas: sale en la siguiente pasada. Cada reenvio exige antes que el vendedor
--      marque «No encuentro el pago», asi que tres ciclos son tres desacuerdos
--      sobre el mismo dinero: justo lo que el vendedor a cargo o el personal deben
--      saber. La politica vive en `purchase_review_cycle_policy()`.
--   3. Ningun aviso anterior se borra ni se reescribe. El segundo recordatorio pasa
--      de unico por compra a unico por compra y ciclo (como el primero en la 0096).
--      El escalamiento sigue siendo UNO por destinatario, vendedor y dia (0096).
--
-- LO QUE NO CAMBIA: ninguna boleta se libera, ningun saldo se mueve, ningun plazo
-- de reserva se acorta. Los trabajos solo escriben avisos y marcas.
--
-- Funciones que se redefinen: `buyer_declare_payment` (0093) y
-- `process_purchase_followups` (0096). Nueva: `purchase_review_cycle_policy`.
-- Columna nueva: `buyer_requests.review_cycle`, al final (tablas vivas).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. La politica del tope de ciclos
-- -----------------------------------------------------------------------------
create function purchase_review_cycle_policy()
returns table (
  -- Desde este ciclo, el escalamiento sale en la siguiente pasada del trabajo.
  escalate_from_cycle integer
)
language sql
immutable
set search_path = public, pg_temp
as $$ select 3 $$;

comment on function purchase_review_cycle_policy() is
  'D-285 (0097): desde el tercer ciclo de revision de una compra (el segundo reenvio del comprobante), el escalamiento no espera las 48 horas. Interna.';

-- -----------------------------------------------------------------------------
-- 2. El reenvio abre un ciclo nuevo, con su secuencia entera
--
-- Igual que en la 0093, mas tres columnas: el segundo recordatorio y el
-- escalamiento vuelven a quedar pendientes, y el ciclo sube en uno. Lo demas
-- —el plazo nuevo, el aviso `payment_resent`, la bitacora— no cambia.
-- -----------------------------------------------------------------------------
create or replace function buyer_declare_payment(p_request_id uuid, p_report_key uuid)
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
  v_org     uuid;
  v_seller  uuid;
  v_request buyer_requests%rowtype;
  v_active  boolean;
  v_now     timestamptz := now();
  v_due     timestamptz;
begin
  select r.organization_id, r.seller_id
    into v_org, v_seller
    from buyer_requests r
   where r.id = p_request_id and r.buyer_account_id = v_buyer.id;
  if not found then
    return query select * from buyer_declare_payment_unlocked(p_request_id, p_report_key);
    return;
  end if;

  v_active := seller_receiving_lock(v_org, v_seller);

  select * into v_request
    from buyer_requests r
   where r.id = p_request_id and r.buyer_account_id = v_buyer.id
     for update;

  if not v_active and v_request.payment_declared_at is null then
    -- A un vendedor que ya no esta no se le abre una revision nueva.
    return query select 'seller_inactive'::text, null::timestamptz, null::timestamptz;
    return;
  end if;

  if v_request.attention_flagged_at is not null
     and v_request.assigned_count + v_request.returned_count < v_request.line_count then
    v_due := v_now + make_interval(mins => buyer_review_minutes_for(v_request.raffle_id));
    update buyer_requests r
       set attention_flagged_at = null,
           attention_reason = null,
           attention_flagged_by = null,
           review_due_at = v_due,
           expires_at = v_due,
           review_overdue_notified_at = null,
           -- D-285: el ciclo nuevo tiene su propia secuencia.
           review_second_reminder_at = null,
           review_escalated_at = null,
           review_cycle = r.review_cycle + 1
     where r.id = v_request.id;
    update buyer_payment_reports p
       set reopened_count = p.reopened_count + 1, last_opened_at = v_now
     where p.request_id = v_request.id and p.kind = 'purchase';
    perform buyer_notify_payment_report(v_request.id, 'buyer_request.payment_resent');
    perform buyer_write_audit(v_request.organization_id, 'buyer_request.payment_resend',
      'buyer_request', v_request.id,
      jsonb_build_object('buyer_account_id', v_buyer.id, 'reference', v_request.reference,
                         'review_cycle', v_request.review_cycle + 1));
    return query select 'resent'::text, v_request.payment_declared_at, v_due;
    return;
  end if;

  return query select * from buyer_declare_payment_unlocked(p_request_id, p_report_key);
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. Segundo recordatorio y escalamiento, por ciclo
--
-- Igual que en la 0096 (cada marca solo con su aviso, cada compra o vendedor en
-- su subtransaccion), con tres diferencias:
--   (a) el segundo recordatorio lleva la clave de su ciclo y la comprobacion de
--       la marca la exige;
--   (b) una compra en el ciclo del tope escala sin esperar las 48 horas;
--   (c) el recuento del escalamiento cuenta tambien esas compras.
-- -----------------------------------------------------------------------------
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
-- 4. Privilegios (los de siempre; la politica nueva, interna)
-- -----------------------------------------------------------------------------
revoke all on function purchase_review_cycle_policy() from public, anon, authenticated;
revoke all on function process_purchase_followups() from public, anon, authenticated;
revoke execute on function buyer_declare_payment(uuid, uuid) from public, anon;
grant execute on function buyer_declare_payment(uuid, uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Lo que toca tablas vivas, al final (convencion de la 0085)
--
-- La columna del ciclo. Las compras de antes empiezan en el ciclo 1 mas los
-- reenvios que dejo escritos la bitacora (`buyer_request.payment_resend`): es el
-- dato que ya existia, contado, no inventado. Esa cuenta se escribe sin
-- disparadores (`session_replication_role = replica`): solo cambia una columna
-- nueva y ningun aviso ni senal tiene que salir de ella.
--
-- El segundo recordatorio pasa de unico por compra a unico por compra y ciclo.
-- Los de antes no llevan ciclo (`data ->> 'cycle'` nulo) y ya eran unicos por
-- compra: siguen siendolo. Nada se reescribe ni se borra.
-- -----------------------------------------------------------------------------
do $seccion5$
begin
  alter table buyer_requests
    add column review_cycle integer not null default 1,
    add constraint buyer_requests_review_cycle_positive check (review_cycle >= 1);
  comment on column buyer_requests.review_cycle is
    'D-285 (0097): numero del ciclo de revision del pago avisado. Sube en uno con cada reenvio del comprobante despues de «No encuentro el pago».';

  set local session_replication_role = replica;
  update buyer_requests r
     set review_cycle = 1 + x.resends
    from (
      select a.entity_id, count(*)::integer as resends
        from audit_logs a
       where a.entity_type = 'buyer_request'
         and a.action = 'buyer_request.payment_resend'
       group by a.entity_id
    ) x
   where x.entity_id = r.id;
  set local session_replication_role = origin;

  drop index notifications_buyer_review_second_reminder_once;
  create unique index notifications_buyer_review_second_reminder_cycle_once
    on notifications (recipient_profile_id, entity_id, (data ->> 'cycle'))
    where kind = 'buyer_request.review_second_reminder';
  comment on index notifications_buyer_review_second_reminder_cycle_once is
    'D-285 (0097): un segundo recordatorio por compra y ciclo de revision. Los de antes de la 0097 no tienen ciclo.';
end
$seccion5$;

-- =============================================================================
-- Nota de reversion
--
-- `supabase/recovery/0097_a_0096.sql` devuelve `buyer_declare_payment` a la 0093 y
-- `process_purchase_followups` a la 0096, quita la politica y la columna del ciclo
-- y, si no hay dos segundos recordatorios de la misma compra en ciclos distintos,
-- vuelve a crear el indice de antes (si los hay, conserva el nuevo y lo dice). No
-- toca avisos, marcas, compras ni pagos.
-- =============================================================================
