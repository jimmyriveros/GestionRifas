import { expect, test, type Page } from '@playwright/test'
import { Client as PgClient } from 'pg'

import {
  DB_URL,
  loadSeedRefs,
  serviceClient,
  setBuyerPortalFlag,
  signedInClient,
  type SeedRefs,
} from './db-setup'
import { BUYER_CONSENT_VERSIONS } from '../../src/features/buyers/rules'
import { ACCOUNTS } from './fixtures'

/**
 * Los filtros del portal del comprador (D-265), con datos de verdad:
 *
 *   · «Mis boletas» → «Mostrar»: Mis boletas actuales · Historial de boletas ·
 *     Todas. El historial son las compras que dejaron de ser suyas, con su motivo.
 *   · «Mis solicitudes» → «Estado»: Todas · Pendientes · Finalizadas. Una
 *     solicitud con la reserva vencida sigue pendiente; una atendida devolviendo
 *     sus boletas está finalizada. Cada tarjeta conserva su estado y sus cuentas.
 *
 * La agrupación se hace en la base, antes de paginar y contar: lo prueba con
 * páginas pequeñas `tests/db/buyer-portal.test.ts` (BY-39, BY-40); aquí se ve en
 * la pantalla y en el total de la paginación.
 */
test.describe.configure({ mode: 'serial' })

const SLUG = 'filtros-e2e-p4n6'
const WHATSAPP = '573009990022'
const EMAIL_DOMAIN = '@filtros-e2e.test'
const PASSWORD = 'FiltrosE2E2026'
const EMAIL = `gina-${Date.now().toString(36)}${EMAIL_DOMAIN}`
const NOMBRE = 'Gina Filtros E2E'
const DIARIO = String(6000 + Math.floor(Math.random() * 900))
const SEMANALES = ['9501', '9502', '9503', '9504', '9505', '9506', '9507'] as const
const etiqueta = (semanal: string) => `${DIARIO} / ${semanal}`

let refs: SeedRefs
let membresiaAntes: Record<string, unknown> | null = null
let portalAntes = false
const creadas: string[] = []
/** Referencia de cada solicitud, por el caso que representa. */
/** El identificador de cada compra preparada, por su caso. */
const idDe: Record<string, string> = {}

async function consulta<T extends Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    return (await db.query<T>(sql, params)).rows
  } finally {
    await db.end()
  }
}

async function elegir(page: Page, filtro: string, opcion: string): Promise<void> {
  await page.getByRole('combobox', { name: filtro }).click()
  await page.getByRole('option', { name: opcion, exact: true }).click()
}

async function opciones(page: Page, filtro: string): Promise<string[]> {
  await page.getByRole('combobox', { name: filtro }).click()
  const textos = await page.getByRole('option').allTextContents()
  await page.keyboard.press('Escape')
  return textos.map((t) => t.trim())
}

