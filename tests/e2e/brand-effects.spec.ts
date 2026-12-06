import { readFileSync } from 'node:fs'
import path from 'node:path'

import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test'

import {
  CATALOG_SLUG,
  abrirSinSesion,
  desmontarCatalogo,
  montarCatalogo,
  type CatalogFixture,
} from './catalogo-helpers'
import { ACCOUNTS, loginAs } from './fixtures'
import {
  crearCuentas,
  crearSolicitud,
  ingresarComprador,
  limpiarPago,
  prepararPago,
  type PagoContext,
} from './portal-comprador-pago-helpers'

/**
 * Brand Effects Engine (B04.2, D-295), en el navegador.
 *
 * Como `brand-theme.spec.ts`, se parte según la configuración del SERVIDOR:
 *
 *   * Sin `RIFAS_BRAND_ENGINE` (como producción): ni un nodo de efectos; el catálogo
 *     conserva su brillo y sus estrellas de siempre; la galería no existe.
 *   * `RIFAS_BRAND_ENGINE=lab`: las cuatro identidades en claro y oscuro, los cuatro
 *     contextos con su intensidad, pago sin efectos, nada que estorbe a botones, menús ni
 *     diálogos, contraste medido sobre los fondos compuestos reales, movimiento reducido y
 *     los anchos de 320, 390, 768 y 1440 px.
 *   * `RIFAS_BRAND_ENGINE=on` (rutas estáticas, como sería en producción): el costo de los
 *     efectos en el catálogo, con la CPU ralentizada ×4, con y sin efectos.
 *
 *   RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-effects.spec.ts
 *   RIFAS_BRAND_ENGINE=on  npm run qa:e2e -- brand-effects.spec.ts
 */

const ENGINE = (process.env.RIFAS_BRAND_ENGINE ?? '').trim().toLowerCase()
const ENGINE_OFF = ENGINE !== 'on' && ENGINE !== 'lab'
const LAB = ENGINE === 'lab'
const ON = ENGINE === 'on'

const BASE_URL = 'http://localhost:3000'
const COOKIE = 'rifas-brand-lab'
const IDS = ['03C', '02A', '02B', '03A'] as const
type Id = (typeof IDS)[number]
const CONTEXTS = ['catalog', 'buyer', 'operational', 'payment'] as const
const WIDTHS = [320, 390, 768, 1440] as const

const registry = JSON.parse(
  readFileSync(path.join(process.cwd(), 'src/features/brand-theme/registry.json'), 'utf8'),
) as {
  foundations: { effects: Record<(typeof CONTEXTS)[number], number> }
  themes: Record<Id, { pattern: string } & Record<'light' | 'dark', Record<string, string>>>
}

function slug(name: string): string {
  return name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

function rgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}

async function setLabCookie(page: Page, value: string) {
  await page.context().addCookies([{ name: COOKIE, value, url: BASE_URL }])
}

async function saveEvidence(page: Page, testInfo: TestInfo, name: string) {
  await page.screenshot({
    path: testInfo.outputPath(`evidencia-${name}.jpg`),
    type: 'jpeg',
    quality: 72,
  })
}

/** Ninguna animación en marcha dentro de una capa de efectos. */
async function runningEffectAnimations(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      document
        .getAnimations()
        .filter((a) => (a.effect as KeyframeEffect | null)?.target?.closest?.('.brand-fx')).length,
  )
}

async function overflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
}

/**
 * Cada control visible de `scope` recibe su propio toque: en su centro, el elemento de
 * arriba es él (o algo suyo), nunca una capa de efectos.
 */
async function controlsReceiveTaps(page: Page, scope: string) {
  const result = await page.evaluate((selector) => {
    const root = document.querySelector(selector)
    if (!root) return { checked: 0, blocked: ['sin raíz'] }
    const blocked: string[] = []
    let checked = 0
    for (const control of root.querySelectorAll<HTMLElement>('a, button, input, [role="button"]')) {
      const box = control.getBoundingClientRect()
      if (box.width === 0 || box.height === 0) continue
      if (box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth)
        continue
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
      checked += 1
      if (hit?.closest('.brand-fx')) blocked.push(control.textContent?.trim() || control.tagName)
    }
    return { checked, blocked }
  }, scope)
  expect(result.checked).toBeGreaterThan(0)
  expect(result.blocked).toEqual([])
}

