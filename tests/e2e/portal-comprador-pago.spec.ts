import { expect, test, type Locator, type Page } from '@playwright/test'

import { formatCOP } from '../../src/lib/money'
import { raffleTicketPrice, setBuyerPortalFlag, signedInClient } from './db-setup'
import { ACCOUNTS } from './fixtures'
import {
  atender,
  CUENTAS,
  cambiarMembresia,
  crearCuentas,
  crearSolicitud,
  huella,
  ingresarComprador,
  LABEL,
  limpiarPago,
  permisoCuentas,
  prepararPago,
  vencerEn,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * «Cómo pagar» en el detalle de una solicitud del comprador (D-267, Entrega 1 de
 * `BUYER_CHECKOUT_DELIVERIES.md`), en el escritorio y contra la base local:
 *
 *   · se llega por la dirección directa, sin `?enviada=1`, y el ingreso vuelve a ella;
 *   · sin cuentas, con cuentas y con la lectura fallida son tres cosas distintas;
 *   · cada botón copia el dato exacto, con el ratón y con el teclado, y no deja rastro;
 *   · al volver de otra pestaña se ven las cuentas al día;
 *   · la reserva vencida —al abrir y con la pantalla abierta—, lo atendido en parte,
 *     lo atendido y lo devuelto no invitan a transferir;
 *   · otra persona compradora y el portal apagado no ven nada.
 *
 * Las reglas de acceso, una por una, están en `tests/db/buyer-payment-accounts.test.ts`;
 * el teléfono y los 320 px, en `portal-comprador-pago-movil.spec.ts`.
 */
test.describe.configure({ mode: 'serial' })

let ctx: PagoContext
let r1: string

test.beforeAll(async () => {
  ctx = await prepararPago(12)
})

test.afterAll(async () => {
  await limpiarPago(ctx)
})

/** Abre una solicitud por su dirección; si pide ingresar, ingresa y vuelve a ella. */
async function abrir(page: Page, requestId: string, email = ctx.ana.email, query = '') {
  await page.goto(`/comprador/solicitudes/${requestId}${query}`)
  if (page.url().includes('/comprador/ingresar')) {
    await ingresarComprador(page, email)
    await page.waitForURL(`**/comprador/solicitudes/${requestId}${query}`)
  }
}

function bloque(page: Page): Locator {
  return page.locator('[data-payment-view]')
}

/**
 * Lo que hace el navegador al volver del banco o de otra aplicación: la pestaña
 * vuelve a ser visible. Se repite hasta ver la lectura RSC de la solicitud,
 * porque en desarrollo la página puede tardar en hidratarse y un evento anterior
 * al escuchador se pierde.
 */
async function volverALaPestana(page: Page, requestId: string): Promise<void> {
  const lectura = page.waitForResponse(
    (r) =>
      r.url().includes(`/comprador/solicitudes/${requestId}`) &&
      r.request().headers()['rsc'] === '1',
    { timeout: 30_000 },
  )
  let leida = false
  void lectura.then(() => {
    leida = true
  })
  for (let i = 0; i < 30 && !leida; i += 1) {
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.waitForTimeout(1_000)
  }
  await lectura
}

async function whatsappDe(page: Page): Promise<string> {
  const href = await page.locator('a[href^="https://wa.me/"]').getAttribute('href')
  return decodeURIComponent(href ?? '')
}

test('sin cuentas activas: lo dice, conserva la solicitud y ofrece escribirle', async ({
  page,
}) => {
  r1 = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(0, 2))

  // La dirección directa, sin `?enviada=1`: pide ingresar y vuelve a la solicitud.
  await page.goto(`/comprador/solicitudes/${r1}`)
  await page.waitForURL(/\/comprador\/ingresar\?next=/)
  await ingresarComprador(page, ctx.ana.email)
  await page.waitForURL(`**/comprador/solicitudes/${r1}`)

  await expect(page.getByRole('heading', { name: 'Cómo pagar' })).toBeVisible()
  await expect(bloque(page)).toHaveAttribute('data-payment-view', 'no-accounts')
  await expect(
    bloque(page).getByText(
      `${ctx.sellerName} todavía no tiene cuentas para recibir pagos en Rifas.`,
      { exact: false },
    ),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: /^Copiar/ })).toHaveCount(0)
  const mensaje = await whatsappDe(page)
  expect(mensaje).toContain('Te envié la solicitud S')
  expect(mensaje).toContain('¿Me confirmas cómo pagarte?')
})

