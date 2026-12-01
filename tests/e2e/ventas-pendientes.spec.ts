import fs from 'node:fs'
import path from 'node:path'

import { expect, test, type Page } from '@playwright/test'

import { formatCOP } from '../../src/lib/money'
import { raffleTicketPrice, signedInClient } from './db-setup'
import { ACCOUNTS, loginAs } from './fixtures'
import {
  conDb,
  crearCuentas,
  crearSolicitud,
  desborde,
  huella,
  ingresarComprador,
  limpiarPago,
  PASSWORD,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * P02 de Purchase & Sales Experience V2: la experiencia del vendedor
 * (D-275, 0093, BR-Y68..BR-Y78).
 *
 *   · «Ventas pendientes»: primero lo que le toca al vendedor, con su contador;
 *   · el editor de pago: todas pagadas, monto global repartido por igual, monto
 *     por boleta, estado derivado y UNA confirmación;
 *   · la venta sin abono sigue permitida;
 *   · devolver una boleta dentro de la misma operación;
 *   · «No encuentro el pago», y el comprador que reenvía su comprobante;
 *   · comprador y vendedor leen la MISMA etapa.
 *
 * El dinero se comprueba en la base, no en la pantalla.
 */
test.describe.configure({ mode: 'serial' })

const SHOTS = path.join('build', 'purchase-sales-v2', 'p02.1', 'capturas-e2e')

let ctx: PagoContext
let price: number
let sellerId: string

test.beforeAll(async () => {
  ctx = await prepararPago(16)
  await crearCuentas(ctx)
  price = await raffleTicketPrice(ctx.refs)
  sellerId = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>('select id from profiles where email = $1', [
      ACCOUNTS.otherSeller,
    ])
    return rows[0]!.id
  })
  fs.mkdirSync(SHOTS, { recursive: true })
})

test.afterAll(async () => {
  await limpiarPago(ctx)
})

async function declarar(requestId: string, email = ctx.ana.email) {
  const buyer = await signedInClient(email, PASSWORD)
  const { data, error } = await buyer.rpc('buyer_declare_payment', {
    p_request_id: requestId,
    p_report_key: crypto.randomUUID(),
  })
  if (error) throw new Error(error.message)
  return data![0]!.outcome
}

async function boletas(requestId: string) {
  return conDb(async (db) => {
    const { rows } = await db.query<{
      daily: string
      status: string
      paid: string
      payment_status: string
      client: string | null
    }>(
      `select t.daily_number daily, t.inventory_status status, t.paid_amount::text paid,
              t.payment_status, t.client_id::text client
         from buyer_request_lines l join tickets t on t.id = l.ticket_id
        where l.request_id = $1 order by l.position`,
      [requestId],
    )
    return rows
  })
}

const fila = (page: Page, diario: string) =>
  page.getByRole('article', { name: new RegExp(`^Boleta ${diario} /`) })

async function recibido(page: Page, diario: string) {
  return page.getByLabel(new RegExp(`^Dinero recibido por esta boleta \\(boleta ${diario} /`))
}

/** Abre la revisión: en el resumen lateral desde 768 px, en la barra inferior en el teléfono. */
async function revisar(page: Page) {
  await page.getByRole('button', { name: 'Revisar y confirmar' }).click()
}

