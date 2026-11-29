import { formatCOP } from '@/lib/money'

import { plural } from '@/features/buyers/copy'

/**
 * Los textos de «Carritos» del vendedor (D-263), juntos (Anexo B).
 *
 * El vendedor lee aqui las solicitudes que le llegan desde su catalogo. Tres
 * cosas que la pantalla no enseña sola y que estos textos dicen:
 *
 *   · Asignar termina la reserva y la boleta pasa a ser una venta, con o sin
 *     abono. Devolver la deja otra vez en su catalogo.
 *   · El dinero lo confirma el vendedor en su cuenta: un comprobante que le
 *     manden no registra nada (BR-Y23).
 *   · Elegir «un cliente que ya tengo» le propone a la persona ver sus compras
 *     anteriores; no se las enseña hasta que ella acepte (BR-Y17).
 */
export const SELLER_REQUEST_COPY = {
  listTitle: 'Carritos',
  listDescription: 'Las solicitudes que te envían desde tu catálogo. Atiéndelas boleta por boleta.',
  emptyTitle: 'Todavía no te han enviado solicitudes',
  emptyDescription:
    'Cuando alguien envíe su carrito desde tu catálogo, aparecerá aquí y te avisaremos.',
  emptyFilteredTitle: 'No hay solicitudes con estos filtros',
  emptyFilteredDescription: 'Cambia o limpia los filtros para ver las demás.',
  searchLabel: 'Buscar',
  searchPlaceholder: 'Referencia o nombre',
  openFilter: 'Abiertas',
  openAria: (reference: string, buyerName: string) =>
    'Abrir la solicitud ' + reference + ' de ' + buyerName,
  columns: {
    reference: 'Referencia',
    buyer: 'Quien la envió',
    raffle: 'Rifa',
    date: 'Enviada',
    tickets: 'Boletas',
    state: 'Estado',
    expires: 'Reserva hasta',
  },
  ticketsSummary: (total: number, assigned: number, pending: number) =>
    `${plural(total, 'boleta', 'boletas')} · ${plural(assigned, 'asignada', 'asignadas')} · ${plural(pending, 'pendiente', 'pendientes')}`,

  detailTitle: 'Solicitud',
  contactTitle: 'Quien compra',
  contactNote: 'Son los datos con los que inició la compra.',
  callWhatsapp: 'Escribirle por WhatsApp',
  buyerWhatsappMessage: (buyerName: string, reference: string) =>
    `Hola, ${buyerName.split(' ')[0]}. Te escribo por tu compra ${reference}.`,
  reservedUntil: 'Reservadas hasta las',
  reservationEnded: 'La reserva terminó. Las boletas pendientes ya se ven otra vez en tu catálogo.',

  clientTitle: 'Cliente de tu cartera',
  clientFixed: (name: string) => `Las boletas de esta solicitud se asignan a ${name}.`,
  clientProposed: 'Le propusiste ver sus compras anteriores contigo; todavía no ha respondido.',
  clientRejected: 'No aceptó ver sus compras anteriores: solo ve las de sus solicitudes.',
  clientQuestion: '¿A qué cliente de tu cartera van estas boletas?',
  clientLinked: (name: string) => `${name} (ya vinculado con esta cuenta)`,
  clientNew: 'Cliente nuevo con los datos de la solicitud',
  clientNewHint: 'Se crea en tu cartera con su nombre, su celular y su correo.',
  clientExisting: 'Es un cliente que ya tengo',
  clientExistingHint:
    'Le propondremos ver sus compras anteriores contigo. Las verá solo si acepta desde su cuenta.',
  clientSearchEmpty: 'No encontramos clientes con ese nombre o teléfono.',

  linesTitle: 'Boletas de la compra',
  lineFilter: 'Mostrar',
  linePending: 'Pendientes',
  lineAll: 'Todas',
  noPendingLines:
    'Ya atendiste todas las boletas de esta solicitud. En «Mostrar», elige «Todas» para verlas.',
  decision: {
    keep: 'Dejar pendiente',
    assign: 'Asignar',
    return: 'Devolver al catálogo',
  },
  decisionLabel: (numbers: string) => `Qué hacer con la boleta ${numbers}`,
  unavailable: 'Ya no está disponible: solo puedes devolverla para cerrar esta línea.',
  amountLabel: 'Valor recibido',
  amountNone: 'Sin abono',
  amountFull: 'Pago completo',
  priceLabel: 'Precio de venta',
  priceHint: (min: number, max: number) =>
    `Puedes rebajarlo hasta ${formatCOP(min)}. Precio de la rifa: ${formatCOP(max)}.`,
  assigned: (amount: number) =>
    amount > 0 ? `Asignada con ${formatCOP(amount)}` : 'Asignada sin abono',
  returned: 'Devuelta al catálogo',

  bulkTitle: 'Para todas las pendientes de esta página',
  bulkAssignUnpaid: 'Asignar sin abono',
  bulkAssignPaid: 'Asignar con pago completo',
  bulkReturn: 'Devolver todas',
  bulkClear: 'Limpiar',

  paymentTitle: 'Datos del abono',
  paymentMethod: 'Forma de pago',
  paymentDate: 'Fecha del abono',
  paymentNotes: 'Nota del abono (opcional)',
  paymentNotesHint: 'Solo la ves tú. Quien compró no la ve.',

  review: 'Revisar y guardar',
  nothingChosen: 'Elige qué hacer con al menos una boleta.',
  summaryTitle: 'Revisa antes de guardar',
  summaryAssigned: (count: number) => plural(count, 'boleta asignada', 'boletas asignadas'),
  summaryUnpaid: (count: number) => plural(count, 'sin abono', 'sin abono'),
  summaryPartial: (count: number) => plural(count, 'con abono', 'con abono'),
  summaryPaid: (count: number) => plural(count, 'pagada', 'pagadas'),
  summaryLine: (ticket: string, price: number, received: number) =>
    `${ticket} · ${formatCOP(price)} · recibido ${formatCOP(received)}`,
  summaryReturned: (count: number) =>
    plural(count, 'boleta vuelve', 'boletas vuelven') + ' a tu catálogo',
  summaryReceived: 'Dinero recibido',
  summaryClient: 'Cliente',
  summaryMethod: 'Forma de pago',
  summaryCheck:
    'Confirma que este dinero ya está en tu cuenta. Un comprobante que te envíen no registra el pago.',
  summaryAtomic: 'Se guarda todo junto: si algo falla, no se guarda nada.',
  back: 'Volver',
  confirm: 'Confirmar y guardar',
  confirming: 'Guardando…',
  saved: (assigned: number, returned: number) =>
    [
      assigned > 0 ? plural(assigned, 'boleta asignada', 'boletas asignadas') : null,
      returned > 0 ? plural(returned, 'boleta devuelta', 'boletas devueltas') : null,
    ]
      .filter(Boolean)
      .join(' y ') + '.',
  alreadySaved: 'Esta operación ya se había guardado. No se repitió nada.',
  /**
   * Lo que quedó guardado, dicho ARRIBA de la lista después de confirmar (D-269,
   * BR-Y41). Sale de lo que respondió la base, no de lo que se eligió en el
   * formulario. Cuenta lo de ESTA operación: el afiche, en cambio, enseña todas
   * las boletas que el cliente tiene hoy (`PROMO_SHARE_COPY.scope`).
   */
  result: {
    title: 'Operación guardada',
    alreadyTitle: 'Esta operación ya estaba guardada',
    already: 'No se repitió nada: ni la venta ni el abono.',
    assigned: (count: number, client: string | null) =>
      client
        ? `${plural(count, 'boleta asignada', 'boletas asignadas')} a ${client}.`
        : `${plural(count, 'boleta asignada', 'boletas asignadas')}.`,
    returned: (count: number) =>
      `${plural(count, 'boleta devuelta', 'boletas devueltas')} al catálogo.`,
    received: (amount: number) => `Recibiste ${formatCOP(amount)}.`,
    noPayment: 'Sin abono.',
    pending: (count: number) =>
      count === 1
        ? 'Queda 1 boleta por atender en esta compra.'
        : `Quedan ${count.toLocaleString('es-CO')} boletas por atender en esta compra.`,
    done: 'Ya no quedan boletas por atender en esta compra.',
    shareHint: 'Puedes preparar la imagen y el mensaje para el cliente.',
    /** Mientras llegan los datos de la página recargada: el afiche ya incluye esta operación. */
    preparing: 'Actualizando la solicitud…',
    /** Una respuesta que no llegó: no se sabe si se guardó, y repetir no duplica nada. */
    lost: 'No pudimos confirmar si la operación se guardó. Vuelve a tocar «Confirmar y guardar»: si ya se había guardado, no se repite nada.',
  },
  myTicketsNotice: (count: number) =>
    count === 1
      ? 'Tienes 1 compra en proceso desde tu catálogo. Sus boletas están reservadas: atiéndela en «Ventas pendientes».'
      : `Tienes ${count.toLocaleString('es-CO')} compras en proceso desde tu catálogo. Sus boletas están reservadas: atiéndelas en «Ventas pendientes».`,
  myTicketsNoticeAction: 'Ver ventas pendientes',
  // El detalle de una boleta reservada por una solicitud: no se vende desde ahí.
  reservedNote: (reference: string) =>
    `Esta boleta está reservada por la compra ${reference}, que iniciaron desde tu catálogo. Atiéndela en «Ventas pendientes».`,
  reservedAction: 'Ver la compra',
} as const

