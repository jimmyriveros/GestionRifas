import { type Page } from '@playwright/test'
import { Client as PgClient } from 'pg'

import { BUYER_CONSENT_VERSIONS } from '../../src/features/buyers/rules'

import {
  DB_URL,
  loadSeedRefs,
  serviceClient,
  setBuyerPortalFlag,
  signedInClient,
  type SeedRefs,
} from './db-setup'
import { ACCOUNTS } from './fixtures'

/**
 * Preparación de las suites de «Cómo pagar» (D-267, Entrega 1).
 *
 * TODO POR EL CAMINO REAL, salvo mover el reloj (D-043): las cuentas las crea el
 * vendedor 2 con sus RPC —con una etiqueta privada que no puede salir—, las
 * solicitudes las envía el comprador con su sesión y las atiende el vendedor
 * con la suya. Usa el catálogo del VENDEDOR 2, como `portal-comprador-movil`:
 * el del vendedor 1 es de las suites del catálogo público. Al final devuelve la
 * membresía y la bandera como estaban y borra lo que creó.
 */

export const SLUG = 'comprador-pago-e2e-7k2m'
export const WHATSAPP = '573009991111'
export const EMAIL_DOMAIN = '@comprador-pago-e2e.test'
export const PASSWORD = 'CompradorPagoE2E2026'
/** La etiqueta privada del vendedor: no puede aparecer en la página ni en sus datos. */
export const LABEL = 'Etiqueta privada E2E pago'

/** Una llave larga de «Otros»: 64 caracteres, para comprobar que no se recorta. */
const LONG_IDENTIFIER = '0012-AbC/#-' + 'X9'.repeat(25) + '-FIN'

/** Las cinco cuentas, en el orden en que se crean, con lo que debe copiar cada botón. */
export const CUENTAS = [
  {
    kind: 'nequi' as const,
    holder: 'Ana Torres E2E',
    title: 'Nequi',
    field: 'Celular',
    copy: 'Copiar celular',
    copied: 'Celular copiado.',
    value: '300 123 4567',
  },
  {
    kind: 'daviplata' as const,
    holder: 'Beatriz Ñúñez de la Peña E2E',
    title: 'Daviplata',
    field: 'Celular',
    copy: 'Copiar celular',
    copied: 'Celular copiado.',
    value: '+57 (301) 000-0007',
  },
  {
    kind: 'bank' as const,
    holder: 'Carlos Ruiz E2E',
    title: 'Banco de Bogotá',
    field: 'Número de cuenta',
    copy: 'Copiar número de cuenta',
    copied: 'Número de cuenta copiado.',
    value: '0012-345 678',
  },
  {
    kind: 'breb' as const,
    holder: 'María Gómez E2E',
    title: 'Bre-B',
    field: 'Llave',
    copy: 'Copiar llave',
    copied: 'Llave copiada.',
    value: '@Maria.Gomez_01',
  },
  {
    kind: 'other' as const,
    holder: 'Dora Ortiz E2E',
    title: 'Otros',
    field: 'Número o identificador',
    copy: 'Copiar identificador',
    copied: 'Identificador copiado.',
    value: LONG_IDENTIFIER,
  },
]

export type PagoContext = {
  refs: SeedRefs
  /** El nombre completo del vendedor 2, como lo lee el comprador. */
  sellerName: string
  ana: { email: string; authId: string }
  beto: { email: string; authId: string }
  accountIds: string[]
  ticketIds: string[]
  /** Números diarios de las boletas creadas, en orden. */
  diarios: string[]
  membresiaAntes: Record<string, unknown>
  portalAntes: boolean
}

const sufijo = Date.now().toString(36)
const BASE = 7000 + Math.floor(Math.random() * 800)

/**
 * Una cuenta de comprador confirmada, con la contraseña `PASSWORD`. La usa también
 * `traspaso-escenario.ts`, con SU dominio: `limpiarPago` borra todas las cuentas de
 * `EMAIL_DOMAIN`, y las compras de un traspaso no se pueden borrar (P04).
 */
