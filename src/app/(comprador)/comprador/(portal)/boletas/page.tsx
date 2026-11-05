import { TicketIcon } from 'lucide-react'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { EmptyState } from '@/components/data/EmptyState'
import { UrlSelectFilters } from '@/components/data/UrlSelectFilters'
import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerLinkProposals } from '@/features/buyers/components/BuyerLinkProposals'
import { BuyerTicketCard } from '@/features/buyers/components/BuyerTicketCard'
import {
  BUYER_PAGE_SIZE,
  buyerFilterOptions,
  listBuyerLinkProposals,
  listBuyerTickets,
} from '@/features/buyers/queries'
import { TICKET_PAYMENT_STATUS_LABELS, TICKET_PAYMENT_STATUS_VALUES } from '@/lib/constants'

const C = BUYER_COPY.tickets
const F = BUYER_COPY.filters

export const metadata = { title: 'Mis boletas' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

function single(value: string | string[] | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return first === '' ? undefined : first
}

const UUID = /^[0-9a-f-]{36}$/i

/**
 * «Mis boletas» (BR-Y26..BR-Y28): las de todos los vendedores, de cualquier
 * organizacion, con lo abonado y el saldo de hoy. Los filtros viven en la
 * direccion. Arriba, las compras anteriores que algun vendedor propone vincular.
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

  const [{ tickets, total }, options, proposals] = await Promise.all([
    listBuyerTickets({ ...filters, page }),
    buyerFilterOptions(),
    listBuyerLinkProposals(),
  ])

  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{C.title}</h1>
        <p className="text-muted-foreground text-sm">{C.description}</p>
      </div>

      <BuyerLinkProposals proposals={proposals} />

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

      {tickets.length === 0 ? (
        <EmptyState
          icon={<TicketIcon className="size-6" aria-hidden />}
          title={filtered ? C.emptyFilteredTitle : C.emptyTitle}
          description={filtered ? F.emptyFilteredDescription : C.emptyDescription}
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {tickets.map((ticket) => (
            <BuyerTicketCard key={ticket.purchaseId} ticket={ticket} />
          ))}
        </ul>
      )}

      <DataTablePagination total={total} page={page} pageSize={BUYER_PAGE_SIZE} items="tickets" />
    </>
  )
}
