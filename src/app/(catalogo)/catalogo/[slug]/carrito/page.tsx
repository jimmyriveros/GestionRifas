import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CheckoutLayout } from '@/features/buyers/checkout/CheckoutLayout'
import { checkoutPaths } from '@/features/buyers/checkout/stage'
import { BUYER_COPY } from '@/features/buyers/copy'
import { AnonymousCartView } from '@/features/buyers/components/AnonymousCartView'
import { LocalCartSync } from '@/features/buyers/components/LocalCartSync'
import { CatalogHeader } from '@/features/catalog/components/CatalogHeader'
import { getPublicCatalog } from '@/features/catalog/queries'
import { isActiveBuyer } from '@/lib/auth/buyer-session'
import { catalogCartEnabled } from '@/lib/buyer-portal-flag'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Tu selección' }

const K = BUYER_COPY.checkout

/**
 * Paso 1 · Selección de un catálogo, antes de iniciar sesión (D-263, BR-Y08;
 * D-266; en el Checkout Layout desde D-279).
 *
 * Sin sesión de comprador, enseña lo elegido en este navegador con el MISMO
 * encabezado del catálogo y el Checkout Layout: los tres pasos, la selección y
 * el resumen. «Continuar» lleva a «Tu cuenta» sin reservar nada.
 *
 * Con sesión —vuelve de iniciarla, de activar la cuenta o ya la tenía—, NO
 * repite nada: pasa lo elegido a su cuenta y abre su selección guardada de este
 * catálogo, que es la misma pantalla con «Tu cuenta» satisfecho.
 */
export default async function CatalogCartPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await catalogCartEnabled())) notFound()
  const { slug } = await params
  const catalog = await getPublicCatalog({ slug })
  if (!catalog) notFound()

  const back = { href: `/catalogo/${slug}`, label: K.back.catalog }

  if (await isActiveBuyer()) {
    return (
      <>
        <CatalogHeader sellerName={catalog.sellerName} raffleName={catalog.raffleName} narrow />
        <main className="mx-auto w-full max-w-6xl px-4 pt-4 pb-12 sm:pt-6 md:px-8">
          <CheckoutLayout
            back={back}
            step={1}
            accountDone
            title={K.selection.title}
            subtitle={K.selection.subtitle}
          >
            <LocalCartSync afterwards={checkoutPaths.accountCart(slug)} />
          </CheckoutLayout>
        </main>
      </>
    )
  }

  return (
    <>
      <CatalogHeader sellerName={catalog.sellerName} raffleName={catalog.raffleName} narrow />
      <main className="mx-auto w-full max-w-6xl px-4 pt-4 pb-[calc(7rem+env(safe-area-inset-bottom,0px))] min-[901px]:pb-12 sm:pt-6 md:px-8">
        <CheckoutLayout
          back={back}
          step={1}
          accountDone={false}
          title={K.selection.title}
          subtitle={K.selection.subtitle}
        >
          <AnonymousCartView
            slug={slug}
            ticketPrice={catalog.ticketPrice}
            raffleName={catalog.raffleName}
            sellerName={catalog.sellerName}
            groups={catalog.numberFormat.groups}
          />
        </CheckoutLayout>
      </main>
    </>
  )
}