export async function crearComprador(nombre: string, celular: string, dominio = EMAIL_DOMAIN) {
  const svc = serviceClient()
  const email = `${nombre.split(' ')[0]!.toLowerCase()}-${sufijo}${dominio}`
  const created = await svc.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: false,
    user_metadata: { rifas_account: 'buyer', full_name: nombre },
  })
  if (created.error || !created.data.user) throw new Error(created.error?.message)
  const authId = created.data.user.id
  const { error } = await svc.rpc('buyer_register_account', {
    p_auth_user_id: authId,
    p_full_name: nombre,
    p_phone: celular,
    p_phone_country: 'CO',
    p_terms_version: BUYER_CONSENT_VERSIONS.terms,
    p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    p_marketing: false,
  })
  if (error) throw new Error(error.message)
  const confirmed = await svc.auth.admin.updateUserById(authId, { email_confirm: true })
  if (confirmed.error) throw new Error(confirmed.error.message)
  return { email, authId }
}

export async function prepararPago(cantidadBoletas: number): Promise<PagoContext> {
  const refs = await loadSeedRefs()
  const portalAntes = await setBuyerPortalFlag(true)
  const svc = serviceClient()

  const { data: antes, error: antesError } = await svc
    .from('memberships')
    .select('public_slug, public_catalog_enabled, public_whatsapp_number, public_raffle_id')
    .eq('profile_id', refs.otherSellerId)
    .eq('organization_id', refs.organizationId)
    .single()
  if (antesError) throw antesError

  const { count } = await svc
    .from('seller_payment_accounts')
    .select('id', { count: 'exact', head: true })
    .eq('seller_id', refs.otherSellerId)
    .is('archived_at', null)
  if ((count ?? 0) > 0) {
    throw new Error('El vendedor 2 ya tiene cuentas activas: la suite necesita una base sembrada.')
  }

  const diarios: string[] = []
  const ticketIds: string[] = []
  for (let i = 0; i < cantidadBoletas; i += 1) {
    const daily = String(BASE + i)
    const { data, error } = await svc
      .from('tickets')
      .insert({
        organization_id: refs.organizationId,
        raffle_id: refs.raffleId,
        seller_id: refs.otherSellerId,
        daily_number: daily,
        weekly_number: '9401',
        inventory_status: 'available',
        created_by: refs.ownerId,
      })
      .select('id')
      .single()
    if (error) throw error
    diarios.push(daily)
    ticketIds.push(data.id)
  }

  const { error } = await svc
    .from('memberships')
    .update({
      public_slug: SLUG,
      public_catalog_enabled: true,
      public_whatsapp_number: WHATSAPP,
      public_raffle_id: refs.raffleId,
    })
    .eq('profile_id', refs.otherSellerId)
    .eq('organization_id', refs.organizationId)
  if (error) throw error

  const { data: perfil, error: perfilError } = await svc
    .from('profiles')
    .select('full_name')
    .eq('id', refs.otherSellerId)
    .single()
  if (perfilError) throw perfilError

  const ana = await crearComprador(`Anabel Pago E2E ${sufijo}`, `+57310${randomDigits(7)}`)
  const beto = await crearComprador(`Bertoldo Pago E2E ${sufijo}`, `+57311${randomDigits(7)}`)

  return {
    refs,
    sellerName: perfil.full_name,
    ana,
    beto,
    accountIds: [],
    ticketIds,
    diarios,
    membresiaAntes: antes,
    portalAntes,
  }
}

function randomDigits(n: number): string {
  return String(Math.floor(Math.random() * 10 ** n)).padStart(n, '0')
}

