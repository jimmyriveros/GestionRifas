import { formatCOP } from '@/lib/money'

/**
 * Los textos de la salida de un vendedor: pasar sus boletas a otro (V2-P-15,
 * D-292, BR-TP01..BR-TP16). Siguen `docs/UX_COPY_GUIDELINES.md` y su glosario
 * (Anexo A): se **pasan** boletas a otro vendedor —«reasignar», «transferir» y
 * «mover» son palabras del código—, y lo protegido se **resuelve**.
 *
 * EL PERSONAL LEE RECUENTOS, NUNCA CLIENTES (D-198, BR-TP16): ni un nombre, ni un
 * teléfono, ni un saldo de la cartera del vendedor. De una compra protegida ve
 * su referencia, la rifa, los números y su valor, lo mismo que ya ve al
 * suspenderlo.
 */

function plural(n: number, one: string, many: string): string {
  return n === 1 ? `1 ${one}` : `${n.toLocaleString('es-CO')} ${many}`
}

export const boletas = (n: number) => plural(n, 'boleta', 'boletas')
export const clientes = (n: number) => plural(n, 'cliente', 'clientes')
export const compras = (n: number) => plural(n, 'compra', 'compras')

export type HandoverGroup = 'unpaid' | 'partial' | 'paid' | 'unsold'

export const HANDOVER_GROUPS = [
  'unpaid',
  'partial',
  'paid',
  'unsold',
] as const satisfies readonly HandoverGroup[]

