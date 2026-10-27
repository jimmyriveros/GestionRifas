'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { toast } from 'sonner'

import { safeNextPath } from '@/features/auth/safe-next-path'

import { mergeLocalCart } from '../actions'
import { BUYER_COPY } from '../copy'
import {
  allLocalCartItems,
  clearAllLocalCarts,
  subscribeLocalCart,
  takeReturnPath,
} from '../local-cart'
import { BUYER_CART_MERGE_MAX_ITEMS } from '../rules'

const C = BUYER_COPY.cart

/**
 * Pasa a la cuenta lo que se eligio sin sesion en este navegador (BR-Y08), en
 * tandas de 500, y despues lo borra de aqui. Dice que paso: cuantas se
 * guardaron y cuantas ya no estaban disponibles. Si falla, NO borra nada: lo
 * elegido sigue en el telefono para el siguiente intento.
 *
 * `afterwards`: a donde ir al terminar. `'return'` usa la ruta que se guardo al
 * empezar el registro o el ingreso (la bienvenida); una ruta, esa; nada, se
 * queda y refresca la pantalla.
 */
export function LocalCartSync({
  afterwards,
  fallback = '/comprador/carritos',
}: {
  afterwards?: 'return' | string
  fallback?: string
}) {
  const router = useRouter()
  const started = useRef(false)
  const [failed, setFailed] = useState(false)
  // Mientras quede algo en el navegador, se esta guardando: la lista se vacia
  // al terminar. Leido del almacen, no de un estado que haya que encender.
  const pending = useSyncExternalStore(
    subscribeLocalCart,
    () => allLocalCartItems().length > 0,
    () => false,
  )

  useEffect(() => {
    if (started.current) return
    started.current = true

    const items = allLocalCartItems()
    const destination =
      afterwards === 'return' ? (safeNextPath(takeReturnPath()) ?? fallback) : (afterwards ?? null)

    if (items.length === 0) {
      if (destination) router.replace(destination)
      return
    }

    void (async () => {
      let saved = 0
      let skipped = 0
      for (let index = 0; index < items.length; index += BUYER_CART_MERGE_MAX_ITEMS) {
        const result = await mergeLocalCart(items.slice(index, index + BUYER_CART_MERGE_MAX_ITEMS))
        if ('error' in result) {
          toast.error(C.syncFailed)
          setFailed(true)
          return
        }
        for (const outcome of result.data.outcomes) {
          if (outcome === 'added' || outcome === 'already') saved += 1
          else skipped += 1
        }
      }
      clearAllLocalCarts()
      if (saved > 0) toast.success(C.synced(saved))
      if (skipped > 0) toast.warning(C.syncSkipped(skipped))
      if (destination) router.replace(destination)
      else router.refresh()
    })()
  }, [afterwards, fallback, router])

  if (!pending || failed) return null
  return (
    <p role="status" className="text-muted-foreground text-sm">
      {C.syncing}
    </p>
  )
}
