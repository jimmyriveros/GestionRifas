import type { TicketPaymentStatus } from '@/lib/constants'

/**
 * Payment Allocation Editor (D-275, P02.1 / D-277): la lógica PURA con la que el
 * vendedor escribe lo que recibió por cada boleta, al confirmar una venta del
 * catálogo y al registrar un abono posterior. Sin React y sin red: la usan las
 * dos pantallas y las pruebas.
 *
 * LOS MONTOS POR BOLETA SON EL ÚNICO BORRADOR. El total que se registra se
 * DERIVA de ellos; no existe un segundo importe editable que pueda contradecirlos.
 * «Repartir un pago» solo escribe esos montos una vez y desaparece: el monto que
 * se repartió no queda como obligación (P02.1 §8).
 *
 * NO ES LA AUTORIDAD. Lo que se guarda lo deciden `seller_process_buyer_request`
 * (venta) y `create_payment` (abono), que vuelven a comprobar cada tope. Esto
 * sirve para que la pantalla diga antes lo que la base va a aceptar.
 *
 * Todo en pesos enteros (CLAUDE.md §6): no hay un solo decimal aquí.
 */

/** Qué se hace con una boleta de la compra en ESTA operación. */
export type EditorAction = 'assign' | 'return' | 'keep'

export type EditorLine = {
  id: string
  /** Su precio de venta. */
  price: number
  /**
   * Lo que ya tenía abonado antes de esta operación (abonos posteriores). En una
   * venta es 0. El tope de lo que puede recibir es `price - paid`: su saldo.
   */
  paid?: number
  /** Lo recibido por esta boleta en esta operación. */
  amount: number
  action: EditorAction
}

/** Lo máximo que puede recibir una boleta ahora: su saldo real. */
export function capOf(line: Pick<EditorLine, 'price' | 'paid'>): number {
  return Math.max(0, line.price - (line.paid ?? 0))
}

/**
 * Sin pagar, abonada o pagada: se deriva del dinero, nunca se elige (BR-F07). Es
 * una PROYECCIÓN de cómo quedaría la boleta, no un pago guardado.
 */
export function editorPaymentStatus(amount: number, price: number, paid = 0): TicketPaymentStatus {
  const total = paid + amount
  if (total <= 0) return 'unpaid'
  return total >= price ? 'paid' : 'partial'
}

// ---------------------------------------------------------------------------
// Lo que se escribe en un campo de dinero
// ---------------------------------------------------------------------------

export type AmountInputProblem = 'empty' | 'negative' | 'decimal' | 'invalid' | 'too_large'

export type ParsedAmount = { ok: true; value: number } | { ok: false; problem: AmountInputProblem }

/** Un tope sano para un campo de dinero: muy por encima de cualquier boleta. */
const AMOUNT_MAX = 999_999_999_999

/**
 * Lee lo que la persona ESCRIBIÓ, sin corregirlo. A diferencia de `parseCOP`, que
 * se queda con los dígitos, aquí un «-5» es negativo, un «12,5» lleva decimales y
 * un «12a» no es un número: cada caso se dice, y el texto se conserva tal cual
 * para que se pueda arreglar (P02.1 §8.5).
 *
 * Acepta «$», espacios y el punto de miles colombiano («120.000»).
 */
export function parseAmountInput(raw: string): ParsedAmount {
  const text = raw.replace(/\s/g, '').replace(/^\$/, '')
  if (text === '') return { ok: false, problem: 'empty' }
  if (/^-/.test(text) || /^\$?-/.test(raw.trim())) return { ok: false, problem: 'negative' }
  if (/^\d+$/.test(text) || /^\d{1,3}(\.\d{3})+$/.test(text)) {
    const value = Number(text.replace(/\./g, ''))
    if (!Number.isSafeInteger(value) || value > AMOUNT_MAX)
      return { ok: false, problem: 'too_large' }
    return { ok: true, value }
  }
  // «12,5», «12.5», «0,50»: pesos con decimales, que no existen aquí.
  if (/^\d[\d.]*[,.]\d{1,2}$/.test(text) || /,/.test(text)) return { ok: false, problem: 'decimal' }
  return { ok: false, problem: 'invalid' }
}

/** Cómo se escribe un monto en el campo después de aplicarlo: «120.000». */
export function amountText(value: number): string {
  return value.toLocaleString('es-CO', { maximumFractionDigits: 0, useGrouping: true })
}

export type EditorProblem = 'negative' | 'not_integer' | 'above_price'

/** Por qué un monto ya leído no sirve contra su tope, o `null`. Nunca se corrige solo. */
export function amountProblem(amount: number, cap: number): EditorProblem | null {
  if (!Number.isFinite(amount) || !Number.isInteger(amount)) return 'not_integer'
  if (amount < 0) return 'negative'
  if (amount > cap) return 'above_price'
  return null
}

// ---------------------------------------------------------------------------
// Repartir
// ---------------------------------------------------------------------------

/**
 * Reparte `total` entre boletas POR IGUAL, sin pasar del tope de ninguna
 * (V2-D-02). Lo que una boleta no puede recibir se reparte entre las demás, y el
 * residuo —lo que no da para un peso más a cada una— se asigna de a $1 en el
 * orden de las boletas. La misma entrada da siempre la misma salida.
 *
 * $340.000 entre tres de $120.000 = $113.334 + $113.333 + $113.333 (P02.1 §8.3).
 *
 * Devuelve los montos en el mismo orden y lo que SOBRÓ: `leftover > 0` significa
 * que el total supera lo que las boletas pueden recibir. No se trunca a
 * escondidas: quien llama decide qué decirle a la persona.
 */
