import Link from 'next/link'
import { redirect } from 'next/navigation'

import { Notice } from '@/components/feedback/Notice'
import { CheckoutColumns, CheckoutLayout } from '@/features/buyers/checkout/CheckoutLayout'
import {
  CHECKOUT_FORM_CLASSES,
  CHECKOUT_LINK_CLASSES,
} from '@/features/buyers/checkout/CheckoutSelection'
import { safeNextPath } from '@/features/auth/safe-next-path'
import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerAuthCard } from '@/features/buyers/components/BuyerAuthCard'
import { BuyerLoginForm } from '@/features/buyers/components/BuyerLoginForm'
import { BUYER_HOME, getBuyerSessionState } from '@/lib/auth/buyer-session'

const C = BUYER_COPY.login

export const metadata = { title: 'Ingresar' }

type Props = {
  searchParams: Promise<{
    next?: string | string[]
    error?: string
    message?: string
    motivo?: string
  }>
}

/** Una selección guardada en la cuenta: `/comprador/carritos/{id}`, con o sin parámetros. */
const CART_PATH = /^\/comprador\/carritos\/[0-9a-f-]{36}(?:\?.*)?$/i

/**
 * El ingreso del comprador (BR-Y03): «Correo o celular» y la contraseña. Es
 * OTRA puerta que la del personal (`/login`, BR-A01) y no da acceso a ningun
 * portal interno. Quien ya tiene sesion de comprador no vuelve a ingresar: va a
 * donde iba.
 */
export default async function BuyerLoginPage({ searchParams }: Props) {
  const params = await searchParams
  const nextParam = Array.isArray(params.next) ? params.next[0] : params.next
  const next = safeNextPath(nextParam) ?? undefined

  const state = await getBuyerSessionState()
  if (state?.hasAccount && state.emailConfirmed) {
    redirect(next ?? BUYER_HOME)
  }
  if (state && !state.hasAccount && state.hasInternalAccess) {
    redirect(`/comprador/activar${next ? `?next=${encodeURIComponent(next)}` : ''}`)
  }

  const registerHref = next
    ? `/comprador/registro?next=${encodeURIComponent(next)}`
    : '/comprador/registro'

  // SESIÓN VENCIDA EN MEDIO DE UNA COMPRA (D-279). Quien estaba en su selección
  // guardada vuelve a «Tu cuenta» del checkout, no a otra pantalla: la selección
  // sigue en su cuenta y nada se reservó. Al iniciar sesión vuelve a ella.
  if (next && CART_PATH.test(next)) {
    const K = BUYER_COPY.checkout
    return (
      <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-12 md:px-8">
        <CheckoutLayout
          back={{ href: '/comprador/carritos', label: BUYER_COPY.nav.buy }}
          step={2}
          accountDone={false}
          title={K.account.title}
          subtitle={K.account.subtitle}
          banner={
            params.motivo === 'sesion' ? (
              <Notice tone="info">{K.account.sessionExpired}</Notice>
            ) : undefined
          }
        >
          <CheckoutColumns
            main={
              <section
                aria-labelledby="checkout-ingresar"
                className="bg-card overflow-hidden rounded-[14px] border p-3.5 md:p-5"
              >
                <div
                  className={`max-w-[28.75rem] ${CHECKOUT_FORM_CLASSES}`}
                  data-checkout-auth="login"
                >
                  <h2 id="checkout-ingresar" className="text-lg font-bold">
                    {K.account.loginTitle}
                  </h2>
                  <p className="text-muted-foreground mt-[3px] mb-4 text-[0.8125rem]">
                    {K.account.loginBody}
                  </p>
                  <BuyerLoginForm next={next} submitLabel={K.account.login} />
                  <p className="text-muted-foreground mt-2.5 text-[0.8125rem]">
                    {K.account.noAccount}{' '}
                    <Link href={registerHref} className={CHECKOUT_LINK_CLASSES}>
                      {K.account.createAccount}
                    </Link>
                  </p>
                </div>
              </section>
            }
          />
        </CheckoutLayout>
      </main>
    )
  }

  return (
    <BuyerAuthCard
      title={C.title}
      description={C.description}
      footer={
        <>
          {C.noAccount}{' '}
          <Link
            href={registerHref}
            className="text-foreground font-medium underline underline-offset-2"
          >
            {C.register}
          </Link>
        </>
      }
    >
      {params.message === 'contrasena' ? <Notice tone="success">{C.passwordUpdated}</Notice> : null}
      {next?.includes('/carrito') ? <Notice tone="info">{C.keepCart}</Notice> : null}
      <BuyerLoginForm next={next} initialError={params.error === 'enlace' ? C.linkExpired : null} />
    </BuyerAuthCard>
  )
}
