import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'

import { formatCOP } from '../../src/lib/money'
import { signedInClient } from './db-setup'
import { loginAs } from './fixtures'
import { conDb, desborde, ingresarComprador } from './portal-comprador-pago-helpers'
import {
  PRECIO,
  prepararTraspaso,
  silenciarRecorridos,
  terminarTraspaso,
  type Escenario,
  type Persona,
} from './traspaso-escenario'

/**
 * P04 — la salida de un vendedor de punta a punta (V2-P-15, D-292; I-239, I-240).
 *
 * CUATRO SESIONES DE VERDAD, cada una en su contexto de navegador: el Dueño,
 * Julián (el vendedor que sale), Laura (la que recibe) y Ana (su compradora).
 * Las pantallas que miran a otro no se recargan: una marca puesta en `window`
 * antes del cambio sigue ahí después (Realtime Sync, D-280).
 *
 * El dinero se comprueba en la base y en la pantalla, con las cifras del
 * escenario (`traspaso-escenario.ts`):
 *
 *   tA  abonada por Julián con $50.000; Laura cobra los $70.000 que faltan.
 *   tD  pagada por Julián; Laura solo atiende al cliente y entrega el paz y salvo.
 *   tB  la compra de Beto, protegida: el Dueño la confirma por $120.000 a nombre
 *       de Julián antes de pasar las boletas.
 *
 *   Julián (20.000 fijos): cobró 290.000; gana 2 × 20.000 + 8.333 (su parte de
 *                          tA: 50.000 × 20.000 / 120.000) = 48.333; entrega 241.667.
 *   Laura  (30.000 fijos): cobró 70.000; gana 70.000 × 30.000 / 120.000 = 17.500;
 *                          entrega 52.500.
 */
test.describe.configure({ mode: 'serial' })

type Sesion = { context: BrowserContext; page: Page }

let esc: Escenario
let dueno: Sesion
let julian: Sesion
let laura: Sesion
let ana: Sesion
const contextos: BrowserContext[] = []

test.beforeAll(async () => {
  esc = await prepararTraspaso()
})

test.afterAll(async () => {
  for (const context of contextos) await context.close().catch(() => undefined)
  await terminarTraspaso(esc)
})

/** Una persona del personal o un vendedor, con SU sesión y sin recorridos guiados. */
async function personal(browser: Browser, persona: Persona, ruta?: string): Promise<Sesion> {
  const context = await browser.newContext()
  contextos.push(context)
  const page = await context.newPage()
  await silenciarRecorridos(page, [esc.dueno, esc.admin, esc.julian, esc.laura])
  await loginAs(page, persona.email)
  if (ruta) await page.goto(ruta)
  return { context, page }
}

/** Una compradora en su portal, ya en la dirección pedida. */
async function compradora(browser: Browser, email: string, ruta: string): Promise<Sesion> {
  const context = await browser.newContext()
  contextos.push(context)
  const page = await context.newPage()
  await page.goto(ruta)
  await ingresarComprador(page, email)
  await page.waitForURL(`**${ruta}`)
  return { context, page }
}

// Los mismos ayudantes que `realtime-sync.spec.ts`: una marca que una recarga borraría,
// y el canal unido antes de actuar (si no, se mediría el refresco de reserva).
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

async function canalUnido(page: Page) {
  await page.waitForFunction(() => document.querySelector('[data-sync-state="joined"]') !== null)
}

/** La cifra de una fila `<dt>`/`<dd>`: «Ya cobraste», «Lo cobrado de las boletas pagadas»… */
function cifra(page: Page, etiqueta: string) {
  return page.locator(`dt:text-is("${etiqueta}")`).locator('xpath=following-sibling::dd[1]')
}

/** La cifra de una tarjeta de métrica: «Total recaudado». */
function metrica(page: Page, etiqueta: string) {
  return page
    .locator('[data-slot="card"]')
    .filter({ has: page.getByText(etiqueta, { exact: true }) })
}

async function pagosVigentes(sellerId: string) {
  return conDb(async (db) => {
    const { rows } = await db.query<{ total: string }>(
      `select total_amount::text total from payments
        where organization_id = $1 and seller_id = $2 and voided_at is null
        order by created_at`,
      [esc.org, sellerId],
    )
    return rows.map((r) => Number(r.total))
  })
}

async function traspasos() {
  return conDb(async (db) => {
    const { rows } = await db.query<{
      id: string
      operation_id: string
      groups: string[]
      manual_authorized: boolean
    }>(
      `select id, operation_id, groups, manual_authorized from seller_handovers
        where organization_id = $1 and from_seller_id = $2`,
      [esc.org, esc.julian.id],
    )
    return rows
  })
}

