import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import {
  ELEVATIONS,
  GLASS,
  TYPE_STEPS,
  generateBrandThemesCss,
  typeScale,
  type BrandRegistry,
  type BrandRegistryExtensions,
} from '@/features/brand-theme/generate-css'
import registryExtensionsJson from '@/features/brand-theme/registry-extensions.json'
import { brandThemeColor } from '@/features/brand-theme/theme-color'
import registryJson from '@/features/brand-theme/registry.json'
import {
  BRAND_CONTEXTS,
  BRAND_THEME_IDS,
  BRAND_THEMES,
  DEFAULT_BRAND_THEME,
  brandRootAttributes,
  parseBrandEngineMode,
  parseBrandLabCookie,
  parseBrandTheme,
  resolveBrandRootState,
  serializeBrandLabCookie,
} from '@/features/brand-theme/themes'
import {
  ROLE_TO_PROPERTIES,
  ROLES_NOT_EMITTED,
  statusRoleToProperty,
} from '@/features/brand-theme/token-map'
import { TICKET_PAYMENT_STATUS_TONES } from '@/lib/constants'

/**
 * Brand Theme Engine (B04.1, D-294).
 *
 * Fija lo que no se puede romper sin que nadie lo vea en una pantalla:
 *
 *   1. la lista permitida y el repuesto 03C ante un valor ausente o desconocido;
 *   2. que el motor nace apagado y que el laboratorio no existe en producción;
 *   3. que el CSS generado es exactamente lo que da el registro aprobado;
 *   4. que con el motor apagado no aplica ni un color (todo va bajo `[data-brand]`);
 *   5. que los estados —y con ellos «Pagada», «Abonada», «Sin pagar»— son los mismos en
 *      las cuatro identidades;
 *   6. que los fundamentos del registro coinciden con los vigentes;
 *   7. el contraste de los pares que usa el producto, en las ocho combinaciones.
 */

const registry = registryJson as unknown as BrandRegistry & {
  themes: Record<string, { lightChecks: Check[]; darkChecks: Check[] }>
  foundations: BrandRegistry['foundations'] & {
    space: number[]
    radius: Record<string, number>
    touchTarget: number
  }
}
type Check = { fg: string; bg: string; ratio: number; minimum: number; passed: boolean }
const extensions = registryExtensionsJson as unknown as BrandRegistryExtensions

const ROOT = process.cwd()
const GLOBALS = readFileSync(resolve(ROOT, 'src/app/globals.css'), 'utf8').replace(/\r\n/g, '\n')
const GENERATED = readFileSync(
  resolve(ROOT, 'src/features/brand-theme/brand-themes.css'),
  'utf8',
).replace(/\r\n/g, '\n')

/** El CSS sin comentarios, para leer solo selectores y declaraciones. */
function withoutComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

// --- contraste WCAG 2.x, sin redondear antes de comparar (B03-T §6) ---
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

const COMBINATIONS = BRAND_THEME_IDS.flatMap((id) =>
  (['light', 'dark'] as const).map((appearance) => ({
    id,
    appearance,
    values: registry.themes[id]![appearance],
  })),
)

describe('identidad: lista permitida y repuesto', () => {
  it('cada identidad válida se respeta, con o sin mayúsculas y espacios', () => {
    for (const id of BRAND_THEME_IDS) {
      expect(parseBrandTheme(id)).toEqual({ id, fellBack: false })
      expect(parseBrandTheme(` ${id.toLowerCase()} `)).toEqual({ id, fellBack: false })
    }
  })

  it('ausente → 03C sin aviso; desconocida → 03C con aviso', () => {
    expect(DEFAULT_BRAND_THEME).toBe('03C')
    expect(parseBrandTheme(undefined)).toEqual({ id: '03C', fellBack: false })
    expect(parseBrandTheme('')).toEqual({ id: '03C', fellBack: false })
    for (const bad of ['02C', 'legacy', '03c; color: red', '<script>', '03C.dark']) {
      expect(parseBrandTheme(bad)).toEqual({ id: '03C', fellBack: true })
    }
  })

  it('la lista coincide con el registro: identidades, nombres, motivos y principal', () => {
    expect(Object.keys(registry.themes).sort()).toEqual([...BRAND_THEME_IDS].sort())
    expect(registry.default).toBe(DEFAULT_BRAND_THEME)
    for (const id of BRAND_THEME_IDS) {
      expect(BRAND_THEMES[id].name).toBe(registry.themes[id]!.name)
      expect(BRAND_THEMES[id].pattern).toBe(registry.themes[id]!.pattern)
    }
  })
})

