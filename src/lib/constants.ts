import type { Database } from '@/types/database.types'

export type AppRole = Database['public']['Enums']['app_role']
export type RaffleStatus = Database['public']['Enums']['raffle_status']
export type TicketInventoryStatus = Database['public']['Enums']['ticket_inventory_status']
export type TicketPaymentStatus = Database['public']['Enums']['ticket_payment_status']
export type PaymentMethod = Database['public']['Enums']['payment_method']
export type PaymentAccountKind = Database['public']['Enums']['payment_account_kind']
export type BankAccountType = Database['public']['Enums']['bank_account_type']
export type PaymentReminderStatus = Database['public']['Enums']['payment_reminder_status']
export type SettlementAccountStatus = Database['public']['Enums']['settlement_account_status']

/**
 * Precio predeterminado de boleta en pesos colombianos (CLAUDE.md 6, BR-P01).
 *
 * NO es la fuente del precio de ninguna boleta: solo el valor con el que llega
 * el formulario de una rifa NUEVA (BR-R04). El precio real de una venta sale
 * siempre de `raffles.ticket_price`, y la base de datos lo copia a
 * `tickets.sale_price` al vender (BR-P03). Aqui hay una sola constante para que
 * el numero no se reparta por la interfaz.
 *
 * Paso de 100.000 a 120.000 el 2026-08-15 (D-098): no fue una subida de precio
 * sino la correccion de un dato mal configurado desde el principio.
 */
export const DEFAULT_TICKET_PRICE = 120_000

export const BULK_TICKET_MIN = 1
export const BULK_TICKET_MAX = 1000

/**
 * Filas por llamada a bulk_create_tickets. La RPC acepta hasta 1.000 de una
 * vez, pero enviarlas en lotes permite mostrar progreso real y acotar el
 * tamano de cada request (docs/ARCHITECTURE.md 10).
 */
export const BULK_TICKET_BATCH_SIZE = 100

/**
 * Maximo de boletas que un VENDEDOR crea de una vez (CLAUDE.md 16).
 *
 * Mas bajo que el limite del personal a proposito: la creacion del vendedor no
 * pasa por `bulk_create_tickets`, que reserva el bloque de codigos de una sola
 * vez, sino por un INSERT normal cuyo trigger genera el codigo fila por fila
 * (riesgo R-15). Cien es de sobra para el caso real y evita ese cuello (D-049).
 */
export const SELLER_TICKET_MAX = 100

/**
 * Maximo de boletas que se pueden seleccionar a la vez para una accion masiva
 * (BR-B01, D-082).
 *
 * Es el mismo tope que ya usan `bulk_create_tickets` y
 * `taken_ticket_combinations`: mil boletas es de sobra para cualquier operacion
 * real, y por encima de eso ni la persona puede revisar lo que va a cambiar ni
 * tiene sentido resolver la seleccion en una sola llamada.
 */
export const BULK_SELECTION_MAX = 1000

/** daily_number / weekly_number: 1 a 4 digitos (docs/BUSINESS_RULES.md BR-N02). */
export const TICKET_NUMBER_MAX_LENGTH = 4
export const TICKET_NUMBER_REGEX = /^[0-9]{1,4}$/

/** Filas por pagina en las tablas paginadas en servidor. */
export const PAGE_SIZE = 25

/**
 * Que cuenta cada listado en su paginacion: «1–25 de 118 boletas» (D-111).
 *
 * Viven aqui, y no escritas en cada pantalla, por la misma razon que las
 * etiquetas de estado: son terminos del glosario (Anexo A de
 * `docs/UX_COPY_GUIDELINES.md`) y una pantalla no puede inventarse otro nombre
 * para lo que ya tiene el suyo. Se escriben las DOS formas porque el plural
 * espanol no siempre es +s —dia/dias lleva tilde solo en una—, asi que
 * derivarlo en codigo daria palabras mal escritas.
 */
