import fs from 'node:fs'
import path from 'node:path'

import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'

import { formatCOP } from '../../src/lib/money'
import { raffleTicketPrice, signedInClient } from './db-setup'
import { ACCOUNTS, loginAs } from './fixtures'
import {
  conDb,
  crearCuentas,
  crearSolicitud,
  ingresarComprador,
  limpiarPago,
  PASSWORD,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * P03 de Purchase & Sales Experience V2 — Rifas Realtime Sync (D-280, 0094).
 *
 * DOS CONTEXTOS DE NAVEGADOR DE VERDAD, comprador y vendedor, cada uno con su
 * sesión. Ninguna prueba recarga la página que observa: una marca puesta en
 * `window` antes del cambio tiene que seguir ahí después, y un `page.reload()`
 * o una navegación la borrarían.
 *
 * El dinero y los estados se comprueban en la base; la pantalla solo tiene que
 * enseñarlos sin que nadie toque nada.
 */
test.describe.configure({ mode: 'serial' })

const OUT = path.join('build', 'purchase-sales-v2', 'p03')
const SHOTS = path.join(OUT, 'capturas-e2e')
const LATENCY_FILE = path.join(OUT, 'latencia-e2e.json')

let ctx: PagoContext
let price: number
const latencias: { escenario: string; ms: number }[] = []

test.beforeAll(async () => {
  ctx = await prepararPago(26)
  await crearCuentas(ctx)
  price = await raffleTicketPrice(ctx.refs)
  fs.mkdirSync(SHOTS, { recursive: true })
})

test.afterAll(async () => {
  if (latencias.length > 0) fs.writeFileSync(LATENCY_FILE, JSON.stringify(latencias, null, 2))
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

/** Una sesión de comprador en SU contexto, ya en la dirección pedida. */
async function comprador(browser: Browser, email: string, ruta: string) {
  const context = await browser.newContext()
  const page = await context.newPage()
  await page.goto(ruta)
  await ingresarComprador(page, email)
  await page.waitForURL(`**${ruta}`)
  return { context, page }
}

/** Una sesión de vendedor (el vendedor 2 de la siembra) en SU contexto. */
async function vendedor(browser: Browser, ruta: string) {
  const context = await browser.newContext()
  const page = await context.newPage()
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(ruta)
  return { context, page }
}

/** Marca la página: si se recarga o navega, la marca desaparece. */
async function marcar(page: Page) {
  await page.evaluate(() => {
    ;(window as unknown as { __sinRecargar?: number }).__sinRecargar = Date.now()
  })
}

async function sigueSinRecargar(page: Page) {
  return page.evaluate(
    () => typeof (window as unknown as { __sinRecargar?: number }).__sinRecargar === 'number',
  )
}

/** Espera a que el canal privado esté unido: sin eso, la prueba mediría el refresco de reserva. */
async function canalUnido(page: Page) {
  await page.waitForFunction(() => document.querySelector('[data-sync-state="joined"]') !== null)
}

const recibido = (page: Page, diario: string) =>
  page.getByLabel(new RegExp(`^Dinero recibido por esta boleta \\(boleta ${diario} /`))

async function cerrar(...contexts: BrowserContext[]) {
  for (const context of contexts) await context.close()
}

test('RT03 · el vendedor confirma $120.000 + $50.000 y el comprador pasa a «Compra confirmada» sin recargar', async ({
  browser,
}) => {
  const [a, b] = ctx.diarios.slice(0, 2) as [string, string]
  const id = await crearSolicitud(ctx.ana.email, [a, b])
  expect(await declarar(id)).toBe('declared')

  const dario = await comprador(browser, ctx.ana.email, `/comprador/solicitudes/${id}`)
  const julian = await vendedor(browser, `/seller/carritos/${id}`)

  // El comprador está en «Por confirmar», con el total de su compra.
  await expect(dario.page.getByRole('heading', { level: 1 })).toHaveText('Por confirmar')
  await canalUnido(dario.page)
  await marcar(dario.page)
  await dario.page.screenshot({ path: path.join(SHOTS, 'rt03-1-comprador-por-confirmar.png') })

  // El vendedor registra $120.000 en la primera y $50.000 en la segunda.
  await expect(
    julian.page.getByRole('heading', { level: 1, name: 'Confirmar venta' }),
  ).toBeVisible()
  await recibido(julian.page, a).fill(String(price))
  await recibido(julian.page, b).fill('50000')
  await recibido(julian.page, b).blur()
  await expect(julian.page.locator('[data-summary-received]')).toHaveText(formatCOP(price + 50_000))
  await julian.page.getByRole('button', { name: 'Revisar y confirmar' }).click()
  const resumen = julian.page.getByRole('dialog', { name: 'Revisa la venta' })
  await expect(resumen).toContainText(formatCOP(price + 50_000))

  const t0 = Date.now()
  await resumen.getByRole('button', { name: 'Confirmar venta' }).click()

  // El comprador, sin tocar nada: nueva etapa, estados por boleta y saldo.
  await expect(dario.page.getByRole('heading', { level: 1 })).toHaveText('Compra confirmada', {
    timeout: 10_000,
  })
  const visto = Date.now()
  await expect(
    julian.page.getByRole('heading', { level: 1, name: '¡Venta confirmada!' }),
  ).toBeVisible()
  latencias.push({
    escenario: 'RT03 clic del vendedor → comprador ve «Compra confirmada»',
    ms: visto - t0,
  })

  expect(await sigueSinRecargar(dario.page)).toBe(true)
  await expect(dario.page.getByText('Pagada', { exact: true })).toBeVisible()
  await expect(dario.page.getByText('Abonada', { exact: true })).toBeVisible()
  await expect(
    dario.page.getByText(formatCOP(2 * price - price - 50_000), { exact: true }).first(),
  ).toBeVisible()
  await expect(dario.page.getByRole('link', { name: /Ver (mis )?boletas/ }).first()).toBeVisible()
  await expect(dario.page.getByRole('dialog')).toHaveCount(0)
  await dario.page.screenshot({ path: path.join(SHOTS, 'rt03-2-comprador-confirmada.png') })
  await julian.page.screenshot({ path: path.join(SHOTS, 'rt03-3-vendedor-confirmada.png') })

  // La base dice lo mismo: una pagada, una abonada con $50.000, y un solo pago.
  const filas = await conDb(async (db) => {
    const { rows } = await db.query<{ paid: string; payment_status: string }>(
      `select t.paid_amount::text paid, t.payment_status
         from buyer_request_lines l join tickets t on t.id = l.ticket_id
        where l.request_id = $1 order by l.position`,
      [id],
    )
    return rows
  })
  expect(filas).toEqual([
    { paid: String(price), payment_status: 'paid' },
    { paid: '50000', payment_status: 'partial' },
  ])

  await cerrar(dario.context, julian.context)
})

// ---------------------------------------------------------------------------
// Ayudantes de los demás escenarios: una de las dos partes actúa con SU sesión
// real por la API (las mismas RPC que llama la aplicación) y la otra se observa
// en su navegador, sin recargar.
// ---------------------------------------------------------------------------
async function lineasDe(requestId: string) {
  return conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      'select id from buyer_request_lines where request_id = $1 order by position',
      [requestId],
    )
    return rows.map((r) => r.id)
  })
}

