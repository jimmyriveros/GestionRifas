'use client'

import { AlertTriangleIcon, CheckIcon, ChevronRightIcon } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

import { Notice } from '@/components/feedback/Notice'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

import { EDITOR_COPY } from './copy'
import { TicketResultRow, type TicketResultRowData } from './ReviewDialog'

/**
 * Task Success (P02.1 §10, D-277): lo que quedó guardado y el siguiente paso, sin
 * mensajes repetidos ni tarjetas de más. Un icono, un título que dice QUÉ pasó
 * —confirmada o parcialmente confirmada—, dos cifras, las boletas afectadas con
 * su precio y su estado, y una sola acción principal.
 *
 * Se pinta SOLO con la respuesta del servidor: nunca antes. Las cifras son las
 * de la operación guardada, y las boletas, las que la base devolvió al recargar
 * (`rows`); mientras llegan, la lista dice que se está actualizando.
 *
 * Recibe el foco al aparecer, para que el lector de pantalla lo anuncie.
 *
 * TEXTO AGRANDADO (I-247, D-301 punto 16). La columna no crece con lo que lleva
 * (`minmax(0,1fr)`): una palabra del título que no cabe en la pantalla se parte
 * (`wrap-anywhere`), y las dos cifras pasan a una debajo de otra cuando no caben lado
 * a lado —lo decide el ancho de cada cifra, no un ancho fijo—. Al 100 % van lado a lado, con las mismas medidas de la
 * rejilla de dos columnas de antes: dos que crecen por igual desde cero, o una sola
 * de media fila. Los botones los pone quien la usa, con su texto que se parte.
 */
export function TaskSuccess({
  title,
  lead,
  note,
  metrics,
  listTitle,
  rows,
  warning,
  primary,
  secondary,
  links,
  more,
}: {
  title: string
  lead: string
  note?: string | null
  metrics: readonly { label: string; value: string; emphasis?: boolean }[]
  /** Sin título no hay lista: un resultado de RECUENTOS, como el traspaso (D-292). */
  listTitle?: string
  /** `null` mientras la página recargada no ha llegado. */
  rows?: readonly TicketResultRowData[] | null
  warning?: string | null
  primary?: ReactNode
  secondary?: ReactNode
  links?: ReactNode
  more?: ReactNode
}) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])

  return (
    <section
      className="mx-auto my-2 grid max-w-[42.5rem] grid-cols-[minmax(0,1fr)] gap-[1.125rem] md:my-4 md:gap-[1.375rem]"
      data-task-success
    >
      <div className="grid justify-items-center gap-2 text-center">
        <span className="bg-status-success-surface text-status-success-text grid size-16 place-items-center rounded-full">
          <CheckIcon className="size-8" strokeWidth={1.7} aria-hidden />
        </span>
        <h1
          ref={ref}
          tabIndex={-1}
          className="type-task-title text-[1.625rem] leading-tight font-bold tracking-[-0.05625rem] wrap-anywhere focus-visible:outline-none md:text-[1.875rem]"
        >
          {title}
        </h1>
        <p role="status">{lead}</p>
        {note ? <p className="type-body text-muted-foreground text-[0.8125rem]">{note}</p> : null}
      </div>

      <dl className="bg-surface-muted flex flex-wrap gap-2 rounded-xl p-3.5 wrap-break-word md:gap-4 md:p-5">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="max-w-full flex-1 only:flex-[0_1_calc(50%-0.25rem)] md:only:flex-[0_1_calc(50%-0.5rem)]"
          >
            <dt className="type-label text-muted-foreground text-[0.8125rem]">{metric.label}</dt>
            <dd
              className={cn(
                'type-money-figure mt-1 text-[1.3125rem] leading-[1.2] font-bold tracking-[-0.0625rem] tabular-nums min-[361px]:text-2xl md:text-[1.8125rem]',
                metric.emphasis && 'text-(--ui-money-emphasis)',
              )}
            >
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>

      {listTitle ? (
        <div>
          <h2 className="type-section-title text-lg font-bold">{listTitle}</h2>
          {rows ? (
            <ul>
              {rows.map((row) => (
                <TicketResultRow key={row.id} row={row} />
              ))}
            </ul>
          ) : (
            <div className="space-y-2 py-2" aria-busy>
              <span className="sr-only">{EDITOR_COPY.success.loading}</span>
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          )}
        </div>
      ) : null}

      {warning ? (
        <Notice tone="warning" icon={<AlertTriangleIcon />}>
          {warning}
        </Notice>
      ) : null}

      {primary || secondary ? (
        <div className="grid gap-2.5">
          {primary}
          {secondary}
        </div>
      ) : null}
      {links ? <div className="flex flex-wrap justify-center gap-2">{links}</div> : null}

      {more ? (
        <details className="group text-muted-foreground border-t pt-2.5 text-xs">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold [&::-webkit-details-marker]:hidden">
            <ChevronRightIcon
              className="size-4 transition-transform group-open:rotate-90"
              aria-hidden
            />
            {EDITOR_COPY.success.more}
          </summary>
          <div className="pb-1">{more}</div>
        </details>
      ) : null}
    </section>
  )
}
