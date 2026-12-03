import { describe, expect, it } from 'vitest'

import {
  isLiveStaffNotification,
  NOTIFICATION_MENU_COPY,
} from '../../src/features/notifications/menu-copy'
import {
  buyerNotificationHref,
  buyerNotificationMessage,
  notificationHref,
  notificationMessage,
} from '../../src/features/notifications/text'
import { pushMessageFor } from '../../src/features/push/messages'

/**
 * Rifas Notification Engine (D-281): los textos y los destinos de los avisos de
 * P03. Las frases esperadas están escritas a mano, no con la función que las
 * produce.
 */

const ID = '89d1bb83-9894-426c-bf3a-109916c246b6'
const compra = {
  reference: 'SUE8ZBP',
  seller_name: 'Julián Pérez Gómez',
  seller_alias: null,
  raffle_name: 'Rifa Navidad 2026',
  line_count: 3,
  assigned_count: 2,
  returned_count: 0,
  pending_count: 1,
}

describe('avisos del vendedor', () => {
  it('una compra nueva dice quién, cuántas y que todavía no hay pago avisado', () => {
    expect(
      notificationMessage('buyer_request.submitted', {
        buyer_first_name: 'Darío',
        line_count: 2,
        raffle_name: 'Rifa Navidad 2026',
        reference: 'SUE8ZBP',
      }),
    ).toBe(
      'Darío inició una compra de 2 boletas de Rifa Navidad 2026. Referencia SUE8ZBP. Todavía no ha avisado de un pago.',
    )
  })

  it('el pago reportado pide verificar el dinero, y no dice que llegó', () => {
    const message = notificationMessage('buyer_request.payment_reported', {
      buyer_first_name: 'Darío',
      reference: 'SUE8ZBP',
    })
    expect(message).toBe(
      'Darío indicó que realizó un pago de la compra SUE8ZBP. Verifica el dinero recibido para confirmar su compra.',
    )
    expect(message).not.toMatch(/recibimos|recibió el pago|comprobante recibido|pagó\b/i)
  })

  it('el abono reportado nombra al cliente del vendedor y la boleta', () => {
    expect(
      notificationMessage('buyer_purchase.payment_reported', {
        client_first_name: 'Darío',
        ticket_label: '8585 / 5858',
        raffle_name: 'Rifa Navidad 2026',
      }),
    ).toBe(
      'Darío reportó un nuevo abono a la boleta 8585 / 5858 de Rifa Navidad 2026. Verifícalo en tu cuenta antes de registrarlo.',
    )
    // Un aviso anterior a la 0095 no trae el nombre.
    expect(
      notificationMessage('buyer_purchase.payment_reported', { ticket_label: '8585 / 5858' }),
    ).toBe(
      'Un cliente reportó un nuevo abono a la boleta 8585 / 5858. Verifícalo en tu cuenta antes de registrarlo.',
    )
  })

  it('«requiere atención» dice el motivo real, y no promete una duración', () => {
    const message = notificationMessage('buyer_request.review_overdue', {
      buyer_first_name: 'Darío',
      reference: 'SUE8ZBP',
    })
    expect(message).toBe(
      'Tienes una compra pendiente de revisar: venció el plazo para revisar el pago que indicó Darío (compra SUE8ZBP). Sus boletas siguen protegidas hasta que la resuelvas.',
    )
    expect(message).not.toContain('más de un día')
    expect(message).not.toMatch(/devu[eé]lv/i)
  })

  it('el segundo recordatorio es de la misma compra y dice qué hacer', () => {
    expect(
      notificationMessage('buyer_request.review_second_reminder', {
        buyer_first_name: 'Darío',
        reference: 'SUE8ZBP',
      }),
    ).toBe(
      'Recordatorio: la compra de Darío (SUE8ZBP) sigue pendiente de revisar. Revisa tu cuenta y confirma la venta, o marca que no encuentras el pago.',
    )
  })

  it('el escalamiento dice de quién y cuántas, y nada del cliente ni del dinero', () => {
    expect(
      notificationMessage('sales.attention_escalation', { seller_name: 'Julián Pérez', count: 3 }),
    ).toBe('Julián Pérez tiene 3 compras que requieren atención. Pídele que las revise.')
    expect(
      notificationMessage('sales.attention_escalation', { seller_name: 'Julián Pérez', count: 1 }),
    ).toBe('Julián Pérez tiene 1 compra que requiere atención. Pídele que la revise.')
    // Aunque el aviso trajera datos de más, la frase no los usa.
    const leaky = notificationMessage('sales.attention_escalation', {
      seller_name: 'Julián Pérez',
      count: 2,
      buyer_first_name: 'Darío',
      amount: 170000,
      reference: 'SUE8ZBP',
    })
    expect(leaky).not.toMatch(/Darío|170|SUE8ZBP/)
  })

  it('cada aviso lleva a su sitio', () => {
    expect(notificationHref('buyer_request.review_second_reminder', ID)).toBe(
      `/seller/carritos/${ID}`,
    )
    expect(notificationHref('sales.attention_escalation', ID, { audience: 'staff' })).toBe(
      `/owner/sellers/${ID}`,
    )
    expect(notificationHref('sales.attention_escalation', ID, { audience: 'team' })).toBe(
      `/seller/team/${ID}`,
    )
    expect(notificationHref('sales.attention_escalation', null, { audience: 'team' })).toBeNull()
    expect(notificationHref('team.sale', ID)).toBeNull()
  })

  it('solo los avisos de compras se anuncian al llegar con la pantalla abierta', () => {
    expect(isLiveStaffNotification('buyer_request.payment_reported')).toBe(true)
    expect(isLiveStaffNotification('buyer_purchase.payment_reported')).toBe(true)
    expect(isLiveStaffNotification('sales.attention_escalation')).toBe(true)
    expect(isLiveStaffNotification('team.sale')).toBe(false)
    expect(isLiveStaffNotification('lottery.result')).toBe(false)
  })
})

