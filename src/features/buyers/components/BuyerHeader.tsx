'use client'

import {
  LogOutIcon,
  ShoppingBagIcon,
  TicketIcon,
  UserRoundIcon,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { releasePushBeforeLogout } from '@/features/push/device-owner'

import { logoutBuyer } from '../auth-actions'
import { BUYER_COPY } from '../copy'

const C = BUYER_COPY.nav

/**
 * Las tres secciones del comprador (D-272): comprar, sus boletas y su cuenta.
 * «Mis boletas» reúne también las compras en proceso: las direcciones de antes
 * —`/comprador/solicitudes/…`— siguen abriendo y cuentan como «Mis boletas»; el
 * carrito, que solo existe mientras se eligen boletas, cuenta como «Comprar».
 */
const ITEMS: readonly {
  href: string
  label: string
  icon: LucideIcon
  match: readonly string[]
}[] = [
  {
    href: '/comprador/carritos',
    label: C.buy,
    icon: ShoppingBagIcon,
    match: ['/comprador/carritos'],
  },
  {
    href: '/comprador/boletas',
    label: C.tickets,
    icon: TicketIcon,
    match: ['/comprador/boletas', '/comprador/solicitudes'],
  },
  {
    href: '/comprador/cuenta',
    label: C.account,
    icon: UserRoundIcon,
    match: ['/comprador/cuenta'],
  },
]

function isActive(pathname: string, match: readonly string[]): boolean {
  return match.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

/**
 * El encabezado del portal del comprador, con la piel del catálogo
 * (`CatalogHeader`): la misma marca, el mismo cristal y la misma altura.
 *
 * UNA navegación, en dos sitios según el ancho: dentro del encabezado desde
 * `md`, y en una barra fija abajo en el teléfono, al alcance del pulgar. Nunca
 * las dos a la vez. La sección activa la dice `aria-current`, no solo el color
 * (CLAUDE.md §27).
 */
export function BuyerHeader({
  firstName,
  hasInternalAccess,
  notifications,
  decoration,
}: {
  firstName: string
  hasInternalAccess: boolean
  /** La campana del comprador (D-281): un componente de servidor, en su sitio. */
  notifications?: ReactNode
  /**
   * La franja de marca (B04.2, D-295), pintada por el servidor: `BrandScene` solo existe
   * allí y no pinta nada con el motor apagado. Va detrás del contenido y no recibe toques.
   */
  decoration?: ReactNode
}) {
  const pathname = usePathname()

  return (
    <>
      <header className="border-border-glass bg-background/94 sticky top-0 z-40 border-b pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
        {decoration}
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4">
          <span
            className="ring-primary/40 text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(140deg,var(--ds-brand-default),var(--ds-brand-hover))] text-xs font-semibold ring-1"
            aria-hidden
          >
            R
          </span>
          <div className="min-w-0 flex-1 md:flex-none">
            <p className="truncate text-sm leading-tight font-semibold">{C.greeting(firstName)}</p>
            <p className="text-muted-foreground truncate text-xs leading-tight">{C.accountKind}</p>
          </div>

          <nav aria-label={C.sectionsLabel} className="hidden flex-1 justify-center md:flex">
            <ul className="flex gap-1">
              {ITEMS.map((item) => {
                const active = isActive(pathname, item.match)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm transition-colors',
                        active
                          ? 'text-foreground bg-(--ui-buyer-nav-selected) font-semibold ring-1 ring-(--ui-buyer-nav-ring)'
                          : 'text-muted-foreground hover:text-foreground hover:bg-(--ui-buyer-nav-hover)',
                      )}
                    >
                      <item.icon className="size-4" aria-hidden />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {hasInternalAccess ? (
            <Button asChild variant="ghost" size="sm" className="hidden lg:inline-flex">
              <Link href="/">{C.internalPanel}</Link>
            </Button>
          ) : null}
          {notifications}
          <form
            action={async () => {
              // V2-P-19: los avisos de este navegador dejan de ser de esta cuenta.
              await releasePushBeforeLogout('buyer')
              await logoutBuyer()
            }}
          >
            <Button type="submit" variant="ghost" size="touch" className="gap-2">
              <LogOutIcon className="size-4" aria-hidden />
              <span className="max-sm:sr-only">{C.logout}</span>
            </Button>
          </form>
        </div>
      </header>

      <nav
        aria-label={C.sectionsLabel}
        className="border-border-glass bg-background/96 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-md md:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-3">
          {ITEMS.map((item) => {
            const active = isActive(pathname, item.match)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-xs transition-colors',
                    active ? 'text-foreground font-semibold' : 'text-muted-foreground',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-12 items-center justify-center rounded-full',
                      active &&
                        'bg-(--ui-buyer-nav-selected-strong) ring-1 ring-(--ui-buyer-nav-ring)',
                    )}
                  >
                    <item.icon className="size-4" aria-hidden />
                  </span>
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
