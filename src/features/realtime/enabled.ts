import 'server-only'

import { buyerPortalEnabled } from '@/lib/buyer-portal'

/**
 * ¿Se abre el canal de Realtime Sync? (D-280)
 *
 * Vive detrás del MISMO interruptor que el resto de Purchase & Sales Experience
 * V2 (`RIFAS_BUYER_PORTAL`, BR-Y30, V2-D-08): hoy solo en local. Sin él, los
 * proveedores reciben `userId = null` y no abren ninguna conexión; las pantallas
 * siguen revalidándose al volver a ellas, como antes.
 *
 * `RIFAS_REALTIME_SYNC=off` lo apaga aunque el portal esté encendido: es la
 * salida rápida si el servicio de Realtime da problemas.
 */
export function realtimeSyncEnabled(): boolean {
  if (process.env.RIFAS_REALTIME_SYNC === 'off') return false
  return buyerPortalEnabled()
}
