'use client'

import { XIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

import { removeCartItems } from '../actions'
import { BUYER_COPY } from '../copy'

/** Quitar una boleta del carrito. No hay reserva que terminar: añadir no reservo nada. */
export function CartItemRemoveButton({ itemId, label }: { itemId: string; label: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <Button
      type="button"
      variant="ghost"
      size="touch"
      className="gap-1.5"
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
    </Button>
  )
}
