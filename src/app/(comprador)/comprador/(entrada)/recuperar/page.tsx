import Link from 'next/link'

import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerAuthCard } from '@/features/buyers/components/BuyerAuthCard'
import { BuyerRecoveryRequestForm } from '@/features/buyers/components/BuyerRecoveryForms'

const C = BUYER_COPY.recovery

export const metadata = { title: 'Recuperar contraseña' }

export default function BuyerRecoveryPage() {
  return (
    <BuyerAuthCard
      title={C.title}
      description={C.description}
      footer={
        <Link href="/comprador/ingresar" className="text-foreground underline underline-offset-2">
          {C.back}
        </Link>
      }
    >
      <BuyerRecoveryRequestForm />
    </BuyerAuthCard>
  )
}
