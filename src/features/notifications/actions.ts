'use server'

import { revalidatePath } from 'next/cache'

import { authorizeAction } from '@/lib/auth/guards'
import { mapPgError } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/lib/action-result'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Marcar los avisos como leidos.
 *
 * No recibe ids: marca los del propio usuario. Asi no hay nada que validar ni
 * nada que manipular —el privilegio de `authenticated` sobre `notifications`
 * esta acotado a la COLUMNA `read_at` (0023), y la politica, a las filas
 * propias—. Lo peor que puede hacer alguien con esta accion es marcar como
 * leidos sus propios avisos.
 */
export async function markNotificationsRead(ids?: string[]): Promise<ActionResult> {
  const auth = await authorizeAction(['owner', 'admin', 'seller'])
  if ('error' in auth) return auth

  // D-281: también se puede marcar solo lo que se abrió. Los identificadores no
  // amplían nada: la política sigue limitando la escritura a las filas propias.
  const clean = ids?.filter((id) => UUID.test(id)).slice(0, 50)
  if (ids && (!clean || clean.length === 0)) return { ok: true }

  const supabase = await createClient()
  let update = supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .is('read_at', null)
  if (clean) update = update.in('id', clean)
  const { error } = await update

  if (error) return { error: mapPgError(error) }

  // La campanita se pinta en el armazon, que esta en TODAS las pantallas
  // protegidas: revalidar la ruta actual basta para que el contador baje.
  revalidatePath('/', 'layout')
  return { ok: true }
}
