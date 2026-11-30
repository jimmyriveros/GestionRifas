import { expect, test, type Locator, type Page } from '@playwright/test'

import {
  activarAficheSemilla,
  clienteDe,
  huellaDeLaImagen,
  rastro,
  retirarAficheSemilla,
} from './compartir-afiche-helpers'
import { ACCOUNTS, loginAs } from './fixtures'
import {
  atender,
  crearSolicitud,
  desborde,
  limpiarPago,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * Compartir la boleta promocional desde el teléfono (D-269, Entrega 3), en el
 * proyecto `movil` (Pixel 7) y a 320 px, contra la base local:
 *
 *   · con un teléfono que comparte archivo y texto, el menú recibe el MISMO PNG
 *     que se ve —bytes iguales— y el mensaje completo;
 *   · con uno que solo comparte archivos, va la imagen sola y el mensaje queda
 *     para copiar; cancelar el menú no es un error y no cambia nada;
 *   · desde la ficha del cliente se vuelve a preparar sin confirmar otra vez;
 *   · a 320 px cabe sin desbordar, con el teclado se llega a todo en orden.
 *
 * El menú de compartir del sistema no se puede abrir en un navegador de prueba:
 * se sustituye `navigator.share` por un doble que guarda lo recibido. Lo que se
 * comprueba en un teléfono de verdad está en `docs/TESTING.md` §4.23.
 */
test.describe.configure({ mode: 'serial' })

let ctx: PagoContext
let requestId: string
let clientId: string
let anaName: string

test.beforeAll(async () => {
  ctx = await prepararPago(2)
  await activarAficheSemilla(ctx.refs)
  anaName = `Anabel Pago E2E ${ctx.ana.email.split('-')[1]!.split('@')[0]}`
  requestId = await crearSolicitud(ctx.ana.email, ctx.diarios)
  await atender(requestId, ['assign', 'assign'])
  clientId = (await clienteDe(ctx.ticketIds, ctx.diarios[0]!, ctx.refs)).client_id!
})

test.afterAll(async () => {
  await retirarAficheSemilla(ctx?.refs)
  await limpiarPago(ctx)
})

type Shared = {
  text?: string
  title?: string
  files: { name: string; type: string; base64: string }[]
}

/** Un teléfono que comparte: `mode` dice si acepta el texto junto al archivo. */
async function telefonoQueComparte(page: Page, mode: 'files_and_text' | 'files_only') {
  await page.addInitScript((accepts) => {
    const store = window as unknown as { __shared: unknown[]; __shareFails?: boolean }
    store.__shared = []
    Object.defineProperty(navigator, 'canShare', {
      configurable: true,
      value: (data: ShareData) => accepts === 'files_and_text' || !data.text,
    })
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async (data: ShareData) => {
        if (store.__shareFails) {
          throw new DOMException('El usuario cerró el menú', 'AbortError')
        }
        const files = await Promise.all(
          (data.files ?? []).map(async (file) => {
            let binary = ''
            for (const byte of new Uint8Array(await file.arrayBuffer())) {
              binary += String.fromCharCode(byte)
            }
            return { name: file.name, type: file.type, base64: btoa(binary) }
          }),
        )
        store.__shared.push({ text: data.text, title: data.title, files })
      },
    })
  }, mode)
}

async function compartido(page: Page): Promise<Shared[]> {
  return page.evaluate(() => (window as unknown as { __shared: Shared[] }).__shared)
}

function mensajeFinal(page: Page): Locator {
  return page.locator('[data-share-message]')
}

