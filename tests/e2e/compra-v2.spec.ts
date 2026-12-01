import fs from 'node:fs'
import path from 'node:path'

import { expect, test, type Page } from '@playwright/test'

import { formatCOP } from '../../src/lib/money'
import { raffleTicketPrice, setBuyerPortalFlag, signedInClient } from './db-setup'
import { ACCOUNTS } from './fixtures'
import {
  atender,
  conDb,
  CUENTAS,
  crearCuentas,
  crearSolicitud,
  desborde,
  huella,
  ingresarComprador,
  LABEL,
  limpiarPago,
  permisoCuentas,
  prepararPago,
  SLUG,
  vencerEn,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * La experiencia unificada del comprador (D-272, P01 de «Purchase & Sales
 * Experience V2»), en el escritorio y contra la base de QA:
 *
 *   · una compra dice su etapa una sola vez, con sus etapas y su reserva;
 *   · «Realiza tu pago»: sin cuentas no induce a transferir; con cuentas, las del
 *     vendedor de ESA compra, con su botón de copiar;
 *   · «Enviar comprobante por WhatsApp» declara el pago UNA vez: la compra pasa a
 *     «Por confirmar», no se mueve dinero y el vendedor recibe un solo aviso;
 *   · cancelar, vencer —al abrir y con la pantalla abierta— y volver a intentarlo;
 *   · atendida en parte y confirmada; «Mis boletas» con su resumen y sus tarjetas;
 *   · el abono de una boleta ya confirmada;
 *   · lo ajeno, el portal apagado y los enlaces de antes;
 *   · las siete medidas, sin desbordes, con su captura.
 *
 * Las reglas de la base, una por una, están en `tests/db/purchase-v2.test.ts`; el
 * teléfono, en `compra-v2-movil.spec.ts`.
 */
test.describe.configure({ mode: 'serial' })

const SHOTS = path.join('build', 'purchase-sales-v2', 'p01', 'capturas')

let ctx: PagoContext
let price: number
/** La compra que recorre el pago: pendiente → por confirmar. */
let pagada: string
/** La boleta confirmada con saldo, para el abono. */
let conSaldo: string
/** La compra cuyo plazo de revisión venció. */
let atencion: string

test.beforeAll(async () => {
  ctx = await prepararPago(16)
  price = await raffleTicketPrice(ctx.refs)
  fs.mkdirSync(SHOTS, { recursive: true })
})

test.afterAll(async () => {
  await permisoCuentas(true)
  await limpiarPago(ctx)
})

async function abrir(page: Page, ruta: string, email = ctx.ana.email) {
  await page.goto(ruta)
  if (page.url().includes('/comprador/ingresar')) {
    await ingresarComprador(page, email)
    await page.waitForURL(`**${ruta}`)
  }
}

const etapa = (page: Page) => page.getByRole('heading', { level: 1 })
const pasos = (page: Page) => page.getByRole('list', { name: 'Etapas de tu compra' })

async function avisos(requestId: string, kind: string): Promise<number> {
  return conDb(async (db) => {
    const { rows } = await db.query<{ n: string }>(
      'select count(*) n from notifications where entity_id = $1 and kind = $2',
      [requestId, kind],
    )
    return Number(rows[0]!.n)
  })
}

/** El vendedor devuelve al catálogo lo que quede pendiente de una compra. */
async function devolverPendientes(requestId: string): Promise<void> {
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const ids = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      "select id from buyer_request_lines where request_id = $1 and status = 'pending'",
      [requestId],
    )
    return rows.map((r) => r.id)
  })
  const { error } = await seller.rpc('seller_process_buyer_request', {
    p_request_id: requestId,
    p_operation_id: crypto.randomUUID(),
    p_lines: ids.map((line_id) => ({ line_id, action: 'return' })),
    p_payment_method: 'transfer',
  })
  if (error) throw new Error(error.message)
}

/** WhatsApp no se abre de verdad: se responde aquí, y se cuenta cada apertura. */
async function sinWhatsapp(page: Page): Promise<{ abiertos: string[] }> {
  const abiertos: string[] = []
  await page.context().route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, async (route) => {
    abiertos.push(decodeURIComponent(route.request().url()))
    await route.fulfill({ status: 200, contentType: 'text/html', body: '<p>WhatsApp (doble)</p>' })
  })
  return { abiertos }
}