const tarjetasDeBoleta = (page: Page) => page.getByRole('link', { name: /^Ver la boleta / })
test.beforeAll(async () => {
  refs = await loadSeedRefs()
  portalAntes = await setBuyerPortalFlag(true)
  const svc = serviceClient()

  const { data: antes, error: antesError } = await svc
    .from('memberships')
    .select('public_slug, public_catalog_enabled, public_whatsapp_number, public_raffle_id')
    .eq('profile_id', refs.otherSellerId)
    .eq('organization_id', refs.organizationId)
    .single()
  if (antesError) throw antesError
  membresiaAntes = antes

  for (const semanal of SEMANALES) {
    const { data, error } = await svc
      .from('tickets')
      .insert({
        organization_id: refs.organizationId,
        raffle_id: refs.raffleId,
        seller_id: refs.otherSellerId,
        daily_number: DIARIO,
        weekly_number: semanal,
        inventory_status: 'available',
        created_by: refs.ownerId,
      })
      .select('id')
      .single()
    if (error) throw error
    creadas.push(data.id)
  }
  const { error: catalogError } = await svc
    .from('memberships')
    .update({
      public_slug: SLUG,
      public_catalog_enabled: true,
      public_whatsapp_number: WHATSAPP,
      public_raffle_id: refs.raffleId,
    })
    .eq('profile_id', refs.otherSellerId)
    .eq('organization_id', refs.organizationId)
  if (catalogError) throw catalogError

  // La compradora, como la deja el registro con el correo ya confirmado.
  const created = await svc.auth.admin.createUser({
    email: EMAIL,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { rifas_account: 'buyer', full_name: NOMBRE },
  })
  if (created.error || !created.data.user) throw created.error
  const registered = await svc.rpc('buyer_register_account', {
    p_auth_user_id: created.data.user.id,
    p_full_name: NOMBRE,
    p_phone: '+573105559911',
    p_phone_country: 'CO',
    p_terms_version: BUYER_CONSENT_VERSIONS.terms,
    p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    p_marketing: false,
  })
  if (registered.error) throw registered.error

  const compradora = await signedInClient(EMAIL, PASSWORD)
  const vendedor = await signedInClient(ACCOUNTS.otherSeller)

  async function solicitar(semanales: string[]): Promise<string> {
    let cart = ''
    for (const semanal of semanales) {
      const { data, error } = await compradora.rpc('buyer_cart_add', {
        p_slug: SLUG,
        p_daily: DIARIO,
        p_weekly: semanal,
      })
      if (error) throw error
      cart = data![0]!.cart_id!
    }
    const { data, error } = await compradora.rpc('buyer_submit_cart', {
      p_cart_id: cart,
      p_request_key: crypto.randomUUID(),
    })
    if (error) throw error
    return data![0]!.request_id!
  }

  async function lineas(requestId: string): Promise<Record<string, string>> {
    const rows = await consulta<{ id: string; weekly_number: string }>(
      `select l.id, t.weekly_number from buyer_request_lines l join tickets t on t.id = l.ticket_id
        where l.request_id = $1`,
      [requestId],
    )
    return Object.fromEntries(rows.map((r) => [r.weekly_number, r.id]))
  }

  async function atender(
    requestId: string,
    acciones: Record<string, 'assign' | 'return'>,
    cliente: { mode: 'new' } | { mode: 'linked'; id: string },
  ): Promise<string | null> {
    const ids = await lineas(requestId)
    const { data, error } = await vendedor.rpc('seller_process_buyer_request', {
      p_request_id: requestId,
      p_operation_id: crypto.randomUUID(),
      p_lines: Object.entries(acciones).map(([semanal, action]) => ({
        line_id: ids[semanal],
        action,
        amount: 0,
      })),
      p_client_mode: cliente.mode,
      p_client_id: cliente.mode === 'linked' ? cliente.id : undefined,
      p_payment_method: 'transfer',
    })
    if (error) throw error
    return data![0]!.client_id
  }

  const ids: Record<string, string> = {}
  ids.nueva = await solicitar(['9501'])
  ids.parcial = await solicitar(['9502', '9503'])
  const cliente = (await atender(ids.parcial, { '9502': 'assign' }, { mode: 'new' }))!
  ids.vencida = await solicitar(['9504'])
  await consulta(
    `update ticket_holds set started_at = now() - interval '20 minutes', expires_at = now() - interval '1 minute'
      where id in (select hold_id from buyer_request_lines where request_id = $1)`,
    [ids.vencida],
  )
  await consulta(
    `update buyer_requests set submitted_at = now() - interval '20 minutes', expires_at = now() - interval '1 minute'
      where id = $1`,
    [ids.vencida],
  )
  ids.devuelta = await solicitar(['9505'])
  await atender(ids.devuelta, { '9505': 'return' }, { mode: 'linked', id: cliente })
  ids.mixta = await solicitar(['9506', '9507'])
  await atender(ids.mixta, { '9506': 'assign', '9507': 'return' }, { mode: 'linked', id: cliente })

  // La 9506 deja de ser suya: el vendedor deshace la venta.
  const { error: releaseError } = await vendedor.rpc('release_ticket_client', {
    p_ticket_id: creadas[SEMANALES.indexOf('9506')]!,
    p_expected_client_id: cliente,
    p_reason: 'El cliente desistió (prueba de filtros)',
  })
  if (releaseError) throw releaseError

  for (const [caso, id] of Object.entries(ids)) {
    const [row] = await consulta<{ reference: string }>(
      'select reference from buyer_requests where id = $1',
      [id],
    )
    expect(row!.reference).toMatch(/^S[0-9A-Z]{6}$/)
    idDe[caso] = id
  }
})

