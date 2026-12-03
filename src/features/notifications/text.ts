import { LOTTERY_LABELS, type LotteryCode } from '@/features/lottery/constants'
import { WEEKDAY_LABELS } from '@/lib/constants'
import { formatClockEs, formatLongDateEs, formatLongDateRangeEs } from '@/lib/dates'
import { ticketLabel } from '@/lib/tickets'

/**
 * El texto de cada aviso.
 *
 * TODOS los textos de avisos viven aqui, igual que los del recorrido guiado
 * viven en `tours.ts` (UX_COPY_GUIDELINES, Anexo B). La base de datos guarda
 * que paso y con que datos; la frase se arma aqui, para que mejorar una
 * redaccion sea cambiar este archivo y no aplicar una migracion a produccion
 * (I-030).
 *
 * Reglas de §13 de la guia: una idea por aviso, frase corta, sin lenguaje
 * tecnico. Nada de «sub-vendedor»: en pantalla todos son vendedores y unos
 * tienen equipo (Anexo A). «Ganador» no se usa: la plataforma detecta una
 * coincidencia numerica, no certifica el premio (BR-L15).
 */

export type NotificationKind =
  | 'team.member_added'
  | 'team.sale'
  | 'lottery.result'
  | 'lottery.schedule_change'
  | 'payment_reminder.due'
  | 'raffle_prize.changed'
  | 'raffle.dates_changed'
  | 'buyer_request.submitted'
  | 'buyer_request.payment_reported'
  | 'buyer_request.review_overdue'
  | 'buyer_request.payment_resent'
  | 'buyer_request.cancelled'
  | 'buyer_purchase.payment_reported'
  | 'buyer_request.review_second_reminder'
  | 'sales.attention_escalation'
  | 'seller.handover_received'

/** Los avisos de la bandeja de una cuenta de comprador (0095, BR-Y98). */
export type BuyerNotificationKind =
  | 'purchase.confirmed'
  | 'purchase.partially_confirmed'
  | 'purchase.tickets_returned'
  | 'purchase.payment_not_found'
  | 'purchase.expired'
  | 'purchase.cancelled'
  | 'payment.registered'
  | 'payment.ticket_paid'
  | 'purchase.refund_pending'
  | 'purchase.seller_changed'

type NotificationData = Record<string, unknown>

function text(data: NotificationData, key: string): string | null {
  const value = data[key]
  return typeof value === 'string' && value !== '' ? value : null
}

function count(data: NotificationData, key: string): number {
  const value = data[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function weekdayName(isoDate: string | null): string | null {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}/.test(isoDate)) return null
  const parts = isoDate.slice(0, 10).split('-').map(Number)
  const year = parts[0]
  const month = parts[1]
  const day = parts[2]
  if (year === undefined || month === undefined || day === undefined) return null
  const utc = new Date(Date.UTC(year, month - 1, day, 12))
  const weekday = utc.getUTCDay() === 0 ? 7 : utc.getUTCDay()
  // La lista vive en `constants.ts` (D-188): aqui se usa en minusculas porque
  // estos nombres van DENTRO de una frase, no encabezando un campo.
  return WEEKDAY_LABELS[weekday]?.toLowerCase() ?? null
}

function lotteryName(data: NotificationData): string {
  const code = text(data, 'lottery_code')
  if (code && code in LOTTERY_LABELS) {
    return LOTTERY_LABELS[code as LotteryCode]
  }
  return 'la lotería'
}

function boletasAsignadas(n: number): string {
  return n === 1 ? '1 boleta asignada antes del sorteo' : `${n} boletas asignadas antes del sorteo`
}

function boletasDisponibles(n: number): string {
  return n === 1 ? '1 boleta disponible' : `${n} boletas disponibles`
}

/**
 * «Una boleta coincide con este resultado» (BR-L15, BR-L19, D-203, I-126).
 *
 * EL RESULTADO VA PRIMERO Y LA COINCIDENCIA SE REFIERE A EL, no a «este
 * numero». Desde los premios configurables una boleta puede coincidir solo en
 * las TRES ULTIMAS cifras, y una frase que dijera «con este numero» le
 * atribuiria el numero entero. Nunca «ganador», «premiada» ni que tiene las
 * cuatro cifras: la plataforma detecta una coincidencia, no certifica un premio.
 *
 * Las cifras son de BOLETAS distintas (`confirm_lottery_result`, D-203), y la
 * frase concuerda con ellas: «una boleta que coincide», «2 boletas que
 * coinciden». El nombre del cliente es el de UNA de las vendidas: con varias se
 * dice asi, en vez de presentarlo como el dueno de todas.
 */
