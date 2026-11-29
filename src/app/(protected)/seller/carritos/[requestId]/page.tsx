import { MailIcon, PhoneIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PageHeader } from '@/components/data/PageHeader'
import { StatusBadge } from '@/components/data/StatusBadge'
import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  RequestOperationResult,
  RequestShareCoordinator,
  RequestSharePanel,
} from '@/features/buyer-requests/components/RequestShareCoordinator'
import { SalePaymentEditor } from '@/features/buyer-requests/components/SalePaymentEditor'
import { SELLER_REQUEST_COPY } from '@/features/buyer-requests/copy'
import {
  getSellerPurchaseProgress,
  getSellerRequest,
  listPendingRequestLines,
  listSellerRequestClients,
  listSellerRequestLines,
} from '@/features/buyer-requests/queries'
import { SELLER_SALES_COPY } from '@/features/buyer-requests/sales-copy'
import { PurchaseStageBadge } from '@/features/buyers/components/PurchaseStatus'
import { ReservationCountdown } from '@/features/buyers/components/ReservationCountdown'
import { BUYER_OPERATION_MAX_LINES, formatE164 } from '@/features/buyers/rules'
import { CatalogRefreshOnFocus } from '@/features/catalog/components/CatalogRefreshOnFocus'
import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import type { PromoShareTarget } from '@/features/promo-posters/components/PromoShareView'
import { getClientPortalStatus, listSellerPromoRaffles } from '@/features/promo-posters/queries'
import { hasPortalAccess, posterFileName } from '@/features/promo-posters/rules'
import { portalTicketsUrl } from '@/features/promo-posters/share'
import { requireRole } from '@/lib/auth/guards'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { BUYER_LINE_STATUS_TONES, SELLER_LINE_STATUS_LABELS } from '@/lib/constants'
import { formatDateTimeEs } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { siteUrl } from '@/lib/site-url'
import { numberFormatLegend } from '@/lib/ticket-number-format'
import { ticketLabel } from '@/lib/tickets'
import { whatsappUrl } from '@/lib/whatsapp'

const OLD = SELLER_REQUEST_COPY
const C = SELLER_SALES_COPY
const D = C.detail

export const metadata = { title: 'Confirmar venta' }

const UUID = /^[0-9a-f-]{36}$/i

type Props = { params: Promise<{ requestId: string }> }

/**
 * Una compra, vista por su vendedor (D-275, BR-Y68..BR-Y75): su etapa —la misma
 * que lee el comprador—, quién compra, y el editor con el que confirma la venta.
 *
 * El dinero y las boletas que se ven aquí son los GUARDADOS. Nada cambia hasta
 * que la base responde a «Confirmar y guardar»; entonces la página se vuelve a
 * leer y arriba queda dicho lo que se guardó, con la opción de compartir.
 */
