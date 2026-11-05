import { localItemKey } from './local-cart'

/**
 * Las filas del carrito de quien todavia no ingreso (D-266): sus boletas y, en el
 * MISMO sitio, las que acaba de quitar, cada una con su «Deshacer».
 *
 * Quitar escribe en el navegador al instante —la cantidad y el total cambian ya—,
 * pero la fila no desaparece: queda en su lugar diciendo que se quito, para que
 * deshacerlo no obligue a buscarla ni mueva el foco a otra parte de la pagina.
 * Esas filas viven solo en la pantalla; al recargar ya no estan, y la boleta
 * sigue quitada.
 *
 * Funciones puras: las prueba `tests/unit/anonymous-cart.test.ts`.
 */

export type CartNumbers = { daily: string; weekly: string | null }

/** Una boleta quitada y la fila detras de la que estaba (`null`: era la primera). */
export type RemovedTicket = { key: string; item: CartNumbers; afterKey: string | null }

export type CartRow =
  | { kind: 'ticket'; key: string; item: CartNumbers; position: number }
  | { kind: 'removed'; key: string; item: CartNumbers }

/**
 * Las boletas en el orden del navegador, con cada quitada detras de la fila que
 * tenia delante. Una quitada que vuelve a estar —otra pestaña la agrego— deja de
 * pintarse como quitada; una cuya fila de referencia ya no existe va al final.
 */
export function cartRows(
  items: readonly CartNumbers[],
  removed: readonly RemovedTicket[],
): CartRow[] {
  const present = items.map((item) => ({ key: localItemKey(item), item }))
  const presentKeys = new Set(present.map((entry) => entry.key))
  const ghosts = removed.filter((entry) => !presentKeys.has(entry.key))
  const known = new Set([...presentKeys, ...ghosts.map((entry) => entry.key)])

  const byAnchor = new Map<string | null, RemovedTicket[]>()
  const orphans: RemovedTicket[] = []
  for (const ghost of ghosts) {
    if (ghost.afterKey !== null && !known.has(ghost.afterKey)) {
      orphans.push(ghost)
      continue
    }
    const list = byAnchor.get(ghost.afterKey) ?? []
    list.push(ghost)
    byAnchor.set(ghost.afterKey, list)
  }

  const rows: CartRow[] = []
  const placed = new Set<string>()
  const placeAfter = (anchor: string | null) => {
    for (const ghost of byAnchor.get(anchor) ?? []) {
      if (placed.has(ghost.key)) continue
      placed.add(ghost.key)
      rows.push({ kind: 'removed', key: ghost.key, item: ghost.item })
      placeAfter(ghost.key)
    }
  }

  placeAfter(null)
  present.forEach((entry, index) => {
    placed.add(entry.key)
    rows.push({ kind: 'ticket', key: entry.key, item: entry.item, position: index + 1 })
    placeAfter(entry.key)
  })
  for (const ghost of [...orphans, ...ghosts]) {
    if (placed.has(ghost.key)) continue
    placed.add(ghost.key)
    rows.push({ kind: 'removed', key: ghost.key, item: ghost.item })
    placeAfter(ghost.key)
  }
  return rows
}

/** La fila que hay delante de `key`: ahi se queda la boleta al quitarla. */
export function removalAnchor(rows: readonly CartRow[], key: string): string | null {
  const index = rows.findIndex((row) => row.key === key)
  return index > 0 ? rows[index - 1]!.key : null
}

/** En que posicion del navegador vuelve la boleta al deshacer: cuantas boletas tiene delante. */
export function restoreIndex(rows: readonly CartRow[], key: string): number {
  let count = 0
  for (const row of rows) {
    if (row.key === key) return count
    if (row.kind === 'ticket') count += 1
  }
  return count
}
