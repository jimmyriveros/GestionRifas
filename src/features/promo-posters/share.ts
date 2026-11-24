/**
 * Compartir la boleta promocional con el cliente (D-269, BR-Y41..BR-Y45).
 *
 * PURO Y SIN `server-only`: lo usan la vista de compartir, la página que arma
 * el enlace y las pruebas. UNA sola definición del mensaje y del enlace, para
 * la ficha del cliente y para el detalle de una solicitud.
 *
 * EL ENLACE NO ES PARTE DEL TEXTO EDITABLE: se añade al final, una vez, como
 * el del grupo de WhatsApp (BR-W04). Así el vendedor puede borrar todo el texto
 * y el acceso al portal sigue ahí. Y no concede nada: abre «Mis boletas», que
 * pide ingresar y enseña solo lo de quien ingresa (BR-Y26).
 */

import { isValidWhatsappNumber, normalizeWhatsappNumber, whatsappUrl } from '@/lib/whatsapp'

import type { ShareCapableNavigator } from '@/features/weekly-results/share'

/** «Mis boletas» del comprador, filtrada por el vendedor y la rifa, solo las que siguen siendo suyas. */
export const PORTAL_TICKETS_PATH = '/comprador/boletas'

export function portalTicketsPath(sellerId: string, raffleId: string): string {
  const params = new URLSearchParams({ vendedor: sellerId, rifa: raffleId, vigencia: 'current' })
  return `${PORTAL_TICKETS_PATH}?${params.toString()}`
}

/**
 * El enlace absoluto, con el origen de confianza del proyecto (`siteUrl()`,
 * `NEXT_PUBLIC_SITE_URL`). Sin origen no hay enlace: nunca uno relativo, que
 * en WhatsApp no abre nada. Solo identificadores: ni nombres, ni teléfonos, ni
 * saldos, ni nada que sirva de credencial.
 */
export function portalTicketsUrl(
  origin: string,
  sellerId: string,
  raffleId: string,
): string | null {
  const base = origin.trim().replace(/\/+$/, '')
  if (!/^https?:\/\/[^/\s]+$/.test(base)) return null
  return `${base}${portalTicketsPath(sellerId, raffleId)}`
}

/** El texto con el que arranca cada envío. Breve, y verdadero sin abono o con un saldo. */
export function defaultShareBody(raffleName: string, withPortal: boolean): string {
  const lead = `Estas son tus boletas de ${raffleName}.`
  return withPortal
    ? `${lead} Puedes consultar la lista completa y el detalle de tus compras en tu portal.`
    : lead
}

/**
 * El mensaje que se copia y se comparte: el texto del vendedor, tal cual, y el
 * enlace al final UNA vez. Si el vendedor ya pegó el mismo enlace en el texto,
 * no se repite; si borró todo, el mensaje es solo el enlace.
 */
export function composeShareMessage(body: string, portalUrl: string | null): string {
  const text = body.trim()
  if (portalUrl === null || text.includes(portalUrl)) return text
  return text === '' ? portalUrl : `${text}\n\n${portalUrl}`
}

/** Qué puede hacer ESTE dispositivo con la imagen y el mensaje. */
export type ShareMode = 'files_and_text' | 'files_only' | 'none'

export function shareModeFor(
  nav: ShareCapableNavigator | undefined,
  file: File,
  title: string,
  text: string,
): ShareMode {
  if (!nav || typeof nav.share !== 'function' || typeof nav.canShare !== 'function') return 'none'
  try {
    if (!nav.canShare({ files: [file] })) return 'none'
  } catch {
    return 'none'
  }
  try {
    return nav.canShare({ files: [file], title, text }) ? 'files_and_text' : 'files_only'
  } catch {
    return 'files_only'
  }
}

/**
 * El chat de WhatsApp con el mensaje escrito, con los ayudantes del proyecto
 * (`lib/whatsapp`): el número se normaliza —diez cifras de Colombia ganan el
 * 57— y se valida. `null` si no sirve: entonces no se abre ningún chat.
 */
export function whatsappChatUrl(phone: string | null, message: string): string | null {
  if (!phone) return null
  const number = normalizeWhatsappNumber(phone)
  if (!number || !isValidWhatsappNumber(number)) return null
  return whatsappUrl(number, message)
}
