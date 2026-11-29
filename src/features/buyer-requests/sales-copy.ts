import { plural } from '@/features/buyers/copy'
import { formatCOP } from '@/lib/money'

/**
 * «Ventas pendientes» y el editor de pago del vendedor (D-275, BR-Y68..BR-Y78),
 * juntos (Anexo B). La ETAPA de cada compra se llama igual que para el comprador
 * (`PURCHASE_STAGE_LABELS`): una sola capa de presentación (D04). Aquí va lo que
 * el vendedor lee además: qué le toca a él.
 *
 * Tres cosas que estos textos no dejan suponer:
 *   · Que el comprador avisó de un pago NO es un pago: se comprueba en la cuenta.
 *   · Confirmar guarda todo junto o no guarda nada.
 *   · «No encuentro el pago» no devuelve boletas ni registra dinero.
 */
export const SELLER_SALES_COPY = {
  title: 'Ventas pendientes',
  description: 'Las compras de tus clientes que esperan algo: tu confirmación o su pago.',
  sections: {
    action: 'Por confirmar',
    actionHint: 'Avisaron de su pago. Compruébalo en tu cuenta y confirma la venta.',
    waiting: 'Pendientes de pago',
    waitingHint: 'Todavía no han avisado de un pago. No tienes que hacer nada.',
    installments: 'Abonos por registrar',
    installmentsHint: 'Avisaron de un abono a una boleta que ya es suya.',
    closed: 'Compras cerradas hace poco',
    closedHint: 'Vencieron sin pago o se cancelaron en los últimos 7 días. Ya no requieren nada.',
  },
  emptyTitle: 'Todo al día',
  emptyDescription: 'Las compras nuevas de tu catálogo aparecerán aquí, y te avisaremos.',
  // Lo que le toca al vendedor en cada etapa: una frase corta junto a la insignia.
  hint: {
    awaiting_payment: 'Esperando el pago del cliente',
    reported: 'Avisó de su pago: revísalo',
    attention: 'El plazo para revisarlo venció',
    attentionFlagged: 'Marcaste que no encuentras el pago',
  },
  card: {
    tickets: (count: number) => plural(count, 'boleta', 'boletas'),
    partial: (assigned: number) =>
      `${plural(assigned, 'ya asignada', 'ya asignadas')} · falta el resto`,
    openAria: (stage: string, buyerName: string) =>
      `Abrir la compra de ${buyerName}, ${stage.toLowerCase()}`,
    declaredAt: (when: string) => `Avisó el ${when}`,
    startedAt: (when: string) => `Inició el ${when}`,
    closedAt: (when: string) => `Cerrada el ${when}`,
  },
  installment: {
    label: (numbers: string, client: string | null) =>
      client ? `Boleta ${numbers} · ${client}` : `Boleta ${numbers}`,
    pending: (amount: number) => `Falta ${formatCOP(amount)}`,
    register: 'Registrar abono',
    registerAria: (numbers: string) => `Registrar el abono de la boleta ${numbers}`,
  },
  closedReason: {
    expired: 'Venció sin pago',
    buyer: 'La canceló el comprador',
    seller_inactive: 'Se canceló al dejar de vender',
    other: 'Boletas devueltas al catálogo',
  },

  detail: {
    title: 'Confirmar venta',
    titleClosed: 'Compra',
    back: 'Ventas pendientes',
    reference: 'Referencia',
    value: 'Valor de la compra',
    pendingValue: 'Valor por confirmar',
    // Termina en la fecha, que ya trae su punto («p. m.»): la frase no lleva otro.
    declared: (when: string) =>
      `Compruébalo en tu cuenta antes de confirmar: el aviso no es un pago. Avisó el ${when}`,
    awaiting: 'Todavía no ha avisado de un pago. Puedes confirmar la venta si ya te pagó.',
    overdue:
      'El plazo para revisar este pago venció. Sus boletas siguen protegidas hasta que lo resuelvas.',
    flagged:
      'Marcaste que no encuentras el pago. El comprador ya lo ve y puede reenviarte el comprobante; sus boletas siguen protegidas.',
    closedConfirmed: 'Ya atendiste todas las boletas de esta compra.',
    closedExpired: 'La reserva terminó sin pago y las boletas volvieron a tu catálogo.',
    closedCancelled: 'Esta compra se canceló y sus boletas volvieron a tu catálogo.',
  },

  // Customer Resolution: el cliente se resuelve solo cuando no hay duda.
  client: {
    title: 'Cliente',
    existing: 'Ya forma parte de tus clientes.',
    willBeAdded: 'Se agregará a tus clientes al confirmar la venta.',
    change: '¿Ya lo tienes como cliente?',
    changeHide: 'Dejarlo como cliente nuevo',
    severalLinked:
      'Esta cuenta está vinculada con varios de tus clientes. Elige a cuál van las boletas.',
    missing: 'Elige el cliente al que van las boletas.',
  },

  editor: {
    title: 'Pago recibido',
    hint: 'Escribe lo que de verdad ya está en tu cuenta. Con $0 la boleta se asigna sin abono.',
    markAllPaid: 'Marcar todas como pagadas',
    globalLabel: 'Monto total recibido',
    distribute: 'Distribuir',
    distributeHint: 'Se reparte por igual entre las boletas; después puedes cambiar cada monto.',
    distributed: (amount: number, count: number) =>
      `${formatCOP(amount)} repartidos entre ${plural(count, 'boleta', 'boletas')}.`,
    globalTooMuch: (max: number) =>
      `Ese monto supera el valor de las boletas (${formatCOP(max)}). Escribe ${formatCOP(max)} o menos.`,
    globalEmpty: 'Escribe el monto que recibiste.',
    amountLabel: (numbers: string) => `Recibido por la boleta ${numbers}`,
    amountAbovePrice: (price: number) =>
      `No puede pasar de ${formatCOP(price)}, el precio de la boleta.`,
    missing: (amount: number) => `Falta ${formatCOP(amount)}`,
    optionsAria: (numbers: string) => `Más opciones de la boleta ${numbers}`,
    optionAssign: 'Asignar en esta venta',
    optionKeep: 'Dejar pendiente',
    optionReturn: 'Devolver al catálogo',
    kept: 'Queda pendiente: no entra en esta venta.',
    returning: 'Vuelve a tu catálogo al confirmar.',
    unavailable: 'Ya no está disponible: solo puedes devolverla.',
    priceLabel: 'Precio de venta',
    totals: {
      value: 'Valor de las boletas',
      received: 'Total recibido',
      balance: 'Saldo que queda',
    },
    paymentDetails: 'Forma de pago, fecha y nota',
    confirm: 'Confirmar venta',
    confirmReturn: 'Devolver boletas',
    nothing: 'Todas las boletas quedan pendientes: elige al menos una para asignar o devolver.',
    raffleClosed: 'La rifa ya no está activa: no se pueden asignar boletas, solo devolverlas.',
    help: {
      toggle: '¿Cómo confirmo una venta?',
      items: [
        'Comprueba en tu cuenta el dinero que de verdad recibiste.',
        'Escribe lo recibido: todo, una parte, o nada si le fías.',
        'Confirma. Las boletas quedan a nombre de tu cliente y su saldo se actualiza.',
      ] as const,
    },
  },

  summary: {
    title: 'Revisa antes de confirmar',
    noPayment: 'Sin abono: las boletas se asignan y queda el saldo completo.',
    client: 'Cliente',
    clientNew: (name: string) => `${name} (cliente nuevo)`,
    received: 'Total recibido',
    balance: 'Saldo que queda',
    paid: (count: number) => plural(count, 'boleta pagada', 'boletas pagadas'),
    partial: (count: number) => plural(count, 'boleta abonada', 'boletas abonadas'),
    unpaid: (count: number) => plural(count, 'boleta sin pagar', 'boletas sin pagar'),
    returned: (count: number) =>
      `${plural(count, 'boleta vuelve', 'boletas vuelven')} a tu catálogo`,
    kept: (count: number) =>
      `${plural(count, 'boleta queda pendiente', 'boletas quedan pendientes')}`,
    check:
      'Confirma que este dinero ya está en tu cuenta. Un comprobante que te envíen no registra el pago.',
    atomic: 'Se guarda todo junto: si algo falla, no se guarda nada.',
    back: 'Volver',
    confirm: 'Confirmar y guardar',
    confirming: 'Guardando…',
  },

  exceptions: {
    open: 'Opciones de la compra',
    description: 'Úsalas solo si algo te impide confirmar la venta.',
    notFound: 'No encuentro el pago',
    notFoundHint:
      'El comprador verá que debe revisar o reenviar su comprobante. Sus boletas siguen protegidas y no se registra ningún pago.',
    notFoundPending: 'Guardando…',
    returnAll: 'Devolver todas al catálogo',
    returnAllHint: 'Deja las boletas listas para devolver; se guarda al confirmar.',
    close: 'Volver',
    flagOutcome: {
      flagged: 'Quedó marcada: el comprador ya ve que debe revisar su pago.',
      already_flagged: 'Ya la habías marcado.',
      not_declared: 'Esta compra no tiene un pago avisado.',
      closed: 'Esta compra ya está cerrada.',
      not_found: 'No encontramos esta compra.',
    } as Record<string, string>,
  },

  // Después de confirmar: a dónde ir sin crear una sección de «Mis ventas» (V2-P-07).
  after: {
    viewClient: 'Ver el cliente',
    viewTickets: 'Ver sus boletas',
    backToList: 'Volver a Ventas pendientes',
  },
} as const