/**
 * El contraste MÁS BAJO entre el color del texto y cualquier píxel de su fondo real (la
 * composición de imagen, velos, vidrio y efectos). Se oculta el texto, se fotografía su caja
 * y se recorre cada píxel en el navegador. Conservador: el peor píxel manda.
 */
async function worstContrast(page: Page, target: Locator): Promise<number> {
  await target.scrollIntoViewIfNeeded()
  const color = await target.evaluate((el) => getComputedStyle(el).color)
  await target.evaluate((el) => {
    const s = (el as HTMLElement).style
    s.setProperty('color', 'transparent', 'important')
    s.setProperty('-webkit-text-fill-color', 'transparent', 'important')
    s.setProperty('text-shadow', 'none', 'important')
  })
  const png = await target.screenshot({ animations: 'disabled' })
  await target.evaluate((el) => {
    const s = (el as HTMLElement).style
    s.removeProperty('color')
    s.removeProperty('-webkit-text-fill-color')
    s.removeProperty('text-shadow')
  })
  return page.evaluate(
    async ({ b64, color }) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!
      // El color del texto en sRGB, sea cual sea su sintaxis (oklch, rgb…).
      canvas.width = 1
      canvas.height = 1
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 1, 1)
      const [tr, tg, tb] = ctx.getImageData(0, 0, 1, 1).data
      const img = new Image()
      img.src = `data:image/png;base64,${b64}`
      await img.decode()
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      const data = ctx.getImageData(0, 0, img.width, img.height).data
      const lin = (v: number) => {
        const c = v / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      }
      const lum = (r: number, g: number, b: number) =>
        0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
      const text = lum(tr!, tg!, tb!)
      let worst = 21
      for (let i = 0; i < data.length; i += 4) {
        const bg = lum(data[i]!, data[i + 1]!, data[i + 2]!)
        const ratio = (Math.max(text, bg) + 0.05) / (Math.min(text, bg) + 0.05)
        if (ratio < worst) worst = ratio
      }
      return Math.round(worst * 100) / 100
    },
    { b64: png.toString('base64'), color },
  )
}

/** Texto grande (WCAG 1.4.3): ≥ 24 px, o ≥ 18,66 px en negrita. */
async function threshold(target: Locator): Promise<number> {
  const { size, weight } = await target.evaluate((el) => {
    const cs = getComputedStyle(el)
    return { size: parseFloat(cs.fontSize), weight: Number(cs.fontWeight) }
  })
  return size >= 24 || (size >= 18.66 && weight >= 700) ? 3 : 4.5
}

/**
 * Lo que importa de B04.2: los efectos no bajan un texto del umbral. Se mide con y sin la
 * capa. Si ya sin efectos no llegaba (la ilustración del catálogo, I-242), se anota y se
 * exige que los efectos no la empeoren.
 */
async function effectsKeepContrast(page: Page, target: Locator, name: string, testInfo: TestInfo) {
  const min = await threshold(target)
  const withFx = await worstContrast(page, target)
  await page.addStyleTag({ content: '.brand-fx{visibility:hidden!important}' })
  const withoutFx = await worstContrast(page, target)
  await page.evaluate(() =>
    document.querySelectorAll('style').forEach((s) => {
      if (s.textContent === '.brand-fx{visibility:hidden!important}') s.remove()
    }),
  )
  const description = `${name}: ${withFx} con efectos, ${withoutFx} sin ellos (mínimo ${min})`
  testInfo.annotations.push({ type: 'contraste', description })
  // También en el registro de la pasada, como el rendimiento: el reporte `list` no muestra
  // las anotaciones.
  console.log(`[contraste B04.2] ${description}`)
  if (withoutFx >= min) expect(withFx, `${name}: contraste con efectos`).toBeGreaterThanOrEqual(min)
  else expect(withFx, `${name}: los efectos no empeoran`).toBeGreaterThanOrEqual(withoutFx - 0.1)
}

/* ------------------------------------------------------------------------- */

