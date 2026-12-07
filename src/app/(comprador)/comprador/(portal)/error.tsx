'use client'

import { RetryButton } from '@/components/feedback/RetryButton'
import { BUYER_COPY } from '@/features/buyers/copy'

const C = BUYER_COPY.purchase

/**
 * Un fallo al leer una pantalla del portal del comprador (D-272): se dice qué
 * pasó y cómo seguir DENTRO del portal —con su encabezado y su tema—, en vez de
 * caer en la página de error general, que vive fuera del tema del catálogo. Sin
 * código ni mensaje técnico: lo lee alguien que llegó por WhatsApp (D-196).
 *
 * El botón es `RetryButton`, el de siempre: llama a `retry()`, que vuelve a
 * pedir el segmento al servidor.
 */
export default function BuyerPortalError({
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return (
    <div
      role="alert"
      className="border-border-glass flex flex-col items-center gap-3 rounded-xl border bg-(--ui-buyer-panel-surface) p-6 text-center"
    >
      <h1 className="text-xl font-semibold">{C.errorTitle}</h1>
      <p className="text-muted-foreground text-sm">{C.errorDescription}</p>
      <RetryButton retry={retry} />
    </div>
  )
}
