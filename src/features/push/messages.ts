/**
 * Lo que se lee en la pantalla de un teléfono cuando llega un aviso
 * (BR-V05, D-191).
 *
 * **VIVE EN TYPESCRIPT Y NO EN LA BASE DE DATOS**, por lo mismo que el texto de
 * la campanita (I-030, D-093): la cola guarda **solo el tipo** de aviso, y la
 * frase se compone aquí al enviar. Así, mejorar una redacción es cambiar este
 * archivo, no aplicar una migración a producción — y, sobre todo, **no hay nada
 * personal que pueda escaparse por la cola**, porque la cola no lo tiene.
 *
 * EL AVISO ES GENÉRICO, Y ESA ES SU REGLA ENTERA. Se lee en una pantalla
 * bloqueada, en un teléfono que puede estar en la mano de otra persona: **ni
 * cuentas, ni números de cuenta, ni el mensaje del vendedor, ni nombres de
 * clientes, ni importes, ni saldos**. Dice que hay algo y a dónde ir; el
 * contenido se compone al abrir la aplicación, con sesión.
 *
 * PURO a propósito: ni sesión, ni base de datos, ni red. Se prueba como una
 * función, y hay una prueba que falla si alguien mete aquí un dato de alguien.
 */

export type PushMessage = {
  title: string
  body: string
  /** Ruta interna. El service worker comprueba que sea del mismo origen. */
  url: string
  /** Agrupa los repetidos: dos avisos iguales no llenan la pantalla. */
  tag: string
}

/** Lo que se manda cuando el tipo de aviso no lo conoce esta versión. */
const GENERICO: PushMessage = {
  title: 'Rifas',
  body: 'Tienes un aviso nuevo. Ábrelo para verlo.',
  url: '/',
  tag: 'rifas',
}

/**
 * El aviso de cada tipo. Hoy solo hay uno que salga del navegador.
 *
 * Nótese que **no recibe ningún dato**: no hay forma de que el nombre de un
 * cliente o un importe acabe aquí, porque la función no los ve. Es la misma
 * idea que hizo que las cuentas se añadieran solas al mensaje en vez de por un
 * marcador (BR-S07): lo que no existe no se puede romper. La solicitud de un
 * comprador (D-263) recibe solo su identificador, para el enlace.
 */