function lotteryResultMessage(data: NotificationData): string {
  const lottery = lotteryName(data)
  const number = text(data, 'winning_number')
  const draw = text(data, 'draw_number')
  const sold = count(data, 'sold_count')
  const available = count(data, 'available_count')
  const client = text(data, 'client_name')
  const drawBit = draw ? `, sorteo ${draw}` : ''
  const resultado = `Resultado de ${lottery}${drawBit}${number ? `: ${number}` : ''}.`
  const audience = text(data, 'audience')

  if (audience === 'staff') {
    const raffleCount = count(data, 'raffle_count')
    const raffleNames = Array.isArray(data.raffle_names)
      ? data.raffle_names.filter((name): name is string => typeof name === 'string' && name !== '')
      : []
    const raffleBit =
      raffleNames.length === 1
        ? `, en ${raffleNames[0]}`
        : raffleCount > 1
          ? `, en ${raffleCount} rifas`
          : ''
    const partes = [
      sold > 0 ? boletasAsignadas(sold) : null,
      available > 0 ? boletasDisponibles(available) : null,
    ].filter((parte): parte is string => parte !== null)
    if (partes.length === 0) return resultado
    const verbo = sold + available === 1 ? 'Coincide' : 'Coinciden'
    return `${resultado} ${verbo} con este resultado ${partes.join(' y ')}${raffleBit}.`
  }

  const asignadas =
    sold === 1 ? 'una boleta asignada que coincide' : `${sold} boletas asignadas que coinciden`
  const clientBit = !client
    ? ''
    : sold === 1
      ? ` Cliente: ${client}.`
      : ` Una de ellas es de ${client}.`

  if (sold > 0 && available > 0) {
    const disponibles = available === 1 ? 'otra disponible' : `otras ${available} disponibles`
    return `${resultado} Encontramos ${asignadas} con este resultado y tenías ${disponibles}.${clientBit}`
  }
  if (sold > 0) {
    return `${resultado} Encontramos ${asignadas} con este resultado.${clientBit}`
  }
  if (available > 0) {
    const disponibles =
      available === 1
        ? 'una boleta disponible que coincide'
        : `${available} boletas disponibles que coinciden`
    return `${resultado} Tenías ${disponibles} con este resultado.`
  }
  return resultado
}

function lotteryScheduleMessage(data: NotificationData): string {
  const lottery = lotteryName(data)
  const status = text(data, 'schedule_status')
  const reason = text(data, 'change_reason')
  const refDay = weekdayName(text(data, 'reference_date'))
  const officialDay = weekdayName(text(data, 'official_date'))

  if (status === 'schedule_conflict') {
    return 'La programación oficial requiere verificación.'
  }
  if (status === 'schedule_unverified') {
    return 'Horario por confirmar.'
  }
  if (status === 'suspended') {
    return `El sorteo de ${lottery} está suspendido. No se buscarán coincidencias hasta nueva confirmación.`
  }
  if (status === 'cancelled') {
    return `No habrá sorteo de ${lottery} para esta fecha de referencia. No se buscarán coincidencias.`
  }
  if (status === 'rescheduled_earlier' && refDay && officialDay) {
    return `El sorteo de ${lottery} correspondiente al ${refDay} se jugará anticipadamente el ${officialDay}.`
  }
  if (status === 'rescheduled_later' && refDay && officialDay) {
    return `El sorteo de ${lottery} correspondiente al ${refDay} se jugará el ${officialDay}, según la programación oficial.`
  }
  if (status === 'scheduled' && reason === 'holiday' && refDay) {
    return `El sorteo de ${lottery} se juega el ${refDay}, aunque es festivo, según la programación oficial.`
  }
  return `La fecha del sorteo de ${lottery} cambió según la programación oficial.`
}

