import type { ReactNode } from 'react'

import { SyncScope } from '@/features/realtime/components/SyncScope'

/**
 * Realtime Sync (D-280): el detalle de una boleta del comprador sigue al día cuando su vendedor registra un abono.
 * Solo se vuelven a pedir las consultas de la pantalla abierta, nunca la aplicación.
 */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SyncScope entities={['payment', 'ticket', 'purchase']} />
    </>
  )
}
