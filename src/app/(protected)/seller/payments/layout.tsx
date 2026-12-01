import type { ReactNode } from 'react'

import { SyncScope } from '@/features/realtime/components/SyncScope'

/**
 * Realtime Sync (D-280): «Mis pagos» y «Registrar abono» siguen al día cuando entra un pago.
 * Solo se vuelven a pedir las consultas de la pantalla abierta, nunca la aplicación.
 */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SyncScope entities={['payment']} />
    </>
  )
}
