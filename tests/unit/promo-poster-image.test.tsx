// @vitest-environment node
/**
 * La boleta promocional `boleta_v1` (D-268, BR-Y35..BR-Y39): la matriz de
 * cantidades, rifas de uno y dos números, ceros, nombres largos, premios que
 * faltan, imágenes que faltan, ejemplo frente a real y un PNG de verdad.
 *
 * Con la fuente REAL del repositorio, como la prueba de la imagen semanal: lo
 * que se demuestra es que nada se sale del lienzo con las medidas de Geist.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import {
  assertPosterInput,
  fitPosterTitle,
  HERO_MIN_HEIGHT,
  posterLayout,
  PROMO_POSTER_SIZE,
  promoPosterImage,
  type PromoPosterInput,
} from '@/features/promo-posters/image/PromoPosterImage'
import { renderPromoPosterPng } from '@/features/promo-posters/image/render'
import { posterInputFrom, type PromoRenderPayload } from '@/features/promo-posters/payload'
import { sampleTicketNumbers } from '@/features/promo-posters/rules'
import { WEEKLY_RESULTS_FONTS_DIR } from '@/features/weekly-results/image/assets'
import { readFontMetrics, type FontMetrics } from '@/features/weekly-results/image/font-metrics'
import { raffleNameForImage, textWidth } from '@/features/weekly-results/image/WeeklyResultsImage'

let metrics: FontMetrics

beforeAll(() => {
  metrics = readFontMetrics(
    readFileSync(join(process.cwd(), WEEKLY_RESULTS_FONTS_DIR, 'Geist-Black.ttf')),
  )
})

afterEach(() => {
  vi.restoreAllMocks()
})

/** Un PNG de 1 × 1 como `data:` URI: lo que manda la base para una imagen del Dueño. */
const IMAGEN =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

function tickets(count: number, groups: 1 | 2 = 2) {
  return Array.from({ length: Math.min(count, 3) }, (_, index) => ({
    numbers:
      groups === 2
        ? [String(102 + index).padStart(4, '0'), String(2002 + index)]
        : [String(7 + index).padStart(3, '0')],
  }))
}

function input(overrides: Partial<PromoPosterInput> = {}): PromoPosterInput {
  const total = overrides.total ?? 5
  return {
    mode: 'real',
    raffleName: 'Sorteo Camioneta KIA 2027',
    groupNames: ['Diario', 'Semanal'],
    texts: {
      kicker: 'Premio mayor',
      dailyLabel: 'Premios diarios',
      weeklyLabel: 'Premios semanales',
    },
    categories: { main: true, daily: true, weekly: true },
    images: { main: IMAGEN, daily: IMAGEN, weekly: IMAGEN },
    portalHint: true,
    tickets: tickets(total),
    total,
    metrics,
    ...overrides,
  }
}

type AnyElement = ReactElement<Record<string, unknown> & { children?: ReactNode }>

function collect(node: ReactNode, elements: AnyElement[] = [], texts: string[] = []) {
  if (node === null || node === undefined || typeof node === 'boolean') return { elements, texts }
  if (typeof node === 'string' || typeof node === 'number') {
    texts.push(String(node).replaceAll(' ', ' '))
    return { elements, texts }
  }
  if (Array.isArray(node)) {
    for (const child of node) collect(child as ReactNode, elements, texts)
    return { elements, texts }
  }
  if (isValidElement(node)) {
    const element = node as AnyElement
    elements.push(element)
    collect(element.props.children, elements, texts)
  }
  return { elements, texts }
}

function tree(value: PromoPosterInput) {
  const { elements, texts } = collect(promoPosterImage(value))
  const attr = (name: string) =>
    elements
      .filter((element) => element.props[name] !== undefined)
      .map((e) => String(e.props[name]))
  return { elements, texts, attr, all: texts.join(' | ') }
}

