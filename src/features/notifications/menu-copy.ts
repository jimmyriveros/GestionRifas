/**
 * Los textos de la bandeja de avisos, comunes a los portales (D-093, D-281).
 * El texto de CADA aviso vive en `text.ts`.
 */
export const NOTIFICATION_MENU_COPY = {
  title: 'Novedades',
  labelNone: 'Novedades: no tienes avisos sin leer',
  labelUnread: (n: number) => `Novedades: ${n} sin leer`,
  markAll: 'Marcar como leídas',
  unreadSuffix: ' · Sin leer',
  /** La acción del aviso discreto que anuncia una novedad con la pantalla abierta. */
  open: 'Ver',
  emptyStaff: 'Aquí verás lo que pase en tu equipo.',
  emptyBuyer:
    'Aquí verás las novedades de tus compras: cuando tu vendedor confirme una, registre un abono o necesite algo de ti.',
} as const

/**
 * Los avisos internos que se anuncian al llegar con la pantalla abierta: los de
 * compras del catálogo, que piden hacer algo. Los demás cuentan algo que ya pasó
 * y esperan en la campana.
 */
export function isLiveStaffNotification(kind: string): boolean {
  return (
    kind.startsWith('buyer_request.') ||
    kind.startsWith('buyer_purchase.') ||
    kind === 'sales.attention_escalation'
  )
}