test('pendiente de pago: su etapa, sus etapas, su reserva y UNA acción principal', async ({
  page,
}) => {
  pagada = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(0, 2))
  await abrir(page, `/comprador/solicitudes/${pagada}`)

  await expect(etapa(page)).toHaveText('Pendiente de pago')
  await expect(page.getByText(/Realiza el pago y envíale el comprobante a /)).toBeVisible()
  const items = pasos(page).getByRole('listitem')
  await expect(items).toHaveCount(3)
  await expect(items.nth(0)).toHaveAttribute('aria-current', 'step')
  await expect(items.nth(0)).toContainText('Etapa actual: Pago')
  await expect(items.nth(1)).toContainText('Pendiente: Confirmación')
  await expect(page.getByText('Tus boletas están reservadas hasta las')).toBeVisible()
  await expect(page.getByText(formatCOP(2 * price), { exact: true })).toBeVisible()

  // «¿Cómo funciona mi compra?» se abre con el teclado y no bloquea nada.
  const ayuda = page.getByText('¿Cómo funciona mi compra?')
  await ayuda.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Tu vendedor verifica el dinero que recibió.')).toBeVisible()

  await expect(page.getByRole('link', { name: 'Ver instrucciones de pago' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Cancelar compra' })).toBeVisible()
  // Nada dice que esté pagada: todavía no se ha verificado ni un peso.
  await expect(page.getByText('Pagada', { exact: true })).toHaveCount(0)
})

test('sin cuentas: lo dice, no ofrece el comprobante y deja preguntar sin declarar nada', async ({
  page,
}) => {
  const antes = await huella()
  await abrir(page, `/comprador/solicitudes/${pagada}/pago`)
  await expect(etapa(page)).toHaveText('Realiza tu pago')
  await expect(page.getByText('No hay cuentas disponibles.')).toBeVisible()
  await expect(
    page.getByText('No transfieras a una cuenta que no te confirme.', { exact: false }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Enviar comprobante por WhatsApp' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Copiar / })).toHaveCount(0)

  const pregunta = page.getByRole('link', { name: 'Tengo una pregunta' })
  const texto = decodeURIComponent((await pregunta.getAttribute('href')) ?? '')
  expect(texto).toContain('Tengo una pregunta sobre mi compra')
  expect(texto).not.toMatch(/pagu|pago|comprobante/i)
  await expect(page.getByRole('link', { name: 'Continuar más tarde' })).toHaveAttribute(
    'href',
    '/comprador/boletas',
  )
  expect(await huella()).toEqual(antes)
})

test('con cuentas: las del vendedor de esta compra, con su botón, y el total de la compra', async ({
  page,
  context,
}) => {
  await crearCuentas(ctx)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await abrir(page, `/comprador/solicitudes/${pagada}/pago`)

  const cuentas = page.getByRole('list', { name: /^Cuentas de / })
  await expect(cuentas.getByRole('article')).toHaveCount(CUENTAS.length)
  expect(await page.content()).not.toContain(LABEL)
  await expect(page.getByText('Total de tu compra')).toBeVisible()
  await expect(page.getByText(formatCOP(2 * price), { exact: true })).toBeVisible()
  await expect(page.getByText('Rifas no recibe el dinero.', { exact: false })).toBeVisible()

  const primera = cuentas.getByRole('article').first()
  await primera.getByRole('button', { name: /^Copiar celular/ }).click()
  await expect(primera.getByRole('status')).toHaveText('Celular copiado.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(CUENTAS[0]!.value)

  const comprobante = page.getByRole('link', { name: 'Enviar comprobante por WhatsApp' })
  const mensaje = decodeURIComponent((await comprobante.getAttribute('href')) ?? '')
  expect(mensaje).toContain('Realicé un pago para mi compra de boletas.')
  expect(mensaje).toContain(`Valor de la compra: ${formatCOP(2 * price)}`)
  expect(mensaje).toMatch(/Referencia: S[0-9A-Z]{6}/)
  expect(mensaje).toContain('Adjunto el comprobante')
})

test('enviar el comprobante declara UNA vez: por confirmar, sin mover dinero y con un solo aviso', async ({
  page,
}) => {
  const { abiertos } = await sinWhatsapp(page)
  await abrir(page, `/comprador/solicitudes/${pagada}/pago`)
  const antes = await huella()

  const [chat] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'Enviar comprobante por WhatsApp' }).click(),
  ])
  await chat.close()
  // Registrada la declaración, esta pestaña queda en el seguimiento de la compra:
  // es lo que el comprador encuentra al volver de WhatsApp.
  await expect(page).toHaveURL(new RegExp(`/comprador/solicitudes/${pagada}$`))
  await expect(etapa(page)).toHaveText('Por confirmar')
  await expect(page.getByText('Ya indicaste que realizaste un pago.')).toBeVisible()
  const sigue = page.getByRole('region', { name: '¿Qué sucede ahora?' })
  await expect(sigue).toContainText(
    /verificará tu pago\. Cuando lo confirme, tus boletas aparecerán en Mis boletas/,
  )
  await expect(sigue).toContainText('Por ahora, solo debes esperar su confirmación.')
  expect(abiertos).toHaveLength(1)

  // Reenviar el comprobante sigue a un toque, en las instrucciones de pago.
  await page.getByRole('link', { name: 'Ver instrucciones de pago' }).click()
  await expect(page).toHaveURL(/\/pago$/)
  await expect(page.getByText(/Ya indicaste que pagaste\./)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Abrir WhatsApp otra vez' })).toBeVisible()

  const despues = await huella()
  expect(despues.payments).toBe(antes.payments)
  expect(despues.allocations).toBe(antes.allocations)
  expect(despues.sold).toBe(antes.sold)
  expect(await avisos(pagada, 'buyer_request.payment_reported')).toBe(1)

  // Volver a abrir WhatsApp no reinicia nada ni avisa otra vez.
  const plazo = await conDb(async (db) => {
    const { rows } = await db.query<{ due: string }>(
      'select review_due_at::text due from buyer_requests where id = $1',
      [pagada],
    )
    return rows[0]!.due
  })
  const [otra] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'Abrir WhatsApp otra vez' }).click(),
  ])
  await otra.close()
  await page.waitForTimeout(1_500)
  expect(await avisos(pagada, 'buyer_request.payment_reported')).toBe(1)
  const plazoDespues = await conDb(async (db) => {
    const { rows } = await db.query<{ due: string }>(
      'select review_due_at::text due from buyer_requests where id = $1',
      [pagada],
    )
    return rows[0]!.due
  })
  expect(plazoDespues).toBe(plazo)

  await expect(page).toHaveURL(new RegExp(`/comprador/solicitudes/${pagada}$`))
  await expect(etapa(page)).toHaveText('Por confirmar')
  await expect(pasos(page).getByRole('listitem').nth(1)).toHaveAttribute('aria-current', 'step')
  // La etapa hecha no dice «Pago» a secas: nadie lo ha verificado todavía.
  await expect(pasos(page).getByRole('listitem').nth(0)).toContainText('Hecho: Pago reportado')
  await expect(
    page.getByText(/Tus boletas están protegidas mientras se revisa tu pago\./),
  ).toBeVisible()
  // Nada dice que las boletas se liberen al terminar el plazo.
  await expect(page.getByText(/se liberar|volverán al catálogo/)).toHaveCount(0)
  // Con el pago declarado no se cancela desde aquí. Las tres acciones, en su orden.
  await expect(page.getByRole('button', { name: 'Cancelar compra' })).toHaveCount(0)
  const acciones = page.getByRole('main').getByRole('link', {
    name: /^(Volver a Mis boletas|Escribirle a .+|Ver instrucciones de pago)$/,
  })
  await expect(acciones).toHaveText([
    'Volver a Mis boletas',
    /^Escribirle a /,
    'Ver instrucciones de pago',
  ])
  // Escribirle no es reenviar el comprobante: su mensaje no habla de ningún pago.
  const pregunta = decodeURIComponent(
    (await page.getByRole('link', { name: /^Escribirle a / }).getAttribute('href')) ?? '',
  )
  expect(pregunta).not.toMatch(/Realicé un pago|comprobante/)
  await expect(page.getByText('Pagada', { exact: true })).toHaveCount(0)
})

