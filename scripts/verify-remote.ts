/**
 * Verificacion estructural del proyecto Supabase REAL.
 *
 * POR QUE EXISTE (I-020)
 *
 * `npm run test:db` comprueba las invariantes del esquema contra la instancia
 * LOCAL. Eso deja un punto ciego: un privilegio que Supabase concede de forma
 * distinta en el proyecto alojado hace que una invariante sea cierta en local y
 * falsa en produccion, sin que ninguna prueba lo note. Ya paso dos veces:
 *
 *   * Fase 2 (D-038): `authenticated` conservaba DELETE en el remoto -> 0010.
 *   * Fase 7 (I-020): `anon` podia ejecutar TODAS las funciones -> 0015.
 *
 * Este script ejecuta las mismas comprobaciones de catalogo contra el proyecto
 * real. Es de SOLO LECTURA: consulta `pg_catalog` e `information_schema`, no
 * toca datos ni estructura.
 *
 *   npm run verify:remote
 *
 * Necesita `SUPABASE_DB_URL` en `.env.local` (cadena del session pooler, I-005).
 */
import { config } from 'dotenv'
import { Client } from 'pg'

import { EARNING_0079_CHECKS, EARNING_FUNCTION_CHECKS } from './earning-function-grants'
import { PRIZE_FUNCTION_CHECKS } from './prize-function-grants'
import { SETTLEMENT_FUNCTION_CHECKS } from './settlement-function-grants'

config({ path: '.env.local', quiet: true })

type Check = {
  nombre: string
  sql: string
  /** Numero de filas que debe devolver. Casi siempre 0. */
  esperado: number
}

