import { ShoppingCartIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { EmptyState } from '@/components/data/EmptyState'
import { PageHeader } from '@/components/data/PageHeader'
import { StatusBadge } from '@/components/data/StatusBadge'
import { UrlSelectFilters } from '@/components/data/UrlSelectFilters'
import { SELLER_REQUEST_COPY } from '@/features/buyer-requests/copy'
import { listSellerRequests, SELLER_REQUESTS_PAGE_SIZE } from '@/features/buyer-requests/queries'
import { BUYER_COPY } from '@/features/buyers/copy'
import { listRaffleOptions } from '@/features/raffles/queries'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { BUYER_REQUEST_STATE_LABELS, BUYER_REQUEST_STATE_TONES } from '@/lib/constants'
import { formatDateTimeEs, formatTimeEs } from '@/lib/dates'

const C = SELLER_REQUEST_COPY
const F = BUYER_COPY.filters

export const metadata = { title: 'Carritos' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

function single(value: string | string[] | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return first === '' ? undefined : first
}

const UUID = /^[0-9a-f-]{36}$/i
const STATES = ['open', 'new', 'partial', 'expired', 'done'] as const

/**
 * «Carritos» del vendedor (D-263, BR-Y20): las solicitudes que le llegan desde
 * su catalogo publico, paginadas y filtradas por estado y rifa. El estado de
 * cada una sale de sus boletas y de la hora de la base.
 */
export default async function SellerCartsPage({ searchParams }: Props) {
  if (!buyerPortalEnabled()) notFound()
  const params = await searchParams
  const state = single(params.estado)
  const raffleId = single(params.rifa)
  const page = Math.max(1, Number.parseInt(single(params.page) ?? '1', 10) || 1)

  const [{ requests, total }, raffles] = await Promise.all([
    listSellerRequests({
      state: STATES.includes(state as never) ? state : undefined,
      raffleId: raffleId && UUID.test(raffleId) ? raffleId : undefined,
      page,
    }),
    listRaffleOptions(),
  ])
  const filtered = Boolean(state || raffleId)

  return (
    <div className="space-y-6">
      <PageHeader title={C.listTitle} description={C.listDescription} />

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
            param: 'rifa',
            label: F.raffle,
            allLabel: F.allFem,
            options: raffles.map((raffle) => ({ value: raffle.id, label: raffle.name })),
          },
        ]}
      />

      {requests.length === 0 ? (
        <EmptyState
          icon={<ShoppingCartIcon className="size-6" aria-hidden />}
          title={filtered ? C.emptyFilteredTitle : C.emptyTitle}
          description={filtered ? C.emptyFilteredDescription : C.emptyDescription}
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {requests.map((request) => {
            const pending = request.lineCount - request.assignedCount - request.returnedCount
            return (
              <li
                key={request.id}
                className="bg-card hover:border-primary/50 relative rounded-xl border p-4 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/seller/carritos/${request.id}`}
                      className="font-mono text-lg font-semibold after:absolute after:inset-0 hover:underline"
                      aria-label={C.openAria(request.reference, request.buyerName)}
                    >
                      {request.reference}
                    </Link>
                    <p className="truncate text-sm font-medium">{request.buyerName}</p>
                  </div>
                  <StatusBadge tone={BUYER_REQUEST_STATE_TONES[request.state]}>
                    {BUYER_REQUEST_STATE_LABELS[request.state]}
                  </StatusBadge>
                </div>
                <p className="text-muted-foreground truncate text-xs">
                  {`${request.raffleName} · ${formatDateTimeEs(request.submittedAt)}`}
                </p>
                <p className="mt-2 text-sm">
                  {C.ticketsSummary(request.lineCount, request.assignedCount, pending)}
                </p>
                {request.state === 'new' || request.state === 'partial' ? (
                  <p className="text-status-warning-text text-xs">{`${C.columns.expires} ${formatTimeEs(request.expiresAt)}`}</p>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}

      <DataTablePagination
        total={total}
        page={page}
        pageSize={SELLER_REQUESTS_PAGE_SIZE}
        items="requests"
      />
    </div>
  )
}