test('TR-E01 · Julián pierde el acceso en cuanto el Dueño lo suspende, y su sesión ya no escribe', async ({
  browser,
}) => {
  julian = await personal(browser, esc.julian, `/seller/tickets/${esc.tickets.tA}`)
  await expect(julian.page.getByRole('heading', { name: 'Detalle boleta' })).toBeVisible()
  // La sesión que Julián tenía abierta por la API: su token sigue vigente después.
  const julianApi = await signedInClient(esc.julian.email)

  dueno = await personal(browser, esc.dueno, `/owner/sellers/${esc.julian.id}`)
  const p = dueno.page
  await p.getByRole('button', { name: /^Acciones para / }).click()
  await p.getByRole('menuitem', { name: 'Desactivar' }).click()
  const dialogo = p.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'Suspender de inmediato' }).click()
  // P04: la consecuencia ya dice cómo se resuelven, no «otro procedimiento».
  await expect(dialogo).toContainText(
    'Quedarán por resolver hasta que se le reactive o el Dueño las resuelva desde su ficha.',
  )
  await dialogo.getByLabel('Motivo de la suspensión').fill('Dejó de trabajar con la organización')
  await dialogo.getByRole('button', { name: 'Suspender acceso' }).click()
  await expect(
    p.getByText('Acceso suspendido. 1 operación queda protegida y por resolver.'),
  ).toBeVisible()

  // Julián, sin tocar nada: su pantalla abierta lo saca (señal «access»).
  await julian.page.waitForURL(/\/login\?error=inactive/, { timeout: 15_000 })
  await expect(
    julian.page.getByText('Tu cuenta está inactiva. Contacta a tu administrador.'),
  ).toBeVisible()

  // I-239 (0102): su sesión ya emitida no registra dinero ni cambia precios.
  const cobro = await julianApi.rpc('register_payment', {
    p_operation_id: crypto.randomUUID(),
    p_confirm_new: true,
    p_client_id: esc.ana.clientId,
    p_total_amount: 10_000,
    p_allocations: [{ ticket_id: esc.tickets.tA, amount: 10_000 }],
  })
  expect(cobro.error?.message).toMatch(/^Ya no tienes acceso como vendedor/)
  const precio = await julianApi.rpc('update_ticket_sale_price', {
    p_ticket_id: esc.tickets.tA,
    p_sale_price: PRECIO - 10_000,
    p_expected_sale_price: PRECIO,
  })
  expect(precio.error?.message).toMatch(/^Ya no tienes acceso como vendedor/)
  expect(await pagosVigentes(esc.julian.id)).toEqual([50_000, PRECIO])
})

