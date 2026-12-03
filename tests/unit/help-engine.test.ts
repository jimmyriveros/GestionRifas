import { beforeEach, describe, expect, it, vi } from 'vitest'

import { HELP_COPY } from '../../src/features/help/copy'
import {
  getHelp,
  HELP_CENTER_PATH,
  HELP_ENTRIES,
  helpAnchor,
  helpCenterGroups,
  helpForScreen,
  type HelpEntry,
} from '../../src/features/help/registry'
import {
  createTipTurn,
  dismissTip,
  isTipDismissed,
  pickTip,
  tipStorageKey,
} from '../../src/features/help/tips'

/**
 * Rifas Help Engine (D-282): el registro, lo que se enseña en cada pantalla, el
 * centro de ayuda y la memoria de los tips.
 */

const entries: readonly HelpEntry[] = HELP_ENTRIES

describe('el registro de ayudas', () => {
  it('cada ayuda tiene un identificador único y estable, con el rol delante', () => {
    const ids = entries.map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const entry of entries) {
      expect(entry.id.startsWith(`${entry.role}.`), entry.id).toBe(true)
      expect(entry.id).toMatch(/^[a-z]+(\.[a-z-]+)+$/)
      expect(entry.screen.startsWith(`${entry.role}.`), entry.id).toBe(true)
      expect(entry.version).toBeGreaterThanOrEqual(1)
      expect(entry.locale).toBe('es')
    }
  })

  it('cada ayuda tiene título y contenido, sin textos vacíos', () => {
    for (const entry of entries) {
      expect(entry.title.trim(), entry.id).not.toBe('')
      expect(entry.body.length, entry.id).toBeGreaterThan(0)
      for (const paragraph of [...entry.body, ...(entry.steps ?? [])]) {
        expect(paragraph.trim(), entry.id).not.toBe('')
      }
    }
  })

  it('las ayudas iniciales obligatorias del comprador están', () => {
    const titles = entries.filter((e) => e.role === 'buyer').map((e) => e.title)
    for (const title of [
      'Cómo funciona la compra',
      'Cuándo se reservan tus boletas',
      'Cómo iniciar sesión mientras compras',
      'Cómo activar tu cuenta',
      'Cómo realizar el pago',
      'Qué significa «Por confirmar»',
      'Qué significa «Requiere atención»',
      'Cómo realizar otro abono',
    ]) {
      expect(titles, title).toContain(title)
    }
  })

  it('las ayudas iniciales obligatorias del vendedor están', () => {
    const titles = entries.filter((e) => e.role === 'seller').map((e) => e.title)
    for (const title of [
      'Cómo confirmar una venta',
      'Qué significa «dinero recibido»',
      'Cómo usar «Pago total»',
      'Cómo repartir un pago',
      'Cómo ajustar los valores después de repartir',
      'Cómo rebajar el precio de una boleta',
      'Cómo registrar un abono',
      'Cómo compartir boletas con tu cliente',
      'Qué significa el plazo de revisión',
      'Qué hacer cuando no encuentras un pago',
    ]) {
      expect(titles, title).toContain(title)
    }
  })

  it('los textos siguen la guía: sin términos prohibidos ni promesas de envío', () => {
    const prohibited = [
      /\bticket/i,
      /\bdescuento/i,
      /\bganador/i,
      /\blink\b/i,
      /tu vendedora/i,
      /\benviado\b/i,
      /\bsolicitud/i,
      /\bcheckout\b/i,
    ]
    for (const entry of entries) {
      const text = [entry.title, ...entry.body, ...(entry.steps ?? [])].join(' ')
      for (const pattern of prohibited)
        expect(text, `${entry.id} · ${pattern}`).not.toMatch(pattern)
      // Dos puntos seguidos: una frase que acaba en «p. m.» más otro punto.
      expect(text, entry.id).not.toContain('..')
    }
  })

  it('un tip se enseña una vez; lo demás, cuando se pide', () => {
    for (const entry of entries) {
      if (entry.kind === 'tip') expect(entry.frequency, entry.id).toBe('once')
      if (entry.kind === 'inline') expect(entry.frequency, entry.id).toBe('always')
      if (entry.kind === 'contextual' || entry.kind === 'guide') {
        expect(entry.frequency, entry.id).toBe('on_demand')
      }
    }
  })

  it('lo que se toma de un texto ya aprobado es ese mismo texto, no una copia', () => {
    expect(getHelp('seller.sale.received-money.inline').body[0]).toBe(
      'Registra únicamente el dinero que ya recibiste.',
    )
    expect(getHelp('buyer.purchase.how').steps?.[1]).toBe(
      'Por confirmar: Tu vendedor verifica el dinero que recibió.',
    )
  })
})