test('si la declaración no queda registrada, la pantalla no cambia y dice por qué', async ({
  page,
}) => {
  await sinWhatsapp(page)
  const id = await crearSolicitud(ctx.ana.email, [ctx.diarios[14]!])
  await abrir(page, `/comprador/solicitudes/${id}/pago`)
  await expect(page.getByRole('link', { name: 'Enviar comprobante por WhatsApp' })).toBeVisible()
  // La reserva vence con la pantalla abierta: la base no acepta la declaración.
  await conDb((db) =>
    db.query(
      `update buyer_requests
          set submitted_at = now() - interval '2 hours', expires_at = now() - interval '1 hour'
        where id = $1`,
      [id],
    ),
  )
  const [chat] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'Enviar comprobante por WhatsApp' }).click(),
  ])
  await chat.close()
  await expect(
    page
      .getByRole('main')
      .getByRole('status')
      .filter({ hasText: /reserva/i }),
  ).toBeVisible()
  await expect(page).toHaveURL(new RegExp(`/comprador/solicitudes/${id}/pago`))
  expect(await avisos(id, 'buyer_request.payment_reported')).toBe(0)
})

test('cancelar una compra pendiente: dice la consecuencia, libera las boletas y queda la traza', async ({
  page,
}) => {
  const diario = ctx.diarios[2]!
  const id = await crearSolicitud(ctx.ana.email, [diario])
  await abrir(page, `/comprador/solicitudes/${id}`)

  await page.getByRole('button', { name: 'Cancelar compra' }).click()
  const dialogo = page.getByRole('alertdialog', { name: 'Cancelar compra' })
  await expect(dialogo).toContainText(
    'Tu boleta volverá al catálogo y otra persona podrá comprarla.',
  )
  // «Conservar compra» no cancela nada.
  await dialogo.getByRole('button', { name: 'Conservar compra' }).click()
  await expect(etapa(page)).toHaveText('Pendiente de pago')

  await page.getByRole('button', { name: 'Cancelar compra' }).click()
  await page
    .getByRole('alertdialog', { name: 'Cancelar compra' })
    .getByRole('button', { name: 'Cancelar compra' })
    .click()
  await expect(etapa(page)).toHaveText('Cancelada')
  await expect(
    page.getByText('Cancelaste esta compra. Las boletas volvieron al catálogo.'),
  ).toBeVisible()
  await expect(pasos(page)).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Ver instrucciones de pago' })).toHaveCount(0)

  await page.goto(`/catalogo/${SLUG}?q=${diario}`)
  await expect(
    page.getByRole('button', { name: new RegExp(`^Agregar al carrito la boleta ${diario}`) }),
  ).toBeVisible()
})

