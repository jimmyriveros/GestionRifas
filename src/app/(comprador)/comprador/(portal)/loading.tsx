import { Skeleton } from '@/components/ui/skeleton'
import { BUYER_COPY } from '@/features/buyers/copy'

/**
 * Mientras llega una pantalla del portal del comprador (D-272): la forma de lo
 * que viene, dentro del mismo tema, y un texto que dice qué pasa para quien
 * escucha la pantalla (D-155). El encabezado no se mueve: es del layout.
 */
export default function BuyerPortalLoading() {
  return (
    <div aria-busy="true" className="space-y-6">
      <p className="sr-only" role="status">
        {BUYER_COPY.purchase.loading}
      </p>
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-20 rounded-xl" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
      </div>
    </div>
  )
}