/**
 * «Es hora de tu recordatorio» (BR-S10, BR-V01, D-189).
 *
 * DICE CUAL DE SUS RECORDATORIOS ES, porque un vendedor puede tener hasta
 * catorce y un aviso que no los distinga no ayuda a nadie. Y dice que hacer,
 * que es lo que convierte el aviso en algo accionable.
 *
 * NO NOMBRA A NINGUN CLIENTE, NO DICE NINGUN SALDO Y NO DICE NINGUN IMPORTE
 * (BR-S09): ni aqui ni en el mensaje que se va a pegar en el grupo.
 */
function paymentReminderDueMessage(data: NotificationData): string {
  const weekday = data.weekday
  const day = typeof weekday === 'number' ? WEEKDAY_LABELS[weekday]?.toLowerCase() : null
  const time = text(data, 'time_of_day')
  const accion = 'Copia el mensaje y pégalo en tu grupo.'

  if (day === undefined || day === null || time === null) {
    return `Es hora de tu recordatorio de pago. ${accion}`
  }
  // «7:00 p. m.» YA TERMINA EN PUNTO: añadirle otro deja «p. m..», que se lee
  // como una errata. Se cierra la frase solo si hace falta.
  const cuando = `Es hora de tu recordatorio del ${day} a las ${formatClockEs(time)}`
  return `${cuando.endsWith('.') ? cuando : `${cuando}.`} ${accion}`
}

/**
 * «Cambiaron las condiciones de un premio» (BR-J11, D-199).
 *
 * DICE LA RIFA Y EL PREMIO, que es lo que pidio el encargo, y dice tambien que
 * el cambio vale para los PROXIMOS sorteos: los que ya se jugaron conservan las
 * condiciones con las que se anunciaron (BR-J09), y esa es justo la pregunta que
 * se hace quien lee el aviso.
 *
 * NO LLEVA NADA DE LA CARTERA (D-198): ni clientes, ni pagos, ni saldos, ni
 * precios de venta. Solo se escribe lo que este archivo compone.
 */
function rafflePrizeMessage(data: NotificationData): string {
  const prize = text(data, 'prize_title') ?? 'un premio'
  const raffle = text(data, 'raffle_name') ?? 'la rifa'

  switch (text(data, 'change')) {
    // La transicion de una rifa que ya existia a premios configurables (D-204):
    // UN aviso para todos sus premios, no uno por premio. Dice para cuando vale
    // —los proximos sorteos— y cuantos premios tiene ahora; los sorteos que ya
    // se jugaron conservan lo que se resolvio con el sistema de siempre.
    case 'transitioned': {
      const total = count(data, 'prize_count')
      const cuantos =
        total === 1 ? ': ahora tiene 1 premio' : total > 1 ? `: ahora tiene ${total} premios` : ''
      return `Cambiaron los premios de ${raffle} para los próximos sorteos${cuantos}.`
    }
    case 'created':
      return `Hay un premio nuevo en ${raffle}: «${prize}».`
    case 'archived':
      return `El premio «${prize}» de ${raffle} ya no aplica para los próximos sorteos.`
    case 'restored':
      return `El premio «${prize}» de ${raffle} vuelve a aplicar para los próximos sorteos.`
    default:
      return `Cambiaron las condiciones del premio «${prize}» de ${raffle} para los próximos sorteos.`
  }
}

function isoDate(data: NotificationData, key: string): string | null {
  const value = text(data, key)
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null
}

/**
 * D-263, redactado de nuevo en D-281: alguien INICIÓ UNA COMPRA desde el catálogo
 * del vendedor —para él ya no es una «solicitud» (D-275)—. Dice quién —su primer
 * nombre—, cuántas boletas, de qué rifa y la referencia que va a leer en
 * WhatsApp. Ni importes ni contacto: eso está dentro, en «Ventas pendientes».
 *
 * Un aviso por compra, no por cada boleta que alguien mete en su carrito: sale
 * de `buyer_submit_cart`, cuando la compra se inicia de verdad.
 */
function buyerRequestMessage(data: NotificationData): string {
  const name = text(data, 'buyer_first_name') ?? 'Alguien'
  const lines = count(data, 'line_count')
  const raffle = text(data, 'raffle_name')
  const reference = text(data, 'reference')
  const boletas = lines === 1 ? '1 boleta' : `${lines.toLocaleString('es-CO')} boletas`
  return (
    `${name} inició una compra de ${boletas}${raffle ? ` de ${raffle}` : ''}.` +
    (reference ? ` Referencia ${reference}.` : '') +
    ' Todavía no ha avisado de un pago.'
  )
}