const CHECKS: Check[] = [
  {
    nombre: 'Tablas sin RLS',
    sql: `select c.relname as x from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity`,
    esperado: 0,
  },
  {
    nombre: 'Tablas sin FORCE RLS',
    sql: `select c.relname as x from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'public' and c.relkind = 'r' and not c.relforcerowsecurity`,
    esperado: 0,
  },
  {
    nombre: 'Funciones SECURITY DEFINER sin search_path',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public' and p.prosecdef
            and (p.proconfig is null or not (array_to_string(p.proconfig, ',') like '%search_path%'))`,
    esperado: 0,
  },
  {
    nombre: 'Vistas sin security_invoker',
    sql: `select c.relname as x from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'public' and c.relkind = 'v'
            and (c.reloptions is null
                 or not (array_to_string(c.reloptions, ',') like '%security_invoker=true%'))`,
    esperado: 0,
  },
  {
    nombre: 'Politicas de DELETE',
    sql: `select policyname as x from pg_policies where schemaname = 'public' and cmd = 'DELETE'`,
    esperado: 0,
  },
  {
    nombre: 'DELETE o TRUNCATE concedido a authenticated',
    sql: `select table_name || ' ' || privilege_type as x from information_schema.role_table_grants
          where table_schema = 'public' and grantee = 'authenticated'
            and privilege_type in ('DELETE', 'TRUNCATE')`,
    esperado: 0,
  },
  {
    nombre: 'Privilegios de tabla para anon',
    sql: `select table_name as x from information_schema.role_table_grants
          where table_schema = 'public' and grantee = 'anon'`,
    esperado: 0,
  },
  {
    // La comprobacion que faltaba y que destapo I-020.
    nombre: 'Funciones PROPIAS ejecutables por anon',
    sql: `select p.proname as x
          from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and has_function_privilege('anon', p.oid, 'EXECUTE')
            and not exists (
              select 1 from pg_depend d join pg_extension e on e.oid = d.refobjid
              where d.objid = p.oid and d.deptype = 'e'
            )`,
    esperado: 0,
  },
  {
    // La comprobacion que faltaba y que destapo I-078.
    //
    // POR QUE NO BASTA CON MIRAR `anon`. Las funciones internas —disparadores,
    // ayudantes y el motor de comision— nunca deben poder llamarse desde una
    // SESION, y en el proyecto real 34 de ellas si podian: los privilegios por
    // defecto de `postgres` para las funciones de `public` incluyen ahi
    // `authenticated`, y en la pila local no. Es decir: **ninguna prueba local
    // podia verlo**, y por eso vivio desde la Fase 2.
    //
    // El criterio es «tiene EXECUTE para `authenticated` y NO deberia»:
    //
    //   * Se excluyen las funciones de extension (`pg_trgm`), que no son
    //     nuestras y no tocan datos.
    //   * Se excluye lo que la aplicacion SI debe poder llamar: la lista blanca
    //     de abajo son las RPC del codigo mas las siete funciones que usan
    //     las POLITICAS de RLS —sin EXECUTE sobre ellas, toda lectura fallaria,
    //     porque la expresion de una politica se evalua como quien consulta—.
    //
    // Si esta comprobacion falla despues de anadir una funcion, la respuesta
    // correcta casi siempre es revocarla, no meterla en la lista. Solo entra
    // aqui lo que de verdad se llama desde el navegador o desde una politica.
    nombre: 'Funciones INTERNAS ejecutables por authenticated (I-078)',
    sql: `select p.proname as x
          from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.prokind = 'f'
            and has_function_privilege('authenticated', p.oid, 'EXECUTE')
            and not exists (
              select 1 from pg_depend d join pg_extension e on e.oid = d.refobjid
              where d.objid = p.oid and d.deptype = 'e'
            )
            and p.proname not in (
              -- 0057 (D-198): las proyecciones del portal administrativo. Solo
              -- el personal obtiene filas y ninguna devuelve cliente, precio,
              -- abonos ni saldo
              'admin_audit_log', 'admin_list_tickets', 'admin_lottery_matches',
              'admin_ticket_bulk_eligibility', 'admin_ticket_detail',
              'admin_ticket_inventory', 'admin_update_ticket_numbers',
              -- 0067 (D-208): el historial de premios ganados. Las dos del
              -- vendedor solo devuelven lo suyo —sin equipo—; las dos del
              -- personal no declaran ni un campo de cliente
              'admin_prize_awards', 'admin_prize_award_totals',
              -- 0070 (D-208, Etapa 3): quién aparece como vendedor en el
              -- historial, para el desplegable del personal. Solo su perfil y
              -- su nombre; un vendedor no obtiene ninguna fila
              'admin_prize_award_sellers',
              -- 0076 (D-214): Vendedores y Rifas del personal, paginados en la base.
              -- Acotadas por current_staff_org_ids(): un vendedor obtiene cero filas
              -- medido en tests/db/list-order.test.ts
              'admin_list_sellers', 'admin_list_raffles',
              'current_seller_org_ids', 'prize_award_coverage',
              'prize_award_history_start',
              'seller_prize_awards', 'seller_prize_award_totals',
              -- 0058 (D-199, D-200): las seis de premios configurables, que
              -- autorizan por la capacidad raffles.prizes.manage
              'archive_raffle_prize', 'create_raffle_prize',
              'publish_raffle_prize_version', 'raffle_prize_history',
              'reorder_raffle_prizes', 'restore_raffle_prize',
              -- Las RPC que llama la aplicacion
              'approve_tickets', 'bulk_assign_tickets', 'bulk_cancel_tickets',
              'bulk_change_ticket_seller', 'bulk_create_tickets', 'bulk_delete_tickets',
              'cancel_ticket', 'commission_summary', 'create_payment',
              'log_ticket_import', 'mark_profile_activated',
              'reassign_ticket_client', 'release_ticket_client',
              'report_payment_totals', 'report_payments_by_day', 'report_sales_totals',
              'search_tickets', 'set_seller_whatsapp_settings', 'set_ticket_clearance_delivery',
              -- 0056: el vendedor guarda SU mensaje de «Resultados de la semana».
              -- No recibe identificador de vendedor (BR-H10, D-197)
              'set_seller_weekly_results_message',
              -- Las ocho de la 0051: el vendedor administra SUS cuentas de cobro
              -- y SUS recordatorios. Ninguna recibe identificador de vendedor
              -- (BR-M02, BR-S01, D-185)
              'archive_seller_payment_account', 'create_payment_reminder',
              'create_seller_payment_account', 'reorder_seller_payment_accounts',
              'restore_seller_payment_account', 'set_payment_reminder_status',
              'update_payment_reminder', 'update_seller_payment_account',
              -- 0052: el vendedor declara que ya mando su mensaje. El MOTOR no
              -- esta aqui: lo llama el cron (BR-S14, D-189)
              'mark_reminder_occurrence_attended',
              -- 0053: cada quien registra y quita SU dispositivo (BR-V06, D-190)
              'upsert_push_subscription', 'delete_push_subscription',
              -- 0078 (D-237): la configuracion de ganancias. Las tres del personal
              -- autorizan por la capacidad sellers.earnings.manage; la del padre,
              -- por current_profile_leads_team
              'save_commission_template', 'staff_create_seller_membership',
              'staff_set_seller_agreement', 'team_commission_limits',
              'taken_ticket_combinations', 'team_confirm_email_change', 'team_delete_member',
              'team_member_sales', 'team_sales_summary',
              'team_set_commission_model', 'team_update_member', 'ticket_bulk_eligibility',
              'ticket_sale_price_limits', 'update_payment_allocation',
              'update_ticket_sale_price',
              -- 0080 (D-241): el cierre de cuentas. Las del personal autorizan por
              -- la capacidad settlements.manage; las del vendedor, por ser vendedor
              -- activo o el vendedor a cargo; las escrituras, por ser quien recibe.
              -- Lista exacta en scripts/settlement-function-grants.ts
              'settlement_record_transfer', 'settlement_record_prize_payment',
              'settlement_void_transfer', 'settlement_void_prize_payment',
              'settlement_confirm_close', 'staff_settlement_overview',
              'staff_settlement_accounts', 'staff_settlement_account',
              'staff_settlement_prizes', 'staff_settlement_transfers',
              'seller_settlement_account', 'seller_settlement_team',
              'seller_settlement_prizes', 'seller_settlement_transfers',
              -- 0081 (D-257): el inventario comun. Las del personal autorizan por
              -- is_org_staff —la de ajustes, por raffles.holds.manage— y no
              -- devuelven cartera; las del vendedor deciden con la fila bloqueada
              -- y lo ajeno solo lo dicen como «no disponible»
              'admin_assign_inventory_tickets', 'admin_process_ticket_generation',
              'admin_recover_inventory_tickets', 'admin_start_ticket_generation',
              'admin_ticket_generation_existing', 'admin_ticket_generation_preview',
              'admin_ticket_generation_runs', 'extend_ticket_hold',
              'raffle_hold_settings_for', 'return_ticket_hold', 'sell_ticket_hold',
              'seller_inventory_summary', 'seller_inventory_tickets',
              'seller_ticket_holds', 'set_raffle_hold_settings', 'take_ticket_hold',
              -- 0084 (D-261): las boletas que no tienen el formato de su rifa.
              -- Solo el personal obtiene filas y solo la lista blanca de D-198
              'admin_raffle_nonconforming_tickets',
              -- 0085 (D-263): el portal del comprador y «Carritos». Cada una pide
              -- su sesion dentro y no hace nada con el portal apagado; las
              -- auxiliares puras no estan aqui (I-078)
              'buyer_activate_account', 'buyer_cart_add', 'buyer_cart_item_list',
              'buyer_cart_list', 'buyer_cart_marks', 'buyer_cart_merge', 'buyer_cart_remove',
              'buyer_cart_remove_numbers', 'buyer_cart_remove_unavailable',
              'buyer_filter_options', 'buyer_link_proposals', 'buyer_profile',
              'buyer_request_detail', 'buyer_request_line_list', 'buyer_requests_list',
              -- 0088 (D-267): las cuentas del vendedor de UNA solicitud suya,
              -- mientras invita a pagar; sin id ni etiqueta
              'buyer_request_payment_accounts',
              'buyer_respond_link', 'buyer_session_state', 'buyer_set_marketing_consent',
              'buyer_submit_cart', 'buyer_ticket_detail', 'buyer_ticket_matches',
              'buyer_ticket_payments', 'buyer_tickets', 'buyer_update_profile',
              'raffle_public_reservation_settings_for', 'seller_buyer_request_clients',
              'seller_buyer_request_detail', 'seller_buyer_request_lines',
              'seller_buyer_requests', 'seller_buyer_requests_open_count',
              'seller_process_buyer_request', 'seller_ticket_reservations',
              'set_raffle_public_reservation_settings',
              -- 0089 (D-268): la boleta promocional. Las del personal piden la
              -- capacidad raffles.promo.manage; las del vendedor, que el cliente
              -- sea suyo. Ninguna recibe organizacion ni devuelve dinero
              'seller_promo_client_raffles', 'seller_promo_poster_input',
              'staff_promo_activate_version', 'staff_promo_clear_asset',
              'staff_promo_create_version', 'staff_promo_preview_input', 'staff_promo_raffle',
              'staff_promo_store_asset', 'staff_promo_update_texts', 'staff_promo_versions',
              -- 0090 (D-269): el estado del vinculo de un cliente propio con una
              -- cuenta de comprador; no dice quien es el comprador
              'seller_client_portal_status',
              -- Usadas por las POLITICAS de RLS: sin EXECUTE no se lee nada
              'current_org_ids', 'current_profile_id', 'current_profile_leads_team',
              'current_staff_org_ids', 'current_team_seller_ids', 'has_org_role',
              'is_org_staff',
              -- Auxiliares que si se llaman desde la aplicacion o desde una
              -- columna generada, y no dan acceso a ningun dato
              'assign_ticket', 'format_cop', 'search_normalize',
              'ticket_import_name_key', 'ticket_import_phone_key'
            )`,
    esperado: 0,
  },
  {
    nombre: 'Politicas que llaman a is_org_staff( por fila (I-019)',
    sql: `select tablename || '.' || policyname as x from pg_policies
          where schemaname = 'public'
            and (coalesce(qual, '') like '%is_org_staff(%'
                 or coalesce(with_check, '') like '%is_org_staff(%')`,
    esperado: 0,
  },
  {
    nombre: 'Columnas monetarias que no son bigint',
    sql: `select table_name || '.' || column_name as x from information_schema.columns
          where table_schema = 'public'
            and column_name in ('sale_price', 'paid_amount', 'total_amount', 'amount',
                                'ticket_price', 'total_sold', 'total_collected',
                                'pending_amount', 'total_purchased', 'total_paid')
            and data_type not in ('bigint', 'integer')`,
    esperado: 0,
  },
  {
    nombre: 'Las RPC de negocio son ejecutables por authenticated',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in ('create_payment', 'update_payment_allocation',
                              'update_ticket_sale_price', 'reassign_ticket_client',
                              'release_ticket_client', 'set_ticket_clearance_delivery',
                              'set_seller_whatsapp_settings',
                              'set_seller_weekly_results_message',
                              'assign_ticket', 'bulk_create_tickets', 'approve_tickets',
                              'cancel_ticket')
            and has_function_privilege('authenticated', p.oid, 'EXECUTE')`,
    esperado: 12,
  },
  {
    // D-198: las tres RPC con las que el personal administraba la cartera de un
    // vendedor quedan dormidas. Solo `service_role` las ejecuta; reactivarlas es
    // volver a concederlas (procedimiento en docs/DECISIONS.md D-198).
    nombre: 'RPC de cartera del personal ejecutables desde una sesion (D-198)',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in ('void_payment', 'match_ticket_import_clients',
                              'import_tickets_with_clients')
            and (has_function_privilege('authenticated', p.oid, 'EXECUTE')
                 or has_function_privilege('anon', p.oid, 'EXECUTE'))`,
    esperado: 0,
  },
  {
    nombre: 'Proyecciones administrativas para authenticated y NO para anon (D-198)',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in ('admin_list_tickets', 'admin_ticket_detail',
                              'admin_ticket_bulk_eligibility', 'admin_update_ticket_numbers',
                              'admin_ticket_inventory', 'admin_lottery_matches',
                              'admin_audit_log')
            and p.prosecdef
            and has_function_privilege('authenticated', p.oid, 'EXECUTE')
            and not has_function_privilege('anon', p.oid, 'EXECUTE')`,
    esperado: 7,
  },
  {
    // La cara positiva de la lista blanca de 0081 (D-257): si estas dieciseis
    // dejaran de ser ejecutables, ni el generador, ni los lotes, ni los
    // apartados funcionarian, y ninguna otra comprobacion lo diria.
    nombre: 'Las 16 RPC del inventario comun son ejecutables por authenticated y no por anon',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in ('admin_assign_inventory_tickets', 'admin_process_ticket_generation',
                              'admin_recover_inventory_tickets', 'admin_start_ticket_generation',
                              'admin_ticket_generation_existing', 'admin_ticket_generation_preview',
                              'admin_ticket_generation_runs', 'extend_ticket_hold',
                              'raffle_hold_settings_for', 'return_ticket_hold', 'sell_ticket_hold',
                              'seller_inventory_summary', 'seller_inventory_tickets',
                              'seller_ticket_holds', 'set_raffle_hold_settings', 'take_ticket_hold')
            and p.prosecdef
            and has_function_privilege('authenticated', p.oid, 'EXECUTE')
            and not has_function_privilege('anon', p.oid, 'EXECUTE')`,
    esperado: 16,
  },
  {
    // D-257: las tablas del inventario comun no se leen ni se escriben desde una
    // sesion; todo pasa por las funciones de arriba.
    nombre: 'Tablas del inventario comun sin privilegios para authenticated ni anon (D-257)',
    sql: `select c.relname as x from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'public'
            and c.relname in ('ticket_holds', 'ticket_generation_runs', 'raffle_hold_settings')
            and (has_table_privilege('authenticated', c.oid, 'SELECT, INSERT, UPDATE, DELETE')
                 or has_table_privilege('anon', c.oid, 'SELECT, INSERT, UPDATE, DELETE'))`,
    esperado: 0,
  },
  {
    // D-198: el personal lee la bitacora redactada por `admin_audit_log`; la
    // tabla no tiene ninguna politica para `authenticated`.
    nombre: 'Politicas sobre audit_logs (D-198)',
    sql: `select policyname as x from pg_policies
          where schemaname = 'public' and tablename = 'audit_logs'`,
    esperado: 0,
  },
  {
    nombre: 'Las 3 funciones de reporte son ejecutables por authenticated',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in ('report_payment_totals', 'report_payments_by_day',
                              'report_sales_totals')
            and has_function_privilege('authenticated', p.oid, 'EXECUTE')`,
    esperado: 3,
  },
  {
    // La cara positiva de la lista blanca de arriba: si estas ocho dejaran de
    // ser ejecutables, el vendedor no podria administrar nada y la pantalla
    // fallaria sin que ninguna otra comprobacion lo dijera (0051, D-185).
    nombre: 'Las 8 RPC de cuentas y recordatorios son ejecutables por authenticated',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in ('create_seller_payment_account', 'update_seller_payment_account',
                              'archive_seller_payment_account', 'restore_seller_payment_account',
                              'reorder_seller_payment_accounts', 'create_payment_reminder',
                              'update_payment_reminder', 'set_payment_reminder_status')
            and has_function_privilege('authenticated', p.oid, 'EXECUTE')`,
    esperado: 8,
  },
  {
    // 0073 y 0074 (D-209): Bre-B y «Otros» existen, con su columna y con las
    // firmas nuevas de crear y editar. Con la firma de la 0051 como sobrecarga
    // sobrante, la comprobacion anterior daria 10 y no 8.
    nombre: 'Cuentas de cobro: Bre-B, «Otros», la columna identifier y sus dos RPC (0073, 0074)',
    sql: `select 'breb, other, identifier' as x
          where exists (select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid
                         where t.typname = 'payment_account_kind' and e.enumlabel = 'breb')
            and exists (select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid
                         where t.typname = 'payment_account_kind' and e.enumlabel = 'other')
            and exists (select 1 from information_schema.columns
                         where table_schema = 'public' and table_name = 'seller_payment_accounts'
                           and column_name = 'identifier')
            and to_regprocedure('public.create_seller_payment_account(payment_account_kind,text,text,text,bank_account_type,text,text,text)') is not null
            and to_regprocedure('public.update_seller_payment_account(uuid,text,text,text,bank_account_type,text,text,text)') is not null`,
    esperado: 1,
  },
  {
    // Las dos funciones de la regla del identificador (D-209): SOLO la service
    // role, que las necesita porque los CHECK se evaluan con los privilegios de
    // quien escribe. Ni PUBLIC, ni anon, ni una sesion. El proyecto alojado da
    // EXECUTE a service_role en toda funcion nueva (I-132); lo que se exige aqui
    // es que no lo tenga NADIE MAS.
    nombre: 'Funciones de la regla del identificador con EXECUTE solo para service_role (0074)',
    sql: `select p.proname as x from pg_proc p
          where p.pronamespace = 'public'::regnamespace
            and p.proname in ('payment_account_identifier_trim', 'payment_account_identifier_problem')
            and has_function_privilege('service_role', p.oid, 'EXECUTE')
            and not has_function_privilege('authenticated', p.oid, 'EXECUTE')
            and not has_function_privilege('anon', p.oid, 'EXECUTE')
            and not exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                             where a.grantee = 0 and a.privilege_type = 'EXECUTE')`,
    esperado: 2,
  },
  {
    // El motor procesa los recordatorios de TODA la base. Si esto dejara de
    // ser 0, cualquiera con una cuenta podria dispararlo desde el navegador
    // tantas veces como quisiera (0052, D-189).
    nombre: 'El motor de recordatorios NO es ejecutable desde una sesion',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in ('process_due_payment_reminders', 'payment_reminder_grace')
            and (has_function_privilege('authenticated', p.oid, 'EXECUTE')
                 or has_function_privilege('anon', p.oid, 'EXECUTE'))`,
    esperado: 0,
  },
  {
    // Sin el job no suena nada, y nada mas lo diria: la pantalla se veria igual
    // de bien con los recordatorios guardados y el reloj parado (D-186).
    nombre: 'Los 3 cron de avisos existen y estan activos (0052, 0054)',
    sql: `select jobname as x from cron.job
          where jobname in ('payment-reminders-due', 'payment-reminders-cron-cleanup',
                            'push-dispatch-wake')
            and active`,
    esperado: 3,
  },
  {
    // La cola de avisos es TRANSPORTE: no la lee nadie con sesion. Y hay una
    // razon concreta para comprobarlo aqui y no solo en local: el esquema
    // `public` tiene un privilegio POR DEFECTO que concede SELECT a
    // `authenticated` sobre cada tabla nueva, y esa clase de cosa se concede
    // distinto en cada entorno (I-020, I-078, D-191).
    nombre: 'push_outbox concede algo a authenticated o anon',
    sql: `select privilege_type as x from information_schema.role_table_grants
          where table_schema = 'public' and table_name = 'push_outbox'
            and grantee in ('authenticated', 'anon')`,
    esperado: 0,
  },
  {
    // Las nueve del despachador. Ninguna la ejecuta una sesion: entra con
    // `service_role` y el toque lo hace el cron (BR-V08).
    nombre: 'Las funciones del despachador NO son ejecutables desde una sesion',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in ('claim_push_outbox', 'mark_push_outbox_sent',
                              'mark_push_outbox_failed', 'revoke_push_subscription',
                              'mark_push_subscription_sent', 'wake_push_dispatcher',
                              'push_max_attempts', 'push_retry_delay', 'push_claim_timeout')
            and (has_function_privilege('authenticated', p.oid, 'EXECUTE')
                 or has_function_privilege('anon', p.oid, 'EXECUTE'))`,
    esperado: 0,
  },
  {
    nombre: 'Tablas de cuentas, recordatorios y avisos existen (0051..0054)',
    sql: `select c.relname as x from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'public' and c.relkind = 'r'
            and c.relname in ('seller_payment_accounts', 'seller_payment_reminders',
                              'payment_reminder_occurrences', 'push_subscriptions',
                              'push_outbox')`,
    esperado: 5,
  },
  {
    // Las claves con las que se le puede escribir a un dispositivo. Si esto
    // dejara de ser 0, cualquiera con una cuenta podria leer las de los demas
    // y mandarles notificaciones (0053, D-190).
    nombre: 'push_subscriptions concede algo mas que SELECT a authenticated',
    sql: `select privilege_type as x from information_schema.role_table_grants
          where table_schema = 'public' and table_name = 'push_subscriptions'
            and grantee = 'authenticated' and privilege_type <> 'SELECT'`,
    esperado: 0,
  },
  {
    // Las 5 de saldos y, desde 0076 (D-214), las dos listas que ordena y pagina
    // PostgREST: v_seller_ticket_list y v_org_member_list.
    nombre: 'Las 7 vistas de lectura existen (5 de saldos + 2 de 0076)',
    sql: `select c.relname as x from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'public' and c.relkind = 'v'`,
    esperado: 7,
  },
  {
    // D-214: las dos vistas nuevas heredan el RLS de quien consulta. Sin
    // security_invoker, el personal leeria la cartera que D-198 cerro.
    nombre: 'Las dos vistas de 0076 son security_invoker y anon no las lee',
    sql: `select c.relname as x from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'public' and c.relkind = 'v'
            and c.relname in ('v_seller_ticket_list', 'v_org_member_list')
            and 'security_invoker=true' = any (c.reloptions)
            and not has_table_privilege('anon', c.oid, 'SELECT')`,
    esperado: 2,
  },
  {
    // 0075 y 0076 (D-213, D-214): el orden pedido llega a la base. search_tickets
    // con sus diez parametros y admin_list_tickets con once desde la 0081 (D-257
    // le anade p_custody y retira la de diez). Una sola version de cada una —una
    // sobrecarga vieja confundiria a PostgREST— y ninguna ejecutable por anon.
    // Antes de la 0081 falla a proposito: admin_list_tickets tiene diez (D-259).
    nombre: 'search_tickets y admin_list_tickets con la firma de orden (0075, 0076, 0081)',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and ((p.proname = 'search_tickets' and p.pronargs = 10)
                 or (p.proname = 'admin_list_tickets' and p.pronargs = 11))
            and not has_function_privilege('anon', p.oid, 'EXECUTE')
            and (select count(*) from pg_proc q
                  where q.pronamespace = p.pronamespace and q.proname = p.proname) = 1`,
    esperado: 2,
  },
  {
    // 0084 (D-261): los numeros de la boleta los define su rifa. Las dos
    // guardas existen, la unicidad de un solo numero es un indice UNICO parcial
    // —no una regla que dejaria pasar nulos— y ninguna de las funciones puras de
    // la regla es ejecutable desde una sesion. Antes de la 0084 falla a proposito.
    nombre: 'Los grupos de numeros de cada rifa y su formato exacto (0084)',
    sql: `select x from (
            select 'disparador ' || t.tgname as x
              from pg_trigger t join pg_class c on c.oid = t.tgrelid
             where c.relname in ('raffles', 'tickets')
               and t.tgname in ('raffles_guard_number_groups', 'tickets_enforce_number_format')
               and not t.tgisinternal
            union all
            select 'indice ' || i.indexname
              from pg_indexes i
             where i.schemaname = 'public' and i.tablename = 'tickets'
               and i.indexname = 'tickets_single_group_unique'
               and i.indexdef like 'CREATE UNIQUE INDEX%WHERE (number_group_count = 1)%'
            union all
            select 'funciones puras cerradas'
             where not exists (
               select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                where n.nspname = 'public'
                  and p.proname in ('ticket_numbers_problem', 'raffle_number_groups_problem',
                                    'raffle_ticket_numbers_problem', 'raffle_prize_digits_count',
                                    'ticket_generation_group_range_problem',
                                    'ticket_generation_padded_ranges',
                                    'tickets_enforce_number_format', 'raffles_guard_number_groups')
                  and (has_function_privilege('authenticated', p.oid, 'EXECUTE')
                       or has_function_privilege('anon', p.oid, 'EXECUTE'))
             )
            union all
            select 'last_two'
             where 'last_two' = any (enum_range(null::raffle_prize_digits)::text[])
          ) s`,
    esperado: 5,
  },
  {
    // 0077 (D-220, I-157): R999 -> R1000, sin recortar. Y la funcion del
    // disparador sigue sin ser ejecutable desde una sesion.
    nombre: 'El codigo de rifa no se recorta desde R1000 (0077)',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public' and p.proname = 'raffles_set_short_code'
            and p.prosrc like '%greatest(3, length(v_digits))%'
            and not has_function_privilege('authenticated', p.oid, 'EXECUTE')
            and not has_function_privilege('anon', p.oid, 'EXECUTE')`,
    esperado: 1,
  },
  {
    nombre: 'Tablas de loterias existen (0036, 0039, 0061)',
    sql: `select c.relname as x from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'public' and c.relkind = 'r'
            and c.relname in (
              'lottery_draw_schedules', 'lottery_results', 'lottery_ticket_matches',
              'lottery_sync_runs', 'lottery_sync_lock', 'lottery_ticket_match_prizes'
            )`,
    esperado: 6,
  },
  {
    // Las entradas del sincronizador. `match_lottery_result` ya no esta: desde la
    // 0066 (D-207) es interno y solo lo alcanza `confirm_lottery_result`.
    nombre: 'RPC de loterias existen para service_role',
    sql: `select distinct p.proname as x
          from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in (
              'sync_lottery_schedules',
              'notify_lottery_schedule_changes', 'confirm_lottery_result',
              'try_acquire_lottery_sync_lock', 'release_lottery_sync_lock'
            )
            and has_function_privilege('service_role', p.oid, 'EXECUTE')`,
    esperado: 5,
  },
  {
    // I-078: el proyecto alojado concede EXECUTE a authenticated por defecto.
    // Las RPC de loterias son proceso interno (D-141, D-145, D-148).
    nombre: 'RPC de loterias SIN execute para authenticated',
    sql: `select p.proname as x
          from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in (
              'match_lottery_result', 'sync_lottery_schedules',
              'notify_lottery_schedule_changes', 'confirm_lottery_result',
              'try_acquire_lottery_sync_lock', 'release_lottery_sync_lock',
              'lottery_results_protect_confirmed', 'lottery_ticket_matches_immutable',
              -- 0061 (D-203): el motor de premios y sus defensas
              'raffle_prize_draw_prizes', 'raffle_prize_versions_at',
              'lottery_ticket_match_prizes_check', 'lottery_ticket_match_prizes_immutable',
              'lottery_ticket_matches_prize_links_check',
              -- 0062 (D-203, Decision 9): el corte efectivo, una sola definicion
              'raffle_prize_draw_cutoff'
            )
            and has_function_privilege('authenticated', p.oid, 'EXECUTE')`,
    esperado: 0,
  },
  {
    // 0061 (D-203): los enlaces a premios solo se leen, y los lee quien lee la
    // fotografia. Nadie escribe desde una sesion ni con la service role.
    nombre: 'lottery_ticket_match_prizes concede algo mas que SELECT',
    sql: `select grantee || ' ' || privilege_type as x from information_schema.role_table_grants
          where table_schema = 'public' and table_name = 'lottery_ticket_match_prizes'
            and grantee in ('anon', 'authenticated', 'service_role')
            and privilege_type <> 'SELECT'`,
    esperado: 0,
  },
  {
    // 0058..0063 (D-199, D-201, D-204): las cinco tablas de premios existen. Sin
    // ellas el panel de premios y el motor configurable fallarian.
    nombre: 'Tablas de premios configurables existen (0058, 0059, 0063)',
    sql: `select c.relname as x from pg_class c join pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'public' and c.relkind = 'r'
            and c.relname in ('raffle_prizes', 'raffle_prize_versions',
                              'raffle_prize_schedule_rules', 'raffle_prize_reward_options',
                              'raffle_prize_transitions')`,
    esperado: 5,
  },
  {
    // La cara positiva de la lista blanca de I-078 para premios (D-199, D-200):
    // si dejaran de ser ejecutables, el panel fallaria sin que nada mas lo dijera.
    nombre: 'Las 6 RPC de premios son ejecutables por authenticated y NO por anon',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in ('create_raffle_prize', 'publish_raffle_prize_version',
                              'archive_raffle_prize', 'restore_raffle_prize',
                              'reorder_raffle_prizes', 'raffle_prize_history')
            and p.prosecdef
            and has_function_privilege('authenticated', p.oid, 'EXECUTE')
            and not has_function_privilege('anon', p.oid, 'EXECUTE')`,
    esperado: 6,
  },
  {
    // Las seis RPC son la unica puerta de escritura (BR-J10): una sesion solo lee.
    nombre: 'Tablas de premios conceden algo mas que SELECT a authenticated o anon',
    sql: `select table_name || ' ' || grantee || ' ' || privilege_type as x
          from information_schema.role_table_grants
          where table_schema = 'public'
            and table_name in ('raffle_prizes', 'raffle_prize_versions',
                               'raffle_prize_schedule_rules', 'raffle_prize_reward_options',
                               'raffle_prize_transitions')
            and grantee in ('authenticated', 'anon')
            and privilege_type <> 'SELECT'`,
    esperado: 0,
  },
  {
    // 0063 (D-204): la transicion de una rifa existente la ejecuta SOLO la
    // service role. Falla contra el proyecto real hasta que la 0063 se aplique.
    nombre: 'transition_raffle_prize_mode existe solo para service_role',
    sql: `select p.proname as x
          from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname = 'transition_raffle_prize_mode'
            and has_function_privilege('service_role', p.oid, 'EXECUTE')
            and not has_function_privilege('authenticated', p.oid, 'EXECUTE')
            and not has_function_privilege('anon', p.oid, 'EXECUTE')`,
    esperado: 1,
  },
  {
    // 0063 (D-204) y 0064 (D-206): las piezas de la transicion y de su frontera
    // no las ejecuta NADIE, ni la service role: solo la operacion y el motor, que
    // son SECURITY DEFINER.
    nombre: 'Piezas internas de la transicion ejecutables por alguien',
    sql: `select p.proname as x
          from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public'
            and p.proname in (
              'raffle_prize_transition_apply', 'raffle_prize_transition_configuration',
              'raffle_prize_transition_played_occurrence', 'raffle_prize_transition_open',
              'raffle_prize_transitions_guard', 'raffle_prize_lottery_label',
              'raffle_prize_raffle_status_phrase', 'raffle_prize_transition_draw_mode',
              'raffle_prize_draw_mode', 'raffle_prize_transition_window_draws',
              'raffle_prize_transition_check_window', 'raffle_prize_transition_legacy_summary',
              'raffles_notify_dates_changed'
            )
            and (has_function_privilege('service_role', p.oid, 'EXECUTE')
                 or has_function_privilege('authenticated', p.oid, 'EXECUTE')
                 or has_function_privilege('anon', p.oid, 'EXECUTE'))`,
    esperado: 0,
  },
  {
    // 0063 (D-204): la tabla de transiciones es la PUERTA del disparador de
    // raffles. Si alguien pudiera escribirla, podria forjarla.
    nombre: 'raffle_prize_transitions concede algun privilegio',
    sql: `select grantee || ' ' || privilege_type as x from information_schema.role_table_grants
          where table_schema = 'public' and table_name = 'raffle_prize_transitions'
            and grantee in ('anon', 'authenticated', 'service_role')`,
    esperado: 0,
  },
  {
    // 0064 (D-206): cada transicion guarda su instante efectivo. Sin el, el
    // motor no sabe que sorteos conservan el sistema de siempre. Falla contra el
    // proyecto real hasta que la 0064 se aplique.
    nombre: 'raffle_prize_transitions.effective_at existe y es obligatorio (0064)',
    sql: `select column_name as x from information_schema.columns
          where table_schema = 'public' and table_name = 'raffle_prize_transitions'
            and column_name = 'effective_at' and is_nullable = 'NO'`,
    esperado: 1,
  },
  {
    // 0064 (D-206): la espera de 0063 por los sorteos jugados sin resultado ya
    // no existe. Si reapareciera, alguien volvio a aplicar un cuerpo viejo.
    nombre: 'La espera de 0063 por sorteos sin resultado sigue existiendo',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public' and p.proname = 'raffle_prize_transition_pending_draws'`,
    esperado: 0,
  },
  {
    // 0064 (BR-R12): cambiar las fechas de una rifa activa avisa en la misma
    // transaccion. Sin el disparador, extender la rifa real no avisaria.
    nombre: 'Aviso de fechas de una rifa activa: disparador, tipo e indice (0064)',
    sql: `select 'disparador' as x from pg_trigger t
          where t.tgrelid = 'public.raffles'::regclass
            and t.tgname = 'raffles_notify_dates_changed' and t.tgenabled = 'O'
          union all
          select 'tipo' from pg_constraint c
          where c.conname = 'notifications_kind_check'
            and pg_get_constraintdef(c.oid) like '%raffle.dates_changed%'
          union all
          select 'indice' from pg_indexes
          where schemaname = 'public' and indexname = 'notifications_raffle_dates_once'`,
    esperado: 3,
  },
  {
    // 0065 (BR-R12, D-206 corregida): el aviso llega tambien a quien cambia las
    // fechas. Con el cuerpo de la 0064, el Dueño que extienda la rifa real se
    // quedaria sin el suyo. Falla contra el proyecto real hasta que la 0065 se
    // aplique.
    nombre: 'El aviso de fechas llega también a quien hizo el cambio (0065)',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public' and p.proname = 'raffles_notify_dates_changed'
            and position('is distinct from v_actor' in p.prosrc) = 0`,
    esperado: 1,
  },
  {
    // 0069 (D-208, Etapa 2, BR-J22): la cobertura del historial cuenta solo los
    // sorteos que PUDIERON dar un premio —rifas activas o cerradas, sin sorteos
    // cancelados ni suspendidos—. Con el cuerpo de la 0068, la pantalla diria
    // que falta informacion de sorteos que no se jugaron. Falla contra el
    // proyecto real hasta que la 0069 se aplique, igual que las de 0067 y 0068.
    nombre: 'La cobertura del historial cuenta solo sorteos que pudieron dar premio (0069)',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public' and p.proname = 'prize_award_coverage'
            and position('ra.status in (''active'', ''closed'')' in p.prosrc) > 0
            and position('not in (''cancelled'', ''suspended'')' in p.prosrc) > 0`,
    esperado: 1,
  },
  {
    // 0071 (D-208, Etapa 3): el inicio operativo ya no es `immutable`. Una
    // funcion inmutable que devuelve una constante se pliega en el plan, y un
    // plan reutilizado por PostgREST le entregaba la fecha a `anon` aunque su
    // EXECUTE estuviera revocado. Falla contra el proyecto real hasta que la
    // 0071 se aplique.
    nombre: 'El inicio operativo del historial no se pliega en un plan reutilizado (0071)',
    sql: `select p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public' and p.proname = 'prize_award_history_start'
            and p.provolatile = 's' and p.prosecdef`,
    esperado: 1,
  },
  // 0066 (D-207, I-132): la lista blanca exacta de las funciones de premios.
  // Son las MISMAS comprobaciones que corre tests/db/prize-function-privileges.test.ts.
  ...PRIZE_FUNCTION_CHECKS,
  // 0078 (D-237, I-132): la lista exacta de la configuracion de ganancias, y que
  // la tabla mutable de tramos ya no exista. Las mismas comprobaciones que corre
  // tests/db/earning-agreements.test.ts. Fallan hasta que la 0078 se aplique.
  ...EARNING_FUNCTION_CHECKS,
  // 0079 (D-238): reorganizar recalcula al padre nuevo (I-180) y el acuerdo de
  // equipo solo lo cambia su padre (I-181). Fallan hasta que la 0079 se aplique.
  ...EARNING_0079_CHECKS,
  // 0080 (D-241, I-132): el cierre de cuentas. Lista exacta de quien ejecuta
  // cada funcion, las tres tablas sin acceso directo y la capacidad. Las mismas
  // comprobaciones que corre tests/db/settlements.test.ts. Fallan hasta que la
  // 0080 se aplique.
  ...SETTLEMENT_FUNCTION_CHECKS,
]

