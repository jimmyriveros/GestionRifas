import { expect, test, type Locator, type Page } from '@playwright/test'

import { loadSeedRefs, serviceClient, type SeedRefs } from './db-setup'
import { ACCOUNTS, loginAs } from './fixtures'

/**
 * B05.6 (D-301): acceso con el teclado y foco visible, con el motor de marca APAGADO (como
 * producción) y encendido (`lab`, `on`). Las tres incidencias que el dueño autorizó corregir
 * también sin motor:
 *
 *   · I-244: las filas y la acción del menú de la campana se alcanzan con las flechas.
 *   · I-245: la fila de una tabla que se abre con el teclado, y la opción de una lista, muestran
 *     su foco.
 *   · I-246: lo que recibe el foco dentro de algo que se desplaza de lado se ve entero, con su
 *     indicador.
 *
 * Cada prueba reproduce su defecto si se retira la corrección (reverso en `TEST_RESULTS` § B05.6):
 * ninguna anota en lugar de fallar.
 */

// La traza sin capturas: con ellas, cerrar el contexto tras un recorrido largo con Tab se colgaba
// en Windows (B05.5, `TEST_RESULTS` § B05.5 e 6).
test.use({ trace: { mode: 'retain-on-failure', screenshots: false }, actionTimeout: 15_000 })

type Indicator = {
  /** Se ve algo: un contorno con estilo y color, o un anillo (sombra sin desplazamiento). */
  visible: boolean
  /** Hasta dónde llega fuera de la caja (0 si va por dentro). */
  extent: number
  outline: string
  shadow: string
}

