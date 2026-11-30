import { expect, test, type Browser, type Page } from '@playwright/test'

import { BUYER_CONSENT_VERSIONS } from '../../src/features/buyers/rules'
import {
  EMAIL_DOMAIN,
  ONE_NUMBER_PRICE,
  PASSWORD,
  money,
  mountCartCatalogs,
  requestsAndReservations,
  seedLocalCart,
  unmountCartCatalogs,
  type CartFixture,
} from './carrito-anonimo-helpers'
import { DB_URL, serviceClient } from './db-setup'
import { mailIds, waitForMail } from './mailpit'
import { Client as PgClient } from 'pg'

/**
 * Lo que I-231 dejó sin prueba de navegador en P02.1 Final Refinement V2.2 (D-279):
 *
 *   · la activación de la cuenta en OTRA PESTAÑA del mismo navegador: al volver a
 *     la pestaña del checkout, sigue sola a «¡Cuenta activada!»;
 *   · la activación en OTRO NAVEGADOR, con el enlace real del correo: la selección
 *     se recupera de la cuenta —se guardó al registrarse— y solo para esa cuenta;
 *   · el cambio de precio antes de reservar: no se reserva, se enseña el total
 *     nuevo y hace falta pulsar otra vez;
 *   · la sesión vencida antes de reservar: «Tu cuenta» del checkout, ingresar y
 *     volver a la selección, sin reservar nada;
 *   · la sesión vencida DESPUÉS de reservar: ingresar otra vez lleva a la misma
 *     compra, sin crear otra ni mover su plazo.
 *
 * Ninguna declara pagos. Todo lo creado se borra con `unmountCartCatalogs`.
 */
test.describe.configure({ mode: 'serial' })

let fx: CartFixture
const sufijo = Date.now().toString(36)
const email = (tag: string) => `${tag}-${sufijo}${EMAIL_DOMAIN}`
const celular = () => `310${String(Math.floor(Math.random() * 1e7)).padStart(7, '0')}`

async function withDb<T>(fn: (db: PgClient) => Promise<T>): Promise<T> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    return await fn(db)
  } finally {
    await db.end()
  }
}

/** Una cuenta de comprador ya confirmada, como la crearía el registro. */
async function crearComprador(correo: string, nombre: string) {
  const svc = serviceClient()
  const created = await svc.auth.admin.createUser({
    email: correo,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { rifas_account: 'buyer', full_name: nombre },
  })
  if (created.error || !created.data.user) throw created.error
  const registered = await svc.rpc('buyer_register_account', {
    p_auth_user_id: created.data.user.id,
    p_full_name: nombre,
    p_phone: `+57${celular()}`,
    p_phone_country: 'CO',
    p_terms_version: BUYER_CONSENT_VERSIONS.terms,
    p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    p_marketing: false,
  })
  if (registered.error) throw registered.error
}

async function ingresar(page: Page, correo: string) {
  await page.goto('/comprador/ingresar')
  await page.getByLabel('Correo o celular').fill(correo)
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Ingresar' }).click()
  await page.waitForURL('**/comprador/boletas**')
}

/** Desde «Tu cuenta» del checkout: crear la cuenta y quedar en «Revisa tu correo». */
async function registrarEnElCheckout(page: Page, correo: string, nombre: string) {
  await page.goto(`/catalogo/${fx.slug}/carrito/cuenta`)
  await page.getByRole('button', { name: /^Crear una cuenta/ }).click()
  await page.getByLabel('Nombres').fill(nombre)
  await page.getByLabel('Correo', { exact: true }).fill(correo)
  await page.getByLabel('Celular', { exact: true }).fill(celular())
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByLabel('Confirma la contraseña', { exact: true }).fill(PASSWORD)
  await page
    .getByRole('checkbox', { name: 'Acepto los términos de las compras por catálogo' })
    .click()
  await page
    .getByRole('checkbox', {
      name: 'Autorizo el tratamiento de mis datos para gestionar mis solicitudes y compras',
    })
    .click()
  const antes = await mailIds()
  await page.locator('form').getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page.locator('[data-checkout-auth="sent"]')).toBeVisible()
  const correoRecibido = await waitForMail(correo, antes)
  const enlace = correoRecibido.links.find(
    (link) => link.includes('/auth/confirm') && link.includes('type=signup'),
  )
  expect(enlace, 'el correo trae el enlace de activación').toBeTruthy()
  return enlace!
}

/** La selección guardada en la cuenta: con sesión, el catálogo la pasa a la cuenta y la abre. */
async function abrirSeleccionConSesion(
  page: Page,
  slug: string,
  items: { daily: string; weekly: string | null }[],
) {
  await seedLocalCart(page, slug, items)
  await page.goto(`/catalogo/${slug}/carrito`)
  await page.waitForURL(/\/comprador\/carritos\/[0-9a-f-]{36}$/, { timeout: 30_000 })
  await expect(page.getByRole('heading', { level: 1, name: 'Tu selección' })).toBeVisible()
  return page.url()
}