test('vencida al abrir: lo dice, no ofrece pagar y «Volver a intentarlo» la devuelve al carrito', async ({
  page,
}) => {
  const diario = ctx.diarios[3]!
  const id = await crearSolicitud(ctx.ana.email, [diario])
  await vencerEn(id, -60)
  await abrir(page, `/comprador/solicitudes/${id}`)

  await expect(etapa(page)).toHaveText('Vencida')
  await expect(
    page.getByText('La reserva terminó sin un pago y las boletas volvieron al catálogo.'),
  ).toBeVisible()
  await expect(
    page.getByText(/si la boleta ya es de otra persona, no se puede recuperar/),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver instrucciones de pago' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Cancelar compra' })).toHaveCount(0)

  // La página de pago de una compra cerrada vuelve a la compra.
  await page.goto(`/comprador/solicitudes/${id}/pago`)
  await page.waitForURL(`**/comprador/solicitudes/${id}`)

  await page.getByRole('button', { name: 'Volver a intentarlo' }).click()
  await page.waitForURL(/\/comprador\/carritos\/[0-9a-f-]{36}/)
  await expect(
    page.getByRole('listitem', { name: new RegExp(`^Boleta ${diario} / `) }).first(),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continuar al pago' })).toBeVisible()
  // Volver a intentarlo no reserva nada: agregar al carrito no reserva.
  const reservadas = await conDb(async (db) => {
    const { rows } = await db.query<{ n: string }>(
      `select count(*) n from ticket_holds h join tickets t on t.id = h.ticket_id
        where t.daily_number = $1 and h.ended_at is null and h.expires_at > now()`,
      [diario],
    )
    return Number(rows[0]!.n)
  })
  expect(reservadas).toBe(0)
})

test('vence con la pantalla abierta: pasa a «Vencida» sin recargar', async ({ page }) => {
  const id = await crearSolicitud(ctx.ana.email, [ctx.diarios[4]!])
  await vencerEn(id, 6)
  await abrir(page, `/comprador/solicitudes/${id}`)
  await expect(etapa(page)).toHaveText('Pendiente de pago')
  await expect(etapa(page)).toHaveText('Vencida', { timeout: 40_000 })
})

