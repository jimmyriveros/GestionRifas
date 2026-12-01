import { CheckCircle2Icon, ChevronRightIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { EmptyState } from '@/components/data/EmptyState'
import { PageHeader } from '@/components/data/PageHeader'
import { Button } from '@/components/ui/button'
import {
  listInstallmentReports,
  listPendingSales,
  listRecentClosedSales,
  SELLER_REQUESTS_PAGE_SIZE,
  type PendingSale,
} from '@/features/buyer-requests/queries'
import { SELLER_SALES_COPY } from '@/features/buyer-requests/sales-copy'
import { SyncScope } from '@/features/realtime/components/SyncScope'
import { PurchaseStageBadge } from '@/features/buyers/components/PurchaseStatus'
import { initialsOf } from '@/features/buyers/purchase-status'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { formatDateTimeEs } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { ticketLabel } from '@/lib/tickets'

const C = SELLER_SALES_COPY

export const metadata = { title: 'Ventas pendientes' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * «Ventas pendientes» (D-275, BR-Y68): lo que el vendedor tiene por atender.
 *
 * Primero lo que le toca a ÉL —compras con el pago avisado y abonos avisados—;
 * después lo que espera al comprador. Lo confirmado, lo vencido y lo cancelado
 * salen solos: lo confirmado se consulta en sus boletas, sus clientes y sus
 * pagos (V2-P-07), y lo cerrado hace poco queda plegado al final.
 *
 * La ruta sigue siendo `/seller/carritos`: los avisos y los enlaces guardados la
 * usan (V2-D-03). La etapa de cada compra es la MISMA que ve el comprador.
 */
export default async function SellerPendingSalesPage({ searchParams }: Props) {
  if (!buyerPortalEnabled()) notFound()
  const params = await searchParams
  const raw = Array.isArray(params.page) ? params.page[0] : params.page
  const page = Math.max(1, Number.parseInt(raw ?? '1', 10) || 1)

  const [{ sales, total }, installments, closed] = await Promise.all([
    listPendingSales(page),
    listInstallmentReports(),
    listRecentClosedSales(),
  ])
  const action = sales.filter((sale) => sale.stage === 'reported' || sale.stage === 'attention')
  const waiting = sales.filter((sale) => sale.stage === 'awaiting_payment')
  const nothing = total === 0 && installments.length === 0

  return (
    <div className="space-y-6">
      <PageHeader title={C.title} description={C.description} />

      {nothing ? (
        <EmptyState
          icon={<CheckCircle2Icon className="size-6" aria-hidden />}
          title={C.emptyTitle}
          description={C.emptyDescription}
        />
      ) : null}

      {action.length > 0 ? (
        <SalesSection id="por-confirmar" title={C.sections.action} hint={C.sections.actionHint}>
          {action.map((sale) => (
            <SaleCard key={sale.id} sale={sale} />
          ))}
        </SalesSection>
      ) : null}

      {installments.length > 0 ? (
        <section aria-labelledby="abonos-avisados" className="space-y-3">
          <div>
            <h2 id="abonos-avisados" className="text-base font-semibold">
              {C.sections.installments}
            </h2>
            <p className="text-muted-foreground text-sm">{C.sections.installmentsHint}</p>
          </div>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {installments.map((report) => {
              const numbers = ticketLabel(report, report.groupCount)
              return (
                <li
                  key={report.id}
                  className="bg-card flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {C.installment.label(numbers, report.clientName)}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {`${report.raffleName} · ${C.card.declaredAt(formatDateTimeEs(report.declaredAt))}`}
                    </p>
                    <p className="text-sm">{C.installment.pending(report.pendingAmount)}</p>
                  </div>
                  <Button asChild variant="outline" size="touch">
                    <Link
                      href={
                        report.clientId
                          ? `/seller/payments/new?clientId=${report.clientId}&ticketId=${report.ticketId}`
                          : `/seller/tickets/${report.ticketId}`
                      }
                      aria-label={C.installment.registerAria(numbers)}
                    >
                      {C.installment.register}
                    </Link>
                  </Button>
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}

      {waiting.length > 0 ? (
        <SalesSection
          id="pendientes-de-pago"
          title={C.sections.waiting}
          hint={C.sections.waitingHint}
        >
          {waiting.map((sale) => (
            <SaleCard key={sale.id} sale={sale} />
          ))}
        </SalesSection>
      ) : null}

      {/* Sin compras no hay nada que paginar: «Todo al día» ya lo dice. */}
      {total > 0 ? (
        <DataTablePagination
          total={total}
          page={page}
          pageSize={SELLER_REQUESTS_PAGE_SIZE}
          items="requests"
        />
      ) : null}

      {closed.length > 0 ? (
        <details className="rounded-xl border">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            {`${C.sections.closed} (${closed.length})`}
            <ChevronRightIcon
              className="size-4 transition-transform [[open]>summary>&]:rotate-90"
              aria-hidden
            />
          </summary>
          <div className="space-y-2 px-4 pb-4">
            <p className="text-muted-foreground text-sm">{C.sections.closedHint}</p>
            <ul className="divide-y">
              {closed.map((sale) => (
                <li
                  key={sale.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/seller/carritos/${sale.id}`}
                      className="font-medium underline-offset-2 hover:underline"
                    >
                      {sale.buyerName}
                    </Link>
                    <p className="text-muted-foreground text-xs">
                      {`${sale.raffleName} · ${C.card.tickets(sale.lineCount)} · ${C.card.closedAt(formatDateTimeEs(sale.closedAt))}`}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {sale.stage === 'expired'
                        ? C.closedReason.expired
                        : sale.cancelledBy === 'buyer'
                          ? C.closedReason.buyer
                          : sale.cancelledBy === 'seller_inactive'
                            ? C.closedReason.seller_inactive
                            : C.closedReason.other}
                    </p>
                  </div>
                  <PurchaseStageBadge stage={sale.stage} />
                </li>
              ))}
            </ul>
          </div>
        </details>
      ) : null}

      {/* Al volver a la pestaña —o al recuperar la conexión— la lista se vuelve a
          leer: un pago avisado mientras tanto aparece sin recargar a mano. */}
      <SyncScope entities={['purchase', 'payment']} />
    </div>
  )
}

function SalesSection({
  id,
  title,
  hint,
  children,
}: {
  id: string
  title: string
  hint: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <div>
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
        <p className="text-muted-foreground text-sm">{hint}</p>
      </div>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">{children}</ul>
    </section>
  )
}

function saleHint(sale: PendingSale): string {
  if (sale.stage === 'attention') {
    return sale.attentionReason ? C.hint.attentionFlagged : C.hint.attention
  }
  return sale.stage === 'reported' ? C.hint.reported : C.hint.awaiting_payment
}

function SaleCard({ sale }: { sale: PendingSale }) {
  const when = sale.paymentDeclaredAt
    ? C.card.declaredAt(formatDateTimeEs(sale.paymentDeclaredAt))
    : C.card.startedAt(formatDateTimeEs(sale.submittedAt))
  return (
    <li className="bg-card hover:border-primary/50 relative flex min-w-0 items-center gap-3 rounded-xl border p-4 transition-colors">
      <span
        aria-hidden
        className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
      >
        {initialsOf(sale.buyerName)}
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href={`/seller/carritos/${sale.id}`}
            className="truncate font-semibold after:absolute after:inset-0 hover:underline"
            aria-label={C.card.openAria(saleHint(sale), sale.buyerName)}
          >
            {sale.buyerName}
          </Link>
          <PurchaseStageBadge stage={sale.stage} />
        </div>
        <p className="text-sm">{saleHint(sale)}</p>
        <p className="text-muted-foreground truncate text-xs">
          {`${sale.raffleName} · ${C.card.tickets(sale.pendingCount)} · ${when}`}
        </p>
        {sale.assignedCount > 0 ? (
          <p className="text-muted-foreground text-xs">{C.card.partial(sale.assignedCount)}</p>
        ) : null}
        <p className="text-base font-semibold tabular-nums">{formatCOP(sale.pendingValue)}</p>
      </div>
    </li>
  )
}
