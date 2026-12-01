import { expect, test, type Page } from '@playwright/test'
import { Client as PgClient } from 'pg'

import { DB_URL, loadSeedRefs, serviceClient, setBuyerPortalFlag, type SeedRefs } from './db-setup'
import { ACCOUNTS, loginAs } from './fixtures'
import { mailIds, waitForMail } from './mailpit'

/**
 * El portal del comprador (D-263) en el teléfono, de punta a punta:
 *
 *   1. Sin cuenta, alguien elige dos boletas en el catálogo, crea su cuenta,
 *      confirma el correo con el enlace de Mailpit y envía la solicitud. Lo
 *      elegido sobrevive al registro y a la confirmación (BR-Y08).
 *   2. El vendedor la ve en «Carritos» y la atiende en una operación: una boleta
 *      asignada con el pago completo y otra devuelta al catálogo (BR-Y20..BR-Y24).
 *   3. El comprador ingresa con su CELULAR y ve su boleta pagada (BR-Y03).
 *
 * Las reglas —reservas, concurrencia, aislamiento, vínculos, más de 1.000
 * boletas— están en `tests/db/buyer-portal.test.ts`; esto comprueba que la
 * interfaz las recorre bien y que nada se sale de la pantalla a lo ancho.
 *
 * Usa el catálogo del VENDEDOR 2, con boletas propias en la rifa del seed: el
 * del vendedor 1 es de las suites del catálogo público. Al final devuelve la
 * membresía como estaba y borra lo que creó.
 */
test.describe.configure({ mode: 'serial' })

const SLUG = 'comprador-e2e-q3z8'
const WHATSAPP = '573009990000'
const EMAIL_DOMAIN = '@comprador-e2e.test'
const PASSWORD = 'CompradorE2E2026'
const sufijo = Date.now().toString(36)
const EMAIL = `compra-${sufijo}${EMAIL_DOMAIN}`
const NOMBRE = 'Lucía Compradora E2E'
/** Un celular colombiano que no choque con el de otra ejecución. */
const CELULAR = `3${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`
const CELULAR_VISIBLE = `${CELULAR.slice(0, 3)} ${CELULAR.slice(3, 6)} ${CELULAR.slice(6)}`

const DIARIO = String(8000 + Math.floor(Math.random() * 1900))
const BOLETAS = [
  { daily: DIARIO, weekly: '9301' },
  { daily: DIARIO, weekly: '9302' },
] as const
const etiqueta = (b: { daily: string; weekly: string }) => `${b.daily} / ${b.weekly}`

let refs: SeedRefs
let membresiaAntes: Record<string, unknown> | null = null
/** Como estaba la bandera del portal; las suites del catalogo de produccion la apagan. */
let portalAntes = false
const creadas: string[] = []
let requestId: string

