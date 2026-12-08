import { readFileSync } from 'node:fs'
import path from 'node:path'

import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test'

import {
  BRAND_IDS,
  effectsKeepContrast,
  rgb,
  setLabCookie,
  threshold,
  worstContrast,
  type BrandId,
} from './brand-helpers'
import {
  CATALOG_SLUG,
  abrirSinSesion,
  desmontarCatalogo,
  montarCatalogo,
  type CatalogFixture,
} from './catalogo-helpers'
import {
  mountCartCatalogs,
  seedLocalCart,
  unmountCartCatalogs,
  type CartFixture,
} from './carrito-anonimo-helpers'
import {
  createAssignedTicket,
  createClientFor,
  createPaymentWithAllocation,
  createTicket,
  loadSeedRefs,
  raffleTicketPrice,
  serviceClient,
  setBuyerPortalFlag,
  signedInClient,
} from './db-setup'
import { ACCOUNTS, loginAs, randomTicketNumbers, unique } from './fixtures'
import { deleteFixtures, insertResult, insertSchedule, todayBogota } from './lottery-fixtures'
import {
  PASSWORD,
  SLUG,
  atender,
  crearCuentas,
  crearSolicitud,
  ingresarComprador,
  limpiarPago,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * B05.1 — Fundamentos y componentes compartidos sobre el motor de marca (D-296).
 *
 * Los componentes compartidos piden **tokens de componente** (`component-tokens.css`): con el
 * motor apagado valen exactamente lo de siempre; con el motor, apuntan a los roles del registro.
 *
 *   * Sin `RIFAS_BRAND_ENGINE` (como producción): una huella de los estilos calculados de los
 *     componentes de origen —botón, campo, foco, tarjeta, menú, lista, casilla, diálogo,
 *     interruptor y el catálogo— en sus estados (reposo, encima, pulsado, foco con teclado).
 *     La huella se tomó ANTES del cambio y se compara después: apagado, nada se mueve.
 *   * Con `RIFAS_BRAND_ENGINE=lab`: las ocho combinaciones identidad/apariencia, estados con
 *     los roles del registro (encima, pulsado, foco con contorno), elevación, superficies de
 *     campos y diálogos, la apariencia oscura del catálogo, movimiento reducido, contraste
 *     (también sobre la tarjeta translúcida del catálogo con la órbita detrás) y anchos de
 *     320, 390, 768 y 1440 px.
 *
 *   npm run qa:e2e -- brand-components.spec.ts
 *   RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-components.spec.ts
 */

const ENGINE = (process.env.RIFAS_BRAND_ENGINE ?? '').trim().toLowerCase()
const ENGINE_OFF = ENGINE !== 'on' && ENGINE !== 'lab'
const LAB = ENGINE === 'lab'

const registry = JSON.parse(
  readFileSync(path.join(process.cwd(), 'src/features/brand-theme/registry.json'), 'utf8'),
) as { themes: Record<BrandId, Record<'light' | 'dark', Record<string, string>>> }

/** El velo de la portada en el registro de extensiones (B05.4): la oscura es el de B04.1–B05.3. */
const heroVeil = (
  JSON.parse(
    readFileSync(
      path.join(process.cwd(), 'src/features/brand-theme/registry-extensions.json'),
      'utf8',
    ),
  ) as { foundations: { heroVeil: Record<'light' | 'dark', Record<string, string>> } }
).foundations.heroVeil

/**
 * Las variables que resuelve el catálogo (B05.3): su apariencia —clara u oscura— y sus valores
 * de siempre dependen de ellas. Con el motor apagado no se mueve ninguna.
 */
const CATALOG_VARS = [
  '--background',
  '--foreground',
  '--card',
  '--primary',
  '--primary-foreground',
  '--secondary',
  '--muted-foreground',
  '--border',
  '--ring',
  '--catalog-link',
  '--ds-background-default',
  '--ds-surface-glass-default',
  '--ds-surface-glass-strong',
  '--ds-surface-glass-subtle',
  '--ds-border-glass',
  '--ds-border-glass-strong',
  '--ds-overlay-scrim',
  '--ds-text-brand',
  '--ds-brand-default',
]

type Fingerprint = {
  background: string
  color: string
  border: string
  radius: string
  shadow: string
  outline: string
  transition: string
}

/** Lo que se ve de un elemento: color, borde, radio, sombra, contorno y transición. */
async function fingerprint(target: Locator): Promise<Fingerprint> {
  return target.evaluate((el) => {
    const cs = getComputedStyle(el)
    return {
      background: cs.backgroundColor,
      color: cs.color,
      border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`,
      radius: cs.borderTopLeftRadius,
      shadow: cs.boxShadow,
      outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor} ${cs.outlineOffset}`,
      transition: `${cs.transitionProperty} ${cs.transitionDuration}`,
    }
  })
}

/** Espera a que terminen las transiciones del elemento (el color de «encima» tarda 120–150 ms). */
async function settle(target: Locator) {
  await target.evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: false }).map((a) => a.finished.catch(() => null))),
  )
}

/** Reposo, encima, pulsado (sin soltar sobre él: no envía nada) y foco con el teclado. */
async function states(page: Page, target: Locator, focusFrom: Locator) {
  await page.mouse.move(0, 0)
  await settle(target)
  const rest = await fingerprint(target)
  await target.hover()
  await settle(target)
  const hover = await fingerprint(target)
  await page.mouse.down()
  await settle(target)
  const pressed = await fingerprint(target)
  await page.mouse.move(0, 0)
  await page.mouse.up()
  // Foco visible: se llega con el teclado a un campo y de ahí, por código, al destino
  // (Chromium conserva `:focus-visible` cuando el foco anterior lo tenía).
  await focusFrom.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  await target.focus()
  await settle(target)
  const focus = await fingerprint(target)
  await target.blur()
  return { rest, hover, pressed, focus }
}

/** Las capas de una sombra que se ven (alfa > 0 o desplazamiento/extensión distintos de 0). */
function visibleShadows(shadow: string): string[] {
  if (shadow === 'none') return []
  return shadow
    .split(/,(?![^(]*\))/)
    .map((part) => part.trim())
    .filter((part) => !/^rgba\(\d+, \d+, \d+, 0\)/.test(part))
}

function luminance(color: string): number {
  const [r, g, b] = color
    .match(/[\d.]+/g)!
    .slice(0, 3)
    .map(Number) as [number, number, number]
  const lin = (v: number) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m) as [number, number]
  return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100
}

async function overflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
}

/**
 * Lo que la apariencia del sistema podría cambiar sin motor: elementos marcados con `.dark` o
 * `data-brand`, reglas `@media (prefers-color-scheme)` o selectores `:not(.dark)` en el CSS, y
 * los colores de la página.
 */
async function systemAppearanceProbe(page: Page) {
  return page.evaluate(() => {
    const reglas: string[] = []
    const walk = (rules: CSSRuleList) => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSMediaRule && /prefers-color-scheme/.test(rule.conditionText)) {
          reglas.push(`@media ${rule.conditionText}`)
        }
        if (rule instanceof CSSStyleRule && /:not\([^)]*\.dark\b/.test(rule.selectorText)) {
          reglas.push(rule.selectorText)
        }
        const nested = (rule as CSSGroupingRule).cssRules
        if (nested) walk(nested)
      }
    }
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        walk(sheet.cssRules)
      } catch {
        // Una hoja de otro origen no se deja leer; la aplicación no carga ninguna.
      }
    }
    const root = getComputedStyle(document.documentElement)
    const body = getComputedStyle(document.body)
    const main = document.querySelector('main')
    return {
      marcados: document.querySelectorAll('.dark, [data-brand]').length,
      reglas,
      esquema: root.colorScheme,
      fondo: body.backgroundColor,
      texto: body.color,
      principal: main ? getComputedStyle(main).backgroundColor : null,
    }
  })
}

/**
 * Los contenedores con desplazamiento o recorte que cortarían el contorno de foco del
 * elemento (su ancho más su separación, alrededor de la caja). Vacío: se ve entero.
 * `mode: 'fixed'` (B05.5) no cuenta lo que corta de lado un contenedor que SÍ se desplaza de lado
 * (una tabla o una fila de pestañas en el teléfono): ahí lo que se ve depende del desplazamiento, y
 * el navegador no lo ajusta al foco si el control ya se ve en parte (I-246).
 */
async function clippedFocus(target: Locator, mode: 'all' | 'fixed' = 'all'): Promise<string[]> {
  return target.evaluate((el, mode) => {
    const cs = getComputedStyle(el)
    const extent = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset)
    const r = el.getBoundingClientRect()
    const cut: string[] = []
    // Desde el primer contenedor que se desplaza de lado hacia fuera, el lado depende del
    // desplazamiento (una tabla envuelve su desplazamiento en otra caja que también recorta).
    let sideScroll = false
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a)
      sideScroll ||=
        (s.overflowX === 'auto' || s.overflowX === 'scroll') && a.scrollWidth > a.clientWidth + 0.5
      const x = s.overflowX !== 'visible' && !(mode === 'fixed' && sideScroll)
      const y = s.overflowY !== 'visible'
      if (!x && !y) continue
      const b = a.getBoundingClientRect()
      const inside =
        (!x ||
          (r.left - extent >= b.left + parseFloat(s.borderLeftWidth) - 0.5 &&
            r.right + extent <= b.right - parseFloat(s.borderRightWidth) + 0.5)) &&
        (!y ||
          (r.top - extent >= b.top + parseFloat(s.borderTopWidth) - 0.5 &&
            r.bottom + extent <= b.bottom - parseFloat(s.borderBottomWidth) + 0.5))
      if (!inside) cut.push(`${a.tagName.toLowerCase()}.${String(a.className).slice(0, 60)}`)
    }
    return cut
  }, mode)
}

async function saveEvidence(page: Page, testInfo: TestInfo, name: string) {
  await page.screenshot({
    path: testInfo.outputPath(`evidencia-${name}.jpg`),
    type: 'jpeg',
    quality: 72,
  })
}

/** Las etiquetas `theme-color` del HTML que manda el servidor (B05.3). */
function themeColors(html: string): string[] {
  return [...html.matchAll(/<meta name="theme-color" content="([^"]+)"/g)].map((m) => m[1]!)
}

/** Las piezas compartidas que llevan el contorno de foco del motor (`component-tokens.css`). */
const FOCUS_SLOTS = [
  'form-control',
  'button',
  'badge',
  'input',
  'textarea',
  'select-trigger',
  'checkbox',
  'switch',
  'tabs-trigger',
]

/**
 * Recorre con Tab todo lo enfocable de una página recién abierta (B05.3) y devuelve, de cada
 * parada, su contorno y los contenedores que lo recortarían. Para al volver a una parada ya
 * vista o al salir de la página. `slot`: es una pieza compartida con el contorno de 3 px —desde
 * B05.4 (D-299), también un `Button` envuelto por un disparador o un cierre (`data-variant` y
 * `data-size`) y un control propio con `.ui-focus`—. `inset`: lleva el contorno por dentro
 * (`.ui-focus-inset`).
 */
async function focusTour(page: Page, maxStops = 60) {
  await page.mouse.move(0, 0)
  const stops: {
    name: string
    outline: string
    cut: string[]
    /** B05.5: los que la cortan sin contar el lado de un contenedor que se desplaza de lado. */
    cutFixed: string[]
    /**
     * B05.6: más ancho, con su contorno, que lo visible de un contenedor que se desplaza de lado
     * (una fila de tabla): no puede verse entero; `FocusReveal` alinea su inicio (I-246).
     */
    wide: boolean
    slot: boolean
    inset: boolean
  }[] = []
  for (let i = 0; i < maxStops; i++) {
    await page.keyboard.press('Tab')
    const focused = page.locator(':focus')
    if ((await focused.count()) !== 1) break
    const info = await focused.evaluate((el, slots) => {
      const node = el as HTMLElement
      if (node.dataset.focusTour) return null
      node.dataset.focusTour = '1'
      const label = (node.getAttribute('aria-label') ?? node.innerText ?? '')
        .trim()
        .replace(/\s+/g, ' ')
        .slice(0, 48)
      return {
        name: `${node.tagName.toLowerCase()} «${label}»`,
        slot:
          slots.includes(node.dataset.slot ?? '') ||
          (node.dataset.variant !== undefined && node.dataset.size !== undefined) ||
          node.classList.contains('ui-focus'),
        inset: node.classList.contains('ui-focus-inset'),
      }
    }, FOCUS_SLOTS)
    if (!info) break
    await settle(focused)
    stops.push({
      ...info,
      outline: (await fingerprint(focused)).outline,
      cut: await clippedFocus(focused),
      cutFixed: await clippedFocus(focused, 'fixed'),
      wide: await focused.evaluate((el) => {
        const cs = getComputedStyle(el)
        const extent = Math.max(0, parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset))
        const width = el.getBoundingClientRect().width + 2 * extent
        for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
          const s = getComputedStyle(a)
          const sideways =
            (s.overflowX === 'auto' || s.overflowX === 'scroll') &&
            a.scrollWidth > a.clientWidth + 0.5
          if (sideways && width > a.clientWidth + 0.5) return true
        }
        return false
      }),
    })
  }
  return stops
}

/**
 * Cuánto color de la foto del premio deja ver el velo de la portada (B05.4, D-299): la suma del
 * croma de cada píxel con el velo, dividida por la misma suma sin él, fuera de las cajas del
 * texto y solo donde hay foto (croma sin velo > 40). 1: el velo no la toca; 0: la tapa entera.
 */
async function photoColorKept(page: Page, hero: Locator, text: Locator[]): Promise<number> {
  const box = (await hero.boundingBox())!
  const clip = { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, 900) }
  const holes = (await Promise.all(text.map((t) => t.boundingBox())))
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .map((r) => ({ x: r.x - clip.x, y: r.y - clip.y, w: r.width, h: r.height }))
  const veil = hero.locator('.catalog-hero-veil')
  const veiled = (await page.screenshot({ clip, animations: 'disabled' })).toString('base64')
  await veil.evaluate((el) => ((el as HTMLElement).style.visibility = 'hidden'))
  const bare = (await page.screenshot({ clip, animations: 'disabled' })).toString('base64')
  await veil.evaluate((el) => ((el as HTMLElement).style.visibility = ''))
  return page.evaluate(
    async ({ a, b, holes, width }) => {
      const load = async (b64: string) => {
        const img = new Image()
        img.src = `data:image/png;base64,${b64}`
        await img.decode()
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!
        ctx.drawImage(img, 0, 0)
        return {
          d: ctx.getImageData(0, 0, img.width, img.height).data,
          w: img.width,
          h: img.height,
        }
      }
      const [v, n] = [await load(a), await load(b)]
      const scale = v.w / width
      let kept = 0
      let total = 0
      for (let y = 0; y < v.h; y++) {
        for (let x = 0; x < v.w; x++) {
          const [cx, cy] = [x / scale, y / scale]
          if (holes.some((r) => cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h))
            continue
          const i = (y * v.w + x) * 4
          const bareChroma =
            Math.max(n.d[i]!, n.d[i + 1]!, n.d[i + 2]!) -
            Math.min(n.d[i]!, n.d[i + 1]!, n.d[i + 2]!)
          if (bareChroma <= 40) continue
          kept +=
            Math.max(v.d[i]!, v.d[i + 1]!, v.d[i + 2]!) -
            Math.min(v.d[i]!, v.d[i + 1]!, v.d[i + 2]!)
          total += bareChroma
        }
      }
      return total === 0 ? 1 : Math.round((kept / total) * 100) / 100
    },
    { a: veiled, b: bare, holes, width: clip.width },
  )
}

/**
 * Envuelve el texto de cada elemento en un `<span>` en línea y lo devuelve: una línea `block`
 * ocupa todo el ancho, y medir el contraste en su caja mediría también la foto que hay a los
 * lados del texto, donde no hay letras (B05.4).
 */
async function textOnly(targets: Locator): Promise<Locator> {
  await targets.evaluateAll((els) => {
    for (const el of els) {
      if (el.querySelector(':scope > [data-text-only]')) continue
      const span = document.createElement('span')
      span.dataset.textOnly = ''
      while (el.firstChild) span.appendChild(el.firstChild)
      el.appendChild(span)
    }
  })
  return targets.locator(':scope > [data-text-only]')
}

/** El fondo calculado de un elemento. */
function background(target: Locator): Promise<string> {
  return target.evaluate((el) => getComputedStyle(el).backgroundColor)
}

/** El fondo que da un token donde está `scope`: una sonda dentro, pintada con `var(token)`. */
function tokenBackground(scope: Locator, token: string): Promise<string> {
  return scope.evaluate((el, token) => {
    const probe = document.createElement('span')
    probe.style.background = `var(${token})`
    el.appendChild(probe)
    const color = getComputedStyle(probe).backgroundColor
    probe.remove()
    return color
  }, token)
}

/** Si la página es contexto de pago, su intensidad y si alguna capa decorativa se pinta. */
function paymentContext(page: Page) {
  return page.evaluate(() => {
    const payment = document.querySelector('[data-context="payment"]')
    return {
      payment: payment !== null,
      intensity: payment
        ? getComputedStyle(payment).getPropertyValue('--ds-effect-intensity').trim()
        : null,
      fx: [...document.querySelectorAll('.brand-fx')].every(
        (el) => getComputedStyle(el).display === 'none',
      ),
    }
  })
}

/** Un carrito abierto del comprador, con una boleta del vendedor del pago (B05.4). */
async function abrirCarrito(email: string, daily: string): Promise<string> {
  const buyer = await signedInClient(email, PASSWORD)
  const { data, error } = await buyer.rpc('buyer_cart_add', {
    p_slug: SLUG,
    p_daily: daily,
    p_weekly: '9401',
  })
  if (error) throw new Error(error.message)
  const row = data![0]!
  if (row.outcome !== 'added') throw new Error(`No se agregó ${daily}: ${row.outcome}`)
  return row.cart_id
}

/* ------------------------------------------------------------------------- */

// La traza de este archivo, sin capturas de pantalla: solo el DOM de cada paso (B05.5). Con ellas,
// cerrar el contexto tras un recorrido largo con Tab a 1440 px no terminaba nunca en Windows
// (medido: la prueba pasaba entera y «Close context» esperaba hasta el límite, 3/3; sin traza,
// 2/2 en ≈ 20 s). Playwright solo deja cambiar la traza aquí o en la configuración.
test.use({ trace: { mode: 'retain-on-failure', screenshots: false } })

