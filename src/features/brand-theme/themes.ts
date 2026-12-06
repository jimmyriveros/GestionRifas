/**
 * Brand Theme Engine (B04.1, D-294): las tres dimensiones del tema y cómo se leen.
 *
 * UN SOLO SISTEMA, CUATRO IDENTIDADES. Los componentes no saben qué identidad está activa:
 * piden roles (`bg-action-primary`, `text-text-brand`) y los valores los pone
 * `brand-themes.css`, que se GENERA desde `registry.json` (el registro aprobado en B03-T,
 * copiado sin cambios). Este archivo no repite ni un color: solo la lista explícita de lo
 * permitido y las reglas para leer la configuración.
 *
 * TRES DIMENSIONES INDEPENDIENTES:
 *
 *   identidad   `data-brand` en `<html>`: 03C · 02A · 02B · 03A.
 *   apariencia  clara u oscura. Sin forzar, la decide la pantalla: los portales internos
 *               en claro y el catálogo en oscuro, como hasta ahora.
 *   contexto    `data-context` en el armazón de cada superficie: catálogo, comprador,
 *               operativo o pago. Elige la intensidad de los efectos (B04.2), nunca
 *               colores ni permisos.
 *
 * EL MOTOR NACE APAGADO. Sin `RIFAS_BRAND_ENGINE`, la aplicación se ve exactamente como
 * antes (el modo heredado: verde en los portales, violeta en el catálogo). Encenderlo en
 * producción es una decisión del dueño, no de este código.
 */

/** La lista explícita de identidades permitidas. Ninguna otra cadena llega a `<html>`. */
export const BRAND_THEME_IDS = ['03C', '02A', '02B', '03A'] as const
export type BrandThemeId = (typeof BRAND_THEME_IDS)[number]

/** La identidad principal, y la de repuesto ante un valor ausente o desconocido. */
export const DEFAULT_BRAND_THEME: BrandThemeId = '03C'

/**
 * Nombre y motivo de cada identidad, para el selector de laboratorio. Una prueba comprueba
 * que coinciden con `registry.json`, para que la lista no se separe del registro.
 */
export const BRAND_THEMES: Record<BrandThemeId, { name: string; pattern: string }> = {
  '03C': { name: 'Negro piano y turquesa surf', pattern: 'Campo' },
  '02A': { name: 'Azul eléctrico y mandarina', pattern: 'Órbita' },
  '02B': { name: 'Violeta intenso y coral', pattern: 'Cinta' },
  '03A': { name: 'Basalto y glaciar', pattern: 'Anillo' },
}

export const BRAND_APPEARANCES = ['light', 'dark'] as const
export type BrandAppearance = (typeof BRAND_APPEARANCES)[number]

/**
 * Los contextos de uso. El orden es el de la intensidad máxima de efectos que admite cada
 * uno (B03-T §5): 1 · 0,55 · 0,25 · 0. El valor vive en `registry.json`.
 */
export const BRAND_CONTEXTS = ['catalog', 'buyer', 'operational', 'payment'] as const
export type BrandContext = (typeof BRAND_CONTEXTS)[number]

/** El nombre de cada contexto, para el laboratorio y su galería de efectos. */
export const BRAND_CONTEXT_LABELS: Record<BrandContext, string> = {
  catalog: 'Catálogo',
  buyer: 'Portal del cliente',
  operational: 'Panel de trabajo',
  payment: 'Pago',
}

/**
 * `off` · el modo heredado, el de producción hoy.
 * `on`  · la identidad de `RIFAS_BRAND_THEME`.
 * `lab` · lo mismo, más el selector de prueba de este equipo. Solo local o QA.
 */
export const BRAND_ENGINE_MODES = ['off', 'on', 'lab'] as const
export type BrandEngineMode = (typeof BRAND_ENGINE_MODES)[number]

/** La cookie del selector de laboratorio. Solo se lee con el motor en `lab`. */
export const BRAND_LAB_COOKIE = 'rifas-brand-lab'

export function isBrandThemeId(value: unknown): value is BrandThemeId {
  return typeof value === 'string' && (BRAND_THEME_IDS as readonly string[]).includes(value)
}

/**
 * Lee la identidad configurada. Ausente o desconocida → 03C, y lo dice (`fellBack`) para
 * que quien la configuró pueda enterarse. Admite minúsculas y espacios alrededor, que es
 * como suele llegar un valor escrito a mano en un `.env`.
 */
