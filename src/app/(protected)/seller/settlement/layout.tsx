import type { ReactNode } from 'react'

import { SurfaceContext } from '@/features/brand-theme/components/SurfaceContext'

/**
 * Contexto de pago (B05.6, D-301; el mismo de la cuenta de un vendedor en el portal del dueño,
 * B05.5, y del abono del vendedor, B05.2): «Mi cierre de cuentas» y la cuenta con cada integrante
 * del equipo son donde el vendedor confirma devoluciones, registra premios pagados y entregas de
 * su equipo, y anula lo registrado, así que no llevan ninguna luz, patrón ni efecto de marca
 * (`--ds-effect-intensity: 0`), y mientras están en pantalla tampoco se pintan los de la página.
 * Vale para las tres formas de la pantalla (directo, a cargo de un equipo, integrante): todas
 * enseñan saldos y dejan registrar dinero. No cambia la disposición ni el comportamiento.
 */
export default function PaymentContextLayout({ children }: { children: ReactNode }) {
  return <SurfaceContext context="payment">{children}</SurfaceContext>
}
