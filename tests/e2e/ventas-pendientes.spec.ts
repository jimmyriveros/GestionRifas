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

const SHOTS = path.join('build', 'purchase-sales-v2', 'p02', 'capturas')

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
  page.getByRole('listitem').filter({ hasText: new RegExp(`^${diario} / `) })

async function recibido(page: Page, diario: string) {
  return page.getByLabel(new RegExp(`^Recibido por la boleta ${diario} /`))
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
  await expect(page.getByRole('main').getByText('Por confirmar', { exact: true })).toBeVisible()
  await expect(page.getByText(/el aviso no es un pago/)).toBeVisible()
  expect(espera).toBeTruthy()
})

test('pago completo: marcar todas, una confirmación, y el dinero queda en la base', async ({
  page,
}) => {
  const id = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      'select id from buyer_requests where seller_id = $1 and payment_declared_at is not null order by created_at desc limit 1',
      [sellerId],
    )
    return rows[0]!.id
  })
  const antes = await huella()
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)

  // El cliente se resuelve solo: es nuevo y se dice.
  await expect(page.getByText('Se agregará a tus clientes al confirmar la venta.')).toBeVisible()
  await expect(page.getByRole('radio')).toHaveCount(0)

  await page.getByRole('button', { name: 'Marcar todas como pagadas' }).click()
  for (const diario of ctx.diarios.slice(1, 3)) {
    await expect(fila(page, diario)).toContainText('Pagada')
  }
  await expect(page.getByText('Total recibido').first()).toBeVisible()
  await page.getByRole('button', { name: 'Confirmar venta' }).click()

  const resumen = page.getByRole('dialog')
  await expect(resumen).toContainText('2 boletas pagadas')
  await expect(resumen).toContainText(formatCOP(2 * price))
  await expect(resumen).toContainText('(cliente nuevo)')
  await expect(resumen).toContainText('Un comprobante que te envíen no registra el pago.')
  // Nada se guardó todavía: el resumen no es la venta.
  expect((await huella()).payments).toBe(antes.payments)
  await resumen.getByRole('button', { name: 'Confirmar y guardar' }).click()

  await expect(page.getByText('Operación guardada')).toBeVisible()
  const filas = await boletas(id)
  expect(filas.map((f) => [f.status, f.paid, f.payment_status])).toEqual([
    ['assigned', String(price), 'paid'],
    ['assigned', String(price), 'paid'],
  ])
  const despues = await huella()
  expect(Number(despues.payments)).toBe(Number(antes.payments) + 1)

  // Después de confirmar: al cliente y a sus boletas, sin una sección de «Mis ventas».
  await expect(page.getByRole('link', { name: 'Ver el cliente' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver sus boletas' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Mis ventas/ })).toHaveCount(0)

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

test('abono global repartido por igual, monto por boleta, una devuelta, y un monto de más no cambia nada', async ({
  page,
}) => {
  const [a, b, c, d] = ctx.diarios.slice(3, 7) as [string, string, string, string]
  const id = await crearSolicitud(ctx.ana.email, [a, b, c, d])
  await declarar(id)
  const antes = await huella()
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)

  // Ya es cliente suyo desde la venta anterior: se resuelve solo.
  await expect(page.getByText('Ya forma parte de tus clientes.')).toBeVisible()

  // La cuarta boleta se devuelve dentro de la misma operación.
  await page.getByRole('button', { name: new RegExp(`^Más opciones de la boleta ${d} /`) }).click()
  await page.getByRole('menuitemradio', { name: 'Devolver al catálogo' }).click()
  await expect(fila(page, d)).toContainText('Vuelve a tu catálogo al confirmar.')

  // Un monto mayor que las boletas: se dice el máximo y NO se reparte nada.
  const global = page.getByLabel('Monto total recibido')
  await global.fill(String(3 * price + 1))
  await page.getByRole('button', { name: 'Distribuir' }).click()
  await expect(page.getByText(/Ese monto supera el valor de las boletas/)).toBeVisible()
  await expect(await recibido(page, a)).toHaveValue(/^\$?\s?0$/)

  // $150.000 entre tres: $50.000 cada una, abonadas.
  await global.fill('150000')
  await page.getByRole('button', { name: 'Distribuir' }).click()
  await expect(page.getByText('$150.000 repartidos entre 3 boletas.')).toBeVisible()
  for (const diario of [a, b, c]) await expect(fila(page, diario)).toContainText('Abonada')

  // Se puede cambiar cada monto: una queda pagada y otra sin abono.
  await (await recibido(page, a)).fill(String(price))
  await (await recibido(page, c)).fill('0')
  await expect(fila(page, a)).toContainText('Pagada')
  await expect(fila(page, c)).toContainText('Sin pagar')
  // Por encima del precio se dice y no deja confirmar; no se recorta solo.
  await (await recibido(page, b)).fill(String(price + 1))
  await expect(fila(page, b)).toContainText('No puede pasar de')
  await expect(page.getByRole('button', { name: 'Confirmar venta' })).toBeDisabled()
  await (await recibido(page, b)).fill('50000')

  await page.getByRole('button', { name: 'Confirmar venta' }).click()
  const resumen = page.getByRole('dialog')
  await expect(resumen).toContainText('1 boleta pagada')
  await expect(resumen).toContainText('1 boleta abonada')
  await expect(resumen).toContainText('1 boleta sin pagar')
  await expect(resumen).toContainText('1 boleta vuelve a tu catálogo')
  await expect(resumen).toContainText(formatCOP(price + 50000))
  // Doble clic: se guarda UNA vez.
  await resumen.getByRole('button', { name: 'Confirmar y guardar' }).dblclick()
  await expect(page.getByText('Operación guardada')).toBeVisible()

  const filas = await boletas(id)
  expect(filas.map((f) => [f.status, f.paid, f.payment_status])).toEqual([
    ['assigned', String(price), 'paid'],
    ['assigned', '50000', 'partial'],
    ['assigned', '0', 'unpaid'],
    ['available', '0', 'unpaid'],
  ])
  const despues = await huella()
  expect(Number(despues.payments)).toBe(Number(antes.payments) + 1)
})

test('venta sin abono: se puede confirmar con $0, y el resumen lo dice', async ({ page }) => {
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
  await expect(page.getByRole('main').getByText('Pendiente de pago', { exact: true })).toBeVisible()
  await expect(page.getByText(/Todavía no ha avisado de un pago/)).toBeVisible()

  await page.getByRole('button', { name: 'Confirmar venta' }).click()
  const resumen = page.getByRole('dialog')
  await expect(resumen).toContainText('1 boleta sin pagar')
  await expect(resumen).toContainText(
    'Sin abono: las boletas se asignan y queda el saldo completo.',
  )
  await resumen.getByRole('button', { name: 'Confirmar y guardar' }).click()
  await expect(page.getByText('Operación guardada')).toBeVisible()

  expect((await boletas(id)).map((f) => [f.status, f.paid])).toEqual([['assigned', '0']])
  // Sin dinero recibido no se crea ningún pago.
  expect((await huella()).payments).toBe(antes.payments)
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
  await expect(page.getByRole('main').getByText('Requiere atención', { exact: true })).toBeVisible()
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
    await expect(page.getByRole('button', { name: 'Confirmar venta' })).toBeEnabled()
    expect(await desborde(page), `editor a ${width}`).toBeLessThanOrEqual(1)
    await page.screenshot({
      path: path.join(SHOTS, `confirmar-venta-${width}.png`),
      fullPage: true,
    })

    await page.getByLabel('Monto total recibido').fill('200000')
    await page.getByRole('button', { name: 'Distribuir' }).click()
    await expect(page.getByText(/repartidos entre 3 boletas/)).toBeVisible()
    expect(await desborde(page), `editor con abonos a ${width}`).toBeLessThanOrEqual(1)
    await page.screenshot({
      path: path.join(SHOTS, `confirmar-venta-abonos-${width}.png`),
      fullPage: true,
    })

    await page.getByRole('button', { name: 'Confirmar venta' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.screenshot({ path: path.join(SHOTS, `confirmar-venta-resumen-${width}.png`) })
    await page.getByRole('dialog').getByRole('button', { name: 'Volver', exact: true }).click()
  }
  expect(errores, errores.join('\n')).toEqual([])
})
