import { ArrowLeftIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { StatusBadge } from '@/components/data/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BUYER_COPY } from '@/features/buyers/copy'
import { RequestWhatsappButton } from '@/features/buyers/components/RequestWhatsappButton'
import { ReservationCountdown } from '@/features/buyers/components/ReservationCountdown'
import {
  CART_PAGE_SIZE,
  getBuyerRequest,
  listBuyerRequestLines,
  requestNumbersPreview,
} from '@/features/buyers/queries'
import { ticketLabel } from '@/lib/tickets'
import {
  BUYER_LINE_STATUS_LABELS,
  BUYER_LINE_STATUS_TONES,
  BUYER_REQUEST_STATE_LABELS,
  BUYER_REQUEST_STATE_TONES,
} from '@/lib/constants'
import { formatDateTimeEs } from '@/lib/dates'
import { numberFormatLegend } from '@/lib/ticket-number-format'

const C = BUYER_COPY.requests

export const metadata = { title: 'Detalle de la solicitud' }

const UUID = /^[0-9a-f-]{36}$/i

type Props = {
  params: Promise<{ requestId: string }>
  searchParams: Promise<{ page?: string; enviada?: string; carrito?: string; quedan?: string }>
}

/**
 * Una solicitud del comprador (BR-Y13, BR-Y16): su referencia, el plazo de la
 * reserva con la hora de la base, y cada boleta con lo que paso. Contactar al
 * vendedor es opcional: la solicitud ya existe aunque no se envie el mensaje.
 */
export default async function BuyerRequestDetailPage({ params, searchParams }: Props) {
  const [{ requestId }, query] = await Promise.all([params, searchParams])
  if (!UUID.test(requestId)) notFound()
  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1)

  const request = await getBuyerRequest(requestId)
  if (!request) notFound()

  const [{ lines, total }, preview] = await Promise.all([
    listBuyerRequestLines(requestId, page),
    requestNumbersPreview(requestId),
  ])
  const groups = request.numberFormat.groups.length
  const pending = request.lineCount - request.assignedCount - request.returnedCount
  const justSent = query.enviada === '1'
  const remaining = Number.parseInt(query.quedan ?? '0', 10) || 0
  const remainingCart = query.carrito && UUID.test(query.carrito) ? query.carrito : null
  const S = BUYER_COPY.submitted

  return (
    <>
      <Button asChild variant="ghost" size="touch" className="gap-1.5 px-2">
        <Link href="/comprador/solicitudes">
          <ArrowLeftIcon className="size-4" aria-hidden />
          {BUYER_COPY.nav.requests}
        </Link>
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-muted-foreground text-xs">{C.detailTitle}</p>
          <h1 className="font-mono text-2xl font-semibold">{request.reference}</h1>
          <p className="text-sm">{`${request.raffleName} · ${request.sellerName} · ${request.organizationName}`}</p>
        </div>
        <StatusBadge tone={BUYER_REQUEST_STATE_TONES[request.state]}>
          {BUYER_REQUEST_STATE_LABELS[request.state]}
        </StatusBadge>
      </div>

      {justSent ? (
        <section
          aria-labelledby="solicitud-enviada"
          className="border-status-success-border bg-status-success-surface space-y-2 rounded-xl border p-4 text-sm"
        >
          <h2 id="solicitud-enviada" className="text-base font-semibold">
            {S.title}
          </h2>
          <p>{S.body(request.sellerName)}</p>
          <p className="text-muted-foreground">{S.whatsappHint}</p>
          {remaining > 0 && remainingCart ? (
            <p className="flex flex-wrap items-center gap-2">
              {S.remaining(remaining)}
              <Link
                href={`/comprador/carritos/${remainingCart}`}
                className="font-medium underline underline-offset-2"
              >
                {S.sendNext}
              </Link>
            </p>
          ) : null}
        </section>
      ) : null}

      <Card className="border-border-glass bg-surface-glass-subtle">
        <CardContent className="space-y-3 pt-6 text-sm">
          <p>
            <span className="text-muted-foreground">{`${C.submittedAt}: `}</span>
            {formatDateTimeEs(request.submittedAt)}
          </p>
          <p>{C.linesSummary(request.assignedCount, pending, request.returnedCount)}</p>
          {pending > 0 ? (
            <ReservationCountdown
              expiresAt={request.expiresAt}
              serverNow={request.serverNow}
              untilLabel={C.reservedUntil}
              endedLabel={C.reservationEnded}
            />
          ) : null}
          {request.sellerWhatsapp ? (
            <RequestWhatsappButton
              whatsappNumber={request.sellerWhatsapp}
              sellerName={request.sellerName}
              sellerAlias={request.sellerAlias}
              reference={request.reference}
              raffleName={request.raffleName}
              count={request.lineCount}
              numbers={preview.numbers.map((n) => ticketLabel(n, groups))}
              label={justSent ? S.whatsapp : C.contact}
            />
          ) : null}
        </CardContent>
      </Card>

      <Card className="border-border-glass bg-surface-glass-subtle">
        <CardHeader>
          <CardTitle>
            <h2 className="text-base font-semibold">{C.lines}</h2>
          </CardTitle>
          <p className="text-muted-foreground text-xs">
            {numberFormatLegend(request.numberFormat)}
          </p>
        </CardHeader>
        <CardContent>
          <ul className="divide-border-glass divide-y">
            {lines.map((line) => {
              const label = ticketLabel(line, groups)
              return (
                <li
                  key={line.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  {line.purchaseId ? (
                    <Link
                      href={`/comprador/boletas/${line.purchaseId}`}
                      className="font-mono text-base font-medium tabular-nums hover:underline"
                      aria-label={C.openTicketAria(label)}
                    >
                      {label}
                    </Link>
                  ) : (
                    <span className="font-mono text-base font-medium tabular-nums">{label}</span>
                  )}
                  <StatusBadge tone={BUYER_LINE_STATUS_TONES[line.status]}>
                    {BUYER_LINE_STATUS_LABELS[line.status]}
                  </StatusBadge>
                </li>
              )
            })}
          </ul>
          <DataTablePagination
            total={total}
            page={page}
            pageSize={CART_PAGE_SIZE}
            items="tickets"
          />
        </CardContent>
      </Card>
    </>
  )
}
