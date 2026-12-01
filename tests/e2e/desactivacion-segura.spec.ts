import { expect, test, type Page } from '@playwright/test'

import { signedInClient } from './db-setup'
import { ACCOUNTS, loginAs } from './fixtures'
import {
  conDb,
  crearSolicitud,
  ingresarComprador,
  limpiarPago,
  PASSWORD,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * Desactivación segura de vendedores (D-274, 0092, BR-Y59..BR-Y66).
 *
 * El vendedor 2 tiene una compra con el pago avisado. El personal lee CUÁNTAS
 * operaciones impiden desactivarlo —nunca de quién ni por cuánto—; el
 * Administrador no puede suspender; el Dueño sí, con motivo, y la boleta del
 * comprador sigue protegida.
 *
 * Deja al vendedor 2 activo y sin compras al terminar.
 */
test.describe.configure({ mode: 'serial' })

let ctx: PagoContext
let declarada: string
let sellerId: string

async function reactivar() {
  await conDb((db) =>
    db.query('update memberships set is_active = true where profile_id = $1', [sellerId]),
  )
}

test.beforeAll(async () => {
  ctx = await prepararPago(3)
  sellerId = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>('select id from profiles where email = $1', [
      ACCOUNTS.otherSeller,
    ])
    return rows[0]!.id
  })
  declarada = await crearSolicitud(ctx.ana.email, [ctx.diarios[0]!])
  const ana = await signedInClient(ctx.ana.email, PASSWORD)
  const { data, error } = await ana.rpc('buyer_declare_payment', {
    p_request_id: declarada,
    p_report_key: crypto.randomUUID(),
  })
  if (error || data?.[0]?.outcome !== 'declared') throw new Error('No se declaró el pago')
})

test.afterAll(async () => {
  await reactivar()
  // El vendedor devuelve lo que quede: la suite no deja compras por resolver.
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const ids = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      "select id from buyer_request_lines where request_id = $1 and status = 'pending'",
      [declarada],
    )
    return rows.map((r) => r.id)
  })
  // Con el pago avisado, cada boleta vuelve con su resolución (V2-P-18, 0099).
  for (const lineId of ids) {
    await seller.rpc('seller_resolve_without_sale', {
      p_request_id: declarada,
      p_operation_id: crypto.randomUUID(),
      p_line_id: lineId,
      p_kind: 'agreed_cancellation',
      p_reason: 'Limpieza de la prueba',
      p_no_money: true,
    })
  }
  await limpiarPago(ctx)
})

async function abrirDesactivar(page: Page) {
  await page.goto(`/owner/sellers/${sellerId}`)
  await page.getByRole('button', { name: /^Acciones para / }).click()
  await page.getByRole('menuitem', { name: 'Desactivar' }).click()
  return page.getByRole('dialog')
}

async function apartadoVivo(): Promise<boolean> {
  return conDb(async (db) => {
    const { rows } = await db.query<{ vivo: boolean }>(
      `select h.ended_at is null and h.expires_at = 'infinity' vivo
         from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
        where l.request_id = $1`,
      [declarada],
    )
    return rows[0]!.vivo
  })
}

test('el Administrador lee cuántas operaciones lo impiden, sin datos del cliente y sin poder suspender', async ({
  page,
}) => {
  await loginAs(page, ACCOUNTS.admin)
  const dialogo = await abrirDesactivar(page)

  await expect(
    dialogo.getByRole('heading', { name: 'Todavía no se puede desactivar' }),
  ).toBeVisible()
  await expect(dialogo).toContainText('tiene 1 compra con un pago por verificar')
  await expect(dialogo).toContainText('las boletas de esas compras siguen protegidas')
  await expect(dialogo).toContainText('Aquí solo se ven las cantidades.')
  // Ni el comprador, ni la referencia, ni un importe.
  await expect(dialogo).not.toContainText(/Ana|\$|Referencia|S[0-9A-Z]{6}\b/)
  await expect(dialogo.getByRole('button', { name: 'Desactivar' })).toHaveCount(0)
  await expect(dialogo.getByRole('button', { name: 'Suspender de inmediato' })).toHaveCount(0)
  await expect(dialogo).toContainText('el Dueño puede suspender el acceso de inmediato')

  await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await apartadoVivo()).toBe(true)
})

