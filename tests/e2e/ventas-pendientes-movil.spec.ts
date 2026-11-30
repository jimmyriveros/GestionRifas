import { expect, test } from '@playwright/test'

import { signedInClient } from './db-setup'
import { ACCOUNTS, loginAs } from './fixtures'
import {
  crearSolicitud,
  desborde,
  limpiarPago,
  PASSWORD,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * P02 en el teléfono (D-275, BR-Y69): «Ventas» en la barra inferior con su
 * contador, y el editor de pago usable con el dedo.
 */
test.describe.configure({ mode: 'serial' })

let ctx: PagoContext
let declarada: string

test.beforeAll(async () => {
  ctx = await prepararPago(3)
  declarada = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(0, 2))
  const ana = await signedInClient(ctx.ana.email, PASSWORD)
  const { data } = await ana.rpc('buyer_declare_payment', {
    p_request_id: declarada,
    p_report_key: crypto.randomUUID(),
  })
  if (data?.[0]?.outcome !== 'declared') throw new Error('No se declaró el pago')
  // Una que espera al comprador: NO cuenta para el contador.
  await crearSolicitud(ctx.ana.email, [ctx.diarios[2]!])
})

test.afterAll(async () => {
  await limpiarPago(ctx)
})

test('la barra inferior lleva «Ventas» con lo que hay por atender, y «Pagos» sigue en el menú', async ({
  page,
}) => {
  await loginAs(page, ACCOUNTS.otherSeller)
  const barra = page.getByRole('navigation', { name: 'Navegación principal' })
  await expect(barra.getByRole('link')).toHaveCount(4)
  const ventas = barra.getByRole('link', { name: /^Ventas/ })
  // Cuenta la del pago avisado; la que espera al comprador, no.
  await expect(ventas).toHaveAccessibleName(/1 por atender/)
  await expect(barra.getByRole('link', { name: 'Pagos', exact: true })).toHaveCount(0)

  await ventas.tap()
  await page.waitForURL('**/seller/carritos')
  await expect(
    page.getByRole('region', { name: 'Por confirmar' }).getByRole('listitem'),
  ).toHaveCount(1)
  await expect(
    page.getByRole('region', { name: 'Pendientes de pago' }).getByRole('listitem'),
  ).toHaveCount(1)
  expect(await desborde(page)).toBeLessThanOrEqual(0)

  await page.getByRole('button', { name: /Menú de usuario/ }).tap()
  await expect(page.getByRole('menuitem', { name: 'Mis pagos' })).toBeVisible()
})

test('el editor de pago se usa con el dedo: controles de 44 px, barra inferior y revisión', async ({
  page,
}) => {
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${declarada}`)
  const barra = page.locator('[data-mobile-review-bar]')
  await expect(barra.getByRole('button', { name: 'Revisar y confirmar' })).toBeEnabled()
  expect(await desborde(page)).toBeLessThanOrEqual(0)
  // En el teléfono la acción principal vive en la barra inferior, no en el resumen.
  await expect(
    page.locator('[data-transaction-summary]').getByRole('button', { name: 'Revisar y confirmar' }),
  ).toBeHidden()

  const controles = [
    page.getByRole('button', { name: 'Marcar todas como pagadas' }),
    page.getByRole('button', { name: 'Repartir un pago' }),
    page.getByRole('button', { name: /^Opciones de la boleta/ }).first(),
    page.getByRole('button', { name: /^Pago total de la boleta/ }).first(),
    barra.getByRole('button', { name: 'Revisar y confirmar' }),
    page.getByRole('button', { name: 'Opciones de la compra' }),
  ]
  for (const control of controles) {
    const caja = (await control.boundingBox())!
    expect(
      caja.height,
      await control.evaluate((el) => el.textContent ?? el.id),
    ).toBeGreaterThanOrEqual(44)
  }
  const campo = page.getByLabel(/^Dinero recibido por esta boleta \(boleta/).first()
  expect((await campo.locator('..').boundingBox())!.height).toBeGreaterThanOrEqual(44)

  // Con un campo enfocado la barra deja de flotar: no tapa el campo ni su error.
  await expect(barra).toHaveCSS('position', 'sticky')
  await campo.tap()
  await expect(barra).toHaveCSS('position', 'static')
  await campo.fill('12,5')
  await expect(page.getByText('Escribe el valor en pesos enteros, sin decimales.')).toBeInViewport()
  await campo.fill('0')

  // Una boleta se deja pendiente desde sus opciones, con el dedo.
  await page
    .getByRole('button', { name: /^Opciones de la boleta/ })
    .first()
    .tap()
  await page
    .getByRole('dialog', { name: 'Opciones de la boleta' })
    .getByRole('button', { name: /^Dejar pendiente/ })
    .tap()
  await expect(
    page.getByText('No se asignará ni se registrará dinero en esta operación.'),
  ).toBeVisible()

  await page
    .getByRole('button', { name: /^Pago total de la boleta/ })
    .last()
    .tap()
  await barra.getByRole('button', { name: 'Revisar y confirmar' }).tap()
  const resumen = page.getByRole('dialog', { name: 'Revisa la venta' })
  await expect(resumen.getByRole('heading', { name: 'Quedan pendientes' })).toBeVisible()
  await expect(resumen.locator('[data-result-row]')).toHaveCount(2)
  // La revisión cabe: la lista se desplaza y los botones se alcanzan sin salir de la pantalla.
  await expect(resumen.getByRole('button', { name: 'Confirmar venta' })).toBeInViewport()
  await expect(resumen.getByRole('button', { name: 'Volver a editar' })).toBeInViewport()
  await resumen.getByRole('button', { name: 'Volver a editar' }).tap()
  // Volver no pierde nada de lo escrito.
  await expect(
    page.getByText('No se asignará ni se registrará dinero en esta operación.'),
  ).toBeVisible()
})
