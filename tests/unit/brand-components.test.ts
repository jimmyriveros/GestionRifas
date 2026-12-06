import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import { buttonVariants } from '@/components/ui/button'
import registryJson from '@/features/brand-theme/registry.json'
import { BRAND_THEME_IDS } from '@/features/brand-theme/themes'
import { cn } from '@/lib/utils'

/**
 * Tokens de componente (B05.1, D-296).
 *
 * Fija lo que una captura no enseña:
 *
 *   1. los dos bloques —sin motor y con motor— declaran los mismos tokens, en los mismos
 *      ámbitos en que cambian los roles;
 *   2. con el motor, ningún token lleva un color escrito a mano: todo sale de un rol;
 *   3. sin motor, cada token vale lo que daba la clase que sustituye;
 *   4. los componentes compartidos ya no escriben esos valores, y no queda un token sin uso;
 *   5. lo que pase quien llama sigue ganando (`cn` reconoce los tokens como su utilidad);
 *   6. los pares nuevos que pinta el motor cumplen el contraste en las ocho combinaciones.
 *
 * La prueba de que con el motor apagado no cambia un píxel es la E2E
 * `brand-components.spec.ts`, con las huellas tomadas antes del cambio.
 */

const ROOT = process.cwd()
const read = (path: string) => readFileSync(resolve(ROOT, path), 'utf8').replace(/\r\n/g, '\n')
const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')

const TOKENS_CSS = withoutComments(read('src/features/brand-theme/component-tokens.css'))
const GLOBALS = withoutComments(read('src/app/globals.css'))
const GENERATED = withoutComments(read('src/features/brand-theme/brand-themes.css'))

const UI_FILES = [
  'button',
  'badge',
  'input',
  'textarea',
  'select',
  'checkbox',
  'switch',
  'card',
  'popover',
  'dropdown-menu',
  'dialog',
  'alert-dialog',
  'sheet',
].map((name) => `src/components/ui/${name}.tsx`)
const UI_SOURCE = UI_FILES.map(read).join('\n')

/** B05.2 (D-297): piezas del vendedor que escribían su sombra a mano y ahora piden un token. */
const SELLER_CONSUMERS = [
  'src/components/layout/AppSidebar.tsx',
  'src/features/lottery/components/LotteryCompactCard.tsx',
  'src/features/tickets/selection/components/TicketSelectionToolbar.tsx',
  'src/features/tour/components/TourOverlay.tsx',
  'src/features/payments/editor/TransactionSummary.tsx',
]
const CONSUMER_SOURCE = [UI_SOURCE, ...SELLER_CONSUMERS.map(read)].join('\n')

/** Cada bloque plano (sin llaves dentro) con su selector, sin lo que lo precede. */
function blocks(css: string): { selector: string; body: string }[] {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => ({
    selector: match[1]!.split(';').pop()!.trim().replace(/\s+/g, ' '),
    body: match[2]!,
  }))
}

/** Las declaraciones del bloque con ese selector exacto (el primero que declare `property`). */
function block(css: string, selector: string, property?: string): Map<string, string> {
  const found = blocks(css).find(
    (candidate) =>
      candidate.selector === selector && (!property || candidate.body.includes(`${property}:`)),
  )
  if (!found) throw new Error(`No está el bloque «${selector}».`)
  const declarations = new Map<string, string>()
  for (const part of found.body.replace(/\s+/g, ' ').split(';')) {
    const colon = part.indexOf(':')
    if (colon < 0) continue
    declarations.set(part.slice(0, colon).trim(), part.slice(colon + 1).trim())
  }
  return declarations
}

const LEGACY = block(TOKENS_CSS, ':root, .dark, .catalog-theme')
const ENGINE = block(TOKENS_CSS, ':root[data-brand], :root[data-brand] :is(.dark, .catalog-theme)')

describe('dos bloques, los mismos tokens', () => {
  it('sin motor y con motor declaran exactamente los mismos nombres', () => {
    expect([...LEGACY.keys()].sort()).toEqual([...ENGINE.keys()].sort())
    expect(LEGACY.size).toBeGreaterThan(10)
    for (const name of LEGACY.keys()) expect(name).toMatch(/^--ui-[a-z-]+$/)
  })

  it('se declaran en cada ámbito donde los roles cambian de valor (raíz, .dark, catálogo)', () => {
    // Si `globals.css` añadiera otro ámbito que redefine roles, los tokens se resolverían
    // con el valor de la raíz dentro de él. Esta lista es la que hay hoy.
    const scopes = new Set<string>()
    for (const { selector, body } of blocks(GLOBALS)) {
      if (/(?:^|[\s;])--(?:ds-|background|destructive|border|primary)[a-z0-9-]*\s*:/.test(body)) {
        scopes.add(selector)
      }
    }
    expect([...scopes].sort()).toEqual(
      [':root', '.dark, :root:where([data-brand]:has(.catalog-theme))', '.catalog-theme'].sort(),
    )
  })
})

