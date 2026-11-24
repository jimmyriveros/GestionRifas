import { NextResponse, type NextRequest } from 'next/server'

import { PROMO_API_COPY } from '@/features/promo-posters/copy'
import { renderPromoPosterPng } from '@/features/promo-posters/image/render'
import { posterInputFrom, posterTicketsFrom } from '@/features/promo-posters/payload'
import { getClientPortalStatus, getSellerPoster } from '@/features/promo-posters/queries'
import {
  activeMembershipOrFail,
  fail,
  isUuid,
  pngResponse,
} from '@/features/promo-posters/route-helpers'
import { hasPortalAccess, posterFileName } from '@/features/promo-posters/rules'
import { getAuthUser } from '@/lib/auth/session'
import { buyerPortalEnabled } from '@/lib/buyer-portal'

/**
 * El afiche REAL de un cliente en una rifa (D-268, BR-Y35..BR-Y37).
 *
 * Solo el VENDEDOR del cliente: la cartera es suya (BR-Q01, D-198). Parámetros:
 * `clientId` y `raffleId`. Las boletas, su orden y su total los decide la base
 * (`seller_promo_poster_input`, 0089) en una sola consulta; aquí no se acepta
 * ningún número, ningún total y ninguna organización del navegador. Un cliente
 * ajeno responde 404, igual que uno inexistente.
 *
 * Generar NO escribe nada: ni ventas, ni pagos, ni reservas, ni paz y salvo, ni
 * una copia de la imagen (BR-Y39, BR-Y40). Sin boletas asignadas, sin versión
 * en uso o con la rifa cerrada responde 409 y no dibuja nada: nunca un afiche
 * real vacío ni con números de ejemplo.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  if (!buyerPortalEnabled()) return fail(404, PROMO_API_COPY.notFound)
  const user = await getAuthUser()
  if (!user) return fail(401, PROMO_API_COPY.signIn)

  const membership = await activeMembershipOrFail()
  if (membership instanceof NextResponse) return membership
  if (membership.role !== 'seller') return fail(403, PROMO_API_COPY.forbidden)

  const clientId = request.nextUrl.searchParams.get('clientId')
  const raffleId = request.nextUrl.searchParams.get('raffleId')
  if (!isUuid(clientId) || !isUuid(raffleId)) return fail(400, PROMO_API_COPY.invalid)

  try {
    const [result, portalStatus] = await Promise.all([
      getSellerPoster(clientId, raffleId),
      getClientPortalStatus(clientId),
    ])
    if (!result) return fail(404, PROMO_API_COPY.notFound)
    if (result.status === 'no_template') return fail(409, PROMO_API_COPY.noTemplate)
    if (result.status === 'no_tickets') return fail(409, PROMO_API_COPY.noTickets)
    if (result.status !== 'ready') return fail(409, PROMO_API_COPY.raffleInactive)

    const tickets = posterTicketsFrom(result.tickets, result.payload.raffle.numberFormat)
    const png = await renderPromoPosterPng(
      // El aviso del portal, solo si el cliente puede entrar a uno (D-269, BR-Y42).
      posterInputFrom(result.payload, 'real', tickets, result.total, hasPortalAccess(portalStatus)),
    )
    return pngResponse(png, posterFileName(result.payload.raffle.shortCode, false))
  } catch (error) {
    console.error('promo-poster: no se pudo componer el afiche', error)
    return fail(500, PROMO_API_COPY.failed)
  }
}
