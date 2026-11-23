'use client'

import { ImageUpIcon, Trash2Icon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useId, useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

import { clearPromoAsset, updatePromoTexts, uploadPromoAsset } from '../actions'
import { PROMO_STAFF_COPY } from '../copy'
import {
  PROMO_ASSET_SLOTS,
  PROMO_SAMPLE_COUNTS,
  PROMO_TEXT_LIMITS,
  PROMO_UPLOAD_ACCEPT,
  PROMO_UPLOAD_MAX_BYTES,
  promoTextProblem,
  type PromoAssetSlot,
  type PromoSampleCount,
  type PromoTextField,
} from '../rules'
import { PromoPosterPreview } from './PromoPosterPreview'

const C = PROMO_STAFF_COPY
const E = PROMO_STAFF_COPY.editor

type Texts = Record<PromoTextField, string>

const FIELD_KEYS: { field: PromoTextField; key: 'kicker' | 'dailyLabel' | 'weeklyLabel' }[] = [
  { field: 'kicker', key: 'kicker' },
  { field: 'daily_label', key: 'dailyLabel' },
  { field: 'weekly_label', key: 'weeklyLabel' },
]

/**
 * El editor de UNA versión (D-268, BR-Y34): los tres textos, las tres imágenes
 * y la vista previa con DATOS DE EJEMPLO.
 *
 * No es un editor libre: cada campo tiene su sitio fijo en la composición, y lo
 * que sale de la configuración —el nombre de la rifa, sus premios y los números
 * de cada cliente— no se escribe aquí. Debajo de cada texto se dice si se verá,
 * según los premios que la rifa tiene HOY.
 *
 * Una versión bloqueada (ya se usó) o de una rifa que ya no está activa se ve
 * entera y no se edita. La vista previa enseña lo GUARDADO: cambia cuando la
 * base confirma un cambio, no mientras se escribe.
 */
export function PromoVersionEditor({
  raffleId,
  versionId,
  versionNumber,
  editable,
  texts,
  assets,
  categories,
  revision,
  fileName,
}: {
  raffleId: string
  versionId: string
  versionNumber: number
  editable: boolean
  texts: { kicker: string; dailyLabel: string; weeklyLabel: string }
  assets: Record<PromoAssetSlot, boolean>
  categories: { hasMainPrize: boolean; dailyCount: number; weeklyCount: number }
  /** Cambia con cada guardado: la vista previa se vuelve a pedir. */
  revision: string
  fileName: string
}) {
  const router = useRouter()
  const id = useId()
  const initial: Texts = {
    kicker: texts.kicker,
    daily_label: texts.dailyLabel,
    weekly_label: texts.weeklyLabel,
  }
  const [values, setValues] = useState<Texts>(initial)
  const [errors, setErrors] = useState<Partial<Record<PromoTextField, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaving, startSaving] = useTransition()
  const [sample, setSample] = useState<PromoSampleCount>(5)

  const dirty = FIELD_KEYS.some(({ field }) => values[field] !== initial[field])

  function save() {
    const found: Partial<Record<PromoTextField, string>> = {}
    for (const { field } of FIELD_KEYS) {
      const problem = promoTextProblem(field, values[field])
      if (problem) found[field] = problem
    }
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setFormError(null)
    startSaving(async () => {
      const result = await updatePromoTexts({
        raffleId,
        versionId,
        kicker: values.kicker,
        dailyLabel: values.daily_label,
        weeklyLabel: values.weekly_label,
      })
      if ('error' in result) {
        setFormError(result.error)
        return
      }
      toast.success(E.saved(versionNumber))
      router.refresh()
    })
  }

  const shown: Record<PromoTextField, string> = {
    kicker: E.textShown.kicker(categories.hasMainPrize),
    daily_label: E.textShown.daily_label(categories.dailyCount),
    weekly_label: E.textShown.weekly_label(categories.weeklyCount),
  }

  const previewUrl = `/api/promo-poster/preview?versionId=${versionId}&sample=${sample}&rev=${encodeURIComponent(revision)}`

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
      <div className="min-w-0 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <h2>{E.textsTitle}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {formError ? (
              <p
                role="alert"
                className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm"
              >
                {formError}
              </p>
            ) : null}
            {FIELD_KEYS.map(({ field }) => {
              const inputId = `${id}-${field}`
              const hintId = `${inputId}-hint`
              const errorId = `${inputId}-error`
              return (
                <div key={field} className="grid gap-2">
                  <Label htmlFor={inputId}>{E.textLabel(field)}</Label>
                  <Input
                    id={inputId}
                    value={values[field]}
                    maxLength={PROMO_TEXT_LIMITS[field].max + 10}
                    placeholder={E.textPlaceholder[field]}
                    readOnly={!editable}
                    disabled={isSaving}
                    aria-invalid={errors[field] ? true : undefined}
                    aria-describedby={errors[field] ? `${errorId} ${hintId}` : hintId}
                    onChange={(event) => {
                      const next = event.target.value
                      setValues((current) => ({ ...current, [field]: next }))
                      if (errors[field])
                        setErrors((current) => ({ ...current, [field]: undefined }))
                    }}
                  />
                  {errors[field] ? (
                    <p id={errorId} className="text-destructive text-sm">
                      {errors[field]}
                    </p>
                  ) : null}
                  <p id={hintId} className="text-muted-foreground text-sm">
                    {shown[field]}
                  </p>
                </div>
              )
            })}
            {editable ? (
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  size="touch"
                  className="sm:h-11"
                  onClick={save}
                  disabled={isSaving || !dirty}
                >
                  {isSaving ? E.saving : E.save}
                </Button>
                {dirty ? <p className="text-muted-foreground text-sm">{E.unsavedHint}</p> : null}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <h2>{E.imagesTitle}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-muted-foreground text-sm">{E.fileRule}</p>
            {PROMO_ASSET_SLOTS.map((slot) => (
              <AssetSlot
                key={slot}
                raffleId={raffleId}
                versionId={versionId}
                slot={slot}
                hasImage={assets[slot]}
                editable={editable}
              />
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="min-w-0 self-start">
        <CardHeader className="space-y-2">
          <CardTitle className="flex flex-wrap items-center gap-2 text-base">
            <h2>{C.preview.title}</h2>
            <span className="bg-status-warning-surface text-status-warning-text border-status-warning-border rounded-full border px-2 py-0.5 text-xs font-semibold">
              {C.preview.badge}
            </span>
          </CardTitle>
          <p className="text-muted-foreground text-sm">{C.preview.explanation}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div role="group" aria-label={C.preview.sampleLabel} className="flex flex-wrap gap-2">
            {PROMO_SAMPLE_COUNTS.map((count) => (
              <Button
                key={count}
                type="button"
                size="touch"
                variant={sample === count ? 'default' : 'outline'}
                className="sm:h-11"
                aria-pressed={sample === count}
                onClick={() => setSample(count)}
              >
                {C.preview.sampleOption(count)}
              </Button>
            ))}
          </div>
          <PromoPosterPreview
            imageUrl={previewUrl}
            fileName={fileName}
            alt={C.preview.alt(versionNumber, sample)}
            downloadLabel={C.preview.download}
          />
        </CardContent>
      </Card>
    </div>
  )
}

/** Un hueco con imagen: subirla, cambiarla o quitarla. El archivo lo re-codifica el servidor. */
function AssetSlot({
  raffleId,
  versionId,
  slot,
  hasImage,
  editable,
}: {
  raffleId: string
  versionId: string
  slot: PromoAssetSlot
  hasImage: boolean
  editable: boolean
}) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const [busy, setBusy] = useState<'uploading' | 'removing' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  function upload(file: File) {
    if (!(PROMO_UPLOAD_ACCEPT as readonly string[]).includes(file.type)) {
      setError(E.fileWrongType)
      return
    }
    if (file.size > PROMO_UPLOAD_MAX_BYTES) {
      setError(E.fileTooBig)
      return
    }
    setError(null)
    setBusy('uploading')
    const data = new FormData()
    data.set('raffleId', raffleId)
    data.set('versionId', versionId)
    data.set('slot', slot)
    data.set('file', file)
    startTransition(async () => {
      const result = await uploadPromoAsset(data)
      setBusy(null)
      if ('error' in result) {
        setError(result.error)
        return
      }
      toast.success(E.uploaded(slot))
      router.refresh()
    })
  }

  function remove() {
    setError(null)
    setBusy('removing')
    startTransition(async () => {
      const result = await clearPromoAsset({ raffleId, versionId, slot })
      setBusy(null)
      if ('error' in result) {
        setError(result.error)
        return
      }
      toast.success(E.removed(slot))
      router.refresh()
    })
  }

  const statusId = `${id}-status`
  return (
    <div className="space-y-2 border-b pb-5 last:border-b-0 last:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-sm font-medium">{E.slotLabel(slot)}</h3>
        <span
          id={statusId}
          className={cn(
            'text-xs font-semibold',
            hasImage ? 'text-status-success-text' : 'text-muted-foreground',
          )}
        >
          {hasImage ? E.withImage : E.withoutImage}
        </span>
      </div>
      <p className="text-muted-foreground text-sm">{E.slotHelp[slot]}</p>
      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}
      {editable ? (
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={PROMO_UPLOAD_ACCEPT.join(',')}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) upload(file)
            }}
            data-slot={slot}
          />
          <Button
            type="button"
            variant="outline"
            size="touch"
            className="sm:h-11"
            disabled={busy !== null}
            aria-describedby={statusId}
            onClick={() => inputRef.current?.click()}
          >
            <ImageUpIcon className="size-4" aria-hidden />
            {busy === 'uploading' ? E.uploading : hasImage ? E.replace : E.upload}
            <span className="sr-only">: {E.slotLabel(slot)}</span>
          </Button>
          {hasImage ? (
            <Button
              type="button"
              variant="outline"
              size="touch"
              className="sm:h-11"
              disabled={busy !== null}
              onClick={remove}
            >
              <Trash2Icon className="size-4" aria-hidden />
              {busy === 'removing' ? E.removing : E.remove}
              <span className="sr-only">: {E.slotLabel(slot)}</span>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
