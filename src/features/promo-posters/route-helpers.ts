import 'server-only'

import { NextResponse } from 'next/server'

import { MEMBERSHIP_CHECK_MESSAGE, MembershipCheckError } from '@/lib/auth/membership-check'
import { getActiveMembership, type ActiveMembership } from '@/lib/auth/session'
import { MAINTENANCE_PAUSE_MESSAGE, MaintenancePauseError } from '@/lib/maintenance-pause'

import { PROMO_API_COPY } from './copy'

/**
 * Lo que comparten las dos rutas de la imagen (D-268, `docs/SECURITY.md` §5.3).
 *
 * Un Route Handler no pasa por el `layout.tsx` de ningún grupo (D-060), así que
 * cada ruta comprueba EN SU CUERPO, en este orden: el portal del comprador
 * encendido en este servidor (404, como si la ruta no existiera), la sesión
 * (401) y, con `activeMembershipOrFail`, la membresía ACTIVA (403; una que no se
 * pudo leer o la pausa de publicación, 503); después, cada una, su rol o su
 * capacidad. La base vuelve a comprobarlo todo.
 *
 * `private, no-store` EN TODAS LAS RESPUESTAS: la imagen lleva los números de un
 * cliente o un borrador del Dueño, y no puede quedarse en una caché compartida
 * ni servírsele a otra persona.
 */

export const PRIVATE_NO_STORE = 'private, no-store, max-age=0'

export { isUuid } from './rules'

export function fail(status: number, error: string): NextResponse {
  return NextResponse.json({ error }, { status, headers: { 'Cache-Control': PRIVATE_NO_STORE } })
}

export async function activeMembershipOrFail(): Promise<ActiveMembership | NextResponse> {
  let membership: ActiveMembership | null
  try {
    membership = await getActiveMembership()
  } catch (error) {
    if (error instanceof MaintenancePauseError) return fail(503, MAINTENANCE_PAUSE_MESSAGE)
    if (error instanceof MembershipCheckError) return fail(503, MEMBERSHIP_CHECK_MESSAGE)
    throw error
  }
  if (!membership) return fail(403, PROMO_API_COPY.inactive)
  return membership
}

export function pngResponse(png: ArrayBuffer, fileName: string): NextResponse {
  return new NextResponse(png, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Content-Length': String(png.byteLength),
      'Cache-Control': PRIVATE_NO_STORE,
      // El nombre sale de `posterFileName`: solo letras, cifras y guiones.
      'Content-Disposition': `inline; filename="${fileName}"`,
    },
  })
}