test.describe('motor apagado: ni un nodo de efectos', () => {
  test.skip(!ENGINE_OFF, 'Solo sin RIFAS_BRAND_ENGINE (como producción).')

  let fixture: CatalogFixture

  test.beforeAll(async () => {
    fixture = await montarCatalogo()
  })

  test.afterAll(async () => {
    if (fixture) await desmontarCatalogo(fixture)
  })

  test('catálogo y panel sin capas; el brillo y las estrellas de siempre; sin galería', async ({
    page,
  }) => {
    await setLabCookie(page, '02B.dark')
    await page.goto(`/catalogo/${CATALOG_SLUG}`)
    await expect(page.locator('.catalog-theme')).toHaveCount(1)
    await expect(page.locator('[data-brand-fx]')).toHaveCount(0)
    await expect(page.locator('.catalog-glow')).toHaveCSS('display', 'block')
    await expect(page.locator('.catalog-stars')).toHaveCSS('display', 'block')

    await loginAs(page, ACCOUNTS.seller)
    await expect(page.locator('[data-app-header]')).toBeVisible()
    await expect(page.locator('[data-brand-fx]')).toHaveCount(0)

    const response = await page.goto('/laboratorio/efectos')
    expect(response?.status()).toBe(404)
  })
})

/* ------------------------------------------------------------------------- */

