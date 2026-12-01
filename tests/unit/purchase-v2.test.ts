/**
 * Purchase & Sales Experience V2, P01 (D-272, BR-Y46..BR-Y58): la etapa visible
 * de una compra y cómo se presenta, lo que el comprador puede hacer en cada una,
 * la agrupación de sus boletas, los textos del pago y los avisos del vendedor.
 * Lógica pura; las reglas de la base están en `tests/db/purchase-v2.test.ts`.
 */
import { describe, expect, it } from 'vitest'

import { BUYER_COPY } from '@/features/buyers/copy'
import {
  groupTickets,
  initialsOf,
  isPurchaseOpen,
  purchaseActions,
  purchaseFirstStepLabel,
  purchasePhrase,
  purchaseStepIndex,
} from '@/features/buyers/purchase-status'
import { PURCHASE_STAGES, purchaseStage } from '@/features/buyers/rules'
import { notificationHref, notificationMessage } from '@/features/notifications/text'
import { pushMessageFor } from '@/features/push/messages'
import { PURCHASE_STAGE_LABELS, PURCHASE_STAGE_TONES, type PurchaseStage } from '@/lib/constants'

const NOW = Date.parse('2026-11-29T15:00:00Z')
const past = new Date(NOW - 60_000).toISOString()
const future = new Date(NOW + 60_000).toISOString()

function stage(input: {
  assigned?: number
  returned?: number
  expires?: string
  declared?: boolean
  due?: string
}): PurchaseStage {
  return purchaseStage(
    {
      lineCount: 3,
      assignedCount: input.assigned ?? 0,
      returnedCount: input.returned ?? 0,
      expiresAt: input.expires ?? future,
      paymentDeclaredAt: input.declared ? past : null,
      reviewDueAt: input.declared ? (input.due ?? future) : null,
    },
    NOW,
  )
}

describe('La etapa de una compra (BR-Y46)', () => {
  it('recién iniciada, con la reserva vigente: pendiente de pago', () => {
    expect(stage({})).toBe('awaiting_payment')
  })

  it('con el pago declarado: por confirmar, aunque la reserva original ya pasara', () => {
    expect(stage({ declared: true })).toBe('reported')
    expect(stage({ declared: true, expires: past })).toBe('reported')
  })

  it('vencido el plazo de revisión: requiere atención, nunca vencida', () => {
    expect(stage({ declared: true, due: past })).toBe('attention')
    expect(stage({ declared: true, due: past, expires: past })).toBe('attention')
  })

  it('sin pago declarado y con la reserva terminada: vencida', () => {
    expect(stage({ expires: past })).toBe('expired')
  })

  it('todo atendido: confirmada si alguna boleta quedó asignada, cancelada si ninguna', () => {
    expect(stage({ assigned: 3 })).toBe('confirmed')
    expect(stage({ assigned: 1, returned: 2 })).toBe('confirmed')
    expect(stage({ returned: 3 })).toBe('cancelled')
    // Lo declarado ya no cuenta cuando no queda nada pendiente.
    expect(stage({ returned: 3, declared: true, due: past })).toBe('cancelled')
  })

  it('atendida en parte: manda lo que queda pendiente', () => {
    expect(stage({ assigned: 1 })).toBe('awaiting_payment')
    expect(stage({ assigned: 1, declared: true })).toBe('reported')
    expect(stage({ assigned: 1, expires: past })).toBe('expired')
  })

  it('los seis nombres son los aprobados, para el comprador y para el vendedor', () => {
    expect(PURCHASE_STAGE_LABELS).toEqual({
      awaiting_payment: 'Pendiente de pago',
      reported: 'Por confirmar',
      confirmed: 'Compra confirmada',
      attention: 'Requiere atención',
      expired: 'Vencida',
      cancelled: 'Cancelada',
    })
    expect(Object.keys(PURCHASE_STAGE_TONES).sort()).toEqual([...PURCHASE_STAGES].sort())
    // Pendiente de pago avisa; por confirmar informa; confirmada es un resultado.
    expect(PURCHASE_STAGE_TONES).toMatchObject({
      awaiting_payment: 'warning',
      reported: 'info',
      confirmed: 'success',
    })
  })
})

