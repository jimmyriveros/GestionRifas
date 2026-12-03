import { BUYER_COPY } from '@/features/buyers/copy'
import { SELLER_SALES_COPY } from '@/features/buyer-requests/sales-copy'
import { INSTALLMENT_COPY } from '@/features/payments/installment-copy'

/**
 * Rifas Help Engine — el registro de ayudas (D-282, BR-Y105..BR-Y108).
 *
 * UNA LISTA TIPADA, EN CÓDIGO. No hay administrador de contenidos ni tabla:
 * una ayuda nueva es una entrada aquí y, donde haga falta, UNA línea en la
 * pantalla (`HelpToggle`, `HelpButton`, `HelpTip` o `HelpInline`). El centro de
 * ayuda la recoge sola.
 *
 * CINCO NIVELES, DE MENOS A MÁS (Apple HIG, «Offering help»; TipKit como idea):
 *   inline      lo imprescindible para no equivocarse; siempre a la vista.
 *   contextual  «Ayuda» junto a lo que explica; se abre cuando se pide.
 *   tip         una recomendación breve que aparece cuando viene al caso, se
 *               puede descartar y no vuelve (por persona y versión).
 *   guide       una explicación algo más larga, con pasos; también bajo demanda.
 *   (centro)    todas las de un rol, juntas, para volver a consultarlas.
 *
 * LO QUE UNA AYUDA NO HACE: obligar a leerla, tapar un control, interrumpir una
 * operación de dinero o seguir lo que hace la persona. La condición de un tip la
 * decide la pantalla con lo que ya tiene delante (cuántas boletas hay, si usó o
 * no un botón): no se registra ni se envía a ningún sitio.
 *
 * Los textos siguen `docs/UX_COPY_GUIDELINES.md`; cuando una explicación ya
 * estaba aprobada en otra parte (`sales-copy`, `installment-copy`, `buyers/copy`)
 * se toma de allí, no se escribe otra vez.
 */

/**
 * `staff` (V2-P-15, D-292): las ayudas del Dueño y del Administrador. No tienen
 * centro de ayuda propio —se leen en su pantalla—, así que van con
 * `inCenter: false` y `HelpButton` no ofrece el enlace al centro.
 */
export type HelpRole = 'buyer' | 'seller' | 'staff'

export type HelpKind = 'inline' | 'contextual' | 'tip' | 'guide'

/** La pantalla (o tarea) a la que acompaña una ayuda. */
export type HelpScreen =
  | 'seller.sale'
  | 'seller.installment'
  | 'seller.share'
  | 'buyer.checkout'
  | 'buyer.payment'
  | 'buyer.purchase'
  | 'buyer.ticket'
  | 'seller.client'
  | 'staff.handover'

export type HelpEntry = {
  /** Estable: es la clave del descarte y de las pruebas. No se reutiliza. */
  id: string
  /** Súbela cuando el contenido cambie tanto que un tip descartado deba volver. */
  version: number
  role: HelpRole
  /** El módulo, como lo lee la persona en el centro de ayuda. */
  module: string
  screen: HelpScreen
  /** La pieza de la pantalla a la que acompaña, si es una en concreto. */
  component?: string
  kind: HelpKind
  title: string
  /** Párrafos cortos: una idea cada uno. */
  body: readonly string[]
  /** Pasos numerados, para una guía. */
  steps?: readonly string[]
  /** Entre varias ayudas que podrían mostrarse a la vez, gana la mayor. */
  priority: number
  /** Un tip se enseña una vez y se recuerda el descarte; lo demás, siempre que se pida. */
  frequency: 'once' | 'on_demand' | 'always'
  /** Dónde seguir, si la ayuda lleva a algún sitio. */
  related?: { label: string; href: string }
  /** `false` solo para lo que no tiene sentido fuera de su pantalla. */
  inCenter: boolean
  locale: 'es'
}

const SELLER_MODULE_SALES = 'Ventas pendientes'
const SELLER_MODULE_PAYMENTS = 'Abonos'
const BUYER_MODULE_PURCHASE = 'Tu compra'
const BUYER_MODULE_ACCOUNT = 'Tu cuenta'
const BUYER_MODULE_TICKETS = 'Tus boletas'
const SELLER_MODULE_CLIENTS = 'Clientes'
const STAFF_MODULE_SELLERS = 'Vendedores'