describe('con el motor: solo roles del registro', () => {
  it('ningún color escrito a mano (salvo la sombra vacía `#0000`)', () => {
    for (const [name, value] of ENGINE) {
      const literals = value.match(/#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|oklch|oklab|lab)\(/gi) ?? []
      expect(
        literals.filter((literal) => literal !== '#0000'),
        name,
      ).toEqual([])
    }
  })

  // B05.2 (D-297): los `--ui-*` son adaptadores, no una paleta. Con el motor cada uno nombra un
  // `--ds-*` y nada más (la sombra vacía es la única excepción): no hay dos fuentes de un valor.
  it('cada token es un adaptador: un `var(--ds-*)` y nada más', () => {
    for (const [name, value] of ENGINE) {
      if (name === '--ui-shadow-control') {
        expect(value).toBe('0 0 #0000')
        continue
      }
      expect(value, name).toMatch(/^var\(--ds-[a-z0-9-]+\)$/)
    }
  })

  it('las elevaciones y el radio del diálogo salen de las extensiones y de Figma, no de aquí', () => {
    expect(ENGINE.get('--ui-shadow-card')).toBe('var(--ds-elevation-raised)')
    for (const name of [
      '--ui-shadow-menu',
      '--ui-shadow-popover',
      '--ui-shadow-overlay',
      '--ui-shadow-sidebar',
      '--ui-shadow-panel',
    ]) {
      expect(ENGINE.get(name), name).toBe('var(--ds-elevation-floating)')
    }
    for (const name of ['--ui-shadow-bar', '--ui-shadow-selection-bar']) {
      expect(ENGINE.get(name), name).toBe('var(--ds-elevation-bar)')
    }
    expect(ENGINE.get('--ui-dialog-radius')).toBe('var(--ds-radius-xl)')
    expect(GLOBALS).toMatch(/--ds-radius-xl:\s*14px;/)
  })

  it('cada `var(--ds-*)` que usa existe (en el registro generado o en globals.css)', () => {
    const declared = new Set(
      [...`${GLOBALS}\n${GENERATED}`.matchAll(/(--ds-[a-z0-9-]+)\s*:/g)].map((m) => m[1]),
    )
    for (const [name, value] of ENGINE) {
      for (const [, property] of value.matchAll(/var\((--[a-z0-9-]+)/g)) {
        expect(
          property!.startsWith('--ds-') || property === '--radius',
          `${name}: ${property}`,
        ).toBe(true)
        if (property !== '--radius')
          expect(declared.has(property!), `${name}: ${property}`).toBe(true)
      }
    }
  })

  it('el contorno de foco alcanza los campos de un formulario (`FormControl` pisa su `data-slot`)', () => {
    const rule = TOKENS_CSS.replace(/\s+/g, ' ').match(
      /:root\[data-brand\] :is\(([^)]*)\):focus-visible/,
    )
    expect(rule, 'la regla de foco').not.toBeNull()
    const slots = [...rule![1]!.matchAll(/data-slot='([a-z-]+)'/g)].map((m) => m[1])
    for (const slot of [
      'form-control',
      'button',
      'input',
      'textarea',
      'select-trigger',
      'checkbox',
      'switch',
      'tabs-trigger',
    ]) {
      expect(slots, slot).toContain(slot)
    }
    // El `data-slot` que pone `FormControl`, el que la regla nombra.
    expect(read('src/components/ui/form.tsx')).toContain('data-slot="form-control"')
  })

  it('el contorno de foco mide lo del Playground (3 px, separado 3) y se lee de las extensiones', () => {
    const flat = TOKENS_CSS.replace(/\s+/g, ' ')
    expect(flat).toContain('outline: var(--ds-focus-outline-width) solid var(--ds-focus-ring);')
    expect(flat).toContain('outline-offset: var(--ds-focus-outline-offset);')
    expect(GENERATED).toMatch(/--ds-focus-outline-width:\s*3px;/)
    expect(GENERATED).toMatch(/--ds-focus-outline-offset:\s*3px;/)
  })

  it('las identidades no cambian el color de error: sale de los tokens de acción destructiva', () => {
    expect(ENGINE.get('--ui-danger')).toBe('var(--ds-action-destructive)')
    expect(ENGINE.get('--ui-danger-text')).toBe('var(--ds-text-on-destructive)')
    expect(GENERATED).not.toMatch(/--ds-action-destructive\s*:/)
  })
})

describe('sin motor: los valores de siempre', () => {
  /** Lo que producía cada clase sustituida (Tailwind 4.3, medido con su compilador). */
  const PREVIOUS: Record<string, string> = {
    '--ui-primary-hover': 'color-mix(in oklab, var(--ds-action-primary) 90%, transparent)', // hover:bg-action-primary/90
    '--ui-danger': 'var(--destructive)', // bg-destructive
    '--ui-danger-hover': 'color-mix(in oklab, var(--destructive) 90%, transparent)', // hover:bg-destructive/90
    '--ui-danger-text': '#fff', // text-white
    '--ui-outline-surface': 'var(--ds-background-default)', // bg-background-default
    '--ui-outline-border': 'var(--border)', // border-border (base)
    '--ui-field-surface': 'transparent', // bg-transparent
    '--ui-shadow-control': '0 1px 2px 0 rgb(0 0 0 / 0.05)', // shadow-xs
    '--ui-shadow-card': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)', // shadow-sm
    '--ui-shadow-menu': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', // shadow-md
    '--ui-shadow-popover': '0 12px 32px #0003', // shadow-[0_12px_32px_#0003]
    '--ui-shadow-overlay': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', // shadow-lg
    // B05.2: `shadow-xl` y `shadow-lg` con `shadow-elevation-shadow-strong` (su color en
    // `color-mix` al 100 %, como lo compila Tailwind), `shadow-lg` y la barra del abono.
    '--ui-shadow-sidebar':
      '0 20px 25px -5px color-mix(in oklab, var(--ds-elevation-shadow-strong) 100%, transparent), 0 8px 10px -6px color-mix(in oklab, var(--ds-elevation-shadow-strong) 100%, transparent)',
    '--ui-shadow-panel':
      '0 10px 15px -3px color-mix(in oklab, var(--ds-elevation-shadow-strong) 100%, transparent), 0 4px 6px -4px color-mix(in oklab, var(--ds-elevation-shadow-strong) 100%, transparent)',
    '--ui-shadow-selection-bar': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', // shadow-lg
    '--ui-shadow-bar': '0 -3px 14px #0000000a', // shadow-[0_-3px_14px_#0000000a]
    '--ui-dialog-surface': 'var(--ds-background-default)', // bg-background-default
    '--ui-dialog-radius': 'var(--radius)', // rounded-lg
    '--ui-motion-feedback': '150ms', // --default-transition-duration
  }

  it('cada token vale lo que daba la clase que sustituye', () => {
    expect(Object.fromEntries(LEGACY)).toEqual(PREVIOUS)
  })
})

