import { plural } from '@/features/buyers/copy'
import { formatCOP } from '@/lib/money'

/**
 * «Registrar abono» (P02.1 §12, D-277): el abono posterior sobre boletas que ya
 * son del cliente. Usa el mismo editor que la venta del catálogo, con SU
 * transacción (`create_payment`), y estos textos (Anexo B).
 *
 * Lo que estos textos no dejan suponer: que lo que el cliente avisó desde su
 * portal es dinero recibido, ni que el resumen habla de todo lo que el cliente
 * ha pagado: habla del dinero NUEVO que se registra.
 */
export const INSTALLMENT_COPY = {
  title: 'Registrar abono',
  description: 'Registra el dinero recibido sobre boletas existentes.',
  chooseDescription: 'Selecciona al cliente que hizo el pago.',
  /** La flecha junto al título dice a dónde vuelve (V2-P-16, D-278). */
  backTo: {
    ticket: 'Volver a la boleta',
    client: 'Volver al cliente',
    payments: 'Volver a Mis pagos',
    dashboard: 'Volver al panel',
  },
  customerCaption: (raffles: readonly string[]) =>
    raffles.length === 1 ? `Cliente · ${raffles[0]}` : 'Cliente',
  contactLabel: (name: string) => `Contacto de ${name}`,
  whatsapp: 'Abrir WhatsApp',
  whatsappAria: (name: string) => `Abrir WhatsApp con ${name}`,
  change: 'Cambiar de cliente',
  sectionOne: 'Boleta seleccionada',
  sectionMany: 'Boletas con saldo',
  caption: 'Escribe cuánto recibiste en cada boleta.',
  help: 'Escribe en cada boleta el dinero que ya está en tu cuenta. Si te pagó varias, puedes repartir un pago y ajustar cada valor después. El precio de venta no cambia: solo baja el saldo.',
  helpTopic: 'cómo registrar el abono',
  addOthers: 'Agregar otras boletas',
  addTitle: 'Agregar otras boletas',
  addDescription: 'Boletas de este cliente que todavía tienen saldo.',
  addOne: 'Agregar',
  addOneAria: (numbers: string) => `Agregar la boleta ${numbers}`,
  addLine: (price: number, balance: number) =>
    `Precio de venta ${formatCOP(price)} · Saldo ${formatCOP(balance)}`,
  addDone: 'Listo',
  added: (numbers: string) => `Boleta ${numbers} agregada.`,
  remove: 'Quitar del abono',
  removeAria: (numbers: string) => `Quitar la boleta ${numbers} del abono`,
  originNote: 'La que estabas viendo',
  /**
   * Sin respuesta del servidor no se sabe si quedó. Desde la 0098 el reintento con el
   * MISMO identificador es seguro: si ya se había guardado, devuelve ese abono (V2-P-17).
   */
  lost: 'No pudimos confirmar si el abono se guardó. Vuelve a tocar «Registrar abono»: si ya se había guardado, no se repite.',
  /** «¿Es un nuevo abono?» (V2-P-17, D-286): un abono igual en los últimos 10 minutos. */
  duplicate: {
    title: '¿Es un nuevo abono?',
    lead: (amount: number, client: string) =>
      `Hace unos minutos registraste un abono de ${formatCOP(amount)} para ${client}.`,
    when: (date: string, time: string) => `Registrado el ${date} a las ${time}`,
    ticketLine: (numbers: string, amount: number) => `Boleta ${numbers}: ${formatCOP(amount)}`,
    hint: 'Si es el mismo dinero, no lo registres otra vez: ya está guardado.',
    view: 'Ver abono anterior',
    confirm: 'Registrar otro abono',
    unknown:
      'Hace unos minutos registraste un abono igual para este cliente. Revisa su historial antes de registrar otro.',
  },
  /** El abono que el comprador avisó desde su portal: dinero por verificar, no recibido. */
  reported: (when: string) =>
    `Tu cliente avisó de un abono desde su portal el ${when} Compruébalo en tu cuenta: el aviso no es un pago, y aquí solo registras el dinero que de verdad recibiste.`,

  summary: {
    title: 'Resumen del abono',
    before: 'Saldo antes',
    received: 'Total a registrar',
    after: 'Saldo después del abono',
    empty: 'Escribe el dinero recibido en una o varias boletas.',
    review: 'Revisar abono',
  },

  review: {
    title: 'Revisa el abono',
    subtitle: (client: string, count: number) =>
      `${client} · ${plural(count, 'boleta', 'boletas')}`,
    value: 'Saldo antes',
    received: 'Total a registrar',
    balance: 'Saldo después del abono',
    confirm: 'Registrar abono',
    missingAfter: (amount: number) => `Quedan ${formatCOP(amount)}`,
  },

  success: {
    title: '¡Abono registrado!',
    lead: (client: string) => `Registraste un abono para ${client}.`,
    registered: 'Dinero registrado',
    balance: 'Saldo pendiente',
    listTitle: 'Boletas actualizadas',
    received: (amount: number) => `Abonaste ${formatCOP(amount)}`,
    paidOff: 'Pagada por completo',
    pendingAfter: (amount: number) => `Faltan ${formatCOP(amount)}`,
    /** Si la base no devolvió los saldos después de guardar, no se inventan. */
    noBalances: 'El abono quedó guardado. Abre la boleta para ver su saldo.',
    // El botón que vuelve dice a dónde: `backTo` (D-278).
    another: 'Registrar otro abono',
  },

  empty: {
    noClients: 'Nadie te debe dinero',
    noClientsText:
      'Todas tus boletas vendidas están pagadas. Cuando asignes una nueva, aparecerá aquí.',
    seeAvailable: 'Ver boletas disponibles',
    clientNotFound: 'Cliente no encontrado',
    clientNotFoundText: 'Ese cliente no existe o no está en tu cartera.',
    otherClient: 'Elegir otro cliente',
    noBalance: (name: string) => `${name} no tiene saldo pendiente`,
    noBalanceText: 'Todas sus boletas están pagadas.',
  },
} as const
