import { InfoIcon, MailIcon, PhoneIcon } from 'lucide-react'
import { notFound } from 'next/navigation'

import { StatusBadge } from '@/components/data/StatusBadge'
import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import {
  OpenShareButton,
  RequestShareCoordinator,
  SaleWorkspace,
} from '@/features/buyer-requests/components/RequestShareCoordinator'
import { PurchaseTimePanel } from '@/features/buyer-requests/components/PurchaseTimePanel'
import { SalePaymentEditor } from '@/features/buyer-requests/components/SalePaymentEditor'
import { SaleShareView } from '@/features/buyer-requests/components/SaleShareView'
import { SaleSuccess } from '@/features/buyer-requests/components/SaleSuccess'
import { SELLER_REQUEST_COPY } from '@/features/buyer-requests/copy'
import {
  getSellerPurchaseProgress,
  getSellerRequest,
  listPendingRequestLines,
  listResolvedRequestLines,
  listSellerPurchaseResolutions,
  listSellerRequestClients,
} from '@/features/buyer-requests/queries'
import { SELLER_SALES_COPY } from '@/features/buyer-requests/sales-copy'
import { purchaseTimeInfo } from '@/features/buyer-requests/time-panel'
import { ReservationCountdown } from '@/features/buyers/components/ReservationCountdown'
import { BUYER_OPERATION_MAX_LINES, formatE164 } from '@/features/buyers/rules'
import { SyncScope } from '@/features/realtime/components/SyncScope'
import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import { CustomerContext } from '@/features/clients/components/CustomerContext'
import { EDITOR_COPY } from '@/features/payments/editor/copy'
import { TaskBackButton } from '@/features/payments/editor/TaskBackButton'
import { TaskHeader, TaskLayout, TaskSection } from '@/features/payments/editor/TaskLayout'
import type { PromoShareTarget } from '@/features/promo-posters/components/PromoShareView'
import { getClientPortalStatus, listSellerPromoRaffles } from '@/features/promo-posters/queries'
import { hasPortalAccess, posterFileName } from '@/features/promo-posters/rules'
import { portalTicketsUrl } from '@/features/promo-posters/share'
import { TicketCard, ticketCardNumbers } from '@/features/tickets/components/TicketCard'
import { requireRole } from '@/lib/auth/guards'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { BUYER_LINE_STATUS_TONES, SELLER_LINE_STATUS_LABELS } from '@/lib/constants'
import { formatDateTimeEs } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { siteUrl } from '@/lib/site-url'
import { ticketLabel } from '@/lib/tickets'
import { whatsappUrl } from '@/lib/whatsapp'

const OLD = SELLER_REQUEST_COPY
const C = SELLER_SALES_COPY
const D = C.detail
const E = EDITOR_COPY

export const metadata = { title: 'Confirmar venta' }

const UUID = /^[0-9a-f-]{36}$/i

type Props = { params: Promise<{ requestId: string }> }

