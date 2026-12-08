'use client'

import { useId, type ReactNode } from 'react'

import { HelpToggle } from '@/features/help/components/HelpToggle'
import type { HelpId } from '@/features/help/registry'

/**
 * Task Layout (P02.1, D-277): la estructura de una pantalla orientada a UNA
 * tarea —confirmar una venta, registrar un abono—. El trabajo va en la columna
 * principal y el resumen financiero, con la acción principal, en una columna
 * lateral que acompaña el desplazamiento.
 *
 * EL ANCHO SE DECIDE CON EL ESPACIO REAL, NO CON LA VENTANA (V2.2, D-279). Es
 * una consulta de CONTENEDOR: cuenta el menú lateral abierto o cerrado, el
 * relleno de la página y la barra de desplazamiento. Medidas de
 * `designs/Rifas_Experience_V2_2`, traducidas al ancho del contenido:
 *
 *   · menos de 784 px: una columna, con el resumen DEBAJO de las boletas
 *     (teléfono y tablet vertical);
 *   · de 784 a 979 px: resumen de 300 px (tablet horizontal);
 *   · desde 980 px: `clamp(320px, 30 %, 400px)` —unos 326 px en un PC de
 *     1.360 y 390 en uno de 1.600—, sin pasar nunca de 400.
 *
 * 16 px entre columnas hasta 832 px de contenido y 28 después.
 */
export function TaskLayout({ main, aside }: { main: ReactNode; aside: ReactNode }) {
  return (
    <div className="@container/task-layout">
      <div
        className="flex flex-col gap-[1.125rem] @min-[49rem]/task-layout:grid @min-[49rem]/task-layout:grid-cols-[minmax(0,1fr)_18.75rem] @min-[49rem]/task-layout:items-start @min-[49rem]/task-layout:gap-4 @min-[52rem]/task-layout:gap-7 @min-[61.25rem]/task-layout:grid-cols-[minmax(0,1fr)_clamp(20rem,30%,25rem)]"
        data-task-layout
      >
        <div className="min-w-0">{main}</div>
        <div className="min-w-0 @min-[49rem]/task-layout:sticky @min-[49rem]/task-layout:top-[calc(var(--app-header-height)+1rem)]">
          {aside}
        </div>
      </div>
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
  helpId,
  help,
  helpTopic,
  children,
}: {
  title: string
  caption?: ReactNode
  /** La ayuda del registro del Help Engine (D-282). Es la forma preferida. */
  helpId?: HelpId
  /** Un contenido suelto, para una ayuda que todavía no está en el registro. */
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
          className="type-section-title text-lg font-bold tracking-[-0.025rem] min-[768px]:text-[1.1875rem]"
        >
          {title}
        </h2>
        {helpId || help ? (
          <HelpToggle id={helpId} topic={helpTopic ?? title}>
            {help}
          </HelpToggle>
        ) : null}
      </div>
      {caption ? (
        <p className="type-body text-muted-foreground text-[0.8125rem]">{caption}</p>
      ) : null}
      {children}
    </section>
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
 *
 * Con el texto agrandado (I-247, D-301 punto 16) una palabra del título que no cabe
 * junto a la flecha se parte (`wrap-break-word`) en vez de salirse de la pantalla;
 * al 100 % ninguna lo necesita.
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
        <div className="type-task-title -ms-3 flex h-[1.2em] shrink-0 items-center text-[1.375rem] min-[361px]:text-[1.5625rem] md:text-[1.75rem]">
          {back}
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="type-task-title text-[1.375rem] leading-[1.2] font-bold tracking-[-0.05625rem] wrap-break-word min-[361px]:text-[1.5625rem] md:text-[1.75rem]">
            {title}
          </h1>
          {description ? (
            <p className="type-body text-muted-foreground mt-[3px] text-[0.8125rem]">
              {description}
            </p>
          ) : null}
        </div>
        {badge ? <div className="shrink-0">{badge}</div> : null}
      </div>
    </div>
  )
}