async function nuevoNavegador(browser: Browser) {
  const context = await browser.newContext()
  return { context, page: await context.newPage() }
}

test.beforeAll(async () => {
  fx = await mountCartCatalogs(`v22${sufijo}`)
})

test.afterAll(async () => {
  if (fx) await unmountCartCatalogs(fx)
})

test('activación en otra pestaña: al volver, el checkout sigue solo a «¡Cuenta activada!», sin reservar', async ({
  page,
}) => {
  const correo = email('pestana')
  await seedLocalCart(page, fx.slug, [
    { daily: fx.daily, weekly: fx.weeklies[0]! },
    { daily: fx.daily, weekly: fx.weeklies[1]! },
  ])
  const enlace = await registrarEnElCheckout(page, correo, 'Paula Pestaña E2E')

  // El enlace se abre en OTRA pestaña del mismo navegador: comparte la sesión.
  const otra = await page.context().newPage()
  await otra.goto(enlace)
  await otra.waitForURL(/\/comprador\/carritos\/[0-9a-f-]{36}\?cuenta=activada/, {
    timeout: 30_000,
  })

  // Volver a la pestaña del checkout: una sola comprobación, y sigue sola.
  await page.bringToFront()
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await page.waitForURL(/\/comprador\/carritos\/[0-9a-f-]{36}\?cuenta=activada/, {
    timeout: 30_000,
  })
  await expect(page.getByRole('heading', { name: '¡Cuenta activada!' })).toBeVisible()
  await expect(page.locator('[data-checkout-summary]')).toContainText('2 boletas')
  expect(await requestsAndReservations(correo)).toEqual({ requests: 0, holds: 0 })
  await otra.close()
})

