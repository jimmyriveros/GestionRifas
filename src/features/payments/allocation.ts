/**
 * La boleta con saldo que puede recibir un abono (CLAUDE.md 18, BR-F05).
 *
 * El reparto secuencial que vivia aqui (D-052, D-133) lo sustituye el Payment
 * Allocation Editor de P02.1 (`features/payments/editor/rules.ts`, D-277): cada
 * boleta recibe lo que se escribe en ella y el total se deriva. La palabra final
 * sigue siendo de `create_payment`.
 */

export type PayableTicket = {
  ticketId: string
  /** Los dos numeros: con ellos se nombra la boleta al avisar de un error (BR-N11). */
  dailyNumber: string | null
  weeklyNumber: string | null
  /** Saldo pendiente de esta boleta, en pesos enteros. */
  pendingAmount: number
}
