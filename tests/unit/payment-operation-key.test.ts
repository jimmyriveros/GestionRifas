import { describe, expect, it } from 'vitest'

import {
  forgetOperationId,
  OPERATION_KEY_TTL_MS,
  operationIdFor,
  paymentOperationFingerprint,
  type KeyStorage,
  type PaymentOperationData,
} from '@/features/payments/editor/operation-key'

function memoria(): KeyStorage & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  }
}

const base: PaymentOperationData = {
  clientId: '11111111-1111-4111-8111-111111111111',
  totalAmount: 50_000,
  allocations: [
    { ticketId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', amount: 30_000 },
    { ticketId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', amount: 20_000 },
  ],
  paymentDate: '2026-12-01',
  paymentMethod: 'cash',
  notes: '',
}

let n = 0
const nuevo = () => `id-${++n}`

describe('V2-P-17: el identificador de operación de un abono', () => {
  it('es el mismo para los mismos datos, en cualquier orden de boletas, y sobrevive a reabrir la pantalla', () => {
    const storage = memoria()
    const a = operationIdFor(base, { storage, now: 1_000, newId: nuevo })
    const b = operationIdFor(
      { ...base, allocations: [...base.allocations].reverse() },
      { storage, now: 2_000, newId: nuevo },
    )
    expect(b).toBe(a)
  })

  it('cambia con cualquier dato del abono: valor, boleta, fecha, forma o nota', () => {
    const storage = memoria()
    const a = operationIdFor(base, { storage, now: 1, newId: nuevo })
    for (const cambio of [
      { totalAmount: 51_000 },
      { allocations: [{ ticketId: base.allocations[0]!.ticketId, amount: 50_000 }] },
      { paymentDate: '2026-11-30' },
      { paymentMethod: 'transfer' },
      { notes: 'Nequi' },
    ]) {
      expect(operationIdFor({ ...base, ...cambio }, { storage, now: 2, newId: nuevo })).not.toBe(a)
    }
  })

  it('no guarda importes ni boletas en el navegador: solo el identificador y una huella', () => {
    const storage = memoria()
    operationIdFor(base, { storage, now: 1, newId: nuevo })
    const guardado = [...storage.data.values()].join('')
    expect(guardado).not.toContain('50000')
    expect(guardado).not.toContain('aaaaaaaa')
    expect(guardado).toMatch(/"fingerprint":"[0-9a-f]{8}"/)
  })

  it('se olvida al guardar, y vence sin usar a las 24 horas', () => {
    const storage = memoria()
    const a = operationIdFor(base, { storage, now: 1, newId: nuevo })
    forgetOperationId(base.clientId, storage)
    const b = operationIdFor(base, { storage, now: 2, newId: nuevo })
    expect(b).not.toBe(a)
    const c = operationIdFor(base, { storage, now: 2 + OPERATION_KEY_TTL_MS, newId: nuevo })
    expect(c).not.toBe(b)
  })

  it('ignora las boletas con $0 y los espacios de la nota', () => {
    expect(
      paymentOperationFingerprint({
        ...base,
        notes: '  ',
        allocations: [
          ...base.allocations,
          { ticketId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', amount: 0 },
        ],
      }),
    ).toBe(paymentOperationFingerprint(base))
  })
})