async function clienteVinculado(requestId: string) {
  return conDb(async (db) => {
    const { rows } = await db.query<{ client_id: string }>(
      `select k.client_id from buyer_client_links k
         join buyer_requests r on r.buyer_account_id = k.buyer_account_id and r.seller_id = k.seller_id
        where r.id = $1 and k.status = 'active'`,
      [requestId],
    )
    return rows[0]?.client_id
  })
}

/** El vendedor 2 atiende con su sesión: importes por línea, o `null` para dejarla pendiente. */
async function atenderCon(requestId: string, montos: (number | null | 'return')[]) {
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const ids = await lineasDe(requestId)
  const vinculo = await clienteVinculado(requestId)
  type Linea = { line_id: string; action: 'assign' | 'return'; amount?: number }
  const lines: Linea[] = []
  montos.forEach((monto, i) => {
    if (monto === null) return
    if (monto === 'return') lines.push({ line_id: ids[i]!, action: 'return' })
    else lines.push({ line_id: ids[i]!, action: 'assign', amount: monto })
  })
  const assigns = lines.some((l) => l.action === 'assign')
  const { error } = await seller.rpc('seller_process_buyer_request', {
    p_request_id: requestId,
    p_operation_id: crypto.randomUUID(),
    p_lines: lines,
    p_client_mode: assigns ? (vinculo ? 'linked' : 'new') : undefined,
    p_client_id: assigns && vinculo ? vinculo : undefined,
    p_payment_method: 'transfer',
  })
  if (error) throw new Error(error.message)
  return Date.now()
}

async function boletaComprada(requestId: string, posicion = 0) {
  return conDb(async (db) => {
    const { rows } = await db.query<{ id: string; ticket_id: string; client_id: string }>(
      `select p.id, p.ticket_id, p.client_id from buyer_purchases p
         join buyer_request_lines l on l.id = p.request_line_id
        where l.request_id = $1 order by l.position offset $2 limit 1`,
      [requestId, posicion],
    )
    return rows[0]!
  })
}

async function abonar(boleta: { ticket_id: string; client_id: string }, amount: number) {
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const { error } = await seller.rpc('register_payment', {
    p_operation_id: crypto.randomUUID(),
    p_confirm_new: true,
    p_client_id: boleta.client_id,
    p_total_amount: amount,
    p_allocations: [{ ticket_id: boleta.ticket_id, amount }],
    p_payment_method: 'transfer',
  })
  if (error) throw new Error(error.message)
  return Date.now()
}

const etapa = (page: Page) => page.getByRole('heading', { level: 1 })
const campana = (page: Page) => page.locator('[data-notification-bell]')

/**
 * Cuántas veces se volvió a pedir la pantalla al servidor (RSC) desde que se
 * empezó a contar. Las PRECARGAS de enlaces que Next hace en una compilación de
 * producción no cuentan: no son un refresco de lo que se está viendo.
 */
function contarRefrescos(page: Page) {
  let n = 0
  const onRequest = (request: { url(): string; headers(): Record<string, string> }) => {
    const headers = request.headers()
    if (headers['next-router-prefetch'] !== undefined) return
    if (headers['rsc'] === '1' || request.url().includes('_rsc=')) n += 1
  }
  page.on('request', onRequest)
  return { get: () => n, stop: () => page.off('request', onRequest) }
}