describe('cuántas boletas se ven (BR-Y36)', () => {
  it.each([
    [1, 1, null, null],
    [2, 2, null, null],
    [3, 3, null, null],
    [4, 3, '3 de tus 4 boletas', 'Tienes 1 boleta más.'],
    [5, 3, '3 de tus 5 boletas', 'Tienes 2 boletas más.'],
    [10, 3, '3 de tus 10 boletas', 'Tienes 7 boletas más.'],
    [50, 3, '3 de tus 50 boletas', 'Tienes 47 boletas más.'],
  ] as const)('%i boletas: %i filas', (total, filas, deTus, faltan) => {
    const { attr, texts } = tree(input({ total, tickets: tickets(total) }))
    expect(attr('data-ticket')).toEqual(Array.from({ length: filas }, (_, i) => String(i)))
    if (deTus === null) {
      expect(attr('data-text')).not.toContain('shown-of')
      expect(attr('data-text')).not.toContain('remaining')
      expect(texts.some((text) => text.includes('boletas más'))).toBe(false)
      expect(texts.some((text) => text.includes('portal'))).toBe(false)
    } else {
      expect(texts).toContain(deTus)
      expect(texts).toContain(faltan)
      expect(texts).toContain('Consulta todas tus boletas en tu portal.')
      expect(texts).toContain('El enlace está en el mensaje.')
    }
    // Una sola imagen, y ni una URL ni un QR dentro.
    expect(texts.join(' ')).not.toMatch(/https?:|www\.|\/comprador/)
  })

  it('sin portal, cuenta las que faltan pero no promete el portal (D-269, BR-Y42)', () => {
    const { texts, attr } = tree(input({ total: 5, tickets: tickets(5), portalHint: false }))
    expect(texts).toContain('3 de tus 5 boletas')
    expect(texts).toContain('Tienes 2 boletas más.')
    expect(attr('data-text')).toContain('remaining')
    expect(texts.some((text) => text.includes('portal'))).toBe(false)
    expect(texts.some((text) => text.includes('mensaje'))).toBe(false)
    const conPortal = posterLayout(input({ total: 5, tickets: tickets(5) }))
    const sinPortal = posterLayout(input({ total: 5, tickets: tickets(5), portalHint: false }))
    expect(sinPortal.panel.height).toBeLessThan(conPortal.panel.height)
  })

  it('no dibuja nada si las filas no son las del total, si falta un número o si no hay boletas', () => {
    expect(() => assertPosterInput(input({ total: 0, tickets: [] }))).toThrow('al menos una boleta')
    expect(() => assertPosterInput(input({ total: 5, tickets: tickets(2) }))).toThrow(
      'no corresponden al total',
    )
    expect(() => assertPosterInput(input({ total: 2, tickets: tickets(3) }))).toThrow(
      'no corresponden al total',
    )
    expect(() => assertPosterInput(input({ total: 1, tickets: [{ numbers: ['0102'] }] }))).toThrow(
      'todos los números de su rifa',
    )
    expect(() =>
      assertPosterInput(input({ total: 1, tickets: [{ numbers: ['0102', ''] }] })),
    ).toThrow('de 1 a 4 cifras')
  })
})

describe('los números de cada boleta (D-261)', () => {
  it('dos números: dos columnas con sus nombres, en orden y con sus ceros', () => {
    const { elements, texts } = tree(
      input({ total: 2, tickets: [{ numbers: ['0000', '9999'] }, { numbers: ['0046', '0001'] }] }),
    )
    expect(elements.filter((e) => e.props['data-slot'] !== undefined)).toHaveLength(4)
    for (const numero of ['0000', '9999', '0046', '0001']) expect(texts).toContain(numero)
    expect(texts.filter((text) => text === 'DIARIO')).toHaveLength(2)
    expect(texts.filter((text) => text === 'SEMANAL')).toHaveLength(2)
  })

  it('un número: una sola columna, sin inventar una segunda', () => {
    const { elements, texts } = tree(
      input({ groupNames: ['Número'], total: 1, tickets: [{ numbers: ['007'] }] }),
    )
    expect(elements.filter((e) => e.props['data-slot'] !== undefined)).toHaveLength(1)
    expect(texts).toContain('007')
    expect(texts).toContain('NÚMERO')
    expect(texts).not.toContain('SEMANAL')
  })
})

