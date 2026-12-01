import type { ReactNode } from 'react'

import { SyncScope } from '@/features/realtime/components/SyncScope'

/**
 * Realtime Sync (D-280): el panel del vendedor sigue al día cuando cambia una boleta o entra un abono.
 * Solo se vuelven a pedir las consultas de la pantalla abierta, nunca la aplicación.
 */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SyncScope entities={['ticket', 'payment']} />
    </>
  )
}
