import { ChevronRightIcon } from 'lucide-react'
import Link from 'next/link'

import { PURCHASE_STAGE_LABELS, PURCHASE_STAGE_TONES } from '@/lib/constants'
import { StatusBadge } from '@/components/data/StatusBadge'
import { shortSellerName } from '@/features/catalog/whatsapp'
import { formatDayMonthEs } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { cn } from '@/lib/utils'

import { BUYER_COPY } from '../copy'
import type { PurchaseInProcess, TicketsSummary } from '../purchase-queries'
import { groupTickets, initialsOf, isPurchaseOpen, purchasePhrase } from '../purchase-status'
import type { BuyerTicket } from '../queries'
import { BuyerTicketCard } from './BuyerTicketCard'

const C = BUYER_COPY.purchase

/** Las dos cifras de arriba: cuántas boletas confirmadas y cuánto falta por pagarlas. */
export function TicketsSummaryCards({ summary }: { summary: TicketsSummary }) {
  return (
    <dl className="grid grid-cols-2 gap-3">
      {[
        [C.home.confirmedMetric, summary.confirmedCount.toLocaleString('es-CO')],
        [C.home.pendingMetric, formatCOP(summary.pendingAmount)],
      ].map(([label, value]) => (
        <div
          key={label}
          className="border-border-glass rounded-xl border bg-(--ui-buyer-panel-surface) p-4"
        >
          <dt className="text-muted-foreground text-xs">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * Una compra en proceso en «Mis boletas»: su etapa, a quién le toca, cuántas
 * boletas le quedan y cuánto valen. Toda la tarjeta lleva a la compra. Una
 * cerrada —vencida o cancelada— se pinta apagada, con lo mismo.
 */
export function PurchaseProcessCard({ purchase }: { purchase: PurchaseInProcess }) {
  const open = isPurchaseOpen(purchase.stage)
  const count = open ? purchase.pendingCount : purchase.lineCount - purchase.assignedCount
  const stageLabel = PURCHASE_STAGE_LABELS[purchase.stage]

  return (
    <li
      className={cn(
        'border-border-glass relative rounded-xl border bg-(--ui-buyer-panel-surface) p-4 transition-colors hover:border-(--ui-buyer-card-border-hover)',
        !open && 'opacity-80',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <Link
          href={`/comprador/solicitudes/${purchase.requestId}`}
          className="ui-focus text-base font-semibold after:absolute after:inset-0 hover:underline"
          aria-label={C.openAria(stageLabel, purchase.sellerName)}
        >
          {stageLabel}
        </Link>
        <StatusBadge tone={PURCHASE_STAGE_TONES[purchase.stage]}>
          {C.cardHint[purchase.stage]}
        </StatusBadge>
      </div>
      <p className="text-muted-foreground mt-1 truncate text-sm">
        {C.cardSummary(count, purchase.sellerName)}
      </p>
      <p className="mt-2 text-sm">
        {purchasePhrase(
          purchase.stage,
          shortSellerName(purchase.sellerName, purchase.sellerAlias),
          purchase.cancelledBy,
        )}
      </p>
      {open ? (
        <p className="mt-3 flex items-center justify-between gap-2 text-sm">
          <span className="text-muted-foreground">{C.value}</span>
          <span className="flex items-center gap-1 font-semibold tabular-nums">
            {formatCOP(purchase.pendingCount * purchase.ticketPrice)}
            <ChevronRightIcon className="text-muted-foreground size-4" aria-hidden />
          </span>
        </p>
      ) : null}
    </li>
  )
}

/**
 * Las boletas confirmadas, agrupadas por vendedor y por compra (BR-Y56). El
 * nombre del vendedor encabeza; cada compra dice su rifa y su día.
 */
export function ConfirmedTicketGroups({ tickets }: { tickets: BuyerTicket[] }) {
  const groups = groupTickets(tickets)
  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.key} aria-label={group.sellerName} className="space-y-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="text-foreground flex size-10 shrink-0 items-center justify-center rounded-full bg-(--ui-buyer-avatar-surface) text-sm font-semibold"
            >
              {initialsOf(group.sellerName)}
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold">{group.sellerName}</h3>
              <p className="text-muted-foreground text-xs">{C.home.sellerTickets(group.count)}</p>
            </div>
          </div>
          {group.purchases.map((purchase) => (
            <div key={purchase.key} className="space-y-2">
              <p className="text-muted-foreground text-xs">
                {C.home.purchaseOf(purchase.raffleName, formatDayMonthEs(purchase.saleDate))}
              </p>
              <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {purchase.tickets.map((ticket) => (
                  <BuyerTicketCard key={ticket.purchaseId} ticket={ticket} />
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
