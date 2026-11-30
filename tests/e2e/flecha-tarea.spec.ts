import { expect, test } from '@playwright/test'

import { ACCOUNTS, loginAs } from './fixtures'
import { medirFlechaDeTarea } from './flecha-tarea-helpers'
import {
  conDb,
  crearSolicitud,
  limpiarPago,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * La flecha de volver de las tareas del vendedor (V2-P-16, D-278; BR-X09):
 * junto al título, sin enlace de texto encima, con su nombre y su globo, y con
 * el destino de CONTEXTO. Con algo escrito pregunta antes de salir.
 *
 * Las otras dos tareas lo comprueban en sus suites: «Registrar abono» en
 * `payments.spec.ts` (boleta, cliente y «Mis pagos») y compartir en
 * `compartir-afiche.spec.ts` (vuelve a la venta confirmada sin navegar).
 */

test.describe.configure({ mode: 'serial' })

let ctx: PagoContext
/** La compra de la primera prueba; la segunda la abre por su dirección. */
let solicitud: string

test.beforeAll(async () => {
  ctx = await prepararPago(3)
})

test.afterAll(async () => {
  await limpiarPago(ctx)
})

async function pagos(): Promise<string> {
  return conDb(async (db) => {
    const { rows } = await db.query<{ n: string }>(
      "select (select count(*) from payments) || '/' || (select count(*) from payment_allocations) n",
    )
    return rows[0]!.n
  })
}

test('desde Ventas pendientes: la flecha junto al título vuelve a la lista, sin enlace de texto encima', async ({
  page,
}) => {
  const id = await crearSolicitud(ctx.ana.email, [ctx.diarios[0]!])
  solicitud = id
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto('/seller/carritos')
  await page.locator(`a[href="/seller/carritos/${id}"]`).first().click()
  await expect(page).toHaveURL(new RegExp(`/seller/carritos/${id}$`))
  await expect(page.getByRole('heading', { level: 1, name: 'Confirmar venta' })).toBeVisible()

  await medirFlechaDeTarea(page, 'Volver a Ventas pendientes')
  // Una sola forma de volver: ni el enlace «← Ventas pendientes» del HTML ni otra flecha.
  const main = page.getByRole('main')
  await expect(main.getByRole('link', { name: 'Ventas pendientes', exact: true })).toHaveCount(0)
  await expect(main.getByRole('button', { name: 'Ventas pendientes', exact: true })).toHaveCount(0)
  await expect(main.getByRole('button', { name: /^Volver/ })).toHaveCount(1)

  // La pantalla anterior ES el destino: vuelve con el historial.
  await main.getByRole('button', { name: 'Volver a Ventas pendientes' }).click()
  await expect(page).toHaveURL(/\/seller\/carritos$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Ventas pendientes' })).toBeVisible()
})

test('abierta por su dirección y con algo escrito: pregunta, conserva lo escrito y, al salir, va a Ventas pendientes sin guardar', async ({
  page,
}) => {
  const id = solicitud
  const antes = await pagos()
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)
  const campo = page.getByLabel(
    new RegExp(`^Dinero recibido por esta boleta \\(boleta ${ctx.diarios[0]} /`),
  )
  await campo.fill('50000')

  const flecha = page.getByRole('main').getByRole('button', { name: 'Volver a Ventas pendientes' })
  await flecha.click()
  const aviso = page.getByRole('alertdialog', { name: 'Salir sin confirmar la venta' })
  await expect(aviso).toContainText('Lo que escribiste todavía no se ha guardado.')
  await aviso.getByRole('button', { name: 'Seguir editando' }).click()
  await expect(aviso).toHaveCount(0)
  await expect(page).toHaveURL(new RegExp(`/seller/carritos/${id}$`))
  // Al salir del campo la cifra se escribe con su punto de miles: sigue siendo lo escrito.
  await expect(campo).toHaveValue('50.000')

  await flecha.click()
  await page
    .getByRole('alertdialog', { name: 'Salir sin confirmar la venta' })
    .getByRole('button', { name: 'Salir sin guardar' })
    .click()
  // Sin pantalla anterior real en esta pestaña: va al destino de contexto.
  await expect(page).toHaveURL(/\/seller\/carritos$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Ventas pendientes' })).toBeVisible()
  expect(await pagos()).toBe(antes)
})

test('sin nada escrito no pregunta; desde «Mis pagos», «Registrar abono» vuelve a «Mis pagos»', async ({
  page,
}) => {
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto('/seller/payments')
  await page.getByRole('link', { name: 'Registrar abono' }).first().click()
  await expect(page).toHaveURL(/\/seller\/payments\/new\?from=payments$/)

  await medirFlechaDeTarea(page, 'Volver a Mis pagos')
  await page.getByRole('main').getByRole('button', { name: 'Volver a Mis pagos' }).click()
  await expect(page.getByRole('alertdialog')).toHaveCount(0)
  await expect(page).toHaveURL(/\/seller\/payments$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Mis pagos' })).toBeVisible()
})
