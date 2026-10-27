import 'server-only'

import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'

import { getBuyerSessionState } from '@/lib/auth/buyer-session'
import { createClient } from '@/lib/supabase/server'

import { safeNextPath } from '@/features/auth/safe-next-path'

import { buyerPortalEnabled } from '@/lib/buyer-portal'

/**
 * La sesion vista desde el portal del comprador (D-263, BR-Y01, BR-Y05).
 *
 * Una cuenta de comprador no es una membresia: estas guardas NO usan
 * `getActiveMembership`, y una persona sin acceso interno no se trata aqui como
 * una cuenta inactiva. Lo que decide es `buyer_session_state` (0085), que no
 * lanza nada y responde con la hora y los datos de la base.
 */

export type BuyerProfile = {
  accountId: string
  fullName: string
  email: string
  phoneE164: string
  phoneCountry: string
  phoneLoginEnabled: boolean
  phoneInConflict: boolean
  termsVersion: string | null
  privacyVersion: string | null
  marketingAccepted: boolean
  hasInternalAccess: boolean
  createdAt: string
}

export const getBuyerProfile = cache(async (): Promise<BuyerProfile | null> => {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_profile')
  if (error) return null
  const row = data?.[0]
  if (!row) return null
  return {
    accountId: row.account_id,
    fullName: row.full_name,
    email: row.email,
    phoneE164: row.phone_e164,
    phoneCountry: row.phone_country,
    phoneLoginEnabled: row.phone_login_enabled,
    phoneInConflict: row.phone_in_conflict,
    termsVersion: row.terms_version,
    privacyVersion: row.privacy_version,
    marketingAccepted: row.marketing_accepted,
    hasInternalAccess: row.has_internal_access,
    createdAt: row.created_at,
  }
})

/** La direccion de ingreso, con la vuelta a donde se iba (solo una ruta de Rifas, D-253). */
export function buyerLoginPath(next?: string | null): string {
  const safe = safeNextPath(next ?? null)
  return safe ? `/comprador/ingresar?next=${encodeURIComponent(safe)}` : '/comprador/ingresar'
}

/**
 * Exige un comprador para una PANTALLA del portal. Sin el portal encendido, la
 * pagina no existe. Sin sesion, a ingresar. Con acceso interno y sin cuenta de
 * comprador, a activarla con la misma identidad.
 */
export async function requireBuyer(currentPath: string): Promise<BuyerProfile> {
  if (!buyerPortalEnabled()) notFound()

  const state = await getBuyerSessionState()
  if (!state) redirect(buyerLoginPath(currentPath))
  if (!state.portalEnabled) notFound()

  if (!state.hasAccount) {
    if (state.hasInternalAccess) {
      redirect(`/comprador/activar?next=${encodeURIComponent(currentPath)}`)
    }
    redirect(buyerLoginPath(currentPath))
  }
  if (!state.emailConfirmed) redirect(buyerLoginPath(currentPath))

  const profile = await getBuyerProfile()
  if (!profile) redirect(buyerLoginPath(currentPath))
  return profile
}

/**
 * Lo mismo para una Server Action: devuelve un error mostrable en vez de
 * redirigir, para que lo escrito siga en su sitio. Es la PRIMERA linea de la
 * accion, nunca la unica: decide la base (`require_buyer`, 0085).
 */
export async function authorizeBuyerAction(): Promise<{ ok: true } | { error: string }> {
  if (!buyerPortalEnabled())
    return { error: 'Las compras desde el catálogo todavía no están disponibles.' }
  const state = await getBuyerSessionState()
  if (!state) return { error: 'Tu sesión terminó. Vuelve a ingresar.' }
  if (!state.portalEnabled)
    return { error: 'Las compras desde el catálogo todavía no están disponibles.' }
  if (!state.hasAccount || !state.emailConfirmed) {
    return { error: 'Ingresa con tu cuenta de comprador para continuar.' }
  }
  return { ok: true }
}
