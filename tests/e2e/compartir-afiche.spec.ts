import { readFile } from 'node:fs/promises'

import { expect, test, type Browser, type Locator, type Page } from '@playwright/test'

import { formatCOP } from '../../src/lib/money'
import {
  abonar,
  activarAficheSemilla,
  cambiarCliente,
  clienteDe,
  contarAcciones,
  etiqueta,
  huellaDeBytes,
  huellaDeLaImagen,
  liberar,
  rastro,
  retirarAficheSemilla,
} from './compartir-afiche-helpers'
import { raffleTicketPrice } from './db-setup'
import { ACCOUNTS, loginAs } from './fixtures'
import {
  crearSolicitud,
  ingresarComprador,
  limpiarPago,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * Compartir la boleta promocional después de confirmar una solicitud (D-269,
 * Entrega 3 de `BUYER_CHECKOUT_DELIVERIES.md`), en el escritorio y contra la
 * base local, con las sesiones reales:
 *
 *   · confirmar una parte —con una devuelta— dice lo guardado, deja seguir
 *     atendiendo y propone compartir; la última boleta desmonta la lista y la
 *     propuesta sigue;
 *   · la vista: a quién, el teléfono, la rifa, el PNG, el mensaje editable con
 *     el enlace al final una vez, copiar (y su fallo), descargar el mismo PNG
 *     y abrir WhatsApp; reintentar la imagen no repite la venta;
 *   · compras anteriores en el afiche, una respuesta perdida y su reintento,
 *     un doble clic, solo devolver, una liberación, un cambio de cliente y un
 *     abono después: la base registra cada cosa UNA vez;
 *   · el comprador entra por el enlace, ingresa y ve sus boletas filtradas; otro
 *     comprador con el mismo enlace ve solo las suyas; el personal y otro
 *     vendedor no obtienen el afiche.
 *
 * Los modos de compartir del teléfono y los 320 px están en
 * `compartir-afiche-movil.spec.ts`; la vista por partes, en las unitarias.
 */
test.describe.configure({ mode: 'serial' })

const SITE = 'http://localhost:3000'

let ctx: PagoContext
let precio: number
let anaName: string
let r1: string
let r2: string
let portalUrl: string

test.beforeAll(async () => {
  ctx = await prepararPago(8)
  await activarAficheSemilla(ctx.refs)
  precio = await raffleTicketPrice(ctx.refs)
  anaName = `Anabel Pago E2E ${ctx.ana.email.split('-')[1]!.split('@')[0]}`
  portalUrl = `${SITE}/comprador/boletas?vendedor=${ctx.refs.otherSellerId}&rifa=${ctx.refs.raffleId}&vigencia=current`
})

test.afterAll(async () => {
  await retirarAficheSemilla(ctx?.refs)
  await limpiarPago(ctx)
})

/** Sin compartir archivos en este navegador, para que los botones sean los del escritorio. */
async function sinCompartirArchivos(page: Page) {
  await page.addInitScript(() => {
    delete (Navigator.prototype as { share?: unknown }).share
    delete (Navigator.prototype as { canShare?: unknown }).canShare
  })
}

function linea(page: Page, diario: string): Locator {
  return page.getByRole('listitem').filter({ hasText: etiqueta(diario) })
}

function resultado(page: Page): Locator {
  return page.locator('[data-operation-result]')
}

function vista(page: Page): Locator {
  return page.getByRole('heading', { name: 'Boleta promocional para compartir' })
}

/** El menú «Más opciones» de una boleta del editor de pago (P02, D-275). */
async function opcion(
  page: Page,
  diario: string,
  nombre: 'Devolver al catálogo' | 'Dejar pendiente' | 'Asignar en esta venta',
) {
  await linea(page, diario)
    .getByRole('button', { name: /^Más opciones de la boleta/ })
    .click()
  await page.getByRole('menuitemradio', { name: nombre }).click()
}

/** Lo recibido por una boleta: su precio entero. */
async function pagoCompleto(page: Page, diario: string) {
  await linea(page, diario)
    .getByLabel(/^Recibido por la boleta/)
    .fill(String(precio))
}

const BOTON_CONFIRMAR = /^(Confirmar venta|Devolver boletas)$/

async function confirmar(page: Page) {
  await page.getByRole('button', { name: BOTON_CONFIRMAR }).click()
  const resumen = page.getByRole('dialog', { name: 'Revisa antes de confirmar' })
  await resumen.getByRole('button', { name: 'Confirmar y guardar' }).click()
  return resumen
}

function mensajeFinal(page: Page): Locator {
  return page.locator('[data-share-message]')
}

async function abrirComoVendedor(page: Page, requestId: string) {
  await sinCompartirArchivos(page)
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${requestId}`)
}

test('confirmar una parte con una devuelta: dice lo guardado, deja seguir y prepara la imagen y el mensaje', async ({
  page,
  context,
}) => {
  r1 = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(0, 3))
  await abrirComoVendedor(page, r1)
  // El cliente es nuevo y se resuelve solo; cada boleta llega lista para asignar.
  await expect(page.getByText('Se agregará a tus clientes al confirmar la venta.')).toBeVisible()
  await opcion(page, ctx.diarios[1]!, 'Devolver al catálogo')
  await opcion(page, ctx.diarios[2]!, 'Dejar pendiente')
  await confirmar(page)

  // Lo guardado, arriba y con el foco: lo de ESTA operación.
  await expect(resultado(page)).toBeFocused()
  await expect(resultado(page)).toContainText('Operación guardada')
  await expect(resultado(page)).toContainText(`1 boleta asignada a ${anaName}.`)
  await expect(resultado(page)).toContainText('1 boleta devuelta al catálogo.')
  await expect(resultado(page)).toContainText('Sin abono.')
  await expect(resultado(page)).toContainText('Queda 1 boleta por atender en esta compra.')
  // Se puede seguir atendiendo la que quedó.
  await expect(linea(page, ctx.diarios[2]!).getByLabel(/^Recibido por la boleta/)).toBeVisible()
  expect(await rastro(r1)).toMatchObject({ operations: 1, sold: 1, payments: 0, assignAudits: 1 })

  const acciones = contarAcciones(page)
  const huellaVista = huellaDeLaImagen(page)
  await resultado(page)
    .getByRole('button', { name: `Preparar para compartir con ${anaName}` })
    .click()
  await expect(vista(page)).toBeFocused()
  await expect(page.locator('main')).toContainText(
    `La imagen muestra la boleta que acabas de asignar a ${anaName} en Rifa Navidad 2026.`,
  )
  const img = page.getByRole('img', {
    name: `Boleta promocional de ${anaName} en Rifa Navidad 2026, la que se va a compartir`,
  })
  await expect(img).toBeVisible()
  await expect(page.getByText(portalUrl, { exact: true })).toBeVisible()

  // El mensaje: el aprobado, editable, con el enlace al final una vez.
  const texto = page.getByLabel('Mensaje para este envío')
  const predeterminado =
    'Estas son tus boletas de Rifa Navidad 2026. Puedes consultar la lista completa y el detalle de tus compras en tu portal.'
  await expect(texto).toHaveValue(predeterminado)
  await expect(mensajeFinal(page)).toHaveText(`${predeterminado}\n\n${portalUrl}`)
  await texto.fill('')
  await expect(mensajeFinal(page)).toHaveText(portalUrl)
  await texto.fill(`Hola, mira tu portal: ${portalUrl}`)
  expect((await mensajeFinal(page).innerText()).split(portalUrl)).toHaveLength(2)
  await texto.fill('Hola Anabel, aquí van tus números.')
  await expect(mensajeFinal(page)).toHaveText(`Hola Anabel, aquí van tus números.\n\n${portalUrl}`)
  await page.getByRole('button', { name: 'Volver al mensaje predeterminado' }).click()
  await expect(texto).toHaveValue(predeterminado)
  const mensaje = `${predeterminado}\n\n${portalUrl}`

  // Sin compartir archivos: descargar el MISMO PNG, copiar y abrir WhatsApp con el texto.
  const verHuella = await huellaVista
  const [descarga] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Descargar imagen' }).click(),
  ])
  expect(descarga.suggestedFilename()).toMatch(/^boleta-promocional-.+\.png$/)
  expect(huellaDeBytes(await readFile((await descarga.path())!))).toBe(verHuella)
  await expect(
    page.getByText(
      'Este dispositivo no comparte imágenes desde aquí: descarga la imagen, abre el chat',
    ),
  ).toBeVisible()
  const chat = await page
    .getByRole('link', { name: `Abrir WhatsApp con ${anaName}` })
    .getAttribute('href')
  expect(chat).toMatch(/^https:\/\/wa\.me\/57\d{10}\?text=/)
  expect(decodeURIComponent(chat!.split('?text=')[1]!)).toBe(mensaje)

  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: SITE })
  await page.getByRole('button', { name: 'Copiar mensaje' }).click()
  await expect(
    page.locator('[data-sonner-toast]').filter({ hasText: 'Mensaje copiado.' }),
  ).toBeVisible()
  // El portapapeles de Windows devuelve los saltos de línea como CRLF.
  const copiado = await page.evaluate(() => navigator.clipboard.readText())
  expect(copiado.replace(/\r\n/g, '\n')).toBe(mensaje)

  // Si copiar falla, el aviso se queda y el texto queda seleccionado para copiarlo a mano.
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('bloqueado'))
  })
  await page.getByRole('button', { name: 'Copiar mensaje' }).click()
  await expect(
    page.getByRole('alert').filter({ hasText: 'No pudimos copiar el mensaje. Selecciónalo abajo' }),
  ).toBeVisible()
  await expect(mensajeFinal(page)).toBeFocused()
  expect(await page.evaluate(() => window.getSelection()?.toString().trim())).toBe(mensaje)

  // Reintentar la imagen pide la imagen y nada más: ninguna acción del servidor.
  await page.route('**/api/promo-poster/client**', (route) =>
    route.fulfill({ status: 500, json: { error: 'No pudimos preparar la imagen.' } }),
  )
  await page.getByRole('button', { name: 'Volver a preparar la imagen' }).click()
  await expect(
    page.getByText('La operación sí quedó guardada. No pudimos preparar la imagen'),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: `Abrir WhatsApp con ${anaName}` })).toBeVisible()
  await page.unroute('**/api/promo-poster/client**')
  await page.getByRole('button', { name: 'Reintentar imagen' }).click()
  await expect(img).toBeVisible()
  expect(acciones.count).toBe(0)
  expect(await rastro(r1)).toMatchObject({ operations: 1, sold: 1, payments: 0, assignAudits: 1 })
})

test('la última boleta, con pago completo: la lista se va y la propuesta sigue', async ({
  page,
}) => {
  await abrirComoVendedor(page, r1)
  const ultima = linea(page, ctx.diarios[2]!)
  await expect(ultima).toBeVisible()
  await pagoCompleto(page, ctx.diarios[2]!)
  await confirmar(page)

  await expect(resultado(page)).toContainText(`1 boleta asignada a ${anaName}.`)
  await expect(resultado(page)).toContainText(`Recibiste ${formatCOP(precio)}.`)
  await expect(resultado(page)).toContainText('Ya no quedan boletas por atender en esta compra.')
  // La lista ya no tiene nada que atender: el formulario se desmontó.
  await expect(page.getByRole('button', { name: BOTON_CONFIRMAR })).toHaveCount(0)
  await resultado(page)
    .getByRole('button', { name: /^Preparar para compartir/ })
    .click()
  await expect(page.locator('main')).toContainText(
    `La imagen muestra las 2 boletas que ${anaName} tiene hoy contigo en Rifa Navidad 2026: la que acabas de asignar y 1 que ya tenía.`,
  )
  await expect(page.getByRole('img', { name: /la que se va a compartir$/ })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Boleta promocional para compartir' }),
  ).toHaveCount(1)
  expect(await rastro(r1)).toMatchObject({
    operations: 2,
    sold: 2,
    payments: 1,
    paymentsTotal: precio,
    allocations: 1,
    assignAudits: 2,
  })
})

test('compras anteriores y una respuesta perdida: se recupera sin repetir nada y el afiche dice su alcance', async ({
  page,
}) => {
  r2 = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(3, 6))
  await abrirComoVendedor(page, r2)
  // El cliente vinculado ya es la opción elegida.
  await expect(page.getByText('Ya forma parte de tus clientes.')).toBeVisible()
  await opcion(page, ctx.diarios[5]!, 'Devolver al catálogo')

  // La respuesta se pierde DESPUÉS de llegar al servidor.
  let perdida = false
  await page.route(`**/seller/carritos/${r2}`, async (route) => {
    if (route.request().method() === 'POST' && !perdida) {
      perdida = true
      await route.fetch()
      await route.abort('failed')
      return
    }
    await route.continue()
  })
  const resumen = await confirmar(page)
  await expect(resumen.getByText('No pudimos confirmar si la operación se guardó.')).toBeVisible()
  expect(await rastro(r2)).toMatchObject({ operations: 1, sold: 2 })
  await page.unroute(`**/seller/carritos/${r2}`)

  await resumen.getByRole('button', { name: 'Confirmar y guardar' }).click()
  await expect(resultado(page)).toContainText('Esta operación ya estaba guardada')
  await expect(resultado(page)).toContainText('No se repitió nada: ni la venta ni el abono.')
  await expect(resultado(page)).toContainText(`2 boletas asignadas a ${anaName}.`)
  await expect(resultado(page)).toContainText('1 boleta devuelta al catálogo.')
  expect(await rastro(r2)).toMatchObject({
    operations: 1,
    sold: 2,
    payments: 0,
    assignAudits: 2,
    purchases: 2,
  })

  await resultado(page)
    .getByRole('button', { name: /^Preparar para compartir/ })
    .click()
  await expect(page.locator('main')).toContainText(
    `La imagen muestra las 4 boletas que ${anaName} tiene hoy contigo en Rifa Navidad 2026: las 2 que acabas de asignar y 2 que ya tenía. Muestra tres y dice cuántas faltan.`,
  )
  // El mensaje no dice que las cuatro se asignaron hoy.
  await expect(mensajeFinal(page)).not.toContainText('hoy')
  await expect(
    page.getByRole('heading', { name: 'Boleta promocional para compartir' }),
  ).toHaveCount(1)
})

test('una liberación y un cambio de cliente antes de volver a prepararla, y un abono después', async ({
  page,
}) => {
  await abrirComoVendedor(page, r2)
  // Sin operación reciente, la tarjeta tiene su propio botón para volver a prepararla.
  const huellaAntes = huellaDeLaImagen(page)
  await page.getByRole('button', { name: `Preparar para compartir con ${anaName}` }).click()
  await expect(page.locator('main')).toContainText(
    `La imagen muestra las 4 boletas que ${anaName} tiene hoy contigo en Rifa Navidad 2026.`,
  )
  const img = page.getByRole('img', { name: /la que se va a compartir$/ })
  await expect(img).toBeVisible()
  const antes = await huellaAntes

  const tercera = await clienteDe(ctx.ticketIds, ctx.diarios[3]!, ctx.refs)
  const cuarta = await clienteDe(ctx.ticketIds, ctx.diarios[4]!, ctx.refs)
  await liberar(tercera.id, tercera.client_id!)
  await cambiarCliente(cuarta.id, cuarta.client_id!)

  // Volver a preparar la imagen vuelve a leer la base: ya no salen.
  const huellaDespues = huellaDeLaImagen(page)
  await page.getByRole('button', { name: 'Volver a preparar la imagen' }).click()
  await expect(img).toBeVisible()
  const despues = await huellaDespues
  expect(despues).not.toBe(antes)
  await page.reload()
  await page.getByRole('button', { name: `Preparar para compartir con ${anaName}` }).click()
  await expect(page.locator('main')).toContainText(
    `La imagen muestra las 2 boletas que ${anaName} tiene hoy contigo en Rifa Navidad 2026.`,
  )

  // Un abono después no asigna nada otra vez ni cambia lo que muestra el afiche.
  const antesDelAbono = await rastro(r1)
  const primera = await clienteDe(ctx.ticketIds, ctx.diarios[0]!, ctx.refs)
  await abonar(primera.client_id!, primera.id, 20000)
  await page.reload()
  await page.getByRole('button', { name: `Preparar para compartir con ${anaName}` }).click()
  await expect(page.locator('main')).toContainText(
    `La imagen muestra las 2 boletas que ${anaName} tiene hoy contigo en Rifa Navidad 2026.`,
  )
  expect(await rastro(r1)).toMatchObject({
    operations: antesDelAbono.operations,
    sold: 2,
    assignAudits: antesDelAbono.assignAudits,
    payments: antesDelAbono.payments + 1,
  })
})

test('doble clic: se guarda una vez; dejar pendientes o solo devolver no propone compartir', async ({
  page,
}) => {
  const r3 = await crearSolicitud(ctx.beto.email, [ctx.diarios[6]!])
  await abrirComoVendedor(page, r3)
  await pagoCompleto(page, ctx.diarios[6]!)
  await page.getByRole('button', { name: BOTON_CONFIRMAR }).click()
  const acciones = contarAcciones(page)
  await page
    .getByRole('dialog', { name: 'Revisa antes de confirmar' })
    .getByRole('button', { name: 'Confirmar y guardar' })
    .dblclick()
  await expect(resultado(page)).toContainText('Operación guardada')
  expect(acciones.count).toBe(1)
  expect(await rastro(r3)).toMatchObject({
    operations: 1,
    sold: 1,
    payments: 1,
    paymentsTotal: precio,
    allocations: 1,
    assignAudits: 1,
  })

  const r4 = await crearSolicitud(ctx.beto.email, [ctx.diarios[7]!])
  await page.goto(`/seller/carritos/${r4}`)
  // Con todo pendiente no se guarda nada ni se propone nada: se dice qué falta.
  await opcion(page, ctx.diarios[7]!, 'Dejar pendiente')
  await page.getByRole('button', { name: BOTON_CONFIRMAR }).click()
  await expect(page.getByText(/Todas las boletas quedan pendientes/)).toBeVisible()
  await expect(resultado(page)).toHaveCount(0)
  await opcion(page, ctx.diarios[7]!, 'Devolver al catálogo')
  await confirmar(page)
  await expect(resultado(page)).toContainText('1 boleta devuelta al catálogo.')
  await expect(page.getByRole('button', { name: /Preparar para compartir/ })).toHaveCount(0)
  await expect(
    page.getByRole('heading', { name: 'Boleta promocional para compartir' }),
  ).toHaveCount(0)
  expect(await rastro(r4)).toMatchObject({ operations: 1, sold: 0, payments: 0 })
})

async function compradorPorEnlace(browser: Browser, email: string) {
  const context = await browser.newContext()
  const page = await context.newPage()
  await page.goto(portalUrl)
  await page.waitForURL(/\/comprador\/ingresar/)
  expect(new URL(page.url()).searchParams.get('next')).toBe(
    `/comprador/boletas?vendedor=${ctx.refs.otherSellerId}&rifa=${ctx.refs.raffleId}&vigencia=current`,
  )
  await ingresarComprador(page, email)
  await page.waitForURL(
    (url) =>
      url.pathname === '/comprador/boletas' &&
      url.searchParams.get('vendedor') === ctx.refs.otherSellerId &&
      url.searchParams.get('rifa') === ctx.refs.raffleId &&
      url.searchParams.get('vigencia') === 'current',
  )
  return { context, page }
}

test('el comprador entra por el enlace, ingresa y ve sus boletas; otro comprador ve solo las suyas', async ({
  browser,
}) => {
  const ana = await compradorPorEnlace(browser, ctx.ana.email)
  const tarjetas = ana.page.getByRole('link', { name: /^Ver la boleta / })
  await expect(tarjetas).toHaveCount(2)
  await expect(ana.page.getByText(etiqueta(ctx.diarios[0]!))).toBeVisible()
  await expect(ana.page.getByText(etiqueta(ctx.diarios[2]!))).toBeVisible()
  for (const fuera of [1, 3, 4, 6]) {
    await expect(ana.page.getByText(etiqueta(ctx.diarios[fuera]!))).toHaveCount(0)
  }
  await ana.context.close()

  const beto = await compradorPorEnlace(browser, ctx.beto.email)
  await expect(beto.page.getByRole('link', { name: /^Ver la boleta / })).toHaveCount(1)
  await expect(beto.page.getByText(etiqueta(ctx.diarios[6]!))).toBeVisible()
  for (const deAna of [0, 2]) {
    await expect(beto.page.getByText(etiqueta(ctx.diarios[deAna]!))).toHaveCount(0)
  }
  await beto.context.close()
})

test('el personal y otro vendedor no obtienen el afiche real ni la solicitud', async ({ page }) => {
  const { client_id: clientId } = await clienteDe(ctx.ticketIds, ctx.diarios[0]!, ctx.refs)
  const afiche = `/api/promo-poster/client?clientId=${clientId}&raffleId=${ctx.refs.raffleId}`

  await loginAs(page, ACCOUNTS.owner)
  const delDueno = await page.request.get(afiche, { maxRedirects: 0 })
  expect(delDueno.status()).toBe(403)
  expect(delDueno.headers()['content-type']).not.toContain('image/png')

  await page.context().clearCookies()
  await loginAs(page, ACCOUNTS.seller)
  const deOtro = await page.request.get(afiche, { maxRedirects: 0 })
  expect(deOtro.status()).toBe(404)
  expect(deOtro.headers()['content-type']).not.toContain('image/png')
  const solicitud = await page.goto(`/seller/carritos/${r1}`)
  expect(solicitud?.status()).toBe(404)
  const ficha = await page.goto(`/seller/clients/${clientId}`)
  expect(ficha?.status()).toBe(404)
})