test('con cuentas: las cinco, en el orden del vendedor, con su titular y sin la etiqueta privada', async ({
  page,
}) => {
  await crearCuentas(ctx)
  await abrir(page, r1)
  // Con la sesión ya abierta: la página entera (HTML con sus datos) y la
  // lectura que hace la pantalla al volver de otra pestaña (RSC).
  const respuestas: Promise<string>[] = []
  page.on('response', (response) => {
    if (!response.url().includes(`/comprador/solicitudes/${r1}`)) return
    respuestas.push(response.text().catch(() => ''))
  })
  await page.reload()
  await volverALaPestana(page, r1)

  await expect(bloque(page)).toHaveAttribute('data-payment-view', 'pay')
  const lista = page.getByRole('list', { name: `Cuentas de ${ctx.sellerName}` })
  const tarjetas = lista.getByRole('article')
  await expect(tarjetas).toHaveCount(5)
  await expect(tarjetas.getByRole('heading')).toHaveText(CUENTAS.map((c) => c.title))
  for (const [i, cuenta] of CUENTAS.entries()) {
    const tarjeta = tarjetas.nth(i)
    await expect(tarjeta.getByText(cuenta.field, { exact: true })).toBeVisible()
    await expect(tarjeta.getByText(cuenta.value, { exact: true })).toBeVisible()
    await expect(tarjeta.getByText(cuenta.holder, { exact: true })).toBeVisible()
  }
  await expect(tarjetas.nth(2).getByText('Corriente', { exact: true })).toBeVisible()
  await expect(
    bloque(page).getByText(`${ctx.sellerName} confirmará cuando reciba el dinero.`),
  ).toBeVisible()

  // Ni en la página ni en los datos que la acompañan: no basta con no pintarla.
  expect(await page.content()).not.toContain(LABEL)
  const cuerpos = await Promise.all(respuestas)
  expect(cuerpos.length).toBeGreaterThanOrEqual(2)
  for (const cuerpo of cuerpos) {
    expect(cuerpo).toContain(CUENTAS[0]!.value)
    expect(cuerpo).not.toContain(LABEL)
  }
  for (const id of ctx.accountIds) expect(await page.content()).not.toContain(id)
})

test('copiar: el dato exacto, con el ratón y con el teclado, y sin dejar rastro', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  // WhatsApp no se abre de verdad: se comprueba a dónde iría.
  await context.route('https://wa.me/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/plain', body: 'whatsapp' }),
  )
  await abrir(page, r1)
  const antes = await huella()

  const tarjetas = bloque(page).getByRole('article')
  for (const [i, cuenta] of CUENTAS.entries()) {
    const tarjeta = tarjetas.nth(i)
    const boton = tarjeta.getByRole('button', {
      name: `${cuenta.copy} de ${cuenta.title}: ${cuenta.value}`,
      exact: true,
    })
    if (i === 0) {
      await boton.click()
    } else {
      // Desde el botón anterior, Tab lleva al siguiente: con el teclado, y con el foco a la vista.
      await page.keyboard.press('Tab')
      await expect(boton).toBeFocused()
      expect(await boton.evaluate((b) => b.matches(':focus-visible'))).toBe(true)
      await page.keyboard.press('Enter')
    }
    await expect(tarjeta.getByRole('status')).toHaveText(cuenta.copied)
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(cuenta.value)
  }

  // Un solo contacto en la pantalla, que identifica la solicitud y no dice que pagó.
  await expect(page.locator('a[href^="https://wa.me/"]')).toHaveCount(1)
  const mensaje = await whatsappDe(page)
  expect(mensaje).toContain('Te escribo por el pago.')
  expect(mensaje).not.toMatch(/pagu[ée]|pagad[oa]/i)
  const popup = page.waitForEvent('popup')
  await page.locator('a[href^="https://wa.me/"]').click()
  await (await popup).close()

  expect(await huella()).toEqual(antes)
})

test('si el portapapeles falla, no dice que copió y deja el dato seleccionado', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new DOMException('No', 'NotAllowedError')) },
    })
  })
  await abrir(page, r1)
  const breb = CUENTAS[3]!
  const tarjeta = bloque(page).getByRole('article').nth(3)
  await tarjeta.getByRole('button', { name: /^Copiar llave/ }).click()
  await expect(tarjeta.getByRole('status')).toHaveText(
    'No pudimos copiarlo. Selecciona el dato y cópialo a mano.',
  )
  await expect(tarjeta.getByText('Llave copiada.')).toHaveCount(0)
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(breb.value)
})

