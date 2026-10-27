import { ArrowLeftIcon } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BUYER_COPY } from '@/features/buyers/copy'
import { AnonymousCartView } from '@/features/buyers/components/AnonymousCartView'
import { LocalCartSync } from '@/features/buyers/components/LocalCartSync'
import { getPublicCatalog } from '@/features/catalog/queries'
import { isActiveBuyer } from '@/lib/auth/buyer-session'
import { catalogCartEnabled } from '@/lib/buyer-portal-flag'
import { formatCOP } from '@/lib/money'
import { numberFormatLegend } from '@/lib/ticket-number-format'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Tu carrito' }

/**
 * El carrito de un catalogo, antes de ingresar (D-263, BR-Y08).
 *
 * Sin sesion de comprador, ensena lo elegido en este navegador y lleva a crear
 * la cuenta o a ingresar, con la vuelta guardada. Con sesion —vuelve de
 * ingresar, de confirmar el correo o ya la tenia—, NO repite nada: pasa lo
 * elegido a su cuenta y abre su carrito de este catalogo.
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
    <main className="mx-auto w-full max-w-2xl space-y-4 px-4 py-8">
      <Button asChild variant="ghost" size="touch" className="gap-1.5 px-2">
        <Link href={`/catalogo/${slug}`}>
          <ArrowLeftIcon className="size-4" aria-hidden />
          {BUYER_COPY.cart.backToCatalog}
        </Link>
      </Button>
      <Card className="border-border-glass bg-surface-glass-subtle backdrop-blur-md">
        <CardHeader>
          <CardTitle>
            <h1 className="text-xl font-semibold">{BUYER_COPY.cart.title}</h1>
          </CardTitle>
          <p className="text-muted-foreground text-sm">
            {BUYER_COPY.cart.catalogLine(
              catalog.raffleName,
              catalog.sellerName,
              formatCOP(catalog.ticketPrice),
            )}
          </p>
        </CardHeader>
        <CardContent>
          <AnonymousCartView
            slug={slug}
            ticketPrice={catalog.ticketPrice}
            groupCount={catalog.numberFormat.groups.length}
            legend={numberFormatLegend(catalog.numberFormat)}
          />
        </CardContent>
      </Card>
    </main>
  )
}