test('RT01 · RT02 · una compra nueva y su pago avisado aparecen en «Ventas pendientes» con su contador, sin recargar', async ({
  browser,
}) => {
  const julian = await vendedor(browser, '/seller/carritos')
  await expect(etapa(julian.page)).toHaveText('Ventas pendientes')
  await canalUnido(julian.page)
  await marcar(julian.page)
  const antes = await julian.page
    .getByRole('region', { name: 'Pendientes de pago' })
    .getByRole('listitem')
    .count()

  // 1–2. El comprador inicia una compra: aparece sola.
  const t0 = Date.now()
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(2, 4))
  const pendientes = julian.page.getByRole('region', { name: 'Pendientes de pago' })
  await expect(pendientes.getByRole('listitem')).toHaveCount(antes + 1, { timeout: 10_000 })
  latencias.push({
    escenario: 'RT01 compra enviada → vendedor la ve en la lista',
    ms: Date.now() - t0,
  })
  await expect(pendientes).toContainText('Esperando el pago del cliente')

  // 3–4. El comprador avisa de su pago: cambia de sección y sube el contador.
  const t1 = Date.now()
  expect(await declarar(id)).toBe('declared')
  const porConfirmar = julian.page.getByRole('region', { name: 'Por confirmar' })
  await expect(porConfirmar).toContainText('Avisó de su pago: revísalo', { timeout: 10_000 })
  latencias.push({
    escenario: 'RT02 pago avisado → vendedor ve «Por confirmar»',
    ms: Date.now() - t1,
  })
  await expect(julian.page.getByText(/\d+ por atender/).first()).toBeAttached()
  // 9. La campana del vendedor también: el aviso llegó sin navegar.
  await expect(campana(julian.page)).toHaveAccessibleName(/Novedades: \d+ sin leer/)
  expect(await sigueSinRecargar(julian.page)).toBe(true)
  await julian.page.screenshot({ path: path.join(SHOTS, 'rt02-vendedor-por-confirmar.png') })

  // 8. Al confirmarla, sale sola de la lista.
  const filas = await porConfirmar.getByRole('listitem').count()
  await atenderCon(id, [price, price])
  await expect(
    julian.page.getByRole('region', { name: 'Por confirmar' }).getByRole('listitem'),
  ).toHaveCount(filas - 1, { timeout: 10_000 })
  expect(await sigueSinRecargar(julian.page)).toBe(true)
  await cerrar(julian.context)
})

test('RT04 · RT05 · confirmación parcial y sin abono: el comprador ve qué es suyo y qué sigue pendiente', async ({
  browser,
}) => {
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(4, 6))
  await declarar(id)
  const dario = await comprador(browser, ctx.ana.email, `/comprador/solicitudes/${id}`)
  await expect(etapa(dario.page)).toHaveText('Por confirmar')
  await canalUnido(dario.page)
  await marcar(dario.page)

  // Una sola boleta, sin abono.
  await atenderCon(id, [0, null])
  await expect(dario.page.getByText('1 boleta ya es tuya; 1 sigue en proceso.')).toBeVisible({
    timeout: 10_000,
  })
  await expect(dario.page.getByText('Confirmada', { exact: true })).toBeVisible()
  // No se presenta como una confirmación completa.
  await expect(etapa(dario.page)).not.toHaveText('Compra confirmada')

  // La otra, también sin abono: confirmada, con el saldo completo de las dos.
  await atenderCon(id, [null, 0])
  await expect(etapa(dario.page)).toHaveText('Compra confirmada', { timeout: 10_000 })
  await expect(dario.page.getByText('Sin pagar', { exact: true })).toHaveCount(2)
  await expect(dario.page.locator('[data-confirmed-balance]')).toContainText(formatCOP(2 * price))
  expect(await sigueSinRecargar(dario.page)).toBe(true)
  await cerrar(dario.context)
})

test('RT06 · RT07 · un abono y el último saldo actualizan la boleta del comprador, y cada uno avisa una vez', async ({
  browser,
}) => {
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(6, 7))
  await atenderCon(id, [0])
  const boleta = await boletaComprada(id)
  const dario = await comprador(browser, ctx.ana.email, `/comprador/boletas/${boleta.id}`)
  await expect(dario.page.getByText('Sin pagar', { exact: true }).first()).toBeVisible()
  await canalUnido(dario.page)
  await marcar(dario.page)

  const t0 = await abonar(boleta, 40_000)
  await expect(dario.page.getByText('Abonada', { exact: true }).first()).toBeVisible({
    timeout: 10_000,
  })
  latencias.push({ escenario: 'RT06 abono guardado → comprador ve «Abonada»', ms: Date.now() - t0 })
  await expect(
    dario.page.getByText(formatCOP(price - 40_000), { exact: true }).first(),
  ).toBeVisible()

  const t1 = await abonar(boleta, price - 40_000)
  await expect(dario.page.getByText('Pagada', { exact: true }).first()).toBeVisible({
    timeout: 10_000,
  })
  latencias.push({
    escenario: 'RT07 último abono guardado → comprador ve «Pagada»',
    ms: Date.now() - t1,
  })
  expect(await sigueSinRecargar(dario.page)).toBe(true)

  // Dos avisos, uno por pago: «registró un abono» y «quedó pagada». Nunca tres.
  const avisos = await conDb(async (db) => {
    const { rows } = await db.query<{ kind: string }>(
      'select kind from buyer_notifications where entity_id = $1 order by created_at',
      [boleta.id],
    )
    return rows.map((r) => r.kind)
  })
  expect(avisos).toEqual(['payment.registered', 'payment.ticket_paid'])
  await dario.page.screenshot({ path: path.join(SHOTS, 'rt07-comprador-boleta-pagada.png') })
  await cerrar(dario.context)
})

