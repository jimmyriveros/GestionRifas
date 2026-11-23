'use client'

import { DownloadIcon, RefreshCwIcon } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState } from 'react'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { saveFile } from '@/features/weekly-results/share'
import { cn } from '@/lib/utils'

import { PROMO_PREVIEW_COPY } from '../copy'
import { PROMO_POSTER_SIZE } from '../image/PromoPosterImage'

type ImageState =
  { kind: 'loading' } | { kind: 'ready'; url: string } | { kind: 'failed'; message: string }

/**
 * La imagen de la boleta promocional y su descarga (D-268), en los dos portales.
 *
 * LA IMAGEN SE PIDE UNA SOLA VEZ por dirección y se guarda en memoria, como en
 * «Resultados de la semana»: lo que se descarga es EXACTAMENTE lo que se está
 * viendo, byte a byte —la misma composición, versión y datos—, y no una segunda
 * petición que pudiera traer otra versión si alguien activa una entre medias.
 *
 * Descargar guarda el archivo en el dispositivo y nada más: no envía, no
 * comparte y no abre ningún chat (eso es la Entrega 3).
 *
 * Un rechazo con su motivo —sin boletas, sin versión en uso— se dice con la
 * frase de la ruta; un fallo de red o de composición, con la de siempre y su
 * «Reintentar». Ninguno pinta una imagen de respaldo.
 */
export function PromoPosterPreview({
  imageUrl,
  fileName,
  alt,
  downloadLabel,
  className,
}: {
  /** Ruta de la imagen. Cambiarla (otra cantidad de ejemplo, otra revisión) la vuelve a pedir. */
  imageUrl: string
  fileName: string
  alt: string
  downloadLabel: string
  className?: string
}) {
  const [image, setImage] = useState<ImageState>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [requested, setRequested] = useState({ imageUrl, attempt })

  // Cambiar de dirección o reintentar vuelve a «cargando» durante el render, no
  // en el efecto: así no se pinta un instante la imagen anterior con el texto nuevo.
  if (requested.imageUrl !== imageUrl || requested.attempt !== attempt) {
    setRequested({ imageUrl, attempt })
    setImage({ kind: 'loading' })
  }

  useEffect(() => {
    const controller = new AbortController()
    let objectUrl: string | null = null

    void fetch(imageUrl, {
      cache: 'no-store',
      credentials: 'same-origin',
      signal: controller.signal,
    })
      .then(async (response) => {
        const type = response.headers.get('content-type') ?? ''
        if (!response.ok || !type.startsWith('image/png')) {
          const body = (await response.json().catch(() => null)) as { error?: unknown } | null
          throw new Error(typeof body?.error === 'string' ? body.error : PROMO_PREVIEW_COPY.failed)
        }
        const blob = await response.blob()
        if (controller.signal.aborted) return
        objectUrl = URL.createObjectURL(blob)
        setImage({ kind: 'ready', url: objectUrl })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setImage({
          kind: 'failed',
          message: error instanceof Error ? error.message : PROMO_PREVIEW_COPY.failed,
        })
      })

    return () => {
      controller.abort()
      if (objectUrl !== null) URL.revokeObjectURL(objectUrl)
    }
  }, [imageUrl, attempt])

  return (
    <div className={cn('space-y-3', className)}>
      <div
        className="bg-muted relative w-full max-w-[22rem] overflow-hidden rounded-xl border"
        style={{ aspectRatio: `${PROMO_POSTER_SIZE.width} / ${PROMO_POSTER_SIZE.height}` }}
        aria-busy={image.kind === 'loading'}
      >
        {image.kind === 'loading' ? (
          <>
            <Skeleton className="absolute inset-0 rounded-none" />
            <span className="sr-only" role="status">
              {PROMO_PREVIEW_COPY.loading}
            </span>
          </>
        ) : null}
        {image.kind === 'ready' ? (
          <Image
            src={image.url}
            alt={alt}
            fill
            unoptimized
            sizes="22rem"
            className="object-contain"
          />
        ) : null}
        {image.kind === 'failed' ? (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <Notice tone="warning">
              <span className="block">{image.message}</span>
            </Notice>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="touch"
          className="sm:h-11"
          disabled={image.kind !== 'ready'}
          onClick={() => {
            if (image.kind === 'ready') saveFile(image.url, fileName)
          }}
        >
          <DownloadIcon className="size-4" aria-hidden />
          {downloadLabel}
        </Button>
        {image.kind === 'failed' ? (
          <Button
            type="button"
            variant="outline"
            size="touch"
            className="sm:h-11"
            onClick={() => setAttempt((current) => current + 1)}
          >
            <RefreshCwIcon className="size-4" aria-hidden />
            {PROMO_PREVIEW_COPY.retry}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
