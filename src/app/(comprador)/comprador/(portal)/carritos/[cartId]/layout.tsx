import type { ReactNode } from 'react'

import { SurfaceContext } from '@/features/brand-theme/components/SurfaceContext'

/**
 * Contexto de pago (B04.1, D-294; B05.4, D-299): el checkout del portal —la selección, la
 * cuenta y el total, con el botón para pagar— es la misma operación que el carrito del
 * catálogo, que ya va en este contexto. Aquí no va ninguna luz, patrón ni efecto de marca
 * (`--ds-effect-intensity: 0`), y mientras esté en pantalla tampoco se pinta la franja de la
 * cabecera. No cambia la disposición ni el comportamiento de la página.
 */
export default function PaymentContextLayout({ children }: { children: ReactNode }) {
  return <SurfaceContext context="payment">{children}</SurfaceContext>
}