export const LIST_ITEM_LABELS = {
  tickets: { one: 'boleta', many: 'boletas' },
  clients: { one: 'cliente', many: 'clientes' },
  payments: { one: 'pago', many: 'pagos' },
  /**
   * Los MISMOS registros en la ficha de un cliente, donde la seccion se llama
   * «Historial de abonos» y su estado vacio habla de abonos (I-156). La barra
   * dice lo que dice su titulo, un centimetro mas arriba.
   */
  clientPayments: { one: 'abono', many: 'abonos' },
  /** El reporte de recaudo pagina DIAS, no pagos: una fila es un dia. */
  days: { one: 'día', many: 'días' },
  /** «Premios ganados» pagina PREMIOS: una fila es un premio, no una boleta (D-208). */
  prizes: { one: 'premio', many: 'premios' },
  /* Las tres listas del portal administrativo que pasaron a paginar (P1-H).
     Los nombres son los del glosario: en pantalla no hay «miembros» ni
     «usuarios», hay administradores, vendedores y rifas. */
  admins: { one: 'administrador', many: 'administradores' },
  sellers: { one: 'vendedor', many: 'vendedores' },
  raffles: { one: 'rifa', many: 'rifas' },
  /** Las solicitudes del catalogo, en «Carritos» del vendedor y en las del comprador (D-263). */
  requests: { one: 'solicitud', many: 'solicitudes' },
} as const

export type ListItemKind = keyof typeof LIST_ITEM_LABELS

export const ROLE_LABELS: Record<AppRole, string> = {
  owner: 'Dueño',
  admin: 'Administrador',
  seller: 'Vendedor',
}

/** Etiquetas de estado en espanol (docs/ARCHITECTURE.md 8.3). */
export const TICKET_INVENTORY_STATUS_LABELS: Record<TicketInventoryStatus, string> = {
  draft: 'Borrador',
  pending_approval: 'Pendiente de aprobación',
  available: 'Disponible',
  assigned: 'Asignada',
  cancelled: 'Anulada',
}

export const TICKET_PAYMENT_STATUS_LABELS: Record<TicketPaymentStatus, string> = {
  unpaid: 'Sin pagar',
  partial: 'Abonada',
  paid: 'Pagada',
}

/**
 * Las mismas tres etiquetas cuando encabezan un GRUPO de boletas: «Abonadas 9»,
 * no «Abonada 9» (D-112).
 *
 * No son etiquetas nuevas —eso habria que discutirlo (CLAUDE.md §27)—, es el
 * plural de las de arriba, que los paneles ya escribian sueltos en cada
 * pantalla. Viven aqui por la misma razon que las otras: para que cambiar una
 * palabra siga siendo cambiar UN archivo.
 */
export const TICKET_PAYMENT_STATUS_PLURAL_LABELS: Record<TicketPaymentStatus, string> = {
  unpaid: 'Sin pagar',
  partial: 'Abonadas',
  paid: 'Pagadas',
}

/**
 * El estado de pago de una boleta tal como lo ve el PORTAL ADMINISTRATIVO
 * (D-198, BR-Q04).
 *
 * No es un estado nuevo de la base de datos: `ticket_payment_status` sigue
 * teniendo sus tres valores y `partial` sigue existiendo. Es una presentacion
 * que calcula SQL (`admin_list_tickets`, `admin_ticket_detail`): `paid` si la
 * boleta esta pagada y `unpaid` si no lo esta, sea `unpaid` o `partial`. El
 * personal no ve cuanto se abono, y «Abonada» se lo diria.
 *
 * Las palabras son las MISMAS del vendedor, tomadas de su constante: no se
 * escribe un segundo «Sin pagar» (CLAUDE.md §27).
 */
export type AdminTicketPaymentState = 'unpaid' | 'paid'

export const ADMIN_TICKET_PAYMENT_STATE_VALUES: readonly AdminTicketPaymentState[] = [
  'unpaid',
  'paid',
]

export const ADMIN_TICKET_PAYMENT_STATE_LABELS: Record<AdminTicketPaymentState, string> = {
  unpaid: TICKET_PAYMENT_STATUS_LABELS.unpaid,
  paid: TICKET_PAYMENT_STATUS_LABELS.paid,
}

/** Las mismas dos, encabezando un recuento: «Pagadas 12». */
export const ADMIN_TICKET_PAYMENT_STATE_PLURAL_LABELS: Record<AdminTicketPaymentState, string> = {
  unpaid: TICKET_PAYMENT_STATUS_PLURAL_LABELS.unpaid,
  paid: TICKET_PAYMENT_STATUS_PLURAL_LABELS.paid,
}

/**
 * Estado de la cuenta de una persona (BR-E14).
 *
 * No se deriva de un solo dato, y por eso vive aqui y no en la base:
 *
 *   inactive -> el personal le quito el acceso (`is_active`).
 *   pending  -> la invitacion sigue sin usarse; nunca configuro su contrasena.
 *   active   -> puede entrar.
 *
 * «Invitación pendiente» y «Cuenta activa» son las palabras que pidio el
 * encargo y estan en el glosario (UX_COPY_GUIDELINES, Anexo A). Cambiarlas es
 * cambiar este archivo, como las otras ocho etiquetas de estado (CLAUDE.md §27).
 */