test('error al leer las cuentas: no es «sin cuentas», y «Reintentar» solo vuelve a leer', async ({
  page,
}) => {
  await permisoCuentas(false)
  try {
    await abrir(page, r1)
    await expect(bloque(page)).toHaveAttribute('data-payment-view', 'accounts-error')
    await expect(
      bloque(page).getByText(`No pudimos cargar las cuentas de ${ctx.sellerName}.`, {
        exact: false,
      }),
    ).toBeVisible()
    await expect(bloque(page).getByText('todavía no tiene cuentas', { exact: false })).toHaveCount(
      0,
    )
    await expect(page.getByRole('button', { name: /^Copiar/ })).toHaveCount(0)
  } finally {
    await permisoCuentas(true)
  }

  const antes = await huella()
  await bloque(page).getByRole('button', { name: 'Reintentar' }).click()
  await expect(bloque(page)).toHaveAttribute('data-payment-view', 'pay')
  await expect(bloque(page).getByRole('article')).toHaveCount(5)
  // Reintentar no reenvía el carrito ni crea nada.
  expect(await huella()).toEqual(antes)
})

test('al volver de otra pestaña se ven las cuentas archivadas, editadas o movidas', async ({
  page,
}) => {
  await abrir(page, r1)
  await expect(bloque(page).getByRole('article')).toHaveCount(5)

  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const [nequi, daviplata, bank, breb, other] = ctx.accountIds
  for (const [fn, args] of [
    ['archive_seller_payment_account', { p_id: daviplata }],
    [
      'update_seller_payment_account',
      {
        p_id: breb,
        p_holder_name: CUENTAS[3]!.holder,
        p_identifier: '@LlaveNueva.007',
        p_label: LABEL,
      },
    ],
    ['reorder_seller_payment_accounts', { p_ids: [other, breb, bank, nequi] }],
  ] as const) {
    const { error } = await seller.rpc(fn, args as never)
    expect(error, fn).toBeNull()
  }

  await volverALaPestana(page, r1)
  await expect(bloque(page).getByRole('article').getByRole('heading')).toHaveText([
    'Otros',
    'Bre-B',
    'Banco de Bogotá',
    'Nequi',
  ])
  await expect(bloque(page).getByText('@LlaveNueva.007', { exact: true })).toBeVisible()
  await expect(bloque(page).getByText(CUENTAS[1]!.value, { exact: true })).toHaveCount(0)
})

test('reserva vencida al abrir: confirmar antes de pagar, sin cuentas ni botones de copiar', async ({
  page,
}) => {
  const r = await crearSolicitud(ctx.ana.email, [ctx.diarios[2]!])
  await vencerEn(r, -60)
  await abrir(page, r)

  await expect(page.getByRole('heading', { name: 'Confirma antes de pagar' })).toBeVisible()
  await expect(
    bloque(page).getByText(`Confirma la disponibilidad con ${ctx.sellerName} antes de pagar.`),
  ).toBeVisible()
  await expect(bloque(page).getByRole('article')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Copiar/ })).toHaveCount(0)
  await expect(page.getByText('Reserva vencida', { exact: true }).first()).toBeVisible()
  expect(await whatsappDe(page)).toContain('¿Me confirmas si siguen disponibles antes de pagarte?')
})

test('vence con la pantalla abierta: el bloque cambia sin recargar', async ({ page }) => {
  test.setTimeout(120_000)
  const r = await crearSolicitud(ctx.ana.email, [ctx.diarios[3]!])
  await vencerEn(r, 25)
  await abrir(page, r)
  await expect(bloque(page)).toHaveAttribute('data-payment-view', 'pay')
  await expect(bloque(page).getByRole('article')).toHaveCount(4)

  // Sin tocar nada: el reloj ajustado a la base ve vencer la reserva (tic de 15 s).
  await expect(page.getByRole('heading', { name: 'Confirma antes de pagar' })).toBeVisible({
    timeout: 75_000,
  })
  await expect(page.getByRole('button', { name: /^Copiar/ })).toHaveCount(0)
  // Y una sola lectura deja la insignia al día.
  await expect(page.getByText('Reserva vencida', { exact: true }).first()).toBeVisible()
})

