import { expect, test } from '@playwright/test'

import { ACCOUNTS, loginAs } from './fixtures'
import { medirFlechaDeTarea } from './flecha-tarea-helpers'
import {
  crearSolicitud,
  limpiarPago,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * La flecha de las tareas en el teléfono (V2-P-16, D-278): con el título de 25 px
 * (22 a 320 px) sigue centrada en su primera línea, mide 44 px y no deja la
 * página más ancha que la pantalla.
 */

test.describe.configure({ mode: 'serial' })

let ctx: PagoContext

test.beforeAll(async () => {
  ctx = await prepararPago(2)
})

test.afterAll(async () => {
  await limpiarPago(ctx)
})

for (const ancho of [390, 320]) {
  test(`a ${ancho} px la flecha de «Confirmar venta» y la de «Registrar abono» van junto al título`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: ancho, height: 800 })
    const id = await crearSolicitud(ctx.ana.email, [ctx.diarios[ancho === 390 ? 0 : 1]!])
    await loginAs(page, ACCOUNTS.otherSeller)

    await page.goto(`/seller/carritos/${id}`)
    await expect(page.getByRole('heading', { level: 1, name: 'Confirmar venta' })).toBeVisible()
    await medirFlechaDeTarea(page, 'Volver a Ventas pendientes')

    await page.goto('/seller/payments/new?from=payments')
    await medirFlechaDeTarea(page, 'Volver a Mis pagos')
    const desborde = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(desborde).toBe(0)

    await page.getByRole('main').getByRole('button', { name: 'Volver a Mis pagos' }).tap()
    await expect(page).toHaveURL(/\/seller\/payments$/)
  })
}
