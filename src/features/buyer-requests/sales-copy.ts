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
    description: 'Asigna las boletas y registra el dinero recibido.',
    titleClosed: 'Compra',
    descriptionClosed: 'Lo que pasó con las boletas de esta compra.',
    back: 'Volver a Ventas pendientes',
    reference: 'Referencia',
    referenceDetails: 'Referencia y fecha de la compra',
    startedAt: (when: string) => `Inició el ${when}`,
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
    tooMany: (total: number, max: number) =>
      `Esta compra tiene ${total.toLocaleString('es-CO')} boletas por atender: se confirman de a ${max}.`,
    resolvedBefore: (assigned: number, returned: number) =>
      [
        assigned > 0 ? plural(assigned, 'boleta ya asignada', 'boletas ya asignadas') : null,
        returned > 0 ? plural(returned, 'devuelta', 'devueltas') : null,
      ]
        .filter(Boolean)
        .join(' y ') + ' en una operación anterior.',
    closedValue: 'Valor de lo asignado',
    closedReceived: 'Recibido al confirmar',
    // El encabezado de la compra (Escenario 12, D-279): la fecha de creación de
    // la compra, a la vista, junto al cliente. Termina en la hora, que ya trae
    // su punto: la frase no lleva otro.
    purchaseLine: (count: number, when: string) =>
      `${plural(count, 'boleta', 'boletas')} · Compra del ${when}`,
  },

  // El panel temporal (Escenario 12, D-279). Cada plazo con su nombre: la
  // RESERVA vence y libera boletas; el PLAZO DE REVISIÓN no libera nada.
  timePanel: {
    label: 'Estado y plazos de la compra',
    reservation: 'Reserva temporal',
    review: 'Plazo de revisión',
    reviewEnded: 'Boletas protegidas',
    notFound: 'Pago no encontrado',
    confirmed: 'Compra confirmada',
    expired: 'Reserva vencida',
    cancelled: 'Compra cancelada',
    expiresIn: 'Vence en',
    remaining: 'Quedan',
    reviewOver: 'El plazo de revisión terminó.',
    reservationOver: 'La reserva terminó.',
    confirmedAt: (when: string) => `Confirmada el ${when}`,
    expiredAt: (when: string) => `Venció el ${when}`,
    cancelledAt: (when: string) => `Cancelada el ${when}`,
    protected: 'Las boletas siguen protegidas mientras se resuelve: este plazo no las libera.',
    canResend: 'El cliente puede reenviarte el comprobante.',
  },

  // Customer Context y Customer Resolution: el cliente, una sola vez, y sin elegir cuando no hay duda.
  client: {
    title: 'Cliente',
    existingCaption: 'Cliente existente',
    newCaption: 'Se agregará a tus clientes',
    existing: 'Ya forma parte de tus clientes.',
    willBeAdded: 'Se agregará a tus clientes al confirmar la venta.',
    contactLabel: (name: string) => `Contacto de ${name}`,
    change: '¿Ya lo tienes como cliente?',
    changeHide: 'Dejarlo como cliente nuevo',
    severalLinked:
      'Esta cuenta está vinculada con varios de tus clientes. Elige a cuál van las boletas.',
    missing: 'Elige el cliente al que van las boletas.',
  },

  editor: {
    title: 'Boletas de la compra',
    caption: 'Registra únicamente el dinero que ya recibiste.',
    help: 'Escribe en cada boleta el dinero que ya está en tu cuenta: todo, una parte o $0 si le fías. Si son varias, puedes repartir un pago y ajustar cada valor después. El total se calcula solo.',
    helpTopic: 'cómo confirmar la venta',
    optionsTitle: 'Qué hacer con esta boleta',
    optionAssign: 'Asignar en esta venta',
    optionKeep: 'Dejar pendiente',
    optionReturn: 'Devolver al catálogo',
    changePrice: 'Cambiar precio de venta',
    changePriceAria: (numbers: string) => `Cambiar el precio de venta de la boleta ${numbers}`,
    raffleClosed: 'La rifa ya no está activa: no se pueden asignar boletas, solo devolverlas.',
    nothing: 'Todas las boletas quedan pendientes: elige al menos una para asignar o devolver.',
    distributed: (amount: number, count: number) =>
      `${formatCOP(amount)} repartidos entre ${plural(count, 'boleta', 'boletas')}.`,
  },

  price: {
    title: 'Precio de venta',
    caption: (numbers: string, rafflePrice: number) =>
      `Boleta ${numbers} · Precio de la rifa ${formatCOP(rafflePrice)}`,
    label: 'Precio acordado',
    hint: (min: number) =>
      `Puedes rebajarlo hasta ${formatCOP(min)}. La rebaja sale de tu ganancia.`,
    outOfRange: (min: number, max: number) =>
      `Escribe un precio entre ${formatCOP(min)} y ${formatCOP(max)}.`,
    belowReceived: (received: number) =>
      `Ya escribiste ${formatCOP(received)} recibidos en esta boleta: con este precio tendrás que corregirlo antes de confirmar.`,
    apply: 'Aplicar precio',
    cancel: 'Cancelar',
  },

  summary: {
    title: 'Resumen de la venta',
    received: 'Total recibido',
    balance: 'Saldo pendiente',
    unassigned: 'Sin asignar ahora',
    noPayment: 'Sin abono: las boletas se asignan y queda el saldo completo.',
    review: 'Revisar y confirmar',
    reviewReturn: 'Revisar y devolver',
    check:
      'Confirma que este dinero ya está en tu cuenta. Un comprobante que te envíen no registra el pago.',
    atomic: 'Se guarda todo junto: si algo falla, no se guarda nada.',
  },

  review: {
    title: 'Revisa la venta',
    subtitle: (client: string, count: number, isNew: boolean) =>
      `${client}${isNew ? ' (cliente nuevo)' : ''} · ${plural(count, 'boleta', 'boletas')}`,
    subtitleReturn: (count: number) =>
      `${plural(count, 'boleta vuelve', 'boletas vuelven')} a tu catálogo`,
    assigned: (client: string) => `Se asignan a ${client}`,
    kept: 'Quedan pendientes',
    returned: 'Vuelven a tu catálogo',
    keptCaption: 'No se asigna ahora',
    returnedCaption: 'Vuelve a tu catálogo',
    value: 'Valor de las boletas',
    received: 'Total recibido',
    balance: 'Saldo pendiente',
    noPayment: (client: string, balance: number) =>
      `Las boletas se asignarán a ${client} sin abono: quedará pendiente su valor de ${formatCOP(balance)}.`,
    onlyReturn: 'No se asignan boletas ni se registra dinero.',
    confirm: 'Confirmar venta',
    confirmReturn: 'Devolver boletas',
  },

  success: {
    title: '¡Venta confirmada!',
    partialTitle: 'Venta parcialmente confirmada',
    returnedTitle: 'Boletas devueltas al catálogo',
    lead: (count: number, client: string) =>
      `${plural(count, 'boleta asignada', 'boletas asignadas')} a ${client}.`,
    returnedLead: (count: number) =>
      `${plural(count, 'boleta volvió', 'boletas volvieron')} a tu catálogo.`,
    alsoReturned: (count: number) =>
      `Además, ${plural(count, 'boleta volvió', 'boletas volvieron')} a tu catálogo.`,
    existingClient: 'Ya formaba parte de tus clientes.',
    newClient: (name: string) => `Agregamos a ${name} a tus clientes.`,
    already: 'Esta operación ya estaba guardada: no se repitió nada, ni la venta ni el abono.',
    listTitle: 'Resultado de las boletas',
    received: 'Recibido',
    returnedRow: 'Volvió a tu catálogo',
    pending: (count: number) =>
      count === 1
        ? 'Queda 1 boleta por atender en esta compra.'
        : `Quedan ${count.toLocaleString('es-CO')} boletas por atender en esta compra.`,
    continuePending: 'Atender las pendientes',
    share: 'Compartir boletas con el cliente',
    shareAria: (client: string) => `Compartir boletas con ${client}`,
    preparing: 'Actualizando la venta…',
    back: 'Volver a Ventas pendientes',
    more: (reference: string, method: string | null, date: string | null) =>
      [`Referencia ${reference}`, method, date].filter(Boolean).join(' · '),
  },

  share: {
    title: 'Compartir boletas',
    description: 'Revisa la imagen y el mensaje antes de compartir.',
    backToSuccess: 'Volver a la venta confirmada',
    backToPurchase: 'Volver a la compra',
    open: 'Compartir boletas con el cliente',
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

  after: {
    viewClient: 'Ver el cliente',
    viewTickets: 'Ver sus boletas',
  },
} as const

