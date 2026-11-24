import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

import { expect, test, type Page } from '@playwright/test'

import {
  businessFingerprint,
  pngSize,
  purgePromoScenario,
  setupPromoScenario,
  testIllustration,
  type PromoScenario,
} from './boleta-promocional-helpers'
import { ACCOUNTS, expectToast, loginAs, logout } from './fixtures'

/**
 * La boleta promocional de punta a punta (D-268; Entrega 2 de
 * `BUYER_CHECKOUT_DELIVERIES.md`).
 *
 * 1. El Dueño, desde la ficha de una rifa: elige la plantilla, cambia un texto,
 *    sube la ilustración, previsualiza con «Datos de ejemplo», descarga el
 *    ejemplo, activa la versión y la duplica. La anterior se conserva.
 * 2. El vendedor, desde la ficha de su cliente: ve y descarga el afiche REAL con
 *    la versión en uso, sin marcas de ejemplo; generarlo no cambia ventas, pagos
 *    ni reservas.
 * 3. Las rutas, por petición directa: sesión, rol, capacidad, identificadores
 *    ajenos y caché privada.
 *
 * Serie: el vendedor necesita la versión que activa el Dueño.
 */

test.describe.configure({ mode: 'serial' })

let scenario: PromoScenario
/** La versión 1 que crea el Dueño: la usa la prueba de las rutas. */
let versionOneId: string

test.beforeAll(async () => {
  scenario = await setupPromoScenario(String(Date.now()).slice(-6))
})

test.afterAll(async () => {
  await purgePromoScenario(scenario)
})

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
}

