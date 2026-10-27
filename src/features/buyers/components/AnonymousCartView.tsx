'use client'

import { UserPlusIcon, XIcon } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useMemo, useSyncExternalStore } from 'react'

import { EmptyState } from '@/components/data/EmptyState'
import { Button } from '@/components/ui/button'
import { formatCOP } from '@/lib/money'
import { ticketLabel } from '@/lib/tickets'

import { BUYER_COPY } from '../copy'
import {
  localItemKey,
  readLocalCart,
  rememberReturnPath,
  removeLocalCartItems,
  subscribeLocalCart,
} from '../local-cart'

const C = BUYER_COPY.cart

/**
 * El carrito de quien todavia no ingreso (BR-Y08): lo elegido en ESTE catalogo,
 * guardado en el navegador. Se puede revisar y quitar; para enviarlo hace falta
 * la cuenta, y la ruta de vuelta queda guardada para regresar aqui despues de
 * ingresar, de crear la cuenta o de confirmar el correo.
 */
export function AnonymousCartView({
  slug,
  ticketPrice,
  groupCount,
  legend,
}: {
  slug: string
  ticketPrice: number
  groupCount: 1 | 2
  legend: string
}) {
  const subscribe = useCallback((onChange: () => void) => subscribeLocalCart(onChange), [])
  const snapshot = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(readLocalCart(slug)),
    () => '[]',
  )
  const items = useMemo(
    () => JSON.parse(snapshot) as { daily: string; weekly: string | null }[],
    [snapshot],
  )
  const back = `/catalogo/${slug}/carrito`
  const next = encodeURIComponent(back)

  if (items.length === 0) {
    return (
      <EmptyState
        title={C.emptyTitle}
        description={C.emptyDescription}
        action={
          <Button asChild variant="outline" size="touch">
            <Link href={`/catalogo/${slug}`}>{C.backToCatalog}</Link>
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-2 text-sm tabular-nums">
        <div>
          <dt className="text-muted-foreground text-xs">{C.ticketsLabel}</dt>
          <dd className="font-medium">{items.length.toLocaleString('es-CO')}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-xs">{C.total}</dt>
          <dd className="font-medium">{formatCOP(items.length * ticketPrice)}</dd>
        </div>
      </dl>

      <div className="border-status-info-border bg-status-info-surface space-y-3 rounded-xl border p-4 text-sm">
        <p>{C.loginToSend}</p>
        <p className="text-muted-foreground">{C.reservationNoticeLater}</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="touch" className="gap-2" onClick={() => rememberReturnPath(back)}>
            <Link href={`/comprador/registro?next=${next}`}>
              <UserPlusIcon className="size-4" aria-hidden />
              {BUYER_COPY.register.submit}
            </Link>
          </Button>
          <Button asChild variant="outline" size="touch" onClick={() => rememberReturnPath(back)}>
            <Link href={`/comprador/ingresar?next=${next}`}>{BUYER_COPY.login.submit}</Link>
          </Button>
        </div>
      </div>

      <div className="space-y-1">
        <h2 className="text-base font-semibold">{C.localTitle}</h2>
        <p className="text-muted-foreground text-xs">{`${legend} · ${C.localNote}`}</p>
      </div>
      <ul className="divide-border-glass divide-y">
        {items.map((item) => {
          const label = ticketLabel(
            { dailyNumber: item.daily, weeklyNumber: item.weekly },
            groupCount,
          )
          return (
            <li key={localItemKey(item)} className="flex items-center justify-between gap-2 py-2">
              <span className="font-mono text-base font-medium tabular-nums">{label}</span>
              <Button
                type="button"
                variant="ghost"
                size="touch"
                className="gap-1.5"
                onClick={() => removeLocalCartItems(slug, [localItemKey(item)])}
              >
                <XIcon className="size-4" aria-hidden />
                <span>{C.remove}</span>
                <span className="sr-only">{` la boleta ${label}`}</span>
              </Button>
            </li>
          )
        })}
      </ul>
      <Button asChild variant="ghost" size="touch">
        <Link href={`/catalogo/${slug}`}>{C.backToCatalog}</Link>
      </Button>
    </div>
  )
}
