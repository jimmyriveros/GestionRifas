import { readdirSync, readFileSync } from 'node:fs'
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
/** B05.3 (D-298): el catálogo y su carrito, que escribían el lima, el violeta y el vidrio. */
const CATALOG_CONSUMERS = [
  'src/features/catalog/components/CatalogTicketCard.tsx',
  'src/features/catalog/components/CatalogHero.tsx',
  'src/features/catalog/components/CatalogSummary.tsx',
  'src/features/catalog/components/CatalogPagination.tsx',
  'src/features/catalog/components/CatalogSearch.tsx',
  'src/app/(catalogo)/catalogo/[slug]/page.tsx',
  'src/features/buyers/components/CatalogCart.tsx',
  'src/features/buyers/components/AnonymousCartView.tsx',
]
/** B05.4 (D-299): el portal del comprador, que escribía el vidrio y el violeta de Figma. */
const BUYER_CONSUMERS = [
  'src/app/(comprador)/comprador/(portal)/boletas/[purchaseId]/abono/page.tsx',
  'src/app/(comprador)/comprador/(portal)/boletas/[purchaseId]/page.tsx',
  'src/app/(comprador)/comprador/(portal)/carritos/page.tsx',
  'src/app/(comprador)/comprador/(portal)/cuenta/page.tsx',
  'src/app/(comprador)/comprador/(portal)/error.tsx',
  'src/app/(comprador)/comprador/(portal)/solicitudes/[requestId]/page.tsx',
  'src/features/buyers/components/BuyerAuthCard.tsx',
  'src/features/buyers/components/BuyerHeader.tsx',
  'src/features/buyers/components/BuyerTicketCard.tsx',
  'src/features/buyers/components/LegalDraftPage.tsx',
  'src/features/buyers/components/PaymentAccountCard.tsx',
  'src/features/buyers/components/PurchaseHome.tsx',
  'src/features/buyers/components/PurchaseStatus.tsx',
]
/** B05.5 (D-300): el selector de modo del dueño, que escribía el carril, el relieve y el blanco. */
const OWNER_CONSUMERS = ['src/features/inventory/components/CreationModeSwitch.tsx']
/**
 * B05.6 (D-301, cierre de pendientes): la familia de diálogos de pago y venta (P02.1 V2.1) y sus
 * opciones, que escribían su radio (`rounded-2xl`, 9 px) y ahora lo piden.
 */
const TASK_DIALOG_CONSUMERS = [
  'src/features/payments/editor/DistributionDialog.tsx',
  'src/features/payments/editor/ReviewDialog.tsx',
  'src/features/payments/editor/TicketOptionsMenu.tsx',
  'src/features/payments/components/InstallmentEditor.tsx',
  'src/features/buyer-requests/components/SalePaymentEditor.tsx',
  'src/features/buyer-requests/components/ResolveWithoutSaleDialog.tsx',
]
/**
 * B05.6 (D-301, decisión C del dueño): donde la cifra principal de una operación de dinero se
 * pintaba con el color de la marca (`text-brand-default`). La revisión ya está en la lista anterior.
 */
const MONEY_CONSUMERS = [
  'src/features/payments/editor/TransactionSummary.tsx',
  'src/features/payments/editor/TaskSuccess.tsx',
  'src/features/payments/editor/ReviewDialog.tsx',
  'src/app/(protected)/seller/carritos/[requestId]/page.tsx',
]
/** B05.6 (D-301, decisiones B y E): la boleta, su «⋯» en el teléfono y sus muescas. */
const TICKET_CARD = 'src/features/tickets/components/TicketCard.tsx'
const CONSUMER_SOURCE = [
  UI_SOURCE,
  ...SELLER_CONSUMERS.map(read),
  ...CATALOG_CONSUMERS.map(read),
  ...BUYER_CONSUMERS.map(read),
  ...OWNER_CONSUMERS.map(read),
  ...TASK_DIALOG_CONSUMERS.map(read),
  ...MONEY_CONSUMERS.map(read),
  read(TICKET_CARD),
].join('\n')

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
      [
        ':root',
        ".dark, :root:where([data-brand]:not([data-appearance='light']):has(.catalog-theme))",
        // B05.3 (D-298): el catálogo deja de ser oscuro cuando la raíz pide la apariencia clara.
        ".catalog-theme:where(:not([data-appearance='light'] *))",
      ].sort(),
    )
  })
})

