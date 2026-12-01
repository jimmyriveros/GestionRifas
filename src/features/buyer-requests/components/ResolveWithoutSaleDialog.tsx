'use client'

import { AlertTriangleIcon, CheckIcon, InfoIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useId, useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'

import { Notice } from '@/components/feedback/Notice'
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
import { Textarea } from '@/components/ui/textarea'
import { HelpButton } from '@/features/help/components/HelpButton'
import { cn } from '@/lib/utils'

import { resolveWithoutSale, type ResolveWithoutSaleKind } from '../actions'
import { RESOLVE_COPY } from '../sales-copy'

const R = RESOLVE_COPY

/** La boleta que se resuelve: cuál es y si espera una devolución de dinero. */
export type ResolveTarget = { lineId: string; label: string; refundPending: boolean }

/**
 * «Resolver sin venta» (V2-P-18, D-287): UNA boleta de una compra con el pago
 * avisado (H). Solo ofrece lo que la base permite en este estado —«No encontré
 * el pago» y «El comprobante no es válido» solo después de «No encuentro el
 * pago»; con la devolución pendiente, solo «Ya devolví el dinero»—, y antes de
 * confirmar dice qué pasa con la boleta y con el dinero. La base vuelve a
 * comprobarlo todo (`seller_resolve_without_sale`).
 *
 * Misma estructura que la revisión de una venta (`ReviewDialog`): título, la
 * pregunta, la consecuencia y dos botones; el identificador de la operación se
 * conserva mientras los datos no cambian, así que reintentar no repite nada.
 */
export function ResolveWithoutSaleDialog({
  requestId,
  target,
  flagged,
  onOpenChange,
}: {
  requestId: string
  target: ResolveTarget | null
  /** La compra ya tiene «No encuentro el pago». */
  flagged: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [kind, setKind] = useState<ResolveWithoutSaleKind | null>(null)
  const [reason, setReason] = useState('')
  const [reviewed, setReviewed] = useState(false)
  const [noMoney, setNoMoney] = useState(false)
  const [evidence, setEvidence] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const operationRef = useRef<{ fingerprint: string; id: string } | null>(null)
  const questionId = useId()
  const reasonId = useId()
  const evidenceId = useId()
  const reviewedId = useId()
  const noMoneyId = useId()

  const open = target !== null
  const options: ResolveWithoutSaleKind[] = target?.refundPending
    ? ['refund_done']
    : flagged
      ? ['payment_not_found', 'receipt_incorrect', 'agreed_cancellation', 'refund_pending']
      : ['agreed_cancellation', 'refund_pending']
  const chosen = target?.refundPending ? 'refund_done' : kind

  function reset() {
    setKind(null)
    setReason('')
    setReviewed(false)
    setNoMoney(false)
    setEvidence('')
    setError(null)
    operationRef.current = null
  }

  const needsReview =
    chosen === 'payment_not_found' || chosen === 'receipt_incorrect' || chosen === 'refund_pending'
  const needsNoMoney =
    chosen === 'payment_not_found' ||
    chosen === 'receipt_incorrect' ||
    chosen === 'agreed_cancellation'
  const ready =
    chosen !== null &&
    reason.trim().length >= 3 &&
    (!needsReview || reviewed) &&
    (!needsNoMoney || noMoney) &&
    (chosen !== 'refund_done' || evidence.trim().length >= 3)

  const consequence =
    chosen === 'refund_pending'
      ? R.consequence.refundPending
      : chosen === 'refund_done'
        ? R.consequence.refundDone
        : chosen
          ? R.consequence.release
          : null
  const confirmLabel =
    chosen === 'refund_pending'
      ? R.confirm.refundPending
      : chosen === 'refund_done'
        ? R.confirm.refundDone
        : R.confirm.release

  function save() {
    if (!target || !chosen || !ready || pending) return
    setError(null)
    const payload = {
      requestId,
      lineId: target.lineId,
      kind: chosen,
      reason: reason.trim(),
      accountsReviewed: needsReview ? reviewed : false,
      noMoney: needsNoMoney ? noMoney : false,
      evidence: chosen === 'refund_done' ? evidence.trim() : undefined,
    }
    // El mismo identificador mientras los datos no cambien: reintentar no repite nada.
    const fingerprint = JSON.stringify(payload)
    if (operationRef.current?.fingerprint !== fingerprint) {
      operationRef.current = { fingerprint, id: crypto.randomUUID() }
    }
    const operationId = operationRef.current.id
    startTransition(async () => {
      let result: Awaited<ReturnType<typeof resolveWithoutSale>>
      try {
        result = await resolveWithoutSale({ ...payload, operationId })
      } catch {
        setError(R.lost)
        return
      }
      if ('error' in result) {
        setError(result.error)
        return
      }
      const outcome = result.data.outcome as keyof typeof R.done
      toast.success((R.done[outcome] ?? R.done.returned)(target.label))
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
        data-resolve-dialog
      >
        <DialogHeader className="gap-1.5 pe-8 text-left">
          <DialogTitle className="text-[1.375rem] leading-tight font-bold tracking-[-0.03125rem]">
            {R.title}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-[0.8125rem]">
            {target ? R.subtitle(target.label) : ''}
          </DialogDescription>
          <div>
            <HelpButton id="seller.sale.resolve" topic={R.helpTopic} variant="link" />
          </div>
        </DialogHeader>

        <div className="my-3 min-h-0 flex-1 space-y-3 overflow-y-auto">
          <div>
            <p id={questionId} className="text-sm font-bold">
              {R.question}
            </p>
            <div role="radiogroup" aria-labelledby={questionId} className="mt-2 grid gap-2">
              {options.map((option) => {
                const selected = chosen === option
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setKind(option)}
                    className={cn(
                      'focus-visible:outline-focus-ring flex min-h-[3.625rem] w-full items-center gap-2.5 rounded-[9px] border p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2',
                      selected
                        ? 'bg-brand-subtle border-brand-default'
                        : 'bg-card hover:bg-surface-muted',
                    )}
                    data-resolve-option={option}
                  >
                    <span className="min-w-0 flex-1">
                      <strong className="block text-sm font-semibold">
                        {R.kinds[option].title}
                      </strong>
                      <small className="text-muted-foreground mt-1 block text-xs">
                        {R.kinds[option].hint}
                      </small>
                    </span>
                    {selected ? (
                      <CheckIcon className="text-brand-default size-5 shrink-0" aria-hidden />
                    ) : null}
                  </button>
                )
              })}
            </div>
            {!flagged && !target?.refundPending ? (
              <p className="text-muted-foreground mt-2 text-xs">{R.needsFlag}</p>
            ) : null}
          </div>

          {chosen ? (
            <>
              <div className="space-y-1.5">
                <Label htmlFor={reasonId} className="text-xs font-semibold">
                  {chosen === 'refund_done' ? R.result : R.reason}
                </Label>
                <Textarea
                  id={reasonId}
                  rows={2}
                  maxLength={500}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  aria-describedby={`${reasonId}-hint`}
                />
                <p id={`${reasonId}-hint`} className="text-muted-foreground text-xs">
                  {R.reasonHint}
                </p>
              </div>

              {chosen === 'refund_done' ? (
                <div className="space-y-1.5">
                  <Label htmlFor={evidenceId} className="text-xs font-semibold">
                    {R.evidence}
                  </Label>
                  <Input
                    id={evidenceId}
                    size="touch"
                    maxLength={300}
                    value={evidence}
                    onChange={(event) => setEvidence(event.target.value)}
                    aria-describedby={`${evidenceId}-hint`}
                  />
                  <p id={`${evidenceId}-hint`} className="text-muted-foreground text-xs">
                    {R.evidenceHint}
                  </p>
                </div>
              ) : null}

              {needsReview ? (
                <div className="flex min-h-11 items-center gap-2.5">
                  <Checkbox
                    id={reviewedId}
                    checked={reviewed}
                    onCheckedChange={(value) => setReviewed(value === true)}
                  />
                  <Label htmlFor={reviewedId} className="text-sm font-medium">
                    {chosen === 'refund_pending' ? R.receivedMoney : R.reviewed}
                  </Label>
                </div>
              ) : null}
              {needsNoMoney ? (
                <div className="flex min-h-11 items-center gap-2.5">
                  <Checkbox
                    id={noMoneyId}
                    checked={noMoney}
                    onCheckedChange={(value) => setNoMoney(value === true)}
                  />
                  <Label htmlFor={noMoneyId} className="text-sm font-medium">
                    {chosen === 'agreed_cancellation' ? R.noMoneyAgreed : R.noMoneyFound}
                  </Label>
                </div>
              ) : null}

              {consequence ? (
                <Notice
                  tone={chosen === 'refund_pending' ? 'info' : 'warning'}
                  density="compact"
                  icon={chosen === 'refund_pending' ? <InfoIcon /> : <AlertTriangleIcon />}
                >
                  {consequence}
                </Notice>
              ) : null}
            </>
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

        <DialogFooter className="mt-2 flex-row flex-wrap gap-2 sm:justify-end">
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