/**
 * D-272: lo que el comprador DECLARA de una compra. Ninguna frase dice que el
 * dinero llegó ni que WhatsApp recibió un comprobante: el comprador lo indicó,
 * y el vendedor tiene que comprobarlo en su cuenta (BR-Y47, BR-W08).
 */
function buyerPaymentReportedMessage(data: NotificationData): string {
  const name = text(data, 'buyer_first_name') ?? 'Un comprador'
  const reference = text(data, 'reference')
  return (
    `${name} indicó que realizó un pago${reference ? ` de la compra ${reference}` : ''}.` +
    ' Verifica el dinero recibido para confirmar su compra.'
  )
}

function buyerReviewOverdueMessage(data: NotificationData): string {
  const name = text(data, 'buyer_first_name') ?? 'Un comprador'
  const reference = text(data, 'reference')
  // D-281: dice el MOTIVO real —venció el plazo para revisar el pago— y no «más
  // de un día», que era falso con un plazo distinto de 24 horas (BR-Y48).
  return (
    `Tienes una compra pendiente de revisar: venció el plazo para revisar el pago que indicó ${name}${reference ? ` (compra ${reference})` : ''}.` +
    ' Sus boletas siguen protegidas hasta que la resuelvas.'
  )
}

/** El segundo recordatorio de la misma compra (V2-P-13, BR-Y100). Uno, no más. */
function buyerReviewSecondReminderMessage(data: NotificationData): string {
  const name = text(data, 'buyer_first_name') ?? 'un comprador'
  const reference = text(data, 'reference')
  return (
    `Recordatorio: la compra de ${name}${reference ? ` (${reference})` : ''} sigue pendiente de revisar.` +
    ' Revisa tu cuenta y confirma la venta, o marca que no encuentras el pago.'
  )
}

/**
 * El escalamiento por RECUENTOS (V2-P-13, BR-Y101, BR-Y102). Lo lee el vendedor
 * a cargo o el personal: dice de QUIÉN y CUÁNTAS, y nada más —ni clientes, ni
 * importes, ni referencias—.
 */
function salesEscalationMessage(data: NotificationData): string {
  const seller = text(data, 'seller_name') ?? 'Un vendedor'
  const total = count(data, 'count')
  const compras =
    total === 1
      ? '1 compra que requiere atención'
      : `${Math.max(total, 2).toLocaleString('es-CO')} compras que requieren atención`
  return `${seller} tiene ${compras}. Pídele que ${total === 1 ? 'la revise' : 'las revise'}.`
}

/**
 * El comprador reenvió el comprobante de una compra que el vendedor había marcado
 * como «No encuentro el pago» (BR-Y70). Sigue sin ser un pago: se comprueba.
 */
function buyerPaymentResentMessage(data: NotificationData): string {
  const name = text(data, 'buyer_first_name') ?? 'Un comprador'
  const reference = text(data, 'reference')
  return (
    `${name} volvió a enviarte el comprobante${reference ? ` de su compra ${reference}` : ''}.` +
    ' Revísalo en tu cuenta antes de confirmar.'
  )
}

function buyerRequestCancelledMessage(data: NotificationData): string {
  const name = text(data, 'buyer_first_name') ?? 'Un comprador'
  const reference = text(data, 'reference')
  return `${name} canceló su compra${reference ? ` ${reference}` : ''}. Sus boletas volvieron a tu catálogo.`
}

function buyerInstallmentReportedMessage(data: NotificationData): string {
  const client = text(data, 'client_first_name') ?? 'Un cliente'
  const ticket = text(data, 'ticket_label')
  const raffle = text(data, 'raffle_name')
  return (
    `${client} reportó un nuevo abono a la boleta${ticket ? ` ${ticket}` : ''}${raffle ? ` de ${raffle}` : ''}.` +
    ' Verifícalo en tu cuenta antes de registrarlo.'
  )
}

