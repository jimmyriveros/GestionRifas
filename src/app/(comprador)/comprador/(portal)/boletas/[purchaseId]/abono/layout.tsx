import type { ReactNode } from 'react'

import { SurfaceContext } from '@/features/brand-theme/components/SurfaceContext'

/**
 * Contexto de pago (B04.1, D-294): aquí no va ninguna luz, patrón ni efecto de marca
 * (`--ds-effect-intensity: 0`). No cambia la disposición ni el comportamiento de la página.
 */
export default function PaymentContextLayout({ children }: { children: ReactNode }) {
  return <SurfaceContext context="payment">{children}</SurfaceContext>
}