test.describe('motor apagado: los componentes compartidos se ven como siempre', () => {
  test.skip(!ENGINE_OFF, 'Solo sin RIFAS_BRAND_ENGINE (como producción).')
  test.describe.configure({ mode: 'serial' })

  test('ingreso: tarjeta, botón y campo en sus cuatro estados', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/login')
    const email = page.getByLabel('Correo electrónico')
    const button = page.getByRole('button', { name: 'Ingresar' })
    const huella = {
      tarjeta: await fingerprint(page.locator('[data-slot="card"]').first()),
      boton: await states(page, button, email),
      campo: await states(page, email, page.getByLabel('Contraseña')),
    }
    expect(JSON.stringify(huella, null, 2)).toMatchSnapshot('motor-apagado-ingreso.json')
  })

  test('panel del vendedor: menú, lista de orden y casilla', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await loginAs(page, ACCOUNTS.seller)
    await page.goto('/seller/tickets')

    await page.getByRole('button', { name: /Menú de usuario/ }).click()
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await settle(menu)
    const menuHuella = await fingerprint(menu)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()

    const trigger = page.locator('[data-slot="select-trigger"]').filter({ visible: true }).first()
    const triggerHuella = await fingerprint(trigger)
    await trigger.click()
    const list = page.locator('[data-slot="select-content"]')
    await expect(list).toBeVisible()
    await settle(list)
    const listHuella = await fingerprint(list)
    await page.keyboard.press('Escape')

    const checkbox = page.locator('[data-slot="checkbox"]').filter({ visible: true }).first()
    const huella = {
      menu: menuHuella,
      orden: triggerHuella,
      ordenAbierta: listHuella,
      casilla: (await checkbox.count()) ? await fingerprint(checkbox) : null,
    }
    expect(JSON.stringify(huella, null, 2)).toMatchSnapshot('motor-apagado-vendedor.json')
  })

  test('diálogo del Dueño: superficie, velo, botones e interruptor', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    const refs = await loadSeedRefs()
    await loginAs(page, ACCOUNTS.owner)
    await page.goto(`/owner/sellers/${refs.sellerId}`)
    await page.getByRole('button', { name: 'Configurar catálogo' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await settle(dialog)
    const buttons: Record<string, Fingerprint> = {}
    for (const button of await dialog.locator('[data-slot="button"]').all()) {
      const name = `${await button.getAttribute('data-variant')} ${(await button.textContent())?.trim()}`
      buttons[name] = await fingerprint(button)
    }
    const huella = {
      dialogo: await fingerprint(dialog),
      velo: await fingerprint(page.locator('[data-slot="dialog-overlay"]')),
      botones: buttons,
      interruptor: await fingerprint(dialog.locator('[data-slot="switch"]').first()),
    }
    expect(JSON.stringify(huella, null, 2)).toMatchSnapshot('motor-apagado-dialogo.json')
  })

  // B05.2 (D-297): las cinco piezas del vendedor que escribían su sombra a mano. Las que solo
  // existen en el teléfono (`md:hidden`) se miden montadas y ocultas en escritorio: el estilo
  // calculado de un elemento oculto es el mismo.
  test('barras y paneles del vendedor: menú flotante, detalle de loterías, barra de selección y barra del abono', async ({
    page,
  }) => {
    const refs = await loadSeedRefs()
    const today = todayBogota()
    const scheduleId = await insertSchedule({
      lottery: 'meta',
      draw: `${today}-m`,
      referenceDate: today,
      officialAt: `${today}T22:50:00-05:00`,
      status: 'completed',
    })
    await insertResult(scheduleId, '0046', '045')
    try {
      await loginAs(page, ACCOUNTS.seller)

      await page.setViewportSize({ width: 1280, height: 800 })
      await page.goto('/seller/dashboard')
      const detalle = page.locator('[data-slot="lottery-detail"]')
      await expect(detalle).toHaveCount(1)
      const detalleHuella = await fingerprint(detalle)

      await page.goto('/seller/tickets')
      await page.locator('[data-slot="checkbox"]').filter({ visible: true }).nth(1).click()
      const seleccion = page.locator('[data-selection-bar]')
      await expect(seleccion).toHaveCount(1)
      const seleccionHuella = await fingerprint(seleccion)

      const cliente = await createClientFor(refs, unique('Huella barra'))
      const numbers = randomTicketNumbers()
      await createAssignedTicket(refs, {
        dailyNumber: numbers.daily,
        weeklyNumber: numbers.weekly,
        clientId: cliente.id,
        salePrice: await raffleTicketPrice(refs),
      })
      await page.goto(`/seller/payments/new?clientId=${cliente.id}`)
      const abono = page.locator('[data-mobile-review-bar]')
      await expect(abono).toHaveCount(1)
      const abonoHuella = await fingerprint(abono)

      await page.setViewportSize({ width: 1100, height: 900 })
      await page.goto('/seller/tickets')
      await page.getByRole('button', { name: 'Abrir el menú' }).click()
      const lateral = page.locator('[data-tour="nav-sidebar"]')
      await expect(lateral).toHaveAttribute('data-sidebar-overlay', '')
      await settle(lateral)

      const huella = {
        menuFlotante: await fingerprint(lateral),
        detalleLoterias: detalleHuella,
        barraSeleccion: seleccionHuella,
        barraAbono: abonoHuella,
      }
      expect(JSON.stringify(huella, null, 2)).toMatchSnapshot('motor-apagado-barras.json')
    } finally {
      await deleteFixtures()
    }
  })

  test('recorrido guiado: la tarjeta del paso', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await loginAs(page, ACCOUNTS.seller, { withTour: true })
    const paso = page.getByRole('dialog').filter({ hasText: /Paso \d+ de \d+/ })
    await expect(paso).toBeVisible()
    await settle(paso)
    expect(JSON.stringify({ paso: await fingerprint(paso) }, null, 2)).toMatchSnapshot(
      'motor-apagado-recorrido.json',
    )
  })

  // B05.2: la variante `dark:` de B05.1 se redefinió (`.dark *` o el catálogo bajo el motor). Sin
  // motor ningún elemento lleva `.dark` ni `data-brand`, el CSS no tiene reglas por la apariencia
  // del sistema ni selectores `:not(.dark)`, y pedir la apariencia oscura al sistema no cambia nada.
  test('la apariencia oscura del sistema y la variante `dark:` no cambian nada', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await loginAs(page, ACCOUNTS.seller)
    for (const route of ['/login', '/seller/dashboard', '/seller/payments']) {
      const vistas: Record<string, unknown> = {}
      for (const colorScheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme })
        await page.goto(route)
        vistas[colorScheme] = await systemAppearanceProbe(page)
      }
      expect(vistas.light, route).toEqual(vistas.dark)
      expect((vistas.dark as { marcados: number }).marcados, route).toBe(0)
      expect((vistas.dark as { reglas: string[] }).reglas, route).toEqual([])
    }
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test.describe('catálogo', () => {
    let fixture: CatalogFixture
    test.beforeAll(async () => {
      fixture = await montarCatalogo()
    })
    test.afterAll(async () => {
      await desmontarCatalogo(fixture)
    })

    test('con la apariencia oscura del sistema, el catálogo se ve igual', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 })
      const vistas: Record<string, unknown> = {}
      for (const colorScheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme })
        await abrirSinSesion(page, `/catalogo/${CATALOG_SLUG}`)
        vistas[colorScheme] = {
          ...(await systemAppearanceProbe(page)),
          botones: await Promise.all(
            (await page.locator('main [data-slot="button"]').all())
              .slice(0, 4)
              .map((b) => fingerprint(b)),
          ),
        }
      }
      expect(vistas.light).toEqual(vistas.dark)
      expect((vistas.dark as { marcados: number }).marcados).toBe(0)
      await page.emulateMedia({ colorScheme: 'light' })
    })

    test('botones, campos y la variante oscura, con los valores violetas de siempre', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 })
      await abrirSinSesion(page, `/catalogo/${CATALOG_SLUG}`)
      // La variante `dark:` NO aplica al catálogo con el motor apagado (D-163).
      const probe = await page.evaluate(() => {
        const span = document.createElement('span')
        span.className = 'dark:text-muted-foreground'
        document.querySelector('main')!.appendChild(span)
        const color = getComputedStyle(span).color
        span.remove()
        return color
      })
      const huella = {
        botones: await Promise.all(
          (await page.locator('main [data-slot="button"]').all())
            .slice(0, 4)
            .map((b) => fingerprint(b)),
        ),
        campos: await Promise.all(
          (await page.locator('main [data-slot="input"]').all()).map((i) => fingerprint(i)),
        ),
        varianteOscura: probe,
      }
      expect(JSON.stringify(huella, null, 2)).toMatchSnapshot('motor-apagado-catalogo.json')
    })

    test('cabecera, portada, resumen, boletas, buscadores y aviso, con sus valores de siempre (B05.3)', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 })
      await abrirSinSesion(page, `/catalogo/${CATALOG_SLUG}`)
      await page.mouse.move(0, 0)
      const main = page.locator('main')
      const header = page.locator('header').first()
      const pill = main.getByText('Catálogo público', { exact: true }).first()
      const summary = page.getByRole('region', { name: 'Resumen del catálogo' })
      const card = main
        .locator('li')
        .filter({ has: page.getByRole('link', { name: /^Solicitar por WhatsApp/ }) })
        .first()
      const notice = main.locator('p').filter({ hasText: 'no aparta el número' })
      await expect(card).toBeVisible()
      await settle(card)
      const cardRest = await fingerprint(card)
      await card.hover()
      await settle(card)
      const cardHover = await fingerprint(card)
      await page.mouse.move(0, 0)
      await settle(card)
      const variables = await page.evaluate((names) => {
        const cs = getComputedStyle(document.querySelector('.catalog-theme')!)
        const body = getComputedStyle(document.body)
        return {
          esquema: cs.colorScheme,
          fondo: `${body.backgroundColor} ${body.backgroundImage}`,
          ...Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(n).trim()])),
        }
      }, CATALOG_VARS)
      const arriba = {
        variables,
        cabecera: await fingerprint(header),
        avatar: await fingerprint(header.locator('span[aria-hidden="true"]').first()),
        etiqueta: await fingerprint(pill),
        punto: await fingerprint(pill.locator('span').first()),
        resumen: await fingerprint(summary),
        burbujas: await Promise.all(
          (await summary.locator('span[aria-hidden="true"]').all()).map((b) => fingerprint(b)),
        ),
        cifraPrincipal: await fingerprint(summary.getByTestId('catalog-stat-value').first()),
        boleta: { reposo: cardRest, encima: cardHover },
        aviso: await fingerprint(notice),
        avisoIcono: await fingerprint(notice.locator('svg').first()),
        buscadorPortada: await fingerprint(main.locator('[data-slot="input"]').first()),
      }
      // El buscador de la cabecera solo existe cuando el de la portada se pierde de vista.
      await page.setViewportSize({ width: 1280, height: 420 })
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      const docked = header.locator('[data-slot="input"]')
      await expect(docked).toBeVisible()
      const huella = { ...arriba, buscadorCabecera: await fingerprint(docked) }
      expect(JSON.stringify(huella, null, 2)).toMatchSnapshot('motor-apagado-catalogo-piezas.json')
    })
  })

  test.describe('carrito del portal del comprador (B05.3)', () => {
    let fx: CartFixture
    test.beforeAll(async () => {
      fx = await mountCartCatalogs(`h${Date.now().toString(36)}`)
    })
    test.afterAll(async () => {
      if (fx) await unmountCartCatalogs(fx)
    })

    test('la barra del catálogo, «En tu carrito» y la barra del carrito a 390 px', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 })
      await page.context().clearCookies()
      const weekly = fx.weeklies[0]!
      await seedLocalCart(page, fx.slug, [{ daily: fx.daily, weekly }])
      await page.goto(`/catalogo/${fx.slug}?q=${fx.daily}`)
      const inCart = page.getByRole('button', {
        name: `En tu carrito la boleta ${fx.daily} / ${weekly}`,
      })
      await expect(inCart).toBeVisible()
      const bar = page
        .locator('div.fixed')
        .filter({ has: page.getByRole('link', { name: 'Ver carrito' }) })
      await expect(bar).toBeVisible()
      await page.mouse.move(0, 0)
      // Se pinta «Agregar» y, al leer lo elegido, pasa a «En tu carrito»: se espera la transición.
      await settle(inCart)
      await settle(bar)
      const catalogo = {
        enTuCarrito: await fingerprint(inCart),
        enTuCarritoIcono: await fingerprint(inCart.locator('svg').first()),
        barra: await fingerprint(bar),
        barraIcono: await fingerprint(bar.locator('svg').first()),
      }

      await seedLocalCart(
        page,
        fx.slug,
        fx.weeklies.map((w) => ({ daily: fx.daily, weekly: w })),
      )
      await page.setViewportSize({ width: 390, height: 800 })
      await page.goto(`/catalogo/${fx.slug}/carrito`)
      const barra = page.getByTestId('carrito-barra')
      await expect(barra).toBeVisible()
      await settle(barra)
      const carrito = {
        barra: await fingerprint(barra),
        continuar: await fingerprint(barra.getByRole('link', { name: 'Continuar', exact: true })),
        fondo: await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
      }
      expect(JSON.stringify({ catalogo, carrito }, null, 2)).toMatchSnapshot(
        'motor-apagado-carrito.json',
      )
    })
  })

  /*
   * B05.4 (D-299): el portal del comprador. La huella se tomó ANTES de tocar el código; las
   * piezas que la fase pasa a tokens (tarjetas, cabecera, navegación, ayudas, cuentas de pago)
   * tienen que salir idénticas sin el motor.
   */
  test.describe('portal del comprador (B05.4)', () => {
    let pago: PagoContext
    let enProceso: string
    test.beforeAll(async () => {
      pago = await prepararPago(2)
      await crearCuentas(pago)
      const confirmada = await crearSolicitud(pago.ana.email, pago.diarios.slice(0, 1))
      await atender(confirmada, ['assign'])
      enProceso = await crearSolicitud(pago.ana.email, pago.diarios.slice(1, 2))
    })
    test.afterAll(async () => {
      await limpiarPago(pago)
    })

    test('ingreso, textos legales, Mis boletas, la compra, su pago y la navegación', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 })
      await page.context().clearCookies()

      await page.goto('/comprador/terminos')
      const legal = { tarjeta: await fingerprint(page.locator('[data-slot="card"]').first()) }

      await page.goto('/comprador/ingresar')
      const entrada = { tarjeta: await fingerprint(page.locator('[data-slot="card"]').first()) }
      await ingresarComprador(page, pago.ana.email)
      await page.waitForURL('**/comprador/boletas')

      const header = page.locator('header').first()
      const activa = header.locator('nav a[aria-current="page"]')
      await expect(activa).toBeVisible()
      const boleta = page
        .locator('li')
        .filter({ has: page.locator('a[href^="/comprador/boletas/"]') })
      const compra = page
        .locator('li')
        .filter({ has: page.locator(`a[href="/comprador/solicitudes/${enProceso}"]`) })
      await expect(boleta.first()).toBeVisible()
      await expect(compra.first()).toBeVisible()
      await page.mouse.move(0, 0)
      const campana = page.locator('[data-notification-bell]').first()
      await page.keyboard.press('Tab')
      await campana.focus()
      // El anillo de foco de `Button` tiene transición: se mide al terminar.
      await settle(campana)
      await settle(activa)
      const boletas = {
        cabecera: await fingerprint(header),
        navegacionActiva: await fingerprint(activa),
        boleta: await fingerprint(boleta.first()),
        compra: await fingerprint(compra.first()),
        campanaFoco: await fingerprint(campana),
      }

      const detalle = boleta.first().locator('a[href^="/comprador/boletas/"]')
      await detalle.click()
      await page.waitForURL('**/comprador/boletas/*')
      const boletaDetalle = {
        tarjeta: await fingerprint(page.locator('main [data-slot="card"]').first()),
      }

      await page.goto(`/comprador/solicitudes/${enProceso}`)
      const ayuda = page.locator('main details').first()
      await ayuda.locator('summary').click()
      const masAyuda = ayuda.locator('[data-help-button]')
      await expect(masAyuda).toBeVisible()
      await page.keyboard.press('Tab')
      await masAyuda.focus()
      await settle(masAyuda)
      const solicitud = {
        tarjeta: await fingerprint(page.locator('main [data-slot="card"]').first()),
        ayuda: await fingerprint(ayuda),
        masAyudaFoco: await fingerprint(masAyuda),
      }

      await page.goto(`/comprador/solicitudes/${enProceso}/pago`)
      const cuentas = page.locator('section[aria-labelledby="cuentas-para-pagar"]').first()
      const cuenta = cuentas.locator('article').first()
      await expect(cuenta).toBeVisible()
      const botonAyuda = page.locator('[data-help-button="buyer.payment.how"]').first()
      await page.mouse.move(0, 0)
      await page.keyboard.press('Tab')
      await botonAyuda.focus()
      await settle(botonAyuda)
      const pagoHuella = {
        cuentas: await fingerprint(cuentas),
        cuenta: await fingerprint(cuenta),
        ayudaFoco: await fingerprint(botonAyuda),
      }

      await page.setViewportSize({ width: 390, height: 800 })
      await page.goto('/comprador/cuenta')
      const abajo = page.locator('nav.fixed a[aria-current="page"] > span')
      await expect(abajo).toBeVisible()
      const movil = {
        navegacionAbajo: await fingerprint(page.locator('nav.fixed').first()),
        activaAbajo: await fingerprint(abajo),
        cuenta: await fingerprint(page.locator('main [data-slot="card"]').first()),
      }

      expect(
        JSON.stringify(
          { legal, entrada, boletas, boletaDetalle, solicitud, pago: pagoHuella, movil },
          null,
          2,
        ),
      ).toMatchSnapshot('motor-apagado-comprador.json')
    })
  })

  /*
   * B05.5 (D-300): el portal del dueño y del administrador. La huella se tomó ANTES de tocar el
   * código: el selector del modo de creación (`CreationModeSwitch`, I-242), los enlaces con foco
   * propio que ganan la marca del motor y la cuenta de un vendedor, que pasa al contexto de pago
   * (su disposición no puede moverse).
   */
  test('dueño: modo de creación, enlaces con foco propio y la cuenta de un vendedor (B05.5)', async ({
    page,
  }) => {
    const refs = await loadSeedRefs()
    await page.setViewportSize({ width: 1280, height: 800 })
    await loginAs(page, ACCOUNTS.owner)

    await page.goto(`/owner/tickets/bulk?raffleId=${refs.raffleId}`)
    const modos = page.getByRole('navigation', { name: 'Cómo quieres crear las boletas' })
    const actual = modos.locator('a[aria-current="page"]')
    const otro = modos.locator('a:not([aria-current])')
    await expect(actual).toBeVisible()
    const modo = {
      lista: await fingerprint(modos.locator('ul')),
      actual: await fingerprint(actual),
      otro: await states(page, otro, actual),
    }

    // Desde dónde se llega con el teclado (`states`): el menú de usuario, en los dos anchos.
    const desde = page.getByRole('button', { name: /Menú de usuario/ }).filter({ visible: true })

    // La rifa, fijada: sin ella la lista abre la más reciente, y en la E2E completa otras pruebas
    // crean rifas sin cuentas (falló así en la regresión de B05.5).
    await page.goto(`/owner/settlements?raffleId=${refs.raffleId}`)
    const revisar = page.locator('main table a[href^="/owner/settlements/"]').first()
    await expect(revisar).toBeVisible()
    const cuentas = { revisar: await states(page, revisar, desde.first()) }

    await page.goto(`/owner/settlements/${refs.sellerId}?raffleId=${refs.raffleId}`)
    await expect(page.locator('main h1').first()).toBeVisible()
    // La disposición de la cuenta: la caja de la página y la de cada bloque suyo (el contexto de
    // pago envuelve con `display: contents` y no puede mover nada).
    const cuenta = await page.locator('main').evaluate((main) => {
      let page: Element | null = main.firstElementChild
      while (page?.classList.contains('contents')) page = page.firstElementChild
      return [page!, ...Array.from(page!.children)].map((el) => {
        const r = el.getBoundingClientRect()
        return `${el.tagName.toLowerCase()} ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}×${Math.round(r.height)}`
      })
    })

    await page.setViewportSize({ width: 390, height: 800 })
    await page.goto(`/owner/tickets/generate?raffleId=${refs.raffleId}`)
    const modosMovil = page.getByRole('navigation', { name: 'Cómo quieres crear las boletas' })
    await expect(modosMovil.locator('a[aria-current="page"]')).toBeVisible()
    const modoMovil = {
      lista: await fingerprint(modosMovil.locator('ul')),
      actual: await fingerprint(modosMovil.locator('a[aria-current="page"]')),
      otro: await fingerprint(modosMovil.locator('a:not([aria-current])')),
    }
    const fila = page.locator('main ul a[href^="/owner/settlements/"]')
    await page.goto(`/owner/settlements?raffleId=${refs.raffleId}`)
    await expect(fila.first()).toBeVisible()
    const movil = { modo: modoMovil, cuenta: await states(page, fila.first(), desde.first()) }

    expect(JSON.stringify({ modo, cuentas, cuenta, movil }, null, 2)).toMatchSnapshot(
      'motor-apagado-dueno.json',
    )
  })

  /*
   * B05.6 (D-301): lo que la fase toca y que sin motor NO puede cambiar, medido ANTES del cambio:
   * la barra del sistema y el manifiesto, las pestañas, la disposición de la cuenta del vendedor,
   * la campana y sus filas en reposo, la fila de una tabla y la opción de una lista en reposo.
   * Las diferencias autorizadas de I-244, I-245 e I-246 (foco y teclado) NO están aquí: las mide
   * `accesibilidad-teclado.spec.ts`.
   */
  test('conformidad: barra del sistema, manifiesto, pestañas, cuenta del vendedor, campana y filas en reposo (B05.6)', async ({
    page,
  }) => {
    const refs = await loadSeedRefs()
    const svc = serviceClient()
    await page.setViewportSize({ width: 1280, height: 800 })

    const manifest = (await (await page.request.get('/manifest.webmanifest')).json()) as Record<
      string,
      unknown
    >
    const barra = {
      ingreso: themeColors(await (await page.request.get('/login')).text()),
      manifiesto: [manifest.theme_color, manifest.background_color],
      portal: [] as string[],
    }

    await loginAs(page, ACCOUNTS.seller)
    barra.portal = themeColors(await (await page.request.get('/seller/dashboard')).text())

    // Las pestañas del diálogo de asignar (las únicas `TabsList` del producto con su sombra).
    const numbers = randomTicketNumbers()
    const ticket = await createTicket(refs, {
      dailyNumber: numbers.daily,
      weeklyNumber: numbers.weekly,
      inventoryStatus: 'available',
    })
    await page.goto(`/seller/tickets/${ticket.id}`)
    await page.getByRole('button', { name: 'Asignar a un cliente' }).click()
    const dialogo = page.getByRole('dialog')
    const activa = dialogo.getByRole('tab', { selected: true })
    const inactiva = dialogo.getByRole('tab', { selected: false })
    await expect(activa).toBeVisible()
    await settle(activa)
    const pestanas = {
      lista: await fingerprint(dialogo.getByRole('tablist')),
      activa: await fingerprint(activa),
      inactiva: await fingerprint(inactiva),
    }
    await page.keyboard.press('Escape')
    await expect(dialogo).toBeHidden()

    // La cuenta del vendedor: la caja de la página y la de cada bloque (el contexto de pago
    // envuelve con `display: contents` y no puede mover nada): su lado, su ancho, su alto y el
    // espacio que lo separa del bloque anterior. El selector de rifa solo sale cuando el vendedor
    // tiene más de una (`raffles.length > 1`), y eso depende de lo que hayan creado otras pruebas
    // de la suite: no entra en la huella, que se tomó con una sola (B05.6).
    await page.goto(`/seller/settlement?raffleId=${refs.raffleId}`)
    await expect(page.locator('main h1').first()).toBeVisible()
    const cuenta = await page.locator('main').evaluate((main) => {
      let first: Element | null = main.firstElementChild
      while (first?.classList.contains('contents')) first = first.firstElementChild
      const box = first!.getBoundingClientRect()
      const out = [`${first!.tagName.toLowerCase()} ${Math.round(box.x)} ${Math.round(box.width)}`]
      let previousBottom = box.y
      for (const el of Array.from(first!.children)) {
        const r = el.getBoundingClientRect()
        const gap = Math.round(r.y - previousBottom)
        previousBottom = r.bottom
        if (el.querySelector('#settlement-raffle')) continue
        out.push(
          `${el.tagName.toLowerCase()} ${Math.round(r.x)} ${Math.round(r.width)}×${Math.round(r.height)} +${gap}`,
        )
      }
      return out
    })

    // La campana con dos avisos sin leer: uno que lleva a un sitio y otro que no.
    await svc.from('notifications').delete().eq('recipient_profile_id', refs.sellerId)
    const { error } = await svc.from('notifications').insert([
      {
        organization_id: refs.organizationId,
        recipient_profile_id: refs.sellerId,
        kind: 'team.member_added',
        data: { parent_name: 'Huella B056', member_name: 'Integrante B056' },
        created_at: '2026-12-01T15:00:00Z',
      },
      {
        organization_id: refs.organizationId,
        recipient_profile_id: refs.sellerId,
        kind: 'seller.handover_received',
        data: { from_name: 'Vendedor B056', tickets: 2, clients: 1 },
        created_at: '2026-12-01T16:00:00Z',
      },
    ])
    if (error) throw new Error(error.message)
    let campana: Record<string, unknown>
    try {
      await page.goto('/seller/dashboard')
      await page.mouse.move(0, 0)
      await page.getByRole('button', { name: /^Novedades: 2 sin leer/ }).click()
      const bandeja = page.getByRole('menu')
      await expect(bandeja).toBeVisible()
      await settle(bandeja)
      const enlace = bandeja.locator('a[href="/seller/clients"]')
      const informativa = bandeja.locator('li').filter({ hasText: 'Huella B056' }).locator('> div')
      campana = {
        bandeja: await fingerprint(bandeja),
        marcar: await fingerprint(bandeja.getByText('Marcar como leídas')),
        enlace: await fingerprint(enlace),
        informativa: await fingerprint(informativa),
        cajas: await bandeja.evaluate((el) =>
          Array.from(el.querySelectorAll('li, a, button')).map((n) => {
            const r = n.getBoundingClientRect()
            return `${n.tagName.toLowerCase()} ${Math.round(r.width)}×${Math.round(r.height)}`
          }),
        ),
      }
      await page.keyboard.press('Escape')
    } finally {
      await svc.from('notifications').delete().eq('recipient_profile_id', refs.sellerId)
    }

    // La opción de una lista (`OptionList`): el cliente al registrar un abono.
    await page.goto('/seller/payments/new')
    const opcion = page.locator('[role="option"]').filter({ visible: true }).first()
    const lista = (await opcion.count()) ? await fingerprint(opcion) : null

    // La fila de una tabla que se abre con el teclado (`DataTable`), en reposo.
    await page.context().clearCookies()
    await loginAs(page, ACCOUNTS.owner)
    await page.goto('/owner/raffles')
    const fila = page.locator('main tr[tabindex="0"]').first()
    await expect(fila).toBeVisible()
    const tabla = { fila: await fingerprint(fila) }

    expect(
      JSON.stringify({ barra, pestanas, cuenta, campana, lista, tabla }, null, 2),
    ).toMatchSnapshot('motor-apagado-conformidad.json')
  })
})

