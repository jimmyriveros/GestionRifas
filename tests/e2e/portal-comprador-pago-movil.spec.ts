import { expect, test, type Page } from '@playwright/test'

import {
  CUENTAS,
  crearCuentas,
  crearSolicitud,
  desborde,
  ingresarComprador,
  limpiarPago,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * «Cómo pagar» en el teléfono (D-267): un móvil habitual (Pixel 7) y la pantalla
 * más estrecha que se admite, 320 px. Nada se sale a lo ancho, ningún dato de
 * pago se recorta —tampoco una llave de 64 caracteres— y cada botón mide al
 * menos 44 × 44 px. Lo demás está en `portal-comprador-pago.spec.ts`.
 *
 * Es una comprobación de la maqueta en un navegador emulado: no sustituye a un
 * teléfono real ni a un lector de pantalla.
 */
test.describe.configure({ mode: 'serial' })

let ctx: PagoContext
let requestId: string

test.beforeAll(async () => {
  ctx = await prepararPago(2)
  await crearCuentas(ctx)
  requestId = await crearSolicitud(ctx.ana.email, ctx.diarios)
})

test.afterAll(async () => {
  await limpiarPago(ctx)
})

async function revisarMaqueta(page: Page) {
  const bloque = page.locator('[data-payment-view="pay"]')
  await expect(bloque.getByRole('article')).toHaveCount(5)
  expect(await desborde(page)).toBeLessThanOrEqual(0)

  for (const [i, cuenta] of CUENTAS.entries()) {
    const tarjeta = bloque.getByRole('article').nth(i)
    // El dato entero, sin recortes: su texto es el que se copia y cabe en su caja.
    const dato = tarjeta.getByText(cuenta.value, { exact: true })
    await expect(dato).toBeVisible()
    const cabe = await dato.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)
    expect(cabe, cuenta.title).toBe(true)
    const boton = tarjeta.getByRole('button', { name: new RegExp(`^${cuenta.copy}`) })
    const caja = await boton.boundingBox()
    expect(caja!.height, `${cuenta.title}: alto`).toBeGreaterThanOrEqual(44)
    expect(caja!.width, `${cuenta.title}: ancho`).toBeGreaterThanOrEqual(44)
  }
  const whatsapp = page.locator('a[href^="https://wa.me/"]')
  const caja = await whatsapp.boundingBox()
  expect(caja!.height).toBeGreaterThanOrEqual(44)
}

test('en un teléfono habitual: todo cabe y se copia con un toque', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto(`/comprador/solicitudes/${requestId}`)
  await ingresarComprador(page, ctx.ana.email)
  await page.waitForURL(`**/comprador/solicitudes/${requestId}`)
  await revisarMaqueta(page)

  const nequi = page.locator('[data-payment-view="pay"]').getByRole('article').first()
  await nequi.getByRole('button', { name: /^Copiar celular/ }).tap()
  await expect(nequi.getByRole('status')).toHaveText('Celular copiado.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(CUENTAS[0]!.value)
})

test('a 320 px: sin desbordes, sin datos recortados y con botones de 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto(`/comprador/solicitudes/${requestId}`)
  await ingresarComprador(page, ctx.ana.email)
  await page.waitForURL(`**/comprador/solicitudes/${requestId}`)
  await revisarMaqueta(page)
})
