/**
 * Desactivación segura de vendedores (D-274, BR-Y59..BR-Y66): los textos y la
 * lógica PURA de lo que se le dice al personal antes de sacar a alguien.
 *
 * La autoridad es la base: una guarda impide la desactivación normal con dinero
 * por verificar, y solo `suspend_member` la salta. Esto sirve para explicar
 * ANTES, con las cantidades que devuelve `member_deactivation_blockers`. Nunca
 * hay clientes, comprobantes, abonos ni saldos: solo cuántas operaciones son.
 */

export type DeactivationBlockers = {
  isActive: boolean
  /** Compras pendientes de pago, sin declaración: se cancelan al salir. */
  awaitingPayment: number
  /** Compras con pago declarado o en «Requiere atención». Impiden la desactivación normal. */
  paymentReview: number
  /** Avisos de abono sin registrar. También la impiden. */
  installmentReports: number
  /** Rifas con su cierre de cuentas sin terminar. Solo un aviso. */
  settlementOpen: number
  canSuspend: boolean
}

export const SUSPENSION_REASON_MIN = 10
export const SUSPENSION_REASON_MAX = 500

const plural = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`)

/** Cuántas operaciones impiden la desactivación normal. */
export function blockingCount(blockers: DeactivationBlockers): number {
  return blockers.paymentReview + blockers.installmentReports
}

export const DEACTIVATION_COPY = {
  menu: { deactivate: 'Desactivar', activate: 'Activar' },
  loading: 'Revisando lo que tiene pendiente…',
  loadFailed:
    'No pudimos revisar lo que esta persona tiene pendiente. Vuelve a intentarlo en unos segundos.',
  retry: 'Reintentar',
  cancel: 'Cancelar',

  title: 'Desactivar usuario',
  consequence: (name: string) =>
    `${name} dejará de poder ingresar de inmediato, incluso con una sesión abierta. Sus boletas, clientes y pagos se conservan.`,
  confirm: 'Desactivar',
  done: 'Usuario desactivado.',

  // Lo que se cancela solo: compras sin pago. Se dice antes de confirmar.
  awaiting: (n: number) =>
    `${plural(n, 'compra pendiente de pago se cancelará', 'compras pendientes de pago se cancelarán')} y sus boletas volverán a quedar disponibles.`,
  // El cierre de cuentas pendiente avisa; no impide (BR-Z21).
  settlement: (n: number) =>
    `Tiene el cierre de cuentas sin terminar en ${plural(n, 'rifa', 'rifas')}. Lo que recibió y lo que pagó se registra antes de desactivar.`,

  blockedTitle: 'Todavía no se puede desactivar',
  blocked: (name: string, blockers: DeactivationBlockers) => {
    const parts: string[] = []
    if (blockers.paymentReview > 0)
      parts.push(
        plural(
          blockers.paymentReview,
          'compra con un pago por verificar',
          'compras con un pago por verificar',
        ),
      )
    if (blockers.installmentReports > 0)
      parts.push(
        plural(
          blockers.installmentReports,
          'abono avisado sin registrar',
          'abonos avisados sin registrar',
        ),
      )
    return `${name} tiene ${parts.join(' y ')}. Pídele que las resuelva y vuelve a intentarlo: mientras tanto, las boletas de esas compras siguen protegidas.`
  },
  privacy:
    'Aquí solo se ven las cantidades. Los clientes, comprobantes y abonos son de su vendedor.',

  suspendOffer: '¿Es una urgencia de seguridad?',
  suspendOpen: 'Suspender de inmediato',
  suspendUnavailable:
    'Si es una urgencia de seguridad, el Dueño puede suspender el acceso de inmediato.',
  suspendTitle: 'Suspender de inmediato',
  suspendConsequence: (name: string) =>
    `${name} perderá el acceso ahora mismo. Las boletas protegidas por un pago avisado NO se liberan, y nadie más ve a sus clientes ni su dinero. Quedarán por resolver hasta que se le reactive o el Dueño las resuelva desde su ficha.`,
  reasonLabel: 'Motivo de la suspensión',
  reasonHint: 'Queda guardado en el historial de la organización.',
  reasonTooShort: `Escribe el motivo de la suspensión, con al menos ${SUSPENSION_REASON_MIN} caracteres.`,
  reasonTooLong: `El motivo es demasiado largo. Usa ${SUSPENSION_REASON_MAX} caracteres como máximo.`,
  suspendConfirm: 'Suspender acceso',
  suspending: 'Suspendiendo…',
  suspended: (review: number) =>
    review > 0
      ? `Acceso suspendido. ${plural(review, 'operación queda protegida', 'operaciones quedan protegidas')} y por resolver.`
      : 'Acceso suspendido.',

  // Desde V2-P-15 (D-292) el Dueño las resuelve en «Sus clientes y boletas»: decir que
  // solo se resolvían con el vendedor de vuelta ya no era cierto (P04).
  pendingExplained:
    'Las boletas de esas compras siguen protegidas. Las resuelve su vendedor si vuelve a tener acceso, o el Dueño desde «Sus clientes y boletas». El personal no ve a sus clientes ni su dinero.',
  // En la ficha de una persona inactiva con operaciones protegidas.
  pendingBadge: (n: number) =>
    `Suspendido · ${plural(n, 'operación por resolver', 'operaciones por resolver')}`,
} as const

/** El motivo, ya recortado, o el mensaje de por qué no sirve. */
export function suspensionReasonProblem(reason: string): string | null {
  const length = reason.trim().length
  if (length < SUSPENSION_REASON_MIN) return DEACTIVATION_COPY.reasonTooShort
  if (length > SUSPENSION_REASON_MAX) return DEACTIVATION_COPY.reasonTooLong
  return null
}