/** El vendedor 2 crea sus cinco cuentas con sus RPC, cada una con la etiqueta privada. */
export async function crearCuentas(ctx: PagoContext): Promise<void> {
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  for (const cuenta of CUENTAS) {
    const base = { p_kind: cuenta.kind, p_holder_name: cuenta.holder, p_label: LABEL }
    const args =
      cuenta.kind === 'bank'
        ? {
            ...base,
            p_bank_name: 'Banco de Bogotá',
            p_account_type: 'checking' as const,
            p_account_number: cuenta.value,
          }
        : cuenta.kind === 'nequi' || cuenta.kind === 'daviplata'
          ? { ...base, p_phone: cuenta.value }
          : { ...base, p_identifier: cuenta.value }
    const { data, error } = await seller.rpc('create_seller_payment_account', args)
    if (error) throw new Error(`${cuenta.kind}: ${error.message}`)
    ctx.accountIds.push((data as { id: string }).id)
  }
}

/** El comprador agrega boletas desde el catálogo y envía su carrito; devuelve la solicitud. */
export async function crearSolicitud(email: string, diarios: string[]): Promise<string> {
  const buyer = await signedInClient(email, PASSWORD)
  let cartId: string | null = null
  for (const daily of diarios) {
    const { data, error } = await buyer.rpc('buyer_cart_add', {
      p_slug: SLUG,
      p_daily: daily,
      p_weekly: '9401',
    })
    if (error) throw new Error(error.message)
    const row = data![0]!
    if (row.outcome !== 'added') throw new Error(`No se agregó ${daily}: ${row.outcome}`)
    cartId = row.cart_id
  }
  const { data, error } = await buyer.rpc('buyer_submit_cart', {
    p_cart_id: cartId!,
    p_request_key: crypto.randomUUID(),
  })
  if (error) throw new Error(error.message)
  const row = data![0]!
  if (row.outcome !== 'submitted' || !row.request_id) throw new Error(`Envío: ${row.outcome}`)
  return row.request_id
}

export async function conDb<T>(fn: (db: PgClient) => Promise<T>): Promise<T> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    return await fn(db)
  } finally {
    await db.end()
  }
}

/** Mueve el vencimiento de una solicitud y sus reservas (solo el reloj, D-043). */
export async function vencerEn(requestId: string, segundos: number): Promise<void> {
  await conDb(async (db) => {
    await db.query(
      `update buyer_requests set submitted_at = now() - interval '20 minutes',
              expires_at = now() + make_interval(secs => $2) where id = $1`,
      [requestId, segundos],
    )
    await db.query(
      `update ticket_holds set started_at = now() - interval '20 minutes',
              expires_at = now() + make_interval(secs => $2)
        where id in (select hold_id from buyer_request_lines where request_id = $1)`,
      [requestId, segundos],
    )
  })
}

/** El vendedor atiende la solicitud: asignar sin abono o devolver al catálogo. */
export async function atender(requestId: string, acciones: ('assign' | 'return')[]): Promise<void> {
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const lineas = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      'select id from buyer_request_lines where request_id = $1 order by position',
      [requestId],
    )
    return rows.map((r) => r.id)
  })
  const vinculo = await conDb(async (db) => {
    const { rows } = await db.query<{ client_id: string }>(
      `select k.client_id from buyer_client_links k
         join buyer_requests r on r.buyer_account_id = k.buyer_account_id and r.seller_id = k.seller_id
        where r.id = $1 and k.status = 'active'`,
      [requestId],
    )
    return rows[0]?.client_id
  })
  const lines = acciones.map((action, i) => ({
    line_id: lineas[i]!,
    action,
    ...(action === 'assign' ? { amount: 0 } : {}),
  }))
  const assigns = acciones.includes('assign')
  const { error } = await seller.rpc('seller_process_buyer_request', {
    p_request_id: requestId,
    p_operation_id: crypto.randomUUID(),
    p_lines: lines,
    p_client_mode: assigns ? (vinculo ? 'linked' : 'new') : undefined,
    p_client_id: assigns && vinculo ? vinculo : undefined,
    p_payment_method: 'transfer',
  })
  if (error) throw new Error(error.message)
}