export type AccountStatus = 'active' | 'pending' | 'inactive'

export const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
  active: 'Cuenta activa',
  pending: 'Invitación pendiente',
  inactive: 'Inactivo',
}

export function accountStatus(member: {
  isActive: boolean
  activatedAt: string | null
}): AccountStatus {
  if (!member.isActive) return 'inactive'
  return member.activatedAt === null ? 'pending' : 'active'
}

/**
 * Estado de un cliente en pantalla (BR-C06: se archiva, nunca se elimina).
 *
 * Son dos palabras que ya se escribian sueltas en la ficha y en el listado; aqui
 * viven por la misma razon que las demas etiquetas de estado: cambiarlas debe
 * seguir siendo cambiar UN archivo (CLAUDE.md §27).
 */
export const CLIENT_STATUS_LABELS = {
  active: 'Activo',
  archived: 'Archivado',
} as const

export const RAFFLE_STATUS_LABELS: Record<RaffleStatus, string> = {
  draft: 'Borrador',
  active: 'Activa',
  closed: 'Cerrada',
  cancelled: 'Anulada',
}

/**
 * Donde un vendedor recibe los pagos de sus clientes (BR-M03, D-188, D-209).
 *
 * Son nombres propios y por eso se escriben como los escribe su dueño: «Nequi»,
 * «Daviplata» y «Bre-B» —el del Banco de la República, con su guion—, y
 * «Cuenta bancaria» como categoria. «Otros» es el nombre de la opcion que pidio
 * el dueño del producto, y es tambien lo que lee el cliente en el mensaje.
 */
export const PAYMENT_ACCOUNT_KIND_LABELS: Record<PaymentAccountKind, string> = {
  nequi: 'Nequi',
  daviplata: 'Daviplata',
  bank: 'Cuenta bancaria',
  breb: 'Bre-B',
  other: 'Otros',
}

/**
 * Ahorros o corriente. En Colombia «tipo de cuenta» significa EXACTAMENTE esto,
 * y por eso la pregunta que elige entre Nequi, Daviplata y banco NO se llama
 * asi (UX_COPY_GUIDELINES, Anexo A).
 */
export const BANK_ACCOUNT_TYPE_LABELS: Record<BankAccountType, string> = {
  savings: 'Ahorros',
  checking: 'Corriente',
}

/** Los tres estados de un recordatorio de pago (BR-S04, D-188). */
export const PAYMENT_REMINDER_STATUS_LABELS: Record<PaymentReminderStatus, string> = {
  active: 'Activo',
  paused: 'Pausado',
  archived: 'Archivado',
}

/**
 * El estado de una cuenta del cierre de cuentas (D-241, BR-Z04).
 *
 * NO LO ELIGE NADIE: lo calcula la base (`settlement_account_rows`) con el saldo,
 * los premios sin pago registrado y el cierre vigente. «Cerrada» es la de una
 * CUENTA, no la de una rifa: cerrar una cuenta no cierra la rifa (BR-Z11), y por
 * eso en pantalla va siempre junto a la palabra cuenta.
 */
export const SETTLEMENT_STATUS_LABELS: Record<SettlementAccountStatus, string> = {
  no_activity: 'Sin boletas pagadas',
  missing_info: 'Falta información',
  pending: 'Pendiente',
  partial: 'Entrega parcial',
  in_favor: 'A favor del vendedor',
  to_close: 'Por cerrar',
  closed: 'Cerrada',
}

/**
 * Los dias de la semana, en ISO: el 1 es lunes, como `extract(isodow ...)` y
 * como `seller_payment_reminders.weekday` (D-188).
 *
 * UNA sola lista para todo el producto. `features/notifications/text.ts` la usa
 * en minusculas dentro de sus frases en vez de tener la suya, para que no acabe
 * habiendo dos formas de escribir «miércoles».
 */
export const WEEKDAY_LABELS: Record<number, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
}