/* ------------------------------------------------------------------------- */

test.describe('laboratorio: los componentes compartidos heredan la identidad', () => {
  test.skip(!LAB, 'Solo con RIFAS_BRAND_ENGINE=lab.')

  for (const id of BRAND_IDS) {
    for (const appearance of ['light', 'dark'] as const) {
      test(`${id} ${appearance}: estados del registro, elevación, campo y foco con contorno`, async ({
        page,
      }, testInfo) => {
        const v = registry.themes[id][appearance]
        await page.setViewportSize({ width: 1280, height: 800 })
        await setLabCookie(page, `${id}.${appearance}`)
        await page.goto('/login')

        const email = page.getByLabel('Correo electrónico')
        const button = page.getByRole('button', { name: 'Ingresar' })
        const boton = await states(page, button, email)
        const campo = await states(page, email, page.getByLabel('Contraseña'))
        const card = await fingerprint(page.locator('[data-slot="card"]').first())

        // Botón principal: reposo, encima y pulsado son los TRES roles del registro.
        expect(boton.rest.background).toBe(rgb(v['action-primary']!))
        expect(boton.hover.background).toBe(rgb(v['action-hover']!))
        expect(boton.pressed.background).toBe(rgb(v['action-active']!))
        for (const state of [boton.rest, boton.hover, boton.pressed]) {
          expect(state.color).toBe(rgb(v['action-on']!))
          expect(contrast(state.color, state.background)).toBeGreaterThanOrEqual(4.5)
        }
        // Movimiento funcional del registro: 120 ms.
        expect(boton.rest.transition).toMatch(/0\.12s$/)
        // Controles planos (B03-T §3): sin sombra.
        expect(visibleShadows(boton.rest.shadow)).toEqual([])
        expect(visibleShadows(campo.rest.shadow)).toEqual([])

        // Foco: el contorno del Playground —3 px separado 3 (D-297)— del color de foco de la
        // identidad, y sin el halo translúcido (que bajaba de 3:1 sobre el lienzo).
        for (const focus of [boton.focus, campo.focus]) {
          expect(focus.outline).toBe(`3px solid ${rgb(v['focus-ring']!)} 3px`)
          expect(visibleShadows(focus.shadow)).toEqual([])
        }
        expect(contrast(rgb(v['focus-ring']!), rgb(v['surface-canvas']!))).toBeGreaterThanOrEqual(3)
        expect(contrast(rgb(v['focus-ring']!), rgb(v['surface-card']!))).toBeGreaterThanOrEqual(3)

        // El campo es una superficie de tarjeta con borde de control (Playground de B03-T).
        expect(campo.rest.background).toBe(rgb(v['surface-card']!))
        expect(campo.rest.border).toBe(`1px solid ${rgb(v['border-control']!)}`)

        // La tarjeta, con la elevación aprobada (B03-T §3).
        expect(visibleShadows(card.shadow)).toEqual([
          appearance === 'light'
            ? 'rgba(0, 0, 0, 0.05) 0px 3px 12px 0px'
            : 'rgba(0, 0, 0, 0.27) 0px 4px 18px 0px',
        ])
        expect(card.background).toBe(rgb(v['surface-card']!))

        await page.mouse.move(0, 0)
        await saveEvidence(page, testInfo, `${id}-${appearance}-ingreso`)
      })
    }
  }

  for (const [id, appearance] of [
    ['03C', 'light'],
    ['02B', 'dark'],
  ] as const) {
    test(`${id} ${appearance}: menú, lista y casilla del panel con la elevación y la superficie`, async ({
      page,
    }, testInfo) => {
      const v = registry.themes[id][appearance]
      await page.setViewportSize({ width: 1280, height: 800 })
      await loginAs(page, ACCOUNTS.seller)
      await setLabCookie(page, `${id}.${appearance}`)
      await page.goto('/seller/tickets')

      const trigger = page.locator('[data-slot="select-trigger"]').filter({ visible: true }).first()
      const orden = await fingerprint(trigger)
      expect(orden.background).toBe(rgb(v['surface-card']!))
      expect(visibleShadows(orden.shadow)).toEqual([])

      const checkbox = page.locator('[data-slot="checkbox"]').filter({ visible: true }).first()
      if (await checkbox.count()) {
        const casilla = await fingerprint(checkbox)
        expect(casilla.border).toBe(`1px solid ${rgb(v['border-control']!)}`)
        expect(
          contrast(rgb(v['border-control']!), rgb(v['surface-canvas']!)),
        ).toBeGreaterThanOrEqual(3)
      }

      await page.getByRole('button', { name: /Menú de usuario/ }).click()
      const menu = page.getByRole('menu')
      await expect(menu).toBeVisible()
      await settle(menu)
      const menuHuella = await fingerprint(menu)
      expect(menuHuella.background).toBe(rgb(v['surface-card']!))
      expect(visibleShadows(menuHuella.shadow)).toEqual([
        `rgba(3, 3, 3, ${appearance === 'light' ? '0.2' : '0.6'}) 0px 12px 32px 0px`,
      ])
      await expect(menu.getByRole('menuitem')).not.toHaveCount(0)
      // Cada opción visible recibe su propio toque: nada la tapa. El menú se desplaza por dentro
      // cuando no cabe (alto disponible de Radix): cada opción se trae a la vista antes. Las del
      // grupo de navegación del teléfono (`md:hidden` en `UserMenu`) no se pintan en escritorio.
      const blocked = await menu.evaluate((root) =>
        [...root.querySelectorAll<HTMLElement>('[role="menuitem"]')]
          .filter((item) => item.getClientRects().length > 0)
          .filter((item) => {
            item.scrollIntoView({ block: 'nearest' })
            const box = item.getBoundingClientRect()
            const hit = document.elementFromPoint(
              box.left + box.width / 2,
              box.top + box.height / 2,
            )
            return !hit || !item.contains(hit)
          })
          .map((item) => item.textContent?.trim()),
      )
      expect(blocked).toEqual([])
      await saveEvidence(page, testInfo, `${id}-${appearance}-panel-menu`)
      await page.keyboard.press('Escape')
    })
  }

  for (const [id, appearance] of [
    ['03A', 'light'],
    ['02A', 'dark'],
  ] as const) {
    test(`${id} ${appearance}: el diálogo es una tarjeta elevada y cabe a 320 px`, async ({
      page,
    }, testInfo) => {
      const v = registry.themes[id][appearance]
      const refs = await loadSeedRefs()
      await loginAs(page, ACCOUNTS.owner)
      await setLabCookie(page, `${id}.${appearance}`)
      for (const width of [1280, 320] as const) {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(`/owner/sellers/${refs.sellerId}`)
        await page.getByRole('button', { name: 'Configurar catálogo' }).click()
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        await settle(dialog)
        const huella = await fingerprint(dialog)
        expect(huella.background).toBe(rgb(v['surface-card']!))
        expect(huella.radius).toBe('14px')
        expect(visibleShadows(huella.shadow)).toEqual([
          `rgba(3, 3, 3, ${appearance === 'light' ? '0.2' : '0.6'}) 0px 12px 32px 0px`,
        ])
        // Un botón de contorno se reconoce por su borde de control (no por el borde sutil).
        const outline = dialog.locator('[data-slot="button"][data-variant="outline"]').first()
        if (await outline.count()) {
          const o = await fingerprint(outline)
          expect(o.border).toBe(`1px solid ${rgb(v['border-control']!)}`)
          expect(o.background).toBe(rgb(v['surface-card']!))
        }
        const box = (await dialog.boundingBox())!
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(width)
        expect(await overflow(page)).toBeLessThanOrEqual(0)
        await saveEvidence(page, testInfo, `${id}-${appearance}-dialogo-${width}`)
        await page.keyboard.press('Escape')
        await expect(dialog).toBeHidden()
      }
    })
  }

  // B05.2 (D-297): las piezas del vendedor con elevación propia, y el foco de 3 px en los
  // campos compuestos. Dos combinaciones representativas, como el menú del panel.
  for (const [id, appearance] of [
    ['03C', 'light'],
    ['02B', 'dark'],
  ] as const) {
    test(`${id} ${appearance}: barras y paneles del vendedor con la elevación de las extensiones`, async ({
      page,
    }, testInfo) => {
      const v = registry.themes[id][appearance]
      const floating = `rgba(3, 3, 3, ${appearance === 'light' ? '0.2' : '0.6'}) 0px 12px 32px 0px`
      const bar =
        appearance === 'light'
          ? 'rgba(0, 0, 0, 0.05) 0px -3px 12px 0px'
          : 'rgba(0, 0, 0, 0.27) 0px -4px 18px 0px'
      const refs = await loadSeedRefs()
      const today = todayBogota()
      const scheduleId = await insertSchedule({
        lottery: 'meta',
        draw: `${today}-m`,
        referenceDate: today,
        officialAt: `${today}T22:50:00-05:00`,
        status: 'completed',
      })
      await insertResult(scheduleId, '0046', '045')
      try {
        await loginAs(page, ACCOUNTS.seller)
        await setLabCookie(page, `${id}.${appearance}`)

        // Detalle de loterías: flota sobre el panel.
        await page.setViewportSize({ width: 1280, height: 800 })
        await page.goto('/seller/dashboard')
        await page.locator('[data-slot="lottery-detail-trigger"]').first().click()
        const detalle = page.locator('[data-slot="lottery-detail"]')
        await expect(detalle).toBeVisible()
        expect(visibleShadows((await fingerprint(detalle)).shadow)).toEqual([floating])
        await saveEvidence(page, testInfo, `${id}-${appearance}-detalle-loterias`)
        await page.keyboard.press('Escape')

        // Barra de selección (solo en el teléfono; se mide montada).
        await page.goto('/seller/tickets')
        await page.locator('[data-slot="checkbox"]').filter({ visible: true }).nth(1).click()
        const seleccion = page.locator('[data-selection-bar]')
        await expect(seleccion).toHaveCount(1)
        expect(visibleShadows((await fingerprint(seleccion)).shadow)).toEqual([bar])

        // Barra del abono, en el teléfono: la misma elevación de barra.
        const cliente = await createClientFor(refs, unique('Barra laboratorio'))
        const numbers = randomTicketNumbers()
        await createAssignedTicket(refs, {
          dailyNumber: numbers.daily,
          weeklyNumber: numbers.weekly,
          clientId: cliente.id,
          salePrice: await raffleTicketPrice(refs),
        })
        await page.setViewportSize({ width: 390, height: 844 })
        await page.goto(`/seller/payments/new?clientId=${cliente.id}`)
        const abono = page.locator('[data-mobile-review-bar]')
        await expect(abono).toBeVisible()
        const abonoHuella = await fingerprint(abono)
        expect(visibleShadows(abonoHuella.shadow)).toEqual([bar])
        expect(abonoHuella.background).toBe(rgb(v['surface-card']!))
        expect(await overflow(page)).toBeLessThanOrEqual(0)
        await saveEvidence(page, testInfo, `${id}-${appearance}-barra-abono-390`)

        // Menú lateral flotante, donde no cabe abierto.
        await page.setViewportSize({ width: 1100, height: 900 })
        await page.goto('/seller/tickets')
        await page.getByRole('button', { name: 'Abrir el menú' }).click()
        const lateral = page.locator('[data-tour="nav-sidebar"]')
        await expect(lateral).toHaveAttribute('data-sidebar-overlay', '')
        await settle(lateral)
        expect(visibleShadows((await fingerprint(lateral)).shadow)).toEqual([floating])
        await saveEvidence(page, testInfo, `${id}-${appearance}-menu-lateral-1100`)
      } finally {
        await deleteFixtures()
      }
    })

    test(`${id} ${appearance}: el paso del recorrido flota con la elevación flotante`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width: 1280, height: 800 })
      await setLabCookie(page, `${id}.${appearance}`)
      await loginAs(page, ACCOUNTS.seller, { withTour: true })
      const paso = page.getByRole('dialog').filter({ hasText: /Paso \d+ de \d+/ })
      await expect(paso).toBeVisible()
      await settle(paso)
      expect(visibleShadows((await fingerprint(paso)).shadow)).toEqual([
        `rgba(3, 3, 3, ${appearance === 'light' ? '0.2' : '0.6'}) 0px 12px 32px 0px`,
      ])
      await saveEvidence(page, testInfo, `${id}-${appearance}-recorrido`)
    })

    test(`${id} ${appearance}: foco de 3 px en campos compuestos, sin recortes`, async ({
      page,
    }, testInfo) => {
      const v = registry.themes[id][appearance]
      const ring = `3px solid ${rgb(v['focus-ring']!)} 3px`
      await page.setViewportSize({ width: 390, height: 844 })
      await setLabCookie(page, `${id}.${appearance}`)
      await page.goto('/login')
      const password = page.getByLabel('Contraseña')
      const eye = page.getByRole('button', { name: /Mostrar contraseña/ })
      // Con el teclado (Chromium conserva `:focus-visible` al mover el foco por código después de
      // una tecla); del campo, con Tab, al ojo, que es lo siguiente.
      await page.getByLabel('Correo electrónico').focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      await password.focus()
      await expect(password).toBeFocused()
      await settle(password)
      expect((await fingerprint(password)).outline).toBe(ring)
      expect(await clippedFocus(password)).toEqual([])
      await page.keyboard.press('Tab')
      await expect(eye).toBeFocused()
      // El botón anima su contorno (`transition-all`, 120 ms): se lee al terminar.
      await settle(eye)
      expect((await fingerprint(eye)).outline).toBe(ring)
      expect(await clippedFocus(eye)).toEqual([])
      await saveEvidence(page, testInfo, `${id}-${appearance}-foco-contrasena-390`)

      // Una lista y un campo con acción dentro de un formulario del vendedor.
      await loginAs(page, ACCOUNTS.seller)
      await setLabCookie(page, `${id}.${appearance}`)
      await page.goto('/seller/inventory')
      const campo = page.getByLabel('Número diario')
      await campo.focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      await expect(campo).toBeFocused()
      await settle(campo)
      expect((await fingerprint(campo)).outline).toBe(ring)
      expect(await clippedFocus(campo)).toEqual([])
      const lista = page.locator('[data-slot="select-trigger"]').filter({ visible: true }).first()
      await lista.focus()
      await settle(lista)
      expect((await fingerprint(lista)).outline).toBe(ring)
      expect(await clippedFocus(lista)).toEqual([])
      await saveEvidence(page, testInfo, `${id}-${appearance}-foco-lista-390`)
    })
  }

  test('movimiento reducido: los componentes dejan de animar', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await setLabCookie(page, '03C.light')
    await page.goto('/login')
    const button = page.getByRole('button', { name: 'Ingresar' })
    expect((await fingerprint(button)).transition).toMatch(/ 0s$/)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.reload()
    expect((await fingerprint(button)).transition).toMatch(/0\.12s$/)
  })

  test('sin desbordes a 320, 390, 768 y 1440 px: panel, boletas, clientes, abono y reportes, claro y oscuro', async ({
    page,
  }) => {
    await loginAs(page, ACCOUNTS.seller)
    for (const value of ['03C.light', '02B.dark']) {
      await setLabCookie(page, value)
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 })
        // B05.2: y las del vendedor con barra fija, formulario o tabla (clientes, abono, reportes).
        for (const target of [
          '/seller/tickets',
          '/seller/dashboard',
          '/seller/clients',
          '/seller/payments/new',
          '/seller/reports',
        ]) {
          await page.goto(target)
          expect(await overflow(page), `${value} ${width} ${target}`).toBeLessThanOrEqual(0)
        }
      }
    }
  })

  test.describe('catálogo', () => {
    let fixture: CatalogFixture
    test.beforeAll(async () => {
      fixture = await montarCatalogo()
    })
    test.afterAll(async () => {
      await desmontarCatalogo(fixture)
    })

    test('la apariencia oscura del catálogo es la misma que la forzada: aplica `dark:`', async ({
      page,
    }) => {
      await abrirSinSesion(page, '/login')
      await setLabCookie(page, '02A.')
      await page.goto(`/catalogo/${CATALOG_SLUG}`)
      const dark = registry.themes['02A'].dark
      const probe = await page.evaluate(() => {
        const span = document.createElement('span')
        span.className = 'dark:text-muted-foreground'
        document.querySelector('main')!.appendChild(span)
        const color = getComputedStyle(span).color
        span.remove()
        return color
      })
      expect(probe).toBe(rgb(dark['text-secondary']!))
      // Los campos del catálogo traen su propia superficie de vidrio (`className` de quien
      // llama, que gana a propósito): su adaptación es del catálogo (B05.3, I-242), no de aquí.
    })

    for (const width of [320, 390, 768, 1440]) {
      test(`sin desborde a ${width} px en el catálogo (03C)`, async ({ page }) => {
        await abrirSinSesion(page, '/login')
        await setLabCookie(page, '03C.')
        await page.setViewportSize({ width, height: 900 })
        await page.goto(`/catalogo/${CATALOG_SLUG}`)
        expect(await overflow(page)).toBeLessThanOrEqual(0)
      })
    }

    for (const id of BRAND_IDS) {
      test(`${id}: la tarjeta translúcida de cifras a 1440 px, con la órbita detrás, se lee`, async ({
        page,
      }, testInfo) => {
        await abrirSinSesion(page, '/login')
        await setLabCookie(page, `${id}.`)
        await page.setViewportSize({ width: 1440, height: 900 })
        await page.goto(`/catalogo/${CATALOG_SLUG}`)
        await page.evaluate(() => window.scrollTo(0, 0))
        const values = page.locator('[data-testid="catalog-stat-value"]')
        await expect(values.first()).toBeVisible()
        const count = await values.count()
        for (let i = 0; i < count; i++) {
          const value = values.nth(i)
          const label = value.locator('xpath=following-sibling::p[1]')
          await effectsKeepContrast(page, value, `${id} 1440 cifra ${i + 1}`, testInfo, 'B05.1')
          if (await label.count()) {
            await effectsKeepContrast(
              page,
              label,
              `${id} 1440 etiqueta ${i + 1}`,
              testInfo,
              'B05.1',
            )
          }
        }
        await page.evaluate(() => window.scrollTo(0, 0))
        await saveEvidence(page, testInfo, `${id}-catalogo-cifras-1440`)
      })
    }

    /* ---- B05.3 (D-298): claro y oscuro, vidrio, barra del sistema y foco ---------------- */

    for (const id of BRAND_IDS) {
      for (const appearance of ['light', 'dark'] as const) {
        test(`${id} ${appearance}: el catálogo sigue la apariencia desde el HTML, con su barra del sistema y su contraste (B05.3)`, async ({
          page,
        }, testInfo) => {
          const v = registry.themes[id][appearance]
          await abrirSinSesion(page, '/login')
          await setLabCookie(page, `${id}.${appearance}`)
          await page.setViewportSize({ width: 390, height: 844 })
          const response = await page.goto(`/catalogo/${CATALOG_SLUG}`)
          // Sin parpadeo: la apariencia y la barra del sistema llegan en el HTML del servidor.
          const html = await response!.text()
          expect(html).toMatch(new RegExp(`<html[^>]*data-appearance="${appearance}"`))
          const canvas = v['surface-canvas']!.toLowerCase()
          expect(themeColors(html)).toEqual([canvas])
          const resolved = await page.evaluate(() => {
            const cs = getComputedStyle(document.querySelector('.catalog-theme')!)
            const probe = document.createElement('span')
            probe.className = 'text-foreground dark:text-muted-foreground'
            document.querySelector('main')!.appendChild(probe)
            const variant = getComputedStyle(probe).color
            probe.remove()
            return {
              scheme: cs.colorScheme,
              canvas: cs.getPropertyValue('--background').trim(),
              body: getComputedStyle(document.body).backgroundColor,
              variant,
            }
          })
          expect(resolved.scheme).toBe(appearance)
          expect(resolved.canvas).toBe(canvas)
          expect(resolved.body).toBe(rgb(v['surface-canvas']!))
          // `dark:` aplica en la oscura y no en la clara.
          expect(resolved.variant).toBe(
            rgb(appearance === 'dark' ? v['text-secondary']! : v['text-primary']!),
          )

          // Contraste sobre lo que hay detrás de verdad (escena, velo, foto del premio), con
          // efectos y sin ellos. La etiqueta se mide sin su borde ni su punto, que no son texto.
          const main = page.locator('main')
          const pill = main.getByText('Catálogo público', { exact: true }).first()
          await pill.evaluate((el) => {
            ;(el as HTMLElement).style.setProperty('border-color', 'transparent', 'important')
            ;(el.firstElementChild as HTMLElement).style.visibility = 'hidden'
          })
          const etiqueta = await effectsKeepContrast(
            page,
            pill,
            `${id} ${appearance} etiqueta`,
            testInfo,
            'B05.3',
          )
          await pill.evaluate((el) => {
            ;(el as HTMLElement).style.removeProperty('border-color')
            ;(el.firstElementChild as HTMLElement).style.visibility = ''
          })
          const card = main
            .locator('li')
            .filter({ has: page.getByRole('link', { name: /^Solicitar por WhatsApp/ }) })
            .first()
          const numero = await effectsKeepContrast(
            page,
            card.locator('p').first(),
            `${id} ${appearance} número de la boleta`,
            testInfo,
            'B05.3',
          )
          const cifra = await effectsKeepContrast(
            page,
            page.getByTestId('catalog-stat-value').first(),
            `${id} ${appearance} cifra principal`,
            testInfo,
            'B05.3',
          )
          const aviso = await effectsKeepContrast(
            page,
            main.locator('p').filter({ hasText: 'no aparta el número' }).locator('span').first(),
            `${id} ${appearance} aviso`,
            testInfo,
            'B05.3',
          )
          for (const medida of [etiqueta, numero, cifra, aviso]) {
            expect(medida.withFx).toBeGreaterThanOrEqual(medida.min)
          }

          // Vidrio: la boleta es la tarjeta de la identidad (opaca en claro, al 84 % en oscuro),
          // con el borde de marca al 45 % y sin desenfoque.
          const glass = await card.evaluate((el) => {
            const cs = getComputedStyle(el)
            return {
              background: cs.backgroundColor,
              border: cs.borderTopColor,
              blur: cs.backdropFilter,
            }
          })
          if (appearance === 'light') expect(glass.background).toBe(rgb(v['surface-card']!))
          else expect(glass.background).toMatch(/\/ 0\.84\)$/)
          expect(glass.border).toMatch(/\/ 0\.45\)$/)
          expect(glass.blur).toBe('none')

          await page.evaluate(() => window.scrollTo(0, 0))
          await saveEvidence(page, testInfo, `${id}-${appearance}-catalogo-390`)
          // La rejilla arriba, para que la captura muestre las boletas y no repita la portada.
          await card.evaluate((el) => el.scrollIntoView({ block: 'start' }))
          await saveEvidence(page, testInfo, `${id}-${appearance}-boletas-390`)
          await page.setViewportSize({ width: 1440, height: 900 })
          // Con el ancho nuevo, `<picture>` cambia a la foto de escritorio: sin esperar a que se
          // cargue y se decodifique, la captura sale sin el premio (lo midió una sonda: la foto
          // estaba en la página y la captura llegaba antes de pintarla).
          const premio = page.locator('section picture img')
          await expect
            .poll(() => premio.evaluate((el) => (el as HTMLImageElement).currentSrc))
            .toContain('desktop')
          await premio.evaluate((el) => (el as HTMLImageElement).decode())
          await page.evaluate(() => window.scrollTo(0, 0))
          await saveEvidence(page, testInfo, `${id}-${appearance}-catalogo-1440`)
        })
      }
    }

    /* ---- B05.4 (D-299): la foto del premio en la clara --------------------------------- */

    for (const width of [320, 390, 768, 1440]) {
      test(`clara a ${width} px: el texto de la portada se lee sobre la foto y la foto conserva su color (B05.4)`, async ({
        page,
      }, testInfo) => {
        test.setTimeout(120_000)
        await abrirSinSesion(page, '/login')
        await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
        for (const id of BRAND_IDS) {
          await setLabCookie(page, `${id}.light`)
          await page.goto(`/catalogo/${CATALOG_SLUG}`)
          const premio = page.locator('section picture img')
          await expect
            .poll(() => premio.evaluate((el) => (el as HTMLImageElement).currentSrc))
            .toContain(width < 768 ? 'mobile' : 'desktop')
          await premio.evaluate((el) => (el as HTMLImageElement).decode())
          await page.evaluate(() => window.scrollTo(0, 0))
          const hero = page.locator('main section').first()
          const chip = hero.locator('p').first()
          const [titulo, rifa, intro] = await Promise.all([
            textOnly(hero.locator('h1 > span').first()),
            textOnly(hero.locator('h1 > span').nth(1)),
            textOnly(hero.locator('h1 + p')),
          ])
          const buscador = hero.locator('h1 + p + div')
          // La etiqueta se mide sin su borde ni su punto, que no son texto (como en B05.3).
          await chip.evaluate((el) => {
            ;(el as HTMLElement).style.setProperty('border-color', 'transparent', 'important')
            ;(el.firstElementChild as HTMLElement).style.visibility = 'hidden'
          })
          const medidas: string[] = []
          for (const [nombre, texto] of [
            ['etiqueta', chip],
            ['título', titulo],
            ['rifa', rifa],
            ['subtítulo', intro],
          ] as const) {
            const medida = await worstContrast(page, texto)
            medidas.push(`${nombre} ${medida.toFixed(2)}`)
            expect(medida, `${id} ${width} ${nombre}`).toBeGreaterThanOrEqual(
              await threshold(texto),
            )
          }
          await chip.evaluate((el) => {
            ;(el as HTMLElement).style.removeProperty('border-color')
            ;(el.firstElementChild as HTMLElement).style.visibility = ''
          })
          await page.evaluate(() => window.scrollTo(0, 0))
          const texto = [chip, titulo, rifa, intro, buscador]
          const color = await photoColorKept(page, hero, texto)
          // El velo de B05.3 en la clara era el de la oscura: se pone en línea para compararlo.
          const veil = hero.locator('.catalog-hero-veil')
          await veil.evaluate((el, values) => {
            for (const [name, value] of Object.entries(values))
              (el as HTMLElement).style.setProperty(`--hero-veil-${name}`, value)
          }, heroVeil.dark)
          const antes = await photoColorKept(page, hero, texto)
          await veil.evaluate((el) => el.removeAttribute('style'))
          testInfo.annotations.push({
            type: 'portada clara',
            description: `${id} ${width}: ${medidas.join(' · ')} · color de la foto ${color} (B05.3: ${antes})`,
          })
          console.log(
            `[portada B05.4] ${id} ${width}: ${medidas.join(' · ')} · color ${color} (B05.3 ${antes})`,
          )
          // En escritorio, donde la foto rodea el texto, conserva claramente más color que en B05.3.
          if (width === 1440) expect(color, `${id} ${width}`).toBeGreaterThan(antes + 0.1)
          if (width === 390 || width === 1440)
            await saveEvidence(page, testInfo, `${id}-light-portada-${width}`)
        }
      })
    }

    test('sin apariencia pedida, el catálogo es oscuro y los portales, claros, con el lienzo de la identidad (03A, B05.3; raíz B05.6)', async ({
      page,
    }) => {
      const v = registry.themes['03A'].dark
      await abrirSinSesion(page, '/login')
      await setLabCookie(page, '03A.')
      const response = await page.goto(`/catalogo/${CATALOG_SLUG}`)
      const html = await response!.text()
      expect(html).not.toMatch(/<html[^>]*data-appearance=/)
      expect(themeColors(html)).toEqual([v['surface-canvas']!.toLowerCase()])
      expect(
        await page.evaluate(
          () => getComputedStyle(document.querySelector('.catalog-theme')!).colorScheme,
        ),
      ).toBe('dark')
      // Fuera del catálogo, la barra del sistema es el lienzo claro de la identidad: desde B05.6
      // (D-301) la raíz deja el blanco fijo cuando hay motor.
      const login = await (await page.goto('/login'))!.text()
      expect(themeColors(login)).toEqual([
        registry.themes['03A'].light['surface-canvas']!.toLowerCase(),
      ])
    })

    for (const appearance of ['light', 'dark'] as const) {
      test(`sin desborde a 320, 390, 768 y 1440 px en el catálogo, ${appearance} (02B, B05.3)`, async ({
        page,
      }) => {
        await abrirSinSesion(page, '/login')
        await setLabCookie(page, `02B.${appearance}`)
        for (const width of [320, 390, 768, 1440]) {
          await page.setViewportSize({ width, height: 900 })
          await page.goto(`/catalogo/${CATALOG_SLUG}`)
          expect(await overflow(page), `${width} px`).toBeLessThanOrEqual(0)
        }
      })
    }

    test('más contraste: el vidrio se vuelve opaco y el borde de marca, entero (02A oscuro, B05.3)', async ({
      page,
    }) => {
      const v = registry.themes['02A'].dark
      await abrirSinSesion(page, '/login')
      await setLabCookie(page, '02A.dark')
      await page.emulateMedia({ contrast: 'more' })
      await page.goto(`/catalogo/${CATALOG_SLUG}`)
      const card = page
        .locator('main li')
        .filter({ has: page.getByRole('link', { name: /^Solicitar por WhatsApp/ }) })
        .first()
      const glass = await card.evaluate((el) => {
        const cs = getComputedStyle(el)
        return { background: cs.backgroundColor, border: cs.borderTopColor }
      })
      expect(glass.background).toBe(rgb(v['surface-card']!))
      expect(glass.border).toBe(rgb(v['action-primary']!))
      const resumen = page.getByRole('region', { name: 'Resumen del catálogo' })
      expect(await resumen.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        rgb(v['surface-card']!),
      )
      // Con más contraste tampoco hay escena (B04.2).
      expect(
        await page.evaluate(() =>
          [...document.querySelectorAll('.brand-fx')].every(
            (el) => getComputedStyle(el).display === 'none',
          ),
        ),
      ).toBe(true)
      await page.emulateMedia({ contrast: 'no-preference' })
    })

    for (const width of [390, 1440]) {
      test(`foco de 3 px sin recortes en todo el catálogo a ${width} px (03C claro y oscuro, B05.3)`, async ({
        page,
      }, testInfo) => {
        await abrirSinSesion(page, '/login')
        for (const appearance of ['light', 'dark'] as const) {
          const ring = `3px solid ${rgb(registry.themes['03C'][appearance]['focus-ring']!)} 3px`
          await setLabCookie(page, `03C.${appearance}`)
          await page.setViewportSize({ width, height: 900 })
          await page.goto(`/catalogo/${CATALOG_SLUG}`)
          const stops = await focusTour(page)
          testInfo.annotations.push({
            type: 'foco',
            description: `${appearance} ${width}: ${stops.map((s) => `${s.name} ${s.outline}`).join(' · ')}`,
          })
          console.log(`[foco B05.3] ${appearance} ${width}: ${stops.length} paradas`)
          expect(stops.length).toBeGreaterThan(3)
          for (const stop of stops) {
            expect(stop.cut, `${appearance} ${width} ${stop.name}`).toEqual([])
            if (stop.slot) expect(stop.outline, `${appearance} ${width} ${stop.name}`).toBe(ring)
          }
        }
      })
    }
  })

  test.describe('carrito del portal del comprador (B05.3)', () => {
    let fx: CartFixture
    test.beforeAll(async () => {
      fx = await mountCartCatalogs(`l${Date.now().toString(36)}`)
    })
    test.afterAll(async () => {
      if (fx) await unmountCartCatalogs(fx)
    })

    for (const appearance of ['light', 'dark'] as const) {
      test(`02A ${appearance}: «En tu carrito» y las dos barras con la elevación de barra; el carrito, sin efectos y sin recortes de foco`, async ({
        page,
      }, testInfo) => {
        const v = registry.themes['02A'][appearance]
        const bar =
          appearance === 'light'
            ? 'rgba(0, 0, 0, 0.05) 0px -3px 12px 0px'
            : 'rgba(0, 0, 0, 0.27) 0px -4px 18px 0px'
        await page.context().clearCookies()
        await setLabCookie(page, `02A.${appearance}`)
        await page.setViewportSize({ width: 390, height: 844 })
        const weekly = fx.weeklies[0]!
        await seedLocalCart(page, fx.slug, [{ daily: fx.daily, weekly }])
        await page.goto(`/catalogo/${fx.slug}?q=${fx.daily}`)
        const inCart = page.getByRole('button', {
          name: `En tu carrito la boleta ${fx.daily} / ${weekly}`,
        })
        await expect(inCart).toBeVisible()
        await settle(inCart)
        expect(await inCart.evaluate((el) => getComputedStyle(el).borderTopColor)).toBe(
          rgb(v['action-primary']!),
        )
        expect(
          await inCart
            .locator('svg')
            .first()
            .evaluate((el) => getComputedStyle(el).color),
        ).toBe(rgb(v['action-link']!))
        const catalogBar = page
          .locator('div.fixed')
          .filter({ has: page.getByRole('link', { name: 'Ver carrito' }) })
        expect(await catalogBar.evaluate((el) => getComputedStyle(el).boxShadow)).toBe(bar)
        expect(await overflow(page)).toBeLessThanOrEqual(0)
        await saveEvidence(page, testInfo, `02A-${appearance}-catalogo-carrito-390`)

        await seedLocalCart(
          page,
          fx.slug,
          fx.weeklies.map((w) => ({ daily: fx.daily, weekly: w })),
        )
        await page.goto(`/catalogo/${fx.slug}/carrito`)
        const barra = page.getByTestId('carrito-barra')
        await expect(barra).toBeVisible()
        expect(await barra.evaluate((el) => getComputedStyle(el).boxShadow)).toContain(bar)
        // El carrito es contexto de pago: intensidad 0 y ninguna capa decorativa.
        const contexto = await page.evaluate(() => {
          const payment = document.querySelector('[data-context="payment"]')
          return {
            payment: payment !== null,
            intensity: payment
              ? getComputedStyle(payment).getPropertyValue('--ds-effect-intensity').trim()
              : null,
            fx: [...document.querySelectorAll('.brand-fx')].every(
              (el) => getComputedStyle(el).display === 'none',
            ),
          }
        })
        expect(contexto).toEqual({ payment: true, intensity: '0', fx: true })
        expect(await overflow(page)).toBeLessThanOrEqual(0)
        const ring = `3px solid ${rgb(v['focus-ring']!)} 3px`
        const stops = await focusTour(page)
        testInfo.annotations.push({
          type: 'foco',
          description: stops.map((s) => `${s.name} ${s.outline}`).join(' · '),
        })
        for (const stop of stops) {
          expect(stop.cut, stop.name).toEqual([])
          if (stop.slot) expect(stop.outline, stop.name).toBe(ring)
        }
        await page.evaluate(() => window.scrollTo(0, 0))
        await saveEvidence(page, testInfo, `02A-${appearance}-carrito-390`)
      })
    }
  })

  /* ---- B05.4 (D-299): el portal del comprador -------------------------------------------- */

  test.describe('portal del comprador (B05.4)', () => {
    // Una pieza que falte falla en segundos, no al acabarse el tiempo de la prueba.
    test.use({ actionTimeout: 15_000 })
    let ctx: PagoContext | undefined
    let confirmada = ''
    let enProceso = ''
    let carrito = ''
    test.beforeAll(async () => {
      ctx = await prepararPago(3)
      await crearCuentas(ctx)
      confirmada = await crearSolicitud(ctx.ana.email, [ctx.diarios[0]!])
      await atender(confirmada, ['assign'])
      enProceso = await crearSolicitud(ctx.ana.email, [ctx.diarios[1]!])
      carrito = await abrirCarrito(ctx.ana.email, ctx.diarios[2]!)
    })
    test.afterAll(async () => {
      await limpiarPago(ctx)
    })

    const entrar = async (page: Page) => {
      await page.goto('/comprador/ingresar')
      await ingresarComprador(page, ctx!.ana.email)
      await page.waitForURL('**/comprador/boletas')
    }

    /** Las pantallas del portal que se recorren: inicio, compra, pago, checkout, cuenta. */
    const pantallas = () => [
      '/comprador/boletas',
      `/comprador/solicitudes/${enProceso}`,
      `/comprador/solicitudes/${enProceso}/pago`,
      `/comprador/carritos/${carrito}`,
      '/comprador/cuenta',
      '/comprador/terminos',
    ]

    test('cuatro identidades, clara y oscura: tarjetas opacas de la identidad, navegación y avatar por token, franja al 0,55 y el pago sin decoración', async ({
      page,
    }, testInfo) => {
      test.setTimeout(300_000)
      await entrar(page)
      const main = page.locator('main')
      for (const id of BRAND_IDS) {
        for (const appearance of ['light', 'dark'] as const) {
          const tag = `${id} ${appearance}`
          const v = registry.themes[id][appearance]
          const card = rgb(v['surface-card']!)
          await setLabCookie(page, `${id}.${appearance}`)
          await page.setViewportSize({ width: 1440, height: 900 })

          // Mis boletas: la boleta confirmada y la compra en proceso, sobre la tarjeta de la
          // identidad (opaca: no hay escena detrás que ver), y la pestaña activa con su token.
          await page.goto('/comprador/boletas')
          const boleta = main
            .locator('.rounded-xl')
            .filter({ has: page.locator('a[href^="/comprador/boletas/"]') })
            .first()
          const compra = main
            .locator('.rounded-xl')
            .filter({ has: page.locator(`a[href="/comprador/solicitudes/${enProceso}"]`) })
            .first()
          expect(await background(boleta), `${tag} boleta`).toBe(card)
          const detalle = await boleta
            .locator('a[href^="/comprador/boletas/"]')
            .first()
            .getAttribute('href')
          expect(await background(compra), `${tag} compra`).toBe(card)
          const activa = page.locator('header nav a[aria-current="page"]')
          expect(await background(activa), `${tag} pestaña`).toBe(
            await tokenBackground(activa, '--ds-navigation-selected'),
          )
          expect(
            await page
              .locator('[data-context="buyer"]')
              .first()
              .evaluate((el) =>
                Number(getComputedStyle(el).getPropertyValue('--ds-effect-intensity')),
              ),
            tag,
          ).toBe(0.55)
          for (const [nombre, texto] of [
            ['número de la boleta', boleta.locator('a').first()],
            ['título de la compra', compra.locator('a').first()],
          ] as const) {
            const medida = await effectsKeepContrast(
              page,
              texto,
              `${tag} ${nombre}`,
              testInfo,
              'B05.4',
            )
            expect(medida.withFx, `${tag} ${nombre}`).toBeGreaterThanOrEqual(medida.min)
          }
          await page.evaluate(() => window.scrollTo(0, 0))
          await saveEvidence(page, testInfo, `${id}-${appearance}-comprador-boletas-1440`)

          // La compra: tarjeta y avatar del vendedor con el tono de marca suave.
          await page.goto(`/comprador/solicitudes/${enProceso}`)
          expect(
            await background(main.locator('[data-slot="card"]').first()),
            `${tag} compra`,
          ).toBe(card)
          const avatar = main.locator('span.size-10.rounded-full').first()
          expect(await background(avatar), `${tag} avatar`).toBe(
            await tokenBackground(avatar, '--ds-brand-subtle'),
          )

          // El pago y el checkout: contexto de pago, sin luz, patrón ni franja; las cuentas,
          // sobre la tarjeta opaca, y sus datos legibles.
          await page.goto(`/comprador/solicitudes/${enProceso}/pago`)
          expect(await paymentContext(page), `${tag} pago`).toEqual({
            payment: true,
            intensity: '0',
            fx: true,
          })
          // Aquí las cuentas van en la variante del checkout: la tarjeta es la sección (`bg-card`,
          // heredada de B05.1) y cada cuenta va dentro, sin superficie propia.
          const cuentas = page.locator('section[aria-labelledby="cuentas-para-pagar"]')
          expect(await background(cuentas), `${tag} cuentas`).toBe(card)
          // El dato que se copia y la etiqueta apagada que lo nombra (el texto más claro).
          const cuenta = cuentas.locator('article').first()
          for (const [nombre, texto] of [
            ['dato de la cuenta', cuenta.locator('dd.font-mono')],
            ['etiqueta de la cuenta', cuenta.locator('dt').first()],
          ] as const) {
            const dato = await effectsKeepContrast(
              page,
              texto,
              `${tag} ${nombre}`,
              testInfo,
              'B05.4',
            )
            expect(dato.withFx, `${tag} ${nombre}`).toBeGreaterThanOrEqual(dato.min)
          }
          await page.evaluate(() => window.scrollTo(0, 0))
          if (id === '03C')
            await saveEvidence(page, testInfo, `${id}-${appearance}-comprador-pago-1440`)
          await page.goto(`/comprador/carritos/${carrito}`)
          expect(await paymentContext(page), `${tag} checkout`).toEqual({
            payment: true,
            intensity: '0',
            fx: true,
          })
          if (id === '03C')
            await saveEvidence(page, testInfo, `${id}-${appearance}-comprador-checkout-1440`)

          // El abono de la boleta confirmada: contexto de pago y cada cuenta, con su tarjeta opaca.
          await page.goto(`${detalle}/abono`)
          expect(await paymentContext(page), `${tag} abono`).toEqual({
            payment: true,
            intensity: '0',
            fx: true,
          })
          expect(
            await background(
              page.locator('section[aria-labelledby="cuentas-para-pagar"] article').first(),
            ),
            `${tag} cuenta del abono`,
          ).toBe(card)

          // Los textos legales: la misma tarjeta opaca.
          await page.goto('/comprador/terminos')
          expect(await background(main.locator('[data-slot="card"]').first()), `${tag} legal`).toBe(
            card,
          )
        }
      }
    })

    for (const width of [390, 1440]) {
      test(`foco de 3 px sin recortes en el portal a ${width} px, con la campana y la ayuda abiertas (03C claro y oscuro)`, async ({
        page,
      }, testInfo) => {
        test.setTimeout(300_000)
        await entrar(page)
        await page.setViewportSize({ width, height: 900 })
        for (const appearance of ['light', 'dark'] as const) {
          const color = rgb(registry.themes['03C'][appearance]['focus-ring']!)
          const ring = `3px solid ${color} 3px`
          const inset = `3px solid ${color} -3px`
          await setLabCookie(page, `03C.${appearance}`)
          const check = (where: string, stops: Awaited<ReturnType<typeof focusTour>>) => {
            testInfo.annotations.push({
              type: 'foco',
              description: `${appearance} ${width} ${where}: ${stops.map((s) => `${s.name} ${s.outline}`).join(' · ')}`,
            })
            for (const stop of stops) {
              const name = `${appearance} ${width} ${where} ${stop.name}`
              expect(stop.cut, name).toEqual([])
              if (stop.inset) expect(stop.outline, name).toBe(inset)
              else if (stop.slot) expect(stop.outline, name).toBe(ring)
            }
          }
          for (const target of pantallas()) {
            await page.goto(target)
            const stops = await focusTour(page)
            expect(stops.length, target).toBeGreaterThan(0)
            check(target, stops)
            // La ayuda de la pantalla, abierta con el teclado: el panel (o la hoja, en el
            // teléfono) y lo que tiene dentro.
            // (La de «Más ayuda» del seguimiento va dentro de un desplegable cerrado: se abre la
            // primera que se ve.)
            const ayuda = page.locator('main [data-help-button]').filter({ visible: true }).first()
            if (await ayuda.count()) {
              await ayuda.press('Enter')
              await expect(page.locator('[role="dialog"]').last()).toBeVisible()
              check(`${target} ayuda`, await focusTour(page, 12))
              await page.keyboard.press('Escape')
            }
          }

          // La campana: el botón para marcar todo y las filas del menú, con el contorno dentro de
          // la fila para que la lista con desplazamiento no lo corte.
          await page.goto('/comprador/boletas')
          const campana = page.locator('[data-notification-bell]').filter({ visible: true }).first()
          await campana.focus()
          await page.keyboard.press('Enter')
          const menu = page.locator('[data-slot="dropdown-menu-content"]')
          await expect(menu).toBeVisible()
          const filas = menu.locator('a')
          const marcar = menu.locator('button.ui-focus:not([disabled])')
          const enMenu = [...(await filas.all()), ...(await marcar.all())]
          console.log(
            `[foco B05.4] ${appearance} ${width}: campana con ${await filas.count()} filas`,
          )
          expect(enMenu.length).toBeGreaterThan(0)
          for (const item of enMenu) {
            await page.keyboard.press('Shift')
            await item.focus()
            await settle(item)
            const isInset = await item.evaluate((el) => el.classList.contains('ui-focus-inset'))
            const name = `${appearance} ${width} campana ${await item.innerText()}`
            expect((await fingerprint(item)).outline, name).toBe(isInset ? inset : ring)
            expect(await clippedFocus(item), name).toEqual([])
          }
          // La captura, con el menú abierto y el foco en su último control: tras `Escape` saldría
          // a mitad del fundido de cierre (translúcido).
          await saveEvidence(page, testInfo, `03C-${appearance}-comprador-foco-${width}`)
          await page.keyboard.press('Escape')
        }
      })
    }

    for (const value of ['03C.light', '02B.dark']) {
      test(`sin desborde a 320, 390, 768 y 1440 px en el portal (${value})`, async ({ page }) => {
        test.setTimeout(180_000)
        await entrar(page)
        await setLabCookie(page, value)
        for (const width of [320, 390, 768, 1440]) {
          await page.setViewportSize({ width, height: 844 })
          for (const target of pantallas()) {
            await page.goto(target)
            expect(await overflow(page), `${value} ${width} ${target}`).toBeLessThanOrEqual(0)
          }
        }
      })
    }

    test('la bandera de la base decide si el portal existe y el motor, solo cómo se ve (02A claro)', async ({
      page,
    }) => {
      // Apagada: cada pantalla del portal es «Página no encontrada», como sin motor (lo prueba
      // `compra-v2.spec.ts` en la suite completa). Encendida: la pantalla, con la identidad.
      await entrar(page)
      await setLabCookie(page, '02A.light')
      const portal = pantallas().filter((target) => target !== '/comprador/terminos')
      const raiz = () =>
        page.evaluate(() => [
          document.documentElement.dataset.brand,
          document.documentElement.dataset.appearance,
        ])
      const antes = await setBuyerPortalFlag(false)
      try {
        for (const target of portal) {
          await page.goto(target)
          await expect(
            page.getByRole('heading', { name: 'Página no encontrada' }),
            target,
          ).toBeVisible()
          await expect(page.locator('header nav a[aria-current="page"]'), target).toHaveCount(0)
          expect(await raiz(), target).toEqual(['02A', 'light'])
        }
        await setBuyerPortalFlag(true)
        for (const target of portal) {
          await page.goto(target)
          await expect(page.locator('main').first(), target).toBeVisible()
          await expect(
            page.getByRole('heading', { name: 'Página no encontrada' }),
            target,
          ).toHaveCount(0)
          expect(await raiz(), target).toEqual(['02A', 'light'])
        }
      } finally {
        await setBuyerPortalFlag(antes)
      }
    })
  })

  test('vendedor: los botones que abren menús y diálogos llevan el foco de 3 px sin recortes (03C claro, B05.4)', async ({
    page,
  }, testInfo) => {
    const ring = `3px solid ${rgb(registry.themes['03C'].light['focus-ring']!)} 3px`
    await loginAs(page, ACCOUNTS.seller)
    await setLabCookie(page, '03C.light')
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const target of ['/seller/tickets', '/seller/dashboard']) {
        await page.goto(target)
        const stops = (await focusTour(page)).filter((s) => s.slot || s.inset)
        testInfo.annotations.push({
          type: 'foco',
          description: `${width} ${target}: ${stops.map((s) => `${s.name} ${s.outline}`).join(' · ')}`,
        })
        expect(stops.length, `${width} ${target}`).toBeGreaterThan(0)
        for (const stop of stops) {
          const name = `${width} ${target} ${stop.name}`
          expect(stop.cut, name).toEqual([])
          if (!stop.inset) expect(stop.outline, name).toBe(ring)
        }
      }
    }
  })

  /* ---- B05.5 (D-300): el portal del dueño y del administrador ---------------------------- */

  test.describe('dueño y administrador (B05.5)', () => {
    // Una pieza que falte falla en segundos, no al acabarse el tiempo de la prueba.
    test.use({ actionTimeout: 15_000 })

    const ELEVATION = {
      light: 'rgba(0, 0, 0, 0.05) 0px 3px 12px 0px',
      dark: 'rgba(0, 0, 0, 0.27) 0px 4px 18px 0px',
    } as const

    /**
     * Las pantallas del dueño que se recorren: panel, rifas (lista, detalle, edición, alta y
     * premios), inventario y boleta, las dos formas de crear boletas, vendedores, premios,
     * cuentas (lista y cuenta), reportes, configuración, ganancias y equipo. El generador
     * promocional queda fuera (B05.6).
     */
    async function pantallas() {
      const refs = await loadSeedRefs()
      const { data: ticket, error } = await serviceClient()
        .from('tickets')
        .select('id')
        .eq('raffle_id', refs.raffleId)
        .limit(1)
        .single()
      if (error) throw new Error(error.message)
      return [
        '/owner/dashboard',
        '/owner/raffles',
        `/owner/raffles/${refs.raffleId}`,
        `/owner/raffles/${refs.raffleId}/edit`,
        `/owner/raffles/${refs.raffleId}/prizes`,
        '/owner/raffles/new',
        '/owner/tickets',
        `/owner/tickets/${ticket!.id}`,
        `/owner/tickets/bulk?raffleId=${refs.raffleId}`,
        `/owner/tickets/generate?raffleId=${refs.raffleId}`,
        '/owner/sellers',
        `/owner/sellers/${refs.sellerId}`,
        '/owner/prizes',
        `/owner/settlements?raffleId=${refs.raffleId}`,
        `/owner/settlements/${refs.sellerId}?raffleId=${refs.raffleId}`,
        '/owner/reports',
        '/owner/settings',
        '/owner/settings/earnings',
        '/owner/users',
      ]
    }
    /** En oscuro, una muestra: el contorno cambia de color, no de sitio. */
    const MUESTRA = ['/owner/dashboard', '/owner/tickets', 'bulk', 'settlements/', '/owner/reports']

    /** El selector de modo: carril, modo actual y el otro, en sus estados. */
    async function selectorDeModo(page: Page) {
      const modos = page.getByRole('navigation', { name: 'Cómo quieres crear las boletas' })
      const actual = modos.locator('a[aria-current="page"]')
      const otro = modos.locator('a:not([aria-current])')
      await expect(actual).toBeVisible()
      return {
        carril: await background(modos.locator('ul')),
        actual: await fingerprint(actual),
        seleccion: await tokenBackground(actual, '--ds-navigation-selected'),
        otro: await states(page, otro, actual),
      }
    }

    test('cuatro identidades, clara y oscura: el selector de modo con los papeles de navegación, el portal al 0,25 y la cuenta de un vendedor en contexto de pago', async ({
      page,
    }, testInfo) => {
      test.setTimeout(300_000)
      const refs = await loadSeedRefs()
      await loginAs(page, ACCOUNTS.owner)
      await page.setViewportSize({ width: 1440, height: 900 })
      for (const id of BRAND_IDS) {
        for (const appearance of ['light', 'dark'] as const) {
          const tag = `${id} ${appearance}`
          const v = registry.themes[id][appearance]
          const card = rgb(v['surface-card']!)
          await setLabCookie(page, `${id}.${appearance}`)

          // El selector de modo (I-242): navegación. Carril de tarjeta opaca; el modo que se ve,
          // la selección de navegación con el texto de marca y el relieve de la tarjeta (la señal
          // que no es color); el otro, texto secundario y, al pasar por encima, la superficie de
          // acento del menú lateral. El foco, el contorno de 3 px de la identidad.
          await page.goto(`/owner/tickets/bulk?raffleId=${refs.raffleId}`)
          const modo = await selectorDeModo(page)
          expect(modo.carril, `${tag} carril`).toBe(card)
          expect(modo.actual.background, `${tag} modo actual`).toBe(modo.seleccion)
          expect(modo.actual.color, `${tag} modo actual`).toBe(rgb(v['action-link']!))
          expect(
            contrast(modo.actual.color, modo.actual.background),
            `${tag} modo actual`,
          ).toBeGreaterThanOrEqual(4.5)
          expect(visibleShadows(modo.actual.shadow), `${tag} relieve`).toEqual([
            ELEVATION[appearance],
          ])
          expect(contrast(modo.otro.rest.color, card), `${tag} otro modo`).toBeGreaterThanOrEqual(
            4.5,
          )
          expect(modo.otro.hover.background, `${tag} otro modo encima`).toBe(
            rgb(v['surface-muted']!),
          )
          expect(modo.otro.hover.color, `${tag} otro modo encima`).toBe(rgb(v['text-primary']!))
          expect(
            contrast(modo.otro.hover.color, modo.otro.hover.background),
            `${tag} otro modo encima`,
          ).toBeGreaterThanOrEqual(4.5)
          expect(modo.otro.focus.outline, `${tag} foco`).toBe(
            `3px solid ${rgb(v['focus-ring']!)} 3px`,
          )
          expect(visibleShadows(modo.otro.focus.shadow), `${tag} foco sin anillo`).toEqual([])
          // El portal es contexto operativo: la franja, al 0,25.
          expect(
            await page
              .locator('[data-context="operational"]')
              .first()
              .evaluate((el) =>
                Number(getComputedStyle(el).getPropertyValue('--ds-effect-intensity')),
              ),
            tag,
          ).toBe(0.25)
          await page.mouse.move(0, 0)
          await saveEvidence(page, testInfo, `${id}-${appearance}-dueno-modo-1440`)

          // La lista de cuentas sigue en el contexto operativo; la cuenta de un vendedor (donde
          // se registran entregas, premios pagados y cierres) es contexto de pago: sin luz,
          // patrón ni franja, y sus tarjetas opacas.
          await page.goto(`/owner/settlements?raffleId=${refs.raffleId}`)
          expect((await paymentContext(page)).payment, `${tag} lista de cuentas`).toBe(false)
          await page.goto(`/owner/settlements/${refs.sellerId}?raffleId=${refs.raffleId}`)
          await expect(page.locator('main h1').first()).toBeVisible()
          expect(await paymentContext(page), `${tag} cuenta`).toEqual({
            payment: true,
            intensity: '0',
            fx: true,
          })
          const tarjetas = page.locator('main [data-slot="card"]')
          for (const tarjeta of await tarjetas.all()) {
            expect(await background(tarjeta), `${tag} tarjeta de la cuenta`).toBe(card)
          }
          if (id === '03C')
            await saveEvidence(page, testInfo, `${id}-${appearance}-dueno-cuenta-1440`)
        }
      }
    })

    test('el administrador ve el mismo diseño que el dueño: selector de modo y cuenta (03C claro, 02B oscuro)', async ({
      browser,
    }, testInfo) => {
      test.setTimeout(180_000)
      const refs = await loadSeedRefs()
      const medir = async (account: string) => {
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
        const page = await context.newPage()
        try {
          await loginAs(page, account)
          const result: Record<string, unknown> = {}
          for (const value of ['03C.light', '02B.dark']) {
            await setLabCookie(page, value)
            await page.goto(`/owner/tickets/bulk?raffleId=${refs.raffleId}`)
            const modo = await selectorDeModo(page)
            await page.goto(`/owner/settlements/${refs.sellerId}?raffleId=${refs.raffleId}`)
            await expect(page.locator('main h1').first()).toBeVisible()
            result[value] = { modo, cuenta: await paymentContext(page) }
            if (account === ACCOUNTS.admin)
              await saveEvidence(page, testInfo, `${value}-administrador-cuenta-1440`)
          }
          return result
        } finally {
          await context.close()
        }
      }
      const dueno = await medir(ACCOUNTS.owner)
      const administrador = await medir(ACCOUNTS.admin)
      expect(administrador).toEqual(dueno)
    })

    for (const width of [390, 1440]) {
      for (const appearance of ['light', 'dark'] as const) {
        test(`foco de 3 px sin recortes en el portal del dueño a ${width} px, con un diálogo y el menú de usuario (03C ${appearance})`, async ({
          page,
        }, testInfo) => {
          test.setTimeout(600_000)
          const refs = await loadSeedRefs()
          const todas = await pantallas()
          await loginAs(page, ACCOUNTS.owner)
          await page.setViewportSize({ width, height: 900 })
          const parciales: string[] = []
          const color = rgb(registry.themes['03C'][appearance]['focus-ring']!)
          const ring = `3px solid ${color} 3px`
          const inset = `3px solid ${color} -3px`
          await setLabCookie(page, `03C.${appearance}`)
          const check = (where: string, stops: Awaited<ReturnType<typeof focusTour>>) => {
            testInfo.annotations.push({
              type: 'foco',
              description: `${appearance} ${width} ${where}: ${stops.map((s) => `${s.name} ${s.outline}`).join(' · ')}`,
            })
            for (const stop of stops) {
              const name = `${appearance} ${width} ${where} ${stop.name}`
              // Arriba, abajo o en un contenedor que no se desplaza: nunca.
              expect(stop.cutFixed, name).toEqual([])
              // De lado, dentro de algo que se desplaza de lado (una tabla, la fila de pestañas en
              // el teléfono): desde B05.6, `FocusReveal` lo desplaza lo justo (I-246), así que
              // tampoco. Solo lo más ancho que lo visible —una fila de tabla— no cabe entero: se
              // anota (su inicio se ve; lo exige `accesibilidad-teclado.spec.ts`).
              if (stop.wide) {
                if (stop.cut.length) parciales.push(`${where} ${stop.name}`)
              } else expect(stop.cut, name).toEqual([])
              if (stop.inset) expect(stop.outline, name).toBe(inset)
              else if (stop.slot) expect(stop.outline, name).toBe(ring)
            }
          }
          const lista =
            appearance === 'light' ? todas : todas.filter((t) => MUESTRA.some((m) => t.includes(m)))
          for (const target of lista) {
            await page.goto(target)
            const stops = await focusTour(page)
            expect(stops.length, target).toBeGreaterThan(0)
            check(target, stops)
          }

          // Un diálogo abierto con el teclado: lo que tiene dentro.
          await page.goto(`/owner/sellers/${refs.sellerId}`)
          const abrir = page.getByRole('button', { name: 'Configurar catálogo' })
          await abrir.focus()
          await page.keyboard.press('Enter')
          await expect(page.getByRole('dialog')).toBeVisible()
          check('diálogo Configurar catálogo', await focusTour(page, 15))
          await saveEvidence(page, testInfo, `03C-${appearance}-dueno-foco-dialogo-${width}`)
          await page.keyboard.press('Escape')
          await expect(page.getByRole('dialog')).toBeHidden()

          // El menú de usuario: se abre y se recorre con el teclado, y al cerrarlo el foco vuelve
          // a su botón. (Sus opciones se resaltan con el fondo, como siempre: Radix las mueve con
          // las flechas, no con Tab.)
          await page.goto('/owner/dashboard')
          const usuario = page
            .getByRole('button', { name: /Menú de usuario/ })
            .filter({ visible: true })
            .first()
          await usuario.focus()
          await page.keyboard.press('Enter')
          const menu = page.getByRole('menu')
          await expect(menu).toBeVisible()
          await page.keyboard.press('ArrowDown')
          await expect(menu.getByRole('menuitem').and(page.locator(':focus'))).toHaveCount(1)
          await page.keyboard.press('Escape')
          await expect(menu).toBeHidden()
          await expect(usuario).toBeFocused()

          // La captura del recorrido en la lista de boletas, en la parada donde termina («Filtros» en el
          // teléfono, el menú de usuario en escritorio).
          await page.goto('/owner/tickets')
          await focusTour(page, width === 390 ? 8 : 12)
          await saveEvidence(page, testInfo, `03C-${appearance}-dueno-foco-boletas-${width}`)
          testInfo.annotations.push({
            type: 'foco de lado en lo más ancho que su contenedor',
            description: parciales.length ? [...new Set(parciales)].join(' · ') : 'ninguno',
          })
          console.log(
            `[foco B05.5] ${appearance} ${width}: más ancho que su contenedor: ${[...new Set(parciales)].join(' · ') || 'ninguno'}`,
          )
        })
      }
    }

    for (const value of ['03C.light', '02B.dark']) {
      test(`sin desborde a 320, 390, 768 y 1440 px en el portal del dueño (${value})`, async ({
        page,
      }) => {
        test.setTimeout(300_000)
        const todas = await pantallas()
        await loginAs(page, ACCOUNTS.owner)
        await setLabCookie(page, value)
        for (const width of [320, 390, 768, 1440]) {
          await page.setViewportSize({ width, height: 844 })
          for (const target of todas) {
            await page.goto(target)
            expect(await overflow(page), `${value} ${width} ${target}`).toBeLessThanOrEqual(0)
          }
        }
      })
    }
  })

  test.describe('conformidad (B05.6)', () => {
    test.use({ actionTimeout: 15_000 })

    const ELEVATION = {
      light: 'rgba(0, 0, 0, 0.05) 0px 3px 12px 0px',
      dark: 'rgba(0, 0, 0, 0.27) 0px 4px 18px 0px',
    } as const

    test('cuatro identidades, clara y oscura: la barra del sistema de la raíz y el manifiesto, las pestañas con el relieve segmentado y la cuenta del vendedor en contexto de pago', async ({
      page,
    }, testInfo) => {
      test.setTimeout(300_000)
      const refs = await loadSeedRefs()
      await loginAs(page, ACCOUNTS.seller)
      await page.setViewportSize({ width: 1440, height: 900 })
      // El manifiesto describe la aplicación instalada: la identidad configurada (sin
      // `RIFAS_BRAND_THEME`, la principal), en claro, sea cual sea la cookie del laboratorio.
      const configured = registry.themes['03C'].light['surface-canvas']!.toLowerCase()
      // Una sola boleta disponible para las ocho combinaciones, y se borra al final: otras
      // pruebas leen la primera página de «Mis boletas» de este vendedor.
      const numbers = randomTicketNumbers()
      const ticket = await createTicket(refs, {
        dailyNumber: numbers.daily,
        weeklyNumber: numbers.weekly,
        inventoryStatus: 'available',
      })
      try {
        for (const id of BRAND_IDS) {
          for (const appearance of ['light', 'dark'] as const) {
            const tag = `${id} ${appearance}`
            const v = registry.themes[id][appearance]
            const canvas = v['surface-canvas']!.toLowerCase()
            await setLabCookie(page, `${id}.${appearance}`)

            // La barra del sistema de los portales y del ingreso: el lienzo que se pinta.
            expect(
              themeColors(await (await page.request.get('/seller/dashboard')).text()),
              `${tag} portal`,
            ).toEqual([canvas])
            expect(
              themeColors(await (await page.request.get('/forgot-password')).text()),
              `${tag} sin sesión`,
            ).toEqual([canvas])
            const manifest = (await (await page.request.get('/manifest.webmanifest')).json()) as {
              theme_color: string
              background_color: string
            }
            expect([manifest.theme_color, manifest.background_color], `${tag} manifiesto`).toEqual([
              configured,
              configured,
            ])

            // La pestaña activa se levanta con el relieve de la tarjeta, como el modo que se ve.
            await page.goto(`/seller/tickets/${ticket.id}`)
            await page.getByRole('button', { name: 'Asignar a un cliente' }).click()
            const dialogo = page.getByRole('dialog')
            const activa = dialogo.getByRole('tab', { selected: true })
            await expect(activa).toBeVisible()
            await settle(activa)
            expect(visibleShadows((await fingerprint(activa)).shadow), `${tag} pestaña`).toEqual([
              ELEVATION[appearance],
            ])
            expect(
              visibleShadows(
                (await fingerprint(dialogo.getByRole('tab', { selected: false }))).shadow,
              ),
              `${tag} pestaña sin elegir`,
            ).toEqual([])
            if (id === '03C')
              await saveEvidence(page, testInfo, `${id}-${appearance}-pestanas-1440`)
            await page.keyboard.press('Escape')
            await expect(dialogo).toBeHidden()

            // «Mi cierre de cuentas»: contexto de pago, sin luz, patrón ni franja; tarjetas opacas.
            await page.goto(`/seller/settlement?raffleId=${refs.raffleId}`)
            await expect(page.locator('main h1').first()).toBeVisible()
            expect(await paymentContext(page), `${tag} cuenta del vendedor`).toEqual({
              payment: true,
              intensity: '0',
              fx: true,
            })
            for (const tarjeta of await page.locator('main [data-slot="card"]').all()) {
              expect(await background(tarjeta), `${tag} tarjeta`).toBe(rgb(v['surface-card']!))
            }
            if (id === '03C')
              await saveEvidence(page, testInfo, `${id}-${appearance}-vendedor-cuenta-1440`)
          }
        }
      } finally {
        const { error } = await serviceClient().from('tickets').delete().eq('id', ticket.id)
        if (error) throw new Error(error.message)
      }
    })

    test.describe('opciones de una boleta en venta y «Resolver sin venta»', () => {
      let ctx: PagoContext | undefined

      test.beforeAll(async () => {
        ctx = await prepararPago(2)
        await crearCuentas(ctx)
      })

      test.afterAll(async () => {
        await limpiarPago(ctx)
      })

      for (const [value, width] of [
        ['03C.light', 1440],
        ['02B.dark', 390],
      ] as const) {
        test(`el foco de 3 px de la identidad, sin recortes, en sus opciones (${value}, ${width} px)`, async ({
          page,
        }, testInfo) => {
          test.setTimeout(180_000)
          const [id, appearance] = value.split('.') as [BrandId, 'light' | 'dark']
          const color = rgb(registry.themes[id][appearance]['focus-ring']!)
          const diario = ctx!.diarios[width === 390 ? 1 : 0]!
          const requestId = await crearSolicitud(ctx!.ana.email, [diario])
          const buyer = await signedInClient(ctx!.ana.email, PASSWORD)
          const { error } = await buyer.rpc('buyer_declare_payment', {
            p_request_id: requestId,
            p_report_key: crypto.randomUUID(),
          })
          if (error) throw new Error(error.message)

          await loginAs(page, ACCOUNTS.otherSeller)
          await setLabCookie(page, value)
          await page.setViewportSize({ width, height: 844 })
          await page.goto(`/seller/carritos/${requestId}`)
          // El pago se atiende en contexto de pago (B05.2): sin decoración alrededor.
          expect((await paymentContext(page)).intensity, value).toBe('0')

          const abrir = page.getByRole('button', {
            name: new RegExp(`^Opciones de la boleta ${diario} /`),
          })
          await abrir.focus()
          await page.keyboard.press('Enter')
          const menu = page.getByRole('dialog', { name: 'Opciones de la boleta' })
          await expect(menu).toBeVisible()
          // Cada opción que se puede elegir (el panel enfoca la primera al abrirse): el contorno
          // de la identidad, separado, entero dentro del panel o de la hoja.
          const opciones = await menu.locator('button[data-option]:not([disabled])').all()
          expect(opciones.length, value).toBeGreaterThanOrEqual(2)
          for (const opcion of opciones) {
            await opcion.focus()
            await settle(opcion)
            const name = `${value} ${width} ${await opcion.getAttribute('data-option')}`
            expect((await fingerprint(opcion)).outline, name).toBe(`3px solid ${color} 3px`)
            expect(await clippedFocus(opcion), name).toEqual([])
          }
          // Y el recorrido con Tab por todo el panel: nada sin marca ni recortado.
          await opciones[0]!.focus()
          for (const stop of await focusTour(page, 10)) {
            const name = `${value} ${width} menú ${stop.name}`
            expect(stop.cut, name).toEqual([])
            if (stop.inset) expect(stop.outline, name).toBe(`3px solid ${color} -3px`)
            else expect(stop.outline, name).toBe(`3px solid ${color} 3px`)
          }
          await saveEvidence(page, testInfo, `${value}-opciones-boleta-${width}`)

          // «Resolver sin venta»: sus opciones, por dentro (el cuerpo del diálogo se desplaza).
          const resolver = menu.getByRole('button', { name: /^Resolver sin venta/ })
          await resolver.focus()
          await page.keyboard.press('Enter')
          const dialogo = page.getByRole('dialog', { name: 'Resolver sin venta' })
          await expect(dialogo).toBeVisible()
          const radios = dialogo.getByRole('radio')
          await expect(radios.first()).toBeVisible()
          await radios.first().focus()
          await page.keyboard.press('Tab')
          await page.keyboard.press('Shift+Tab')
          for (const radio of await radios.all()) {
            await radio.focus()
            await settle(radio)
            expect((await fingerprint(radio)).outline, `${value} radio`).toBe(
              `3px solid ${color} -3px`,
            )
            expect(await clippedFocus(radio), `${value} radio`).toEqual([])
          }
          await saveEvidence(page, testInfo, `${value}-resolver-sin-venta-${width}`)
          await page.keyboard.press('Escape')
        })
      }
    })
  })
  test.describe('conformidad entre portales (B05.6)', () => {
    let ctx: PagoContext | undefined

    test.beforeAll(async () => {
      ctx = await prepararPago(1)
      await crearCuentas(ctx)
    })

    test.afterAll(async () => {
      await limpiarPago(ctx)
    })

    /**
     * Lo que los cuatro portales comparten, medido en la página: la identidad y la apariencia de la
     * raíz, la barra del sistema, la letra, el contexto de expresión y el botón principal.
     */
    function portalProbe(page: Page) {
      return page.evaluate(() => {
        const html = document.documentElement
        const primary = Array.from(
          document.querySelectorAll<HTMLElement>(
            'main [data-slot="button"][data-variant="default"]',
          ),
        ).find((b) => b.getBoundingClientRect().width > 0)
        const context = document.querySelector<HTMLElement>('[data-context]')
        const h1 = document.querySelector('main h1')
        const button = primary ? getComputedStyle(primary) : null
        return {
          brand: html.dataset.brand ?? null,
          appearance: html.dataset.appearance ?? null,
          themeColor: Array.from(document.querySelectorAll('meta[name="theme-color"]')).map((m) =>
            (m.getAttribute('content') ?? '').toLowerCase(),
          ),
          font: getComputedStyle(document.body).fontFamily,
          heading: h1 ? getComputedStyle(h1).fontFamily : null,
          context: context
            ? `${context.dataset.context} ${Number(getComputedStyle(context).getPropertyValue('--ds-effect-intensity'))}`
            : null,
          primary: button
            ? {
                background: button.backgroundColor,
                color: button.color,
                radius: button.borderTopLeftRadius,
                weight: button.fontWeight,
              }
            : null,
        }
      })
    }

    test('las ocho combinaciones en los cuatro portales: la misma identidad, la misma barra del sistema, la misma letra, el mismo botón principal y la expresión de cada contexto', async ({
      page,
    }, testInfo) => {
      test.setTimeout(420_000)
      await page.setViewportSize({ width: 1440, height: 900 })
      const portales = [
        // `button`: una pantalla del portal con su botón principal a la vista («Crear boletas»,
        // «Crear rifa», «Ingresar»; el catálogo, el suyo en la misma página).
        {
          name: 'vendedor',
          path: '/seller/dashboard',
          context: 'operational 0.25',
          button: '/seller/tickets',
        },
        {
          name: 'dueño',
          path: '/owner/dashboard',
          context: 'operational 0.25',
          button: '/owner/raffles',
        },
        {
          name: 'comprador',
          path: '/comprador/boletas',
          context: 'buyer 0.55',
          button: '/comprador/ingresar',
        },
        { name: 'catálogo', path: `/catalogo/${SLUG}`, context: 'catalog 1', button: null },
      ] as const
      type Primary = Awaited<ReturnType<typeof portalProbe>>['primary']
      const botones: Record<string, Record<string, Primary>> = {}
      async function medirBoton(combo: string, portal: (typeof portales)[number]) {
        if (!portal.button) return
        await page.goto(portal.button)
        await expect(page.locator('main').first()).toBeVisible()
        ;(botones[combo] ??= {})[portal.name] = (await portalProbe(page)).primary
      }
      const matriz: Record<string, Record<string, Awaited<ReturnType<typeof portalProbe>>>> = {}
      for (const [i, portal] of portales.entries()) {
        await page.context().clearCookies()
        if (portal.name === 'vendedor') await loginAs(page, ACCOUNTS.seller)
        if (portal.name === 'dueño') await loginAs(page, ACCOUNTS.owner)
        if (portal.name === 'comprador') {
          for (const id of BRAND_IDS) {
            for (const appearance of ['light', 'dark'] as const) {
              await setLabCookie(page, `${id}.${appearance}`)
              await medirBoton(`${id}.${appearance}`, portal)
            }
          }
          await page.goto('/comprador/ingresar')
          await ingresarComprador(page, ctx!.ana.email)
          await page.waitForURL('**/comprador/boletas')
        }
        for (const [j, id] of BRAND_IDS.entries()) {
          for (const appearance of ['light', 'dark'] as const) {
            const combo = `${id}.${appearance}`
            await setLabCookie(page, combo)
            await page.goto(portal.path)
            await expect(page.locator('main').first()).toBeVisible()
            ;(matriz[combo] ??= {})[portal.name] = await portalProbe(page)
            // Evidencia: 03C en los cuatro portales; de las otras, una por portal y apariencia.
            if (id === '03C' || (j + i) % BRAND_IDS.length === 0) {
              await page.mouse.move(0, 0)
              await saveEvidence(page, testInfo, `${combo}-portal-${portal.name}-1440`)
            }
            if (portal.name === 'catálogo')
              (botones[combo] ??= {})[portal.name] = matriz[combo]![portal.name]!.primary
            else if (portal.name !== 'comprador') await medirBoton(combo, portal)
          }
        }
      }
      testInfo.annotations.push(
        { type: 'matriz entre portales', description: JSON.stringify(matriz) },
        { type: 'botón principal entre portales', description: JSON.stringify(botones) },
      )
      console.log(`[B05.6 entre portales] ${JSON.stringify(matriz)}`)
      console.log(`[B05.6 botón principal] ${JSON.stringify(botones)}`)

      for (const id of BRAND_IDS) {
        for (const appearance of ['light', 'dark'] as const) {
          const combo = `${id}.${appearance}`
          const canvas = registry.themes[id][appearance]['surface-canvas']!.toLowerCase()
          const fila = matriz[combo]!
          const v = registry.themes[id][appearance]
          const base = botones[combo]?.vendedor
          expect(base, `${combo} botón del vendedor`).toBeTruthy()
          for (const portal of portales) {
            const m = fila[portal.name]!
            expect([m.brand, m.appearance], `${combo} ${portal.name}`).toEqual([id, appearance])
            expect(m.themeColor, `${combo} ${portal.name} barra`).toEqual([canvas])
            expect(m.context, `${combo} ${portal.name} contexto`).toBe(portal.context)
            expect(m.font, `${combo} ${portal.name} letra`).toBe(fila.vendedor!.font)
            expect(m.heading, `${combo} ${portal.name} título`).toBe(fila.vendedor!.heading)
            // El mismo `Button` principal: el color de acción de la identidad, su texto, su radio
            // y su peso, iguales en los cuatro.
            expect(botones[combo]?.[portal.name], `${combo} ${portal.name} botón`).toEqual({
              background: rgb(v['action-primary']!),
              color: rgb(v['action-on']!),
              radius: base!.radius,
              weight: base!.weight,
            })
          }
        }
      }
    })
  })
})

