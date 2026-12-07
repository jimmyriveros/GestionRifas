import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { focusIndicatorExtent, revealDelta } from '@/lib/focus-reveal'

const read = (file: string) => readFileSync(path.join(process.cwd(), file), 'utf8')

/**
 * I-246 (B05.6, D-301): la cuenta de cuánto desplazar un contenedor para que lo enfocado se vea
 * entero con su indicador. Los casos son los medidos en B05.5 y B05.6.
 */
describe('revealDelta', () => {
  const view = { start: 16, end: 374 }

  it('no mueve nada si ya se ve entero, con su indicador', () => {
    expect(revealDelta(view, { start: 30, end: 200 }, 6)).toBe(0)
    // Medio píxel es redondeo, no un recorte.
    expect(revealDelta(view, { start: 21.6, end: 200 }, 6)).toBe(0)
  })

  it('la pestaña «Boletas por rifa» a medias por la derecha (B05.5: 285–404 en 16–374)', () => {
    // Lo justo para que el final y el contorno de 3+3 queden dentro.
    expect(revealDelta(view, { start: 285, end: 404 }, 6)).toBe(36)
    // Sin indicador (motor apagado con un anillo por dentro): solo la caja.
    expect(revealDelta(view, { start: 285, end: 404 }, 0)).toBe(30)
  })

  it('a medias por la izquierda: hacia atrás, lo justo', () => {
    expect(revealDelta(view, { start: 10, end: 120 }, 3)).toBe(-9)
  })

  it('más ancho que lo visible (una fila de tabla): se alinea su inicio', () => {
    expect(revealDelta({ start: 17, end: 373 }, { start: -143, end: 373 }, 0)).toBe(-160)
    // Ya alineado: no se mueve.
    expect(revealDelta({ start: 17, end: 373 }, { start: 17, end: 600 }, 0)).toBe(0)
  })

  it('de arriba abajo, la última opción de un panel: hacia afuera, en píxeles enteros', () => {
    expect(revealDelta({ start: 600, end: 840 }, { start: 760, end: 838.4 }, 6)).toBe(5)
    expect(revealDelta({ start: 600, end: 840 }, { start: 597.2, end: 660 }, 3)).toBe(-6)
  })
})

describe('focusIndicatorExtent', () => {
  const base = {
    outlineStyle: 'none',
    outlineWidth: '0px',
    outlineOffset: '0px',
    boxShadow: 'none',
  }

  it('el contorno: ancho más separación; por dentro o sin estilo, nada', () => {
    expect(
      focusIndicatorExtent({
        ...base,
        outlineStyle: 'solid',
        outlineWidth: '3px',
        outlineOffset: '3px',
      }),
    ).toBe(6)
    expect(
      focusIndicatorExtent({
        ...base,
        outlineStyle: 'solid',
        outlineWidth: '3px',
        outlineOffset: '-3px',
      }),
    ).toBe(0)
    // I-245: `outline-none` con `outline-2` deja el estilo en `none`.
    expect(focusIndicatorExtent({ ...base, outlineWidth: '2px', outlineOffset: '2px' })).toBe(0)
  })

  it('un anillo de Tailwind cuenta; uno interior, uno transparente o una sombra de relieve, no', () => {
    expect(
      focusIndicatorExtent({
        ...base,
        boxShadow: 'rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgb(10, 20, 30) 0px 0px 0px 2px',
      }),
    ).toBe(2)
    expect(
      focusIndicatorExtent({ ...base, boxShadow: 'rgb(10, 20, 30) 0px 0px 0px 2px inset' }),
    ).toBe(0)
    expect(focusIndicatorExtent({ ...base, boxShadow: 'rgba(0, 0, 0, 0) 0px 0px 0px 3px' })).toBe(0)
    expect(
      focusIndicatorExtent({ ...base, boxShadow: 'rgba(0, 0, 0, 0.05) 0px 3px 12px 0px' }),
    ).toBe(0)
  })
})

describe('B05.6: las correcciones de foco y teclado viven en su origen', () => {
  it('I-246: el layout raíz monta `FocusReveal`, que solo actúa con el foco del teclado', () => {
    expect(read('src/app/layout.tsx')).toContain('<FocusReveal />')
    const keeper = read('src/components/layout/FocusReveal.tsx')
    expect(keeper).toContain("el.matches(':focus-visible')")
    expect(keeper).toContain("document.addEventListener('focusin'")
    // El contorno de un `Button` crece con una transición: se vuelve a medir cuando termina.
    expect(keeper).toContain("document.addEventListener('transitionend'")
    expect(keeper).toMatch(/\^\(outline\|box-shadow\)/)
    // Sin animar el desplazamiento ni tomar teclas.
    expect(keeper).not.toMatch(/behavior:\s*'smooth'|keydown|preventDefault/)
  })

  it('I-246: las pestañas de reportes llevan el foco por dentro también sin motor (van pegadas a los bordes de su fila)', () => {
    expect(read('src/features/reports/components/ReportNav.tsx')).toContain(
      "'ui-focus-inset focus-visible:outline-ring inline-flex rounded-md border px-3 py-1.5 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid'",
    )
  })

  it('I-245: la fila de una tabla y la opción de una lista dibujan su contorno', () => {
    expect(read('src/components/ui/table.tsx')).toContain(
      'focus-visible:-outline-offset-2 focus-visible:outline-solid',
    )
    expect(read('src/components/form/OptionList.tsx')).toContain(
      "'ui-focus-inset focus-visible:outline-ring outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid'",
    )
  })

  it('I-244: la campana ofrece opciones de menú, y la lista no compite con ellas', () => {
    const menu = read('src/features/notifications/components/NotificationMenu.tsx')
    expect(menu.match(/<DropdownMenuPrimitive\.Item/g)).toHaveLength(3)
    expect(menu).toContain('<ul role="none"')
    expect(menu).toContain('role="none"\n')
    // «Marcar como leídas» no se desactiva con `disabled` (perdería el foco) y no cierra el menú.
    expect(menu).not.toMatch(/disabled=\{isPending\}\s*\n\s*className/)
    expect(menu).toContain('data-disabled:opacity-50')
    expect(menu.match(/focus-visible:ring-inset/g)).toHaveLength(2)
  })
})