test('TR-E02 · el Dueño resuelve la compra protegida y pasa las boletas a Laura; Laura y Ana lo ven sin recargar', async ({
  browser,
}) => {
  laura = await personal(browser, esc.laura, '/seller/dashboard')
  ana = await compradora(browser, esc.ana.email, '/comprador/boletas')
  await expect(ana.page.getByRole('region', { name: esc.julian.nombre })).toBeVisible()
  await canalUnido(laura.page)
  await canalUnido(ana.page)
  await marcar(laura.page)
  await marcar(ana.page)

  const p = dueno.page
  await p.goto(`/owner/sellers/${esc.julian.id}`)
  await expect(p.getByText('Sus clientes y boletas', { exact: true })).toBeVisible()
  await p.getByRole('link', { name: 'Pasar sus boletas a otro vendedor' }).click()
  await expect(
    p.getByRole('heading', { level: 1, name: 'Pasar sus boletas a otro vendedor' }),
  ).toBeVisible()

  // 1. La compra de Beto, protegida: el dinero llegó y queda a nombre de Julián.
  await expect(p.getByText('Compras por resolver', { exact: true })).toBeVisible()
  await p.getByRole('button', { name: /^Resolver Compra/ }).click()
  const resolver = p.getByRole('dialog')
  await resolver.getByRole('radio', { name: /Confirmar compra/ }).click()
  await resolver.getByLabel(/^Cuánto recibió/).fill(String(PRECIO))
  await resolver.getByRole('button', { name: 'Confirmar compra', exact: true }).click()
  await expect(p.getByText(/^Compra confirmada a nombre de /)).toBeVisible()
  await expect(p.getByRole('dialog')).toHaveCount(0)
  await expect(p.getByText('Compras por resolver', { exact: true })).toHaveCount(0)
  expect(await pagosVigentes(esc.julian.id)).toEqual([50_000, PRECIO, PRECIO])

  // 2. Una segunda pestaña del Dueño se queda con la revisión abierta: llegará tarde.
  const tarde = await dueno.context.newPage()
  await tarde.goto(`/owner/sellers/${esc.julian.id}/traspaso`)

  async function revisarCon(page: Page) {
    await page.getByRole('combobox', { name: 'Vendedor que recibe' }).click()
    await page.getByRole('option', { name: esc.laura.nombre }).click()
    await expect(page.getByRole('checkbox', { name: 'Abonadas' })).toBeChecked()
    await expect(page.getByRole('checkbox', { name: 'Pagadas' })).toBeChecked()
    await page.getByRole('button', { name: 'Revisar' }).filter({ visible: true }).click()
    const revision = page.getByRole('dialog', { name: 'Revisa antes de pasar las boletas' })
    await expect(revision).toContainText('3 boletas · 2 clientes')
    return revision
  }

  const revisionTarde = await revisarCon(tarde)
  const revision = await revisarCon(p)
  await expect(revision).toContainText('Se guarda todo junto: si algo falla, no se guarda nada.')

  // 3. Doble clic en «Pasar boletas»: un solo traspaso.
  await revision.getByRole('button', { name: 'Pasar boletas' }).dblclick()
  await expect(
    p.getByRole('heading', { name: `Las boletas pasaron a ${esc.laura.nombre}` }),
  ).toBeVisible()
  await expect(p.getByRole('status')).toHaveText('Pasaron 3 boletas de 2 clientes.')
  expect(await traspasos()).toHaveLength(1)

  // La base: tA es de Laura y recuerda a Julián; las pagadas siguen siendo de Julián
  // y Laura es su contacto (BR-TP10).
  const boletas = await conDb(async (db) => {
    const { rows } = await db.query<{
      id: string
      seller_id: string
      original_seller_id: string | null
      contact_seller_id: string | null
    }>(
      `select id, seller_id, original_seller_id, contact_seller_id from tickets where id = any($1)`,
      [[esc.tickets.tA, esc.tickets.tD, esc.tickets.tB]],
    )
    return new Map(rows.map((r) => [r.id, r]))
  })
  expect(boletas.get(esc.tickets.tA)).toMatchObject({
    seller_id: esc.laura.id,
    original_seller_id: esc.julian.id,
  })
  for (const pagada of [esc.tickets.tD, esc.tickets.tB]) {
    expect(boletas.get(pagada)).toMatchObject({
      seller_id: esc.julian.id,
      contact_seller_id: esc.laura.id,
    })
  }

  // 4. La pestaña que llegó tarde no repite nada.
  await revisionTarde.getByRole('button', { name: 'Pasar boletas' }).click()
  await expect(tarde.getByText(/No quedan boletas para pasar/)).toBeVisible()
  expect(await traspasos()).toHaveLength(1)
  await tarde.close()

  // 5. Laura, sin recargar: la boleta abonada en su panel y el aviso en su campana.
  await expect(laura.page.locator('[data-collected-note]')).toHaveText(
    'Otro vendedor recibió $50.000 de las boletas que te pasaron, antes de que las atendieras. Ese dinero no está en «Ya cobraste».',
    { timeout: 15_000 },
  )
  await expect(cifra(laura.page, 'Ya cobraste')).toHaveText(formatCOP(0))
  await expect(cifra(laura.page, 'Falta cobrar')).toHaveText(formatCOP(70_000))
  await expect(laura.page.getByRole('button', { name: /^Novedades: 1 sin leer/ })).toBeVisible({
    timeout: 15_000,
  })
  expect(await sigueSinRecargar(laura.page)).toBe(true)

  // Ana, sin recargar: sus boletas ahora las atiende Laura.
  await expect(ana.page.getByRole('region', { name: esc.laura.nombre })).toBeVisible({
    timeout: 15_000,
  })
  await expect(ana.page.getByRole('region', { name: esc.julian.nombre })).toHaveCount(0)
  expect(await sigueSinRecargar(ana.page)).toBe(true)
})