/* ------------------------------------------------------------------------- */

test.describe('motor encendido: el portal del dueño, en claro (B05.5)', () => {
  test.skip(ENGINE !== 'on', 'Solo con RIFAS_BRAND_ENGINE=on.')

  test('la identidad configurada en claro: el selector de modo por token y la cuenta en contexto de pago', async ({
    page,
  }) => {
    const refs = await loadSeedRefs()
    await page.setViewportSize({ width: 1440, height: 900 })
    await loginAs(page, ACCOUNTS.owner)
    await page.goto(`/owner/tickets/bulk?raffleId=${refs.raffleId}`)
    const id = (await page.evaluate(() => document.documentElement.dataset.brand)) as BrandId
    expect(BRAND_IDS).toContain(id)
    const v = registry.themes[id].light
    const main = page.locator('main').first()
    expect(await tokenBackground(main, '--background')).toBe(rgb(v['surface-canvas']!))
    const modos = page.getByRole('navigation', { name: 'Cómo quieres crear las boletas' })
    const actual = modos.locator('a[aria-current="page"]')
    expect(await background(modos.locator('ul'))).toBe(rgb(v['surface-card']!))
    expect(await background(actual)).toBe(await tokenBackground(actual, '--ds-navigation-selected'))
    expect((await fingerprint(actual)).color).toBe(rgb(v['action-link']!))
    await page.goto(`/owner/settlements/${refs.sellerId}?raffleId=${refs.raffleId}`)
    expect(await paymentContext(page)).toEqual({ payment: true, intensity: '0', fx: true })
  })
})