test('activación en otro navegador: la selección sale de la cuenta, y otra cuenta no puede abrirla', async ({
  page,
  browser,
}) => {
  const correo = email('navegador')
  await seedLocalCart(page, fx.slug, [
    { daily: fx.daily, weekly: fx.weeklies[2]! },
    { daily: fx.daily, weekly: fx.weeklies[3]! },
  ])
  const enlace = await registrarEnElCheckout(page, correo, 'Nora Navegador E2E')

  // Otro navegador: sin la selección del primero en su almacenamiento ni la vuelta guardada.
  const otro = await nuevoNavegador(browser)
  await otro.page.goto(enlace)
  await otro.page.waitForURL(/\/comprador\/carritos\/[0-9a-f-]{36}\?cuenta=activada/, {
    timeout: 30_000,
  })
  await expect(otro.page.getByRole('heading', { name: '¡Cuenta activada!' })).toBeVisible()
  await otro.page.getByText('Ver números seleccionados').click()
  for (const weekly of [fx.weeklies[2]!, fx.weeklies[3]!]) {
    await expect(
      otro.page.getByRole('listitem', { name: `Boleta ${fx.daily} / ${weekly}` }),
    ).toBeVisible()
  }
  expect(
    await otro.page.evaluate(() =>
      Object.keys(localStorage).filter((key) => key.startsWith('rifas:carrito:')),
    ),
  ).toEqual([])
  const seleccion = new URL(otro.page.url()).pathname
  expect(await requestsAndReservations(correo)).toEqual({ requests: 0, holds: 0 })

  // La misma selección, abierta por OTRA cuenta de comprador: no existe para ella.
  const ajena = email('ajena')
  await crearComprador(ajena, 'Ana Ajena E2E')
  const tercero = await nuevoNavegador(browser)
  await ingresar(tercero.page, ajena)
  // «No encontrada» —con 200: el layout del portal ya salió cuando la página
  // responde `notFound`—, sin un solo dato de la selección ajena.
  await tercero.page.goto(seleccion)
  await expect(tercero.page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible()
  await expect(tercero.page.getByText(fx.weeklies[2]!, { exact: true })).toHaveCount(0)
  await expect(tercero.page.getByText('¡Cuenta activada!')).toHaveCount(0)
  await tercero.page.goto('/comprador/carritos')
  await expect(tercero.page.getByText(fx.raffleName)).toHaveCount(0)

  await otro.context.close()
  await tercero.context.close()
})

test('cambio de precio antes de reservar: no reserva, enseña el total nuevo y pide continuar otra vez', async ({
  page,
}) => {
  const correo = email('precio')
  await crearComprador(correo, 'Pablo Precio E2E')
  await ingresar(page, correo)
  await abrirSeleccionConSesion(page, fx.oneSlug, [
    { daily: '007', weekly: null },
    { daily: '101', weekly: null },
  ])
  const resumen = page.locator('[data-checkout-summary]')
  await expect(resumen.locator('[data-checkout-total]')).toContainText(money(2 * ONE_NUMBER_PRICE))

  const nuevo = ONE_NUMBER_PRICE + 5_000
  await withDb((db) =>
    db.query('update raffles set ticket_price = $1 where id = $2', [nuevo, fx.oneRaffleId]),
  )
  try {
    await page.getByRole('button', { name: 'Continuar al pago' }).click()
    await expect(
      page.getByText('Cambió el precio de las boletas de esta rifa.', { exact: false }),
    ).toBeVisible()
    await expect(resumen.locator('[data-checkout-total]')).toContainText(money(2 * nuevo))
    expect(await requestsAndReservations(correo)).toEqual({ requests: 0, holds: 0 })

    // Con el total nuevo a la vista, una acción explícita más reserva.
    await page.getByRole('button', { name: 'Continuar al pago' }).click()
    await page.waitForURL(/\/comprador\/solicitudes\/[0-9a-f-]{36}\/pago/, { timeout: 30_000 })
    await expect(page.locator('[data-checkout-total]')).toContainText(money(2 * nuevo))
    expect(await requestsAndReservations(correo)).toEqual({ requests: 1, holds: 2 })
  } finally {
    await withDb((db) =>
      db.query('update raffles set ticket_price = $1 where id = $2', [
        ONE_NUMBER_PRICE,
        fx.oneRaffleId,
      ]),
    )
  }
})

test('sesión vencida antes de reservar: «Tu cuenta» del checkout, ingresar y volver a la selección, sin reservar', async ({
  page,
}) => {
  const correo = email('vencida')
  await crearComprador(correo, 'Vera Vencida E2E')
  await ingresar(page, correo)
  const seleccion = await abrirSeleccionConSesion(page, fx.slug, [
    { daily: fx.daily, weekly: fx.weeklies[4]! },
  ])

  // La sesión se pierde con la pantalla abierta.
  await page.context().clearCookies()
  await page.getByRole('button', { name: 'Continuar al pago' }).click()

  await page.waitForURL('**/comprador/ingresar?next=**', { timeout: 30_000 })
  const steps = page.getByRole('navigation', { name: 'Pasos de tu compra' })
  await expect(steps.locator('[aria-current="step"]')).toContainText('Tu cuenta')
  await expect(
    page.getByText('Tu sesión terminó. Inicia sesión otra vez para continuar', { exact: false }),
  ).toBeVisible()
  expect(await requestsAndReservations(correo)).toEqual({ requests: 0, holds: 0 })

  await page.getByLabel('Correo o celular').fill(correo)
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.locator('form').getByRole('button', { name: 'Iniciar sesión' }).click()
  // De vuelta a «Tu cuenta», ya satisfecho, con la misma selección (D-279).
  await page.waitForURL(new RegExp(`${new URL(seleccion).pathname}\\?cuenta=lista`), {
    timeout: 30_000,
  })
  await expect(page.getByRole('heading', { name: '¡Tu cuenta está lista!' })).toBeVisible()
  await page.getByText('Ver números seleccionados').click()
  await expect(
    page.getByRole('listitem', { name: `Boleta ${fx.daily} / ${fx.weeklies[4]}` }),
  ).toBeVisible()
  expect(await requestsAndReservations(correo)).toEqual({ requests: 0, holds: 0 })
})

test('sesión vencida después de reservar: ingresar lleva a la misma compra, sin otra ni plazo nuevo', async ({
  page,
}) => {
  const correo = email('reservada')
  await crearComprador(correo, 'Rita Reservada E2E')
  await ingresar(page, correo)
  await abrirSeleccionConSesion(page, fx.slug, [{ daily: fx.daily, weekly: fx.weeklies[5]! }])
  await page.getByRole('button', { name: 'Continuar al pago' }).click()
  await page.waitForURL(/\/comprador\/solicitudes\/[0-9a-f-]{36}\/pago/, { timeout: 30_000 })
  const compra = new URL(page.url()).pathname.split('/').at(-2)!
  const plazo = () =>
    withDb(async (db) => {
      const { rows } = await db.query<{ expires_at: string }>(
        'select expires_at::text from buyer_requests where id = $1',
        [compra],
      )
      return rows[0]!.expires_at
    })
  const antes = await plazo()

  await page.context().clearCookies()
  await page.reload()
  await page.waitForURL('**/comprador/ingresar?next=**', { timeout: 30_000 })
  await page.getByLabel('Correo o celular').fill(correo)
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Ingresar' }).click()
  // La misma compra (la vuelta conserva su consulta, `?enviada=1`).
  await page.waitForURL(new RegExp(`/comprador/solicitudes/${compra}/pago`), { timeout: 30_000 })
  await expect(page.getByRole('heading', { level: 1, name: 'Realiza tu pago' })).toBeVisible()

  expect(await requestsAndReservations(correo)).toEqual({ requests: 1, holds: 1 })
  expect(await plazo()).toBe(antes)
})
