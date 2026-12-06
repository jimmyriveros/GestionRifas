import { readFileSync } from 'node:fs'
import path from 'node:path'

import { expect, test, type Page } from '@playwright/test'

import {
  CATALOG_SLUG,
  abrirSinSesion,
  desmontarCatalogo,
  montarCatalogo,
  type CatalogFixture,
} from './catalogo-helpers'
import { ACCOUNTS, loginAs } from './fixtures'

/**
 * Brand Theme Engine (B04.1, D-294), en el navegador.
 *
 * El motor depende de la configuración del SERVIDOR, así que esta prueba lee la misma
 * variable que él y se parte en dos:
 *
 *   * Sin `RIFAS_BRAND_ENGINE` —la regresión de siempre, como producción—: comprueba que la
 *     aplicación se ve exactamente igual que antes, con o sin cookie del laboratorio.
 *   * Con `RIFAS_BRAND_ENGINE=lab`: las cuatro identidades en claro y en oscuro, sin
 *     parpadeo (el HTML del servidor ya trae la identidad), sin errores de hidratación,
 *     con portales que heredan, estados de pago que no cambian, el catálogo en su
 *     contexto, el selector con teclado y sin desbordes.
 *
 *   RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-theme.spec.ts
 */

const ENGINE = (process.env.RIFAS_BRAND_ENGINE ?? '').trim().toLowerCase()
const ENGINE_OFF = ENGINE !== 'on' && ENGINE !== 'lab'
const LAB = ENGINE === 'lab'
const CONFIGURED = (process.env.RIFAS_BRAND_THEME ?? '').trim().toUpperCase()

const BASE_URL = 'http://localhost:3000'
const COOKIE = 'rifas-brand-lab'
const IDS = ['03C', '02A', '02B', '03A'] as const
type Id = (typeof IDS)[number]

const registry = JSON.parse(
  readFileSync(path.join(process.cwd(), 'src/features/brand-theme/registry.json'), 'utf8'),
) as { themes: Record<Id, Record<'light' | 'dark', Record<string, string>>> }

const configuredId: Id = (IDS as readonly string[]).includes(CONFIGURED)
  ? (CONFIGURED as Id)
  : '03C'

function rgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}

async function setLabCookie(page: Page, value: string) {
  await page.context().addCookies([{ name: COOKIE, value, url: BASE_URL }])
}

/**
 * El estado de `<html>`. Los colores se leen ya resueltos (`rgb(…)`) con una sonda colgada
 * de `<html>`, no como el texto de la variable: la compilación optimizada acorta los hex
 * (`#ffffff` → `#fff`) y el texto dejaría de coincidir sin que cambie el color.
 */
async function htmlState(page: Page) {
  return page.evaluate(() => {
    const html = document.documentElement
    const probe = document.createElement('div')
    html.appendChild(probe)
    const resolved = (property: string) => {
      probe.style.backgroundColor = `var(${property})`
      return getComputedStyle(probe).backgroundColor
    }
    const state = {
      brand: html.getAttribute('data-brand'),
      appearance: html.getAttribute('data-appearance'),
      dark: html.classList.contains('dark'),
      background: resolved('--ds-background-default'),
      action: resolved('--ds-action-primary'),
      colorScheme: getComputedStyle(html).colorScheme,
    }
    probe.remove()
    return state
  })
}

/** Errores de hidratación de React (en desarrollo con texto; en producción, #418/#423/#425). */
function watchHydration(page: Page): string[] {
  const errors: string[] = []
  const isHydration = (text: string) => /hydrat|#418|#419|#422|#423|#425/i.test(text)
  page.on('console', (message) => {
    if (message.type() === 'error' && isHydration(message.text())) errors.push(message.text())
  })
  page.on('pageerror', (error) => {
    if (isHydration(error.message)) errors.push(error.message)
  })
  return errors
}

test.describe('motor apagado: la aplicación se ve como siempre', () => {
  test.skip(!ENGINE_OFF, 'Solo sin RIFAS_BRAND_ENGINE (como producción).')

  test('sin atributos ni selector en <html>, aunque haya cookie del laboratorio', async ({
    page,
  }) => {
    await setLabCookie(page, '02B.dark')
    const response = await page.goto('/login')
    expect(await response!.text()).not.toMatch(/<html[^>]*data-brand/)

    const state = await htmlState(page)
    expect(state).toMatchObject({ brand: null, appearance: null, dark: false })
    // Los valores de siempre (globals.css): fondo blanco y el verde de la marca.
    expect(state.background).toBe(rgb('#ffffff'))
    expect(state.action).toBe(rgb('#0d7d2d'))
    expect(
      await page
        .getByRole('button', { name: 'Ingresar' })
        .evaluate((b) => getComputedStyle(b).backgroundColor),
    ).toBe(rgb('#0d7d2d'))
    await expect(page.locator('[data-brand-lab]')).toHaveCount(0)
  })
})

