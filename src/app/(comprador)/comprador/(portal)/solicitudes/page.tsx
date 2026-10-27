import { ClipboardListIcon } from 'lucide-react'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { EmptyState } from '@/components/data/EmptyState'
import { UrlSelectFilters } from '@/components/data/UrlSelectFilters'
import { BUYER_COPY } from '@/features/buyers/copy'
import { BuyerRequestCard } from '@/features/buyers/components/BuyerRequestCard'
import { BUYER_PAGE_SIZE, buyerFilterOptions, listBuyerRequests } from '@/features/buyers/queries'
import { BUYER_REQUEST_STATE_LABELS } from '@/lib/constants'

const C = BUYER_COPY.requests
const F = BUYER_COPY.filters

export const metadata = { title: 'Mis solicitudes' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

function single(value: string | string[] | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return first === '' ? undefined : first
}

const UUID = /^[0-9a-f-]{36}$/i
const STATES = ['open', 'new', 'partial', 'expired', 'done'] as const

/** «Mis solicitudes»: lo que pidio a cada vendedor y como va, derivado de sus boletas (BR-Y16). */
export default async function BuyerRequestsPage({ searchParams }: Props) {
  const params = await searchParams
  const state = single(params.estado)
  const sellerId = single(params.vendedor)
  const raffleId = single(params.rifa)
  const page = Math.max(1, Number.parseInt(single(params.page) ?? '1', 10) || 1)

  const [{ requests, total }, options] = await Promise.all([
    listBuyerRequests({
      state: STATES.includes(state as never) ? state : undefined,
      sellerId: sellerId && UUID.test(sellerId) ? sellerId : undefined,
      raffleId: raffleId && UUID.test(raffleId) ? raffleId : undefined,
      page,
    }),
    buyerFilterOptions(),
  ])

  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{C.title}</h1>
        <p className="text-muted-foreground text-sm">{C.description}</p>
      </div>

      <UrlSelectFilters
        clearLabel={F.clear}
        filters={[
          {
            param: 'estado',
            label: F.state,
            allLabel: F.all,
            options: [
              { value: 'open', label: C.openFilter },
              ...(['new', 'partial', 'expired', 'done'] as const).map((value) => ({
                value,
                label: BUYER_REQUEST_STATE_LABELS[value],
              })),
            ],
          },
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
        ]}
      />

      {requests.length === 0 ? (
        <EmptyState
          icon={<ClipboardListIcon className="size-6" aria-hidden />}
          title={C.emptyTitle}
          description={C.emptyDescription}
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {requests.map((request) => (
            <BuyerRequestCard key={request.id} request={request} />
          ))}
        </ul>
      )}

      <DataTablePagination total={total} page={page} pageSize={BUYER_PAGE_SIZE} items="requests" />
    </>
  )
}