/**
 * «Cambiaron las fechas de una rifa activa» (BR-R12, D-206).
 *
 * DICE LA RIFA Y LA FECHA NUEVA, que es lo que cambia para quien vende: hasta
 * cuando se vende y desde cuando juega. Si cambio una sola de las dos, nombra
 * esa; si cambiaron las dos, el periodo entero. Las fechas anteriores viajan en
 * el aviso, pero la frase no las repite: una idea por aviso (§13 de la guia).
 *
 * NO LLEVA NADA DE LA CARTERA (D-198): ni clientes, ni ventas, ni pagos.
 */
function raffleDatesMessage(data: NotificationData): string {
  const raffle = text(data, 'raffle_name') ?? 'la rifa'
  const start = isoDate(data, 'start_date')
  const end = isoDate(data, 'end_date')
  const startChanged = start !== null && start !== isoDate(data, 'previous_start_date')
  const endChanged = end !== null && end !== isoDate(data, 'previous_end_date')
  const cambiaron = `Cambiaron las fechas de ${raffle}`

  if (start && end && startChanged && endChanged) {
    return start === end
      ? `${cambiaron}: ahora es solo el ${formatLongDateEs(start)}.`
      : `${cambiaron}: ahora va ${formatLongDateRangeEs(start, end)}.`
  }
  if (end && endChanged) return `${cambiaron}: ahora termina el ${formatLongDateEs(end)}.`
  if (start && startChanged) return `${cambiaron}: ahora empieza el ${formatLongDateEs(start)}.`
  return `${cambiaron}.`
}

/**
 * A donde lleva un aviso, o `null` si no lleva a ninguna parte.
 *
 * Hoy solo el recordatorio de pago tiene destino, y es la razon de que esto
 * exista: la campana es la fuente durable del aviso (BR-V01), asi que tiene que
 * poder llevar al sitio donde se copia el mensaje. Los demas avisos cuentan algo
 * que ya paso y no hay nada que hacer con ellos, asi que no se les inventa un
 * enlace (D-189).
 */
export function notificationHref(
  kind: string,
  entityId?: string | null,
  data?: NotificationData,
): string | null {
  if (kind === 'payment_reminder.due') return '/seller/settings/reminders'
  // D-281: el escalamiento lleva a la ficha de ese vendedor —donde quien lo lee
  // ve cuántas operaciones tiene por resolver, y nada de sus clientes—.
  if (kind === 'sales.attention_escalation' && entityId) {
    return data?.audience === 'team' ? `/seller/team/${entityId}` : `/owner/sellers/${entityId}`
  }
  // D-263: el aviso de una solicitud lleva al carrito que hay que atender.
  if (kind === 'buyer_request.submitted' && entityId) return `/seller/carritos/${entityId}`
  // D-272: el pago declarado y su recordatorio llevan a la misma compra; el
  // abono declarado, a la boleta donde se registra.
  if (
    (kind === 'buyer_request.payment_reported' ||
      kind === 'buyer_request.review_overdue' ||
      kind === 'buyer_request.review_second_reminder' ||
      kind === 'buyer_request.payment_resent') &&
    entityId
  ) {
    return `/seller/carritos/${entityId}`
  }
  if (kind === 'buyer_purchase.payment_reported' && entityId) return `/seller/tickets/${entityId}`
  // V2-P-15: los clientes recibidos aparecen en su cartera, como los suyos.
  if (kind === 'seller.handover_received') return '/seller/clients'
  return null
}