/* ------------------------------------------------------------------------- */

test.describe('motor encendido: el catálogo, oscuro por omisión (B05.3)', () => {
  test.skip(ENGINE !== 'on', 'Solo con RIFAS_BRAND_ENGINE=on.')
  let fixture: CatalogFixture
  test.beforeAll(async () => {
    fixture = await montarCatalogo()
  })
  test.afterAll(async () => {
    await desmontarCatalogo(fixture)
  })

  test('la identidad configurada, en oscuro, con su barra del sistema; fuera, su lienzo claro (raíz B05.6)', async ({
    page,
  }) => {
    const response = await page.goto(`/catalogo/${CATALOG_SLUG}`)
    const html = await response!.text()
    const id = html.match(/<html[^>]*data-brand="([^"]+)"/)?.[1] as BrandId
    expect(BRAND_IDS).toContain(id)
    expect(html).not.toMatch(/<html[^>]*data-appearance=/)
    const v = registry.themes[id].dark
    expect(themeColors(html)).toEqual([v['surface-canvas']!.toLowerCase()])
    expect(
      await page.evaluate(() =>
        getComputedStyle(document.querySelector('.catalog-theme')!)
          .getPropertyValue('--background')
          .trim(),
      ),
    ).toBe(v['surface-canvas']!.toLowerCase())
    // Fuera del catálogo, el lienzo claro de la misma identidad (la raíz, B05.6, D-301).
    const login = await (await page.goto('/login'))!.text()
    expect(themeColors(login)).toEqual([registry.themes[id].light['surface-canvas']!.toLowerCase()])
  })
})