const purchaseHelp = BUYER_COPY.purchase.help

export const HELP_ENTRIES = [
  // ---------------------------------------------------------------- Vendedor
  {
    id: 'seller.sale.confirm',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    component: 'Boletas de la compra',
    kind: 'contextual',
    title: 'Cómo confirmar una venta',
    body: [SELLER_SALES_COPY.editor.help],
    steps: [
      'Comprueba en tu cuenta el dinero que recibiste.',
      'Escribe en cada boleta lo que recibiste por ella.',
      'Toca «Revisar y confirmar» y lee el resumen.',
      'Toca «Confirmar venta». Se guarda todo junto.',
    ],
    priority: 100,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'seller.sale.received-money.inline',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    component: 'Boletas de la compra',
    kind: 'inline',
    title: 'Solo el dinero recibido',
    body: [SELLER_SALES_COPY.editor.caption],
    priority: 100,
    frequency: 'always',
    inCenter: false,
    locale: 'es',
  },
  {
    id: 'seller.sale.received-money',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    kind: 'contextual',
    title: 'Qué significa «dinero recibido»',
    body: [
      'Es el dinero que ya está en tu cuenta o en tu mano por esa boleta.',
      'Un aviso de pago o un comprobante no cuentan: primero compruébalo en tu cuenta.',
      'Lo que escribas baja el saldo de tu cliente. Si no has recibido nada, deja $0.',
    ],
    priority: 90,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'seller.sale.full-payment',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    component: 'Pago total',
    kind: 'contextual',
    title: 'Cómo usar «Pago total»',
    body: [
      'Pone en esa boleta su precio de venta completo, de un toque.',
      'Para todas a la vez, usa «Marcar todas como pagadas».',
      'Úsalo solo si ya recibiste todo el dinero de esa boleta.',
    ],
    priority: 80,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'seller.sale.distribute',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    component: 'Repartir un pago',
    kind: 'contextual',
    title: 'Cómo repartir un pago',
    body: [
      'Sirve cuando recibiste un solo pago por varias boletas.',
      'El reparto va por partes iguales y nunca pasa del precio de cada boleta.',
    ],
    steps: [
      'Toca «Repartir un pago».',
      'Escribe el monto que recibiste.',
      'Revisa «Así se repartirá» y toca «Aplicar reparto».',
    ],
    priority: 70,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'seller.sale.distribute.tip',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    component: 'Repartir un pago',
    kind: 'tip',
    title: 'Reparte un pago en un paso',
    body: ['Puedes repartir el dinero entre todas las boletas en un solo paso.'],
    priority: 50,
    frequency: 'once',
    inCenter: false,
    locale: 'es',
  },
  {
    id: 'seller.sale.edit-after-distribute',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    kind: 'contextual',
    title: 'Cómo ajustar los valores después de repartir',
    body: [
      'El reparto solo llena los campos una vez.',
      'Después puedes cambiar el valor de cualquier boleta. El total se calcula solo.',
    ],
    priority: 60,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'seller.sale.discount',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    component: 'Editar precio',
    kind: 'contextual',
    title: 'Cómo rebajar el precio de una boleta',
    body: [
      'Abre las opciones de la boleta y toca «Editar precio». Escribe el nuevo precio de venta antes de confirmar.',
      'La rebaja sale de tu ganancia. Solo puedes rebajar hasta el límite que ves en pantalla.',
    ],
    priority: 50,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'seller.sale.review-deadline',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    component: 'Plazo de revisión',
    kind: 'guide',
    title: 'Qué significa el plazo de revisión',
    body: [
      'Cuando un cliente avisa de su pago, sus boletas quedan protegidas y tienes un plazo para revisarlo.',
      'Si el plazo termina, la compra pasa a «Requiere atención» y te llega un recordatorio.',
      'Las boletas no se liberan solas: siguen protegidas hasta que confirmes la venta o las devuelvas.',
      'Volver a abrir WhatsApp no reinicia el plazo.',
    ],
    priority: 40,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'seller.sale.payment-not-found',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    component: 'No encuentro el pago',
    kind: 'guide',
    title: 'Qué hacer cuando no encuentras un pago',
    body: [
      'Marcarlo no registra ningún pago y no libera las boletas: siguen protegidas.',
      'Devuelve una boleta al catálogo solo si estás seguro de que no recibiste el dinero.',
    ],
    steps: [
      'Revisa bien tu cuenta: el nombre, el valor y la fecha.',
      'Si no aparece, abre «Opciones de la compra» y toca «No encuentro el pago».',
      'Tu cliente recibe un aviso para revisar su comprobante y volver a enviártelo.',
      'Cuando lo encuentres, confirma la venta como siempre.',
    ],
    priority: 30,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'seller.share.tickets',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.share',
    kind: 'contextual',
    title: 'Cómo compartir boletas con tu cliente',
    body: [
      'Después de confirmar la venta, toca «Compartir boletas con el cliente». Verás la imagen con sus números y el mensaje.',
      'Rifas no envía nada: tú eliges el chat y envías el mensaje.',
      'También puedes hacerlo después, desde la ficha del cliente.',
    ],
    priority: 20,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    // V2-P-18 (D-287): una boleta con el pago avisado no se devuelve sin decir qué
    // pasó con el dinero.
    id: 'seller.sale.resolve',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_SALES,
    screen: 'seller.sale',
    component: 'Opciones de la boleta',
    kind: 'contextual',
    title: 'Cómo resolver una boleta sin venta',
    body: [
      'Si tu cliente avisó de un pago, la boleta no vuelve al catálogo hasta que digas qué pasó con su dinero.',
      'Si recibiste dinero y lo vas a devolver, la boleta sigue protegida. Cuando lo devuelvas, toca «Confirmar que devolviste el dinero».',
    ],
    steps: [
      'Si el dinero no llegó, toca antes «No encuentro el pago» en la compra.',
      'Abre las opciones de la boleta y toca «Resolver sin venta».',
      'Elige qué pasó, escribe el motivo y confirma.',
    ],
    priority: 60,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'seller.installment.register',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_PAYMENTS,
    screen: 'seller.installment',
    component: 'Boletas con saldo',
    kind: 'contextual',
    title: 'Cómo registrar un abono',
    body: [INSTALLMENT_COPY.help],
    steps: [
      'Abre la boleta o la ficha del cliente y toca «Registrar abono».',
      'Escribe cuánto recibiste por cada boleta. «Pagar saldo» pone lo que falta.',
      'Revisa el abono y regístralo.',
    ],
    priority: 100,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },

  // --------------------------------------------------------------- Comprador
  {
    id: 'buyer.purchase.how',
    version: 1,
    role: 'buyer',
    module: BUYER_MODULE_PURCHASE,
    screen: 'buyer.purchase',
    kind: 'contextual',
    title: 'Cómo funciona la compra',
    body: [purchaseHelp.note],
    steps: purchaseHelp.items.map(([title, text]) => `${title}: ${text}`),
    priority: 100,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'buyer.purchase.reservation',
    version: 1,
    role: 'buyer',
    module: BUYER_MODULE_PURCHASE,
    screen: 'buyer.checkout',
    kind: 'contextual',
    title: 'Cuándo se reservan tus boletas',
    body: [
      'Elegir boletas no las reserva. La reserva empieza cuando tocas «Continuar al pago».',
      'Desde ese momento tienes el tiempo que ves en pantalla para pagar y enviar el comprobante.',
      'Si se acaba sin que avises de tu pago, las boletas vuelven al catálogo.',
    ],
    priority: 90,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'buyer.checkout.sign-in',
    version: 1,
    role: 'buyer',
    module: BUYER_MODULE_ACCOUNT,
    screen: 'buyer.checkout',
    component: 'Tu cuenta',
    kind: 'contextual',
    title: 'Cómo iniciar sesión mientras compras',
    body: [
      'En el paso «Tu cuenta», elige «Iniciar sesión» y escribe tu correo o tu celular y tu contraseña.',
      'Tus boletas elegidas se conservan: al entrar sigues donde ibas.',
    ],
    priority: 80,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'buyer.checkout.activate',
    version: 1,
    role: 'buyer',
    module: BUYER_MODULE_ACCOUNT,
    screen: 'buyer.checkout',
    component: 'Revisa tu correo',
    kind: 'guide',
    title: 'Cómo activar tu cuenta',
    body: ['¿No llegó? Revisa el correo no deseado o toca «Reenviar correo».'],
    steps: [
      'Abre el correo que te enviamos al crear tu cuenta.',
      'Toca el enlace para confirmar tu correo. Puedes abrirlo en este u otro dispositivo.',
      'Vuelve a tu compra y toca «Ya activé mi cuenta».',
    ],
    priority: 70,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'buyer.payment.how',
    version: 1,
    role: 'buyer',
    module: BUYER_MODULE_PURCHASE,
    screen: 'buyer.payment',
    kind: 'guide',
    title: 'Cómo realizar el pago',
    body: [
      'Rifas no recibe el dinero: le pagas directamente a tu vendedor.',
      'Abrir WhatsApp no envía nada por ti ni registra tu pago.',
    ],
    steps: [
      'Copia el dato de una de las cuentas de tu vendedor.',
      'Haz la transferencia desde tu banco o tu billetera, por el total de tu compra.',
      'Toca «Enviar comprobante por WhatsApp» y adjunta el comprobante en el chat.',
    ],
    priority: 100,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'buyer.purchase.reported',
    version: 1,
    role: 'buyer',
    module: BUYER_MODULE_PURCHASE,
    screen: 'buyer.purchase',
    component: 'Por confirmar',
    kind: 'contextual',
    title: 'Qué significa «Por confirmar»',
    body: [
      'Ya indicaste que pagaste. Tu vendedor tiene que comprobar el dinero en su cuenta.',
      'Mientras tanto tus boletas están protegidas y no tienes que hacer nada más.',
      'Cuando confirme, esta pantalla se actualiza sola.',
    ],
    priority: 90,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'buyer.purchase.attention',
    version: 1,
    role: 'buyer',
    module: BUYER_MODULE_PURCHASE,
    screen: 'buyer.purchase',
    component: 'Requiere atención',
    kind: 'contextual',
    title: 'Qué significa «Requiere atención»',
    body: [
      'Tu vendedor todavía no ha podido confirmar tu pago: se acabó su plazo para revisarlo o no lo encuentra.',
      'Escríbele y, si te lo pide, vuelve a enviarle el comprobante.',
      'Tus boletas siguen protegidas mientras se resuelve.',
    ],
    priority: 80,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
  {
    id: 'buyer.ticket.installment',
    version: 1,
    role: 'buyer',
    module: BUYER_MODULE_TICKETS,
    screen: 'buyer.ticket',
    kind: 'contextual',
    title: 'Cómo realizar otro abono',
    body: [
      'Abre la boleta en «Mis boletas» y toca «Realizar un abono».',
      'Paga a una de las cuentas de tu vendedor y envíale el comprobante.',
      'Tu saldo cambia cuando tu vendedor registre el abono.',
    ],
    priority: 100,
    frequency: 'on_demand',
    related: { label: 'Ir a Mis boletas', href: '/comprador/boletas' },
    inCenter: true,
    locale: 'es',
  },
  // V2-P-15 (D-292): la salida de un vendedor. Las del personal se leen en su
  // pantalla; la del vendedor que recibe, también en su centro de ayuda.
  {
    id: 'staff.handover.protected',
    version: 1,
    role: 'staff',
    module: STAFF_MODULE_SELLERS,
    screen: 'staff.handover',
    component: 'Compras por resolver',
    kind: 'contextual',
    title: 'Cómo resolver las compras protegidas',
    body: [
      'Son compras en las que el cliente avisó de un pago que nadie ha verificado. No pasan a otro vendedor hasta que decidas qué pasó con ese dinero.',
      'Si el vendedor recibió dinero, confirma la compra con lo que de verdad recibió: el abono queda a su nombre, porque fue quien lo recibió. Nadie le vuelve a cobrar al cliente lo que ya entregó.',
      'Si no hubo venta ni queda dinero por devolver, ciérrala sin venta. Si todavía no lo sabes, mantenla pendiente: sigue protegida.',
    ],
    priority: 100,
    frequency: 'on_demand',
    inCenter: false,
    locale: 'es',
  },
  {
    id: 'staff.handover.transfer',
    version: 1,
    role: 'staff',
    module: STAFF_MODULE_SELLERS,
    screen: 'staff.handover',
    component: 'Qué boletas pasan',
    kind: 'contextual',
    title: 'Qué pasa con las boletas y el dinero',
    body: [
      'Las vendidas sin abono y las abonadas pasan con su cliente, su precio y sus números. Lo que ya se abonó sigue a nombre de quien lo recibió.',
      'Las pagadas no cambian de vendedor ni de ganancia: solo cambia quién atiende al cliente y entrega el paz y salvo.',
      'Cuando una boleta que pasó queda pagada, cada vendedor gana en proporción a lo que cobró, con su propio acuerdo. Una boleta que pasa no sube de tramo a nadie, y la rebaja la sigue asumiendo quien la dio.',
      'Los clientes con cuenta de comprador ven a su nuevo vendedor y sus cuentas, y reciben un aviso. Los que no tienen cuenta solo pasan si lo autorizas, con su nombre y su teléfono.',
    ],
    priority: 90,
    frequency: 'on_demand',
    inCenter: false,
    locale: 'es',
  },
  {
    id: 'seller.client.inherited',
    version: 1,
    role: 'seller',
    module: SELLER_MODULE_CLIENTS,
    screen: 'seller.client',
    kind: 'contextual',
    title: 'Clientes que recibes de otro vendedor',
    body: [
      'Cuando un vendedor se retira, el Dueño puede pasarte sus clientes y sus boletas. Las atiendes como las tuyas: registras sus abonos y entregas el paz y salvo.',
      'De cada boleta ves el precio acordado, lo abonado antes de que la atendieras y lo que falta. Los abonos del vendedor anterior no se muestran uno por uno.',
      'El precio ya no se puede cambiar: lo acordó quien la vendió. Cuando la boleta quede pagada, ganas en proporción a lo que tú cobraste.',
      'En tu panel y en tus reportes, «Ya cobraste» y «Total recaudado» cuentan solo lo que recibiste tú. Lo que recibió el otro vendedor se dice aparte.',
      'Si un cliente que recibes tiene el mismo teléfono que uno tuyo, Rifas te lo avisa. No se unen solos: decide tú.',
    ],
    priority: 80,
    frequency: 'on_demand',
    inCenter: true,
    locale: 'es',
  },
] as const satisfies readonly HelpEntry[]

export type HelpId = (typeof HELP_ENTRIES)[number]['id']

const BY_ID = new Map<string, HelpEntry>(HELP_ENTRIES.map((entry) => [entry.id, entry]))

export function getHelp(id: HelpId): HelpEntry {
  // El tipo garantiza que existe; el `Map` solo evita recorrer la lista.
  return BY_ID.get(id) as HelpEntry
}

function byPriority(a: HelpEntry, b: HelpEntry): number {
  return b.priority - a.priority || a.id.localeCompare(b.id)
}

/** Lo que se puede consultar bajo demanda en una pantalla, lo más importante primero. */
export function helpForScreen(screen: HelpScreen): HelpEntry[] {
  return HELP_ENTRIES.filter(
    (entry): entry is (typeof HELP_ENTRIES)[number] =>
      entry.screen === screen && (entry.kind === 'contextual' || entry.kind === 'guide'),
  ).sort(byPriority)
}

export type HelpCenterGroup = { module: string; entries: HelpEntry[] }

/** El centro de ayuda de un rol: todo lo consultable, agrupado por módulo. */
export function helpCenterGroups(role: HelpRole): HelpCenterGroup[] {
  const groups = new Map<string, HelpEntry[]>()
  for (const entry of HELP_ENTRIES) {
    if (entry.role !== role || !entry.inCenter) continue
    const list = groups.get(entry.module) ?? []
    list.push(entry)
    groups.set(entry.module, list)
  }
  return [...groups.entries()].map(([module, entries]) => ({
    module,
    entries: entries.sort(byPriority),
  }))
}

/** La dirección del centro de ayuda de cada rol. */
export const HELP_CENTER_PATH: Record<Exclude<HelpRole, 'staff'>, string> = {
  seller: '/seller/ayuda',
  buyer: '/comprador/ayuda',
}

/** El ancla de una ayuda dentro del centro: `/seller/ayuda#seller-sale-confirm`. */
export function helpAnchor(id: string): string {
  return id
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
