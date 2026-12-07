/**
 * Brand Effects Engine (B04.2, D-295): las reglas que no se ven en una captura.
 *
 *   * Sin un color propio: todo color de `effects.css` sale de un token de la identidad.
 *   * Estático y sin estorbar: ni animaciones ni `@keyframes`; `pointer-events: none`,
 *     `aria-hidden`, nada enfocable; transiciones solo con las duraciones aprobadas.
 *   * La intensidad y el contexto salen del registro: pago (0) no lleva capas; cada
 *     identidad deja ver solo su motivo.
 *   * Apagado el motor, `BrandScene` no pinta ni un nodo.
 *   * Ningún componente de dinero ni de estado usa los efectos.
 *
 * El marcado se renderiza con `react-dom/server`, que es lo que llega antes de hidratar.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  PATTERN_BY_BRAND,
  PATTERN_PATHS,
  patternSlug,
  surfaceMask,
  SURFACE_SHAPES,
} from '@/features/brand-theme/effects/geometry'
import {
  AmbientLight,
  BrandFxLayer,
  GlowProgress,
  InteractionField,
  NeonCurve,
  OrganicPattern,
  OrganicSurface,
} from '@/features/brand-theme/effects/primitives'
import {
  generateBrandThemesCss,
  type BrandRegistry,
  type BrandRegistryExtensions,
} from '@/features/brand-theme/generate-css'
import registryExtensionsJson from '@/features/brand-theme/registry-extensions.json'
import registryJson from '@/features/brand-theme/registry.json'
import { BRAND_CONTEXTS, BRAND_THEME_IDS } from '@/features/brand-theme/themes'

const { BrandScene } = await import('@/features/brand-theme/effects/BrandScene')

const registry = registryJson as unknown as BrandRegistry
const ROOT = process.cwd()
const EFFECTS = readFileSync(
  resolve(ROOT, 'src/features/brand-theme/effects/effects.css'),
  'utf8',
).replace(/\r\n/g, '\n')
const GENERATED = generateBrandThemesCss(
  registry,
  registryExtensionsJson as unknown as BrandRegistryExtensions,
)

function withoutComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** Las declaraciones `propiedad: valor;` de un CSS, sin comentarios. */
function declarations(css: string): { property: string; value: string }[] {
  const body = withoutComments(css)
  const found: { property: string; value: string }[] = []
  for (const match of body.matchAll(/([-a-z]+)\s*:\s*([^;{}]+);/gi)) {
    found.push({ property: match[1]!.trim(), value: match[2]!.trim() })
  }
  return found
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('effects.css: sin un color propio', () => {
  it('ningún color escrito a mano, salvo el negro de las máscaras', () => {
    for (const { property, value } of declarations(EFFECTS)) {
      const literals = value.match(
        /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\(/gi,
      )
      if (!literals) continue
      expect(property, `${property}: ${value}`).toMatch(/mask-image$/)
      expect(literals.every((literal) => literal === '#000')).toBe(true)
    }
  })

  it('cada capa del neón pesa más que el trazo general (el núcleo toma su propio color)', () => {
    const css = withoutComments(EFFECTS)
    expect(css).toContain('.brand-fx-neon > svg {')
    for (const layer of ['far', 'near', 'core', 'reflection']) {
      expect(css).toContain(`.brand-fx-neon > .brand-fx-neon-${layer} {`)
      expect(css).not.toMatch(new RegExp(`(^|\\n)\\.brand-fx-neon-${layer} \\{`))
    }
    expect(css).toMatch(/\.brand-fx-neon > \.brand-fx-neon-core \{\n {2}stroke: var\(--fx-core\);/)
  })

  it('los colores que usa son tokens de la identidad', () => {
    const tokens = new Set(
      [...withoutComments(EFFECTS).matchAll(/var\((--ds-[a-z-]+)/g)].map((m) => m[1]),
    )
    const allowed = [
      /^--ds-scene-(light|ambient|core|bg)$/,
      /^--ds-palette-soft$/,
      /^--ds-effect-intensity$/,
      /^--ds-motion-duration-(fast|normal|slow)$/,
    ]
    for (const token of tokens) {
      expect(
        allowed.some((rule) => rule.test(token!)),
        token,
      ).toBe(true)
    }
  })
})

describe('effects.css: estático y sin estorbar', () => {
  it('ninguna animación', () => {
    expect(withoutComments(EFFECTS)).not.toMatch(/@keyframes|animation\s*:|animation-name/)
  })

  it('las transiciones usan solo las duraciones aprobadas (que valen 0 con movimiento reducido)', () => {
    const transitions = declarations(EFFECTS).filter(({ property }) =>
      property.startsWith('transition'),
    )
    expect(transitions.length).toBeGreaterThan(0)
    for (const { value } of transitions) {
      expect(value).toMatch(/var\(--ds-motion-duration-(fast|normal|slow)\)/)
      expect(value).not.toMatch(/\d+m?s\b/)
    }
  })

  it('la raíz no recibe toques, se contiene y multiplica por la intensidad del contexto', () => {
    const root = withoutComments(EFFECTS).match(/^\.brand-fx \{([\s\S]*?)^\}/m)?.[1] ?? ''
    expect(root).toMatch(/pointer-events: none;/)
    expect(root).toMatch(/position: absolute;/)
    expect(root).toMatch(/contain: strict;/)
    expect(root).toMatch(/opacity: var\(--ds-effect-intensity, 0\);/)
  })

  it('no existe sin motor, fuera de un contexto, al imprimir ni con colores forzados', () => {
    const css = withoutComments(EFFECTS)
    expect(css).toContain(
      ':root:not([data-brand]) .brand-fx,\n.brand-fx:not([data-context] *) {\n  display: none;',
    )
    expect(css).toMatch(
      /@media print, \(forced-colors: active\), \(prefers-contrast: more\) \{\n {2}\.brand-fx \{\n {4}display: none;/,
    )
  })
})

describe('reglas generadas desde el registro', () => {
  it('cada contexto con intensidad 0 —y solo esos— apaga las capas, también las de página', () => {
    const silent = BRAND_CONTEXTS.filter((c) => registry.foundations.effects[c] === 0)
    expect(silent).toEqual(['payment'])
    for (const context of BRAND_CONTEXTS) {
      const own = `[data-context='${context}'] .brand-fx`
      const page = `:root:has([data-context='${context}']) .brand-fx[data-fx-scope='page']`
      expect(GENERATED.includes(own)).toBe(silent.includes(context))
      expect(GENERATED.includes(page)).toBe(silent.includes(context))
    }
  })

  it('cada identidad deja ver solo su motivo, el del registro', () => {
    for (const id of BRAND_THEME_IDS) {
      const slug = patternSlug(registry.themes[id]!.pattern)
      expect(PATTERN_BY_BRAND[id]).toBe(slug)
      expect(GENERATED).toContain(
        `:root[data-brand='${id}'] .brand-fx [data-pattern]:not([data-pattern='${slug}']) {\n  display: none;\n}`,
      )
    }
  })

  it('hay geometría para los cuatro motivos y para ninguno más', () => {
    const slugs = BRAND_THEME_IDS.map((id) => patternSlug(registry.themes[id]!.pattern)).sort()
    expect(Object.keys(PATTERN_PATHS).sort()).toEqual(slugs)
    expect(() => patternSlug('Espiral')).toThrow()
  })
})

describe('marcado', () => {
  const html = (node: React.ReactElement) => renderToStaticMarkup(node)

  it('la capa es decorativa: oculta a lectores, sin nada enfocable', () => {
    const markup = html(
      <BrandFxLayer variant="tile">
        <AmbientLight />
        <InteractionField />
        <OrganicPattern />
        <NeonCurve />
        <OrganicSurface />
      </BrandFxLayer>,
    )
    expect(markup).toMatch(
      /^<div aria-hidden="true" data-brand-fx="tile" data-fx-scope="local" class="brand-fx brand-fx-tile">/,
    )
    expect(markup).not.toMatch(/<(a|button|input|select|textarea)\b|tabindex|role=/)
    expect(markup.match(/<svg/g)?.length).toBe(5)
    expect(markup.match(/focusable="false"/g)?.length).toBe(5)
  })

  it('el neón son cuatro capas de la misma curva; el patrón, los cuatro motivos', () => {
    const neon = html(<NeonCurve />)
    for (const layer of ['far', 'near', 'core', 'reflection']) {
      expect(neon).toContain(`class="brand-fx-neon-${layer}"`)
    }
    const pattern = html(<OrganicPattern lines={2} />)
    for (const slug of Object.keys(PATTERN_PATHS)) {
      expect(pattern).toContain(`data-pattern="${slug}"`)
    }
    expect(pattern.match(/<path/g)?.length).toBe(Object.keys(PATTERN_PATHS).length * 2)
  })

  it('las formas de materia son máscaras sin color', () => {
    for (const shape of Object.keys(SURFACE_SHAPES) as (keyof typeof SURFACE_SHAPES)[]) {
      const mask = decodeURIComponent(surfaceMask(shape))
      expect(mask).not.toMatch(/fill=|stroke=|#[0-9a-f]{3}/i)
    }
  })

  it('el progreso luminoso es una barra accesible y acota su valor', () => {
    const markup = html(<GlowProgress value={140} label="Recorrido" />)
    expect(markup).toContain('role="progressbar"')
    expect(markup).toContain('aria-label="Recorrido"')
    expect(markup).toContain('aria-valuenow="100"')
    expect(markup).toContain('width:100%')
    expect(html(<GlowProgress value={-3} label="x" />)).toContain('aria-valuenow="0"')
  })
})

describe('BrandScene y el motor', () => {
  it('apagado (como producción): no pinta ni un nodo', () => {
    vi.stubEnv('RIFAS_BRAND_ENGINE', '')
    expect(renderToStaticMarkup(<BrandScene variant="backdrop" />)).toBe('')
    expect(renderToStaticMarkup(<BrandScene variant="band" />)).toBe('')
  })

  it('encendido: decoración de página, detrás del contenido', () => {
    vi.stubEnv('RIFAS_BRAND_ENGINE', 'on')
    const backdrop = renderToStaticMarkup(<BrandScene variant="backdrop" />)
    expect(backdrop).toMatch(
      /data-brand-fx="backdrop" data-fx-scope="page" class="brand-fx brand-fx-backdrop -z-10"/,
    )
    expect(backdrop).toContain('data-fx-part="neon"')
    expect(backdrop).not.toContain('data-fx-part="surface"')
    const band = renderToStaticMarkup(<BrandScene variant="band" />)
    expect(band).toMatch(/data-brand-fx="band" data-fx-scope="page"/)
    expect(band).toContain('data-shape="contour"')
  })

  it('el laboratorio en producción baja a `on`: sigue pintando, sin selector', () => {
    vi.stubEnv('RIFAS_BRAND_ENGINE', 'lab')
    vi.stubEnv('VERCEL_ENV', 'production')
    expect(renderToStaticMarkup(<BrandScene variant="band" />)).toContain('data-brand-fx="band"')
  })
})

describe('dónde se usan', () => {
  function files(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const full = join(dir, name)
      return statSync(full).isDirectory() ? files(full) : /\.(tsx?|css)$/.test(name) ? [full] : []
    })
  }

  it('solo en los armazones elegidos y en la galería del laboratorio: nunca junto a dinero ni estados', () => {
    const users = files(resolve(ROOT, 'src'))
      .filter((file) => !file.includes(join('brand-theme', 'effects')))
      .filter((file) => {
        const text = readFileSync(file, 'utf8')
        return /brand-theme\/effects|brand-fx/.test(text)
      })
      .map((file) => relative(ROOT, file).replace(/\\/g, '/'))
      .sort()
    expect(users).toEqual([
      'src/app/(comprador)/comprador/(portal)/layout.tsx',
      'src/app/globals.css',
      'src/app/laboratorio/efectos/page.tsx',
      'src/components/layout/AppShell.tsx',
      'src/features/brand-theme/brand-themes.css',
      'src/features/brand-theme/generate-css.ts',
      'src/features/catalog/components/CatalogBackdrop.tsx',
    ])
  })

  // B05.2 (D-297): las rutas donde el vendedor registra dinero declaran el contexto de pago,
  // como las del cliente (B04.1): intensidad 0 y sin las capas de la página mientras se vean.
  it('las rutas de pago del vendedor, del cliente y la cuenta que lleva el dueño declaran el contexto de pago', () => {
    for (const layout of [
      'src/app/(protected)/seller/payments/new/layout.tsx',
      'src/app/(protected)/seller/carritos/[requestId]/layout.tsx',
      'src/app/(catalogo)/catalogo/[slug]/carrito/layout.tsx',
      'src/app/(comprador)/comprador/(portal)/boletas/[purchaseId]/abono/layout.tsx',
      'src/app/(comprador)/comprador/(portal)/solicitudes/[requestId]/pago/layout.tsx',
      // B05.4 (D-299): el checkout del portal, como el carrito del catálogo (Notion: «Checkout
      // y operaciones de pago», expresión baja).
      'src/app/(comprador)/comprador/(portal)/carritos/[cartId]/layout.tsx',
      // B05.5 (D-300): la cuenta de un vendedor, donde el dueño registra entregas, premios
      // pagados y cierres. La lista de cuentas sigue en el contexto operativo.
      'src/app/(protected)/owner/settlements/[sellerId]/layout.tsx',
      // B05.6 (D-301): «Mi cierre de cuentas» del vendedor y su cuenta con cada integrante,
      // donde confirma devoluciones, registra premios pagados y entregas, y anula.
      'src/app/(protected)/seller/settlement/layout.tsx',
    ]) {
      expect(readFileSync(resolve(ROOT, layout), 'utf8'), layout).toContain(
        '<SurfaceContext context="payment">{children}</SurfaceContext>',
      )
    }
  })
})
