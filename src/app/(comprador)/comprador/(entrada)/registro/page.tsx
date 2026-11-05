import Link from 'next/link'
import { redirect } from 'next/navigation'

import { Notice } from '@/components/feedback/Notice'
import { safeNextPath } from '@/features/auth/safe-next-path'
import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerAuthCard } from '@/features/buyers/components/BuyerAuthCard'
import { BuyerRegisterForm } from '@/features/buyers/components/BuyerRegisterForm'
import { getAuthUser } from '@/lib/auth/session'
import { BUYER_HOME, getBuyerSessionState } from '@/lib/auth/buyer-session'

const C = BUYER_COPY.register

export const metadata = { title: 'Crear cuenta' }

type Props = { searchParams: Promise<{ next?: string | string[] }> }

/**
 * Crear la cuenta de comprador (BR-Y02..BR-Y04). Con sesion de comprador no se
 * repite el registro.
 *
 * El correo se pide SIEMPRE (D-265). Con una sesion del personal abierta en este
 * navegador ya no se salta a «Activar»: ese salto tomaba en silencio el correo
 * de esa sesion, y asi se activo la cuenta de comprador del dueño creyendo que se
 * registraba a un cliente (2026-11-01). El aviso nombra la sesion abierta y deja
 * el camino a «Activar» como una eleccion explicita; quien escribe un correo que
 * ya existe recibe la respuesta de siempre y no se vincula con nada (BR-Y03).
 */
export default async function BuyerRegisterPage({ searchParams }: Props) {
  const params = await searchParams
  const nextParam = Array.isArray(params.next) ? params.next[0] : params.next
  const next = safeNextPath(nextParam) ?? undefined
  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : ''

  const state = await getBuyerSessionState()
  if (state?.hasAccount && state.emailConfirmed) redirect(next ?? BUYER_HOME)
  const internalEmail =
    state && !state.hasAccount && state.hasInternalAccess
      ? ((await getAuthUser())?.email ?? null)
      : null

  return (
    <BuyerAuthCard
      title={C.title}
      description={C.description}
      footer={
        <>
          {C.haveAccount}{' '}
          <Link
            href={`/comprador/ingresar${nextQuery}`}
            className="text-foreground font-medium underline underline-offset-2"
          >
            {C.login}
          </Link>
        </>
      }
    >
      {internalEmail ? (
        <Notice
          tone="info"
          density="compact"
          action={
            <Link
              href={`/comprador/activar${nextQuery}`}
              className="font-medium underline underline-offset-2"
            >
              {C.activateInstead}
            </Link>
          }
        >
          {C.internalSession(internalEmail)}
        </Notice>
      ) : null}
      <BuyerRegisterForm next={next} />
    </BuyerAuthCard>
  )
}
