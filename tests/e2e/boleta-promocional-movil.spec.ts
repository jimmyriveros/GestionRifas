import { expect, test, type Page } from '@playwright/test'

import {
  purgePromoScenario,
  setupPromoScenario,
  type PromoScenario,
} from './boleta-promocional-helpers'
import { ACCOUNTS, loginAs, logout } from './fixtures'

/**
 * La boleta promocional en el teléfono (D-268): la gestión del Dueño y la
 * ficha del cliente del vendedor, a 320 px y al ancho del Pixel 7. Sin
 * desbordes horizontales y con dianas de 44 px.
 *
 * Es un navegador EMULADO: no sustituye a un teléfono físico.
 */

test.describe.configure({ mode: 'serial' })

let scenario: PromoScenario

test.beforeAll(async () => {
  scenario = await setupPromoScenario(`m${String(Date.now()).slice(-5)}`)
})

test.afterAll(async () => {
  await purgePromoScenario(scenario)
})

async function expectFits(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
}

async function expectTouchTargets(page: Page, names: (string | RegExp)[]) {
  for (const name of names) {
    const box = await page.getByRole('button', { name }).first().boundingBox()
    expect(box, String(name)).not.toBeNull()
    expect(box!.height, String(name)).toBeGreaterThanOrEqual(44)
  }
}

for (const width of [320, 412]) {
  test(`el Dueño configura la boleta a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 })
    await loginAs(page, ACCOUNTS.owner)
    await page.goto(`/owner/raffles/${scenario.raffleId}/promo`)
    await expectFits(page)

    const usar = page.getByRole('button', {
      name: /^Usar esta plantilla$|^Nueva desde la plantilla$/,
    })
    await usar.first().click()
    await page.waitForURL(/\/promo\/[0-9a-f-]{36}$/)
    await expect(
      page.getByRole('img', { name: /Vista previa de la boleta promocional/ }),
    ).toBeVisible({
      timeout: 60_000,
    })
    await expectFits(page)
    await expectTouchTargets(page, [
      'Guardar cambios',
      '1 boleta',
      '3 boletas',
      '5 boletas',
      'Descargar ejemplo',
      /^Subir imagen/,
    ])
    // La imagen se ve entera en el ancho del teléfono.
    const box = await page.getByRole('img', { name: /Vista previa/ }).boundingBox()
    expect(box!.width).toBeLessThanOrEqual(width)
    await logout(page)
  })
}

test('el vendedor ve la boleta de su cliente a 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 860 })
  // La versión en uso de la rifa de un número la dejó la preparación.
  await loginAs(page, ACCOUNTS.seller)
  await page.goto(`/seller/clients/${scenario.oneClientId}`)
  await page
    .getByRole('button', { name: `Preparar para compartir la boleta de ${scenario.oneRaffleName}` })
    .click()
  const image = page.getByRole('img', { name: /Boleta promocional de .* en Rifa Un Numero/ })
  await expect(image).toBeVisible({ timeout: 60_000 })
  await expectFits(page)
  await expectTouchTargets(page, ['Descargar imagen', 'Ocultar boleta promocional'])
  const box = await image.boundingBox()
  expect(box!.width).toBeLessThanOrEqual(320)
})
