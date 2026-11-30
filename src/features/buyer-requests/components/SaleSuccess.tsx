'use client'

import { Share2Icon } from 'lucide-react'
import Link from 'next/link'

import { PaymentStatusBadge, StatusBadge } from '@/components/data/StatusBadge'
import { Button } from '@/components/ui/button'
import { EDITOR_COPY } from '@/features/payments/editor/copy'
import type { TicketResultRowData } from '@/features/payments/editor/ReviewDialog'
import { editorPaymentStatus } from '@/features/payments/editor/rules'
import { TaskBackLink } from '@/features/payments/editor/TaskBackLink'
import { TaskSuccess } from '@/features/payments/editor/TaskSuccess'
import { PAYMENT_METHOD_LABELS, SELLER_LINE_STATUS_LABELS } from '@/lib/constants'
import { formatDateEs } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { ticketLabel } from '@/lib/tickets'

import type { SellerRequestLine } from '../queries'
import { SELLER_SALES_COPY } from '../sales-copy'
import { useSaleTask } from './RequestShareCoordinator'

const C = SELLER_SALES_COPY.success
const E = EDITOR_COPY

/**
 * «¡Venta confirmada!» (P02.1 §10): lo que se guardó, a quién y el siguiente
 * paso —compartir—. Todo sale de la respuesta del servidor: los recuentos y el
 * dinero, de `seller_process_buyer_request`; las boletas con su precio y su
 * estado, de la base al recargar. Mientras la página recargada no llega, la lista
 * dice que se está actualizando y compartir espera.
 *
 * Una operación que dejó boletas por atender se dice «parcialmente confirmada»,
 * con cuántas quedan y cómo volver a ellas: nunca una confirmación total.
 */
export function SaleSuccess({
  resolvedLines,
  groupCount,
  reference,
}: {
  /** Las boletas ya resueltas de la compra, leídas de la base. */
  resolvedLines: readonly SellerRequestLine[]
  groupCount: 1 | 2
  reference: string
}) {
  const { saved, target, fresh, setView } = useSaleTask()
  if (!saved) return null

  const clientName =
    fresh && target && target.clientId === saved.clientId ? target.clientName : saved.clientName
  const byId = new Map(resolvedLines.map((line) => [line.id, line]))
  const ids = [...saved.assignedLineIds, ...saved.returnedLineIds]
  const rows: TicketResultRowData[] | null = fresh
    ? ids.flatMap((id) => {
        const line = byId.get(id)
        if (!line) return []
        const label = ticketLabel(line, groupCount)
        if (line.status === 'returned') {
          return [
            {
              id,
              label,
              caption: C.returnedRow,
              status: (
                <StatusBadge tone="neutral">{SELLER_LINE_STATUS_LABELS.returned}</StatusBadge>
              ),
              amount: '—',
              amountCaption: '',
            },
          ]
        }
        const price = line.salePrice ?? 0
        const received = line.receivedAmount ?? 0
        return [
          {
            id,
            label,
            caption: E.review.priceLine(price),
            status: <PaymentStatusBadge status={editorPaymentStatus(received, price)} />,
            amount: formatCOP(received),
            amountCaption: received < price ? E.review.missing(price - received) : C.received,
          },
        ]
      })
    : null

  const assigned = saved.assignedCount
  const partial = saved.pendingCount > 0
  const title = assigned === 0 ? C.returnedTitle : partial ? C.partialTitle : C.title
  const lead = assigned === 0 ? C.returnedLead(saved.returnedCount) : C.lead(assigned, clientName)
  const note =
    saved.outcome === 'already_processed'
      ? C.already
      : assigned === 0
        ? null
        : saved.newClient
          ? C.newClient(clientName)
          : C.existingClient
  const shareReady = assigned > 0 && fresh && target !== null && target.clientId === saved.clientId

  return (
    <div>
      <TaskBackLink label={SELLER_SALES_COPY.detail.back} fallbackHref="/seller/carritos" />
      <TaskSuccess
        title={title}
        lead={lead}
        note={
          [
            note,
            assigned > 0 && saved.returnedCount > 0 ? C.alsoReturned(saved.returnedCount) : null,
          ]
            .filter(Boolean)
            .join(' ') || null
        }
        metrics={
          assigned > 0
            ? [
                {
                  label: E.success.registered,
                  value: formatCOP(saved.receivedTotal),
                  emphasis: true,
                },
                {
                  label: E.success.balance,
                  value: formatCOP(Math.max(0, saved.assignedValue - saved.receivedTotal)),
                },
              ]
            : []
        }
        listTitle={C.listTitle}
        rows={rows}
        warning={partial ? C.pending(saved.pendingCount) : null}
        primary={
          assigned > 0 ? (
            <Button
              type="button"
              className="h-11 w-full gap-2"
              disabled={!shareReady}
              onClick={() => setView('share')}
              aria-label={shareReady ? C.shareAria(clientName) : undefined}
            >
              <Share2Icon className="size-4" aria-hidden />
              {shareReady ? C.share : C.preparing}
            </Button>
          ) : null
        }
        secondary={
          <>
            {partial ? (
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full"
                onClick={() => setView('task')}
              >
                {C.continuePending}
              </Button>
            ) : null}
            <Button asChild variant="outline" className="h-11 w-full">
              <Link href="/seller/carritos">{C.back}</Link>
            </Button>
          </>
        }
        links={
          assigned > 0 && saved.clientId ? (
            <>
              <Button asChild variant="link" className="h-11">
                <Link href={`/seller/clients/${saved.clientId}`}>
                  {SELLER_SALES_COPY.after.viewClient}
                </Link>
              </Button>
              <Button asChild variant="link" className="h-11">
                <Link href={`/seller/tickets?clientId=${saved.clientId}`}>
                  {SELLER_SALES_COPY.after.viewTickets}
                </Link>
              </Button>
            </>
          ) : null
        }
        more={C.more(
          reference,
          saved.receivedTotal > 0 && saved.method ? PAYMENT_METHOD_LABELS[saved.method] : null,
          saved.receivedTotal > 0 && saved.paymentDate ? formatDateEs(saved.paymentDate) : null,
        )}
      />
    </div>
  )
}
