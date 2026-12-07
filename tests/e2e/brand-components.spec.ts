import { readFileSync } from 'node:fs'
import path from 'node:path'

import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test'

import { BRAND_IDS, effectsKeepContrast, rgb, setLabCookie, type BrandId } from './brand-helpers'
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
  loadSeedRefs,
  raffleTicketPrice,
} from './db-setup'
import { ACCOUNTS, loginAs, randomTicketNumbers, unique } from './fixtures'
import { deleteFixtures, insertResult, insertSchedule, todayBogota } from './lottery-fixtures'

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
 */
async function clippedFocus(target: Locator): Promise<string[]> {
  return target.evaluate((el) => {
    const cs = getComputedStyle(el)
    const extent = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset)
    const r = el.getBoundingClientRect()
    const cut: string[] = []
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a)
      const x = s.overflowX !== 'visible'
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
  })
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
 * vista o al salir de la página. `slot`: es una pieza compartida con el contorno de 3 px.
 */
async function focusTour(page: Page, maxStops = 60) {
  await page.mouse.move(0, 0)
  const stops: { name: string; outline: string; cut: string[]; slot: boolean }[] = []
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
        slot: slots.includes(node.dataset.slot ?? ''),
      }
    }, FOCUS_SLOTS)
    if (!info) break
    await settle(focused)
    stops.push({
      ...info,
      outline: (await fingerprint(focused)).outline,
      cut: await clippedFocus(focused),
    })
  }
  return stops
}

/* ------------------------------------------------------------------------- */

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
  test('la apariencia oscura del sistema y la variante `dark:` no cambian nada', async ({ page }) => {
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

    test('sin apariencia pedida, el catálogo es oscuro y los portales siguen con la barra de siempre (03A, B05.3)', async ({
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
      // Fuera del catálogo, la barra del sistema sigue siendo la de siempre (la raíz es de B05.6).
      const login = await (await page.goto('/login'))!.text()
      expect(themeColors(login)).toEqual(['#ffffff'])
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

  test('la identidad configurada, en oscuro, con su barra del sistema; fuera, la de siempre', async ({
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
    const login = await (await page.goto('/login'))!.text()
    expect(themeColors(login)).toEqual(['#ffffff'])
  })
})
