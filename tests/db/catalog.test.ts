/**
 * Verificaciones estructurales sobre el catalogo de PostgreSQL
 * (docs/TESTING.md §4, docs/KNOWN_ISSUES.md R-03 y R-04).
 *
 * Estas pruebas no comprueban un caso concreto, sino una INVARIANTE del
 * esquema: que no exista NINGUNA tabla sin RLS, NINGUNA funcion privilegiada
 * sin search_path fijo y NINGUNA vista sin security_invoker. Su valor esta en
 * las fases futuras: si alguien agrega manana una tabla o una vista y olvida
 * asegurarla, estas pruebas fallan aunque nadie escriba una prueba nueva.
 *
 * Es tambien un punto obligatorio de la auditoria de la Fase 9.
 */
import { Client } from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { DB_URL } from './helpers'

let db: Client

beforeAll(async () => {
  db = new Client({ connectionString: DB_URL })
  await db.connect()
})

afterAll(async () => {
  await db.end()
})

describe('RLS habilitada y forzada en todas las tablas de negocio', () => {
  it('ninguna tabla del esquema public queda sin RLS', async () => {
    const { rows } = await db.query(`
      select c.relname
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public'
        and c.relkind = 'r'
        and not c.relrowsecurity
      order by c.relname
    `)
    expect(rows.map((r) => r.relname)).toEqual([])
  })

  it('todas usan FORCE ROW LEVEL SECURITY (aplica tambien al dueno de la tabla)', async () => {
    const { rows } = await db.query(`
      select c.relname
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public'
        and c.relkind = 'r'
        and not c.relforcerowsecurity
      order by c.relname
    `)
    expect(rows.map((r) => r.relname)).toEqual([])
  })

  it('las tablas de negocio con lectura autenticada tienen politicas', async () => {
    const { rows } = await db.query(`
      select tablename, count(*)::int as policies
      from pg_policies where schemaname = 'public'
      group by tablename order by tablename
    `)
    const conPoliticas = rows.map((r) => r.tablename)
    // D-198: `audit_logs` ya no tiene ninguna politica para `authenticated`. El
    // personal lee la bitacora redactada por `admin_audit_log`, y la entera
    // solo la lee la service role.
    expect(conPoliticas, 'audit_logs no debe tener politicas (D-198)').not.toContain('audit_logs')
    for (const t of [
      'clients',
      'lottery_draw_schedules',
      'lottery_results',
      'lottery_ticket_match_prizes',
      'lottery_ticket_matches',
      'memberships',
      'organizations',
      'payment_allocations',
      'payments',
      'profiles',
      'raffle_prize_reward_options',
      'raffle_prize_schedule_rules',
      'raffle_prize_versions',
      'raffle_prizes',
      'raffles',
      'payment_reminder_occurrences',
      'push_subscriptions',
      'seller_payment_accounts',
      'seller_payment_reminders',
      'tickets',
    ]) {
      expect(conPoliticas, `${t} sin politicas`).toContain(t)
    }
  })

  it('ninguna tabla concede DELETE ni TRUNCATE a authenticated (0009, 0010)', async () => {
    const { rows } = await db.query(`
      select table_name, privilege_type
      from information_schema.role_table_grants
      where table_schema = 'public'
        and grantee = 'authenticated'
        and privilege_type in ('DELETE', 'TRUNCATE')
      order by table_name, privilege_type
    `)
    expect(rows).toEqual([])
  })

  it('anon no tiene ningun privilegio sobre las tablas de negocio (0010)', async () => {
    const { rows } = await db.query(`
      select table_name, privilege_type
      from information_schema.role_table_grants
      where table_schema = 'public' and grantee = 'anon'
      order by table_name, privilege_type
    `)
    expect(rows).toEqual([])
  })

  it('no existe ninguna politica de DELETE', async () => {
    const { rows } = await db.query(`
      select tablename, policyname from pg_policies
      where schemaname = 'public' and cmd = 'DELETE'
    `)
    expect(rows).toEqual([])
  })
})

