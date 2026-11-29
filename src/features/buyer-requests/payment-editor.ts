import type { TicketPaymentStatus } from '@/lib/constants'

/**
 * Smart Payment Editor (D-275, BR-Y71..BR-Y73): la lógica PURA del editor con el
 * que el vendedor confirma una venta. Sin React y sin red: la usan la pantalla
 * y las pruebas.
 *
 * NO ES LA AUTORIDAD. Lo que se guarda lo decide `seller_process_buyer_request`,
 * que vuelve a comprobar cada tope. Esto sirve para que la pantalla diga antes
 * lo que la base va a aceptar, y para repartir un monto sin sorpresas.
 *
 * Todo en pesos enteros (CLAUDE.md §6): no hay un solo decimal aquí.
 */

/** Qué se hace con una boleta de la compra en ESTA operación. */
export type EditorAction = 'assign' | 'return' | 'keep'

export type EditorLine = {
  id: string
  /** Su precio de venta: el tope de lo que puede recibir. */
  price: number
  /** Lo recibido por esta boleta en esta operación. */
  amount: number
  action: EditorAction
}

/** Sin pagar, abonada o pagada: se deriva del monto, nunca se elige (BR-S). */
export function editorPaymentStatus(amount: number, price: number): TicketPaymentStatus {
  if (amount <= 0) return 'unpaid'
  return amount >= price ? 'paid' : 'partial'
}

/**
 * Reparte `total` entre boletas POR IGUAL, sin pasar del tope de ninguna
 * (V2-D-02). Lo que una boleta no puede recibir se reparte entre las demás, y el
 * residuo —lo que no da para un peso más a cada una— se asigna de a $1 en el
 * orden de las boletas. La misma entrada da siempre la misma salida.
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

export type EditorTotals = {
  assigned: number
  returned: number
  kept: number
  /** Lo que valen las boletas que se asignan. */
  value: number
  /** Lo recibido por ellas en esta operación. */
  received: number
  /** Lo que queda por cobrar de ellas. */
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
      totals.received += line.amount
      totals[editorPaymentStatus(line.amount, line.price)] += 1
    }
  }
  totals.balance = totals.value - totals.received
  return totals
}

export type EditorProblem = 'negative' | 'not_integer' | 'above_price'

/** Por qué un monto no sirve, o `null`. Nunca se corrige solo. */
export function amountProblem(amount: number, price: number): EditorProblem | null {
  if (!Number.isFinite(amount) || !Number.isInteger(amount)) return 'not_integer'
  if (amount < 0) return 'negative'
  if (amount > price) return 'above_price'
  return null
}

/** Todas las boletas que se asignan quedan pagadas; las demás no cambian. */
export function markAllPaid<T extends EditorLine>(lines: readonly T[]): T[] {
  return lines.map((line) => (line.action === 'assign' ? { ...line, amount: line.price } : line))
}

/**
 * Reparte un monto global entre las boletas que se asignan. Si sobra, no cambia
 * nada y devuelve el sobrante: un abono mayor que la venta no se acepta (BR-S).
 */
export function distributeGlobal<T extends EditorLine>(
  lines: readonly T[],
  total: number,
): { lines: T[]; leftover: number } {
  const targets = lines.filter((line) => line.action === 'assign')
  const { amounts, leftover } = splitEvenly(
    total,
    targets.map((line) => line.price),
  )
  if (leftover > 0) return { lines: [...lines], leftover }
  const byId = new Map(targets.map((line, i) => [line.id, amounts[i]!]))
  return {
    lines: lines.map((line) =>
      byId.has(line.id) ? { ...line, amount: byId.get(line.id) ?? 0 } : line,
    ),
    leftover: 0,
  }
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
