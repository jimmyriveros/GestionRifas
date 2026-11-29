'use client'

import { RotateCcwIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'
import { Notice } from '@/components/feedback/Notice'
import { RetryButton } from '@/components/feedback/RetryButton'
import { Button } from '@/components/ui/button'
import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import { cn } from '@/lib/utils'

import { BUYER_COPY } from '../copy'
import {
  cancelPurchase,
  declareInstallment,
  declarePayment,
  retryPurchase,
} from '../purchase-actions'

const C = BUYER_COPY.purchase

/**
 * «Enviar comprobante por WhatsApp» (BR-Y47, BR-Y53).
 *
 * ES UN ENLACE DE VERDAD a `wa.me`: el teléfono lo abre con el propio toque, sin
 * depender de que una acción responda antes —después de esperar, el navegador de
 * un teléfono puede bloquear la ventana—. A la vez, y sin frenar ese toque, se
 * registra la declaración. La declaración NO es el mensaje: la aplicación no
 * sabe si se envió, y no lo dice (BR-W08).
 *
 * La clave de la declaración se crea una vez por pantalla: volver a pulsar no
 * reinicia el plazo ni avisa otra vez; lo decide la base.
 */
export function DeclarePaymentLink({
  href,
  target,
  alreadyDeclared,
  label,
  afterDeclareHref,
  className,
}: {
  /** El enlace `wa.me` con el mensaje del comprobante ya escrito. */
  href: string
  target: { requestId: string } | { purchaseId: string }
  alreadyDeclared: boolean
  /** Otro texto para el botón; por omisión, el del comprobante. */
  label?: string
  /**
   * A dónde llevar esta pestaña cuando la declaración QUEDÓ registrada: el
   * seguimiento de la compra. Si falla, no se navega y se dice el problema.
   * WhatsApp ya se abrió con el toque; esto solo decide qué encuentra el
   * comprador al volver.
   */
  afterDeclareHref?: string
  className?: string
}) {
  const router = useRouter()
  const keyRef = useRef<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  function declare() {
    setProblem(null)
    keyRef.current ??= crypto.randomUUID()
    const reportKey = keyRef.current
    startTransition(async () => {
      const result =
        'requestId' in target
          ? await declarePayment({ requestId: target.requestId, reportKey })
          : await declareInstallment({ purchaseId: target.purchaseId, reportKey })
      if ('error' in result) {
        setProblem(result.error)
        return
      }
      const outcome = result.data.outcome
      // `resent`: reenvió el comprobante de una compra que el vendedor había marcado.
      if (outcome !== 'declared' && outcome !== 'already_declared' && outcome !== 'resent') {
        const messages = 'requestId' in target ? C.checkout.outcome : C.installment.outcome
        setProblem(messages[outcome] ?? BUYER_COPY.errors.generic)
        router.refresh()
        return
      }
      if (afterDeclareHref) router.push(afterDeclareHref)
      else router.refresh()
    })
  }

  return (
    <div className="space-y-2">
      <Button asChild size="touch" className={cn('w-full gap-2', className)}>
        <a href={href} target="_blank" rel="noopener noreferrer" onClick={declare}>
          <WhatsappIcon className="size-4" />
          {label ?? (alreadyDeclared ? C.checkout.resendReceipt : C.checkout.sendReceipt)}
        </a>
      </Button>
      {problem ? (
        <Notice tone="warning" live>
          {problem}
        </Notice>
      ) : null}
    </div>
  )
}

/**
 * «Cancelar compra» (BR-Y51). Dice la consecuencia antes de confirmar y, al
 * volver, lo que de verdad pasó: si entre tanto el vendedor confirmó o la
 * reserva venció, la base responde eso y la pantalla lo dice.
 */
export function CancelPurchaseButton({
  requestId,
  pendingCount,
  className,
}: {
  requestId: string
  pendingCount: number
  className?: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function confirm() {
    startTransition(async () => {
      const result = await cancelPurchase({ requestId })
      setOpen(false)
      if ('error' in result) {
        toast.error(result.error)
        return
      }
      if (result.data.outcome === 'cancelled') toast.success(C.cancel.done)
      else toast.message(C.cancel.outcome[result.data.outcome] ?? BUYER_COPY.errors.generic)
      router.refresh()
    })
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="touch"
        className={cn('w-full', className)}
        onClick={() => setOpen(true)}
      >
        {C.actions.cancel}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={C.cancel.title}
        description={C.cancel.description(pendingCount)}
        confirmLabel={C.cancel.confirm}
        cancelLabel={C.cancel.keep}
        pendingLabel={C.cancel.pending}
        destructive
        pending={isPending}
        onConfirm={confirm}
      />
    </>
  )
}

/**
 * «Volver a intentarlo» en una compra vencida o cancelada: sus números vuelven
 * al carrito con la disponibilidad revalidada. No reserva nada.
 */
export function RetryPurchaseButton({
  requestId,
  className,
}: {
  requestId: string
  className?: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [problem, setProblem] = useState<string | null>(null)

  function retry() {
    setProblem(null)
    startTransition(async () => {
      const result = await retryPurchase({ requestId })
      if ('error' in result) {
        setProblem(result.error)
        return
      }
      toast.success(C.retry.done(result.data.added, result.data.unavailable))
      router.push(result.data.href)
    })
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        size="touch"
        className={cn('w-full gap-2', className)}
        onClick={retry}
        disabled={isPending}
      >
        <RotateCcwIcon className="size-4" aria-hidden />
        {isPending ? C.actions.retrying : C.actions.retry}
      </Button>
      {problem ? (
        <Notice tone="warning" live>
          {problem}
        </Notice>
      ) : null}
    </div>
  )
}

/** «Reintentar» una lectura que falló, sin perder la pantalla. */
export function RefreshRetryButton({ className }: { className?: string }) {
  const router = useRouter()
  return <RetryButton retry={() => router.refresh()} className={className} />
}
