import { describe, expect, it } from 'vitest'

import { withInheritedShare, type CommissionSummary } from '../../src/features/commissions/queries'
import { HANDOVER_COPY, INHERITED_COPY } from '../../src/features/sellers/handover/copy'
import {
  handoverApplySchema,
  handoverResolveSchema,
} from '../../src/features/sellers/handover/schemas'
import {
  movingClients,
  movingInGroup,
  movingTickets,
  parseOverview,
  parseResult,
  resultClients,
  resultTickets,
} from '../../src/features/sellers/handover/types'

/**
 * La salida de un vendedor (V2-P-15, D-292): lo que la pantalla deduce de los
 * recuentos de la base. Las cifras esperadas están escritas a mano.
 */

const ID = '89d1bb83-9894-426c-bf3a-109916c246b6'
const OTRO = '5ed02679-861d-4b84-8a0e-a7ebb4eb28ba'

const raw = {
  seller: { id: ID, name: 'Julián Pérez', without_access: true },
  tickets: { unsold: 4, unpaid: 3, partial: 2, paid: 5, protected: 1, discounted: 1 },
  protected: { purchases: 1, installments: 0, next_draw_at: '2026-12-05T23:00:00+00:00' },
  clients: {
    with_buyer: 3,
    manual: 2,
    reused: 1,
    possible_duplicates: 0,
    manual_tickets: 4,
    manual_by_group: { unpaid: 2, partial: 1, paid: 1 },
  },
  receiver: { id: OTRO, name: 'Laura Gómez', active: true, has_accounts: false },
  receivers: [{ id: OTRO, name: 'Laura Gómez', has_accounts: false }],
  last_handover: null,
}

describe('los recuentos del traspaso', () => {
  it('lee la respuesta de la base sin suponer nada', () => {
    const overview = parseOverview(raw)
    expect(overview.seller).toEqual({ id: ID, name: 'Julián Pérez', withoutAccess: true })
    expect(overview.tickets.partial).toBe(2)
    expect(overview.receiver?.hasAccounts).toBe(false)
    expect(overview.protected.nextDrawAt).toBe('2026-12-05T23:00:00+00:00')
  })

  it('una respuesta incompleta vale cero, no «undefined»', () => {
    const overview = parseOverview({ seller: { id: ID } })
    expect(overview.tickets).toEqual({
      unsold: 0,
      unpaid: 0,
      partial: 0,
      paid: 0,
      protected: 0,
      discounted: 0,
    })
    expect(overview.clients.reused).toBeNull()
    expect(overview.clients.manualByGroup).toEqual({ unpaid: 0, partial: 0, paid: 0 })
    expect(overview.receiver).toBeNull()
    expect(overview.receivers).toEqual([])
    expect(overview.seller.withoutAccess).toBe(false)
  })

  it('sin autorizar a los clientes sin cuenta, sus boletas se quedan', () => {
    const overview = parseOverview(raw)
    const todos = ['unpaid', 'partial', 'paid', 'unsold'] as const
    // 3 + 2 + 5 + 4 = 14; los clientes sin cuenta tienen 4 de ellas.
    expect(movingTickets(overview, todos, true)).toBe(14)
    expect(movingTickets(overview, todos, false)).toBe(10)
    expect(movingClients(overview, true)).toBe(5)
    expect(movingClients(overview, false)).toBe(3)
    expect(movingTickets(overview, ['unsold'], true)).toBe(4)
  })

  it('grupo por grupo, sin autorización se descuentan las de clientes sin cuenta', () => {
    const overview = parseOverview(raw)
    // Pagadas: 5, una de un cliente sin cuenta. Sin autorizar, cambian de contacto 4.
    expect(movingInGroup(overview, 'paid', false)).toBe(4)
    expect(movingInGroup(overview, 'paid', true)).toBe(5)
    expect(movingInGroup(overview, 'unpaid', false)).toBe(1)
    // Las sin vender no tienen cliente: pasan siempre.
    expect(movingInGroup(overview, 'unsold', false)).toBe(4)
  })

  it('el resultado guardado suma lo mismo que el aviso de quien recibe', () => {
    const result = parseResult({
      outcome: 'done',
      handover_id: ID,
      to_seller_id: OTRO,
      to_name: 'Laura Gómez',
      moved_unpaid: 3,
      moved_partial: 2,
      contact_changed: 5,
      unsold_moved: 4,
      clients_reused: 1,
      clients_new_buyer: 2,
      clients_new_manual: 2,
      manual_left_clients: 0,
      manual_left_tickets: 0,
      protected_left: 1,
      buyers_notified: 3,
    })
    expect(resultTickets(result)).toBe(14)
    expect(resultClients(result)).toBe(5)
    expect(result.toSellerId).toBe(OTRO)
    expect(parseResult({ outcome: 'already_done' }).outcome).toBe('already_done')
  })
})