/** El indicador de foco del elemento, tal como lo pinta el navegador. */
function indicator(target: Locator): Promise<Indicator> {
  return target.evaluate((el) => {
    const cs = getComputedStyle(el)
    const transparent = (c: string) => /rgba\(\d+, \d+, \d+, 0\)/.test(c) || c === 'transparent'
    const outlined =
      cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && !transparent(cs.outlineColor)
    const outlineExtent = outlined
      ? Math.max(0, parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset))
      : 0
    let ring = 0
    let insetRing = 0
    const parts = cs.boxShadow === 'none' ? [] : cs.boxShadow.split(/,(?![^(]*\))/)
    for (const part of parts) {
      const color = part.match(/rgba?\([^)]*\)/)?.[0] ?? ''
      if (transparent(color)) continue
      const [x = 0, y = 0, blur = 0, spread = 0] = (
        part.replace(color, '').match(/-?[\d.]+px/g) ?? []
      ).map(parseFloat)
      if (x !== 0 || y !== 0 || blur !== 0 || spread <= 0) continue
      if (/inset/.test(part)) insetRing = Math.max(insetRing, spread)
      else ring = Math.max(ring, spread)
    }
    return {
      visible: outlined || ring > 0 || insetRing > 0,
      extent: Math.max(outlineExtent, ring),
      outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineOffset}`,
      shadow: cs.boxShadow,
    }
  })
}

/**
 * Los contenedores que cortan el elemento con su indicador (su caja más `extent`), en cualquier
 * dirección. `wide`: el elemento con su indicador es más ancho que lo visible de un contenedor que
 * se desplaza de lado (una fila más ancha que su tabla): no puede verse entero por definición, y
 * entonces se exige su inicio, arriba y abajo.
 */
function clipping(target: Locator, extent: number) {
  return target.evaluate((el, extent) => {
    const r = el.getBoundingClientRect()
    const cut: string[] = []
    let wide = false
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a)
      const x = s.overflowX !== 'visible'
      const y = s.overflowY !== 'visible'
      if (!x && !y) continue
      const b = a.getBoundingClientRect()
      const left = b.left + a.clientLeft
      const right = left + a.clientWidth
      const top = b.top + a.clientTop
      const bottom = top + a.clientHeight
      const tooWide = x && r.width + 2 * extent > right - left + 0.5
      wide ||= tooWide && a.scrollWidth > a.clientWidth + 0.5
      const inX =
        !x || (r.left - extent >= left - 0.5 && (tooWide || r.right + extent <= right + 0.5))
      const inY = !y || (r.top - extent >= top - 0.5 && r.bottom + extent <= bottom + 0.5)
      if (!inX || !inY) {
        cut.push(
          `${a.tagName.toLowerCase()}.${String(a.className).slice(0, 50)} ` +
            `[${Math.round(r.left)}–${Math.round(r.right)} en ${Math.round(left)}–${Math.round(right)}]`,
        )
      }
    }
    return { cut, wide }
  }, extent)
}

/** El foco con el teclado (`:focus-visible`): Tab desde el principio de la página. */
async function keyboardMode(page: Page) {
  await page.mouse.move(0, 0)
  await page.locator('body').focus()
  await page.keyboard.press('Tab')
}

/** Tab hasta que el elemento con el foco cumpla `match`; devuelve su localizador. */
async function tabTo(
  page: Page,
  match: (text: string, tag: string, role: string | null) => boolean,
  max = 80,
) {
  await keyboardMode(page)
  for (let i = 0; i < max; i++) {
    const focused = page.locator(':focus')
    if ((await focused.count()) === 1) {
      const { text, tag, role } = await focused.evaluate((el) => ({
        text: ((el as HTMLElement).innerText ?? '').trim().replace(/\s+/g, ' '),
        tag: el.tagName.toLowerCase(),
        role: el.getAttribute('role'),
      }))
      if (match(text, tag, role)) return focused
    }
    await page.keyboard.press('Tab')
  }
  throw new Error('No se llegó con Tab al control buscado')
}

/**
 * Lo que el navegador hace al recibir el foco ya terminó (desplazamientos incluidos). Si el
 * indicador crece con una transición (`Button`: `transition-all`), también: `FocusReveal` hace su
 * último ajuste al terminar. Chromium suele dejar margen al desplazar y no se nota; WebKit, no
 * (cierre de B05.6).
 */
async function settleFocus(page: Page) {
  await page.evaluate(async () => {
    const frames = () =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    await frames()
    const el = document.activeElement
    if (el && typeof CSSTransition !== 'undefined') {
      const growing = el.getAnimations().filter((a) => a instanceof CSSTransition)
      await Promise.all(growing.map((a) => a.finished.catch(() => undefined)))
    }
    await frames()
  })
}

/* ------------------------------------------------------------------------- */
/* I-244: el menú de la campana                                              */
/* ------------------------------------------------------------------------- */

test.describe('I-244: la campana se recorre con el teclado', () => {
  test.describe.configure({ mode: 'serial' })
  let refs: SeedRefs

  const INFORMATIVO = 'Teclado B056 agregó a Integrante B056 a su equipo.'
  const ENLACE = 'Ahora atiendes a 1 cliente de Vendedor B056, con 2 boletas.'

  test.beforeEach(async () => {
    refs = await loadSeedRefs()
    const svc = serviceClient()
    await svc.from('notifications').delete().eq('recipient_profile_id', refs.sellerId)
    const { error } = await svc.from('notifications').insert([
      {
        organization_id: refs.organizationId,
        recipient_profile_id: refs.sellerId,
        kind: 'team.member_added',
        data: { parent_name: 'Teclado B056', member_name: 'Integrante B056' },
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
  })

  test.afterEach(async () => {
    await serviceClient().from('notifications').delete().eq('recipient_profile_id', refs.sellerId)
  })

  for (const width of [1280, 390]) {
    test(`filas y «Marcar como leídas» con las flechas, Intro, Escape y el foco de vuelta (${width} px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 })
      await loginAs(page, ACCOUNTS.seller)
      await page.goto('/seller/dashboard')
      const campana = page.locator('[data-notification-bell]').filter({ visible: true }).first()
      await expect(campana).toHaveAttribute('aria-label', 'Novedades: 2 sin leer')

      // Abrir con el teclado: el menú toma el foco en su primera opción.
      await keyboardMode(page)
      await campana.focus()
      await page.keyboard.press('Enter')
      const menu = page.getByRole('menu')
      await expect(menu).toBeVisible()

      // Con las flechas se pasa por TODO lo que se puede hacer: la acción y los dos avisos.
      const items = menu.getByRole('menuitem')
      await expect(items).toHaveCount(3)
      const vistos: string[] = []
      for (let i = 0; i < 3; i++) {
        if (i > 0) await page.keyboard.press('ArrowDown')
        const focused = page.locator(':focus')
        await expect(focused).toHaveAttribute('role', 'menuitem')
        await settleFocus(page)
        const text = (await focused.innerText()).trim()
        vistos.push(text)
        const foco = await indicator(focused)
        expect(foco.visible, `foco visible en «${text}»`).toBe(true)
        expect((await clipping(focused, foco.extent)).cut, `foco entero en «${text}»`).toEqual([])
      }
      expect(vistos[0]).toBe('Marcar como leídas')
      expect(vistos.some((t) => t.startsWith(ENLACE))).toBe(true)
      expect(vistos.some((t) => t.startsWith(INFORMATIVO))).toBe(true)
      // La lista dentro del menú no le añade roles que no le corresponden (un menú contiene
      // opciones, no una lista).
      expect(await menu.locator('ul:not([role="none"]), li:not([role="none"])').count()).toBe(0)

      // Escape cierra y devuelve el foco a la campana.
      await page.keyboard.press('Escape')
      await expect(menu).toBeHidden()
      await expect(campana).toBeFocused()

      // Intro sobre el aviso que no lleva a ningún sitio no hace nada: el menú sigue abierto.
      await page.keyboard.press('Enter')
      await expect(menu).toBeVisible()
      // Al abrir con el teclado, Radix lleva el foco a la primera opción después de montar el
      // menú: se espera a que llegue antes de pulsar otra tecla (B05.6: sin esperar, `Fin` a
      // veces se adelantaba). El aviso informativo es el más antiguo: el último.
      await expect(page.locator(':focus')).toHaveText('Marcar como leídas')
      await page.keyboard.press('End')
      await expect(page.locator(':focus')).toContainText(INFORMATIVO)
      await page.keyboard.press('Enter')
      await expect(menu).toBeVisible()
      await expect(page).toHaveURL(/\/seller\/dashboard/)

      // «Marcar como leídas» con Intro: marca, el menú sigue abierto y el foco sigue dentro.
      await page.keyboard.press('Home')
      await expect(page.locator(':focus')).toHaveText('Marcar como leídas')
      await page.keyboard.press('Enter')
      await expect(campana).toHaveAttribute('aria-label', 'Novedades: no tienes avisos sin leer')
      await expect(menu).toBeVisible()
      await expect(menu.getByRole('menuitem')).toHaveCount(2)
      await expect(page.locator('[role="menu"]:focus, [role="menu"] :focus')).toHaveCount(1)
      await page.keyboard.press('ArrowDown')
      await expect(page.locator(':focus')).toHaveAttribute('role', 'menuitem')

      // Intro sobre el aviso con destino lleva a su pantalla y cierra el menú.
      await page.keyboard.press('Home')
      await expect(page.locator(':focus')).toContainText(ENLACE)
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/\/seller\/clients$/)
      await expect(menu).toBeHidden()
    })
  }
})

