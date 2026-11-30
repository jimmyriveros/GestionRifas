import { expect, test, type Locator, type Page } from '@playwright/test'

import {
  crearCuentas,
  crearSolicitud,
  desborde,
  ingresarComprador,
  limpiarPago,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * La experiencia unificada del comprador en un TELÉFONO (D-272): la navegación
 * abajo y al alcance del pulgar, el orden de «Realiza tu pago» —cuánto, a dónde
 * y, al final, el comprobante—, los 44 px de cada control y los 320 px sin
 * desbordes. El recorrido completo y sus reglas, en `compra-v2.spec.ts`.
 */
test.describe.configure({ mode: 'serial' })

let ctx: PagoContext
let compra: string

test.beforeAll(async () => {
  ctx = await prepararPago(4)
  await crearCuentas(ctx)
  compra = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(0, 2))
})

test.afterAll(async () => {
  await limpiarPago(ctx)
})

async function abrir(page: Page, ruta: string) {
  await page.goto(ruta)
  if (page.url().includes('/comprador/ingresar')) {
    await ingresarComprador(page, ctx.ana.email)
    await page.waitForURL(`**${ruta}`)
  }
}

async function arriba(locator: Locator): Promise<number> {
  const box = await locator.boundingBox()
  if (!box) throw new Error('El elemento no está en pantalla')
  return box.y
}

/** Todo control que se toca con el dedo mide al menos 44 px de alto. */
async function controlesTactiles(page: Page) {
  const controles = page.locator('main').locator('a[data-slot="button"], button')
  const total = await controles.count()
  expect(total).toBeGreaterThan(0)
  for (let i = 0; i < total; i += 1) {
    const control = controles.nth(i)
    if (!(await control.isVisible())) continue
    const box = await control.boundingBox()
    const nombre = (await control.textContent())?.trim() ?? `control ${i}`
    expect(box?.height ?? 0, nombre).toBeGreaterThanOrEqual(44)
  }
}

test('la navegación va abajo, con tres secciones, y no tapa el contenido', async ({ page }) => {
  await abrir(page, '/comprador/boletas')
  const nav = page.getByRole('navigation', { name: 'Secciones de tu cuenta' })
  await expect(nav).toHaveCount(1)
  await expect(nav.getByRole('link')).toHaveText(['Comprar', 'Mis boletas', 'Mi cuenta'])
  await expect(nav.getByRole('link', { name: 'Mis boletas' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  const viewport = page.viewportSize()!
  const caja = (await nav.boundingBox())!
  expect(Math.round(caja.y + caja.height)).toBe(viewport.height)
  for (const enlace of await nav.getByRole('link').all()) {
    expect((await enlace.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  }

  // Lo último de la página queda por encima de la barra al llegar al final.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const ultimo = page.locator('main > *').last()
  const cajaUltimo = (await ultimo.boundingBox())!
  expect(cajaUltimo.y + cajaUltimo.height).toBeLessThanOrEqual(caja.y + 1)
  expect(await desborde(page)).toBeLessThanOrEqual(0)

  await nav.getByRole('link', { name: 'Comprar' }).tap()
  await page.waitForURL('**/comprador/carritos')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Comprar')
})

test('«Realiza tu pago» en el teléfono: cuánto, a dónde y, al final, el comprobante', async ({
  page,
}) => {
  await abrir(page, `/comprador/solicitudes/${compra}/pago`)
  const total = page.getByText('Total de tu compra')
  const cuentas = page.getByRole('heading', { name: '¿A dónde transfiero?' })
  const comprobante = page.getByRole('link', { name: 'Enviar comprobante por WhatsApp' })
  await expect(comprobante).toBeVisible()

  // V2.2 (D-279): en el teléfono, como en el prototipo, primero a dónde transferir y
  // debajo el resumen con el total, la reserva y el comprobante.
  expect(await arriba(cuentas)).toBeLessThan(await arriba(total))
  expect(await arriba(total)).toBeLessThan(await arriba(comprobante))
  expect(await arriba(comprobante)).toBeLessThan(
    await arriba(page.getByRole('link', { name: 'Tengo una pregunta' })),
  )
  await controlesTactiles(page)
  expect(await desborde(page)).toBeLessThanOrEqual(0)
})

test('la compra en el teléfono: la etapa arriba, una acción principal y controles de 44 px', async ({
  page,
}) => {
  await abrir(page, `/comprador/solicitudes/${compra}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pendiente de pago')
  const principal = page.getByRole('link', { name: 'Ver instrucciones de pago' })
  await expect(principal).toBeVisible()
  expect(await arriba(page.getByRole('heading', { level: 1 }))).toBeLessThan(
    await arriba(principal),
  )
  await controlesTactiles(page)

  // El diálogo de cancelar cabe y sus dos botones se alcanzan.
  await page.getByRole('button', { name: 'Cancelar compra' }).tap()
  const dialogo = page.getByRole('alertdialog', { name: 'Cancelar compra' })
  await expect(dialogo.getByRole('button', { name: 'Conservar compra' })).toBeInViewport()
  await expect(dialogo.getByRole('button', { name: 'Cancelar compra' })).toBeInViewport()
  await dialogo.getByRole('button', { name: 'Conservar compra' }).tap()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pendiente de pago')
})

test('a 320 px: sin desbordes ni datos recortados en las pantallas del recorrido', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const ruta of [
    '/comprador/boletas',
    `/comprador/solicitudes/${compra}`,
    `/comprador/solicitudes/${compra}/pago`,
    '/comprador/carritos',
  ]) {
    await abrir(page, ruta)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await desborde(page), ruta).toBeLessThanOrEqual(0)
  }
  // El dato de cada cuenta se lee entero: baja de línea, no se corta.
  await page.goto(`/comprador/solicitudes/${compra}/pago`)
  for (const cuenta of await page.getByRole('article').all()) {
    // Lo que solo se oye (sr-only) mide 1 px a propósito: no cuenta como recorte.
    const recortados = await cuenta.evaluate((el) =>
      [...el.querySelectorAll('*')]
        .filter(
          (n) =>
            n.clientWidth > 1 &&
            n.scrollWidth > n.clientWidth + 1 &&
            getComputedStyle(n).overflowX !== 'visible',
        )
        .map(
          (n) => n.tagName + '.' + n.className + ' «' + (n.textContent ?? '').slice(0, 40) + '»',
        ),
    )
    expect(recortados).toEqual([])
  }
})
