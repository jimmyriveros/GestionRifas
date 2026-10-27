import { redirect } from 'next/navigation'

import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerAuthCard } from '@/features/buyers/components/BuyerAuthCard'
import { BuyerNewPasswordForm } from '@/features/buyers/components/BuyerRecoveryForms'
import { getAuthUser } from '@/lib/auth/session'

const C = BUYER_COPY.recovery

export const metadata = { title: 'Contraseña nueva' }

/**
 * La contraseña nueva, con la sesion que abrio el enlace del correo
 * (`/auth/confirm`, tipo `recovery`). Sin sesion, el enlace ya no sirve.
 */
export default async function BuyerNewPasswordPage() {
  const user = await getAuthUser()
  if (!user) redirect('/comprador/ingresar?error=enlace')

  return (
    <BuyerAuthCard title={C.newTitle} description={C.newDescription}>
      <BuyerNewPasswordForm />
    </BuyerAuthCard>
  )
}
