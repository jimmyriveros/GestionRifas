'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import type { ActionResultWith } from '@/lib/action-result'
import { mapPgError } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'

import { BUYER_COPY } from './copy'
import { BUYER_CART_MERGE_MAX_ITEMS } from './rules'
import { authorizeBuyerAction } from './session'

/**
 * Lo que el comprador hace con una compra en proceso o con una boleta ya
 * confirmada (D-272, 0091): declarar que pagó, cancelar y volver a intentarlo.
 *
 * Cada acción comprueba la sesión primero y DECIDE LA BASE, con la solicitud
 * bloqueada: la pantalla puede estar vieja —la reserva venció, el vendedor ya
 * confirmó— y lo que se devuelve es lo que de verdad pasó.
 */

const P = BUYER_COPY.purchase

function revalidatePurchase(requestId?: string) {
  revalidatePath('/comprador/boletas')
  if (requestId) {
    revalidatePath(`/comprador/solicitudes/${requestId}`)
    revalidatePath(`/comprador/solicitudes/${requestId}/pago`)
  }
}

export type DeclarePaymentOutcome =
  | 'declared'
  | 'already_declared'
  // El vendedor había marcado «No encuentro el pago» y el comprador reenvió (BR-Y70).
  | 'resent'
  | 'expired'
  | 'closed'
  | 'limit'
  | 'not_found'
  // El vendedor ya no recibe pagos (BR-Y65).
  | 'seller_inactive'

/**
 * Declara que el comprador pagó una compra (BR-Y47). No registra dinero ni dice
 * que un mensaje se envió. `reportKey` lo genera la pantalla una vez; repetir
 * —otra pestaña, volver a abrir WhatsApp— no reinicia el plazo ni avisa otra vez.
 */
export async function declarePayment(
  input: unknown,
): Promise<ActionResultWith<{ outcome: DeclarePaymentOutcome }>> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = z.object({ requestId: z.uuid(), reportKey: z.uuid() }).safeParse(input)
  if (!parsed.success) return { error: BUYER_COPY.errors.generic }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_declare_payment', {
    p_request_id: parsed.data.requestId,
    p_report_key: parsed.data.reportKey,
  })
  if (error) return { error: mapPgError(error) }
  const outcome = data?.[0]?.outcome as DeclarePaymentOutcome | undefined
  if (!outcome) return { error: BUYER_COPY.errors.generic }

  revalidatePurchase(parsed.data.requestId)
  return { ok: true, data: { outcome } }
}

export type CancelPurchaseOutcome =
  | 'cancelled'
  | 'already_cancelled'
  | 'declared'
  | 'has_assigned'
  | 'expired'
  | 'closed'
  | 'not_found'

/** Cancela una compra pendiente de pago: sus boletas vuelven al catálogo (BR-Y51). */
export async function cancelPurchase(
  input: unknown,
): Promise<ActionResultWith<{ outcome: CancelPurchaseOutcome }>> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = z.object({ requestId: z.uuid() }).safeParse(input)
  if (!parsed.success) return { error: BUYER_COPY.errors.generic }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_cancel_request', {
    p_request_id: parsed.data.requestId,
  })
  if (error) return { error: mapPgError(error) }
  const outcome = data?.[0]?.outcome as CancelPurchaseOutcome | undefined
  if (!outcome) return { error: BUYER_COPY.errors.generic }

  revalidatePurchase(parsed.data.requestId)
  revalidatePath('/comprador/carritos')
  return { ok: true, data: { outcome } }
}

export type DeclareInstallmentOutcome =
  'declared' | 'already_declared' | 'paid' | 'limit' | 'not_found' | 'seller_inactive'

/** Declara un abono de una boleta ya confirmada (BR-Y55). No cambia el saldo. */
export async function declareInstallment(
  input: unknown,
): Promise<ActionResultWith<{ outcome: DeclareInstallmentOutcome }>> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = z.object({ purchaseId: z.uuid(), reportKey: z.uuid() }).safeParse(input)
  if (!parsed.success) return { error: BUYER_COPY.errors.generic }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_declare_installment', {
    p_purchase_id: parsed.data.purchaseId,
    p_report_key: parsed.data.reportKey,
  })
  if (error) return { error: mapPgError(error) }
  const outcome = data?.[0]?.outcome as DeclareInstallmentOutcome | undefined
  if (!outcome) return { error: BUYER_COPY.errors.generic }

  revalidatePath(`/comprador/boletas/${parsed.data.purchaseId}`)
  revalidatePath(`/comprador/boletas/${parsed.data.purchaseId}/abono`)
  return { ok: true, data: { outcome } }
}

export type RetryPurchaseResult = {
  /** A dónde seguir: el carrito con lo que se pudo volver a elegir. */
  href: string
  added: number
  unavailable: number
}

/**
 * Volver a intentar una compra vencida o cancelada (BR-Y50): sus números
 * vuelven al CARRITO, con la disponibilidad revalidada por la base uno a uno.
 * Nada se reserva aquí —agregar no reserva (BR-Y07)— y nada se sustituye: lo que
 * ya es de otra persona se informa y no se agrega (BR-Y10).
 */
export async function retryPurchase(
  input: unknown,
): Promise<ActionResultWith<RetryPurchaseResult>> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth
  const parsed = z.object({ requestId: z.uuid() }).safeParse(input)
  if (!parsed.success) return { error: BUYER_COPY.errors.generic }

  const supabase = await createClient()
  const [detail, lines] = await Promise.all([
    supabase.rpc('buyer_request_detail', { p_request_id: parsed.data.requestId }),
    supabase.rpc('buyer_request_line_list', {
      p_request_id: parsed.data.requestId,
      p_limit: BUYER_CART_MERGE_MAX_ITEMS,
      p_offset: 0,
    }),
  ])
  if (detail.error) return { error: mapPgError(detail.error) }
  if (lines.error) return { error: mapPgError(lines.error) }
  const request = detail.data?.[0]
  if (!request) return { error: P.retry.notFound }
  if (!request.catalog_slug) return { error: P.retry.catalogClosed }

  // Solo lo que NO quedó asignado: lo confirmado ya es una boleta suya.
  const items = (lines.data ?? [])
    .filter((line) => line.status !== 'assigned')
    .map((line) => ({
      slug: request.catalog_slug as string,
      daily: line.daily_number,
      ...(line.weekly_number ? { weekly: line.weekly_number } : {}),
    }))
  if (items.length === 0) return { error: P.retry.nothing }

  const merged = await supabase.rpc('buyer_cart_merge', { p_items: items })
  if (merged.error) return { error: mapPgError(merged.error) }
  const outcomes = (merged.data ?? []).map((row) => row.outcome)
  const added = outcomes.filter((o) => o === 'added' || o === 'already').length

  revalidatePath('/comprador/carritos')
  if (added === 0) return { error: P.retry.noneAvailable }
  return {
    ok: true,
    data: {
      href: `/comprador/carritos?catalogo=${encodeURIComponent(request.catalog_slug)}`,
      added,
      unavailable: outcomes.length - added,
    },
  }
}
