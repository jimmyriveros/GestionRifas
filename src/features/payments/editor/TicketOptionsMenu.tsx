'use client'

import { CheckIcon, InfoIcon, MoreHorizontalIcon } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useMediaQuery } from '@/lib/use-media-query'
import { cn } from '@/lib/utils'

import { EDITOR_COPY } from './copy'
import type { EditorAction } from './rules'

const M = EDITOR_COPY.menu

/**
 * El menú de una boleta (Escenario 11, P02.1 Final Refinement V2.2, D-279):
 * qué hacer con ella EN ESTA operación —asignarla al cliente, dejarla pendiente
 * o devolverla al catálogo— y, si se puede, editar su precio.
 *
 * - Desde 768 px es un panel ANCLADO a los tres puntos (Popover): no estira la
 *   boleta ni empuja las demás. En el teléfono es un panel inferior (Sheet).
 * - Los dos los da Radix: el foco entra al abrir, Escape y tocar fuera cierran,
 *   y al cerrarse el foco vuelve a los tres puntos.
 * - Cada opción dice su consecuencia en una línea. Con dinero escrito, se dice
 *   qué pasa con él; con un pago avisado, que devolverla la deja disponible.
 * - ELEGIR NO GUARDA NADA. Devolver una boleta lo hace la base al confirmar,
 *   con sus reglas (`seller_process_buyer_request`); marcarla aquí no libera
 *   ninguna boleta.
 */
export function TicketOptionsMenu({
  label,
  price,
  action,
  onChoose,
  canAssign,
  assignBlockedReason,
  onEditPrice,
  amount,
  paymentDeclared,
  onResolve,
  resolveLabel,
  resolveHint,
}: {
  /** Los números de la boleta: «0301 / 3001». */
  label: string
  price: number
  action: EditorAction
  onChoose: (action: EditorAction) => void
  canAssign: boolean
  /** Por qué no se puede asignar, si no se puede. */
  assignBlockedReason?: string
  /** Sin él, no se ofrece editar el precio. */
  onEditPrice?: () => void
  /** Lo escrito en la boleta, para avisar de qué pasa con ello. */
  amount: number
  /** La compra tiene un pago avisado sin verificar. */
  paymentDeclared: boolean
  /**
   * V2-P-18 (D-287): con el pago avisado, «Devolver al catálogo» no se ofrece; en
   * su lugar, la resolución sin venta, que abre su propio diálogo.
   */
  onResolve?: () => void
  resolveLabel?: string
  resolveHint?: string
}) {
  const desktop = useMediaQuery('(min-width: 768px)')
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const descriptionId = useId()
  const questionId = useId()

  function choose(next: EditorAction) {
    onChoose(next)
    setOpen(false)
  }

  const options: { value: EditorAction; title: string; hint: string; disabled?: boolean }[] = [
    { value: 'assign', title: M.assign, hint: M.assignHint, disabled: !canAssign },
    { value: 'keep', title: M.keep, hint: M.keepHint },
    ...(paymentDeclared && onResolve
      ? []
      : [
          {
            value: 'return' as const,
            title: M.return,
            hint: paymentDeclared ? M.returnHintDeclared : M.returnHint,
          },
        ]),
  ]

  const body = (
    <div className="space-y-2" data-ticket-options={label}>
      {onEditPrice && canAssign ? (
        <Button
          type="button"
          variant="outline"
          className="type-label h-11 px-2.5 text-xs font-semibold"
          onClick={() => {
            setOpen(false)
            onEditPrice()
          }}
        >
          {M.editPrice}
        </Button>
      ) : null}
      <p id={questionId} className="pt-1 text-sm font-bold">
        {M.question}
      </p>
      <div role="group" aria-labelledby={questionId} className="grid gap-2">
        {options.map((option) => {
          const chosen = action === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={chosen}
              disabled={option.disabled}
              onClick={() => choose(option.value)}
              className={cn(
                // `ui-focus`: con el motor, el contorno de 3 px separado 3 (B05.6, D-301); cabe en el
                // relleno del panel y de la hoja. Sin motor, el de siempre.
                'ui-focus focus-visible:outline-focus-ring flex min-h-[3.625rem] w-full items-center gap-2.5 rounded-(--ui-option-radius) border p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                chosen ? 'bg-brand-subtle border-brand-default' : 'bg-card hover:bg-surface-muted',
              )}
              data-option={option.value}
            >
              <span className="min-w-0 flex-1">
                <strong className="block text-sm font-semibold">{option.title}</strong>
                <small className="text-muted-foreground mt-1 block text-xs">{option.hint}</small>
              </span>
              {chosen ? (
                <CheckIcon className="text-brand-default size-5 shrink-0" aria-hidden />
              ) : null}
            </button>
          )
        })}
        {paymentDeclared && onResolve ? (
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              onResolve()
            }}
            className="ui-focus focus-visible:outline-focus-ring bg-card hover:bg-surface-muted flex min-h-[3.625rem] w-full items-center gap-2.5 rounded-(--ui-option-radius) border p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
            data-option="resolve"
          >
            <span className="min-w-0 flex-1">
              <strong className="block text-sm font-semibold">{resolveLabel}</strong>
              <small className="text-muted-foreground mt-1 block text-xs">{resolveHint}</small>
            </span>
          </button>
        ) : null}
      </div>
      {!canAssign && assignBlockedReason ? (
        <Notice tone="warning" density="compact" icon={<InfoIcon />}>
          {assignBlockedReason}
        </Notice>
      ) : null}
      {amount > 0 ? (
        <Notice tone="warning" density="compact" icon={<InfoIcon />}>
          {M.amountKept(amount)}
        </Notice>
      ) : null}
    </div>
  )

  const trigger = (
    <Button
      type="button"
      variant="ghost"
      className="text-muted-foreground size-11 p-0"
      aria-label={EDITOR_COPY.ticket.options(label)}
      aria-haspopup="dialog"
      aria-expanded={open}
    >
      <MoreHorizontalIcon className="size-5" aria-hidden />
    </Button>
  )

  const header = (title: ReactNode, description: ReactNode) => (
    <div className="space-y-1.5 pe-10">
      {title}
      {description}
    </div>
  )

  if (desktop) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent
          side="bottom"
          avoidCollisions={false}
          role="dialog"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          className="space-y-3 rounded-(--ui-task-dialog-radius)"
        >
          {header(
            <p id={titleId} className="type-dialog-title text-[1.375rem] leading-tight font-bold">
              {M.title}
            </p>,
            <p id={descriptionId} className="type-body text-muted-foreground text-[0.8125rem]">
              {M.caption(label, price)}
            </p>,
          )}
          {body}
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        side="bottom"
        className="bg-surface-popover max-h-[85svh] gap-3 overflow-y-auto rounded-t-(--ui-task-dialog-radius) p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] wrap-break-word"
      >
        {header(
          <SheetTitle className="type-dialog-title text-[1.375rem] leading-tight font-bold">
            {M.title}
          </SheetTitle>,
          <SheetDescription className="type-body text-[0.8125rem]">
            {M.caption(label, price)}
          </SheetDescription>,
        )}
        {body}
      </SheetContent>
    </Sheet>
  )
}
