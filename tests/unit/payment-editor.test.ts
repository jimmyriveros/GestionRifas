import { describe, expect, it } from 'vitest'

import {
  amountProblem,
  distributeGlobal,
  editorPaymentStatus,
  editorTotals,
  markAllPaid,
  operationFingerprint,
  splitEvenly,
  type EditorLine,
} from '@/features/buyer-requests/payment-editor'
import { SELLER_SALES_COPY } from '@/features/buyer-requests/sales-copy'

/**
 * Smart Payment Editor (D-275, BR-Y71..BR-Y73): la lógica pura con la que el
 * vendedor reparte lo que recibió. Todo en pesos enteros.
 */
const line = (id: string, over: Partial<EditorLine> = {}): EditorLine => ({
  id,
  price: 120_000,
  amount: 0,
  action: 'assign',
  ...over,
})

describe('El reparto por igual', () => {
  it('divide en partes iguales y es exacto al peso', () => {
    expect(splitEvenly(150_000, [120_000, 120_000, 120_000])).toEqual({
      amounts: [50_000, 50_000, 50_000],
      leftover: 0,
    })
  })

  it('el residuo se asigna de a $1 en el orden de las boletas, y la suma no pierde nada', () => {
    const { amounts, leftover } = splitEvenly(100_000, [120_000, 120_000, 120_000])
    expect(amounts).toEqual([33_334, 33_333, 33_333])
    expect(leftover).toBe(0)
    expect(amounts.reduce((a, b) => a + b, 0)).toBe(100_000)
  })

  it('ninguna boleta pasa de su precio: lo que no cabe en una va a las demás', () => {
    // Una rebajada a $60.000: se llena, y el resto se reparte entre las otras dos.
    const { amounts, leftover } = splitEvenly(240_000, [60_000, 120_000, 120_000])
    expect(amounts).toEqual([60_000, 90_000, 90_000])
    expect(leftover).toBe(0)
  })

  it('si el monto supera lo que las boletas pueden recibir, devuelve lo que sobra', () => {
    expect(splitEvenly(250_000, [120_000, 120_000])).toEqual({
      amounts: [120_000, 120_000],
      leftover: 10_000,
    })
  })

  it('con cero, negativo o no entero no reparte nada', () => {
    for (const total of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(splitEvenly(total, [120_000, 120_000]).amounts).toEqual([0, 0])
    }
  })

  it('la misma entrada da siempre la misma salida, también con importes de un peso', () => {
    expect(splitEvenly(2, [120_000, 120_000, 120_000]).amounts).toEqual([1, 1, 0])
    expect(splitEvenly(2, [120_000, 120_000, 120_000])).toEqual(
      splitEvenly(2, [120_000, 120_000, 120_000]),
    )
  })

  it('sobre mil combinaciones: nunca pasa un tope, nunca pierde ni inventa un peso', () => {
    let seed = 7
    const next = () => (seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648)
    for (let i = 0; i < 1_000; i += 1) {
      const caps = Array.from({ length: 1 + (next() % 6) }, () => 1 + (next() % 200_000))
      const max = caps.reduce((a, b) => a + b, 0)
      const total = next() % (max + 50_000)
      const { amounts, leftover } = splitEvenly(total, caps)
      amounts.forEach((amount, k) => {
        expect(amount).toBeGreaterThanOrEqual(0)
        expect(amount).toBeLessThanOrEqual(caps[k]!)
        expect(Number.isInteger(amount)).toBe(true)
      })
      expect(amounts.reduce((a, b) => a + b, 0) + leftover).toBe(total)
      expect(leftover).toBe(Math.max(0, total - max))
    }
  })
})

describe('El estado se deriva, no se elige', () => {
  it('sin pagar, abonada y pagada, sobre el precio de venta de esa boleta', () => {
    expect(editorPaymentStatus(0, 120_000)).toBe('unpaid')
    expect(editorPaymentStatus(1, 120_000)).toBe('partial')
    expect(editorPaymentStatus(119_999, 120_000)).toBe('partial')
    expect(editorPaymentStatus(120_000, 120_000)).toBe('paid')
    // Con una rebaja, el tope es el precio rebajado.
    expect(editorPaymentStatus(60_000, 60_000)).toBe('paid')
  })

  it('un monto que no sirve se dice, nunca se corrige', () => {
    expect(amountProblem(0, 120_000)).toBeNull()
    expect(amountProblem(120_000, 120_000)).toBeNull()
    expect(amountProblem(120_001, 120_000)).toBe('above_price')
    expect(amountProblem(-1, 120_000)).toBe('negative')
    expect(amountProblem(10.5, 120_000)).toBe('not_integer')
    expect(amountProblem(Number.NaN, 120_000)).toBe('not_integer')
  })
})

