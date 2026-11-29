import { StoreIcon } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { EmptyState } from '@/components/data/EmptyState'
import { Button } from '@/components/ui/button'
import { cartTotalText, BUYER_COPY } from '@/features/buyers/copy'
import { listBuyerCatalogs } from '@/features/buyers/purchase-queries'
import { listBuyerCarts } from '@/features/buyers/queries'
import { isValidSlug } from '@/features/catalog/slug'

const C = BUYER_COPY.cart
const B = BUYER_COPY.purchase.buy

export const metadata = { title: 'Comprar' }

type Props = { searchParams: Promise<{ catalogo?: string }> }

/**
 * «Comprar» (D-272): por dónde sigue comprando quien ya tiene cuenta. No existe
 * un catálogo general —cada catálogo es de un vendedor (BR-K)—, así que aquí se
 * ven su carrito, si dejó boletas elegidas, y los catálogos todavía publicados
 * de los vendedores con los que ya compró.
 *
 * El carrito solo existe mientras se eligen boletas (BR-Y07): no reserva nada.
 * `?catalogo=` sigue llevando directo al carrito de ese catálogo: es por donde
 * vuelve quien eligió sin sesión y acaba de ingresar.
 */
export default async function BuyerBuyPage({ searchParams }: Props) {
  const { catalogo } = await searchParams
  const carts = await listBuyerCarts()

  if (catalogo && isValidSlug(catalogo)) {
    const match = carts.find((cart) => cart.catalogSlug === catalogo)
    if (match) redirect(`/comprador/carritos/${match.id}`)
  }

  const catalogs = await listBuyerCatalogs()

  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{B.title}</h1>
        <p className="text-muted-foreground text-sm">{B.description}</p>
      </div>

      {carts.length > 0 ? (
        <section aria-labelledby="tu-carrito" className="space-y-3">
          <div>
            <h2 id="tu-carrito" className="text-lg font-semibold">
              {B.cartsTitle}
            </h2>
            <p className="text-muted-foreground text-sm">{B.cartsHint}</p>
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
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
                <p className="mt-2 text-sm font-medium underline-offset-2">{B.continueCart}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {catalogs.length > 0 ? (
        <section aria-labelledby="catalogos" className="space-y-3">
          <h2 id="catalogos" className="text-lg font-semibold">
            {B.catalogsTitle}
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {catalogs.map((catalog) => (
              <li
                key={catalog.catalogSlug}
                className="border-border-glass bg-surface-glass-subtle flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold">{catalog.raffleName}</p>
                  <p className="text-muted-foreground truncate text-xs">{`${catalog.sellerName} · ${catalog.organizationName}`}</p>
                </div>
                <Button asChild variant="outline" size="touch">
                  <Link href={`/catalogo/${catalog.catalogSlug}`}>{B.openCatalog}</Link>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {carts.length === 0 && catalogs.length === 0 ? (
        <EmptyState
          icon={<StoreIcon className="size-6" aria-hidden />}
          title={B.emptyTitle}
          description={B.emptyDescription}
        />
      ) : null}
    </>
  )
}