/*
 * ---------------------------------------------------------------------------
 * DE ESTADO DE NEGOCIO A TONO DEL SISTEMA (Wave 4.5B)
 * ---------------------------------------------------------------------------
 *
 * El sistema de diseño tiene CINCO tonos y ninguno mas. Lo que decide cual le
 * toca a cada estado es su SIGNIFICADO, nunca el color que tenia antes ni la
 * palabra española que lo nombra:
 *
 *   normal pero incompleto ............ info
 *   necesita que alguien actue ........ warning
 *   terminado, o el estado operativo
 *   deseado .......................... success
 *   cancelado, archivado o inactivo
 *   a proposito ...................... neutral
 *   fallo real ....................... error
 *
 * DOS EJEMPLOS DE POR QUE NO SE PUEDE DECIDIR POR LA ETIQUETA. «Pendiente de
 * aprobación» es `warning` porque una persona tiene que aprobar para que la
 * boleta siga adelante; «Invitación pendiente» es `info` porque solo hay que
 * esperar (BR-E14). Misma palabra, dos tonos. Y «Abonada» es `info`, no
 * `warning`: es `0 < abonado < precio`, el centro normal de cualquier venta, y
 * en el esquema no existe ninguna fecha de vencimiento ni concepto de mora que
 * la convierta en un aviso.
 *
 * Los mapas viven aqui, pegados a sus etiquetas, para que cambiar lo que
 * significa un estado siga siendo cambiar UN archivo (CLAUDE.md §27). El color
 * de cada tono se decide una sola vez, en `StatusBadge`.
 */
export type StatusTone = 'success' | 'warning' | 'error' | 'info' | 'neutral'

export const TICKET_INVENTORY_STATUS_TONES: Record<TicketInventoryStatus, StatusTone> = {
  draft: 'neutral',
  pending_approval: 'warning',
  available: 'info',
  assigned: 'success',
  cancelled: 'neutral',
}

export const TICKET_PAYMENT_STATUS_TONES: Record<TicketPaymentStatus, StatusTone> = {
  unpaid: 'neutral',
  partial: 'info',
  paid: 'success',
}

/** Los tonos de los dos estados administrativos, tomados de los del vendedor (D-198). */
export const ADMIN_TICKET_PAYMENT_STATE_TONES: Record<AdminTicketPaymentState, StatusTone> = {
  unpaid: TICKET_PAYMENT_STATUS_TONES.unpaid,
  paid: TICKET_PAYMENT_STATUS_TONES.paid,
}

export const RAFFLE_STATUS_TONES: Record<RaffleStatus, StatusTone> = {
  draft: 'neutral',
  active: 'success',
  closed: 'neutral',
  cancelled: 'neutral',
}

export const ACCOUNT_STATUS_TONES: Record<AccountStatus, StatusTone> = {
  active: 'success',
  pending: 'info',
  inactive: 'neutral',
}

export const CLIENT_STATUS_TONES: Record<keyof typeof CLIENT_STATUS_LABELS, StatusTone> = {
  active: 'success',
  archived: 'neutral',
}

/**
 * Un recordatorio pausado es `info` y no `warning`: pausarlo es una decision
 * deliberada de su dueño y no hay nada que arreglar. Archivado es `neutral`,
 * como cualquier cosa retirada a proposito.
 */
export const PAYMENT_REMINDER_STATUS_TONES: Record<PaymentReminderStatus, StatusTone> = {
  active: 'success',
  paused: 'info',
  archived: 'neutral',
}

/**
 * Los tonos de una cuenta del cierre (D-241). Pendiente, entrega parcial, falta
 * información y por cerrar son `warning` porque alguien tiene que actuar:
 * entregar, recibir, registrar un premio o cerrar. «A favor del vendedor» es
 * `info`, como en la propuesta: no es un error, es dinero que se devuelve. Una
 * cuenta sin boletas pagadas es `neutral`: todavía no hay nada que hacer.
 */
export const SETTLEMENT_STATUS_TONES: Record<SettlementAccountStatus, StatusTone> = {
  no_activity: 'neutral',
  missing_info: 'warning',
  pending: 'warning',
  partial: 'warning',
  in_favor: 'info',
  to_close: 'warning',
  closed: 'success',
}

/**
 * Las solicitudes del catalogo y sus boletas (D-263, BR-Y16). El estado de una
 * solicitud se DERIVA de sus boletas y de la hora de la base —nunca se guarda—,
 * y el de cada boleta lo dice quien mira: al vendedor, «Devuelta»; al
 * comprador, «No asignada», que es lo que le paso a el.
 */
export type BuyerRequestState = 'new' | 'partial' | 'expired' | 'done'
export type BuyerLineStatus = 'reserved' | 'expired' | 'assigned' | 'returned'

export const BUYER_REQUEST_STATE_LABELS: Record<BuyerRequestState, string> = {
  new: 'Nueva',
  partial: 'Atendida en parte',
  expired: 'Reserva vencida',
  done: 'Atendida',
}

export const BUYER_REQUEST_STATE_TONES: Record<BuyerRequestState, StatusTone> = {
  new: 'warning',
  partial: 'info',
  expired: 'neutral',
  done: 'success',
}

