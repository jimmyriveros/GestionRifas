import type { ReactNode } from 'react'

import { SurfaceContext } from '@/features/brand-theme/components/SurfaceContext'

/**
 * Contexto de pago (B05.5, D-300; el mismo del abono del vendedor, B05.2): la cuenta de un
 * vendedor es donde el dueño registra entregas de dinero, premios pagados y cierres, así que no
 * lleva ninguna luz, patrón ni efecto de marca (`--ds-effect-intensity: 0`), y mientras está en
 * pantalla tampoco se pintan los de la página. La lista de cuentas sigue en el contexto operativo.
 * No cambia la disposición ni el comportamiento.
 */
export default function PaymentContextLayout({ children }: { children: ReactNode }) {
  return <SurfaceContext context="payment">{children}</SurfaceContext>
}
