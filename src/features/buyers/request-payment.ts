import type { PaymentAccountDetails } from '@/features/payment-accounts/accounts'

/**
 * Las cuentas del vendedor tal como las da la base al comprador (D-267, D-272).
 * Las reglas de cuándo se dan viven en la base (`buyer_payable_accounts`, 0091):
 * mientras la compra tiene boletas pendientes, o por una boleta con saldo.
 */

/** Una cuenta activa del vendedor, sin su identificador ni su etiqueta privada. */
export type RequestPaymentAccount = PaymentAccountDetails & { sortOrder: number }

/**
 * Lo que respondió la lectura de cuentas:
 *
 *   loaded    la base respondió; puede ser una lista vacía (el vendedor no tiene
 *             cuentas activas, o la compra ya no espera un pago);
 *   error     la lectura falló —corte, rechazo pasajero—: NO es una lista vacía,
 *             y la pantalla ofrece reintentar;
 *   skipped   no se pidió.
 */
export type PaymentAccountsResult =
  | { status: 'loaded'; accounts: RequestPaymentAccount[] }
  | { status: 'error' }
  | { status: 'skipped' }