test('TR-E03 · Ana paga donde corresponde: la cuenta de Laura, nunca la de Julián; sin cuentas, no se le promete una', async () => {
  const compra = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      `select id from buyer_purchases where ticket_id = $1 and ended_at is null`,
      [esc.tickets.tA],
    )
    return rows[0]!.id
  })
  const p = ana.page
  await p.setViewportSize({ width: 320, height: 700 })
  await p.goto(`/comprador/boletas/${compra}/abono`)
  await expect(p.getByText('Transfiere a una de las cuentas de Laura.')).toBeVisible()
  await expect(p.getByRole('list', { name: 'Cuentas de Laura' })).toContainText('3205550202')
  await expect(p.getByRole('main')).not.toContainText('3105550101')
  expect(await desborde(p)).toBe(0)

  // Laura archiva su única cuenta: el subtítulo ya no la promete.
  const lauraApi = await signedInClient(esc.laura.email)
  const archivada = await lauraApi.rpc('archive_seller_payment_account', { p_id: esc.lauraNequi })
  expect(archivada.error).toBeNull()
  await p.reload()
  await expect(p.getByText('No hay cuentas disponibles.')).toBeVisible()
  await expect(p.getByRole('main')).not.toContainText('Transfiere a una de las cuentas de')
  await expect(p.getByRole('main')).not.toContainText('3105550101')
  expect(await desborde(p)).toBe(0)

  const restaurada = await lauraApi.rpc('restore_seller_payment_account', { p_id: esc.lauraNequi })
  expect(restaurada.error).toBeNull()
})

test('TR-E04 · Laura cobra lo que falta: su panel, Mis pagos y su cierre cuentan solo lo que recibió ella', async () => {
  const p = laura.page
  await expect(p).toHaveURL(/\/seller\/dashboard/)
  await canalUnido(p)
  await marcar(p)

  // Laura registra los $70.000 con su sesión, como la aplicación (`register_payment`).
  // Repetir la misma operación no crea otro pago (idempotencia, D-286).
  const clienteDeLaura = await conDb(async (db) => {
    const { rows } = await db.query<{ client_id: string }>(
      'select client_id from tickets where id = $1',
      [esc.tickets.tA],
    )
    return rows[0]!.client_id
  })
  const lauraApi = await signedInClient(esc.laura.email)
  const operacion = crypto.randomUUID()
  const cobrar = () =>
    lauraApi.rpc('register_payment', {
      p_operation_id: operacion,
      p_confirm_new: true,
      p_client_id: clienteDeLaura,
      p_total_amount: 70_000,
      p_allocations: [{ ticket_id: esc.tickets.tA, amount: 70_000 }],
    })
  const [primero, segundo] = [await cobrar(), await cobrar()]
  expect(primero.error).toBeNull()
  expect(segundo.error).toBeNull()
  expect(await pagosVigentes(esc.laura.id)).toEqual([70_000])

  // Su panel, sin recargar: lo suyo y lo de antes, por separado.
  await expect(cifra(p, 'Ya cobraste')).toHaveText(formatCOP(70_000), { timeout: 15_000 })
  await expect(cifra(p, 'Falta cobrar')).toHaveText(formatCOP(0))
  await expect(p.locator('[data-collected-note]')).toContainText(formatCOP(50_000))
  expect(await sigueSinRecargar(p)).toBe(true)

  // Mis pagos: «Total recaudado» es lo que recibió ella.
  await p.goto('/seller/payments')
  await expect(metrica(p, 'Total recaudado')).toContainText(formatCOP(70_000))
  await expect(p.locator('[data-collected-note]')).toHaveText(
    '«Total recaudado» es lo que recibiste tú. Otro vendedor recibió $50.000 de las boletas que te pasaron, antes de que las atendieras.',
  )

  // Su cierre: cobró 70.000, gana su parte (17.500) y entrega 52.500 (BR-TP05, BR-TP08).
  await p.goto('/seller/settlement')
  await expect(cifra(p, 'Lo cobrado de las boletas pagadas')).toHaveText(formatCOP(70_000))
  await expect(cifra(p, 'Tu ganancia')).toContainText(formatCOP(17_500))
  await expect(p.getByRole('main')).toContainText(
    'Tu parte de lo que cobraste en cada boleta que pasó de un vendedor a otro.',
  )
  await expect(cifra(p, 'Total para el dueño')).toHaveText(formatCOP(52_500))
  await expect(cifra(p, 'Falta entregar')).toHaveText(formatCOP(52_500))

  // La pagada que solo atiende: entrega el paz y salvo desde la ficha del cliente.
  await p.goto(`/seller/clients/${clienteDeLaura}`)
  await expect(p.getByText('Viene de otro vendedor', { exact: true })).toBeVisible()
  const atendida = p.locator('[data-contact-tickets] li').filter({ hasText: esc.numeros.tD })
  await atendida.getByRole('switch', { name: 'Entrega del paz y salvo' }).click()
  await expect(atendida.getByText('Paz y salvo entregado')).toBeVisible()
  // La pantalla cambia al tocar; la base, cuando la acción termina de guardar.
  await expect
    .poll(
      () =>
        conDb(async (db) => {
          const { rows } = await db.query<{ delivered: boolean; seller_id: string }>(
            `select clearance_receipt_delivered_at is not null delivered, seller_id
               from tickets where id = $1`,
            [esc.tickets.tD],
          )
          return rows[0]
        }),
      { timeout: 10_000 },
    )
    .toEqual({ delivered: true, seller_id: esc.julian.id })
  await expect(p.locator('[data-sonner-toast][data-type="error"]')).toHaveCount(0)

  // En el teléfono, la marca de la boleta recibida no se sale ni se monta.
  await p.setViewportSize({ width: 320, height: 700 })
  await expect(p.getByText('Recibida de otro vendedor').first()).toBeVisible()
  expect(await desborde(p)).toBe(0)
  await p.setViewportSize({ width: 1280, height: 800 })
})

