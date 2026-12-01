import { expect, test, type Page } from '@playwright/test'

import {
  createAssignedTicket,
  createClientFor,
  loadSeedRefs,
  raffleTicketPrice,
  serviceClient,
  signedInClient,
  ticketBalance,
  voidPaymentAsStaff,
  type SeedRefs,
} from './db-setup'
import { ACCOUNTS, expectToast, loginAs, randomTicketNumbers, unique } from './fixtures'
import { formatCOP } from '../../src/lib/money'

/**
 * Pruebas 1 a 13 de la Fase 5: registro de abonos, cuadre exacto, bloqueo de
 * sobrepago, anulacion administrativa y proteccion por rol
 * (BR-F02..BR-F13, BR-I11).
 *
 * Desde D-198 la anulacion administrativa y la consulta global de pagos estan
 * SUSPENDIDAS: sus pruebas comprueban ahora que no existen y que lo del
 * vendedor sigue igual (BR-Q06, BR-Q08).
 */

/**
 * Precio VIGENTE de la rifa del seed, leido de la base (D-098).
 *
 * Las boletas que crea esta suite viven en esa rifa y tienen que costar lo que
 * esa rifa cuesta hoy. Escribirlo a mano dejaba boletas de $100.000 dentro de
 * una rifa de $120.000 y volvia mentirosos los totales que se comprueban en
 * pantalla.
 */
let PRICE: number

let refs: SeedRefs

test.beforeAll(async () => {
  refs = await loadSeedRefs()
  PRICE = await raffleTicketPrice(refs)
})

/** Cliente nuevo con una boleta vendida sin abonos. */
async function clientWithDebt(label: string, salePrice = PRICE) {
  const client = await createClientFor(refs, unique(label))
  const numbers = randomTicketNumbers()
  const ticket = await createAssignedTicket(refs, {
    dailyNumber: numbers.daily,
    weeklyNumber: numbers.weekly,
    clientId: client.id,
    salePrice,
  })
  return { client, ticket, numbers }
}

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

/** El botón de la confirmación dice a dónde vuelve: «Volver a la boleta», «… a Mis pagos» (D-278). */
async function volver(page: Page) {
  await page.getByRole('link', { name: /^Volver a(l)? / }).click()
}

/**
 * La flecha junto al título (BR-X09, V2-P-16). Con algo escrito pregunta antes de
 * salir: se confirma la salida y lo escrito NO se registra.
 */
async function salirSinGuardar(page: Page, nombre: string) {
  await page.getByRole('button', { name: nombre, exact: true }).click()
  const aviso = page.getByRole('alertdialog', { name: 'Salir sin registrar el abono' })
  await expect(aviso).toBeVisible()
  await aviso.getByRole('button', { name: 'Salir sin guardar' }).click()
}

async function escribirNota(page: Page, nota: string) {
  await page.getByText('Fecha y nota', { exact: true }).click()
  await page.getByLabel('Nota (opcional)').fill(nota)
}