/**
 * «Resolver sin venta» (V2-P-18, D-287): una boleta de una compra con el pago
 * avisado. Cada texto dice lo que pasa con la boleta y con el dinero, que es lo
 * único que el vendedor no puede deducir de la pantalla (Anexo A).
 */
export const RESOLVE_COPY = {
  menu: {
    option: 'Resolver sin venta',
    hint: 'Tu cliente avisó de un pago. Elige qué pasó con su dinero antes de devolverla.',
    refundOption: 'Confirmar que devolviste el dinero',
    refundHint: 'Registra cómo le devolviste el dinero. Después la boleta vuelve al catálogo.',
  },
  title: 'Resolver sin venta',
  /** Con la devolución pendiente, el diálogo se llama como la opción que lo abre. */
  refundTitle: 'Confirmar que devolviste el dinero',
  subtitle: (label: string) => `Boleta ${label}`,
  question: '¿Qué pasó con el dinero de esta boleta?',
  /**
   * Cada pista dice CUÁNDO elegirla; lo que pasa después lo dice la consecuencia,
   * junto a los botones. Así ninguna frase se repite en el diálogo.
   */
  kinds: {
    payment_not_found: {
      title: 'No encontré el pago',
      hint: 'El dinero no llegó a tus cuentas.',
    },
    receipt_incorrect: {
      title: 'El comprobante no es válido',
      hint: 'No corresponde a un pago que te haya llegado.',
    },
    agreed_cancellation: {
      title: 'Acordamos cancelarla',
      hint: 'Tu cliente y tú acordaron no seguir con la compra.',
    },
    refund_pending: {
      title: 'Recibí dinero y lo voy a devolver',
      hint: 'Se lo devuelves tú, por fuera de Rifas.',
    },
  },
  needsFlag: '¿El dinero no llegó? Primero toca «No encuentro el pago» en la compra.',
  reason: 'Motivo',
  reasonHint: 'Queda guardado en el historial de la compra. Tu cliente no lo ve.',
  /** UNA confirmación por decisión: la que la base exige para ese caso (0099). */
  confirmation: {
    notFound: 'Revisé mis cuentas y no encontré dinero de esta compra',
    agreed: 'No recibí dinero por esta boleta',
    refundPending: 'Revisé mis cuentas y el dinero sí llegó',
  },
  evidence: 'Cómo devolviste el dinero',
  evidenceHint:
    'El medio y la referencia, por ejemplo: Nequi, M123456. Queda en el historial de la compra; tu cliente no lo ve.',
  consequence: {
    release:
      'La boleta vuelve al catálogo y otra persona podrá comprarla. No se registra ningún pago.',
    refundPending:
      'La boleta sigue protegida hasta que confirmes la devolución. No se registra ningún pago ni cambia ningún saldo.',
    refundDone: 'La boleta vuelve al catálogo y otra persona podrá comprarla.',
  },
  confirm: {
    release: 'Devolver al catálogo',
    refundPending: 'Guardar devolución pendiente',
    refundDone: 'Confirmar devolución',
  },
  back: 'Volver',
  saving: 'Guardando…',
  done: {
    returned: (label: string) => `La boleta ${label} volvió al catálogo.`,
    refund_pending: (label: string) => `La boleta ${label} quedó con la devolución pendiente.`,
    refunded: (label: string) => `Devolución confirmada. La boleta ${label} volvió al catálogo.`,
    already_resolved: (label: string) =>
      `La boleta ${label} ya estaba resuelta. No se repitió nada.`,
  },
  lost: 'No pudimos confirmar si se guardó. Vuelve a intentarlo: si ya se había guardado, no se repite.',
  /** Bajo la boleta, mientras espera la devolución. */
  pendingNote: 'Devolución de dinero pendiente. La boleta sigue protegida.',
  helpTopic: 'cómo resolver una boleta sin venta',
} as const