describe('con el motor: solo roles del registro', () => {
  it('ningún color escrito a mano (salvo la sombra vacía `#0000`)', () => {
    expect(ENGINE.get('--ui-catalog-ticket-highlight')).toBe('0 0 #0000')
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
    /** B05.6 (D-301, B y E): composición de la boleta, no un rol del registro. */
    const COMPOSITION: Record<string, string> = {
      '--ui-ticket-price-span': '1',
      '--ui-ticket-options-row': '1',
      '--ui-ticket-notch': 'none',
    }
    for (const [name, value] of ENGINE) {
      // La sombra vacía: el control plano (B05.1) y el brillo interior de la boleta (B05.3).
      if (value === '0 0 #0000') {
        expect(['--ui-shadow-control', '--ui-catalog-ticket-highlight']).toContain(name)
        continue
      }
      if (name in COMPOSITION) {
        expect(value, name).toBe(COMPOSITION[name])
        continue
      }
      expect(value, name).toMatch(/^var\(--ds-[a-z0-9-]+\)$/)
    }
  })

  it('B05.6 (D-301, C): la cifra principal de dinero, en el texto de la superficie', () => {
    expect(ENGINE.get('--ui-money-emphasis')).toBe('var(--ds-text-default)')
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
    // B05.6 (D-301): los diálogos de pago y venta, como cualquier diálogo; sus opciones, md.
    expect(ENGINE.get('--ui-task-dialog-radius')).toBe('var(--ds-radius-xl)')
    expect(ENGINE.get('--ui-option-radius')).toBe('var(--ds-radius-md)')
    expect(GLOBALS).toMatch(/--ds-radius-md:\s*8px;/)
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
    // B05.4 (D-299): el `Button` envuelto por un disparador (`asChild` le pisa el `data-slot`;
    // conserva variante y tamaño, que solo él pone) y la marca `.ui-focus` de un control propio.
    expect(rule![1]).toContain('[data-slot][data-variant][data-size]')
    expect(rule![1]).toMatch(/(?:^|,)\s*\.ui-focus\s*(?:,|$)/)
    const button = read('src/components/ui/button.tsx')
    expect(button).toContain('data-variant={variant}')
    expect(button).toContain('data-size={size}')
    // Y solo él: si otra pieza pusiera los dos, el contorno la alcanzaría sin pedirlo.
    const both = readdirSync(resolve(ROOT, 'src/components/ui'))
      .map((name) => `src/components/ui/${name}`)
      .filter((file) => {
        const source = read(file)
        return source.includes('data-variant=') && source.includes('data-size=')
      })
    expect(both).toEqual(['src/components/ui/button.tsx'])
  })

  it('el contorno dentro de la caja (B05.4): las filas de una lista con desplazamiento y la X', () => {
    const flat = TOKENS_CSS.replace(/\s+/g, ' ')
    expect(flat).toContain(
      ':root[data-brand] .ui-focus-inset:focus-visible { outline: var(--ds-focus-outline-width) solid var(--ds-focus-ring); outline-offset: calc(-1 * var(--ds-focus-outline-width));',
    )
    for (const file of ['src/components/ui/dialog.tsx', 'src/components/ui/sheet.tsx']) {
      expect(read(file), file).toContain('ui-focus-inset')
    }
    // Las marcas no hacen nada sin motor: las dos reglas cuelgan de `:root[data-brand]`.
    for (const { selector } of blocks(TOKENS_CSS)) {
      if (/\.ui-focus/.test(selector)) expect(selector.trim()).toMatch(/^:root\[data-brand\]/)
    }
  })

  it('los controles propios del comprador y de la ayuda llevan la marca de foco (B05.4)', () => {
    for (const file of [
      'src/features/help/components/HelpButton.tsx',
      'src/features/help/components/HelpToggle.tsx',
      'src/features/notifications/components/NotificationMenu.tsx',
      'src/features/buyers/checkout/CheckoutLayout.tsx',
      'src/features/buyers/checkout/CheckoutSelection.tsx',
      'src/features/buyers/components/BuyerLoginForm.tsx',
      'src/features/buyers/components/BuyerTicketCard.tsx',
      'src/features/buyers/components/PurchaseHome.tsx',
      'src/features/buyers/components/PurchaseStatus.tsx',
      'src/app/(comprador)/comprador/(portal)/solicitudes/[requestId]/page.tsx',
    ]) {
      expect(read(file), file).toMatch(/['" ]ui-focus /)
    }
    // Las filas del menú de la campana y las ayudas de varias entradas, por dentro.
    expect(read('src/features/notifications/components/NotificationMenu.tsx')).toContain(
      'ui-focus-inset',
    )
    expect(read('src/features/help/components/HelpButton.tsx')).toContain('ui-focus-inset')
  })

  it('las piezas del dueño y del administrador llevan la marca de foco desde su origen (B05.5)', () => {
    // Fuera: un enlace propio con relleno o margen de sobra.
    for (const file of [
      'src/features/inventory/components/CreationModeSwitch.tsx',
      'src/components/data/DataTable.tsx', // el botón de orden de una columna
      'src/components/data/SettingsCard.tsx',
      'src/components/data/RecordLinkCard.tsx',
      'src/features/inventory/components/GenerationRunsList.tsx',
      'src/features/settlements/components/SettlementAccountsList.tsx',
    ]) {
      expect(read(file), file).toMatch(/['" ]ui-focus['" ]/)
    }
    // Dentro: lo que va de borde a borde de un contenedor que se desplaza o recorta.
    for (const file of [
      'src/components/data/DataTable.tsx', // la fila que se abre con el teclado
      'src/components/layout/NavLinks.tsx',
      'src/components/layout/BottomNav.tsx',
      'src/features/tickets/components/TicketCardList.tsx',
      'src/features/reports/components/ReportNav.tsx',
      'src/features/sellers/handover/components/HandoverResolveDialog.tsx',
    ]) {
      expect(read(file), file).toContain('ui-focus-inset')
    }
    // Un enlace dentro de una celda de tabla lo alcanza la regla, sin marcar cada tabla.
    const rule = TOKENS_CSS.replace(/\s+/g, ' ').match(
      /:root\[data-brand\] :is\(([^)]*)\):focus-visible/,
    )
    expect(rule![1]).toContain("[data-slot='table-cell'] a")
    expect(read('src/components/ui/table.tsx')).toContain('data-slot="table-cell"')
  })

  it('B05.6: la pestaña activa pide el relieve segmentado y las opciones de pago llevan su marca de foco', () => {
    // La última sombra de Tailwind de `src/components/ui/` (B05.1 la había dejado como excepción).
    const tabs = read('src/components/ui/tabs.tsx')
    expect(tabs).not.toMatch(/\bshadow-(?:xs|sm|md|lg|xl|2xl)\b(?!-)/)
    expect(tabs).toContain('data-[state=active]:shadow-(--ui-shadow-segmented)')
    for (const file of readdirSync(resolve(ROOT, 'src/components/ui'))) {
      expect(read(`src/components/ui/${file}`), file).not.toMatch(
        /\bshadow-(?:xs|sm|md|lg|xl|2xl)\b(?!-)/,
      )
    }
    // «Resolver sin venta»: el cuerpo del diálogo se desplaza (por dentro, como el traspaso).
    expect(read('src/features/buyer-requests/components/ResolveWithoutSaleDialog.tsx')).toContain(
      "'ui-focus-inset focus-visible:outline-focus-ring",
    )
    // El menú de opciones de una boleta: el panel y la hoja tienen relleno (por fuera).
    const menu = read('src/features/payments/editor/TicketOptionsMenu.tsx')
    expect(menu.match(/['"]ui-focus focus-visible:outline-focus-ring/g)).toHaveLength(2)
  })

  it('el selector de modo del dueño (B05.5): papeles de navegación, carril opaco y relieve', () => {
    const expected: Record<string, string> = {
      '--ui-segmented-track': 'var(--ds-surface-card)',
      '--ui-segmented-selected': 'var(--ds-navigation-selected)',
      '--ui-segmented-selected-text': 'var(--ds-text-brand)',
      '--ui-segmented-hover': 'var(--ds-surface-accent)',
      '--ui-shadow-segmented': 'var(--ds-elevation-raised)',
    }
    for (const [name, value] of Object.entries(expected)) expect(ENGINE.get(name), name).toBe(value)
  })

  it('el contorno de foco mide lo del Playground (3 px, separado 3) y se lee de las extensiones', () => {
    const flat = TOKENS_CSS.replace(/\s+/g, ' ')
    expect(flat).toContain('outline: var(--ds-focus-outline-width) solid var(--ds-focus-ring);')
    expect(flat).toContain('outline-offset: var(--ds-focus-outline-offset);')
    expect(GENERATED).toMatch(/--ds-focus-outline-width:\s*3px;/)
    expect(GENERATED).toMatch(/--ds-focus-outline-offset:\s*3px;/)
  })

  it('el catálogo (B05.3): acento y etiquetas de marca, vidrio de las extensiones, barra de B05.2', () => {
    const expected: Record<string, string> = {
      '--ui-catalog-accent': 'var(--ds-text-brand)',
      '--ui-catalog-accent-surface': 'var(--ds-brand-subtle)',
      '--ui-catalog-accent-border': 'var(--ds-border-brand)',
      '--ui-catalog-chip-surface': 'var(--ds-brand-subtle)',
      '--ui-catalog-chip-border': 'var(--ds-glass-border-brand)',
      '--ui-catalog-chip-text': 'var(--ds-text-brand)',
      '--ui-catalog-panel-surface': 'var(--ds-glass-surface)',
      '--ui-catalog-control-surface': 'var(--ds-glass-surface)',
      '--ui-catalog-control-surface-hover': 'var(--ds-selection-surface)',
      '--ui-catalog-hero-field': 'var(--ds-glass-field)',
      '--ui-catalog-ticket-surface': 'var(--ds-glass-surface)',
      '--ui-catalog-ticket-surface-hover': 'var(--ds-selection-surface)',
      '--ui-catalog-ticket-border': 'var(--ds-glass-border-brand)',
      '--ui-catalog-ticket-border-hover': 'var(--ds-border-brand)',
      '--ui-catalog-ticket-highlight': '0 0 #0000',
      '--ui-shadow-catalog-bar': 'var(--ds-elevation-bar)',
    }
    for (const [name, value] of Object.entries(expected)) expect(ENGINE.get(name), name).toBe(value)
    // El vidrio sale de las extensiones generadas, no de `globals.css`.
    for (const name of ['surface', 'field', 'border-brand']) {
      expect(GENERATED).toMatch(new RegExp(`--ds-glass-${name}:`))
      expect(GLOBALS).not.toMatch(new RegExp(`--ds-glass-${name}:`))
    }
  })

  it('el portal del comprador (B05.4): tarjeta opaca de la identidad, navegación seleccionada y marca', () => {
    const expected: Record<string, string> = {
      '--ui-buyer-panel-surface': 'var(--ds-surface-card)',
      '--ui-buyer-account-surface': 'var(--ds-surface-card)',
      '--ui-buyer-avatar-surface': 'var(--ds-brand-subtle)',
      '--ui-buyer-card-border-hover': 'var(--ds-border-brand)',
      '--ui-buyer-nav-selected': 'var(--ds-navigation-selected)',
      '--ui-buyer-nav-selected-strong': 'var(--ds-navigation-selected)',
      '--ui-buyer-nav-ring': 'var(--ds-glass-border-brand)',
      '--ui-buyer-nav-hover': 'var(--ds-surface-accent)',
    }
    for (const [name, value] of Object.entries(expected)) expect(ENGINE.get(name), name).toBe(value)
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
    '--ui-shadow-selection-bar':
      '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', // shadow-lg
    '--ui-shadow-bar': '0 -3px 14px #0000000a', // shadow-[0_-3px_14px_#0000000a]
    // B05.3 (D-298): el catálogo y su carrito. Tailwind escribe `bg-primary/[0.07]` con `7.0%`,
    // que es el mismo valor (Prettier lo deja en `7%`).
    '--ui-catalog-accent': 'var(--secondary)', // text-secondary, bg-secondary
    '--ui-catalog-accent-surface': 'color-mix(in oklab, var(--secondary) 15%, transparent)', // bg-secondary/15
    '--ui-catalog-accent-border': 'color-mix(in oklab, var(--secondary) 60%, transparent)', // border-secondary/60
    '--ui-catalog-chip-surface': 'color-mix(in oklab, var(--primary) 15%, transparent)', // bg-primary/15
    '--ui-catalog-chip-border': 'color-mix(in oklab, var(--primary) 40%, transparent)', // border-primary/40
    '--ui-catalog-chip-text': 'var(--primary-foreground)', // text-primary-foreground
    '--ui-catalog-panel-surface': 'var(--ds-surface-glass-subtle)', // bg-surface-glass-subtle
    '--ui-catalog-control-surface': 'var(--ds-surface-glass-default)', // bg-surface-glass-default
    '--ui-catalog-control-surface-hover': 'var(--ds-surface-glass-strong)', // hover:bg-surface-glass-strong
    '--ui-catalog-hero-field': 'var(--ds-overlay-scrim)', // [&_input]:bg-overlay-scrim
    '--ui-catalog-ticket-surface': 'color-mix(in oklab, var(--primary) 7%, transparent)', // bg-primary/[0.07]
    '--ui-catalog-ticket-surface-hover': 'color-mix(in oklab, var(--primary) 12%, transparent)', // hover:bg-primary/[0.12]
    '--ui-catalog-ticket-border': 'color-mix(in oklab, var(--primary) 45%, transparent)', // border-primary/45
    '--ui-catalog-ticket-border-hover': 'color-mix(in oklab, var(--primary) 70%, transparent)', // hover:border-primary/70
    '--ui-catalog-ticket-highlight': 'inset 0 1px 0 var(--ds-surface-glass-default)', // shadow-[inset_0_1px_0_var(--ds-surface-glass-default)]
    '--ui-shadow-catalog-bar': 'none', // la barra del carrito del catálogo no tenía sombra
    // B05.4 (D-299): el portal del comprador.
    '--ui-buyer-panel-surface': 'var(--ds-surface-glass-subtle)', // bg-surface-glass-subtle
    '--ui-buyer-account-surface': 'var(--ds-surface-glass-default)', // bg-surface-glass-default
    '--ui-buyer-avatar-surface': 'var(--ds-surface-glass-strong)', // bg-surface-glass-strong
    '--ui-buyer-card-border-hover': 'color-mix(in oklab, var(--primary) 50%, transparent)', // hover:border-primary/50
    '--ui-buyer-nav-selected': 'color-mix(in oklab, var(--primary) 15%, transparent)', // bg-primary/15
    '--ui-buyer-nav-selected-strong': 'color-mix(in oklab, var(--primary) 20%, transparent)', // bg-primary/20
    '--ui-buyer-nav-ring': 'color-mix(in oklab, var(--primary) 40%, transparent)', // ring-primary/40
    '--ui-buyer-nav-hover': 'var(--ds-surface-glass-strong)', // hover:bg-surface-glass-strong
    // B05.5 (D-300): el selector de modo del dueño.
    '--ui-segmented-track': 'color-mix(in oklab, var(--muted) 50%, transparent)', // bg-muted/50
    '--ui-segmented-selected': 'var(--background)', // bg-background
    '--ui-segmented-selected-text': 'var(--foreground)', // text-foreground
    '--ui-segmented-hover': 'color-mix(in oklab, var(--background) 60%, transparent)', // hover:bg-background/60
    '--ui-shadow-segmented': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)', // shadow-sm
    '--ui-dialog-surface': 'var(--ds-background-default)', // bg-background-default
    '--ui-dialog-radius': 'var(--radius)', // rounded-lg
    // B05.6 (D-301): la familia de diálogos de pago y venta y sus opciones.
    '--ui-task-dialog-radius': '1rem', // rounded-2xl
    '--ui-option-radius': '9px', // rounded-[9px]
    // B05.6 (D-301, C, E y B): la cifra de dinero y la boleta en el teléfono.
    '--ui-money-emphasis': 'var(--ds-brand-default)', // text-brand-default (`@theme inline`)
    '--ui-ticket-price-span': '2', // col-span-2
    '--ui-ticket-options-row': '2', // row-start-2
    '--ui-ticket-notch': 'block', // un ::before/::after absoluto se calcula `block`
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

  it('el catálogo y su carrito tampoco (B05.3): ni el lima, ni el violeta, ni el vidrio a mano', () => {
    for (const file of CATALOG_CONSUMERS) {
      const source = read(file)
      expect(source, file).not.toMatch(/\b(?:text|bg|border)-secondary\b/)
      expect(source, file).not.toMatch(/\b(?:bg|border)-primary\/[\d[]/)
      expect(source, file).not.toMatch(/\bbg-(?:surface-glass-[a-z]+|overlay-scrim)\b/)
      expect(source, file).not.toMatch(/\bshadow-\[/)
      expect(source, file).toMatch(/\((--ui-(?:catalog|shadow)-[a-z-]+)\)/)
    }
    // Las dos barras fijas: la del carrito con la de B05.2; la del catálogo, con la suya.
    expect(read('src/features/buyers/components/AnonymousCartView.tsx')).toContain(
      'shadow-(--ui-shadow-bar)',
    )
    expect(read('src/features/buyers/components/CatalogCart.tsx')).toContain(
      '[box-shadow:var(--ui-shadow-catalog-bar)]',
    )
  })

  it('el portal del comprador tampoco (B05.4): ni el vidrio ni el violeta de Figma a mano', () => {
    for (const file of BUYER_CONSUMERS) {
      const source = read(file)
      expect(source, file).not.toMatch(/\bbg-surface-glass-[a-z]+\b/)
      expect(source, file).not.toMatch(/\b(?:bg|border)-primary\/[\d[]/)
      expect(source, file).not.toMatch(/\bshadow-\[/)
      expect(source, file).toMatch(/\((--ui-buyer-[a-z-]+)\)/)
    }
  })

  it('el selector de modo del dueño tampoco (B05.5): ni el carril, ni el blanco, ni la sombra', () => {
    for (const file of OWNER_CONSUMERS) {
      const source = read(file)
      expect(source, file).not.toMatch(/\bshadow-(?:xs|sm|md|lg|xl|2xl)\b(?!-)/)
      expect(source, file).not.toMatch(/\bbg-(?:muted|background)\b/)
      expect(source, file).toMatch(/\((--ui-segmented-[a-z-]+)\)/)
    }
  })

  it('los diálogos de pago y venta tampoco (B05.6): ni su radio ni el de sus opciones a mano', () => {
    for (const file of TASK_DIALOG_CONSUMERS) {
      const source = read(file)
      expect(source, file).not.toMatch(/\brounded(?:-t)?-2xl\b/)
      expect(source, file).not.toMatch(/\brounded-\[/)
      expect(source, file).toMatch(/rounded(?:-t)?-\(--ui-(?:task-dialog|option)-radius\)/)
    }
  })

  it('las cifras de dinero y la boleta tampoco (B05.6, decisiones C, E y B del dueño)', () => {
    for (const file of MONEY_CONSUMERS) {
      const source = read(file)
      // El color de la identidad no es un significado financiero.
      expect(source, file).not.toMatch(/\btext-brand-default\b/)
      expect(source, file).toContain('text-(--ui-money-emphasis)')
    }
    const card = read(TICKET_CARD)
    expect(card).not.toMatch(/['"\s]row-start-2 justify-self-end/)
    expect(card).toContain('row-start-(--ui-ticket-options-row)')
    expect(card).toContain('col-span-(--ui-ticket-price-span)')
    expect(card).toContain('before:[display:var(--ui-ticket-notch)]')
    expect(card).toContain('after:[display:var(--ui-ticket-notch)]')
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
    // B05.3: «En tu carrito» cambia el borde del botón de contorno por el del acento.
    [
      buttonVariants({ variant: 'outline' }),
      'border-(--ui-catalog-accent-border)',
      'border-(--ui-outline-border)',
    ],
    [buttonVariants({ variant: 'default' }), 'hover:bg-success', 'hover:bg-(--ui-primary-hover)'],
    [buttonVariants({ variant: 'destructive' }), 'text-foreground', 'text-(--ui-danger-text)'],
    [buttonVariants(), 'duration-300', 'duration-(--ui-motion-feedback)'],
    ['rounded-(--ui-dialog-radius) border p-6', 'rounded-2xl', 'rounded-(--ui-dialog-radius)'],
    // B05.6: los diálogos de pago y venta y el panel de opciones piden su radio sobre el de la base.
    [
      'rounded-(--ui-dialog-radius) border p-6',
      'rounded-(--ui-task-dialog-radius)',
      'rounded-(--ui-dialog-radius)',
    ],
    ['w-[22.5rem] rounded-2xl border p-4', 'rounded-(--ui-task-dialog-radius)', 'rounded-2xl'],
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
    // B05.3 (D-298), el catálogo: el acento y las etiquetas (texto de marca) sobre la superficie
    // sutil de marca, la tarjeta y el lienzo; el número y su texto secundario sobre la boleta
    // (la tarjeta) y al pasar por encima (la superficie de selección); el borde de marca de
    // «En tu carrito» y de la boleta al pasar por encima, sobre la tarjeta.
    ['action-link', 'surface-selected', 4.5],
    ['action-link', 'surface-card', 4.5],
    ['action-link', 'surface-canvas', 4.5],
    ['text-primary', 'surface-card', 4.5],
    ['text-primary', 'surface-selected', 4.5],
    ['text-secondary', 'surface-card', 4.5],
    ['text-secondary', 'surface-selected', 4.5],
    ['action-primary', 'surface-card', 3],
    // B05.4 (D-299): el portal del comprador no añade pares. Sus tarjetas son la tarjeta (texto
    // principal y secundario, ya arriba); la sección activa y el círculo del vendedor son
    // `surface-selected` (`--ds-navigation-selected` y `--ds-brand-subtle`, token-map.ts), con el
    // texto principal encima, también arriba.
    // B05.5 (D-300): el selector de modo del dueño. El modo que se ve es texto de marca sobre la
    // selección (arriba); el otro, texto secundario sobre la tarjeta (arriba) y, al pasar por
    // encima, texto principal sobre la superficie de acento, como el menú lateral.
    ['text-primary', 'surface-muted', 4.5],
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

  // B05.3 (D-298): en oscuro, la boleta es la tarjeta al 84 % sobre el lienzo (vidrio), y el
  // contorno de foco de su botón cae encima. Esa mezcla queda entre la tarjeta y el lienzo; si el
  // color de foco es más claro (o más oscuro) que los dos, su contraste con la mezcla no baja del
  // menor de los dos, que ya cumple ≥ 3:1 arriba.
  it('el foco sobre el vidrio de la boleta: más claro o más oscuro que tarjeta y lienzo', () => {
    for (const id of BRAND_THEME_IDS) {
      for (const appearance of ['light', 'dark'] as const) {
        const values = registry.themes[id]![appearance]
        const ring = luminance(values['focus-ring']!)
        const ends = [luminance(values['surface-card']!), luminance(values['surface-canvas']!)]
        const outside = ends.every((l) => ring > l) || ends.every((l) => ring < l)
        expect(outside, `${id} ${appearance}`).toBe(true)
      }
    }
  })

  it('el botón destructivo: su texto sobre reposo, encima y pulsado ≥ 4,5:1, en claro y oscuro', () => {
    const scopes = {
      claro: block(GLOBALS, ':root', '--ds-text-on-destructive'),
      oscuro: block(
        GLOBALS,
        ".dark, :root:where([data-brand]:not([data-appearance='light']):has(.catalog-theme))",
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

// B05.6 (D-301, conformidad tipográfica): la venta y el pago piden su tipografía por rol. La clase
// `type-<uso>` solo actúa con el motor; sin él, cada pieza conserva sus clases de siempre, que
// aquí se comprueban letra por letra.
describe('tipografía de la venta y el pago por rol (B05.6, D-301)', () => {
  const E = 'src/features/payments/editor/'
  const TYPE_CONSUMERS = [
    `${E}TaskLayout.tsx`,
    `${E}TaskSuccess.tsx`,
    `${E}TransactionSummary.tsx`,
    `${E}ReviewDialog.tsx`,
    `${E}DistributionDialog.tsx`,
    `${E}TicketOptionsMenu.tsx`,
    `${E}TicketAllocationCard.tsx`,
    'src/features/tickets/components/TicketCard.tsx',
    'src/app/(protected)/seller/carritos/[requestId]/page.tsx',
  ]
  const roles = Object.keys(
    (
      JSON.parse(read('src/features/brand-theme/registry-extensions.json')) as {
        foundations: { type: { roles: Record<string, unknown> } }
      }
    ).foundations.type.roles,
  )

  // [archivo, rol, las clases de siempre, cuántas veces]
  const PIECES: [string, string, string, number][] = [
    [
      `${E}TaskLayout.tsx`,
      'task-title',
      // I-247 (D-301 punto 16): dónde partir una palabra que no cabe junto a la flecha.
      'text-[1.375rem] leading-[1.2] font-bold tracking-[-0.05625rem] wrap-break-word min-[361px]:text-[1.5625rem] md:text-[1.75rem]',
      1,
    ],
    [
      `${E}TaskLayout.tsx`,
      'task-title',
      '-ms-3 flex h-[1.2em] shrink-0 items-center text-[1.375rem] min-[361px]:text-[1.5625rem] md:text-[1.75rem]',
      1,
    ],
    [
      `${E}TaskLayout.tsx`,
      'section-title',
      'text-lg font-bold tracking-[-0.025rem] min-[768px]:text-[1.1875rem]',
      1,
    ],
    [
      `${E}TaskSuccess.tsx`,
      'task-title',
      // I-247 (D-301 punto 16) añade dónde partir una palabra que no cabe, no un tamaño.
      'text-[1.625rem] leading-tight font-bold tracking-[-0.05625rem] wrap-anywhere focus-visible:outline-none md:text-[1.875rem]',
      1,
    ],
    [
      `${E}TaskSuccess.tsx`,
      'money-figure',
      'mt-1 text-[1.3125rem] leading-[1.2] font-bold tracking-[-0.0625rem] tabular-nums min-[361px]:text-2xl md:text-[1.8125rem]',
      1,
    ],
    [`${E}TaskSuccess.tsx`, 'label', 'text-muted-foreground text-[0.8125rem]', 1],
    [
      `${E}TransactionSummary.tsx`,
      'money-total',
      'mt-1 mb-3 text-[1.5625rem] leading-[1.2] font-bold tracking-[-0.0625rem] text-(--ui-money-emphasis) tabular-nums md:text-[1.8125rem]',
      1,
    ],
    [
      `${E}TransactionSummary.tsx`,
      'money-secondary',
      'mt-0.5 mb-3 text-[1.3125rem] font-semibold tracking-[-0.03125rem] tabular-nums',
      1,
    ],
    [`${E}TransactionSummary.tsx`, 'label', 'text-muted-foreground text-[0.8125rem]', 2],
    [
      `${E}ReviewDialog.tsx`,
      'dialog-title',
      'text-[1.375rem] leading-tight font-bold tracking-[-0.03125rem]',
      1,
    ],
    [
      `${E}DistributionDialog.tsx`,
      'dialog-title',
      'text-[1.375rem] leading-tight font-bold tracking-[-0.03125rem]',
      1,
    ],
    [`${E}TicketOptionsMenu.tsx`, 'dialog-title', 'text-[1.375rem] leading-tight font-bold', 2],
    [
      `${E}TicketAllocationCard.tsx`,
      'money-secondary',
      'text-[1.0625rem] font-bold tabular-nums md:text-[1.1875rem]',
      3,
    ],
    [
      'src/features/tickets/components/TicketCard.tsx',
      'ticket-number',
      'text-[1.1875rem] leading-[1.25] font-bold tracking-[0.0125rem] tabular-nums min-[361px]:text-[1.3125rem] md:text-[1.375rem]',
      1,
    ],
    [
      'src/features/tickets/components/TicketCard.tsx',
      'ticket-price',
      'text-sm font-bold min-[361px]:text-base',
      1,
    ],
    [
      'src/app/(protected)/seller/carritos/[requestId]/page.tsx',
      'money-total',
      'mt-1 mb-3 text-[1.5625rem] font-bold text-(--ui-money-emphasis) tabular-nums md:text-[1.8125rem]',
      1,
    ],
  ]

  it('cada pieza pide su rol y conserva, sin un cambio, las clases que tenía', () => {
    for (const [file, role, legacy, times] of PIECES) {
      const source = read(file)
      expect(source.split(`type-${role} ${legacy}`).length - 1, `${file}: ${role}`).toBe(times)
    }
  })

  it('el total de la revisión: un solo rol según la línea', () => {
    const source = read(`${E}ReviewDialog.tsx`)
    expect(source).toContain("line.emphasis ? 'type-money-figure' : 'type-label'")
  })

  it('la acción principal del resumen, un `Button`, conserva su tipografía (14 px en el computador)', () => {
    const source = read(`${E}TransactionSummary.tsx`)
    // I-247 (D-301 punto 16): el texto puede partirse y el botón crecer hacia abajo, nunca
    // por debajo de los 44 px de siempre; el tamaño de letra no cambia.
    expect(source).toContain(
      "'h-auto min-h-11 px-3.5 text-[0.8125rem] font-semibold whitespace-normal md:text-sm'",
    )
    expect(source).not.toMatch(/type-[a-z-]+ h-auto min-h-11 px-3\.5/)
  })

  it('cada `type-*` usado es un rol del contrato, y ninguna cadena de clases lleva dos', () => {
    for (const file of TYPE_CONSUMERS) {
      const source = read(file)
      const used = [...source.matchAll(/\btype-([a-z][a-z-]*[a-z])\b/g)].map(([, role]) => role!)
      expect(used.length, file).toBeGreaterThan(0)
      for (const role of used) expect(roles, `${file}: type-${role}`).toContain(role)
      for (const [, classes] of source.matchAll(/["'`]([^"'`\n]*)["'`]/g)) {
        expect(
          (classes!.match(/\btype-[a-z-]+/g) ?? []).length,
          `${file}: ${classes}`,
        ).toBeLessThan(2)
      }
    }
  })
})