describe('funciones privilegiadas', () => {
  it('toda funcion SECURITY DEFINER fija search_path (riesgo R-04)', async () => {
    const { rows } = await db.query(`
      select p.proname
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
        and p.prosecdef
        and (p.proconfig is null or not (array_to_string(p.proconfig, ',') like '%search_path%'))
      order by p.proname
    `)
    expect(rows.map((r) => r.proname)).toEqual([])
  })

  it('las RPC de negocio no son ejecutables por PUBLIC ni por anon', async () => {
    const { rows } = await db.query(`
      select p.proname
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
        and p.proname in ('create_payment','void_payment','assign_ticket',
                          'bulk_create_tickets','approve_tickets','cancel_ticket',
                          'match_ticket_import_clients','import_tickets_with_clients')
        and (has_function_privilege('anon', p.oid, 'EXECUTE'))
      order by p.proname
    `)
    expect(rows.map((r) => r.proname)).toEqual([])
  })

  /**
   * I-020: la comprobacion de arriba mira SOLO seis funciones por nombre. En el
   * proyecto real, `anon` podia ejecutar TODAS las demas —incluidas las
   * SECURITY DEFINER de seguridad— porque los GRANT por defecto de Supabase van
   * directos al rol y `revoke ... from public` no los deshace.
   *
   * Esta version cubre cualquier funcion propia, tambien las que se escriban
   * manana. Se excluyen las de extensiones (pg_trgm), que las llama la
   * maquinaria de indices y no el usuario.
   */
  it('NINGUNA funcion propia es ejecutable por anon (I-020)', async () => {
    const { rows } = await db.query(`
      select p.proname
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
        and has_function_privilege('anon', p.oid, 'EXECUTE')
        and not exists (
          select 1 from pg_depend d
          join pg_extension e on e.oid = d.refobjid
          where d.objid = p.oid and d.deptype = 'e'
        )
      order by p.proname
    `)
    expect(rows.map((r) => r.proname)).toEqual([])
  })

  /**
   * La gemela de la anterior, para `authenticated` (I-078, D-128).
   *
   * ⚠️ ESTA PRUEBA PASABA ANTES DE EXISTIR EL PROBLEMA Y SEGUIRA PASANDO SI
   * VUELVE. No es un fallo suyo: es que **en local nunca ocurrio**. Los
   * privilegios por defecto de `postgres` para las funciones de `public` son
   * distintos en los dos entornos —en el proyecto real incluyen
   * `authenticated`, en la pila local no—, asi que 34 funciones internas
   * llevaban desde la Fase 2 siendo ejecutables desde una sesion **solo en
   * produccion**, y ninguna prueba de aqui podia verlo.
   *
   * Se mantiene igualmente por dos razones: fija la lista blanca en un sitio
   * que se lee al cambiarla, y detecta el caso contrario —que alguien conceda
   * a mano una funcion interna en una migracion—, que si viajaria a local.
   *
   * **La comprobacion que de verdad cierra I-078 es la de
   * `scripts/verify-remote.ts`**, porque es la unica que mira el proyecto real.
   * Si tocas la lista blanca, cambiala en los DOS sitios.
   */
  it('NINGUNA funcion interna es ejecutable por authenticated (I-078)', async () => {
    const PUBLICAS = [
      // D-198: las proyecciones del portal administrativo. Solo el personal
      // obtiene filas —la organizacion sale de `current_staff_org_ids()`— y
      // ninguna devuelve cliente, precio, abonos ni saldo.
      'admin_audit_log',
      'admin_list_tickets',
      // 0076 (D-214): las dos listas del personal que cuentan boletas. El
      // personal no puede leer `tickets` —`tickets_select` es del vendedor—,
      // asi que cuentan dentro de la funcion, acotadas por
      // `current_staff_org_ids()`, y devuelven RECUENTOS, nunca importes.
      'admin_list_raffles',
      'admin_list_sellers',
      'admin_lottery_matches',
      'admin_ticket_bulk_eligibility',
      'admin_ticket_detail',
      'admin_ticket_inventory',
      'admin_update_ticket_numbers',
      // 0067 (D-208): el historial de premios ganados. Las dos del vendedor
      // devuelven SOLO sus coincidencias —tener equipo no concede ninguna mas—
      // y las dos del personal no declaran ni un campo de cliente (BR-Q01).
      'admin_prize_awards',
      // 0070 (D-208, Etapa 3): quién aparece como vendedor en el historial, para
      // el desplegable del personal. Solo su perfil y su nombre.
      'admin_prize_award_sellers',
      // 0068 (D-208): el alcance del vendedor con su rol, el suelo del historial
      // y la cobertura pendiente. Ninguna recibe alcance: sale de la sesion.
      'current_seller_org_ids',
      'prize_award_coverage',
      'prize_award_history_start',
      'admin_prize_award_totals',
      'seller_prize_awards',
      'seller_prize_award_totals',
      // Las RPC que llama la aplicacion
      'approve_tickets',
      // 0058 (D-199, D-200): las seis de premios configurables. Autorizan por la
      // CAPACIDAD `raffles.prizes.manage` —nunca por el rol— y ninguna recibe
      // organizacion ni actor: salen de la rifa y de auth.uid().
      'archive_raffle_prize',
      'create_raffle_prize',
      'publish_raffle_prize_version',
      'raffle_prize_history',
      'reorder_raffle_prizes',
      'restore_raffle_prize',
      // Las ocho de la 0051: el vendedor administra SUS cuentas de cobro y SUS
      // recordatorios. Ninguna recibe identificador de vendedor —sale de
      // auth.uid()— y son la UNICA escritura posible de esas dos tablas, que no
      // conceden INSERT ni UPDATE a nadie (BR-M02, BR-S01, D-185).
      'archive_seller_payment_account',
      'bulk_assign_tickets',
      'bulk_cancel_tickets',
      'bulk_change_ticket_seller',
      'bulk_create_tickets',
      'bulk_delete_tickets',
      'cancel_ticket',
      'commission_summary',
      'create_payment_reminder',
      'create_seller_payment_account',
      // 0053: cada quien registra y quita SU dispositivo. Ninguna recibe
      // identificador de persona: sale de auth.uid() (BR-V06, D-190).
      'delete_push_subscription',
      'log_ticket_import',
      'mark_profile_activated',
      // 0052: el vendedor declara que ya mando su mensaje de cobro. El MOTOR
      // (`process_due_payment_reminders`) no esta aqui a proposito: lo llama el
      // cron y dejarlo ejecutable permitiria forzar el procesamiento de toda la
      // organizacion desde el navegador (BR-S14, D-189).
      'mark_reminder_occurrence_attended',
      'reassign_ticket_client',
      // 0098 (V2-P-17): la unica puerta del abono manual; create_payment queda interna.
      'register_payment',
      'release_ticket_client',
      'reorder_seller_payment_accounts',
      'report_payment_totals',
      'report_payments_by_day',
      'report_sales_totals',
      'restore_seller_payment_account',
      'search_tickets',
      'upsert_push_subscription',
      'set_payment_reminder_status',
      // El vendedor guarda SU grupo de WhatsApp: es una de las dos unicas
      // escrituras de `memberships` que puede hacer, y por eso es una RPC
      // (BR-W07, D-176).
      'set_seller_whatsapp_settings',
      // 0056: la otra, su mensaje de «Resultados de la semana». Tampoco recibe
      // identificador de vendedor: sale de auth.uid() (BR-H10, D-197).
      'set_seller_weekly_results_message',
      'set_ticket_clearance_delivery',
      'taken_ticket_combinations',
      // 0078 (D-237): la configuracion de ganancias. Las tres del personal
      // autorizan por la CAPACIDAD `sellers.earnings.manage`; la del padre, por
      // `current_profile_leads_team`. Ninguna recibe actor: sale de auth.uid().
      'save_commission_template',
      'staff_create_seller_membership',
      'staff_set_seller_agreement',
      'team_commission_limits',
      'team_confirm_email_change',
      'team_delete_member',
      'team_member_sales',
      'team_sales_summary',
      'team_set_commission_model',
      'team_update_member',
      'ticket_bulk_eligibility',
      'ticket_sale_price_limits',
      'update_payment_allocation',
      'update_payment_reminder',
      'update_seller_payment_account',
      'update_ticket_sale_price',
      // 0080 (D-241): el cierre de cuentas. Las del personal autorizan por la
      // CAPACIDAD `settlements.manage`; las del vendedor, por ser vendedor activo
      // o el vendedor a cargo de la cuenta; las escrituras, por ser quien recibe
      // el dinero. Ninguna recibe actor: sale de auth.uid().
      'settlement_confirm_close',
      'settlement_record_prize_payment',
      'settlement_record_transfer',
      'settlement_void_prize_payment',
      'settlement_void_transfer',
      'seller_settlement_account',
      'seller_settlement_prizes',
      'seller_settlement_team',
      'seller_settlement_transfers',
      'staff_settlement_account',
      'staff_settlement_accounts',
      'staff_settlement_overview',
      'staff_settlement_prizes',
      'staff_settlement_transfers',
      // 0081 (D-257): el inventario comun. Las siete del personal autorizan por
      // `is_org_staff` —la de ajustes, por la capacidad raffles.holds.manage—
      // y ninguna devuelve cartera; las del vendedor deciden por su cuenta con la
      // fila bloqueada y lo ajeno solo lo dicen como «no disponible». Ninguna
      // recibe actor: sale de auth.uid().
      'admin_assign_inventory_tickets',
      'admin_process_ticket_generation',
      'admin_recover_inventory_tickets',
      'admin_start_ticket_generation',
      'admin_ticket_generation_existing',
      'admin_ticket_generation_preview',
      'admin_ticket_generation_runs',
      // 0084 (D-261): las boletas que no tienen el formato de su rifa. Solo el
      // personal obtiene filas, y solo la lista blanca de D-198.
      'admin_raffle_nonconforming_tickets',
      // 0085 (D-263): el portal del comprador y «Carritos». Cada una pide su
      // sesion dentro —`require_buyer` o el vendedor de la solicitud— y no hace
      // nada con el portal apagado. Las auxiliares puras NO estan aqui (I-078).
      'buyer_activate_account',
      'buyer_cart_add',
      'buyer_cart_item_list',
      'buyer_cart_list',
      'buyer_cart_marks',
      'buyer_cart_merge',
      'buyer_cart_remove',
      'buyer_cart_remove_numbers',
      'buyer_cart_remove_unavailable',
      'buyer_filter_options',
      'buyer_link_proposals',
      'buyer_profile',
      'buyer_request_detail',
      'buyer_request_line_list',
      // 0088 (D-267): las cuentas del vendedor de UNA solicitud del comprador,
      // solo si es suya y mientras invita a pagar; sin `id` ni etiqueta.
      'buyer_request_payment_accounts',
      'buyer_requests_list',
      'buyer_respond_link',
      'buyer_session_state',
      'buyer_set_marketing_consent',
      'buyer_submit_cart',
      'buyer_ticket_detail',
      'buyer_ticket_matches',
      'buyer_ticket_payments',
      'buyer_tickets',
      'buyer_update_profile',
      'raffle_public_reservation_settings_for',
      'seller_buyer_request_clients',
      'seller_buyer_request_detail',
      'seller_buyer_request_lines',
      'seller_buyer_requests',
      'seller_buyer_requests_open_count',
      'seller_process_buyer_request',
      'seller_ticket_reservations',
      'set_raffle_public_reservation_settings',
      // 0089 (D-268): la boleta promocional. Las del personal piden la capacidad
      // `raffles.promo.manage`; las del vendedor, que el cliente sea suyo. Las
      // auxiliares `promo_*` NO estan aqui (I-078).
      'seller_promo_client_raffles',
      'seller_promo_poster_input',
      'staff_promo_activate_version',
      'staff_promo_clear_asset',
      'staff_promo_create_version',
      'staff_promo_preview_input',
      'staff_promo_raffle',
      'staff_promo_store_asset',
      'staff_promo_update_texts',
      'staff_promo_versions',
      // 0090 (D-269): si un cliente propio tiene cuenta de comprador vinculada,
      // para no prometer un portal que no existe. Solo el estado del vínculo.
      'seller_client_portal_status',
      // 0091 (D-272): la compra del comprador. Las nueve `buyer_*` piden su
      // sesion dentro —`require_buyer`— y no hacen nada con el portal apagado;
      // las dos del plazo de revision son del personal —`has_org_role` con
      // dueño o administrador—, y cambiar pide ademas la capacidad
      // `raffles.holds.manage`.
      // `buyer_request_stage`, `process_due_payment_reviews` y las constantes
      // NO estan aqui (I-078): la etapa se lee dentro de las lecturas y el
      // motor lo llama el cron.
      'buyer_cancel_request',
      'buyer_catalogs',
      'buyer_declare_installment',
      'buyer_declare_payment',
      'buyer_payable_accounts',
      'buyer_purchase_progress',
      'buyer_purchase_report',
      'buyer_purchases_in_process',
      'buyer_tickets_summary',
      'raffle_payment_review_minutes_for',
      'set_raffle_payment_review_minutes',
      // 0092 (D-274): la desactivación segura. El recuento es del personal —solo
      // cantidades— y la suspensión pide la capacidad `members.suspend`. Las
      // declaraciones `_unlocked`, el candado y las guardas NO estan aqui (I-078).
      'member_deactivation_blockers',
      'suspend_member',
      // 0093 (D-275): «Ventas pendientes». Las cinco lecturas y la marca de «No
      // encuentro el pago» exigen ser el vendedor de la compra —`auth.uid()` y
      // `has_org_role`— y no hacen nada con el portal apagado. La política de
      // límites (`buyer_abuse_policy`) NO está aquí: es interna (I-078).
      'seller_flag_buyer_request',
      'seller_installment_reports',
      'seller_pending_sales',
      'seller_pending_sales_count',
      'seller_purchase_progress',
      'seller_recent_closed_sales',
      // 0094 (D-280): Realtime Sync. La única que se ejecuta desde fuera es la
      // que AUTORIZA la escucha de un canal: la evalúa la política de
      // `realtime.messages` con el rol de quien se une. Las que publican
      // (`sync_emit*`) y los disparadores `sync_*` NO están aquí (I-078).
      'sync_can_listen',
      // 0095 (D-281): la bandeja del comprador y el estado de pago de las
      // boletas confirmadas de una compra. Las cuatro piden su sesión dentro
      // —`require_buyer`—. `buyer_notify`, los motores del cron y la política
      // de plazos NO están aquí: son internos (I-078).
      'buyer_mark_notifications_read',
      'buyer_notification_feed',
      'buyer_notifications_unread_count',
      'buyer_request_line_payments',
      // Cierre de P03 (D-287, 0099): «Resolver sin venta». La escritura y la
      // lectura del vendedor exigen ser el vendedor de la compra; la del
      // comprador, `require_buyer()` y que la compra sea suya.
      'seller_resolve_without_sale',
      'seller_purchase_resolutions',
      'buyer_purchase_resolutions',
      // Cierre de P03 (D-288, 0100): el push del comprador. Registran o quitan
      // SU dispositivo (`require_buyer()`); liberar responde solo mine/released/
      // none. El despachador (`claim_push_outbox`, `push_delivery_check`) y las
      // auxiliares de la entrega NO estan aqui (I-078).
      'upsert_buyer_push_subscription',
      'delete_buyer_push_subscription',
      'release_push_endpoint',
      // V2-P-15 (D-292, 0101): el traspaso. Las cuatro del Dueño exigen la
      // capacidad `sellers.handover` en SU organización y un vendedor sin acceso;
      // las dos del que recibe leen solo sus boletas heredadas o de contacto.
      // `acting_seller`, los cálculos y las guardas NO están aquí (I-078).
      'seller_handover_overview',
      'seller_handover_protected',
      'seller_handover_resolve',
      'seller_handover_apply',
      'seller_inherited_tickets',
      'seller_contact_tickets',
      // P04 (D-293, 0103): lo que otro vendedor recibio antes en una heredada, solo
      // de las boletas del que llama (lo usan `v_seller_summary` y
      // `v_raffle_summary`, que corren con sus permisos), y la parte de la ganancia
      // de las heredadas, para quien gestiona cierres, el propio vendedor o su
      // vendedor a cargo. `require_seller_access` NO esta aqui (I-078).
      'ticket_paid_before_handover',
      'inherited_ticket_shares',
      'extend_ticket_hold',
      'raffle_hold_settings_for',
      'return_ticket_hold',
      'sell_ticket_hold',
      'seller_inventory_summary',
      'seller_inventory_tickets',
      'seller_ticket_holds',
      'set_raffle_hold_settings',
      'take_ticket_hold',
      // Usadas por las POLITICAS de RLS: sin EXECUTE no se lee nada
      // (0100: la cuenta de comprador PROPIA, para leer sus dispositivos)
      'current_buyer_account_id',
      'current_org_ids',
      'current_profile_id',
      'current_profile_leads_team',
      'current_staff_org_ids',
      'current_team_seller_ids',
      'has_org_role',
      'is_org_staff',
      // Auxiliares llamadas desde la aplicacion o desde una columna generada
      'assign_ticket',
      'format_cop',
      'search_normalize',
      'ticket_import_name_key',
      'ticket_import_phone_key',
    ]

    const { rows } = await db.query(
      `select p.proname
         from pg_proc p
         join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public'
          and p.prokind = 'f'
          and has_function_privilege('authenticated', p.oid, 'EXECUTE')
          and not exists (
            select 1 from pg_depend d
            join pg_extension e on e.oid = d.refobjid
            where d.objid = p.oid and d.deptype = 'e'
          )
          and p.proname <> all ($1)
        order by p.proname`,
      [PUBLICAS],
    )
    expect(rows.map((r) => r.proname)).toEqual([])
  })

  it('las RPC de negocio SI son ejecutables por authenticated', async () => {
    const { rows } = await db.query(`
      select p.proname
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
        and p.proname in ('register_payment','update_payment_allocation',
                          'update_ticket_sale_price','reassign_ticket_client',
                          'release_ticket_client','set_ticket_clearance_delivery',
                          'set_seller_whatsapp_settings','set_seller_weekly_results_message',
                          'mark_reminder_occurrence_attended',
                          'upsert_push_subscription','delete_push_subscription',
                          'assign_ticket','bulk_create_tickets','approve_tickets','cancel_ticket',
                          'admin_list_tickets','admin_ticket_detail',
                          'admin_ticket_bulk_eligibility','admin_update_ticket_numbers',
                          'admin_ticket_inventory','admin_lottery_matches','admin_audit_log')
        and has_function_privilege('authenticated', p.oid, 'EXECUTE')
      order by p.proname
    `)
    expect(rows.length).toBe(22)
  })

  /**
   * D-198: las tres RPC con las que el personal administraba la cartera de un
   * vendedor quedan DORMIDAS. Ninguna sesion las ejecuta; su cuerpo no cambio, y
   * reactivarlas es volver a concederlas (procedimiento en D-198).
   */
  it('las RPC de cartera del personal ya no son ejecutables desde una sesion (D-198)', async () => {
    const { rows } = await db.query(`
      select p.proname,
             has_function_privilege('authenticated', p.oid, 'EXECUTE') as autenticado,
             has_function_privilege('anon', p.oid, 'EXECUTE') as anonimo,
             has_function_privilege('service_role', p.oid, 'EXECUTE') as servicio
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
        and p.proname in ('void_payment', 'match_ticket_import_clients',
                          'import_tickets_with_clients')
      order by p.proname
    `)
    expect(rows.map((r) => r.proname)).toEqual([
      'import_tickets_with_clients',
      'match_ticket_import_clients',
      'void_payment',
    ])
    for (const row of rows) {
      expect(row.autenticado, `${row.proname} ejecutable por authenticated`).toBe(false)
      expect(row.anonimo, `${row.proname} ejecutable por anon`).toBe(false)
      expect(row.servicio, `${row.proname} sin EXECUTE para service_role`).toBe(true)
    }
  })

  /**
   * La cara negativa de la anterior, y la que de verdad importa aqui: el MOTOR
   * no se puede disparar desde una sesion (D-189).
   *
   * `process_due_payment_reminders` procesa los recordatorios de TODA la base.
   * Dejarlo ejecutable por `authenticated` permitiria a cualquiera con una
   * cuenta forzar ese trabajo desde el navegador, tantas veces como quisiera.
   */
  it('el motor de recordatorios NO es ejecutable desde una sesion (0052)', async () => {
    const { rows } = await db.query(`
      select p.proname,
             has_function_privilege('authenticated', p.oid, 'EXECUTE') as autenticado,
             has_function_privilege('anon', p.oid, 'EXECUTE') as anonimo
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
        and p.proname in ('process_due_payment_reminders', 'payment_reminder_grace')
      order by p.proname
    `)
    expect(rows.length).toBe(2)
    for (const row of rows) {
      expect(row.autenticado, `${row.proname} ejecutable por authenticated`).toBe(false)
      expect(row.anonimo, `${row.proname} ejecutable por anon`).toBe(false)
    }
  })
})