test.afterAll(async () => {
  const svc = serviceClient()
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  const { rows: cuentas } = await db.query<{ id: string; auth_user_id: string }>(
    `select b.id, b.auth_user_id from buyer_accounts b join auth.users u on u.id = b.auth_user_id
      where u.email like '%' || $1`,
    [EMAIL_DOMAIN],
  )
  const accountIds = cuentas.map((c) => c.id)
  const { rows: requests } = await db.query<{ id: string }>(
    'select id from buyer_requests where buyer_account_id = any($1::uuid[])',
    [accountIds],
  )
  const requestIds = requests.map((r) => r.id)
  const { rows: clientes } = await db.query<{ id: string }>(
    'select client_id as id from buyer_client_links where buyer_account_id = any($1::uuid[])',
    [accountIds],
  )
  const clientIds = clientes.map((c) => c.id)
  try {
    await db.query('begin')
    await db.query(
      `delete from push_outbox where notification_id in
         (select id from notifications where entity_id = any($1::uuid[]))`,
      [requestIds],
    )
    await db.query('delete from notifications where entity_id = any($1::uuid[])', [
      [...requestIds, ...creadas],
    ])
    await db.query('delete from buyer_purchases where buyer_account_id = any($1::uuid[])', [
      accountIds,
    ])
    await db.query('delete from buyer_client_links where buyer_account_id = any($1::uuid[])', [
      accountIds,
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
      [accountIds],
    )
    await db.query('delete from buyer_carts where buyer_account_id = any($1::uuid[])', [accountIds])
    for (const tabla of ['buyer_consents', 'buyer_account_events', 'buyer_identifiers']) {
      await db.query(`delete from ${tabla} where buyer_account_id = any($1::uuid[])`, [accountIds])
    }
    await db.query('delete from buyer_accounts where id = any($1::uuid[])', [accountIds])
    await db.query('delete from ticket_holds where ticket_id = any($1::uuid[])', [creadas])
    await db.query('delete from tickets where id = any($1::uuid[])', [creadas])
    await db.query('delete from commission_ledger where ticket_id = any($1::uuid[])', [creadas])
    await db.query('delete from clients where id = any($1::uuid[])', [clientIds])
    await db.query(
      `delete from audit_logs where entity_id = any($1::uuid[])
          or (entity_type in ('buyer_request', 'buyer_client_link')
              and (new_values ->> 'buyer_account_id') = any($2::text[]))`,
      [[...requestIds, ...creadas, ...clientIds], accountIds],
    )
    if (membresiaAntes) {
      await db.query(
        `update memberships set public_slug = $1, public_catalog_enabled = $2,
                public_whatsapp_number = $3, public_raffle_id = $4
          where profile_id = $5 and organization_id = $6`,
        [
          membresiaAntes.public_slug,
          membresiaAntes.public_catalog_enabled,
          membresiaAntes.public_whatsapp_number,
          membresiaAntes.public_raffle_id,
          refs.otherSellerId,
          refs.organizationId,
        ],
      )
    }
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
  for (const cuenta of cuentas) await svc.auth.admin.deleteUser(cuenta.auth_user_id)
  await setBuyerPortalFlag(portalAntes)
})

test.beforeEach(async ({ page }) => {
  await page.goto('/comprador/ingresar')
  await page.getByLabel('Correo o celular').fill(EMAIL)
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Ingresar' }).click()
  await page.waitForURL('**/comprador/boletas')
})

test('«Mostrar» en «Mis boletas»: actuales, historial con su motivo, y todas', async ({ page }) => {
  // D-272: los filtros se guardan detrás de «Filtrar boletas» mientras no hay ninguno puesto.
  await expect(page.getByRole('combobox', { name: 'Mostrar' })).toBeHidden()
  await page.getByText('Filtrar boletas').click()
  expect(await opciones(page, 'Mostrar')).toEqual([
    'Mis boletas actuales',
    'Historial de boletas',
    'Todas',
  ])
  // Sin elegir nada, todas: la que tiene y la que dejó de ser suya.
  await expect(page.getByRole('combobox', { name: 'Mostrar' })).toHaveText('Todas')
  await expect(tarjetasDeBoleta(page)).toHaveCount(2)

  await elegir(page, 'Mostrar', 'Mis boletas actuales')
  await expect(page).toHaveURL(/vigencia=current/)
  await expect(tarjetasDeBoleta(page)).toHaveCount(1)
  await expect(tarjetasDeBoleta(page).first()).toHaveAccessibleName(
    new RegExp(`^Ver la boleta ${etiqueta('9502')} `),
  )
  await expect(page.getByText('Ya no es tuya')).toHaveCount(0)

  await elegir(page, 'Mostrar', 'Historial de boletas')
  await expect(page).toHaveURL(/vigencia=ended/)
  await expect(tarjetasDeBoleta(page)).toHaveCount(1)
  await expect(page.getByText('Ya no es tuya')).toBeVisible()

  // Con otro filtro que no deja ninguna, el vacío lo dice.
  await elegir(page, 'Estado de pago', 'Pagada')
  await expect(page.getByText('No hay boletas con estos filtros')).toBeVisible()
  await expect(page.getByText('Todavía no tienes boletas')).toHaveCount(0)
  await elegir(page, 'Estado de pago', 'Todos')

  // El detalle conserva por qué dejó de ser suya.
  await tarjetasDeBoleta(page).first().click()
  await page.waitForURL(/\/comprador\/boletas\/[0-9a-f-]{36}/)
  await expect(page.getByText('El vendedor deshizo esta venta.', { exact: false })).toBeVisible()
  await page.goBack()

  await elegir(page, 'Mostrar', 'Todas')
  await expect(page).not.toHaveURL(/vigencia=/)
  await expect(tarjetasDeBoleta(page)).toHaveCount(2)
})

test('las compras ya no son otra sección: en proceso arriba, cerradas plegadas y confirmadas como boletas', async ({
  page,
}) => {
  // D-272: «Mis solicitudes» dejó de existir como sección; su dirección lleva a «Mis boletas».
  await page.goto('/comprador/solicitudes')
  await page.waitForURL('**/comprador/boletas')

  // En proceso: la nueva y la atendida en parte, las dos pendientes de pago.
  const enProceso = page.getByRole('region', { name: 'Compras en proceso' })
  await expect(
    enProceso.getByRole('link', { name: /^Ver la compra pendiente de pago con / }),
  ).toHaveCount(2)
  await expect(enProceso.getByText('Falta tu pago')).toHaveCount(2)
  await expect(enProceso.getByText('Reserva vencida')).toHaveCount(0)

  // Cerradas sin boletas: la vencida y la que el vendedor devolvió entera.
  const cerradas = page.getByText('Compras cerradas hace poco (2)')
  await expect(cerradas).toBeVisible()
  await expect(page.getByRole('link', { name: /^Ver la compra vencida con / })).toBeHidden()
  await cerradas.click()
  await expect(page.getByRole('link', { name: /^Ver la compra vencida con / })).toHaveCount(1)
  await expect(page.getByRole('link', { name: /^Ver la compra cancelada con / })).toHaveCount(1)

  // La atendida con una asignada y una devuelta no es una compra en proceso: es una boleta.
  await expect(
    page.getByRole('link', { name: /^Ver la compra compra confirmada con / }),
  ).toHaveCount(0)

  // Cada compra abre en su dirección de siempre y dice su etapa.
  await page.goto(`/comprador/solicitudes/${idDe.vencida}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vencida')
  await page.goto(`/comprador/solicitudes/${idDe.devuelta}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cancelada')
  await expect(page.getByText(/no te asignó las boletas de esta compra/)).toBeVisible()
  await page.goto(`/comprador/solicitudes/${idDe.mixta}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Compra confirmada')
  await expect(page.getByText('No asignada', { exact: true })).toBeVisible()
  await page.goto(`/comprador/solicitudes/${idDe.parcial}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pendiente de pago')
  await expect(page.getByText('1 boleta ya es tuya; 1 sigue en proceso.')).toBeVisible()
})
