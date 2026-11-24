'use client'

import { DownloadIcon, RefreshCwIcon } from 'lucide-react'
import Image from 'next/image'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { saveFile } from '@/features/weekly-results/share'
import { cn } from '@/lib/utils'

import { PROMO_PREVIEW_COPY } from '../copy'
import { PROMO_POSTER_SIZE } from '../image/PromoPosterImage'
import { usePosterImage, type PosterImageState } from './use-poster-image'

/**
 * El marco de la imagen: el hueco con su proporción, la carga, el PNG o el
 * motivo por el que no está. Lo usan la vista previa y la de compartir (D-269).
 */
export function PosterImageFrame({ image, alt }: { image: PosterImageState; alt: string }) {
  return (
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
            <span className="block" role="alert">
              {image.message}
            </span>
          </Notice>
        </div>
      ) : null}
    </div>
  )
}

/**
 * La imagen de la boleta promocional y su descarga (D-268): la vista de ejemplo
 * del Dueño. La imagen se pide una vez (`usePosterImage`) y lo que se descarga es
 * EXACTAMENTE lo que se está viendo. Descargar guarda el archivo en el
 * dispositivo y nada más.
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
  const { image, retry } = usePosterImage(imageUrl)

  return (
    <div className={cn('space-y-3', className)}>
      <PosterImageFrame image={image} alt={alt} />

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
          <Button type="button" variant="outline" size="touch" className="sm:h-11" onClick={retry}>
            <RefreshCwIcon className="size-4" aria-hidden />
            {PROMO_PREVIEW_COPY.retry}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
