// @vitest-environment node
/**
 * D-263: las reglas puras del portal del comprador —el campo «Correo o celular»,
 * el celular en E.164, la forma de cobro— y los dos avisos de una solicitud.
 *
 * Las frases se comparan con texto escrito a mano, nunca con la misma funcion
 * que las produce. El espejo con SQL esta en `tests/db/buyer-portal.test.ts`
 * (BY-01, BY-02).
 */
import { describe, expect, it } from 'vitest'

import {
  buyerNameProblem,
  buyerPaymentProblem,
  buyerPhoneProblem,
  formatE164,
  normalizeBuyerName,
  parseLoginIdentifier,
  toE164,
} from '@/features/buyers/rules'
import { notificationHref, notificationMessage } from '@/features/notifications/text'
import { pushMessageFor, pushPayloadJson } from '@/features/push/messages'

const AMBIGUOUS =
  'Escribe tu celular con el indicativo del país, por ejemplo +57 300 123 4567, o ingresa con tu correo.'

describe('BR-Y03: «Correo o celular» al ingresar', () => {
  it.each([
    ['Ana@Correo.com', { kind: 'email', email: 'ana@correo.com' }],
    ['  ana@correo.com ', { kind: 'email', email: 'ana@correo.com' }],
    ['300 123 4567', { kind: 'phone', phone: '+573001234567' }],
    ['3001234567', { kind: 'phone', phone: '+573001234567' }],
    ['573001234567', { kind: 'phone', phone: '+573001234567' }],
    ['+57 300 123 4567', { kind: 'phone', phone: '+573001234567' }],
    ['+58 (412) 123-4567', { kind: 'phone', phone: '+584121234567' }],
  ])('«%s» se entiende', (raw, expected) => {
    expect(parseLoginIdentifier(raw)).toEqual(expected)
  })

  it.each([
    ['', 'Escribe tu correo o tu celular.'],
    ['ana@', 'Revisa el correo: le falta algo.'],
    ['ana@correo', 'Revisa el correo: le falta algo.'],
    // Sin indicativo, solo un celular colombiano de diez cifras que empieza por 3.
    ['6011234567', AMBIGUOUS],
    ['1234567', AMBIGUOUS],
    ['ana', AMBIGUOUS],
    // Con +57, tiene que ser un celular colombiano.
    ['+57 601 123 4567', AMBIGUOUS],
  ])('«%s» se rechaza antes de llegar a Auth', (raw, message) => {
    expect(parseLoginIdentifier(raw)).toEqual({ kind: 'invalid', message })
  })
})

describe('BR-Y03: el celular del registro', () => {
  it.each([
    ['300 123 4567', 'CO', '+573001234567'],
    ['573001234567', 'CO', '+573001234567'],
    ['+58 412-123-4567', 'CO', '+584121234567'],
    ['0412 123 4567', 'VE', '+584121234567'],
    ['612 345 678', 'ES', '+34612345678'],
    ['   ', 'CO', null],
  ])('«%s» con %s queda %s', (raw, country, expected) => {
    expect(toE164(raw, country)).toBe(expected)
  })

  it('se lee con separadores si es colombiano, y tal cual si no', () => {
    expect(formatE164('+573001234567')).toBe('+57 300 123 4567')
    expect(formatE164('+584121234567')).toBe('+584121234567')
  })

  it.each([
    ['', 'Escribe tu celular.'],
    ['3001234567', 'Escribe el celular con el indicativo del país. Por ejemplo: +57 300 123 4567.'],
    ['+573001234', 'Un celular de Colombia tiene 10 cifras y empieza por 3.'],
    ['+576011234567', 'Un celular de Colombia tiene 10 cifras y empieza por 3.'],
    ['+573001234567', null],
    ['+5491112345678', null],
  ])('«%s»: %s', (phone, message) => {
    expect(buyerPhoneProblem(phone)).toBe(message)
  })
})

