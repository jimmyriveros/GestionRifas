'use client'

import { CheckIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { PaymentProgressBar } from '@/components/data/PaymentProgressBar'
import { PaymentStatusBadge, StatusBadge } from '@/components/data/StatusBadge'
import { Button } from '@/components/ui/button'
import { TicketCard, type TicketCardNumber } from '@/features/tickets/components/TicketCard'
import { formatCOP } from '@/lib/money'
import { cn } from '@/lib/utils'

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
 * Una boleta del Payment Allocation Editor, en TRES ZONAS (Ticket Card V2.2,
 * P02.1 Final Refinement, D-279). Una sola tarjeta con agrupaciones internas,
 * sin tarjetas dentro de tarjetas:
 *
 *   1. IDENTIDAD —arriba de la línea perforada—: el icono, los números, el
 *      PRECIO DE VENTA (BR-P14), el de la rifa tachado si hubo rebaja, el estado
 *      de HOY cuando lo hay y las opciones.
 *   2. SITUACIÓN ACTUAL —solo en un abono—: «Abonado hasta hoy» y «Saldo
 *      actual» juntos en una superficie gris, con la barra si el pago es
 *      parcial. Son las cifras que confirmó la base; lo nuevo no las toca.
 *   3. ACCIÓN Y RESULTADO PROYECTADO: el campo de dinero con «Pago total» o
 *      «Pagar saldo», su error, y debajo lo que QUEDARÍA al confirmar: el estado
 *      y el saldo, o «Pago completo» / «Quedará pagada» en el verde de éxito.
 *
 * El saldo actual y el proyectado no se confunden: en un abono sin importe
 * nuevo no se repite el saldo debajo (Escenario 09 A), y una boleta pagada no
 * pinta una barra al 100 % ni un saldo en cero (Escenario 06 B). Nada de lo que
 * se ve mientras se escribe está guardado.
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
  const installment = mode === 'installment'
  const amount = row.problem ? 0 : row.amount
  const paidAfter = row.paid + amount
  const projected = editorPaymentStatus(amount, row.price, row.paid)
  const balance = Math.max(0, row.price - paidAfter)
  const percentage = row.price > 0 ? Math.round((paidAfter / row.price) * 100) : 0
  const historyPercentage = row.price > 0 ? Math.round((row.paid / row.price) * 100) : 0

  // La insignia de la identidad: lo que la boleta ES HOY, no lo que quedaría.
  const badge = !assign ? (
    <StatusBadge tone="warning">
      {row.action === 'keep' ? C.ticket.keep : C.ticket.return}
    </StatusBadge>
  ) : installment ? (
    <PaymentStatusBadge status={editorPaymentStatus(0, row.price, row.paid)} />
  ) : null

  // En una venta se proyecta siempre; en un abono, solo con un importe nuevo.
  const showProjected = assign && !row.problem && (!installment || amount > 0)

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
        <p className="type-body text-muted-foreground text-[0.8125rem]">
          {row.action === 'keep' ? C.ticket.keepNote : C.ticket.returnNote}
        </p>
      ) : (
        <>
          {installment ? (
            <div
              // Con el texto agrandado (I-247, D-301 punto 16) el saldo baja a su propia
              // línea, a la derecha, cuando no cabe junto a lo abonado; al 100 %, una fila.
              role="group"
              aria-label={C.balance.currentGroup}
              className="bg-surface-muted mb-3.5 max-w-[37.5rem] rounded-[10px] p-3 md:px-4 md:py-3.5"
              data-ticket-current
            >
              <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
                <div className="max-w-full">
                  <p className="type-label text-muted-foreground mb-[3px] text-[0.8125rem]">
                    {C.balance.paidBefore}
                  </p>
                  <strong className="type-money-secondary text-[1.0625rem] font-bold tabular-nums md:text-[1.1875rem]">
                    {formatCOP(row.paid)}
                  </strong>
                </div>
                <div className="ms-auto max-w-full text-right">
                  <p className="type-label text-muted-foreground mb-[3px] text-[0.8125rem]">
                    {C.balance.current}
                  </p>
                  <strong className="type-money-secondary text-[1.0625rem] font-bold tabular-nums md:text-[1.1875rem]">
                    {formatCOP(row.cap)}
                  </strong>
                </div>
              </div>
              {historyPercentage > 0 && historyPercentage < 100 ? (
                <PaymentProgressBar
                  className="bg-card mt-2.5 h-[5px]"
                  percentage={historyPercentage}
                  status="partial"
                  label={C.balance.progressAria(historyPercentage)}
                />
              ) : null}
            </div>
          ) : null}

          <div className="flex max-w-[37.5rem] flex-wrap items-end gap-2.5">
            <AmountField
              id={fieldId}
              className="max-w-[20.625rem] min-w-[6.25rem] flex-1 min-[361px]:min-w-[7.5rem]"
              label={installment ? C.amount.installment : C.amount.sale}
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
              className="type-label h-auto min-h-11 gap-1.5 px-2.5 text-xs font-semibold whitespace-normal"
              onClick={onFull}
              disabled={disabled}
              aria-label={
                installment
                  ? C.amount.fullInstallmentAria(ticket.label)
                  : C.amount.fullAria(ticket.label)
              }
            >
              <CheckIcon className="size-[1.0625rem]" aria-hidden />
              {installment ? C.amount.fullInstallment : C.amount.full}
            </Button>
          </div>
          {row.problem ? (
            <p id={`${fieldId}-error`} className="text-status-error-text mt-1.5 text-xs">
              {amountErrorText(row.problem, row.cap, mode)}
            </p>
          ) : null}

          {showProjected ? (
            <div
              role="group"
              aria-label={C.balance.projectedGroup}
              className={cn(
                'mt-3 max-w-[37.5rem] rounded-[10px] px-3 py-3 md:px-3.5',
                balance === 0
                  ? 'bg-status-success-surface text-status-success-text'
                  : 'bg-surface-muted',
              )}
              data-ticket-projected={balance === 0 ? 'complete' : projected}
            >
              {balance === 0 ? (
                <p className="flex items-center gap-1.5 text-sm font-bold">
                  <CheckIcon className="size-5" strokeWidth={1.7} aria-hidden />
                  {installment ? C.balance.completeInstallment : C.balance.complete}
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
                    {installment ? (
                      <p className="type-label text-muted-foreground text-[0.8125rem]">
                        {C.balance.after}
                      </p>
                    ) : (
                      <PaymentStatusBadge status={projected} />
                    )}
                    <div className="ms-auto max-w-full text-right">
                      {installment ? null : (
                        <p className="type-label text-muted-foreground mb-[3px] text-[0.8125rem]">
                          {C.balance.pending}
                        </p>
                      )}
                      <strong
                        className="type-money-secondary text-[1.0625rem] font-bold tabular-nums md:text-[1.1875rem]"
                        data-ticket-balance
                      >
                        {formatCOP(balance)}
                      </strong>
                    </div>
                  </div>
                  {!installment && percentage > 0 && percentage < 100 ? (
                    <PaymentProgressBar
                      className="bg-card mt-2.5 h-[5px]"
                      percentage={percentage}
                      status="partial"
                      label={C.balance.progressAria(percentage)}
                    />
                  ) : null}
                </>
              )}
            </div>
          ) : null}
        </>
      )}
    </TicketCard>
  )
}
