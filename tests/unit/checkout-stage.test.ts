import { describe, expect, it } from 'vitest'

import {
  checkoutPaths,
  checkoutStepStates,
  firstNameOf,
  maskEmail,
  parseReadyKind,
} from '../../src/features/buyers/checkout/stage'
import { BUYER_COPY } from '../../src/features/buyers/copy'

/**
 * El Checkout Layout (P02.1 Final Refinement V2.2, D-279): las tres etapas se
 * dibujan igual con sesión y sin ella, «Tu cuenta» puede estar satisfecho desde
 * el principio y ningún parámetro de la dirección decide nada más que un título.
 */
describe('D-279 checkoutStepStates', () => {
  it('visitante en Selección: solo el primer paso activo, nada satisfecho', () => {
    expect(checkoutStepStates(1, false)).toEqual([
      { active: true, done: false },
      { active: false, done: false },
      { active: false, done: false },
    ])
  })

  it('con sesión en Selección: «Tu cuenta» satisfecho sin visitarlo', () => {
    expect(checkoutStepStates(1, true)).toEqual([
      { active: true, done: false },
      { active: false, done: true },
      { active: false, done: false },
    ])
  })

  it('en Tu cuenta, recién iniciada la sesión: activo y satisfecho a la vez', () => {
    expect(checkoutStepStates(2, true)[1]).toEqual({ active: true, done: true })
    expect(checkoutStepStates(2, false)[1]).toEqual({ active: true, done: false })
    expect(checkoutStepStates(2, false)[0]).toEqual({ active: false, done: true })
  })

  it('en Pago: Selección y Tu cuenta satisfechos; Pago nunca se marca satisfecho', () => {
    expect(checkoutStepStates(3, true)).toEqual([
      { active: false, done: true },
      { active: false, done: true },
      { active: true, done: false },
    ])
  })
})

describe('D-279 parseReadyKind', () => {
  it('solo acepta los dos valores conocidos', () => {
    expect(parseReadyKind('lista')).toBe('lista')
    expect(parseReadyKind('activada')).toBe('activada')
    expect(parseReadyKind(['activada', 'lista'])).toBe('activada')
    expect(parseReadyKind('reservada')).toBeNull()
    expect(parseReadyKind(undefined)).toBeNull()
    expect(parseReadyKind('<script>')).toBeNull()
  })
})

describe('D-279 maskEmail', () => {
  it('deja ver dos letras y el dominio', () => {
    expect(maskEmail('dario.lopez@correo.com')).toBe('da•••@correo.com')
    expect(maskEmail('ab@x.co')).toBe('a•••@x.co')
    expect(maskEmail('a@x.co')).toBe('a•••@x.co')
  })

  it('un dato sin arroba no se enseña', () => {
    expect(maskEmail('')).toBe('•••')
    expect(maskEmail('sinarroba')).toBe('•••')
  })
})

describe('D-279 direcciones del checkout', () => {
  it('Tu cuenta vuelve a sí misma con el título elegido', () => {
    expect(checkoutPaths.selection('vendedor-x1')).toBe('/catalogo/vendedor-x1/carrito')
    expect(checkoutPaths.account('vendedor-x1')).toBe('/catalogo/vendedor-x1/carrito/cuenta')
    expect(checkoutPaths.account('vendedor-x1', 'lista')).toBe(
      '/catalogo/vendedor-x1/carrito/cuenta?listo=lista',
    )
    expect(checkoutPaths.accountCart('vendedor-x1', 'activada')).toBe(
      '/comprador/carritos?catalogo=vendedor-x1&cuenta=activada',
    )
  })

  it('el saludo usa el primer nombre', () => {
    expect(firstNameOf('Darío López')).toBe('Darío')
    expect(firstNameOf('  Camila  ')).toBe('Camila')
  })
})

describe('D-279 textos del checkout', () => {
  const K = BUYER_COPY.checkout
  it('los tres pasos se llaman igual en todas partes', () => {
    expect([K.steps.selection, K.steps.account, K.steps.payment]).toEqual([
      'Selección',
      'Tu cuenta',
      'Pago',
    ])
  })

  it('nada de las dos primeras etapas promete una reserva', () => {
    expect(K.summary.notReserved).toBe(
      'Tus boletas aún no están reservadas. La reserva empieza al continuar al pago.',
    )
    expect(K.account.readyNote).toBe('Tu reserva comenzará al continuar.')
    expect(K.account.readyBody('Darío')).toBe(
      'Hola, Darío. Conservamos tus boletas. Ya puedes continuar con tu compra.',
    )
  })

  it('el reenvío no afirma que el correo se envió ni dice si la cuenta existe', () => {
    expect(K.account.resent).not.toMatch(/enviamos el correo|tu cuenta existe/i)
    expect(K.account.resent).toMatch(/^Si tu cuenta todavía no está activada/)
  })

  it('una boleta no disponible lo dice y no se cambia por otra', () => {
    expect(K.selection.unavailable).toBe(
      'Esta boleta ya no está disponible. Retírala para continuar.',
    )
    expect(K.selection.conflict(1)).toBe(
      'Una boleta dejó de estar disponible. Revisa tu selección.',
    )
    expect(K.selection.conflict(3)).toBe(
      '3 boletas dejaron de estar disponibles. Revisa tu selección.',
    )
  })
})