test('Ventas pendientes: todo al día, y después lo que le toca al vendedor primero y con contador', async ({
  page,
}) => {
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto('/seller/carritos')
  await expect(page.getByRole('heading', { level: 1, name: 'Ventas pendientes' })).toBeVisible()
  await expect(page.getByText('Todo al día')).toBeVisible()
  // Sin nada por atender, el menú no enseña contador.
  const enlace = page.getByRole('navigation').getByRole('link', { name: /Ventas pendientes/ })
  await expect(enlace.first()).toBeVisible()
  await expect(page.getByText(/por atender/)).toHaveCount(0)

  const espera = await crearSolicitud(ctx.ana.email, [ctx.diarios[0]!])
  const avisada = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(1, 3))
  expect(await declarar(avisada)).toBe('declared')

  await page.reload()
  const porConfirmar = page.getByRole('region', { name: 'Por confirmar' })
  const pendientes = page.getByRole('region', { name: 'Pendientes de pago' })
  await expect(porConfirmar.getByRole('listitem')).toHaveCount(1)
  await expect(porConfirmar).toContainText('Avisó de su pago: revísalo')
  await expect(porConfirmar).toContainText(formatCOP(2 * price))
  await expect(pendientes.getByRole('listitem')).toHaveCount(1)
  await expect(pendientes).toContainText('Esperando el pago del cliente')
  // Lo que le toca va ANTES en la página que lo que espera al comprador.
  const orden = await page.getByRole('heading', { level: 2 }).allInnerTexts()
  expect(orden.indexOf('Por confirmar')).toBeLessThan(orden.indexOf('Pendientes de pago'))
  // El contador dice solo lo que requiere una acción: la avisada, no la que espera.
  await expect(page.getByText('1 por atender').first()).toBeAttached()

  // La etapa es la misma que lee el comprador.
  await porConfirmar.getByRole('link').click()
  await expect(page).toHaveURL(new RegExp(`/seller/carritos/${avisada}$`))
  await expect(page.getByRole('heading', { level: 1, name: 'Confirmar venta' })).toBeVisible()
  await expect(page.locator('[data-purchase-time-panel]')).toContainText('Por confirmar')
  await expect(page.getByText(/el aviso no es un pago/)).toBeVisible()
  expect(espera).toBeTruthy()
})