describe('Cómo se presenta', () => {
  it('Pago → Confirmación → Mis boletas, y sin etapas si se cerró sin boletas', () => {
    expect(purchaseStepIndex('awaiting_payment')).toBe(0)
    expect(purchaseStepIndex('reported')).toBe(1)
    expect(purchaseStepIndex('attention')).toBe(1)
    expect(purchaseStepIndex('confirmed')).toBe(2)
    expect(purchaseStepIndex('expired')).toBeNull()
    expect(purchaseStepIndex('cancelled')).toBeNull()
    // Con el pago avisado y sin verificar, la primera etapa no dice «Pago» a secas.
    expect(purchaseFirstStepLabel('awaiting_payment')).toBe('Pago')
    expect(purchaseFirstStepLabel('reported')).toBe('Pago reportado')
    expect(purchaseFirstStepLabel('attention')).toBe('Pago reportado')
    expect(purchaseFirstStepLabel('confirmed')).toBe('Pago')
    expect(BUYER_COPY.purchase.next.body('María')).toBe(
      'María verificará tu pago. Cuando lo confirme, tus boletas aparecerán en Mis boletas y tu saldo se actualizará automáticamente.',
    )
  })

  it('una compra está en proceso mientras le quedan boletas por resolver', () => {
    expect(PURCHASE_STAGES.filter(isPurchaseOpen)).toEqual([
      'awaiting_payment',
      'reported',
      'attention',
    ])
  })

  it('la frase dice qué pasa y a quién le toca, y distingue quién canceló', () => {
    expect(purchasePhrase('awaiting_payment', 'María', null)).toBe(
      'Realiza el pago y envíale el comprobante a María.',
    )
    expect(purchasePhrase('reported', 'María', null)).toBe('Ya indicaste que realizaste un pago.')
    expect(purchasePhrase('cancelled', 'María', 'buyer')).toBe(
      'Cancelaste esta compra. Las boletas volvieron al catálogo.',
    )
    expect(purchasePhrase('cancelled', 'María', null)).toContain('María no te asignó')
    // Una compra por confirmar nunca se presenta pagada.
    for (const s of PURCHASE_STAGES) {
      expect(purchasePhrase(s, 'María', null), s).not.toMatch(/\bpagad[oa]\b/i)
    }
  })

  it('solo se cancela pendiente de pago, y solo si la base lo permite', () => {
    const base = { assignedCount: 0, catalogOpen: true }
    expect(purchaseActions({ ...base, stage: 'awaiting_payment', canCancel: true }).cancel).toBe(
      true,
    )
    expect(purchaseActions({ ...base, stage: 'awaiting_payment', canCancel: false }).cancel).toBe(
      false,
    )
    for (const s of ['reported', 'attention', 'confirmed', 'expired', 'cancelled'] as const) {
      expect(purchaseActions({ ...base, stage: s, canCancel: true }).cancel, s).toBe(false)
    }
  })

  it('por confirmar y requiere atención ofrecen contacto; cerrada, volver a intentarlo', () => {
    const base = { assignedCount: 0, canCancel: false, catalogOpen: true }
    expect(purchaseActions({ ...base, stage: 'reported' })).toMatchObject({
      contact: true,
      pay: true,
    })
    expect(purchaseActions({ ...base, stage: 'attention' })).toMatchObject({ contact: true })
    expect(purchaseActions({ ...base, stage: 'expired' })).toMatchObject({
      retry: true,
      pay: false,
    })
    expect(purchaseActions({ ...base, stage: 'cancelled' })).toMatchObject({ retry: true })
    // Con el catálogo cerrado no se ofrece volver a intentarlo: no hay dónde.
    expect(purchaseActions({ ...base, stage: 'expired', catalogOpen: false }).retry).toBe(false)
    expect(purchaseActions({ ...base, stage: 'confirmed' })).toMatchObject({
      viewTickets: true,
      pay: false,
      contact: false,
    })
  })
})