export function notificationMessage(kind: string, data: NotificationData): string {
  switch (kind) {
    case 'team.member_added': {
      const parent = text(data, 'parent_name') ?? 'Un vendedor'
      const member = text(data, 'member_name') ?? 'un vendedor'
      return data.is_first === true
        ? `${parent} armó su equipo y agregó a ${member}.`
        : `${parent} agregó a ${member} a su equipo.`
    }

    case 'team.sale': {
      const seller = text(data, 'seller_name') ?? 'Un vendedor'
      // D-261: el aviso trae cuántos números tiene la boleta; los de antes no,
      // y una boleta vendida tiene todos los suyos, así que sin segundo número
      // es que su rifa tiene uno.
      const count =
        data.number_group_count === 1 ? 1 : data.number_group_count === 2 ? 2 : undefined
      const numbers = ticketLabel(
        {
          dailyNumber: text(data, 'daily_number'),
          weeklyNumber: text(data, 'weekly_number'),
        },
        count,
      )
      return `${seller} vendió la boleta ${numbers}.`
    }

    case 'lottery.result':
      return lotteryResultMessage(data)

    case 'lottery.schedule_change':
      return lotteryScheduleMessage(data)

    case 'payment_reminder.due':
      return paymentReminderDueMessage(data)

    case 'raffle_prize.changed':
      return rafflePrizeMessage(data)

    case 'raffle.dates_changed':
      return raffleDatesMessage(data)

    case 'buyer_request.submitted':
      return buyerRequestMessage(data)

    case 'buyer_request.payment_reported':
      return buyerPaymentReportedMessage(data)

    case 'buyer_request.review_overdue':
      return buyerReviewOverdueMessage(data)

    case 'buyer_request.payment_resent':
      return buyerPaymentResentMessage(data)

    case 'buyer_request.cancelled':
      return buyerRequestCancelledMessage(data)

    case 'buyer_purchase.payment_reported':
      return buyerInstallmentReportedMessage(data)

    case 'buyer_request.review_second_reminder':
      return buyerReviewSecondReminderMessage(data)

    case 'sales.attention_escalation':
      return salesEscalationMessage(data)

    // V2-P-15 (D-292): el Dueño le pasó las boletas de un vendedor que se retiró.
    case 'seller.handover_received': {
      const from = text(data, 'from_name') ?? 'otro vendedor'
      const tickets = count(data, 'tickets')
      const clients = count(data, 'clients')
      const boletasTxt = tickets === 1 ? '1 boleta' : `${tickets} boletas`
      return clients > 0
        ? `Ahora atiendes a ${clients === 1 ? '1 cliente' : `${clients} clientes`} de ${from}, con ${boletasTxt}.`
        : `Ahora tienes ${boletasTxt} que eran de ${from}.`
    }

    default:
      // Un aviso de un tipo que esta version no conoce: se muestra algo
      // honesto en vez de una cadena vacia o el nombre tecnico del evento.
      return 'Novedad en tu equipo.'
  }
}

// ---------------------------------------------------------------------------
// La bandeja del comprador (0095, D-281, BR-Y98, BR-Y99)
// ---------------------------------------------------------------------------

/**
 * Cómo se nombra al vendedor en un aviso del comprador: su alias o su primer
 * nombre, la misma regla que el resto de su portal (`shortSellerName`). Nunca
 * «tu vendedora»: la aplicación no infiere el género de nadie (D-272).
 */
function sellerShort(data: NotificationData): string | null {
  const alias = text(data, 'seller_alias')
  if (alias) return alias.trim()
  const full = text(data, 'seller_name')
  return full ? (full.trim().split(/\s+/)[0] ?? null) : null
}

function boletas(n: number): string {
  return n === 1 ? '1 boleta' : `${n.toLocaleString('es-CO')} boletas`
}

/**
 * El texto de cada aviso del comprador.
 *
 * SIN IMPORTES, TELÉFONOS NI CUENTAS: el dinero se lee dentro, en la compra o en
 * la boleta, con la sesión de su dueño. Y ninguna frase promete más de lo que
 * pasó: «confirmada» solo cuando TODAS las boletas quedaron asignadas (BR-Y81).
 */
