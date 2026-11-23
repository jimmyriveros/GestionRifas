import { TableSection } from '@/components/data/TableSection'

import { PROMO_SELLER_COPY } from '../copy'
import { listSellerPromoRaffles } from '../queries'
import { posterFileName } from '../rules'
import { SellerPromoPoster } from './SellerPromoPoster'

const C = PROMO_SELLER_COPY

/**
 * La boleta promocional en la ficha del cliente, en el portal del vendedor
 * (D-268, BR-Y35). Una por cada rifa activa en la que el cliente tiene boletas
 * asignadas HOY; si no tiene ninguna, se dice por qué no hay imagen en vez de
 * ofrecer un afiche vacío. La monta la ficha solo con el portal del comprador
 * encendido: la imagen remite a él.
 */
export async function ClientPromoPosterSection({
  clientId,
  clientName,
}: {
  clientId: string
  clientName: string
}) {
  const raffles = await listSellerPromoRaffles(clientId)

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
                  {raffle.hasTemplate ? (
                    <SellerPromoPoster
                      clientId={clientId}
                      clientName={clientName}
                      raffleId={raffle.raffleId}
                      raffleName={raffle.raffleName}
                      fileName={posterFileName(raffle.shortCode, false)}
                    />
                  ) : (
                    <p className="text-sm">{C.noTemplate}</p>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </TableSection>
  )
}
