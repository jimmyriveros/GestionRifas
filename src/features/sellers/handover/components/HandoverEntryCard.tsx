import { ArrowRightLeftIcon } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateEs } from '@/lib/dates'

import { HANDOVER_COPY } from '../copy'
import type { HandoverOverview } from '../types'

const C = HANDOVER_COPY.entry

/**
 * La entrada al traspaso desde la ficha de un vendedor sin acceso (V2-P-15).
 * Solo la ve quien tiene `sellers.handover`; la página decide si se pinta.
 *
 * RECUENTOS, NUNCA CLIENTES (D-198): cuántas boletas pueden pasar, cuántas
 * pagadas cambian solo de contacto y cuántas compras hay que resolver antes.
 */
export function HandoverEntryCard({ overview }: { overview: HandoverOverview }) {
  const { tickets, protected: prot, seller, lastHandover } = overview
  const movable = tickets.unpaid + tickets.partial + tickets.unsold
  const pendingItems = prot.purchases + prot.installments
  const nothing = movable === 0 && tickets.paid === 0 && pendingItems === 0

  return (
    <Card data-handover-entry>
      <CardHeader>
        <CardTitle className="text-base">
          <h2>{C.title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {nothing ? (
          <p className="text-muted-foreground text-sm">{C.nothing}</p>
        ) : (
          <>
            <p className="text-sm">{C.lead(seller.name)}</p>
            <ul className="text-muted-foreground list-disc space-y-1 ps-5 text-sm">
              {movable > 0 ? <li>{C.movable(movable)}</li> : null}
              {tickets.paid > 0 ? <li>{C.paid(tickets.paid)}</li> : null}
              {pendingItems > 0 ? <li>{C.protected(pendingItems)}</li> : null}
            </ul>
          </>
        )}
        {lastHandover ? (
          <p className="text-muted-foreground text-xs">
            {C.last(formatDateEs(lastHandover.createdAt), lastHandover.toName)}
          </p>
        ) : null}
        {nothing ? null : (
          <Button asChild size="touch">
            <Link href={`/owner/sellers/${seller.id}/traspaso`}>
              <ArrowRightLeftIcon aria-hidden />
              {movable > 0 || tickets.paid > 0 ? C.action : C.resolve}
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
