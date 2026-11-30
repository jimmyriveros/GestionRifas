'use client'

import { ArrowLeftIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { hasInternalHistory, previousEntryIs } from '@/lib/navigation-history'
import { cn } from '@/lib/utils'

/**
 * Flecha de volver de las pantallas de detalle (D-089).
 *
 * Prefiere el historial real de la sesion -asi se conservan busqueda,
 * filtros, pagina y scroll de la lista de origen sin ningun codigo extra,
 * porque en este proyecto esos datos ya viven en la URL (§6.b de HANDOFF)-.
 * Cuando no hay una pantalla anterior real (URL directa, pestana nueva,
 * enlace externo) usa `fallbackHref` en su lugar. Nunca saca de la
 * aplicacion ni queda sin reaccionar.
 *
 * `mode="context"` (V2-P-16, D-278) es para una TAREA que conoce su destino
 * —«Ventas pendientes», la boleta de la que salió el abono—: vuelve atrás en
 * el historial SOLO si la pantalla anterior es ese destino (y así conserva sus
 * filtros); si no lo es o no se sabe, va al destino, sustituyendo la entrada
 * de la tarea para que la flecha del destino no devuelva a ella.
 *
 * `onNavigate` recibe la navegación ya decidida y elige cuándo hacerla: la
 * tarea la usa para preguntar antes de perder lo escrito.
 *
 * Visualmente es un boton de icono discreto (20 px); la diana se agranda a
 * 44 px con el propio tamano del boton, igual que la casilla de seleccion
 * (`SelectionCheckbox`, D-085).
 *
 * NO decide su propia colocacion. Quien lo pinta sabe junto a que texto va y
 * pasa el ajuste por `className`. En el encabezado de pantalla el ajuste vive
 * en `PageHeaderBack` (D-126, D-150); la flecha compacta de la cabecera fija
 * pasa el suyo directo.
 */
export function BackButton({
  fallbackHref,
  label = 'Volver',
  className,
  mode = 'history',
  onNavigate,
}: {
  fallbackHref: string
  label?: string
  className?: string
  mode?: 'history' | 'context'
  onNavigate?: (go: () => void) => void
}) {
  const router = useRouter()

  const go = () => {
    if (mode === 'context') {
      if (previousEntryIs(fallbackHref)) router.back()
      else router.replace(fallbackHref)
      return
    }
    if (hasInternalHistory()) router.back()
    else router.push(fallbackHref)
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn('size-11 shrink-0', className)}
      aria-label={label}
      title={label}
      onClick={() => (onNavigate ? onNavigate(go) : go())}
    >
      <ArrowLeftIcon className="size-5" aria-hidden />
    </Button>
  )
}