test.describe('laboratorio: cuatro identidades, claro y oscuro', () => {
  test.skip(!LAB, 'Solo con RIFAS_BRAND_ENGINE=lab.')

  for (const id of IDS) {
    for (const appearance of ['light', 'dark'] as const) {
      test(`${id} ${appearance}: llega pintada desde el servidor y los componentes toman sus valores`, async ({
        page,
      }) => {
        const hydration = watchHydration(page)
        const values = registry.themes[id][appearance]
        await setLabCookie(page, `${id}.${appearance}`)

        // Sin parpadeo: el HTML que manda el servidor ya trae la identidad y la apariencia.
        const response = await page.goto('/login')
        const raw = await response!.text()
        expect(raw).toMatch(new RegExp(`<html[^>]*data-brand="${id}"`))
        expect(raw).toMatch(new RegExp(`<html[^>]*data-appearance="${appearance}"`))
        if (appearance === 'dark') expect(raw).toMatch(/<html[^>]*class="dark"/)

        const state = await htmlState(page)
        expect(state).toMatchObject({ brand: id, appearance, dark: appearance === 'dark' })
        expect(state.colorScheme).toBe(appearance)
        expect(state.background).toBe(rgb(values['surface-canvas']!))
        expect(state.action).toBe(rgb(values['action-primary']!))

        // El mismo `Button` y el mismo `Input`, sin una versión por identidad.
        const button = page.getByRole('button', { name: 'Ingresar' })
        expect(await button.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe(
          rgb(values['action-primary']!),
        )
        expect(await button.evaluate((b) => getComputedStyle(b).color)).toBe(
          rgb(values['action-on']!),
        )
        expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
          rgb(values['surface-canvas']!),
        )

        // Foco visible con el color de foco de la identidad, volviendo al campo con el teclado.
        const email = page.getByLabel('Correo electrónico')
        await email.focus()
        await page.keyboard.press('Tab')
        await expect(email).not.toBeFocused()
        await page.keyboard.press('Shift+Tab')
        await expect(email).toBeFocused()
        expect(await email.evaluate((input) => getComputedStyle(input).borderTopColor)).toBe(
          rgb(values['focus-ring']!),
        )

        expect(hydration).toEqual([])
      })
    }
  }

  test('un valor desconocido en la cookie se descarta: queda la identidad configurada', async ({
    page,
  }) => {
    await setLabCookie(page, 'zz9.sepia')
    await page.goto('/login')
    expect(await htmlState(page)).toMatchObject({
      brand: configuredId,
      appearance: null,
      dark: false,
    })
  })

  test('el selector se maneja con el teclado y recarga con la elección', async ({ page }) => {
    const hydration = watchHydration(page)
    await page.goto('/login')
    // Una franja en el flujo, no un botón flotante: nunca tapa un botón de la página (la E2E
    // esencial lo encontró tapando «Crear rifa» cuando flotaba abajo a la izquierda).
    expect(
      await page.locator('[data-brand-lab]').evaluate((el) => getComputedStyle(el).position),
    ).toBe('static')
    const trigger = page.getByRole('button', { name: /^Probar otra identidad$/ })
    await trigger.focus()
    await page.keyboard.press('Enter')

    const panel = page.locator('[data-slot="popover-content"]')
    await expect(panel).toBeVisible()
    // El panel vive en `body` (portal) y hereda la identidad de `<html>`.
    expect(await panel.evaluate((el) => el.closest('[data-brand-lab]'))).toBeNull()
    expect(await panel.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      rgb(registry.themes[configuredId].light['surface-card']!),
    )

    const target: Id = configuredId === '02A' ? '03A' : '02A'
    await panel.getByRole('option', { name: new RegExp(`^${target} ·`) }).focus()
    await page.keyboard.press('Enter')
    await panel.getByRole('option', { name: /^Oscura/ }).focus()
    await page.keyboard.press('Enter')
    await Promise.all([
      page.waitForEvent('load'),
      panel.getByRole('button', { name: 'Aplicar y recargar' }).click(),
    ])
    expect(await htmlState(page)).toMatchObject({ brand: target, appearance: 'dark', dark: true })

    await page.getByRole('button', { name: /^Probar otra identidad$/ }).click()
    await Promise.all([
      page.waitForEvent('load'),
      page.getByRole('button', { name: 'Volver a la configuración' }).click(),
    ])
    expect(await htmlState(page)).toMatchObject({
      brand: configuredId,
      appearance: null,
      dark: false,
    })
    expect(hydration).toEqual([])
  })

  test('portales y estados de pago: el menú hereda; «Pagada», «Abonada» y «Sin pagar» no cambian', async ({
    page,
  }) => {
    await loginAs(page, ACCOUNTS.seller)

    async function badgesAndMenu(id: Id) {
      await setLabCookie(page, `${id}.light`)
      await page.goto('/seller/tickets')
      const badges = await page.evaluate(() => {
        const out: Record<string, string> = {}
        for (const badge of document.querySelectorAll('[data-slot="badge"]')) {
          const label = badge.textContent?.trim() ?? ''
          if (['Pagada', 'Abonada', 'Sin pagar'].includes(label) && !out[label]) {
            const style = getComputedStyle(badge)
            out[label] = `${style.backgroundColor} ${style.color} ${style.borderTopColor}`
          }
        }
        return out
      })
      await page.getByRole('button', { name: /Menú de usuario/ }).click()
      const menu = page.getByRole('menu')
      await expect(menu).toBeVisible()
      const menuBackground = await menu.evaluate((el) => getComputedStyle(el).backgroundColor)
      const menuEffect = await menu.evaluate((el) =>
        getComputedStyle(el).getPropertyValue('--ds-effect-intensity').trim(),
      )
      await page.keyboard.press('Escape')
      const shellContext = await page.locator('[data-context]').first().getAttribute('data-context')
      return { badges, menuBackground, menuEffect, shellContext }
    }

    const first = await badgesAndMenu('03C')
    const second = await badgesAndMenu('02B')

    expect(Object.keys(first.badges).sort()).toEqual(['Abonada', 'Pagada', 'Sin pagar'])
    expect(second.badges).toEqual(first.badges)
    expect(first.badges['Pagada']).not.toBe(first.badges['Abonada'])
    expect(first.badges['Abonada']).not.toBe(first.badges['Sin pagar'])

    expect(first.menuBackground).toBe(rgb(registry.themes['03C'].light['surface-card']!))
    expect(second.menuBackground).toBe(rgb(registry.themes['02B'].light['surface-card']!))
    // Un panel portalizado no lleva efectos de marca; el panel de trabajo, poca.
    expect(first.menuEffect).toBe('0')
    expect(first.shellContext).toBe('operational')
  })

  test.describe('catálogo', () => {
    let fixture: CatalogFixture
    test.beforeAll(async () => {
      fixture = await montarCatalogo()
    })
    test.afterAll(async () => {
      await desmontarCatalogo(fixture)
    })

    test('se ve en oscuro con la identidad, en su contexto, y sus paneles también', async ({
      page,
    }) => {
      const hydration = watchHydration(page)
      // Sin sesión, como lo abre un cliente; con la identidad 02A y la apariencia de la pantalla.
      await abrirSinSesion(page, '/login')
      await setLabCookie(page, '02A.')
      await page.goto(`/catalogo/${CATALOG_SLUG}`)

      const dark = registry.themes['02A'].dark
      const state = await htmlState(page)
      expect(state.brand).toBe('02A')
      // La raíz toma la apariencia oscura del catálogo, así que todo portal la hereda.
      expect(state.background).toBe(rgb(dark['surface-canvas']!))
      expect(state.colorScheme).toBe('dark')
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
        rgb(dark['surface-canvas']!),
      )

      const surface = page.locator('[data-context="catalog"]')
      await expect(surface).toHaveCount(1)
      expect(
        await surface.evaluate((el) =>
          getComputedStyle(el).getPropertyValue('--ds-effect-intensity').trim(),
        ),
      ).toBe('1')
      // Las capas violetas heredadas se apagan hasta B04.2.
      expect(
        await page
          .locator('.catalog-glow')
          .first()
          .evaluate((el) => getComputedStyle(el).display),
      ).toBe('none')
      expect(hydration).toEqual([])
    })

    for (const width of [320, 768, 1440]) {
      test(`sin desborde horizontal a ${width} px (catálogo e ingreso, 03C oscuro)`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 })
        await setLabCookie(page, '03C.dark')
        for (const target of [`/catalogo/${CATALOG_SLUG}`, '/login']) {
          await page.goto(target)
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          )
          expect(overflow, target).toBeLessThanOrEqual(0)
        }
      })
    }
  })
})
