import Link from 'next/link'
import { redirect } from 'next/navigation'

import { safeNextPath } from '@/features/auth/safe-next-path'
import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerAuthCard } from '@/features/buyers/components/BuyerAuthCard'
import { BuyerRegisterForm } from '@/features/buyers/components/BuyerRegisterForm'
import { BUYER_HOME, getBuyerSessionState } from '@/lib/auth/buyer-session'

const C = BUYER_COPY.register

export const metadata = { title: 'Crear cuenta' }

type Props = { searchParams: Promise<{ next?: string | string[] }> }

/**
 * Crear la cuenta de comprador (BR-Y02..BR-Y04). Con sesion de comprador no se
 * repite el registro; con acceso interno, se activa la cuenta con la misma
 * identidad (BR-Y01).
 */
export default async function BuyerRegisterPage({ searchParams }: Props) {
  const params = await searchParams
  const nextParam = Array.isArray(params.next) ? params.next[0] : params.next
  const next = safeNextPath(nextParam) ?? undefined

  const state = await getBuyerSessionState()
  if (state?.hasAccount && state.emailConfirmed) redirect(next ?? BUYER_HOME)
  if (state && !state.hasAccount && state.hasInternalAccess) {
    redirect(`/comprador/activar${next ? `?next=${encodeURIComponent(next)}` : ''}`)
  }

  const loginHref = next
    ? `/comprador/ingresar?next=${encodeURIComponent(next)}`
    : '/comprador/ingresar'

  return (
    <BuyerAuthCard
      title={C.title}
      description={C.description}
      footer={
        <>
          {C.haveAccount}{' '}
          <Link
            href={loginHref}
            className="text-foreground font-medium underline underline-offset-2"
          >
            {C.login}
          </Link>
        </>
      }
    >
      <BuyerRegisterForm next={next} />
    </BuyerAuthCard>
  )
}
