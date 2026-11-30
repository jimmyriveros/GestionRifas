import { describe, expect, it } from 'vitest'

import {
  amountProblem,
  capOf,
  distributeGlobal,
  distributionPreview,
  editorPaymentStatus,
  editorTotals,
  markAllPaid,
  operationFingerprint,
  parseAmountInput,
  splitEvenly,
  type EditorLine,
} from '@/features/payments/editor/rules'
import { SELLER_SALES_COPY } from '@/features/buyer-requests/sales-copy'
import { EDITOR_COPY } from '@/features/payments/editor/copy'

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

describe('Los ejemplos del encargo P02.1', () => {
  it('§8.1 marcar todas como pagadas respeta el precio de cada boleta: $345.000, no $360.000', () => {
    const lines = [line('a'), line('b', { price: 105_000 }), line('c')]
    const totals = editorTotals(markAllPaid(lines))
    expect(totals.received).toBe(345_000)
    expect(totals.balance).toBe(0)
    expect(totals.paid).toBe(3)
  })

  it('§8.3 repartir $340.000 entre tres de $120.000 no pierde un peso', () => {
    const lines = [line('a'), line('b'), line('c')]
    const preview = distributionPreview(lines, '340.000')
    expect(preview.ok).toBe(true)
    if (!preview.ok) return
    expect([...preview.amounts.values()]).toEqual([113_334, 113_333, 113_333])
    const applied = distributeGlobal(lines, 340_000)
    expect(editorTotals(applied.lines).received).toBe(340_000)
  })

  it('§8.4 después de repartir, cada valor se edita libre y el total se deriva', () => {
    const lines = [
      line('a', { amount: 100_000 }),
      line('b', { amount: 0 }),
      line('c', { amount: 110_000 }),
    ]
    const totals = editorTotals(lines)
    expect(totals.received).toBe(210_000)
    expect(totals.balance).toBe(150_000)
  })

  it('§12.1 un abono posterior: el tope es el saldo, y el saldo proyectado baja', () => {
    const abono = line('a', { price: 120_000, paid: 90_000, amount: 20_000 })
    expect(capOf(abono)).toBe(30_000)
    expect(amountProblem(30_000, capOf(abono))).toBeNull()
    expect(amountProblem(30_001, capOf(abono))).toBe('above_price')
    const totals = editorTotals([abono])
    expect(totals.due).toBe(30_000)
    expect(totals.balance).toBe(10_000)
    expect(totals.before).toBe(90_000)
    expect(editorPaymentStatus(20_000, 120_000, 90_000)).toBe('partial')
    expect(editorPaymentStatus(30_000, 120_000, 90_000)).toBe('paid')
    // «Pagar saldo» en un abono pone el saldo, no el precio.
    expect(markAllPaid([abono])[0]!.amount).toBe(30_000)
  })

  it('repartir entre saldos distintos llena cada uno sin pasarse', () => {
    const lines = [
      line('a', { price: 120_000, paid: 90_000 }),
      line('b', { price: 110_000 }),
      line('c', { price: 120_000, paid: 60_000 }),
    ]
    const preview = distributionPreview(lines, '150000')
    expect(preview.ok).toBe(true)
    if (!preview.ok) return
    expect([...preview.amounts.values()]).toEqual([30_000, 60_000, 60_000])
  })

  it('un reparto mayor que lo que se debe, vacío, cero o con letras no se aplica y dice el máximo', () => {
    const lines = [line('a'), line('b')]
    expect(distributionPreview(lines, '300.000')).toEqual({
      ok: false,
      problem: 'above',
      max: 240_000,
    })
    expect(distributionPreview(lines, '')).toMatchObject({ ok: false, problem: 'empty' })
    expect(distributionPreview(lines, '0')).toMatchObject({ ok: false, problem: 'zero' })
    expect(distributionPreview(lines, '12,5')).toMatchObject({ ok: false, problem: 'invalid' })
  })
})

