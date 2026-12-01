import 'server-only'

import { createClient } from '@/lib/supabase/server'

import type { NotificationFeed } from './queries'

/**
 * La bandeja de una cuenta de comprador (0095, BR-Y98).
 *
 * `buyer_notifications` no tiene acceso directo: la lee `buyer_notification_feed`,
 * que empieza por `require_buyer()` y devuelve solo lo de quien pregunta. Aquí no
 * viaja ningún identificador de cuenta.
 */
export type BuyerNotificationItem = {
  id: string
  kind: string
  entityType: string
  entityId: string | null
  data: Record<string, unknown>
  createdAt: string
  isRead: boolean
}

export type BuyerNotificationFeed = {
  items: BuyerNotificationItem[]
  unreadCount: NotificationFeed['unreadCount']
}

const FEED_SIZE = 10

export async function getBuyerNotificationFeed(): Promise<BuyerNotificationFeed> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_notification_feed', { p_limit: FEED_SIZE })
  if (error) throw error
  const rows = data ?? []
  return {
    items: rows.map((row) => ({
      id: row.id,
      kind: row.kind,
      entityType: row.entity_type,
      entityId: row.entity_id,
      data: (row.data ?? {}) as Record<string, unknown>,
      createdAt: row.created_at,
      isRead: row.read_at !== null,
    })),
    // Viaja en cada fila; sin filas no hay nada sin leer.
    unreadCount: Number(rows[0]?.unread_count ?? 0),
  }
}