describe('el contenido de la rifa (BR-Y35)', () => {
  it('sin premios configurados no anuncia premio mayor ni categorías', () => {
    const { attr, texts } = tree(
      input({ categories: { main: false, daily: false, weekly: false } }),
    )
    expect(attr('data-zone')).not.toContain('kicker')
    expect(attr('data-zone')).not.toContain('categories')
    expect(texts).not.toContain('PREMIO MAYOR')
    expect(texts.join(' ')).not.toMatch(/PREMIOS (DIARIOS|SEMANALES)/)
  })

  it('una sola categoría: una tarjeta; las dos: dos', () => {
    expect(
      tree(input({ categories: { main: true, daily: true, weekly: false } })).attr('data-category'),
    ).toEqual(['daily'])
    expect(
      tree(input({ categories: { main: true, daily: false, weekly: true } })).attr('data-category'),
    ).toEqual(['weekly'])
    expect(tree(input()).attr('data-category')).toEqual(['daily', 'weekly'])
  })

  it('sin imágenes, dibujos neutros: ningún premio que la rifa no ofrece', () => {
    const { attr } = tree(input({ images: { main: null, daily: null, weekly: null } }))
    expect(attr('data-image').sort()).toEqual([
      'daily-fallback',
      'main-fallback',
      'weekly-fallback',
    ])
    const conImagen = tree(input()).attr('data-image').sort()
    expect(conImagen).toEqual(['daily', 'main', 'weekly'])
  })

  it('los textos del Dueño y el nombre de la rifa salen en mayúsculas y sin caracteres que la fuente no trae', () => {
    const { texts } = tree(
      input({
        raffleName: '🎄 Rifa Navidad 2026',
        texts: { kicker: 'Gran premio 🎁', dailyLabel: 'Cada día', weeklyLabel: 'Cada sábado' },
      }),
    )
    expect(texts).toContain('GRAN PREMIO')
    expect(texts).toContain('CADA DÍA')
    // En una tarjeta de media fila «CADA SÁBADO» va en dos líneas, enteras.
    expect(texts).toEqual(expect.arrayContaining(['CADA', 'SÁBADO']))
    expect(texts.join(' ')).not.toContain('🎄')
  })
})

describe('el título y la colocación', () => {
  it('como la maqueta: las últimas palabras grandes y en lima, lo de delante en blanco', () => {
    const title = fitPosterTitle('SORTEO CAMIONETA KIA 2027', metrics)
    expect(title.tail?.text).toBe('KIA 2027')
    expect(title.tail?.fontSize).toBeGreaterThanOrEqual(120)
    expect(title.lead?.lines).toEqual([['SORTEO', 'CAMIONETA']])
  })

  it('ningún nombre admitido se sale del lienzo, y el premio conserva su sitio en el peor caso', () => {
    const nombres = [
      'W'.repeat(120),
      'WWWW MMMM '.repeat(12).trim().slice(0, 120),
      'Gran rifa extraordinaria de fin de año con camioneta, motos, televisores y bonos para toda la familia 2026',
      'Rifa',
      'SUPERCALIFRAGILISTICOESPIALIDOSOEXTRAORDINARIAMENTE',
    ]
    for (const nombre of nombres) {
      const texto = raffleNameForImage(nombre, metrics)
      const title = fitPosterTitle(texto, metrics)
      const palabras = [...(title.lead?.lines.flat() ?? []), ...(title.tail?.text.split(' ') ?? [])]
      expect(palabras.join(''), nombre).toBe(texto.replaceAll(' ', ''))
      for (const line of title.lead?.lines ?? []) {
        expect(
          textWidth(line.join(' '), title.lead!.fontSize, metrics),
          nombre,
        ).toBeLessThanOrEqual(960)
      }
      if (title.tail) {
        expect(
          textWidth(title.tail.text, title.tail.fontSize, metrics),
          nombre,
        ).toBeLessThanOrEqual(960)
      }
      // El peor caso: ejemplo, premio mayor, dos categorías, tres filas y el aviso de las que faltan.
      const layout = posterLayout(
        input({ raffleName: nombre, mode: 'sample', total: 50, tickets: tickets(50) }),
      )
      expect(layout.hero.height, nombre).toBeGreaterThanOrEqual(HERO_MIN_HEIGHT)
      expect(layout.panel.top + layout.panel.height, nombre).toBeLessThanOrEqual(
        PROMO_POSTER_SIZE.height,
      )
    }
  })

  it('los nombres de los números más largos caben en su columna', () => {
    expect(() =>
      promoPosterImage(input({ groupNames: ['WWWWWWWWWWWWWWWWWWWW', 'MMMMMMMMMMMMMMMMMMMM'] })),
    ).not.toThrow()
  })
})

