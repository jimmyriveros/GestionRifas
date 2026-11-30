'use client'

import { CheckIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { PaymentProgressBar } from '@/components/data/PaymentProgressBar'
import { PaymentStatusBadge, StatusBadge } from '@/components/data/StatusBadge'
import { Button } from '@/components/ui/button'
import { TicketCard, type TicketCardNumber } from '@/features/tickets/components/TicketCard'
import { formatCOP } from '@/lib/money'

import { AmountField } from './AmountField'
import { amountErrorText, EDITOR_COPY } from './copy'
import { editorPaymentStatus } from './rules'
import type { DraftRowState } from './use-allocation-draft'

const C = EDITOR_COPY

export type AllocationTicket = {
  /** Los números como se nombra la boleta: «0301 / 3001». */
  label: string
  numbers: readonly TicketCardNumber[]
  /** El precio de la rifa, para tacharlo si el de venta es distinto. */
  rafflePrice: number | null
}

/**
 * Una boleta del Payment Allocation Editor (P02.1 §7): la Ticket Card con el
 * campo «Recibido hoy», «Pago total», el progreso y el saldo PROYECTADOS.
 *
 * Lo que se ve mientras se escribe es lo que QUEDARÍA, no un pago guardado:
 * $0 → Sin pagar; menos que el saldo → Abonada; todo → Pagada (§7.3). La barra
 * solo aparece con un pago parcial; una boleta pagada dice «Pago completo» y no
 * pinta un saldo en cero (§7.4).
 *
 * En un abono posterior se distingue lo que ya tenía —«Abonado anteriormente»,
 * «Saldo actual»— de lo nuevo, y el saldo de abajo es el que quedará.
 */
export function TicketAllocationCard({
  row,
  ticket,
  mode,
  options,
  panel,
  onRawChange,
  onTidy,
  onFull,
  disabled,
}: {
  row: DraftRowState<unknown>
  ticket: AllocationTicket
  mode: 'sale' | 'installment'
  options?: ReactNode
  panel?: ReactNode
  onRawChange: (raw: string) => void
  onTidy: () => void
  onFull: () => void
  disabled?: boolean
}) {
  const fieldId = `recibido-${row.id}`
  const assign = row.action === 'assign'
  const paidAfter = row.paid + (row.problem ? 0 : row.amount)
  const status = editorPaymentStatus(row.problem ? 0 : row.amount, row.price, row.paid)
  const balance = Math.max(0, row.price - paidAfter)
  const percentage = row.price > 0 ? Math.round((paidAfter / row.price) * 100) : 0

  const badge = assign ? (
    <PaymentStatusBadge status={status} />
  ) : (
    <StatusBadge tone="warning">
      {row.action === 'keep' ? C.ticket.keep : C.ticket.return}
    </StatusBadge>
  )

  return (
    <TicketCard
      ariaLabel={C.ticket.aria(ticket.label)}
      numbers={ticket.numbers}
      price={row.price}
      originalPrice={
        ticket.rafflePrice !== null && ticket.rafflePrice !== row.price ? ticket.rafflePrice : null
      }
      priceLabel={C.ticket.price}
      originalPriceLabel={C.ticket.originalPrice}
      status={badge}
      options={options}
      panel={panel}
      muted={!assign}
    >
      {!assign ? (
        <p className="text-muted-foreground text-[0.8125rem]">
          {row.action === 'keep' ? C.ticket.keepNote : C.ticket.returnNote}
        </p>
      ) : (
        <>
          {mode === 'installment' ? (
            <div className="mb-3 flex gap-5">
              <div className="flex-1">
                <p className="text-muted-foreground text-[0.8125rem]">{C.balance.paidBefore}</p>
                <p className="text-[0.9375rem] font-bold tabular-nums">{formatCOP(row.paid)}</p>
              </div>
              <div className="flex-1">
                <p className="text-muted-foreground text-[0.8125rem]">{C.balance.current}</p>
                <p className="text-[0.9375rem] font-bold tabular-nums">{formatCOP(row.cap)}</p>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-end gap-2.5">
            <AmountField
              id={fieldId}
              className="max-w-[18.125rem] min-w-[6.25rem] flex-1 min-[361px]:min-w-[7.5rem]"
              label={mode === 'sale' ? C.amount.sale : C.amount.installment}
              labelSuffix={C.amount.forTicket(ticket.label)}
              value={row.raw}
              onChange={onRawChange}
              onBlur={onTidy}
              disabled={disabled}
              error={row.problem ? amountErrorText(row.problem, row.cap, mode) : null}
              errorOutside
            />
            <Button
              type="button"
              variant="outline"
              className="h-11 gap-1.5 px-2.5 text-xs font-semibold"
              onClick={onFull}
              disabled={disabled}
              aria-label={
                mode === 'sale'
                  ? C.amount.fullAria(ticket.label)
                  : C.amount.fullInstallmentAria(ticket.label)
              }
            >
              <CheckIcon className="size-[1.0625rem]" aria-hidden />
              {mode === 'sale' ? C.amount.full : C.amount.fullInstallment}
            </Button>
          </div>
          {row.problem ? (
            <p id={`${fieldId}-error`} className="text-status-error-text mt-1.5 text-xs">
              {amountErrorText(row.problem, row.cap, mode)}
            </p>
          ) : null}

          {!row.problem && percentage > 0 && percentage < 100 ? (
            <PaymentProgressBar
              className="mt-2.5 h-[5px]"
              percentage={percentage}
              status="partial"
              label={C.balance.progressAria(percentage)}
            />
          ) : null}
          {!row.problem && balance > 0 ? (
            <p className="text-muted-foreground mt-2.5 flex items-center justify-between gap-2.5 text-xs">
              <span>{mode === 'sale' ? C.balance.pending : C.balance.after}</span>
              <strong className="text-foreground text-[0.8125rem] tabular-nums">
                {formatCOP(balance)}
              </strong>
            </p>
          ) : null}
          {!row.problem && balance === 0 ? (
            <p className="text-muted-foreground mt-2.5 flex items-center gap-1.5 text-xs">
              <CheckIcon className="size-4" aria-hidden />
              {C.balance.complete}
            </p>
          ) : null}
        </>
      )}
    </TicketCard>
  )
}
