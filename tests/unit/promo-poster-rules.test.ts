/**
 * Reglas puras de la boleta promocional y la lectura de lo que devuelve la base
 * (D-268, BR-Y34..BR-Y39).
 */
import { describe, expect, it } from 'vitest'

import {
  parseRenderPayload,
  parseSellerPoster,
  posterTicketsFrom,
} from '@/features/promo-posters/payload'
import {
  isUuid,
  parseSampleCount,
  posterFileName,
  posterTicketSummary,
  PROMO_TEXT_MESSAGES,
  promoTextProblem,
  trimSpaces,
} from '@/features/promo-posters/rules'
import { createPromoVersionSchema, updatePromoTextsSchema } from '@/features/promo-posters/schemas'
import { LEGACY_NUMBER_FORMAT, type RaffleNumberFormat } from '@/lib/ticket-number-format'

const UUID = '9c3f2a3e-8f1b-4c8e-9a7b-2f6a1c0d4e5f'

function render(overrides: Record<string, unknown> = {}) {
  return {
    version: {
      id: UUID,
      version_number: 3,
      layout: 'boleta_v1',
      kicker: 'Premio mayor',
      daily_label: 'Premios diarios',
      weekly_label: 'Premios semanales',
    },
    raffle: {
      id: UUID,
      name: 'Rifa Navidad 2026',
      short_code: 'R001',
      status: 'active',
      number_group_count: 2,
      first_group_name: 'Diario',
      first_group_digits: 4,
      second_group_name: 'Semanal',
      second_group_digits: 4,
    },
    categories: { main: true, daily: false, weekly: true },
    assets: { main: { mime: 'image/png', data: 'iVBORw0KGgo=' }, daily: null, weekly: null },
    ...overrides,
  }
}

describe('los textos que edita el Dueño (BR-Y34)', () => {
  it('cada regla con su frase, en el mismo orden que la base', () => {
    expect(promoTextProblem('kicker', '')).toBe(PROMO_TEXT_MESSAGES.empty('kicker'))
    expect(promoTextProblem('kicker', '   ')).toBe('Escribe el texto sobre el nombre de la rifa.')
    expect(promoTextProblem('kicker', 'X')).toBe(
      'El texto sobre el nombre de la rifa tiene de 2 a 28 caracteres.',
    )
    expect(promoTextProblem('daily_label', 'a'.repeat(25))).toBe(
      'El título de los premios diarios tiene de 2 a 24 caracteres.',
    )
    expect(promoTextProblem('weekly_label', 'Premios\nsemanales')).toBe(
      'El título de los premios semanales va en una sola línea, sin caracteres invisibles.',
    )
    // Un salto de línea solo NO es «vacío»: `btrim` de PostgreSQL quita espacios, no saltos.
    expect(promoTextProblem('kicker', '\n')).toBe(PROMO_TEXT_MESSAGES.line('kicker'))
    expect(promoTextProblem('kicker', '  Premio mayor  ')).toBeNull()
    expect(trimSpaces('  a b  ')).toBe('a b')
  })

  it('las acciones validan lo mismo y no aceptan una organización', () => {
    const malo = updatePromoTextsSchema.safeParse({
      raffleId: UUID,
      versionId: UUID,
      kicker: 'X',
      dailyLabel: 'Premios diarios',
      weeklyLabel: 'Premios semanales',
    })
    expect(malo.success).toBe(false)
    expect(malo.error?.issues[0]?.message).toBe(PROMO_TEXT_MESSAGES.length('kicker'))
    const crear = createPromoVersionSchema.safeParse({
      raffleId: UUID,
      sourceVersionId: null,
      requestKey: UUID,
      organizationId: UUID,
    })
    expect(crear.success && 'organizationId' in crear.data).toBe(false)
  })
})