/** Cambia un dato de la membresía del vendedor 2 y devuelve cómo dejarla. */
export async function cambiarMembresia(
  ctx: PagoContext,
  cambio: { public_catalog_enabled?: boolean; public_whatsapp_number?: string | null },
): Promise<() => Promise<void>> {
  const svc = serviceClient()
  const { error } = await svc
    .from('memberships')
    .update(cambio)
    .eq('profile_id', ctx.refs.otherSellerId)
    .eq('organization_id', ctx.refs.organizationId)
  if (error) throw error
  return async () => {
    const { error: back } = await svc
      .from('memberships')
      .update({ public_catalog_enabled: true, public_whatsapp_number: WHATSAPP })
      .eq('profile_id', ctx.refs.otherSellerId)
      .eq('organization_id', ctx.refs.organizationId)
    if (back) throw back
  }
}

/** Lo que «Cómo pagar» no puede cambiar: si copiar o abrir el chat dejara rastro, se vería aquí. */
export async function huella(): Promise<Record<string, string>> {
  return conDb(async (db) => {
    const { rows } = await db.query(
      `select (select count(*) from payments) payments,
              (select count(*) from payment_allocations) allocations,
              (select count(*) from buyer_requests) requests,
              (select count(*) from buyer_request_lines) lines,
              (select count(*) from buyer_request_operations) operations,
              (select count(*) from buyer_carts) carts,
              (select count(*) from ticket_holds) holds,
              (select coalesce(max(expires_at)::text, '') from ticket_holds) holds_expiry,
              (select count(*) from tickets where client_id is not null) sold,
              (select count(*) from audit_logs) audits,
              (select count(*) from notifications) notifications,
              (select count(*) from seller_payment_accounts) accounts`,
    )
    return rows[0] as Record<string, string>
  })
}

/** Ingresa por la pantalla del comprador y espera el destino. */
export async function ingresarComprador(page: Page, email: string): Promise<void> {
  await page.getByLabel('Correo o celular').fill(email)
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Ingresar' }).click()
}

export async function desborde(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
}