export const HANDOVER_COPY = {
  entry: {
    title: 'Sus clientes y boletas',
    lead: (name: string) =>
      `${name} ya no tiene acceso. Pasa sus boletas a otro vendedor para que sus clientes sigan teniendo quién los atienda.`,
    movable: (n: number) => `${plural(n, 'boleta puede', 'boletas pueden')} pasar a otro vendedor`,
    paid: (n: number) => `${plural(n, 'pagada cambia', 'pagadas cambian')} solo de contacto`,
    protected: (n: number) => `${plural(n, 'compra por resolver', 'compras por resolver')} antes`,
    nothing: 'No le quedan boletas por pasar a otro vendedor.',
    last: (date: string, name: string) => `La última vez pasaron a ${name}, el ${date}.`,
    action: 'Pasar sus boletas a otro vendedor',
    resolve: 'Resolver sus compras',
  },

  header: {
    title: 'Pasar sus boletas a otro vendedor',
    description: (name: string) =>
      `${name} ya no tiene acceso. Elige quién atenderá a sus clientes.`,
    back: (name: string) => `Volver a la ficha de ${name}`,
  },

  hasAccess: (name: string) =>
    `${name} todavía tiene acceso. Para pasar sus boletas, primero suspende o desactiva su acceso desde su ficha.`,

  protected: {
    title: 'Compras por resolver',
    caption: (name: string) =>
      `Tienen dinero sin verificar. Mientras no decidas qué pasó, siguen protegidas y se quedan con ${name}.`,
    purchase: (reference: string | null) => (reference ? `Compra ${reference}` : 'Compra'),
    installment: 'Abono avisado',
    refundPending: 'Devolución de dinero pendiente',
    detail: (count: number, total: number) => `${boletas(count)} · ${formatCOP(total)}`,
    declared: (date: string) => `Avisó del pago el ${date}`,
    action: 'Resolver',
    actionAria: (label: string) => `Resolver ${label}`,
    nextDraw: (date: string) =>
      `El próximo sorteo es el ${date}. Si puedes, resuelve estas compras antes: después de un sorteo no se cambia su resultado.`,
    none: 'No tiene compras por resolver.',
  },

  resolve: {
    question: '¿Qué pasó con el dinero?',
    kinds: {
      purchase: {
        keep: {
          title: 'Mantener pendiente',
          hint: 'Sigue protegida y se queda con el vendedor. Puedes decidir después.',
        },
        close: {
          title: 'Cerrar sin venta',
          hint: 'No hubo venta y no queda dinero por devolver. Las boletas quedan disponibles.',
        },
        confirm: {
          title: 'Confirmar compra',
          hint: 'El vendedor recibió dinero. Escribe cuánto: el abono queda a su nombre.',
        },
      },
      installment: {
        keep: {
          title: 'Mantener pendiente',
          hint: 'El aviso sigue abierto y la boleta se queda con el vendedor.',
        },
        close: {
          title: 'Cerrar el aviso sin abono',
          hint: 'El dinero no llegó y no queda nada por devolver. La boleta conserva su saldo.',
        },
        register: {
          title: 'Registrar el abono',
          hint: 'El vendedor recibió el dinero. El abono queda a su nombre.',
        },
      },
    },
    amount: (name: string) => `Cuánto recibió ${name}`,
    amountHint: (total: number) =>
      `La compra vale ${formatCOP(total)}. Si recibió menos, las boletas quedan abonadas.`,
    installmentAmountHint: 'Escribe lo que de verdad le llegó, no lo que avisó el cliente.',
    method: 'Cómo lo recibió',
    date: 'Fecha en que lo recibió',
    reason: 'Motivo',
    reasonHint: 'Queda guardado en el historial de la organización.',
    note: 'Nota (opcional)',
    noMoney: 'No queda dinero pendiente de devolver',
    consequence: {
      keep: 'No cambia nada: sigue protegida y no pasa al otro vendedor.',
      closePurchase:
        'Las boletas quedan disponibles y Rifas le avisa al cliente que la compra se cerró.',
      closeInstallment:
        'El aviso se cierra. La boleta conserva su saldo y puede pasar al otro vendedor.',
      money: (name: string) =>
        `El abono queda a nombre de ${name}, que fue quien lo recibió. Lo registras tú, y queda en el historial.`,
    },
    confirm: {
      keep: 'Mantener pendiente',
      closePurchase: 'Cerrar sin venta',
      closeInstallment: 'Cerrar el aviso',
      confirm: 'Confirmar compra',
      register: 'Registrar abono',
    },
    back: 'Volver',
    saving: 'Guardando…',
    done: {
      kept: 'Sigue pendiente.',
      closed: 'Quedó cerrada sin venta.',
      confirmed: (name: string) => `Compra confirmada a nombre de ${name}.`,
      registered: (name: string) => `Abono registrado a nombre de ${name}.`,
      already_done: 'Esto ya estaba resuelto. No se repitió nada.',
    },
    lost: 'No pudimos confirmar si se guardó. Vuelve a intentarlo: si ya se había guardado, no se repite.',
  },

  receiver: {
    title: 'Quién los atiende ahora',
    caption: 'Solo vendedores con acceso.',
    label: 'Vendedor que recibe',
    placeholder: 'Elige un vendedor',
    noAccountsSuffix: ' · sin cuentas para recibir pagos',
    none: 'No hay otro vendedor con acceso. Para que la organización atienda a estos clientes, crea un vendedor propio, por ejemplo «Oficina principal».',
    noAccounts: (name: string) =>
      `${name} no tiene cuentas para recibir pagos. Sus clientes leerán «No hay cuentas disponibles» hasta que registre una.`,
  },

  groups: {
    title: 'Qué boletas pasan',
    caption: 'Elige los grupos. Cada boleta conserva sus números, su precio y su historial.',
    labels: {
      unpaid: 'Vendidas sin abono',
      partial: 'Abonadas',
      paid: 'Pagadas',
      unsold: 'Sin vender',
    } satisfies Record<HandoverGroup, string>,
    hints: {
      unpaid: () => 'Pasan con su cliente.',
      partial: (name: string) =>
        `Pasan con su cliente. Lo abonado sigue a nombre de ${name}, que fue quien lo recibió.`,
      paid: () =>
        'No cambian de vendedor ni de ganancia: solo quién atiende al cliente y entrega el paz y salvo.',
      unsold: () => 'Pasan a su inventario, igual que con «Cambiar vendedor».',
    } satisfies Record<HandoverGroup, (name: string) => string>,
    protectedLeft: (n: number, name: string) =>
      `${plural(n, 'boleta protegida se queda', 'boletas protegidas se quedan')} con ${name} hasta que ${n === 1 ? 'la' : 'las'} resuelvas.`,
    empty: 'No le quedan boletas por pasar.',
  },

  manual: {
    title: 'Clientes sin cuenta de comprador',
    body: (clients: number, tickets: number) =>
      `${clientes(clients)} sin cuenta de comprador, con ${boletas(tickets)}: pasarán su nombre y su teléfono, nada más.`,
    authorize: 'Autorizo pasar su nombre y su teléfono',
    left: (name: string) => `Sin tu autorización, sus boletas se quedan con ${name}.`,
  },

  summary: {
    title: 'Resumen',
    receiver: 'Vendedor que recibe',
    clients: 'Clientes que pasan',
    moving: 'Boletas que pasan',
    protected: 'Se quedan protegidas',
    paidContact: 'Pagadas: cambia su contacto',
    discounted: 'Con rebaja',
    reused: (name: string) => `Clientes que ya tiene ${name}`,
    duplicates: 'Posibles duplicados por teléfono',
    manualLeft: 'De clientes sin cuenta, se quedan',
    action: 'Revisar',
    chooseReceiver: 'Elige quién los atiende para continuar.',
    chooseGroup: 'Elige al menos un grupo de boletas.',
    loading: 'Actualizando…',
  },

  review: {
    title: 'Revisa antes de pasar las boletas',
    subtitle: (from: string, to: string) => `De ${from} a ${to}.`,
    counts: (tickets: number, clients: number) => `${boletas(tickets)} · ${clientes(clients)}`,
    row: {
      unpaid: (n: number) => plural(n, 'boleta vendida sin abono', 'boletas vendidas sin abono'),
      partial: (n: number) => plural(n, 'boleta abonada', 'boletas abonadas'),
      paid: (n: number) => plural(n, 'boleta pagada', 'boletas pagadas'),
      unsold: (n: number) => `${boletas(n)} sin vender`,
    } satisfies Record<HandoverGroup, (n: number) => string>,
    manualRow: (n: number) => `${clientes(n)} sin cuenta de comprador`,
    manualRowCaption: 'Pasan su nombre y su teléfono, nada más.',
    buyersNotice:
      'Rifas le avisa a cada cliente con cuenta de comprador quién atiende ahora sus boletas y dónde pagarle.',
    confirm: 'Pasar boletas',
  },

  success: {
    title: (to: string) => `Las boletas pasaron a ${to}`,
    lead: (tickets: number, clients: number) =>
      clients > 0
        ? `${tickets === 1 ? 'Pasó' : 'Pasaron'} ${boletas(tickets)} de ${clientes(clients)}.`
        : `${tickets === 1 ? 'Pasó' : 'Pasaron'} ${boletas(tickets)}.`,
    buyersNotified: (n: number) =>
      `${n === 1 ? 'Le' : 'Les'} dejamos un aviso en Rifas a ${clientes(n)} con cuenta de comprador.`,
    metrics: { tickets: 'Boletas que pasaron', clients: 'Clientes' },
    protectedLeft: (n: number, from: string) =>
      n === 1
        ? `Sigue protegida 1 boleta de ${from}. Resuélvela cuando sepas qué pasó con su dinero y vuelve a pasarla.`
        : `Siguen protegidas ${boletas(n)} de ${from}. Resuélvelas cuando sepas qué pasó con su dinero y vuelve a pasarlas.`,
    manualLeft: (clients: number, tickets: number, from: string) =>
      `${clientes(clients)} sin cuenta de comprador ${clients === 1 ? 'se quedó' : 'se quedaron'} con ${from}, con ${boletas(tickets)}.`,
    alreadyTitle: 'Ya estaba hecho',
    // «Traspaso» es palabra de documentos, no de pantalla (Anexo A, P04).
    alreadyLead: (to: string) => `Estas boletas ya habían pasado a ${to}. No se repitió nada.`,
    backTo: (name: string) => `Volver a la ficha de ${name}`,
    seeReceiver: (name: string) => `Ver la ficha de ${name}`,
  },

  errors: {
    denied: 'No tienes permiso para pasar las boletas de un vendedor.',
    invalid: 'Revisa lo que elegiste y vuelve a intentarlo.',
  },
} as const

