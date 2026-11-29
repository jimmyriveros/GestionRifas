import { PURCHASE_STAGE_VALUES, type PurchaseStage } from '@/lib/constants'
import { formatCOP } from '@/lib/money'
import { digitsOnly } from '@/lib/search'

/**
 * Las reglas del portal del comprador (D-263), con su espejo en SQL
 * (`0085_buyer_portal.sql`, seccion 2). Una prueba de base de datos compara las
 * dos versiones letra por letra: cambiar una frase es cambiar las dos, con una
 * migracion nueva.
 *
 * PURO a proposito: lo usan el formulario, la Server Action y las pruebas.
 */

/** Lo que dura la reserva de una solicitud si el Dueño no la cambio (BR-Y11). */
export const BUYER_RESERVATION_DEFAULT_MINUTES = 15

/**
 * Tope TECNICO de una solicitud: el lote de siempre (BR-B07). No es un limite
 * comercial: un carrito mayor sale en varias solicitudes, cada una completa.
 */
export const BUYER_REQUEST_MAX_LINES = 1000

/** Boletas que el vendedor atiende en una sola operacion atomica (BR-Y20). */
export const BUYER_OPERATION_MAX_LINES = 100

/** Selecciones que se pasan a la cuenta por llamada (BR-Y08). */
export const BUYER_CART_MERGE_MAX_ITEMS = 500

/**
 * Las versiones de los textos que la persona acepta. Son BORRADORES: ningun
 * texto de esta entrega es un texto juridico aprobado (BR-Y04).
 */
export const BUYER_CONSENT_VERSIONS = {
  terms: 'terminos-borrador-2026-10',
  privacy: 'datos-borrador-2026-10',
  marketing: 'comercial-borrador-2026-10',
} as const

export const BUYER_NAME_MAX = 120

export const BUYER_RULE_MESSAGES = {
  nameEmpty: 'Escribe tu nombre.',
  nameInvisible:
    'El nombre tiene saltos de línea o caracteres invisibles. Escríbelo de nuevo en una sola línea.',
  nameSpaces: 'Quita los espacios del principio y del final del nombre.',
  nameShort: 'Escribe tu nombre completo.',
  nameLong: 'El nombre es demasiado largo. Usa 120 caracteres como máximo.',
  phoneEmpty: 'Escribe tu celular.',
  phoneFormat: 'Escribe el celular con el indicativo del país. Por ejemplo: +57 300 123 4567.',
  phoneColombia: 'Un celular de Colombia tiene 10 cifras y empieza por 3.',
  policyInvalid: 'La forma de cobro de esta solicitud no es válida.',
  amountNegative: 'El valor recibido no puede ser negativo.',
  depositRequired: 'Para asignar esta boleta hace falta un abono.',
  fullRequired: 'Para asignar esta boleta hace falta el pago completo.',
} as const

export function amountAbovePriceMessage(salePrice: number): string {
  return `El valor recibido no puede ser mayor que el precio de la boleta (${formatCOP(salePrice)}).`
}

/** `buyer_name_problem` (0085). `null` = vale. */
export function buyerNameProblem(name: string | null | undefined): string | null {
  if (name == null || name.trim() === '') return BUYER_RULE_MESSAGES.nameEmpty
  if (/[\u0000-\u001f\u007f-\u009f]/.test(name)) return BUYER_RULE_MESSAGES.nameInvisible
  if (name !== name.trim()) return BUYER_RULE_MESSAGES.nameSpaces
  if ([...name].length < 2) return BUYER_RULE_MESSAGES.nameShort
  if ([...name].length > BUYER_NAME_MAX) return BUYER_RULE_MESSAGES.nameLong
  return null
}

/** El nombre como se guarda: sin espacios de mas. */
export function normalizeBuyerName(name: string): string {
  return name.trim().replace(/\s+/g, ' ')
}

/** `buyer_phone_problem` (0085): un celular en E.164. `null` = vale. */
export function buyerPhoneProblem(phone: string | null | undefined): string | null {
  if (phone == null || phone === '') return BUYER_RULE_MESSAGES.phoneEmpty
  if (!/^\+[1-9][0-9]{7,14}$/.test(phone)) return BUYER_RULE_MESSAGES.phoneFormat
  if (phone.startsWith('+57') && !/^\+573[0-9]{9}$/.test(phone)) {
    return BUYER_RULE_MESSAGES.phoneColombia
  }
  return null
}

/**
 * Los paises del celular. Colombia es la opcion inicial (BR-Y03); los demas
 * cubren a quien compra desde fuera. El indicativo se guarda con el numero, y un
 * numero ya escrito con `+` manda sobre el pais elegido.
 */
export const BUYER_PHONE_COUNTRIES = [
  { code: 'CO', name: 'Colombia', dial: '57' },
  { code: 'VE', name: 'Venezuela', dial: '58' },
  { code: 'EC', name: 'Ecuador', dial: '593' },
  { code: 'PE', name: 'Perú', dial: '51' },
  { code: 'PA', name: 'Panamá', dial: '507' },
  { code: 'MX', name: 'México', dial: '52' },
  { code: 'US', name: 'Estados Unidos', dial: '1' },
  { code: 'ES', name: 'España', dial: '34' },
] as const

export type BuyerPhoneCountry = (typeof BUYER_PHONE_COUNTRIES)[number]['code']

export const DEFAULT_BUYER_PHONE_COUNTRY: BuyerPhoneCountry = 'CO'

export function phoneCountry(code: string): (typeof BUYER_PHONE_COUNTRIES)[number] | undefined {
  return BUYER_PHONE_COUNTRIES.find((country) => country.code === code)
}

