'use client'

import { ArrowLeftIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'

import { hasInternalHistory } from '@/lib/navigation-history'

/**
 * «← Ventas pendientes»: volver, con el nombre de a dónde (P02.1 §6.1). Hace lo
 * mismo que la flecha de `PageHeader` (D-089): si hay historial interno vuelve
 * atrás —con los filtros y el desplazamiento de antes—; si no, va al destino de
 * repuesto. Con `onClick` vuelve a otra vista de la misma tarea (de compartir a
 * la venta confirmada) sin navegar.
 */
export function TaskBackLink({
  label,
  fallbackHref,
  onClick,
}: {
  label: string
  fallbackHref?: string
  onClick?: () => void
}) {
  const router = useRouter()
  return (
    <button
      type="button"
      onClick={() => {
        if (onClick) return onClick()
        if (hasInternalHistory()) router.back()
        else if (fallbackHref) router.push(fallbackHref)
      }}
      className="text-muted-foreground hover:text-foreground focus-visible:outline-focus-ring -ms-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-[0.8125rem] focus-visible:outline-2 md:min-h-9"
    >
      <ArrowLeftIcon className="size-5" strokeWidth={1.7} aria-hidden />
      {label}
    </button>
  )
}
