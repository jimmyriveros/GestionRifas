import { unstable_rethrow } from 'next/navigation'

import { Notice } from '@/components/feedback/Notice'

import { BUYER_COPY } from '../copy'
import { listPayableAccounts } from '../purchase-queries'
import type { PaymentAccountsResult } from '../request-payment'
import { PaymentAccountCard } from './PaymentAccountCard'
import { RefreshRetryButton } from './PurchaseControls'

const C = BUYER_COPY.purchase.checkout

/**
 * Lee las cuentas del vendedor para una compra o para una boleta. Un fallo NO se
 * convierte en una lista vacía: «no pudimos cargarlas» y «no tiene cuentas» son
 * dos cosas, y ninguna tumba la pantalla (patrón de D-267).
 */
export async function loadPayableAccounts(
  context: { requestId: string } | { purchaseId: string },
): Promise<PaymentAccountsResult> {
  try {
    return { status: 'loaded', accounts: await listPayableAccounts(context) }
  } catch (error) {
    // Lo que Next lanza a propósito —una redirección, la lectura de cookies al
    // prerenderizar— no es un fallo de la lectura y tiene que seguir su camino.
    unstable_rethrow(error)
    return { status: 'error' }
  }
}

/**
 * «¿A dónde transfiero?»: las cuentas activas del vendedor, cada una con su botón
 * de copiar (BR-Y32, BR-Y54). Sin cuentas no se induce ninguna transferencia: se
 * dice y se manda a preguntarle al vendedor.
 */
export function PayableAccounts({
  result,
  sellerName,
  catalogOpen,
}: {
  result: PaymentAccountsResult
  sellerName: string
  catalogOpen: boolean
}) {
  if (result.status === 'error') {
    return (
      <Notice tone="warning" action={<RefreshRetryButton className="w-full sm:h-11 sm:w-auto" />}>
        {C.accountsError(sellerName)}
      </Notice>
    )
  }

  const accounts = result.status === 'loaded' ? result.accounts : []
  if (accounts.length === 0) {
    return (
      <Notice tone="warning" data-payable-accounts="none">
        <strong className="font-semibold">
          {catalogOpen ? C.noAccountsTitle : C.closedCatalog(sellerName)}
        </strong>{' '}
        {catalogOpen ? C.noAccounts(sellerName) : null}
      </Notice>
    )
  }

  return (
    <section aria-labelledby="cuentas-para-pagar" className="space-y-3">
      <h2 id="cuentas-para-pagar" className="text-base font-semibold">
        {C.accountsTitle}
      </h2>
      <ul
        aria-label={BUYER_COPY.payment.accountsLabel(sellerName)}
        className="grid gap-3 lg:grid-cols-2"
      >
        {accounts.map((account) => (
          <li key={account.sortOrder}>
            <PaymentAccountCard account={account} />
          </li>
        ))}
      </ul>
    </section>
  )
}
