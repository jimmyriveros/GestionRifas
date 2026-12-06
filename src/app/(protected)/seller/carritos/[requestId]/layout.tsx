import type { ReactNode } from 'react'

import { SurfaceContext } from '@/features/brand-theme/components/SurfaceContext'

/**
 * Contexto de pago (B05.2, D-297): atender una venta pendiente es confirmarla y registrar lo que
 * el cliente pagó, así que aquí no va ninguna luz, patrón ni efecto de marca
 * (`--ds-effect-intensity: 0`), ni los de la página mientras esté en pantalla. No cambia la
 * disposición ni el comportamiento.
 */
export default function PaymentContextLayout({ children }: { children: ReactNode }) {
  return <SurfaceContext context="payment">{children}</SurfaceContext>
}