describe('vistas', () => {
  it('toda vista usa security_invoker = true (riesgo R-03, D-010)', async () => {
    const { rows } = await db.query(`
      select c.relname, c.reloptions
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public'
        and c.relkind = 'v'
        and (c.reloptions is null
             or not (array_to_string(c.reloptions, ',') like '%security_invoker=true%'))
      order by c.relname
    `)
    expect(rows.map((r) => r.relname)).toEqual([])
  })

  it('las 7 vistas existen: 5 de saldos y 2 de listado (D-214)', async () => {
    const { rows } = await db.query(`
      select c.relname from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'v' order by c.relname
    `)
    expect(rows.map((r) => r.relname)).toEqual([
      'v_client_balances',
      // 0076 (D-214): los miembros con su nombre, su estado efectivo y su
      // equipo, para que «Administradores» ordene y pagine en la base.
      'v_org_member_list',
      'v_payment_history',
      'v_raffle_summary',
      // 0076 (D-214): «Mis boletas» con el cliente, el saldo y el progreso como
      // columnas. security_invoker: el personal no obtiene ni una fila (D-198).
      'v_seller_summary',
      'v_seller_ticket_list',
      'v_ticket_balances',
    ])
  })
})

describe('auditoria sin ciclos', () => {
  it('audit_logs no tiene triggers propios (imposible la recursion)', async () => {
    const { rows } = await db.query(`
      select tgname from pg_trigger
      where tgrelid = 'public.audit_logs'::regclass and not tgisinternal
    `)
    expect(rows).toEqual([])
  })

  it('la bitacora registro las acciones criticas del seed (BR-D01)', async () => {
    const { rows } = await db.query(`select distinct action from audit_logs order by action`)
    const acciones = rows.map((r) => r.action)
    for (const esperada of [
      'client.create',
      'membership.create',
      'payment.create',
      'payment.void',
      'raffle.create',
      'ticket.assign_client',
      'ticket.create',
    ]) {
      expect(acciones, `falta ${esperada}`).toContain(esperada)
    }
  })

  it('no registra ruido de contadores internos ni de columnas derivadas', async () => {
    // Crear boletas incrementa raffles.ticket_counter una vez por boleta; sin el
    // filtro de 0006 la bitacora se llenaria de "raffle.update" sin valor.
    const { rows } = await db.query(`
      select count(*)::int as n from audit_logs
      where action = 'raffle.update'
        and (new_values ? 'ticket_counter' or new_values ? 'raffle_counter')
    `)
    expect(rows[0].n).toBe(0)

    const { rows: derivadas } = await db.query(`
      select count(*)::int as n from audit_logs
      where new_values ? 'paid_amount' and action = 'ticket.update'
    `)
    expect(derivadas[0].n).toBe(0)
  })
})

