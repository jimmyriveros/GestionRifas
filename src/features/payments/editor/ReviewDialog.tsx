'use client'

import { AlertTriangleIcon, InfoIcon, TicketIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

import { EDITOR_COPY } from './copy'

/** Una boleta en la revisión y en el éxito: cuál es, su precio, su estado y su dinero. */
export type TicketResultRowData = {
  id: string
  /** «0301 / 3001». */
  label: string
  /** «Precio de venta $120.000». */
  caption: string
  status: ReactNode
  /** Lo recibido, o «—» si no entra en la operación. */
  amount: string
  /** «Faltan $30.000», «Recibido». */
  amountCaption: string
}

/**
 * Una boleta identificada en una lista de resultado (P02.1 §9, §10): el
 * vendedor reconoce CUÁL es, no solo cuántas hubo.
 *
 * Con el texto agrandado (I-247, D-301 punto 16) la fila se reparte en líneas: la
 * cifra baja a la derecha cuando no cabe junto a la boleta (la boleta pide al menos
 * 7rem, que crece con el texto), y la boleta baja bajo el icono cuando tampoco cabe a
 * su lado. Al 100 % todo va en una fila, con las mismas medidas.
 */
export function TicketResultRow({ row }: { row: TicketResultRowData }) {
  return (
    <li
      className="flex flex-wrap items-center gap-2.5 border-b py-[0.6875rem] last:border-b-0"
      data-result-row
    >
      <TicketIcon className="text-muted-foreground size-5 shrink-0" strokeWidth={1.7} aria-hidden />
      <div className="min-w-0 flex-[1_1_7rem]">
        <p className="font-bold tabular-nums">{row.label}</p>
        <p className="text-muted-foreground text-xs">{row.caption}</p>
        <div className="mt-0.5">{row.status}</div>
      </div>
      <div className="ms-auto max-w-full text-right">
        <p className="font-bold tabular-nums">{row.amount}</p>
        <p className="text-muted-foreground text-xs">{row.amountCaption}</p>
      </div>
    </li>
  )
}

export type ReviewGroup = { title?: string; rows: readonly TicketResultRowData[] }

/**
 * Una pregunta antes de guardar (V2-P-17, D-286): «¿Es un nuevo abono?». Mientras
 * está abierta, sustituye al aviso y al pie; lo escrito sigue intacto debajo, y
 * «Volver a editar» la cierra sin guardar nada.
 */
export type ReviewQuestion = {
  title: string
  body: ReactNode
  /** «Ver abono anterior»: un enlace, nunca una acción que guarde. */
  secondary: ReactNode
  confirmLabel: string
  onConfirm: () => void
}

/**
 * Review Dialog (P02.1 §9, D-277): lo que el vendedor va a guardar, antes de
 * guardarlo, sin interpretar nada técnico. Cada boleta con su precio, lo
 * recibido, su estado proyectado y su saldo; después, los totales y la forma de
 * pago; y un aviso que dice lo que hay que comprobar.
 *
 * Con muchas boletas la LISTA se desplaza por dentro y los totales y botones se
 * quedan a la vista. Cerrar o volver no borra nada: el borrador sigue en el
 * editor. Mientras guarda, no se cierra ni se pulsa dos veces.
 */
export function ReviewDialog({
  open,
  onOpenChange,
  title,
  subtitle,
  counts,
  groups,
  totals,
  notice,
  error,
  confirmLabel,
  onConfirm,
  pending,
  confirmDisabled,
  question,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  subtitle: string
  /** Los recuentos de lo que pasa, en una línea: «1 pagada · 1 abonada · 1 vuelve al catálogo». */
  counts?: string
  groups: readonly ReviewGroup[]
  totals: readonly { label: string; value: string; emphasis?: boolean }[]
  notice: { tone: 'warning' | 'info'; text: string } | null
  error: string | null
  confirmLabel: string
  onConfirm: () => void
  pending: boolean
  confirmDisabled?: boolean
  question?: ReviewQuestion | null
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent
        className="flex max-h-[calc(100dvh-1.25rem)] flex-col gap-0 rounded-(--ui-task-dialog-radius) p-4 wrap-break-word sm:max-w-[31.25rem] sm:p-[1.375rem]"
        onEscapeKeyDown={(event) => pending && event.preventDefault()}
        onInteractOutside={(event) => pending && event.preventDefault()}
        data-review-dialog
      >
        <DialogHeader className="gap-1.5 pe-8 text-left">
          <DialogTitle className="type-dialog-title text-[1.375rem] leading-tight font-bold tracking-[-0.03125rem]">
            {title}
          </DialogTitle>
          <DialogDescription className="type-body text-muted-foreground text-[0.8125rem]">
            {subtitle}
          </DialogDescription>
          {counts ? (
            <p
              className="type-label text-foreground text-[0.8125rem] font-medium"
              data-review-counts
            >
              {counts}
            </p>
          ) : null}
        </DialogHeader>

        <div className="my-3 min-h-0 flex-1 overflow-y-auto sm:max-h-[16.875rem]" data-review-list>
          {groups.map((group, index) => (
            <div key={group.title ?? index} className={cn(index > 0 && 'mt-3')}>
              {group.title ? (
                <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  {group.title}
                </h3>
              ) : null}
              <ul>
                {group.rows.map((row) => (
                  <TicketResultRow key={row.id} row={row} />
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="shrink-0 border-t pt-3.5 text-xs">
          {totals.map((line) => (
            <p
              key={line.label}
              // Con el texto agrandado (I-247) la cifra baja a su propia línea, a la derecha.
              className="text-muted-foreground mt-2.5 flex flex-wrap items-center justify-between gap-2.5 first:mt-0"
            >
              <span>{line.label}</span>
              <strong
                className={cn(
                  // Un solo rol por cifra (D-301): dos `type-*` a la vez los decide el orden del CSS.
                  line.emphasis ? 'type-money-figure' : 'type-label',
                  'text-foreground ms-auto max-w-full text-[0.8125rem] tabular-nums',
                  line.emphasis && 'text-[1.4375rem] font-bold text-(--ui-money-emphasis)',
                )}
              >
                {line.value}
              </strong>
            </p>
          ))}
          {question ? (
            <section
              aria-labelledby="review-question-title"
              className="border-status-warning-border bg-status-warning-surface mt-3 rounded-md border px-3 py-2.5"
              data-review-question
            >
              <h3
                id="review-question-title"
                className="text-status-warning-text flex items-center gap-1.5 text-sm font-bold"
              >
                <AlertTriangleIcon className="size-4 shrink-0" aria-hidden />
                {question.title}
              </h3>
              <div className="type-body text-foreground mt-1.5 text-[0.8125rem]">
                {question.body}
              </div>
            </section>
          ) : notice ? (
            <div className="mt-3">
              <Notice
                tone={notice.tone}
                density="compact"
                icon={notice.tone === 'warning' ? <AlertTriangleIcon /> : <InfoIcon />}
              >
                {notice.text}
              </Notice>
            </div>
          ) : null}
          <p className="text-muted-foreground mt-2 text-xs">{EDITOR_COPY.review.atomic}</p>
          {error ? (
            <p
              role="alert"
              className="bg-status-error-surface text-status-error-text border-status-error-border mt-3 rounded-md border px-3 py-2 text-sm"
            >
              {error}
            </p>
          ) : null}
        </div>

        {/* Los botones bajan uno bajo otro cuando no caben juntos, y su texto se parte solo
            si uno no cabe ni en la línea entera (`min-w-fit`, I-247). Al 100 %, 44 px. */}
        <DialogFooter className="mt-4 flex-row flex-wrap gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-auto min-h-11 min-w-fit flex-1 whitespace-normal sm:flex-none"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            {EDITOR_COPY.review.back}
          </Button>
          {question ? question.secondary : null}
          <Button
            type="button"
            className="h-auto min-h-11 min-w-fit flex-1 whitespace-normal sm:flex-none"
            onClick={question ? question.onConfirm : onConfirm}
            disabled={pending || confirmDisabled}
            aria-busy={pending || undefined}
          >
            {pending ? EDITOR_COPY.review.saving : question ? question.confirmLabel : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