describe('Las boletas confirmadas, por vendedor y por compra (BR-Y56)', () => {
  const t = (id: string, seller: string, raffle: string, date: string) => ({
    id,
    sellerId: seller,
    sellerName: `Vendedor ${seller}`,
    raffleId: raffle,
    raffleName: `Rifa ${raffle}`,
    saleDate: date,
  })

  it('agrupa conservando el orden en que llegaron', () => {
    const groups = groupTickets([
      t('1', 'a', 'x', '2026-11-28'),
      t('2', 'a', 'x', '2026-11-28'),
      t('3', 'b', 'y', '2026-11-24'),
      t('4', 'a', 'x', '2026-11-26'),
    ])
    expect(groups.map((g) => [g.sellerName, g.count])).toEqual([
      ['Vendedor a', 3],
      ['Vendedor b', 1],
    ])
    expect(groups[0]!.purchases.map((p) => p.tickets.map((x) => x.id))).toEqual([['1', '2'], ['4']])
  })

  it('las boletas de otro vendedor nunca caen en el grupo de este', () => {
    const groups = groupTickets([t('1', 'a', 'x', '2026-11-28'), t('2', 'b', 'x', '2026-11-28')])
    expect(groups).toHaveLength(2)
    expect(groups.every((g) => g.count === 1)).toBe(true)
  })

  it('las iniciales salen del nombre y del último apellido', () => {
    expect(initialsOf('María Torres')).toBe('MT')
    expect(initialsOf('Julián Andrés Vargas Ruiz')).toBe('JR')
    expect(initialsOf('Ana')).toBe('A')
    expect(initialsOf('  ')).toBe('')
  })
})

describe('Los textos del pago (BR-Y47, BR-Y53)', () => {
  const C = BUYER_COPY.purchase
  const receipt = C.whatsapp.receipt({
    sellerShortName: 'María',
    raffleName: 'Gran Premio',
    numbers: ['0248 / 1630', '0482 / 2701'],
    more: 0,
    value: '$240.000',
    reference: 'SUE8ZBP',
  })

  it('el mensaje del comprobante lleva vendedor, rifa, boletas, valor y referencia', () => {
    expect(receipt).toBe(
      [
        'Hola, María. Realicé un pago para mi compra de boletas.',
        '',
        'Rifa: Gran Premio',
        'Boletas: 0248 / 1630, 0482 / 2701',
        'Valor de la compra: $240.000',
        'Referencia: SUE8ZBP',
        '',
        'Adjunto el comprobante para que puedas verificar el pago. ¡Gracias!',
      ].join('\n'),
    )
  })

  it('dice el valor de la compra, nunca cuánto se transfirió', () => {
    expect(receipt).toContain('Valor de la compra: $240.000')
    expect(receipt).not.toMatch(/pagu[ée] \$|transfer[íi] \$|abon[ée] \$/i)
  })

  it('con muchas boletas nombra las primeras y cuenta las demás', () => {
    const long = C.whatsapp.receipt({
      sellerShortName: 'María',
      raffleName: 'Gran Premio',
      numbers: ['0001', '0002'],
      more: 38,
      value: '$4.800.000',
      reference: 'SUE8ZBP',
    })
    expect(long).toContain('Boletas: 0001, 0002 y 38 más')
  })

  it('la pregunta no declara ningún pago', () => {
    const question = C.whatsapp.question({
      sellerShortName: 'María',
      raffleName: 'Gran Premio',
      reference: 'SUE8ZBP',
    })
    expect(question).toContain('SUE8ZBP')
    expect(question).not.toMatch(/pag|comprobante|abon/i)
  })

  it('el mensaje del abono dice la boleta y su saldo, no un monto transferido', () => {
    const installment = C.whatsapp.installment({
      sellerShortName: 'María',
      raffleName: 'Gran Premio',
      ticket: '0482 / 2701',
      pending: '$60.000',
    })
    expect(installment).toContain('boleta 0482 / 2701')
    expect(installment).toContain('Saldo antes del abono: $60.000')
  })

  it('ningún texto de la pantalla dice que el dinero llegó, que el mensaje se envió o que quedó pagada', () => {
    const flatten = (value: unknown): string[] => {
      if (typeof value === 'string') return [value]
      if (typeof value === 'function') {
        return [String((value as (...a: unknown[]) => unknown)('María', 2))]
      }
      if (Array.isArray(value)) return value.flatMap(flatten)
      if (value && typeof value === 'object') return Object.values(value).flatMap(flatten)
      return []
    }
    const textos = [...flatten(C.checkout), ...flatten(C.phrase), ...flatten(C.detail)]
    const prohibidas = [
      /\bya pagu[ée]\b/i,
      /\bpagad[oa]\b/i,
      /\benviad[oa]\b/i,
      /\brecibid[oa]\b/i,
      /\bcomprobante (?:recibido|registrado)\b/i,
      /\bganador/i,
      /\bticket\b/i,
      // Nadie es «tu vendedora»: no se infiere el género de quien vende.
      /\bvendedora\b/i,
    ]
    for (const texto of textos) {
      for (const patron of prohibidas) expect(texto, texto).not.toMatch(patron)
    }
    // Una frase que termina en una hora no lleva otro punto (D-257).
    const plazo = C.detail.reviewUntil('María', '30 de nov de 2026, 10:14 a. m.')
    expect(plazo).not.toMatch(/\.\./)
    // Al terminar el plazo nada se libera solo (BR-Y49): la frase no lo insinúa.
    expect(plazo).not.toMatch(/liber|vence|volver/i)
    expect(C.checkout.receiptNote).toBe('Abrir WhatsApp no envía nada por ti ni registra tu pago.')
  })

  it('cancelar dice la consecuencia antes de confirmar, en singular y en plural', () => {
    expect(C.cancel.description(1)).toBe(
      'Tu boleta volverá al catálogo y otra persona podrá comprarla. No se puede deshacer.',
    )
    expect(C.cancel.description(3)).toBe(
      'Tus 3 boletas volverán al catálogo y otra persona podrá comprarlas. No se puede deshacer.',
    )
    expect(C.cancel.confirm).toBe('Cancelar compra')
    expect(C.cancel.keep).toBe('Conservar compra')
  })
})