test.describe('Registro de abonos por el vendedor', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
  })

  test('abono parcial: la boleta queda Abonada (prueba 1)', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Abonador')

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, '40000')
    await registrar(page)
    await volver(page)
    await page.waitForURL(/\/seller\/payments/)

    const balance = await ticketBalance(ticket.id)
    expect(balance.paidAmount).toBe(40_000)
    expect(balance.paymentStatus).toBe('partial')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await expect(page.getByText('Abonada').first()).toBeVisible()
  })

  test('completar el saldo: la boleta queda Pagada (prueba 2)', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Pagador')

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, String(PRICE))
    await registrar(page)

    const balance = await ticketBalance(ticket.id)
    expect(balance.paidAmount).toBe(PRICE)
    expect(balance.paymentStatus).toBe('paid')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await expect(page.getByText('Pagada').first()).toBeVisible()

    // Y ya no aparece entre los clientes con saldo pendiente.
    await page.goto('/seller/payments/new')
    await expect(page.getByRole('option', { name: new RegExp(client.name) })).toHaveCount(0)
  })

  /**
   * El caso que motivó la corrección de precio (D-098), visto por el vendedor.
   *
   * Con el precio anterior, $100.000 dejaba la boleta Pagada. Con el precio
   * corregido es un abono al que le faltan $20.000, y la pantalla tiene que
   * decirlo: si alguna vez vuelve a aparecer «Pagada» aquí, es que alguien
   * comparó contra una cifra escrita en el código en vez de contra `sale_price`.
   */
  test('CASO CRITICO: $100.000 sobre una boleta de $120.000 se ve Abonada', async ({ page }) => {
    test.skip(PRICE <= 100_000, 'Solo tiene sentido con el precio corregido de $120.000.')

    const { client, ticket } = await clientWithDebt('Abonador de cien mil')

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, '100000')
    await registrar(page)

    const balance = await ticketBalance(ticket.id)
    expect(balance.paidAmount).toBe(100_000)
    expect(balance.paymentStatus).toBe('partial')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await expect(page.getByText('Abonada').first()).toBeVisible()
    await expect(page.getByText('Pagada')).toHaveCount(0)
    // El precio de la boleta y lo abonado, tal como los muestra el detalle.
    await expect(page.getByText(formatCOP(PRICE), { exact: true }).first()).toBeVisible()
    await expect(page.getByText('$100.000', { exact: true }).first()).toBeVisible()
    // Y sigue ofreciendo cobrar lo que falta.
    await expect(page.getByRole('link', { name: /Registrar un abono/ })).toBeVisible()
  })

  test('el sobrepago se bloquea antes de enviar y no se recorta solo (prueba 3, BR-F12)', async ({
    page,
  }) => {
    const { client, ticket, numbers } = await clientWithDebt('Sobrepagador')

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, String(PRICE + 50_000), numbers)

    await expect(
      page.getByText(`No puede pasar de ${formatCOP(PRICE)}, el saldo de la boleta.`),
    ).toBeVisible()
    // Lo escrito se queda tal cual: el error lo dice, no lo convierte en el máximo.
    await expect(campo(page, numbers)).toHaveValue(String(PRICE + 50_000))
    await expect(page.getByRole('button', { name: 'Revisar abono' })).toBeDisabled()

    expect((await ticketBalance(ticket.id)).paidAmount).toBe(0)
  })

  test('repartir un pago entre varias boletas, por igual y sin perder un peso (prueba 4)', async ({
    page,
  }) => {
    const client = await createClientFor(refs, unique('Cliente con dos boletas'))
    const first = randomTicketNumbers()
    const second = randomTicketNumbers()
    const ticketA = await createAssignedTicket(refs, {
      dailyNumber: first.daily,
      weeklyNumber: first.weekly,
      clientId: client.id,
      salePrice: PRICE,
    })
    const ticketB = await createAssignedTicket(refs, {
      dailyNumber: second.daily,
      weeklyNumber: second.weekly,
      clientId: client.id,
      salePrice: PRICE,
    })

    // Desde el cliente se ven todas sus boletas con saldo; no hace falta un monto global.
    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await expect(page.getByRole('heading', { name: 'Boletas con saldo' })).toBeVisible()
    await page.getByRole('button', { name: 'Repartir un pago' }).click()
    const reparto = page.getByRole('dialog', { name: 'Repartir un pago' })
    await reparto.getByLabel('Monto a repartir').fill('150001')
    await reparto.getByRole('button', { name: 'Aplicar reparto' }).click()
    await expect(page.locator('[data-summary-received]')).toHaveText('$150.001')

    await registrar(page)
    // La confirmación enseña lo que quedó, leído de la base.
    await expect(page.locator('[data-task-success]')).toContainText('$150.001')
    await expect(page.locator('[data-task-success] [data-result-row]')).toHaveCount(2)

    // El residuo va de a $1 a la primera de la lista, que se ordena por sus números (BR-N11).
    const [primera, segunda] =
      `${first.daily}${first.weekly}` <= `${second.daily}${second.weekly}`
        ? [ticketA, ticketB]
        : [ticketB, ticketA]
    expect((await ticketBalance(primera.id)).paidAmount).toBe(75_001)
    expect((await ticketBalance(segunda.id)).paidAmount).toBe(75_000)
  })

  test('el total se deriva de cada boleta: con $0 no hay abono que registrar (BR-F05)', async ({
    page,
  }) => {
    const client = await createClientFor(refs, unique('Total derivado'))
    const first = randomTicketNumbers()
    const second = randomTicketNumbers()
    const ticketA = await createAssignedTicket(refs, {
      dailyNumber: first.daily,
      weeklyNumber: first.weekly,
      clientId: client.id,
      salePrice: PRICE,
    })
    const ticketB = await createAssignedTicket(refs, {
      dailyNumber: second.daily,
      weeklyNumber: second.weekly,
      clientId: client.id,
      salePrice: PRICE,
    })

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await expect(page.getByRole('button', { name: 'Revisar abono' })).toBeDisabled()
    await expect(
      page.getByText('Escribe el dinero recibido en una o varias boletas.'),
    ).toBeVisible()

    await escribirAbono(page, '30000', first)
    await escribirAbono(page, '20000', second)
    await expect(page.locator('[data-summary-received]')).toHaveText('$50.000')
    await escribirAbono(page, '0', second)
    await expect(page.locator('[data-summary-received]')).toHaveText('$30.000')
    // Un valor que no es un número se dice y el total no se inventa.
    await escribirAbono(page, '12,5', second)
    await expect(page.getByText('Escribe el valor en pesos enteros, sin decimales.')).toBeVisible()
    await expect(page.locator('[data-summary-received]')).toHaveText('—')
    await expect(page.getByRole('button', { name: 'Revisar abono' })).toBeDisabled()
    await escribirAbono(page, '0', second)

    await registrar(page)
    // Solo la boleta con dinero entra en el abono, y la suma es exacta.
    expect((await ticketBalance(ticketA.id)).paidAmount).toBe(30_000)
    expect((await ticketBalance(ticketB.id)).paidAmount).toBe(0)
  })

  test('el editor proyecta cómo quedará cada boleta, sin guardar nada', async ({ page }) => {
    const { client, ticket, numbers } = await clientWithDebt('Previsualizador')

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    const boleta = page.getByRole('article', {
      name: `Boleta ${numbers.daily} / ${numbers.weekly}`,
    })

    await expect(boleta.getByText('Sin pagar')).toBeVisible()
    // El precio de venta se ve siempre, y es de solo lectura en un abono.
    await expect(boleta).toContainText('Precio de venta')
    await expect(boleta).toContainText(formatCOP(PRICE))
    await expect(boleta.getByRole('button', { name: /precio/i })).toHaveCount(0)

    await escribirAbono(page, '40000', numbers)
    const proyectado = boleta.locator('[data-ticket-projected]')
    await expect(proyectado).toContainText('Saldo después del abono')
    await expect(proyectado).toContainText(formatCOP(PRICE - 40_000))
    // El estado de hoy no cambia por escribir: sigue «Sin pagar» hasta guardar.
    await expect(boleta.getByText('Sin pagar')).toBeVisible()

    await boleta.getByRole('button', { name: /^Pagar el saldo de la boleta/ }).click()
    await expect(proyectado).toContainText('Quedará pagada')

    // Nada se ha guardado todavia: es solo la vista previa.
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(0)
  })

  test('el abono aparece en el historial del cliente y de la boleta (BR-F13)', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Historico')

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, '25000')
    await escribirNota(page, 'Pago en efectivo en la tienda')
    await registrar(page)

    await page.goto(`/seller/clients/${client.id}`)
    await expect(page.getByRole('heading', { name: 'Historial de abonos' })).toBeVisible()
    await expect(page.getByText('$25.000').first()).toBeVisible()

    await page.goto(`/seller/tickets/${ticket.id}`)
    await expect(page.getByText('Abonos de esta boleta')).toBeVisible()
    await expect(page.getByText('$25.000').first()).toBeVisible()
  })

  test('un vendedor no ve la acción de anular (prueba 9, BR-F10)', async ({ page }) => {
    const { client } = await clientWithDebt('Sin anulación')

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, '10000')
    await registrar(page)

    await page.goto('/seller/payments')
    await page
      .getByRole('button', { name: /Ver el pago de/ })
      .first()
      .click()

    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Anular pago' })).toHaveCount(0)
  })

  test('un cliente sin deuda no admite abonos', async ({ page }) => {
    const client = await createClientFor(refs, unique('Sin deuda'))

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await expect(page.getByText(`${client.name} no tiene saldo pendiente`)).toBeVisible()
  })
})

