'use client'

import { AlertTriangleIcon } from 'lucide-react'
import { useState } from 'react'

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
import { formatCOP } from '@/lib/money'

import { AmountField } from './AmountField'
import { EDITOR_COPY } from './copy'
import { capOf, distributionPreview, parseAmountInput, type EditorLine } from './rules'

const C = EDITOR_COPY.distribution

export type DistributionTarget = EditorLine & { label: string }

/**
 * «Repartir un pago» (P02.1 §8.2): un formulario TEMPORAL. Se escribe un monto,
 * se ve cómo quedaría repartido entre las boletas que se asignan y, al aplicar,
 * se escribe en cada boleta y se cierra. Cancelar no toca nada.
 *
 * El monto que se reparte NO se guarda en ningún sitio: después de aplicar, los
 * montos de cada boleta mandan y se pueden cambiar libremente (§8.4).
 *
 * El reparto es por igual, con el tope de cada boleta —su precio en una venta,
 * su saldo en un abono— y el residuo de a $1 en orden (`splitEvenly`). Lo que no
 * cabe se dice; nunca se recorta en silencio (§8.3).
 */
export function DistributionDialog({
  open,
  onOpenChange,
  targets,
  mode,
  onApply,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  targets: readonly DistributionTarget[]
  mode: 'sale' | 'installment'
  onApply: (amounts: ReadonlyMap<string, number>, total: number) => void
}) {
  const [raw, setRaw] = useState('')
  const preview = distributionPreview(targets, raw)
  const replaces = targets.some((line) => line.amount > 0)

  const problem = preview.ok
    ? null
    : preview.problem === 'empty'
      ? null
      : preview.problem === 'invalid'
        ? C.invalid
        : preview.problem === 'zero'
          ? C.zero
          : C.above(preview.max)

  function apply() {
    if (!preview.ok) return
    const parsed = parseAmountInput(raw)
    onApply(preview.amounts, parsed.ok ? parsed.value : 0)
    setRaw('')
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setRaw('')
        onOpenChange(next)
      }}
    >
      <DialogContent
        className="flex max-h-[calc(100dvh-1.25rem)] flex-col gap-0 rounded-(--ui-task-dialog-radius) p-4 sm:max-w-[31.25rem] sm:p-[1.375rem]"
        data-distribution-dialog
      >
        <DialogHeader className="gap-1.5 pe-8 text-left">
          <DialogTitle className="type-dialog-title text-[1.375rem] leading-tight font-bold tracking-[-0.03125rem]">
            {C.title}
          </DialogTitle>
          <DialogDescription className="type-body text-muted-foreground text-[0.8125rem]">
            {C.description(targets.length)}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
          <AmountField
            id="monto-a-repartir"
            label={C.label}
            value={raw}
            onChange={setRaw}
            error={problem}
          />

          {preview.ok ? (
            <div className="mt-4">
              <h3 className="text-sm font-semibold">{C.previewTitle}</h3>
              <ul aria-live="polite">
                {targets.map((line) => (
                  <li
                    key={line.id}
                    className="flex items-center gap-2.5 border-b py-[0.6875rem] last:border-b-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold tabular-nums">{line.label}</p>
                      <p className="text-muted-foreground text-xs">
                        {mode === 'sale' ? C.priceLine(line.price) : C.balanceLine(capOf(line))}
                      </p>
                    </div>
                    <strong className="tabular-nums">
                      {formatCOP(preview.amounts.get(line.id) ?? 0)}
                    </strong>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {replaces ? (
            <div className="mt-3">
              <Notice tone="warning" density="compact" icon={<AlertTriangleIcon />}>
                {C.replaces}
              </Notice>
            </div>
          ) : null}
        </div>

        <DialogFooter className="mt-4 flex-row flex-wrap gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1 sm:flex-none"
            onClick={() => {
              setRaw('')
              onOpenChange(false)
            }}
          >
            {C.cancel}
          </Button>
          <Button
            type="button"
            className="h-11 flex-1 sm:flex-none"
            onClick={apply}
            disabled={!preview.ok}
          >
            {C.apply}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
