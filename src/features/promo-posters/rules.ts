/**
 * Las reglas de la boleta promocional (D-268, BR-Y33..BR-Y40).
 *
 * PURO Y SIN `server-only`: lo usan el formulario del Dueño, las Server Actions,
 * la composición de la imagen y las pruebas. Las frases de los textos editables
 * viven también en SQL (`promo_text_problem`, migración `0089`) y una prueba de
 * base las compara letra por letra: cambiar una es cambiar las dos.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Un identificador con forma de UUID: lo que no la tiene no se pregunta a la base. */
export function isUuid(value: string | null | undefined): value is string {
  return typeof value === 'string' && UUID.test(value)
}

/** El vínculo del cliente con una cuenta de comprador (0090): nulo si no lo tiene. */
export type ClientPortalStatus = 'active' | 'proposed' | 'rejected' | null

/**
 * Si el cliente puede entrar a un portal donde ver sus boletas (D-269, BR-Y42):
 * con un vínculo vivo —activo o propuesto, que el comprador acepta en el
 * portal—. Rechazado o sin vínculo, no: prometerle un portal sería falso.
 */
export function hasPortalAccess(status: ClientPortalStatus): boolean {
  return status === 'active' || status === 'proposed'
}

/** Las variantes de composición. La primera es la de la maqueta aprobada. */
export const PROMO_LAYOUTS = ['boleta_v1'] as const
export type PromoLayout = (typeof PROMO_LAYOUTS)[number]

/** Los tres textos que edita el Dueño (BR-Y34). Lo demás sale de la configuración y de las ventas. */
export type PromoTextField = 'kicker' | 'daily_label' | 'weekly_label'

export const PROMO_TEXT_LIMITS: Record<PromoTextField, { min: number; max: number }> = {
  kicker: { min: 2, max: 28 },
  daily_label: { min: 2, max: 24 },
  weekly_label: { min: 2, max: 24 },
}

/** Los textos con los que nace una versión desde la plantilla. Los mismos que la `0089`. */
export const PROMO_DEFAULT_TEXTS: Record<PromoTextField, string> = {
  kicker: 'Premio mayor',
  daily_label: 'Premios diarios',
  weekly_label: 'Premios semanales',
}

const PHRASES: Record<PromoTextField, string> = {
  kicker: 'el texto sobre el nombre de la rifa',
  daily_label: 'el título de los premios diarios',
  weekly_label: 'el título de los premios semanales',
}

function capitalized(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Las frases que rechazan un texto. IGUALES a `promo_text_problem` (0089). */
export const PROMO_TEXT_MESSAGES = {
  empty: (field: PromoTextField) => `Escribe ${PHRASES[field]}.`,
  line: (field: PromoTextField) =>
    `${capitalized(PHRASES[field])} va en una sola línea, sin caracteres invisibles.`,
  length: (field: PromoTextField) =>
    `${capitalized(PHRASES[field])} tiene de ${PROMO_TEXT_LIMITS[field].min} a ${PROMO_TEXT_LIMITS[field].max} caracteres.`,
} as const

// Los caracteres de control (categoría Cc), como `[[:cntrl:]]` de PostgreSQL.
const CONTROL_CHARACTERS = /\p{Cc}/u

/** `btrim` de PostgreSQL: SOLO espacios. Un salto de línea no se quita: se rechaza. */
export function trimSpaces(value: string): string {
  return value.replace(/^ +| +$/g, '')
}

/** Por qué no vale un texto, o `null` si vale. El espejo de `promo_text_problem`. */
export function promoTextProblem(field: PromoTextField, value: string): string | null {
  if (trimSpaces(value) === '') return PROMO_TEXT_MESSAGES.empty(field)
  if (CONTROL_CHARACTERS.test(value)) return PROMO_TEXT_MESSAGES.line(field)
  const length = Array.from(trimSpaces(value)).length
  const { min, max } = PROMO_TEXT_LIMITS[field]
  if (length < min || length > max) return PROMO_TEXT_MESSAGES.length(field)
  return null
}

/** Los tres huecos con imagen de la composición. */
export const PROMO_ASSET_SLOTS = ['main', 'daily', 'weekly'] as const
export type PromoAssetSlot = (typeof PROMO_ASSET_SLOTS)[number]

/**
 * La subida de una imagen (BR-Y34). El archivo original puede pesar hasta 4 MB
 * —cabe en el límite de las Server Actions que fija `next.config.ts`—; el
 * servidor lo re-codifica, sin metadatos y con el lado mayor acotado, y la base
 * guarda como máximo 3 MB.
 */
export const PROMO_UPLOAD_MAX_BYTES = 4 * 1024 * 1024
export const PROMO_STORED_MAX_BYTES = 3 * 1024 * 1024
export const PROMO_UPLOAD_ACCEPT = ['image/png', 'image/jpeg', 'image/webp'] as const
export const PROMO_IMAGE_MIN_SIDE = 200
export const PROMO_IMAGE_MAX_SIDE = 1400

/** Cuántas boletas enseña un afiche como máximo (BR-Y36). */
export const POSTER_VISIBLE_TICKETS = 3

/**
 * Lo que se dice del conjunto: cuántas se ven y cuántas faltan. Sale SOLO del
 * total del conjunto —calculado por la base en la misma consulta que las
 * filas—, nunca de un número que mande el navegador.
 */
export function posterTicketSummary(total: number): { shown: number; remaining: number } {
  const safeTotal = Number.isInteger(total) && total > 0 ? total : 0
  const shown = Math.min(safeTotal, POSTER_VISIBLE_TICKETS)
  return { shown, remaining: safeTotal - shown }
}

/** Las cantidades de ejemplo que se ofrecen en la vista previa del Dueño. */
export const PROMO_SAMPLE_COUNTS = [1, 3, 5] as const
export type PromoSampleCount = (typeof PROMO_SAMPLE_COUNTS)[number]

export function parseSampleCount(value: string | null): PromoSampleCount {
  const number = Number(value)
  return (PROMO_SAMPLE_COUNTS as readonly number[]).includes(number)
    ? (number as PromoSampleCount)
    : 5
}

/**
 * Números DE EJEMPLO para la vista previa (BR-Y39): con las cifras de cada
 * número de la rifa, para que se vea cómo quedan sus ceros. No salen de ninguna
 * boleta, y la imagen lo dice.
 */
export function sampleTicketNumbers(
  digits: readonly number[],
  count: number,
): { numbers: string[] }[] {
  const bases = [102, 2002]
  return Array.from({ length: Math.min(count, POSTER_VISIBLE_TICKETS) }, (_, index) => ({
    numbers: digits.map((width, slot) => {
      const value = ((bases[slot] ?? 102) + index) % 10 ** width
      return String(value).padStart(width, '0')
    }),
  }))
}

/** El nombre del archivo: sin datos del cliente y solo con caracteres seguros. */
export function posterFileName(shortCode: string, sample: boolean, versionNumber?: number): string {
  const code = shortCode.replace(/[^A-Za-z0-9-]/g, '').toLowerCase() || 'rifa'
  return sample
    ? `boleta-promocional-${code}-ejemplo-v${versionNumber ?? 0}.png`
    : `boleta-promocional-${code}.png`
}