/**
 * El celular que escribio la persona, con el pais que eligio, en E.164.
 *
 * Con `+` delante, el indicativo es el que escribio. Sin `+`, se le pone el del
 * pais. Con Colombia elegida, «57 300…» de doce cifras ya trae el indicativo.
 * `null` si no queda ninguna cifra.
 */
export function toE164(raw: string, countryCode: string): string | null {
  const trimmed = raw.trim()
  const digits = digitsOnly(trimmed)
  if (digits === '') return null
  if (trimmed.startsWith('+')) return `+${digits}`
  const country = phoneCountry(countryCode)
  if (!country) return `+${digits}`
  if (country.code === 'CO' && digits.length === 12 && digits.startsWith('573')) return `+${digits}`
  return `+${country.dial}${digits.replace(/^0+/, '')}`
}

/** Cómo se lee un celular guardado: `+57 300 123 4567`. */
export function formatE164(phone: string): string {
  const match = /^\+57(3\d{2})(\d{3})(\d{4})$/.exec(phone)
  if (match) return `+57 ${match[1]} ${match[2]} ${match[3]}`
  return phone
}

/**
 * Lo que se escribio en «Correo o celular» (BR-Y03).
 *
 * Con arroba es un correo. Sin arroba tiene que ser un celular SIN AMBIGUEDAD:
 * con su indicativo (`+57 300 123 4567`) o un celular colombiano de diez cifras
 * que empieza por 3. Cualquier otra cosa se rechaza antes de llegar a Auth.
 */
export type LoginIdentifier =
  | { kind: 'email'; email: string }
  | { kind: 'phone'; phone: string }
  | { kind: 'invalid'; message: string }

export const LOGIN_IDENTIFIER_MESSAGES = {
  empty: 'Escribe tu correo o tu celular.',
  ambiguous:
    'Escribe tu celular con el indicativo del país, por ejemplo +57 300 123 4567, o ingresa con tu correo.',
  email: 'Revisa el correo: le falta algo.',
} as const

export function parseLoginIdentifier(raw: string): LoginIdentifier {
  const value = raw.trim()
  if (value === '') return { kind: 'invalid', message: LOGIN_IDENTIFIER_MESSAGES.empty }

  if (value.includes('@')) {
    const email = value.toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return { kind: 'invalid', message: LOGIN_IDENTIFIER_MESSAGES.email }
    }
    return { kind: 'email', email }
  }

  if (!/^[+0-9 ()-]+$/.test(value)) {
    return { kind: 'invalid', message: LOGIN_IDENTIFIER_MESSAGES.ambiguous }
  }

  const digits = digitsOnly(value)
  let phone: string | null = null
  if (value.startsWith('+')) phone = `+${digits}`
  else if (digits.length === 10 && digits.startsWith('3')) phone = `+57${digits}`
  else if (digits.length === 12 && digits.startsWith('573')) phone = `+${digits}`

  if (phone === null || buyerPhoneProblem(phone) !== null) {
    return { kind: 'invalid', message: LOGIN_IDENTIFIER_MESSAGES.ambiguous }
  }
  return { kind: 'phone', phone }
}

// ---------------------------------------------------------------------------
// La etapa visible de una compra (D-272, BR-Y46)
// ---------------------------------------------------------------------------

export const PURCHASE_STAGES = PURCHASE_STAGE_VALUES
export type { PurchaseStage }

/** El plazo para revisar un pago declarado, si la rifa no fija otro (BR-Y48). */
export const BUYER_REVIEW_DEFAULT_MINUTES = 1440

/**
 * `buyer_request_stage` (0091), en el mismo orden. La autoridad es la base, que
 * usa su propia hora; este espejo existe para las pruebas y para explicar la
 * regla, y recibe el instante contra el que comparar. Una prueba de base compara
 * las dos en todos los casos.
 */
export function purchaseStage(
  input: {
    lineCount: number
    assignedCount: number
    returnedCount: number
    expiresAt: string
    paymentDeclaredAt: string | null
    reviewDueAt: string | null
  },
  nowMs: number,
): PurchaseStage {
  if (input.assignedCount + input.returnedCount >= input.lineCount) {
    return input.assignedCount > 0 ? 'confirmed' : 'cancelled'
  }
  if (input.paymentDeclaredAt !== null) {
    return input.reviewDueAt !== null && Date.parse(input.reviewDueAt) <= nowMs
      ? 'attention'
      : 'reported'
  }
  return Date.parse(input.expiresAt) > nowMs ? 'awaiting_payment' : 'expired'
}

/**
 * La forma de cobro al asignar una boleta de una solicitud (BR-Y22). Hoy se
 * asigna con o sin abono. Las otras dos estan escritas para poder activarlas sin
 * tocar la operacion, y ninguna pantalla las elige.
 */
export type BuyerPaymentPolicy = 'allow_unpaid' | 'require_deposit' | 'require_full'

export const BUYER_PAYMENT_POLICY: BuyerPaymentPolicy = 'allow_unpaid'

/** `buyer_payment_problem` (0085). `null` = vale. */
export function buyerPaymentProblem(
  policy: string,
  amount: number,
  salePrice: number | null,
): string | null {
  if (!['allow_unpaid', 'require_deposit', 'require_full'].includes(policy)) {
    return BUYER_RULE_MESSAGES.policyInvalid
  }
  if (!Number.isFinite(amount) || amount < 0) return BUYER_RULE_MESSAGES.amountNegative
  if (salePrice !== null && amount > salePrice) return amountAbovePriceMessage(salePrice)
  if (policy === 'require_deposit' && amount === 0) return BUYER_RULE_MESSAGES.depositRequired
  if (policy === 'require_full' && amount !== salePrice) return BUYER_RULE_MESSAGES.fullRequired
  return null
}