/*
 * B05.6, cierre de pendientes (D-301): la familia de diálogos de pago y venta (P02.1 V2.1) y las
 * opciones de una boleta escribían su radio —16 px y 9 px—. Ahora lo piden: sin el motor, el
 * mismo valor (nada cambia en producción); con el motor, el del diálogo (14 px) y el de un
 * control (8 px), como pide el sistema y la referencia `Rifas_Seller_Experience_V2_1_B05`.
 * Corre en los tres modos: lo que se espera depende de él.
 */
test.describe('radios de los diálogos de pago y venta (B05.6, cierre)', () => {
  let ctx: PagoContext | undefined

  test.beforeAll(async () => {
    ctx = await prepararPago(4)
    await crearCuentas(ctx)
  })

  test.afterAll(async () => {
    await limpiarPago(ctx)
  })

  const tarea = ENGINE_OFF ? '16px' : '14px'
  const opcion = ENGINE_OFF ? '9px' : '8px'
  const radio = (target: Locator) =>
    target.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)

  for (const width of [1440, 390] as const) {
    test(`venta: reparto, revisión, precio, opciones de la boleta, «Resolver sin venta» y opciones de la compra (${width} px)`, async ({
      page,
    }) => {
      test.setTimeout(180_000)
      const diarios = ctx!.diarios.slice(width === 1440 ? 0 : 2, width === 1440 ? 2 : 4)
      const requestId = await crearSolicitud(ctx!.ana.email, diarios)
      const buyer = await signedInClient(ctx!.ana.email, PASSWORD)
      const { error } = await buyer.rpc('buyer_declare_payment', {
        p_request_id: requestId,
        p_report_key: crypto.randomUUID(),
      })
      if (error) throw new Error(error.message)

      await loginAs(page, ACCOUNTS.otherSeller)
      if (LAB) await setLabCookie(page, '03C.light')
      await page.setViewportSize({ width, height: 844 })
      await page.goto(`/seller/carritos/${requestId}`)
      await expect(page.getByRole('heading', { level: 1, name: 'Confirmar venta' })).toBeVisible()
      const medidas: Record<string, string> = {}

      await page.getByRole('button', { name: 'Repartir un pago' }).first().click()
      const reparto = page.getByRole('dialog', { name: 'Repartir un pago' })
      await expect(reparto).toBeVisible()
      medidas.reparto = await radio(reparto)
      await reparto.getByRole('button', { name: 'Cancelar' }).click()
      await expect(reparto).toBeHidden()

      await page.getByRole('button', { name: 'Marcar todas como pagadas' }).click()
      await page.getByRole('button', { name: 'Revisar y confirmar' }).click()
      const revision = page.getByRole('dialog', { name: 'Revisa la venta' })
      await expect(revision).toBeVisible()
      medidas.revision = await radio(revision)
      await revision.getByRole('button', { name: 'Volver a editar' }).click()
      await expect(revision).toBeHidden()

      const abrir = page.getByRole('button', {
        name: new RegExp(`^Opciones de la boleta ${diarios[0]} /`),
      })
      await abrir.click()
      const menu = page.getByRole('dialog', { name: 'Opciones de la boleta' })
      await expect(menu).toBeVisible()
      medidas.panel = await radio(menu)
      medidas.opcion = await radio(menu.locator('button[data-option]').first())
      await menu.getByRole('button', { name: 'Editar precio' }).click()
      const precio = page.getByRole('dialog', { name: 'Precio de venta' })
      await expect(precio).toBeVisible()
      medidas.precio = await radio(precio)
      await precio.getByRole('button', { name: 'Cancelar' }).click()
      await expect(precio).toBeHidden()

      await abrir.click()
      await expect(menu).toBeVisible()
      await menu.getByRole('button', { name: /^Resolver sin venta/ }).click()
      const resolver = page.getByRole('dialog', { name: 'Resolver sin venta' })
      await expect(resolver).toBeVisible()
      medidas.resolver = await radio(resolver)
      medidas.resolverOpcion = await radio(resolver.getByRole('radio').first())
      await page.keyboard.press('Escape')
      await expect(resolver).toBeHidden()

      await page.getByRole('button', { name: 'Opciones de la compra' }).click()
      const compra = page.getByRole('dialog').filter({ hasText: 'Úsalas solo si algo te impide' })
      await expect(compra).toBeVisible()
      medidas.compra = await radio(compra)
      await page.keyboard.press('Escape')

      expect(medidas).toEqual({
        reparto: tarea,
        revision: tarea,
        panel: tarea,
        opcion,
        precio: tarea,
        resolver: tarea,
        resolverOpcion: opcion,
        compra: tarea,
      })
    })
  }
})

/*
 * B05.6, decisiones A–E del dueño (D-301, punto 14): la boleta de una venta y de un abono en el
 * teléfono, y la cifra principal de dinero. Corre en los tres modos: lo que se espera depende de él.
 *
 *   · E: con el motor, «⋯» (la X en un abono de varias boletas) va en la fila de los números, junto
 *     al precio, a 320, 375 y 390 px: sin desbordes ni solapes, 44 px, números y precio enteros
 *     —también rebajado— y su foco entero dentro de la tarjeta. Sin el motor, en la segunda fila,
 *     como siempre. En un abono el estado sigue debajo.
 *   · B: con el motor, la línea perforada sin muescas; sin él, con ellas.
 *   · A: ni la boleta ni el resumen llevan sombra, en ningún modo (D-297).
 *   · C: con el motor, «Total recibido» y el total de la revisión en el color del texto, con
 *     números tabulares; sin él, el verde de la marca de siempre.
 */