describe('interruptor del motor y laboratorio', () => {
  it('apagado salvo `on` o `lab` explícitos', () => {
    for (const value of [undefined, null, '', 'off', 'true', '1', 'yes', '03C']) {
      expect(parseBrandEngineMode(value, undefined), String(value)).toBe('off')
    }
    expect(parseBrandEngineMode(' ON ', undefined)).toBe('on')
    expect(parseBrandEngineMode('on', 'production')).toBe('on')
    expect(parseBrandEngineMode('lab', undefined)).toBe('lab')
    expect(parseBrandEngineMode('lab', 'preview')).toBe('lab')
  })

  it('el laboratorio nunca existe en el despliegue de producción', () => {
    expect(parseBrandEngineMode('lab', 'production')).toBe('on')
    const state = resolveBrandRootState({
      engine: 'lab',
      theme: '02A',
      deployment: 'production',
      labCookie: '02B.dark',
    })
    expect(state).toMatchObject({ mode: 'on', brand: '02A', appearance: null })
  })

  it('motor apagado: <html> sin atributos, aunque haya cookie', () => {
    const state = resolveBrandRootState({
      engine: undefined,
      theme: '02A',
      deployment: undefined,
      labCookie: '02B.dark',
    })
    expect(state).toEqual({ mode: 'off' })
    expect(brandRootAttributes(state)).toEqual({})
  })

  it('motor encendido sin identidad → 03C; la cookie solo cuenta en el laboratorio', () => {
    expect(
      resolveBrandRootState({
        engine: 'on',
        theme: undefined,
        deployment: undefined,
        labCookie: '02B.',
      }),
    ).toMatchObject({ mode: 'on', brand: '03C', fellBack: false })
    expect(
      resolveBrandRootState({
        engine: 'lab',
        theme: 'zzz',
        deployment: undefined,
        labCookie: '02B.dark',
      }),
    ).toEqual({
      mode: 'lab',
      brand: '02B',
      appearance: 'dark',
      configuredBrand: '03C',
      fellBack: true,
    })
  })

  it('la cookie se valida contra las listas y nunca se refleja', () => {
    expect(parseBrandLabCookie('03a.light')).toEqual({ brand: '03A', appearance: 'light' })
    expect(parseBrandLabCookie('.dark')).toEqual({ brand: null, appearance: 'dark' })
    expect(parseBrandLabCookie('02B.')).toEqual({ brand: '02B', appearance: null })
    for (const bad of ['', 'x.y', '"><svg>.dark;', '02C.sepia', undefined]) {
      const parsed = parseBrandLabCookie(bad)
      expect([null, ...BRAND_THEME_IDS]).toContain(parsed.brand)
      expect([null, 'light', 'dark']).toContain(parsed.appearance)
    }
    expect(parseBrandLabCookie('"><svg>.dark;')).toEqual({ brand: null, appearance: null })
    expect(serializeBrandLabCookie({ brand: '02A', appearance: null })).toBe('02A.')
  })

  it('oscuro forzado = `data-appearance` y la clase `dark` de siempre', () => {
    const dark = resolveBrandRootState({
      engine: 'lab',
      theme: '03C',
      deployment: undefined,
      labCookie: '03A.dark',
    })
    expect(brandRootAttributes(dark)).toEqual({
      'data-brand': '03A',
      'data-appearance': 'dark',
      className: 'dark',
    })
    const auto = resolveBrandRootState({ engine: 'on', theme: '02A', deployment: undefined })
    expect(brandRootAttributes(auto)).toEqual({ 'data-brand': '02A' })
  })
})

// B05.3 (D-298, I-242): la barra del sistema continúa la pantalla que se pinta.
describe('theme-color con el motor', () => {
  it('sin motor no da color: se queda THEME_COLOR, el de siempre', () => {
    const off = resolveBrandRootState({ engine: undefined, theme: '02A', deployment: undefined })
    expect(brandThemeColor(off, 'catalog')).toBeNull()
    expect(brandThemeColor(off, 'app')).toBeNull()
  })

  it('con el motor: el lienzo del registro, oscuro en el catálogo y claro en los portales', () => {
    for (const id of BRAND_THEME_IDS) {
      const on = resolveBrandRootState({ engine: 'on', theme: id, deployment: undefined })
      const { light, dark } = registry.themes[id]!
      expect(brandThemeColor(on, 'catalog')).toBe(dark['surface-canvas']!.toLowerCase())
      expect(brandThemeColor(on, 'app')).toBe(light['surface-canvas']!.toLowerCase())
    }
  })

  it('la apariencia que pide el laboratorio manda, también en el catálogo', () => {
    for (const appearance of ['light', 'dark'] as const) {
      const lab = resolveBrandRootState({
        engine: 'lab',
        theme: undefined,
        deployment: undefined,
        labCookie: `02B.${appearance}`,
      })
      const canvas = registry.themes['02B']![appearance]['surface-canvas']!.toLowerCase()
      expect(brandThemeColor(lab, 'catalog')).toBe(canvas)
      expect(brandThemeColor(lab, 'app')).toBe(canvas)
    }
  })
})

