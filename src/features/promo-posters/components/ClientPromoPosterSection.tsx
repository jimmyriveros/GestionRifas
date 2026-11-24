import { TableSection } from '@/components/data/TableSection'
import { siteUrl } from '@/lib/site-url'

import { PROMO_SELLER_COPY } from '../copy'
import { getClientPortalStatus, listSellerPromoRaffles } from '../queries'
import { hasPortalAccess, posterFileName } from '../rules'
import { portalTicketsUrl } from '../share'
import { SellerPromoPoster } from './SellerPromoPoster'

const C = PROMO_SELLER_COPY

function isPortalOff(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && (error as { code?: unknown }).code === '0A000'
  )
}

/**
 * La boleta promocional en la ficha del cliente, en el portal del vendedor
 * (D-268, BR-Y35, D-269). Una por cada rifa activa en la que el cliente tiene
 * boletas asignadas HOY; si no tiene ninguna, se dice por qué no hay imagen en
 * vez de ofrecer un afiche vacío. La monta la ficha solo con el portal del
 * comprador encendido.
 *
 * El enlace al portal solo va si el cliente tiene una cuenta de comprador
 * vinculada (BR-Y42): sin ella, el mensaje no promete un portal que no existe.
 */
export async function ClientPromoPosterSection({
  clientId,
  clientName,
  clientPhone,
  sellerId,
}: {
  clientId: string
  clientName: string
  clientPhone: string | null
  /** El vendedor de la sesión: el filtro «vendedor» del enlace al portal. */
  sellerId: string
}) {
  let raffles: Awaited<ReturnType<typeof listSellerPromoRaffles>>
  let portalStatus: Awaited<ReturnType<typeof getClientPortalStatus>>
  try {
    ;[raffles, portalStatus] = await Promise.all([
      listSellerPromoRaffles(clientId),
      getClientPortalStatus(clientId),
    ])
  } catch (error) {
    // La bandera del portal apagada en la base (`feature_not_supported`, 0085)
    // no tumba la ficha: se dice que la boleta promocional no está disponible.
    if (isPortalOff(error)) {
      return (
        <TableSection title={C.title}>
          <p className="text-muted-foreground px-2 py-2 text-sm">{C.portalOff}</p>
        </TableSection>
      )
    }
    throw error
  }
  const withPortal = hasPortalAccess(portalStatus)

  return (
    <TableSection title={C.title}>
      <div className="space-y-4 px-2 py-2">
        {raffles.length === 0 ? (
          <p className="text-muted-foreground text-sm">{C.noTickets}</p>
        ) : (
          <>
            <p className="text-muted-foreground text-sm">{C.description}</p>
            <ul className="space-y-5">
              {raffles.map((raffle) => (
                <li key={raffle.raffleId} className="space-y-2">
                  <div>
                    <p className="font-medium">{raffle.raffleName}</p>
                    <p className="text-muted-foreground text-sm">{C.tickets(raffle.ticketCount)}</p>
                  </div>
                  <SellerPromoPoster
                    target={{
                      clientId,
                      clientName,
                      raffleId: raffle.raffleId,
                      raffleName: raffle.raffleName,
                      phone: clientPhone,
                      portalUrl: withPortal
                        ? portalTicketsUrl(siteUrl(), sellerId, raffle.raffleId)
                        : null,
                      portalStatus,
                      ticketCount: raffle.ticketCount,
                      hasTemplate: raffle.hasTemplate,
                      fileName: posterFileName(raffle.shortCode, false),
                    }}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </TableSection>
  )
}
