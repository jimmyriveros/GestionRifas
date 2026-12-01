import { BellIcon } from 'lucide-react'

import { markNotificationsRead } from '../actions'
import { isLiveStaffNotification, NOTIFICATION_MENU_COPY } from '../menu-copy'
import { getNotificationFeed } from '../queries'
import { notificationHref, notificationMessage } from '../text'
import { NotificationMenu } from './NotificationMenu'

/**
 * La campanita del encabezado.
 *
 * Componente de servidor: lee la bandeja en la misma pasada que pinta la
 * pantalla (D-093). Desde D-280 esa pasada se repite sola cuando llega un aviso
 * —Realtime Sync publica `notification` y el armazón se vuelve a pedir—, así que
 * el contador ya no espera a que alguien navegue.
 *
 * El texto y el destino de cada aviso se componen AQUÍ, en el servidor: al
 * navegador llega la frase, no los datos con que se armó.
 *
 * Si la consulta falla, la campanita no aparece y la pantalla sigue
 * funcionando: un aviso no puede impedirle a nadie vender una boleta.
 */
export async function NotificationBell() {
  let feed
  try {
    feed = await getNotificationFeed()
  } catch {
    return null
  }

  if (feed.items.length === 0 && feed.unreadCount === 0) {
    // Sin nada que contar todavia, la campanita seria un boton que no lleva a
    // ninguna parte. Aparece en cuanto hay algo.
    return null
  }

  return (
    <NotificationMenu
      items={feed.items.map((item) => ({
        id: item.id,
        message: notificationMessage(item.kind, item.data),
        href: notificationHref(item.kind, item.entityId, item.data),
        createdAt: item.createdAt,
        isRead: item.isRead,
        live: isLiveStaffNotification(item.kind),
      }))}
      unreadCount={feed.unreadCount}
      icon={<BellIcon className="size-5" aria-hidden />}
      emptyText={NOTIFICATION_MENU_COPY.emptyStaff}
      markRead={markNotificationsRead}
    />
  )
}
