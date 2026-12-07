'use client'

import { CircleHelpIcon } from 'lucide-react'
import Link from 'next/link'
import { useId, useState } from 'react'

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useCatalogSurfaceClass } from '@/features/catalog/use-catalog-surface'
import { useMediaQuery } from '@/lib/use-media-query'
import { cn } from '@/lib/utils'

import { HELP_COPY } from '../copy'
import {
  HELP_CENTER_PATH,
  getHelp,
  helpForScreen,
  type HelpEntry,
  type HelpId,
  type HelpScreen,
} from '../registry'
import { HelpContent } from './HelpContent'

const BUTTON_CLASS =
  'ui-focus text-muted-foreground hover:text-foreground focus-visible:outline-focus-ring inline-flex min-h-11 items-center gap-1.5 rounded-md px-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2'

const LINK_CLASS =
  'ui-focus text-link focus-visible:outline-focus-ring inline-flex min-h-11 items-center rounded-md text-sm font-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2'

/**
 * Niveles 2 y 4 — ayuda bajo demanda y guías (BR-Y106): abre un panel con UNA
 * ayuda (`id`) o con todas las de una pantalla (`screen`).
 *
 *   * desde 768 px es un panel anclado al botón (Popover); en el teléfono, una
 *     hoja inferior (Sheet). Los dos los da Radix: el foco entra al abrir,
 *     Escape y tocar fuera cierran, y el foco vuelve al botón;
 *   * nunca depende de pasar el cursor;
 *   * con varias ayudas, cada una es un `details`: se abre la que se necesita,
 *     con teclado o con el dedo, y la primera llega abierta.
 *
 * El botón lleva texto visible además del icono, y su nombre accesible dice de
 * qué es: «Ayuda: cómo confirmar la venta». `variant="link"` lo pinta como un
 * enlace de texto, para ir dentro de otra ayuda sin añadir otro icono.
 */
export function HelpButton({
  id,
  screen,
  topic,
  label,
  variant = 'button',
  exclude,
  className,
}: {
  /** Una sola ayuda. */
  id?: HelpId
  /** Todas las consultables de una pantalla. */
  screen?: HelpScreen
  /** De qué es la ayuda, para el nombre accesible. Por omisión, su título. */
  topic?: string
  /** El texto visible. Por omisión, «Ayuda». */
  label?: string
  variant?: 'button' | 'link'
  /** Una ayuda que ya está a la vista y no hace falta repetir en el panel. */
  exclude?: HelpId
  className?: string
}) {
  const desktop = useMediaQuery('(min-width: 768px)')
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const surface = useCatalogSurfaceClass()

  const entries: HelpEntry[] = (id ? [getHelp(id)] : screen ? helpForScreen(screen) : []).filter(
    (entry) => entry.id !== exclude,
  )
  const first = entries[0]
  if (!first) return null

  const single = entries.length === 1
  const title = single ? first.title : HELP_COPY.panelTitle
  const visible = label ?? HELP_COPY.toggle

  const trigger =
    variant === 'link' ? (
      <button type="button" className={cn(LINK_CLASS, className)} data-help-button={id ?? screen}>
        {visible}
      </button>
    ) : (
      <button
        type="button"
        aria-label={HELP_COPY.toggleAria(topic ?? first.title)}
        className={cn(BUTTON_CLASS, className)}
        data-help-button={id ?? screen}
      >
        <CircleHelpIcon className="size-5" strokeWidth={1.7} aria-hidden />
        {visible}
      </button>
    )

  const body = (
    <div className="space-y-3" data-help-panel={id ?? screen}>
      {single ? (
        <HelpContent entry={first} />
      ) : (
        <ul className="divide-border divide-y">
          {entries.map((entry, index) => (
            <li key={entry.id}>
              <details className="group" open={index === 0}>
                <summary className="ui-focus-inset flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 py-1 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                  {entry.title}
                  <span
                    aria-hidden
                    className="text-muted-foreground transition-transform group-open:rotate-90"
                  >
                    ›
                  </span>
                </summary>
                <div className="pb-3">
                  <HelpContent entry={entry} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
      {/* El personal no tiene centro de ayuda: sus ayudas se leen aquí (D-292). */}
      {first.role === 'staff' ? null : (
        <p>
          <Link
            href={HELP_CENTER_PATH[first.role]}
            onClick={() => setOpen(false)}
            className={LINK_CLASS}
          >
            {HELP_COPY.center.link}
          </Link>
        </p>
      )}
    </div>
  )

  if (desktop) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent
          role="dialog"
          aria-labelledby={titleId}
          // El enlace de texto va al principio de su línea: el panel nace ahí.
          align={variant === 'link' ? 'start' : 'end'}
          className={cn('space-y-3', surface)}
        >
          <p id={titleId} className="pe-2 text-lg leading-tight font-bold">
            {title}
          </p>
          {body}
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        side="bottom"
        className={cn(
          'bg-surface-popover max-h-[85svh] gap-3 overflow-y-auto rounded-t-2xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]',
          surface,
        )}
      >
        <div className="space-y-1.5 pe-10">
          <SheetTitle className="text-lg leading-tight font-bold">{title}</SheetTitle>
          <SheetDescription className={single ? 'sr-only' : 'text-[0.8125rem]'}>
            {single ? first.title : HELP_COPY.panelDescription}
          </SheetDescription>
        </div>
        {body}
      </SheetContent>
    </Sheet>
  )
}
