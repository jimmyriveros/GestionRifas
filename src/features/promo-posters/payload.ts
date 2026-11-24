/**
 * De lo que devuelve la base a lo que dibuja la imagen (D-268).
 *
 * PURO. Las dos funciones de la base que alimentan la imagen —la vista previa
 * del Dueño (`staff_promo_preview_input`) y el afiche del vendedor
 * (`seller_promo_poster_input`, 0089)— devuelven un `jsonb`; aquí se valida
 * campo a campo y se convierte. Lo que no tenga la forma esperada no se dibuja:
 * se trata como un fallo, nunca con valores de respaldo inventados (BR-Y39).
 *
 * NO HAY DINERO NI CLIENTES en estos tipos (BR-Y37): la base no los manda y el
 * esquema de abajo descartaría cualquier campo que no conozca.
 */

import { z } from 'zod'

import { numberFormatFromRow, type RaffleNumberFormat } from '@/lib/ticket-number-format'

import type { PromoPosterInput, PromoPosterMode, PromoPosterTicket } from './image/PromoPosterImage'
import { posterTicketSummary } from './rules'

const assetSchema = z
  .object({
    mime: z.enum(['image/png', 'image/jpeg']),
    data: z
      .string()
      .min(1)
      .regex(/^[A-Za-z0-9+/=\s]+$/),
  })
  .nullable()

const renderSchema = z.object({
  version: z.object({
    id: z.uuid(),
    version_number: z.number().int().positive(),
    layout: z.literal('boleta_v1'),
    kicker: z.string(),
    daily_label: z.string(),
    weekly_label: z.string(),
  }),
  raffle: z.object({
    id: z.uuid(),
    name: z.string().min(1),
    short_code: z.string(),
    status: z.enum(['draft', 'active', 'closed', 'cancelled']),
    number_group_count: z.number().int(),
    first_group_name: z.string(),
    first_group_digits: z.number().int(),
    second_group_name: z.string().nullable(),
    second_group_digits: z.number().int().nullable(),
  }),
  categories: z.object({ main: z.boolean(), daily: z.boolean(), weekly: z.boolean() }),
  assets: z.object({ main: assetSchema, daily: assetSchema, weekly: assetSchema }),
})

export type PromoRenderPayload = {
  version: {
    id: string
    versionNumber: number
    kicker: string
    dailyLabel: string
    weeklyLabel: string
  }
  raffle: {
    id: string
    name: string
    shortCode: string
    status: 'draft' | 'active' | 'closed' | 'cancelled'
    numberFormat: RaffleNumberFormat
  }
  categories: { main: boolean; daily: boolean; weekly: boolean }
  /** Las imágenes como `data:` URI, listas para la composición. */
  images: { main: string | null; daily: string | null; weekly: string | null }
}

function dataUri(asset: z.infer<typeof assetSchema>): string | null {
  return asset === null ? null : `data:${asset.mime};base64,${asset.data.replace(/\s+/g, '')}`
}

function toPayload(parsed: z.infer<typeof renderSchema>): PromoRenderPayload {
  return {
    version: {
      id: parsed.version.id,
      versionNumber: parsed.version.version_number,
      kicker: parsed.version.kicker,
      dailyLabel: parsed.version.daily_label,
      weeklyLabel: parsed.version.weekly_label,
    },
    raffle: {
      id: parsed.raffle.id,
      name: parsed.raffle.name,
      shortCode: parsed.raffle.short_code,
      status: parsed.raffle.status,
      numberFormat: numberFormatFromRow(parsed.raffle),
    },
    categories: parsed.categories,
    images: {
      main: dataUri(parsed.assets.main),
      daily: dataUri(parsed.assets.daily),
      weekly: dataUri(parsed.assets.weekly),
    },
  }
}

/** La vista previa del Dueño. `null` si la forma no es la esperada. */
export function parseRenderPayload(json: unknown): PromoRenderPayload | null {
  const parsed = renderSchema.safeParse(json)
  return parsed.success ? toPayload(parsed.data) : null
}

const sellerTicketSchema = z.object({
  daily_number: z.string().nullable(),
  weekly_number: z.string().nullable(),
})

const sellerReadySchema = renderSchema.extend({
  status: z.literal('ready'),
  tickets: z.array(sellerTicketSchema).max(3),
  total: z.number().int().positive(),
})

const sellerStateSchema = z.object({
  status: z.enum(['no_template', 'no_tickets', 'raffle_inactive']),
})

export type SellerPosterResult =
  | {
      status: 'ready'
      payload: PromoRenderPayload
      tickets: { dailyNumber: string | null; weeklyNumber: string | null }[]
      total: number
    }
  | { status: 'no_template' | 'no_tickets' | 'raffle_inactive' }

/**
 * El afiche del vendedor. `null` si el cliente o la rifa no son suyos —la base
 * responde igual que si no existieran— o si la forma no es la esperada.
 */
export function parseSellerPoster(json: unknown): SellerPosterResult | null | 'invalid' {
  if (json === null) return null
  const state = sellerStateSchema.strict().safeParse(json)
  if (state.success) return { status: state.data.status }
  const ready = sellerReadySchema.safeParse(json)
  if (!ready.success) return 'invalid'
  return {
    status: 'ready',
    payload: toPayload(ready.data),
    tickets: ready.data.tickets.map((ticket) => ({
      dailyNumber: ticket.daily_number,
      weeklyNumber: ticket.weekly_number,
    })),
    total: ready.data.total,
  }
}

/**
 * Las boletas de la base, como las dibuja la imagen: un número por cada
 * número de la rifa, en su orden y TAL COMO SE GUARDÓ (ceros incluidos). Una
 * boleta a la que le falta un número de su rifa hace fallar la imagen en vez de
 * pintar un hueco (BR-Y36).
 */
export function posterTicketsFrom(
  rows: readonly { dailyNumber: string | null; weeklyNumber: string | null }[],
  format: RaffleNumberFormat,
): PromoPosterTicket[] {
  return rows.map((row) => ({
    numbers: format.groups.map((group) => {
      const value = group.slot === 'daily_number' ? row.dailyNumber : row.weeklyNumber
      if (value === null || value === '')
        throw new Error('A una boleta le falta un número de su rifa')
      return value
    }),
  }))
}

/** La entrada de la composición. Sin `metrics`: las pone quien dibuja. */
export function posterInputFrom(
  payload: PromoRenderPayload,
  mode: PromoPosterMode,
  tickets: PromoPosterTicket[],
  total: number,
  portalHint: boolean,
): Omit<PromoPosterInput, 'metrics'> {
  const { shown } = posterTicketSummary(total)
  if (tickets.length !== shown) throw new Error('Las filas no corresponden al total del conjunto')
  return {
    mode,
    raffleName: payload.raffle.name,
    groupNames: payload.raffle.numberFormat.groups.map((group) => group.name),
    texts: {
      kicker: payload.version.kicker,
      dailyLabel: payload.version.dailyLabel,
      weeklyLabel: payload.version.weeklyLabel,
    },
    categories: payload.categories,
    images: payload.images,
    tickets,
    total,
    portalHint,
  }
}