/* ------------------------------------------------------------------------- */
/* I-245: la fila de una tabla y la opción de una lista                       */
/* ------------------------------------------------------------------------- */

test.describe('I-245: lo seleccionable muestra su foco', () => {
  test('la fila de una tabla que se abre con Intro (dueño, rifas)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await loginAs(page, ACCOUNTS.owner)
    await page.goto('/owner/raffles')
    const fila = await tabTo(page, (_text, tag) => tag === 'tr')
    await expect(fila).toHaveAttribute('tabindex', '0')
    const foco = await indicator(fila)
    expect(foco.visible, `contorno ${foco.outline}, sombra ${foco.shadow}`).toBe(true)
    // Por dentro: la fila va de borde a borde de una tabla que se desplaza de lado.
    expect(foco.extent).toBe(0)
  })

  test('la opción de una lista (`OptionList`): el cliente de un abono', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await loginAs(page, ACCOUNTS.seller)
    await page.goto('/seller/payments/new')
    const opcion = await tabTo(page, (_text, _tag, role) => role === 'option')
    const foco = await indicator(opcion)
    expect(foco.visible, `contorno ${foco.outline}, sombra ${foco.shadow}`).toBe(true)
    expect((await clipping(opcion, foco.extent)).cut).toEqual([])
  })
})