describe('Los avisos del vendedor (BR-Y47, BR-Y49, BR-V05)', () => {
  const data = {
    buyer_first_name: 'Laura',
    reference: 'SUE8ZBP',
    pending_count: 2,
    raffle_name: 'Gran Premio',
  }
  const ID = '11111111-2222-3333-4444-555555555555'

  it('el pago declarado dice que el comprador lo INDICÓ y pide verificarlo', () => {
    const message = notificationMessage('buyer_request.payment_reported', data)
    expect(message).toBe(
      // D-281: la segunda frase es la del encargo P03.
      'Laura indicó que realizó un pago de la compra SUE8ZBP. Verifica el dinero recibido para confirmar su compra.',
    )
    // Pide VERIFICAR el dinero; no dice que Rifas lo recibió ni que llegó un comprobante.
    expect(message).not.toMatch(/recibimos|recibió|lleg[óo]|comprobante/i)
  })

  it('el recordatorio dice el motivo real y que las boletas siguen protegidas', () => {
    const message = notificationMessage('buyer_request.review_overdue', data)
    // D-281: «más de un día» era falso con un plazo distinto de 24 horas, y
    // «devuélvelas» invitaba a devolver con un pago avisado (I-232).
    expect(message).toContain('venció el plazo para revisar el pago que indicó Laura')
    expect(message).toContain('Sus boletas siguen protegidas hasta que la resuelvas.')
    expect(message).not.toContain('más de un día')
  })

  it('la cancelación dice que las boletas volvieron al catálogo', () => {
    expect(notificationMessage('buyer_request.cancelled', data)).toBe(
      'Laura canceló su compra SUE8ZBP. Sus boletas volvieron a tu catálogo.',
    )
  })

  it('el abono declarado nombra la boleta y, desde la 0095, al cliente del vendedor', () => {
    // Un aviso anterior a la 0095 no trae el nombre: sigue diciendo «Un cliente».
    const message = notificationMessage('buyer_purchase.payment_reported', {
      ticket_label: '0482 / 2701',
      raffle_name: 'Gran Premio',
    })
    expect(message).toContain('Un cliente reportó un nuevo abono')
    expect(message).toContain('boleta 0482 / 2701 de Gran Premio')
    expect(message).toContain('antes de registrarlo')
  })

  it('cada aviso lleva al objeto exacto', () => {
    expect(notificationHref('buyer_request.payment_reported', ID)).toBe(`/seller/carritos/${ID}`)
    expect(notificationHref('buyer_request.review_overdue', ID)).toBe(`/seller/carritos/${ID}`)
    expect(notificationHref('buyer_purchase.payment_reported', ID)).toBe(`/seller/tickets/${ID}`)
    expect(notificationHref('buyer_request.cancelled', ID)).toBeNull()
  })

  it('el aviso del teléfono no lleva nombres, números ni importes', () => {
    for (const kind of [
      'buyer_request.payment_reported',
      'buyer_request.review_overdue',
      'buyer_purchase.payment_reported',
    ]) {
      const push = pushMessageFor(kind, ID)
      const texto = `${push.title} ${push.body}`
      expect(texto, kind).not.toMatch(/Laura|SUE8ZBP|\$|\d{3,}/)
      expect(push.url, kind).toContain(ID)
      // Sin un identificador válido, a la lista: nunca a una dirección fabricada.
      expect(pushMessageFor(kind, 'no-es-un-id').url, kind).not.toContain('no-es-un-id')
    }
  })
})
