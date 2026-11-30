'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'

import {
  registerHistoryTraversal,
  registerRouteChange,
  registerUrl,
} from '@/lib/navigation-history'

/**
 * Monta una sola vez, en el layout raiz, y registra cada cambio de ruta
 * DENTRO de esta pestana (sin contar la primera). `BackButton` lo consulta
 * para decidir si el historial real es de fiar (D-089). No pinta nada.
 *
 * Desde V2-P-16 (D-278) apunta también la dirección completa, con sus
 * parámetros, para que la flecha contextual sepa a dónde lleva «atrás». El
 * recuento de rutas no cambia: sigue contando solo cambios de ruta.
 *
 * Lee los parámetros, así que el layout lo envuelve en `Suspense`.
 */
export function NavigationHistoryTracker() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const previous = useRef<string | null>(null)
  const search = searchParams.toString()

  useEffect(() => {
    const onPopState = () => registerHistoryTraversal()
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (previous.current !== null && previous.current !== pathname) {
      registerRouteChange()
    }
    previous.current = pathname
  }, [pathname])

  useEffect(() => {
    registerUrl(search ? `${pathname}?${search}` : pathname)
  }, [pathname, search])

  return null
}
