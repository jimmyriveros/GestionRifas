import { CheckIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { initials as initialsOf } from '@/lib/initials'
import { formatCOP } from '@/lib/money'

import { BUYER_COPY, plural } from '../copy'
import { firstNameOf } from './stage'

const C = BUYER_COPY.checkout.summary

/**
 * El resumen del Checkout Layout (D-279): cuántas boletas, cuánto es en total,
 * con qué cuenta se compra y la acción de la etapa. Es UNO solo en la pantalla
 * y acompaña el desplazamiento en las pantallas anchas.
 *
 * El total es lo que dicen las boletas que se ven —el precio de venta de cada
 * una—; el que vale para pagar lo fija la base al reservar, y si cambió lo
 * dice la pantalla antes de continuar (D-279).
 */
export function CheckoutSummary({
  count,
  total,
  buyerName,
  action,
  note,
  details,
}: {
  count: number
  total: number
  /** Con sesión: «Comprando como Darío · Sesión iniciada». */
  buyerName?: string | null
  /** La acción de la etapa: «Continuar», «Continuar al pago», «Enviar comprobante…». */
  action?: ReactNode
  /** Lo que va bajo la acción: cuándo empieza la reserva, o cuánto le queda. */
  note?: ReactNode
  /** Lo que se despliega al final: los números de la compra. */
  details?: ReactNode
}) {
  return (
    <section
      aria-labelledby="checkout-resumen"
      className="bg-card overflow-hidden rounded-[14px] border"
      data-checkout-summary
    >
      <div className="p-3.5 md:p-[1.125rem]">
        <h2 id="checkout-resumen" className="text-lg font-bold">
          {C.title}
        </h2>
        <p className="text-muted-foreground mt-3 flex flex-wrap items-center justify-between gap-2 text-[0.8125rem]">
          <span>{plural(count, 'boleta', 'boletas')}</span>
          <strong className="text-foreground tabular-nums">{formatCOP(total)}</strong>
        </p>
        <hr className="my-4" />
        <p className="text-muted-foreground text-[0.8125rem]">{C.total}</p>
        <p
          className="mt-2 mb-3.5 text-[1.8125rem] leading-[1.2] font-bold tracking-[-0.0625rem] tabular-nums"
          data-checkout-total
        >
          {formatCOP(total)}{' '}
          <small className="text-muted-foreground text-xs font-normal tracking-normal">
            {C.currency}
          </small>
        </p>
        {buyerName ? (
          <div className="my-3 flex items-center gap-2.5" data-checkout-account>
            <span
              aria-hidden
              className="bg-accent grid size-9 shrink-0 place-items-center rounded-full font-bold"
            >
              {initialsOf(buyerName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold break-words">{C.buyingAs(firstNameOf(buyerName))}</p>
              <p className="text-status-success-text text-[0.8125rem]">{C.session}</p>
            </div>
            <CheckIcon className="text-status-success-icon size-5 shrink-0" aria-hidden />
          </div>
        ) : null}
        {action ? <div className="mt-3 space-y-2">{action}</div> : null}
        {note ? (
          <div className="text-muted-foreground mt-3 text-[0.8125rem] leading-normal">{note}</div>
        ) : null}
        {details}
      </div>
    </section>
  )
}