test('atendida en parte, y después confirmada: cada boleta dice lo suyo', async ({ page }) => {
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(5, 7))
  await atender(id, ['assign'])
  await abrir(page, `/comprador/solicitudes/${id}`)

  await expect(etapa(page)).toHaveText('Pendiente de pago')
  await expect(page.getByText('1 boleta ya es tuya; 1 sigue en proceso.')).toBeVisible()
  await expect(page.getByText('Confirmada', { exact: true })).toBeVisible()
  await expect(page.getByText('Total por pagar')).toBeVisible()
  // Con algo ya asignado no se cancela desde aquí.
  await expect(page.getByRole('button', { name: 'Cancelar compra' })).toHaveCount(0)

  await devolverPendientes(id)
  await page.reload()
  await expect(etapa(page)).toHaveText('Compra confirmada')
  await expect(page.getByText('No asignada', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver mis boletas' }).first()).toBeVisible()
})

test('«Mis boletas»: el resumen, las compras en proceso y cada tarjeta con lo que su estado necesita', async ({
  page,
}) => {
  // Una pagada y una abonada, para ver las tres tarjetas junto a la «sin pagar» de antes.
  const id = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(7, 9))
  await atender(id, ['assign', 'assign'])
  const boletas = await conDb(async (db) => {
    const { rows } = await db.query<{ ticket_id: string; client_id: string; purchase_id: string }>(
      `select l.ticket_id, t.client_id, p.id purchase_id from buyer_request_lines l
         join tickets t on t.id = l.ticket_id
         join buyer_purchases p on p.request_line_id = l.id
        where l.request_id = $1 order by l.position`,
      [id],
    )
    return rows
  })
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const pago = await seller.rpc('register_payment', {
    p_operation_id: crypto.randomUUID(),
    p_confirm_new: true,
    p_client_id: boletas[0]!.client_id,
    p_total_amount: price + 40_000,
    p_allocations: [
      { ticket_id: boletas[0]!.ticket_id, amount: price },
      { ticket_id: boletas[1]!.ticket_id, amount: 40_000 },
    ],
    p_payment_method: 'transfer',
  })
  expect(pago.error).toBeNull()
  conSaldo = boletas[1]!.purchase_id

  await abrir(page, '/comprador/boletas')
  await expect(etapa(page)).toHaveText('Mis boletas')
  await expect(page.getByText('Boletas confirmadas').first()).toBeVisible()
  await expect(page.getByText('Saldo pendiente').first()).toBeVisible()

  const enProceso = page.getByRole('region', { name: 'Compras en proceso' })
  await expect(
    enProceso.getByRole('link', { name: /^Ver la compra por confirmar con / }),
  ).toHaveCount(1)
  await expect(enProceso.getByText('En revisión')).toBeVisible()

  const confirmadas = page.getByRole('region', { name: 'Boletas confirmadas' })
  await expect(confirmadas.getByRole('heading', { name: ctx.sellerName })).toBeVisible()
  const pagadaCard = confirmadas.locator('[data-ticket-state="paid"]')
  await expect(pagadaCard).toHaveCount(1)
  await expect(pagadaCard.getByRole('progressbar')).toHaveCount(0)
  await expect(pagadaCard).not.toContainText('Abonado')
  await expect(pagadaCard).not.toContainText('Saldo')
  await expect(pagadaCard).toContainText(formatCOP(price))

  const abonada = confirmadas.locator('[data-ticket-state="partial"]')
  await expect(abonada).toHaveCount(1)
  await expect(abonada.getByRole('progressbar')).toHaveCount(1)
  await expect(abonada).toContainText('Abonado')
  await expect(abonada).toContainText(formatCOP(40_000))
  await expect(abonada).toContainText(formatCOP(price - 40_000))

  const sinPagar = confirmadas.locator('[data-ticket-state="unpaid"]').first()
  await expect(sinPagar).toContainText('Saldo pendiente')
  await expect(sinPagar.getByRole('progressbar')).toHaveCount(0)

  // Las cerradas hace poco están, plegadas.
  const cerradas = page.getByText(/^Compras cerradas hace poco \(\d+\)$/)
  await expect(cerradas).toBeVisible()
  await cerradas.click()
  await expect(
    page.getByRole('link', { name: /^Ver la compra vencida con / }).first(),
  ).toBeVisible()
})

