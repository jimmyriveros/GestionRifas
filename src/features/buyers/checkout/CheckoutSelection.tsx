import { CircleAlertIcon, TicketIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { formatCOP } from '@/lib/money'
import { cn } from '@/lib/utils'

import { BUYER_COPY, plural } from '../copy'

const C = BUYER_COPY.checkout.selection

export type CheckoutTicketNumber = { label: string; value: string }

export type CheckoutTicketRow = {
  key: string
  /** «Boleta 0102 / 2002», para quien escucha. */
  ariaLabel: string
  numbers: readonly CheckoutTicketNumber[]
  price: number
  /** Ya no se puede pedir: se dice JUNTO a la boleta y no se cambia por otra. */
  unavailable?: boolean
  /** «Quitar», o nada en una selección que ya no se edita. */
  action?: ReactNode
}

/**
 * La selección del Checkout Layout (D-279): la rifa y el vendedor arriba, y
 * cada boleta con sus números, su PRECIO DE VENTA y «Quitar». Es la misma
 * tarjeta con sesión y sin ella; solo cambia de dónde salen las filas —el
 * navegador o la cuenta— y qué hace «Quitar».
 *
 * Solo presenta: no tiene estado y se puede pintar desde el servidor o desde el
 * navegador. Una boleta que ya no está disponible lleva su aviso debajo, con el
 * texto de siempre; la pantalla decide si se puede continuar.
 */
export function CheckoutSelectionCard({
  raffleName,
  sellerName,
  count,
  before,
  after,
  footer,
  children,
}: {
  raffleName: string
  sellerName: string
  count: number
  /** Las boletas: `CheckoutTicketItem`, o la fila de una boleta recién quitada. */
  children: ReactNode
  /** Lo que va entre la cabecera y las boletas: un aviso de la selección. */
  before?: ReactNode
  /** Lo que va después de las boletas y antes del pie: la paginación, lo quitado. */
  after?: ReactNode
  /** «Elegir más boletas», o nada. */
  footer?: ReactNode
}) {
  return (
    <section
      aria-labelledby="checkout-rifa"
      className="bg-card min-w-0 overflow-hidden rounded-[14px] border"
      data-checkout-selection
    >
      <Inside>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <span
              aria-hidden
              className="bg-muted text-muted-foreground hidden size-[2.125rem] shrink-0 place-items-center rounded-lg min-[951px]:grid"
            >
              <TicketIcon className="size-5" strokeWidth={1.7} />
            </span>
            <div className="min-w-0">
              <p className="text-muted-foreground text-[0.625rem] font-semibold tracking-[0.04375rem] uppercase">
                {C.raffleKicker}
              </p>
              <p id="checkout-rifa" className="text-base font-bold break-words">
                {raffleName}
              </p>
              <p className="text-muted-foreground text-[0.8125rem] leading-normal break-words">
                {C.sellerLine(sellerName)}
              </p>
            </div>
          </div>
          <p className="shrink-0 text-xs text-[var(--catalog-link)] tabular-nums">
            {plural(count, 'boleta', 'boletas')}
          </p>
        </div>
      </Inside>
      {before ? <Inside>{before}</Inside> : null}
      <ul>{children}</ul>
      {after}
      {footer ? <Inside>{footer}</Inside> : null}
    </section>
  )
}

/** Una boleta de la lista, con su línea de separación. */
export function CheckoutTicketItem({ row }: { row: CheckoutTicketRow }) {
  return (
    <li className="border-t p-3.5 md:p-5" aria-label={row.ariaLabel} data-checkout-ticket>
      <CheckoutTicketLine row={row} />
    </li>
  )
}

/** Una boleta: sus números con su nombre, el precio de venta y la acción. */
export function CheckoutTicketLine({ row }: { row: CheckoutTicketRow }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <dl className="flex min-w-0 flex-1 gap-3 md:gap-4">
          {row.numbers.map((number) => (
            <div key={number.label} className="flex flex-col-reverse">
              <dd className="text-xl leading-[1.25] font-bold tracking-[0.0125rem] tabular-nums md:text-2xl">
                {number.value}
              </dd>
              <dt className="text-muted-foreground text-[0.625rem] font-semibold tracking-[0.04375rem] uppercase">
                {number.label}
              </dt>
            </div>
          ))}
        </dl>
        <p className="ms-auto text-right tabular-nums">
          <span className="text-muted-foreground block text-[0.6875rem]">{C.price}</span>
          <strong className="text-base font-bold">{formatCOP(row.price)}</strong>
        </p>
        {row.action ? <div className="shrink-0">{row.action}</div> : null}
      </div>
      {row.unavailable ? (
        <p
          className={cn(
            'bg-status-error-surface text-status-error-text border-status-error-border mt-2.5 flex items-start gap-2 rounded-lg border px-[13px] py-[11px] text-[0.8125rem]',
          )}
        >
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
          {C.unavailable}
        </p>
      ) : null}
    </>
  )
}

/** Un tramo de la tarjeta, separado del anterior por una línea. */
export function Inside({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('border-t p-3.5 first:border-t-0 md:p-5', className)}>{children}</div>
}

/**
 * «Quitar» de una boleta, con el aspecto de V2.2: un botón pequeño con borde.
 * Lo que hace lo decide quien lo usa —el navegador o la cuenta—; aquí solo se
 * dan las clases, para que los dos sean el mismo botón.
 */
export const CHECKOUT_REMOVE_CLASSES =
  'ui-focus bg-card text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold outline-none focus-visible:ring-[3px] disabled:opacity-50'

/**
 * Los formularios de autenticación de siempre, con las medidas de V2.2 dentro
 * del checkout (D-279): campos y botón de 44 px en todos los anchos. Solo
 * cambia el tamaño; los formularios son los mismos.
 */
export const CHECKOUT_FORM_CLASSES =
  '[&_[data-slot=input]]:h-11 [&_[data-slot=select-trigger]]:h-11 [&_button[type=submit]]:h-11 [&_button[type=submit]]:font-semibold'

/** Un enlace de texto del checkout, en el violeta claro del catálogo. */
export const CHECKOUT_LINK_CLASSES =
  'ui-focus focus-visible:ring-ring/50 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1.5 text-sm font-semibold text-[var(--catalog-link)] underline-offset-4 outline-none hover:underline focus-visible:ring-[3px]'