export function splitEvenly(
  total: number,
  caps: readonly number[],
): { amounts: number[]; leftover: number } {
  const amounts = caps.map(() => 0)
  if (!Number.isSafeInteger(total) || total <= 0) return { amounts, leftover: 0 }
  let remaining = total

  for (;;) {
    const open = caps.map((cap, i) => (amounts[i]! < cap ? i : -1)).filter((i) => i >= 0)
    if (open.length === 0 || remaining <= 0) break
    const share = Math.floor(remaining / open.length)
    if (share === 0) {
      // Menos de un peso por boleta: el residuo, de a $1 en orden.
      for (const i of open) {
        if (remaining === 0) break
        amounts[i]! += 1
        remaining -= 1
      }
      break
    }
    for (const i of open) {
      const give = Math.min(share, caps[i]! - amounts[i]!)
      amounts[i]! += give
      remaining -= give
    }
  }
  return { amounts, leftover: remaining }
}

/** Todas las boletas que se asignan quedan pagadas: cada una recibe su saldo. */
export function markAllPaid<T extends EditorLine>(lines: readonly T[]): T[] {
  return lines.map((line) => (line.action === 'assign' ? { ...line, amount: capOf(line) } : line))
}

/**
 * Reparte un monto entre las boletas que se asignan, con el tope de cada una. Si
 * sobra, no cambia nada y devuelve el sobrante: un abono mayor que lo que se debe
 * no se acepta (BR-F12).
 */
export function distributeGlobal<T extends EditorLine>(
  lines: readonly T[],
  total: number,
): { lines: T[]; leftover: number } {
  const targets = lines.filter((line) => line.action === 'assign')
  const { amounts, leftover } = splitEvenly(total, targets.map(capOf))
  if (leftover > 0) return { lines: [...lines], leftover }
  const byId = new Map(targets.map((line, i) => [line.id, amounts[i]!]))
  return {
    lines: lines.map((line) =>
      byId.has(line.id) ? { ...line, amount: byId.get(line.id) ?? 0 } : line,
    ),
    leftover: 0,
  }
}

export type DistributionPreview =
  | { ok: true; amounts: Map<string, number> }
  | { ok: false; problem: 'empty' | 'invalid' | 'zero' | 'above'; max: number }

/**
 * Lo que mostraría «Repartir un pago» ANTES de aplicarlo. No cambia nada: si el
 * monto no sirve, dice por qué y cuál es el máximo.
 */
export function distributionPreview(
  lines: readonly EditorLine[],
  raw: string,
): DistributionPreview {
  const targets = lines.filter((line) => line.action === 'assign')
  const max = targets.reduce((sum, line) => sum + capOf(line), 0)
  const parsed = parseAmountInput(raw)
  if (!parsed.ok)
    return { ok: false, problem: parsed.problem === 'empty' ? 'empty' : 'invalid', max }
  if (parsed.value <= 0) return { ok: false, problem: 'zero', max }
  if (parsed.value > max) return { ok: false, problem: 'above', max }
  const { amounts } = splitEvenly(parsed.value, targets.map(capOf))
  return { ok: true, amounts: new Map(targets.map((line, i) => [line.id, amounts[i]!])) }
}

// ---------------------------------------------------------------------------
// Totales
// ---------------------------------------------------------------------------

export type EditorTotals = {
  assigned: number
  returned: number
  kept: number
  /** Lo que valen las boletas que se asignan. */
  value: number
  /** Lo que ya tenían abonado antes (abonos posteriores). */
  before: number
  /** Lo que se debía de ellas antes de esta operación: valor − abonado antes. */
  due: number
  /** Lo recibido por ellas en esta operación. */
  received: number
  /** Lo que queda por cobrar de ellas después: due − received. */
  balance: number
  paid: number
  partial: number
  unpaid: number
}

export function editorTotals(lines: readonly EditorLine[]): EditorTotals {
  const totals: EditorTotals = {
    assigned: 0,
    returned: 0,
    kept: 0,
    value: 0,
    before: 0,
    due: 0,
    received: 0,
    balance: 0,
    paid: 0,
    partial: 0,
    unpaid: 0,
  }
  for (const line of lines) {
    if (line.action === 'return') totals.returned += 1
    else if (line.action === 'keep') totals.kept += 1
    else {
      totals.assigned += 1
      totals.value += line.price
      totals.before += line.paid ?? 0
      totals.due += capOf(line)
      totals.received += line.amount
      totals[editorPaymentStatus(line.amount, line.price, line.paid ?? 0)] += 1
    }
  }
  totals.balance = totals.due - totals.received
  return totals
}

/**
 * La huella de lo que se va a guardar. Cambia con CUALQUIER cambio —un monto, un
 * precio, una acción, el cliente, la forma de pago—: con ella se decide si un
 * reintento es la misma operación (misma clave) o una nueva (clave nueva).
 */
export function operationFingerprint(input: {
  lines: readonly EditorLine[]
  client: string
  method: string
  date: string
  notes: string
}): string {
  return JSON.stringify([
    input.lines.map((line) => [line.id, line.action, line.amount, line.price]),
    input.client,
    input.method,
    input.date,
    input.notes.trim(),
  ])
}