test('RT08 · «No encuentro el pago» cambia la compra del comprador a «Requiere atención» y conserva sus boletas', async ({
  browser,
}) => {
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(7, 8))
  await declarar(id)
  const dario = await comprador(browser, ctx.ana.email, `/comprador/solicitudes/${id}`)
  await expect(etapa(dario.page)).toHaveText('Por confirmar')
  await canalUnido(dario.page)
  await marcar(dario.page)

  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const { error } = await seller.rpc('seller_flag_buyer_request', { p_request_id: id })
  expect(error).toBeNull()

  await expect(etapa(dario.page)).toHaveText('Requiere atención', { timeout: 10_000 })
  await expect(dario.page.getByText(/no encuentra tu pago/)).toBeVisible()
  expect(await sigueSinRecargar(dario.page)).toBe(true)
  const vivas = await conDb(async (db) => {
    const { rows } = await db.query<{ n: string }>(
      `select count(*) n from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
        where l.request_id = $1 and h.ended_at is null`,
      [id],
    )
    return Number(rows[0]!.n)
  })
  expect(vivas).toBe(1)
  await atenderCon(id, [price])
  await cerrar(dario.context)
})

test('RT09 · RT11 · una reserva vencida y una compra cancelada actualizan los dos portales', async ({
  browser,
}) => {
  const vencida = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(8, 9))
  const cancelada = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(9, 10))
  const dario = await comprador(browser, ctx.ana.email, `/comprador/solicitudes/${vencida}`)
  const julian = await vendedor(browser, '/seller/carritos')
  await expect(etapa(dario.page)).toHaveText('Pendiente de pago')
  await canalUnido(dario.page)
  await canalUnido(julian.page)
  await marcar(dario.page)
  await marcar(julian.page)
  const pendientes = julian.page.getByRole('region', { name: 'Pendientes de pago' })
  const antes = await pendientes.getByRole('listitem').count()

  // La reserva vence sin pago: el cron la marca, y la marca publica a los dos.
  await conDb(async (db) => {
    await db.query(
      `update ticket_holds h set started_at = now() - interval '2 hours', expires_at = now() - interval '1 minute'
         from buyer_request_lines l where l.request_id = $1 and h.id = l.hold_id and h.ended_at is null`,
      [vencida],
    )
    await db.query(
      `update buyer_requests set submitted_at = now() - interval '2 hours', expires_at = now() - interval '1 minute'
        where id = $1`,
      [vencida],
    )
    await db.query('select process_expired_buyer_requests()')
  })
  await expect(etapa(dario.page)).toHaveText('Vencida', { timeout: 10_000 })
  await expect(pendientes.getByRole('listitem')).toHaveCount(antes - 1, { timeout: 10_000 })

  // El comprador cancela la otra: sale de la lista del vendedor.
  const buyer = await signedInClient(ctx.ana.email, PASSWORD)
  const { error } = await buyer.rpc('buyer_cancel_request', { p_request_id: cancelada })
  expect(error).toBeNull()
  await expect(pendientes.getByRole('listitem')).toHaveCount(antes - 2, { timeout: 10_000 })
  expect(await sigueSinRecargar(dario.page)).toBe(true)
  expect(await sigueSinRecargar(julian.page)).toBe(true)
  await cerrar(dario.context, julian.context)
})

test('RT12 · RT14 · el comprador sin conexión durante la confirmación ve «Compra confirmada» al recuperarla', async ({
  browser,
}) => {
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(10, 11))
  await declarar(id)
  const dario = await comprador(browser, ctx.ana.email, `/comprador/solicitudes/${id}`)
  await expect(etapa(dario.page)).toHaveText('Por confirmar')
  await canalUnido(dario.page)
  await marcar(dario.page)

  await dario.context.setOffline(true)
  await atenderCon(id, [price])
  await dario.page.waitForTimeout(2_000)
  // Sin conexión no llegó nada: sigue diciendo lo de antes.
  await expect(etapa(dario.page)).toHaveText('Por confirmar')

  await dario.context.setOffline(false)
  await expect(etapa(dario.page)).toHaveText('Compra confirmada', { timeout: 20_000 })
  expect(await sigueSinRecargar(dario.page)).toBe(true)
  await cerrar(dario.context)
})

test('RT13 · RT15 · con el canal caído, volver a la pestaña —como al regresar de WhatsApp— trae el estado vigente', async ({
  browser,
}) => {
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(11, 12))
  const context = await browser.newContext()
  // El canal de tiempo real no llega a abrirse en este contexto.
  await context.routeWebSocket(/\/realtime\/v1\//, (ws) => ws.close())
  const page = await context.newPage()
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)
  await expect(page.locator('[data-purchase-time-panel]')).toContainText('Pendiente de pago')
  await marcar(page)

  expect(await declarar(id)).toBe('declared')
  await page.waitForTimeout(1_500)
  await expect(page.locator('[data-purchase-time-panel]')).toContainText('Pendiente de pago')

  // Volver a la pestaña revalida, con o sin canal.
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.locator('[data-purchase-time-panel]')).toContainText('Por confirmar', {
    timeout: 10_000,
  })
  expect(await sigueSinRecargar(page)).toBe(true)
  await atenderCon(id, [price])
  await context.close()
})