/* ------------------------------------------------------------------------- */
/* I-246: lo que se desplaza de lado                                           */
/* ------------------------------------------------------------------------- */

test.describe('I-246: lo enfocado dentro de algo que se desplaza de lado se ve entero', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await loginAs(page, ACCOUNTS.owner)
  })

  test('la pestaña «Boletas por rifa» de reportes', async ({ page }) => {
    await page.goto('/owner/reports')
    const pestana = await tabTo(page, (text) => text === 'Boletas por rifa')
    await settleFocus(page)
    const foco = await indicator(pestana)
    const { cut } = await clipping(pestana, foco.extent)
    expect(cut, 'la pestaña con su indicador, entera').toEqual([])
    // La fila se desplazó lo justo: sin el ajuste se queda en 0 con la pestaña a medias.
    expect(await pestana.evaluate((el) => el.closest('ul')!.scrollLeft)).toBeGreaterThan(0)
  })

  test('el botón de orden «Estado» de la tabla del equipo', async ({ page }) => {
    await page.goto('/owner/users')
    const boton = await tabTo(page, (text, tag) => tag === 'button' && /^Estado/.test(text))
    await settleFocus(page)
    const foco = await indicator(boton)
    expect(foco.visible).toBe(true)
    expect((await clipping(boton, foco.extent)).cut, 'el botón con su indicador, entero').toEqual(
      [],
    )
  })

  test('recorrido con Tab a 390 px por las pantallas con tablas: nada a medias de lado', async ({
    page,
  }) => {
    test.setTimeout(300_000)
    const refs = await loadSeedRefs()
    const pantallas = [
      '/owner/dashboard',
      '/owner/raffles',
      '/owner/sellers',
      '/owner/prizes',
      `/owner/raffles/${refs.raffleId}/prizes`,
      '/owner/reports',
      '/owner/users',
    ]
    const anchas: string[] = []
    for (const target of pantallas) {
      await page.goto(target)
      await keyboardMode(page)
      const seen = new Set<string>()
      for (let i = 0; i < 60; i++) {
        const focused = page.locator(':focus')
        if ((await focused.count()) !== 1) break
        const id = await focused.evaluate((el) => {
          const node = el as HTMLElement
          if (node.dataset.tourB056) return null
          node.dataset.tourB056 = String(Math.random())
          return `${node.tagName.toLowerCase()} «${(node.getAttribute('aria-label') ?? node.innerText ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}»`
        })
        if (!id || seen.has(id)) break
        seen.add(id)
        await settleFocus(page)
        const foco = await indicator(focused)
        const { cut, wide } = await clipping(focused, foco.extent)
        if (wide) anchas.push(`${target} ${id}`)
        expect(cut, `${target} ${id}`).toEqual([])
        await page.keyboard.press('Tab')
      }
    }
    test.info().annotations.push({
      type: 'más anchas que su contenedor (se exige su inicio, arriba y abajo)',
      description: anchas.join(' · ') || 'ninguna',
    })
  })
})

/* ------------------------------------------------------------------------- */
/* FocusReveal: contenedores anidados, ratón y dedo (B05.6, cierre)           */
/* ------------------------------------------------------------------------- */

/**
 * B05.6, cierre de pendientes (D-301): `FocusReveal` actúa solo con el teclado (`:focus-visible`)
 * y en TODOS los contenedores que se desplazan alrededor del control, no solo en el primero. Se
 * monta, sobre una página real (donde el layout raíz ya lo tiene), un caso mínimo y determinista:
 * un panel que se desplaza de arriba abajo con, dentro, una fila que se desplaza de lado, y en ella
 * un botón a medias en los dos. Con Tab tiene que verse entero en los dos, con su contorno; con un
 * clic del ratón o un toque, nada se mueve.
 */
