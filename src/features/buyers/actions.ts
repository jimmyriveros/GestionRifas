'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import type { ActionResult, ActionResultWith } from '@/lib/action-result'
import { mapPgError } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'

import { BUYER_COPY } from './copy'
import { listBuyerCarts } from './queries'
import { localCartItemsSchema, buyerProfileSchema } from './schemas'
import { toE164 } from './rules'
import { pushEndpointSchema, pushSubscriptionSchema } from '@/features/push/schemas'

import { authorizeBuyerAction } from './session'

/**
 * Lo que hace el comprador con su sesion: carritos, solicitudes, perfil y
 * compras anteriores (D-263). Cada accion comprueba la sesion primero, y
 * decide la base: `require_buyer` y las reglas de la 0085.
 */

const numbersSchema = z.object({
  slug: z.string().min(3).max(80),
  daily: z.string().regex(/^[0-9]{1,4}$/),
  weekly: z
    .string()
    .regex(/^[0-9]{1,4}$/)
    .nullable(),
})

export type CartAddOutcome = 'added' | 'already' | 'unavailable' | 'not_found' | 'catalog_closed'

export async function addToCart(
  input: unknown,
): Promise<ActionResultWith<{ outcome: CartAddOutcome; cartId: string | null }>> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = numbersSchema.safeParse(input)
  if (!parsed.success) return { error: BUYER_COPY.catalog.addFailed }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_cart_add', {
    p_slug: parsed.data.slug,
    p_daily: parsed.data.daily,
    p_weekly: parsed.data.weekly ?? undefined,
  })
  if (error) return { error: mapPgError(error) }
  const row = data?.[0]
  revalidatePath('/comprador/carritos')
  return {
    ok: true,
    data: {
      outcome: (row?.outcome ?? 'not_found') as CartAddOutcome,
      cartId: row?.cart_id ?? null,
    },
  }
}

export async function removeFromCatalogCart(input: unknown): Promise<ActionResult> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = numbersSchema.safeParse(input)
  if (!parsed.success) return { error: BUYER_COPY.errors.generic }

  const supabase = await createClient()
  const { error } = await supabase.rpc('buyer_cart_remove_numbers', {
    p_slug: parsed.data.slug,
    p_daily: parsed.data.daily,
    p_weekly: parsed.data.weekly ?? undefined,
  })
  if (error) return { error: mapPgError(error) }
  revalidatePath('/comprador/carritos')
  return { ok: true }
}

export async function removeCartItems(input: unknown): Promise<ActionResult> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = z.array(z.uuid()).min(1).max(200).safeParse(input)
  if (!parsed.success) return { error: BUYER_COPY.errors.generic }

  const supabase = await createClient()
  const { error } = await supabase.rpc('buyer_cart_remove', { p_item_ids: parsed.data })
  if (error) return { error: mapPgError(error) }
  revalidatePath('/comprador/carritos')
  return { ok: true }
}

export async function removeUnavailableFromCart(
  cartId: string,
): Promise<ActionResultWith<{ removed: number }>> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  if (!z.uuid().safeParse(cartId).success) return { error: BUYER_COPY.errors.generic }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_cart_remove_unavailable', { p_cart_id: cartId })
  if (error) return { error: mapPgError(error) }
  revalidatePath('/comprador/carritos')
  return { ok: true, data: { removed: data ?? 0 } }
}

/**
 * Pasa a la cuenta lo elegido sin sesion (BR-Y08). Llega por tandas de hasta
 * 500 y responde, por cada boleta, que paso: nada se sustituye por otro numero.
 */
export async function mergeLocalCart(
  input: unknown,
): Promise<ActionResultWith<{ outcomes: CartAddOutcome[] }>> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = localCartItemsSchema.safeParse(input)
  if (!parsed.success) return { error: BUYER_COPY.cart.syncFailed }
  if (parsed.data.length === 0) return { ok: true, data: { outcomes: [] } }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_cart_merge', { p_items: parsed.data })
  if (error) return { error: mapPgError(error) }
  revalidatePath('/comprador/carritos')
  const outcomes = [...(data ?? [])]
    .sort((a, b) => a.item_index - b.item_index)
    .map((row) => row.outcome as CartAddOutcome)
  return { ok: true, data: { outcomes } }
}

export type SubmitCartResult =
  | {
      outcome: 'submitted' | 'already_submitted'
      requestId: string
      reference: string
      expiresAt: string
      lineCount: number
      remainingCount: number
      serverNow: string
    }
  | {
      outcome: 'unavailable'
      unavailable: { itemId: string; dailyNumber: string; weeklyNumber: string | null }[]
      remainingCount: number
    }
  | {
      /** El precio de la rifa no es el que la persona vio: no se reservó nada (D-279). */
      outcome: 'price_changed'
      ticketPrice: number
    }

/**
 * Envia el carrito: la base reserva todo el bloque o nada (BR-Y12..BR-Y15).
 * `requestKey` lo genera la pantalla una vez por intento y lo conserva al
 * reintentar: la misma confirmacion devuelve la misma solicitud con su mismo
 * plazo, aunque la respuesta se haya perdido.
 */