/** Lo que lee el vendedor que recibe, en su cartera (BR-TP12). */
export const INHERITED_COPY = {
  clientNotice: {
    title: 'Viene de otro vendedor',
    body: 'Ves sus boletas, el precio acordado y lo que falta por pagar. Los abonos que recibió el vendedor anterior no se muestran uno por uno.',
  },
  duplicate: (name: string) =>
    `Puede ser la misma persona que ${name}: tienen el mismo teléfono. Revísalo antes de registrar abonos.`,
  duplicateLink: (name: string) => `Ver a ${name}`,
  mark: 'Recibida de otro vendedor',
  paidBefore: (amount: number) => `Abonado antes de que la atendieras: ${formatCOP(amount)}`,
  /** En «Abonos de esta boleta»: los del vendedor anterior no se ven uno por uno. */
  earlierPayments: (amount: number) =>
    `${formatCOP(amount)} se abonaron antes de que la atendieras. Los recibió otro vendedor y no se muestran uno por uno.`,
  /**
   * Bajo «Ya cobraste» del panel (I-240, D-293): esa cifra es lo que recibió el
   * vendedor, y lo de antes se dice aparte. Explica por qué no suma con «Total
   * vendido».
   */
  collectedBefore: (amount: number) =>
    `Otro vendedor recibió ${formatCOP(amount)} de las boletas que te pasaron, antes de que las atendieras. Ese dinero no está en «Ya cobraste».`,
  /** En «Mis pagos» y en los reportes, bajo «Total recaudado» (I-240, D-293). */
  collectedReport: (amount: number) =>
    `«Total recaudado» es lo que recibiste tú. Otro vendedor recibió ${formatCOP(amount)} de las boletas que te pasaron, antes de que las atendieras.`,
  /**
   * La ganancia de un integrante, vista por su vendedor a cargo: una parte sale de
   * boletas que no están en «boletas cobradas» (BR-TP05, BR-TP07; I-240).
   */
  memberEarnedFromInherited: (amount: number) =>
    `Incluye ${formatCOP(amount)} de boletas que le pasaron de otro vendedor: su parte de lo que cobró en cada una.`,
  /** En «Ventas por fecha»: «Abonado» es de la boleta, también lo de antes (I-240). */
  salesIncludeEarlier:
    'Algunas de estas boletas te las pasó otro vendedor. Su «Abonado» cuenta todo lo que llevan pagado, también lo que él haya recibido antes de que las atendieras.',
  contact: {
    title: 'Boletas pagadas que atiendes',
    caption:
      'Las vendió otro vendedor y ya están pagadas. Tú atiendes a su cliente y registras la entrega del paz y salvo.',
  },
  priceLocked: 'El precio lo acordó el vendedor que la vendió y ya no se puede cambiar.',
} as const
