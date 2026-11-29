'use client'

import { useRouter } from 'next/navigation'
import { useId, useState, useTransition } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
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

import { saveReservationSettings } from '../actions'
import { RESERVATION_SETTINGS_COPY } from '../copy'

const C = RESERVATION_SETTINGS_COPY

function digits(value: string, max: number): string {
  return value.replace(/[^0-9]/g, '').slice(0, max)
}

/**
 * Cambiar la reserva de las solicitudes de una rifa (BR-Y11), con la forma de
 * `HoldSettingsDialog`. Los dos campos de prorroga se guardan para mas adelante y
 * lo dicen: hoy ninguna reserva se alarga sola.
 */
export function ReservationSettingsDialog({
  raffleId,
  durationMinutes,
  extensionMinutes,
  maxExtensions,
  reviewHours,
}: {
  raffleId: string
  durationMinutes: number
  extensionMinutes: number | null
  maxExtensions: number
  reviewHours: number
}) {
  const router = useRouter()
  const id = useId()
  const [open, setOpen] = useState(false)
  const [duration, setDuration] = useState(String(durationMinutes))
  const [extension, setExtension] = useState(
    extensionMinutes === null ? '' : String(extensionMinutes),
  )
  const [extensions, setExtensions] = useState(String(maxExtensions))
  const [review, setReview] = useState(String(reviewHours))
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function onOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      setDuration(String(durationMinutes))
      setExtension(extensionMinutes === null ? '' : String(extensionMinutes))
      setExtensions(String(maxExtensions))
      setReview(String(reviewHours))
      setError(null)
    }
  }

  function save() {
    setError(null)
    startTransition(async () => {
      const result = await saveReservationSettings({
        raffleId,
        durationMinutes: duration === '' ? Number.NaN : Number(duration),
        extensionMinutes: extension === '' ? null : Number(extension),
        maxExtensions: extensions === '' ? 0 : Number(extensions),
        reviewHours: review === '' ? Number.NaN : Number(review),
      })
      if ('error' in result) {
        setError(result.error)
        return
      }
      toast.success(C.saved)
      setOpen(false)
      router.refresh()
    })
  }

  return (
    <>
      <Button type="button" variant="outline" size="touch" onClick={() => onOpenChange(true)}>
        {C.change}
        <span className="sr-only"> {C.changeSubject}</span>
      </Button>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{C.dialogTitle}</DialogTitle>
            <DialogDescription>{C.dialogDescription}</DialogDescription>
          </DialogHeader>
          {error ? (
            <p
              role="alert"
              className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm"
            >
              {error}
            </p>
          ) : null}
          <div className="grid gap-4">
            {(
              [
                [`${id}-duration`, C.durationLabel, C.durationHint, duration, setDuration],
                [`${id}-review`, C.reviewLabel, C.reviewHint, review, setReview],
                [`${id}-extension`, C.extensionLabel, C.extensionHint, extension, setExtension],
                [
                  `${id}-extensions`,
                  C.maxExtensionsLabel,
                  C.maxExtensionsHint,
                  extensions,
                  setExtensions,
                ],
              ] as const
            ).map(([fieldId, label, hint, value, setter]) => (
              <div key={fieldId} className="grid content-start gap-2">
                <Label htmlFor={fieldId}>{label}</Label>
                <Input
                  id={fieldId}
                  type="text"
                  inputMode="numeric"
                  value={value}
                  onChange={(event) => setter(digits(event.target.value, 3))}
                  aria-describedby={`${fieldId}-hint`}
                  disabled={isPending}
                />
                <p id={`${fieldId}-hint`} className="text-muted-foreground text-sm">
                  {hint}
                </p>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button
              type="button"
              size="touch"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              {C.cancel}
            </Button>
            <Button type="button" size="touch" onClick={save} disabled={isPending}>
              {isPending ? C.saving : C.save}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