export function buyerNotificationMessage(kind: string, data: NotificationData): string {
  const seller = sellerShort(data)
  const reference = text(data, 'reference')
  const ticket = text(data, 'ticket_label')

  switch (kind) {
    case 'purchase.confirmed':
      return '¡Tu compra fue confirmada! Ya puedes consultar tus boletas y pagos.'

    case 'purchase.partially_confirmed': {
      const assigned = count(data, 'assigned_count')
      const total = count(data, 'line_count')
      const pending = count(data, 'pending_count')
      const quien = seller ?? 'Tu vendedor'
      return (
        `${quien} confirmó ${assigned === 1 ? '1 boleta' : `${assigned} boletas`} de las ${total} de tu compra.` +
        (pending === 1 ? ' 1 sigue en proceso.' : ` ${pending} siguen en proceso.`)
      )
    }

    case 'purchase.tickets_returned': {
      const returned = count(data, 'operation_returned')
      const pending = count(data, 'pending_count')
      const quien = seller ?? 'Tu vendedor'
      // V2-P-18 (0099): devuelta después de devolverle el dinero, se dice así.
      if (data.resolution === 'refund_done') {
        return (
          `${quien} confirmó que te devolvió el dinero de ${boletas(returned)} de tu compra${reference ? ` ${reference}` : ''}.` +
          (pending > 0 ? ' Las demás siguen en proceso.' : '')
        )
      }
      return (
        `${quien} devolvió al catálogo ${boletas(returned)} de tu compra${reference ? ` ${reference}` : ''}.` +
        (pending > 0 ? ' Las demás siguen en proceso.' : '')
      )
    }

    case 'purchase.payment_not_found':
      return (
        `${seller ?? 'Tu vendedor'} necesita revisar tu pago.` +
        ' Escríbele o vuelve a enviarle el comprobante. Tus boletas siguen protegidas.'
      )

    case 'purchase.expired':
      return count(data, 'assigned_count') > 0
        ? 'La reserva de las boletas que faltaban de tu compra terminó sin un pago. Volvieron al catálogo.'
        : `La reserva de tu compra${reference ? ` ${reference}` : ''} terminó sin un pago y las boletas volvieron al catálogo. Puedes volver a intentarlo.`

    case 'purchase.refund_pending':
      return `${seller ?? 'Tu vendedor'} indicó que te devolverá el dinero de una boleta de tu compra${reference ? ` ${reference}` : ''}. Tu boleta sigue protegida hasta que confirme la devolución.`

    case 'purchase.cancelled':
      if (data.resolution === 'refund_done') {
        return `${seller ?? 'Tu vendedor'} confirmó que te devolvió el dinero, y las boletas de tu compra${reference ? ` ${reference}` : ''} volvieron al catálogo.`
      }
      return data.reason === 'seller_inactive'
        ? `${seller ?? 'Tu vendedor'} ya no recibe compras, así que tu compra${reference ? ` ${reference}` : ''} se canceló. No tienes que pagar por ella.`
        : `${seller ?? 'Tu vendedor'} devolvió al catálogo las boletas de tu compra${reference ? ` ${reference}` : ''}. Si ya habías pagado, escríbele.`

    case 'payment.registered': {
      const n = count(data, 'ticket_count')
      const quien = seller ?? 'Tu vendedor'
      return n > 1
        ? `${quien} registró un abono a ${n} de tus boletas.`
        : `${quien} registró un abono a tu boleta${ticket ? ` ${ticket}` : ''}.`
    }

    // V2-P-15 (D-292): otro vendedor lo atiende. Su nombre y la rifa; las cuentas
    // se leen dentro, en «Realiza tu pago», siempre las de quien atiende hoy.
    case 'purchase.seller_changed': {
      const raffles = Array.isArray(data.raffles)
        ? data.raffles.filter((r): r is string => typeof r === 'string' && r !== '')
        : []
      const rifa =
        raffles.length === 0
          ? ''
          : raffles.length === 1
            ? ` de ${raffles[0]}`
            : ` de ${raffles.slice(0, -1).join(', ')} y ${raffles[raffles.length - 1]}`
      return `${seller ?? 'Otro vendedor'} atenderá ahora tus boletas${rifa}. Antes de tu próximo abono, revisa en Rifas dónde pagarle.`
    }

    case 'payment.ticket_paid': {
      const n = count(data, 'ticket_count')
      return n > 1
        ? `Tus ${n} boletas quedaron pagadas.`
        : `Tu boleta${ticket ? ` ${ticket}` : ''} quedó pagada.`
    }

    default:
      return 'Tienes una novedad en tus compras.'
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * A dónde lleva un aviso del comprador. La dirección NO autoriza nada: cada
 * pantalla vuelve a comprobar, con la sesión, que la compra o la boleta es suya,
 * y responde «Página no encontrada» si no lo es o ya no existe.
 */
export function buyerNotificationHref(entityType: string, entityId: string | null): string {
  if (entityId && UUID_RE.test(entityId)) {
    if (entityType === 'purchase') return `/comprador/solicitudes/${entityId}`
    if (entityType === 'ticket') return `/comprador/boletas/${entityId}`
  }
  return '/comprador/boletas'
}
