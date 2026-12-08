import { TicketIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { formatCOP } from '@/lib/money'
import type { RaffleNumberFormat } from '@/lib/ticket-number-format'
import { cn } from '@/lib/utils'

/**
 * Ticket Card (P02.1, D-277): la identidad visual de UNA boleta en las pantallas
 * operativas —confirmar una venta, registrar un abono—. Es el objeto central de
 * Rifas, y se reconoce igual en todas: el icono, sus números con el nombre que
 * les dio la rifa, el PRECIO DE VENTA, su estado y, debajo de una línea
 * perforada, lo que se hace con ella.
 *
 * EL PRECIO DE VENTA SIEMPRE SE VE (P02.1 §7.1, BR-P14). En todos los estados y
 * variantes: disponible, pagada, abonada, sin pagar, pendiente. Es el precio
 * ACORDADO de esa boleta, no el de la rifa; si se rebajó, el de la rifa va
 * tachado al lado como referencia. Va junto a los números y no compite con ellos.
 *
 * Solo presenta: no sabe de dinero ni de estados. El estado proyectado, el campo
 * de dinero y las opciones los pone quien la usa.
 *
 * MEDIDAS DEL PROTOTIPO P02.1 (`designs/Rifas_Seller_Experience_V2_1`): radio de
 * 14 px, cabecera 14×16 (12×14 en el teléfono), números de 22 px (21 en el
 * teléfono, 19 a 360 px o menos), precio de 16 px (14 a 360 px), icono de 34 px
 * que se retira por debajo de 951 px. En el teléfono la cabecera es una rejilla:
 * números y precio arriba; estado y opciones debajo.
 *
 * CON EL MOTOR (B05.6, D-301, decisiones del dueño): en el teléfono «⋯» sube a la
 * fila de los números, junto al precio, y el estado queda solo debajo (en una
 * venta no hay estado aquí desde la V2.2, y el botón quedaba solo en otra fila);
 * la línea perforada va sin muescas. Sin el motor, todo como arriba. Lo deciden
 * tres tokens de `component-tokens.css` (`--ui-ticket-*`). Los tamaños de 22 y
 * 16 px se conservan: el registro no tiene un rol de ese tamaño, y uno más
 * grande no cabe con «⋯» en la misma fila a 320 px.
 *
 * TEXTO AGRANDADO (I-247, D-301 punto 16). La cabecera es un contenedor que se
 * mide en `rem`: cuando su ancho baja de 15,5rem —al 100 % mide 16,1rem a 320 px,
 * y al agrandar el texto el rem crece y el ancho, en rem, baja—, la rejilla del
 * teléfono se reordena en tres filas: números y «⋯» arriba, el precio solo debajo, y
 * el estado al final. Antes de llegar ahí, los números pasan uno bajo otro si no
 * caben junto al precio (`flex-wrap`), y una cifra que no cabe ni en la línea
 * entera se parte (`wrap-break-word`) en vez de quedar recortada. Al 100 %, con
 * motor o sin él, nada de esto actúa: la rejilla y sus medidas son las de siempre.
 *
 * La tarjeta RECORTA con `overflow-clip`, no con `overflow-hidden` (I-247): las
 * muescas de la línea perforada sin el motor salen 7 px por la derecha, y con
 * `hidden` la tarjeta era un contenedor desplazable que el foco del teclado corría
 * esos 7 px de lado, con todo su contenido. `clip` recorta igual (y redondea las
 * esquinas igual), pero nada la desplaza.
 */

export type TicketCardNumber = { label: string; value: string }

/** Los números de una boleta con el nombre de cada uno, en el orden de su rifa (D-261). */
export function ticketCardNumbers(
  ticket: { dailyNumber: string | null; weeklyNumber: string | null },
  format: RaffleNumberFormat,
): TicketCardNumber[] {
  return format.groups.map((group) => ({
    label: group.name,
    value: (group.slot === 'daily_number' ? ticket.dailyNumber : ticket.weeklyNumber) ?? '—',
  }))
}

type TicketCardProps = {
  /** Nombre accesible de la tarjeta: «Boleta 0301 / 3001». */
  ariaLabel: string
  numbers: readonly TicketCardNumber[]
  /** El precio de venta acordado de ESTA boleta. */
  price: number
  /** El precio de la rifa, solo si el de venta es distinto: se pinta tachado. */
  originalPrice?: number | null
  priceLabel: string
  /** Lo que se oye junto al precio tachado. */
  originalPriceLabel?: (price: number) => string
  /** La insignia del estado (proyectado, si se está editando). */
  status?: ReactNode
  /** El botón de opciones de la boleta, si tiene. */
  options?: ReactNode
  /** Lo que se abre bajo la cabecera, antes de la línea perforada. */
  panel?: ReactNode
  /** Fuera de esta operación: se atenúa un poco, sin dejar de leerse. */
  muted?: boolean
  children?: ReactNode
  className?: string
}

export function TicketCard({
  ariaLabel,
  numbers,
  price,
  originalPrice = null,
  priceLabel,
  originalPriceLabel,
  status,
  options,
  panel,
  muted = false,
  children,
  className,
}: TicketCardProps) {
  const discounted = originalPrice !== null && originalPrice !== price
  return (
    <article
      aria-label={ariaLabel}
      className={cn(
        'bg-card min-w-0 overflow-clip rounded-xl border wrap-break-word',
        muted && 'opacity-[0.88]',
        className,
      )}
      data-ticket-card
    >
      <div
        className={cn(
          // Teléfono: rejilla [números | precio | opciones] con el estado debajo.
          '@container/ticket-head grid grid-cols-[minmax(0,1fr)_auto_2.75rem] items-center gap-x-2 gap-y-1 px-3.5 py-3',
          // Desde 768 px: una fila que envuelve, como el prototipo.
          'min-[951px]:gap-3.5 md:flex md:flex-wrap md:gap-2 md:px-4 md:py-3.5',
          !options && 'grid-cols-[minmax(0,1fr)_auto]',
        )}
      >
        <div className="col-start-1 flex min-w-0 items-center gap-2 min-[951px]:min-w-40 min-[951px]:gap-4 md:min-w-[8.875rem] md:flex-1 @max-[15.5rem]/ticket-head:col-[1/3]">
          <span
            aria-hidden
            className="bg-surface-muted text-muted-foreground hidden size-[2.125rem] shrink-0 place-items-center rounded-lg min-[951px]:grid"
          >
            <TicketIcon className="size-5" strokeWidth={1.7} />
          </span>
          <dl className="flex flex-wrap gap-3 min-[951px]:gap-4">
            {numbers.map((number) => (
              <div key={number.label} className="flex flex-col-reverse">
                <dd className="type-ticket-number text-[1.1875rem] leading-[1.25] font-bold tracking-[0.0125rem] tabular-nums min-[361px]:text-[1.3125rem] md:text-[1.375rem]">
                  {number.value}
                </dd>
                <dt className="type-ticket-caption text-muted-foreground text-[0.625rem] font-semibold tracking-[0.04375rem] uppercase">
                  {number.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>

        <div
          className={cn(
            'col-start-2 row-start-1 justify-self-end text-right tabular-nums min-[951px]:min-w-[6.375rem] md:min-w-20',
            options ? 'col-span-(--ui-ticket-price-span)' : 'col-span-1',
            '@max-[15.5rem]/ticket-head:col-[1/-1] @max-[15.5rem]/ticket-head:row-start-2 @max-[15.5rem]/ticket-head:justify-self-start @max-[15.5rem]/ticket-head:text-left',
          )}
          data-ticket-price
        >
          <p className="type-ticket-caption text-muted-foreground text-[0.6875rem] leading-tight">
            {priceLabel}
          </p>
          <p className="leading-tight">
            {discounted && originalPrice !== null ? (
              <span className="type-ticket-caption text-muted-foreground block text-[0.6875rem] leading-[1.1] line-through md:me-1.5 md:inline">
                <span aria-hidden>{formatCOP(originalPrice)}</span>
                {originalPriceLabel ? (
                  <span className="sr-only">{originalPriceLabel(originalPrice)}</span>
                ) : null}
              </span>
            ) : null}
            <strong className="type-ticket-price text-sm font-bold min-[361px]:text-base">
              {formatCOP(price)}
            </strong>
          </p>
        </div>

        {status ? (
          <div
            className={cn(
              'col-span-2 col-start-1 row-start-2 justify-self-start md:col-auto md:row-auto',
              !options && 'col-span-2',
              '@max-[15.5rem]/ticket-head:col-[1/-1] @max-[15.5rem]/ticket-head:row-start-3',
            )}
            data-ticket-card-status
          >
            {status}
          </div>
        ) : null}

        {options ? (
          <div
            className="col-start-3 row-start-(--ui-ticket-options-row) justify-self-end md:col-auto md:row-auto @max-[15.5rem]/ticket-head:row-start-1"
            data-ticket-card-options
          >
            {options}
          </div>
        ) : null}
      </div>

      {panel}

      {/* La línea perforada: la boleta se reconoce como boleta, sin volverse un afiche.
          Con el motor, sin muescas (`--ui-ticket-notch`, D-301). */}
      <div
        aria-hidden
        className="before:bg-background-default after:bg-background-default relative mx-3 border-t border-dashed before:absolute before:-top-[7px] before:-left-[19px] before:[display:var(--ui-ticket-notch)] before:size-3 before:rounded-full before:border before:content-[''] after:absolute after:-top-[7px] after:-right-[19px] after:[display:var(--ui-ticket-notch)] after:size-3 after:rounded-full after:border after:content-['']"
        data-ticket-perforation
      />

      {children ? <div className="p-3 min-[361px]:px-3.5 md:px-4 md:py-3.5">{children}</div> : null}
    </article>
  )
}
