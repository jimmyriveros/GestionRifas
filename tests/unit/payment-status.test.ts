import { describe, expect, it } from 'vitest'

import { createPaymentSchema, updatePaymentAllocationSchema } from '@/features/payments/schemas'

/**
 * Las validaciones del registro y la correccion de un abono en el servidor
 * (CLAUDE.md 18, BR-F03, BR-F05, BR-P02). El reparto y el estado proyectado del
 * editor tienen sus pruebas en `payment-editor.test.ts` (P02.1, D-277).
 */

const UUID_A = '11111111-2222-4333-8444-555555555551'
const UUID_B = '11111111-2222-4333-8444-555555555552'
const UUID_C = '11111111-2222-4333-8444-555555555553'

describe('createPaymentSchema', () => {
  const base = {
    operationId: UUID_C,
    clientId: UUID_A,
    totalAmount: 50_000,
    paymentDate: '2026-08-03',
    paymentMethod: 'cash' as const,
    notes: '',
    allocations: [{ ticketId: UUID_B, amount: 50_000 }],
  }

  it('acepta un pago que cuadra', () => {
    expect(createPaymentSchema.safeParse(base).success).toBe(true)
  })

  it('rechaza que la suma no coincida con el total (BR-F05)', () => {
    const result = createPaymentSchema.safeParse({
      ...base,
      allocations: [{ ticketId: UUID_B, amount: 30_000 }],
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toContain('igual al valor del abono')
  })

  it('exige el identificador de la operación (V2-P-17, 0098)', () => {
    const { operationId: _omitido, ...sinClave } = base
    const result = createPaymentSchema.safeParse(sinClave)
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe(
      'Falta el identificador de la operación. Vuelve a cargar la página.',
    )
    expect(createPaymentSchema.parse(base).confirmNew).toBe(false)
  })

  it('rechaza importes decimales: el dinero es entero (BR-P02)', () => {
    expect(createPaymentSchema.safeParse({ ...base, totalAmount: 50_000.5 }).success).toBe(false)
  })

  // La asimetria con `updatePaymentAllocationSchema` es deliberada (D-158):
  // corregir a $0 un abono que ya existe si se puede; registrarlo de cero, no.
  it('rechaza importes menores o iguales a cero (BR-F03)', () => {
    expect(
      createPaymentSchema.safeParse({
        ...base,
        totalAmount: 0,
        allocations: [{ ticketId: UUID_B, amount: 0 }],
      }).success,
    ).toBe(false)
    expect(
      createPaymentSchema.safeParse({
        ...base,
        totalAmount: 50_000,
        allocations: [
          { ticketId: UUID_B, amount: 50_000 },
          { ticketId: UUID_C, amount: 0 },
        ],
      }).success,
    ).toBe(false)
  })

  it('rechaza un pago sin reparto', () => {
    expect(createPaymentSchema.safeParse({ ...base, allocations: [] }).success).toBe(false)
  })

  it('rechaza un metodo de pago inventado', () => {
    expect(createPaymentSchema.safeParse({ ...base, paymentMethod: 'bitcoin' }).success).toBe(false)
  })

  it('acepta un pago repartido entre varias boletas', () => {
    const result = createPaymentSchema.safeParse({
      ...base,
      totalAmount: 100_000,
      allocations: [
        { ticketId: UUID_B, amount: 60_000 },
        { ticketId: UUID_C, amount: 40_000 },
      ],
    })
    expect(result.success).toBe(true)
  })
})

describe('updatePaymentAllocationSchema (BR-F16)', () => {
  const base = {
    paymentId: UUID_A,
    ticketId: UUID_B,
    amount: 40_000,
    expectedAmount: 20_000,
  }

  it('acepta un valor entero positivo', () => {
    expect(updatePaymentAllocationSchema.safeParse(base).success).toBe(true)
  })

  it('acepta cero: asi se deshace un abono aplicado a la boleta equivocada (D-158)', () => {
    expect(updatePaymentAllocationSchema.safeParse({ ...base, amount: 0 }).success).toBe(true)
  })

  it('acepta cero tambien como valor esperado, para volver a subirlo (D-158)', () => {
    expect(
      updatePaymentAllocationSchema.safeParse({ ...base, amount: 30_000, expectedAmount: 0 })
        .success,
    ).toBe(true)
  })

  it('rechaza negativo, vacio y decimal (BR-F03, BR-P02)', () => {
    const negativo = updatePaymentAllocationSchema.safeParse({ ...base, amount: -1 })
    expect(negativo.success).toBe(false)
    expect(negativo.error?.issues[0]?.message).toBe('El valor no puede ser negativo.')

    expect(updatePaymentAllocationSchema.safeParse({ ...base, expectedAmount: -1 }).success).toBe(
      false,
    )
    expect(updatePaymentAllocationSchema.safeParse({ ...base, amount: 10.5 }).success).toBe(false)
    expect(updatePaymentAllocationSchema.safeParse({ ...base, amount: undefined }).success).toBe(
      false,
    )
  })

  it('exige los dos identificadores', () => {
    expect(
      updatePaymentAllocationSchema.safeParse({ ...base, paymentId: 'no-es-uuid' }).success,
    ).toBe(false)
    expect(
      updatePaymentAllocationSchema.safeParse({ ...base, ticketId: 'no-es-uuid' }).success,
    ).toBe(false)
  })
})