test('RT16 · RT17 · dos pestañas y otro dispositivo con la misma cuenta reciben el mismo cambio, sin duplicar boletas', async ({
  browser,
}) => {
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(12, 13))
  await declarar(id)
  const uno = await comprador(browser, ctx.ana.email, `/comprador/solicitudes/${id}`)
  const pestana = await uno.context.newPage()
  await pestana.goto('/comprador/boletas')
  const otro = await comprador(browser, ctx.ana.email, '/comprador/boletas')
  for (const page of [uno.page, pestana, otro.page]) {
    await canalUnido(page)
    await marcar(page)
  }
  const diario = ctx.diarios[12]!
  const boleta = (page: Page) => page.getByText(`${diario} / 9401`, { exact: true })
  // Antes: está en proceso, todavía no es una boleta confirmada.
  for (const page of [pestana, otro.page]) {
    await expect(page.getByRole('heading', { name: 'Compras en proceso' })).toBeVisible()
  }

  await atenderCon(id, [price])
  await expect(etapa(uno.page)).toHaveText('Compra confirmada', { timeout: 10_000 })
  for (const page of [pestana, otro.page]) {
    // Sale de «Compras en proceso» y entra como boleta confirmada, UNA vez.
    await expect(page.getByRole('heading', { name: 'Compras en proceso' })).toHaveCount(0, {
      timeout: 10_000,
    })
    await expect(boleta(page)).toHaveCount(1)
    expect(await sigueSinRecargar(page)).toBe(true)
  }
  await cerrar(uno.context, otro.context)
})

test('RT20 · al cerrar sesión se cierra el canal; otra cuenta en el mismo navegador no hereda nada', async ({
  browser,
}) => {
  const context = await browser.newContext()
  const page = await context.newPage()
  const abiertos = new Set<unknown>()
  page.on('websocket', (ws) => {
    if (!ws.url().includes('/realtime/v1/')) return
    abiertos.add(ws)
    ws.on('close', () => abiertos.delete(ws))
  })
  await page.goto('/comprador/boletas')
  await ingresarComprador(page, ctx.ana.email)
  await page.waitForURL('**/comprador/boletas')
  await canalUnido(page)
  expect(abiertos.size).toBe(1)

  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await page.waitForURL('**/comprador/ingresar**')
  await expect.poll(() => abiertos.size).toBe(0)

  // La otra cuenta abre SU canal, y el token que recibe es el suyo.
  await ingresarComprador(page, ctx.beto.email)
  await page.waitForURL('**/comprador/boletas')
  await canalUnido(page)
  const token = await page.evaluate(async () => (await fetch('/api/realtime/token')).json())
  expect(token.userId).toBe(ctx.beto.authId)
  expect(token.userId).not.toBe(ctx.ana.authId)

  // Una compra de la primera cuenta no mueve nada en la pantalla de la segunda.
  const refrescos = contarRefrescos(page)
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(13, 14))
  await page.waitForTimeout(2_000)
  expect(refrescos.get()).toBe(0)
  refrescos.stop()
  const buyer = await signedInClient(ctx.ana.email, PASSWORD)
  await buyer.rpc('buyer_cancel_request', { p_request_id: id })
  await context.close()
})

test('RT21 · sin sesión no hay token, y la sesión de uno no sirve para el canal de otro', async ({
  browser,
}) => {
  const anonimo = await browser.newContext()
  const respuesta = await anonimo.request.get('/api/realtime/token', { maxRedirects: 0 })
  expect([307, 401]).toContain(respuesta.status())
  await anonimo.close()

  // Con la identidad de Anabel, la base rechaza el canal de Bertoldo. El rechazo con un
  // cliente real de Realtime está en las pruebas de base (RS-01), que es donde se decide.
  const permitido = await conDb(async (db) => {
    const { rows } = await db.query<{ ok: boolean }>(
      `select set_config('request.jwt.claims', json_build_object('sub', $1::text, 'role', 'authenticated')::text, true),
              sync_can_listen('sync:user:' || $2::text) ok`,
      [ctx.ana.authId, ctx.beto.authId],
    )
    return rows[0]!.ok
  })
  expect(permitido).toBe(false)
})

test('RT23 · un cambio que llega mientras el vendedor edita no pisa su borrador: se le avisa y decide', async ({
  browser,
}) => {
  const [a, b] = ctx.diarios.slice(14, 16) as [string, string]
  const id = await crearSolicitud(ctx.ana.email, [a, b])
  const julian = await vendedor(browser, `/seller/carritos/${id}`)
  await expect(
    julian.page.getByRole('heading', { level: 1, name: 'Confirmar venta' }),
  ).toBeVisible()
  await canalUnido(julian.page)
  await marcar(julian.page)

  // El vendedor empieza a escribir.
  await recibido(julian.page, a).fill('35000')
  await recibido(julian.page, a).blur()
  await expect(julian.page.locator('[data-sync-draft-notice]')).toHaveCount(0)

  // Mientras tanto el comprador avisa de su pago: la etapa cambia.
  expect(await declarar(id)).toBe('declared')
  const aviso = julian.page.locator('[data-sync-draft-notice]')
  await expect(aviso).toContainText('Esta compra cambió', { timeout: 10_000 })
  // Lo escrito sigue ahí, y la pantalla NO se actualizó sola.
  await expect(recibido(julian.page, a)).toHaveValue(/35\.?000/)
  await expect(julian.page.locator('[data-purchase-time-panel]')).toContainText('Pendiente de pago')
  await julian.page.screenshot({ path: path.join(SHOTS, 'rt23-vendedor-borrador-protegido.png') })

  // Decide actualizar: ahora sí ve la etapa nueva.
  await aviso.getByRole('button', { name: 'Actualizar ahora' }).click()
  await expect(julian.page.locator('[data-purchase-time-panel]')).toContainText('Por confirmar', {
    timeout: 10_000,
  })
  expect(await sigueSinRecargar(julian.page)).toBe(true)
  await atenderCon(id, [price, price])
  await cerrar(julian.context)
})