test.describe('la boleta y la cifra de dinero en el teléfono (B05.6, decisiones A–E)', () => {
  let ctx: PagoContext | undefined

  test.beforeAll(async () => {
    ctx = await prepararPago(2)
    await crearCuentas(ctx)
  })

  test.afterAll(async () => {
    await limpiarPago(ctx)
  })

  const ANCHOS = [320, 375, 390] as const

  const cuadro = (page: Page) =>
    page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )

  /** Cada boleta: dónde quedó su botón, si algo se monta o se sale, sus muescas y su sombra. */
  const medirBoletas = (page: Page) =>
    page.locator('[data-ticket-card]').evaluateAll((cards) =>
      cards.map((card) => {
        const box = (el: Element) => el.getBoundingClientRect()
        const head = card.firstElementChild as HTMLElement
        const numeros = card.querySelector('dl')!
        const precio = card.querySelector('[data-ticket-price]')!
        const boton = card.querySelector('[data-ticket-card-options] button')!
        const estado = card.querySelector('[data-ticket-card-status]')
        const [n, p, b, c] = [box(numeros), box(precio), box(boton), box(card)]
        const filaDe = (r: DOMRect) => b.top < r.bottom && b.bottom > r.top
        return {
          numeros: [...numeros.querySelectorAll('dd')].map((dd) => dd.textContent ?? ''),
          botonEnLaFila: filaDe(n),
          estadoDebajo: estado ? box(estado).top >= b.bottom - 0.5 : null,
          solapes:
            n.right > p.left + 0.5 || (filaDe(p) && p.right > b.left + 0.5) || b.right > c.right,
          desborde: head.scrollWidth - head.clientWidth,
          // Para la decisión D: lo que queda libre entre los números y el precio, y su letra.
          holgura: Math.round(p.left - n.right),
          anchoNumeros: Math.round(n.width),
          letra: getComputedStyle(numeros.querySelector('dd')!).fontSize,
          boton: [Math.round(b.width), Math.round(b.height)],
          tachado: precio.querySelector('.line-through') !== null,
          muesca: getComputedStyle(card.querySelector('[data-ticket-perforation]')!, '::before')
            .display,
          sombra: getComputedStyle(card).boxShadow,
        }
      }),
    )

  /** Lo que se espera de cada boleta en el modo de esta pasada. */
  const esperado = {
    botonEnLaFila: !ENGINE_OFF,
    solapes: false,
    desborde: 0,
    boton: [44, 44],
    muesca: ENGINE_OFF ? 'block' : 'none',
    sombra: 'none',
  }

  /** El foco con el teclado en el botón de la boleta: visible y entero dentro de la tarjeta. */
  async function focoEntero(page: Page, boton: Locator) {
    await boton.focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await boton.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
    return boton.evaluate((el) => {
      const s = getComputedStyle(el)
      const fuera = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset)
      const b = el.getBoundingClientRect()
      const c = el.closest('[data-ticket-card]')!.getBoundingClientRect()
      return {
        activo: document.activeElement === el && el.matches(':focus-visible'),
        contorno: s.outlineStyle,
        entero:
          b.top - fuera >= c.top - 0.5 &&
          b.right + fuera <= c.right + 0.5 &&
          b.bottom + fuera <= c.bottom + 0.5,
      }
    })
  }

  /** El color de una cifra: el del texto, el verde de la marca u otro (que se devuelve tal cual). */
  const colorDe = (cifra: Locator) =>
    cifra.evaluate((el) => {
      const sonda = (color: string) => {
        const span = document.createElement('span')
        span.style.color = color
        el.parentElement!.appendChild(span)
        const valor = getComputedStyle(span).color
        span.remove()
        return valor
      }
      const s = getComputedStyle(el)
      const color =
        s.color === sonda('var(--ds-text-default)')
          ? 'texto'
          : s.color === sonda('var(--ds-brand-default)')
            ? 'marca'
            : s.color
      return { color, tabular: s.fontVariantNumeric.includes('tabular-nums') }
    })

  test('venta: «⋯», precio rebajado, muescas, sombra y el total en 320, 375 y 390 px', async ({
    page,
  }, testInfo) => {
    test.setTimeout(180_000)
    const requestId = await crearSolicitud(ctx!.ana.email, ctx!.diarios)
    await loginAs(page, ACCOUNTS.otherSeller)
    if (LAB) await setLabCookie(page, '03C.light')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/seller/carritos/${requestId}`)
    await expect(page.getByRole('heading', { level: 1, name: 'Confirmar venta' })).toBeVisible()
    await expect(page.locator('[data-ticket-card]')).toHaveCount(2)

    // Un precio rebajado: el de la rifa, tachado al lado del acordado.
    await page
      .getByRole('button', { name: new RegExp(`^Opciones de la boleta ${ctx!.diarios[0]} /`) })
      .click()
    await page
      .getByRole('dialog', { name: 'Opciones de la boleta' })
      .getByRole('button', { name: 'Editar precio' })
      .click()
    const precio = page.getByRole('dialog', { name: 'Precio de venta' })
    await expect(precio).toBeVisible()
    const minimo = Number(
      ((await precio.getByText(/Puedes rebajarlo hasta/).textContent()) ?? '').replace(/\D/g, ''),
    )
    expect(minimo).toBeGreaterThan(0)
    await precio.getByLabel('Precio acordado').fill(String(minimo))
    await precio.getByRole('button', { name: 'Aplicar precio' }).click()
    await expect(precio).toBeHidden()

    for (const width of ANCHOS) {
      await page.setViewportSize({ width, height: 844 })
      await cuadro(page)
      const boletas = await medirBoletas(page)
      expect(boletas.map((b) => b.numeros[0]).sort(), `${width} px`).toEqual(
        [...ctx!.diarios].sort(),
      )
      expect(
        boletas.map((b) => b.tachado),
        `${width} px`,
      ).toEqual([true, false])
      for (const boleta of boletas) {
        expect(boleta, `${width} px`).toMatchObject({ ...esperado, estadoDebajo: null })
        for (const numero of boleta.numeros) expect(numero).toMatch(/^\d{2,4}$/)
      }
      expect(await overflow(page), `${width} px`).toBeLessThanOrEqual(0)
      testInfo.annotations.push({
        type: `holgura ${width} px`,
        description: JSON.stringify(
          boletas.map(({ holgura, anchoNumeros, letra }) => ({ holgura, anchoNumeros, letra })),
        ),
      })
      console.log(`[boleta ${width} px] ${testInfo.annotations.at(-1)!.description}`)
      await saveEvidence(page, testInfo, `boleta-venta-${width}`)
    }

    // A 320, lo más estrecho: el foco del botón, entero dentro de la tarjeta.
    await page.setViewportSize({ width: 320, height: 844 })
    const boton = page.getByRole('button', {
      name: new RegExp(`^Opciones de la boleta ${ctx!.diarios[1]} /`),
    })
    if (!ENGINE_OFF) {
      expect(await focoEntero(page, boton)).toEqual({
        activo: true,
        contorno: 'solid',
        entero: true,
      })
    }

    // C: «Total recibido» y el total de la revisión.
    const resumen = page.locator('[data-transaction-summary]')
    const total = await colorDe(resumen.locator('[data-summary-received]'))
    expect(await resumen.evaluate((el) => getComputedStyle(el).boxShadow)).toBe('none')
    await page.getByRole('button', { name: 'Marcar todas como pagadas' }).click()
    await page.getByRole('button', { name: 'Revisar y confirmar' }).click()
    const revision = page.getByRole('dialog', { name: 'Revisa la venta' })
    await expect(revision).toBeVisible()
    // El total resaltado de la revisión: la cifra más grande del diálogo.
    const cifras = revision.locator('strong')
    const mayor = cifras.nth(
      await cifras.evaluateAll((els) => {
        const sizes = els.map((el) => parseFloat(getComputedStyle(el).fontSize))
        return sizes.indexOf(Math.max(...sizes))
      }),
    )
    const enRevision = await colorDe(mayor)
    const esperadoColor = ENGINE_OFF ? 'marca' : 'texto'
    expect({ total, enRevision }).toEqual({
      total: { color: esperadoColor, tabular: true },
      enRevision: { color: esperadoColor, tabular: true },
    })
    await revision.getByRole('button', { name: 'Volver a editar' }).click()
  })

  test('abono: la X junto al precio y el estado debajo, en 320, 375 y 390 px', async ({
    page,
  }, testInfo) => {
    const refs = await loadSeedRefs()
    const cliente = await createClientFor(refs, unique('Boleta en el teléfono'))
    const precio = await raffleTicketPrice(refs)
    const boletas: string[] = []
    for (let i = 0; i < 2; i++) {
      const numeros = randomTicketNumbers()
      const { id } = await createAssignedTicket(refs, {
        dailyNumber: numeros.daily,
        weeklyNumber: numeros.weekly,
        clientId: cliente.id,
        salePrice: precio,
      })
      boletas.push(id)
    }
    await createPaymentWithAllocation(refs, {
      clientId: cliente.id,
      ticketId: boletas[0]!,
      amount: Math.floor(precio / 2),
      method: 'cash',
      paymentDate: todayBogota(),
    })

    await loginAs(page, ACCOUNTS.seller)
    if (LAB) await setLabCookie(page, '03C.light')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/seller/payments/new?clientId=${cliente.id}`)
    await expect(page.locator('[data-ticket-card]')).toHaveCount(2)

    for (const width of ANCHOS) {
      await page.setViewportSize({ width, height: 844 })
      await cuadro(page)
      for (const boleta of await medirBoletas(page)) {
        expect(boleta, `${width} px`).toMatchObject({
          ...esperado,
          // Con el motor, el estado queda solo debajo; sin él, comparte la fila con la X.
          estadoDebajo: !ENGINE_OFF,
        })
      }
      expect(await overflow(page), `${width} px`).toBeLessThanOrEqual(0)
      await saveEvidence(page, testInfo, `boleta-abono-${width}`)
    }
  })
})

/**
 * B05.6 (D-301, conformidad tipográfica): la venta y el pago piden su tipografía por rol
 * (`type-<uso>`, `registry-extensions.json` B05.6-X.4). Sin el motor, quitar esas clases no cambia
 * ni un píxel; con él, cada pieza mide exactamente lo que dice el contrato en cada ancho. Además,
 * la composición con los casos largos: números de cuatro cifras, precio alto y rebajado, totales
 * de ocho cifras y el botón de 44 px, a 320, 375 y 390 px.
 */
