'use client'

import { AlertTriangleIcon, CheckIcon, InfoIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useId, useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'

import { Notice } from '@/components/feedback/Notice'
import { MoneyInput } from '@/components/form/MoneyInput'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { HelpButton } from '@/features/help/components/HelpButton'
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '@/lib/constants'
import { todayBogota } from '@/lib/dates'
import { cn } from '@/lib/utils'

import { resolveHandoverItem } from '../actions'
import { HANDOVER_COPY } from '../copy'
import type { ProtectedItem } from '../types'

const R = HANDOVER_COPY.resolve

type Decision = 'keep' | 'close' | 'confirm' | 'register'

const METHODS: readonly PaymentMethod[] = ['cash', 'transfer', 'other']

/**
 * Paso 1 del traspaso (V2-P-15, BR-TP02): qué pasó con el dinero de UNA compra
 * protegida o de UN abono avisado de un vendedor sin acceso.
 *
 * Tres salidas, las mismas de siempre: mantenerla pendiente, cerrarla sin venta
 * —con la confirmación de que no queda dinero por devolver— o confirmarla con
 * el dinero que DE VERDAD recibió el vendedor, a su nombre. La base lo vuelve a
 * comprobar todo (`seller_handover_resolve`) y reparte el abono en el orden de
 * la compra.
 *
 * Como «Resolver sin venta» (D-287): cada decisión pide solo sus campos, la
 * consecuencia y el error quedan junto a los botones, y el identificador de la
 * operación se conserva mientras los datos no cambien, así que reintentar no
 * repite nada.
 */
export function HandoverResolveDialog({
  sellerId,
  sellerName,
  target,
  onOpenChange,
}: {
  sellerId: string
  sellerName: string
  target: ProtectedItem | null
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [decision, setDecision] = useState<Decision | null>(null)
  const [note, setNote] = useState('')
  const [noMoney, setNoMoney] = useState(false)
  const [amount, setAmount] = useState<number | null>(null)
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [date, setDate] = useState(() => todayBogota())
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const operationRef = useRef<{ fingerprint: string; id: string } | null>(null)
  const questionId = useId()
  const noteId = useId()
  const amountId = useId()
  const methodId = useId()
  const dateId = useId()
  const noMoneyId = useId()

  // Lo último que se abrió, para que el diálogo no cambie de textos mientras se cierra.
  const [shown, setShown] = useState<ProtectedItem | null>(target)
  if (target !== null && target !== shown) setShown(target)
  const item = target ?? shown
  const open = target !== null
  const isPurchase = item?.kind === 'purchase'
  const options: readonly Decision[] = isPurchase
    ? ['keep', 'close', 'confirm']
    : ['keep', 'close', 'register']
  const kinds = isPurchase ? R.kinds.purchase : R.kinds.installment
  const money = decision === 'confirm' || decision === 'register'
  const label = item
    ? item.kind === 'purchase'
      ? HANDOVER_COPY.protected.purchase(item.reference)
      : HANDOVER_COPY.protected.installment
    : ''

  function reset() {
    setDecision(null)
    setNote('')
    setNoMoney(false)
    setAmount(null)
    setMethod('cash')
    setDate(todayBogota())
    setError(null)
    operationRef.current = null
  }

  function choose(option: Decision) {
    if (option === decision) return
    setDecision(option)
    setNoMoney(false)
    setError(null)
  }

  const ready =
    decision !== null &&
    (decision === 'keep' ||
      (decision === 'close' && noMoney && note.trim().length >= 3) ||
      (money && amount !== null && amount > 0 && date !== ''))

  const consequence =
    decision === 'keep'
      ? R.consequence.keep
      : decision === 'close'
        ? isPurchase
          ? R.consequence.closePurchase
          : R.consequence.closeInstallment
        : money
          ? R.consequence.money(sellerName)
          : null

  const confirmLabel =
    decision === 'close'
      ? isPurchase
        ? R.confirm.closePurchase
        : R.confirm.closeInstallment
      : decision
        ? R.confirm[decision]
        : R.confirm.keep

  function save() {
    if (!target || !decision || !ready || pending) return
    setError(null)
    const payload = {
      sellerId,
      kind: target.kind,
      itemId: target.id,
      decision,
      note: note.trim() || undefined,
      amount: money ? (amount ?? undefined) : undefined,
      paymentMethod: money ? method : undefined,
      paymentDate: money ? date : undefined,
      noMoneyConfirmed: decision === 'close' ? noMoney : undefined,
    }
    // El mismo identificador mientras los datos no cambien: reintentar no repite nada.
    const fingerprint = JSON.stringify(payload)
    if (operationRef.current?.fingerprint !== fingerprint) {
      operationRef.current = { fingerprint, id: crypto.randomUUID() }
    }
    const operationId = operationRef.current.id
    startTransition(async () => {
      let result: Awaited<ReturnType<typeof resolveHandoverItem>>
      try {
        result = await resolveHandoverItem({ ...payload, operationId })
      } catch {
        setError(R.lost)
        return
      }
      if ('error' in result) {
        setError(result.error)
        return
      }
      const done = R.done
      toast.success(
        result.outcome === 'confirmed'
          ? done.confirmed(sellerName)
          : result.outcome === 'registered'
            ? done.registered(sellerName)
            : done[result.outcome],
      )
      reset()
      onOpenChange(false)
      router.refresh()
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        if (!next) reset()
        onOpenChange(next)
      }}
    >
      <DialogContent
        className="flex max-h-[calc(100dvh-1.25rem)] flex-col gap-0 rounded-2xl p-4 sm:max-w-[31.25rem] sm:p-[1.375rem]"
        onEscapeKeyDown={(event) => pending && event.preventDefault()}
        onInteractOutside={(event) => pending && event.preventDefault()}
        data-handover-resolve
      >
        <DialogHeader className="gap-1 pe-8 text-left">
          <DialogTitle className="text-[1.375rem] leading-tight font-bold tracking-[-0.03125rem]">
            {label}
          </DialogTitle>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
            <DialogDescription className="text-muted-foreground text-[0.8125rem]">
              {item ? `${item.raffleName} · ${item.numbers}` : ''}
            </DialogDescription>
            <HelpButton id="staff.handover.protected" topic={label} variant="link" />
          </div>
        </DialogHeader>

        <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto" data-resolve-body>
          <div>
            <p id={questionId} className="text-sm font-bold">
              {R.question}
            </p>
            <div role="radiogroup" aria-labelledby={questionId} className="mt-2 grid gap-1.5">
              {options.map((option) => {
                const selected = decision === option
                const text = (kinds as Record<string, { title: string; hint: string }>)[option]
                if (!text) return null
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => choose(option)}
                    className={cn(
                      // `ui-focus-inset`: con el motor, el contorno de foco por DENTRO; el
                      // cuerpo del diálogo se desplaza y cortaba el de fuera (B05.5, D-300).
                      'ui-focus-inset focus-visible:outline-focus-ring flex min-h-11 w-full items-center gap-2.5 rounded-[9px] border px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2',
                      selected
                        ? 'bg-brand-subtle border-brand-default'
                        : 'bg-card hover:bg-surface-muted',
                    )}
                    data-resolve-option={option}
                  >
                    <span className="min-w-0 flex-1">
                      <strong className="block text-sm font-semibold">{text.title}</strong>
                      <small className="text-muted-foreground block text-xs">{text.hint}</small>
                    </span>
                    {selected ? (
                      <CheckIcon className="text-brand-default size-5 shrink-0" aria-hidden />
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>

          {money && item ? (
            <>
              <div className="space-y-1.5">
                <Label htmlFor={amountId} className="text-xs font-semibold">
                  {R.amount(sellerName)}
                </Label>
                <MoneyInput
                  id={amountId}
                  size="touch"
                  value={amount}
                  onChange={setAmount}
                  aria-describedby={`${amountId}-hint`}
                />
                <p id={`${amountId}-hint`} className="text-muted-foreground text-xs">
                  {isPurchase ? R.amountHint(item.ticketTotal) : R.installmentAmountHint}
                </p>
              </div>
              <div className="grid gap-3 min-[420px]:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={methodId} className="text-xs font-semibold">
                    {R.method}
                  </Label>
                  <Select
                    value={method}
                    onValueChange={(value) => setMethod(value as PaymentMethod)}
                  >
                    <SelectTrigger id={methodId} className="h-11 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {METHODS.map((value) => (
                        <SelectItem key={value} value={value}>
                          {PAYMENT_METHOD_LABELS[value]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={dateId} className="text-xs font-semibold">
                    {R.date}
                  </Label>
                  <Input
                    id={dateId}
                    type="date"
                    size="touch"
                    max={todayBogota()}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                  />
                </div>
              </div>
            </>
          ) : null}

          {decision ? (
            <div className="space-y-1.5">
              <Label htmlFor={noteId} className="text-xs font-semibold">
                {decision === 'close' ? R.reason : R.note}
              </Label>
              <Textarea
                id={noteId}
                rows={2}
                maxLength={500}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                aria-describedby={`${noteId}-hint`}
              />
              <p id={`${noteId}-hint`} className="text-muted-foreground text-xs">
                {R.reasonHint}
              </p>
            </div>
          ) : null}

          {decision === 'close' ? (
            <div className="flex min-h-11 items-center gap-2.5">
              <Checkbox
                id={noMoneyId}
                checked={noMoney}
                onCheckedChange={(value) => setNoMoney(value === true)}
              />
              <Label htmlFor={noMoneyId} className="text-sm font-medium">
                {R.noMoney}
              </Label>
            </div>
          ) : null}
        </div>

        {consequence || error ? (
          <div className="mt-3 space-y-2" data-resolve-outcome>
            {consequence ? (
              <Notice
                tone={decision === 'keep' ? 'info' : 'warning'}
                density="compact"
                icon={decision === 'keep' ? <InfoIcon /> : <AlertTriangleIcon />}
              >
                {consequence}
              </Notice>
            ) : null}
            {error ? (
              <p
                role="alert"
                className="bg-status-error-surface text-status-error-text border-status-error-border rounded-md border px-3 py-2 text-sm"
              >
                {error}
              </p>
            ) : null}
          </div>
        ) : null}

        <DialogFooter className="mt-3 flex-row flex-wrap gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1 sm:flex-none"
            onClick={() => {
              reset()
              onOpenChange(false)
            }}
            disabled={pending}
          >
            {R.back}
          </Button>
          <Button
            type="button"
            className="h-11 flex-1 sm:flex-none"
            onClick={save}
            disabled={!ready || pending}
            aria-busy={pending || undefined}
          >
            {pending ? R.saving : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