/**
 * Abono abierto desde el detalle de UNA boleta (D-133, D-135).
 *
 * El formulario es el mismo; lo que cambia es el destino despues de guardar y
 * que el dinero se sugiere primero en esa boleta. Un error no saca de la
 * pantalla.
 */
test.describe('Abono abierto desde el detalle de una boleta', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
  })

  test('al guardar vuelve a ESA boleta con las cifras y el historial al dia', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Desde boleta')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: `Registrar un abono de ${client.name}` }).click()
    await page.waitForURL(new RegExp(`/seller/payments/new\\?.*ticketId=${ticket.id}`))

    await escribirAbono(page, '40000')
    await registrar(page)
    await volver(page)
    await page.waitForURL(new RegExp(`/seller/tickets/${ticket.id}$`))
    await expect(page.getByRole('heading', { name: 'Detalle boleta' })).toBeVisible()

    const detalle = page.locator('main')
    await expect(detalle.getByText('Abonada').first()).toBeVisible()
    await expect(detalle.getByText('$40.000').first()).toBeVisible()
    await expect(
      detalle.getByText(formatCOP(PRICE - 40_000), { exact: true }).first(),
    ).toBeVisible()
    await expect(detalle.getByText('Abonos de esta boleta')).toBeVisible()
    await expect(detalle.getByText('$40.000').nth(1)).toBeVisible()

    const balance = await ticketBalance(ticket.id)
    expect(balance.paidAmount).toBe(40_000)
    expect(balance.pendingAmount).toBe(PRICE - 40_000)
    expect(balance.paymentStatus).toBe('partial')
  })

  test('el valor restante deja la boleta Pagada y vuelve a ella', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Saldo cero desde boleta')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: `Registrar un abono de ${client.name}` }).click()
    await escribirAbono(page, String(PRICE))
    await registrar(page)
    await volver(page)
    await page.waitForURL(new RegExp(`/seller/tickets/${ticket.id}$`))
    await expect(page.getByText('Pagada').first()).toBeVisible()
    await expect(page.getByText('$0', { exact: true }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Registrar un abono/ })).toHaveCount(0)

    const balance = await ticketBalance(ticket.id)
    expect(balance.paidAmount).toBe(PRICE)
    expect(balance.pendingAmount).toBe(0)
    expect(balance.paymentStatus).toBe('paid')
  })

  test('un error del servidor no saca del editor y conserva lo escrito', async ({ page }) => {
    const { client, ticket, numbers } = await clientWithDebt('Error desde boleta')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: `Registrar un abono de ${client.name}` }).click()
    await escribirAbono(page, String(PRICE - 10_000))
    await escribirNota(page, 'Transferencia de la mañana')
    await page.getByRole('button', { name: 'Revisar abono' }).click()

    // Mientras revisaba, otro abono de la misma boleta dejó un saldo menor: la base rechaza.
    const vendedor = await signedInClient(ACCOUNTS.seller)
    const { error: otro } = await vendedor.rpc('register_payment', {
      p_operation_id: crypto.randomUUID(),
      p_confirm_new: true,
      p_client_id: client.id,
      p_total_amount: 20_000,
      p_allocations: [{ ticket_id: ticket.id, amount: 20_000 }],
      p_payment_date: new Date().toISOString().slice(0, 10),
      p_payment_method: 'cash',
    })
    expect(otro).toBeNull()

    const dialogo = page.getByRole('dialog', { name: 'Revisa el abono' })
    await dialogo.getByRole('button', { name: 'Registrar abono' }).click()
    await expect(dialogo.getByRole('alert')).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`/seller/payments/new\\?.*ticketId=${ticket.id}`))
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(20_000)

    // Lo escrito sigue ahí para corregirlo.
    await dialogo.getByRole('button', { name: 'Volver a editar' }).click()
    // Al salir del campo la cifra se escribe con su punto de miles.
    await expect(campo(page, numbers)).toHaveValue(formatCOP(PRICE - 10_000).slice(1))
    await escribirAbono(page, '25000', numbers)
    await registrar(page)
    await volver(page)
    await page.waitForURL(new RegExp(`/seller/tickets/${ticket.id}$`))
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(45_000)
  })

  test('al cancelar sin guardar vuelve a ESA boleta', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Cancelar desde boleta')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: `Registrar un abono de ${client.name}` }).click()
    await page.waitForURL(new RegExp(`/seller/payments/new\\?.*ticketId=${ticket.id}`))
    await escribirAbono(page, '10000')

    // «Seguir editando» no sale y conserva lo escrito.
    await page.getByRole('button', { name: 'Volver a la boleta', exact: true }).click()
    await page.getByRole('button', { name: 'Seguir editando' }).click()
    await expect(page.getByLabel(/^¿Cuánto recibiste en este abono\? \(boleta/)).toHaveValue(
      '10.000',
    )

    await salirSinGuardar(page, 'Volver a la boleta')
    await page.waitForURL(new RegExp(`/seller/tickets/${ticket.id}$`))
    await expect(page.getByRole('heading', { name: 'Detalle boleta' })).toBeVisible()
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(0)
  })

  test('tras recargar, la flecha de volver usa el origen y no Mis pagos', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Recarga desde boleta')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: `Registrar un abono de ${client.name}` }).click()
    await page.waitForURL(new RegExp(`/seller/payments/new\\?.*from=ticket`))

    await page.reload()
    await expect(page.getByRole('heading', { name: /Registrar abono/ })).toBeVisible()
    await page.getByRole('button', { name: 'Volver a la boleta', exact: true }).click()

    await page.waitForURL(new RegExp(`/seller/tickets/${ticket.id}$`))
    await expect(page.getByRole('heading', { name: 'Detalle boleta' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Registrar abono' })).toHaveCount(0)
  })

  test('con varias boletas del mismo cliente, vuelve a la elegida y el abono cae ahi', async ({
    page,
  }) => {
    const client = await createClientFor(refs, unique('Varias boletas origen'))
    const first = randomTicketNumbers()
    const second = randomTicketNumbers()
    const ticketA = await createAssignedTicket(refs, {
      dailyNumber: first.daily,
      weeklyNumber: first.weekly,
      clientId: client.id,
      salePrice: PRICE,
    })
    const ticketB = await createAssignedTicket(refs, {
      dailyNumber: second.daily,
      weeklyNumber: second.weekly,
      clientId: client.id,
      salePrice: PRICE,
    })

    const [otra, origen] =
      `${first.daily}${first.weekly}` <= `${second.daily}${second.weekly}`
        ? [ticketA, ticketB]
        : [ticketB, ticketA]

    await page.goto(`/seller/tickets/${origen.id}`)
    await page.getByRole('link', { name: `Registrar un abono de ${client.name}` }).click()
    await page.waitForURL(new RegExp(`/seller/payments/new\\?.*ticketId=${origen.id}`))
    // Desde una boleta se empieza SOLO con esa boleta (P02.1 §12.1).
    await expect(page.getByRole('heading', { name: 'Boleta seleccionada' })).toBeVisible()
    await expect(page.locator('[data-ticket-card]')).toHaveCount(1)
    await expect(page.getByRole('button', { name: 'Agregar otras boletas' })).toBeVisible()

    await escribirAbono(page, '40000')
    await registrar(page)

    await volver(page)

    await page.waitForURL(new RegExp(`/seller/tickets/${origen.id}$`))
    await expect(page).not.toHaveURL(new RegExp(`/seller/tickets/${otra.id}`))
    await expect(page.getByText('$40.000').first()).toBeVisible()
    await expect(page.getByText('Abonada').first()).toBeVisible()

    expect((await ticketBalance(origen.id)).paidAmount).toBe(40_000)
    expect((await ticketBalance(otra.id)).paidAmount).toBe(0)
  })

  test('atras despues de guardar no regresa al formulario', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Sin ciclo atras')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: `Registrar un abono de ${client.name}` }).click()
    await escribirAbono(page, '10000')
    await registrar(page)
    await volver(page)
    await page.waitForURL(new RegExp(`/seller/tickets/${ticket.id}$`))

    await page.goBack()
    await expect(page).not.toHaveURL(/\/seller\/payments\/new/)
    await expect(page.getByRole('heading', { name: 'Registrar abono' })).toHaveCount(0)
  })
})

