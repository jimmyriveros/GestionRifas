/**
 * Genera `brand-themes.css` desde el registro aprobado (B04.1, D-294).
 *
 * Una sola fuente de valores: `registry.json` y, para lo que el registro aprobado no trae
 * (elevaciones, foco, vidrio y la tipografía de uso), sus extensiones versionadas
 * `registry-extensions.json` (B05.2, D-297; B05.3, D-298; B05.6, D-301).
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
    /** B03-T: tamaño, interlineado y peso de cada rol, en px. */
    type: Record<string, TypeScale>
  }
  themes: Record<string, { name: string; pattern: string; light: ThemeValues; dark: ThemeValues }>
}

/** Lo que una elevación vale en cada apariencia. */
type ElevationValue = { light: string; dark: string; source: string }

/**
 * Una pieza del vidrio del catálogo (B05.3, D-298): su valor en cada apariencia y el opaco que
 * toma con más contraste o menos transparencia pedidos por el sistema.
 */
type GlassValue = { light: string; dark: string; contrast: string; source: string }

/** El orden en que se escriben, y el nombre de cada una: `--ds-glass-<nombre>`. */
export const GLASS = ['surface', 'field', 'border-brand'] as const

/** Tamaño, interlineado y peso de un rol tipográfico, en px (B03-T). */
export type TypeScale = [size: number, lineHeight: number, weight: number]

/**
 * Los escalones responsive de un rol de uso (B05.6, D-301): el valor de base y, si cambia, desde
 * 361 px y desde 768 px (`48rem`, el `md` de Tailwind). Son los mismos cortes que ya usaba la
 * tipografía de la venta y el pago.
 */
export const TYPE_STEPS = [
  { key: 'base', media: null },
  { key: '361', media: '(min-width: 361px)' },
  { key: '768', media: '(min-width: 48rem)' },
] as const

type TypeStep = (typeof TYPE_STEPS)[number]['key']

/**
 * La tipografía de las extensiones (B05.6, D-301): el espaciado de cada rol de B03-T, los roles
 * que el registro no trae (`scale`, del Playground), las variantes compactas y los roles de uso.
 */
export type TypeExtension = {
  source: string
  tracking: Record<string, string>
  scale: Record<
    string,
    { type: TypeScale; tracking: string; tabular?: boolean; use: string; source: string }
  >
  compact: Record<
    string,
    { type: TypeScale; tracking: string; of: string; use: string; measured: string }
  >
  roles: Record<string, { use: string; tabular?: boolean } & Partial<Record<TypeStep, string>>>
}

/**
 * El velo de la portada del catálogo (B05.4, D-299): la fuerza de cada parada y, en escritorio,
 * el tamaño de su foco, por apariencia. Se escriben como `--hero-veil-<nombre>` en el propio velo.
 */
export const HERO_VEIL = [
  'top',
  'text',
  'fade',
  'fade-at',
  'tail',
  'tail-at',
  'focus',
  'core',
  'ring',
  'ring-at',
  'edge',
  'edge-at',
  'band',
] as const

type HeroVeilValue = Record<(typeof HERO_VEIL)[number], string>

/**
 * Extensiones versionadas del contrato (B05.2, D-297; B05.3, D-298): `registry-extensions.json`.
 * Lo que el registro aprobado no trae —elevaciones, medidas del foco y vidrio— y que no se
 * escribe en otro sitio.
 */
