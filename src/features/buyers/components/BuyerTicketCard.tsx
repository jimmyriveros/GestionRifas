import Link from 'next/link'

import { PaymentProgressBar } from '@/components/data/PaymentProgressBar'
import { PaymentStatusBadge, StatusBadge } from '@/components/data/StatusBadge'
import {
  ticketNumbersLabel,
  ticketNumbersLegend,
} from '@/features/tickets/components/TicketNumbers'
import { formatCOP } from '@/lib/money'

import { BUYER_COPY } from '../copy'
import type { BuyerTicket } from '../queries'

const C = BUYER_COPY.tickets
const T = BUYER_COPY.purchase.ticket

/**
 * Una boleta confirmada del comprador (D-272, BR-Y57): la tarjeta dice SOLO lo
 * que su estado de pago necesita.
 *
 *   Pagada      números, rifa, valor y estado. Sin «abonado» igual al total, sin
 *               saldo en cero y sin una barra al 100 %: no dicen nada nuevo.
 *   Abonada     valor, abonado, lo que falta y la barra, siempre junto a su
 *               insignia (D-130).
 *   Sin pagar   el saldo pendiente, que es su valor entero. Sin barra vacía.
 *   Ya no es tuya   lo que tenía y por qué dejó de serlo, sin dinero (BR-Y27).
 *
 * Los números se pintan como los define su rifa, con sus ceros (D-261). Toda la
 * tarjeta lleva al detalle, donde está «Realizar un abono».
 */
export function BuyerTicketCard({ ticket }: { ticket: BuyerTicket }) {
  const label = ticketNumbersLabel(ticket)
  const legend = ticketNumbersLegend(ticket)
  const status = ticket.isCurrent ? ticket.paymentStatus : null
  const percentage =
    ticket.salePrice > 0 ? Math.round((ticket.paidAmount / ticket.salePrice) * 100) : 0

  return (
    <li
      className="border-border-glass relative rounded-xl border bg-(--ui-buyer-panel-surface) p-4 transition-colors hover:border-(--ui-buyer-card-border-hover)"
      data-ticket-state={status ?? 'ended'}
    >
      <p className="text-muted-foreground truncate text-xs">{ticket.raffleName}</p>
      <div className="mt-1 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/comprador/boletas/${ticket.purchaseId}`}
            className="ui-focus font-mono text-xl font-semibold tabular-nums after:absolute after:inset-0 hover:underline"
            aria-label={C.openAria(label, ticket.raffleName)}
          >
            {label}
          </Link>
          {legend ? <p className="text-muted-foreground text-xs">{legend}</p> : null}
        </div>
        {status ? (
          <PaymentStatusBadge status={status} />
        ) : (
          <StatusBadge tone="neutral">{C.ended}</StatusBadge>
        )}
      </div>

      {status === 'paid' ? (
        <p className="mt-3 flex items-center justify-between gap-2 text-sm">
          <span className="text-muted-foreground">{T.value}</span>
          <span className="font-semibold tabular-nums">{formatCOP(ticket.salePrice)}</span>
        </p>
      ) : null}

      {status === 'partial' ? (
        <div className="mt-3 space-y-2">
          <PaymentProgressBar
            percentage={percentage}
            status="partial"
            label={T.progressLabel(percentage)}
          />
          <dl className="grid grid-cols-3 gap-2 text-sm tabular-nums">
            {[
              [T.value, ticket.salePrice],
              [T.paid, ticket.paidAmount],
              [T.missing, ticket.pendingAmount ?? 0],
            ].map(([term, amount]) => (
              <div key={term} className="min-w-0">
                <dt className="text-muted-foreground text-xs">{term}</dt>
                <dd className="truncate font-semibold">{formatCOP(Number(amount))}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {status === 'unpaid' ? (
        <p className="mt-3 flex items-center justify-between gap-2 text-sm">
          <span className="text-muted-foreground">{T.balance}</span>
          <span className="font-semibold tabular-nums">{formatCOP(ticket.salePrice)}</span>
        </p>
      ) : null}

      {status === null ? (
        <p className="text-muted-foreground mt-3 text-sm">
          {C.endedReason[ticket.endReason ?? ''] ?? C.ended}
        </p>
      ) : null}
    </li>
  )
}