/**
 * El mismo formulario, con el origen informado (D-135): cliente, «Mis pagos»
 * o una URL sin contexto valido. La logica de dinero no cambia.
 */
test.describe('Abono abierto desde un cliente, pagos o sin origen', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
  })

  test('desde la ficha del cliente vuelve a ESE cliente con las cifras al dia', async ({
    page,
  }) => {
    const { client, ticket } = await clientWithDebt('Desde cliente')

    await page.goto(`/seller/clients/${client.id}`)
    await page
      .getByRole('link', { name: `Registrar abono de ${client.name}` })
      .first()
      .click()
    await page.waitForURL(new RegExp(`/seller/payments/new\\?from=client&clientId=${client.id}$`))
    await expect(page).not.toHaveURL(/ticketId=/)

    await escribirAbono(page, '15000')
    await registrar(page)

    await volver(page)

    await page.waitForURL(new RegExp(`/seller/clients/${client.id}$`))
    await expect(page.getByRole('heading', { name: client.name })).toBeVisible()
    await expect(page.getByText('$15.000').first()).toBeVisible()
    await expect(page.getByText(formatCOP(PRICE - 15_000), { exact: true }).first()).toBeVisible()
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(15_000)

    await page.goBack()
    await expect(page).not.toHaveURL(/\/seller\/payments\/new/)
    await expect(page.getByRole('heading', { name: 'Registrar abono' })).toHaveCount(0)
  })

  test('al cancelar desde un cliente vuelve a ESE cliente', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Cancelar desde cliente')

    await page.goto(`/seller/clients/${client.id}`)
    await page
      .getByRole('link', { name: `Registrar abono de ${client.name}` })
      .first()
      .click()
    await escribirAbono(page, '8000')
    await salirSinGuardar(page, 'Volver al cliente')

    await page.waitForURL(new RegExp(`/seller/clients/${client.id}$`))
    await expect(page.getByRole('heading', { name: client.name })).toBeVisible()
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(0)
  })

  test('desde Mis pagos vuelve a Mis pagos y el listado muestra el abono', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Desde pagos')

    await page.goto('/seller/payments')
    await page.getByRole('link', { name: 'Registrar abono' }).first().click()
    await page.waitForURL(/\/seller\/payments\/new\?from=payments/)

    const buscar = page.getByLabel('Buscar cliente')
    await buscar.fill(client.name)
    await buscar.press('Enter')
    const opcion = page.getByRole('option', { name: new RegExp(client.name) })
    await expect(opcion).toBeVisible()
    await opcion.click()
    await page.waitForURL(new RegExp(`/seller/payments/new\\?from=payments&clientId=${client.id}`))

    await escribirAbono(page, '12000')
    await registrar(page)

    await volver(page)

    await page.waitForURL(/\/seller\/payments$/)
    await expect(page.getByRole('heading', { name: 'Mis pagos' })).toBeVisible()
    await expect(page.getByText('$12.000').first()).toBeVisible()
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(12_000)

    await page.goBack()
    await expect(page).not.toHaveURL(/\/seller\/payments\/new/)
  })

  test('al cancelar desde Mis pagos vuelve a Mis pagos', async ({ page }) => {
    const { client } = await clientWithDebt('Cancelar desde pagos')

    await page.goto('/seller/payments')
    await page.getByRole('link', { name: 'Registrar abono' }).first().click()
    const buscar = page.getByLabel('Buscar cliente')
    await buscar.fill(client.name)
    await buscar.press('Enter')
    const opcion = page.getByRole('option', { name: new RegExp(client.name) })
    await expect(opcion).toBeVisible()
    await opcion.click()
    await page.getByRole('button', { name: 'Volver a Mis pagos', exact: true }).click()

    await page.waitForURL(/\/seller\/payments$/)
    await expect(page.getByRole('heading', { name: 'Mis pagos' })).toBeVisible()
  })

  test('sin origen valido el destino seguro es Mis pagos', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Sin origen')

    await page.goto(`/seller/payments/new?clientId=${client.id}&from=https://evil.example`)
    await escribirAbono(page, '9000')
    await registrar(page)

    await volver(page)

    await page.waitForURL(/\/seller\/payments$/)
    await expect(page).not.toHaveURL(/evil/)
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(9_000)
  })

  test('un segundo clic no duplica el abono', async ({ page }) => {
    const { client, ticket } = await clientWithDebt('Doble clic')

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, '11000')
    await page.getByRole('button', { name: 'Revisar abono' }).click()
    // El botón se deshabilita al instante y el editor ignora un segundo toque
    // mientras guarda: un doble clic no crea otro abono.
    await page
      .getByRole('dialog', { name: 'Revisa el abono' })
      .getByRole('button', { name: 'Registrar abono' })
      .dblclick()
    await expect(page.getByRole('heading', { level: 1, name: '¡Abono registrado!' })).toBeVisible()
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(11_000)
  })
})