export type BrandRegistryExtensions = {
  version: string
  extends: string
  decision: string
  history?: { version: string; decision: string; adds: string }[]
  foundations: {
    elevation: Record<'raised' | 'floating' | 'bar', ElevationValue>
    focus: { outlineWidth: string; outlineOffset: string; source: string }
    glass: Record<(typeof GLASS)[number], GlassValue>
    heroVeil: { light: HeroVeilValue; dark: HeroVeilValue; source: string }
    type: TypeExtension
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
 * ESPECIFICIDAD. Cada bloque pesa de (0,2,0) a (0,4,0) y gana a los bloques heredados de
 * \`globals.css\` (\`:root\`, \`.dark\`, \`.catalog-theme\`, todos (0,1,0)) sin depender del
 * orden de los archivos.
 *
 * APARIENCIA. Claro en \`<html>\`. Oscuro cuando \`<html>\` lleva \`.dark\` (apariencia
 * forzada), cuando la pagina contiene el catalogo (\`:has(.catalog-theme)\`, que se ve en
 * oscuro por omision) y dentro de cualquier \`.dark\` o \`.catalog-theme\`. Asi los paneles
 * que Radix pinta en \`body\` —dialogos, menus, popovers— reciben la misma resolucion que la
 * pagina que los abre. El catalogo deja de ser oscuro solo cuando la raiz pide la apariencia
 * clara (\`data-appearance="light"\`, B05.3, D-298); entonces hereda la clara de \`<html>\`.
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
 * Tipografía de uso (B05.6, D-301). Cada rol nombra un rol de B03-T, del Playground o una
 * variante compacta medida; el tamaño y el interlineado van en rem para que crezcan con el texto.
 * Las variables existen siempre, como el movimiento; quien las aplica es \`type-<uso>\`, más abajo,
 * y solo con el motor.
 */
:root {
__TYPE_BASE__
}
__TYPE_STEPS__
/*
 * \`type-<uso>\`: el rol entero —tamaño, interlineado, peso y espaciado, y las cifras tabulares si
 * es una cifra— SOLO con el motor. Sin él la clase no hace nada y cada pieza conserva su
 * tipografía de siempre. Va fuera de las capas de Tailwind, así que gana a las clases de tamaño,
 * peso, interlineado y espaciado que lleve la pieza; el color no lo toca.
 */
__TYPE_CLASSES__

/*
 * Una elevacion que nombra otra variable (la flotante, con la sombra fuerte de Figma) se
 * resuelve donde se declara: por eso se repite en cada ambito oscuro.
 */
.dark,
:root:where([data-brand]:not([data-appearance='light']):has(.catalog-theme)),
:root[data-brand]:not([data-appearance='light']) .catalog-theme {
__FOUNDATIONS_DARK__
}

/*
 * Vidrio sin transparencia (B05.3, D-298). Si el sistema pide mas contraste o menos
 * transparencia, la superficie y el campo de vidrio son opacos y el borde de marca, entero.
 * Mismos ambitos que arriba, para que cada valor se resuelva donde se declara.
 */
@media (prefers-contrast: more), (prefers-reduced-transparency: reduce) {
  :root,
  .dark,
  :root:where([data-brand]:not([data-appearance='light']):has(.catalog-theme)),
  :root[data-brand]:not([data-appearance='light']) .catalog-theme {
__GLASS_CONTRAST__
  }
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

/*
 * El velo, en tokens (B05.4, D-299): la forma es la de siempre y lo que cambia por apariencia es
 * cuánto cubre. \`--hero-veil-*\` son la fuerza de cada parada (el lienzo al N %) y, en
 * escritorio, el tamaño del foco radial. Oscura: los valores de B04.1, sin un cambio. Clara: la
 * foto del premio está compuesta para un fondo oscuro, y el lienzo claro al 88–94 % encima de
 * casi toda ella la lavaba (B05.3 §12, punto 7); el velo se concentra detrás del texto y deja la
 * foto con su color alrededor. El contraste del texto sobre la foto lo mide la E2E del
 * laboratorio. La foto no se toca.
 */
:root[data-brand] .catalog-hero-veil {
__HERO_VEIL_DARK__
  background-image:
    linear-gradient(
      to bottom,
      color-mix(in oklab, var(--background) var(--hero-veil-top), transparent) 0%,
      color-mix(in oklab, var(--background) var(--hero-veil-text), transparent) 40%,
      color-mix(in oklab, var(--background) var(--hero-veil-fade), transparent) var(--hero-veil-fade-at),
      color-mix(in oklab, var(--background) var(--hero-veil-tail), transparent) var(--hero-veil-tail-at),
      transparent 100%
    );
}

/*
 * El pie de la portada se funde con una máscara, no con el lienzo pintado encima (B05.6, I-249).
 * Sin el motor, una franja del color de fondo funde la foto con la página; con el motor, esa
 * franja tapaba también la escena del fondo, y la órbita luminosa quedaba cortada en seco en el
 * borde de la portada. La máscara, sobre la capa de la foto y su velo, desvanece la foto con las
 * mismas paradas: sobre el fondo liso se ve igual y la escena sigue sin corte. La foto, la órbita
 * y su luz no cambian. Sin el motor, la regla de siempre (\`globals.css\`).
 */
:root[data-brand] :has(> .catalog-hero-veil) {
  -webkit-mask-image: linear-gradient(to top, transparent 2%, black 26%);
  mask-image: linear-gradient(to top, transparent 2%, black 26%);
}

:root[data-brand][data-appearance='light'] .catalog-hero-veil {
__HERO_VEIL_LIGHT__
}

@media (min-width: 768px) {
  :root[data-brand] .catalog-hero-veil {
    background-image:
      radial-gradient(
        var(--hero-veil-focus) at 50% 48%,
        color-mix(in oklab, var(--background) var(--hero-veil-core), transparent) 0%,
        color-mix(in oklab, var(--background) var(--hero-veil-ring), transparent) var(--hero-veil-ring-at),
        color-mix(in oklab, var(--background) var(--hero-veil-edge), transparent) var(--hero-veil-edge-at),
        transparent 100%
      ),
      linear-gradient(to bottom, color-mix(in oklab, var(--background) var(--hero-veil-band), transparent) 0%, transparent 30%);
  }

  :root[data-brand] :has(> .catalog-hero-veil) {
    -webkit-mask-image: linear-gradient(to top, transparent 1%, black 24%);
    mask-image: linear-gradient(to top, transparent 1%, black 24%);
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
  // B05.3 (D-298): el vidrio del catálogo, que nombra roles de la identidad y se resuelve donde
  // se declara (por eso se repite en cada ámbito oscuro, como la elevación flotante).
  for (const name of GLASS) {
    const value = extensions.foundations.glass?.[name]?.[appearance]
    if (!value) throw new Error(`Las extensiones no traen el vidrio «${name}» (${appearance}).`)
    lines.push(`  --ds-glass-${name}: ${value};`)
  }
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

/** El velo de la portada en una apariencia (B05.4, D-299). */
function heroVeilDeclarations(
  extensions: BrandRegistryExtensions,
  appearance: 'light' | 'dark',
): string {
  return HERO_VEIL.map((name) => {
    const value = extensions.foundations.heroVeil?.[appearance]?.[name]
    if (!value) throw new Error(`Las extensiones no traen el velo «${name}» (${appearance}).`)
    return `  --hero-veil-${name}: ${value};`
  }).join('\n')
}

/** Un rol de la escala con su espaciado: de B03-T, del Playground o una variante compacta. */
type ResolvedType = { size: number; lineHeight: number; weight: number; tracking: string }

/**
 * La escala completa (B05.6, D-301): los roles de B03-T con el espaciado de las extensiones, los
 * del Playground y las variantes compactas. Ninguno repite el nombre de otro.
 */
export function typeScale(
  registry: BrandRegistry,
  extensions: BrandRegistryExtensions,
): Record<string, ResolvedType> {
  const { tracking, scale, compact } = extensions.foundations.type
  const out: Record<string, ResolvedType> = {}
  const add = (
    name: string,
    [size, lineHeight, weight]: TypeScale,
    spacing: string | undefined,
  ) => {
    if (out[name]) throw new Error(`El rol tipográfico «${name}» está dos veces.`)
    if (!spacing) throw new Error(`El rol tipográfico «${name}» no trae espaciado.`)
    out[name] = { size, lineHeight, weight, tracking: spacing }
  }
  for (const [name, value] of Object.entries(registry.foundations.type))
    add(name, value, tracking[name])
  for (const [name, value] of Object.entries(scale)) add(name, value.type, value.tracking)
  for (const [name, value] of Object.entries(compact)) {
    if (!out[value.of])
      throw new Error(`La variante «${name}» compacta un rol que no existe: «${value.of}».`)
    add(name, value.type, value.tracking)
  }
  return out
}

const rem = (px: number) => `${px / 16}rem`

/** Las variables de los roles de uso en un escalón (B05.6, D-301). */
function typeDeclarations(
  registry: BrandRegistry,
  extensions: BrandRegistryExtensions,
  step: TypeStep,
  indent: string,
): string {
  const scaleByName = typeScale(registry, extensions)
  const lines: string[] = []
  for (const [role, value] of Object.entries(extensions.foundations.type.roles)) {
    if (!value.base) throw new Error(`El rol de uso «${role}» no trae valor de base.`)
    const name = value[step]
    if (!name) continue
    const t = scaleByName[name]
    if (!t) throw new Error(`El rol de uso «${role}» pide «${name}», que no está en la escala.`)
    lines.push(
      `${indent}--ds-type-${role}-size: ${rem(t.size)};`,
      `${indent}--ds-type-${role}-line-height: ${rem(t.lineHeight)};`,
      `${indent}--ds-type-${role}-weight: ${t.weight};`,
      `${indent}--ds-type-${role}-tracking: ${t.tracking};`,
    )
  }
  return lines.join('\n')
}

/** Los escalones de 361 px y 768 px, solo con lo que cambia en cada uno. */
function typeSteps(registry: BrandRegistry, extensions: BrandRegistryExtensions): string {
  return TYPE_STEPS.filter((step) => step.media)
    .map((step) => {
      const body = typeDeclarations(registry, extensions, step.key, '    ')
      return body ? `@media ${step.media} {\n  :root {\n${body}\n  }\n}` : ''
    })
    .filter(Boolean)
    .join('\n')
}

/** `type-<uso>`, solo bajo `:root[data-brand]`. */
function typeClasses(extensions: BrandRegistryExtensions): string {
  return Object.entries(extensions.foundations.type.roles)
    .map(([role, value]) =>
      [
        `:root[data-brand] .type-${role} {`,
        `  font-size: var(--ds-type-${role}-size);`,
        `  line-height: var(--ds-type-${role}-line-height);`,
        `  font-weight: var(--ds-type-${role}-weight);`,
        `  letter-spacing: var(--ds-type-${role}-tracking);`,
        ...(value.tabular ? ['  font-variant-numeric: tabular-nums;'] : []),
        '}',
      ].join('\n'),
    )
    .join('\n')
}

/** El vidrio opaco, para `prefers-contrast: more` y `prefers-reduced-transparency: reduce`. */
function glassContrastDeclarations(extensions: BrandRegistryExtensions): string {
  return GLASS.map((name) => {
    const value = extensions.foundations.glass?.[name]?.contrast
    if (!value) throw new Error(`Las extensiones no traen el vidrio opaco «${name}».`)
    return `    --ds-glass-${name}: ${value};`
  }).join('\n')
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
        `${root}:is(.dark, :not([data-appearance='light']):has(.catalog-theme)),\n${root} .dark,\n${root}:not([data-appearance='light']) .catalog-theme {\n  color-scheme: dark;\n${declarations(theme.dark)}\n}`,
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
      .replace('__TYPE_BASE__', () => typeDeclarations(registry, extensions, 'base', '  '))
      .replace('__TYPE_STEPS__', () => typeSteps(registry, extensions))
      .replace('__TYPE_CLASSES__', () => typeClasses(extensions))
      .replace('__FOUNDATIONS_DARK__', () => foundationDeclarations(extensions, 'dark'))
      .replace('__GLASS_CONTRAST__', () => glassContrastDeclarations(extensions))
      .replace('__HERO_VEIL_DARK__', () => heroVeilDeclarations(extensions, 'dark'))
      .replace('__HERO_VEIL_LIGHT__', () => heroVeilDeclarations(extensions, 'light'))
      .replace('__CONTEXTS__', () => contexts)
      .replace('__SCENE_EXPORTS__', () => sceneExports),
    themes,
    effects,
  ]
    .join('\n\n')
    .concat('\n')
}