test('el abono de una boleta confirmada: su saldo, las cuentas y una declaración que no mueve el saldo', async ({
  page,
}) => {
  const { abiertos } = await sinWhatsapp(page)
  await abrir(page, `/comprador/boletas/${conSaldo}`)
  await expect(page.getByText('Te falta por pagar')).toBeVisible()
  await expect(page.getByText(formatCOP(price - 40_000), { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Realizar un abono' }).click()
  await page.waitForURL(`**/comprador/boletas/${conSaldo}/abono`)

  await expect(etapa(page)).toHaveText('Realizar un abono')
  await expect(page.getByText('Saldo de tu boleta')).toBeVisible()
  await expect(page.getByRole('article')).toHaveCount(CUENTAS.length)
  const antes = await huella()

  const enlace = page.getByRole('link', { name: 'Enviar comprobante por WhatsApp' })
  expect(decodeURIComponent((await enlace.getAttribute('href')) ?? '')).toContain(
    `Saldo antes del abono: ${formatCOP(price - 40_000)}`,
  )
  const [chat] = await Promise.all([page.waitForEvent('popup'), enlace.click()])
  await chat.close()
  await expect(page.getByText(/Indicaste un abono de esta boleta\./)).toBeVisible()
  expect(abiertos).toHaveLength(1)
  const despues = await huella()
  expect(despues.payments).toBe(antes.payments)
  expect(despues.allocations).toBe(antes.allocations)

  // Una boleta pagada no tiene abono que hacer: vuelve a la boleta.
  const pagadaId = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      `select p.id from buyer_purchases p join tickets t on t.id = p.ticket_id
        where p.buyer_account_id = (select buyer_account_id from buyer_purchases where id = $1)
          and t.paid_amount = t.sale_price and p.ended_at is null limit 1`,
      [conSaldo],
    )
    return rows[0]!.id
  })
  await page.goto(`/comprador/boletas/${pagadaId}/abono`)
  await page.waitForURL(`**/comprador/boletas/${pagadaId}`)
  await expect(page.getByRole('link', { name: 'Realizar un abono' })).toHaveCount(0)
})

test('error al leer las cuentas: no es «sin cuentas», y «Reintentar» solo vuelve a leer', async ({
  page,
}) => {
  const id = await crearSolicitud(ctx.ana.email, [ctx.diarios[9]!])
  await permisoCuentas(false)
  try {
    await abrir(page, `/comprador/solicitudes/${id}/pago`)
    await expect(page.getByText(/^No pudimos cargar las cuentas de /)).toBeVisible()
    await expect(page.getByText('No hay cuentas disponibles.')).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Enviar comprobante por WhatsApp' })).toHaveCount(0)
    await permisoCuentas(true)
    await page.getByRole('button', { name: 'Reintentar' }).click()
    await expect(page.getByRole('article')).toHaveCount(CUENTAS.length)
  } finally {
    await permisoCuentas(true)
  }
})

test('lo ajeno no existe, y con el portal apagado no hay pantalla', async ({ browser }) => {
  const otra = await browser.newContext()
  const page = await otra.newPage()
  await page.goto('/comprador/ingresar')
  await ingresarComprador(page, ctx.beto.email)
  await page.waitForURL('**/comprador/boletas')
  for (const ruta of [
    `/comprador/solicitudes/${pagada}`,
    `/comprador/solicitudes/${pagada}/pago`,
    `/comprador/boletas/${conSaldo}/abono`,
  ]) {
    // Con la pantalla de carga del portal, Next ya empezó a responder cuando la página
    // decide que no existe: lo que cuenta es lo que se ve, no el código de estado.
    await page.goto(ruta)
    await expect(page.getByRole('heading', { name: 'Página no encontrada' }), ruta).toBeVisible()
    await expect(page.getByText(ctx.sellerName), ruta).toHaveCount(0)
    await expect(page.getByRole('article'), ruta).toHaveCount(0)
  }

  await setBuyerPortalFlag(false)
  try {
    await page.goto(`/comprador/solicitudes/${pagada}/pago`)
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible()
  } finally {
    await setBuyerPortalFlag(true)
    await otra.close()
  }
})