/**
 * La ETAPA VISIBLE de una compra del catálogo (D-272, BR-Y46): lo que lee el
 * comprador en «Mis boletas» y, desde P02, el vendedor en «Ventas pendientes».
 * Se deriva en la base (`buyer_request_stage`, 0091) y nadie la elige. Los
 * cuatro estados de arriba siguen siendo los de «Carritos» hasta P02.
 *
 * Son tres cosas distintas: dónde está la boleta (inventario), en qué va la
 * compra (esta etapa) y cuánto dinero verificó el vendedor (el estado de pago).
 */
export const PURCHASE_STAGE_VALUES = [
  'awaiting_payment',
  'reported',
  'confirmed',
  'attention',
  'expired',
  'cancelled',
] as const
export type PurchaseStage = (typeof PURCHASE_STAGE_VALUES)[number]

export const PURCHASE_STAGE_LABELS: Record<PurchaseStage, string> = {
  awaiting_payment: 'Pendiente de pago',
  reported: 'Por confirmar',
  confirmed: 'Compra confirmada',
  attention: 'Requiere atención',
  expired: 'Vencida',
  cancelled: 'Cancelada',
}

export const PURCHASE_STAGE_TONES: Record<PurchaseStage, StatusTone> = {
  awaiting_payment: 'warning',
  reported: 'info',
  confirmed: 'success',
  attention: 'warning',
  expired: 'error',
  cancelled: 'error',
}

export const BUYER_LINE_STATUS_LABELS: Record<BuyerLineStatus, string> = {
  reserved: 'Reservada',
  expired: 'Reserva vencida',
  assigned: 'Asignada',
  returned: 'No asignada',
}

export const SELLER_LINE_STATUS_LABELS: Record<BuyerLineStatus, string> = {
  reserved: 'Reservada',
  expired: 'Reserva vencida',
  assigned: 'Asignada',
  returned: 'Devuelta',
}

export const BUYER_LINE_STATUS_TONES: Record<BuyerLineStatus, StatusTone> = {
  reserved: 'warning',
  expired: 'neutral',
  assigned: 'success',
  returned: 'neutral',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  other: 'Otro',
}

/**
 * Como se le paga a un integrante de un equipo (BR-G24, D-127).
 *
 * Viven aqui y no en la pantalla por lo mismo que las etiquetas de estado: son
 * dos nombres fijos que el usuario lee en tres sitios —las tarjetas de eleccion,
 * la ficha del integrante y el aviso de confirmacion— y cambiarlos debe seguir
 * siendo cambiar UN archivo (CLAUDE.md §27).
 *
 * «Ganancia» y no «comision» a proposito: es el termino del glosario (Anexo A de
 * la guia de UX), y es ademas el que ya usa la pantalla del propio vendedor.
 */
export const COMMISSION_MODEL_LABELS = {
  tiered: 'Ganancia por tramos',
  fixed_per_ticket: 'Ganancia fija por boleta',
} as const

export type CommissionModel = keyof typeof COMMISSION_MODEL_LABELS

export const COMMISSION_MODEL_VALUES = Object.keys(COMMISSION_MODEL_LABELS) as [
  CommissionModel,
  ...CommissionModel[],
]

export const TICKET_INVENTORY_STATUS_VALUES = Object.keys(
  TICKET_INVENTORY_STATUS_LABELS,
) as TicketInventoryStatus[]

export const TICKET_PAYMENT_STATUS_VALUES = Object.keys(
  TICKET_PAYMENT_STATUS_LABELS,
) as TicketPaymentStatus[]

/**
 * Transiciones de estado de rifa permitidas (BR-R03). `closed -> active`
 * existe pero es exclusiva del Owner: lo verifica la Server Action, porque la
 * base de datos no distingue owner de admin al actualizar `raffles`.
 */
export const RAFFLE_STATUS_TRANSITIONS: Record<RaffleStatus, RaffleStatus[]> = {
  draft: ['active', 'cancelled'],
  active: ['closed', 'cancelled'],
  closed: ['active', 'cancelled'],
  cancelled: [],
}

/** BR-R03: reabrir una rifa cerrada es una accion exclusiva del Owner. */
export function isOwnerOnlyRaffleTransition(from: RaffleStatus, to: RaffleStatus): boolean {
  return from === 'closed' && to === 'active'
}

/** Telefono: mismo formato que el CHECK de profiles/clients en la base de datos. */
export const PHONE_REGEX = /^[0-9+ ()-]{7,20}$/
