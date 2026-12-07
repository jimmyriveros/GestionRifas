import { ArrowLeftIcon, MessageCircleIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Notice } from '@/components/feedback/Notice'
import { PaymentProgressBar } from '@/components/data/PaymentProgressBar'
import { PaymentStatusBadge, StatusBadge } from '@/components/data/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BUYER_COPY } from '@/features/buyers/copy'
import {
  getBuyerTicket,
  listBuyerTicketMatches,
  listBuyerTicketPayments,
} from '@/features/buyers/queries'
import { getInstallmentReport } from '@/features/buyers/purchase-queries'
import { shortSellerName } from '@/features/catalog/whatsapp'
import { LOTTERY_LABELS, type LotteryCode } from '@/features/lottery/constants'
import { TicketNumbersCard } from '@/features/tickets/components/TicketDetailParts'
import { ticketNumbersLabel } from '@/features/tickets/components/TicketNumbers'
import { PAYMENT_METHOD_LABELS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { formatDateEs } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { whatsappUrl } from '@/lib/whatsapp'

const C = BUYER_COPY.tickets
const T = BUYER_COPY.purchase.ticket

export const metadata = { title: 'Detalle boleta' }

const UUID = /^[0-9a-f-]{36}$/i

/**
 * El detalle de una boleta del comprador (BR-Y26..BR-Y28). Vigente: lo abonado,
 * el saldo, sus abonos —sin notas del vendedor— y sus coincidencias, con los
 * textos de siempre: una coincidencia no es un premio confirmado (BR-L15). Ya no
 * suya: lo que tenia y por que dejo de serlo, nada de la venta posterior.
 */
export default async function BuyerTicketDetailPage({
  params,
}: {
  params: Promise<{ purchaseId: string }>
}) {
  const { purchaseId } = await params
  if (!UUID.test(purchaseId)) notFound()

  const ticket = await getBuyerTicket(purchaseId)
  if (!ticket) notFound()

  const [payments, matches, installmentDeclaredAt] = ticket.isCurrent
    ? await Promise.all([
        listBuyerTicketPayments(purchaseId),
        listBuyerTicketMatches(purchaseId),
        getInstallmentReport(purchaseId),
      ])
    : [[], [], null]
  const pending = ticket.pendingAmount ?? 0

  const label = ticketNumbersLabel(ticket)
  const ratio = ticket.salePrice > 0 ? (ticket.paidAmount / ticket.salePrice) * 100 : 0
  // Desde tablet, el estado del pago va en una columna lateral, como en el prototipo (D-272).
  const hasPaymentCard = Boolean(ticket.isCurrent && ticket.paymentStatus)
  const sellerShort = shortSellerName(ticket.sellerName, ticket.sellerAlias)
  const contactMessage = C.contactMessage(sellerShort, label, ticket.raffleName)

  return (
    <>
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="touch" className="gap-1.5 px-2">
          <Link href="/comprador/boletas">
            <ArrowLeftIcon className="size-4" aria-hidden />
            {BUYER_COPY.nav.tickets}
          </Link>
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">{C.detailTitle}</h1>
        {ticket.isCurrent && ticket.paymentStatus ? (
          <PaymentStatusBadge status={ticket.paymentStatus} />
        ) : (
          <StatusBadge tone="neutral">{C.ended}</StatusBadge>
        )}
      </div>

      {!ticket.isCurrent ? (
        <Notice tone="neutral">{C.endedReason[ticket.endReason ?? ''] ?? C.ended}</Notice>
      ) : null}

      <div
        className={cn(
          'grid gap-4',
          hasPaymentCard &&
            'md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] md:grid-rows-[auto_1fr] md:items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]',
        )}
      >
        <div
          className={cn(
            'grid gap-4',
            hasPaymentCard ? 'md:col-start-1 md:row-start-1 lg:grid-cols-2' : 'md:grid-cols-2',
          )}
        >
          <TicketNumbersCard
            dailyNumber={ticket.dailyNumber}
            weeklyNumber={ticket.weeklyNumber}
            numberFormat={ticket.numberFormat}
          />

          <Card className="border-border-glass bg-(--ui-buyer-panel-surface)">
            <CardHeader>
              <CardTitle>
                <h2 className="text-base font-semibold">{ticket.raffleName}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <span className="text-muted-foreground">{`${C.seller}: `}</span>
                {`${ticket.sellerName} · ${ticket.organizationName}`}
              </p>
              <p>
                <span className="text-muted-foreground">{`${C.saleDate}: `}</span>
                {formatDateEs(ticket.saleDate)}
              </p>
              {ticket.requestReference ? (
                <p>
                  <span className="text-muted-foreground">{`${BUYER_COPY.purchase.detail.reference}: `}</span>
                  <Link
                    href={`/comprador/solicitudes/${ticket.requestId}`}
                    className="underline underline-offset-2"
                  >
                    {ticket.requestReference}
                  </Link>
                </p>
              ) : null}
              {ticket.sellerWhatsapp ? (
                <Button asChild size="touch" variant="outline" className="mt-2 gap-2">
                  <a
                    href={whatsappUrl(ticket.sellerWhatsapp, contactMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircleIcon className="size-4" aria-hidden />
                    {C.contact}
                  </a>
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </div>

        {ticket.isCurrent && ticket.paymentStatus ? (
          <Card className="border-border-glass bg-(--ui-buyer-panel-surface) md:col-start-2 md:row-span-2 md:row-start-1">
            <CardHeader>
              <CardTitle>
                <h2 className="text-base font-semibold">{T.paymentState}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {/* D-272, BR-Y57: cada estado dice solo lo suyo. Pagada, su valor; con
                saldo, cuánto falta —y la barra solo si ya hay algo abonado—. */}
              {ticket.paymentStatus === 'paid' ? (
                <div>
                  <p className="text-muted-foreground text-xs">{T.value}</p>
                  <p className="text-2xl font-semibold tabular-nums">
                    {formatCOP(ticket.salePrice)}
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <p className="text-muted-foreground text-xs">{T.toPay}</p>
                    <p className="text-3xl font-semibold tabular-nums">{formatCOP(pending)}</p>
                  </div>
                  {ticket.paymentStatus === 'partial' ? (
                    <>
                      <PaymentProgressBar
                        percentage={ratio}
                        status={ticket.paymentStatus}
                        label={T.progressLabel(Math.round(ratio))}
                      />
                      <p className="text-muted-foreground flex flex-wrap justify-between gap-2 tabular-nums">
                        <span>{`${T.paid}: ${formatCOP(ticket.paidAmount)}`}</span>
                        <span>{`${T.value}: ${formatCOP(ticket.salePrice)}`}</span>
                      </p>
                    </>
                  ) : (
                    <p className="text-muted-foreground tabular-nums">{`${T.value}: ${formatCOP(ticket.salePrice)}`}</p>
                  )}
                  {installmentDeclaredAt ? (
                    <Notice tone="info" density="compact">
                      {BUYER_COPY.purchase.installment.declared(sellerShort)}
                    </Notice>
                  ) : null}
                  <Button asChild size="touch" className="w-full">
                    <Link href={`/comprador/boletas/${purchaseId}/abono`}>
                      {BUYER_COPY.purchase.installment.action}
                    </Link>
                  </Button>
                </>
              )}

              <h3 className="pt-2 text-sm font-semibold">{C.payments}</h3>
              {payments.length === 0 ? (
                <p className="text-muted-foreground">{C.paymentsEmpty}</p>
              ) : (
                <ul className="divide-border-glass divide-y">
                  {payments.map((payment, index) => (
                    <li
                      key={index}
                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                    >
                      <span>
                        {formatDateEs(payment.paymentDate)}
                        <span className="text-muted-foreground">{` · ${PAYMENT_METHOD_LABELS[payment.method]}`}</span>
                      </span>
                      <span className="font-medium tabular-nums">
                        {payment.isVoided ? (
                          <StatusBadge tone="neutral">{C.voided}</StatusBadge>
                        ) : payment.amount === 0 ? (
                          <span className="text-muted-foreground">{C.correctedToZero}</span>
                        ) : (
                          formatCOP(payment.amount)
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ) : null}

        {ticket.isCurrent ? (
          <Card
            className={cn(
              'border-border-glass bg-(--ui-buyer-panel-surface)',
              hasPaymentCard && 'md:col-start-1 md:row-start-2',
            )}
          >
            <CardHeader>
              <CardTitle>
                <h2 className="text-base font-semibold">{C.matches}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {matches.length === 0 ? (
                <p className="text-muted-foreground">{C.matchesEmpty}</p>
              ) : (
                <>
                  <ul className="space-y-2">
                    {matches.map((match, index) => (
                      <li key={index} className="border-border-glass rounded-lg border p-3">
                        <p className="font-medium">
                          {`${LOTTERY_LABELS[match.lotteryCode as LotteryCode] ?? match.lotteryCode}, sorteo ${match.drawNumber}: ${match.winningNumber ?? '—'}`}
                        </p>
                        <p className="text-muted-foreground">
                          {`${formatDateEs(match.referenceDate)} · Tu boleta coincide con este resultado (${match.matchedNumber}).`}
                        </p>
                        {match.prizeTitle ? <p>{`${C.matchPrize}: ${match.prizeTitle}`}</p> : null}
                        {match.inConflict ? (
                          <p className="text-status-warning-text">{C.matchConflict}</p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <Notice tone="info" density="compact">
                    {C.matchNote}
                  </Notice>
                </>
              )}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </>
  )
}