test.describe('tipografía de la venta y el pago por rol (B05.6, D-301)', () => {
  let ctx: PagoContext | undefined

  test.beforeAll(async () => {
    ctx = await prepararPago(2)
    await crearCuentas(ctx)
  })

  test.afterAll(async () => {
    await limpiarPago(ctx)
  })

  const ANCHOS = [320, 375, 390, 768, 1440] as const
  const TELEFONOS = [320, 375, 390] as const

  type Scale = [number, number, number]
  const ext = JSON.parse(
    readFileSync(
      path.join(process.cwd(), 'src/features/brand-theme/registry-extensions.json'),
      'utf8',
    ),
  ) as {
    foundations: {
      type: {
        tracking: Record<string, string>
        scale: Record<string, { type: Scale; tracking: string }>
        compact: Record<string, { type: Scale; tracking: string }>
        roles: Record<
          string,
          { tabular?: boolean } & Partial<Record<'base' | '361' | '768', string>>
        >
      }
    }
  }
  const b03 = (
    JSON.parse(
      readFileSync(path.join(process.cwd(), 'src/features/brand-theme/registry.json'), 'utf8'),
    ) as { foundations: { type: Record<string, Scale> } }
  ).foundations.type
  const { tracking, scale, compact, roles } = ext.foundations.type
  const escala: Record<string, { type: Scale; tracking: string }> = {
    ...Object.fromEntries(
      Object.entries(b03).map(([name, value]) => [
        name,
        { type: value, tracking: tracking[name]! },
      ]),
    ),
    ...scale,
    ...compact,
  }

  /** Lo que el contrato pide para un rol a un ancho. */
  function contrato(role: string, ancho: number) {
    const r = roles[role]!
    const name = (ancho >= 768 && r['768']) || (ancho >= 361 && r['361']) || r.base!
    const { type, tracking: ls } = escala[name]!
    return {
      letra: `${type[0]}px`,
      interlineado: `${type[1]}px`,
      peso: String(type[2]),
      espaciado: parseFloat(ls),
      tabular: !!r.tabular,
    }
  }

  const cuadro = (page: Page) =>
    page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )

  /** Cada pieza visible con un `type-*`: su rol y lo que mide. */
  const piezas = (page: Page) =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('[class*="type-"]')]
        .filter((el) => el.getClientRects().length > 0)
        .flatMap((el) => {
          const role = [...el.classList].find((c) => c.startsWith('type-'))?.slice(5)
          if (!role) return []
          const s = getComputedStyle(el)
          return [
            {
              role,
              texto: (el.textContent ?? '').trim().slice(0, 30),
              letra: s.fontSize,
              interlineado: s.lineHeight,
              peso: s.fontWeight,
              espaciado: parseFloat(s.letterSpacing) || 0,
              tabular: s.fontVariantNumeric.includes('tabular-nums'),
            },
          ]
        }),
    )

  /** Sin el motor: quitar las `type-*` no cambia tamaño, interlineado, peso ni espaciado. */
  const sinEfecto = (page: Page) =>
    page.evaluate(() => {
      const els = [...document.querySelectorAll<HTMLElement>('[class*="type-"]')].filter(
        (el) => el.getClientRects().length > 0,
      )
      const mide = () =>
        els.map((el) => {
          const s = getComputedStyle(el)
          return [s.fontSize, s.lineHeight, s.fontWeight, s.letterSpacing].join(' ')
        })
      const antes = mide()
      const quitadas = els.map((el) => {
        const clases = [...el.classList].filter((c) => c.startsWith('type-'))
        el.classList.remove(...clases)
        return clases
      })
      const despues = mide()
      els.forEach((el, i) => el.classList.add(...quitadas[i]!))
      return {
        piezas: els.length,
        distintas: antes.flatMap((a, i) => (a === despues[i] ? [] : [`${a} → ${despues[i]}`])),
      }
    })

  /** Con el motor, lo del contrato; sin él, nada cambia al quitar las clases. */
  async function comprobarRoles(page: Page, ancho: number, donde: string) {
    if (ENGINE_OFF) {
      const r = await sinEfecto(page)
      expect(r.piezas, `${donde} ${ancho} px`).toBeGreaterThan(0)
      expect(r.distintas, `${donde} ${ancho} px`).toEqual([])
      return
    }
    const medidas = await piezas(page)
    expect(medidas.length, `${donde} ${ancho} px`).toBeGreaterThan(0)
    for (const { role, texto, ...medida } of medidas) {
      const pedido = contrato(role, ancho)
      expect(
        { ...medida, tabular: pedido.tabular ? medida.tabular : false },
        `${donde} ${ancho} px: type-${role} «${texto}»`,
      ).toEqual({ ...pedido, tabular: pedido.tabular })
    }
  }

  /** La venta con los casos largos: boletas, título, flecha y total. */
  const medirVenta = (page: Page) =>
    page.evaluate(() => {
      const deshacer: (() => void)[] = []
      const fija = (el: Element | null, valor: string) => {
        const n = el && (document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode() as Text)
        if (!n) return
        const antes = n.nodeValue
        n.nodeValue = valor
        deshacer.push(() => (n.nodeValue = antes))
      }
      for (const card of document.querySelectorAll('[data-ticket-card]')) {
        card.querySelectorAll('dd').forEach((dd) => fija(dd, '8888'))
        fija(card.querySelector('[data-ticket-price] strong'), '$1.500.000')
        fija(card.querySelector('[data-ticket-price] .line-through span'), '$2.000.000')
      }
      fija(document.querySelector('[data-summary-received]'), '$12.500.000')
      const h1 = document.querySelector<HTMLElement>('[data-task-header] h1')!
      const range = document.createRange()
      range.selectNodeContents(h1)
      const lineas = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size
      const flecha = document.querySelector('[data-task-header] a, [data-task-header] button')!
      const primera = range.getClientRects()[0]!
      const f = flecha.getBoundingClientRect()
      const total = document.querySelector<HTMLElement>('[data-summary-received]')!
      const out = {
        pagina: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        lineasTitulo: lineas,
        // El centro de la flecha y el de la primera línea del título: alineados.
        flechaDesfase: Math.abs(
          Math.round(f.top + f.height / 2 - (primera.top + primera.height / 2)),
        ),
        flecha: [Math.round(f.width), Math.round(f.height)],
        totalDesborde: total.scrollWidth - total.clientWidth,
        boletas: [...document.querySelectorAll<HTMLElement>('[data-ticket-card]')].map((card) => {
          const n = card.querySelector('dl')!.getBoundingClientRect()
          const p = card.querySelector('[data-ticket-price]')!.getBoundingClientRect()
          const b = card.querySelector('[data-ticket-card-options] button')!.getBoundingClientRect()
          const c = card.getBoundingClientRect()
          const misma = b.top < p.bottom && b.bottom > p.top
          return {
            holgura: Math.round(p.left - n.right) >= 8,
            solapes:
              n.right > p.left + 0.5 ||
              (misma && p.right > b.left + 0.5) ||
              b.right > c.right + 0.5,
            boton: [Math.round(b.width), Math.round(b.height)],
            tachado: !!card.querySelector('[data-ticket-price] .line-through'),
          }
        }),
      }
      deshacer.reverse().forEach((d) => d())
      return out
    })

  /** Una cifra larga en su caja: no se sale ni se monta sobre su etiqueta. */
  const medirCifras = (page: Page, selector: string, valor: string) =>
    page.evaluate(
      ({ selector, valor }) =>
        [...document.querySelectorAll<HTMLElement>(selector)]
          .filter((el) => el.getClientRects().length > 0)
          .map((el) => {
            const n = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode() as Text
            const antes = n.nodeValue
            n.nodeValue = valor
            // Un hijo de flex se vuelve bloque: su caja es la fila, y su vecino, la etiqueta.
            const padre = el.parentElement!
            const fila = getComputedStyle(padre)
            const enFila = fila.display.includes('flex') && fila.flexDirection === 'row'
            const caja = enFila || getComputedStyle(el).display.startsWith('inline') ? padre : el
            const etiqueta = enFila ? el.previousElementSibling : null
            const out = {
              desborde: Math.max(
                caja.scrollWidth - caja.clientWidth,
                Math.round(el.getBoundingClientRect().right - caja.getBoundingClientRect().right),
              ),
              separacion: etiqueta
                ? Math.round(
                    el.getBoundingClientRect().left - etiqueta.getBoundingClientRect().right,
                  )
                : null,
              pagina: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            }
            n.nodeValue = antes
            return out
          }),
      { selector, valor },
    )

  /**
   * Con el texto al 200 % y los casos largos (números de cuatro cifras, precio alto y rebajado,
   * montos de ocho cifras): cuánto se sale la página. En el teléfono se salía, con el motor y sin
   * él, hasta I-247 (D-301 punto 16); desde entonces, en ningún ancho.
   */
  async function textoAmpliado(page: Page, ancho: number, donde: string, testInfo: TestInfo) {
    const pagina = await page.evaluate(() => {
      const deshacer: (() => void)[] = []
      const fija = (el: Element | null, valor: string) => {
        const n = el && (document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode() as Text)
        if (!n) return
        const antes = n.nodeValue
        n.nodeValue = valor
        deshacer.push(() => (n.nodeValue = antes))
      }
      for (const card of document.querySelectorAll('[data-ticket-card]')) {
        card.querySelectorAll('dd').forEach((dd) => fija(dd, '8888'))
        fija(card.querySelector('[data-ticket-price] strong'), '$1.500.000')
        fija(card.querySelector('[data-ticket-price] .line-through span'), '$2.000.000')
      }
      document
        .querySelectorAll(
          '[data-summary-received], [role="dialog"] strong.type-money-figure, [data-task-success] dd',
        )
        .forEach((el) => fija(el, '$12.500.000'))
      const raiz = document.documentElement
      raiz.style.fontSize = '200%'
      const out = raiz.scrollWidth - raiz.clientWidth
      raiz.style.fontSize = ''
      deshacer.reverse().forEach((d) => d())
      return out
    })
    await cuadro(page)
    testInfo.annotations.push({
      type: `texto 200 % ${donde} ${ancho} px`,
      description: `${pagina}`,
    })
    return pagina
  }

  test('venta: tarea, boletas, resumen, revisión y éxito en cinco anchos', async ({
    page,
  }, testInfo) => {
    test.setTimeout(240_000)
    const requestId = await crearSolicitud(ctx!.ana.email, ctx!.diarios)
    await loginAs(page, ACCOUNTS.otherSeller)
    if (LAB) await setLabCookie(page, '03C.light')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/seller/carritos/${requestId}`)
    await expect(page.getByRole('heading', { level: 1, name: 'Confirmar venta' })).toBeVisible()

    // Un precio rebajado, para que la boleta lleve el tachado.
    await page
      .getByRole('button', { name: new RegExp(`^Opciones de la boleta ${ctx!.diarios[0]} /`) })
      .click()
    const opciones = page.getByRole('dialog', { name: 'Opciones de la boleta' })
    await comprobarRoles(page, 390, 'opciones de la boleta')
    await opciones.getByRole('button', { name: 'Editar precio' }).click()
    const precio = page.getByRole('dialog', { name: 'Precio de venta' })
    const minimo = Number(
      ((await precio.getByText(/Puedes rebajarlo hasta/).textContent()) ?? '').replace(/\D/g, ''),
    )
    await precio.getByLabel('Precio acordado').fill(String(minimo))
    await precio.getByRole('button', { name: 'Aplicar precio' }).click()
    await expect(precio).toBeHidden()
    await page.getByRole('button', { name: 'Marcar todas como pagadas' }).click()

    for (const ancho of ANCHOS) {
      await page.setViewportSize({ width: ancho, height: 844 })
      await cuadro(page)
      await comprobarRoles(page, ancho, 'venta')
      const venta = await medirVenta(page)
      expect(venta, `venta ${ancho} px`).toMatchObject({
        pagina: 0,
        lineasTitulo: 1,
        flecha: [44, 44],
        totalDesborde: 0,
      })
      expect(venta.flechaDesfase, `flecha ${ancho} px`).toBeLessThanOrEqual(1)
      expect(
        venta.boletas.map((b) => b.tachado),
        `${ancho} px`,
      ).toEqual([true, false])
      for (const boleta of venta.boletas) {
        expect(boleta, `boleta ${ancho} px`).toMatchObject({
          holgura: true,
          solapes: false,
          boton: [44, 44],
        })
      }
      if (ancho !== 375) await saveEvidence(page, testInfo, `tipografia-venta-${ancho}`)
      // Desde I-247 (D-301 punto 16), en los cinco anchos: antes, solo desde 768 px.
      expect(await textoAmpliado(page, ancho, 'venta', testInfo)).toBe(0)
    }

    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: 'Revisar y confirmar' }).click()
    const revision = page.getByRole('dialog', { name: 'Revisa la venta' })
    await expect(revision).toBeVisible()
    const total = '[role="dialog"] strong.type-money-figure'
    for (const ancho of ANCHOS) {
      await page.setViewportSize({ width: ancho, height: 844 })
      await cuadro(page)
      await comprobarRoles(page, ancho, 'revisión')
      for (const valor of ['$12.500.000', '$99.999.999']) {
        for (const cifra of await medirCifras(page, total, valor)) {
          expect(cifra.desborde, `revisión ${ancho} px ${valor}`).toBeLessThanOrEqual(0)
          expect(cifra.separacion, `revisión ${ancho} px ${valor}`).toBeGreaterThanOrEqual(8)
          expect(cifra.pagina, `revisión ${ancho} px ${valor}`).toBe(0)
        }
      }
      if (ancho === 320 || ancho === 1440)
        await saveEvidence(page, testInfo, `tipografia-revision-${ancho}`)
      expect(await textoAmpliado(page, ancho, 'revisión', testInfo)).toBe(0)
    }

    await page.setViewportSize({ width: 390, height: 844 })
    await revision.getByRole('button', { name: 'Confirmar venta' }).click()
    await expect(page.locator('[data-task-success]')).toBeVisible({ timeout: 20_000 })
    for (const ancho of ANCHOS) {
      await page.setViewportSize({ width: ancho, height: 844 })
      await cuadro(page)
      await comprobarRoles(page, ancho, 'éxito')
      for (const valor of ['$12.500.000', '$99.999.999']) {
        for (const cifra of await medirCifras(page, '[data-task-success] dd', valor)) {
          expect(cifra.desborde, `éxito ${ancho} px ${valor}`).toBeLessThanOrEqual(0)
          expect(cifra.pagina, `éxito ${ancho} px ${valor}`).toBe(0)
        }
      }
      if (ancho === 320 || ancho === 1440)
        await saveEvidence(page, testInfo, `tipografia-exito-${ancho}`)
      expect(await textoAmpliado(page, ancho, 'éxito', testInfo)).toBe(0)
    }
    console.log(
      `[tipografía, texto 200 %] ${testInfo.annotations
        .filter((a) => a.type.startsWith('texto 200'))
        .map((a) => `${a.type.slice(12)}: ${a.description}`)
        .join(' · ')}`,
    )
  })

  test('abono: abonado, saldo, etiquetas y botones compactos en cinco anchos', async ({
    page,
  }, testInfo) => {
    const refs = await loadSeedRefs()
    const cliente = await createClientFor(refs, unique('Tipografía del abono'))
    const precioBoleta = await raffleTicketPrice(refs)
    const boletas: string[] = []
    for (let i = 0; i < 2; i++) {
      const numeros = randomTicketNumbers()
      const { id } = await createAssignedTicket(refs, {
        dailyNumber: numeros.daily,
        weeklyNumber: numeros.weekly,
        clientId: cliente.id,
        salePrice: precioBoleta,
      })
      boletas.push(id)
    }
    await createPaymentWithAllocation(refs, {
      clientId: cliente.id,
      ticketId: boletas[0]!,
      amount: Math.floor(precioBoleta / 2),
      method: 'cash',
      paymentDate: todayBogota(),
    })
    await loginAs(page, ACCOUNTS.seller)
    if (LAB) await setLabCookie(page, '03C.light')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`/seller/payments/new?clientId=${cliente.id}`)
    await expect(page.locator('[data-ticket-card]')).toHaveCount(2)
    for (const ancho of ANCHOS) {
      await page.setViewportSize({ width: ancho, height: 844 })
      await cuadro(page)
      await comprobarRoles(page, ancho, 'abono')
      // «Abonado antes» y «Saldo actual» a la vez con cifras largas: no se tocan ni se salen.
      const par = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('[data-ticket-current]')].map((grupo) => {
          const strongs = [...grupo.querySelectorAll<HTMLElement>('strong.type-money-secondary')]
          const textos = strongs.map((s) => {
            const n = document.createTreeWalker(s, NodeFilter.SHOW_TEXT).nextNode() as Text
            const v = n.nodeValue
            n.nodeValue = '$1.250.000'
            return [n, v] as const
          })
          const [a, b] = strongs.map((s) => s.parentElement!.getBoundingClientRect())
          const out = {
            cifras: strongs.length,
            separacion: Math.round(b!.left - a!.right),
            lineas: strongs.map(
              (s) => new Set([...s.getClientRects()].map((r) => Math.round(r.top))).size,
            ),
            pagina: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          }
          for (const [n, v] of textos) n.nodeValue = v
          return out
        }),
      )
      expect(par.length, `abono ${ancho} px`).toBeGreaterThan(0)
      for (const p of par) {
        expect(p, `abono ${ancho} px`).toMatchObject({ cifras: 2, lineas: [1, 1], pagina: 0 })
        expect(p.separacion, `abono ${ancho} px`).toBeGreaterThanOrEqual(8)
      }
      // Los botones compactos con el rol de etiqueta conservan sus 44 px.
      const botones = await page
        .locator('button.type-label')
        .evaluateAll((els) =>
          els
            .filter((el) => el.getClientRects().length > 0)
            .map((el) => Math.round(el.getBoundingClientRect().height)),
        )
      for (const alto of botones) expect(alto, `botón ${ancho} px`).toBeGreaterThanOrEqual(44)
      expect(await overflow(page), `abono ${ancho} px`).toBeLessThanOrEqual(0)
      if (TELEFONOS.includes(ancho as (typeof TELEFONOS)[number]) && ancho !== 375)
        await saveEvidence(page, testInfo, `tipografia-abono-${ancho}`)
    }
  })
})

/**
 * I-247 (D-301 punto 16): la venta y el pago con el texto agrandado y en reflujo.
 *
 * El texto se agranda como lo hace el ajuste del navegador: la letra de la raíz al 150 % y al
 * 200 % (todo el sistema está en `rem`). El reflujo es otra cosa —320 px CSS con el texto al
 * 100 % (WCAG 1.4.10)— y se nombra aparte. En cada caso, con números de boleta de cuatro cifras
 * con ceros a la izquierda, precios altos y rebajados y montos de siete y ocho cifras:
 *
 *   * la página no se desplaza de lado, y ningún diálogo tampoco;
 *   * ningún texto se sale de su caja, y ningún contenedor que recorta deja fuera a un hijo (las
 *     muescas de la boleta sin el motor son un adorno, no un hijo: no cuentan);
 *   * los botones son los mismos y ninguno baja de 44 px por lado, y los números de
 *     boleta se leen completos;
 *   * la barra inferior del teléfono no ocupa más del 40 % del alto.
 *
 * Al 100 %, y con los datos reales, las filas que se reorganizan siguen en una sola fila: la
 * composición de siempre. A 320 px, con el texto al 100 y al 200 %, el foco del teclado no queda
 * tapado por la barra inferior ni por la navegación.
 */
test.describe('texto agrandado y reflujo en la venta y el pago (I-247, D-301 punto 16)', () => {
  let ctx: PagoContext | undefined

  test.beforeAll(async () => {
    ctx = await prepararPago(2)
    await crearCuentas(ctx)
  })

  test.afterAll(async () => {
    await limpiarPago(ctx)
  })

  const TELEFONOS = [320, 375, 390] as const
  const TEXTOS = [100, 150, 200] as const
  const ALTO = 844
  const NUMERO = '0808'

  type Medida = {
    pagina: number
    lateral: string[]
    textoFuera: string[]
    recortado: string[]
    /** Nombre, ancho y alto de cada botón visible, en orden del documento. */
    botones: [string, number, number][]
    numeros: string[]
    barra: number | null
  }

  async function asentar(page: Page) {
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
    )
  }

  /** Pone los casos largos y el texto a `texto` %; `dejar` lo deja así para una captura. */
  async function agrandar(page: Page, texto: number, dejar: boolean): Promise<Medida> {
    return page.evaluate(
      ({ texto, numero, dejar }) => {
        const deshacer: (() => void)[] = []
        const fija = (el: Element | null, valor: string) => {
          const n =
            el && (document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode() as Text | null)
          if (!n) return
          const antes = n.nodeValue
          n.nodeValue = valor
          deshacer.push(() => (n.nodeValue = antes))
        }
        for (const card of document.querySelectorAll('[data-ticket-card]')) {
          card.querySelectorAll('dd').forEach((dd) => fija(dd, numero))
          fija(card.querySelector('[data-ticket-price] strong'), '$1.500.000')
          fija(card.querySelector('[data-ticket-price] .line-through span'), '$2.000.000')
          card.querySelectorAll('strong.type-money-secondary').forEach((s) => fija(s, '$1.250.000'))
        }
        document
          .querySelectorAll(
            '[data-summary-received], [data-summary-balance], [role="dialog"] strong.type-money-figure, [data-task-success] dd, [data-mobile-review-bar] strong',
          )
          .forEach((el) => fija(el, '$12.500.000'))
        document
          .querySelectorAll(
            '[data-transaction-summary] p > strong, [role="dialog"] .border-t p > strong:not(.type-money-figure), [data-result-row] .text-right > p:first-child',
          )
          .forEach((el) => fija(el, '$1.500.000'))
        const raiz = document.documentElement
        raiz.style.fontSize = texto === 100 ? '' : `${texto}%`
        const W = raiz.clientWidth
        const ajeno = (el: Element) => !!el.closest('.sr-only, header, [data-sync-announcer]')
        const visible = (el: Element) =>
          el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
        const nombre = (el: Element) =>
          `${el.tagName.toLowerCase()} «${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}»`
        const textoFuera = new Set<string>()
        const recortado = new Set<string>()
        const lateral = new Set<string>()
        for (const el of document.querySelectorAll('body *')) {
          if (ajeno(el) || !visible(el)) continue
          const s = getComputedStyle(el)
          const r = el.getBoundingClientRect()
          const izq = r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft)
          const der = r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight)
          // Su propio texto, sin el de sus hijos.
          for (const n of el.childNodes) {
            if (n.nodeType !== Node.TEXT_NODE || !(n.nodeValue ?? '').trim()) continue
            const rango = document.createRange()
            rango.selectNodeContents(n)
            for (const t of rango.getClientRects()) {
              if (t.width && (t.right > der + 1 || t.left < izq - 1)) textoFuera.add(nombre(el))
            }
          }
          if (el.matches('input, textarea, select')) continue
          // Lo que recorta no deja fuera a ningún hijo (un elemento, no un adorno `::before`). Se
          // recorta en el borde del relleno, no del contenido: un hijo puede ocupar el relleno.
          if (['hidden', 'clip'].includes(s.overflowX)) {
            const izqRelleno = r.left + parseFloat(s.borderLeftWidth)
            const derRelleno = r.right - parseFloat(s.borderRightWidth)
            for (const h of el.querySelectorAll('*')) {
              if (ajeno(h) || !visible(h)) continue
              const b = h.getBoundingClientRect()
              const fuera = Math.max(b.right - derRelleno, izqRelleno - b.left)
              if (b.width && fuera > 1) {
                recortado.add(`${nombre(el)} → ${nombre(h)}: ${Math.round(fuera)} px`)
                break
              }
            }
          }
          // Nada se desplaza de lado: ni un diálogo ni una lista.
          if (['auto', 'scroll'].includes(s.overflowX) && el.scrollWidth > el.clientWidth + 1)
            lateral.add(`${nombre(el)} ${el.scrollWidth - el.clientWidth}`)
        }
        const botones = [
          ...document.querySelectorAll(
            'main button, main a[data-slot="button"], [role="dialog"] button, [role="dialog"] a[data-slot="button"]',
          ),
        ]
          .filter((el) => !ajeno(el) && visible(el))
          .map((el): [string, number, number] => {
            const b = el.getBoundingClientRect()
            const n = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim()
            return [
              n.replace(/\s+/g, ' '),
              Math.round(b.width * 10) / 10,
              Math.round(b.height * 10) / 10,
            ]
          })
        const numeros = [...document.querySelectorAll('[data-ticket-card] dd')].map(
          (dd) => dd.textContent ?? '',
        )
        const barra = document.querySelector('[data-mobile-review-bar]')
        const out = {
          pagina: raiz.scrollWidth - W,
          lateral: [...lateral],
          textoFuera: [...textoFuera],
          recortado: [...recortado],
          botones,
          numeros,
          barra: barra && visible(barra) ? Math.round(barra.getBoundingClientRect().height) : null,
        }
        const volver = () => {
          raiz.style.fontSize = ''
          deshacer.reverse().forEach((d) => d())
        }
        if (dejar) (window as unknown as { __i247?: () => void }).__i247 = volver
        else volver()
        return out
      },
      { texto, numero: NUMERO, dejar },
    )
  }

  /** Al 100 % y con los datos reales: las filas que se reorganizan siguen en una sola fila. */
  async function filasPartidas(page: Page): Promise<string[]> {
    return page.evaluate(() => {
      const malas: string[] = []
      const nombre = (el: Element) =>
        `${el.tagName.toLowerCase()} «${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}»`
      for (const fila of document.querySelectorAll(
        '[data-transaction-summary] p.flex.justify-between, [data-review-dialog] .border-t > p.flex, [data-result-row], [data-ticket-current] > div.flex, [data-ticket-projected] > div.flex, [data-mobile-review-bar], [data-task-success] dl',
      )) {
        const hijos = [...fila.children].filter((h) => h.getClientRects().length > 0)
        if (hijos.length < 2) continue
        const a = hijos[0]!.getBoundingClientRect()
        for (const h of hijos.slice(1)) {
          const b = h.getBoundingClientRect()
          if (b.top >= a.bottom - 0.5 || b.bottom <= a.top + 0.5) {
            malas.push(nombre(fila))
            break
          }
        }
      }
      // La cabecera de la boleta conserva su rejilla: el precio en la fila de los números, y los
      // números uno al lado del otro.
      for (const card of document.querySelectorAll('[data-ticket-card]')) {
        const precio = card.querySelector('[data-ticket-price]')?.getBoundingClientRect()
        const dl = card.querySelector('dl')?.getBoundingClientRect()
        const filas = new Set(
          [...card.querySelectorAll('dd')].map((dd) => Math.round(dd.getBoundingClientRect().top)),
        )
        if (!precio || !dl) continue
        if (precio.top >= dl.bottom - 0.5 || filas.size > 1) malas.push(`boleta ${nombre(card)}`)
      }
      return malas
    })
  }

  /**
   * El foco recorre la pantalla con Tab, con el texto a `texto` %, y ni la barra inferior ni la
   * navegación lo tapan (WCAG 2.4.11): se mira qué hay encima del centro de lo enfocado.
   */
  async function focoTapado(page: Page, texto: number, pasos: number): Promise<string[]> {
    const webkit = page.context().browser()?.browserType().name() === 'webkit'
    await page.evaluate((texto) => {
      document.documentElement.style.fontSize = texto === 100 ? '' : `${texto}%`
      ;(document.activeElement as HTMLElement | null)?.blur()
      window.scrollTo(0, 0)
    }, texto)
    const tapados: string[] = []
    let primero: string | null = null
    for (let i = 0; i < pasos; i++) {
      await page.keyboard.press('Tab')
      await page.waitForTimeout(120)
      const r = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null
        if (!el || el === document.body) return null
        const b = el.getBoundingClientRect()
        const x = Math.min(Math.max(b.left + b.width / 2, 1), innerWidth - 1)
        const y = Math.min(Math.max(b.top + Math.min(b.height / 2, 22), 1), innerHeight - 1)
        const encima = document.elementFromPoint(x, y)
        const libre = !!encima && (el === encima || el.contains(encima) || encima.contains(el))
        const texto = (e: Element) =>
          (
            e.getAttribute('aria-label') ??
            (e as HTMLInputElement).labels?.[0]?.textContent ??
            e.textContent ??
            ''
          )
            .trim()
            .replace(/\s+/g, ' ')
            .slice(0, 40)
        const nombre = `${el.tagName.toLowerCase()} «${texto(el)}»`
        const bien = libre && b.bottom > 0 && b.top < innerHeight
        const tapa = encima
          ? `${encima.tagName.toLowerCase()}${encima.id ? `#${encima.id}` : ''}.${[...encima.classList].slice(0, 3).join('.')}`
          : 'nada'
        return {
          nombre,
          bien,
          campo: el.matches('input, textarea'),
          detalle: bien
            ? nombre
            : `${nombre} (encima: ${tapa}; caja ${Math.round(b.top)}–${Math.round(b.bottom)})`,
        }
      })
      if (!r) continue
      if (r.nombre === primero) break
      primero ??= r.nombre
      if (r.bien) continue
      // WebKit, al enfocar un campo de texto con el teclado, solo trae a la vista el cursor: no
      // respeta el `scroll-margin` del campo y puede dejarlo bajo la navegación inferior, ya al
      // 100 %. Es anterior a I-247 y no viene del texto agrandado (I-248): se anota, no se exige.
      if (r.campo && webkit) console.log(`[I-248 WebKit, texto al ${texto} %] ${r.detalle}`)
      else tapados.push(r.detalle)
    }
    // Y el foco no corrió ninguna boleta de lado: su contenido sigue en su sitio.
    const corridas = await page.evaluate(() =>
      [...document.querySelectorAll('[data-ticket-card]')]
        .filter((c) => c.scrollLeft !== 0 || c.scrollTop !== 0)
        .map((c) => `boleta «${c.getAttribute('aria-label')}» corrida ${c.scrollLeft} px`),
    )
    await page.evaluate(() => (document.documentElement.style.fontSize = ''))
    return [...tapados, ...corridas]
  }

  async function comprobar(page: Page, pantalla: string, testInfo: TestInfo) {
    for (const ancho of TELEFONOS) {
      await page.setViewportSize({ width: ancho, height: ALTO })
      await asentar(page)
      expect(await filasPartidas(page), `${pantalla} ${ancho} px al 100 %`).toEqual([])
      let base: [string, number, number][] = []
      for (const texto of TEXTOS) {
        const m = await agrandar(page, texto, false)
        const donde =
          texto === 100
            ? `${pantalla}: reflujo a ${ancho} px (texto al 100 %)`
            : `${pantalla} ${ancho} px, texto al ${texto} %`
        expect(m.pagina, donde).toBeLessThanOrEqual(0)
        expect(m.lateral, donde).toEqual([])
        expect(m.textoFuera, donde).toEqual([])
        expect(m.recortado, donde).toEqual([])
        expect(new Set(m.numeros), donde).toEqual(new Set(m.numeros.length ? [NUMERO] : []))
        if (texto === 100) base = m.botones
        else {
          // El área táctil no se reduce: los mismos botones, y ninguno baja de 44 px por lado (o
          // de lo que medía al 100 %, si era menos). No se compara con su alto al 100 %: un botón
          // que partía su texto en dos líneas puede quedar en una sola, más bajo pero en una fila
          // entera, y uno que se estira con la fila puede estrecharse un poco cuando su vecino crece.
          expect(
            m.botones.map(([nombre]) => nombre),
            donde,
          ).toEqual(base.map(([nombre]) => nombre))
          m.botones.forEach(([nombre, ancho, alto], i) => {
            const [, ancho0, alto0] = base[i]!
            expect(
              Math.min(ancho, alto),
              `${donde}: botón «${nombre}» (${ancho}×${alto}; al 100 %, ${ancho0}×${alto0})`,
            ).toBeGreaterThanOrEqual(Math.min(44, ancho0, alto0) - 0.5)
          })
        }
        if (m.barra !== null) {
          expect(m.barra, `${donde}: barra inferior`).toBeLessThanOrEqual(ALTO * 0.4)
          testInfo.annotations.push({ type: `I-247 barra ${donde}`, description: `${m.barra}` })
        }
      }
      if (ancho !== 375) {
        await agrandar(page, 200, true)
        await asentar(page)
        await saveEvidence(page, testInfo, `i247-${pantalla}-${ancho}-200`)
        await page.evaluate(() => (window as unknown as { __i247?: () => void }).__i247?.())
      }
    }
    await page.setViewportSize({ width: 390, height: ALTO })
    await asentar(page)
  }

  test('venta: boletas con precio rebajado, opciones, precio, resumen, revisión y éxito', async ({
    page,
  }, testInfo) => {
    test.setTimeout(420_000)
    const requestId = await crearSolicitud(ctx!.ana.email, ctx!.diarios)
    await loginAs(page, ACCOUNTS.otherSeller)
    if (LAB) await setLabCookie(page, '03C.light')
    await page.setViewportSize({ width: 390, height: ALTO })
    await page.goto(`/seller/carritos/${requestId}`)
    await expect(page.getByRole('heading', { level: 1, name: 'Confirmar venta' })).toBeVisible()

    await page
      .getByRole('button', { name: /^Opciones de la boleta / })
      .first()
      .click()
    await page
      .getByRole('dialog', { name: 'Opciones de la boleta' })
      .getByRole('button', { name: 'Editar precio' })
      .click()
    const precio = page.getByRole('dialog', { name: 'Precio de venta' })
    await expect(precio).toBeVisible()
    await comprobar(page, 'precio', testInfo)
    const minimo = Number(
      ((await precio.getByText(/Puedes rebajarlo hasta/).textContent()) ?? '').replace(/\D/g, ''),
    )
    await precio.getByLabel('Precio acordado').fill(String(minimo))
    await precio.getByRole('button', { name: 'Aplicar precio' }).click()
    await expect(precio).toBeHidden()
    await page.getByRole('button', { name: 'Marcar todas como pagadas' }).click()
    await page.locator('body').click({ position: { x: 2, y: 300 } })
    await comprobar(page, 'venta', testInfo)

    await page.setViewportSize({ width: 320, height: ALTO })
    const focoVenta = { 100: await focoTapado(page, 100, 45), 200: await focoTapado(page, 200, 45) }
    console.log(`[I-247 venta] foco tapado a 320 px: ${JSON.stringify(focoVenta)}`)
    expect(focoVenta, 'venta: foco tapado a 320 px, texto al 100 y al 200 %').toEqual({
      100: [],
      200: [],
    })
    await page.setViewportSize({ width: 390, height: ALTO })

    await page
      .getByRole('button', { name: /^Opciones de la boleta / })
      .first()
      .click()
    const opciones = page.getByRole('dialog', { name: 'Opciones de la boleta' })
    await expect(opciones).toBeVisible()
    await comprobar(page, 'opciones', testInfo)
    await page.keyboard.press('Escape')
    await expect(opciones).toBeHidden()

    await page.getByRole('button', { name: 'Revisar y confirmar' }).click()
    const revision = page.getByRole('dialog', { name: 'Revisa la venta' })
    await expect(revision).toBeVisible()
    await comprobar(page, 'revision', testInfo)
    await revision.getByRole('button', { name: 'Confirmar venta' }).click()
    await expect(page.locator('[data-task-success]')).toBeVisible({ timeout: 20_000 })
    // El botón principal dice «Actualizando la venta…» hasta que la venta queda al día: se mide
    // cuando ya dice «Compartir boletas con…», o el 100 % y el 200 % verían dos botones distintos.
    await expect(page.getByRole('button', { name: /^Compartir boletas con/ })).toBeEnabled({
      timeout: 20_000,
    })
    await comprobar(page, 'exito', testInfo)
    console.log(
      `[I-247 venta] barra: ${testInfo.annotations
        .filter((a) => a.type.startsWith('I-247 barra') && a.type.includes('200'))
        .map((a) => `${a.type.slice(12)} ${a.description}`)
        .join(' · ')}`,
    )
  })

  test('abono: boletas con saldo, resumen, revisión y éxito', async ({ page }, testInfo) => {
    test.setTimeout(420_000)
    const refs = await loadSeedRefs()
    const cliente = await createClientFor(refs, unique('Texto agrandado'))
    const precioBoleta = await raffleTicketPrice(refs)
    const boletas: string[] = []
    for (let i = 0; i < 2; i++) {
      const numeros = randomTicketNumbers()
      const { id } = await createAssignedTicket(refs, {
        dailyNumber: numeros.daily,
        weeklyNumber: numeros.weekly,
        clientId: cliente.id,
        salePrice: precioBoleta,
      })
      boletas.push(id)
    }
    await createPaymentWithAllocation(refs, {
      clientId: cliente.id,
      ticketId: boletas[0]!,
      amount: Math.floor(precioBoleta / 2),
      method: 'cash',
      paymentDate: todayBogota(),
    })
    await loginAs(page, ACCOUNTS.seller)
    if (LAB) await setLabCookie(page, '03C.light')
    await page.setViewportSize({ width: 390, height: ALTO })
    await page.goto(`/seller/payments/new?clientId=${cliente.id}`)
    await expect(page.locator('[data-ticket-card]')).toHaveCount(2)
    await page
      .getByLabel(/^¿Cuánto recibiste en este abono\? \(boleta/)
      .first()
      .fill('1000')
    await page.locator('body').click({ position: { x: 2, y: 300 } })
    await comprobar(page, 'abono', testInfo)

    await page.setViewportSize({ width: 320, height: ALTO })
    const focoAbono = { 100: await focoTapado(page, 100, 45), 200: await focoTapado(page, 200, 45) }
    console.log(`[I-247 abono] foco tapado a 320 px: ${JSON.stringify(focoAbono)}`)
    expect(focoAbono, 'abono: foco tapado a 320 px, texto al 100 y al 200 %').toEqual({
      100: [],
      200: [],
    })
    await page.setViewportSize({ width: 390, height: ALTO })

    await page.getByRole('button', { name: 'Revisar abono' }).click()
    const dialogo = page.getByRole('dialog', { name: 'Revisa el abono' })
    await expect(dialogo).toBeVisible()
    await comprobar(page, 'abono-revision', testInfo)
    await dialogo.getByRole('button', { name: 'Registrar abono' }).click()
    await expect(page.locator('[data-task-success]')).toBeVisible({ timeout: 20_000 })
    await comprobar(page, 'abono-exito', testInfo)
  })
})
