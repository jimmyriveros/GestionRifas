'use server'

import { revalidatePath } from 'next/cache'

import type { ActionResult, ActionResultWith } from '@/lib/action-result'
import { authorizeCapability } from '@/lib/auth/guards'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { mapPgError } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'

import { PROMO_API_COPY, PROMO_STAFF_COPY } from './copy'
import {
  activatePromoVersionSchema,
  createPromoVersionSchema,
  promoAssetSlotSchema,
  updatePromoTextsSchema,
} from './schemas'
import { normalizePromoUpload, type PromoUploadProblem } from './upload'

/**
 * Escrituras de la boleta promocional (D-268, BR-Y33, BR-Y34).
 *
 * El orden de siempre: autorizar POR CAPACIDAD (`raffles.promo.manage`, solo el
 * Dueño por omisión) -> Zod -> RPC -> traducir el error -> revalidar ->
 * `{ ok } | { error }`. Quien decide de verdad son las funciones de la `0089`,
 * que vuelven a comprobar la capacidad, la organización, el estado de la rifa y
 * que la versión siga siendo un borrador. Ninguna recibe organización.
 *
 * NADA DE ESTO TOCA VENTAS NI PAGOS: crea, edita y activa versiones de una
 * imagen. La venta, el abono, la reserva y el paz y salvo no se leen ni se
 * escriben aquí.
 */

const DENIED = 'No tienes permiso para cambiar la boleta promocional de esta rifa.'

function firstIssue(error: { issues: { message: string }[] }, fallback: string): string {
  return error.issues[0]?.message ?? fallback
}

function revalidatePromo(raffleId: string, versionId?: string) {
  revalidatePath(`/owner/raffles/${raffleId}`)
  revalidatePath(`/owner/raffles/${raffleId}/promo`)
  if (versionId) revalidatePath(`/owner/raffles/${raffleId}/promo/${versionId}`)
}

/** Una versión nueva desde la plantilla o copiando otra. Idempotente por `requestKey`. */
export async function createPromoVersion(
  input: unknown,
): Promise<ActionResultWith<{ versionId: string; versionNumber: number; message: string }>> {
  const auth = await authorizeCapability('raffles.promo.manage', {
    roles: ['owner', 'admin'],
    deniedMessage: DENIED,
  })
  if ('error' in auth) return auth
  if (!buyerPortalEnabled()) return { error: PROMO_API_COPY.portalOff }

  const parsed = createPromoVersionSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error, 'Revisa la versión elegida.') }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('staff_promo_create_version', {
    p_raffle_id: parsed.data.raffleId,
    p_source_version_id: parsed.data.sourceVersionId,
    p_request_key: parsed.data.requestKey,
  })
  if (error) return { error: mapPgError(error) }
  const row = data?.[0]
  if (!row) return { error: PROMO_API_COPY.failed }

  revalidatePromo(parsed.data.raffleId)

  let message: string = PROMO_STAFF_COPY.template.created(row.version_number)
  if (parsed.data.sourceVersionId !== null) {
    const { data: versions } = await supabase.rpc('staff_promo_versions', {
      p_raffle_id: parsed.data.raffleId,
    })
    const source = versions?.find((version) => version.version_id === parsed.data.sourceVersionId)
    if (source) {
      message = PROMO_STAFF_COPY.versions.duplicated(row.version_number, source.version_number)
    }
  }
  return {
    ok: true,
    data: { versionId: row.version_id, versionNumber: row.version_number, message },
  }
}

/** Los tres textos de un borrador. */
export async function updatePromoTexts(input: unknown): Promise<ActionResult> {
  const auth = await authorizeCapability('raffles.promo.manage', {
    roles: ['owner', 'admin'],
    deniedMessage: DENIED,
  })
  if ('error' in auth) return auth
  if (!buyerPortalEnabled()) return { error: PROMO_API_COPY.portalOff }

  const parsed = updatePromoTextsSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error, 'Revisa los textos.') }

  const supabase = await createClient()
  const { error } = await supabase.rpc('staff_promo_update_texts', {
    p_version_id: parsed.data.versionId,
    p_kicker: parsed.data.kicker,
    p_daily_label: parsed.data.dailyLabel,
    p_weekly_label: parsed.data.weeklyLabel,
  })
  if (error) return { error: mapPgError(error) }

  revalidatePromo(parsed.data.raffleId, parsed.data.versionId)
  return { ok: true }
}

