'use client'

import { SendIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { ticketLabel } from '@/lib/tickets'

import { removeUnavailableFromCart, submitCart } from '../actions'
import { BUYER_COPY } from '../copy'
import { BUYER_REQUEST_MAX_LINES } from '../rules'

const C = BUYER_COPY.cart

const KEY_PREFIX = 'rifas:solicitud:'

/**
 * El identificador de ESTE intento de envio (BR-Y13). Se genera una vez y se
 * guarda en la pestaña: si la respuesta se pierde, recargar y volver a tocar
 * «Enviar solicitud» manda el MISMO, y la base devuelve la misma solicitud con
 * su mismo plazo en vez de reservar otra vez. Se olvida al confirmarse.
 */
function requestKey(cartId: string): string {
  try {
    const stored = window.sessionStorage.getItem(KEY_PREFIX + cartId)
    if (stored) return stored
    const fresh = crypto.randomUUID()
    window.sessionStorage.setItem(KEY_PREFIX + cartId, fresh)
    return fresh
  } catch {
    return crypto.randomUUID()
  }
}

function forgetRequestKey(cartId: string): void {
  try {
    window.sessionStorage.removeItem(KEY_PREFIX + cartId)
  } catch {
    // Nada que olvidar.
  }
}

/**
 * Enviar el carrito como solicitud (BR-Y12..BR-Y15).
 *
 * Todo o nada: si alguna boleta ya no se puede pedir, la base no crea nada y
 * dice cuales; aqui se ensenan y se ofrece quitarlas para volver a enviar. Nada
 * se cambia por otro numero. Con la solicitud guardada se va a su detalle, que
 * tiene la referencia, el plazo y el boton de WhatsApp.
 */
export function CartSubmitPanel({
  cartId,
  itemCount,
  availableCount,
  reservationMinutes,
  catalogOpen,
  groupCount,
}: {
  cartId: string
  itemCount: number
  availableCount: number
  reservationMinutes: number
  catalogOpen: boolean
  groupCount: 1 | 2
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [unavailable, setUnavailable] = useState<string[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  function send() {
    setError(null)
    setUnavailable(null)
    startTransition(async () => {
      const result = await submitCart({ cartId, requestKey: requestKey(cartId) })
      if ('error' in result) {
        setError(result.error)
        return
      }
      const data = result.data
      if (data.outcome === 'unavailable') {
        // Ningun cambio: el mismo intento puede volver a enviarse tras revisar.
        setUnavailable(
          data.unavailable.map((item) =>
            ticketLabel(
              { dailyNumber: item.dailyNumber, weeklyNumber: item.weeklyNumber },
              groupCount,
            ),
          ),
        )
        router.refresh()
        return
      }
      forgetRequestKey(cartId)
      const params = new URLSearchParams({ enviada: '1' })
      if (data.remainingCount > 0) {
        params.set('carrito', cartId)
        params.set('quedan', String(data.remainingCount))
      }
      // D-272: la compra ya existe y sus boletas están reservadas; lo siguiente es pagar.
      router.push(`/comprador/solicitudes/${data.requestId}/pago?${params.toString()}`)
    })
  }

  function removeUnavailable() {
    startTransition(async () => {
      const result = await removeUnavailableFromCart(cartId)
      if ('error' in result) {
        toast.error(result.error)
        return
      }
      toast.success(C.removedUnavailable(result.data.removed))
      setUnavailable(null)
      router.refresh()
    })
  }

  if (!catalogOpen) {
    return <Notice tone="warning">{C.catalogClosed}</Notice>
  }

  return (
    <div className="space-y-3">
      {unavailable ? (
        <div
          role="alert"
          className="border-status-warning-border bg-status-warning-surface space-y-2 rounded-xl border p-4 text-sm"
        >
          <p className="font-semibold">{C.unavailableTitle}</p>
          <p>{C.unavailableBody}</p>
          <p className="font-mono">{unavailable.join(', ')}</p>
          <Button
            type="button"
            variant="outline"
            size="touch"
            onClick={removeUnavailable}
            disabled={isPending}
          >
            {C.removeUnavailable}
          </Button>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">
          {error}
        </p>
      ) : null}
      {availableCount < itemCount && !unavailable ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>{`${C.unavailable}: ${itemCount - availableCount}`}</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={removeUnavailable}
            disabled={isPending}
          >
            {C.removeUnavailable}
          </Button>
        </div>
      ) : null}
      <p className="text-muted-foreground text-sm">{C.reservationNotice(reservationMinutes)}</p>
      {itemCount > BUYER_REQUEST_MAX_LINES ? (
        <Notice tone="info" density="compact">
          {C.blockNotice(BUYER_REQUEST_MAX_LINES)}
        </Notice>
      ) : null}
      <Button
        type="button"
        size="touch"
        className="w-full gap-2 sm:w-auto"
        onClick={send}
        disabled={isPending || itemCount === 0}
      >
        <SendIcon className="size-4" aria-hidden />
        {isPending ? C.sending : C.send}
      </Button>
    </div>
  )
}
