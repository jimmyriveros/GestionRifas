'use client'

import {
  ArrowRightIcon,
  InfoIcon,
  MonitorSmartphoneIcon,
  PlusIcon,
  TicketIcon,
  Undo2Icon,
  XIcon,
} from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'

import { EmptyState } from '@/components/data/EmptyState'
import { Button } from '@/components/ui/button'
import { formatCOP } from '@/lib/money'
import type { NumberGroup } from '@/lib/ticket-number-format'
import { ticketLabel } from '@/lib/tickets'
import { cn } from '@/lib/utils'

import {
  cartRows,
  removalAnchor,
  restoreIndex,
  type CartNumbers,
  type RemovedTicket,
} from '../anonymous-cart'
import { BUYER_COPY, cartTotalText } from '../copy'
import {
  insertLocalCartItem,
  readLocalCart,
  rememberReturnPath,
  removeLocalCartItems,
  subscribeLocalCart,
} from '../local-cart'

const C = BUYER_COPY.cart
const A = BUYER_COPY.anonymous

/** Lo que mide el encabezado del catalogo (`CATALOG_HEADER_HEIGHT`) mas el aire de la pagina. */
const STICKY_TOP = 'md:top-[calc(57px+1.5rem)]'

/**
 * El carrito de quien todavia no ingreso (BR-Y08, rediseñado en D-266): lo elegido
 * en ESTE catalogo, guardado en el navegador.
 *
 * Responde cuatro preguntas, en este orden: que boletas elegi, cuanto cuestan,
 * como sigo —crear la cuenta o ingresar, con la vuelta guardada— y cuando empieza
 * la reserva: al ENVIAR la solicitud, nunca aqui. Nada de esta pantalla reserva,
 * comprueba disponibilidad ni envia nada: eso lo hace el carrito de la cuenta.
 *
 * QUITAR SE DESHACE EN SU SITIO. La boleta sale del navegador al instante —la
 * cantidad y el total cambian ya—, y su fila se queda diciendo que se quito, con
 * «Deshacer», que devuelve los MISMOS numeros al mismo lugar. El foco pasa de
 * «Quitar» a «Deshacer» y vuelta, sin saltar por la pagina, y una region
 * `status` lo anuncia.
 *
 * EN EL TELEFONO, una barra inferior con el total y «Crear cuenta y continuar»
 * aparece solo mientras el resumen queda por debajo de la pantalla: en cuanto se
 * ve el resumen, la barra se va, para que las dos no compitan. Mientras esta,
 * `scroll-padding-bottom` impide que tape lo que recibe el foco.
 */
