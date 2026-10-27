import { redirect } from 'next/navigation'

import { BUYER_HOME } from '@/lib/auth/buyer-session'

/** `/comprador` no tiene pantalla propia: lleva a «Mis boletas». */
export default function BuyerIndexPage() {
  redirect(BUYER_HOME)
}
