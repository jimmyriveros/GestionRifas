import Link from 'next/link'
import { redirect } from 'next/navigation'

import { Notice } from '@/components/feedback/Notice'
import { safeNextPath } from '@/features/auth/safe-next-path'
import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerAuthCard } from '@/features/buyers/components/BuyerAuthCard'
import { BuyerLoginForm } from '@/features/buyers/components/BuyerLoginForm'
import { BUYER_HOME, getBuyerSessionState } from '@/lib/auth/buyer-session'

const C = BUYER_COPY.login

export const metadata = { title: 'Ingresar' }

type Props = {
  searchParams: Promise<{ next?: string | string[]; error?: string; message?: string }>
}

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
