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
import { loadSeedRefs } from './db-setup'
import { ACCOUNTS, loginAs } from './fixtures'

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

async function saveEvidence(page: Page, testInfo: TestInfo, name: string) {
  await page.screenshot({
    path: testInfo.outputPath(`evidencia-${name}.jpg`),
    type: 'jpeg',
    quality: 72,
  })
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

  test.describe('catálogo', () => {
    let fixture: CatalogFixture
    test.beforeAll(async () => {
      fixture = await montarCatalogo()
    })
    test.afterAll(async () => {
      await desmontarCatalogo(fixture)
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

        // Foco: un contorno de 2 px con separación, del color de foco de la identidad, y sin
        // el halo translúcido (que bajaba de 3:1 sobre el lienzo).
        for (const focus of [boton.focus, campo.focus]) {
          expect(focus.outline).toBe(`2px solid ${rgb(v['focus-ring']!)} 2px`)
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

  test('sin desbordes a 320, 390, 768 y 1440 px: ingreso y panel, claro y oscuro', async ({
    page,
  }) => {
    await loginAs(page, ACCOUNTS.seller)
    for (const value of ['03C.light', '02B.dark']) {
      await setLabCookie(page, value)
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 })
        for (const target of ['/seller/tickets', '/seller/dashboard']) {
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
  })
})