test('los enlaces de antes siguen abriendo, y la navegación tiene tres secciones', async ({
  page,
}) => {
  await abrir(page, '/comprador/boletas')
  await page.goto('/comprador/solicitudes')
  await page.waitForURL('**/comprador/boletas')

  const nav = page.getByRole('navigation', { name: 'Secciones de tu cuenta' })
  await expect(nav.getByRole('link')).toHaveText(['Comprar', 'Mis boletas', 'Mi cuenta'])
  await expect(nav.getByRole('link', { name: 'Mis boletas' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  // La compra sigue contando como «Mis boletas»; el carrito, como «Comprar».
  await page.goto(`/comprador/solicitudes/${pagada}`)
  await expect(nav.getByRole('link', { name: 'Mis boletas' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await nav.getByRole('link', { name: 'Comprar' }).click()
  await page.waitForURL('**/comprador/carritos')
  await expect(etapa(page)).toHaveText('Comprar')
  await expect(page.getByRole('link', { name: 'Ver catálogo' }).first()).toHaveAttribute(
    'href',
    `/catalogo/${SLUG}`,
  )

  // El enlace que el vendedor ya compartió por WhatsApp (BR-Y42).
  await page.goto(
    `/comprador/boletas?vendedor=${ctx.refs.otherSellerId}&rifa=${ctx.refs.raffleId}&vigencia=current`,
  )
  await expect(page.getByRole('combobox', { name: 'Mostrar' })).toHaveText('Mis boletas actuales')
  await expect(page.getByRole('link', { name: /^Ver la boleta / }).first()).toBeVisible()
})

test('requiere atención: vencido el plazo lo dice, sigue protegida, avisa UNA vez y ofrece escribirle al vendedor', async ({
  page,
}) => {
  await sinWhatsapp(page)
  const diario = ctx.diarios[10]!
  atencion = await crearSolicitud(ctx.ana.email, [diario])
  await abrir(page, `/comprador/solicitudes/${atencion}/pago`)
  const [chat] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'Enviar comprobante por WhatsApp' }).click(),
  ])
  await chat.close()
  await expect(etapa(page)).toHaveText('Por confirmar')

  // El reloj: el plazo de revisión ya pasó, y la tarea que lo vigila corre dos veces.
  await conDb(async (db) => {
    await db.query(
      `update buyer_requests
          set submitted_at = now() - interval '3 days',
              payment_declared_at = now() - interval '25 hours',
              review_due_at = now() - interval '1 minute', expires_at = now() - interval '1 minute'
        where id = $1`,
      [atencion],
    )
    await db.query('select process_due_payment_reviews()')
    await db.query('select process_due_payment_reviews()')
  })
  expect(await avisos(atencion, 'buyer_request.review_overdue')).toBe(1)
  // Desde aquí, mirar la compra no cambia nada: ni avisos, ni reservas, ni dinero.
  const antes = await huella()

  await page.goto(`/comprador/solicitudes/${atencion}`)
  const vendedor = ctx.sellerName.split(' ')[0]!
  await expect(etapa(page)).toHaveText('Requiere atención')
  await expect(
    page.getByText(`${vendedor} todavía no ha confirmado tu pago. Escríbele para revisarlo.`),
  ).toBeVisible()
  await expect(
    page.getByText(
      'El plazo de revisión terminó. Tus boletas siguen protegidas mientras se resuelve.',
    ),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: `Escribirle a ${vendedor}` })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Cancelar compra' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Volver a intentarlo' })).toHaveCount(0)

  // Nada se liberó solo: la boleta no volvió al catálogo, y no se movió ni un peso.
  await page.goto(`/catalogo/${SLUG}?q=${diario}`)
  await expect(
    page.getByRole('button', { name: new RegExp(`^Agregar al carrito la boleta ${diario}`) }),
  ).toHaveCount(0)
  expect(await huella()).toEqual(antes)

  // Con el catálogo del vendedor cerrado la protección SIGUE (0092, BR-Y59) y se dice a quién escribirle.
  await conDb((db) =>
    db.query('update memberships set public_catalog_enabled = false where public_slug = $1', [
      SLUG,
    ]),
  )
  try {
    await page.goto(`/comprador/solicitudes/${atencion}`)
    await expect(etapa(page)).toHaveText('Requiere atención')
    await expect(
      page.getByText(
        `Tus boletas siguen protegidas. ${vendedor} no está recibiendo compras nuevas en este momento: escríbele para revisar tu pago.`,
      ),
    ).toBeVisible()
  } finally {
    await conDb((db) =>
      db.query('update memberships set public_catalog_enabled = true where public_slug = $1', [
        SLUG,
      ]),
    )
  }

  // En «Mis boletas» sigue entre las compras en proceso, con lo que toca hacer.
  await page.goto('/comprador/boletas')
  const enProceso = page.getByRole('region', { name: 'Compras en proceso' })
  await expect(
    enProceso.getByRole('link', { name: /^Ver la compra requiere atención con / }),
  ).toHaveCount(1)
  await expect(enProceso.getByText('Revisa tu pago')).toBeVisible()
})