async function main(): Promise<void> {
  const connectionString = process.env.SUPABASE_DB_URL
  if (!connectionString) {
    console.error('Falta SUPABASE_DB_URL en .env.local (cadena del session pooler, I-005).')
    process.exit(1)
  }

  const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } })
  await client.connect()

  console.log('Verificando el proyecto Supabase REAL (solo lectura)\n')

  let fallos = 0
  for (const check of CHECKS) {
    const { rows } = await client.query<{ x: string }>(check.sql)
    const ok = rows.length === check.esperado

    if (!ok) {
      fallos += 1
      console.log(`FALLA  ${check.nombre}: ${rows.length} (esperado ${check.esperado})`)
      for (const fila of rows.slice(0, 10)) console.log(`         · ${fila.x}`)
      if (rows.length > 10) console.log(`         · … y ${rows.length - 10} mas`)
    } else {
      console.log(`OK     ${check.nombre}`)
    }
  }

  await client.end()

  console.log(
    fallos === 0
      ? '\nTodas las verificaciones en verde.'
      : `\n${fallos} verificacion(es) fallida(s). Ver docs/KNOWN_ISSUES.md §4.`,
  )
  process.exit(fallos === 0 ? 0 : 1)
}

main().catch((error: unknown) => {
  // Nunca se imprime la cadena de conexion: lleva la contrasena.
  console.error('Error al verificar:', error instanceof Error ? error.message : 'desconocido')
  process.exit(1)
})
