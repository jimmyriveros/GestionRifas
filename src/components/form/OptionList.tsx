import type { ReactNode } from 'react'

import { CheckIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

/**
 * Lista de opciones elegibles de un vistazo: los clientes al asignar una boleta
 * y al registrar un abono.
 *
 * Existe para tener los estados en un solo sitio. Escritos sueltos en cada
 * pantalla se contradecian: `hover:bg-accent` junto a `bg-primary` deja el fondo
 * claro del hover con el texto claro de la seleccion, y el nombre del cliente
 * desaparecia justo al pasar el dedo por encima (I-033).
 *
 * La regla que lo evita: los estados son EXCLUYENTES, nunca acumulables. Asi
 * ninguna combinacion puede mezclar el fondo de uno con el texto del otro, y no
 * depende de que gane una regla por especificidad o por orden.
 *
 * LO ELEGIDO MANDA SOBRE EL CURSOR (D-174). Una opcion SIN elegir trae su
 * hover, porque tocarla hace algo: la elige. Una opcion YA elegida **no lo
 * lleva**, y es deliberado: volver a tocarla no hace nada —los dos usos de esta
 * lista llaman a `onSelect` con el id que ya estaba elegido, y eso no cambia
 * ningun estado—, asi que un cambio de color al pasar por encima anunciaria una
 * accion que no existe.
 *
 * Es la misma regla de `NavLinks` y de la seleccion de `TicketCardList`: en las
 * tres, el estado persistente gana y el hover no se pinta encima. Si algun dia
 * una opcion elegida gana una accion propia —quitarla de la seleccion, por
 * ejemplo—, entonces si hara falta un tratamiento de «elegida + cursor», y
 * habra que elegirle un rol; hoy no lo hay porque no hay accion que anunciar.
 *
 * La eleccion no se marca solo con color (CLAUDE.md 27): lleva ademas un visto
 * y `aria-selected`. El hueco del visto se reserva siempre, para que elegir una
 * opcion no desplace el texto de las demas.
 */

type OptionListProps = {
  /** Que se esta eligiendo, para los lectores de pantalla. Ej.: «Clientes». */
  label: string
  /**
   * La lista se esta actualizando. Lo que se ve sigue siendo valido —por eso no
   * se vacia— pero puede estar a punto de cambiar, y `aria-busy` es la forma de
   * decirlo sin interrumpir a quien usa un lector de pantalla.
   */
  busy?: boolean
  className?: string
  children: ReactNode
}

export function OptionList({ label, busy = false, className, children }: OptionListProps) {
  return (
    <ul
      role="listbox"
      aria-label={label}
      aria-busy={busy}
      className={cn(
        'divide-y rounded-md border transition-opacity',
        // Atenuar es suficiente para que se note la actualizacion sin ocultar
        // nada ni mover la lista de sitio.
        busy && 'opacity-60',
        className,
      )}
    >
      {children}
    </ul>
  )
}

type OptionListItemProps = {
  /** Linea principal: el nombre. */
  title: ReactNode
  /** Linea secundaria: alias, telefono, boletas. */
  description?: ReactNode
  /** Dato alineado a la derecha, como el saldo pendiente. */
  trailing?: ReactNode
  /**
   * Marca la opcion como elegida. Omitirlo describe una lista que solo lleva a
   * otra pantalla: no hay eleccion que mostrar y no se reserva hueco de visto.
   */
  selected?: boolean
  disabled?: boolean
  onSelect: () => void
}

export function OptionListItem({
  title,
  description,
  trailing,
  selected,
  disabled = false,
  onSelect,
}: OptionListItemProps) {
  const selectable = selected !== undefined
  const isSelected = selected === true

  return (
    <li>
      <button
        type="button"
        role="option"
        aria-selected={isSelected}
        onClick={onSelect}
        disabled={disabled}
        className={cn(
          // Alto comodo para el pulgar y sin saltos: entre estados solo cambia
          // el fondo, nunca el borde ni el tamano.
          'text-body-small flex w-full items-center gap-3 px-3 py-3 text-left transition-colors',
          // `outline-solid` (I-245, B05.6, D-301): con `outline-none` el estilo quedaba en
          // `none` y el contorno no se veía. `ui-focus-inset`: con el motor, el de la
          // identidad, por dentro, como la fila de una tabla.
          'ui-focus-inset focus-visible:outline-ring outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid',
          'disabled:pointer-events-none disabled:opacity-60',
          isSelected
            ? 'bg-selection-surface text-text-brand'
            : 'hover:bg-accent hover:text-accent-foreground',
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{title}</span>
          {description ? (
            <span className={cn('text-caption-regular block', 'text-muted-foreground')}>
              {description}
            </span>
          ) : null}
        </span>

        {trailing ? (
          <span className="text-body-small shrink-0 tabular-nums">{trailing}</span>
        ) : null}

        {selectable ? (
          <CheckIcon
            className={cn('size-4 shrink-0', isSelected ? 'opacity-100' : 'opacity-0')}
            aria-hidden
          />
        ) : null}
      </button>
    </li>
  )
}
