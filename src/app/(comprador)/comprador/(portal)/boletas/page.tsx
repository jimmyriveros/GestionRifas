import { TicketIcon } from 'lucide-react'
import Link from 'next/link'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { EmptyState } from '@/components/data/EmptyState'
import { UrlSelectFilters } from '@/components/data/UrlSelectFilters'
import { Button } from '@/components/ui/button'
import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerLinkProposals } from '@/features/buyers/components/BuyerLinkProposals'
import {
  ConfirmedTicketGroups,
  PurchaseProcessCard,
  TicketsSummaryCards,
} from '@/features/buyers/components/PurchaseHome'
import { getTicketsSummary, listPurchasesInProcess } from '@/features/buyers/purchase-queries'
import { isPurchaseOpen } from '@/features/buyers/purchase-status'
import {
  BUYER_PAGE_SIZE,
  buyerFilterOptions,
  listBuyerLinkProposals,
  listBuyerTickets,
} from '@/features/buyers/queries'
import { SyncScope } from '@/features/realtime/components/SyncScope'
import { TICKET_PAYMENT_STATUS_LABELS, TICKET_PAYMENT_STATUS_VALUES } from '@/lib/constants'

const C = BUYER_COPY.tickets
const H = BUYER_COPY.purchase.home
const F = BUYER_COPY.filters

export const metadata = { title: 'Mis boletas' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

function single(value: string | string[] | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return first === '' ? undefined : first
}

const UUID = /^[0-9a-f-]{36}$/i

/**
 * «Mis boletas», el centro del comprador (D-272, BR-Y56): cuántas boletas
 * confirmadas tiene y cuánto debe por ellas, sus compras en proceso —primero las
 * que piden algo de él— y sus boletas confirmadas, agrupadas por vendedor y por
 * compra. De todos los vendedores, de cualquier organización (BR-Y26).
 *
 * Los filtros siguen viviendo en la dirección —un enlace que ya se compartió
 * (`?vendedor=&rifa=&vigencia=current`, BR-Y42) abre lo mismo— y se guardan
 * detrás de «Filtrar boletas» mientras no haya ninguno puesto.
 */
export default async function BuyerTicketsPage({ searchParams }: Props) {
  const params = await searchParams
  const sellerId = single(params.vendedor)
  const raffleId = single(params.rifa)
  const paymentStatus = single(params.estado)
  const current = single(params.vigencia)
  const page = Math.max(1, Number.parseInt(single(params.page) ?? '1', 10) || 1)

  const filters = {
    sellerId: sellerId && UUID.test(sellerId) ? sellerId : undefined,
    raffleId: raffleId && UUID.test(raffleId) ? raffleId : undefined,
    paymentStatus: TICKET_PAYMENT_STATUS_VALUES.includes(paymentStatus as never)
      ? paymentStatus
      : undefined,
    // «Mostrar» (D-265): `current` son las que siguen siendo suyas, `ended` el
    // historial —se liberó, se corrigió el cliente o se anuló— y sin valor, todas.
    current: current === 'current' || current === 'ended' ? current : undefined,
  }
  const filtered = Object.values(filters).some(Boolean)

  const [{ tickets, total }, options, proposals, purchases, summary] = await Promise.all([
    listBuyerTickets({ ...filters, page }),
    buyerFilterOptions(),
    listBuyerLinkProposals(),
    listPurchasesInProcess(),
    getTicketsSummary(),
  ])

  const inProcess = purchases.filter((purchase) => isPurchaseOpen(purchase.stage))
  const closed = purchases.filter((purchase) => !isPurchaseOpen(purchase.stage))
  // «Mostrar» separa las actuales del historial: hace falta en cuanto hay una boleta.
  const hasFilterChoices = total > 0

  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{C.title}</h1>
        <p className="text-muted-foreground text-sm">{H.description}</p>
      </div>

      <TicketsSummaryCards summary={summary} />

      <BuyerLinkProposals proposals={proposals} />

      {inProcess.length > 0 ? (
        <section aria-labelledby="compras-en-proceso" className="space-y-3">
          <h2 id="compras-en-proceso" className="text-lg font-semibold">
            {H.inProcessTitle}
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {inProcess.map((purchase) => (
              <PurchaseProcessCard key={purchase.requestId} purchase={purchase} />
            ))}
          </ul>
        </section>
      ) : null}

      {closed.length > 0 ? (
        <details className="group">
          <summary className="text-muted-foreground flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">
            {`${H.closedTitle} (${closed.length})`}
          </summary>
          <ul className="mt-2 grid gap-3 md:grid-cols-2">
            {closed.map((purchase) => (
              <PurchaseProcessCard key={purchase.requestId} purchase={purchase} />
            ))}
          </ul>
        </details>
      ) : null}

      <section aria-labelledby="boletas-confirmadas" className="space-y-3">
        <h2 id="boletas-confirmadas" className="text-lg font-semibold">
          {H.confirmedTitle}
        </h2>

        {filtered || hasFilterChoices ? (
          <details open={filtered} className="group">
            <summary className="text-muted-foreground flex min-h-11 cursor-pointer list-none items-center text-sm font-medium underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">
              {H.filterToggle}
            </summary>
            <div className="pt-2">
              <UrlSelectFilters
                clearLabel={F.clear}
                filters={[
                  {
                    param: 'vendedor',
                    label: F.seller,
                    allLabel: F.all,
                    options: options.sellers.map((s) => ({
                      value: s.id,
                      label: `${s.label} · ${s.detail}`,
                    })),
                  },
                  {
                    param: 'rifa',
                    label: F.raffle,
                    allLabel: F.allFem,
                    options: options.raffles.map((r) => ({ value: r.id, label: r.label })),
                  },
                  {
                    param: 'estado',
                    label: F.paymentStatus,
                    allLabel: F.all,
                    options: TICKET_PAYMENT_STATUS_VALUES.map((value) => ({
                      value,
                      label: TICKET_PAYMENT_STATUS_LABELS[value],
                    })),
                  },
                  {
                    param: 'vigencia',
                    label: F.current,
                    allLabel: F.allFem,
                    allPosition: 'last',
                    options: [
                      { value: 'current', label: C.showCurrent },
                      { value: 'ended', label: C.showHistory },
                    ],
                  },
                ]}
              />
            </div>
          </details>
        ) : null}

        {tickets.length === 0 ? (
          <EmptyState
            icon={<TicketIcon className="size-6" aria-hidden />}
            title={filtered ? C.emptyFilteredTitle : H.emptyTitle}
            description={
              filtered
                ? F.emptyFilteredDescription
                : inProcess.length > 0
                  ? H.emptyWithProcess
                  : H.emptyDescription
            }
            action={
              filtered ? undefined : (
                <Button asChild variant="outline" size="touch">
                  <Link href="/comprador/carritos">{H.findTickets}</Link>
                </Button>
              )
            }
          />
        ) : (
          <ConfirmedTicketGroups tickets={tickets} />
        )}

        {total > BUYER_PAGE_SIZE ? (
          <DataTablePagination
            total={total}
            page={page}
            pageSize={BUYER_PAGE_SIZE}
            items="tickets"
          />
        ) : null}
      </section>

      {/* Realtime Sync (D-280): una compra confirmada, un abono registrado o una
          boleta nueva aparecen sin recargar; y al volver de WhatsApp o del banco
          la pantalla se vuelve a leer una vez. */}
      <SyncScope entities={['purchase', 'payment', 'ticket']} />
    </>
  )
}
