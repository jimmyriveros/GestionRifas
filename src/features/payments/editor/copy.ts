import { plural } from '@/features/buyers/copy'
import { formatCOP } from '@/lib/money'

import type { AmountInputProblem } from './rules'

/**
 * Los textos del Payment Allocation Editor y de las piezas que comparten la
 * venta del catálogo y el abono posterior (P02.1, D-277): la boleta, el campo de
 * dinero, «Repartir un pago», el resumen, la revisión y el éxito. Anexo B de la
 * guía de textos: un mensaje no se escribe dos veces.
 *
 * Lo que estos textos no dejan suponer:
 *   · Que el estado que se ve mientras se escribe ya está guardado: es lo que
 *     QUEDARÍA. Nada se guarda hasta confirmar.
 *   · Que el monto repartido sigue siendo una obligación: los montos de cada
 *     boleta mandan, y el total sale de ellos.
 *   · Que un comprobante o un aviso es dinero recibido.
 */
export const EDITOR_COPY = {
  ticket: {
    price: 'Precio de venta',
    /** Lo que se oye junto al precio tachado: la cifra de la rifa, antes de la rebaja. */
    originalPrice: (price: number) => `antes ${formatCOP(price)}`,
    aria: (label: string) => `Boleta ${label}`,
    options: (label: string) => `Opciones de la boleta ${label}`,
    /** Las dos etiquetas de una boleta que no entra en la operación. Se pintan junto a las de pago. */
    keep: 'Pendiente',
    return: 'Por devolver',
    keepNote: 'No se asignará ni se registrará dinero en esta operación.',
    returnNote: 'Vuelve a tu catálogo al confirmar. No se registra dinero.',
    unavailable: 'Ya no está disponible: solo puedes devolverla.',
  },

  amount: {
    // V2.2 (D-279): la pregunta dice qué dinero se escribe y de qué boleta.
    sale: 'Dinero recibido por esta boleta',
    installment: '¿Cuánto recibiste en este abono?',
    /** Lo que se oye después de la etiqueta: la boleta a la que se refiere. */
    forTicket: (label: string) => ` (boleta ${label})`,
    full: 'Pago total',
    fullInstallment: 'Pagar saldo',
    fullAria: (label: string) => `Pago total de la boleta ${label}`,
    fullInstallmentAria: (label: string) => `Pagar el saldo de la boleta ${label}`,
    problem: {
      empty: 'Escribe cuánto recibiste: $0 si no recibiste nada.',
      negative: 'El valor no puede ser negativo.',
      decimal: 'Escribe el valor en pesos enteros, sin decimales.',
      invalid: 'Escribe solo números, por ejemplo 50.000.',
      too_large: 'Ese valor es demasiado grande. Revísalo.',
    } satisfies Record<AmountInputProblem, string>,
    abovePrice: (price: number) =>
      `No puede pasar de ${formatCOP(price)}, el precio de venta de la boleta.`,
    aboveBalance: (balance: number) =>
      `No puede pasar de ${formatCOP(balance)}, el saldo de la boleta.`,
  },

  balance: {
    /** Bajo el campo de una venta: lo que QUEDARÍA por cobrar de esa boleta. */
    pending: 'Quedará pendiente',
    after: 'Saldo después del abono',
    complete: 'Pago completo',
    completeInstallment: 'Quedará pagada',
    /** La situación de HOY, confirmada por la base, en la superficie agrupada (D-279). */
    paidBefore: 'Abonado hasta hoy',
    current: 'Saldo actual',
    /** Lo que se oye de la superficie agrupada, que se lee junta. */
    currentGroup: 'Situación actual de la boleta',
    projectedGroup: 'Resultado si confirmas',
    progressAria: (percentage: number) => `${percentage} % abonado`,
  },

  /**
   * El menú de una boleta (Escenario 11, D-279): qué hacer con ella en esta
   * operación. Anclado a sus tres puntos en pantallas anchas; panel inferior en
   * el teléfono. Elegir no cambia nada guardado: se decide al confirmar.
   */
  menu: {
    title: 'Opciones de la boleta',
    caption: (label: string, price: number) => `${label} · Precio de venta ${formatCOP(price)}`,
    question: '¿Qué quieres hacer con esta boleta?',
    assign: 'Asignar al cliente',
    assignHint: 'La boleta quedará a su nombre al confirmar la venta.',
    keep: 'Dejar pendiente',
    keepHint: 'Resolverás esta boleta más adelante.',
    return: 'Devolver al catálogo',
    returnHint: 'No se asignará al cliente y volverá a estar disponible.',
    editPrice: 'Editar precio',
    close: 'Cerrar',
    chosen: 'Elegida',
    /** Con dinero escrito: qué pasa con él si la boleta no se asigna. */
    amountKept: (amount: number) =>
      `Si la dejas pendiente o la devuelves, sus ${formatCOP(amount)} no se registrarán. Si vuelves a «Asignar al cliente», recuperas lo que escribiste.`,
    /** Con un pago avisado sin verificar: devolverla es una decisión del vendedor, y se dice antes. */
    returnHintDeclared:
      'Tu cliente avisó de un pago: devuélvela solo si comprobaste que no recibiste su dinero.',
    unavailable: 'Esta boleta ya no se puede asignar: solo puedes devolverla o dejarla pendiente.',
    raffleClosed: 'La rifa ya no está activa: esta boleta no se puede asignar.',
    announce: {
      assign: 'Boleta incluida en la venta.',
      keep: 'La boleta queda pendiente. Conservamos lo que escribiste.',
      return: 'La boleta se devolverá al catálogo al confirmar. Conservamos lo que escribiste.',
    },
  },

  bulk: {
    markAll: 'Marcar todas como pagadas',
    payAll: 'Pagar todos los saldos',
    distribute: 'Repartir un pago',
    /** Para quien no ve que los dos botones están encima de las boletas. */
    groupAria: 'Acciones para todas las boletas de abajo',
  },

  distribution: {
    title: 'Repartir un pago',
    description: (count: number) =>
      `Reparte el dinero entre ${count === 1 ? 'esta boleta' : `estas ${count.toLocaleString('es-CO')} boletas`}. Después puedes ajustar cada valor.`,
    label: 'Monto a repartir',
    previewTitle: 'Así se repartirá',
    priceLine: (price: number) => `Precio de venta ${formatCOP(price)}`,
    balanceLine: (balance: number) => `Saldo ${formatCOP(balance)}`,
    replaces: 'Aplicar el reparto cambia los valores que ya escribiste.',
    empty: 'Escribe cuánto quieres repartir.',
    invalid: 'Escribe el valor en pesos enteros, sin decimales ni letras.',
    zero: 'Escribe un valor mayor que $0.',
    above: (max: number) =>
      `Es más de lo que se debe de estas boletas. Escribe ${formatCOP(max)} o menos.`,
    apply: 'Aplicar reparto',
    cancel: 'Cancelar',
    applied: (amount: number, count: number) =>
      `${formatCOP(amount)} repartidos entre ${plural(count, 'boleta', 'boletas')}. Puedes ajustar cada una.`,
  },

  summary: {
    tickets: (count: number) => plural(count, 'boleta', 'boletas'),
    method: 'Forma de pago',
    dateAndNote: 'Fecha y nota',
    dateAndNoteEdited: 'Fecha y nota · Editada',
    date: 'Fecha',
    dateHint: 'Hora de Colombia.',
    note: 'Nota (opcional)',
    noteHint: 'Solo la ves tú.',
    invalidTotal: '—',
    invalidTotalAria: 'Corrige los valores marcados para ver el total.',
  },

  review: {
    back: 'Volver a editar',
    saving: 'Guardando…',
    priceLine: (price: number) => `Precio de venta ${formatCOP(price)}`,
    missing: (amount: number) => `Faltan ${formatCOP(amount)}`,
    /** Los recuentos, solo de los grupos que tienen boletas: «1 pagada · 2 abonadas». */
    counts: (counts: {
      paid: number
      partial: number
      unpaid: number
      kept?: number
      returned?: number
    }) =>
      [
        counts.paid > 0 ? plural(counts.paid, 'pagada', 'pagadas') : null,
        counts.partial > 0 ? plural(counts.partial, 'abonada', 'abonadas') : null,
        counts.unpaid > 0 ? plural(counts.unpaid, 'sin pagar', 'sin pagar') : null,
        counts.kept ? plural(counts.kept, 'queda pendiente', 'quedan pendientes') : null,
        counts.returned
          ? plural(counts.returned, 'vuelve al catálogo', 'vuelven al catálogo')
          : null,
      ]
        .filter(Boolean)
        .join(' · '),
    received: 'Recibido',
    method: 'Forma de pago',
    date: 'Fecha',
    check: (amount: number) =>
      `Comprueba que recibiste los ${formatCOP(amount)} antes de confirmar.`,
    atomic: 'Se guarda todo junto: si algo falla, no se guarda nada.',
    /** Ningún peso cambió de manos: lo que se lee si el servidor rechaza o no responde. */
    failed:
      'No se guardó la operación. Tus valores siguen aquí: revisa el mensaje y vuelve a intentarlo.',
  },

  success: {
    registered: 'Dinero registrado',
    balance: 'Saldo pendiente',
    more: 'Más información',
    loading: 'Actualizando las boletas…',
  },

  help: {
    toggle: 'Ayuda',
    toggleAria: (topic: string) => `Ayuda: ${topic}`,
  },

  mobileBar: {
    total: 'Total a registrar',
  },

  /** Salir de la tarea con lo escrito sin guardar (V2-P-16, D-278). */
  leave: {
    title: 'Salir sin guardar',
    sale: 'Salir sin confirmar la venta',
    installment: 'Salir sin registrar el abono',
    description: 'Lo que escribiste todavía no se ha guardado. Si sales ahora, se pierde.',
    confirm: 'Salir sin guardar',
    cancel: 'Seguir editando',
  },
} as const

/** El texto del error de un campo de dinero, con su tope: precio en una venta, saldo en un abono. */
export function amountErrorText(
  problem: AmountInputProblem | 'above',
  cap: number,
  mode: 'sale' | 'installment',
): string {
  if (problem === 'above') {
    return mode === 'sale'
      ? EDITOR_COPY.amount.abovePrice(cap)
      : EDITOR_COPY.amount.aboveBalance(cap)
  }
  return EDITOR_COPY.amount.problem[problem]
}