describe('avisos del comprador', () => {
  it('venta confirmada', () => {
    expect(buyerNotificationMessage('purchase.confirmed', { ...compra, pending_count: 0 })).toBe(
      '¡Tu compra fue confirmada! Ya puedes consultar tus boletas y pagos.',
    )
  })

  it('una confirmación parcial no se presenta como completa', () => {
    const message = buyerNotificationMessage('purchase.partially_confirmed', compra)
    expect(message).toBe('Julián confirmó 2 boletas de las 3 de tu compra. 1 sigue en proceso.')
    expect(message).not.toContain('fue confirmada')
    expect(
      buyerNotificationMessage('purchase.partially_confirmed', {
        ...compra,
        line_count: 5,
        assigned_count: 1,
        pending_count: 4,
      }),
    ).toBe('Julián confirmó 1 boleta de las 5 de tu compra. 4 siguen en proceso.')
  })

  it('usa el alias del vendedor si lo tiene, y nunca «tu vendedora»', () => {
    const message = buyerNotificationMessage('purchase.payment_not_found', {
      ...compra,
      seller_alias: 'Juli',
    })
    expect(message).toBe(
      'Juli necesita revisar tu pago. Escríbele o vuelve a enviarle el comprobante. Tus boletas siguen protegidas.',
    )
    expect(buyerNotificationMessage('purchase.payment_not_found', {})).toBe(
      'Tu vendedor necesita revisar tu pago. Escríbele o vuelve a enviarle el comprobante. Tus boletas siguen protegidas.',
    )
  })

  it('un abono registrado y una boleta pagada son dos frases distintas, sin importes', () => {
    const abono = buyerNotificationMessage('payment.registered', {
      seller_name: 'Julián Pérez',
      ticket_label: '8585 / 5858',
      ticket_count: 1,
      paid_count: 0,
    })
    expect(abono).toBe('Julián registró un abono a tu boleta 8585 / 5858.')
    expect(
      buyerNotificationMessage('payment.ticket_paid', {
        ticket_label: '8585 / 5858',
        ticket_count: 1,
      }),
    ).toBe('Tu boleta 8585 / 5858 quedó pagada.')
    expect(
      buyerNotificationMessage('payment.registered', { seller_name: 'Julián', ticket_count: 3 }),
    ).toBe('Julián registró un abono a 3 de tus boletas.')
    expect(buyerNotificationMessage('payment.ticket_paid', { ticket_count: 2 })).toBe(
      'Tus 2 boletas quedaron pagadas.',
    )
    expect(abono).not.toMatch(/\$|\d{2}\.\d{3}/)
  })

  it('compra vencida, cancelada y boletas devueltas dicen qué pasó y qué sigue', () => {
    expect(buyerNotificationMessage('purchase.expired', { ...compra, assigned_count: 0 })).toBe(
      'La reserva de tu compra SUE8ZBP terminó sin un pago y las boletas volvieron al catálogo. Puedes volver a intentarlo.',
    )
    expect(buyerNotificationMessage('purchase.expired', compra)).toBe(
      'La reserva de las boletas que faltaban de tu compra terminó sin un pago. Volvieron al catálogo.',
    )
    expect(
      buyerNotificationMessage('purchase.cancelled', { ...compra, reason: 'seller_inactive' }),
    ).toBe(
      'Julián ya no recibe compras, así que tu compra SUE8ZBP se canceló. No tienes que pagar por ella.',
    )
    // Devuelta por el vendedor: no se le dice que no tiene que pagar si ya pagó (I-232).
    expect(buyerNotificationMessage('purchase.cancelled', { ...compra, reason: 'returned' })).toBe(
      'Julián devolvió al catálogo las boletas de tu compra SUE8ZBP. Si ya habías pagado, escríbele.',
    )
    expect(
      buyerNotificationMessage('purchase.tickets_returned', { ...compra, operation_returned: 1 }),
    ).toBe(
      'Julián devolvió al catálogo 1 boleta de tu compra SUE8ZBP. Las demás siguen en proceso.',
    )
  })

  it('V2-P-18: la devolución de dinero se dice pendiente o confirmada, sin importes', () => {
    expect(buyerNotificationMessage('purchase.refund_pending', compra)).toBe(
      'Julián indicó que te devolverá el dinero de una boleta de tu compra SUE8ZBP. Tu boleta sigue protegida hasta que confirme la devolución.',
    )
    expect(
      buyerNotificationMessage('purchase.cancelled', { ...compra, resolution: 'refund_done' }),
    ).toBe(
      'Julián confirmó que te devolvió el dinero, y las boletas de tu compra SUE8ZBP volvieron al catálogo.',
    )
    expect(
      buyerNotificationMessage('purchase.tickets_returned', {
        ...compra,
        operation_returned: 1,
        resolution: 'refund_done',
      }),
    ).toBe(
      'Julián confirmó que te devolvió el dinero de 1 boleta de tu compra SUE8ZBP. Las demás siguen en proceso.',
    )
    // Las demás resoluciones dicen lo de siempre: devolver no es devolver dinero.
    expect(
      buyerNotificationMessage('purchase.cancelled', {
        ...compra,
        reason: 'returned',
        resolution: 'payment_not_found',
      }),
    ).toBe(
      'Julián devolvió al catálogo las boletas de tu compra SUE8ZBP. Si ya habías pagado, escríbele.',
    )
  })

  it('un tipo que esta versión no conoce se dice con honestidad', () => {
    expect(buyerNotificationMessage('algo.nuevo', {})).toBe('Tienes una novedad en tus compras.')
  })

  it('los enlaces llevan a la compra o a la boleta; lo que no se entiende, a «Mis boletas»', () => {
    expect(buyerNotificationHref('purchase', ID)).toBe(`/comprador/solicitudes/${ID}`)
    expect(buyerNotificationHref('ticket', ID)).toBe(`/comprador/boletas/${ID}`)
    expect(buyerNotificationHref('tickets', ID)).toBe('/comprador/boletas')
    expect(buyerNotificationHref('purchase', '../../owner')).toBe('/comprador/boletas')
    expect(buyerNotificationHref('purchase', null)).toBe('/comprador/boletas')
  })

  it('la bandeja vacía dice qué va a aparecer ahí', () => {
    expect(NOTIFICATION_MENU_COPY.emptyBuyer).toMatch(/^Aquí verás las novedades de tus compras/)
  })
})

