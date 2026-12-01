import { expect, test, type Page } from '@playwright/test'

import {
  expectNoOverflow,
  money,
  mountCartCatalogs,
  seedLocalCart,
  unmountCartCatalogs,
  type CartFixture,
} from './carrito-anonimo-helpers'

/**
 * El carrito de quien todavía no ingresó, en el teléfono (D-266):
 *
 *   · una columna, sin desbordar ni a 320 px;
 *   · con una lista larga, una barra inferior con el total y «Continuar» (D-279),
 *     que se va cuando el resumen ya está en pantalla —nunca las dos
 *     versiones a la vez— y que no tapa lo que recibe el foco;
 *   · los controles miden al menos 44 × 44 px.
 *
 * La de escritorio —contenido, quitar y deshacer, registro e ingreso— está en
 * `carrito-anonimo.spec.ts`.
 */
test.describe.configure({ mode: 'serial' })

let fx: CartFixture

const bar = (page: Page) => page.getByTestId('carrito-barra')
const summaryCta = (page: Page) =>
  page
    .getByRole('region', { name: 'Resumen de tu selección' })
    .getByRole('link', { name: 'Continuar', exact: true })

async function openLongCart(page: Page) {
  await seedLocalCart(
    page,
    fx.slug,
    fx.weeklies.map((weekly) => ({ daily: fx.daily, weekly })),
  )
  await page.goto(`/catalogo/${fx.slug}/carrito`)
  await expect(
    page.getByRole('region', { name: fx.raffleName }).getByText('14 boletas', { exact: true }),
  ).toBeVisible()
}

test.beforeAll(async () => {
  fx = await mountCartCatalogs(`m${Date.now().toString(36)}`)
})

test.afterAll(async () => {
  if (fx) await unmountCartCatalogs(fx)
})

test('lista larga: la barra lleva el total y el siguiente paso, y se va al llegar al resumen', async ({
  page,
}) => {
  await openLongCart(page)
  await expectNoOverflow(page)

  await expect(page.getByText('Total · 14 boletas')).toBeVisible()
  await expect(bar(page)).toContainText(money(fx.ticketPrice * 14))
  const barCta = bar(page).getByRole('link', { name: 'Continuar', exact: true })
  await expect(barCta).toHaveAttribute('href', `/catalogo/${fx.slug}/carrito/cuenta`)
  await expect(summaryCta(page)).not.toBeInViewport()

  // Al llegar al resumen, la barra se va: no compiten.
  await summaryCta(page).scrollIntoViewIfNeeded()
  await expect(summaryCta(page)).toBeInViewport()
  await expect(page.getByText('Total · 14 boletas')).toHaveCount(0)

  // Y vuelve al subir.
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.getByText('Total · 14 boletas')).toBeVisible()
})

test('a 320 px no desborda, la barra cabe entera y el texto no se recorta', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await openLongCart(page)
  await expectNoOverflow(page)
  const cta = bar(page).getByRole('link', { name: 'Continuar', exact: true })
  const box = (await cta.boundingBox())!
  expect(box.x + box.width).toBeLessThanOrEqual(320)
  expect(box.height).toBeGreaterThanOrEqual(44)
  // Entero, aunque baje a dos líneas: nada de puntos suspensivos.
  expect(await cta.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  // Los números y los precios se leen enteros.
  const row = page.getByRole('listitem', { name: /^Boleta 01/ })
  await expect(row.getByRole('definition')).toHaveText([fx.daily, fx.weeklies[0]!])
  for (const definition of await row.getByRole('definition').all()) {
    expect(await definition.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  }
})

test('con la barra puesta, lo que recibe el foco queda por encima de ella', async ({ page }) => {
  await openLongCart(page)
  await page.getByRole('link', { name: 'Volver al catálogo' }).focus()
  // Recorre con el teclado hasta la séptima boleta. Desde D-282 hay una parada
  // más antes de la lista: «Ayuda», junto al título del checkout.
  for (let index = 0; index < 8; index += 1) await page.keyboard.press('Tab')
  const focused = page.locator(':focus')
  await expect(focused).toHaveAccessibleName(`Quitar la boleta ${fx.daily} / ${fx.weeklies[6]}`)
  await expect(page.getByText('Total · 14 boletas')).toBeVisible()
  const focusBox = (await focused.boundingBox())!
  const barBox = (await bar(page).boundingBox())!
  expect(focusBox.y + focusBox.height).toBeLessThanOrEqual(barBox.y)
})

test('los controles miden al menos 44 × 44 px', async ({ page }) => {
  await openLongCart(page)
  const controls = [
    page.getByRole('link', { name: 'Volver al catálogo' }),
    page.getByRole('button', { name: `Quitar la boleta ${fx.daily} / ${fx.weeklies[0]}` }),
    page.getByRole('link', { name: 'Elegir más boletas' }),
    summaryCta(page),
  ]
  for (const control of controls) {
    const box = (await control.boundingBox())!
    const name = (await control.textContent()) ?? ''
    expect(box.height, name).toBeGreaterThanOrEqual(44)
    expect(box.width, name).toBeGreaterThanOrEqual(44)
  }
  // Quitar y deshacer también, con el dedo.
  await controls[1]!.tap()
  const undo = page.getByRole('button', {
    name: `Deshacer (agregar otra vez la boleta ${fx.daily} / ${fx.weeklies[0]})`,
  })
  const box = (await undo.boundingBox())!
  expect(box.height).toBeGreaterThanOrEqual(44)
  await undo.tap()
  await expect(
    page.getByRole('region', { name: fx.raffleName }).getByText('14 boletas', { exact: true }),
  ).toBeVisible()
})
