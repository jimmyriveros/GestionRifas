import { expect, test, type Page } from '@playwright/test'

import { BUYER_CONSENT_VERSIONS } from '../../src/features/buyers/rules'
import {
  EMAIL_DOMAIN,
  ONE_NUMBER_PRICE,
  PASSWORD,
  expectNoOverflow,
  money,
  mountCartCatalogs,
  requestsAndReservations,
  seedLocalCart,
  unmountCartCatalogs,
  type CartFixture,
} from './carrito-anonimo-helpers'
import { serviceClient } from './db-setup'
import { mailIds, waitForMail } from './mailpit'

/**
 * El carrito de quien todavía no ingresó (D-266), en pantalla ancha:
 *
 *   · qué eligió, cuánto cuesta, cómo sigue y cuándo empieza la reserva, con los
 *     números que define cada rifa —dos o uno, con sus ceros—;
 *   · «Quitar» actualiza cantidad y total al instante, «Deshacer» devuelve la
 *     misma boleta a su sitio, el foco no se pierde y todo se anuncia;
 *   · quitar la última deja el estado vacío, sin camino a una solicitud vacía;
 *   · con una lista larga el resumen sigue a la vista;
 *   · «Crear cuenta y continuar» e «Ingresar» abren los recorridos de siempre y
 *     vuelven al carrito de la cuenta con lo elegido, sin enviar ni reservar nada.
 *
 * La gemela del teléfono —barra inferior, 320 px, foco y tamaños— está en
 * `carrito-anonimo-movil.spec.ts`; el orden y los textos, en
 * `tests/unit/anonymous-cart.test.ts`.
 */
test.describe.configure({ mode: 'serial' })

let fx: CartFixture
const sufijo = Date.now().toString(36)

const label = (weekly: string) => `${fx.daily} / ${weekly}`
const removeButton = (page: Page, ticket: string) =>
  page.getByRole('button', { name: `Quitar la boleta ${ticket}`, exact: true })
const undoButton = (page: Page, ticket: string) =>
  page.getByRole('button', { name: `Deshacer (agregar otra vez la boleta ${ticket})`, exact: true })
const ticketRows = (page: Page) =>
  page.getByRole('region', { name: fx.raffleName }).getByRole('listitem')

async function addFromCatalog(page: Page, slug: string, tickets: string[], query: string) {
  await page.goto(`/catalogo/${slug}?q=${query}`)
  for (const ticket of tickets) {
    await page.getByRole('button', { name: `Agregar al carrito la boleta ${ticket}` }).click()
    await expect(
      page.getByRole('button', { name: `En tu carrito la boleta ${ticket}` }),
    ).toBeVisible()
  }
  await page.getByRole('link', { name: 'Ver carrito' }).click()
  await page.waitForURL(`**/catalogo/${slug}/carrito`)
}

test.beforeAll(async () => {
  fx = await mountCartCatalogs(`a${sufijo}`)
})

test.afterAll(async () => {
  if (fx) await unmountCartCatalogs(fx)
})

test('dos números: qué elegí, cuánto cuesta, cómo sigo y cuándo empieza la reserva', async ({
  page,
}) => {
  const [a, b] = [label(fx.weeklies[0]!), label(fx.weeklies[1]!)]
  await addFromCatalog(page, fx.slug, [a, b], fx.daily)

  // Un solo «Volver al catálogo» y los pasos, que orientan y no navegan.
  await expect(page.getByRole('link', { name: 'Volver al catálogo' })).toHaveCount(1)
  const steps = page.getByRole('navigation', { name: 'Pasos para enviar tu solicitud' })
  const stepItems = steps.getByRole('listitem')
  await expect(stepItems).toHaveCount(3)
  await expect(stepItems.nth(0)).toContainText('Paso 1 de 3: Carrito')
  await expect(stepItems.nth(1)).toContainText('Paso 2 de 3: Tu cuenta')
  await expect(stepItems.nth(2)).toContainText('Paso 3 de 3: Enviar solicitud')
  await expect(steps.locator('[aria-current="step"]')).toHaveCount(1)
  await expect(steps.locator('[aria-current="step"]')).toContainText('Carrito')
  await expect(steps.getByRole('link')).toHaveCount(0)

  await expect(page.getByRole('heading', { level: 1, name: 'Tu carrito' })).toBeVisible()
  await expect(page.getByText('Revisa tus números antes de continuar.')).toBeVisible()

  // La rifa real, su vendedor y cada boleta con los nombres de sus números.
  const selection = page.getByRole('region', { name: fx.raffleName })
  await expect(selection.getByText(`Vendedor · ${fx.sellerName}`)).toBeVisible()
  await expect(selection.getByText('2 boletas', { exact: true })).toBeVisible()
  const first = ticketRows(page).first()
  await expect(first).toContainText('Boleta 01')
  await expect(first.getByRole('term')).toHaveText(['Diario', 'Semanal'])
  await expect(first.getByRole('definition')).toHaveText([fx.daily, fx.weeklies[0]!])
  await expect(first).toContainText(money(fx.ticketPrice))
  await expect(page.getByRole('link', { name: 'Elegir más boletas' })).toHaveAttribute(
    'href',
    `/catalogo/${fx.slug}`,
  )

  // El resumen: cantidad × precio, total y COP.
  const summary = page.getByRole('region', { name: 'Resumen de tu selección' })
  await expect(summary.getByText(`2 boletas × ${money(fx.ticketPrice)}`)).toBeVisible()
  await expect(summary.getByText(money(fx.ticketPrice * 2)).first()).toBeVisible()
  await expect(summary.getByText('COP', { exact: true })).toBeVisible()

  // Cómo seguir: los recorridos de siempre, con la vuelta guardada.
  const next = encodeURIComponent(`/catalogo/${fx.slug}/carrito`)
  await expect(summary.getByRole('link', { name: 'Crear cuenta y continuar' })).toHaveAttribute(
    'href',
    `/comprador/registro?next=${next}`,
  )
  await expect(summary.getByText('Ya tengo cuenta')).toBeVisible()
  await expect(summary.getByRole('link', { name: 'Ingresar', exact: true })).toHaveAttribute(
    'href',
    `/comprador/ingresar?next=${next}`,
  )
  await expect(page.getByText('Aún no están reservadas')).toBeVisible()
  await expect(
    page.getByText('La reserva empieza al enviar tu solicitud.', { exact: false }),
  ).toBeVisible()
  await expect(page.getByText('Tu selección está guardada en este navegador.')).toBeVisible()
  // En pantalla ancha no hay barra inferior.
  await expect(page.getByText('Total · 2 boletas')).toHaveCount(0)
  await expectNoOverflow(page)
})

