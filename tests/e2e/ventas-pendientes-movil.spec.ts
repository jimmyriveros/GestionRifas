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

test('el editor de pago se usa con el dedo: controles de 44 px, menú de la boleta y resumen', async ({
  page,
}) => {
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${declarada}`)
  await expect(page.getByRole('button', { name: 'Confirmar venta' })).toBeEnabled()
  expect(await desborde(page)).toBeLessThanOrEqual(0)

  const controles = [
    page.getByRole('button', { name: 'Marcar todas como pagadas' }),
    page.getByRole('button', { name: 'Distribuir' }),
    page.getByLabel('Monto total recibido'),
    page.getByRole('button', { name: /^Más opciones de la boleta/ }).first(),
    page.getByRole('button', { name: 'Confirmar venta' }),
    page.getByRole('button', { name: 'Opciones de la compra' }),
  ]
  for (const control of controles) {
    const caja = (await control.boundingBox())!
    expect(
      caja.height,
      await control.evaluate((el) => el.textContent ?? el.id),
    ).toBeGreaterThanOrEqual(44)
  }

  // Una boleta se deja pendiente desde su menú, con el dedo.
  await page
    .getByRole('button', { name: /^Más opciones de la boleta/ })
    .first()
    .tap()
  await page.getByRole('menuitemradio', { name: 'Dejar pendiente' }).tap()
  await expect(page.getByText('Queda pendiente: no entra en esta venta.')).toBeVisible()

  await page.getByRole('button', { name: 'Marcar todas como pagadas' }).tap()
  await page.getByRole('button', { name: 'Confirmar venta' }).tap()
  const resumen = page.getByRole('dialog', { name: 'Revisa antes de confirmar' })
  await expect(resumen).toContainText('1 boleta pagada')
  await expect(resumen).toContainText('1 boleta queda pendiente')
  // El resumen cabe y su botón de guardar se alcanza.
  await resumen.getByRole('button', { name: 'Confirmar y guardar' }).scrollIntoViewIfNeeded()
  await expect(resumen.getByRole('button', { name: 'Confirmar y guardar' })).toBeInViewport()
  await resumen.getByRole('button', { name: 'Volver', exact: true }).tap()
})