describe('ejemplo frente a real (BR-Y39)', () => {
  it('la vista de diseño lleva «Datos de ejemplo» arriba y abajo; la real, nunca', () => {
    const ejemplo = tree(input({ mode: 'sample' }))
    expect(ejemplo.attr('data-text')).toEqual(
      expect.arrayContaining(['sample-mark', 'sample-pill']),
    )
    expect(ejemplo.texts.filter((text) => text === 'DATOS DE EJEMPLO')).toHaveLength(2)

    const real = tree(input())
    expect(real.attr('data-text')).not.toContain('sample-mark')
    expect(real.attr('data-text')).not.toContain('sample-pill')
    expect(real.all).not.toMatch(/EJEMPLO|MAQUETA/i)
  })

  it('los números de ejemplo respetan las cifras de cada número de la rifa', () => {
    expect(sampleTicketNumbers([4, 4], 5)).toEqual([
      { numbers: ['0102', '2002'] },
      { numbers: ['0103', '2003'] },
      { numbers: ['0104', '2004'] },
    ])
    expect(sampleTicketNumbers([3], 1)).toEqual([{ numbers: ['102'] }])
    expect(sampleTicketNumbers([2, 3], 3)).toEqual([
      { numbers: ['02', '002'] },
      { numbers: ['03', '003'] },
      { numbers: ['04', '004'] },
    ])
  })
})

describe('la entrada no admite dinero ni clientes (BR-Y37)', () => {
  it('lo que se arma desde la base solo tiene rifa, textos, imágenes, números y total', () => {
    const payload: PromoRenderPayload = {
      version: {
        id: 'v',
        versionNumber: 1,
        kicker: 'Premio mayor',
        dailyLabel: 'D',
        weeklyLabel: 'S',
      },
      raffle: {
        id: 'r',
        name: 'Rifa',
        shortCode: 'R001',
        status: 'active',
        numberFormat: { groups: [{ slot: 'daily_number', name: 'Diario', digits: 4 }] },
      },
      categories: { main: false, daily: false, weekly: false },
      images: { main: null, daily: null, weekly: null },
    }
    const built = posterInputFrom(payload, 'real', [{ numbers: ['0102'] }], 1, false)
    expect(Object.keys(built).sort()).toEqual(
      [
        'categories',
        'groupNames',
        'images',
        'mode',
        'portalHint',
        'raffleName',
        'texts',
        'tickets',
        'total',
      ].sort(),
    )
    expect(JSON.stringify(built)).not.toMatch(
      /price|paid|pending|balance|client|phone|abono|saldo/i,
    )
  })
})

describe('un PNG de verdad', () => {
  it.each([
    [
      'una boleta de un número',
      input({
        groupNames: ['Número'],
        total: 1,
        tickets: [{ numbers: ['007'] }],
        categories: { main: false, daily: false, weekly: false },
        images: { main: null, daily: null, weekly: null },
      }),
    ],
    ['cinco boletas de dos números', input()],
  ])('%s: 1080 × 1620, PNG, y sin pedir nada a internet', { timeout: 60_000 }, async (_, value) => {
    const realFetch = globalThis.fetch
    const network: string[] = []
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (request, init) => {
      const url =
        typeof request === 'string' ? request : request instanceof URL ? request.href : request.url
      if (url.startsWith('data:')) return realFetch(request, init)
      network.push(url)
      throw new Error('sin red')
    })

    const { metrics: _metrics, ...rest } = value
    void _metrics
    const png = new Uint8Array(await renderPromoPosterPng(rest))
    expect([...png.slice(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
    const view = new DataView(png.buffer, png.byteOffset, png.byteLength)
    expect(view.getUint32(16)).toBe(1080)
    expect(view.getUint32(20)).toBe(1620)
    expect(network).toEqual([])
  })
})
