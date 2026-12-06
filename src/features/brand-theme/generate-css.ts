/**
 * Genera `brand-themes.css` desde el registro aprobado (B04.1, D-294).
 *
 * Una sola fuente de valores: `registry.json` y, para lo que el registro aprobado no trae
 * (elevaciones y foco), sus extensiones versionadas `registry-extensions.json` (B05.2, D-297).
 * Este archivo no escribe ni un color ni una medida; recorre
 * el registro con la tabla de `token-map.ts` y escribe los selectores. La usan el script
 * `npm run design:brand-themes` (que escribe el archivo) y la prueba unitaria (que lo vuelve
 * a generar en memoria y exige que coincida), así que el CSS no se puede editar a mano sin
 * que una prueba lo note.
 */
import { patternSlug } from './effects/geometry'
import { BRAND_CONTEXTS, BRAND_THEME_IDS } from './themes'
import { ROLE_TO_PROPERTIES, type EmittedRole } from './token-map'

type ThemeValues = Record<string, string>

export type BrandRegistry = {
  version: string
  default: string
  foundations: {
    motionMs: { fast: number; normal: number; slow: number }
    effects: Record<string, number>
  }
  themes: Record<string, { name: string; pattern: string; light: ThemeValues; dark: ThemeValues }>
}

/** Lo que una elevación vale en cada apariencia. */
type ElevationValue = { light: string; dark: string; source: string }

/**
 * Extensiones versionadas del contrato (B05.2, D-297): `registry-extensions.json`. Lo que el
 * registro aprobado no trae —elevaciones y medidas del foco— y que no se escribe en otro sitio.
 */
export type BrandRegistryExtensions = {
  version: string
  extends: string
  decision: string
  foundations: {
    elevation: Record<'raised' | 'floating' | 'bar', ElevationValue>
    focus: { outlineWidth: string; outlineOffset: string; source: string }
  }
}

/** El orden en que se escriben, y el nombre de cada una: `--ds-elevation-<nombre>`. */
export const ELEVATIONS = ['raised', 'floating', 'bar'] as const

const HEADER = `/*
 * ===========================================================================
 * BRAND THEME ENGINE — ARCHIVO GENERADO (B04.1, D-294). NO SE EDITA A MANO.
 * ===========================================================================
 *
 * Fuente: src/features/brand-theme/registry.json (registro aprobado B03-T, sin cambios) y
 *         src/features/brand-theme/registry-extensions.json (extensiones versionadas, D-297).
 * Mapa:   src/features/brand-theme/token-map.ts.
 * Se regenera con \`npm run design:brand-themes\`; \`tests/unit/brand-theme.test.ts\` falla
 * si este archivo no coincide con lo que genera el registro.
 *
 * TODO SELECTOR DE COLOR EMPIEZA POR \`:root[data-brand=…]\`. Con el motor apagado
 * (\`RIFAS_BRAND_ENGINE\` sin definir, como en produccion) \`<html>\` no lleva \`data-brand\`
 * y nada de esto aplica: la aplicacion se ve exactamente como antes.
 *
 * ESPECIFICIDAD. Cada bloque pesa (0,2,0) o (0,3,0) y gana a los bloques heredados de
 * \`globals.css\` (\`:root\`, \`.dark\`, \`.catalog-theme\`, todos (0,1,0)) sin depender del
 * orden de los archivos.
 *
 * APARIENCIA. Claro en \`<html>\`. Oscuro cuando \`<html>\` lleva \`.dark\` (apariencia
 * forzada), cuando la pagina contiene el catalogo (\`:has(.catalog-theme)\`, que se ve en
 * oscuro como siempre) y dentro de cualquier \`.dark\` o \`.catalog-theme\`. Asi los paneles
 * que Radix pinta en \`body\` —dialogos, menus, popovers— reciben la misma resolucion que la
 * pagina que los abre.
 *
 * LOS ESTADOS NO ESTAN AQUI. Exito, informacion, advertencia, error y neutral son iguales en
 * las cuatro identidades y siguen en \`globals.css\`: cambiar de identidad no cambia un
 * «Pagada».
 * ===========================================================================
 */`