test('pago completo: marcar todas, revisar cada boleta, una confirmación y el éxito real', async ({
  page,
}) => {
  const id = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      'select id from buyer_requests where seller_id = $1 and payment_declared_at is not null order by created_at desc limit 1',
      [sellerId],
    )
    return rows[0]!.id
  })
  const [a, b] = ctx.diarios.slice(1, 3) as [string, string]
  const antes = await huella()
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)

  // El cliente se resuelve solo y se dice UNA vez, arriba: es nuevo.
  await expect(page.locator('[data-customer-context]')).toContainText('Se agregará a tus clientes')
  await expect(page.getByRole('radio')).toHaveCount(0)
  // Cada boleta enseña su precio de venta, también antes de recibir nada.
  for (const diario of [a, b]) {
    await expect(fila(page, diario)).toContainText('Precio de venta')
    await expect(fila(page, diario)).toContainText(formatCOP(price))
  }

  await page.getByRole('button', { name: 'Marcar todas como pagadas' }).click()
  for (const diario of [a, b]) {
    await expect(fila(page, diario).locator('[data-ticket-projected="complete"]')).toHaveText(
      'Pago completo',
    )
  }
  await expect(page.locator('[data-summary-received]')).toHaveText(formatCOP(2 * price))
  await revisar(page)

  const resumen = page.getByRole('dialog', { name: 'Revisa la venta' })
  await expect(resumen).toContainText('(cliente nuevo) · 2 boletas')
  for (const diario of [a, b]) await expect(resumen).toContainText(`${diario} / 9401`)
  await expect(resumen.locator('[data-result-row]')).toHaveCount(2)
  await expect(resumen).toContainText(`Comprueba que recibiste los ${formatCOP(2 * price)}`)
  // Nada se guardó todavía: la revisión no es la venta.
  expect((await huella()).payments).toBe(antes.payments)
  await resumen.getByRole('button', { name: 'Confirmar venta' }).click()

  await expect(page.getByRole('heading', { level: 1, name: '¡Venta confirmada!' })).toBeVisible()
  await expect(page.getByText(/^Agregamos a .* a tus clientes\.$/)).toBeVisible()
  await expect(page.locator('[data-task-success]')).toContainText(formatCOP(2 * price))
  await expect(page.locator('[data-task-success] [data-result-row]')).toHaveCount(2)
  const filas = await boletas(id)
  expect(filas.map((f) => [f.status, f.paid, f.payment_status])).toEqual([
    ['assigned', String(price), 'paid'],
    ['assigned', String(price), 'paid'],
  ])
  const despues = await huella()
  expect(Number(despues.payments)).toBe(Number(antes.payments) + 1)

  // Después de confirmar: compartir es la acción principal, y los accesos al cliente.
  await expect(page.getByRole('button', { name: /^Compartir boletas con/ })).toBeEnabled()
  await expect(page.getByRole('link', { name: 'Ver el cliente' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver sus boletas' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Mis ventas/ })).toHaveCount(0)
  await expect(page.getByText('Preparar para compartir')).toHaveCount(0)

  // Volver a la compra cerrada no deja ningún «Por confirmar» a la vista.
  await page.goto(`/seller/carritos/${id}`)
  await expect(page.getByRole('heading', { level: 1, name: 'Compra' })).toBeVisible()
  await expect(page.getByText(/por confirmar/i)).toHaveCount(0)

  // Sale sola de Ventas pendientes, y el comprador la ve confirmada.
  await page.goto('/seller/carritos')
  await expect(page.getByRole('region', { name: 'Por confirmar' })).toHaveCount(0)
  await expect(page.getByText(/por atender/)).toHaveCount(0)
  await page.context().clearCookies()
  await page.goto(`/comprador/solicitudes/${id}`)
  await ingresarComprador(page, ctx.ana.email)
  await page.waitForURL(`**/comprador/solicitudes/${id}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Compra confirmada')
})

test('repartir un pago: $340.000 exactos, cancelar no toca nada y después cada valor se edita libre', async ({
  page,
}) => {
  const [a, b, c, d] = ctx.diarios.slice(3, 7) as [string, string, string, string]
  const id = await crearSolicitud(ctx.ana.email, [a, b, c, d])
  // Sin pago avisado: devolver una boleta dentro de la misma operación es la regla de
  // siempre (caso A). Con el pago avisado ya no se ofrece: se resuelve sin venta
  // (V2-P-18, 0099; `cierre-p03.spec.ts`).
  const antes = await huella()
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)

  // Ya es cliente suyo desde la venta anterior: se resuelve solo.
  await expect(page.locator('[data-customer-context]')).toContainText('Cliente existente')

  // La cuarta boleta se devuelve dentro de la misma operación, desde sus opciones.
  await page.getByRole('button', { name: new RegExp(`^Opciones de la boleta ${d} /`) }).click()
  await page
    .getByRole('dialog', { name: 'Opciones de la boleta' })
    .getByRole('button', { name: /^Devolver al catálogo/ })
    .click()
  await expect(fila(page, d)).toContainText('Por devolver')
  await expect(fila(page, d)).toContainText('Vuelve a tu catálogo al confirmar.')

  // Cancelar el reparto conserva lo escrito.
  await (await recibido(page, a)).fill('5000')
  await page.getByRole('button', { name: 'Repartir un pago' }).click()
  let reparto = page.getByRole('dialog', { name: 'Repartir un pago' })
  await expect(reparto).toContainText('Reparte el dinero entre estas 3 boletas.')
  await reparto.getByLabel('Monto a repartir').fill('340000')
  await expect(reparto).toContainText('Aplicar el reparto cambia los valores que ya escribiste.')
  await reparto.getByRole('button', { name: 'Cancelar' }).click()
  await expect(await recibido(page, a)).toHaveValue('5.000')

  // Un monto mayor que lo que se debe: se dice el máximo y no se aplica.
  await page.getByRole('button', { name: 'Repartir un pago' }).click()
  reparto = page.getByRole('dialog', { name: 'Repartir un pago' })
  await reparto.getByLabel('Monto a repartir').fill(String(3 * price + 1))
  await expect(reparto).toContainText(`Escribe ${formatCOP(3 * price)} o menos.`)
  await expect(reparto.getByRole('button', { name: 'Aplicar reparto' })).toBeDisabled()

  // $340.000 entre tres de $120.000: $113.334 + $113.333 + $113.333, sin perder un peso.
  await reparto.getByLabel('Monto a repartir').fill('340000')
  await expect(reparto).toContainText('$113.334')
  await reparto.getByRole('button', { name: 'Aplicar reparto' }).click()
  await expect(reparto).toBeHidden()
  await expect(await recibido(page, a)).toHaveValue('113.334')
  await expect(await recibido(page, b)).toHaveValue('113.333')
  await expect(await recibido(page, c)).toHaveValue('113.333')
  await expect(page.locator('[data-summary-received]')).toHaveText('$340.000')

  // Cada valor se edita libre: el total se deriva y no tiene que seguir sumando $340.000.
  await (await recibido(page, a)).fill('100000')
  await (await recibido(page, b)).fill('0')
  await (await recibido(page, c)).fill('110000')
  await expect(page.locator('[data-summary-received]')).toHaveText('$210.000')
  await expect(page.locator('[data-summary-balance]')).toHaveText(formatCOP(3 * price - 210_000))
  await expect(fila(page, b)).toContainText('Sin pagar')

  // Lo que no sirve se dice junto al campo, no se corrige y no deja revisar.
  await (await recibido(page, b)).fill('12,5')
  await expect(fila(page, b)).toContainText('Escribe el valor en pesos enteros, sin decimales.')
  await expect(page.locator('[data-summary-received]')).toHaveText('—')
  await (await recibido(page, b)).fill('-3')
  await expect(fila(page, b)).toContainText('El valor no puede ser negativo.')
  await (await recibido(page, b)).fill(String(price + 1))
  await expect(fila(page, b)).toContainText(`No puede pasar de ${formatCOP(price)}`)
  await expect(await recibido(page, b)).toHaveValue(String(price + 1))
  await expect(page.getByRole('button', { name: 'Revisar y confirmar' })).toBeDisabled()
  await (await recibido(page, b)).fill('')
  await expect(fila(page, b)).toContainText('Escribe cuánto recibiste: $0 si no recibiste nada.')
  await (await recibido(page, b)).fill('0')

  await revisar(page)
  const resumen = page.getByRole('dialog', { name: 'Revisa la venta' })
  await expect(resumen.getByRole('heading', { name: /^Se asignan a / })).toBeVisible()
  await expect(resumen.getByRole('heading', { name: 'Vuelven a tu catálogo' })).toBeVisible()
  await expect(resumen).toContainText(`${d} / 9401`)
  // Además de nombrar cada boleta, resume los recuentos (Notion V2 §16.3).
  await expect(resumen.locator('[data-review-counts]')).toHaveText(
    '2 abonadas · 1 sin pagar · 1 vuelve al catálogo',
  )
  await expect(resumen).toContainText('$210.000')
  // Doble clic: se guarda UNA vez.
  await resumen.getByRole('button', { name: 'Confirmar venta' }).dblclick()
  await expect(page.getByRole('heading', { level: 1, name: '¡Venta confirmada!' })).toBeVisible()
  await expect(page.getByText('Ya formaba parte de tus clientes.')).toBeVisible()
  await expect(page.getByText('Además, 1 boleta volvió a tu catálogo.')).toBeVisible()

  const filas = await boletas(id)
  expect(filas.map((f) => [f.status, f.paid, f.payment_status])).toEqual([
    ['assigned', '100000', 'partial'],
    ['assigned', '0', 'unpaid'],
    ['assigned', '110000', 'partial'],
    ['available', '0', 'unpaid'],
  ])
  const despues = await huella()
  expect(Number(despues.payments)).toBe(Number(antes.payments) + 1)
})

test('venta sin abono: se puede confirmar con $0, y la revisión dice la consecuencia', async ({
  page,
}) => {
  const id = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      `select id from buyer_requests
        where seller_id = $1 and payment_declared_at is null
          and assigned_count + returned_count < line_count order by created_at limit 1`,
      [sellerId],
    )
    return rows[0]!.id
  })
  const antes = await huella()
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)
  await expect(page.locator('[data-purchase-time-panel]')).toContainText('Pendiente de pago')
  await expect(page.getByText(/Todavía no ha avisado de un pago/)).toBeVisible()
  // Una sola boleta: sin acciones para todas, con Pago total en la propia boleta.
  await expect(page.getByRole('button', { name: 'Marcar todas como pagadas' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Pago total de la boleta/ })).toHaveCount(1)
  await expect(page.locator('[data-transaction-summary]')).toContainText(
    'Sin abono: las boletas se asignan y queda el saldo completo.',
  )

  await revisar(page)
  const resumen = page.getByRole('dialog', { name: 'Revisa la venta' })
  await expect(resumen).toContainText('sin abono: quedará pendiente su valor de')
  await expect(resumen).not.toContainText('Comprueba que recibiste')
  await resumen.getByRole('button', { name: 'Confirmar venta' }).click()
  await expect(page.getByRole('heading', { level: 1, name: '¡Venta confirmada!' })).toBeVisible()

  expect((await boletas(id)).map((f) => [f.status, f.paid])).toEqual([['assigned', '0']])
  // Sin dinero recibido no se crea ningún pago.
  expect((await huella()).payments).toBe(antes.payments)
})

test('resolución parcial: una queda pendiente, se dice «parcialmente confirmada» y se vuelve a ella', async ({
  page,
}) => {
  const [x, y] = ctx.diarios.slice(13, 15) as [string, string]
  const id = await crearSolicitud(ctx.ana.email, [x, y])
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)
  await (await recibido(page, x)).fill('50000')
  await page.getByRole('button', { name: new RegExp(`^Opciones de la boleta ${y} /`) }).click()
  await page
    .getByRole('dialog', { name: 'Opciones de la boleta' })
    .getByRole('button', { name: /^Dejar pendiente/ })
    .click()
  await expect(fila(page, y)).toContainText(
    'No se asignará ni se registrará dinero en esta operación.',
  )
  await expect(page.locator('[data-transaction-summary]')).toContainText('Sin asignar ahora')

  await revisar(page)
  const resumen = page.getByRole('dialog', { name: 'Revisa la venta' })
  await expect(resumen.getByRole('heading', { name: 'Quedan pendientes' })).toBeVisible()
  await resumen.getByRole('button', { name: 'Confirmar venta' }).click()

  await expect(
    page.getByRole('heading', { level: 1, name: 'Venta parcialmente confirmada' }),
  ).toBeVisible()
  await expect(page.getByText('Queda 1 boleta por atender en esta compra.')).toBeVisible()
  await page.getByRole('button', { name: 'Atender las pendientes' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Confirmar venta' })).toBeVisible()
  await expect(fila(page, y)).toBeVisible()
  await expect(fila(page, x)).toHaveCount(0)
  expect((await boletas(id)).map((f) => [f.status, f.paid])).toEqual([
    ['assigned', '50000'],
    ['available', '0'],
  ])
})

test('precio acordado: la rebaja se ve con el de la rifa tachado, y por debajo de lo recibido no deja confirmar', async ({
  page,
}) => {
  const x = ctx.diarios[15]!
  const id = await crearSolicitud(ctx.ana.email, [x])
  const vendedor = await signedInClient(ACCOUNTS.otherSeller)
  const { data: detalle, error } = await vendedor.rpc('seller_buyer_request_detail', {
    p_request_id: id,
  })
  if (error) throw new Error(error.message)
  const minimo = Number(detalle![0]!.min_sale_price)
  test.skip(minimo >= price, 'El vendedor de la suite no tiene margen de rebaja en esta rifa.')
  const rebajado = Math.max(minimo, price - 15_000)

  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)
  await (await recibido(page, x)).fill(String(price))
  await page.getByRole('button', { name: `Opciones de la boleta ${x} / 9401` }).click()
  await page
    .getByRole('dialog', { name: 'Opciones de la boleta' })
    .getByRole('button', { name: 'Editar precio' })
    .click()
  const dialogo = page.getByRole('dialog', { name: 'Precio de venta' })
  await expect(dialogo).toContainText('La rebaja sale de tu ganancia.')
  // Fuera de los límites reales no se aplica.
  await dialogo.getByLabel('Precio acordado').fill(String(minimo - 1))
  await expect(dialogo).toContainText('Escribe un precio entre')
  await expect(dialogo.getByRole('button', { name: 'Aplicar precio' })).toBeDisabled()
  await dialogo.getByLabel('Precio acordado').fill(String(rebajado))
  await expect(dialogo).toContainText('tendrás que corregirlo antes de confirmar')
  await dialogo.getByRole('button', { name: 'Aplicar precio' }).click()

  // El precio acordado se ve, con el de la rifa tachado como referencia.
  await expect(fila(page, x)).toContainText(formatCOP(rebajado))
  await expect(fila(page, x)).toContainText(`antes ${formatCOP(price)}`)
  // Lo recibido se conserva, el error lo dice junto al campo y no se puede revisar.
  await expect(await recibido(page, x)).toHaveValue(formatCOP(price).slice(1))
  await expect(fila(page, x)).toContainText(`No puede pasar de ${formatCOP(rebajado)}`)
  await expect(page.getByRole('button', { name: 'Revisar y confirmar' })).toBeDisabled()

  await page.getByRole('button', { name: `Pago total de la boleta ${x} / 9401` }).click()
  await revisar(page)
  const resumen = page.getByRole('dialog', { name: 'Revisa la venta' })
  await expect(resumen).toContainText(`Precio de venta ${formatCOP(rebajado)}`)
  await resumen.getByRole('button', { name: 'Confirmar venta' }).click()
  await expect(page.getByRole('heading', { level: 1, name: '¡Venta confirmada!' })).toBeVisible()

  const venta = await conDb(async (db) => {
    const { rows } = await db.query<{ sale: string; paid: string; status: string }>(
      `select t.sale_price::text sale, t.paid_amount::text paid, t.payment_status::text status
         from buyer_request_lines l join tickets t on t.id = l.ticket_id where l.request_id = $1`,
      [id],
    )
    return rows[0]!
  })
  expect(venta).toEqual({ sale: String(rebajado), paid: String(rebajado), status: 'paid' })
})

test('«No encuentro el pago»: requiere atención, conserva las boletas, y el comprador reenvía', async ({
  page,
}) => {
  const diario = ctx.diarios[8]!
  const id = await crearSolicitud(ctx.ana.email, [diario])
  await declarar(id)
  const antes = await huella()
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)

  await page.getByRole('button', { name: 'Opciones de la compra' }).click()
  const opciones = page.getByRole('dialog')
  await expect(opciones).toContainText(
    'Sus boletas siguen protegidas y no se registra ningún pago.',
  )
  await opciones.getByRole('button', { name: 'No encuentro el pago' }).click()
  await expect(
    page.getByText('Quedó marcada: el comprador ya ve que debe revisar su pago.'),
  ).toBeVisible()
  await expect(page.locator('[data-purchase-time-panel]')).toContainText('Requiere atención')
  await expect(page.getByText(/Marcaste que no encuentras el pago/)).toBeVisible()

  // Ni dinero ni inventario: la boleta sigue reservada y fuera del catálogo.
  const sinDinero = await huella()
  expect([sinDinero.payments, sinDinero.allocations]).toEqual([antes.payments, antes.allocations])
  expect((await boletas(id))[0]!.status).toBe('available')
  const viva = await conDb(async (db) => {
    const { rows } = await db.query<{ n: string }>(
      `select count(*) n from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
        where l.request_id = $1 and h.ended_at is null and h.expires_at = 'infinity'`,
      [id],
    )
    return rows[0]!.n
  })
  expect(viva).toBe('1')
  // Ya marcada, la opción no se vuelve a ofrecer.
  await page.getByRole('button', { name: 'Opciones de la compra' }).click()
  await expect(
    page.getByRole('dialog').getByRole('button', { name: 'No encuentro el pago' }),
  ).toHaveCount(0)
  await page.getByRole('dialog').getByRole('button', { name: 'Volver', exact: true }).click()

  // El comprador lo lee sin que nadie lo culpe, y reenvía su comprobante.
  await page.context().clearCookies()
  await page
    .context()
    .route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<p>WhatsApp (doble)</p>' }),
    )
  await page.goto(`/comprador/solicitudes/${id}`)
  await ingresarComprador(page, ctx.ana.email)
  await page.waitForURL(`**/comprador/solicitudes/${id}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Requiere atención')
  await expect(page.getByText(/no encuentra tu pago\. Revisa tu comprobante/)).toBeVisible()
  await expect(
    page.getByText(/Tus boletas siguen protegidas\. Comprueba que la transferencia/),
  ).toBeVisible()
  const [chat] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'Reenviar comprobante por WhatsApp' }).click(),
  ])
  await chat.close()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Por confirmar')

  const avisos = await conDb(async (db) => {
    const { rows } = await db.query<{ n: string }>(
      "select count(*) n from notifications where entity_id = $1 and kind = 'buyer_request.payment_resent'",
      [id],
    )
    return rows[0]!.n
  })
  expect(avisos).toBe('1')
  const final = await huella()
  expect([final.payments, final.allocations]).toEqual([antes.payments, antes.allocations])
})