export function pushMessageFor(
  kind: string,
  entityId?: string | null,
  entityType?: string | null,
): PushMessage {
  // V2-P-19 (D-288): los avisos del COMPRADOR. Genéricos en la pantalla
  // bloqueada (BR-V05): ni valores, ni teléfonos, ni cuentas, ni el vendedor. Lo
  // que pasó se lee dentro, con sesión, y el enlace vuelve a comprobarla.
  const buyerUrl =
    entityId && UUID.test(entityId)
      ? entityType === 'ticket'
        ? `/comprador/boletas/${entityId}`
        : entityType === 'purchase'
          ? `/comprador/solicitudes/${entityId}`
          : '/comprador/boletas'
      : '/comprador/boletas'
  const buyerTag = entityId ? `buyer-${entityType ?? 'x'}-${entityId}` : 'buyer'
  switch (kind) {
    case 'purchase.confirmed':
      return {
        title: 'Tu compra fue confirmada',
        body: 'Abre Rifas para ver tus boletas.',
        url: buyerUrl,
        tag: buyerTag,
      }
    case 'purchase.partially_confirmed':
      return {
        title: 'Hay novedades en tu compra',
        body: 'Parte de tu compra fue confirmada. Abre Rifas para ver el detalle.',
        url: buyerUrl,
        tag: buyerTag,
      }
    case 'payment.registered':
    case 'payment.ticket_paid':
      return {
        title: 'Hay novedades en tus boletas',
        body: 'Abre Rifas para ver el detalle.',
        url: buyerUrl,
        tag: buyerTag,
      }
    case 'purchase.payment_not_found':
      return {
        title: 'Tu compra necesita atención',
        body: 'Abre Rifas para ver qué hacer.',
        url: buyerUrl,
        tag: buyerTag,
      }
    // V2-P-15 (D-292): otro vendedor lo atiende. Sin su nombre ni sus cuentas.
    case 'purchase.seller_changed':
      return {
        title: 'Hay novedades en tus boletas',
        body: 'Abre Rifas para ver quién te atiende ahora y dónde pagarle.',
        url: buyerUrl,
        tag: buyerTag,
      }
    case 'purchase.expired':
    case 'purchase.cancelled':
      return {
        title: 'Tu compra cambió',
        body: 'Abre Rifas para ver el detalle.',
        url: buyerUrl,
        tag: buyerTag,
      }
    case 'payment_reminder.due':
      return {
        title: 'Es hora de tu recordatorio',
        body: 'Abre Rifas para copiar el mensaje de cobro y pegarlo en tu grupo.',
        url: '/seller/settings/reminders',
        tag: 'payment-reminder',
      }
    // D-263: una solicitud nueva del catalogo. Ni quien la envio ni cuantas
    // boletas: solo que hay una y a donde ir. El identificador de la solicitud
    // no es un dato de nadie, y sin el se va a la lista.
    case 'buyer_request.submitted':
      return {
        // D-281: para el vendedor es una compra (D-275), y todavía no pide nada:
        // está pendiente de pago. Por eso el texto no apura.
        title: 'Tienes una compra nueva',
        body: 'Todavía está pendiente de pago. Abre Rifas para verla.',
        url: entityId && UUID.test(entityId) ? `/seller/carritos/${entityId}` : '/seller/carritos',
        tag: entityId ? `buyer-request-${entityId}` : 'buyer-request',
      }
    // D-272: el comprador indicó un pago. Ni quién ni cuánto: solo que hay algo
    // que verificar y a dónde ir. No dice que el dinero llegó.
    case 'buyer_request.payment_reported':
      return {
        title: 'Un comprador indicó un pago',
        body: 'Abre Rifas para verificarlo y confirmar la compra.',
        url: entityId && UUID.test(entityId) ? `/seller/carritos/${entityId}` : '/seller/carritos',
        tag: entityId ? `buyer-payment-${entityId}` : 'buyer-payment',
      }
    case 'buyer_request.review_overdue':
      return {
        title: 'Tienes una compra pendiente de revisar',
        body: 'Venció el plazo para revisar un pago. Abre Rifas para resolverla.',
        url: entityId && UUID.test(entityId) ? `/seller/carritos/${entityId}` : '/seller/carritos',
        tag: entityId ? `buyer-review-${entityId}` : 'buyer-review',
      }
    // D-281 (V2-P-13): el segundo recordatorio de la misma compra. Mismo `tag`
    // que el primero: en el teléfono lo sustituye, no se apila.
    case 'buyer_request.review_second_reminder':
      return {
        title: 'Sigue pendiente una compra por revisar',
        body: 'Abre Rifas para confirmar la venta o marcar que no encuentras el pago.',
        url: entityId && UUID.test(entityId) ? `/seller/carritos/${entityId}` : '/seller/carritos',
        tag: entityId ? `buyer-review-${entityId}` : 'buyer-review',
      }
    // El escalamiento por recuentos: ni de quién ni cuántas. Eso se lee dentro.
    case 'sales.attention_escalation':
      return {
        title: 'Hay compras que requieren atención',
        body: 'Abre Rifas para ver cuáles vendedores tienen compras sin resolver.',
        url: '/',
        tag: 'sales-escalation',
      }
    case 'buyer_purchase.payment_reported':
      return {
        title: 'Un cliente indicó un abono',
        body: 'Abre Rifas para verificarlo y registrarlo.',
        url: entityId && UUID.test(entityId) ? `/seller/tickets/${entityId}` : '/seller/tickets',
        tag: entityId ? `buyer-installment-${entityId}` : 'buyer-installment',
      }
    default:
      return GENERICO
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** El cuerpo cifrado que viaja: exactamente lo que el service worker sabe leer. */
export function pushPayloadJson(
  kind: string,
  entityId?: string | null,
  entityType?: string | null,
): string {
  return JSON.stringify(pushMessageFor(kind, entityId, entityType))
}
