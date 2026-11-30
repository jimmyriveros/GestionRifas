'use client'

import {
  ArrowRightIcon,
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

import {
  cartRows,
  removalAnchor,
  restoreIndex,
  type CartNumbers,
  type RemovedTicket,
} from '../anonymous-cart'
import { CheckoutColumns } from '../checkout/CheckoutLayout'
import {
  CHECKOUT_LINK_CLASSES,
  CHECKOUT_REMOVE_CLASSES,
  CheckoutSelectionCard,
  CheckoutTicketItem,
} from '../checkout/CheckoutSelection'
import { CheckoutSummary } from '../checkout/CheckoutSummary'
import { checkoutPaths } from '../checkout/stage'
import { BUYER_COPY, cartTotalText } from '../copy'
import {
  insertLocalCartItem,
  readLocalCart,
  removeLocalCartItems,
  subscribeLocalCart,
} from '../local-cart'

const C = BUYER_COPY.cart
const A = BUYER_COPY.anonymous
const K = BUYER_COPY.checkout

/**
 * Paso 1 · Selección, para quien todavía no inició sesión (BR-Y08; D-266, y en
 * el Checkout Layout desde D-279): lo elegido en ESTE catálogo, guardado en el
 * navegador, con la misma tarjeta y el mismo resumen que ve quien ya tiene
 * sesión.
 *
 * Responde tres preguntas: qué boletas elegí, cuánto cuestan y cómo sigo. Sigue
 * con «Continuar», que lleva a «Tu cuenta» SIN reservar nada: la reserva empieza
 * al continuar al pago, ya con sesión (BR-Y13). Nada de esta pantalla comprueba
 * disponibilidad ni envía nada.
 *
 * QUITAR SE DESHACE EN SU SITIO. La boleta sale del navegador al instante —la
 * cantidad y el total cambian ya—, y su fila se queda diciendo que se quitó, con
 * «Deshacer», que devuelve los MISMOS números al mismo lugar. El foco pasa de
 * «Quitar» a «Deshacer» y vuelta, sin saltar por la página, y una región
 * `status` lo anuncia.
 *
 * EN EL TELÉFONO, una barra inferior con el total y «Continuar» aparece solo
 * mientras el resumen queda por debajo de la pantalla: en cuanto se ve el
 * resumen, la barra se va, para que las dos no compitan. Mientras está,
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
  // `null` en el servidor y en la hidratación: no se dice «vacío» antes de leer el navegador.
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

  // El foco después de quitar o deshacer: se pide en el clic y se cumple al pintar.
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

  // La barra del teléfono: solo mientras el resumen está por debajo de la pantalla.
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

  const accountHref = checkoutPaths.account(slug)
  const groupCount = groups.length === 1 ? 1 : 2
  const label = (item: CartNumbers) =>
    ticketLabel({ dailyNumber: item.daily, weeklyNumber: item.weekly }, groupCount)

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
      <div
        aria-busy="true"
        className="grid gap-4 min-[901px]:grid-cols-[minmax(0,1fr)_18.75rem] min-[901px]:gap-6 min-[1101px]:grid-cols-[minmax(0,1fr)_21.25rem]"
      >
        <span className="sr-only">{A.loading}</span>
        <div className="bg-surface-skeleton h-64 animate-pulse rounded-[14px] motion-reduce:animate-none" />
        <div className="bg-surface-skeleton h-80 animate-pulse rounded-[14px] motion-reduce:animate-none" />
      </div>
    )
  }

  const numbersOf = (item: CartNumbers) =>
    groups.map((group) => ({
      label: group.name,
      value: (group.slot === 'daily_number' ? item.daily : item.weekly) ?? '—',
    }))

  const removedRow = (row: { key: string; item: CartNumbers }) => (
    <li key={row.key} className="bg-muted/60 border-t px-3.5 py-3 md:px-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="text-muted-foreground text-sm">
          {`${A.removed} `}
          <span className="text-foreground font-mono tabular-nums">{label(row.item)}</span>.
        </p>
        <button
          ref={control(`undo:${row.key}`)}
          type="button"
          className={CHECKOUT_REMOVE_CLASSES}
          onClick={() => undo(row.key, row.item)}
        >
          <Undo2Icon className="size-4" aria-hidden />
          {A.undo}
          <span className="sr-only">{A.undoSubject(label(row.item))}</span>
        </button>
      </div>
    </li>
  )

  const continueButton = (
    <Button asChild className="h-11 w-full gap-2 font-semibold">
      <Link href={accountHref}>
        {K.summary.continue}
        <ArrowRightIcon className="size-4" aria-hidden />
      </Link>
    </Button>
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
            title={K.selection.emptyTitle}
            description={K.selection.emptyDescription}
            action={
              <Button asChild className="h-11">
                <Link href={`/catalogo/${slug}`}>{K.selection.emptyAction}</Link>
              </Button>
            }
          />
          {rows.length > 0 ? (
            <ul className="bg-card overflow-hidden rounded-[14px] border [&>li:first-child]:border-t-0">
              {rows.map((row) => removedRow(row))}
            </ul>
          ) : null}
        </div>
      ) : (
        <CheckoutColumns
          main={
            <>
              <CheckoutSelectionCard
                raffleName={raffleName}
                sellerName={sellerName}
                count={count}
                footer={
                  <Link href={`/catalogo/${slug}`} className={CHECKOUT_LINK_CLASSES}>
                    <PlusIcon className="size-4" aria-hidden />
                    {K.selection.chooseMore}
                  </Link>
                }
              >
                {rows.map((row) =>
                  row.kind === 'removed' ? (
                    removedRow(row)
                  ) : (
                    <CheckoutTicketItem
                      key={row.key}
                      row={{
                        key: row.key,
                        ariaLabel: `${A.ticketKicker(row.position)}: ${label(row.item)}`,
                        numbers: numbersOf(row.item),
                        price: ticketPrice,
                        action: (
                          <button
                            ref={control(`remove:${row.key}`)}
                            type="button"
                            className={CHECKOUT_REMOVE_CLASSES}
                            onClick={() => remove(row.key, row.item)}
                          >
                            <XIcon className="size-4" aria-hidden />
                            {C.remove}
                            <span className="sr-only">{A.removeSubject(label(row.item))}</span>
                          </button>
                        ),
                      }}
                    />
                  ),
                )}
              </CheckoutSelectionCard>
              <p className="text-muted-foreground mt-3 flex items-center gap-2 text-xs">
                <MonitorSmartphoneIcon className="size-4 shrink-0" aria-hidden />
                {A.savedHere}
              </p>
            </>
          }
          aside={
            <CheckoutSummary
              count={count}
              total={count * ticketPrice}
              action={<div ref={ctaRef}>{continueButton}</div>}
              note={K.summary.notReserved}
            />
          }
        />
      )}

      {/* La barra del teléfono: el total y el siguiente paso, mientras el resumen no se ve */}
      {showBar ? (
        <div
          data-testid="carrito-barra"
          className="bg-card fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-3px_14px_#0000000a] min-[901px]:hidden"
        >
          <div className="mx-auto flex w-full max-w-5xl items-center gap-2.5 px-4 py-2.5">
            <p className="min-w-0 flex-1 tabular-nums">
              <span className="text-muted-foreground block text-xs">{A.barTotal(count)}</span>
              <span className="block text-lg leading-tight font-bold">
                {formatCOP(count * ticketPrice)}
              </span>
            </p>
            <Button asChild className="h-11 max-w-[62%] shrink-0 gap-2 font-semibold">
              <Link href={accountHref}>{K.summary.continue}</Link>
            </Button>
          </div>
        </div>
      ) : null}
    </>
  )
}
