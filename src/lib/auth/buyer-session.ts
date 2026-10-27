import 'server-only'

import { cache } from 'react'

import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { getAuthUser } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'

/**
 * Lo que la base dice de la sesion del comprador (D-263, `buyer_session_state`).
 *
 * Vive en `lib/auth` porque lo leen tambien las guardas del personal: una
 * persona sin membresia que tiene cuenta de comprador NO es una cuenta inactiva
 * y no se le cierra la sesion; se la lleva a su portal (BR-Y01).
 *
 * No lanza nada si la consulta falla: devuelve `null`, y quien la usa sigue su
 * camino de siempre.
 */
export type BuyerSessionState = {
  portalEnabled: boolean
  hasAccount: boolean
  emailConfirmed: boolean
  hasInternalAccess: boolean
}

export const getBuyerSessionState = cache(async (): Promise<BuyerSessionState | null> => {
  const user = await getAuthUser()
  if (!user) return null

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_session_state')
  if (error) {
    console.error('getBuyerSessionState', error)
    return null
  }
  const row = data?.[0]
  if (!row) return null
  return {
    portalEnabled: row.portal_enabled,
    hasAccount: row.has_account,
    emailConfirmed: row.email_confirmed,
    hasInternalAccess: row.has_internal_access,
  }
})

/** Si quien tiene sesion es un comprador con el correo verificado y el portal encendido. */
export async function isActiveBuyer(): Promise<boolean> {
  if (!buyerPortalEnabled()) return false
  const state = await getBuyerSessionState()
  return Boolean(state?.portalEnabled && state.hasAccount && state.emailConfirmed)
}

/** La portada del comprador. */
export const BUYER_HOME = '/comprador/boletas'
