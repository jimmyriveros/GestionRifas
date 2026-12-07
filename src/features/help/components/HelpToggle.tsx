'use client'

import { CircleHelpIcon, InfoIcon } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { Notice } from '@/components/feedback/Notice'
import { cn } from '@/lib/utils'

import { HELP_COPY } from '../copy'
import { getHelp, helpForScreen, type HelpId } from '../registry'
import { HelpButton } from './HelpButton'
import { HelpContent } from './HelpContent'

/**
 * Nivel 2, en el sitio — el patrón «Contextual Help» aprobado en P02.1 (§13):
 * «Ayuda» junto al título de una sección, que se abre y se cierra DEBAJO, sin
 * tapar nada y sin depender del cursor. Vivía dentro de `TaskLayout`; desde
 * D-282 es una pieza del Help Engine y su contenido sale del registro.
 *
 *   * con `id`, pinta esa ayuda del registro y, si la pantalla tiene más,
 *     ofrece al final «Ver más ayuda de esta pantalla» —un enlace de texto, no
 *     otro icono—;
 *   * con `children`, sigue aceptando un contenido suelto, como antes.
 *
 * Va dentro de un contenedor `flex flex-wrap`: el panel ocupa la fila entera
 * (`basis-full`).
 */
export function HelpToggle({
  id,
  topic,
  children,
}: {
  id?: HelpId
  /** De qué es la ayuda, para el nombre accesible del botón. */
  topic?: string
  children?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const entry = id ? getHelp(id) : null
  if (!entry && !children) return null

  const more = entry ? helpForScreen(entry.screen).length > 1 : false

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={HELP_COPY.toggleAria(topic ?? entry?.title ?? '')}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'ui-focus text-muted-foreground hover:text-foreground focus-visible:outline-focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-md px-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2',
        )}
        data-help-toggle={id}
      >
        <CircleHelpIcon className="size-5" strokeWidth={1.7} aria-hidden />
        {HELP_COPY.toggle}
      </button>
      <div id={panelId} hidden={!open} className="my-1.5 basis-full">
        {open ? (
          <Notice tone="info" density="compact" icon={<InfoIcon />}>
            {entry ? (
              <div className="space-y-1">
                <HelpContent entry={entry} />
                {more ? (
                  <HelpButton
                    screen={entry.screen}
                    variant="link"
                    label={HELP_COPY.more}
                    exclude={id}
                  />
                ) : null}
              </div>
            ) : (
              children
            )}
          </Notice>
        ) : null}
      </div>
    </>
  )
}