/**
 * Una compra, vista por su vendedor (D-275; P02.1, D-277). Tres vistas en la
 * misma dirección —«Confirmar venta», «¡Venta confirmada!» y «Compartir
 * boletas»—: el servidor arma las tres con datos guardados y autorizados, y el
 * coordinador decide cuál se ve.
 *
 * El dinero y las boletas que se ven son los GUARDADOS. Nada cambia hasta que la
 * base responde a «Confirmar venta»; entonces la página se vuelve a leer y la
 * vista de éxito enseña lo que se guardó.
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
  const [pending, linkedClients, shareTarget, resolvedLines, resolutions] = await Promise.all([
    open ? listPendingRequestLines(requestId) : Promise.resolve({ lines: [], total: 0 }),
    request.clientId ? Promise.resolve([]) : listSellerRequestClients(requestId),
    readShareTarget(request),
    listResolvedRequestLines(requestId, {
      assigned: request.assignedCount,
      returned: request.returnedCount,
    }),
    // V2-P-18 (0099): las boletas que esperan la devolución de su dinero.
    open && progress.paymentDeclaredAt !== null
      ? listSellerPurchaseResolutions(requestId)
      : Promise.resolve([]),
  ])
  const groupCount = request.numberFormat.groups.length
  const phoneDigits = request.buyerPhone.replace(/\D/g, '')

  // Escenario 12 (D-279): la fecha de la compra a la vista y el plazo que corre,
  // cada uno con su significado. La confirmación y la cancelación se fechan con
  // la última boleta resuelta, que es cuando ocurrieron.
  const lastResolvedAt =
    resolvedLines
      .map((line) => line.resolvedAt)
      .filter((value): value is string => value !== null)
      .sort()
      .at(-1) ?? null
  const timeInfo = purchaseTimeInfo({
    stage,
    attentionReason: progress.attentionReason,
    expiresAt: request.expiresAt,
    reviewDueAt: progress.reviewDueAt,
    now: request.serverNow,
    lastResolvedAt,
  })
  const timePanel = <PurchaseTimePanel info={timeInfo} serverNow={request.serverNow} />
  const purchaseLine = D.purchaseLine(request.lineCount, formatDateTimeEs(request.submittedAt))

  // El contacto de quien compra: se abre desde el cliente, sin una segunda tarjeta.
  const contact = (
    <div className="bg-surface-muted space-y-2 rounded-lg p-3 text-sm" data-buyer-contact>
      <p className="text-muted-foreground text-xs">{OLD.contactNote}</p>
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
      <Button asChild variant="outline" className="bg-card h-11 w-full gap-2 sm:w-auto">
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
        <p className="text-muted-foreground text-xs">{OLD.clientProposed}</p>
      ) : request.clientLinkStatus === 'rejected' ? (
        <p className="text-muted-foreground text-xs">{OLD.clientRejected}</p>
      ) : null}
    </div>
  )

  const stageNotice =
    stage === 'reported' && progress.paymentDeclaredAt ? (
      <Notice tone="info" density="compact" icon={<InfoIcon />}>
        {D.declared(formatDateTimeEs(progress.paymentDeclaredAt))}
      </Notice>
    ) : stage === 'attention' ? (
      <Notice tone="warning" density="compact" icon={<InfoIcon />}>
        {progress.attentionReason ? D.flagged : D.overdue}
      </Notice>
    ) : stage === 'awaiting_payment' ? (
      <Notice tone="neutral" density="compact">
        {D.awaiting}
      </Notice>
    ) : null

  const referenceDetails = (
    <div className="space-y-1.5">
      <p>
        {`${D.reference} `}
        <span className="text-foreground font-mono font-medium">{request.reference}</span>
        {` · ${D.startedAt(formatDateTimeEs(request.submittedAt))}`}
      </p>
      {stage === 'awaiting_payment' ? (
        <ReservationCountdown
          expiresAt={request.expiresAt}
          serverNow={request.serverNow}
          untilLabel={OLD.reservedUntil}
          endedLabel={OLD.reservationEnded}
        />
      ) : null}
    </div>
  )

  const linesNotice =
    pending.total > BUYER_OPERATION_MAX_LINES ||
    request.assignedCount + request.returnedCount > 0 ? (
      <Notice tone="neutral" density="compact">
        {[
          pending.total > BUYER_OPERATION_MAX_LINES
            ? D.tooMany(pending.total, BUYER_OPERATION_MAX_LINES)
            : null,
          request.assignedCount + request.returnedCount > 0
            ? D.resolvedBefore(request.assignedCount, request.returnedCount)
            : null,
        ]
          .filter(Boolean)
          .join(' ')}
      </Notice>
    ) : null

  return (
    <RequestShareCoordinator target={shareTarget} renderedAt={request.serverNow}>
      <SaleWorkspace
        success={
          <SaleSuccess
            resolvedLines={resolvedLines}
            groupCount={groupCount}
            reference={request.reference}
          />
        }
        share={<SaleShareView raffleName={request.raffleName} contact={contact} />}
      >
        {open ? (
          <SalePaymentEditor
            // Con cada lectura nueva —otra etapa, otra cantidad por atender— el
            // editor parte de lo guardado, no de lo que tenía escrito.
            key={`${stage}-${pending.lines.map((line) => line.id).join('.')}`}
            requestId={request.id}
            lines={pending.lines}
            numberFormat={request.numberFormat}
            ticketPrice={request.ticketPrice}
            minSalePrice={request.minSalePrice}
            raffleActive={request.raffleStatus === 'active'}
            raffleName={request.raffleName}
            fixedClient={
              request.clientId && request.clientName
                ? { id: request.clientId, name: request.clientName }
                : null
            }
            linkedClients={linkedClients}
            buyerName={request.buyerName}
            canFlag={progress.canFlag}
            paymentDeclared={progress.paymentDeclaredAt !== null}
            flagged={progress.attentionReason !== null}
            refundPendingLineIds={resolutions
              .filter((resolution) => resolution.isOpen)
              .map((resolution) => resolution.lineId)}
            purchaseLine={purchaseLine}
            timePanel={timePanel}
            header={
              <TaskHeader
                back={
                  <TaskBackButton
                    href="/seller/carritos"
                    label={D.back}
                    leaveTitle={EDITOR_COPY.leave.sale}
                  />
                }
                title={D.title}
                description={D.description}
              />
            }
            notice={stageNotice}
            contact={contact}
            footer={referenceDetails}
            linesNotice={linesNotice}
          />
        ) : (
          <ClosedPurchase
            timePanel={timePanel}
            purchaseLine={purchaseLine}
            name={request.clientName ?? request.buyerName}
            existing={request.clientId !== null}
            raffleName={request.raffleName}
            contact={contact}
            notice={
              stage === 'confirmed'
                ? D.closedConfirmed
                : stage === 'expired'
                  ? D.closedExpired
                  : D.closedCancelled
            }
            lines={resolvedLines.map((line) => {
              const price = line.salePrice ?? request.ticketPrice
              return {
                id: line.id,
                label: ticketLabel(line, groupCount),
                numbers: ticketCardNumbers(line, request.numberFormat),
                price,
                rafflePrice: request.ticketPrice,
                status: line.status,
                received: line.receivedAmount ?? 0,
              }
            })}
            referenceDetails={referenceDetails}
          />
        )}
      </SaleWorkspace>

      {/* Al volver a la pestaña la compra se vuelve a leer: si el comprador avisó
          de su pago mientras tanto, o la reserva venció, se ve sin recargar. */}
      <SyncScope
        entities={['purchase', 'payment']}
        refreshAt={
          !open
            ? undefined
            : stage === 'awaiting_payment'
              ? [Date.parse(request.expiresAt)]
              : progress.reviewDueAt && (stage === 'reported' || stage === 'attention')
                ? [Date.parse(progress.reviewDueAt)]
                : undefined
        }
      />
    </RequestShareCoordinator>
  )
}

