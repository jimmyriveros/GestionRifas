'use client'

import { MessageCircleIcon } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { initials } from '@/lib/initials'

export { initials }

/**
 * Customer Context (P02.1 §6.1, D-277): el cliente UNA sola vez, arriba de la
 * tarea. Su nombre, si ya es cliente o se agregará al confirmar, y la rifa; el
 * contacto —teléfono, correo, WhatsApp— se abre en el sitio, sin una segunda
 * tarjeta lateral que repita los mismos datos.
 *
 * Solo presenta: quién es el cliente lo decide la pantalla (y, al guardar, la
 * base). `extra` es para lo que la pantalla necesite justo debajo, como elegir
 * entre varios clientes vinculados.
 */
export function CustomerContext({
  name,
  caption,
  contact,
  contactLabel,
  extra,
  meta,
  bare = false,
}: {
  name: string
  /** «Cliente existente · Rifa Navidad 2026». */
  caption: string
  /** El contacto que se abre con el botón; sin él no hay botón. */
  contact?: ReactNode
  contactLabel?: string
  extra?: ReactNode
  /** Una línea más bajo el nombre: «3 boletas · Compra del 30 nov 2026, 9:45 a. m.» (D-279). */
  meta?: ReactNode
  /**
   * Dentro del encabezado de una compra (D-279), que ya pone su línea y su aire:
   * sin borde ni márgenes propios.
   */
  bare?: boolean
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  return (
    <div
      className={bare ? undefined : 'mb-[1.125rem] border-b pb-[1.125rem] md:mb-6'}
      data-customer-context
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="bg-surface-muted grid size-9 shrink-0 place-items-center rounded-full font-bold"
        >
          {initials(name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold break-words">{name}</p>
          <p className="text-muted-foreground text-[0.8125rem] break-words">{caption}</p>
        </div>
        {contact ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={contactLabel}
            onClick={() => setOpen((value) => !value)}
            className="text-muted-foreground hover:bg-surface-muted focus-visible:outline-focus-ring grid size-11 shrink-0 place-items-center rounded-lg focus-visible:outline-2"
          >
            <MessageCircleIcon className="size-5" strokeWidth={1.7} aria-hidden />
          </button>
        ) : null}
      </div>
      {meta ? <p className="text-muted-foreground mt-2 text-[0.8125rem]">{meta}</p> : null}
      {contact ? (
        <div id={panelId} hidden={!open} className="mt-3">
          {open ? contact : null}
        </div>
      ) : null}
      {extra ? <div className="mt-3">{extra}</div> : null}
    </div>
  )
}
