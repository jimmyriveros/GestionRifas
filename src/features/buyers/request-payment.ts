/**
 * «Cómo pagar» en el detalle de una solicitud del comprador (D-267, BR-Y31,
 * BR-Y32): QUE se enseña según el estado de la solicitud y lo que respondio la
 * base. Es PURO —sin sesion, sin base, sin React— para que lo usen la pagina,
 * el bloque de cliente y las pruebas unitarias.
 *
 * NO DECIDE NADA DE NEGOCIO. Que la reserva sigue, que la solicitud es del
 * comprador y que el catalogo sigue abierto lo decide la base en cada lectura;
 * `buyer_request_payment_accounts` (0088) solo devuelve cuentas cuando la
 * solicitud invita a pagar. Esto escoge el texto y las acciones que
 * corresponden a lo que ya se sabe, y cambia el bloque en cuanto el reloj
 * ajustado a la base (`use-now`) ve vencer la reserva con la pantalla abierta.
 */

import type { PaymentAccountDetails } from '@/features/payment-accounts/accounts'
import type { BuyerRequestState } from '@/lib/constants'

/** Una cuenta activa del vendedor, tal como la da la base al comprador. */
export type RequestPaymentAccount = PaymentAccountDetails & { sortOrder: number }

/**
 * Lo que respondio la lectura de cuentas:
 *
 *   loaded    la base respondio; puede ser una lista vacia (el vendedor no
 *             tiene cuentas activas);
 *   error     la lectura fallo —corte, rechazo pasajero—: NO es una lista
 *             vacia, y la pantalla ofrece reintentar;
 *   skipped   no se pidio, porque la solicitud no invita a pagar.
 */
export type PaymentAccountsResult =
  | { status: 'loaded'; accounts: RequestPaymentAccount[] }
  | { status: 'error' }
  | { status: 'skipped' }

/**
 * Lo que enseña el bloque. Una forma por situacion de la tabla de la Entrega 1
 * (`BUYER_CHECKOUT_DELIVERIES.md` §4.3):
 *
 *   pay             reserva vigente, nada atendido, catalogo abierto y cuentas
 *   no-accounts     lo mismo, pero el vendedor no tiene cuentas activas
 *   accounts-error  lo mismo, pero la lectura de cuentas fallo
 *   expired         la reserva termino con boletas pendientes
 *   closed          el catalogo del vendedor ya no recibe solicitudes
 *   partial         el vendedor ya atendio una parte y la reserva sigue
 *   done            todas atendidas; `assigned` 0 si todas se devolvieron
 *
 * Solo `pay` lleva cuentas y botones de copiar.
 */
export type RequestPaymentView =
  | { kind: 'pay'; accounts: RequestPaymentAccount[] }
  | { kind: 'no-accounts' }
  | { kind: 'accounts-error' }
  | { kind: 'expired'; assigned: number }
  | { kind: 'closed' }
  | { kind: 'partial' }
  | { kind: 'done'; assigned: number }

/**
 * Si vale la pena pedir las cuentas: solo cuando la solicitud podria invitar a
 * pagar. La base aplica la misma condicion y, si no se cumple, no devuelve
 * ninguna; preguntar en los demas casos seria una lectura que no sirve.
 */
export function shouldLoadPaymentAccounts(state: BuyerRequestState, catalogOpen: boolean): boolean {
  return state === 'new' && catalogOpen
}

export function requestPaymentView(input: {
  /** El estado que dio la base al cargar la pagina. */
  state: BuyerRequestState
  /**
   * Que la reserva ya termino segun el reloj ajustado a la base. Cambia con la
   * pantalla abierta; antes de ajustarse el reloj vale `false` y manda `state`.
   */
  reservationOver: boolean
  catalogOpen: boolean
  assignedCount: number
  accounts: PaymentAccountsResult
}): RequestPaymentView {
  const live = input.state === 'new' || input.state === 'partial'
  const state = live && input.reservationOver ? 'expired' : input.state

  if (state === 'done') return { kind: 'done', assigned: input.assignedCount }
  if (state === 'expired') return { kind: 'expired', assigned: input.assignedCount }
  if (state === 'partial') return { kind: 'partial' }
  if (!input.catalogOpen) return { kind: 'closed' }

  // `new`, con el catalogo abierto: lo que haya dicho la lectura de cuentas.
  if (input.accounts.status === 'error') return { kind: 'accounts-error' }
  if (input.accounts.status === 'skipped' || input.accounts.accounts.length === 0) {
    return { kind: 'no-accounts' }
  }
  return { kind: 'pay', accounts: input.accounts.accounts }
}

/**
 * Con que frase termina el mensaje de WhatsApp. Ninguna dice que se pago:
 * copiar una cuenta o abrir el chat no es pagar (BR-W08, BR-Y23).
 *
 *   payment     ya ve las cuentas: escribe por el pago, sin decir que pago
 *   how-to-pay  «¿Me confirmas cómo pagarte?» —la de siempre—
 *   confirm     pregunta si siguen disponibles antes de pagar
 *   follow-up   escribe por la solicitud, sin hablar de pagar
 */
export type RequestWhatsappIntent = 'payment' | 'how-to-pay' | 'confirm' | 'follow-up'

export function whatsappIntentFor(view: RequestPaymentView): RequestWhatsappIntent {
  switch (view.kind) {
    case 'pay':
      return 'payment'
    case 'no-accounts':
    case 'accounts-error':
      return 'how-to-pay'
    case 'expired':
    case 'closed':
      return 'confirm'
    case 'partial':
    case 'done':
      return 'follow-up'
  }
}