test('RT10 · el plazo de revisión vencido pasa a «Requiere atención» en los dos portales y conserva la protección', async ({
  browser,
}) => {
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(16, 17))
  await declarar(id)
  const dario = await comprador(browser, ctx.ana.email, `/comprador/solicitudes/${id}`)
  await expect(etapa(dario.page)).toHaveText('Por confirmar')
  await canalUnido(dario.page)
  await marcar(dario.page)

  await conDb(async (db) => {
    await db.query(
      `update buyer_requests
          set submitted_at = now() - interval '3 days', payment_declared_at = now() - interval '2 days',
              review_due_at = now() - interval '1 minute', expires_at = now() - interval '1 minute'
        where id = $1`,
      [id],
    )
    // El mismo motor que llama el cron cada cinco minutos.
    await db.query('select process_due_payment_reviews()')
  })
  await expect(etapa(dario.page)).toHaveText('Requiere atención', { timeout: 10_000 })
  expect(await sigueSinRecargar(dario.page)).toBe(true)
  const vivas = await conDb(async (db) => {
    const { rows } = await db.query<{ n: string }>(
      `select count(*) n from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
        where l.request_id = $1 and h.ended_at is null`,
      [id],
    )
    return Number(rows[0]!.n)
  })
  expect(vivas).toBe(1)
  await atenderCon(id, [price])
  await cerrar(dario.context)
})

test('RT25 · lo que se confirma entre la lectura de la pantalla y la unión al canal también llega', async ({
  browser,
}) => {
  // Revisión de P03 (D-283): la primera unión al canal vuelve a leer la pantalla.
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(25, 26))
  await declarar(id)
  const context = await browser.newContext()
  const page = await context.newPage()
  // El token del canal se retiene: la pantalla queda leída y SIN canal.
  let soltar!: () => void
  const retenido = new Promise<void>((resolve) => {
    soltar = resolve
  })
  await page.route('**/api/realtime/token', async (route) => {
    await retenido
    await route.continue()
  })
  const ruta = `/comprador/solicitudes/${id}`
  await page.goto(ruta)
  await ingresarComprador(page, ctx.ana.email)
  await page.waitForURL(`**${ruta}`)
  await expect(etapa(page)).toHaveText('Por confirmar')
  await marcar(page)

  // El vendedor confirma mientras la pantalla todavía no escucha.
  await atenderCon(id, [price])
  await page.waitForTimeout(1_500)
  await expect(etapa(page)).toHaveText('Por confirmar')

  // Al unirse se entera de lo que pasó antes: sin recargar y sin volver a la pestaña.
  soltar()
  await canalUnido(page)
  await expect(etapa(page)).toHaveText('Compra confirmada', { timeout: 8_000 })
  expect(await sigueSinRecargar(page)).toBe(true)
  await cerrar(context)
})

test('una operación no provoca una ráfaga de solicitudes: la confirmación de una venta es un refresco en el comprador', async ({
  browser,
}) => {
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(17, 20))
  await declarar(id)
  const dario = await comprador(browser, ctx.ana.email, `/comprador/solicitudes/${id}`)
  await canalUnido(dario.page)
  await dario.page.waitForTimeout(1_500)
  const refrescos = contarRefrescos(dario.page)
  // Tres boletas, con dinero: compra, líneas, boletas, pago, asignaciones y aviso.
  await atenderCon(id, [price, 30_000, 0])
  await expect(etapa(dario.page)).toHaveText('Compra confirmada', { timeout: 10_000 })
  await dario.page.waitForTimeout(2_500)
  refrescos.stop()
  latencias.push({
    escenario: 'solicitudes RSC del comprador por una venta de 3 boletas',
    ms: refrescos.get(),
  })
  expect(refrescos.get()).toBeLessThanOrEqual(2)
  await cerrar(dario.context)
})

