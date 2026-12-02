import fs from 'node:fs'
import path from 'node:path'

import { expect, test } from '@playwright/test'

import { signedInClient } from './db-setup'
import { ACCOUNTS, loginAs } from './fixtures'
import {
  atender,
  conDb,
  crearCuentas,
  crearSolicitud,
  limpiarPago,
  PASSWORD,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * Cierre de P03 (encargo «P03 Final Closure»):
 *
 *   · V2-P-18 (0099): con el pago avisado, el menú de una boleta ya no ofrece
 *     «Devolver al catálogo» sino «Resolver sin venta». «Recibí dinero y lo voy a
 *     devolver» deja la boleta protegida, sin pago; «Ya devolví el dinero», con su
 *     evidencia, la devuelve al catálogo. El comprador lo lee en su compra.
 *   · V2-P-17 (0098): el mismo abono dos veces seguidas pregunta «¿Es un nuevo
 *     abono?» con el anterior a la vista; «Registrar otro abono» lo registra.
 *   · El diálogo compacto (revisión del dueño, 2026-12-02): cada decisión pide solo
 *     sus campos y una confirmación; la consecuencia y los botones quedan dentro
 *     de la pantalla en teléfono, tableta y computador.
 *
 * El dinero se comprueba en la base, no en la pantalla.
 */

test.describe.configure({ mode: 'serial' })

const SHOTS = path.join('build', 'purchase-sales-v2', 'p03-cierre', 'capturas-e2e')

let ctx: PagoContext

test.beforeAll(async () => {
  ctx = await prepararPago(4)
  await crearCuentas(ctx)
  fs.mkdirSync(SHOTS, { recursive: true })
})

test.afterAll(async () => {
  await limpiarPago(ctx)
})

async function declarar(requestId: string) {
  const buyer = await signedInClient(ctx.ana.email, PASSWORD)
  const { data, error } = await buyer.rpc('buyer_declare_payment', {
    p_request_id: requestId,
    p_report_key: crypto.randomUUID(),
  })
  if (error) throw new Error(error.message)
  return data![0]!.outcome
}

async function linea(requestId: string) {
  return conDb(async (db) => {
    const { rows } = await db.query<{ status: string; held: boolean }>(
      `select l.status, h.ended_at is null as held
         from buyer_request_lines l join ticket_holds h on h.id = l.hold_id
        where l.request_id = $1`,
      [requestId],
    )
    return rows[0]!
  })
}

/** Teléfono, tableta y computador: lo que el dueño revisa a mano. */
const TAMANOS = [
  { nombre: 'telefono', width: 375, height: 667 },
  { nombre: 'tableta', width: 768, height: 1024 },
  { nombre: 'computador', width: 1280, height: 720 },
] as const

async function pagos() {
  return conDb(async (db) => {
    const { rows } = await db.query<{ n: string }>('select count(*) n from payments')
    return Number(rows[0]!.n)
  })
}

test('V2-P-18: con el pago avisado, la boleta se resuelve sin venta —devolución pendiente y después confirmada— sin tocar dinero', async ({
  page,
}) => {
  const diario = ctx.diarios[0]!
  const id = await crearSolicitud(ctx.ana.email, [diario])
  expect(await declarar(id)).toBe('declared')
  const antes = await pagos()

  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${id}`)
  await page.getByRole('button', { name: new RegExp(`^Opciones de la boleta ${diario} /`) }).click()
  const menu = page.getByRole('dialog', { name: 'Opciones de la boleta' })
  await expect(menu.getByRole('button', { name: /^Devolver al catálogo/ })).toHaveCount(0)
  await menu.getByRole('button', { name: /^Resolver sin venta/ }).click()

  const dialogo = page.getByRole('dialog', { name: 'Resolver sin venta' })
  await expect(dialogo).toBeVisible()
  // Sin «No encuentro el pago», solo lo que cabe ahora, y se dice qué falta para lo demás.
  await expect(dialogo.getByRole('radio')).toHaveText([
    /^Acordamos cancelarla/,
    /^Recibí dinero y lo voy a devolver/,
  ])
  await expect(dialogo).toContainText('Primero toca «No encuentro el pago»')
  // Antes de elegir, ni campos ni consecuencia.
  await expect(dialogo.getByLabel('Motivo')).toHaveCount(0)
  await expect(dialogo.locator('[data-resolve-outcome]')).toHaveCount(0)

  // Cada decisión, su confirmación: cambiar de opción no la arrastra.
  await dialogo.getByRole('radio', { name: /^Acordamos cancelarla/ }).click()
  await dialogo.getByLabel('No recibí dinero por esta boleta').check()
  await dialogo.getByRole('radio', { name: /^Recibí dinero y lo voy a devolver/ }).click()
  await expect(dialogo.getByRole('checkbox')).toHaveCount(1)
  const recibido = dialogo.getByLabel('Revisé mis cuentas y el dinero sí llegó')
  await expect(recibido).not.toBeChecked()

  const guardar = dialogo.getByRole('button', { name: 'Guardar devolución pendiente' })
  await expect(guardar).toBeDisabled()
  await dialogo.getByLabel('Motivo').fill('Llegó por Nequi pero el cliente ya no quiere la boleta')
  await recibido.check()
  const consecuencia = dialogo.locator('[data-resolve-outcome]')
  await expect(consecuencia).toHaveText(
    'La boleta sigue protegida hasta que confirmes la devolución. No se registra ningún pago ni cambia ningún saldo.',
  )
  // La consecuencia y los botones, enteros dentro de la pantalla en los tres tamaños.
  const original = page.viewportSize()
  for (const t of TAMANOS) {
    await page.setViewportSize({ width: t.width, height: t.height })
    await expect(consecuencia).toBeInViewport({ ratio: 1 })
    await expect(guardar).toBeInViewport({ ratio: 1 })
    await expect(dialogo.getByRole('button', { name: 'Volver' })).toBeInViewport({ ratio: 1 })
    await page.screenshot({
      path: path.join(SHOTS, `01-resolver-devolucion-pendiente-${t.nombre}.png`),
    })
  }
  if (original) await page.setViewportSize(original)
  await guardar.click()

  await expect(page.getByText(`La boleta ${diario} /`).first()).toBeVisible()
  await expect(page.locator('[data-refund-pending]')).toHaveText(
    'Devolución de dinero pendiente. La boleta sigue protegida.',
  )
  expect(await linea(id)).toEqual({ status: 'pending', held: true })
  expect(await pagos()).toBe(antes)

  // Devuelto el dinero: solo esa salida, con su evidencia.
  await page.getByRole('button', { name: new RegExp(`^Opciones de la boleta ${diario} /`) }).click()
  await page
    .getByRole('dialog', { name: 'Opciones de la boleta' })
    .getByRole('button', { name: /^Confirmar que devolviste el dinero/ })
    .click()
  // Una sola salida: no se elige nada, y solo se pide cómo se devolvió.
  const confirmar = page.getByRole('dialog', { name: 'Confirmar que devolviste el dinero' })
  await expect(confirmar.getByRole('radio')).toHaveCount(0)
  await expect(confirmar.getByRole('textbox')).toHaveCount(1)
  const devolver = confirmar.getByRole('button', { name: 'Confirmar devolución' })
  await expect(devolver).toBeDisabled()
  await confirmar.getByLabel('Cómo devolviste el dinero').fill('Nequi, referencia M771234')
  await expect(confirmar.locator('[data-resolve-outcome]')).toHaveText(
    'La boleta vuelve al catálogo y otra persona podrá comprarla.',
  )
  for (const t of TAMANOS) {
    await page.setViewportSize({ width: t.width, height: t.height })
    await expect(devolver).toBeInViewport({ ratio: 1 })
    await page.screenshot({ path: path.join(SHOTS, `02-resolver-dinero-devuelto-${t.nombre}.png`) })
  }
  if (original) await page.setViewportSize(original)
  await devolver.click()

  // En desarrollo, la primera compilación de la ruta retiene la cola de acciones de Next.
  await expect.poll(async () => (await linea(id)).status, { timeout: 60_000 }).toBe('returned')
  expect(await linea(id)).toEqual({ status: 'returned', held: false })
  expect(await pagos()).toBe(antes)
})

test('V2-P-17: el mismo abono dos veces seguidas pregunta «¿Es un nuevo abono?»; confirmado, se registra el segundo', async ({
  page,
}) => {
  const diario = ctx.diarios[1]!
  const id = await crearSolicitud(ctx.ana.email, [diario])
  await atender(id, ['assign'])
  const cliente = await conDb(async (db) => {
    const { rows } = await db.query<{ client_id: string; ticket_id: string }>(
      `select t.client_id, t.id ticket_id from buyer_request_lines l join tickets t on t.id = l.ticket_id
        where l.request_id = $1`,
      [id],
    )
    return rows[0]!
  })
  const antes = await pagos()

  async function registrar() {
    await page.goto(`/seller/payments/new?clientId=${cliente.client_id}`)
    await page
      .getByLabel(/^¿Cuánto recibiste en este abono\? \(boleta/)
      .first()
      .fill('20000')
    await page.getByRole('button', { name: 'Revisar abono' }).first().click()
    await page
      .getByRole('dialog', { name: 'Revisa el abono' })
      .getByRole('button', { name: 'Registrar abono' })
      .click()
  }

  await loginAs(page, ACCOUNTS.otherSeller)
  await registrar()
  await expect(page.getByRole('heading', { name: '¡Abono registrado!' })).toBeVisible()
  expect(await pagos()).toBe(antes + 1)

  // Otra vez lo mismo: no se registra; se pregunta, con el anterior a la vista.
  await registrar()
  const revision = page.getByRole('dialog', { name: 'Revisa el abono' })
  const pregunta = revision.locator('[data-review-question]')
  await expect(pregunta).toContainText('¿Es un nuevo abono?')
  await expect(pregunta).toContainText('Hace unos minutos registraste un abono de $20.000')
  await expect(pregunta).toContainText(`Boleta ${diario} /`)
  await expect(pregunta).toContainText('Si es el mismo dinero, no lo registres otra vez')
  await expect(revision.getByRole('link', { name: 'Ver abono anterior' })).toHaveAttribute(
    'href',
    `/seller/clients/${cliente.client_id}`,
  )
  await page.screenshot({ path: path.join(SHOTS, '03-es-un-nuevo-abono.png') })
  expect(await pagos()).toBe(antes + 1)

  await revision.getByRole('button', { name: 'Registrar otro abono' }).click()
  await expect(page.getByRole('heading', { name: '¡Abono registrado!' })).toBeVisible()
  expect(await pagos()).toBe(antes + 2)
})
