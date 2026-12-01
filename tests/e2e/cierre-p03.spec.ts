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
  await expect(dialogo).toContainText('primero toca «No encuentro el pago»')

  await dialogo.getByRole('radio', { name: /^Recibí dinero y lo voy a devolver/ }).click()
  const guardar = dialogo.getByRole('button', { name: 'Guardar devolución pendiente' })
  await expect(guardar).toBeDisabled()
  await dialogo.getByLabel('Motivo').fill('Llegó por Nequi pero el cliente ya no quiere la boleta')
  await dialogo.getByLabel('Revisé mis cuentas y recibí dinero que voy a devolver').check()
  await expect(dialogo).toContainText('No se registra ningún pago ni cambia ningún saldo')
  await page.screenshot({ path: path.join(SHOTS, '01-resolver-devolucion-pendiente.png') })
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
  const confirmar = page.getByRole('dialog', { name: 'Resolver sin venta' })
  await expect(confirmar.getByRole('radio')).toHaveText([/^Ya devolví el dinero/])
  await confirmar
    .getByLabel('Qué pasó', { exact: true })
    .fill('Le devolví todo el dinero por Nequi')
  await confirmar.getByLabel('Cómo devolviste el dinero').fill('Nequi, referencia M771234')
  await page.screenshot({ path: path.join(SHOTS, '02-resolver-dinero-devuelto.png') })
  await confirmar.getByRole('button', { name: 'Confirmar devolución' }).click()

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