export default async function SellerSaleDetailPage({ params }: Props) {
  if (!buyerPortalEnabled()) notFound()
  const { requestId } = await params
  if (!UUID.test(requestId)) notFound()

  const [request, progress] = await Promise.all([
    getSellerRequest(requestId),
    getSellerPurchaseProgress(requestId),
  ])
  if (!request || !progress) notFound()

  const stage = progress.stage
  const open = progress.pendingCount > 0 && stage !== 'expired'
  const [pending, linkedClients, shareTarget, allLines] = await Promise.all([
    open ? listPendingRequestLines(requestId) : Promise.resolve({ lines: [], total: 0 }),
    request.clientId ? Promise.resolve([]) : listSellerRequestClients(requestId),
    readShareTarget(request),
    open
      ? Promise.resolve(null)
      : listSellerRequestLines(requestId, { status: undefined, page: 1 }),
  ])
  const groupCount = request.numberFormat.groups.length
  const phoneDigits = request.buyerPhone.replace(/\D/g, '')
  const resolvedClientId = request.clientId

  return (
    <RequestShareCoordinator target={shareTarget} renderedAt={request.serverNow}>
      <div className="space-y-6">
        <PageHeader
          title={open ? D.title : D.titleClosed}
          titleBadge={<PurchaseStageBadge stage={stage} />}
          description={`${request.buyerName} · ${request.raffleName}`}
          backHref="/seller/carritos"
          backLabel={D.back}
        />

        <RequestOperationResult />
        <RequestSharePanel />

        {/* Después de confirmar no hay «Mis ventas»: lo confirmado está en el
            cliente y en sus boletas (V2-P-07). */}
        {!open && stage === 'confirmed' && resolvedClientId ? (
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="touch">
              <Link href={`/seller/clients/${resolvedClientId}`}>{C.after.viewClient}</Link>
            </Button>
            <Button asChild variant="outline" size="touch">
              <Link href={`/seller/tickets?clientId=${resolvedClientId}`}>
                {C.after.viewTickets}
              </Link>
            </Button>
            <Button asChild variant="ghost" size="touch">
              <Link href="/seller/carritos">{C.after.backToList}</Link>
            </Button>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
          <div className="min-w-0 space-y-4 lg:order-1">
            {stage === 'reported' && progress.paymentDeclaredAt ? (
              <Notice tone="info">
                {D.declared(formatDateTimeEs(progress.paymentDeclaredAt))}
              </Notice>
            ) : null}
            {stage === 'attention' ? (
              <Notice tone="warning">{progress.attentionReason ? D.flagged : D.overdue}</Notice>
            ) : null}
            {stage === 'awaiting_payment' ? <Notice tone="neutral">{D.awaiting}</Notice> : null}
            {!open ? (
              <Notice tone="neutral">
                {stage === 'confirmed'
                  ? D.closedConfirmed
                  : stage === 'expired'
                    ? D.closedExpired
                    : D.closedCancelled}
              </Notice>
            ) : null}

            {open ? (
              <Card>
                <CardContent className="pt-6">
                  {pending.total > BUYER_OPERATION_MAX_LINES ? (
                    <Notice tone="info" density="compact">
                      {`Esta compra tiene ${pending.total} boletas por atender: se confirman de a ${BUYER_OPERATION_MAX_LINES}.`}
                    </Notice>
                  ) : null}
                  <SalePaymentEditor
                    // Con cada lectura nueva —otra etapa, otra cantidad por atender— el
                    // editor parte de lo guardado, no de lo que tenía escrito.
                    key={`${stage}-${pending.lines.map((line) => line.id).join('.')}`}
                    requestId={request.id}
                    lines={pending.lines}
                    groupCount={groupCount}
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
                    canFlag={progress.canFlag}
                  />
                </CardContent>
              </Card>
            ) : allLines ? (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <h2 className="text-base font-semibold">{OLD.linesTitle}</h2>
                  </CardTitle>
                  <CardDescription>{numberFormatLegend(request.numberFormat)}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="divide-y">
                    {allLines.lines.map((line) => (
                      <li
                        key={line.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                      >
                        <span className="font-mono text-base font-semibold tabular-nums">
                          {ticketLabel(line, groupCount)}
                        </span>
                        <span className="flex items-center gap-2 text-sm">
                          {line.status === 'assigned' ? (
                            <span className="text-muted-foreground">
                              {OLD.assigned(line.receivedAmount ?? 0)}
                            </span>
                          ) : null}
                          <StatusBadge tone={BUYER_LINE_STATUS_TONES[line.status]}>
                            {SELLER_LINE_STATUS_LABELS[line.status]}
                          </StatusBadge>
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}
          </div>

          <aside className="min-w-0 space-y-4 lg:order-2">
            <Card>
              <CardHeader>
                <CardTitle>
                  <h2 className="text-base font-semibold">{OLD.contactTitle}</h2>
                </CardTitle>
                <CardDescription>{OLD.contactNote}</CardDescription>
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
                <Button asChild variant="outline" size="touch" className="mt-1 w-full gap-2">
                  <a
                    href={whatsappUrl(
                      phoneDigits,
                      OLD.buyerWhatsappMessage(request.buyerName, request.reference),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsappIcon className="size-4" />
                    {OLD.callWhatsapp}
                  </a>
                </Button>
                {request.clientLinkStatus === 'proposed' ? (
                  <Notice tone="info" density="compact">
                    {OLD.clientProposed}
                  </Notice>
                ) : request.clientLinkStatus === 'rejected' ? (
                  <Notice tone="neutral" density="compact">
                    {OLD.clientRejected}
                  </Notice>
                ) : null}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-2 pt-6 text-sm">
                <p className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">
                    {request.assignedCount > 0 ? D.pendingValue : D.value}
                  </span>
                  <span className="text-lg font-semibold tabular-nums">
                    {formatCOP(
                      open ? progress.pendingValue : request.lineCount * request.ticketPrice,
                    )}
                  </span>
                </p>
                <p className="text-muted-foreground">
                  {OLD.ticketsSummary(
                    request.lineCount,
                    request.assignedCount,
                    progress.pendingCount,
                  )}
                </p>
                {stage === 'awaiting_payment' ? (
                  <ReservationCountdown
                    expiresAt={request.expiresAt}
                    serverNow={request.serverNow}
                    untilLabel={OLD.reservedUntil}
                    endedLabel={OLD.reservationEnded}
                  />
                ) : null}
                <p className="text-muted-foreground">
                  {`${D.reference} `}
                  <span className="text-foreground font-mono font-medium">{request.reference}</span>
                  {` · ${formatDateTimeEs(request.submittedAt)}`}
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      {/* Al volver a la pestaña la compra se vuelve a leer: si el comprador avisó
          de su pago mientras tanto, o la reserva venció, se ve sin recargar. */}
      {open ? (
        <CatalogRefreshOnFocus
          refreshAt={stage === 'awaiting_payment' ? [Date.parse(request.expiresAt)] : undefined}
        />
      ) : null}
    </RequestShareCoordinator>
  )
}

async function readShareTarget(
  request: NonNullable<Awaited<ReturnType<typeof getSellerRequest>>>,
): Promise<PromoShareTarget | null> {
  if (!request.clientId || !request.clientName || request.assignedCount === 0) return null
  const [membership, raffles, portalStatus] = await Promise.all([
    requireRole(['seller']),
    listSellerPromoRaffles(request.clientId),
    getClientPortalStatus(request.clientId),
  ])
  const raffle = raffles.find((item) => item.raffleId === request.raffleId)
  return {
    clientId: request.clientId,
    clientName: request.clientName,
    raffleId: request.raffleId,
    raffleName: request.raffleName,
    phone: formatE164(request.buyerPhone),
    portalUrl: hasPortalAccess(portalStatus)
      ? portalTicketsUrl(siteUrl(), membership.profileId, request.raffleId)
      : null,
    portalStatus,
    ticketCount: raffle?.ticketCount ?? 0,
    hasTemplate: raffle?.hasTemplate ?? false,
    fileName: posterFileName(raffle?.shortCode ?? '', false),
  }
}
