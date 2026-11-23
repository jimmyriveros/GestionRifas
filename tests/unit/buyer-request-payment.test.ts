/**
 * «Cómo pagar» (D-267, BR-Y31, BR-Y32): qué enseña el bloque en cada estado de
 * la solicitud, qué dato se copia de cada cuenta y qué dice el mensaje de
 * WhatsApp. Lógica pura: las reglas de acceso están en
 * `tests/db/buyer-payment-accounts.test.ts` y el recorrido, en la E2E.
 */
import { describe, expect, it } from 'vitest'

import { BUYER_COPY } from '@/features/buyers/copy'
import {
  requestPaymentView,
  shouldLoadPaymentAccounts,
  whatsappIntentFor,
  type PaymentAccountsResult,
  type RequestPaymentAccount,
  type RequestPaymentView,
} from '@/features/buyers/request-payment'
import { accountDestination, accountLine } from '@/features/payment-accounts/accounts'
import type { BuyerRequestState } from '@/lib/constants'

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

const loaded: PaymentAccountsResult = { status: 'loaded', accounts: ALL }

function view(
  state: BuyerRequestState,
  overrides: Partial<Parameters<typeof requestPaymentView>[0]> = {},
): RequestPaymentView {
  return requestPaymentView({
    state,
    reservationOver: false,
    catalogOpen: true,
    assignedCount: 0,
    accounts: loaded,
    ...overrides,
  })
}

describe('Qué enseña el bloque (BR-Y31, BR-Y32)', () => {
  it('nueva, con la reserva vigente, el catálogo abierto y cuentas: las cuentas, en su orden', () => {
    expect(view('new')).toEqual({ kind: 'pay', accounts: ALL })
  })

  it('sin cuentas activas y con la lectura fallida son dos cosas distintas', () => {
    expect(view('new', { accounts: { status: 'loaded', accounts: [] } })).toEqual({
      kind: 'no-accounts',
    })
    expect(view('new', { accounts: { status: 'error' } })).toEqual({ kind: 'accounts-error' })
  })

  it('la reserva vencida manda sobre las cuentas, aunque se hayan cargado', () => {
    expect(view('expired', { accounts: { status: 'skipped' } })).toEqual({
      kind: 'expired',
      assigned: 0,
    })
    // Vence con la pantalla abierta: el reloj ajustado a la base lo ve antes de recargar.
    expect(view('new', { reservationOver: true })).toEqual({ kind: 'expired', assigned: 0 })
    expect(view('partial', { reservationOver: true, assignedCount: 1 })).toEqual({
      kind: 'expired',
      assigned: 1,
    })
  })

  it('atendida en parte: consultar y contactar, sin cuentas', () => {
    expect(view('partial', { assignedCount: 1, accounts: { status: 'skipped' } })).toEqual({
      kind: 'partial',
    })
  })

  it('atendida: sus compras, sin cuentas; con todas devueltas, nada que pagar', () => {
    expect(view('done', { assignedCount: 2, accounts: { status: 'skipped' } })).toEqual({
      kind: 'done',
      assigned: 2,
    })
    expect(view('done', { assignedCount: 0, accounts: { status: 'skipped' } })).toEqual({
      kind: 'done',
      assigned: 0,
    })
    // Una solicitud atendida no cambia por el reloj.
    expect(view('done', { reservationOver: true, assignedCount: 1 }).kind).toBe('done')
  })

  it('el catálogo cerrado o el vendedor inactivo: confirmar antes de pagar', () => {
    expect(view('new', { catalogOpen: false, accounts: { status: 'skipped' } })).toEqual({
      kind: 'closed',
    })
    // Lo vencido y lo atendido se dicen igual, con el catálogo cerrado o abierto.
    expect(view('expired', { catalogOpen: false }).kind).toBe('expired')
    expect(view('partial', { catalogOpen: false }).kind).toBe('partial')
  })

  it('solo se piden las cuentas cuando la solicitud puede invitar a pagar', () => {
    const states: BuyerRequestState[] = ['new', 'partial', 'expired', 'done']
    expect(states.map((s) => shouldLoadPaymentAccounts(s, true))).toEqual([
      true,
      false,
      false,
      false,
    ])
    expect(shouldLoadPaymentAccounts('new', false)).toBe(false)
  })

  it('solo «pay» lleva cuentas', () => {
    const vistas: RequestPaymentView[] = [
      view('new', { accounts: { status: 'loaded', accounts: [] } }),
      view('new', { accounts: { status: 'error' } }),
      view('expired'),
      view('new', { catalogOpen: false }),
      view('partial'),
      view('done', { assignedCount: 1 }),
    ]
    for (const v of vistas) expect('accounts' in v).toBe(false)
  })
})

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

