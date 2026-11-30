'use client'

import { useCallback, useMemo, useState } from 'react'

import {
  amountText,
  capOf,
  editorTotals,
  parseAmountInput,
  type AmountInputProblem,
  type EditorAction,
  type EditorLine,
  type EditorTotals,
} from './rules'

/**
 * El borrador del Payment Allocation Editor (P02.1 §8): una fila por boleta con
 * lo que la persona ESCRIBIÓ. Es la única fuente de lo que se va a registrar; el
 * total, el saldo y los estados se derivan aquí, en cada pulsación, sin pedir
 * nada al servidor (§17).
 */

export type DraftRow<T> = {
  id: string
  price: number
  /** Lo abonado antes de esta operación (0 en una venta). */
  paid: number
  /** Lo escrito en «Recibido hoy», tal cual. */
  raw: string
  action: EditorAction
  /** Lo que la pantalla necesita para pintar la boleta. */
  data: T
}

export type DraftRowState<T> = DraftRow<T> & {
  /** Lo recibido, si lo escrito se pudo leer; 0 si no. */
  amount: number
  cap: number
  problem: AmountInputProblem | 'above' | null
}

export function initialRaw(amount: number): string {
  return amountText(amount)
}

function rowState<T>(row: DraftRow<T>): DraftRowState<T> {
  const cap = capOf(row)
  if (row.action !== 'assign') return { ...row, amount: 0, cap, problem: null }
  const parsed = parseAmountInput(row.raw)
  if (!parsed.ok) return { ...row, amount: 0, cap, problem: parsed.problem }
  return { ...row, amount: parsed.value, cap, problem: parsed.value > cap ? 'above' : null }
}

export type AllocationDraft<T> = {
  rows: DraftRowState<T>[]
  totals: EditorTotals
  /** Todas las boletas que se asignan tienen un valor que se puede registrar. */
  valid: boolean
  /** Lo que sale hacia la transacción: las filas como `EditorLine`. */
  lines: EditorLine[]
  setRaw: (id: string, raw: string) => void
  /** Al salir del campo, una cifra válida se escribe con su punto de miles. */
  tidy: (id: string) => void
  full: (id: string) => void
  fullAll: () => void
  apply: (amounts: ReadonlyMap<string, number>) => void
  setAction: (id: string, action: EditorAction) => void
  setPrice: (id: string, price: number) => void
  setAll: (action: EditorAction) => void
}

export function useAllocationDraft<T>(initial: () => DraftRow<T>[]): AllocationDraft<T> {
  const [draft, setDraft] = useState<DraftRow<T>[]>(initial)

  const rows = useMemo(() => draft.map(rowState), [draft])
  const lines = useMemo<EditorLine[]>(
    () =>
      rows.map((row) => ({
        id: row.id,
        price: row.price,
        paid: row.paid,
        amount: row.amount,
        action: row.action,
      })),
    [rows],
  )
  const totals = useMemo(() => editorTotals(lines), [lines])
  const valid = rows.every((row) => row.problem === null)

  const patch = useCallback((id: string, change: (row: DraftRow<T>) => DraftRow<T>) => {
    setDraft((current) => current.map((row) => (row.id === id ? change(row) : row)))
  }, [])

  return {
    rows,
    totals,
    valid,
    lines,
    setRaw: (id, raw) => patch(id, (row) => ({ ...row, raw })),
    tidy: (id) =>
      patch(id, (row) => {
        const parsed = parseAmountInput(row.raw)
        return parsed.ok ? { ...row, raw: amountText(parsed.value) } : row
      }),
    full: (id) => patch(id, (row) => ({ ...row, raw: amountText(capOf(row)) })),
    fullAll: () =>
      setDraft((current) =>
        current.map((row) =>
          row.action === 'assign' ? { ...row, raw: amountText(capOf(row)) } : row,
        ),
      ),
    apply: (amounts) =>
      setDraft((current) =>
        current.map((row) =>
          amounts.has(row.id) ? { ...row, raw: amountText(amounts.get(row.id) ?? 0) } : row,
        ),
      ),
    // Una boleta que sale de la operación conserva lo escrito: si vuelve, sigue ahí.
    setAction: (id, action) => patch(id, (row) => ({ ...row, action })),
    // Bajar el precio NO baja lo recibido: si ya no cabe, el error lo dice (§7.2).
    setPrice: (id, price) => patch(id, (row) => ({ ...row, price })),
    setAll: (action) => setDraft((current) => current.map((row) => ({ ...row, action }))),
  }
}