// ---------------------------------------------------------------------------
// Notification Engine
// ---------------------------------------------------------------------------
test('avisos · la campana del comprador se actualiza sola, anuncia sin interrumpir y lleva a la compra', async ({
  browser,
}) => {
  const id = await crearSolicitud(ctx.beto.email, ctx.diarios.slice(20, 21))
  expect(await declarar(id, ctx.beto.email)).toBe('declared')
  const beto = await comprador(browser, ctx.beto.email, '/comprador/boletas')
  // Sin ningún permiso del navegador: la bandeja existe igual, también vacía.
  expect(await beto.page.evaluate(() => Notification.permission)).not.toBe('granted')
  await expect(campana(beto.page)).toHaveAccessibleName('Novedades: no tienes avisos sin leer')
  await campana(beto.page).click()
  await expect(beto.page.getByText(/^Aquí verás las novedades de tus compras/)).toBeVisible()
  await beto.page.keyboard.press('Escape')
  await canalUnido(beto.page)
  await marcar(beto.page)

  await atenderCon(id, [price])
  await expect(campana(beto.page)).toHaveAccessibleName('Novedades: 1 sin leer', {
    timeout: 10_000,
  })
  // Un aviso discreto, no un diálogo: no bloquea ni redirige.
  const toast = beto.page
    .locator('[data-sonner-toast]')
    .filter({ hasText: '¡Tu compra fue confirmada!' })
  await expect(toast).toBeVisible()
  await expect(beto.page.getByRole('dialog')).toHaveCount(0)
  await expect(beto.page).toHaveURL(/\/comprador\/boletas$/)
  expect(await sigueSinRecargar(beto.page)).toBe(true)
  await beto.page.screenshot({ path: path.join(SHOTS, 'avisos-comprador-campana.png') })

  // El enlace profundo lleva a la compra y el aviso queda leído.
  await campana(beto.page).click()
  await beto.page.getByRole('menuitem', { name: /¡Tu compra fue confirmada!/ }).click()
  await beto.page.waitForURL(`**/comprador/solicitudes/${id}`)
  await expect(etapa(beto.page)).toHaveText('Compra confirmada')
  await expect(campana(beto.page)).toHaveAccessibleName('Novedades: no tienes avisos sin leer', {
    timeout: 10_000,
  })
  // No se duplicó: un solo aviso para esa compra.
  const filas = await conDb(async (db) => {
    const { rows } = await db.query<{ n: string }>(
      'select count(*) n from buyer_notifications where entity_id = $1',
      [id],
    )
    return Number(rows[0]!.n)
  })
  expect(filas).toBe(1)
  await cerrar(beto.context)

  // Sin sesión: el enlace pide ingresar y vuelve a la compra.
  const sinSesion = await browser.newContext()
  const page = await sinSesion.newPage()
  await page.goto(`/comprador/solicitudes/${id}`)
  await page.waitForURL(/\/comprador\/ingresar\?next=/)
  await ingresarComprador(page, ctx.beto.email)
  await page.waitForURL(`**/comprador/solicitudes/${id}`)
  await sinSesion.close()

  // Sin permiso: otra cuenta no ve nada de esa compra.
  const ajeno = await comprador(browser, ctx.ana.email, '/comprador/boletas')
  await ajeno.page.goto(`/comprador/solicitudes/${id}`)
  await expect(ajeno.page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible()
  await expect(ajeno.page.getByText('Bertoldo')).toHaveCount(0)
  await cerrar(ajeno.context)
})

// ---------------------------------------------------------------------------
// Help Engine
// ---------------------------------------------------------------------------
test('ayuda · en «Confirmar venta»: integrada, bajo demanda, guías, y un tip que se descarta y no vuelve', async ({
  browser,
}) => {
  const [a, b] = ctx.diarios.slice(21, 23) as [string, string]
  const id = await crearSolicitud(ctx.ana.email, [a, b])
  await declarar(id)
  const julian = await vendedor(browser, `/seller/carritos/${id}`)
  const page = julian.page

  // Con el canal unido la página ya respondió a su JavaScript: el teclado sirve.
  await canalUnido(page)

  // Nivel 1: lo crítico está a la vista sin abrir nada.
  await expect(page.getByText('Registra únicamente el dinero que ya recibiste.')).toBeVisible()

  // Nivel 2, en el sitio y con teclado.
  const ayuda = page.getByRole('button', { name: 'Ayuda: cómo confirmar la venta' })
  await ayuda.focus()
  await page.keyboard.press('Enter')
  await expect(ayuda).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('[data-help-content="seller.sale.confirm"]')).toContainText(
    'Toca «Confirmar venta». Se guarda todo junto.',
  )

  // Niveles 2 y 4, en un panel: las demás ayudas de la pantalla, una abierta a la vez por elección.
  await page.getByRole('button', { name: 'Ver más ayuda de esta pantalla' }).click()
  const panel = page
    .getByRole('dialog')
    .filter({ has: page.locator('[data-help-panel="seller.sale"]') })
  await expect(panel).toBeVisible()
  await expect(panel.getByText('Qué hacer cuando no encuentras un pago')).toBeVisible()
  await panel.getByText('Qué significa el plazo de revisión').click()
  await expect(panel.getByText('Las boletas no se liberan solas', { exact: false })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await page.keyboard.press('Enter')
  await page.screenshot({ path: path.join(SHOTS, 'ayuda-vendedor-en-el-sitio.png') })

  // Nivel 3: con dos boletas escritas a mano, la sugerencia de repartir.
  const tip = page.locator('[data-help-tip="seller.sale.distribute.tip"]')
  await expect(tip).toHaveCount(0)
  await recibido(page, a).fill('20000')
  await recibido(page, b).fill('30000')
  await recibido(page, b).blur()
  await expect(tip).toContainText(
    'Puedes repartir el dinero entre todas las boletas en un solo paso.',
  )
  // No tapa el botón de confirmar ni roba el foco.
  await expect(page.getByRole('button', { name: 'Revisar y confirmar' }).first()).toBeVisible()
  await page.screenshot({ path: path.join(SHOTS, 'ayuda-vendedor-tip.png') })
  await tip.getByRole('button', { name: /Descartar la sugerencia/ }).click()
  await expect(tip).toHaveCount(0)

  // Descartado, no vuelve: ni al recargar ni con la misma condición.
  await page.reload()
  await recibido(page, a).fill('20000')
  await recibido(page, b).fill('30000')
  await recibido(page, b).blur()
  await page.waitForTimeout(500)
  await expect(tip).toHaveCount(0)

  // Y sigue disponible bajo demanda, en el centro de ayuda.
  await page.goto('/seller/ayuda')
  await expect(page.getByRole('heading', { level: 1, name: 'Ayuda' })).toBeVisible()
  await page.getByText('Cómo repartir un pago').click()
  await expect(page.getByText('Revisa «Así se repartirá» y toca «Aplicar reparto».')).toBeVisible()
  // Solo lo del vendedor.
  await expect(page.getByText('Cómo activar tu cuenta')).toHaveCount(0)
  await page.screenshot({ path: path.join(SHOTS, 'ayuda-vendedor-centro.png') })

  await atenderCon(id, [price, price])
  await cerrar(julian.context)
})

test('ayuda · el comprador: en su compra, en el pago y en su centro de ayuda', async ({
  browser,
}) => {
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(23, 24))
  const dario = await comprador(browser, ctx.ana.email, `/comprador/solicitudes/${id}/pago`)
  const page = dario.page

  await canalUnido(page)
  await page.getByRole('button', { name: 'Ayuda: Cómo realizar el pago' }).click()
  const panel = page
    .getByRole('dialog')
    .filter({ has: page.locator('[data-help-panel="buyer.payment.how"]') })
  await expect(panel).toContainText(
    'Rifas no recibe el dinero: le pagas directamente a tu vendedor.',
  )
  await page.screenshot({ path: path.join(SHOTS, 'ayuda-comprador-pago.png') })
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)

  await page.goto(`/comprador/solicitudes/${id}`)
  await page.getByText('¿Cómo funciona mi compra?').click()
  await page.getByRole('button', { name: 'Más ayuda sobre tu compra' }).click()
  const compra = page
    .getByRole('dialog')
    .filter({ has: page.locator('[data-help-panel="buyer.purchase"]') })
  await expect(compra.getByText('Qué significa «Requiere atención»')).toBeVisible()
  await compra.getByRole('link', { name: 'Ver toda la ayuda' }).click()
  await page.waitForURL('**/comprador/ayuda')
  await expect(page.getByRole('heading', { level: 2, name: 'Tu compra' })).toBeVisible()
  await expect(page.getByText('Cómo realizar otro abono')).toBeVisible()
  await expect(page.getByText('Cómo confirmar una venta')).toHaveCount(0)
  await page.screenshot({ path: path.join(SHOTS, 'ayuda-comprador-centro.png') })

  const buyer = await signedInClient(ctx.ana.email, PASSWORD)
  await buyer.rpc('buyer_cancel_request', { p_request_id: id })
  await cerrar(dario.context)
})