describe('BR-Y03: el nombre', () => {
  it.each([
    ['', 'Escribe tu nombre.'],
    [
      'Ana\tTorres',
      'El nombre tiene saltos de línea o caracteres invisibles. Escríbelo de nuevo en una sola línea.',
    ],
    [' Ana', 'Quita los espacios del principio y del final del nombre.'],
    ['A', 'Escribe tu nombre completo.'],
    ['x'.repeat(121), 'El nombre es demasiado largo. Usa 120 caracteres como máximo.'],
    ['Ana Torres', null],
  ])('«%s»', (name, message) => {
    expect(buyerNameProblem(name)).toBe(message)
  })

  it('se guarda sin espacios de más', () => {
    expect(normalizeBuyerName('  Ana   María  Torres ')).toBe('Ana María Torres')
  })
})

describe('BR-Y22: la forma de cobro centralizada', () => {
  it('hoy se asigna con o sin abono, sin pasarse del precio', () => {
    expect(buyerPaymentProblem('allow_unpaid', 0, 120000)).toBeNull()
    expect(buyerPaymentProblem('allow_unpaid', 120000, 120000)).toBeNull()
    expect(buyerPaymentProblem('allow_unpaid', 120001, 120000)).toBe(
      'El valor recibido no puede ser mayor que el precio de la boleta ($120.000).',
    )
    expect(buyerPaymentProblem('allow_unpaid', -1, 120000)).toBe(
      'El valor recibido no puede ser negativo.',
    )
  })

  it('las otras dos están escritas y responden, aunque ninguna pantalla las elige', () => {
    expect(buyerPaymentProblem('require_deposit', 0, 120000)).toBe(
      'Para asignar esta boleta hace falta un abono.',
    )
    expect(buyerPaymentProblem('require_deposit', 1, 120000)).toBeNull()
    expect(buyerPaymentProblem('require_full', 60000, 120000)).toBe(
      'Para asignar esta boleta hace falta el pago completo.',
    )
    expect(buyerPaymentProblem('require_full', 120000, 120000)).toBeNull()
    expect(buyerPaymentProblem('otra', 0, 120000)).toBe(
      'La forma de cobro de esta solicitud no es válida.',
    )
  })
})

describe('BR-Y15: los avisos de una solicitud al vendedor', () => {
  const REQUEST = '5ed02679-861d-4b84-8a0e-a7ebb4eb28ba'

  it('la campana dice quién, cuántas, de qué rifa y la referencia, y lleva al carrito', () => {
    expect(
      notificationMessage('buyer_request.submitted', {
        buyer_first_name: 'Sofía',
        line_count: 2,
        raffle_name: 'Rifa Navidad 2026',
        reference: 'SUE8ZBP',
      }),
    ).toBe(
      // D-281: para el vendedor es una compra (D-275), y todavía no hay pago avisado.
      'Sofía inició una compra de 2 boletas de Rifa Navidad 2026. Referencia SUE8ZBP. Todavía no ha avisado de un pago.',
    )
    expect(notificationMessage('buyer_request.submitted', { line_count: 1 })).toBe(
      'Alguien inició una compra de 1 boleta. Todavía no ha avisado de un pago.',
    )
    expect(notificationHref('buyer_request.submitted', REQUEST)).toBe(`/seller/carritos/${REQUEST}`)
  })

  it('el aviso del teléfono no lleva nombres, números ni importes (BR-V05)', () => {
    const payload = pushPayloadJson('buyer_request.submitted', REQUEST)
    expect(JSON.parse(payload)).toEqual({
      title: 'Tienes una compra nueva',
      body: 'Todavía está pendiente de pago. Abre Rifas para verla.',
      url: `/seller/carritos/${REQUEST}`,
      tag: `buyer-request-${REQUEST}`,
    })
    const { title, body } = JSON.parse(payload) as { title: string; body: string }
    expect(`${title} ${body}`).not.toMatch(/\$|\d|Sofía|SUE8ZBP/)
  })

  it('un identificador que no es un UUID no se convierte en una dirección', () => {
    expect(pushMessageFor('buyer_request.submitted', '../../owner').url).toBe('/seller/carritos')
    expect(pushMessageFor('buyer_request.submitted', null).url).toBe('/seller/carritos')
  })
})