test('TR-E05 · lo de Julián se conserva: sus pagos siguen a su nombre y cada cierre dice lo que recibió cada uno', async () => {
  expect(await pagosVigentes(esc.julian.id)).toEqual([50_000, PRECIO, PRECIO])

  const p = dueno.page
  await p.goto(`/owner/settlements/${esc.julian.id}`)
  await expect(cifra(p, 'Lo cobrado de las boletas pagadas')).toHaveText(formatCOP(290_000))
  await expect(cifra(p, `Ganancia de ${esc.julian.nombre.split(' ')[0]}`)).toContainText(
    formatCOP(48_333),
  )
  await expect(cifra(p, 'Total que debe entregar')).toHaveText(formatCOP(241_667))

  await p.goto(`/owner/settlements/${esc.laura.id}`)
  await expect(cifra(p, 'Lo cobrado de las boletas pagadas')).toHaveText(formatCOP(70_000))
  await expect(cifra(p, `Ganancia de ${esc.laura.nombre.split(' ')[0]}`)).toContainText(
    formatCOP(17_500),
  )
  await expect(cifra(p, 'Total que debe entregar')).toHaveText(formatCOP(52_500))
})

test('TR-E06 · permisos y reintentos: el Administrador no pasa boletas, Laura no entra al portal del Dueño y repetir no mueve nada', async ({
  browser,
}) => {
  // El Administrador: ni la tarjeta ni la página (capacidad `sellers.handover`).
  const admin = await personal(browser, esc.admin, `/owner/sellers/${esc.julian.id}`)
  await expect(admin.page.getByRole('heading', { level: 1 })).toContainText(esc.julian.nombre)
  await expect(admin.page.getByText('Sus clientes y boletas', { exact: true })).toHaveCount(0)
  await admin.page.goto(`/owner/sellers/${esc.julian.id}/traspaso`)
  await expect(admin.page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible()

  // Laura, en el portal del Dueño: no pasa (requireStaff).
  await laura.page.goto(`/owner/sellers/${esc.julian.id}/traspaso`)
  await laura.page.waitForURL(/\/denied/)

  // El Dueño vuelve a la ficha: no queda nada por pasar y dice a quién pasaron.
  const p = dueno.page
  await p.goto(`/owner/sellers/${esc.julian.id}`)
  await expect(p.getByText('No le quedan boletas por pasar a otro vendedor.')).toBeVisible()
  await expect(p.getByText(`pasaron a ${esc.laura.nombre}`, { exact: false })).toBeVisible()
  await expect(p.getByRole('link', { name: 'Pasar sus boletas a otro vendedor' })).toHaveCount(0)

  // Reintentar la MISMA operación por la API devuelve lo hecho, sin repetirlo.
  const [hecho] = await traspasos()
  const duenoApi = await signedInClient(esc.dueno.email)
  const reintento = await duenoApi.rpc('seller_handover_apply', {
    p_operation_id: hecho!.operation_id,
    p_organization_id: esc.org,
    p_seller_id: esc.julian.id,
    p_to_seller_id: esc.laura.id,
    p_groups: hecho!.groups,
    p_manual_authorized: hecho!.manual_authorized,
  })
  expect(reintento.error).toBeNull()
  expect((reintento.data as { outcome: string }).outcome).toBe('already_done')
  expect(await traspasos()).toHaveLength(1)
  expect(await pagosVigentes(esc.julian.id)).toEqual([50_000, PRECIO, PRECIO])
  expect(await pagosVigentes(esc.laura.id)).toEqual([70_000])
})
