import { TableSection } from '@/components/data/TableSection'
import { PaymentStatusBadge } from '@/components/data/StatusBadge'
import { ClearanceReceiptField } from '@/features/tickets/components/ClearanceReceiptField'
import { ticketLabel } from '@/lib/tickets'

import { INHERITED_COPY } from '../copy'
import type { ContactTicket } from '../queries'

/**
 * Las boletas PAGADAS que vendió otro vendedor y que este solo atiende
 * (V2-P-15, BR-TP10): números, rifa, «Pagada» y la entrega del paz y salvo. Ni su
 * precio ni sus abonos, y sin enlace a su detalle: la venta sigue siendo de
 * quien la hizo.
 */
export function ContactTicketsSection({ tickets }: { tickets: readonly ContactTicket[] }) {
  return (
    <TableSection title={INHERITED_COPY.contact.title}>
      <p className="text-muted-foreground px-2 pb-2 text-sm">{INHERITED_COPY.contact.caption}</p>
      <ul className="space-y-3 px-2 pb-2" data-contact-tickets>
        {tickets.map((ticket) => (
          <li key={ticket.ticketId} className="bg-card space-y-2 rounded-lg border px-4 py-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-lg font-semibold tabular-nums">
                  {ticketLabel(
                    { dailyNumber: ticket.dailyNumber, weeklyNumber: ticket.weeklyNumber },
                    ticket.numberGroupCount === 1 ? 1 : 2,
                  )}
                </p>
                <p className="text-muted-foreground text-xs">{ticket.raffleName}</p>
              </div>
              <PaymentStatusBadge status="paid" />
            </div>
            <ClearanceReceiptField
              key={`${ticket.ticketId}:${ticket.clearanceDeliveredAt ?? 'pendiente'}`}
              ticketId={ticket.ticketId}
              clearanceDeliveredAt={ticket.clearanceDeliveredAt}
              clearanceAssumedDelivered={ticket.clearanceAssumedDelivered}
            />
          </li>
        ))}
      </ul>
    </TableSection>
  )
}
