'use client'

import { LogOutIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { logoutBuyer } from '../auth-actions'
import { BUYER_COPY } from '../copy'

const C = BUYER_COPY.nav

const ITEMS = [
  { href: '/comprador/boletas', label: C.tickets },
  { href: '/comprador/solicitudes', label: C.requests },
  { href: '/comprador/carritos', label: C.carts },
  { href: '/comprador/cuenta', label: C.account },
] as const

/**
 * El encabezado del portal del comprador (D-263), con la piel del catalogo
 * (`CatalogHeader`): la misma marca, el mismo cristal y la misma altura. Las
 * cuatro secciones van en una fila que se desplaza de lado en un telefono
 * estrecho: ningun nombre se recorta.
 *
 * La seccion activa la dice `aria-current`, no solo el color (CLAUDE.md §27).
 */
export function BuyerHeader({
  firstName,
  hasInternalAccess,
}: {
  firstName: string
  hasInternalAccess: boolean
}) {
  const pathname = usePathname()

  return (
    <header className="border-border-glass bg-background/94 sticky top-0 z-40 border-b pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-3 px-4">
        <span
          className="ring-primary/40 text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(140deg,var(--ds-brand-default),var(--ds-brand-hover))] text-xs font-semibold ring-1"
          aria-hidden
        >
          R
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm leading-tight font-semibold">{C.greeting(firstName)}</p>
          <p className="text-muted-foreground truncate text-xs leading-tight">{C.accountKind}</p>
        </div>
        {hasInternalAccess ? (
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/">{C.internalPanel}</Link>
          </Button>
        ) : null}
        <form action={logoutBuyer}>
          <Button type="submit" variant="ghost" size="touch" className="gap-2">
            <LogOutIcon className="size-4" aria-hidden />
            <span className="max-sm:sr-only">{C.logout}</span>
          </Button>
        </form>
      </div>
      <nav
        aria-label="Secciones de tu cuenta"
        className="mx-auto w-full max-w-5xl overflow-x-auto px-2"
      >
        <ul className="flex min-w-max gap-1 pb-2">
          {ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-full px-4 text-sm transition-colors sm:min-h-9',
                    active
                      ? 'bg-primary/15 text-foreground ring-primary/40 font-semibold ring-1'
                      : 'text-muted-foreground hover:text-foreground hover:bg-surface-glass-strong',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}
