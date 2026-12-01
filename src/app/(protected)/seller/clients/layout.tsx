import type { ReactNode } from 'react'

import { SyncScope } from '@/features/realtime/components/SyncScope'

/**
 * Realtime Sync (D-280): «Mis clientes» y la ficha de un cliente siguen al día cuando se le asigna una boleta o entra un abono.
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
