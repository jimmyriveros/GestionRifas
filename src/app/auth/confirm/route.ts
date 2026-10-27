import type { EmailOtpType } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { createClient } from '@/lib/supabase/server'

/**
 * Abre el enlace de los correos de Auth: la invitación, el de elegir contraseña (I-206, D-254) y,
 * con el portal del comprador encendido, la confirmación del correo de un comprador (D-263).
 *
 * Las plantillas (`supabase/templates/`) apuntan aquí con el `token_hash` del correo, y la sesión
 * nace en el SERVIDOR con `verifyOtp`, en cookies. Así el enlace funciona:
 *   · aunque lo haya generado la clave de servicio —la invitación y su reenvío—, que no trae el
 *     `code` PKCE que espera `/auth/callback` y dejaba la sesión en el fragmento (`#access_token`);
 *   · y aunque se abra en otro navegador o en otro teléfono que el que pidió el correo.
 *
 * No hay `next`: cada tipo tiene su destino fijo, así que un enlace manipulado no puede llevar a
 * ningún otro sitio (D-253). Elegir contraseña lleva a la pantalla de quien la pidió: la del
 * comprador si no tiene acceso interno, la de siempre si lo tiene. `/auth/callback` se queda para
 * los enlaces que salieron antes del cambio de plantillas.
 */
const INTERNAL_TYPES: ReadonlySet<string> = new Set<EmailOtpType>(['invite', 'recovery'])
const BUYER_TYPES: ReadonlySet<string> = new Set<EmailOtpType>(['signup'])
const DESTINATION = '/reset-password'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const buyerPortal = buyerPortalEnabled()

  const accepted = Boolean(
    type && (INTERNAL_TYPES.has(type) || (buyerPortal && BUYER_TYPES.has(type))),
  )

  if (tokenHash && type && accepted) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash: tokenHash,
    })
    if (!error) {
      if (type === 'signup') {
        return NextResponse.redirect(`${origin}/comprador/bienvenida`)
      }
      if (type === 'recovery' && buyerPortal) {
        const { data } = await supabase.rpc('buyer_session_state')
        const state = data?.[0]
        if (state?.has_account && !state.has_internal_access) {
          return NextResponse.redirect(`${origin}/comprador/nueva-contrasena`)
        }
      }
      return NextResponse.redirect(`${origin}${DESTINATION}`)
    }
    if (type === 'signup') {
      return NextResponse.redirect(`${origin}/comprador/ingresar?error=enlace`)
    }
  }

  // El mismo aviso que el callback: «El enlace no es válido o ya expiró. Solicítalo nuevamente.»
  return NextResponse.redirect(`${origin}/login?error=auth_callback`)
}