test.describe('laboratorio: efectos en las cuatro identidades', () => {
  test.skip(!LAB, 'Solo con RIFAS_BRAND_ENGINE=lab.')
  test.describe.configure({ mode: 'serial' })

  let fixture: CatalogFixture
  let pago: PagoContext
  let compra: string

  test.beforeAll(async () => {
    fixture = await montarCatalogo()
    pago = await prepararPago(2)
    await crearCuentas(pago)
    compra = await crearSolicitud(pago.ana.email, pago.diarios.slice(0, 1))
  })

  test.afterAll(async () => {
    if (fixture) await desmontarCatalogo(fixture)
    await limpiarPago(pago)
  })

  for (const id of IDS) {
    test(`${id}: la galería, con la intensidad de cada contexto, su motivo y su luz en claro y oscuro`, async ({
      page,
    }, testInfo) => {
      await loginAs(page, ACCOUNTS.seller)
      await setLabCookie(page, `${id}.`)
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto('/laboratorio/efectos')
      await expect(page.getByRole('heading', { level: 1, name: 'Efectos de marca' })).toBeVisible()

      const state = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('[data-fx-appearance]')].map((block) => ({
          appearance: block.dataset.fxAppearance,
          rows: [...block.querySelectorAll<HTMLElement>('[data-fx-gallery]')].map((row) => {
            const layers = [...row.querySelectorAll<HTMLElement>('[data-brand-fx]')]
            const neonCore = row.querySelector('.brand-fx-neon-core')
            return {
              context: row.dataset.fxGallery,
              layers: layers.length,
              displays: [...new Set(layers.map((l) => getComputedStyle(l).display))],
              opacities: [...new Set(layers.map((l) => getComputedStyle(l).opacity))],
              pointer: [...new Set(layers.map((l) => getComputedStyle(l).pointerEvents))],
              hidden: [...new Set(layers.map((l) => l.getAttribute('aria-hidden')))],
              patterns: [
                ...new Set(
                  [...row.querySelectorAll<HTMLElement>('[data-pattern]')]
                    .filter((g) => getComputedStyle(g).display !== 'none')
                    .map((g) => g.dataset.pattern),
                ),
              ],
              core: neonCore ? getComputedStyle(neonCore).stroke : null,
            }
          }),
        })),
      )

      const theme = registry.themes[id]
      expect(state.map((b) => b.appearance)).toEqual(['light', 'dark'])
      for (const block of state) {
        expect(block.rows.map((r) => r.context)).toEqual([...CONTEXTS])
        for (const row of block.rows) {
          const intensity = registry.foundations.effects[row.context as (typeof CONTEXTS)[number]]
          expect(row.layers).toBe(5)
          expect(row.pointer).toEqual(['none'])
          expect(row.hidden).toEqual(['true'])
          if (intensity === 0) {
            expect(row.displays, `${row.context} sin efectos`).toEqual(['none'])
            continue
          }
          expect(row.displays).toEqual(['block'])
          expect(row.opacities, row.context).toEqual([String(intensity)])
          expect(row.patterns).toEqual([slug(theme.pattern)])
          // Oscuro: núcleo casi blanco de la escena. Claro: la luz de la identidad.
          expect(row.core).toBe(
            rgb(
              block.appearance === 'dark' ? theme.dark['scene-core']! : theme.light['scene-light']!,
            ),
          )
        }
      }

      expect(await runningEffectAnimations(page)).toBe(0)
      await saveEvidence(page, testInfo, `${id}-galeria-clara`)
      await page.locator('[data-fx-appearance="dark"]').scrollIntoViewIfNeeded()
      await saveEvidence(page, testInfo, `${id}-galeria-oscura`)
    })

    test(`${id}: catálogo con la escena tokenizada, sin estorbar y con el texto legible`, async ({
      page,
    }, testInfo) => {
      await abrirSinSesion(page, '/login')
      await setLabCookie(page, `${id}.`)
      for (const width of [1440, 390] as const) {
        await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
        await page.goto(`/catalogo/${CATALOG_SLUG}`)
        const backdrop = page.locator('[data-brand-fx="backdrop"]')
        await expect(backdrop).toHaveCount(1)
        await expect(backdrop).toHaveCSS('opacity', '1')
        await expect(backdrop).toHaveCSS('pointer-events', 'none')
        await expect(backdrop).toHaveAttribute('aria-hidden', 'true')
        // El violeta escrito a mano de D-163 no vuelve.
        await expect(page.locator('.catalog-glow')).toHaveCSS('display', 'none')
        await expect(page.locator('.catalog-stars')).toHaveCSS('display', 'none')
        await expect(
          backdrop.locator(`[data-pattern="${slug(registry.themes[id].pattern)}"]`),
        ).toHaveCSS('display', 'inline')
        expect(await runningEffectAnimations(page)).toBe(0)
        await controlsReceiveTaps(page, 'body')
        expect(await overflow(page)).toBeLessThanOrEqual(0)

        await effectsKeepContrast(
          page,
          page.locator('h1').first(),
          `${id} ${width} título`,
          testInfo,
        )
        // El número de la primera boleta, sobre su tarjeta translúcida.
        await effectsKeepContrast(
          page,
          page.locator('main p.font-mono').first(),
          `${id} ${width} número de boleta`,
          testInfo,
        )
        await page.evaluate(() => window.scrollTo(0, 0))
        await saveEvidence(page, testInfo, `${id}-catalogo-${width}`)
      }
    })
  }

  test('pago: el carrito del catálogo y el pago del cliente, sin una sola capa visible', async ({
    page,
  }) => {
    await abrirSinSesion(page, '/login')
    await setLabCookie(page, '02A.')
    await page.goto(`/catalogo/${CATALOG_SLUG}/carrito`)
    await expect(page.locator('[data-context="payment"]')).toHaveCount(1)
    await expectNoVisibleEffects(page)

    await page.goto(`/comprador/solicitudes/${compra}/pago`)
    if (page.url().includes('/comprador/ingresar')) {
      await ingresarComprador(page, pago.ana.email)
      await page.waitForURL(`**/comprador/solicitudes/${compra}/pago`)
    }
    await expect(page.locator('[data-context="payment"]')).toHaveCount(1)
    // La franja de la cabecera existe, pero mientras hay un pago en pantalla no se pinta.
    await expect(page.locator('header [data-brand-fx="band"]')).toHaveCount(1)
    await expectNoVisibleEffects(page)
  })

  test('cliente: la cabecera con intensidad 0,55, sin estorbar y con su texto legible', async ({
    page,
  }, testInfo) => {
    await abrirSinSesion(page, '/comprador/ingresar')
    await setLabCookie(page, '02B.')
    // Como en la prueba de pago: se pide el destino y, si lleva al ingreso, se ingresa y se
    // espera ESE destino (esperar «/comprador/» coincidía con la propia página de ingreso).
    await page.goto('/comprador/boletas')
    if (page.url().includes('/comprador/ingresar')) {
      await ingresarComprador(page, pago.ana.email)
      await page.waitForURL('**/comprador/boletas')
    }
    const band = page.locator('header [data-brand-fx="band"]')
    await expect(band).toHaveCSS('display', 'block')
    await expect(band).toHaveCSS('opacity', String(registry.foundations.effects.buyer))
    // El portal del cliente no lleva fondo de escena: su marca va en la cabecera.
    await expect(page.locator('[data-brand-fx="backdrop"]')).toHaveCount(0)
    await controlsReceiveTaps(page, 'header')
    await effectsKeepContrast(page, page.locator('header p').first(), 'cliente saludo', testInfo)
    await saveEvidence(page, testInfo, '02B-cliente-cabecera')
  })

  test('panel: franja discreta (0,25); el menú portalizado no lleva efectos y se puede usar', async ({
    page,
  }, testInfo) => {
    await loginAs(page, ACCOUNTS.seller)
    await setLabCookie(page, '03A.')
    await page.goto('/seller/dashboard')
    const band = page.locator('[data-app-header] [data-brand-fx="band"]')
    await expect(band).toHaveCSS('opacity', String(registry.foundations.effects.operational))
    await controlsReceiveTaps(page, '[data-app-header]')

    const trigger = page.getByRole('button', { name: /^Menú de usuario/ })
    await effectsKeepContrast(page, trigger, 'panel menú de usuario', testInfo)
    await trigger.click()
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    const inMenu = await menu.evaluate((el) => ({
      layers: el.querySelectorAll('.brand-fx').length,
      intensity: getComputedStyle(el).getPropertyValue('--ds-effect-intensity').trim(),
    }))
    expect(inMenu).toEqual({ layers: 0, intensity: '0' })
    await controlsReceiveTaps(page, '[role="menu"]')
    await page.keyboard.press('Escape')
    await saveEvidence(page, testInfo, '03A-panel-cabecera')
  })

  test('movimiento reducido: estático y sin transiciones', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await loginAs(page, ACCOUNTS.seller)
    await setLabCookie(page, '03C.dark')
    await page.goto('/laboratorio/efectos')
    const durations = await page.evaluate(() => ({
      progress: getComputedStyle(document.querySelector('.brand-fx-progress-value')!)
        .transitionDuration,
      ambient: getComputedStyle(document.querySelector('.brand-fx-ambient')!).transitionDuration,
      token: getComputedStyle(document.documentElement)
        .getPropertyValue('--ds-motion-duration-slow')
        .trim(),
    }))
    expect({ progress: durations.progress, ambient: durations.ambient }).toEqual({
      progress: '0s',
      ambient: '0s',
    })
    // El valor, no el texto: la compilación optimizada escribe `0ms` como `0s`.
    expect(durations.token).toMatch(/^0m?s$/)
    expect(await runningEffectAnimations(page)).toBe(0)

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.reload()
    const normal = await page.evaluate(
      () =>
        getComputedStyle(document.querySelector('.brand-fx-progress-value')!).transitionDuration,
    )
    expect(normal).toBe('0.24s')
    expect(await runningEffectAnimations(page)).toBe(0)
  })

  test('sin desbordes a 320, 390, 768 y 1440 px: catálogo, galería y panel', async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
    await setLabCookie(page, '02A.')
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 })
      for (const route of [
        `/catalogo/${CATALOG_SLUG}`,
        '/laboratorio/efectos',
        '/seller/dashboard',
      ]) {
        await page.goto(route)
        await expect(page.locator('[data-brand-fx]').first()).toBeAttached()
        expect(await overflow(page), `${route} a ${width} px`).toBeLessThanOrEqual(0)
      }
    }
  })
})