async function desborde(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
}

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

  for (const boleta of BOLETAS) {
    const { data, error } = await svc
      .from('tickets')
      .insert({
        organization_id: refs.organizationId,
        raffle_id: refs.raffleId,
        seller_id: refs.otherSellerId,
        daily_number: boleta.daily,
        weekly_number: boleta.weekly,
        inventory_status: 'available',
        created_by: refs.ownerId,
      })
      .select('id')
      .single()
    if (error) throw error
    creadas.push(data.id)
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
    `select client_id as id from buyer_client_links where buyer_account_id = any($1::uuid[])
     union select client_id from tickets where id = any($2::uuid[]) and client_id is not null`,
    [accountIds, creadas],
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
    const { rows: pagos } = await db.query<{ id: string }>(
      'select distinct payment_id as id from payment_allocations where ticket_id = any($1::uuid[])',
      [creadas],
    )
    const paymentIds = pagos.map((p) => p.id)
    await db.query('delete from payment_allocations where payment_id = any($1::uuid[])', [
      paymentIds,
    ])
    await db.query('delete from payments where id = any($1::uuid[])', [paymentIds])
    await db.query('delete from tickets where id = any($1::uuid[])', [creadas])
    // Quitar el abono ya devolvió la ganancia (`tickets_sync_commission`): sus
    // movimientos suman cero y se borran juntos, despues de la boleta.
    await db.query('delete from commission_ledger where ticket_id = any($1::uuid[])', [creadas])
    await db.query('delete from clients where id = any($1::uuid[])', [clientIds])
    await db.query(
      `delete from audit_logs where entity_id = any($1::uuid[])
          or (entity_type in ('buyer_request', 'buyer_client_link')
              and (new_values ->> 'buyer_account_id') = any($2::text[]))`,
      [[...requestIds, ...creadas, ...clientIds, ...paymentIds], accountIds],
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

test('sin cuenta: elige dos boletas, crea su cuenta, confirma el correo y envía la solicitud', async ({
  page,
}) => {
  await page.goto(`/catalogo/${SLUG}?q=${DIARIO}`)
  for (const boleta of BOLETAS) {
    await page
      .getByRole('button', { name: `Agregar al carrito la boleta ${etiqueta(boleta)}` })
      .tap()
  }
  // Agregar no reserva nada, y el pie lo dice (BR-Y07).
  await expect(
    page.getByText('Agregar al carrito no aparta ningún número.', { exact: false }),
  ).toBeVisible()
  await expect(page.getByText('2 boletas en tu carrito')).toBeVisible()
  expect(await desborde(page)).toBeLessThanOrEqual(0)

  await page.getByRole('link', { name: 'Ver carrito' }).tap()
  await page.waitForURL(`**/catalogo/${SLUG}/carrito`)
  // D-266: cada número va con su nombre; la boleta se nombra entera en su «Quitar».
  await expect(
    page.getByRole('button', { name: `Quitar la boleta ${etiqueta(BOLETAS[0])}`, exact: true }),
  ).toBeVisible()
  expect(await desborde(page)).toBeLessThanOrEqual(0)

  // D-279: «Continuar» lleva a «Tu cuenta» del checkout, sin reservar; la cuenta se crea ahí mismo.
  await page
    .getByRole('region', { name: 'Resumen de tu selección' })
    .getByRole('link', { name: 'Continuar' })
    .tap()
  await page.waitForURL(`**/catalogo/${SLUG}/carrito/cuenta`)
  await page.getByRole('button', { name: /^Crear una cuenta/ }).tap()
  await page.getByLabel('Nombres').fill(NOMBRE)
  await page.getByLabel('Correo', { exact: true }).fill(EMAIL)
  await page.getByLabel('Celular', { exact: true }).fill(CELULAR_VISIBLE)
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByLabel('Confirma la contraseña', { exact: true }).fill(PASSWORD)
  await page
    .getByRole('checkbox', { name: 'Acepto los términos de las compras por catálogo' })
    .tap()
  await page
    .getByRole('checkbox', {
      name: 'Autorizo el tratamiento de mis datos para gestionar mis solicitudes y compras',
    })
    .tap()
  expect(await desborde(page)).toBeLessThanOrEqual(0)

  const antes = await mailIds()
  await page.getByRole('button', { name: 'Crear cuenta' }).tap()
  await expect(page.getByText('Revisa tu correo')).toBeVisible()

  const correo = await waitForMail(EMAIL, antes)
  expect(correo.subject).toBe('Confirma tu correo de Rifas')
  const enlace = correo.links.find(
    (link) => link.includes('/auth/confirm') && link.includes('type=signup'),
  )
  expect(enlace, 'el correo trae el enlace de confirmación').toBeTruthy()

  // La bienvenida pasa lo elegido a la cuenta y vuelve a «Tu cuenta», ya activada (D-279).
  await page.goto(enlace!)
  await page.waitForURL(/\/comprador\/carritos\/[0-9a-f-]{36}\?cuenta=activada/, {
    timeout: 30_000,
  })
  await expect(page.getByRole('heading', { name: '¡Cuenta activada!' })).toBeVisible()
  await expect(page.getByText('Tu reserva comenzará al continuar.')).toBeVisible()
  await expect(page.locator('[data-checkout-summary]')).toContainText('2 boletas')
  await page.getByText('Ver números seleccionados').tap()
  await expect(page.getByText(BOLETAS[1].weekly, { exact: true })).toBeVisible()

  // D-272: continuar al pago inicia la compra —reserva todo o nada— y lleva a pagar.
  await page.getByRole('button', { name: 'Continuar al pago' }).tap()
  await page.waitForURL(/\/comprador\/solicitudes\/[0-9a-f-]{36}\/pago/)
  await expect(page.getByRole('heading', { level: 1, name: 'Realiza tu pago' })).toBeVisible()
  await expect(
    page.getByText('Tu compra quedó guardada y tus boletas están reservadas.'),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Tengo una pregunta' })).toBeVisible()
  expect(await desborde(page)).toBeLessThanOrEqual(0)
  requestId = new URL(page.url()).pathname.split('/').at(-2)!

  // Reservadas: el catálogo ya no las publica (BR-Y12).
  await page.goto(`/catalogo/${SLUG}?q=${DIARIO}`)
  await expect(
    page.getByRole('button', { name: `Agregar al carrito la boleta ${etiqueta(BOLETAS[0])}` }),
  ).toHaveCount(0)
})

test('el vendedor la ve en «Carritos» y la atiende: una pagada y otra devuelta', async ({
  page,
}) => {
  expect(requestId, 'la prueba anterior envió la solicitud').toBeTruthy()
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto('/seller/carritos')
  await page.getByRole('link', { name: new RegExp(`^Abrir la compra de ${NOMBRE}, `) }).tap()
  await page.waitForURL(`**/seller/carritos/${requestId}`)
  // P02.1 (D-277): el cliente, una sola vez y arriba; se resuelve solo y es nuevo.
  const cliente = page.locator('[data-customer-context]')
  await expect(cliente.getByText(NOMBRE, { exact: true })).toBeVisible()
  await expect(cliente).toContainText('Se agregará a tus clientes')
  await page.getByRole('button', { name: 'Marcar todas como pagadas' }).tap()
  const segunda = page.getByRole('article', { name: `Boleta ${etiqueta(BOLETAS[1])}` })
  await segunda.getByRole('button', { name: /^Opciones de la boleta/ }).tap()
  await page
    .getByRole('dialog', { name: 'Opciones de la boleta' })
    .getByRole('button', { name: /^Devolver al catálogo/ })
    .tap()
  expect(await desborde(page)).toBeLessThanOrEqual(0)

  await page
    .locator('[data-mobile-review-bar]')
    .getByRole('button', { name: 'Revisar y confirmar' })
    .tap()
  const resumen = page.getByRole('dialog', { name: 'Revisa la venta' })
  await expect(resumen.getByRole('heading', { name: 'Vuelven a tu catálogo' })).toBeVisible()
  await expect(resumen.locator('[data-result-row]')).toHaveCount(2)
  // La insignia de la boleta, no la línea de recuentos («1 pagada · 1 vuelve al catálogo»).
  await expect(resumen.getByText('Pagada', { exact: true })).toBeVisible()
  await expect(resumen.locator('[data-review-counts]')).toHaveText(
    '1 pagada · 1 vuelve al catálogo',
  )
  await resumen.getByRole('button', { name: 'Confirmar venta' }).tap()

  // La venta confirmada dice lo que guardó la base.
  const guardado = page.locator('[data-task-success]')
  await expect(page.getByRole('heading', { level: 1, name: '¡Venta confirmada!' })).toBeVisible()
  await expect(guardado).toContainText(`1 boleta asignada a ${NOMBRE}.`)
  await expect(guardado).toContainText('Además, 1 boleta volvió a tu catálogo.')
  await expect(guardado).toContainText(`Agregamos a ${NOMBRE} a tus clientes.`)
  await page.reload()
  await expect(page.locator('[data-purchase-time-panel]')).toContainText('Compra confirmada')

  // La devuelta vuelve a publicarse; la vendida, no.
  await page.goto(`/catalogo/${SLUG}?q=${DIARIO}`)
  await expect(
    page.getByRole('button', { name: `Agregar al carrito la boleta ${etiqueta(BOLETAS[1])}` }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: `Agregar al carrito la boleta ${etiqueta(BOLETAS[0])}` }),
  ).toHaveCount(0)
})

test('el comprador ingresa con su celular y ve su boleta pagada', async ({ page }) => {
  await page.goto('/comprador/ingresar')
  await page.getByLabel('Correo o celular').fill(CELULAR)
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Ingresar' }).tap()
  await page.waitForURL('**/comprador/boletas')

  const tarjeta = page.getByRole('link', {
    name: new RegExp(`Ver la boleta ${etiqueta(BOLETAS[0])}`),
  })
  await expect(tarjeta).toBeVisible()
  await expect(page.getByText('Pagada', { exact: true })).toBeVisible()
  // La devuelta nunca fue suya: no aparece.
  await expect(page.getByText(etiqueta(BOLETAS[1]), { exact: true })).toHaveCount(0)
  expect(await desborde(page)).toBeLessThanOrEqual(0)
})