test('el Dueño crea, edita, previsualiza, descarga el ejemplo, activa y duplica', async ({
  page,
}) => {
  await loginAs(page, ACCOUNTS.owner)
  await page.goto(`/owner/raffles/${scenario.raffleId}`)
  const card = page.getByRole('heading', { name: 'Boleta promocional' })
  await expect(card).toBeVisible()
  await expect(page.getByText('Ninguna versión en uso todavía.')).toBeVisible()
  await page.getByRole('link', { name: 'Configurar boleta' }).click()

  await expect(
    page.getByRole('heading', { name: 'Esta rifa todavía no tiene boleta promocional' }),
  ).toBeVisible()
  await expect(
    page.getByText('La imagen con las boletas de cada cliente la prepara su vendedor'),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Usar esta plantilla' }).click()
  await expectToast(page, 'Creamos la versión 1 desde la plantilla.')
  await page.waitForURL(/\/promo\/[0-9a-f-]{36}$/)
  versionOneId = page.url().split('/').pop()!
  await expect(page.getByRole('heading', { name: 'Versión 1', level: 1 })).toBeVisible()
  await expect(
    page.getByText('Borrador: los cambios no se usan hasta que actives esta versión.'),
  ).toBeVisible()

  // Qué se verá depende de los premios de la rifa: principal y diario sí, semanal no.
  await expect(page.getByText('Se muestra: la rifa tiene un premio principal.')).toBeVisible()
  await expect(page.getByText('Se muestra: la rifa tiene 1 premio diario.')).toBeVisible()
  await expect(page.getByText('No se muestra: la rifa no tiene premios semanales.')).toBeVisible()

  // La vista previa, con datos de ejemplo.
  const preview = page.getByRole('img', {
    name: /Vista previa de la boleta promocional, versión 1, con 5 boletas de ejemplo/,
  })
  await expect(preview).toBeVisible({ timeout: 60_000 })
  await expect(page.getByText('Datos de ejemplo', { exact: true })).toBeVisible()

  // Un texto inválido se explica; uno válido se guarda.
  const kicker = page.getByLabel('Texto sobre el nombre de la rifa')
  await kicker.fill('X')
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(
    page.getByText('El texto sobre el nombre de la rifa tiene de 2 a 28 caracteres.'),
  ).toBeVisible()
  await kicker.fill('Gran premio')
  await expect(page.getByText('La vista previa muestra lo guardado.')).toBeVisible()
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expectToast(page, 'Los cambios de la versión 1 quedaron guardados.')

  // La ilustración del premio mayor.
  await page.locator('input[type="file"][data-slot="main"]').setInputFiles({
    name: 'camioneta.png',
    mimeType: 'image/png',
    buffer: await testIllustration(),
  })
  await expectToast(page, 'Ilustración del premio mayor: lista en la vista previa.')
  const mainSlot = page.getByRole('heading', { name: 'Ilustración del premio mayor' }).locator('..')
  await expect(mainSlot.getByText('Con imagen')).toBeVisible()

  // Un archivo que no es una imagen se rechaza sin subir nada.
  await page.locator('input[type="file"][data-slot="daily"]').setInputFiles({
    name: 'nota.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('hola'),
  })
  await expect(page.getByText('Elige una imagen PNG, JPG o WebP.')).toBeVisible()

  // Otra cantidad de ejemplo, y la descarga es esa misma imagen, marcada como ejemplo.
  await page.getByRole('button', { name: '1 boleta', exact: true }).click()
  await expect(page.getByRole('img', { name: /con 1 boleta de ejemplo/ })).toBeVisible({
    timeout: 60_000,
  })
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar ejemplo' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe(
    `boleta-promocional-${scenario.shortCode.toLowerCase()}-ejemplo-v1.png`,
  )
  const ejemplo = readFileSync((await download.path())!)
  expect(pngSize(ejemplo)).toEqual({ isPng: true, width: 1080, height: 1620 })

  // Activar, con su confirmación.
  await page.getByRole('button', { name: 'Activar la versión 1' }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(
    dialog.getByText('Las próximas imágenes se prepararán con esta versión.', { exact: false }),
  ).toBeVisible()
  await dialog.getByRole('button', { name: 'Activar versión' }).click()
  await expectToast(page, 'La versión 1 quedó en uso.')
  await expect(
    page.getByText('Esta es la versión en uso: con ella se preparan las imágenes de los clientes.'),
  ).toBeVisible()
  await expect(kicker).toHaveAttribute('readonly', '')
  await expect(page.getByRole('button', { name: 'Guardar cambios' })).toHaveCount(0)

  // Duplicar: la versión 2 nace como borrador con lo de la 1, y la 1 sigue en uso.
  await page.getByRole('button', { name: 'Duplicar la versión 1' }).click()
  await expectToast(page, 'Creamos la versión 2, una copia de la versión 1.')
  await expect(page.getByRole('heading', { name: 'Versión 2', level: 1 })).toBeVisible()
  await expect(page.getByLabel('Texto sobre el nombre de la rifa')).toHaveValue('Gran premio')
  await page.goto(`/owner/raffles/${scenario.raffleId}/promo`)
  const versiones = page
    .getByRole('list')
    .filter({ has: page.getByRole('heading', { name: 'Versión 1' }) })
  await expect(versiones.getByRole('listitem')).toHaveCount(2)
  await expect(
    page
      .getByRole('listitem')
      .filter({ hasText: 'Versión 1' })
      .getByText('En uso', { exact: true }),
  ).toBeVisible()
  await expect(
    page
      .getByRole('listitem')
      .filter({ hasText: 'Versión 2' })
      .getByText('Borrador', { exact: true }),
  ).toBeVisible()
  await noHorizontalScroll(page)
})

test('el vendedor ve y descarga el afiche real de su cliente, sin tocar ventas ni pagos', async ({
  page,
}) => {
  const antes = await businessFingerprint()
  await loginAs(page, ACCOUNTS.seller)
  await page.goto(`/seller/clients/${scenario.clientId}`)

  const section = page
    .locator('[data-slot="card"]')
    .filter({ has: page.getByRole('heading', { name: 'Boleta promocional' }) })
  await expect(section.getByText(scenario.raffleName)).toBeVisible()
  await expect(section.getByText('5 boletas asignadas')).toBeVisible()
  await section
    .getByRole('button', { name: `Preparar para compartir la boleta de ${scenario.raffleName}` })
    .click()
  const image = section.getByRole('img', {
    name: `Boleta promocional de ${scenario.clientName} ${'(e2e promo)'} en ${scenario.raffleName}`,
  })
  await expect(image).toBeVisible({ timeout: 60_000 })
  await expect(
    // Desde D-269 la ficha abre la vista para compartir, que lo dice así.
    section.getByText('Rifas no envía nada: tú eliges el chat y envías el mensaje.'),
  ).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await section.getByRole('button', { name: 'Descargar imagen' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe(
    `boleta-promocional-${scenario.shortCode.toLowerCase()}.png`,
  )
  const real = readFileSync((await download.path())!)
  expect(pngSize(real)).toEqual({ isPng: true, width: 1080, height: 1620 })

  // La ruta, pedida otra vez con la misma sesión, compone exactamente la misma imagen.
  const again = await page.request.get(
    `/api/promo-poster/client?clientId=${scenario.clientId}&raffleId=${scenario.raffleId}`,
  )
  expect(again.status()).toBe(200)
  expect(again.headers()['cache-control']).toBe('private, no-store, max-age=0')
  const sha = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex')
  expect(sha(Buffer.from(await again.body()))).toBe(sha(real))

  // Sin boletas asignadas no hay afiche: se explica.
  await page.goto(`/seller/clients/${scenario.emptyClientId}`)
  await expect(
    page.getByText(
      'Este cliente no tiene boletas asignadas en una rifa activa, así que no hay boleta promocional que preparar.',
    ),
  ).toBeVisible()

  expect(await businessFingerprint()).toBe(antes)
})

test('las rutas de la imagen: sesión, rol, capacidad, identificadores ajenos y estados', async ({
  page,
  browser,
}) => {
  const client = `/api/promo-poster/client?clientId=${scenario.clientId}&raffleId=${scenario.raffleId}`

  // Sin sesión: el proxy lo manda a ingresar antes de llegar a la ruta (como la
  // imagen semanal), y la ruta respondería 401 si llegara. Ninguna imagen.
  const anon = await browser.newContext()
  const sinSesion = await anon.request.get(client, { maxRedirects: 0 })
  expect(sinSesion.status()).toBe(307)
  expect(sinSesion.headers()['location']).toContain('/login')
  expect(sinSesion.headers()['content-type'] ?? '').not.toContain('image/png')
  await anon.close()

  // El vendedor 2 no ve el cliente del vendedor 1: 404, igual que uno que no existe.
  await loginAs(page, ACCOUNTS.otherSeller)
  const ajeno = await page.request.get(client)
  expect(ajeno.status()).toBe(404)
  expect(ajeno.headers()['cache-control']).toBe('private, no-store, max-age=0')
  expect(
    (
      await page.request.get(
        `/api/promo-poster/client?clientId=${crypto.randomUUID()}&raffleId=${scenario.raffleId}`,
      )
    ).status(),
  ).toBe(404)
  expect(
    (await page.request.get('/api/promo-poster/client?clientId=no-es-un-id&raffleId=x')).status(),
  ).toBe(400)
  await logout(page)

  // El vendedor 1: un cliente sin boletas, 409 con su motivo; la rifa de un número, 200.
  await loginAs(page, ACCOUNTS.seller)
  const vacio = await page.request.get(
    `/api/promo-poster/client?clientId=${scenario.emptyClientId}&raffleId=${scenario.raffleId}`,
  )
  expect(vacio.status()).toBe(409)
  expect((await vacio.json()).error).toBe(
    'Este cliente no tiene boletas asignadas en una rifa activa, así que no hay boleta promocional que preparar.',
  )
  const uno = await page.request.get(
    `/api/promo-poster/client?clientId=${scenario.oneClientId}&raffleId=${scenario.oneRaffleId}`,
  )
  expect(uno.status()).toBe(200)
  expect(pngSize(Buffer.from(await uno.body()))).toEqual({ isPng: true, width: 1080, height: 1620 })
  // La vista previa del Dueño no es para un vendedor.
  const { data } = await page.request
    .get(`/api/promo-poster/preview?versionId=${crypto.randomUUID()}`)
    .then(async (response) => ({ data: response.status() }))
  expect(data).toBe(403)
  await logout(page)

  // El Dueño no genera afiches de clientes (la cartera es del vendedor, D-198).
  await loginAs(page, ACCOUNTS.owner)
  expect((await page.request.get(client)).status()).toBe(403)
  // Una dirección con un identificador que no lo es: no encontrado, no un error.
  expect((await page.request.get('/owner/raffles/no-es-uuid/promo')).status()).toBe(404)
  expect(
    (await page.request.get(`/owner/raffles/${scenario.raffleId}/promo/no-es-uuid`)).status(),
  ).toBe(404)
  expect(
    (
      await page.request.get(`/owner/raffles/${scenario.raffleId}/promo/${crypto.randomUUID()}`)
    ).status(),
  ).toBe(404)
  await logout(page)

  // El Administrador no tiene la capacidad: ni la pantalla ni la vista previa.
  await loginAs(page, ACCOUNTS.admin)
  await page.goto(`/owner/raffles/${scenario.raffleId}/promo`)
  await expect(page.getByText('Solo el dueño configura la boleta promocional.')).toBeVisible()
  await page.goto(`/owner/raffles/${scenario.raffleId}`)
  await expect(page.getByRole('link', { name: 'Configurar boleta' })).toHaveCount(0)
  await logout(page)

  // El Dueño de otra organización no ve la rifa ni la versión de esta: 404.
  await loginAs(page, ACCOUNTS.controlOwner)
  const ownerDemo = await page.request.get(`/owner/raffles/${scenario.raffleId}/promo`)
  expect(ownerDemo.status()).toBe(404)
  const vista = await page.request.get(
    `/api/promo-poster/preview?versionId=${versionOneId}&sample=3`,
  )
  expect(vista.status()).toBe(404)
  expect(vista.headers()['cache-control']).toBe('private, no-store, max-age=0')
})