describe('el resumen del conjunto (BR-Y36)', () => {
  it.each([
    [0, 0, 0],
    [1, 1, 0],
    [3, 3, 0],
    [4, 3, 1],
    [5, 3, 2],
    [10, 3, 7],
    [50, 3, 47],
  ])('%i boletas: %i se ven y faltan %i', (total, shown, remaining) => {
    expect(posterTicketSummary(total)).toEqual({ shown, remaining })
  })

  it('un total que no es un entero positivo no se cuenta', () => {
    expect(posterTicketSummary(-2)).toEqual({ shown: 0, remaining: 0 })
    expect(posterTicketSummary(2.5)).toEqual({ shown: 0, remaining: 0 })
  })

  it('las boletas de la base se dibujan con los números de su rifa, en su orden y como se guardaron', () => {
    const uno: RaffleNumberFormat = {
      groups: [{ slot: 'daily_number', name: 'Número', digits: 3 }],
    }
    expect(posterTicketsFrom([{ dailyNumber: '007', weeklyNumber: null }], uno)).toEqual([
      { numbers: ['007'] },
    ])
    expect(
      posterTicketsFrom([{ dailyNumber: '0000', weeklyNumber: '0046' }], LEGACY_NUMBER_FORMAT),
    ).toEqual([{ numbers: ['0000', '0046'] }])
    expect(() =>
      posterTicketsFrom([{ dailyNumber: '0102', weeklyNumber: null }], LEGACY_NUMBER_FORMAT),
    ).toThrow('le falta un número')
  })
})

describe('lo que devuelve la base', () => {
  it('la vista previa: imágenes como data URI y el formato de la rifa', () => {
    const payload = parseRenderPayload(render())
    expect(payload?.images.main).toBe('data:image/png;base64,iVBORw0KGgo=')
    expect(payload?.raffle.numberFormat.groups.map((g) => g.name)).toEqual(['Diario', 'Semanal'])
    expect(payload?.categories).toEqual({ main: true, daily: false, weekly: true })
  })

  it('una forma inesperada no se dibuja con valores de respaldo', () => {
    expect(parseRenderPayload(null)).toBeNull()
    expect(parseRenderPayload(render({ categories: { main: true } }))).toBeNull()
    expect(
      parseRenderPayload(
        render({
          assets: { main: { mime: 'image/webp', data: 'AAAA' }, daily: null, weekly: null },
        }),
      ),
    ).toBeNull()
  })

  it('el afiche del vendedor: listo, sus estados, ajeno o con otra forma', () => {
    const listo = parseSellerPoster({
      ...render(),
      status: 'ready',
      tickets: [{ daily_number: '0102', weekly_number: '2002' }],
      total: 1,
      // Un campo que la base no manda: se descarta, no llega a la imagen.
      sale_price: 120000,
    })
    expect(listo).not.toBe('invalid')
    expect(listo && listo !== 'invalid' && listo.status).toBe('ready')
    expect(JSON.stringify(listo)).not.toContain('sale_price')

    expect(parseSellerPoster({ status: 'no_template' })).toEqual({ status: 'no_template' })
    expect(parseSellerPoster({ status: 'no_tickets' })).toEqual({ status: 'no_tickets' })
    expect(parseSellerPoster({ status: 'raffle_inactive' })).toEqual({ status: 'raffle_inactive' })
    expect(parseSellerPoster(null)).toBeNull()
    expect(parseSellerPoster({ status: 'ready', total: 0 })).toBe('invalid')
    expect(
      parseSellerPoster({ ...render(), status: 'ready', tickets: [{}, {}, {}, {}], total: 4 }),
    ).toBe('invalid')
  })
})

describe('los identificadores de la dirección', () => {
  it('solo un UUID se pregunta a la base', () => {
    expect(isUuid(UUID)).toBe(true)
    expect(isUuid('no-es-uuid')).toBe(false)
    expect(isUuid(`${UUID}' or 1=1`)).toBe(false)
    expect(isUuid(null)).toBe(false)
  })
})

describe('la vista previa y el archivo', () => {
  it('la cantidad de ejemplo es 1, 3 o 5; cualquier otra, 5', () => {
    expect(parseSampleCount('1')).toBe(1)
    expect(parseSampleCount('3')).toBe(3)
    expect(parseSampleCount('50')).toBe(5)
    expect(parseSampleCount(null)).toBe(5)
    expect(parseSampleCount('3; drop')).toBe(5)
  })

  it('el nombre del archivo no lleva datos del cliente y dice si es de ejemplo', () => {
    expect(posterFileName('R001', false)).toBe('boleta-promocional-r001.png')
    expect(posterFileName('R001', true, 4)).toBe('boleta-promocional-r001-ejemplo-v4.png')
    expect(posterFileName('R"1/../x', false)).toBe('boleta-promocional-r1x.png')
    expect(posterFileName('', false)).toBe('boleta-promocional-rifa.png')
  })
})
