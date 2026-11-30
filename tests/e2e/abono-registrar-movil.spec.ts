import { expect, test, type Page } from '@playwright/test'

import {
  createAssignedTicket,
  createClientFor,
  loadSeedRefs,
  raffleTicketPrice,
  ticketBalance,
  type SeedRefs,
} from './db-setup'
import { ACCOUNTS, loginAs, randomTicketNumbers, unique } from './fixtures'
import { formatCOP } from '../../src/lib/money'

/**
 * «Registrar abono» en un teléfono, con el editor de P02.1 (D-277; antes D-138).
 *
 * Corre solo en el proyecto `movil` (Pixel 7). Comprueba lo que la pantalla
 * promete en el teléfono:
 *
 *   1. El título es solo «Registrar abono»; el cliente se lee UNA vez debajo,
 *      con «Cambiar de cliente».
 *   2. Cada boleta es una Ticket Card con su precio de venta, su historia y su
 *      campo; los controles miden 44 px.
 *   3. No hay scroll horizontal, ni con un nombre largo ni a 320 px.
 *   4. La barra inferior compacta lleva el total y «Revisar abono», va encima de
 *      la navegación y deja de flotar con un campo enfocado.
 *   5. Un valor de más se dice junto a su campo y no se recorta.
 *
 * La lógica de dinero se prueba en `payments.spec.ts` y en `payment-editor.test.ts`.
 */

let PRICE: number
let refs: SeedRefs

test.beforeAll(async () => {
  refs = await loadSeedRefs()
  PRICE = await raffleTicketPrice(refs)
})

function desborde(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
}

async function clienteConBoletas(nombre: string, cuantas = 1) {
  const cliente = await createClientFor(refs, nombre)
  const boletas = []
  for (let i = 0; i < cuantas; i += 1) {
    const numbers = randomTicketNumbers()
    const ticket = await createAssignedTicket(refs, {
      dailyNumber: numbers.daily,
      weeklyNumber: numbers.weekly,
      clientId: cliente.id,
      salePrice: PRICE,
    })
    boletas.push({ ticket, numbers })
  }
  return { cliente, boletas }
}