export async function limpiarPago(ctx: PagoContext | undefined): Promise<void> {
  if (!ctx) return
  const svc = serviceClient()
  const authIds: string[] = []
  await conDb(async (db) => {
    const { rows: cuentas } = await db.query<{ id: string; auth_user_id: string }>(
      `select b.id, b.auth_user_id from buyer_accounts b join auth.users u on u.id = b.auth_user_id
        where u.email like '%' || $1`,
      [EMAIL_DOMAIN],
    )
    const buyerIds = cuentas.map((c) => c.id)
    authIds.push(...cuentas.map((c) => c.auth_user_id))
    const { rows: requests } = await db.query<{ id: string }>(
      'select id from buyer_requests where buyer_account_id = any($1::uuid[])',
      [buyerIds],
    )
    const requestIds = requests.map((r) => r.id)
    const { rows: clientes } = await db.query<{ id: string }>(
      `select client_id as id from buyer_client_links where buyer_account_id = any($1::uuid[])
       union select client_id from tickets where id = any($2::uuid[]) and client_id is not null`,
      [buyerIds, ctx.ticketIds],
    )
    const clientIds = clientes.map((c) => c.id)
    await db.query('begin')
    try {
      await db.query(
        `delete from push_outbox where notification_id in
           (select id from notifications where entity_id = any($1::uuid[]))`,
        [requestIds],
      )
      await db.query('delete from notifications where entity_id = any($1::uuid[])', [
        [...requestIds, ...ctx.ticketIds],
      ])
      // Las declaraciones de pago (0091) apuntan a la compra y a la boleta: van antes.
      await db.query('delete from buyer_payment_reports where buyer_account_id = any($1::uuid[])', [
        buyerIds,
      ])
      await db.query('delete from buyer_purchases where buyer_account_id = any($1::uuid[])', [
        buyerIds,
      ])
      await db.query('delete from buyer_client_links where buyer_account_id = any($1::uuid[])', [
        buyerIds,
      ])
      await db.query('delete from buyer_request_operations where request_id = any($1::uuid[])', [
        requestIds,
      ])
      await db.query('delete from buyer_line_resolutions where request_id = any($1::uuid[])', [
        requestIds,
      ])
      await db.query('delete from buyer_request_lines where request_id = any($1::uuid[])', [
        requestIds,
      ])
      await db.query('delete from buyer_requests where id = any($1::uuid[])', [requestIds])
      await db.query(
        'delete from buyer_cart_items where cart_id in (select id from buyer_carts where buyer_account_id = any($1::uuid[]))',
        [buyerIds],
      )
      await db.query('delete from buyer_carts where buyer_account_id = any($1::uuid[])', [buyerIds])
      for (const tabla of ['buyer_consents', 'buyer_account_events', 'buyer_identifiers']) {
        await db.query(`delete from ${tabla} where buyer_account_id = any($1::uuid[])`, [buyerIds])
      }
      await db.query('delete from buyer_accounts where id = any($1::uuid[])', [buyerIds])
      await db.query('delete from ticket_holds where ticket_id = any($1::uuid[])', [ctx.ticketIds])
      const { rows: pagos } = await db.query<{ id: string }>(
        'select distinct payment_id as id from payment_allocations where ticket_id = any($1::uuid[])',
        [ctx.ticketIds],
      )
      const paymentIds = pagos.map((p) => p.id)
      await db.query('delete from payment_allocations where payment_id = any($1::uuid[])', [
        paymentIds,
      ])
      await db.query('delete from payments where id = any($1::uuid[])', [paymentIds])
      await db.query('delete from tickets where id = any($1::uuid[])', [ctx.ticketIds])
      await db.query('delete from commission_ledger where ticket_id = any($1::uuid[])', [
        ctx.ticketIds,
      ])
      await db.query('delete from clients where id = any($1::uuid[])', [clientIds])
      await db.query(
        `delete from audit_logs where entity_id = any($1::uuid[])
            or (entity_type in ('buyer_request', 'buyer_client_link')
                and (new_values ->> 'buyer_account_id') = any($2::text[]))
            or (entity_type = 'payment_account' and entity_id = any($3::uuid[]))`,
        [[...requestIds, ...ctx.ticketIds, ...clientIds, ...paymentIds], buyerIds, ctx.accountIds],
      )
      await db.query('delete from seller_payment_accounts where id = any($1::uuid[])', [
        ctx.accountIds,
      ])
      const m = ctx.membresiaAntes
      await db.query(
        `update memberships set public_slug = $1, public_catalog_enabled = $2,
                public_whatsapp_number = $3, public_raffle_id = $4
          where profile_id = $5 and organization_id = $6`,
        [
          m.public_slug,
          m.public_catalog_enabled,
          m.public_whatsapp_number,
          m.public_raffle_id,
          ctx.refs.otherSellerId,
          ctx.refs.organizationId,
        ],
      )
      // La función vuelve a quedar como la dejó la migración, pase lo que pase.
      await db.query(
        'grant execute on function buyer_request_payment_accounts(uuid) to authenticated',
      )
      await db.query('commit')
    } catch (error) {
      await db.query('rollback')
      throw error
    }
  })
  for (const id of authIds) await svc.auth.admin.deleteUser(id)
  await setBuyerPortalFlag(ctx.portalAntes)
}

/** Lo que puede hacer fallar la lectura de cuentas sin tocar nada más: quitarle el permiso. */
export async function permisoCuentas(concedido: boolean): Promise<void> {
  await conDb(async (db) => {
    await db.query(
      concedido
        ? 'grant execute on function buyer_payable_accounts(uuid, uuid) to authenticated'
        : 'revoke execute on function buyer_payable_accounts(uuid, uuid) from authenticated',
    )
  })
}
