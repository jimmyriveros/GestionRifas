import type { PurchaseStage } from '@/lib/constants'

import { BUYER_COPY } from './copy'

/**
 * Purchase Status (D-272, BR-Y46): cómo se PRESENTA la etapa de una compra. La
 * etapa la decide la base (`buyer_request_stage`, con su espejo `purchaseStage`
 * en `rules.ts`); aquí solo se traduce a lo que ve el comprador. PURO: lo usan
 * las pantallas y las pruebas.
 *
 * Tres cosas que no se mezclan: dónde está la boleta (inventario), en qué va el
 * recorrido (esta etapa) y cuánto dinero ha verificado el vendedor (el estado
 * de pago de cada boleta). Una compra NUNCA se presenta «pagada» por su etapa.
 */

const C = BUYER_COPY.purchase

/** Las etapas en las que la compra sigue viva: quedan boletas por resolver. */
export const OPEN_PURCHASE_STAGES: readonly PurchaseStage[] = [
  'awaiting_payment',
  'reported',
  'attention',
]

export function isPurchaseOpen(stage: PurchaseStage): boolean {
  return OPEN_PURCHASE_STAGES.includes(stage)
}

/**
 * En qué paso de Pago → Confirmación → Mis boletas va: 0, 1 o 2. `null` si la
 * compra se cerró sin boletas: ahí no hay recorrido que enseñar.
 */
export function purchaseStepIndex(stage: PurchaseStage): 0 | 1 | 2 | null {
  switch (stage) {
    case 'awaiting_payment':
      return 0
    case 'reported':
    case 'attention':
      return 1
    case 'confirmed':
      return 2
    case 'expired':
    case 'cancelled':
      return null
  }
}

/**
 * El nombre de la primera etapa dibujada. Con el pago avisado y todavía sin
 * verificar dice «Pago reportado»: «Pago» a secas, ya tachado, se leería como
 * una transferencia comprobada.
 */
export function purchaseFirstStepLabel(stage: PurchaseStage): string {
  return stage === 'reported' || stage === 'attention' ? C.steps.payReported : C.steps.pay
}

/** La frase que acompaña a la etapa: qué pasa y a quién le toca. */
export function purchasePhrase(
  stage: PurchaseStage,
  sellerName: string,
  cancelledBy: string | null,
  attentionReason: string | null = null,
): string {
  switch (stage) {
    case 'awaiting_payment':
      return C.phrase.awaiting_payment(sellerName)
    case 'reported':
      return C.phrase.reported
    case 'attention':
      return attentionReason === 'payment_not_found'
        ? C.phrase.attentionNotFound(sellerName)
        : C.phrase.attention(sellerName)
    case 'confirmed':
      return C.phrase.confirmed
    case 'expired':
      return C.phrase.expired
    case 'cancelled':
      if (cancelledBy === 'buyer') return C.phrase.cancelledByBuyer
      if (cancelledBy === 'seller_inactive') return C.phrase.cancelledBySellerExit(sellerName)
      return C.phrase.cancelledBySeller(sellerName)
  }
}

/**
 * Qué puede hacer el comprador desde la pantalla de una compra. `canDeclare` y
 * `canCancel` vienen de la base (`buyer_purchase_progress`); esto solo decide
 * qué botones se ofrecen, y la base vuelve a decidir al pulsarlos.
 */
export type PurchaseActions = {
  /** Enseñar las cuentas y el comprobante. */
  pay: boolean
  /** Cancelar directamente. */
  cancel: boolean
  /** Escribirle al vendedor. */
  contact: boolean
  /** Poner los números otra vez en el carrito. */
  retry: boolean
  /** Ir a «Mis boletas». */
  viewTickets: boolean
}

export function purchaseActions(input: {
  stage: PurchaseStage
  canCancel: boolean
  assignedCount: number
  catalogOpen: boolean
}): PurchaseActions {
  const open = isPurchaseOpen(input.stage)
  return {
    pay: open,
    cancel: input.stage === 'awaiting_payment' && input.canCancel,
    contact: input.stage === 'reported' || input.stage === 'attention' || input.stage === 'expired',
    retry: (input.stage === 'expired' || input.stage === 'cancelled') && input.catalogOpen,
    viewTickets: input.stage === 'confirmed' || input.assignedCount > 0,
  }
}

/** Un grupo de boletas confirmadas: un vendedor y, dentro, cada compra. */
export type TicketGroup<T> = {
  key: string
  sellerName: string
  count: number
  purchases: { key: string; raffleName: string; saleDate: string; tickets: T[] }[]
}

/**
 * Agrupa las boletas por vendedor y por compra —la rifa y el día en que se
 * confirmaron—, conservando el orden en que llegaron. La referencia de la
 * compra se ve en el detalle, no en la tarjeta.
 */
export function groupTickets<
  T extends {
    sellerId: string
    sellerName: string
    raffleId: string
    raffleName: string
    saleDate: string
  },
>(tickets: readonly T[]): TicketGroup<T>[] {
  const groups: TicketGroup<T>[] = []
  for (const ticket of tickets) {
    let group = groups.find((g) => g.key === ticket.sellerId)
    if (!group) {
      group = { key: ticket.sellerId, sellerName: ticket.sellerName, count: 0, purchases: [] }
      groups.push(group)
    }
    const purchaseKey = `${ticket.raffleId}|${ticket.saleDate}`
    let purchase = group.purchases.find((p) => p.key === purchaseKey)
    if (!purchase) {
      purchase = {
        key: purchaseKey,
        raffleName: ticket.raffleName,
        saleDate: ticket.saleDate,
        tickets: [],
      }
      group.purchases.push(purchase)
    }
    purchase.tickets.push(ticket)
    group.count += 1
  }
  return groups
}

/** Las iniciales de un nombre, para su avatar: «María Torres» → «MT». */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letters = words.length > 1 ? [words[0]![0], words[words.length - 1]![0]] : [words[0]?.[0]]
  return letters.filter(Boolean).join('').toUpperCase()
}
