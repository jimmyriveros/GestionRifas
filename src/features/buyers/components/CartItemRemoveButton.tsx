'use client'

import { XIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { toast } from 'sonner'

import { removeCartItems } from '../actions'
import { CHECKOUT_REMOVE_CLASSES } from '../checkout/CheckoutSelection'
import { BUYER_COPY } from '../copy'

/**
 * Quitar una boleta de la selección guardada en la cuenta. No hay reserva que
 * terminar: añadir no reservó nada. Es el mismo botón que el de la selección
 * del navegador (D-279).
 */
export function CartItemRemoveButton({ itemId, label }: { itemId: string; label: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <button
      type="button"
      className={CHECKOUT_REMOVE_CLASSES}
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const result = await removeCartItems([itemId])
          if ('error' in result) {
            toast.error(result.error)
            return
          }
          router.refresh()
        })
      }
    >
      <XIcon className="size-4" aria-hidden />
      <span>{BUYER_COPY.cart.remove}</span>
      <span className="sr-only">{` la boleta ${label}`}</span>
    </button>
  )
}
