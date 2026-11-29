/**
 * Las cuentas del vendedor que ve el comprador (D-267, BR-Y32): qué dato se copia
 * de cada una y qué dice su botón. Lógica pura. Cuándo se dan las cuentas lo
 * decide la base (`tests/db/purchase-v2.test.ts`); los textos del pago, en
 * `tests/unit/purchase-v2.test.ts`. */
import { describe, expect, it } from 'vitest'

import { BUYER_COPY } from '@/features/buyers/copy'
import type { RequestPaymentAccount } from '@/features/buyers/request-payment'
import { accountDestination, accountLine } from '@/features/payment-accounts/accounts'

const base = {
  holderName: 'Ana Torres',
  phone: null,
  bankName: null,
  accountType: null,
  accountNumber: null,
  identifier: null,
}
const NEQUI: RequestPaymentAccount = { ...base, sortOrder: 1, kind: 'nequi', phone: '300 123 4567' }
const DAVIPLATA: RequestPaymentAccount = {
  ...base,
  sortOrder: 2,
  kind: 'daviplata',
  phone: '+57 (301) 000-0007',
}
const BANK: RequestPaymentAccount = {
  ...base,
  sortOrder: 3,
  kind: 'bank',
  bankName: 'Banco de Bogotá',
  accountType: 'checking',
  accountNumber: '0012-345 678',
}
const BREB: RequestPaymentAccount = {
  ...base,
  sortOrder: 4,
  kind: 'breb',
  identifier: '@Maria.Gomez_01',
}
const OTHER: RequestPaymentAccount = {
  ...base,
  sortOrder: 5,
  kind: 'other',
  identifier: '0012-AbC/#',
}
const ALL = [NEQUI, DAVIPLATA, BANK, BREB, OTHER]

describe('El dato que se copia', () => {
  it('es el destino de cada forma, tal como se guardó', () => {
    expect(ALL.map(accountDestination)).toEqual([
      { field: 'phone', value: '300 123 4567' },
      { field: 'phone', value: '+57 (301) 000-0007' },
      { field: 'accountNumber', value: '0012-345 678' },
      { field: 'identifier', value: '@Maria.Gomez_01' },
      { field: 'identifier', value: '0012-AbC/#' },
    ])
  })

  it('no lleva el titular, el banco ni ningún texto añadido', () => {
    for (const account of ALL) {
      const destination = accountDestination(account)!
      expect(destination.value).not.toContain(account.holderName)
      expect(destination.value).not.toContain('Banco')
      expect(destination.value.trim()).toBe(destination.value)
    }
    // Sin «@» añadido ni minúsculas forzadas.
    expect(accountDestination({ ...BREB, identifier: 'MARIA123' })!.value).toBe('MARIA123')
  })

  it('una fila sin su dato no ofrece nada que copiar', () => {
    expect(accountDestination({ ...NEQUI, phone: null })).toBeNull()
    expect(accountDestination({ ...BANK, accountNumber: null })).toBeNull()
    expect(accountDestination({ ...OTHER, identifier: null })).toBeNull()
  })

  it('las funciones del vendedor siguen sirviendo con la cuenta sin etiqueta', () => {
    expect(accountLine(BANK)).toBe('Banco de Bogotá · Corriente · 0012-345 678 · Ana Torres')
    expect(accountLine(BREB)).toBe('Bre-B · @Maria.Gomez_01 · Ana Torres')
  })
})

describe('Los botones de copiar', () => {
  it('cada botón de copiar dice qué copia', () => {
    expect(BUYER_COPY.payment.copy).toEqual({
      phone: 'Copiar celular',
      accountNumber: 'Copiar número de cuenta',
      breb: 'Copiar llave',
      other: 'Copiar identificador',
    })
  })
})