describe('DB-15 estrategia de reversion documentada', () => {
  it('cada migracion incluye su nota de reversion', async () => {
    const dir = join(process.cwd(), 'supabase', 'migrations')
    const files = readdirSync(dir).filter((f) => f.endsWith('.sql'))
    expect(files.length).toBeGreaterThanOrEqual(9)

    for (const file of files) {
      const sql = readFileSync(join(dir, file), 'utf8')
      expect(sql, `${file} sin nota de reversion`).toMatch(/Nota de reversion/i)
    }
  })
})

describe('integridad del dinero', () => {
  // Exige bigint/integer, no solo "no float". `sum(bigint)` devuelve `numeric`
  // en PostgreSQL: es exacto, pero PostgREST lo serializa distinto que un
  // bigint, y esa inconsistencia entre tablas y vistas terminaria en errores
  // de dinero en el frontend. Por eso las vistas castean a bigint (0008).
  it('toda columna monetaria es bigint, tambien en las vistas (BR-P02)', async () => {
    const { rows } = await db.query(`
      select table_name, column_name, data_type
      from information_schema.columns
      where table_schema = 'public'
        and (column_name like '%amount%' or column_name like '%price%')
        and data_type not in ('bigint', 'integer')
      order by table_name, column_name
    `)
    expect(rows).toEqual([])
  })

  it('todo pago cuadra exactamente con sus asignaciones (BR-F05)', async () => {
    const { rows } = await db.query(`
      select p.id
      from payments p
      left join payment_allocations pa on pa.payment_id = p.id
      group by p.id, p.total_amount
      having coalesce(sum(pa.amount), 0) <> p.total_amount
    `)
    expect(rows).toEqual([])
  })

  it('ninguna boleta esta sobrepagada (BR-F12)', async () => {
    const { rows } = await db.query(`
      select id, paid_amount, sale_price from tickets
      where sale_price is not null and paid_amount > sale_price
    `)
    expect(rows).toEqual([])
  })

  it('paid_amount coincide con la suma real de pagos no anulados (BR-F07)', async () => {
    const { rows } = await db.query(`
      select t.id, t.paid_amount, coalesce(sum(pa.amount), 0) as real
      from tickets t
      left join payment_allocations pa on pa.ticket_id = t.id
      left join payments p on p.id = pa.payment_id and p.voided_at is null
      group by t.id, t.paid_amount
      having t.paid_amount <> coalesce(sum(case when p.id is not null then pa.amount else 0 end), 0)
    `)
    expect(rows).toEqual([])
  })
})