test('el Dueño suspende con motivo: el acceso se corta y la boleta del comprador sigue protegida', async ({
  page,
}) => {
  await loginAs(page, ACCOUNTS.owner)
  const dialogo = await abrirDesactivar(page)
  await expect(dialogo).toContainText('tiene 1 compra con un pago por verificar')
  await dialogo.getByRole('button', { name: 'Suspender de inmediato' }).click()

  await expect(dialogo.getByRole('heading', { name: 'Suspender de inmediato' })).toBeVisible()
  await expect(dialogo).toContainText('NO se liberan')
  // Sin motivo no se suspende, y se dice qué falta.
  await dialogo.getByRole('button', { name: 'Suspender acceso' }).click()
  await expect(dialogo.getByRole('alert')).toHaveText(
    'Escribe el motivo de la suspensión, con al menos 10 caracteres.',
  )
  await dialogo.getByLabel('Motivo de la suspensión').fill('Sospecha de uso indebido de la cuenta')
  await dialogo.getByRole('button', { name: 'Suspender acceso' }).click()

  await expect(
    page.getByText('Acceso suspendido. 1 operación queda protegida y por resolver.'),
  ).toBeVisible()
  await expect(page.getByText('Suspendido · 1 operación por resolver.')).toBeVisible()
  // La ficha no nombra al comprador de esa compra.
  await expect(page.getByRole('main')).not.toContainText(/\bAna\b/)
  expect(await apartadoVivo()).toBe(true)

  // Su acceso está cortado de verdad: con sus credenciales ya no entra a operar.
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const lectura = await seller.rpc('seller_buyer_requests', { p_limit: 5, p_offset: 0 })
  expect(lectura.error !== null || (lectura.data ?? []).length === 0).toBe(true)
})

test('el comprador sigue viendo su compra por confirmar, con sus boletas protegidas', async ({
  page,
}) => {
  await page.goto(`/comprador/solicitudes/${declarada}`)
  await ingresarComprador(page, ctx.ana.email)
  await page.waitForURL(`**/comprador/solicitudes/${declarada}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Por confirmar')
  await expect(
    page.getByText(/^Tus boletas siguen protegidas\. .+ no está recibiendo compras nuevas/),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Cancelar compra' })).toHaveCount(0)
})

test('reactivado, la desactivación normal vuelve a explicar lo pendiente; resuelto, se puede desactivar', async ({
  page,
}) => {
  await reactivar()
  await loginAs(page, ACCOUNTS.owner)
  let dialogo = await abrirDesactivar(page)
  await expect(
    dialogo.getByRole('heading', { name: 'Todavía no se puede desactivar' }),
  ).toBeVisible()
  await dialogo.getByRole('button', { name: 'Cancelar' }).click()

  // El vendedor resuelve su compra; ya nada lo impide.
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const ids = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      "select id from buyer_request_lines where request_id = $1 and status = 'pending'",
      [declarada],
    )
    return rows.map((r) => r.id)
  })
  // Con el pago avisado, la devuelve con su resolución (V2-P-18, 0099).
  for (const lineId of ids) {
    const { error } = await seller.rpc('seller_resolve_without_sale', {
      p_request_id: declarada,
      p_operation_id: crypto.randomUUID(),
      p_line_id: lineId,
      p_kind: 'agreed_cancellation',
      p_reason: 'Acordamos cancelarla',
      p_no_money: true,
    })
    expect(error).toBeNull()
  }

  dialogo = await abrirDesactivar(page)
  await expect(dialogo.getByRole('heading', { name: 'Desactivar usuario' })).toBeVisible()
  await expect(dialogo).toContainText('dejará de poder ingresar de inmediato')
  await dialogo.getByRole('button', { name: 'Desactivar' }).click()
  await expect(page.getByText('Usuario desactivado.')).toBeVisible()
  await reactivar()
})