test.describe('FocusReveal: contenedores anidados, ratón y dedo (B05.6, cierre)', () => {
  /** El contorno del botón de destino: 3 px separado 3, como el del sistema. */
  const EXTENT = 6

  async function montar(page: Page, { transicion = false } = {}) {
    await page.goto('/login')
    await page.evaluate((transicion) => {
      const style = document.createElement('style')
      style.textContent =
        '#fr-destino:focus-visible{outline:3px solid #000;outline-offset:3px}' +
        '#fr-destino:focus:not(:focus-visible){outline:none}' +
        // Un indicador que crece despacio, como el de `Button` (`transition-all`).
        (transicion ? '#fr-destino{outline-offset:0;transition:outline-offset 1s linear}' : '')
      document.head.appendChild(style)
      const panel = document.createElement('div')
      panel.id = 'fr-panel'
      panel.style.cssText =
        'position:fixed;top:120px;left:20px;width:300px;height:160px;overflow:auto;' +
        'z-index:2147483647;background:#fff;border:1px solid #888'
      panel.innerHTML =
        '<button id="fr-inicio" type="button" style="margin:8px">Inicio</button>' +
        '<div style="height:220px"></div>' +
        // Con relleno arriba y abajo, como las filas reales: un contorno pegado al borde de una
        // fila sin relleno no lo arregla ningún desplazamiento (D-301, 8).
        '<div id="fr-fila" style="width:240px;overflow-x:auto;white-space:nowrap;margin-left:8px;' +
        'padding:8px 0">' +
        '<span style="display:inline-block;width:200px;height:1px"></span>' +
        '<button id="fr-destino" type="button" style="width:120px;height:40px">Destino</button>' +
        // Y espacio detrás del último control: un contorno no amplía lo que se puede desplazar.
        '<span style="display:inline-block;width:16px;height:1px"></span>' +
        '</div><div style="height:40px"></div>'
      document.body.appendChild(panel)
    }, transicion)
  }

  /** Cuánto de la caja del destino, con `extent` alrededor, queda fuera de lo visible de cada uno. */
  async function fuera(page: Page, extent: number) {
    return page.evaluate((extent) => {
      const destino = document.getElementById('fr-destino')!.getBoundingClientRect()
      const out: Record<string, number> = {}
      for (const id of ['fr-panel', 'fr-fila']) {
        const box = document.getElementById(id)!
        const b = box.getBoundingClientRect()
        const left = b.left + box.clientLeft
        const top = b.top + box.clientTop
        const corte = Math.max(
          0,
          left - (destino.left - extent),
          destino.right + extent - (left + box.clientWidth),
          top - (destino.top - extent),
          destino.bottom + extent - (top + box.clientHeight),
        )
        out[id] = Math.round(corte * 10) / 10
      }
      return out
    }, extent)
  }

  /** El destino a medias en los dos contenedores, y el punto de su parte visible. */
  async function aMedias(page: Page) {
    return page.evaluate(() => {
      const panel = document.getElementById('fr-panel')!
      const fila = document.getElementById('fr-fila')!
      const destino = document.getElementById('fr-destino')!
      fila.scrollLeft = 0
      // El panel, hasta que el borde de abajo corte el botón por la mitad.
      const p = panel.getBoundingClientRect()
      const d = destino.getBoundingClientRect()
      panel.scrollTop += d.top + d.height / 2 - (p.top + panel.clientTop + panel.clientHeight)
      const v = destino.getBoundingClientRect()
      const f = fila.getBoundingClientRect()
      const q = panel.getBoundingClientRect()
      const x0 = Math.max(v.left, f.left)
      const x1 = Math.min(v.right, f.left + fila.clientWidth)
      const y0 = Math.max(v.top, q.top + panel.clientTop)
      const y1 = Math.min(v.bottom, q.top + panel.clientTop + panel.clientHeight)
      return {
        punto: { x: (x0 + x1) / 2, y: (y0 + y1) / 2 },
        visible: x1 - x0 > 4 && y1 - y0 > 4,
        scroll: { panel: panel.scrollTop, fila: fila.scrollLeft },
      }
    })
  }

  const scroll = (page: Page) =>
    page.evaluate(() => ({
      panel: document.getElementById('fr-panel')!.scrollTop,
      fila: document.getElementById('fr-fila')!.scrollLeft,
    }))

  test('con Tab, el botón se ve entero en los dos contenedores, con su contorno', async ({
    page,
  }) => {
    await montar(page)
    const antes = await fuera(page, EXTENT)
    expect(antes['fr-fila'], 'empieza a medias de lado').toBeGreaterThan(EXTENT)
    expect(antes['fr-panel'], 'y fuera del panel').toBeGreaterThan(EXTENT)
    await page.locator('#fr-inicio').focus()
    await page.keyboard.press('Tab')
    await expect(page.locator('#fr-destino')).toBeFocused()
    await settleFocus(page)
    expect(await page.locator('#fr-destino').evaluate((el) => el.matches(':focus-visible'))).toBe(
      true,
    )
    expect(await fuera(page, EXTENT)).toEqual({ 'fr-panel': 0, 'fr-fila': 0 })
  })

  test('con un clic del ratón en su parte visible, nada se desplaza', async ({ page }) => {
    await montar(page)
    const { punto, visible, scroll: antes } = await aMedias(page)
    expect(visible, 'una parte del botón se ve').toBe(true)
    await page.mouse.click(punto.x, punto.y)
    await settleFocus(page)
    await page.waitForTimeout(300)
    expect(await scroll(page)).toEqual(antes)
    // Si el navegador le da el foco con el ratón (Safari no se lo da a un botón), no es de teclado.
    expect(await page.locator('#fr-destino').evaluate((el) => el.matches(':focus-visible'))).toBe(
      false,
    )
  })

  test('con un toque en su parte visible, nada se desplaza', async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      hasTouch: true,
      baseURL,
      viewport: { width: 390, height: 844 },
      locale: 'es-CO',
      timezoneId: 'America/Bogota',
    })
    try {
      const page = await context.newPage()
      await montar(page)
      const { punto, visible, scroll: antes } = await aMedias(page)
      expect(visible, 'una parte del botón se ve').toBe(true)
      await page.touchscreen.tap(punto.x, punto.y)
      await settleFocus(page)
      await page.waitForTimeout(300)
      expect(await scroll(page)).toEqual(antes)
      expect(await page.locator('#fr-destino').evaluate((el) => el.matches(':focus-visible'))).toBe(
        false,
      )
    } finally {
      await context.close()
    }
  })

  test('si la rueda desplaza el panel después, el fin de la transición no lo devuelve', async ({
    page,
  }) => {
    await montar(page, { transicion: true })
    await page.evaluate(() => {
      const w = window as unknown as { frFin?: boolean }
      document
        .getElementById('fr-destino')!
        .addEventListener('transitionend', () => (w.frFin = true), { once: true })
    })
    await page.locator('#fr-inicio').focus()
    await page.keyboard.press('Tab')
    await expect(page.locator('#fr-destino')).toBeFocused()
    expect(await scroll(page), 'el foco lo trajo a la vista').not.toEqual({ panel: 0, fila: 0 })
    // Quien revisa sube con la rueda mientras el contorno todavía crece.
    const caja = (await page.locator('#fr-panel').boundingBox())!
    await page.mouse.move(caja.x + caja.width / 2, caja.y + 20)
    await page.mouse.wheel(0, -2000)
    await expect.poll(async () => (await scroll(page)).panel).toBe(0)
    const tras = await scroll(page)
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { frFin?: boolean }).frFin === true))
      .toBe(true)
    await settleFocus(page)
    expect(await scroll(page), 'nada lo devuelve al botón').toEqual(tras)
  })
})
