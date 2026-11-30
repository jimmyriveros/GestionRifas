import { CheckIcon, ChevronRightIcon, PlusIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { Notice } from '@/components/feedback/Notice'
import { CheckoutColumns, CheckoutLayout } from '@/features/buyers/checkout/CheckoutLayout'
import { CheckoutPayButton } from '@/features/buyers/checkout/CheckoutPayButton'
import {
  CHECKOUT_LINK_CLASSES,
  CheckoutSelectionCard,
  CheckoutTicketItem,
  CheckoutTicketLine,
  Inside,
} from '@/features/buyers/checkout/CheckoutSelection'
import { CheckoutSummary } from '@/features/buyers/checkout/CheckoutSummary'
import { firstNameOf, parseReadyKind } from '@/features/buyers/checkout/stage'
import { BUYER_COPY } from '@/features/buyers/copy'
import { CartItemRemoveButton } from '@/features/buyers/components/CartItemRemoveButton'
import { CART_PAGE_SIZE, listBuyerCartItems, listBuyerCarts } from '@/features/buyers/queries'
import { BUYER_REQUEST_MAX_LINES } from '@/features/buyers/rules'
import { getBuyerProfile } from '@/features/buyers/session'
import { ticketLabel } from '@/lib/tickets'

const K = BUYER_COPY.checkout

export const metadata = { title: 'Tu selección' }

const UUID = /^[0-9a-f-]{36}$/i

type Props = {
  params: Promise<{ cartId: string }>
  searchParams: Promise<{ page?: string; cuenta?: string | string[] }>
}

/**
 * La selección guardada en la cuenta (BR-Y07), en el Checkout Layout (D-279):
 * la MISMA pantalla que ve quien todavía no inició sesión, con «Tu cuenta»
 * satisfecho —«Comprando como Darío · Sesión iniciada»— y «Continuar al pago».
 * No se piden datos que la cuenta ya tiene.
 *
 * Dos vistas en la misma dirección, y las dos exigen la sesión (la guarda del
 * portal):
 *
 *   · Paso 1 · Selección: quitar, elegir más y continuar. Una boleta que ya no
 *     está disponible se dice junto a ella y bloquea continuar hasta quitarla.
 *   · Paso 2 · Tu cuenta, recién iniciada la sesión o activada la cuenta
 *     (`?cuenta=lista|activada`, que solo elige el título): la confirmación y
 *     «Continuar al pago», sin un diálogo que cerrar.
 *
 * Nada de esto reserva: lo hace «Continuar al pago», en la base. La
 * disponibilidad de cada boleta es la de AHORA y se vuelve a comprobar al
 * reservar.
 */
export default async function BuyerCartPage({ params, searchParams }: Props) {
  const [{ cartId }, query] = await Promise.all([params, searchParams])
  if (!UUID.test(cartId)) notFound()
  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1)
  const ready = parseReadyKind(query.cuenta)

  const [[cart], profile] = await Promise.all([listBuyerCarts(cartId), getBuyerProfile()])
  if (!cart) notFound()
  const { items, total } = await listBuyerCartItems(cartId, page)
  const groups = cart.numberFormat.groups
  const groupCount = groups.length === 1 ? 1 : 2
  const buyerName = profile?.fullName ?? null
  const selectionPath = `/comprador/carritos/${cart.id}`
  const conflicts = cart.itemCount - cart.availableCount

  const rows = items.map((item) => {
    const label = ticketLabel(item, groupCount)
    return {
      id: item.id,
      label,
      row: {
        key: item.id,
        ariaLabel: `Boleta ${label}`,
        numbers: groups.map((group) => ({
          label: group.name,
          value: (group.slot === 'daily_number' ? item.dailyNumber : item.weeklyNumber) ?? '—',
        })),
        price: cart.ticketPrice,
        unavailable: !item.available,
      },
    }
  })

  const payButton = (
    <CheckoutPayButton
      cartId={cart.id}
      itemCount={cart.itemCount}
      availableCount={cart.availableCount}
      catalogOpen={cart.catalogOpen}
      ticketPrice={cart.ticketPrice}
      returnPath={`${selectionPath}?cuenta=lista`}
      selectionHref={ready ? selectionPath : undefined}
    />
  )
  const note = (
    <p>
      {K.summary.notReserved} {K.summary.reservationMinutes(cart.reservationMinutes)}
    </p>
  )
  const blockNotice =
    cart.itemCount > BUYER_REQUEST_MAX_LINES ? (
      <Notice tone="info" density="compact">
        {BUYER_COPY.cart.blockNotice(BUYER_REQUEST_MAX_LINES)}
      </Notice>
    ) : null

  if (ready) {
    const firstName = buyerName ? firstNameOf(buyerName) : ''
    return (
      <CheckoutLayout
        back={{ href: selectionPath, label: K.back.selection }}
        step={2}
        accountDone
        title={K.account.title}
        subtitle={K.account.subtitle}
        banner={blockNotice}
      >
        <CheckoutColumns
          main={
            <section
              aria-labelledby="cuenta-lista"
              className="bg-card overflow-hidden rounded-[14px] border p-3.5 md:p-5"
              data-checkout-ready={ready}
            >
              <div className="grid justify-items-center gap-3 py-3 text-center">
                <span
                  aria-hidden
                  className="bg-status-success-surface text-status-success-text grid size-14 place-items-center rounded-full"
                >
                  <CheckIcon className="size-7" strokeWidth={1.7} />
                </span>
                <h2 id="cuenta-lista" className="text-lg font-bold">
                  {ready === 'activada' ? K.account.activatedTitle : K.account.readyTitle}
                </h2>
                <p className="text-muted-foreground max-w-md text-[0.8125rem] leading-normal">
                  {K.account.readyBody(firstName)}
                </p>
                <div className="w-full">{payButton}</div>
                <p className="text-muted-foreground text-[0.8125rem]">{K.account.readyNote}</p>
              </div>
            </section>
          }
          aside={
            <>
              <CheckoutSummary
                count={cart.itemCount}
                total={cart.itemCount * cart.ticketPrice}
                buyerName={buyerName}
                note={K.summary.notReserved}
              />
              <details className="group text-muted-foreground mt-2.5 border-t pt-2.5 text-xs">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold [&::-webkit-details-marker]:hidden">
                  <ChevronRightIcon
                    className="size-4 transition-transform group-open:rotate-90"
                    aria-hidden
                  />
                  {K.summary.showNumbers}
                </summary>
                <ul className="bg-card text-foreground overflow-hidden rounded-[14px] border">
                  {rows.map(({ id, row }) => (
                    <li
                      key={id}
                      className="border-t p-3.5 first:border-t-0"
                      aria-label={row.ariaLabel}
                    >
                      <CheckoutTicketLine row={row} />
                    </li>
                  ))}
                </ul>
                {total > items.length ? (
                  <p className="mt-2">
                    <Link href={selectionPath} className={CHECKOUT_LINK_CLASSES}>
                      {K.back.selection}
                    </Link>
                  </p>
                ) : null}
              </details>
            </>
          }
        />
      </CheckoutLayout>
    )
  }

  return (
    <CheckoutLayout
      back={
        cart.catalogSlug
          ? { href: `/catalogo/${cart.catalogSlug}`, label: K.back.catalog }
          : { href: '/comprador/carritos', label: BUYER_COPY.nav.buy }
      }
      step={1}
      accountDone
      title={K.selection.title}
      subtitle={K.selection.subtitle}
      banner={
        conflicts > 0 || blockNotice ? (
          <>
            {conflicts > 0 ? (
              <p
                role="alert"
                className="bg-status-error-surface text-status-error-text border-status-error-border rounded-lg border px-[13px] py-[11px] text-[0.8125rem]"
              >
                {K.selection.conflict(conflicts)}
              </p>
            ) : null}
            {blockNotice}
          </>
        ) : undefined
      }
    >
      <CheckoutColumns
        main={
          <CheckoutSelectionCard
            raffleName={cart.raffleName}
            sellerName={cart.sellerName}
            count={cart.itemCount}
            after={
              total > CART_PAGE_SIZE ? (
                <Inside>
                  <DataTablePagination
                    total={total}
                    page={page}
                    pageSize={CART_PAGE_SIZE}
                    items="tickets"
                  />
                </Inside>
              ) : null
            }
            footer={
              cart.catalogSlug ? (
                <Link href={`/catalogo/${cart.catalogSlug}`} className={CHECKOUT_LINK_CLASSES}>
                  <PlusIcon className="size-4" aria-hidden />
                  {K.selection.chooseMore}
                </Link>
              ) : undefined
            }
          >
            {rows.length === 0 ? (
              <li className="text-muted-foreground border-t p-3.5 text-[0.8125rem] md:p-5">
                {K.selection.emptyDescription}
              </li>
            ) : (
              rows.map(({ id, label, row }) => (
                <CheckoutTicketItem
                  key={id}
                  row={{ ...row, action: <CartItemRemoveButton itemId={id} label={label} /> }}
                />
              ))
            )}
          </CheckoutSelectionCard>
        }
        aside={
          <CheckoutSummary
            count={cart.itemCount}
            total={cart.itemCount * cart.ticketPrice}
            buyerName={buyerName}
            action={payButton}
            note={note}
          />
        }
      />
    </CheckoutLayout>
  )
}