describe('avisos en el teléfono (pantalla bloqueada)', () => {
  const kinds = [
    'buyer_request.submitted',
    'buyer_request.payment_reported',
    'buyer_request.review_overdue',
    'buyer_request.review_second_reminder',
    'buyer_purchase.payment_reported',
    'sales.attention_escalation',
  ]

  it('ninguno lleva nombres, importes, teléfonos ni cuentas', () => {
    for (const kind of kinds) {
      const message = pushMessageFor(kind, ID)
      const text = `${message.title} ${message.body}`
      expect(text, kind).not.toMatch(/\$|\d{3}[ .]\d{3}|Darío|Julián|Nequi|Bancolombia|@/)
      expect(message.url.startsWith('/'), kind).toBe(true)
    }
  })

  it('el segundo recordatorio sustituye al primero en el teléfono: mismo grupo', () => {
    expect(pushMessageFor('buyer_request.review_second_reminder', ID).tag).toBe(
      pushMessageFor('buyer_request.review_overdue', ID).tag,
    )
  })

  it('la compra nueva no apura: está pendiente de pago', () => {
    expect(pushMessageFor('buyer_request.submitted', ID)).toMatchObject({
      title: 'Tienes una compra nueva',
      body: 'Todavía está pendiente de pago. Abre Rifas para verla.',
      url: `/seller/carritos/${ID}`,
    })
  })

  it('el escalamiento no dice de quién ni cuántas', () => {
    const message = pushMessageFor('sales.attention_escalation', ID)
    expect(message.title).toBe('Hay compras que requieren atención')
    expect(`${message.title} ${message.body}`).not.toMatch(/\d/)
  })
})