describe('Lo que se escribe en un campo de dinero', () => {
  it('lee pesos enteros con o sin punto de miles y con «$»', () => {
    expect(parseAmountInput('120000')).toEqual({ ok: true, value: 120_000 })
    expect(parseAmountInput('120.000')).toEqual({ ok: true, value: 120_000 })
    expect(parseAmountInput('$ 1.200.000')).toEqual({ ok: true, value: 1_200_000 })
    expect(parseAmountInput('0')).toEqual({ ok: true, value: 0 })
  })

  it('dice qué pasa con lo que no es un valor válido, sin convertirlo', () => {
    expect(parseAmountInput('')).toEqual({ ok: false, problem: 'empty' })
    expect(parseAmountInput('   ')).toEqual({ ok: false, problem: 'empty' })
    expect(parseAmountInput('-5000')).toEqual({ ok: false, problem: 'negative' })
    expect(parseAmountInput('$-5')).toEqual({ ok: false, problem: 'negative' })
    expect(parseAmountInput('12,5')).toEqual({ ok: false, problem: 'decimal' })
    expect(parseAmountInput('12.5')).toEqual({ ok: false, problem: 'decimal' })
    expect(parseAmountInput('1000,00')).toEqual({ ok: false, problem: 'decimal' })
    expect(parseAmountInput('12a')).toEqual({ ok: false, problem: 'invalid' })
    expect(parseAmountInput('1.20.000')).toMatchObject({ ok: false })
    expect(parseAmountInput('99999999999999999')).toEqual({ ok: false, problem: 'too_large' })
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

  it('la revisión dice la consecuencia de vender sin abono, y no que se recibió dinero', () => {
    const texto = C.review.noPayment('Ana', 360_000)
    expect(texto).toContain('sin abono')
    expect(texto).toContain('$360.000')
    expect(texto).not.toMatch(/recibiste/i)
  })

  it('el éxito dice qué pasó con el cliente con las palabras del encargo', () => {
    expect(C.success.existingClient).toBe('Ya formaba parte de tus clientes.')
    expect(C.success.newClient('Camila Reyes')).toBe('Agregamos a Camila Reyes a tus clientes.')
    expect(C.success.share).toBe('Compartir boletas con el cliente')
    expect(C.success.back).toBe('Volver a Ventas pendientes')
    expect(C.success.pending(1)).toBe('Queda 1 boleta por atender en esta compra.')
    expect(C.success.lead(3, 'Darío López')).toBe('3 boletas asignadas a Darío López.')
  })

  it('la revisión resume los recuentos y calla los grupos vacíos', () => {
    expect(EDITOR_COPY.review.counts({ paid: 1, partial: 2, unpaid: 0, returned: 1 })).toBe(
      '1 pagada · 2 abonadas · 1 vuelve al catálogo',
    )
    expect(EDITOR_COPY.review.counts({ paid: 0, partial: 0, unpaid: 2, kept: 1 })).toBe(
      '2 sin pagar · 1 queda pendiente',
    )
  })

  it('los recuentos concuerdan en singular y plural', () => {
    expect(C.review.subtitle('Ana', 1, false)).toBe('Ana · 1 boleta')
    expect(C.review.subtitle('Ana', 3, true)).toBe('Ana (cliente nuevo) · 3 boletas')
    expect(C.editor.distributed(150_000, 3)).toBe('$150.000 repartidos entre 3 boletas.')
    expect(C.detail.resolvedBefore(1, 0)).toBe('1 boleta ya asignada en una operación anterior.')
  })

  it('no usa términos del glosario prohibidos ni promete lo que la aplicación no sabe', () => {
    const textos = JSON.stringify(C, (_key, value) =>
      typeof value === 'function' ? String(value) : value,
    )
    for (const patron of [
      /\bticket\b/i,
      /\bpedido/i,
      /\borden\b/i,
      /\benviado\b/i,
      /ganador/i,
      /Preparar para compartir/,
    ]) {
      expect(textos).not.toMatch(patron)
    }
  })
})
