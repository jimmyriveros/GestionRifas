/**
 * D-266: el carrito de quien todavía no ingresó —el orden de sus filas, «Deshacer»
 * en su sitio, la vuelta al navegador y lo que se anuncia—. Sin servidor ni base.
 *
 * Las frases se comparan con texto escrito a mano, nunca con la misma función que
 * las produce. El recorrido con navegador está en
 * `tests/e2e/carrito-anonimo.spec.ts` y su gemela móvil.
 */
import { beforeEach, describe, expect, it } from 'vitest'

import {
  cartRows,
  removalAnchor,
  restoreIndex,
  type CartNumbers,
  type RemovedTicket,
} from '@/features/buyers/anonymous-cart'
import { BUYER_COPY } from '@/features/buyers/copy'
import {
  insertLocalCartItem,
  readLocalCart,
  removeLocalCartItems,
} from '@/features/buyers/local-cart'

const A = BUYER_COPY.anonymous
const t = (daily: string, weekly: string | null = null): CartNumbers => ({ daily, weekly })
const keys = (rows: ReturnType<typeof cartRows>) =>
  rows.map((row) => (row.kind === 'ticket' ? `${row.position}:${row.key}` : `x:${row.key}`))

describe('las filas del carrito, con lo quitado en su sitio', () => {
  const items = [t('0102', '2002'), t('0103', '2003'), t('0104', '2004')]

  it('sin nada quitado, las boletas en su orden y numeradas desde 1', () => {
    expect(keys(cartRows(items, []))).toEqual(['1:0102/2002', '2:0103/2003', '3:0104/2004'])
  })

  it('una quitada se queda detrás de la fila que tenía delante; la numeración no la cuenta', () => {
    const removed: RemovedTicket[] = [
      { key: '0103/2003', item: t('0103', '2003'), afterKey: '0102/2002' },
    ]
    const rest = [items[0]!, items[2]!]
    expect(keys(cartRows(rest, removed))).toEqual(['1:0102/2002', 'x:0103/2003', '2:0104/2004'])
  })

  it('la primera quitada va arriba, y dos seguidas conservan su orden', () => {
    const removed: RemovedTicket[] = [
      { key: '0102/2002', item: t('0102', '2002'), afterKey: null },
      { key: '0103/2003', item: t('0103', '2003'), afterKey: '0102/2002' },
    ]
    expect(keys(cartRows([items[2]!], removed))).toEqual([
      'x:0102/2002',
      'x:0103/2003',
      '1:0104/2004',
    ])
  })

  it('si vuelve a estar —otra pestaña la agregó— deja de pintarse como quitada', () => {
    const removed: RemovedTicket[] = [
      { key: '0103/2003', item: t('0103', '2003'), afterKey: '0102/2002' },
    ]
    expect(keys(cartRows(items, removed))).toEqual(['1:0102/2002', '2:0103/2003', '3:0104/2004'])
  })

  it('una quitada cuya fila de referencia ya no existe va al final', () => {
    const removed: RemovedTicket[] = [
      { key: '0105/2005', item: t('0105', '2005'), afterKey: '9999/9999' },
    ]
    expect(keys(cartRows([items[0]!], removed))).toEqual(['1:0102/2002', 'x:0105/2005'])
  })

  it('una rifa de un número: la clave es solo ese número, con sus ceros', () => {
    expect(keys(cartRows([t('007'), t('101')], []))).toEqual(['1:007', '2:101'])
  })

  it('el ancla al quitar y la posición al deshacer', () => {
    const rows = cartRows(items, [])
    expect(removalAnchor(rows, '0102/2002')).toBeNull()
    expect(removalAnchor(rows, '0104/2004')).toBe('0103/2003')
    const after = cartRows(
      [items[0]!, items[2]!],
      [{ key: '0103/2003', item: t('0103', '2003'), afterKey: '0102/2002' }],
    )
    expect(restoreIndex(after, '0103/2003')).toBe(1)
  })
})

describe('Deshacer devuelve los mismos números al mismo sitio', () => {
  const SLUG = 'prueba-deshacer'
  beforeEach(() => window.localStorage.clear())

  it('vuelve a su posición, y no se repite si ya estaba', () => {
    window.localStorage.setItem(
      `rifas:carrito:${SLUG}`,
      JSON.stringify([t('0102', '2002'), t('0103', '2003'), t('0104', '2004')]),
    )
    removeLocalCartItems(SLUG, ['0103/2003'])
    expect(readLocalCart(SLUG).map((item) => item.daily)).toEqual(['0102', '0104'])

    expect(insertLocalCartItem(SLUG, t('0103', '2003'), 1)).toBe(true)
    expect(readLocalCart(SLUG)).toEqual([t('0102', '2002'), t('0103', '2003'), t('0104', '2004')])

    expect(insertLocalCartItem(SLUG, t('0103', '2003'), 0)).toBe(false)
    expect(readLocalCart(SLUG)).toHaveLength(3)
  })

  it('al quitar la última, el carrito queda vacío y deshacer la devuelve', () => {
    window.localStorage.setItem(`rifas:carrito:${SLUG}`, JSON.stringify([t('007')]))
    removeLocalCartItems(SLUG, ['007'])
    expect(window.localStorage.getItem(`rifas:carrito:${SLUG}`)).toBeNull()
    expect(insertLocalCartItem(SLUG, t('007'), 5)).toBe(true)
    expect(readLocalCart(SLUG)).toEqual([t('007')])
  })
})

describe('lo que se dice y lo que se anuncia', () => {
  it('quitar y deshacer, con la cantidad y el total de ahora', () => {
    expect(A.announceRemoved('0102 / 2002', 1, '$120.000')).toBe(
      'Quitaste la boleta 0102 / 2002. Queda 1 boleta, $120.000 en total.',
    )
    expect(A.announceRemoved('0102 / 2002', 3, '$360.000')).toBe(
      'Quitaste la boleta 0102 / 2002. Quedan 3 boletas, $360.000 en total.',
    )
    expect(A.announceRemoved('007', 0, '$0')).toBe(
      'Quitaste la boleta 007. Tu selección quedó vacía.',
    )
    expect(A.announceRestored('007', 2, '$100.000')).toBe(
      'Volviste a agregar la boleta 007. Tienes 2 boletas, $100.000 en total.',
    )
  })

  it('el resumen, los pasos y la numeración de cada boleta', () => {
    expect(A.summaryLine(2, '$120.000')).toBe('2 boletas × $120.000')
    expect(A.summaryLine(1, '$50.000')).toBe('1 boleta × $50.000')
    expect(A.ticketKicker(1)).toBe('Boleta 01')
    expect(A.ticketKicker(12)).toBe('Boleta 12')
    expect(A.steps.number(1, 3)).toBe('Paso 1 de 3: ')
    expect(A.barTotal(1)).toBe('Total · 1 boleta')
  })

  it('ningún texto del carrito promete una reserva, una disponibilidad o un envío', () => {
    const texts: string[] = []
    const collect = (value: unknown) => {
      if (typeof value === 'string') texts.push(value)
      else if (value && typeof value === 'object') Object.values(value).forEach(collect)
    }
    collect(A)
    expect(texts.length).toBeGreaterThan(20)
    expect(texts.join(' \n ')).not.toMatch(/disponible|reservamos|quedan reservad|enviada|apart/i)
    // Lo único sobre la reserva es que todavía no la hay.
    expect(A.notReservedTitle).toBe('Aún no están reservadas')
  })
})
