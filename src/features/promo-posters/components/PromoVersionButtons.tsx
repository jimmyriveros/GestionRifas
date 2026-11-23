'use client'

import { CopyPlusIcon, SparklesIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'
import { Button } from '@/components/ui/button'

import { activatePromoVersion, createPromoVersion } from '../actions'
import { PROMO_STAFF_COPY } from '../copy'

const C = PROMO_STAFF_COPY

/**
 * Crear una versión: desde la plantilla (`sourceVersionId` nulo) o duplicando
 * otra. La clave de la operación se genera UNA vez por intento y viaja a la base:
 * un doble toque o un reintento devuelven la misma versión, no dos (D-268).
 */
export function CreatePromoVersionButton({
  raffleId,
  sourceVersionId,
  label,
  pendingLabel,
  accessibleLabel,
  variant = 'default',
  icon = 'duplicate',
}: {
  raffleId: string
  sourceVersionId: string | null
  label: string
  pendingLabel: string
  /** Lo que se oye cuando el texto visible no basta («Duplicar la versión 2»). */
  accessibleLabel?: string
  variant?: 'default' | 'outline'
  /** Un nombre y no el componente: un Server Component no puede pasarle una función. */
  icon?: 'duplicate' | 'template'
}) {
  const Icon = icon === 'template' ? SparklesIcon : CopyPlusIcon
  const router = useRouter()
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID())
  const [isPending, startTransition] = useTransition()

  function create() {
    startTransition(async () => {
      const result = await createPromoVersion({ raffleId, sourceVersionId, requestKey })
      if ('error' in result) {
        toast.error(result.error)
        return
      }
      toast.success(result.data.message)
      setRequestKey(crypto.randomUUID())
      router.push(`/owner/raffles/${raffleId}/promo/${result.data.versionId}`)
    })
  }

  return (
    <Button
      type="button"
      variant={variant}
      size="touch"
      className="sm:h-11"
      onClick={create}
      disabled={isPending}
      aria-label={accessibleLabel}
    >
      <Icon className="size-4" aria-hidden />
      {isPending ? pendingLabel : label}
    </Button>
  )
}

/**
 * Poner una versión en uso, con su confirmación: dice que afecta a las imágenes
 * que se preparen desde ahora, que las ya descargadas no cambian y que la versión
 * queda cerrada. Lleva la versión en uso que vio la pantalla: si otra persona la
 * cambió, la base lo rechaza en vez de pisarla.
 */
export function ActivatePromoVersionButton({
  raffleId,
  versionId,
  versionNumber,
  expectedActiveId,
  variant = 'default',
}: {
  raffleId: string
  versionId: string
  versionNumber: number
  expectedActiveId: string | null
  variant?: 'default' | 'outline'
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function activate() {
    startTransition(async () => {
      const result = await activatePromoVersion({ raffleId, versionId, expectedActiveId })
      if ('error' in result) {
        toast.error(result.error)
        setOpen(false)
        router.refresh()
        return
      }
      toast.success(
        result.data.changed
          ? C.activate.done(result.data.versionNumber)
          : C.activate.already(result.data.versionNumber),
      )
      setOpen(false)
      router.refresh()
    })
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size="touch"
        className="sm:h-11"
        onClick={() => setOpen(true)}
        aria-label={`${C.versions.activate} la ${C.versions.label(versionNumber).toLowerCase()}`}
      >
        {C.versions.activate}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={C.activate.title(versionNumber)}
        description={C.activate.description}
        confirmLabel={C.activate.confirm}
        pending={isPending}
        pendingLabel={C.activate.pending}
        onConfirm={activate}
      />
    </>
  )
}