// B05.6 (D-301, I-242 punto 3): la raíz y el manifiesto, con la misma resolución.
describe('theme-color de la raíz y color del manifiesto', () => {
  const ENV = ['RIFAS_BRAND_ENGINE', 'RIFAS_BRAND_THEME', 'VERCEL_ENV'] as const
  const saved = Object.fromEntries(ENV.map((k) => [k, process.env[k]]))
  const setEnv = (values: Partial<Record<(typeof ENV)[number], string>>) => {
    for (const key of ENV) {
      if (values[key] === undefined) delete process.env[key]
      else process.env[key] = values[key]
    }
  }
  afterEach(() => setEnv(saved as Record<string, string>))

  it('sin motor el manifiesto no recibe color: se queda THEME_COLOR (#ffffff)', async () => {
    const { brandManifestColor } = await import('@/features/brand-theme/resolve')
    setEnv({ RIFAS_BRAND_THEME: '02A' })
    expect(brandManifestColor()).toBeNull()
    const manifest = (await import('@/app/manifest')).default()
    expect([manifest.theme_color, manifest.background_color]).toEqual(['#ffffff', '#ffffff'])
  })

  it('con el motor, el lienzo claro de la identidad configurada; con `lab`, la misma (sin cookie)', async () => {
    const { brandManifestColor } = await import('@/features/brand-theme/resolve')
    for (const id of BRAND_THEME_IDS) {
      const canvas = registry.themes[id]!.light['surface-canvas']!.toLowerCase()
      for (const engine of ['on', 'lab']) {
        setEnv({ RIFAS_BRAND_ENGINE: engine, RIFAS_BRAND_THEME: id })
        expect(brandManifestColor(), `${engine} ${id}`).toBe(canvas)
        const manifest = (await import('@/app/manifest')).default()
        expect([manifest.theme_color, manifest.background_color], `${engine} ${id}`).toEqual([
          canvas,
          canvas,
        ])
      }
    }
    // Identidad desconocida: la principal (03C), como el resto del motor.
    setEnv({ RIFAS_BRAND_ENGINE: 'on', RIFAS_BRAND_THEME: 'zz' })
    expect(brandManifestColor()).toBe(
      registry.themes['03C']!.light['surface-canvas']!.toLowerCase(),
    )
  })

  it('la raíz reutiliza brandViewport("app") sobre el blanco de siempre; el manifiesto no lee cookies', () => {
    const layout = readFileSync(resolve(ROOT, 'src/app/layout.tsx'), 'utf8')
    expect(layout).toContain('export async function generateViewport(): Promise<Viewport>')
    expect(layout).toContain('themeColor: THEME_COLOR,')
    expect(layout).toContain("...(await brandViewport('app')),")
    expect(layout).not.toContain('export const viewport')
    const manifest = readFileSync(resolve(ROOT, 'src/app/manifest.ts'), 'utf8')
    expect(manifest).toContain('const color = brandManifestColor() ?? THEME_COLOR')
    expect(manifest).not.toMatch(/cookies\(|resolveBrandRoot\(/)
  })
})

describe('CSS generado desde el registro', () => {
  it('el archivo es exactamente lo que genera el registro (corre `npm run design:brand-themes`)', () => {
    expect(GENERATED).toBe(generateBrandThemesCss(registry, extensions))
  })

  // B05.2 (D-297): las extensiones versionadas son la única fuente de elevaciones y foco.
  it('las extensiones amplían ESTE registro, que sigue idéntico al entregable aprobado', () => {
    expect(extensions.extends).toBe(registry.version)
    // B05.3 (D-298) añade el vidrio; B05.4 (D-299), el velo de la portada, y B05.6 (D-301), la
    // tipografía de uso. Las versiones anteriores quedan anotadas en la historia.
    expect(extensions.version).toBe('B05.6-X.4')
    expect(extensions.decision).toBe('D-301')
    expect(extensions.history?.map((entry) => `${entry.version} ${entry.decision}`)).toEqual([
      'B05.2-X.1 D-297',
      'B05.3-X.2 D-298',
      'B05.4-X.3 D-299',
      'B05.6-X.4 D-301',
    ])
    // Huella del registro tal como se aprobó (`Rifas_B03_T_Tokens.json`, B03-T.1; comprobada
    // contra el entregable en B05.2). Si cambia, es un registro nuevo: se aprueba y se anota.
    const approved = createHash('sha256').update(JSON.stringify(registryJson)).digest('hex')
    expect(approved).toBe('f8bcffaba1e064d4fcfaa5f72b02331e617f18e91d224e2debee923eba961bb7')
  })

  // B05.4 (D-299): el velo de la portada del catálogo pasa a las extensiones, por apariencia.
  // B05.6 (I-249): la franja inferior del velo pasa a ser una máscara con las mismas paradas.
  it('el velo de la portada: la oscura es el de B04.1–B05.3, su pie es una máscara y la clara va aparte', () => {
    const flat = (css: string) => css.replace(/\s+/g, ' ').trim()
    // El velo que el generador escribía hasta B05.3 (`9ba886a`), con sus porcentajes a mano, sin
    // la franja `to top` del pie: desde I-249 la hace la máscara de abajo, con sus mismas paradas.
    const before = {
      phone:
        flat(`linear-gradient( to bottom, color-mix(in oklab, var(--background) 88%, transparent) 0%,
        color-mix(in oklab, var(--background) 82%, transparent) 40%,
        color-mix(in oklab, var(--background) 55%, transparent) 58%,
        color-mix(in oklab, var(--background) 12%, transparent) 74%, transparent 100% )`),
      desktop: flat(`radial-gradient( 44rem 26rem at 50% 48%,
        color-mix(in oklab, var(--background) 94%, transparent) 0%,
        color-mix(in oklab, var(--background) 88%, transparent) 38%,
        color-mix(in oklab, var(--background) 50%, transparent) 70%, transparent 100% ),
        linear-gradient(to bottom, color-mix(in oklab, var(--background) 45%, transparent) 0%, transparent 30%)`),
    }
    // La franja de B04.1–B05.3 cubría el pie con el lienzo de 2 % a 26 % (1 % a 24 % en
    // escritorio); la máscara deja ver la foto en las mismas paradas, al revés: sobre el fondo
    // liso es la misma mezcla y no tapa la escena (la órbita sigue sin corte).
    const masks = [
      ...flat(GENERATED).matchAll(
        /:root\[data-brand\] :has\(> \.catalog-hero-veil\) \{ ([^}]*)\}/g,
      ),
    ]
    expect(masks.map(([, body]) => body!.trim())).toEqual([
      '-webkit-mask-image: linear-gradient(to top, transparent 2%, black 26%); mask-image: linear-gradient(to top, transparent 2%, black 26%);',
      '-webkit-mask-image: linear-gradient(to top, transparent 1%, black 24%); mask-image: linear-gradient(to top, transparent 1%, black 24%);',
    ])
    expect(GENERATED).not.toContain('linear-gradient(to top, var(--background)')
    const css = flat(GENERATED)
    const image = (from: number) =>
      css
        .slice(css.indexOf('background-image:', from) + 17)
        .split(';')[0]!
        .trim()
    const phoneAt = css.indexOf(':root[data-brand] .catalog-hero-veil {')
    const desktopAt = css.indexOf(':root[data-brand] .catalog-hero-veil {', phoneAt + 1)
    expect(phoneAt).toBeGreaterThan(-1)
    expect(desktopAt).toBeGreaterThan(phoneAt)
    const fill = (rule: string, values: Record<string, string>) =>
      rule.replace(/var\(--hero-veil-([a-z-]+)\)/g, (_, name: string) => values[name]!)
    const { dark, light } = extensions.foundations.heroVeil
    // La forma no escribe ningún porcentaje del velo: los toma de las variables.
    expect(image(phoneAt)).toContain('var(--hero-veil-fade)')
    expect(image(desktopAt)).toContain('var(--hero-veil-focus) at 50% 48%')
    expect(fill(image(phoneAt), dark)).toBe(before.phone)
    expect(fill(image(desktopAt), dark)).toBe(before.desktop)
    // Cada apariencia, una vez y con todas sus paradas: la oscura en la regla del velo; la clara,
    // solo bajo `data-appearance='light'`.
    const darkRule = css.slice(phoneAt, css.indexOf('}', phoneAt))
    const lightAt = css.indexOf(":root[data-brand][data-appearance='light'] .catalog-hero-veil {")
    const lightRule = css.slice(lightAt, css.indexOf('}', lightAt))
    expect(lightAt).toBeGreaterThan(-1)
    expect(Object.keys(light).sort()).toEqual(Object.keys(dark).sort())
    for (const [name, value] of Object.entries(dark))
      expect(darkRule).toContain(`--hero-veil-${name}: ${value};`)
    for (const [name, value] of Object.entries(light))
      expect(lightRule).toContain(`--hero-veil-${name}: ${value};`)
    expect(lightRule).not.toContain('background-image')
    expect(css.match(/--hero-veil-top:/g)).toHaveLength(2)
  })

  it('cada elevación y el foco se escriben una vez por apariencia, con el valor de las extensiones', () => {
    const rootStart = GENERATED.indexOf(':root {')
    const rootBlock = GENERATED.slice(rootStart, GENERATED.indexOf('}', rootStart))
    const darkStart = GENERATED.search(
      /\.dark,\s+:root:where\(\[data-brand\]:not\(\[data-appearance='light'\]\):has\(\.catalog-theme\)\)/,
    )
    expect(darkStart).toBeGreaterThan(rootStart)
    const darkBlock = GENERATED.slice(darkStart, GENERATED.indexOf('}', darkStart))
    for (const name of ELEVATIONS) {
      const { light, dark } = extensions.foundations.elevation[name]
      expect(rootBlock).toContain(`--ds-elevation-${name}: ${light};`)
      expect(darkBlock).toContain(`--ds-elevation-${name}: ${dark};`)
      expect(GENERATED.match(new RegExp(`--ds-elevation-${name}:`, 'g'))).toHaveLength(2)
    }
    expect(rootBlock).toContain('--ds-focus-outline-width: 3px;')
    expect(rootBlock).toContain('--ds-focus-outline-offset: 3px;')
    // La tarjeta elevada conserva el valor aprobado en B03-T (antes escrito en el generador).
    expect(extensions.foundations.elevation.raised).toMatchObject({
      light: '0 3px 12px rgb(0 0 0 / 0.05)',
      dark: '0 4px 18px rgb(0 0 0 / 0.27)',
    })
  })

  // B05.3 (D-298): el vidrio del catálogo, en claro, en oscuro y opaco cuando el sistema lo pide.
  it('el vidrio se escribe una vez por apariencia y otra, opaco, para más contraste', () => {
    const rootStart = GENERATED.indexOf(':root {')
    const rootBlock = GENERATED.slice(rootStart, GENERATED.indexOf('}', rootStart))
    const darkStart = GENERATED.search(/\.dark,\s+:root:where\(/)
    const darkBlock = GENERATED.slice(darkStart, GENERATED.indexOf('}', darkStart))
    const mediaStart = GENERATED.indexOf(
      '@media (prefers-contrast: more), (prefers-reduced-transparency: reduce) {',
    )
    expect(mediaStart).toBeGreaterThan(darkStart)
    const mediaBlock = GENERATED.slice(mediaStart, GENERATED.indexOf('}', mediaStart))
    for (const name of GLASS) {
      const { light, dark, contrast } = extensions.foundations.glass[name]
      expect(rootBlock).toContain(`--ds-glass-${name}: ${light};`)
      expect(darkBlock).toContain(`--ds-glass-${name}: ${dark};`)
      expect(mediaBlock).toContain(`--ds-glass-${name}: ${contrast};`)
      expect(GENERATED.match(new RegExp(`--ds-glass-${name}:`, 'g'))).toHaveLength(3)
      // Nombra roles de la identidad: ni un color escrito a mano.
      for (const value of [light, dark, contrast]) expect(value).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    }
    // El opaco declara los mismos ámbitos que el oscuro, más la raíz.
    expect(mediaBlock).toContain(
      ":root[data-brand]:not([data-appearance='light']) .catalog-theme {",
    )
  })

  // B05.3 (D-298): el catálogo es oscuro por omisión y claro solo si la raíz lo pide.
  it('el catálogo deja de ser oscuro solo cuando la raíz pide la apariencia clara', () => {
    for (const id of BRAND_THEME_IDS) {
      const root = `:root[data-brand='${id}']`
      expect(GENERATED).toContain(
        [
          `${root}:is(.dark, :not([data-appearance='light']):has(.catalog-theme)),`,
          `${root} .dark,`,
          `${root}:not([data-appearance='light']) .catalog-theme {`,
        ].join('\n'),
      )
    }
    // En globals.css ningún bloque `.catalog-theme` aplica con la apariencia clara pedida.
    expect(GLOBALS).not.toMatch(/^\.catalog-theme \{/m)
    expect(
      GLOBALS.match(/^\.catalog-theme:where\(:not\(\[data-appearance='light'\] \*\)\) \{/gm),
    ).toHaveLength(3)
  })

  it('unas extensiones de otro registro no se aceptan', () => {
    expect(() => generateBrandThemesCss(registry, { ...extensions, extends: 'B03-T.0' })).toThrow(
      /amplían el registro B03-T.0/,
    )
  })

  it('cada rol del registro se emite o está excluido con su razón, y ninguno sobra', () => {
    for (const { values } of COMBINATIONS) {
      const roles = Object.keys(values).sort()
      const known = [...Object.keys(ROLE_TO_PROPERTIES), ...Object.keys(ROLES_NOT_EMITTED)].sort()
      expect(roles).toEqual(known)
    }
  })

  it('con el motor apagado no aplica ni un color: todo bloque con un color va bajo [data-brand]', () => {
    const blocks = [...withoutComments(GENERATED).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    const colored = blocks.filter(([, , body]) => /#[0-9a-f]{3,8}\b/i.test(body ?? ''))
    expect(colored.length).toBe(BRAND_THEME_IDS.length * 2)
    for (const [, selector] of colored) {
      // La lista de selectores se separa con «,» y salto de línea; las comas de `:is()` no.
      for (const part of (selector ?? '').split(/,\s*\n/)) {
        expect(part.trim()).toMatch(/^:root\[data-brand='(03C|02A|02B|03A)'\]/)
      }
    }
  })

  it('globals.css solo cambia los bloques oscuros, y solo para la raíz con motor y catálogo', () => {
    expect(GLOBALS).toContain(`@import '../features/brand-theme/brand-themes.css';`)
    const extension = `.dark,\n:root:where([data-brand]:not([data-appearance='light']):has(.catalog-theme)) {`
    expect(GLOBALS.split(extension).length - 1).toBe(3)
    // B05.1 (D-296): la cuarta es la variante `dark:`, que aplica donde el motor pinta oscuro
    // (también en la página del catálogo). Sin motor no hay `data-brand` y no cambia nada.
    // B05.3 (D-298): salvo que la raíz pida la apariencia clara.
    const variant =
      "@custom-variant dark (&:is(.dark *, :root[data-brand]:not([data-appearance='light']):has(.catalog-theme) *));"
    expect(GLOBALS).toContain(variant)
    expect(withoutComments(GLOBALS).match(/\[data-brand/g)?.length).toBe(4)
  })

  it('cada contexto tiene su intensidad máxima de efectos, la del registro', () => {
    for (const context of BRAND_CONTEXTS) {
      expect(GENERATED).toContain(
        `[data-context='${context}'] {\n  --ds-effect-intensity: ${registry.foundations.effects[context]};\n}`,
      )
    }
    expect(registry.foundations.effects.payment).toBe(0)
  })
})

describe('los estados no cambian con la identidad', () => {
  /** Las tres apariciones de cada `--ds-status-*`: `:root`, `.dark` y `.catalog-theme`. */
  function legacyValues(property: string): string[] {
    const pattern = new RegExp(`^\\s*${property.replace(/-/g, '\\-')}:\\s*(#[0-9a-f]+);`, 'gim')
    return [...GLOBALS.matchAll(pattern)].map((match) => match[1]!.toLowerCase())
  }

  it('cada rol de estado del registro, en las cuatro identidades, es el de globals.css', () => {
    for (const role of Object.keys(ROLES_NOT_EMITTED)) {
      const [light, dark] = legacyValues(statusRoleToProperty(role))
      expect(light, role).toBeDefined()
      for (const id of BRAND_THEME_IDS) {
        expect(registry.themes[id]!.light[role]!.toLowerCase(), `${id} claro ${role}`).toBe(light)
        expect(registry.themes[id]!.dark[role]!.toLowerCase(), `${id} oscuro ${role}`).toBe(dark)
      }
    }
  })

  it('los estados de pago siguen siendo neutral, info y éxito (B03-T §2.3)', () => {
    expect(TICKET_PAYMENT_STATUS_TONES).toEqual({
      unpaid: 'neutral',
      partial: 'info',
      paid: 'success',
    })
  })

  it('la acción de marca no es el color de un estado ni de un dato de pago', () => {
    const paymentColors = [
      ...['success', 'info', 'neutral'].flatMap((tone) =>
        ['surface', 'text', 'border'].flatMap((part) =>
          legacyValues(`--ds-status-${tone}-${part}`),
        ),
      ),
      ...['paid', 'partial', 'pending', 'unpaid'].flatMap((data) =>
        legacyValues(`--ds-data-${data}`),
      ),
    ]
    for (const { id, appearance, values } of COMBINATIONS) {
      for (const role of ['action-primary', 'action-link', 'surface-selected'] as const) {
        expect(paymentColors, `${id} ${appearance} ${role}`).not.toContain(
          values[role]!.toLowerCase(),
        )
      }
    }
  })
})

describe('fundamentos: el registro coincide con lo vigente', () => {
  const token = (name: string) =>
    GLOBALS.match(new RegExp(`--ds-${name}:\\s*([^;]+);`))?.[1]?.trim()

  it('radios', () => {
    for (const [name, px] of Object.entries(registry.foundations.radius)) {
      expect(token(`radius-${name}`), name).toBe(`${px}px`)
    }
  })

  it('espacios: cada paso del registro existe en la escala vigente', () => {
    const existing = [...GLOBALS.matchAll(/--ds-spacing-\d+:\s*(\d+)px;/g)].map((m) => Number(m[1]))
    for (const px of registry.foundations.space) expect(existing).toContain(px)
  })

  it('objetivo táctil de 44 px', () => {
    expect(token('size-control-touch')).toBe(`${registry.foundations.touchTarget}px`)
  })

  it('movimiento funcional: 120 · 180 · 240 ms, y cero con movimiento reducido', () => {
    expect(GENERATED).toContain('--ds-motion-duration-fast: 120ms;')
    expect(GENERATED).toContain('--ds-motion-duration-normal: 180ms;')
    expect(GENERATED).toContain('--ds-motion-duration-slow: 240ms;')
    expect(GENERATED).toMatch(
      /prefers-reduced-motion: reduce\)[^@]*--ds-motion-duration-slow: 0ms;/,
    )
  })
})

describe('contraste en las ocho combinaciones', () => {
  it('los 29 pares del registro, recalculados: cumplen y coinciden con lo que dice el registro', () => {
    let total = 0
    for (const { id, appearance, values } of COMBINATIONS) {
      const checks = registry.themes[id]![appearance === 'light' ? 'lightChecks' : 'darkChecks']
      for (const check of checks) {
        const ratio = contrast(values[check.fg]!, values[check.bg]!)
        expect(ratio, `${id} ${appearance} ${check.fg}/${check.bg}`).toBeGreaterThanOrEqual(
          check.minimum,
        )
        expect(Math.abs(ratio - check.ratio)).toBeLessThan(0.01)
        total++
      }
    }
    expect(total).toBe(232)
  })

  /**
   * Pares que el producto usa por el mapa y el registro no medía: el monto destacado
   * (`text-brand-default` es la acción usada como texto), el enlace sobre el fondo de la
   * página (el título del catálogo) y el texto sobre la superficie pulsada.
   */
  const PRODUCT_PAIRS: [fg: string, bg: string, minimum: number][] = [
    ['action-primary', 'surface-card', 4.5],
    ['action-link', 'surface-canvas', 4.5],
    ['text-primary', 'border-subtle', 4.5],
    ['text-secondary', 'surface-selected', 4.5],
    ['action-link', 'surface-card', 4.5],
    ['border-control', 'surface-canvas', 3],
  ]

  it.each(PRODUCT_PAIRS)('%s sobre %s ≥ %s:1 en cada identidad y apariencia', (fg, bg, minimum) => {
    for (const { id, appearance, values } of COMBINATIONS) {
      expect(contrast(values[fg]!, values[bg]!), `${id} ${appearance}`).toBeGreaterThanOrEqual(
        minimum,
      )
    }
  })
})

// B05.6 (D-301): la tipografía de la venta y el pago. La escala es la de B03-T sin un cambio; las
// extensiones traen el espaciado, el número de boleta del Playground, las variantes compactas
// medidas y los roles de uso, y solo actúan con el motor.
describe('tipografía de uso (B05.6, D-301)', () => {
  const type = extensions.foundations.type
  const scale = typeScale(registry, extensions)
  const steps = TYPE_STEPS.map((step) => step.key)

  it('los roles de B03-T salen con su tamaño, interlineado y peso, sin un cambio', () => {
    for (const [name, [size, lineHeight, weight]] of Object.entries(registry.foundations.type)) {
      expect(scale[name], name).toMatchObject({ size, lineHeight, weight })
    }
    expect(registry.foundations.type['heading-h1']).toEqual([32, 38, 700])
    expect(registry.foundations.type['heading-h2']).toEqual([24, 30, 650])
    expect(registry.foundations.type.metric).toEqual([32, 38, 700])
  })

  it('cada variante compacta es más pequeña que su rol y conserva su peso y su espaciado', () => {
    expect(Object.keys(type.compact).sort()).toEqual([
      'caption-compact',
      'heading-h1-compact',
      'heading-h3-compact',
      'metric-compact',
      'metric-compact-narrow',
      'ticketnum-compact',
    ])
    for (const [name, variant] of Object.entries(type.compact)) {
      const base = scale[variant.of]!
      expect(variant.type[0], name).toBeLessThan(base.size)
      expect(variant.type[2], name).toBe(base.weight)
      expect(variant.tracking, name).toBe(base.tracking)
      expect(variant.use.length, name).toBeGreaterThan(20)
      // La medición que la justifica, a 320 px como mínimo.
      expect(variant.measured, name).toMatch(/320/)
    }
  })

  it('cada rol de uso: su uso escrito, solo los escalones 361 y 768, y nunca encoge al ensancharse', () => {
    for (const [role, value] of Object.entries(type.roles)) {
      expect(value.use.length, role).toBeGreaterThan(20)
      expect(value.base, role).toBeDefined()
      const keys = Object.keys(value).filter((key) => !['use', 'tabular'].includes(key))
      expect(
        keys.every((key) => (steps as readonly string[]).includes(key)),
        role,
      ).toBe(true)
      let last = 0
      for (const step of steps) {
        const name = value[step]
        if (!name) continue
        expect(scale[name], `${role} ${step}`).toBeDefined()
        expect(scale[name]!.size, `${role} ${step}`).toBeGreaterThanOrEqual(last)
        last = scale[name]!.size
      }
    }
  })

  it('las cifras de dinero y los números de boleta van en cifras tabulares', () => {
    const tabular = Object.entries(type.roles)
      .filter(([, value]) => value.tabular)
      .map(([role]) => role)
      .sort()
    expect(tabular).toEqual([
      'money-figure',
      'money-secondary',
      'money-total',
      'ticket-number',
      'ticket-price',
    ])
  })

  it('el CSS: variables en rem y cada clase `type-*` solo con el motor', () => {
    const css = withoutComments(GENERATED)
    const sizes = [...css.matchAll(/--ds-type-[a-z-]+-(?:size|line-height): ([^;]+);/g)]
    expect(sizes.length).toBeGreaterThan(0)
    for (const [, value] of sizes) expect(value).toMatch(/^\d+(\.\d+)?rem$/)
    const selectors = [...css.matchAll(/([^{}]*)\.type-([a-z-]+)\s*\{/g)].map(
      ([, before, role]) => ({
        before: before!.trim(),
        role: role!,
      }),
    )
    expect(selectors.map((s) => s.role).sort()).toEqual(Object.keys(type.roles).sort())
    for (const { before, role } of selectors) expect(before, role).toBe(':root[data-brand]')
  })

  it('las mediciones: el título de tarea, los números y la cifra en pareja crecen al ensancharse', () => {
    const at = (role: string, step: (typeof steps)[number]) => {
      const chain = steps.slice(0, steps.indexOf(step) + 1)
      const name = chain
        .map((key) => type.roles[role]![key])
        .filter(Boolean)
        .at(-1)!
      return scale[name]!.size
    }
    expect([at('task-title', 'base'), at('task-title', '768')]).toEqual([28, 32])
    expect([at('ticket-number', 'base'), at('ticket-number', '361')]).toEqual([22, 24])
    expect([at('ticket-price', 'base'), at('ticket-price', '361')]).toEqual([14, 18])
    expect([
      at('money-figure', 'base'),
      at('money-figure', '361'),
      at('money-figure', '768'),
    ]).toEqual([22, 24, 32])
    expect([at('ticket-caption', 'base'), at('ticket-caption', '361')]).toEqual([11, 12])
    expect(at('money-total', 'base')).toBe(32)
    expect(at('dialog-title', 'base')).toBe(24)
  })
})
