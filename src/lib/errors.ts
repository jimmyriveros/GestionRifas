/**
 * Traduce errores de Postgres/Supabase a mensajes en espanol seguros para
 * mostrar al usuario, sin exponer detalles internos (docs/SECURITY.md T14).
 */

import { MAINTENANCE_PAUSE_CODE, MAINTENANCE_PAUSE_MESSAGE } from './maintenance-pause'

type PgLikeError = {
  code?: string | null
  message?: string | null
}

const PG_ERROR_MESSAGES: Record<string, string> = {
  '23505': 'Ya existe un registro con estos datos.',
  '23503': 'El registro relacionado no existe o no tienes acceso a el.',
  '23514': 'Los datos no cumplen las reglas del sistema.',
  '42501': 'No tienes permiso para realizar esta acción.',
  '22P02': 'Uno de los valores enviados no tiene el formato esperado.',
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_not_confirmed: 'Debes confirmar tu correo antes de ingresar.',
  user_not_found: 'No existe una cuenta con ese correo.',
  weak_password: 'La contraseña no cumple los requisitos mínimos de seguridad.',
  same_password: 'La nueva contraseña debe ser diferente a la actual.',
  over_request_rate_limit: 'Demasiados intentos. Espera unos minutos e intenta de nuevo.',
  email_exists: 'Ya existe una cuenta con ese correo.',
  email_address_invalid: 'El correo electrónico no es válido.',
}

/**
 * Restricciones cuya violacion tiene un significado de negocio concreto. El
 * mensaje que produce PostgreSQL menciona tablas y columnas ("violates unique
 * constraint \"tickets_combo_unique\""), asi que nunca se muestra tal cual:
 * se traduce por nombre de restriccion (D-044).
 */
const CONSTRAINT_MESSAGES: Record<string, string> = {
  tickets_combo_unique: 'Ya existe una boleta con esos números en esta rifa.',
  // D-261: la unicidad de una rifa de UN solo número.
  tickets_single_group_unique: 'Ya existe una boleta con ese número en esta rifa.',
  tickets_org_internal_code_key: 'Ya existe una boleta con ese código interno.',
  raffles_org_name_key: 'Ya existe una rifa con ese nombre en la organización.',
  raffles_org_short_code_key: 'Ya existe una rifa con ese código en la organización.',
  raffles_dates_check: 'La fecha de fin no puede ser anterior a la de inicio.',
  memberships_org_profile_key: 'Esa persona ya pertenece a la organización.',
  memberships_one_owner_per_org: 'La organización ya tiene un dueño activo.',
  tickets_numbers_required_unless_draft:
    'Una boleta que no es borrador debe tener todos los números de su rifa.',
  tickets_single_group_has_one_number:
    'Esta rifa tiene un solo número por boleta: la boleta no lleva otro número.',
  tickets_paid_amount_range: 'El valor supera el saldo pendiente de la boleta.',
  alloc_payment_ticket_key: 'Ese pago ya tiene un valor aplicado a esa boleta.',
  clients_seller_org_fk: 'El vendedor indicado no pertenece a la organización.',
  profiles_phone_check: 'El teléfono no tiene un formato válido.',
  clients_phone_check: 'El teléfono no tiene un formato válido.',
  // BR-M08 (0074, D-209): la misma cuenta dos veces sin archivar. Vale para las
  // tres puertas por donde se llega —agregar, editar y volver a usar— y para
  // dos peticiones simultaneas, porque lo dice el indice y no la RPC.
  seller_payment_accounts_no_duplicates: 'Ya tienes una cuenta igual en tu lista.',
  // D-241: las RPC del cierre de cuentas lo dicen antes con el cerrojo tomado;
  // los indices son la red de abajo, y responden con las mismas palabras.
  settlement_prize_payments_live_key: 'Este premio ya tiene un pago registrado.',
  settlement_transfers_request_key:
    'Esta confirmación ya se había enviado con otros datos. Vuelve a abrir la cuenta.',
  settlement_prize_payments_request_key:
    'Esta confirmación ya se había enviado con otros datos. Vuelve a abrir la cuenta.',
  // D-263: una boleta que hizo parte de una solicitud del catálogo, o de una
  // compra que ve su comprador, es historia: eliminarla borraría lo que él ve.
  // Llega también desde «Eliminar» en lote, así que vale para una o varias.
  buyer_request_lines_ticket_org_fk:
    'Hay boletas que ya hicieron parte de una solicitud de compra del catálogo: no se pueden eliminar. Puedes anularlas.',
  buyer_purchases_ticket_org_fk:
    'Hay boletas que ya hicieron parte de una compra desde el catálogo: no se pueden eliminar. Puedes anularlas.',
  buyer_client_links_one_live_per_client:
    'Ese cliente ya está vinculado con otra cuenta de comprador. Elige otro o crea uno nuevo.',
}

const GENERIC_MESSAGE = 'Ocurrió un error. Intenta de nuevo.'

/**
 * Codigos cuyos mensajes SI se propagan: los generan nuestras funciones RPC y
 * triggers con `raise exception` y ya vienen redactados en espanol para el
 * usuario final (docs/PHASE_STATUS.md, punto 6 de la Fase 3).
 *
 *   P0001 -> `raise exception` sin errcode explicito.
 *   23514 -> `using errcode = 'check_violation'` de nuestros triggers.
 *   42501 -> `using errcode = 'insufficient_privilege'` de nuestras RPC.
 */
const BUSINESS_MESSAGE_CODES = new Set(['P0001', '23514', '42501', '0A000'])

/**
 * Firma de los mensajes que redacta PostgreSQL, no nosotros. Si un mensaje
 * coincide, se traduce por restriccion o se cae al generico: propagarlo
 * filtraria nombres de tablas, columnas y hasta valores de la fila.
 */
const POSTGRES_INTERNAL_MESSAGE =
  /violates (check|unique|foreign key|not-null|exclusion) constraint|duplicate key value|permission denied|relation "|column "|new row for relation/i

function extractConstraintName(message: string): string | null {
  return /constraint "([^"]+)"/.exec(message)?.[1] ?? null
}

export function mapPgError(error: unknown): string {
  if (!error || typeof error !== 'object') return GENERIC_MESSAGE

  const pgError = error as PgLikeError
  const code = pgError.code ?? undefined
  const message = pgError.message ?? ''

  // 0. La API en pausa de publicacion (D-239): lo que falle mientras dura.
  if (code === MAINTENANCE_PAUSE_CODE) return MAINTENANCE_PAUSE_MESSAGE

  // 1. Restricciones con significado de negocio conocido.
  const constraintName = extractConstraintName(message)
  if (constraintName && CONSTRAINT_MESSAGES[constraintName]) {
    return CONSTRAINT_MESSAGES[constraintName]
  }

  // 2. Mensajes de negocio escritos por nuestras funciones y triggers.
  if (code && BUSINESS_MESSAGE_CODES.has(code) && message.trim() !== '') {
    if (!POSTGRES_INTERNAL_MESSAGE.test(message)) {
      return message.trim()
    }
  }

  // 3. Mapeo por codigo.
  if (code) {
    const pgMessage = PG_ERROR_MESSAGES[code]
    if (pgMessage) return pgMessage
    const authMessage = AUTH_ERROR_MESSAGES[code]
    if (authMessage) return authMessage
  }

  return GENERIC_MESSAGE
}
