import { ArrowLeftIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { EmptyState } from '@/components/data/EmptyState'
import { StatusBadge } from '@/components/data/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BUYER_COPY, cartTotalText } from '@/features/buyers/copy'
import { CartItemRemoveButton } from '@/features/buyers/components/CartItemRemoveButton'
import { CartSubmitPanel } from '@/features/buyers/components/CartSubmitPanel'
import { CART_PAGE_SIZE, listBuyerCartItems, listBuyerCarts } from '@/features/buyers/queries'
import { formatCOP } from '@/lib/money'
import { numberFormatLegend } from '@/lib/ticket-number-format'
import { ticketLabel } from '@/lib/tickets'

const C = BUYER_COPY.cart

export const metadata = { title: 'Tu carrito' }

const UUID = /^[0-9a-f-]{36}$/i

type Props = {
  params: Promise<{ cartId: string }>
  searchParams: Promise<{ page?: string }>
}

/**
 * Un carrito: un vendedor y una rifa (BR-Y07). Se revisa paginado —un carrito no
 * tiene tope comercial—, se quita lo que sobra y se envia como solicitud. La
 * disponibilidad de cada boleta es la de AHORA, y se vuelve a comprobar en la
 * base al enviar.
 */
export default async function BuyerCartPage({ params, searchParams }: Props) {
  const [{ cartId }, query] = await Promise.all([params, searchParams])
  if (!UUID.test(cartId)) notFound()
  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1)

  const [cart] = await listBuyerCarts(cartId)
  if (!cart) notFound()
  const { items, total } = await listBuyerCartItems(cartId, page)
  const groups = cart.numberFormat.groups.length

  return (
    <>
      <Button asChild variant="ghost" size="touch" className="gap-1.5 px-2">
        <Link href="/comprador/carritos">
          <ArrowLeftIcon className="size-4" aria-hidden />
          {BUYER_COPY.nav.carts}
        </Link>
      </Button>

      <div className="space-y-1">
        <p className="text-muted-foreground text-xs">{C.title}</p>
        <h1 className="text-2xl font-semibold">{cart.raffleName}</h1>
        <p className="text-sm">{`${cart.sellerName} · ${cart.organizationName}`}</p>
      </div>

      <Card className="border-border-glass bg-surface-glass-subtle">
        <CardContent className="space-y-4 pt-6">
          <dl className="grid grid-cols-3 gap-2 text-sm tabular-nums">
            <div>
              <dt className="text-muted-foreground text-xs">{C.ticketsLabel}</dt>
              <dd className="font-medium">{cart.itemCount.toLocaleString('es-CO')}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">{C.price}</dt>
              <dd className="font-medium">{formatCOP(cart.ticketPrice)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">{C.total}</dt>
              <dd className="font-medium">{cartTotalText(cart.itemCount, cart.ticketPrice)}</dd>
            </div>
          </dl>
          <CartSubmitPanel
            cartId={cart.id}
            itemCount={cart.itemCount}
            availableCount={cart.availableCount}
            reservationMinutes={cart.reservationMinutes}
            catalogOpen={cart.catalogOpen}
            groupCount={groups}
          />
        </CardContent>
      </Card>

      <Card className="border-border-glass bg-surface-glass-subtle">
        <CardHeader>
          <CardTitle>
            <h2 className="text-base font-semibold">{C.localTitle}</h2>
          </CardTitle>
          <p className="text-muted-foreground text-xs">{numberFormatLegend(cart.numberFormat)}</p>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <EmptyState
              title={C.emptyTitle}
              description={C.emptyDescription}
              action={
                cart.catalogSlug ? (
                  <Button asChild variant="outline" size="touch">
                    <Link href={`/catalogo/${cart.catalogSlug}`}>{C.backToCatalog}</Link>
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <ul className="divide-border-glass divide-y">
              {items.map((item) => {
                const label = ticketLabel(item, groups)
                return (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-base font-medium tabular-nums">{label}</span>
                      <StatusBadge tone={item.available ? 'success' : 'neutral'}>
                        {item.available ? C.available : C.unavailable}
                      </StatusBadge>
                    </span>
                    <CartItemRemoveButton itemId={item.id} label={label} />
                  </li>
                )
              })}
            </ul>
          )}
          <DataTablePagination
            total={total}
            page={page}
            pageSize={CART_PAGE_SIZE}
            items="tickets"
          />
          {cart.catalogSlug && items.length > 0 ? (
            <Button asChild variant="ghost" size="touch" className="mt-2">
              <Link href={`/catalogo/${cart.catalogSlug}`}>{C.backToCatalog}</Link>
            </Button>
          ) : null}
        </CardContent>
      </Card>
    </>
  )
}
