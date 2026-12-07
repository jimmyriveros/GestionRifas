import { ArrowLeftIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { PaymentStatusBadge, StatusBadge } from '@/components/data/StatusBadge'
import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BUYER_COPY } from '@/features/buyers/copy'
import {
  CancelPurchaseButton,
  DeclarePaymentLink,
  RetryPurchaseButton,
} from '@/features/buyers/components/PurchaseControls'
import {
  PurchaseHelp,
  PurchaseNextStep,
  PurchaseStatusHero,
  PurchaseSteps,
} from '@/features/buyers/components/PurchaseStatus'
import { ReservationCountdown } from '@/features/buyers/components/ReservationCountdown'
import { getPurchaseProgress } from '@/features/buyers/purchase-queries'
import { initialsOf, isPurchaseOpen, purchaseActions } from '@/features/buyers/purchase-status'
import {
  CART_PAGE_SIZE,
  getBuyerRequest,
  listBuyerPurchaseResolutions,
  listBuyerRequestLinePayments,
  listBuyerRequestLines,
  requestNumbersPreview,
  type BuyerLinePayment,
} from '@/features/buyers/queries'
import { SyncScope } from '@/features/realtime/components/SyncScope'
import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import { shortSellerName } from '@/features/catalog/whatsapp'
import { BUYER_LINE_STATUS_TONES } from '@/lib/constants'
import { formatDateTimeEs } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { numberFormatLegend } from '@/lib/ticket-number-format'
import { ticketLabel } from '@/lib/tickets'
import { whatsappUrl } from '@/lib/whatsapp'

const C = BUYER_COPY.purchase
const D = C.detail

export const metadata = { title: 'Tu compra' }

const UUID = /^[0-9a-f-]{36}$/i

type Props = {
  params: Promise<{ requestId: string }>
  searchParams: Promise<{ page?: string }>
}

/**
 * Una compra del comprador (D-272, BR-Y46): su etapa dicha una vez —icono,
 * nombre y frase—, las etapas Pago → Confirmación → Mis boletas, sus boletas con
 * lo que pasó con cada una y UNA acción principal según la etapa.
 *
 * La dirección sigue siendo la de siempre (`/comprador/solicitudes/{id}`): los
 * enlaces ya guardados o compartidos abren aquí. Lo que se puede hacer —pagar,
 * cancelar— lo decide la base en cada lectura (`buyer_purchase_progress`) y
 * otra vez al pulsar.
 */
