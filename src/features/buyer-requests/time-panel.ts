import type { PurchaseStage } from '@/lib/constants'

/**
 * El panel temporal del encabezado de «Confirmar venta» (Escenario 12, P02.1
 * Final Refinement V2.2, D-279): qué plazo o qué fecha corresponde a cada etapa
 * de una compra, sin mezclar sus significados.
 *
 *   · Pendiente de pago: la RESERVA temporal y lo que le queda. Es la única
 *     cuenta regresiva que termina liberando boletas, y lo hace la base.
 *   · Por confirmar: el PLAZO DE REVISIÓN. No libera nada al terminar (BR-Y49).
 *   · Requiere atención: el plazo terminó, o el vendedor marcó que no encuentra
 *     el pago; en ese caso el plazo, si sigue vigente.
 *   · Confirmada, vencida, cancelada: su FECHA real, sin cuenta regresiva.
 *
 * Solo dice qué se dibuja: las fechas salen de la base y la etapa la calcula
 * `buyer_request_stage`. Se prueba en `tests/unit/purchase-time-panel.test.ts`.
 */
export type TimePanelKind =
  'reservation' | 'review' | 'reviewEnded' | 'notFound' | 'confirmed' | 'expired' | 'cancelled'

export type TimePanelInfo = {
  kind: TimePanelKind
  stage: PurchaseStage
  /** Cuenta regresiva hacia este instante; `null` si no hay ninguna. */
  countdownTo: string | null
  /** Una fecha fija que se escribe; `null` si no hay. */
  dateAt: string | null
  /** Si se dice que las boletas siguen protegidas. */
  protectedTickets: boolean
  /** Si se dice que el cliente puede reenviar el comprobante. */
  canResend: boolean
}

export function purchaseTimeInfo(input: {
  stage: PurchaseStage
  attentionReason: string | null
  expiresAt: string
  reviewDueAt: string | null
  /** Ahora, en la hora de la base. */
  now: string
  /** La última boleta resuelta: confirmación o cancelación. */
  lastResolvedAt: string | null
}): TimePanelInfo {
  const { stage } = input
  const base = { stage, countdownTo: null, dateAt: null, protectedTickets: false, canResend: false }
  switch (stage) {
    case 'awaiting_payment':
      return { ...base, kind: 'reservation', countdownTo: input.expiresAt }
    case 'reported':
      return {
        ...base,
        kind: 'review',
        countdownTo: input.reviewDueAt,
        protectedTickets: true,
      }
    case 'attention': {
      const stillOpen =
        input.reviewDueAt !== null && Date.parse(input.reviewDueAt) > Date.parse(input.now)
      if (input.attentionReason) {
        return {
          ...base,
          kind: 'notFound',
          countdownTo: stillOpen ? input.reviewDueAt : null,
          protectedTickets: true,
          canResend: true,
        }
      }
      return { ...base, kind: 'reviewEnded', protectedTickets: true }
    }
    case 'confirmed':
      return { ...base, kind: 'confirmed', dateAt: input.lastResolvedAt }
    case 'expired':
      return { ...base, kind: 'expired', dateAt: input.expiresAt }
    case 'cancelled':
      return { ...base, kind: 'cancelled', dateAt: input.lastResolvedAt }
  }
}

/**
 * Lo que queda, para leerlo de un vistazo: «23 h 42 min», «12 min», «menos de
 * 1 min». Se actualiza con el reloj ajustado a la base, cada pocos segundos, y
 * nunca se anuncia en cada cambio.
 */
export function formatRemaining(ms: number): string {
  if (ms <= 0) return '0 min'
  if (ms < 60_000) return 'menos de 1 min'
  const minutes = Math.ceil(ms / 60_000)
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}