async function abrirSolicitud(page: Page): Promise<Promise<string>> {
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/carritos/${requestId}`)
  const huella = huellaDeLaImagen(page)
  // Una compra ya confirmada ofrece compartir otra vez sus boletas (P02.1, D-277).
  await page.getByRole('button', { name: `Compartir boletas con ${anaName}` }).tap()
  await expect(page.getByRole('img', { name: /la que se va a compartir$/ })).toBeVisible({
    timeout: 60_000,
  })
  return huella
}

test('imagen y mensaje juntos: el menú recibe el mismo PNG y el mensaje completo', async ({
  page,
}) => {
  await telefonoQueComparte(page, 'files_and_text')
  const huellaVista = await abrirSolicitud(page)
  await expect(
    page.getByText('Selecciona WhatsApp y el chat de tu cliente para compartir.'),
  ).toBeVisible()
  // El menú del teléfono es la acción principal; abrir el chat queda como alternativa.
  await expect(page.getByRole('button', { name: 'Compartir imagen y mensaje' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Abrir WhatsApp/ })).toHaveCount(1)

  const huella = await huellaVista
  const antes = await rastro(requestId)
  await page.getByRole('button', { name: 'Compartir imagen y mensaje' }).tap()
  await expect.poll(async () => (await compartido(page)).length).toBe(1)
  const [envio] = await compartido(page)
  expect(envio!.text).toBe(await mensajeFinal(page).textContent())
  expect(envio!.text).toContain(`/comprador/boletas?vendedor=${ctx.refs.otherSellerId}`)
  expect(envio!.title).toBe('Tus boletas de Rifa Navidad 2026')
  expect(envio!.files).toHaveLength(1)
  expect(envio!.files[0]!.type).toBe('image/png')
  expect(envio!.files[0]!.name).toMatch(/^boleta-promocional-.+\.png$/)
  const { createHash } = await import('node:crypto')
  expect(
    createHash('sha256').update(Buffer.from(envio!.files[0]!.base64, 'base64')).digest('hex'),
  ).toBe(huella)
  // Compartir no registra nada.
  expect(await rastro(requestId)).toEqual(antes)
  expect(await desborde(page)).toBeLessThanOrEqual(0)
})

test('solo la imagen: el mensaje se copia aparte; cancelar el menú no cambia nada', async ({
  page,
}) => {
  await telefonoQueComparte(page, 'files_only')
  await abrirSolicitud(page)
  await expect(
    page.getByText('Tu teléfono comparte la imagen sin el mensaje: compártela y después copia'),
  ).toBeVisible()
  await page.getByRole('textbox', { name: /^Mensaje para / }).fill('Hola Anabel, tus números.')
  await page.getByRole('button', { name: 'Compartir imagen', exact: true }).tap()
  await expect.poll(async () => (await compartido(page)).length).toBe(1)
  const [envio] = await compartido(page)
  expect(envio!.text).toBeUndefined()
  expect(envio!.files).toHaveLength(1)
  await expect(page.getByRole('button', { name: 'Copiar mensaje' })).toBeVisible()

  // Cerrar el menú a propósito: sin aviso de error, y todo sigue como estaba.
  await page.evaluate(() => {
    ;(window as unknown as { __shareFails: boolean }).__shareFails = true
  })
  await page.getByRole('button', { name: 'Compartir imagen', exact: true }).tap()
  await expect(page.getByRole('button', { name: 'Compartir imagen', exact: true })).toBeEnabled()
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(0)
  await expect(page.getByRole('textbox', { name: /^Mensaje para / })).toHaveValue('Hola Anabel, tus números.')
  await expect(page.getByRole('heading', { level: 1, name: 'Compartir boletas' })).toBeVisible()
})

test('desde la ficha del cliente se vuelve a preparar sin confirmar otra vez', async ({ page }) => {
  await telefonoQueComparte(page, 'files_and_text')
  await loginAs(page, ACCOUNTS.otherSeller)
  await page.goto(`/seller/clients/${clientId}`)
  const antes = await rastro(requestId)
  await page.getByRole('button', { name: 'Compartir las boletas de Rifa Navidad 2026' }).tap()
  await expect(
    page.getByText(`La imagen muestra las 2 boletas que ${anaName} tiene hoy contigo`),
  ).toBeVisible()
  await expect(page.getByRole('img', { name: /la que se va a compartir$/ })).toBeVisible({
    timeout: 60_000,
  })
  await page.getByRole('button', { name: 'Compartir imagen y mensaje' }).tap()
  await expect.poll(async () => (await compartido(page)).length).toBe(1)
  expect(await rastro(requestId)).toEqual(antes)
  expect(await desborde(page)).toBeLessThanOrEqual(0)
})

test('a 320 px cabe, y con el teclado se llega a todo en orden', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await telefonoQueComparte(page, 'files_and_text')
  await abrirSolicitud(page)
  expect(await desborde(page)).toBeLessThanOrEqual(0)
  const img = page.getByRole('img', { name: /la que se va a compartir$/ })
  expect((await img.boundingBox())!.width).toBeLessThanOrEqual(320)

  // Cada botón se toca bien con el dedo.
  for (const name of ['Compartir imagen y mensaje', 'Descargar imagen', 'Copiar mensaje']) {
    const box = await page.getByRole('button', { name, exact: true }).boundingBox()
    expect(box!.height, name).toBeGreaterThanOrEqual(44)
    expect(box!.x + box!.width, name).toBeLessThanOrEqual(320)
  }

  // Del mensaje, al texto final y a las acciones, en ese orden.
  const texto = page.getByRole('textbox', { name: /^Mensaje para / })
  await texto.focus()
  await texto.fill('Hola')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Volver al mensaje predeterminado' })).toBeFocused()
  await page.keyboard.press('Tab')
  // El mensaje final está plegado en «Ver mensaje final»: se llega a él antes que a compartir.
  await expect(page.locator('summary', { hasText: 'Ver mensaje final' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Compartir imagen y mensaje' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect.poll(async () => (await compartido(page)).length).toBe(1)
  expect((await compartido(page))[0]!.text).toMatch(/^Hola\n\nhttp/)
})
