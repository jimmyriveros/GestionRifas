import Link from 'next/link'
import { redirect } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerAuthCard } from '@/features/buyers/components/BuyerAuthCard'
import { LocalCartSync } from '@/features/buyers/components/LocalCartSync'
import { BUYER_HOME, getBuyerSessionState } from '@/lib/auth/buyer-session'

const C = BUYER_COPY.welcome

export const metadata = { title: 'Bienvenida' }

type Props = { searchParams: Promise<{ origen?: string | string[] }> }

/**
 * A donde llega quien confirma su correo o elige una contraseña nueva (D-263).
 *
 * Recoge lo que eligio en ESTE navegador, lo pasa a su cuenta y lo lleva a
 * donde iba —el carrito del catalogo del que vino—. En otro telefono no hay nada
 * que recoger: lo elegido ya se guardo en la cuenta al registrarse, y va a sus
 * carritos. Despues de una contraseña nueva, sin un sitio al que volver, va a
 * «Mis boletas»: quien recupera el acceso no viene necesariamente a comprar.
 */
export default async function BuyerWelcomePage({ searchParams }: Props) {
  const state = await getBuyerSessionState()
  if (!state) redirect('/comprador/ingresar')
  if (!state.hasAccount && state.hasInternalAccess) redirect('/comprador/activar')

  const params = await searchParams
  const origin = Array.isArray(params.origen) ? params.origen[0] : params.origen
  const afterPassword = origin === 'contrasena'
  const fallback = afterPassword ? BUYER_HOME : '/comprador/carritos'

  return (
    <BuyerAuthCard title={afterPassword ? C.passwordTitle : C.title} description={C.description}>
      <LocalCartSync afterwards="return" fallback={fallback} />
      <Button asChild variant="outline" size="touch" className="w-full">
        <Link href={fallback}>{afterPassword ? C.goTickets : C.goCarts}</Link>
      </Button>
    </BuyerAuthCard>
  )
}