/**
 * Anular un pago, desde D-198.
 *
 * Hasta D-198 el personal anulaba pagos desde `/owner/payments`. Desde D-198 la
 * cartera es del vendedor (BR-Q06): esa pantalla no existe, `void_payment` no
 * la ejecuta ninguna sesion y el personal tampoco anula boletas vendidas. Las
 * tres pruebas de antes comprueban ahora eso, y que un pago anulado —preparado
 * con el cuerpo real de la funcion— sigue en el historial del vendedor.
 */
test.describe('Anulación de pagos: suspendida desde D-198', () => {
  test('nadie anula un pago desde la aplicación: ni pantalla ni RPC (prueba 8)', async ({
    page,
  }) => {
    const { client, ticket } = await clientWithDebt('Anulable')

    // El abono lo registra el vendedor, por la interfaz.
    await loginAs(page, ACCOUNTS.seller)
    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, '60000')
    await registrar(page)
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(60_000)

    // El administrador ya no tiene pantalla de pagos.
    await page.context().clearCookies()
    await loginAs(page, ACCOUNTS.admin)
    const respuesta = await page.goto(`/owner/payments?clientId=${client.id}`)
    expect(respuesta?.status()).toBe(404)
    await expect(page.getByRole('button', { name: 'Anular pago' })).toHaveCount(0)

    // Y llamada a mano, con las dos sesiones del personal, la funcion ya no se
    // ejecuta (42501): el abono sigue contando.
    const { data: asignacion, error: lectura } = await serviceClient()
      .from('payment_allocations')
      .select('payment_id')
      .eq('ticket_id', ticket.id)
      .single()
    expect(lectura).toBeNull()
    for (const cuenta of [ACCOUNTS.admin, ACCOUNTS.owner]) {
      const sesion = await signedInClient(cuenta)
      const { error } = await sesion.rpc('void_payment', {
        p_payment_id: asignacion!.payment_id,
        p_reason: 'El cheque fue devuelto por el banco',
      })
      expect(error?.code, cuenta).toBe('42501')
    }

    const balance = await ticketBalance(ticket.id)
    expect(balance.paidAmount).toBe(60_000)
    expect(balance.paymentStatus).toBe('partial')
  })

  test('un pago anulado sigue en el historial del vendedor, marcado y con su motivo (BR-F09)', async ({
    page,
  }) => {
    const { client, ticket } = await clientWithDebt('Anulado visible')

    await loginAs(page, ACCOUNTS.seller)
    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, '30000')
    await registrar(page)

    // PREPARACION: desde D-198 la anulacion no ocurre desde ninguna sesion, asi
    // que se ejecuta el cuerpo real de `void_payment` con la identidad del Dueño.
    const { data: asignacion } = await serviceClient()
      .from('payment_allocations')
      .select('payment_id')
      .eq('ticket_id', ticket.id)
      .single()
    await voidPaymentAsStaff(
      refs.ownerId,
      asignacion!.payment_id,
      'Se registro dos veces por error',
    )

    const balance = await ticketBalance(ticket.id)
    expect(balance.paidAmount).toBe(0)
    expect(balance.paymentStatus).toBe('unpaid')

    // Sigue en el historial de la boleta, marcado como anulado.
    await page.goto(`/seller/tickets/${ticket.id}`)
    await expect(page.getByText('Anulado').first()).toBeVisible()

    // Y en «Mis pagos», con su motivo dentro del detalle.
    await page.goto(`/seller/payments?clientId=${client.id}`)
    await page
      .getByRole('button', { name: /Ver el pago de/ })
      .first()
      .click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByText('Motivo: Se registro dos veces por error')).toBeVisible()
  })

  test('una boleta vendida no la anula el personal, tenga o no abonos (prueba 10, BR-I11)', async ({
    page,
  }) => {
    const { client, ticket } = await clientWithDebt('Boleta con pagos')
    const { ticket: sinAbonos } = await clientWithDebt('Boleta vendida sin pagos')

    await loginAs(page, ACCOUNTS.seller)
    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, '20000')
    await registrar(page)

    await page.context().clearCookies()
    await loginAs(page, ACCOUNTS.owner)
    for (const vendida of [ticket, sinAbonos]) {
      await page.goto(`/owner/tickets/${vendida.id}`)
      await expect(page.getByRole('heading', { name: 'Detalle boleta' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Anular boleta' })).toHaveCount(0)
    }

    // Llamada a mano: el MISMO rechazo con abonos que sin ellos (BR-Q07), para
    // que la respuesta no delate lo abonado.
    const owner = await signedInClient(ACCOUNTS.owner)
    const conAbonos = await owner.rpc('cancel_ticket', {
      p_ticket_id: ticket.id,
      p_reason: 'Intento con pagos activos',
    })
    const sinAbonosRespuesta = await owner.rpc('cancel_ticket', {
      p_ticket_id: sinAbonos.id,
      p_reason: 'Intento sobre una vendida',
    })
    expect(conAbonos.error?.message).toBe('Esta boleta ya está vendida y no se puede anular.')
    expect(sinAbonosRespuesta.error?.message).toBe(conAbonos.error?.message)
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(20_000)
  })
})