describe('la forma de lo que llega a las acciones', () => {
  it('sin grupos no hay traspaso', () => {
    const base = { operationId: ID, sellerId: ID, toSellerId: OTRO, manualAuthorized: false }
    expect(handoverApplySchema.safeParse({ ...base, groups: [] }).success).toBe(false)
    expect(handoverApplySchema.safeParse({ ...base, groups: ['partial'] }).success).toBe(true)
    expect(handoverApplySchema.safeParse({ ...base, groups: ['todo'] }).success).toBe(false)
  })

  it('una compra no se «registra» y un abono avisado no se «confirma»', () => {
    const base = { operationId: ID, sellerId: ID, itemId: OTRO }
    expect(
      handoverResolveSchema.safeParse({ ...base, kind: 'purchase', decision: 'register' }).success,
    ).toBe(false)
    expect(
      handoverResolveSchema.safeParse({ ...base, kind: 'installment', decision: 'confirm' })
        .success,
    ).toBe(false)
    expect(
      handoverResolveSchema.safeParse({
        ...base,
        kind: 'purchase',
        decision: 'confirm',
        amount: 50000,
      }).success,
    ).toBe(true)
    // Dinero en pesos enteros: ni decimales ni negativos.
    expect(
      handoverResolveSchema.safeParse({
        ...base,
        kind: 'purchase',
        decision: 'confirm',
        amount: 10.5,
      }).success,
    ).toBe(false)
    expect(
      handoverResolveSchema.safeParse({
        ...base,
        kind: 'purchase',
        decision: 'confirm',
        amount: -1,
      }).success,
    ).toBe(false)
  })
})

describe('los textos', () => {
  it('nombran la acción con las palabras del glosario', () => {
    const todo = JSON.stringify(HANDOVER_COPY) + JSON.stringify(INHERITED_COPY)
    expect(todo).not.toMatch(/reasign|transferir|transfiere|mover |cartera ajena/i)
    expect(HANDOVER_COPY.entry.action).toBe('Pasar sus boletas a otro vendedor')
    expect(INHERITED_COPY.paidBefore(50000)).toBe('Abonado antes de que la atendieras: $50.000')
    expect(HANDOVER_COPY.manual.body(12, 20)).toBe(
      '12 clientes sin cuenta de comprador, con 20 boletas: pasarán su nombre y su teléfono, nada más.',
    )
  })
})

describe('P04, I-240 — lo que cobró cada vendedor', () => {
  it('«Ya cobraste» y los reportes dicen aparte lo que recibió el anterior', () => {
    expect(INHERITED_COPY.collectedBefore(50_000)).toBe(
      'Otro vendedor recibió $50.000 de las boletas que te pasaron, antes de que las atendieras. Ese dinero no está en «Ya cobraste».',
    )
    expect(INHERITED_COPY.collectedReport(50_000)).toBe(
      '«Total recaudado» es lo que recibiste tú. Otro vendedor recibió $50.000 de las boletas que te pasaron, antes de que las atendieras.',
    )
    // Nunca dice quién: «otro vendedor», sin nombre (BR-TP12).
    const todo = JSON.stringify(INHERITED_COPY)
    expect(todo).not.toMatch(/heredad|traspaso/i)
  })

  it('la parte de una heredada no esconde una rebaja ni se lee como una', () => {
    const fila = {
      sellerId: 'j',
      raffleId: 'r',
      payModel: 'fixed',
      byTiers: false,
      ticketsPaid: 2,
      tierTicketsPaid: 2,
      rate: 20_000,
      earned: 48_333,
      teamTicketsPaid: 0,
      teamEarned: 0,
      totalEarned: 48_333,
      inheritedEarned: 0,
      inheritedTickets: 0,
      discounts: 0,
      nextMinTickets: null,
      nextRate: null,
      ticketsToNext: null,
      projectedEarned: null,
    } satisfies CommissionSummary
    // 2 × 20.000 + 8.333 de una heredada: sin rebajas.
    expect(
      withInheritedShare(fila, { parentSellerId: null, earned: 8_333, tickets: 1 }),
    ).toMatchObject({
      inheritedEarned: 8_333,
      inheritedTickets: 1,
      discounts: 0,
    })
    // 2 × 20.000 − 5.000 de rebaja + 8.333: antes la parte heredada la tapaba (0).
    const conRebaja = { ...fila, earned: 43_333, totalEarned: 43_333 }
    expect(conRebaja.ticketsPaid * conRebaja.rate - conRebaja.earned).toBeLessThan(0)
    expect(
      withInheritedShare(conRebaja, { parentSellerId: null, earned: 8_333, tickets: 1 }).discounts,
    ).toBe(5_000)
    // Sin parte heredada, la fila no cambia.
    expect(withInheritedShare(fila, undefined)).toBe(fila)
  })
})