const STATIC_RULES = `/*
 * Fundamentos compartidos que el registro trae y el codigo no tenia: duracion del
 * movimiento funcional (B03-T §3) y la intensidad de efectos por contexto (B03-T §5). No
 * dependen de la identidad, asi que existen tambien con el motor apagado; hoy no los
 * consume nadie (B04.2 y B05).
 *
 * \`--ds-effect-intensity\` es el MAXIMO que un efecto decorativo puede usar en esa
 * superficie. Sin contexto declarado —un panel portalizado, una pagina suelta— vale 0: un
 * dialogo nunca lleva luz ni patron.
 */
:root {
__MOTION__
  --ds-effect-intensity: 0;
__FOUNDATIONS_LIGHT__
}

/*
 * Una elevacion que nombra otra variable (la flotante, con la sombra fuerte de Figma) se
 * resuelve donde se declara: por eso se repite en cada ambito oscuro.
 */
.dark,
:root:where([data-brand]:has(.catalog-theme)),
:root[data-brand] .catalog-theme {
__FOUNDATIONS_DARK__
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --ds-motion-duration-fast: 0ms;
    --ds-motion-duration-normal: 0ms;
    --ds-motion-duration-slow: 0ms;
  }
}

/* El contexto de uso: lo declara el armazon de cada superficie con \`data-context\`. */
__CONTEXTS__

/*
 * El catalogo bajo el motor. Sus capas decorativas heredadas (\`.catalog-glow\`,
 * \`.catalog-stars\`) son el violeta de D-163 escrito a mano: no siguen la identidad, asi
 * que con el motor encendido se apagan hasta que B04.2 las sustituya por la escena de cada
 * identidad. El velo y el titulo pasan a los tokens para conservar el contraste del texto
 * sobre la ilustracion. Con el motor apagado no cambia nada.
 */
:root[data-brand] body:has(.catalog-theme) {
  background-color: var(--ds-background-default);
}

:root[data-brand] :is(.catalog-glow, .catalog-stars) {
  display: none;
}

:root[data-brand] .catalog-title-accent {
  background-image: none;
  color: var(--ds-text-brand);
}

:root[data-brand] .catalog-hero-veil {
  background-image:
    linear-gradient(
      to bottom,
      color-mix(in oklab, var(--background) 88%, transparent) 0%,
      color-mix(in oklab, var(--background) 82%, transparent) 40%,
      color-mix(in oklab, var(--background) 55%, transparent) 58%,
      color-mix(in oklab, var(--background) 12%, transparent) 74%,
      transparent 100%
    ),
    linear-gradient(to top, var(--background) 2%, transparent 26%);
}

@media (min-width: 768px) {
  :root[data-brand] .catalog-hero-veil {
    background-image:
      radial-gradient(
        44rem 26rem at 50% 48%,
        color-mix(in oklab, var(--background) 94%, transparent) 0%,
        color-mix(in oklab, var(--background) 88%, transparent) 38%,
        color-mix(in oklab, var(--background) 50%, transparent) 70%,
        transparent 100%
      ),
      linear-gradient(to top, var(--background) 1%, transparent 24%),
      linear-gradient(to bottom, color-mix(in oklab, var(--background) 45%, transparent) 0%, transparent 30%);
  }
}

/*
 * La escena se exporta a Tailwind (\`bg-scene-bg\`, \`text-scene-text\`) para B04.2. La
 * paleta primitiva (\`--ds-palette-*\`) no: un componente ordinario no la pide. \`static\`
 * por lo mismo que en globals.css: sin consumidores, sin el no se emitirian.
 */
@theme static inline {
__SCENE_EXPORTS__
}`

const EFFECTS_HEADER = `/*
 * Efectos de marca (B04.2, D-295): lo que depende del registro. El resto —capas, luz,
 * patrones, materia— está en \`effects/effects.css\`, sin un color propio.
 *
 *   * Un contexto con intensidad 0 (pago) no lleva capas decorativas; y mientras esté en
 *     pantalla, tampoco las de página (\`data-fx-scope='page'\`: el fondo y las cabeceras).
 *   * El marcado de un patrón trae los cuatro motivos; cada identidad deja ver el suyo.
 */`

function declarations(values: ThemeValues, indent = '  '): string {
  const lines: string[] = []
  for (const [role, properties] of Object.entries(ROLE_TO_PROPERTIES) as [
    EmittedRole,
    readonly string[],
  ][]) {
    const value = values[role]
    if (!value) throw new Error(`El registro no trae el rol «${role}».`)
    for (const property of properties) lines.push(`${indent}${property}: ${value.toLowerCase()};`)
  }
  return lines.join('\n')
}

/**
 * Elevaciones y foco de las extensiones (B05.2, D-297). Elevacion funcional de B03-T: plana por
 * omision; una sombra para lo elevado, otra para lo que flota y otra para una barra fija abajo.
 */