test.describe('Edición de un abono (BR-F16, D-134)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
  })

  test('aumentar el abono desde la boleta actualiza saldo y estado sin recargar a mano', async ({
    page,
  }) => {
    const { client, ticket } = await clientWithDebt('Editar al alza')

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, '40000')
    await registrar(page)

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('button', { name: /Editar el abono de/ }).click()

    const dialogo = page.getByRole('dialog', { name: 'Editar abono' })
    await expect(dialogo).toBeVisible()
    await expect(dialogo.getByText('$40.000')).toBeVisible()

    await dialogo.getByLabel('Nuevo valor').fill('80000')
    await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
    await expectToast(page, /Abono actualizado a \$80\.000/)
    await expect(dialogo).toHaveCount(0)

    await expect(page.getByText('Abonada').first()).toBeVisible()
    await expect(page.getByText('$80.000').first()).toBeVisible()
    await expect(page.getByText(formatCOP(PRICE - 80_000), { exact: true }).first()).toBeVisible()

    const balance = await ticketBalance(ticket.id)
    expect(balance.paidAmount).toBe(80_000)
    expect(balance.paymentStatus).toBe('partial')
  })

  test('completar el precio deja la boleta Pagada; bajarlo la deja Abonada otra vez', async ({
    page,
  }) => {
    const { ticket } = await clientWithDebt('Editar a pagada')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: /Registrar un abono de/ }).click()
    await escribirAbono(page, '50000')
    await registrar(page)
    await volver(page)

    await page.getByRole('button', { name: /Editar el abono de/ }).click()
    const dialogo = page.getByRole('dialog', { name: 'Editar abono' })
    await dialogo.getByLabel('Nuevo valor').fill(String(PRICE))
    await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
    await expectToast(page, /actualizado/)

    await expect(page.getByText('Pagada').first()).toBeVisible()
    await expect(page.getByText('$0', { exact: true }).first()).toBeVisible()
    expect((await ticketBalance(ticket.id)).paymentStatus).toBe('paid')

    await page.getByRole('button', { name: /Editar el abono de/ }).click()
    await page.getByRole('dialog', { name: 'Editar abono' }).getByLabel('Nuevo valor').fill('10000')
    await page.getByRole('button', { name: 'Guardar cambios' }).click()
    await expectToast(page, /actualizado/)

    await expect(page.getByText('Abonada').first()).toBeVisible()
    expect((await ticketBalance(ticket.id)).paidAmount).toBe(10_000)
    expect((await ticketBalance(ticket.id)).paymentStatus).toBe('partial')
  })

  test('un valor que supera el precio se rechaza y el formulario se queda abierto', async ({
    page,
  }) => {
    const { ticket } = await clientWithDebt('Editar sobrepago')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: /Registrar un abono de/ }).click()
    await escribirAbono(page, '30000')
    await registrar(page)
    await volver(page)

    await page.getByRole('button', { name: /Editar el abono de/ }).click()
    const dialogo = page.getByRole('dialog', { name: 'Editar abono' })
    await dialogo.getByLabel('Nuevo valor').fill(String(PRICE + 1))
    await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect(dialogo.getByText(/supera el saldo pendiente/)).toBeVisible()
    await expect(dialogo).toBeVisible()
    await expect(dialogo.getByLabel('Nuevo valor')).toHaveValue(formatCOP(PRICE + 1))
    await expect(dialogo.getByRole('button', { name: 'Guardar cambios' })).toBeEnabled()

    expect((await ticketBalance(ticket.id)).paidAmount).toBe(30_000)
  })

  test('corregir a $0 deja la boleta Sin pagar y el abono sigue en el historial (D-158)', async ({
    page,
  }) => {
    const { client, ticket } = await clientWithDebt('Editar a cero')

    await page.goto(`/seller/payments/new?clientId=${client.id}`)
    await escribirAbono(page, '40000')
    await registrar(page)

    await page.goto(`/seller/tickets/${ticket.id}`)
    await expect(page.getByText('Abonada').first()).toBeVisible()

    await page.getByRole('button', { name: /Editar el abono de/ }).click()
    const dialogo = page.getByRole('dialog', { name: 'Editar abono' })
    await expect(dialogo.getByText(/Con \$0 el abono deja de contar/)).toBeVisible()

    await dialogo.getByLabel('Nuevo valor').fill('0')
    await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
    await expectToast(page, /Abono actualizado a \$0/)
    await expect(dialogo).toHaveCount(0)

    // La boleta vuelve a deber el precio entero...
    await expect(page.getByText('Sin pagar').first()).toBeVisible()
    await expect(page.getByText(formatCOP(PRICE), { exact: true }).first()).toBeVisible()

    // ...y el abono sigue ahi, en $0, listo para volver a subirlo.
    await expect(page.getByRole('button', { name: /Editar el abono de \$0/ })).toBeVisible()

    const balance = await ticketBalance(ticket.id)
    expect(balance.paidAmount).toBe(0)
    expect(balance.paymentStatus).toBe('unpaid')
  })

  test('Cancelar no cambia el abono', async ({ page }) => {
    const { ticket } = await clientWithDebt('Cancelar edicion')

    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('link', { name: /Registrar un abono de/ }).click()
    await escribirAbono(page, '20000')
    await registrar(page)
    await volver(page)

    await page.getByRole('button', { name: /Editar el abono de/ }).click()
    const dialogo = page.getByRole('dialog', { name: 'Editar abono' })
    await dialogo.getByLabel('Nuevo valor').fill('90000')
    await dialogo.getByRole('button', { name: 'Cancelar' }).click()
    await expect(dialogo).toHaveCount(0)

    expect((await ticketBalance(ticket.id)).paidAmount).toBe(20_000)
  })
})