test('las siete medidas del vendedor: sin desbordes, con su captura', async ({ page }) => {
  const [x, y, z] = ctx.diarios.slice(9, 12) as [string, string, string]
  const editor = await crearSolicitud(ctx.ana.email, [x, y, z])
  await declarar(editor)
  await crearSolicitud(ctx.ana.email, [ctx.diarios[12]!])
  await loginAs(page, ACCOUNTS.otherSeller)
  // Las pantallas del vendedor no dejan errores en la consola: ni de React ni de la página.
  const errores: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error' && !/_next\/hmr|WebSocket/.test(message.text())) {
      errores.push(message.text().slice(0, 600))
    }
  })
  page.on('pageerror', (error) => errores.push(error.message.slice(0, 400)))

  for (const width of [320, 375, 390, 768, 1024, 1360, 1600]) {
    await page.setViewportSize({ width, height: width < 768 ? 800 : 900 })

    await page.goto('/seller/carritos')
    await expect(page.getByRole('heading', { level: 1, name: 'Ventas pendientes' })).toBeVisible()
    expect(await desborde(page), `lista a ${width}`).toBeLessThanOrEqual(1)
    await page.screenshot({
      path: path.join(SHOTS, `ventas-pendientes-${width}.png`),
      fullPage: true,
    })

    await page.goto(`/seller/carritos/${editor}`)
    await expect(page.getByRole('heading', { level: 1, name: 'Confirmar venta' })).toBeVisible()
    // El editor está listo cuando su botón deja de decir «Preparando el formulario…».
    // Capturar antes deja en los campos el estilo con que Playwright oculta el cursor,
    // y React lo señala como una diferencia de hidratación que no es del producto.
    await expect(page.getByRole('button', { name: 'Revisar y confirmar' })).toBeEnabled()
    expect(await desborde(page), `editor a ${width}`).toBeLessThanOrEqual(1)
    await page.screenshot({
      path: path.join(SHOTS, `confirmar-venta-${width}.png`),
      fullPage: true,
    })

    await page.getByRole('button', { name: 'Repartir un pago' }).click()
    await page.getByLabel('Monto a repartir').fill('200000')
    await page.getByRole('button', { name: 'Aplicar reparto' }).click()
    await expect(page.locator('[data-summary-received]')).toHaveText('$200.000')
    expect(await desborde(page), `editor con abonos a ${width}`).toBeLessThanOrEqual(1)
    await page.screenshot({
      path: path.join(SHOTS, `confirmar-venta-abonos-${width}.png`),
      fullPage: true,
    })

    await revisar(page)
    await expect(page.getByRole('dialog', { name: 'Revisa la venta' })).toBeVisible()
    await page.screenshot({ path: path.join(SHOTS, `confirmar-venta-resumen-${width}.png`) })
    await page.getByRole('dialog').getByRole('button', { name: 'Volver a editar' }).click()
  }
  expect(errores, errores.join('\n')).toEqual([])
})