describe('la ayuda de una pantalla', () => {
  it('trae solo lo consultable bajo demanda, lo más importante primero', () => {
    const sale = helpForScreen('seller.sale')
    expect(sale[0]?.id).toBe('seller.sale.confirm')
    expect(sale.every((entry) => entry.kind === 'contextual' || entry.kind === 'guide')).toBe(true)
    expect(sale.map((entry) => entry.id)).not.toContain('seller.sale.distribute.tip')
    expect(sale.map((entry) => entry.id)).not.toContain('seller.sale.received-money.inline')
    const priorities = sale.map((entry) => entry.priority)
    expect([...priorities].sort((a, b) => b - a)).toEqual(priorities)
  })

  it('una pantalla no enseña ayudas de otro rol', () => {
    for (const screen of [
      'seller.sale',
      'seller.installment',
      'buyer.purchase',
      'buyer.checkout',
      'seller.client',
      'staff.handover',
    ] as const) {
      const role = screen.split('.')[0]
      expect(
        helpForScreen(screen).every((entry) => entry.role === role),
        screen,
      ).toBe(true)
    }
  })
})

describe('el centro de ayuda', () => {
  it('agrupa por módulo las ayudas de un rol, sin las del otro', () => {
    const seller = helpCenterGroups('seller')
    const buyer = helpCenterGroups('buyer')
    expect(seller.map((group) => group.module)).toEqual(['Ventas pendientes', 'Abonos', 'Clientes'])
    expect(buyer.map((group) => group.module)).toEqual(['Tu compra', 'Tu cuenta', 'Tus boletas'])
    expect(seller.flatMap((g) => g.entries).every((entry) => entry.role === 'seller')).toBe(true)
    expect(buyer.flatMap((g) => g.entries).every((entry) => entry.role === 'buyer')).toBe(true)
  })

  it('un tip descartado se puede volver a consultar: su tema está en el centro', () => {
    const titles = helpCenterGroups('seller').flatMap((g) => g.entries.map((e) => e.title))
    expect(titles).toContain('Cómo repartir un pago')
    // El tip y la frase integrada no se repiten como preguntas.
    const ids = helpCenterGroups('seller').flatMap((g) => g.entries.map((e) => e.id))
    expect(ids).not.toContain('seller.sale.distribute.tip')
    expect(ids).not.toContain('seller.sale.received-money.inline')
  })

  it('cada rol tiene su dirección, y cada ayuda su ancla', () => {
    expect(HELP_CENTER_PATH).toEqual({ seller: '/seller/ayuda', buyer: '/comprador/ayuda' })
    expect(helpAnchor('seller.sale.payment-not-found')).toBe('seller-sale-payment-not-found')
    expect(helpAnchor('Ventas pendientes')).toBe('ventas-pendientes')
  })

  it('el botón de ayuda dice de qué es', () => {
    expect(HELP_COPY.toggle).toBe('Ayuda')
    expect(HELP_COPY.toggleAria('cómo confirmar la venta')).toBe('Ayuda: cómo confirmar la venta')
  })
})

describe('los tips', () => {
  const tip = getHelp('seller.sale.distribute.tip')

  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
      },
    })
  })

  it('el descarte es por persona y por versión de la ayuda', () => {
    expect(tipStorageKey('ana', tip)).toBe('rifas.help.ana.seller.sale.distribute.tip@1')
    expect(isTipDismissed('ana', tip)).toBe(false)
    dismissTip('ana', tip)
    expect(isTipDismissed('ana', tip)).toBe(true)
    // Otra persona en el mismo dispositivo no lo hereda.
    expect(isTipDismissed('beto', tip)).toBe(false)
    // Una versión nueva de la ayuda vuelve a ofrecerse.
    expect(isTipDismissed('ana', { id: tip.id, version: tip.version + 1 })).toBe(false)
  })

  it('sin almacenamiento disponible el tip no se enseña, y nada se rompe', () => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: () => {
          throw new Error('bloqueado')
        },
        setItem: () => {
          throw new Error('bloqueado')
        },
      },
    })
    expect(isTipDismissed('ana', tip)).toBe(true)
    expect(() => dismissTip('ana', tip)).not.toThrow()
  })

  it('entre varios que cumplen su condición se enseña uno: el de mayor prioridad', () => {
    expect(pickTip([])).toBeNull()
    expect(
      pickTip([
        { id: 'b', priority: 10 },
        { id: 'a', priority: 50 },
        { id: 'c', priority: 50 },
      ])?.id,
    ).toBe('a')
  })

  it('el turno pasa al siguiente cuando el primero se va, y avisa a quien escucha', () => {
    const turn = createTipTurn()
    const listener = vi.fn()
    turn.subscribe(listener)
    expect(turn.current()).toBeNull()
    const leaveLow = turn.enter({ id: 'bajo', priority: 1 })
    const leaveHigh = turn.enter({ id: 'alto', priority: 9 })
    expect(turn.current()).toBe('alto')
    leaveHigh()
    expect(turn.current()).toBe('bajo')
    leaveLow()
    expect(turn.current()).toBeNull()
    expect(listener).toHaveBeenCalledTimes(4)
  })
})
