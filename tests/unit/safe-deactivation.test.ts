import { describe, expect, it } from 'vitest'

import { ROLE_DEFAULT_CAPABILITIES } from '@/lib/auth/capabilities'
import { BUYER_COPY } from '@/features/buyers/copy'
import { purchasePhrase } from '@/features/buyers/purchase-status'
import {
  blockingCount,
  DEACTIVATION_COPY as C,
  suspensionReasonProblem,
  type DeactivationBlockers,
} from '@/features/users/deactivation'

/**
 * Desactivación segura de vendedores (D-274, BR-Y59..BR-Y66): lo que se le dice
 * al personal y al comprador. La regla vive en la base (`tests/db/purchase-v2`,
 * SD-01..SD-08); aquí, que las frases digan lo que pasa y nada más.
 */
const base: DeactivationBlockers = {
  isActive: true,
  awaitingPayment: 0,
  paymentReview: 0,
  installmentReports: 0,
  settlementOpen: 0,
  canSuspend: false,
}

describe('Lo que impide desactivar', () => {
  it('cuentan las compras con pago por verificar y los abonos avisados; lo demás no', () => {
    expect(blockingCount(base)).toBe(0)
    expect(blockingCount({ ...base, awaitingPayment: 3, settlementOpen: 2 })).toBe(0)
    expect(blockingCount({ ...base, paymentReview: 2, installmentReports: 1 })).toBe(3)
  })

  it('la explicación dice cuántas son, en singular y en plural, y qué hacer', () => {
    expect(C.blocked('Julián', { ...base, paymentReview: 1 })).toBe(
      'Julián tiene 1 compra con un pago por verificar. Pídele que las resuelva y vuelve a intentarlo: mientras tanto, las boletas de esas compras siguen protegidas.',
    )
    expect(C.blocked('Julián', { ...base, paymentReview: 2, installmentReports: 1 })).toContain(
      'tiene 2 compras con un pago por verificar y 1 abono avisado sin registrar.',
    )
    expect(C.awaiting(1)).toBe(
      '1 compra pendiente de pago se cancelará y sus boletas volverán a quedar disponibles.',
    )
    expect(C.awaiting(3)).toMatch(/^3 compras pendientes de pago se cancelarán/)
  })

  it('el cierre de cuentas pendiente avisa aparte y no se presenta como un impedimento', () => {
    expect(C.settlement(1)).toMatch(/^Tiene el cierre de cuentas sin terminar en 1 rifa\./)
    expect(C.settlement(2)).not.toMatch(/no se puede|impide/i)
  })
})

describe('La suspensión inmediata', () => {
  it('exige un motivo de 10 a 500 caracteres, contados sin espacios de los bordes', () => {
    expect(suspensionReasonProblem('   corto   ')).toBe(C.reasonTooShort)
    expect(suspensionReasonProblem('Sospecha de uso indebido')).toBeNull()
    expect(suspensionReasonProblem('x'.repeat(501))).toBe(C.reasonTooLong)
  })

  it('solo el Dueño tiene la capacidad', () => {
    expect(ROLE_DEFAULT_CAPABILITIES.owner).toContain('members.suspend')
    expect(ROLE_DEFAULT_CAPABILITIES.admin).not.toContain('members.suspend')
    expect(ROLE_DEFAULT_CAPABILITIES.seller).not.toContain('members.suspend')
  })

  it('dice que lo protegido no se libera y no promete que alguien lo resolverá', () => {
    const texto = C.suspendConsequence('Julián')
    expect(texto).toContain('NO se liberan')
    expect(texto).toContain('nadie más ve a sus clientes ni su dinero')
    expect(C.suspended(0)).toBe('Acceso suspendido.')
    expect(C.suspended(2)).toBe(
      'Acceso suspendido. 2 operaciones quedan protegidas y por resolver.',
    )
    expect(C.pendingBadge(1)).toBe('Suspendido · 1 operación por resolver')
  })

  it('ningún texto del personal nombra clientes, comprobantes ni dinero como algo que se pueda ver', () => {
    const textos = [
      C.consequence('X'),
      C.blocked('X', { ...base, paymentReview: 1, installmentReports: 1 }),
      C.awaiting(2),
      C.settlement(1),
      C.suspendConsequence('X'),
      C.pendingExplained,
      C.suspended(1),
    ]
    for (const texto of textos) {
      expect(texto, texto).not.toMatch(/\$|eliminar|borrar|liberará|reactivar automáticamente/i)
    }
    expect(C.privacy).toBe(
      'Aquí solo se ven las cantidades. Los clientes, comprobantes y abonos son de su vendedor.',
    )
  })
})

describe('Lo que lee el comprador', () => {
  const P = BUYER_COPY.purchase

  it('una compra cancelada porque el vendedor salió lo dice, y que no hay que pagar', () => {
    expect(purchasePhrase('cancelled', 'Laura', 'seller_inactive')).toBe(
      'Laura ya no recibe compras, así que esta compra se canceló. No tienes que pagar por ella.',
    )
    expect(purchasePhrase('cancelled', 'Laura', 'buyer')).toBe(P.phrase.cancelledByBuyer)
    expect(purchasePhrase('cancelled', 'Laura', null)).toBe(P.phrase.cancelledBySeller('Laura'))
  })

  it('con el pago avisado y el vendedor sin recibir compras, la protección se sigue diciendo', () => {
    expect(P.detail.reviewCatalogClosed('Laura')).toBe(
      'Tus boletas siguen protegidas. Laura no está recibiendo compras nuevas en este momento: escríbele para revisar tu pago.',
    )
  })

  it('a un vendedor inactivo no se le avisa de un pago: se dice que no quedó registrado', () => {
    for (const outcome of [P.checkout.outcome, P.installment.outcome]) {
      expect(outcome.seller_inactive).toMatch(
        /tu aviso no quedó registrado\. Escríbele antes de transferir\.$/,
      )
    }
  })
})
