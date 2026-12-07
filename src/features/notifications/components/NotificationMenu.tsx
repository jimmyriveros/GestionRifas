'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCatalogSurfaceClass } from '@/features/catalog/use-catalog-surface'
import { formatDateTimeEs } from '@/lib/dates'
import type { ActionResult } from '@/lib/action-result'

import { NOTIFICATION_MENU_COPY as C } from '../menu-copy'

/** Un aviso ya redactado: el texto y el destino los compone el servidor. */
export type NotificationMenuItem = {
  id: string
  message: string
  href: string | null
  createdAt: string
  isRead: boolean
  /** Si al llegar con la pantalla abierta se anuncia con un aviso discreto. */
  live: boolean
}

type NotificationMenuProps = {
  items: NotificationMenuItem[]
  unreadCount: number
  icon: ReactNode
  /** Lo que se lee con la bandeja vacía. */
  emptyText: string
  /** Marca todos, o solo los identificadores dados. La autoriza el servidor. */
  markRead: (ids?: string[]) => Promise<ActionResult>
}

/**
 * La bandeja que se abre desde la campanita. La comparten los portales internos
 * y, desde D-281, el del comprador: cada uno le pasa SUS avisos ya redactados y
 * SU acción de marcar.
 *
 * El número de no leídos no viaja solo en el punto: va también en el
 * `aria-label` del botón, porque un contador que solo se ve no existe para
 * quien usa un lector de pantalla (CLAUDE.md §27).
 *
 * ALGUNOS AVISOS LLEVAN A UN SITIO Y OTROS NO (D-189). El menú se controla desde
 * aquí para poder CERRARLO al navegar, y abrir un aviso lo marca como leído.
 *
 * UN AVISO NUEVO CON LA PANTALLA ABIERTA (D-281). La bandeja se actualiza sola
 * (Realtime Sync). Si el aviso es de los que importan en el momento (`live`), se
 * anuncia además con un aviso discreto que no interrumpe ni redirige —nunca un
 * diálogo—. No se anuncia si la persona YA está en la pantalla a la que lleva:
 * esa pantalla acaba de cambiar delante de ella, y decirlo dos veces es ruido.
 */
export function NotificationMenu({
  items,
  unreadCount,
  icon,
  emptyText,
  markRead,
}: NotificationMenuProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const known = useRef<Set<string> | null>(null)
  // En el portal del comprador el panel lleva el tema Catalog.
  const surface = useCatalogSurfaceClass()

  useEffect(() => {
    if (known.current === null) {
      // Lo que ya estaba al cargar la pantalla no es una novedad.
      known.current = new Set(items.map((item) => item.id))
      return
    }
    for (const item of items) {
      if (known.current.has(item.id)) continue
      known.current.add(item.id)
      if (item.isRead || !item.live || item.href === pathname) continue
      const href = item.href
      toast(item.message, {
        id: `aviso-${item.id}`,
        action: href ? { label: C.open, onClick: () => router.push(href) } : undefined,
      })
    }
  }, [items, pathname, router])

  const label = unreadCount === 0 ? C.labelNone : C.labelUnread(unreadCount)

  function markAll() {
    startTransition(async () => {
      await markRead()
      router.refresh()
    })
  }

  function openItem(item: NotificationMenuItem) {
    setOpen(false)
    if (item.isRead) return
    // Sin esperar: la navegación no depende de que se marque.
    void markRead([item.id]).then(() => router.refresh())
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative size-9 max-md:size-11"
          aria-label={label}
          data-notification-bell
        >
          {icon}
          {unreadCount > 0 ? (
            <span
              aria-hidden
              className="bg-primary text-primary-foreground absolute top-1 right-1 flex size-4 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums max-md:top-2 max-md:right-2"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>

      {/*
        `w-80` son 320 px exactos: en un telefono de 320 la bandeja se salia 42
        px por el lado. El tope la deja caber siempre, dejando margen a los dos
        lados, y en pantallas grandes no cambia nada.
      */}
      <DropdownMenuContent align="end" className={`w-80 max-w-[calc(100vw-1.5rem)] ${surface}`}>
        <DropdownMenuLabel className="flex items-center justify-between gap-2">
          <span>{C.title}</span>
          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={markAll}
              disabled={isPending}
              className="ui-focus text-muted-foreground hover:text-foreground text-xs font-normal underline underline-offset-2 disabled:opacity-50"
            >
              {C.markAll}
            </button>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {items.length === 0 ? (
          <p className="text-muted-foreground px-2 py-3 text-sm">{emptyText}</p>
        ) : (
          <ul className="max-h-80 overflow-y-auto">
            {items.map((item) => {
              const content = (
                <>
                  <p className="text-sm">{item.message}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {formatDateTimeEs(item.createdAt)}
                    {item.isRead ? '' : C.unreadSuffix}
                  </p>
                </>
              )

              return (
                <li
                  key={item.id}
                  className={`border-b last:border-0 ${item.isRead ? '' : 'bg-accent/50'}`}
                >
                  {item.href === null ? (
                    <div className="px-2 py-2">{content}</div>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={() => openItem(item)}
                      className="ui-focus-inset hover:bg-accent focus-visible:ring-ring block px-2 py-2 focus-visible:ring-2 focus-visible:outline-none"
                    >
                      {content}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
