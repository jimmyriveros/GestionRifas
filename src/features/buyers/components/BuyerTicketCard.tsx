import Link from 'next/link'

import { PaymentProgressBar } from '@/components/data/PaymentProgressBar'
import { PaymentStatusBadge, StatusBadge } from '@/components/data/StatusBadge'
import {
  ticketNumbersLabel,
  ticketNumbersLegend,
} from '@/features/tickets/components/TicketNumbers'
import { formatDateEs } from '@/lib/dates'
import { formatCOP } from '@/lib/money'

import { BUYER_COPY } from '../copy'
import type { BuyerTicket } from '../queries'

const C = BUYER_COPY.tickets

/**
 * Una boleta del comprador en su lista (BR-Y26). Una vigente dice cuanto lleva
 * abonado y cuanto falta, con la barra y su porcentaje siempre al lado de la
 * etiqueta de estado (D-130). Una que ya no es suya conserva lo que tenia y lo
 * dice con palabras.
 */
export function BuyerTicketCard({ ticket }: { ticket: BuyerTicket }) {
  const label = ticketNumbersLabel(ticket)
  const legend = ticketNumbersLegend(ticket)
  const ratio = ticket.salePrice > 0 ? (ticket.paidAmount / ticket.salePrice) * 100 : 0

  return (
    <li className="border-border-glass bg-surface-glass-subtle hover:border-primary/50 relative rounded-xl border p-4 transition-colors">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/comprador/boletas/${ticket.purchaseId}`}
            className="font-mono text-xl font-semibold tabular-nums after:absolute after:inset-0 hover:underline"
            aria-label={C.openAria(label, ticket.raffleName)}
          >
            {label}
          </Link>
          {legend ? <p className="text-muted-foreground text-xs">{legend}</p> : null}
        </div>
        {ticket.isCurrent && ticket.paymentStatus ? (
          <PaymentStatusBadge status={ticket.paymentStatus} />
        ) : (
          <StatusBadge tone="neutral">{C.ended}</StatusBadge>
        )}
      </div>

      <p className="mt-2 truncate text-sm font-medium">{ticket.raffleName}</p>
      <p className="text-muted-foreground truncate text-xs">
        {`${ticket.sellerName} · ${ticket.organizationName} · ${formatDateEs(ticket.saleDate)}`}
      </p>

      {ticket.isCurrent && ticket.paymentStatus ? (
        <div className="mt-3 space-y-1.5">
          <div className="flex items-center gap-2">
            <PaymentProgressBar
              percentage={ratio}
              status={ticket.paymentStatus}
              label={`${Math.round(ratio)} % abonado`}
            />
            <span className="text-muted-foreground shrink-0 text-xs tabular-nums">{`${Math.round(ratio)} %`}</span>
          </div>
          <p className="text-sm tabular-nums">
            {`${C.paid} ${formatCOP(ticket.paidAmount)} de ${formatCOP(ticket.salePrice)}`}
            {ticket.pendingAmount ? (
              <span className="text-muted-foreground">{` · ${C.pending} ${formatCOP(ticket.pendingAmount)}`}</span>
            ) : null}
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground mt-3 text-sm">
          {C.endedReason[ticket.endReason ?? ''] ?? C.ended}
        </p>
      )}
    </li>
  )
}
