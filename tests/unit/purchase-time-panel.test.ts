import { describe, expect, it } from 'vitest'

import { SELLER_SALES_COPY } from '../../src/features/buyer-requests/sales-copy'
import { formatRemaining, purchaseTimeInfo } from '../../src/features/buyer-requests/time-panel'

/**
 * El panel temporal de «Confirmar venta» (Escenario 12, D-279): cada etapa con
 * su plazo o su fecha, y la reserva —que vence— separada del plazo de revisión,
 * que no libera nada.
 */
const NOW = '2026-11-30T15:00:00.000Z'
const base = {
  attentionReason: null,
  expiresAt: '2026-11-30T15:12:00.000Z',
  reviewDueAt: '2026-12-01T14:42:00.000Z',
  now: NOW,
  lastResolvedAt: '2026-11-30T15:08:00.000Z',
}

describe('D-279 purchaseTimeInfo', () => {
  it('pendiente de pago: la reserva, con cuenta regresiva a su vencimiento guardado', () => {
    const info = purchaseTimeInfo({ ...base, stage: 'awaiting_payment' })
    expect(info.kind).toBe('reservation')
    expect(info.countdownTo).toBe(base.expiresAt)
    expect(info.protectedTickets).toBe(false)
  })

  it('por confirmar: el plazo de revisión, y las boletas protegidas', () => {
    const info = purchaseTimeInfo({ ...base, stage: 'reported' })
    expect(info.kind).toBe('review')
    expect(info.countdownTo).toBe(base.reviewDueAt)
    expect(info.protectedTickets).toBe(true)
  })

  it('requiere atención por plazo vencido: sin cuenta regresiva', () => {
    const info = purchaseTimeInfo({
      ...base,
      stage: 'attention',
      reviewDueAt: '2026-11-30T14:00:00.000Z',
    })
    expect(info.kind).toBe('reviewEnded')
    expect(info.countdownTo).toBeNull()
    expect(info.protectedTickets).toBe(true)
  })

  it('pago no encontrado: el plazo solo si sigue vigente, y el reenvío', () => {
    const open = purchaseTimeInfo({ ...base, stage: 'attention', attentionReason: 'not_found' })
    expect(open.kind).toBe('notFound')
    expect(open.countdownTo).toBe(base.reviewDueAt)
    expect(open.canResend).toBe(true)
    const over = purchaseTimeInfo({
      ...base,
      stage: 'attention',
      attentionReason: 'not_found',
      reviewDueAt: '2026-11-30T14:59:00.000Z',
    })
    expect(over.countdownTo).toBeNull()
  })

  it('cerradas: su fecha real y ningún temporizador', () => {
    expect(purchaseTimeInfo({ ...base, stage: 'confirmed' })).toMatchObject({
      kind: 'confirmed',
      countdownTo: null,
      dateAt: base.lastResolvedAt,
    })
    expect(purchaseTimeInfo({ ...base, stage: 'expired' })).toMatchObject({
      kind: 'expired',
      countdownTo: null,
      dateAt: base.expiresAt,
    })
    expect(purchaseTimeInfo({ ...base, stage: 'cancelled' })).toMatchObject({
      kind: 'cancelled',
      countdownTo: null,
      dateAt: base.lastResolvedAt,
    })
  })
})

describe('D-279 formatRemaining', () => {
  it('se lee de un vistazo y nunca es negativo', () => {
    expect(formatRemaining(12 * 60_000)).toBe('12 min')
    expect(formatRemaining((23 * 60 + 42) * 60_000)).toBe('23 h 42 min')
    expect(formatRemaining(2 * 3_600_000)).toBe('2 h')
    expect(formatRemaining(30_000)).toBe('menos de 1 min')
    expect(formatRemaining(0)).toBe('0 min')
    expect(formatRemaining(-5_000)).toBe('0 min')
  })
})

describe('D-279 textos del panel temporal', () => {
  const T = SELLER_SALES_COPY.timePanel
  it('el plazo de revisión no promete liberar boletas', () => {
    expect(T.protected).toMatch(/no las libera/)
    expect(
      Object.values(T)
        .filter((v) => typeof v === 'string')
        .join(' '),
    ).not.toMatch(/se liberar[áa]n en/i)
  })

  it('la fecha de la compra está a la vista', () => {
    expect(SELLER_SALES_COPY.detail.purchaseLine(3, '30 nov 2026, 9:45 a. m.')).toBe(
      '3 boletas · Compra del 30 nov 2026, 9:45 a. m.',
    )
  })
})