/**
 * Hasta D-198 el personal filtraba los pagos y veia los totales de cobranza de
 * la organizacion en `/owner/payments`. Desde D-198 esa pantalla no existe
 * (BR-Q08): responde «no encontrada» con o sin filtros y ninguna cifra de
 * cobranza llega al personal. Los totales siguen en «Mis pagos» del vendedor.
 */
test.describe('Consulta global de pagos: retirada del portal administrativo (D-198)', () => {
  test('la dirección ya no existe, con o sin filtros, y no trae cifras de cobranza', async ({
    page,
  }) => {
    await loginAs(page, ACCOUNTS.owner)

    for (const ruta of ['/owner/payments', '/owner/payments?status=voided']) {
      const respuesta = await page.goto(ruta)
      expect(respuesta?.status(), ruta).toBe(404)
      await expect(page.getByText('Total recaudado')).toHaveCount(0)
      await expect(page.getByText('Saldo pendiente')).toHaveCount(0)
    }
  })

  test('el vendedor sigue viendo sus totales de cobranza en «Mis pagos»', async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
    await page.goto('/seller/payments')

    await expect(page.getByText('Total recaudado')).toBeVisible()
    await expect(page.getByText('Saldo pendiente')).toBeVisible()
  })

  // La visibilidad del pago registrado por un administrador (I-015) se prueba
  // en base de datos (`payments-phase5.test.ts`), con la identidad fijada por
  // `asProfile`: desde D-198 ninguna sesion del personal registra pagos.
})

test.describe('Proteccion de rutas de pagos (prueba 13)', () => {
  test('un vendedor no entra a la consulta global: ya no existe para nadie', async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
    // Hasta D-198 respondia con /denied; desde D-198 la ruta no existe.
    const respuesta = await page.goto('/owner/payments')
    expect(respuesta?.status()).toBe(404)
    await expect(page.getByText('Total recaudado')).toHaveCount(0)
  })

  test('un administrador no entra al portal de pagos del vendedor', async ({ page }) => {
    await loginAs(page, ACCOUNTS.admin)
    for (const path of ['/seller/payments', '/seller/payments/new']) {
      await page.goto(path)
      await expect(page).toHaveURL(/\/denied/)
    }
  })

  // Sin sesion ni siquiera se distingue una ruta que no existe: el proxy
  // redirige al login antes de resolverla, asi que no sirve para enumerar.
  test('sin sesión, los pagos redirigen al login', async ({ page }) => {
    await page.context().clearCookies()
    await page.goto('/owner/payments')
    await expect(page).toHaveURL(/\/login/)
  })
})
