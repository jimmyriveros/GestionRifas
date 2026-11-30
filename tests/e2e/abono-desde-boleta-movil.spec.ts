import { expect, test, type Page } from '@playwright/test'

import {
  createAssignedTicket,
  createClientFor,
  loadSeedRefs,
  raffleTicketPrice,
  ticketBalance,
  type SeedRefs,
} from './db-setup'
import { ACCOUNTS, expectToast, loginAs, randomTicketNumbers, unique } from './fixtures'
import { formatCOP } from '../../src/lib/money'

/**
 * El mismo flujo de D-133, en el viewport del telefono (Pixel 7).
 *
 * Escritorio vive en `payments.spec.ts`. Aqui se comprueba que la barra
 * inferior, el boton de 44 px y el gesto de atras no cambian el destino ni
 * dejan un ciclo formulario ↔ detalle.
 */

let PRICE: number
let refs: SeedRefs

test.beforeAll(async () => {
  refs = await loadSeedRefs()
  PRICE = await raffleTicketPrice(refs)
})

/**
 * El abono se registra con el editor de P02.1 (D-277): lo recibido se escribe en
 * cada boleta y el total se deriva; se revisa y se registra; y la confirmación
 * enseña lo guardado. «Volver» lleva después al origen (D-133, D-135).
 */
function campo(page: Page, numbers?: { daily: string; weekly: string }) {
  return numbers
    ? page.getByLabel(
        `¿Cuánto recibiste en este abono? (boleta ${numbers.daily} / ${numbers.weekly})`,
      )
    : page.getByLabel(/^¿Cuánto recibiste en este abono\? \(boleta/).first()
}

async function escribirAbono(
  page: Page,
  valor: number | string,
  numbers?: { daily: string; weekly: string },
) {
  await campo(page, numbers).fill(String(valor))
}

async function registrar(page: Page) {
  await page.getByRole('button', { name: 'Revisar abono' }).click()
  await page
    .getByRole('dialog', { name: 'Revisa el abono' })
    .getByRole('button', { name: 'Registrar abono' })
    .click()
  await expect(page.getByRole('heading', { level: 1, name: '¡Abono registrado!' })).toBeVisible()
}

/** El botón de la confirmación dice a dónde vuelve (D-278). */
async function volver(page: Page) {
  await page.getByRole('link', { name: /^Volver a(l)? / }).click()
}

test.describe('Abono desde una boleta en el telefono', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
  })

  test('al guardar vuelve a la misma boleta con el saldo al dia', async ({ page }) => {
    const client = await createClientFor(refs, unique('Movil desde boleta'))
    const numbers = randomTicketNumbers()
    const ticket = await createAssignedTicket(refs, {
      dailyNumber: numbers.daily,
      weeklyNumber: numbers.weekly,
      clientId: client.id,
      salePrice: PRICE,
    })

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: `Registrar un abono de ${client.name}` }).click()
    await page.waitForURL(new RegExp(`/seller/payments/new\\?.*ticketId=${ticket.id}`))

    await escribirAbono(page, '40000')
    await registrar(page)

    await volver(page)

    await page.waitForURL(new RegExp(`/seller/tickets/${ticket.id}$`))
    await expect(page.getByRole('heading', { name: 'Detalle boleta' })).toBeVisible()
    await expect(page.getByText('Abonada').first()).toBeVisible()
    await expect(page.getByText('$40.000').first()).toBeVisible()
    await expect(page.getByText(formatCOP(PRICE - 40_000), { exact: true }).first()).toBeVisible()
    await expect(page.getByText('Abonos de esta boleta')).toBeVisible()

    expect((await ticketBalance(ticket.id)).paidAmount).toBe(40_000)

    await page.goBack()
    await expect(page).not.toHaveURL(/\/seller\/payments\/new/)
    await expect(page.getByRole('heading', { name: 'Registrar abono' })).toHaveCount(0)
  })

  test('editar el abono desde el historial actualiza el saldo', async ({ page }) => {
    const client = await createClientFor(refs, unique('Movil editar abono'))
    const numbers = randomTicketNumbers()
    const ticket = await createAssignedTicket(refs, {
      dailyNumber: numbers.daily,
      weeklyNumber: numbers.weekly,
      clientId: client.id,
      salePrice: PRICE,
    })

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: `Registrar un abono de ${client.name}` }).click()
    await escribirAbono(page, '40000')
    await registrar(page)
    await volver(page)
    await page.waitForURL(new RegExp(`/seller/tickets/${ticket.id}$`))

    await page.getByRole('button', { name: /Editar el abono de/ }).click()
    const dialogo = page.getByRole('dialog', { name: 'Editar abono' })
    await expect(dialogo).toBeVisible()
    await dialogo.getByLabel('Nuevo valor').fill('70000')
    await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
    await expectToast(page, /Abono actualizado a \$70\.000/)

    await expect(page.getByText('$70.000').first()).toBeVisible()
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(70_000)
  })

  test('desde un cliente, guardar y atras vuelven a ESA ficha', async ({ page }) => {
    const client = await createClientFor(refs, unique('Movil desde cliente'))
    const numbers = randomTicketNumbers()
    const ticket = await createAssignedTicket(refs, {
      dailyNumber: numbers.daily,
      weeklyNumber: numbers.weekly,
      clientId: client.id,
      salePrice: PRICE,
    })

    await page.goto(`/seller/clients/${client.id}`)
    await page
      .getByRole('link', { name: `Registrar abono de ${client.name}` })
      .first()
      .click()
    await page.waitForURL(new RegExp(`/seller/payments/new\\?from=client`))

    await escribirAbono(page, '25000')
    await registrar(page)

    await volver(page)

    await page.waitForURL(new RegExp(`/seller/clients/${client.id}$`))
    await expect(page.getByRole('heading', { name: client.name })).toBeVisible()
    await expect(page.getByText('$25.000').first()).toBeVisible()
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(25_000)

    await page.goBack()
    await expect(page).not.toHaveURL(/\/seller\/payments\/new/)
  })

  test('desde un cliente, cancelar vuelve a ESA ficha', async ({ page }) => {
    const client = await createClientFor(refs, unique('Movil cancelar cliente'))
    const numbers = randomTicketNumbers()
    await createAssignedTicket(refs, {
      dailyNumber: numbers.daily,
      weeklyNumber: numbers.weekly,
      clientId: client.id,
      salePrice: PRICE,
    })

    await page.goto(`/seller/clients/${client.id}`)
    await page
      .getByRole('link', { name: `Registrar abono de ${client.name}` })
      .first()
      .click()
    await page.getByRole('button', { name: 'Volver al cliente', exact: true }).click()

    await page.waitForURL(new RegExp(`/seller/clients/${client.id}$`))
    await expect(page.getByRole('heading', { name: client.name })).toBeVisible()
  })
})
