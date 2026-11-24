import { NextResponse, type NextRequest } from 'next/server'

import { PROMO_API_COPY } from '@/features/promo-posters/copy'
import { renderPromoPosterPng } from '@/features/promo-posters/image/render'
import { posterInputFrom } from '@/features/promo-posters/payload'
import { getStaffPromoPreview } from '@/features/promo-posters/queries'
import {
  activeMembershipOrFail,
  fail,
  isUuid,
  pngResponse,
} from '@/features/promo-posters/route-helpers'
import {
  parseSampleCount,
  posterFileName,
  sampleTicketNumbers,
} from '@/features/promo-posters/rules'
import { hasCapability } from '@/lib/auth/capability-resolver'
import { getAuthUser } from '@/lib/auth/session'
import { buyerPortalEnabled } from '@/lib/buyer-portal'

/**
 * La vista previa del Dueño: una versión —también un borrador— con números DE
 * EJEMPLO, marcada «Datos de ejemplo» en la imagen y en lo que se descarga
 * (D-268, BR-Y39).
 *
 * Parámetros: `versionId` (uuid) y `sample` (1, 3 o 5 boletas; 5 por omisión).
 * Ningún dato de un cliente: el personal no ve la cartera (D-198), y los números
 * los inventa `sampleTicketNumbers` con las cifras de la rifa.
 *
 * Una versión de otra organización, o sin la capacidad, responde 404 igual que
 * una que no existe: la base no distingue los dos casos.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  if (!buyerPortalEnabled()) return fail(404, PROMO_API_COPY.notFound)
  const user = await getAuthUser()
  if (!user) return fail(401, PROMO_API_COPY.signIn)

  const membership = await activeMembershipOrFail()
  if (membership instanceof NextResponse) return membership
  if (!(await hasCapability(membership, 'raffles.promo.manage'))) {
    return fail(403, PROMO_API_COPY.forbidden)
  }

  const versionId = request.nextUrl.searchParams.get('versionId')
  if (!isUuid(versionId)) return fail(400, PROMO_API_COPY.invalid)
  const sample = parseSampleCount(request.nextUrl.searchParams.get('sample'))

  try {
    const payload = await getStaffPromoPreview(versionId)
    if (!payload) return fail(404, PROMO_API_COPY.notFound)

    const digits = payload.raffle.numberFormat.groups.map((group) => group.digits)
    const png = await renderPromoPosterPng(
      // La vista de ejemplo enseña el aviso del portal: es como la verá un cliente con cuenta.
      posterInputFrom(payload, 'sample', sampleTicketNumbers(digits, sample), sample, true),
    )
    return pngResponse(
      png,
      posterFileName(payload.raffle.shortCode, true, payload.version.versionNumber),
    )
  } catch (error) {
    // Al registro del servidor, nunca a la respuesta (D-044).
    console.error('promo-poster: no se pudo componer la vista previa', error)
    return fail(500, PROMO_API_COPY.failed)
  }
}
