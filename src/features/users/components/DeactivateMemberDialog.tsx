'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useState, useTransition } from 'react'
import { toast } from 'sonner'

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
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

import { getDeactivationBlockers, setUserActive, suspendUser } from '../actions'
import {
  blockingCount,
  DEACTIVATION_COPY as C,
  SUSPENSION_REASON_MAX,
  suspensionReasonProblem,
  type DeactivationBlockers,
} from '../deactivation'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  profileId: string
  name: string
}

type Loaded =
  { status: 'loading' } | { status: 'failed' } | { status: 'ready'; blockers: DeactivationBlockers }

/**
 * Desactivar a una persona, diciendo ANTES lo que tiene pendiente (BR-Y60).
 *
 * Al abrirse pregunta a la base cuántas operaciones tiene —solo cantidades— y
 * con eso decide qué ofrecer: desactivar, o explicar por qué todavía no se puede
 * y, a quien tiene la capacidad, la suspensión inmediata con su motivo (BR-Y61).
 * La base vuelve a decidir al confirmar: esto no es la autoridad.
 */
export function DeactivateMemberDialog({ open, onOpenChange, profileId, name }: Props) {
  const router = useRouter()
  const reasonId = useId()
  const [state, setState] = useState<Loaded>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [suspending, setSuspending] = useState(false)
  const [reason, setReason] = useState('')
  const [reasonProblem, setReasonProblem] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (!open) return
    let cancelled = false
    getDeactivationBlockers({ profileId }).then((result) => {
      if (cancelled) return
      setState(
        'error' in result ? { status: 'failed' } : { status: 'ready', blockers: result.data },
      )
    })
    return () => {
      cancelled = true
    }
  }, [open, profileId, attempt])

  function close(next: boolean) {
    if (isPending) return
    onOpenChange(next)
    if (!next) {
      setState({ status: 'loading' })
      setSuspending(false)
      setReason('')
      setReasonProblem(null)
    }
  }

  function retry() {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }

  function deactivate() {
    startTransition(async () => {
      const result = await setUserActive({ profileId, isActive: false })
      if ('error' in result) {
        // Lo que cambió entre abrir y confirmar lo dice la base: se vuelve a leer.
        toast.error(result.error)
        retry()
        return
      }
      toast.success(C.done)
      onOpenChange(false)
      router.refresh()
    })
  }

  function suspend() {
    const problem = suspensionReasonProblem(reason)
    setReasonProblem(problem)
    if (problem) return
    startTransition(async () => {
      const result = await suspendUser({ profileId, reason: reason.trim() })
      if ('error' in result) {
        toast.error(result.error)
        return
      }
      toast.success(C.suspended(result.data.paymentReview + result.data.installmentReports))
      onOpenChange(false)
      router.refresh()
    })
  }

  const blockers = state.status === 'ready' ? state.blockers : null
  const blocked = blockers ? blockingCount(blockers) > 0 : false

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {suspending ? C.suspendTitle : blocked ? C.blockedTitle : C.title}
          </DialogTitle>
          <DialogDescription>
            {state.status === 'loading'
              ? C.loading
              : state.status === 'failed'
                ? C.loadFailed
                : suspending
                  ? C.suspendConsequence(name)
                  : blocked
                    ? C.blocked(name, state.blockers)
                    : C.consequence(name)}
          </DialogDescription>
        </DialogHeader>

        {blockers && !suspending ? (
          <div className="space-y-2">
            {!blocked && blockers.awaitingPayment > 0 ? (
              <Notice tone="info" density="compact">
                {C.awaiting(blockers.awaitingPayment)}
              </Notice>
            ) : null}
            {blockers.settlementOpen > 0 ? (
              <Notice tone="warning" density="compact">
                {C.settlement(blockers.settlementOpen)}
              </Notice>
            ) : null}
            {blocked ? (
              <>
                <p className="text-muted-foreground text-sm">{C.privacy}</p>
                {blockers.canSuspend ? (
                  <div className="border-border flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    <p className="text-sm font-medium">{C.suspendOffer}</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="touch"
                      onClick={() => setSuspending(true)}
                    >
                      {C.suspendOpen}
                    </Button>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">{C.suspendUnavailable}</p>
                )}
              </>
            ) : null}
          </div>
        ) : null}

        {suspending ? (
          <div className="space-y-1.5">
            <Label htmlFor={reasonId}>{C.reasonLabel}</Label>
            <Textarea
              id={reasonId}
              value={reason}
              maxLength={SUSPENSION_REASON_MAX}
              rows={3}
              aria-invalid={reasonProblem ? true : undefined}
              aria-describedby={`${reasonId}-hint`}
              onChange={(event) => {
                setReason(event.target.value)
                if (reasonProblem) setReasonProblem(null)
              }}
            />
            <p id={`${reasonId}-hint`} className="text-muted-foreground text-xs">
              {C.reasonHint}
            </p>
            {reasonProblem ? (
              <p role="alert" className="text-destructive text-sm">
                {reasonProblem}
              </p>
            ) : null}
          </div>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="touch"
            onClick={() => (suspending ? setSuspending(false) : close(false))}
            disabled={isPending}
          >
            {C.cancel}
          </Button>
          {state.status === 'failed' ? (
            <Button type="button" size="touch" onClick={retry}>
              {C.retry}
            </Button>
          ) : null}
          {blockers && !blocked && !suspending ? (
            <Button
              type="button"
              variant="destructive"
              size="touch"
              onClick={deactivate}
              disabled={isPending}
            >
              {C.confirm}
            </Button>
          ) : null}
          {suspending ? (
            <Button
              type="button"
              variant="destructive"
              size="touch"
              onClick={suspend}
              disabled={isPending}
            >
              {isPending ? C.suspending : C.suspendConfirm}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
