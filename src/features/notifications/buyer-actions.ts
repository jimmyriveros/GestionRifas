'use server'

import { revalidatePath } from 'next/cache'

import { authorizeBuyerAction } from '@/features/buyers/session'
import type { ActionResult } from '@/lib/action-result'
import { mapPgError } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Marcar como leídos los avisos del comprador (0095): todos, o los que abrió.
 *
 * La base (`buyer_mark_notifications_read`) solo toca los de la cuenta de la
 * sesión: un identificador ajeno no marca nada. Lo peor que puede hacer alguien
 * con esta acción es marcar como leídos sus propios avisos.
 */
export async function markBuyerNotificationsRead(ids?: string[]): Promise<ActionResult> {
  const auth = await authorizeBuyerAction()
  if ('error' in auth) return auth

  const clean = ids?.filter((id) => UUID.test(id)).slice(0, 50)
  if (ids && (!clean || clean.length === 0)) return { ok: true }

  const supabase = await createClient()
  const { error } = await supabase.rpc(
    'buyer_mark_notifications_read',
    clean ? { p_ids: clean } : {},
  )
  if (error) return { error: mapPgError(error) }

  revalidatePath('/comprador', 'layout')
  return { ok: true }
}
