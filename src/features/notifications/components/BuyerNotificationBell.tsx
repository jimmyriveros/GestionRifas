import { BellIcon } from 'lucide-react'

import { markBuyerNotificationsRead } from '../buyer-actions'
import { getBuyerNotificationFeed } from '../buyer-queries'
import { NOTIFICATION_MENU_COPY } from '../menu-copy'
import { buyerNotificationHref, buyerNotificationMessage } from '../text'
import { NotificationMenu } from './NotificationMenu'

/**
 * La campana del portal del comprador (D-281, BR-Y98, V2-P-09).
 *
 * Es LA MISMA bandeja de los portales internos, con los avisos de su cuenta y la
 * piel del catálogo. Funciona sin ningún permiso del navegador: el aviso en el
 * teléfono es una mejora aparte y opcional.
 *
 * A diferencia de la interna, se pinta también vacía: quien compra por primera
 * vez tiene que poder ver dónde le van a llegar las novedades.
 *
 * Si la lectura falla, no aparece y el portal sigue funcionando.
 */
export async function BuyerNotificationBell() {
  let feed
  try {
    feed = await getBuyerNotificationFeed()
  } catch {
    return null
  }

  return (
    <NotificationMenu
      items={feed.items.map((item) => ({
        id: item.id,
        message: buyerNotificationMessage(item.kind, item.data),
        href: buyerNotificationHref(item.entityType, item.entityId),
        createdAt: item.createdAt,
        isRead: item.isRead,
        live: true,
      }))}
      unreadCount={feed.unreadCount}
      icon={<BellIcon className="size-5" aria-hidden />}
      emptyText={NOTIFICATION_MENU_COPY.emptyBuyer}
      markRead={markBuyerNotificationsRead}
    />
  )
}
