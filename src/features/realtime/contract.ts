/**
 * Rifas Realtime Sync — el contrato de las señales (D-280, migración `0094`).
 *
 * UNA SEÑAL NO LLEVA DATOS. Dice que una entidad cambió —nada de nombres,
 * importes ni estados— y quien la recibe vuelve a pedir su pantalla con los
 * permisos de siempre. Por eso una señal repetida, atrasada o fuera de orden no
 * puede devolver una compra a un estado viejo: nunca trae un estado.
 *
 * Las publica la base (`sync_emit`, disparadores `sync_*`) cuando la transacción
 * confirma. El navegador solo escucha: no puede publicar.
 */

/** Lo que una pantalla puede pedir escuchar. La lista vive también en la `0094`. */
export const SYNC_ENTITIES = ['purchase', 'payment', 'ticket', 'notification', 'access'] as const

export type SyncEntity = (typeof SYNC_ENTITIES)[number]

export type SyncEvent = {
  /** Identificador único de la señal: sirve para descartar una repetida. */
  id: string
  /** Versión del contrato. */
  v: 1
  /** `{entidad}.changed`. */
  type: string
  entity: SyncEntity
  /** Una pista de qué registro cambió; `null` cuando son muchos. Nunca autoriza nada. */
  entityId: string | null
  /** Cuándo lo publicó la base (ISO). Informativo: el orden no decide nada. */
  at: string
}

/** El nombre del evento de Broadcast. */
export const SYNC_BROADCAST_EVENT = 'sync'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const SLUG = /^[a-z0-9][a-z0-9-]{2,80}$/

/** El canal privado de una persona. Lo autoriza la base con SU `auth.uid()`. */
export function userSyncTopic(userId: string): string | null {
  return UUID.test(userId) ? `sync:user:${userId.toLowerCase()}` : null
}

/** El canal de disponibilidad de un catálogo publicado. */
export function catalogSyncTopic(slug: string): string | null {
  return SLUG.test(slug) ? `sync:catalog:${slug}` : null
}

function isEntity(value: unknown): value is SyncEntity {
  return typeof value === 'string' && (SYNC_ENTITIES as readonly string[]).includes(value)
}

/**
 * Valida lo que llegó por el canal. Cualquier cosa que no sea una señal de este
 * contrato se descarta: lo recibido nunca se usa como dato de la pantalla.
 */
export function parseSyncEvent(payload: unknown): SyncEvent | null {
  if (typeof payload !== 'object' || payload === null) return null
  const raw = payload as Record<string, unknown>
  if (raw.v !== 1) return null
  if (typeof raw.id !== 'string' || !UUID.test(raw.id)) return null
  if (!isEntity(raw.entity)) return null
  const entityId =
    typeof raw.entity_id === 'string' && UUID.test(raw.entity_id) ? raw.entity_id : null
  return {
    id: raw.id,
    v: 1,
    type: typeof raw.type === 'string' ? raw.type : `${raw.entity}.changed`,
    entity: raw.entity,
    entityId,
    at: typeof raw.at === 'string' ? raw.at : '',
  }
}
