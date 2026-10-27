import Link from 'next/link'

import { StatusBadge } from '@/components/data/StatusBadge'
import { BUYER_REQUEST_STATE_LABELS, BUYER_REQUEST_STATE_TONES } from '@/lib/constants'
import { formatDateTimeEs } from '@/lib/dates'

import { BUYER_COPY } from '../copy'
import type { BuyerRequestSummary } from '../queries'

const C = BUYER_COPY.requests

/** Una solicitud en la lista del comprador: a quien, de que rifa y como va (BR-Y16). */
export function BuyerRequestCard({ request }: { request: BuyerRequestSummary }) {
  const pending = request.lineCount - request.assignedCount - request.returnedCount
  return (
    <li className="border-border-glass bg-surface-glass-subtle hover:border-primary/50 relative rounded-xl border p-4 transition-colors">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/comprador/solicitudes/${request.id}`}
            className="font-mono text-lg font-semibold after:absolute after:inset-0 hover:underline"
            aria-label={C.openAria(request.reference)}
          >
            {request.reference}
          </Link>
          <p className="truncate text-sm font-medium">{request.raffleName}</p>
        </div>
        <StatusBadge tone={BUYER_REQUEST_STATE_TONES[request.state]}>
          {BUYER_REQUEST_STATE_LABELS[request.state]}
        </StatusBadge>
      </div>
      <p className="text-muted-foreground truncate text-xs">
        {`${request.sellerName} · ${request.organizationName} · ${formatDateTimeEs(request.submittedAt)}`}
      </p>
      <p className="mt-2 text-sm">
        {C.linesSummary(request.assignedCount, pending, request.returnedCount)}
      </p>
    </li>
  )
}
