'use client'

import { ArrowRightIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'

import { removeUnavailableFromCart, submitCart } from '../actions'
import { BUYER_COPY } from '../copy'

const K = BUYER_COPY.checkout
const C = BUYER_COPY.cart

const KEY_PREFIX = 'rifas:solicitud:'

/**
 * El identificador de ESTE intento de reserva (BR-Y13). Se genera una vez y se
 * guarda en la pestaña: si la respuesta se pierde, recargar y volver a pulsar
 * «Continuar al pago» manda el MISMO, y la base devuelve la misma compra con su
 * mismo plazo en vez de reservar otra vez. Se olvida al confirmarse.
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

/** El ingreso dentro del checkout, con el aviso de sesión vencida y la vuelta a la selección. */
function loginPath(returnPath: string): string {
  return `/comprador/ingresar?next=${encodeURIComponent(returnPath)}&motivo=sesion`
}

/**
 * Si este navegador ya no tiene sesión: la selección es una pantalla protegida,
 * y sin sesión el proxy responde con una redirección (D-263). `redirect: 'manual'`
 * la deja a la vista sin seguirla. Un fallo de red responde `false`: no se
 * confunde con una sesión vencida.
 */
async function sessionLost(path: string): Promise<boolean> {
  try {
    const response = await fetch(path, {
      method: 'HEAD',
      redirect: 'manual',
      cache: 'no-store',
      credentials: 'same-origin',
    })
    return response.type === 'opaqueredirect'
  } catch {
    return false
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
 * «Continuar al pago» (BR-Y12..BR-Y15; en el Checkout Layout desde D-279): la
 * ÚNICA acción que reserva. Lo hace la base, todo el bloque o nada, con
 * `buyer_submit_cart`: la sesión, el vendedor, la rifa, cada boleta y los
 * límites se comprueban allí.
 *
 * - Doble toque: el segundo no hace nada mientras el primero trabaja, y los dos
 *   llevan la misma clave.
 * - Una boleta ya no está disponible: no se crea nada. En Selección se dice
 *   junto a cada una; desde «Tu cuenta» se vuelve a Selección para verlo.
 * - El precio cambió: no se reserva; la pantalla se vuelve a leer con el total
 *   nuevo y hace falta pulsar otra vez (D-279).
 * - La sesión terminó: a iniciarla otra vez, con la vuelta a esta selección,
 *   que sigue guardada en la cuenta.
 */
export function CheckoutPayButton({
  cartId,
  itemCount,
  availableCount,
  catalogOpen,
  ticketPrice,
  returnPath,
  selectionHref,
}: {
  cartId: string
  itemCount: number
  availableCount: number
  catalogOpen: boolean
  /** El precio de cada boleta que se ve en el resumen. */
  ticketPrice: number
  /** A dónde volver tras iniciar sesión otra vez. */
  returnPath: string
  /** Desde «Tu cuenta»: a dónde ir si una boleta dejó de estar disponible. */
  selectionHref?: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isRemoving, startRemoving] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [priceChanged, setPriceChanged] = useState(false)
  const busy = useRef(false)
  const conflicts = itemCount - availableCount

  function reserve() {
    if (busy.current) return
    busy.current = true
    setError(null)
    setPriceChanged(false)
    startTransition(async () => {
      try {
        const result = await submitCart({
          cartId,
          requestKey: requestKey(cartId),
          expectedPrice: ticketPrice,
        })
        if ('error' in result) {
          if (result.error === BUYER_COPY.errors.session) {
            router.push(loginPath(returnPath))
            return
          }
          setError(result.error)
          return
        }
        const data = result.data
        if (data.outcome === 'price_changed') {
          // Nada reservado: el mismo intento puede volver a enviarse tras revisar.
          setPriceChanged(true)
          router.refresh()
          return
        }
        if (data.outcome === 'unavailable') {
          if (selectionHref) router.replace(selectionHref)
          else router.refresh()
          return
        }
        forgetRequestKey(cartId)
        const params = new URLSearchParams({ enviada: '1' })
        if (data.remainingCount > 0) {
          params.set('carrito', cartId)
          params.set('quedan', String(data.remainingCount))
        }
        router.push(`/comprador/solicitudes/${data.requestId}/pago?${params.toString()}`)
      } catch {
        // SIN SESIÓN, LA ACCIÓN NI SIQUIERA LLEGA (D-279, I-231): el proxy responde
        // a la petición con la redirección al ingreso y la acción falla aquí. Se
        // comprueba con una petición que no sigue redirecciones; si la sesión se
        // perdió, a «Tu cuenta» del checkout con el aviso, de vuelta a esta
        // selección. Si no, es la red: la misma clave no reserva dos veces.
        if (await sessionLost(returnPath)) {
          router.push(loginPath(returnPath))
          return
        }
        setError(BUYER_COPY.errors.generic)
      } finally {
        busy.current = false
      }
    })
  }

  function removeUnavailable() {
    startRemoving(async () => {
      const result = await removeUnavailableFromCart(cartId)
      if ('error' in result) {
        toast.error(result.error)
        return
      }
      toast.success(C.removedUnavailable(result.data.removed))
      router.refresh()
    })
  }

  if (!catalogOpen) {
    return (
      <Notice tone="warning" density="compact">
        {K.summary.closed}
      </Notice>
    )
  }

  const blocked = !selectionHref && conflicts > 0
  return (
    <div className="space-y-2" data-checkout-pay>
      {priceChanged ? (
        <Notice tone="warning" density="compact">
          {K.summary.priceChanged}
        </Notice>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="bg-status-error-surface text-status-error-text border-status-error-border rounded-lg border px-3 py-2 text-[0.8125rem]"
        >
          {error}
        </p>
      ) : null}
      <Button
        type="button"
        className="h-11 w-full gap-2 font-semibold"
        onClick={reserve}
        disabled={isPending || isRemoving || itemCount === 0 || blocked}
        aria-describedby={blocked ? 'checkout-bloqueo' : undefined}
      >
        {isPending ? K.summary.reserving : K.summary.continueToPay}
        {isPending ? null : <ArrowRightIcon className="size-4" aria-hidden />}
      </Button>
      {blocked ? (
        <div id="checkout-bloqueo" className="space-y-1">
          <p className="text-status-error-text text-[0.8125rem]">
            {K.selection.conflict(conflicts)}
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full text-xs font-semibold"
            onClick={removeUnavailable}
            disabled={isRemoving || isPending}
          >
            {K.selection.removeUnavailable}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