const UPLOAD_PROBLEMS: Record<PromoUploadProblem, string> = {
  too_big: PROMO_STAFF_COPY.editor.fileTooBig,
  wrong_type: PROMO_STAFF_COPY.editor.fileWrongType,
  unreadable: PROMO_STAFF_COPY.editor.fileUnreadable,
  too_small: PROMO_STAFF_COPY.editor.fileTooSmall,
}

/**
 * Sube una imagen y la pone en un hueco de un borrador. El archivo se
 * re-codifica en el servidor antes de guardarse (`upload.ts`): lo que llega a la
 * base nunca es el archivo tal como lo mandó el navegador.
 */
export async function uploadPromoAsset(formData: FormData): Promise<ActionResult> {
  const auth = await authorizeCapability('raffles.promo.manage', {
    roles: ['owner', 'admin'],
    deniedMessage: DENIED,
  })
  if ('error' in auth) return auth
  if (!buyerPortalEnabled()) return { error: PROMO_API_COPY.portalOff }

  const parsed = promoAssetSlotSchema.safeParse({
    raffleId: formData.get('raffleId'),
    versionId: formData.get('versionId'),
    slot: formData.get('slot'),
  })
  if (!parsed.success) return { error: firstIssue(parsed.error, 'Revisa la imagen elegida.') }

  const file = formData.get('file')
  if (!(file instanceof File)) return { error: PROMO_STAFF_COPY.editor.fileUnreadable }

  const normalized = await normalizePromoUpload(file)
  if (!normalized.ok) return { error: UPLOAD_PROBLEMS[normalized.problem] }

  const supabase = await createClient()
  const { error } = await supabase.rpc('staff_promo_store_asset', {
    p_version_id: parsed.data.versionId,
    p_slot: parsed.data.slot,
    p_mime_type: normalized.mimeType,
    p_data_base64: normalized.base64,
  })
  if (error) return { error: mapPgError(error) }

  revalidatePromo(parsed.data.raffleId, parsed.data.versionId)
  return { ok: true }
}

/** Quita la imagen de un hueco de un borrador. La imagen se conserva para otras versiones. */
export async function clearPromoAsset(input: unknown): Promise<ActionResult> {
  const auth = await authorizeCapability('raffles.promo.manage', {
    roles: ['owner', 'admin'],
    deniedMessage: DENIED,
  })
  if ('error' in auth) return auth
  if (!buyerPortalEnabled()) return { error: PROMO_API_COPY.portalOff }

  const parsed = promoAssetSlotSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error, 'Revisa la imagen elegida.') }

  const supabase = await createClient()
  const { error } = await supabase.rpc('staff_promo_clear_asset', {
    p_version_id: parsed.data.versionId,
    p_slot: parsed.data.slot,
  })
  if (error) return { error: mapPgError(error) }

  revalidatePromo(parsed.data.raffleId, parsed.data.versionId)
  return { ok: true }
}

/**
 * Pone una versión en uso. Reintentar la misma no hace nada; si otra persona
 * cambió la versión en uso mientras se revisaba, la base lo rechaza.
 */
export async function activatePromoVersion(
  input: unknown,
): Promise<ActionResultWith<{ versionNumber: number; changed: boolean }>> {
  const auth = await authorizeCapability('raffles.promo.manage', {
    roles: ['owner', 'admin'],
    deniedMessage: DENIED,
  })
  if ('error' in auth) return auth
  if (!buyerPortalEnabled()) return { error: PROMO_API_COPY.portalOff }

  const parsed = activatePromoVersionSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error, 'Revisa la versión elegida.') }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('staff_promo_activate_version', {
    p_version_id: parsed.data.versionId,
    p_expected_active_id: parsed.data.expectedActiveId,
  })
  if (error) return { error: mapPgError(error) }
  const row = data?.[0]
  if (!row) return { error: PROMO_API_COPY.failed }

  revalidatePromo(parsed.data.raffleId, parsed.data.versionId)
  return { ok: true, data: { versionNumber: row.version_number, changed: row.changed } }
}