test.describe('Registrar abono en el teléfono', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
  })

  test('el cliente se lee una vez debajo del título y Cambiar no se sale', async ({ page }) => {
    const nombre = unique('Ancheta')
    const { cliente } = await clienteConBoletas(nombre)

    await page.goto(`/seller/payments/new?clientId=${cliente.id}`)

    const titulo = page.getByRole('heading', { level: 1, name: 'Registrar abono', exact: true })
    await expect(titulo).toBeVisible()
    const contexto = page.locator('[data-customer-context]')
    await expect(contexto.getByText(nombre, { exact: true })).toBeVisible()
    await expect(page.getByText(nombre, { exact: true })).toHaveCount(1)

    const cambiar = page.getByRole('link', { name: 'Cambiar de cliente' })
    await expect(cambiar).toBeVisible()
    const cajaTitulo = (await titulo.boundingBox())!
    const cajaNombre = (await contexto.getByText(nombre, { exact: true }).boundingBox())!
    const cajaCambiar = (await cambiar.boundingBox())!
    expect(cajaNombre.y).toBeGreaterThan(cajaTitulo.y)
    expect(cajaCambiar.x + cajaCambiar.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1)
  })

  test('un nombre largo baja de línea sin provocar scroll', async ({ page }) => {
    const { cliente } = await clienteConBoletas(
      unique('María Fernanda del Socorro Restrepo Villalobos de la Hoz'),
    )
    await page.goto(`/seller/payments/new?clientId=${cliente.id}`)
    await expect(page.getByRole('link', { name: 'Cambiar de cliente' })).toBeVisible()
    expect(await desborde(page)).toBeLessThanOrEqual(2)
  })

  test('cada boleta es una Ticket Card con su precio, su historia y controles de 44 px', async ({
    page,
  }) => {
    const { cliente, boletas } = await clienteConBoletas(unique('Movil tarjetas abono'), 2)

    await page.goto(`/seller/payments/new?clientId=${cliente.id}`)
    await expect(page.getByRole('heading', { name: 'Boletas con saldo' })).toBeVisible()
    for (const { numbers } of boletas) {
      const tarjeta = page.getByRole('article', {
        name: `Boleta ${numbers.daily} / ${numbers.weekly}`,
      })
      await expect(tarjeta).toContainText('Precio de venta')
      await expect(tarjeta).toContainText(formatCOP(PRICE))
      await expect(tarjeta).toContainText('Abonado hasta hoy')
      await expect(tarjeta).toContainText('Saldo actual')
    }
    for (const control of [
      page.getByRole('button', { name: 'Pagar todos los saldos' }),
      page.getByRole('button', { name: 'Repartir un pago' }),
      page.getByRole('button', { name: /^Pagar el saldo de la boleta/ }).first(),
      page.getByRole('button', { name: /^Quitar la boleta/ }).first(),
      page.locator('[data-mobile-review-bar]').getByRole('button', { name: 'Revisar abono' }),
    ]) {
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
    expect(await desborde(page)).toBeLessThanOrEqual(2)
  })

  test('la barra inferior va encima de la navegación y deja de flotar con un campo enfocado', async ({
    page,
  }) => {
    const { cliente } = await clienteConBoletas(unique('Movil barra abono'), 3)
    await page.goto(`/seller/payments/new?clientId=${cliente.id}`)

    const barra = page.locator('[data-mobile-review-bar]')
    await expect(barra).toBeVisible()
    await expect(barra).toContainText('Total a registrar')
    const nav = page.getByRole('navigation', { name: 'Navegación principal' })
    const cajaBarra = (await barra.boundingBox())!
    const cajaNav = (await nav.boundingBox())!
    expect(cajaBarra.y + cajaBarra.height).toBeLessThanOrEqual(cajaNav.y + 1)

    // Con el teclado del teléfono abierto la barra no compite por el alto.
    const campo = page.getByLabel(/^¿Cuánto recibiste en este abono\? \(boleta/).last()
    await campo.tap()
    await expect(barra).toHaveCSS('position', 'static')
    await campo.fill(String(PRICE + 40_000))
    const error = page.getByText(`No puede pasar de ${formatCOP(PRICE)}, el saldo de la boleta.`)
    await expect(error).toBeVisible()
    await expect(error).toBeInViewport()
    // Lo escrito no se recorta solo, y no se puede revisar.
    await expect(campo).toHaveValue(String(PRICE + 40_000))
    await expect(barra.getByRole('button', { name: 'Revisar abono' })).toBeDisabled()
  })

  test('a 320 px no hay scroll horizontal y los números caben', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 })
    const { cliente, boletas } = await clienteConBoletas(unique('Movil 320 abono'))
    const { numbers } = boletas[0]!

    await page.goto(`/seller/payments/new?clientId=${cliente.id}`)
    const tarjeta = page.getByRole('article', {
      name: `Boleta ${numbers.daily} / ${numbers.weekly}`,
    })
    await expect(tarjeta.getByText(numbers.daily, { exact: true })).toBeVisible()
    await expect(tarjeta.getByText(numbers.weekly, { exact: true })).toBeVisible()
    await expect(page.getByLabel(/^¿Cuánto recibiste en este abono\? \(boleta/)).toBeVisible()
    expect(await desborde(page)).toBeLessThanOrEqual(2)
  })

  test('el saldo que quedará se ve en cada boleta, y se puede registrar desde la barra', async ({
    page,
  }) => {
    const { cliente, boletas } = await clienteConBoletas(unique('Movil preview abono'), 2)
    const [a, b] = boletas as [(typeof boletas)[number], (typeof boletas)[number]]

    await page.goto(`/seller/payments/new?clientId=${cliente.id}`)
    await page
      .getByLabel(
        `¿Cuánto recibiste en este abono? (boleta ${a.numbers.daily} / ${a.numbers.weekly})`,
      )
      .fill(String(PRICE))
    await page
      .getByLabel(
        `¿Cuánto recibiste en este abono? (boleta ${b.numbers.daily} / ${b.numbers.weekly})`,
      )
      .fill('40000')
    const tarjetaA = page.getByRole('article', {
      name: `Boleta ${a.numbers.daily} / ${a.numbers.weekly}`,
    })
    const tarjetaB = page.getByRole('article', {
      name: `Boleta ${b.numbers.daily} / ${b.numbers.weekly}`,
    })
    await expect(tarjetaA.getByText('Pagada')).toBeVisible()
    await expect(tarjetaB).toContainText(formatCOP(PRICE - 40_000))
    const barra = page.locator('[data-mobile-review-bar]')
    await expect(barra).toContainText(formatCOP(PRICE + 40_000))

    await barra.getByRole('button', { name: 'Revisar abono' }).tap()
    const dialogo = page.getByRole('dialog', { name: 'Revisa el abono' })
    await expect(dialogo.getByRole('button', { name: 'Registrar abono' })).toBeInViewport()
    await dialogo.getByRole('button', { name: 'Registrar abono' }).tap()
    await expect(page.getByRole('heading', { level: 1, name: '¡Abono registrado!' })).toBeVisible()

    expect((await ticketBalance(a.ticket.id)).paidAmount).toBe(PRICE)
    expect((await ticketBalance(b.ticket.id)).paidAmount).toBe(40_000)
  })
})