async function expectNoVisibleEffects(page: Page) {
  const visible = await page.evaluate(
    () =>
      [...document.querySelectorAll<HTMLElement>('.brand-fx')].filter((el) =>
        el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
      ).length,
  )
  expect(visible).toBe(0)
}

/* ------------------------------------------------------------------------- */

test.describe('rendimiento, con rutas estáticas como en producción', () => {
  test.skip(!ON, 'Solo con RIFAS_BRAND_ENGINE=on.')

  let fixture: CatalogFixture

  test.beforeAll(async () => {
    fixture = await montarCatalogo()
  })

  test.afterAll(async () => {
    if (fixture) await desmontarCatalogo(fixture)
  })

  type Sample = {
    cls: number
    lcp: number
    longTasks: number
    longTaskMs: number
    frames: number
    slowFrames: number
    p95: number
    taskMs: number
    firstCard: number[]
  }

  async function measure(page: Page, hide: boolean): Promise<Sample> {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Performance.enable')
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    if (hide) {
      await page.addInitScript(() => {
        const style = document.createElement('style')
        style.textContent = '.brand-fx{display:none!important}'
        document.documentElement.appendChild(style)
      })
    }
    await page.addInitScript(() => {
      const w = window as unknown as { __fx: { cls: number; lcp: number; long: number[] } }
      w.__fx = { cls: 0, lcp: 0, long: [] }
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & {
          value: number
          hadRecentInput: boolean
        })[])
          if (!e.hadRecentInput) w.__fx.cls += e.value
      }).observe({ type: 'layout-shift', buffered: true })
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) w.__fx.lcp = e.startTime
      }).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) w.__fx.long.push(e.duration)
      }).observe({ type: 'longtask', buffered: true })
    })
    await page.goto(`/catalogo/${CATALOG_SLUG}`, { waitUntil: 'load' })
    await page.waitForTimeout(1500)
    const before = await cdp.send('Performance.getMetrics')
    const scroll = await page.evaluate(async () => {
      const deltas: number[] = []
      let last = performance.now()
      const end = last + 2500
      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          deltas.push(now - last)
          last = now
          window.scrollBy(0, 24)
          if (now < end) requestAnimationFrame(step)
          else resolve()
        }
        requestAnimationFrame(step)
      })
      const sorted = [...deltas].sort((a, b) => a - b)
      return {
        frames: deltas.length,
        slowFrames: deltas.filter((d) => d > 50).length,
        p95: Math.round(sorted[Math.floor(sorted.length * 0.95)]! * 10) / 10,
      }
    })
    const after = await cdp.send('Performance.getMetrics')
    const metric = (m: typeof before, name: string) =>
      m.metrics.find((x) => x.name === name)?.value ?? 0
    await page.evaluate(() => window.scrollTo(0, 0))
    const vitals = await page.evaluate(() => {
      const w = window as unknown as { __fx: { cls: number; lcp: number; long: number[] } }
      const card = document.querySelector('main') ?? document.body
      const box = card.getBoundingClientRect()
      return {
        cls: Math.round(w.__fx.cls * 10000) / 10000,
        lcp: Math.round(w.__fx.lcp),
        longTasks: w.__fx.long.length,
        longTaskMs: Math.round(w.__fx.long.reduce((a, b) => a + b, 0)),
        firstCard: [box.x, box.y, box.width].map(Math.round),
      }
    })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    return {
      ...vitals,
      ...scroll,
      taskMs: Math.round((metric(after, 'TaskDuration') - metric(before, 'TaskDuration')) * 1000),
    }
  }

  test('catálogo con la CPU ×4: los efectos no mueven nada y su costo queda anotado', async ({
    browser,
  }, testInfo) => {
    const samples: Record<'con' | 'sin', Sample[]> = { con: [], sin: [] }
    for (let round = 0; round < 3; round += 1) {
      for (const hide of [false, true]) {
        const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
        const page = await context.newPage()
        samples[hide ? 'sin' : 'con'].push(await measure(page, hide))
        await context.close()
      }
    }
    const median = (values: number[]) => [...values].sort((a, b) => a - b)[1]!
    const summary = Object.fromEntries(
      (['con', 'sin'] as const).map((k) => [
        k,
        Object.fromEntries(
          (
            [
              'cls',
              'lcp',
              'longTasks',
              'longTaskMs',
              'frames',
              'slowFrames',
              'p95',
              'taskMs',
            ] as const
          ).map((m) => [m, median(samples[k].map((s) => s[m]))]),
        ),
      ]),
    )
    await testInfo.attach('rendimiento.json', {
      body: JSON.stringify({ summary, samples }, null, 2),
      contentType: 'application/json',
    })
    testInfo.annotations.push({ type: 'rendimiento', description: JSON.stringify(summary) })
    console.log(`[rendimiento B04.2] ${JSON.stringify(summary)}`)

    // Los efectos están fuera del flujo: no desplazan contenido ni cambian la caja principal.
    for (const s of samples.con)
      expect(s.cls).toBeLessThanOrEqual(median(samples.sin.map((x) => x.cls)) + 0.001)
    expect(samples.con.map((s) => s.firstCard)).toEqual(samples.sin.map((s) => s.firstCard))
  })
})
