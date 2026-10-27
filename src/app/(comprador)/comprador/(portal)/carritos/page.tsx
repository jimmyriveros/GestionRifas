import { ShoppingCartIcon } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { EmptyState } from '@/components/data/EmptyState'
import { cartTotalText, BUYER_COPY } from '@/features/buyers/copy'
import { listBuyerCarts } from '@/features/buyers/queries'
import { isValidSlug } from '@/features/catalog/slug'

const C = BUYER_COPY.cart

export const metadata = { title: 'Carritos' }

type Props = { searchParams: Promise<{ catalogo?: string }> }

/**
 * Los carritos del comprador (BR-Y07): uno por vendedor y rifa, de cualquier
 * organizacion. `?catalogo=` lleva directo al carrito de ese catalogo: es por
 * donde vuelve quien eligio sin sesion y acaba de ingresar.
 */
export default async function BuyerCartsPage({ searchParams }: Props) {
  const { catalogo } = await searchParams
  const carts = await listBuyerCarts()

  if (catalogo && isValidSlug(catalogo)) {
    const match = carts.find((cart) => cart.catalogSlug === catalogo)
    if (match) redirect(`/comprador/carritos/${match.id}`)
  }

  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{C.listTitle}</h1>
        <p className="text-muted-foreground text-sm">{C.listDescription}</p>
      </div>

      {carts.length === 0 ? (
        <EmptyState
          icon={<ShoppingCartIcon className="size-6" aria-hidden />}
          title={C.emptyListTitle}
          description={C.emptyListDescription}
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {carts.map((cart) => (
            <li
              key={cart.id}
              className="border-border-glass bg-surface-glass-subtle hover:border-primary/50 relative rounded-xl border p-4 transition-colors"
            >
              <Link
                href={`/comprador/carritos/${cart.id}`}
                className="text-base font-semibold after:absolute after:inset-0 hover:underline"
              >
                {cart.raffleName}
              </Link>
              <p className="text-muted-foreground truncate text-xs">{`${cart.sellerName} · ${cart.organizationName}`}</p>
              <p className="mt-2 text-sm">
                {`${C.count(cart.itemCount)} · ${C.total} ${cartTotalText(cart.itemCount, cart.ticketPrice)}`}
              </p>
              {cart.availableCount < cart.itemCount ? (
                <p className="text-status-warning-text text-xs">{`${C.unavailable}: ${cart.itemCount - cart.availableCount}`}</p>
              ) : null}
              {!cart.catalogOpen ? (
                <p className="text-muted-foreground text-xs">{C.catalogClosed}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
