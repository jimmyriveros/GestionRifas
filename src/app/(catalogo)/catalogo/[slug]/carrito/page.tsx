import { ArrowLeftIcon } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { BUYER_COPY } from '@/features/buyers/copy'
import { AnonymousCartView } from '@/features/buyers/components/AnonymousCartView'
import { CartSteps } from '@/features/buyers/components/CartSteps'
import { LocalCartSync } from '@/features/buyers/components/LocalCartSync'
import { CatalogHeader } from '@/features/catalog/components/CatalogHeader'
import { getPublicCatalog } from '@/features/catalog/queries'
import { isActiveBuyer } from '@/lib/auth/buyer-session'
import { catalogCartEnabled } from '@/lib/buyer-portal-flag'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Tu carrito' }

/**
 * El carrito de un catalogo, antes de ingresar (D-263, BR-Y08; rediseñado en D-266).
 *
 * Sin sesion de comprador, ensena lo elegido en este navegador con el MISMO
 * encabezado del catalogo, un unico «Volver al catalogo», los pasos del recorrido
 * y dos columnas en pantallas anchas: la seleccion y el resumen con el camino a
 * crear la cuenta o a ingresar, con la vuelta guardada. Con sesion —vuelve de
 * ingresar, de confirmar el correo o ya la tenia—, NO repite nada: pasa lo
 * elegido a su cuenta y abre su carrito de este catalogo, donde se revisa la
 * disponibilidad y se envia la solicitud. Nada de esto envia ni reserva.
 */
export default async function CatalogCartPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await catalogCartEnabled())) notFound()
  const { slug } = await params
  const catalog = await getPublicCatalog({ slug })
  if (!catalog) notFound()

  if (await isActiveBuyer()) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <LocalCartSync afterwards={`/comprador/carritos?catalogo=${encodeURIComponent(slug)}`} />
      </main>
    )
  }

  return (
    <>
      <CatalogHeader sellerName={catalog.sellerName} raffleName={catalog.raffleName} narrow />
      <main className="mx-auto w-full max-w-5xl px-4 pt-4 pb-[calc(7rem+env(safe-area-inset-bottom,0px))] sm:pt-6 md:pb-12">
        <Button asChild variant="ghost" size="touch" className="-ms-2 gap-1.5 px-2 sm:h-11">
          <Link href={`/catalogo/${slug}`}>
            <ArrowLeftIcon className="size-4" aria-hidden />
            {BUYER_COPY.cart.backToCatalog}
          </Link>
        </Button>

        <div className="mt-4">
          <CartSteps current={1} />
        </div>

        <div className="mt-6 mb-6 space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">{BUYER_COPY.cart.title}</h1>
          <p className="text-muted-foreground">{BUYER_COPY.anonymous.subtitle}</p>
        </div>

        <AnonymousCartView
          slug={slug}
          ticketPrice={catalog.ticketPrice}
          raffleName={catalog.raffleName}
          sellerName={catalog.sellerName}
          groups={catalog.numberFormat.groups}
        />
      </main>
    </>
  )
}
