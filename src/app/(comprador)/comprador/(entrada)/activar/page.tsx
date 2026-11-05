import Link from 'next/link'
import { redirect } from 'next/navigation'

import { safeNextPath } from '@/features/auth/safe-next-path'
import { logoutBuyer } from '@/features/buyers/auth-actions'
import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerActivateForm } from '@/features/buyers/components/BuyerActivateForm'
import { BuyerAuthCard } from '@/features/buyers/components/BuyerAuthCard'
import { BUYER_HOME, getBuyerSessionState } from '@/lib/auth/buyer-session'
import { createClient } from '@/lib/supabase/server'

const C = BUYER_COPY.activate

export const metadata = { title: 'Activar cuenta de comprador' }

type Props = { searchParams: Promise<{ next?: string | string[] }> }

/**
 * Quien ya tiene acceso interno activa su cuenta de comprador con la misma
 * identidad (BR-Y01). Los datos se proponen desde su perfil, y se pueden cambiar:
 * la cuenta de comprador es otra ficha y no reescribe su perfil.
 *
 * El correo de esa identidad se ENSEÑA, sin poder cambiarlo (D-265): es el que
 * va a llevar la cuenta de comprador, y quien llego aqui con una sesion ajena
 * abierta tiene que poder verlo antes de activar nada.
 */
export default async function BuyerActivatePage({ searchParams }: Props) {
  const params = await searchParams
  const nextParam = Array.isArray(params.next) ? params.next[0] : params.next
  const next = safeNextPath(nextParam) ?? undefined

  const state = await getBuyerSessionState()
  if (!state) redirect('/comprador/ingresar')
  if (state.hasAccount) redirect(next ?? BUYER_HOME)
  if (!state.hasInternalAccess) redirect('/comprador/ingresar')

  const supabase = await createClient()
  const { data: user } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', user.user?.id ?? '')
    .maybeSingle()

  return (
    <BuyerAuthCard
      title={C.title}
      description={C.description}
      footer={
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <Link href="/" className="underline underline-offset-2">
            {BUYER_COPY.nav.internalPanel}
          </Link>
          <form action={logoutBuyer}>
            <button type="submit" className="underline underline-offset-2">
              {C.otherAccount}
            </button>
          </form>
        </div>
      }
    >
      <BuyerActivateForm
        next={next}
        email={user.user?.email ?? ''}
        defaults={{ fullName: profile?.full_name ?? '', phone: profile?.phone ?? '' }}
      />
    </BuyerAuthCard>
  )
}