/**
 * La reserva de las solicitudes del catalogo en la ficha de una rifa (D-263,
 * BR-Y11). Es OTRA cosa que los apartados de los vendedores —30 minutos, con
 * cupo y una extension—, y por eso el titulo dice de donde vienen.
 */
export const RESERVATION_SETTINGS_COPY = {
  title: 'Reserva de las solicitudes del catálogo',
  duration: (minutes: number) =>
    `Cuando alguien envía su carrito, sus boletas quedan reservadas ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}.`,
  noExtension: 'La reserva no se alarga sola.',
  extensionPlanned: (minutes: number, max: number) =>
    `Prórrogas guardadas para más adelante: ${max} de ${minutes} minutos. Todavía no se aplican.`,
  review: (hours: number) =>
    `Cuando alguien avisa que pagó, sus boletas siguen reservadas hasta ${hours} ${hours === 1 ? 'hora' : 'horas'} mientras el vendedor revisa el pago.`,
  reviewAfter:
    'Pasado ese plazo no se liberan solas: el vendedor recibe un aviso para revisar esa compra.',
  onlyOwner: 'Solo el dueño puede cambiarla.',
  change: 'Cambiar',
  changeSubject: 'la reserva de las solicitudes del catálogo',
  dialogTitle: 'Reserva de las solicitudes',
  dialogDescription:
    'Vale para las solicitudes que lleguen desde ahora. Las que ya se enviaron conservan su hora.',
  durationLabel: 'Minutos de reserva',
  durationHint: 'Entre 5 y 180 minutos.',
  extensionLabel: 'Minutos de cada prórroga (para más adelante)',
  extensionHint: 'Se guarda, pero todavía no se aplica.',
  maxExtensionsLabel: 'Prórrogas posibles (para más adelante)',
  maxExtensionsHint: 'De 0 a 10. Todavía no se aplican.',
  reviewLabel: 'Horas para revisar un pago',
  reviewHint: 'Entre 1 y 168 horas (7 días). Vale para los pagos que se avisen desde ahora.',
  cancel: 'Cancelar',
  save: 'Guardar cambios',
  saving: 'Guardando…',
  saved: 'Los cambios fueron guardados.',
} as const