describe('Las acciones del editor', () => {
  it('marcar todas como pagadas no toca las que se devuelven ni las que quedan pendientes', () => {
    const lines = [line('a'), line('b', { action: 'return' }), line('c', { action: 'keep' })]
    expect(markAllPaid(lines).map((l) => l.amount)).toEqual([120_000, 0, 0])
  })

  it('distribuir reparte solo entre las que se asignan, y con un monto de más no cambia nada', () => {
    const lines = [line('a'), line('b', { action: 'return' }), line('c')]
    const ok = distributeGlobal(lines, 100_000)
    expect(ok.leftover).toBe(0)
    expect(ok.lines.map((l) => l.amount)).toEqual([50_000, 0, 50_000])

    const demasiado = distributeGlobal(lines, 300_000)
    expect(demasiado.leftover).toBe(60_000)
    expect(demasiado.lines.map((l) => l.amount)).toEqual([0, 0, 0])
  })

  it('los totales cuadran: valor − recibido = saldo, y cuentan cada estado', () => {
    const totals = editorTotals([
      line('a', { amount: 120_000 }),
      line('b', { amount: 40_000 }),
      line('c'),
      line('d', { action: 'return' }),
      line('e', { action: 'keep' }),
    ])
    expect(totals).toMatchObject({
      assigned: 3,
      returned: 1,
      kept: 1,
      value: 360_000,
      received: 160_000,
      balance: 200_000,
      paid: 1,
      partial: 1,
      unpaid: 1,
    })
  })

  it('la venta sin abono es válida: todo en cero y nada que impida confirmar', () => {
    const totals = editorTotals([line('a'), line('b')])
    expect(totals.received).toBe(0)
    expect(totals.assigned).toBe(2)
    expect(totals.unpaid).toBe(2)
  })
})

describe('La clave de la operación', () => {
  const base = {
    lines: [line('a', { amount: 50_000 }), line('b')],
    client: 'new:',
    method: 'transfer',
    date: '2026-11-29',
    notes: '',
  }

  it('la misma operación da la misma huella: un reintento no es una operación nueva', () => {
    expect(operationFingerprint(base)).toBe(operationFingerprint({ ...base, notes: '  ' }))
  })

  it('cambia con cualquier cambio: un peso, una acción, un precio, el cliente, la forma o la fecha', () => {
    const original = operationFingerprint(base)
    const variantes = [
      { ...base, lines: [line('a', { amount: 50_001 }), line('b')] },
      { ...base, lines: [line('a', { amount: 50_000 }), line('b', { action: 'return' as const })] },
      { ...base, lines: [line('a', { amount: 50_000, price: 100_000 }), line('b')] },
      { ...base, client: 'existing:1' },
      { ...base, method: 'cash' },
      { ...base, date: '2026-11-30' },
      { ...base, notes: 'nota' },
    ]
    for (const variante of variantes) expect(operationFingerprint(variante)).not.toBe(original)
  })
})

describe('Los textos del vendedor', () => {
  const C = SELLER_SALES_COPY

  it('un aviso de pago no se presenta como un pago, ni «No encuentro el pago» como una devolución', () => {
    expect(C.detail.declared('29 de nov')).toContain('el aviso no es un pago')
    expect(C.detail.declared('29 de nov de 2026, 03:50 p. m.')).not.toMatch(/\.\./)
    expect(C.exceptions.notFoundHint).toContain('Sus boletas siguen protegidas')
    expect(C.exceptions.notFoundHint).toContain('no se registra ningún pago')
    expect(C.summary.check).toContain('Un comprobante que te envíen no registra el pago.')
    expect(C.summary.atomic).toBe('Se guarda todo junto: si algo falla, no se guarda nada.')
  })

  it('los recuentos concuerdan en singular y plural, y un grupo vacío no se nombra', () => {
    expect(C.summary.paid(1)).toBe('1 boleta pagada')
    expect(C.summary.partial(2)).toBe('2 boletas abonadas')
    expect(C.summary.unpaid(1)).toBe('1 boleta sin pagar')
    expect(C.summary.returned(1)).toBe('1 boleta vuelve a tu catálogo')
    expect(C.summary.kept(2)).toBe('2 boletas quedan pendientes')
    expect(C.editor.distributed(150_000, 3)).toBe('$150.000 repartidos entre 3 boletas.')
  })

  it('no usa términos del glosario prohibidos ni promete lo que la aplicación no sabe', () => {
    const textos = JSON.stringify(C, (_key, value) =>
      typeof value === 'function' ? String(value) : value,
    )
    for (const patron of [/\bticket\b/i, /\bpedido/i, /\borden\b/i, /\benviado\b/i, /ganador/i]) {
      expect(textos).not.toMatch(patron)
    }
  })
})
