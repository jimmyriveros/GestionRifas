import { cn } from '@/lib/utils'

/**
 * El contador de una opción del menú (D-275, BR-Y69): cuántas cosas esperan una
 * acción de quien mira. Con cero no se pinta: una insignia que dice «0» es
 * ruido, y una que se queda encendida sin motivo deja de mirarse.
 *
 * El número se ve; QUÉ cuenta se oye: `label` viaja en un `sr-only` —«3 por
 * atender»—, porque «Ventas pendientes 3» a secas no dice nada a quien escucha
 * la pantalla (CLAUDE.md §27: nunca solo el color, tampoco solo la cifra).
 */
export function NavBadge({
  count,
  label,
  className,
}: {
  count: number | undefined
  /** `null`: insignia solo visual; quien la usa dice el recuento en otro sitio del enlace. */
  label?: string | null
  className?: string
}) {
  if (!count || count <= 0) return null
  return (
    <span
      data-slot="nav-badge"
      className={cn(
        'bg-primary text-primary-foreground inline-flex min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] leading-5 font-semibold tabular-nums',
        className,
      )}
    >
      <span aria-hidden>{count > 99 ? '99+' : count}</span>
      {label === null ? null : <span className="sr-only">{label ?? count}</span>}
    </span>
  )
}