describe('la salida de un vendedor (V2-P-15, D-292)', () => {
  it('quien recibe lee de quién y cuántos, y llega a su cartera', () => {
    expect(
      notificationMessage('seller.handover_received', {
        from_name: 'Julián Pérez',
        tickets: 12,
        clients: 5,
      }),
    ).toBe('Ahora atiendes a 5 clientes de Julián Pérez, con 12 boletas.')
    expect(
      notificationMessage('seller.handover_received', {
        from_name: 'Julián Pérez',
        tickets: 1,
        clients: 1,
      }),
    ).toBe('Ahora atiendes a 1 cliente de Julián Pérez, con 1 boleta.')
    expect(
      notificationMessage('seller.handover_received', {
        from_name: 'Julián',
        tickets: 3,
        clients: 0,
      }),
    ).toBe('Ahora tienes 3 boletas que eran de Julián.')
    expect(notificationHref('seller.handover_received', ID)).toBe('/seller/clients')
    expect(isLiveStaffNotification('seller.handover_received')).toBe(false)
  })

  it('el comprador lee quién lo atiende ahora, de qué rifa, y que revise dónde pagarle', () => {
    expect(
      buyerNotificationMessage('purchase.seller_changed', {
        seller_name: 'Laura Gómez',
        seller_alias: null,
        tickets: 2,
        raffles: ['Rifa Navidad 2026'],
      }),
    ).toBe(
      'Laura atenderá ahora tus boletas de Rifa Navidad 2026. Antes de tu próximo abono, revisa en Rifas dónde pagarle.',
    )
    const dos = buyerNotificationMessage('purchase.seller_changed', {
      seller_name: 'Laura Gómez',
      seller_alias: 'Oficina principal',
      tickets: 3,
      raffles: ['Rifa A', 'Rifa B', 'Rifa C'],
    })
    expect(dos).toBe(
      'Oficina principal atenderá ahora tus boletas de Rifa A, Rifa B y Rifa C. Antes de tu próximo abono, revisa en Rifas dónde pagarle.',
    )
    expect(dos).not.toMatch(/\$|\d{3}[ .]\d{3}|Nequi|Bancolombia/)
    // Sin cuentas ni importes; y sin la rifa, la frase sigue completa.
    expect(buyerNotificationMessage('purchase.seller_changed', { seller_name: 'Laura' })).toBe(
      'Laura atenderá ahora tus boletas. Antes de tu próximo abono, revisa en Rifas dónde pagarle.',
    )
    expect(buyerNotificationHref('tickets', ID)).toBe('/comprador/boletas')
  })

  it('en el teléfono del comprador es genérico: ni el vendedor ni sus cuentas', () => {
    const message = pushMessageFor('purchase.seller_changed', ID, 'tickets')
    expect(message).toMatchObject({
      title: 'Hay novedades en tus boletas',
      body: 'Abre Rifas para ver quién te atiende ahora y dónde pagarle.',
      url: '/comprador/boletas',
    })
  })
})