/**
 * Una compra ya cerrada a la que se vuelve después: qué pasó con cada boleta,
 * cuánto vale lo asignado y, si hay cliente, compartir otra vez sus boletas.
 * Ningún «Por confirmar» queda a la vista cuando ya no hay nada que confirmar.
 */
function ClosedPurchase({
  timePanel,
  purchaseLine,
  name,
  existing,
  raffleName,
  contact,
  notice,
  lines,
  referenceDetails,
}: {
  timePanel: React.ReactNode
  purchaseLine: string
  name: string
  existing: boolean
  raffleName: string
  contact: React.ReactNode
  notice: string
  lines: {
    id: string
    label: string
    numbers: ReturnType<typeof ticketCardNumbers>
    price: number
    rafflePrice: number
    status: keyof typeof SELLER_LINE_STATUS_LABELS
    received: number
  }[]
  referenceDetails: React.ReactNode
}) {
  const assigned = lines.filter((line) => line.status === 'assigned')
  const value = assigned.reduce((sum, line) => sum + line.price, 0)
  const received = assigned.reduce((sum, line) => sum + line.received, 0)
  return (
    <div>
      <TaskHeader
        back={<TaskBackButton href="/seller/carritos" label={D.back} />}
        title={D.titleClosed}
        description={D.descriptionClosed}
      />
      <div className="@container/purchase-head">
        <div
          className="mb-4 grid gap-2.5 border-b pt-2 pb-4 @min-[49rem]/purchase-head:mb-[1.375rem] @min-[49rem]/purchase-head:grid-cols-2 @min-[49rem]/purchase-head:items-center @min-[49rem]/purchase-head:gap-5 @min-[49rem]/purchase-head:pt-4 @min-[49rem]/purchase-head:pb-[1.375rem]"
          data-purchase-head
        >
          <div className="min-w-0">
            <CustomerContext
              bare
              meta={purchaseLine}
              name={name}
              caption={`${existing ? C.client.existingCaption : C.client.newCaption} · ${raffleName}`}
              contact={contact}
              contactLabel={C.client.contactLabel(name)}
            />
          </div>
          {timePanel}
        </div>
      </div>
      <div className="-mt-1.5 mb-5">
        <Notice tone="neutral" density="compact">
          {notice}
        </Notice>
      </div>
      <TaskLayout
        main={
          <TaskSection title={C.editor.title}>
            <div className="mt-3.5 grid gap-3">
              {lines.map((line) => (
                <TicketCard
                  key={line.id}
                  ariaLabel={E.ticket.aria(line.label)}
                  numbers={line.numbers}
                  price={line.price}
                  originalPrice={line.price !== line.rafflePrice ? line.rafflePrice : null}
                  priceLabel={E.ticket.price}
                  originalPriceLabel={E.ticket.originalPrice}
                  status={
                    <StatusBadge tone={BUYER_LINE_STATUS_TONES[line.status]}>
                      {SELLER_LINE_STATUS_LABELS[line.status]}
                    </StatusBadge>
                  }
                  muted={line.status !== 'assigned'}
                >
                  <p className="type-body text-muted-foreground text-[0.8125rem]">
                    {line.status === 'assigned' ? OLD.assigned(line.received) : OLD.returned}
                  </p>
                </TicketCard>
              ))}
            </div>
          </TaskSection>
        }
        aside={
          <aside className="bg-card rounded-xl border p-4 min-[951px]:p-5">
            <h2 className="type-section-title mb-3.5 text-lg font-bold">{C.summary.title}</h2>
            <p className="type-body text-muted-foreground my-2 flex items-center justify-between gap-2.5 text-[0.8125rem]">
              <span>{E.summary.tickets(assigned.length)}</span>
              <strong className="text-foreground tabular-nums">{formatCOP(value)}</strong>
            </p>
            <hr className="my-3.5" />
            <p className="type-label text-muted-foreground text-[0.8125rem]">{D.closedReceived}</p>
            <p className="type-money-total mt-1 mb-3 text-[1.5625rem] font-bold text-(--ui-money-emphasis) tabular-nums md:text-[1.8125rem]">
              {formatCOP(received)}
            </p>
            <OpenShareButton />
            <details className="group text-muted-foreground mt-2.5 border-t pt-2.5 text-xs">
              <summary className="flex min-h-11 cursor-pointer list-none items-center font-semibold [&::-webkit-details-marker]:hidden">
                {D.referenceDetails}
              </summary>
              <div className="pb-1">{referenceDetails}</div>
            </details>
          </aside>
        }
      />
    </div>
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