// ---------------------------------------------------------------------------
// Medición (P03 §10): del servidor confirmado al cambio visible, 20 muestras
// ---------------------------------------------------------------------------
test('latencia · 20 abonos seguidos: mediana y percentil 95 desde que el servidor confirma', async ({
  browser,
}) => {
  test.setTimeout(180_000)
  const id = await crearSolicitud(ctx.beto.email, ctx.diarios.slice(24, 25))
  await atenderCon(id, [0])
  const boleta = await boletaComprada(id)
  const beto = await comprador(browser, ctx.beto.email, `/comprador/boletas/${boleta.id}`)
  await canalUnido(beto.page)
  await marcar(beto.page)

  // La página anota la hora de cada cambio de su contenido.
  await beto.page.evaluate(() => {
    const w = window as unknown as { __cambios: number[] }
    w.__cambios = []
    new MutationObserver(() => w.__cambios.push(Date.now())).observe(
      document.querySelector('main')!,
      {
        subtree: true,
        childList: true,
        characterData: true,
      },
    )
  })

  const desdeConfirmado: number[] = []
  const desdeEnvio: number[] = []
  for (let i = 1; i <= 20; i += 1) {
    await beto.page.waitForTimeout(1_200)
    await beto.page.evaluate(() => {
      ;(window as unknown as { __cambios: number[] }).__cambios = []
    })
    const enviado = Date.now()
    const confirmado = await abonar(boleta, 1_000)
    await expect(beto.page.getByText(`Abonado: ${formatCOP(i * 1_000)}`)).toBeVisible({
      timeout: 10_000,
    })
    const visto = await beto.page.evaluate(
      () => (window as unknown as { __cambios: number[] }).__cambios[0] ?? Date.now(),
    )
    desdeConfirmado.push(Math.max(visto - confirmado, 0))
    desdeEnvio.push(visto - enviado)
  }
  expect(await sigueSinRecargar(beto.page)).toBe(true)

  const resumen = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b)
    return {
      mediana: s[Math.floor(s.length / 2)]!,
      p95: s[Math.ceil(s.length * 0.95) - 1]!,
      max: s.at(-1)!,
    }
  }
  const a = resumen(desdeConfirmado)
  const b = resumen(desdeEnvio)
  latencias.push({
    escenario: 'abono: servidor confirmado → cambio visible · mediana (n=20)',
    ms: a.mediana,
  })
  latencias.push({
    escenario: 'abono: servidor confirmado → cambio visible · p95 (n=20)',
    ms: a.p95,
  })
  latencias.push({
    escenario: 'abono: servidor confirmado → cambio visible · máximo (n=20)',
    ms: a.max,
  })
  latencias.push({
    escenario: 'abono: envío de la operación → cambio visible · mediana (n=20)',
    ms: b.mediana,
  })
  latencias.push({
    escenario: 'abono: envío de la operación → cambio visible · p95 (n=20)',
    ms: b.p95,
  })
  // El objetivo local: normalmente menos de un segundo desde la confirmación.
  expect(a.mediana).toBeLessThan(1_000)
  await cerrar(beto.context)
})
