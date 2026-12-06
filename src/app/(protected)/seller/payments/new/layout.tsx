import type { ReactNode } from 'react'

import { SurfaceContext } from '@/features/brand-theme/components/SurfaceContext'

/**
 * Contexto de pago (B05.2, D-297; el mismo de B04.1 para el pago del cliente): registrar un abono
 * no lleva ninguna luz, patrón ni efecto de marca (`--ds-effect-intensity: 0`), y mientras está
 * en pantalla tampoco se pintan los de la página. No cambia la disposición ni el comportamiento.
 */
export default function PaymentContextLayout({ children }: { children: ReactNode }) {
  return <SurfaceContext context="payment">{children}</SurfaceContext>
}