describe('los componentes compartidos piden tokens, no valores', () => {
  it('ya no escriben las sombras, el blanco ni la superficie oscura de shadcn', () => {
    for (const file of UI_FILES) {
      const source = read(file)
      expect(source, file).not.toMatch(/\bshadow-(?:xs|sm|md|lg)\b(?!-)/)
      expect(source, file).not.toMatch(/\bshadow-\[/)
      expect(source, file).not.toMatch(/\btext-white\b/)
      expect(source, file).not.toMatch(/dark:(?:hover:)?bg-input\/[35]0/)
      expect(source, file).not.toMatch(/dark:bg-destructive\/60/)
    }
  })

  it('las piezas del vendedor tampoco (B05.2): ni sombras de Tailwind ni sombras a mano', () => {
    for (const file of SELLER_CONSUMERS) {
      const source = read(file)
      expect(source, file).not.toMatch(/\bshadow-(?:xs|sm|md|lg|xl|2xl)\b(?!-)/)
      expect(source, file).not.toMatch(/\bshadow-\[/)
      expect(source, file).not.toMatch(/\bshadow-elevation-shadow-strong\b/)
      expect(source, file).toMatch(/shadow-\(--ui-shadow-[a-z-]+\)/)
    }
  })

  it('cada token se usa y cada token usado existe', () => {
    const used = new Set([...CONSUMER_SOURCE.matchAll(/\((--ui-[a-z-]+)\)/g)].map((m) => m[1]))
    expect([...used].sort()).toEqual([...LEGACY.keys()].sort())
  })
})

describe('quien llama sigue mandando', () => {
  it.each([
    // [clases del componente, clase de quien llama, la que se va]
    [buttonVariants({ variant: 'outline' }), 'bg-card', 'bg-(--ui-outline-surface)'],
    [buttonVariants({ variant: 'outline' }), 'border-transparent', 'border-(--ui-outline-border)'],
    [buttonVariants({ variant: 'outline' }), 'shadow-none', 'shadow-(--ui-shadow-control)'],
    [buttonVariants({ variant: 'default' }), 'hover:bg-success', 'hover:bg-(--ui-primary-hover)'],
    [buttonVariants({ variant: 'destructive' }), 'text-foreground', 'text-(--ui-danger-text)'],
    [buttonVariants(), 'duration-300', 'duration-(--ui-motion-feedback)'],
    ['rounded-(--ui-dialog-radius) border p-6', 'rounded-2xl', 'rounded-(--ui-dialog-radius)'],
    ['bg-(--ui-dialog-surface) gap-4', 'bg-surface-popover', 'bg-(--ui-dialog-surface)'],
    [
      'rounded-xl border py-6 shadow-(--ui-shadow-card)',
      'shadow-none',
      'shadow-(--ui-shadow-card)',
    ],
  ])('%#: «%s» + «%s» retira «%s»', (base, override, removed) => {
    const merged = cn(base, override).split(' ')
    expect(merged).toContain(override)
    expect(merged).not.toContain(removed)
  })

  it('no confunde los tokens con otras utilidades (tamaño de texto, ancho de borde)', () => {
    const destructive = cn(buttonVariants({ variant: 'destructive' })).split(' ')
    expect(destructive).toContain('text-label-medium')
    expect(destructive).toContain('text-(--ui-danger-text)')
    const outline = cn(buttonVariants({ variant: 'outline' })).split(' ')
    expect(outline).toContain('border')
    expect(outline).toContain('border-(--ui-outline-border)')
  })
})

describe('contraste de lo que pinta el motor, en las ocho combinaciones', () => {
  const registry = registryJson as unknown as {
    themes: Record<string, Record<'light' | 'dark', Record<string, string>>>
  }

  function luminance(hex: string): number {
    const value = hex.replace('#', '')
    const channel = (index: number) => {
      const c = parseInt(value.slice(index, index + 2), 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4)
  }
  function contrast(a: string, b: string): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
    return (hi + 0.05) / (lo + 0.05)
  }

  // Encima y pulsado son estados nuevos del botón principal; el foco ahora es un contorno
  // sobre el lienzo o la tarjeta; el campo lleva borde de control sobre la tarjeta.
  const PAIRS: [fg: string, bg: string, minimum: number][] = [
    ['action-on', 'action-primary', 4.5],
    ['action-on', 'action-hover', 4.5],
    ['action-on', 'action-active', 4.5],
    ['focus-ring', 'surface-canvas', 3],
    ['focus-ring', 'surface-card', 3],
    ['border-control', 'surface-card', 3],
  ]

  it.each(PAIRS)('%s sobre %s ≥ %s:1', (fg, bg, minimum) => {
    for (const id of BRAND_THEME_IDS) {
      for (const appearance of ['light', 'dark'] as const) {
        const values = registry.themes[id]![appearance]
        expect(contrast(values[fg]!, values[bg]!), `${id} ${appearance}`).toBeGreaterThanOrEqual(
          minimum,
        )
      }
    }
  })

  it('el botón destructivo: su texto sobre reposo, encima y pulsado ≥ 4,5:1, en claro y oscuro', () => {
    const scopes = {
      claro: block(GLOBALS, ':root', '--ds-text-on-destructive'),
      oscuro: block(
        GLOBALS,
        '.dark, :root:where([data-brand]:has(.catalog-theme))',
        '--ds-text-on-destructive',
      ),
    }
    for (const [name, values] of Object.entries(scopes)) {
      const text = values.get('--ds-text-on-destructive')!
      for (const surface of ['', '-hover', '-active']) {
        const bg = values.get(`--ds-action-destructive${surface}`)!
        expect(contrast(text, bg), `${name} ${surface || 'reposo'}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})
