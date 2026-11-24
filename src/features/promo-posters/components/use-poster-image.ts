'use client'

import { useEffect, useState } from 'react'

import { PROMO_PREVIEW_COPY } from '../copy'

export type PosterImageState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ready'; url: string; blob: Blob }
  | { kind: 'failed'; message: string }

/**
 * Pide el PNG de la boleta promocional UNA vez por dirección e intento, y lo
 * guarda en memoria (D-268, D-269). La vista previa, la descarga y el compartir
 * usan ESE mismo archivo, así que lo que se envía es exactamente lo que se vio,
 * y no una segunda petición que pudiera traer otra versión o otras boletas.
 *
 * `retry` vuelve a pedir SOLO la imagen: nunca repite la operación que se acaba
 * de guardar. Cada intento vuelve a leer la base, así que una boleta liberada,
 * anulada o que cambió de cliente ya no sale.
 *
 * Un rechazo con su motivo —sin boletas, sin versión en uso— trae la frase de la
 * ruta; un fallo de red o de composición, la de siempre. Nunca hay una imagen de
 * respaldo. Con `imageUrl` nulo no se pide nada.
 */
export function usePosterImage(imageUrl: string | null): {
  image: PosterImageState
  retry: () => void
} {
  const [attempt, setAttempt] = useState(0)
  const [image, setImage] = useState<PosterImageState>(
    imageUrl === null ? { kind: 'idle' } : { kind: 'loading' },
  )
  const [requested, setRequested] = useState({ imageUrl, attempt })

  // Cambiar de dirección o reintentar vuelve a «cargando» durante el render, no
  // en el efecto: así no se pinta un instante la imagen anterior con el texto nuevo.
  if (requested.imageUrl !== imageUrl || requested.attempt !== attempt) {
    setRequested({ imageUrl, attempt })
    setImage(imageUrl === null ? { kind: 'idle' } : { kind: 'loading' })
  }

  useEffect(() => {
    if (imageUrl === null) return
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
        setImage({ kind: 'ready', url: objectUrl, blob })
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

  return { image, retry: () => setAttempt((current) => current + 1) }
}