export function parseBrandTheme(value: string | undefined | null): {
  id: BrandThemeId
  fellBack: boolean
} {
  const normalized = (value ?? '').trim().toUpperCase()
  if (isBrandThemeId(normalized)) return { id: normalized, fellBack: false }
  return { id: DEFAULT_BRAND_THEME, fellBack: normalized !== '' }
}

/**
 * Lee el interruptor del motor. Cualquier cosa que no sea `on` o `lab` lo deja apagado: el
 * error seguro es el aspecto de siempre, no una identidad a medias.
 *
 * `lab` NUNCA se honra en el despliegue de producción de Vercel, aunque alguien lo escriba
 * ahí: baja a `on` y el selector no existe.
 */
export function parseBrandEngineMode(
  value: string | undefined | null,
  deployment: string | undefined | null,
): BrandEngineMode {
  const normalized = (value ?? '').trim().toLowerCase()
  if (normalized === 'lab') return deployment === 'production' ? 'on' : 'lab'
  if (normalized === 'on') return 'on'
  return 'off'
}

/** Lo que el selector de laboratorio puede forzar. `null` = lo que diga la configuración. */
export type BrandLabChoice = {
  brand: BrandThemeId | null
  appearance: BrandAppearance | null
}

/**
 * Lee la cookie del selector: `<identidad>.<apariencia>`, cada parte opcional (`03C.`,
 * `.dark`, `02A.light`). Todo lo que no esté en las listas se descarta en silencio: la
 * cookie la escribe el navegador y no se refleja nunca tal como llega.
 */
export function parseBrandLabCookie(value: string | undefined | null): BrandLabChoice {
  const [rawBrand = '', rawAppearance = ''] = (value ?? '').slice(0, 32).split('.')
  const brand = rawBrand.toUpperCase()
  return {
    brand: isBrandThemeId(brand) ? brand : null,
    appearance: (BRAND_APPEARANCES as readonly string[]).includes(rawAppearance)
      ? (rawAppearance as BrandAppearance)
      : null,
  }
}

export function serializeBrandLabCookie(choice: BrandLabChoice): string {
  return `${choice.brand ?? ''}.${choice.appearance ?? ''}`
}

/** El estado completo con el que se pinta `<html>`. */
export type BrandRootState =
  | { mode: 'off' }
  | {
      mode: 'on' | 'lab'
      brand: BrandThemeId
      /** `null`: la decide cada pantalla (claro en los portales, oscuro en el catálogo). */
      appearance: BrandAppearance | null
      /** La identidad que da la configuración, sin el selector. */
      configuredBrand: BrandThemeId
      /** La configuración traía un valor desconocido y se usó 03C. */
      fellBack: boolean
    }

/**
 * Junta configuración y selector en un solo estado. Función pura: el servidor le pasa el
 * entorno y la cookie, y las pruebas, lo que quieran.
 */
export function resolveBrandRootState(input: {
  engine: string | undefined | null
  theme: string | undefined | null
  deployment: string | undefined | null
  labCookie?: string | undefined | null
}): BrandRootState {
  const mode = parseBrandEngineMode(input.engine, input.deployment)
  if (mode === 'off') return { mode }
  const configured = parseBrandTheme(input.theme)
  const lab = mode === 'lab' ? parseBrandLabCookie(input.labCookie) : null
  return {
    mode,
    brand: lab?.brand ?? configured.id,
    appearance: lab?.appearance ?? null,
    configuredBrand: configured.id,
    fellBack: configured.fellBack,
  }
}

/**
 * Los atributos de `<html>`. Con el motor apagado no se pinta ninguno, y el CSS del motor
 * no aplica: todos sus selectores empiezan por `[data-brand]`.
 *
 * La apariencia oscura forzada lleva TAMBIÉN la clase `dark`, la que ya usan los bloques
 * oscuros de `globals.css` y la variante `dark:` de Tailwind; así no hay dos maneras de
 * decir «oscuro».
 */
export function brandRootAttributes(state: BrandRootState): {
  'data-brand'?: BrandThemeId
  'data-appearance'?: BrandAppearance
  className?: string
} {
  if (state.mode === 'off') return {}
  return {
    'data-brand': state.brand,
    ...(state.appearance ? { 'data-appearance': state.appearance } : {}),
    ...(state.appearance === 'dark' ? { className: 'dark' } : {}),
  }
}
