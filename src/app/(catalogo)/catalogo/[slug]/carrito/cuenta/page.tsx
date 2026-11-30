import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Notice } from '@/components/feedback/Notice'
import { CheckoutAccountStep } from '@/features/buyers/checkout/CheckoutAccountStep'
import { CheckoutLayout } from '@/features/buyers/checkout/CheckoutLayout'
import { checkoutPaths, parseReadyKind } from '@/features/buyers/checkout/stage'
import { BUYER_COPY } from '@/features/buyers/copy'
import { LocalCartSync } from '@/features/buyers/components/LocalCartSync'
import { CatalogHeader } from '@/features/catalog/components/CatalogHeader'
import { getPublicCatalog } from '@/features/catalog/queries'
import { getBuyerSessionState, isActiveBuyer } from '@/lib/auth/buyer-session'
import { getAuthUser } from '@/lib/auth/session'
import { catalogCartEnabled } from '@/lib/buyer-portal-flag'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Tu cuenta' }

const K = BUYER_COPY.checkout

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ listo?: string | string[] }>
}

/**
 * Paso 2 · Tu cuenta de un catálogo (D-279): iniciar sesión o crear la cuenta
 * SIN salir del checkout, con la selección al lado.
 *
 * Con una sesión de comprador ya válida —la acaba de iniciar, la activó o
 * volvió a esta pestaña después de activarla— no se pide nada: lo elegido pasa
 * a la cuenta y se abre «Tu cuenta» satisfecho, con «Continuar al pago». Eso lo
 * decide la sesión que lee el servidor; `?listo=` solo elige el título del
 * mensaje («¡Tu cuenta está lista!» o «¡Cuenta activada!»). Nada aquí reserva.
 */
export default async function CatalogCheckoutAccountPage({ params, searchParams }: Props) {
  if (!(await catalogCartEnabled())) notFound()
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const catalog = await getPublicCatalog({ slug })
  if (!catalog) notFound()

  const back = { href: checkoutPaths.selection(slug), label: K.back.selection }
  const header = (
    <CatalogHeader sellerName={catalog.sellerName} raffleName={catalog.raffleName} narrow />
  )

  if (await isActiveBuyer()) {
    return (
      <>
        {header}
        <main className="mx-auto w-full max-w-6xl px-4 pt-4 pb-12 sm:pt-6 md:px-8">
          <CheckoutLayout
            back={back}
            step={2}
            accountDone
            title={K.account.title}
            subtitle={K.account.subtitle}
          >
            <LocalCartSync
              afterwards={checkoutPaths.accountCart(slug, parseReadyKind(query.listo) ?? 'lista')}
            />
          </CheckoutLayout>
        </main>
      </>
    )
  }

  // Una sesión del personal abierta en este navegador (D-265): se dice, y activar
  // la cuenta de comprador con ella es una elección explícita, nunca un salto.
  const state = await getBuyerSessionState()
  const internalEmail =
    state && !state.hasAccount && state.hasInternalAccess
      ? ((await getAuthUser())?.email ?? null)
      : null
  const next = encodeURIComponent(checkoutPaths.account(slug, 'lista'))

  return (
    <>
      {header}
      <main className="mx-auto w-full max-w-6xl px-4 pt-4 pb-12 sm:pt-6 md:px-8">
        <CheckoutLayout
          back={back}
          step={2}
          accountDone={false}
          title={K.account.title}
          subtitle={K.account.subtitle}
        >
          <CheckoutAccountStep
            slug={slug}
            ticketPrice={catalog.ticketPrice}
            raffleName={catalog.raffleName}
            sellerName={catalog.sellerName}
            groups={catalog.numberFormat.groups}
            notice={
              internalEmail ? (
                <Notice
                  tone="info"
                  density="compact"
                  action={
                    <Link
                      href={`/comprador/activar?next=${next}`}
                      className="font-medium underline underline-offset-2"
                    >
                      {BUYER_COPY.register.activateInstead}
                    </Link>
                  }
                >
                  {BUYER_COPY.register.internalSession(internalEmail)}
                </Notice>
              ) : undefined
            }
          />
        </CheckoutLayout>
      </main>
    </>
  )
}