test('atendida en parte: explica, enlaza a sus boletas y no presenta el total como deuda', async ({
  page,
}) => {
  const r = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(4, 6))
  await atender(r, ['assign'])
  await abrir(page, r)

  await expect(
    page.getByRole('heading', { name: 'Parte de tu solicitud ya fue atendida' }),
  ).toBeVisible()
  await expect(bloque(page).getByRole('link', { name: 'Ver mis boletas' })).toHaveAttribute(
    'href',
    '/comprador/boletas',
  )
  await expect(page.getByRole('button', { name: /^Copiar/ })).toHaveCount(0)
  const precio = await raffleTicketPrice(ctx.refs)
  await expect(bloque(page)).not.toContainText(formatCOP(precio * 2))
  expect(await whatsappDe(page)).toContain('Quiero hacerte una consulta sobre ella.')
})

test('atendida: sus compras y contacto, sin decir «pagada»; todas devueltas, nada que pagar', async ({
  page,
}) => {
  const asignada = await crearSolicitud(ctx.ana.email, [ctx.diarios[6]!])
  await atender(asignada, ['assign'])
  await abrir(page, asignada)
  await expect(page.getByRole('heading', { name: 'Tu solicitud ya fue atendida' })).toBeVisible()
  await expect(bloque(page)).toContainText('Atendida no quiere decir pagada')
  await expect(bloque(page).getByRole('link', { name: 'Ver mis boletas' })).toBeVisible()
  await expect(bloque(page).getByText('Pagada', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Copiar/ })).toHaveCount(0)

  const devuelta = await crearSolicitud(ctx.ana.email, ctx.diarios.slice(7, 9))
  await atender(devuelta, ['return', 'return'])
  await abrir(page, devuelta)
  await expect(
    bloque(page).getByText(
      `${ctx.sellerName} no te asignó ninguna boleta de esta solicitud, así que no tienes que pagar por ellas.`,
    ),
  ).toBeVisible()
  await expect(bloque(page).getByRole('link', { name: 'Ver mis boletas' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Copiar/ })).toHaveCount(0)
})

test('catálogo cerrado y sin WhatsApp: confirmar antes de pagar, sin fabricar un enlace', async ({
  page,
}) => {
  const r = await crearSolicitud(ctx.ana.email, [ctx.diarios[9]!])
  const restaurar = await cambiarMembresia(ctx, {
    public_catalog_enabled: false,
    public_whatsapp_number: null,
  })
  try {
    await abrir(page, r)
    await expect(page.getByRole('heading', { name: 'Confirma antes de pagar' })).toBeVisible()
    await expect(
      bloque(page).getByText(`El catálogo de ${ctx.sellerName} ya no recibe solicitudes.`, {
        exact: false,
      }),
    ).toBeVisible()
    await expect(
      bloque(page).getByText(`${ctx.sellerName} no tiene WhatsApp registrado en Rifas`, {
        exact: false,
      }),
    ).toBeVisible()
    await expect(page.locator('a[href^="https://wa.me/"]')).toHaveCount(0)
    await expect(page.getByRole('button', { name: /^Copiar/ })).toHaveCount(0)
  } finally {
    await restaurar()
  }
})

test('recién enviada: el aviso y un solo contacto, el de «Cómo pagar»', async ({ page }) => {
  // El aviso es de quien acaba de enviar: ya tiene la sesión abierta.
  await abrir(page, r1)
  await page.goto(`/comprador/solicitudes/${r1}?enviada=1`)
  await expect(page.getByText('¡Solicitud enviada!')).toBeVisible()
  await expect(bloque(page).getByRole('link', { name: 'Avisarle por WhatsApp' })).toBeVisible()
  await expect(page.locator('a[href^="https://wa.me/"]')).toHaveCount(1)
})

test('otra persona compradora y el portal apagado no ven nada de la solicitud', async ({
  page,
}) => {
  await abrir(page, r1, ctx.beto.email)
  await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible()
  const html = await page.content()
  expect(html).not.toContain(ctx.sellerName)
  for (const cuenta of CUENTAS) expect(html).not.toContain(cuenta.holder)

  // La compradora de la solicitud, con su sesión abierta, y el portal se apaga.
  await page.context().clearCookies()
  await abrir(page, r1)
  await expect(bloque(page)).toBeVisible()
  const antes = await setBuyerPortalFlag(false)
  try {
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible()
    const apagado = await page.content()
    expect(apagado).not.toContain(ctx.sellerName)
    for (const cuenta of CUENTAS) expect(apagado).not.toContain(cuenta.holder)
  } finally {
    await setBuyerPortalFlag(antes)
  }
})
