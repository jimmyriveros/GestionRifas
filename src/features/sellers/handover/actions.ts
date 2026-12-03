'use server'

import { revalidatePath } from 'next/cache'

import { authorizeCapability } from '@/lib/auth/guards'
import { mapPgError } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'

import { HANDOVER_COPY } from './copy'
import { handoverApplySchema, handoverPreviewSchema, handoverResolveSchema } from './schemas'
import { parseOverview, parseResult, type HandoverOverview, type HandoverResult } from './types'

/**
 * La salida de un vendedor: pasar sus boletas a otro (V2-P-15, D-292).
 *
 * ESTAS ACCIONES NO DECIDEN NADA DE FONDO. Comprueban la sesión, la capacidad
 * `sellers.handover` y la FORMA de lo que llega. Quien comprueba que el vendedor
 * no tiene acceso, que la organización es la de quien opera, qué boletas pasan,
 * con qué dinero y a quién, es la base (`seller_handover_*`, 0101), en UNA
 * transacción y con el identificador de la operación: un doble clic o un
 * reintento no repiten nada (BR-TP03).
 *
 * La organización sale SIEMPRE de la sesión, nunca del formulario.
 */

type Failure = { error: string }

const DENIED = HANDOVER_COPY.errors.denied

function firstIssue(issues: readonly { message: string }[]): string {
  return issues[0]?.message ?? HANDOVER_COPY.errors.invalid
}

function revalidateSeller(sellerId: string, toSellerId?: string | null) {
  revalidatePath(`/owner/sellers/${sellerId}`)
  revalidatePath(`/owner/sellers/${sellerId}/traspaso`)
  revalidatePath('/owner/sellers')
  if (toSellerId) revalidatePath(`/owner/sellers/${toSellerId}`)
}

/** Los recuentos con lo elegido: quién recibe, qué grupos y si pasan los clientes sin cuenta. */
export async function previewSellerHandover(
  input: unknown,
): Promise<{ ok: true; overview: HandoverOverview } | Failure> {
  const auth = await authorizeCapability('sellers.handover', {
    roles: ['owner', 'admin'],
    deniedMessage: DENIED,
  })
  if ('error' in auth) return auth

  const parsed = handoverPreviewSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error.issues) }
  const values = parsed.data

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_handover_overview', {
    p_organization_id: auth.membership.organizationId,
    p_seller_id: values.sellerId,
    p_to_seller_id: values.toSellerId ?? undefined,
    p_groups: values.groups,
    p_manual_authorized: values.manualAuthorized,
  })
  if (error) return { error: mapPgError(error) }
  return { ok: true, overview: parseOverview(data) }
}

/** Paso 2: el traspaso. Todo o nada, una vez por operación. */
export async function applySellerHandover(
  input: unknown,
): Promise<{ ok: true; result: HandoverResult } | Failure> {
  const auth = await authorizeCapability('sellers.handover', {
    roles: ['owner', 'admin'],
    deniedMessage: DENIED,
  })
  if ('error' in auth) return auth

  const parsed = handoverApplySchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error.issues) }
  const values = parsed.data

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_handover_apply', {
    p_operation_id: values.operationId,
    p_organization_id: auth.membership.organizationId,
    p_seller_id: values.sellerId,
    p_to_seller_id: values.toSellerId,
    p_groups: values.groups,
    p_manual_authorized: values.manualAuthorized,
  })
  if (error) return { error: mapPgError(error) }

  revalidateSeller(values.sellerId, values.toSellerId)
  return { ok: true, result: parseResult(data) }
}

export type HandoverResolveOutcome = 'kept' | 'closed' | 'confirmed' | 'registered' | 'already_done'

/** Paso 1: la decisión sobre una compra protegida o un abono avisado. */
export async function resolveHandoverItem(
  input: unknown,
): Promise<{ ok: true; outcome: HandoverResolveOutcome } | Failure> {
  const auth = await authorizeCapability('sellers.handover', {
    roles: ['owner', 'admin'],
    deniedMessage: DENIED,
  })
  if ('error' in auth) return auth

  const parsed = handoverResolveSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error.issues) }
  const values = parsed.data

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_handover_resolve', {
    p_operation_id: values.operationId,
    p_organization_id: auth.membership.organizationId,
    p_seller_id: values.sellerId,
    p_kind: values.kind,
    p_item_id: values.itemId,
    p_decision: values.decision,
    p_note: values.note || undefined,
    p_amount: values.amount,
    p_payment_method: values.paymentMethod,
    p_payment_date: values.paymentDate,
    p_no_money_confirmed: values.noMoneyConfirmed ?? false,
  })
  if (error) return { error: mapPgError(error) }

  const outcome = (data as { outcome?: unknown } | null)?.outcome
  revalidateSeller(values.sellerId)
  return {
    ok: true,
    outcome:
      outcome === 'kept' ||
      outcome === 'closed' ||
      outcome === 'confirmed' ||
      outcome === 'registered'
        ? outcome
        : 'already_done',
  }
}