test('las siete medidas: sin desbordes, con su captura', async ({ page }) => {
  test.setTimeout(480_000)
  // Las etapas que faltan por fotografiar: pendiente de pago, vencida y cancelada.
  const pendiente = await crearSolicitud(ctx.ana.email, [ctx.diarios[11]!])
  const vencida = await crearSolicitud(ctx.ana.email, [ctx.diarios[12]!])
  await vencerEn(vencida, -60)
  const cancelada = await crearSolicitud(ctx.ana.email, [ctx.diarios[13]!])
  await abrir(page, `/comprador/solicitudes/${cancelada}`)
  await page.getByRole('button', { name: 'Cancelar compra' }).click()
  await page
    .getByRole('alertdialog', { name: 'Cancelar compra' })
    .getByRole('button', { name: 'Cancelar compra' })
    .click()
  await expect(etapa(page)).toHaveText('Cancelada')

  const pantallas: [string, string][] = [
    ['compra-pendiente-de-pago', `/comprador/solicitudes/${pendiente}`],
    ['realiza-tu-pago-pendiente', `/comprador/solicitudes/${pendiente}/pago`],
    ['compra-requiere-atencion', `/comprador/solicitudes/${atencion}`],
    ['compra-vencida', `/comprador/solicitudes/${vencida}`],
    ['compra-cancelada', `/comprador/solicitudes/${cancelada}`],
    ['mis-boletas', '/comprador/boletas'],
    ['compra-por-confirmar', `/comprador/solicitudes/${pagada}`],
    ['realiza-tu-pago', `/comprador/solicitudes/${pagada}/pago`],
    ['detalle-boleta', `/comprador/boletas/${conSaldo}`],
    ['realizar-abono', `/comprador/boletas/${conSaldo}/abono`],
    ['comprar', '/comprador/carritos'],
  ]
  for (const width of [320, 375, 390, 768, 1024, 1360, 1600]) {
    await page.setViewportSize({ width, height: width < 768 ? 780 : 900 })
    for (const [nombre, ruta] of pantallas) {
      await page.goto(ruta)
      await expect(etapa(page)).toBeVisible()
      expect(await desborde(page), `${nombre} a ${width}px`).toBeLessThanOrEqual(0)
      // Una sola navegación a la vista: abajo en el teléfono, arriba desde 768 px.
      await expect(page.getByRole('navigation', { name: 'Secciones de tu cuenta' })).toHaveCount(1)
      await page.screenshot({ path: path.join(SHOTS, `${nombre}-${width}.png`), fullPage: true })
    }
  }

  // «Sin cuentas», en las siete medidas: las cuentas del vendedor se archivan un momento.
  const guardadas = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string; sort_order: number }>(
      'select id, sort_order from seller_payment_accounts where id = any($1::uuid[]) and archived_at is null',
      [ctx.accountIds],
    )
    await db.query(
      'update seller_payment_accounts set archived_at = now(), sort_order = null where id = any($1::uuid[])',
      [rows.map((r) => r.id)],
    )
    return rows
  })
  try {
    for (const width of [320, 375, 390, 768, 1024, 1360, 1600]) {
      await page.setViewportSize({ width, height: width < 768 ? 780 : 900 })
      await page.goto(`/comprador/solicitudes/${pendiente}/pago`)
      await expect(page.getByText('No hay cuentas disponibles.')).toBeVisible()
      await expect(page.getByRole('link', { name: 'Enviar comprobante por WhatsApp' })).toHaveCount(
        0,
      )
      expect(await desborde(page), `sin cuentas a ${width}px`).toBeLessThanOrEqual(0)
      await page.screenshot({
        path: path.join(SHOTS, `realiza-tu-pago-sin-cuentas-${width}.png`),
        fullPage: true,
      })
    }
  } finally {
    await conDb(async (db) => {
      for (const cuenta of guardadas) {
        await db.query(
          'update seller_payment_accounts set archived_at = null, sort_order = $2 where id = $1',
          [cuenta.id, cuenta.sort_order],
        )
      }
    })
  }
})