test('quitar, deshacer y el estado vacío, con el teclado y anunciado', async ({ page }) => {
  const [a, b] = [label(fx.weeklies[0]!), label(fx.weeklies[1]!)]
  await seedLocalCart(page, fx.slug, [
    { daily: fx.daily, weekly: fx.weeklies[0]! },
    { daily: fx.daily, weekly: fx.weeklies[1]! },
  ])
  await page.goto(`/catalogo/${fx.slug}/carrito`)
  const summary = page.getByRole('region', { name: 'Resumen de tu selección' })
  const status = page.locator('main [role="status"]')

  // Quitar con Enter: cantidad y total al instante, el foco en «Deshacer», en el mismo sitio.
  await removeButton(page, a).focus()
  await page.keyboard.press('Enter')
  await expect(undoButton(page, a)).toBeFocused()
  await expect(status).toHaveText(
    `Quitaste la boleta ${a}. Queda 1 boleta, ${money(fx.ticketPrice)} en total.`,
  )
  await expect(page.getByText('1 boleta', { exact: true })).toBeVisible()
  await expect(summary.getByText(`1 boleta × ${money(fx.ticketPrice)}`)).toBeVisible()
  await expect(ticketRows(page).first()).toContainText(`Quitaste la boleta ${a}.`)
  await expect(ticketRows(page).nth(1)).toContainText('Boleta 01')
  expect(
    await page.evaluate((slug) => localStorage.getItem(`rifas:carrito:${slug}`), fx.slug),
  ).not.toContain(`"${fx.weeklies[0]}"`)

  // Deshacer: la MISMA boleta vuelve a su sitio y el foco a su «Quitar».
  await page.keyboard.press('Enter')
  await expect(removeButton(page, a)).toBeFocused()
  await expect(status).toHaveText(
    `Volviste a agregar la boleta ${a}. Tienes 2 boletas, ${money(fx.ticketPrice * 2)} en total.`,
  )
  await expect(ticketRows(page).first().getByRole('definition')).toHaveText([
    fx.daily,
    fx.weeklies[0]!,
  ])
  expect(
    JSON.parse(
      (await page.evaluate((slug) => localStorage.getItem(`rifas:carrito:${slug}`), fx.slug))!,
    ),
  ).toEqual([
    { daily: fx.daily, weekly: fx.weeklies[0] },
    { daily: fx.daily, weekly: fx.weeklies[1] },
  ])

  // Quitar las dos: el vacío lleva al catálogo y no hay cómo seguir con nada.
  await removeButton(page, a).click()
  await removeButton(page, b).click()
  await expect(status).toHaveText(`Quitaste la boleta ${b}. Tu carrito quedó vacío.`)
  await expect(page.getByText('Tu carrito está vacío')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Elegir boletas' })).toHaveAttribute(
    'href',
    `/catalogo/${fx.slug}`,
  )
  await expect(page.getByRole('link', { name: 'Crear cuenta y continuar' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Ingresar', exact: true })).toHaveCount(0)
  await expect(undoButton(page, b)).toBeFocused()

  // Y desde el vacío también se deshace.
  await undoButton(page, b).click()
  await expect(page.getByText('1 boleta', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Crear cuenta y continuar' })).toBeVisible()
})

test('una rifa de un número: su nombre, sus ceros y su precio', async ({ page }) => {
  await addFromCatalog(page, fx.oneSlug, ['007', '101'], '')
  const row = page.getByRole('listitem').filter({ hasText: 'Boleta 01' })
  await expect(row.getByRole('term')).toHaveText(['Número'])
  await expect(row.getByRole('definition')).toHaveText(['007'])
  await expect(
    page.getByRole('button', { name: 'Quitar la boleta 007', exact: true }),
  ).toBeVisible()
  const summary = page.getByRole('region', { name: 'Resumen de tu selección' })
  await expect(summary.getByText(`2 boletas × ${money(ONE_NUMBER_PRICE)}`)).toBeVisible()
  await expect(summary.getByText(money(ONE_NUMBER_PRICE * 2)).first()).toBeVisible()
})

test('con una lista larga el resumen sigue a la vista, debajo del encabezado', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await seedLocalCart(
    page,
    fx.slug,
    fx.weeklies.map((weekly) => ({ daily: fx.daily, weekly })),
  )
  await page.goto(`/catalogo/${fx.slug}/carrito`)
  await expect(page.getByText('14 boletas', { exact: true })).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const cta = page.getByRole('link', { name: 'Crear cuenta y continuar' })
  await expect(cta).toBeInViewport()
  const box = (await cta.boundingBox())!
  const header = (await page.locator('header').first().boundingBox())!
  expect(box.y).toBeGreaterThanOrEqual(header.y + header.height)
  expect(box.y + box.height).toBeLessThanOrEqual(720)
})

test('«Crear cuenta y continuar» pide el correo y, al confirmarlo, vuelve al carrito de la cuenta sin enviar nada', async ({
  page,
}) => {
  const email = `registro-${sufijo}${EMAIL_DOMAIN}`
  const [a, b] = [label(fx.weeklies[2]!), label(fx.weeklies[3]!)]
  await addFromCatalog(page, fx.slug, [a, b], fx.daily)
  await page.getByRole('link', { name: 'Crear cuenta y continuar' }).click()
  await page.waitForURL('**/comprador/registro?next=**')

  await page.getByLabel('Nombres').fill('Carla Carrito E2E')
  await expect(page.getByLabel('Correo', { exact: true })).toHaveValue('')
  await page.getByLabel('Correo', { exact: true }).fill(email)
  await page.getByLabel('Celular', { exact: true }).fill('310 555 6611')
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
  const before = await mailIds()
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page.getByText('Revisa tu correo')).toBeVisible()
  expect(await requestsAndReservations(email)).toEqual({ requests: 0, holds: 0 })

  const mail = await waitForMail(email, before)
  const link = mail.links.find((l) => l.includes('/auth/confirm') && l.includes('type=signup'))
  expect(link, 'el correo trae el enlace de confirmación').toBeTruthy()
  await page.goto(link!)
  await page.waitForURL(/\/comprador\/carritos\/[0-9a-f-]{36}/, { timeout: 30_000 })
  await expect(page.getByText(a, { exact: true })).toBeVisible()
  await expect(page.getByText(b, { exact: true })).toBeVisible()
  // Está para enviarla, pero nadie la envió ni reservó nada.
  await expect(page.getByRole('button', { name: 'Enviar solicitud' })).toBeVisible()
  expect(await requestsAndReservations(email)).toEqual({ requests: 0, holds: 0 })
})

test('«Ingresar» con una cuenta existente vuelve al carrito de la cuenta con lo elegido, sin enviar nada', async ({
  page,
}) => {
  const email = `ingreso-${sufijo}${EMAIL_DOMAIN}`
  const svc = serviceClient()
  const created = await svc.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { rifas_account: 'buyer', full_name: 'Iván Ingreso E2E' },
  })
  if (created.error || !created.data.user) throw created.error
  const registered = await svc.rpc('buyer_register_account', {
    p_auth_user_id: created.data.user.id,
    p_full_name: 'Iván Ingreso E2E',
    p_phone: '+573105556622',
    p_phone_country: 'CO',
    p_terms_version: BUYER_CONSENT_VERSIONS.terms,
    p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    p_marketing: false,
  })
  if (registered.error) throw registered.error

  const ticket = label(fx.weeklies[4]!)
  await addFromCatalog(page, fx.slug, [ticket], fx.daily)
  await page.getByRole('link', { name: 'Ingresar', exact: true }).click()
  await page.waitForURL('**/comprador/ingresar?next=**')
  await page.getByLabel('Correo o celular').fill(email)
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Ingresar' }).click()
  await page.waitForURL(/\/comprador\/carritos\/[0-9a-f-]{36}/, { timeout: 30_000 })
  await expect(page.getByText(ticket, { exact: true })).toBeVisible()
  expect(await requestsAndReservations(email)).toEqual({ requests: 0, holds: 0 })
  // Lo elegido pasó a la cuenta y salió del navegador.
  expect(
    await page.evaluate((slug) => localStorage.getItem(`rifas:carrito:${slug}`), fx.slug),
  ).toBeNull()
})