export async function submitCart(input: unknown): Promise<ActionResultWith<SubmitCartResult>> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = z
    .object({
      cartId: z.uuid(),
      requestKey: z.uuid(),
      // El precio de cada boleta que la persona tenía delante al pulsar (D-279).
      expectedPrice: z.number().int().positive().optional(),
    })
    .safeParse(input)
  if (!parsed.success) return { error: BUYER_COPY.errors.generic }

  // CAMBIO DE PRECIO ANTES DE RESERVAR (D-279). Si el precio de la rifa cambió
  // desde que se pintó el resumen, no se reserva: se enseña el nuevo total y se
  // pide otra acción explícita. Solo LEE; la reserva la sigue creando
  // `buyer_submit_cart` con su precio, y una compra ya reservada conserva el
  // suyo. Un carrito que ya no existe —la reserva se hizo y la respuesta se
  // perdió— no se compara: el mismo `requestKey` devuelve la compra que ya hay.
  if (parsed.data.expectedPrice !== undefined) {
    const [current] = await listBuyerCarts(parsed.data.cartId)
    if (current && current.itemCount > 0 && current.ticketPrice !== parsed.data.expectedPrice) {
      return { ok: true, data: { outcome: 'price_changed', ticketPrice: current.ticketPrice } }
    }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_submit_cart', {
    p_cart_id: parsed.data.cartId,
    p_request_key: parsed.data.requestKey,
  })
  if (error) return { error: mapPgError(error) }
  const row = data?.[0]
  if (!row) return { error: BUYER_COPY.errors.generic }

  revalidatePath('/comprador/carritos')
  revalidatePath('/comprador/solicitudes')

  if (row.outcome === 'unavailable') {
    const items = (row.unavailable_items ?? []) as {
      item_id: string
      daily_number: string
      weekly_number: string | null
    }[]
    return {
      ok: true,
      data: {
        outcome: 'unavailable',
        unavailable: items.map((item) => ({
          itemId: item.item_id,
          dailyNumber: item.daily_number,
          weeklyNumber: item.weekly_number,
        })),
        remainingCount: Number(row.remaining_count),
      },
    }
  }

  return {
    ok: true,
    data: {
      outcome: row.outcome === 'already_submitted' ? 'already_submitted' : 'submitted',
      requestId: row.request_id!,
      reference: row.reference!,
      expiresAt: row.expires_at!,
      lineCount: row.line_count ?? 0,
      remainingCount: Number(row.remaining_count),
      serverNow: row.server_now,
    },
  }
}

export async function updateBuyerProfile(input: unknown): Promise<ActionResult> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = buyerProfileSchema.safeParse(input)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Revisa los datos ingresados.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.rpc('buyer_update_profile', {
    p_full_name: parsed.data.fullName,
    p_phone: toE164(parsed.data.phone, parsed.data.country)!,
    p_phone_country: parsed.data.country,
  })
  if (error) return { error: mapPgError(error) }
  revalidatePath('/comprador/cuenta')
  return { ok: true }
}

export async function setBuyerMarketingConsent(accepted: boolean): Promise<ActionResult> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth

  const supabase = await createClient()
  const { error } = await supabase.rpc('buyer_set_marketing_consent', {
    p_accepted: accepted === true,
  })
  if (error) return { error: mapPgError(error) }
  revalidatePath('/comprador/cuenta')
  return { ok: true }
}

export async function respondLinkProposal(
  input: unknown,
): Promise<ActionResultWith<{ outcome: string }>> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = z.object({ linkId: z.uuid(), accept: z.boolean() }).safeParse(input)
  if (!parsed.success) return { error: BUYER_COPY.errors.generic }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_respond_link', {
    p_link_id: parsed.data.linkId,
    p_accept: parsed.data.accept,
  })
  if (error) return { error: mapPgError(error) }
  revalidatePath('/comprador/boletas')
  return { ok: true, data: { outcome: data ?? '' } }
}

/**
 * Los avisos en el teléfono del COMPRADOR (V2-P-19, 0100). Las mismas dos
 * escrituras que las del personal, con su cuenta de comprador como dueña.
 */
export async function enableBuyerPushNotifications(input: unknown): Promise<ActionResult> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth

  const parsed = pushSubscriptionSchema.safeParse(input)
  if (!parsed.success) return { error: 'No pudimos activar los avisos en este dispositivo.' }
  const values = parsed.data

  const supabase = await createClient()
  const { error } = await supabase.rpc('upsert_buyer_push_subscription', {
    p_endpoint: values.endpoint,
    p_p256dh: values.p256dh,
    p_auth: values.auth,
    ...(values.userAgent === undefined ? {} : { p_user_agent: values.userAgent }),
  })
  if (error) return { error: mapPgError(error) }
  revalidatePath('/comprador/cuenta')
  return { ok: true }
}

export async function disableBuyerPushNotifications(input: unknown): Promise<ActionResult> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth

  const parsed = pushEndpointSchema.safeParse(input)
  if (!parsed.success) return { error: 'No pudimos apagar los avisos en este dispositivo.' }

  const supabase = await createClient()
  const { error } = await supabase.rpc('delete_buyer_push_subscription', {
    p_endpoint: parsed.data.endpoint,
  })
  if (error) return { error: mapPgError(error) }
  revalidatePath('/comprador/cuenta')
  return { ok: true }
}

/** Igual que `checkPushOwnership` del personal, desde el portal del comprador (V2-P-19). */
export async function checkBuyerPushOwnership(
  input: unknown,
): Promise<{ ok: true; data: 'mine' | 'released' | 'none' } | { error: string }> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = pushEndpointSchema.safeParse(input)
  if (!parsed.success) return { error: 'Dispositivo no válido.' }
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('release_push_endpoint', {
    p_endpoint: parsed.data.endpoint,
  })
  if (error) return { error: mapPgError(error) }
  return { ok: true, data: data === 'mine' || data === 'released' ? data : 'none' }
}

/** Al cerrar sesión en el portal del comprador: este navegador deja de ser suyo (V2-P-19). */
export async function releaseBuyerPushOnLogout(input: unknown): Promise<ActionResult> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = pushEndpointSchema.safeParse(input)
  if (!parsed.success) return { ok: true }
  const supabase = await createClient()
  await supabase.rpc('delete_buyer_push_subscription', { p_endpoint: parsed.data.endpoint })
  return { ok: true }
}