function foundationDeclarations(
  extensions: BrandRegistryExtensions,
  appearance: 'light' | 'dark',
): string {
  const lines = ELEVATIONS.map((name) => {
    const value = extensions.foundations.elevation[name]?.[appearance]
    if (!value) throw new Error(`Las extensiones no traen la elevación «${name}» (${appearance}).`)
    return `  --ds-elevation-${name}: ${value};`
  })
  if (appearance === 'light') {
    // El foco no depende de la apariencia: una vez, en `:root`.
    const { outlineWidth, outlineOffset } = extensions.foundations.focus
    lines.push(
      `  /* Foco del Playground de B03-T: contorno y separacion. */`,
      `  --ds-focus-outline-width: ${outlineWidth};`,
      `  --ds-focus-outline-offset: ${outlineOffset};`,
    )
  }
  return lines.join('\n')
}

export function generateBrandThemesCss(
  registry: BrandRegistry,
  extensions: BrandRegistryExtensions,
): string {
  if (extensions.extends !== registry.version) {
    throw new Error(
      `Las extensiones ${extensions.version} amplían el registro ${extensions.extends} y el registro es ${registry.version}.`,
    )
  }
  const ids = Object.keys(registry.themes)
  const expected = [...BRAND_THEME_IDS]
  if (ids.length !== expected.length || expected.some((id) => !ids.includes(id))) {
    throw new Error(
      `El registro trae ${ids.join(', ')} y la lista permitida es ${expected.join(', ')}.`,
    )
  }

  const motion = (['fast', 'normal', 'slow'] as const)
    .map((speed) => `  --ds-motion-duration-${speed}: ${registry.foundations.motionMs[speed]}ms;`)
    .join('\n')

  const contexts = BRAND_CONTEXTS.map((context) => {
    const intensity = registry.foundations.effects[context]
    if (intensity === undefined) throw new Error(`El registro no trae el contexto «${context}».`)
    return `[data-context='${context}'] {\n  --ds-effect-intensity: ${intensity};\n}`
  }).join('\n\n')

  // B04.2 (D-295): un contexto con intensidad 0 (pago) no lleva ninguna capa decorativa, ni
  // las suyas ni las de página (fondo y cabeceras) mientras esté en pantalla.
  const silent = BRAND_CONTEXTS.filter((context) => registry.foundations.effects[context] === 0)
  const silentRule = silent.length
    ? `${silent
        .flatMap((context) => [
          `[data-context='${context}'] .brand-fx`,
          `:root:has([data-context='${context}']) .brand-fx[data-fx-scope='page']`,
        ])
        .join(',\n')} {\n  display: none;\n}`
    : ''

  const sceneExports = Object.keys(ROLE_TO_PROPERTIES)
    .filter((role) => role.startsWith('scene-'))
    .map((role) => `  --color-${role}: var(--ds-${role});`)
    .join('\n')

  const themes = expected
    .map((id) => {
      const theme = registry.themes[id]!
      const root = `:root[data-brand='${id}']`
      return [
        `/* ${id} · ${theme.name} — claro */`,
        `${root} {\n  color-scheme: light;\n${declarations(theme.light)}\n}`,
        `/* ${id} · ${theme.name} — oscuro */`,
        `${root}:is(.dark, :has(.catalog-theme)),\n${root} :is(.dark, .catalog-theme) {\n  color-scheme: dark;\n${declarations(theme.dark)}\n}`,
      ].join('\n')
    })
    .join('\n\n')

  // B04.2 (D-295): de los cuatro motivos que trae el marcado, solo el de la identidad activa.
  const patterns = expected
    .map((id) => {
      const slug = patternSlug(registry.themes[id]!.pattern)
      return `:root[data-brand='${id}'] .brand-fx [data-pattern]:not([data-pattern='${slug}']) {\n  display: none;\n}`
    })
    .join('\n')

  const effects = [EFFECTS_HEADER, silentRule, patterns].filter(Boolean).join('\n\n')

  return [
    HEADER,
    STATIC_RULES.replace('__MOTION__', () => motion)
      .replace('__FOUNDATIONS_LIGHT__', () => foundationDeclarations(extensions, 'light'))
      .replace('__FOUNDATIONS_DARK__', () => foundationDeclarations(extensions, 'dark'))
      .replace('__CONTEXTS__', () => contexts)
      .replace('__SCENE_EXPORTS__', () => sceneExports),
    themes,
    effects,
  ]
    .join('\n\n')
    .concat('\n')
}
