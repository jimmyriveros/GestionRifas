'use client'

import { CircleHelpIcon, InfoIcon } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { Notice } from '@/components/feedback/Notice'
import { cn } from '@/lib/utils'

import { EDITOR_COPY } from './copy'

/**
 * Task Layout (P02.1, D-277): la estructura de una pantalla orientada a UNA
 * tarea —confirmar una venta, registrar un abono—. El trabajo va en la columna
 * principal y el resumen financiero, con la acción principal, en una columna
 * lateral que acompaña el desplazamiento.
 *
 * Medidas del prototipo P02.1: columna lateral de 310 px con 28 px de
 * separación desde 951 px; 260 px y 16 px entre 768 y 950; una sola columna en
 * el teléfono, con el resumen DEBAJO de las boletas.
 */
export function TaskLayout({ main, aside }: { main: ReactNode; aside: ReactNode }) {
  return (
    <div className="flex flex-col gap-[1.125rem] min-[951px]:grid-cols-[minmax(0,1fr)_19.375rem] min-[951px]:gap-7 md:grid md:grid-cols-[minmax(0,1fr)_16.25rem] md:items-start md:gap-4">
      <div className="min-w-0">{main}</div>
      <div className="min-w-0 md:sticky md:top-[calc(var(--app-header-height)+1rem)]">{aside}</div>
    </div>
  )
}

/**
 * El título de la sección de trabajo, con su ayuda AL LADO y una frase breve
 * debajo (P02.1 §6.2, §13). La ayuda se abre en el sitio, no en una tarjeta al
 * final del formulario, y no depende de pasar el cursor.
 */
export function TaskSection({
  title,
  caption,
  help,
  helpTopic,
  children,
}: {
  title: string
  caption?: ReactNode
  /** El contenido de la ayuda. Sin él, no hay botón de ayuda. */
  help?: ReactNode
  helpTopic?: string
  children: ReactNode
}) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId}>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-1.5">
        <h2
          id={headingId}
          className="text-lg font-bold tracking-[-0.025rem] min-[768px]:text-[1.1875rem]"
        >
          {title}
        </h2>
        {help ? (
          <ContextualHelpToggle topic={helpTopic ?? title}>{help}</ContextualHelpToggle>
        ) : null}
      </div>
      {caption ? <p className="text-muted-foreground text-[0.8125rem]">{caption}</p> : null}
      {children}
    </section>
  )
}

/**
 * Contextual Help (P02.1 §13): «Ayuda» junto a lo que explica, que se abre y se
 * cierra en el sitio. Es la base sobre la que P03 montará el Help Engine: el
 * contenido llega desde fuera y el botón solo decide si se ve.
 */
function ContextualHelpToggle({ topic, children }: { topic: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={EDITOR_COPY.help.toggleAria(topic)}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'text-muted-foreground hover:text-foreground focus-visible:outline-focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-md px-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2',
        )}
      >
        <CircleHelpIcon className="size-5" strokeWidth={1.7} aria-hidden />
        {EDITOR_COPY.help.toggle}
      </button>
      <div id={panelId} hidden={!open} className="my-1.5 basis-full">
        {open ? (
          <Notice tone="info" density="compact" icon={<InfoIcon />}>
            {children}
          </Notice>
        ) : null}
      </div>
    </>
  )
}

/**
 * La cabecera de una pantalla de tarea (P02.1 §6.1): la flecha de volver JUNTO
 * al título (BR-X09, V2-P-16), el título de la tarea (28 px; 25 en el teléfono)
 * con una frase breve, y el estado a la derecha. Sin tarjetas: el contenido
 * empieza justo debajo.
 *
 * LA FLECHA SE ALINEA CON LA PRIMERA LÍNEA DEL TÍTULO, como en `PageHeader`
 * (D-126). Su envoltorio tiene el alto de esa línea —`1.2em` con el mismo
 * tamaño de letra que el `h1`— y centra el botón de 44 px, que sobresale por
 * arriba y por abajo sin mover nada: la caja pulsable sigue midiendo 44 × 44
 * (D-085). `-ms-3` devuelve los 12 px que el icono de 20 px se pinta por dentro
 * del botón, así que la flecha queda a plomo con el contenido de abajo, y
 * `gap-1` deja 16 px entre su punta y la primera letra.
 */
export function TaskHeader({
  back,
  title,
  description,
  badge,
}: {
  /** `TaskBackButton`: no se pinta otro enlace de volver encima. */
  back?: ReactNode
  title: string
  description?: string
  badge?: ReactNode
}) {
  return (
    <div className="mb-4 flex items-start gap-1 md:mb-[1.125rem]" data-task-header>
      {back ? (
        <div className="-ms-3 flex h-[1.2em] shrink-0 items-center text-[1.375rem] min-[361px]:text-[1.5625rem] md:text-[1.75rem]">
          {back}
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[1.375rem] leading-[1.2] font-bold tracking-[-0.05625rem] min-[361px]:text-[1.5625rem] md:text-[1.75rem]">
            {title}
          </h1>
          {description ? (
            <p className="text-muted-foreground mt-[3px] text-[0.8125rem]">{description}</p>
          ) : null}
        </div>
        {badge ? <div className="shrink-0">{badge}</div> : null}
      </div>
    </div>
  )
}
