import { MailIcon, PhoneIcon } from 'lucide-react'
import { notFound } from 'next/navigation'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { PageHeader } from '@/components/data/PageHeader'
import { StatusBadge } from '@/components/data/StatusBadge'
import { UrlSelectFilters } from '@/components/data/UrlSelectFilters'
import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RequestLinesProcessor } from '@/features/buyer-requests/components/RequestLinesProcessor'
import { SELLER_REQUEST_COPY } from '@/features/buyer-requests/copy'
import {
  getSellerRequest,
  listSellerRequestClients,
  listSellerRequestLines,
  SELLER_REQUEST_LINES_PAGE_SIZE,
} from '@/features/buyer-requests/queries'
import { ReservationCountdown } from '@/features/buyers/components/ReservationCountdown'
import { formatE164 } from '@/features/buyers/rules'
import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { BUYER_REQUEST_STATE_LABELS, BUYER_REQUEST_STATE_TONES } from '@/lib/constants'
import { formatDateTimeEs } from '@/lib/dates'
import { numberFormatLegend } from '@/lib/ticket-number-format'
import { whatsappUrl } from '@/lib/whatsapp'

const C = SELLER_REQUEST_COPY

export const metadata = { title: 'Solicitud' }

const UUID = /^[0-9a-f-]{36}$/i

type Props = {
  params: Promise<{ requestId: string }>
  searchParams: Promise<{ page?: string; mostrar?: string }>
}

/**
 * Una solicitud del catalogo, vista por su vendedor (D-263, BR-Y20..BR-Y24): quien
 * la envio —con los datos de ese dia—, el plazo de la reserva y sus boletas, que
 * se atienden por paginas y en operaciones atomicas. Solo el vendedor de la
 * solicitud llega aqui: a cualquier otro la base no le devuelve nada.
 */
export default async function SellerCartDetailPage({ params, searchParams }: Props) {
  if (!buyerPortalEnabled()) notFound()
  const [{ requestId }, query] = await Promise.all([params, searchParams])
  if (!UUID.test(requestId)) notFound()
  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1)
  const status = query.mostrar === 'todas' ? undefined : 'pending'

  const request = await getSellerRequest(requestId)
  if (!request) notFound()

  const [{ lines, total }, linkedClients] = await Promise.all([
    listSellerRequestLines(requestId, { status, page }),
    request.clientId ? Promise.resolve([]) : listSellerRequestClients(requestId),
  ])
  const pending = request.lineCount - request.assignedCount - request.returnedCount
  const phoneDigits = request.buyerPhone.replace(/\D/g, '')

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${C.detailTitle} ${request.reference}`}
        titleBadge={
          <StatusBadge tone={BUYER_REQUEST_STATE_TONES[request.state]}>
            {BUYER_REQUEST_STATE_LABELS[request.state]}
          </StatusBadge>
        }
        description={`${request.raffleName} · ${formatDateTimeEs(request.submittedAt)}`}
        backHref="/seller/carritos"
        backLabel={C.listTitle}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              <h2 className="text-base font-semibold">{C.contactTitle}</h2>
            </CardTitle>
            <CardDescription>{C.contactNote}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="font-medium">{request.buyerName}</p>
            <p className="flex items-center gap-2">
              <PhoneIcon className="text-muted-foreground size-4" aria-hidden />
              <a href={`tel:${request.buyerPhone}`} className="underline underline-offset-2">
                {formatE164(request.buyerPhone)}
              </a>
            </p>
            <p className="flex items-center gap-2 break-all">
              <MailIcon className="text-muted-foreground size-4 shrink-0" aria-hidden />
              {request.buyerEmail}
            </p>
            <Button asChild variant="outline" size="touch" className="mt-1 gap-2">
              <a
                href={whatsappUrl(
                  phoneDigits,
                  C.buyerWhatsappMessage(request.buyerName, request.reference),
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsappIcon className="size-4" />
                {C.callWhatsapp}
              </a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <h2 className="text-base font-semibold">{C.clientTitle}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>{C.ticketsSummary(request.lineCount, request.assignedCount, pending)}</p>
            {pending > 0 ? (
              <ReservationCountdown
                expiresAt={request.expiresAt}
                serverNow={request.serverNow}
                untilLabel={C.reservedUntil}
                endedLabel={C.reservationEnded}
              />
            ) : null}
            {request.clientId && request.clientName ? (
              <>
                <p>{C.clientFixed(request.clientName)}</p>
                {request.clientLinkStatus === 'proposed' ? (
                  <Notice tone="info" density="compact">
                    {C.clientProposed}
                  </Notice>
                ) : request.clientLinkStatus === 'rejected' ? (
                  <Notice tone="neutral" density="compact">
                    {C.clientRejected}
                  </Notice>
                ) : null}
              </>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-base font-semibold">{C.linesTitle}</h2>
          </CardTitle>
          <CardDescription>{numberFormatLegend(request.numberFormat)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <UrlSelectFilters
            clearLabel={C.linePending}
            filters={[
              {
                param: 'mostrar',
                label: C.lineFilter,
                allLabel: C.linePending,
                options: [{ value: 'todas', label: C.lineAll }],
              },
            ]}
          />
          {/* Sin nada pendiente, la lista vacia no dice nada: se explica que ya
              esta todo atendido y donde se ve lo que se hizo. */}
          {total === 0 && status === 'pending' ? (
            <p className="text-muted-foreground text-sm">{C.noPendingLines}</p>
          ) : (
            <>
              <RequestLinesProcessor
                requestId={request.id}
                lines={lines}
                groupCount={request.numberFormat.groups.length}
                ticketPrice={request.ticketPrice}
                minSalePrice={request.minSalePrice}
                raffleActive={request.raffleStatus === 'active'}
                fixedClient={
                  request.clientId && request.clientName
                    ? { id: request.clientId, name: request.clientName }
                    : null
                }
                linkedClients={linkedClients}
                buyerName={request.buyerName}
              />
              <DataTablePagination
                total={total}
                page={page}
                pageSize={SELLER_REQUEST_LINES_PAGE_SIZE}
                items="tickets"
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