export function AnonymousCartView({
  slug,
  ticketPrice,
  raffleName,
  sellerName,
  groups,
}: {
  slug: string
  ticketPrice: number
  raffleName: string
  sellerName: string
  groups: readonly NumberGroup[]
}) {
  const subscribe = useCallback((onChange: () => void) => subscribeLocalCart(onChange), [])
  // `null` en el servidor y en la hidratacion: no se dice «vacio» antes de leer el navegador.
  const snapshot = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(readLocalCart(slug)),
    () => null,
  )
  const items = useMemo(
    () => (snapshot === null ? null : (JSON.parse(snapshot) as CartNumbers[])),
    [snapshot],
  )
  const [removed, setRemoved] = useState<RemovedTicket[]>([])
  const [announcement, setAnnouncement] = useState('')
  const rows = useMemo(() => cartRows(items ?? [], removed), [items, removed])

  // El foco despues de quitar o deshacer: se pide en el clic y se cumple al pintar.
  const controls = useRef(new Map<string, HTMLElement>())
  const pendingFocus = useRef<string | null>(null)
  const control = (id: string) => (element: HTMLElement | null) => {
    if (element) controls.current.set(id, element)
    else controls.current.delete(id)
  }
  useEffect(() => {
    const id = pendingFocus.current
    if (!id) return
    const element = controls.current.get(id)
    if (!element) return
    pendingFocus.current = null
    element.focus()
  }, [rows])

  // La barra del telefono: solo mientras el resumen esta por debajo de la pantalla.
  const ctaRef = useRef<HTMLDivElement>(null)
  const [summaryBelow, setSummaryBelow] = useState(false)
  const count = items?.length ?? 0
  const hasItems = count > 0
  useEffect(() => {
    const element = ctaRef.current
    if (!hasItems || !element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1]
      if (entry) setSummaryBelow(!entry.isIntersecting && entry.boundingClientRect.top > 0)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [hasItems])
  const showBar = hasItems && summaryBelow
  useEffect(() => {
    if (!showBar) return
    const root = document.documentElement
    const previous = root.style.scrollPaddingBottom
    root.style.scrollPaddingBottom = '7rem'
    return () => {
      root.style.scrollPaddingBottom = previous
    }
  }, [showBar])

  const back = `/catalogo/${slug}/carrito`
  const next = encodeURIComponent(back)
  const registerHref = `/comprador/registro?next=${next}`
  const loginHref = `/comprador/ingresar?next=${next}`
  const remember = () => rememberReturnPath(back)
  const total = cartTotalText(count, ticketPrice)
  const label = (item: CartNumbers) =>
    ticketLabel({ dailyNumber: item.daily, weeklyNumber: item.weekly }, groups.length === 1 ? 1 : 2)

  function remove(key: string, item: CartNumbers) {
    const afterKey = removalAnchor(rows, key)
    const remaining = Math.max(count - 1, 0)
    setRemoved((current) => [
      ...current.filter((entry) => entry.key !== key),
      { key, item, afterKey },
    ])
    removeLocalCartItems(slug, [key])
    setAnnouncement(
      A.announceRemoved(label(item), remaining, cartTotalText(remaining, ticketPrice)),
    )
    pendingFocus.current = `undo:${key}`
  }

  function undo(key: string, item: CartNumbers) {
    const restored = insertLocalCartItem(slug, item, restoreIndex(rows, key))
    const now = restored ? count + 1 : count
    setRemoved((current) => current.filter((entry) => entry.key !== key))
    setAnnouncement(A.announceRestored(label(item), now, cartTotalText(now, ticketPrice)))
    pendingFocus.current = `remove:${key}`
  }

  if (items === null) {
    return (
      <div aria-busy="true" className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)]">
        <span className="sr-only">{A.loading}</span>
        <div className="bg-surface-skeleton h-64 animate-pulse rounded-2xl motion-reduce:animate-none" />
        <div className="bg-surface-skeleton h-80 animate-pulse rounded-2xl motion-reduce:animate-none" />
      </div>
    )
  }

  const removedRow = (row: { key: string; item: CartNumbers }) => (
    <li key={row.key} className="bg-surface-glass-default px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="text-muted-foreground text-sm">
          {`${A.removed} `}
          <span className="text-foreground font-mono tabular-nums">{label(row.item)}</span>.
        </p>
        <Button
          ref={control(`undo:${row.key}`)}
          type="button"
          variant="outline"
          size="touch"
          className="gap-1.5 sm:h-11"
          onClick={() => undo(row.key, row.item)}
        >
          <Undo2Icon className="size-4" aria-hidden />
          {A.undo}
          <span className="sr-only">{A.undoSubject(label(row.item))}</span>
        </Button>
      </div>
    </li>
  )

  return (
    <>
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {count === 0 ? (
        <div className="mx-auto max-w-xl space-y-4">
          <EmptyState
            icon={<TicketIcon className="size-6" aria-hidden />}
            title={C.emptyTitle}
            description={C.emptyDescription}
            action={
              <Button asChild size="touch" className="sm:h-11">
                <Link href={`/catalogo/${slug}`}>{A.emptyAction}</Link>
              </Button>
            }
          />
          {rows.length > 0 ? (
            <ul className="border-border-glass divide-border-glass divide-y overflow-hidden rounded-2xl border">
              {rows.map((row) => removedRow(row))}
            </ul>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)] md:items-start">
          {/* Lo elegido */}
          <section
            aria-labelledby="carrito-rifa"
            className="border-border-glass bg-surface-glass-subtle min-w-0 overflow-hidden rounded-2xl border backdrop-blur-md"
          >
            <header className="border-border-glass flex items-start gap-3 border-b p-4 sm:p-5">
              <span
                aria-hidden
                className="bg-surface-glass-strong text-primary flex size-11 shrink-0 items-center justify-center rounded-xl"
              >
                <TicketIcon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-muted-foreground text-[0.6875rem] font-semibold tracking-[0.12em] uppercase">
                  {A.raffleKicker}
                </p>
                <h2 id="carrito-rifa" className="text-lg leading-snug font-semibold break-words">
                  {raffleName}
                </h2>
                <p className="text-muted-foreground text-sm break-words">
                  {A.sellerLine(sellerName)}
                </p>
              </div>
              <p className="text-primary shrink-0 pt-0.5 text-sm font-medium tabular-nums">
                {C.count(count)}
              </p>
            </header>

            <ul className="divide-border-glass divide-y divide-dashed">
              {rows.map((row) =>
                row.kind === 'removed' ? (
                  removedRow(row)
                ) : (
                  <li key={row.key} className="px-4 py-4 sm:px-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-muted-foreground text-[0.6875rem] font-semibold tracking-[0.12em] uppercase">
                        {A.ticketKicker(row.position)}
                      </p>
                      <Button
                        ref={control(`remove:${row.key}`)}
                        type="button"
                        variant="ghost"
                        size="touch"
                        className="-me-2 gap-1.5 sm:h-11"
                        onClick={() => remove(row.key, row.item)}
                      >
                        <XIcon className="size-4" aria-hidden />
                        {C.remove}
                        <span className="sr-only">{A.removeSubject(label(row.item))}</span>
                      </Button>
                    </div>
                    <div className="mt-1 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                      <dl className="flex flex-wrap gap-x-8 gap-y-2">
                        {groups.map((group) => (
                          <div key={group.slot} className="min-w-0">
                            <dt className="text-muted-foreground text-sm">{group.name}</dt>
                            <dd className="font-mono text-3xl leading-tight font-semibold tabular-nums">
                              {group.slot === 'daily_number' ? row.item.daily : row.item.weekly}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <p className="text-sm tabular-nums">
                        <span className="sr-only">{A.priceSubject}</span>
                        {formatCOP(ticketPrice)}
                      </p>
                    </div>
                  </li>
                ),
              )}
            </ul>

            <div className="border-border-glass border-t px-2 py-2 sm:px-3">
              <Button asChild variant="ghost" size="touch" className="text-primary gap-2 sm:h-11">
                <Link href={`/catalogo/${slug}`}>
                  <PlusIcon className="size-4" aria-hidden />
                  {A.chooseMore}
                </Link>
              </Button>
            </div>
          </section>

          {/* El resumen y como seguir; fijo al desplazarse en pantallas anchas */}
          <div
            className={cn(
              'space-y-4 md:sticky md:-m-1 md:max-h-[calc(100svh-57px-3rem)] md:overflow-y-auto md:p-1',
              STICKY_TOP,
            )}
          >
            <section
              aria-labelledby="carrito-resumen"
              className="border-border-glass bg-surface-glass-subtle space-y-4 rounded-2xl border p-4 backdrop-blur-md sm:p-5"
            >
              <h2 id="carrito-resumen" className="text-base font-semibold">
                {A.summaryTitle}
              </h2>
              <dl className="space-y-4 text-sm tabular-nums">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted-foreground">
                    {A.summaryLine(count, formatCOP(ticketPrice))}
                  </dt>
                  <dd>{total}</dd>
                </div>
                <div className="border-border-glass flex items-start justify-between gap-3 border-t pt-4">
                  <dt className="text-base">{C.total}</dt>
                  <dd className="text-right">
                    <span className="block text-3xl leading-none font-semibold">{total}</span>
                    <span className="text-muted-foreground mt-1 block text-xs">{A.currency}</span>
                  </dd>
                </div>
              </dl>

              <div ref={ctaRef} className="border-border-glass space-y-3 border-t pt-4">
                <div className="space-y-1">
                  <h3 className="text-base font-semibold">{A.continueTitle}</h3>
                  <p className="text-muted-foreground text-sm">{A.continueBody}</p>
                </div>
                <Button asChild size="touch" className="h-12 w-full gap-2 sm:h-12">
                  <Link href={registerHref} onClick={remember}>
                    {A.createAndContinue}
                    <ArrowRightIcon className="size-4" aria-hidden />
                  </Link>
                </Button>
                <p className="flex flex-wrap items-center justify-center gap-x-1 text-sm">
                  <span>{A.haveAccount}</span>
                  <span aria-hidden>·</span>
                  <Link
                    href={loginHref}
                    onClick={remember}
                    className="text-foreground focus-visible:ring-ring/50 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-1 font-medium underline underline-offset-4 outline-none focus-visible:ring-[3px]"
                  >
                    {BUYER_COPY.login.submit}
                  </Link>
                </p>
                <p className="text-muted-foreground text-center text-xs">{A.accountBenefit}</p>
              </div>
            </section>

            <div className="flex gap-3 px-1 text-sm">
              <InfoIcon className="text-secondary mt-0.5 size-4 shrink-0" aria-hidden />
              <div className="space-y-1">
                <p className="font-semibold">{A.notReservedTitle}</p>
                <p className="text-muted-foreground">{A.notReservedBody}</p>
              </div>
            </div>
          </div>

          <p className="text-muted-foreground flex items-center gap-2 text-xs md:col-start-1">
            <MonitorSmartphoneIcon className="size-4 shrink-0" aria-hidden />
            {A.savedHere}
          </p>
        </div>
      )}

      {/* La barra del telefono: el total y el siguiente paso, mientras el resumen no se ve */}
      {showBar ? (
        <div
          data-testid="carrito-barra"
          className="border-border-glass bg-background/94 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-md md:hidden"
        >
          <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-3">
            <p className="min-w-0 shrink-0 tabular-nums">
              <span className="text-muted-foreground block text-xs">{A.barTotal(count)}</span>
              <span className="block text-lg leading-tight font-semibold">{total}</span>
            </p>
            {/* A 320 px el texto baja a dos lineas entero: nunca se recorta. */}
            <Button
              asChild
              size="touch"
              className="ms-auto h-auto min-h-11 min-w-0 flex-1 py-2 text-center leading-tight whitespace-normal sm:min-h-11 sm:flex-none"
            >
              <Link href={registerHref} onClick={remember}>
                {A.createAndContinue}
              </Link>
            </Button>
          </div>
        </div>
      ) : null}
    </>
  )
}