export default async function BuyerPurchasePage({ params, searchParams }: Props) {
  const [{ requestId }, query] = await Promise.all([params, searchParams])
  if (!UUID.test(requestId)) notFound()
  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1)

  const [request, progress] = await Promise.all([
    getBuyerRequest(requestId),
    getPurchaseProgress(requestId),
  ])
  if (!request || !progress) notFound()

  const [{ lines, total }, preview, linePayments, refunds] = await Promise.all([
    listBuyerRequestLines(requestId, page),
    requestNumbersPreview(requestId),
    // Solo hay dinero que enseñar de las boletas que ya son del comprador.
    request.assignedCount > 0
      ? listBuyerRequestLinePayments(requestId)
      : Promise.resolve(new Map<string, BuyerLinePayment>()),
    // V2-P-18 (0099): el dinero de una boleta que el vendedor te devolverá o devolvió.
    progress.paymentDeclaredAt !== null
      ? listBuyerPurchaseResolutions(requestId)
      : Promise.resolve(new Map<string, 'refund_pending' | 'refund_done'>()),
  ])
  // El saldo de las boletas confirmadas de ESTA compra (BR-Y104).
  let confirmedBalance = 0
  for (const payment of linePayments.values()) {
    confirmedBalance += Math.max(payment.salePrice - payment.paidAmount, 0)
  }

  const groups = request.numberFormat.groups.length
  const stage = progress.stage
  const open = isPurchaseOpen(stage)
  const actions = purchaseActions({
    stage,
    canCancel: progress.canCancel,
    assignedCount: request.assignedCount,
    catalogOpen: request.catalogSlug !== null,
  })
  const sellerShort = shortSellerName(request.sellerName, request.sellerAlias)
  const payHref = `/comprador/solicitudes/${requestId}/pago`

  const numbers = preview.numbers.map((n) => ticketLabel(n, groups))
  const receiptUrl = request.sellerWhatsapp
    ? whatsappUrl(
        request.sellerWhatsapp,
        C.whatsapp.receipt({
          sellerShortName: sellerShort,
          raffleName: request.raffleName,
          numbers,
          more: Math.max(0, request.lineCount - numbers.length),
          value: formatCOP(progress.pendingValue),
          reference: request.reference,
        }),
      )
    : null
  const questionUrl = request.sellerWhatsapp
    ? whatsappUrl(
        request.sellerWhatsapp,
        C.whatsapp.question({
          sellerShortName: sellerShort,
          raffleName: request.raffleName,
          reference: request.reference,
        }),
      )
    : null

  return (
    <>
      <Button asChild variant="ghost" size="touch" className="gap-1.5 px-2">
        <Link href="/comprador/boletas">
          <ArrowLeftIcon className="size-4" aria-hidden />
          {D.back}
        </Link>
      </Button>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] md:items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="space-y-5">
          <PurchaseStatusHero
            stage={stage}
            sellerName={sellerShort}
            cancelledBy={progress.cancelledBy}
            attentionReason={progress.attentionReason}
          />
          <PurchaseSteps stage={stage} />
          {stage === 'reported' ? <PurchaseNextStep sellerName={sellerShort} /> : null}

          {stage === 'awaiting_payment' ? (
            <div className="flex justify-center">
              <ReservationCountdown
                expiresAt={request.expiresAt}
                serverNow={request.serverNow}
                untilLabel={D.reservedUntil}
                endedLabel={D.reservationEnded}
              />
            </div>
          ) : null}
          {(stage === 'reported' || stage === 'attention') && !progress.catalogOpen ? (
            <Notice tone="warning">{D.reviewCatalogClosed(sellerShort)}</Notice>
          ) : null}
          {stage === 'reported' && progress.reviewDueAt && progress.catalogOpen ? (
            <p className="text-muted-foreground text-center text-sm">
              {D.reviewUntil(sellerShort, formatDateTimeEs(progress.reviewDueAt))}
            </p>
          ) : null}
          {stage === 'attention' && progress.catalogOpen ? (
            <Notice tone="warning">
              {progress.attentionReason === 'payment_not_found' ? D.notFound : D.reviewOverdue}
            </Notice>
          ) : null}
          {open && request.assignedCount > 0 ? (
            <Notice tone="info">{D.partial(request.assignedCount, progress.pendingCount)}</Notice>
          ) : null}
          {stage === 'expired' ? (
            <Notice tone="neutral">{D.paidAfterExpiry(sellerShort)}</Notice>
          ) : null}

          {stage === 'expired' || stage === 'cancelled' ? null : <PurchaseHelp />}
        </div>

        <div className="space-y-4">
          <Card className="border-border-glass bg-(--ui-buyer-panel-surface)">
            <CardContent className="space-y-4 pt-6 text-sm">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--ui-buyer-avatar-surface) text-sm font-semibold"
                >
                  {initialsOf(request.sellerName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{request.sellerName}</p>
                  <p className="text-muted-foreground text-xs">{`${D.seller} · ${request.raffleName}`}</p>
                </div>
              </div>

              <div className="border-border-glass border-t pt-3">
                <h2 className="sr-only">{D.tickets}</h2>
                <p className="text-muted-foreground mb-1 text-xs">
                  {numberFormatLegend(request.numberFormat)}
                </p>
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
                            className="font-mono text-base font-semibold tabular-nums underline-offset-2 hover:underline"
                            aria-label={BUYER_COPY.requests.openTicketAria(label)}
                          >
                            {label}
                          </Link>
                        ) : (
                          <span className="font-mono text-base font-semibold tabular-nums">
                            {label}
                          </span>
                        )}
                        {line.status === 'reserved' && stage !== 'attention' ? (
                          <span className="tabular-nums">{formatCOP(request.ticketPrice)}</span>
                        ) : stage === 'confirmed' && linePayments.has(line.id) ? (
                          // Compra confirmada: cada boleta dice cómo quedó su pago.
                          <LinePayment payment={linePayments.get(line.id)!} />
                        ) : (
                          <StatusBadge tone={BUYER_LINE_STATUS_TONES[line.status]}>
                            {D.lineStatus[line.status]}
                          </StatusBadge>
                        )}
                        {refunds.has(line.id) ? (
                          <p
                            className="text-muted-foreground w-full text-xs"
                            data-line-refund={refunds.get(line.id)}
                          >
                            {refunds.get(line.id) === 'refund_pending'
                              ? D.refundPending(sellerShort)
                              : D.refundDone(sellerShort)}
                          </p>
                        ) : null}
                      </li>
                    )
                  })}
                </ul>
                {total > CART_PAGE_SIZE ? (
                  <DataTablePagination
                    total={total}
                    page={page}
                    pageSize={CART_PAGE_SIZE}
                    items="tickets"
                  />
                ) : null}
              </div>

              {open ? (
                <p className="border-border-glass flex items-center justify-between gap-2 border-t pt-3">
                  <span className="font-semibold">
                    {request.assignedCount > 0 ? D.pendingTotal : D.total}
                  </span>
                  <span className="text-xl font-semibold tabular-nums">
                    {formatCOP(progress.pendingValue)}
                  </span>
                </p>
              ) : stage === 'confirmed' && confirmedBalance > 0 ? (
                <p
                  className="border-border-glass flex items-center justify-between gap-2 border-t pt-3"
                  data-confirmed-balance
                >
                  <span className="font-semibold">{D.balance}</span>
                  <span className="text-xl font-semibold tabular-nums">
                    {formatCOP(confirmedBalance)}
                  </span>
                </p>
              ) : null}

              <details className="group">
                <summary className="ui-focus flex min-h-11 cursor-pointer list-none items-center text-sm font-medium underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">
                  {D.info}
                </summary>
                <p className="text-muted-foreground">
                  {`${D.reference} `}
                  <span className="text-foreground font-mono font-medium">{request.reference}</span>
                  {` · ${D.started} ${formatDateTimeEs(request.submittedAt)}`}
                </p>
              </details>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {stage === 'awaiting_payment' ? (
              <Button asChild size="touch" className="w-full">
                <Link href={payHref}>{C.actions.payInstructions}</Link>
              </Button>
            ) : null}

            {/* Por confirmar: al comprador solo le toca esperar. Lo principal es
                volver a sus boletas; escribirle al vendedor no declara nada, y
                reenviar el comprobante sigue en las instrucciones de pago. */}
            {stage === 'reported' ? (
              <Button asChild size="touch" className="w-full">
                <Link href="/comprador/boletas">{C.actions.backToTickets}</Link>
              </Button>
            ) : null}
            {stage === 'reported' && questionUrl ? (
              <Button asChild variant="outline" size="touch" className="w-full gap-2">
                <a href={questionUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsappIcon className="size-4" />
                  {C.actions.contact(sellerShort)}
                </a>
              </Button>
            ) : null}
            {stage === 'reported' ? (
              <Button asChild variant="ghost" size="touch" className="w-full">
                <Link href={payHref}>{C.actions.payInstructions}</Link>
              </Button>
            ) : null}

            {stage === 'attention' && receiptUrl ? (
              <DeclarePaymentLink
                href={receiptUrl}
                target={{ requestId }}
                alreadyDeclared
                label={
                  progress.attentionReason === 'payment_not_found'
                    ? C.actions.resendReceipt
                    : C.actions.contact(sellerShort)
                }
              />
            ) : null}
            {stage === 'attention' ? (
              <Button asChild variant="outline" size="touch" className="w-full">
                <Link href={payHref}>{C.actions.payInstructions}</Link>
              </Button>
            ) : null}

            {stage === 'confirmed' ? (
              <Button asChild size="touch" className="w-full">
                <Link href="/comprador/boletas">{C.actions.viewTickets}</Link>
              </Button>
            ) : null}

            {actions.retry ? <RetryPurchaseButton requestId={requestId} /> : null}
            {stage === 'expired' || stage === 'cancelled' ? (
              <Button asChild variant="outline" size="touch" className="w-full">
                <Link
                  href={
                    request.catalogSlug ? `/catalogo/${request.catalogSlug}` : '/comprador/carritos'
                  }
                >
                  {C.actions.findOthers}
                </Link>
              </Button>
            ) : null}
            {stage === 'expired' && questionUrl ? (
              <Button asChild variant="ghost" size="touch" className="w-full gap-2">
                <a href={questionUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsappIcon className="size-4" />
                  {C.actions.contact(sellerShort)}
                </a>
              </Button>
            ) : null}

            {open && stage !== 'awaiting_payment' && !receiptUrl ? (
              <p className="text-muted-foreground text-sm">{C.checkout.noWhatsapp(sellerShort)}</p>
            ) : null}

            {open && request.assignedCount > 0 ? (
              <Button asChild variant="ghost" size="touch" className="w-full">
                <Link href="/comprador/boletas">{C.actions.viewTickets}</Link>
              </Button>
            ) : null}

            {actions.cancel ? (
              <CancelPurchaseButton requestId={requestId} pendingCount={progress.pendingCount} />
            ) : null}
          </div>
        </div>
      </div>

      {/* Al volver de WhatsApp o del banco, y cuando vence la reserva, la pantalla
          se vuelve a leer una vez: la etapa la da la base, no un reloj propio. */}
      <SyncScope
        entities={['purchase', 'payment', 'ticket']}
        refreshAt={
          open && stage === 'awaiting_payment' ? [Date.parse(request.expiresAt)] : undefined
        }
      />
    </>
  )
}

/** El pago de una boleta confirmada: su estado y, si falta algo, cuánto (BR-Y104). */
function LinePayment({ payment }: { payment: BuyerLinePayment }) {
  const missing = Math.max(payment.salePrice - payment.paidAmount, 0)
  return (
    <span className="flex flex-wrap items-center justify-end gap-2">
      {missing > 0 ? (
        <span className="text-muted-foreground text-xs tabular-nums">
          {D.missing(formatCOP(missing))}
        </span>
      ) : null}
      <PaymentStatusBadge status={payment.status} />
    </span>
  )
}