describe('El mensaje de WhatsApp y los textos', () => {
  const input = {
    sellerShortName: 'Carlos',
    reference: 'SUE8ZBP',
    raffleName: 'Rifa Navidad',
    count: 2,
    numbers: ['0102 / 2002', '0103 / 2003'],
    more: 0,
  }

  it('identifica la solicitud y termina según lo que enseña el bloque', () => {
    expect(BUYER_COPY.requests.whatsappMessage(input)).toBe(
      'Hola, Carlos. Te envié la solicitud SUE8ZBP de «Rifa Navidad» con 2 boletas: 0102 / 2002, 0103 / 2003. ¿Me confirmas cómo pagarte?',
    )
    const cierres = {
      pay: 'Te escribo por el pago.',
      'no-accounts': '¿Me confirmas cómo pagarte?',
      'accounts-error': '¿Me confirmas cómo pagarte?',
      expired: '¿Me confirmas si siguen disponibles antes de pagarte?',
      closed: '¿Me confirmas si siguen disponibles antes de pagarte?',
      partial: 'Quiero hacerte una consulta sobre ella.',
      done: 'Quiero hacerte una consulta sobre ella.',
    } as const
    const vistas: Record<keyof typeof cierres, RequestPaymentView> = {
      pay: { kind: 'pay', accounts: ALL },
      'no-accounts': { kind: 'no-accounts' },
      'accounts-error': { kind: 'accounts-error' },
      expired: { kind: 'expired', assigned: 0 },
      closed: { kind: 'closed' },
      partial: { kind: 'partial' },
      done: { kind: 'done', assigned: 1 },
    }
    for (const [kind, cierre] of Object.entries(cierres)) {
      const message = BUYER_COPY.requests.whatsappMessage({
        ...input,
        intent: whatsappIntentFor(vistas[kind as keyof typeof cierres]),
      })
      expect(message, kind).toContain('SUE8ZBP')
      expect(message.endsWith(cierre), kind).toBe(true)
    }
  })

  it('ningún texto dice que se pagó, se envió o se recibió por copiar o abrir el chat', () => {
    const P = BUYER_COPY.payment
    const textos = [
      ...Object.values(P).flatMap((value) => {
        if (typeof value === 'string') return [value]
        if (typeof value === 'function')
          return [(value as (...a: unknown[]) => string)('Carlos', 2)]
        return Object.values(value as Record<string, string>)
      }),
      ...(['payment', 'how-to-pay', 'confirm', 'follow-up'] as const).map((intent) =>
        BUYER_COPY.requests.whatsappMessage({ ...input, intent }),
      ),
    ]
    const prohibidas = [
      /\bya pagu[ée]\b/i,
      // «Atendida no quiere decir pagada» es justo la aclaración contraria.
      /(?<!quiere decir )\bpagad[oa]\b/i,
      /\benviad[oa]\b/i,
      /\brecibid[oa]\b/i,
      /\bganador/i,
      /\bticket\b/i,
      /\bcomprobante (?:recibido|registrado)\b/i,
    ]
    for (const texto of textos) {
      for (const patron of prohibidas) expect(texto, texto).not.toMatch(patron)
    }
  })

  it('cada botón de copiar dice qué copia', () => {
    expect(BUYER_COPY.payment.copy).toEqual({
      phone: 'Copiar celular',
      accountNumber: 'Copiar número de cuenta',
      breb: 'Copiar llave',
      other: 'Copiar identificador',
    })
  })
})
