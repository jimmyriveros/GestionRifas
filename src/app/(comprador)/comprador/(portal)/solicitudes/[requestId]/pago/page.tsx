import { ArrowLeftIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BUYER_COPY } from '@/features/buyers/copy'
import { loadPayableAccounts, PayableAccounts } from '@/features/buyers/components/PayableAccounts'
import { DeclarePaymentLink } from '@/features/buyers/components/PurchaseControls'
import { ReservationCountdown } from '@/features/buyers/components/ReservationCountdown'
import { getPurchaseProgress } from '@/features/buyers/purchase-queries'
import { isPurchaseOpen } from '@/features/buyers/purchase-status'
import { getBuyerRequest, requestNumbersPreview } from '@/features/buyers/queries'
import { CatalogRefreshOnFocus } from '@/features/catalog/components/CatalogRefreshOnFocus'
import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import { shortSellerName } from '@/features/catalog/whatsapp'
import { formatDateTimeEs } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { ticketLabel } from '@/lib/tickets'
import { whatsappUrl } from '@/lib/whatsapp'

const P = BUYER_COPY.purchase
const C = P.checkout

export const metadata = { title: 'Realiza tu pago' }

const UUID = /^[0-9a-f-]{36}$/i

type Props = {
  params: Promise<{ requestId: string }>
  searchParams: Promise<{ enviada?: string; carrito?: string; quedan?: string }>
}

/**
 * «Realiza tu pago» (D-272, BR-Y53, BR-Y54): cuánto es, a dónde se transfiere y
 * cómo se le avisa al vendedor. El pago ocurre por fuera de Rifas; aquí solo se
 * enseñan las cuentas del vendedor de ESTA compra y se abre WhatsApp con el
 * mensaje escrito.
 *
 * Solo existe mientras la compra espera un pago o su confirmación: cerrada o
 * confirmada, vuelve a la compra, que dice lo que pasó. `?enviada=1` solo pinta
 * el aviso de recién iniciada; las cuentas no dependen de él.
 */
export default async function BuyerPurchasePaymentPage({ params, searchParams }: Props) {
  const [{ requestId }, query] = await Promise.all([params, searchParams])
  if (!UUID.test(requestId)) notFound()

  const [request, progress] = await Promise.all([
    getBuyerRequest(requestId),
    getPurchaseProgress(requestId),
  ])
  if (!request || !progress) notFound()
  if (!isPurchaseOpen(progress.stage)) redirect(`/comprador/solicitudes/${requestId}`)

  const [accounts, preview] = await Promise.all([
    loadPayableAccounts({ requestId }),
    requestNumbersPreview(requestId),
  ])

  const groups = request.numberFormat.groups.length
  const sellerShort = shortSellerName(request.sellerName, request.sellerAlias)
  const numbers = preview.numbers.map((n) => ticketLabel(n, groups))
  const more = Math.max(0, request.lineCount - numbers.length)
  const declared = progress.paymentDeclaredAt !== null
  const hasAccounts = accounts.status === 'loaded' && accounts.accounts.length > 0
  const justStarted = query.enviada === '1'
  const remaining = Number.parseInt(query.quedan ?? '0', 10) || 0
  const remainingCart = query.carrito && UUID.test(query.carrito) ? query.carrito : null

  const receiptUrl = request.sellerWhatsapp
    ? whatsappUrl(
        request.sellerWhatsapp,
        P.whatsapp.receipt({
          sellerShortName: sellerShort,
          raffleName: request.raffleName,
          numbers,
          more,
          value: formatCOP(progress.pendingValue),
          reference: request.reference,
        }),
      )
    : null
  const questionUrl = request.sellerWhatsapp
    ? whatsappUrl(
        request.sellerWhatsapp,
        P.whatsapp.question({
          sellerShortName: sellerShort,
          raffleName: request.raffleName,
          reference: request.reference,
        }),
      )
    : null

  return (
    <>
      <Button asChild variant="ghost" size="touch" className="gap-1.5 px-2">
        <Link href={`/comprador/solicitudes/${requestId}`}>
          <ArrowLeftIcon className="size-4" aria-hidden />
          {P.actions.backToPurchase}
        </Link>
      </Button>

      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{C.title}</h1>
        <p className="text-muted-foreground text-sm">{C.description(sellerShort)}</p>
      </div>

      {justStarted ? (
        <Notice tone="success">
          {C.justStarted}
          {remaining > 0 && remainingCart ? (
            <>
              {' '}
              {BUYER_COPY.submitted.remaining(remaining)}{' '}
              <Link
                href={`/comprador/carritos/${remainingCart}`}
                className="font-medium underline underline-offset-2"
              >
                {BUYER_COPY.submitted.sendNext}
              </Link>
            </>
          ) : null}
        </Notice>
      ) : null}

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] md:grid-rows-[auto_1fr] md:items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <Card className="border-border-glass bg-surface-glass-subtle order-1 md:col-start-2 md:row-start-1">
          <CardContent className="space-y-3 pt-6 text-sm">
            <p className="text-muted-foreground text-xs">{C.totalLabel}</p>
            <p className="text-3xl font-semibold tabular-nums">
              {formatCOP(progress.pendingValue)}
            </p>
            <p className="text-muted-foreground">
              {C.summary(progress.pendingCount, request.sellerName)}
            </p>
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center font-medium underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">
                {C.ticketsToggle}
              </summary>
              <ul className="divide-border-glass divide-y">
                {numbers.map((label) => (
                  <li key={label} className="flex items-center justify-between gap-2 py-2">
                    <span className="font-mono font-semibold tabular-nums">{label}</span>
                    <span className="tabular-nums">{formatCOP(request.ticketPrice)}</span>
                  </li>
                ))}
              </ul>
              {more > 0 ? (
                <p className="text-muted-foreground pt-1">{C.moreTickets(more)}</p>
              ) : null}
            </details>
            <p className="text-muted-foreground">
              {`${P.detail.reference} `}
              <span className="text-foreground font-mono font-medium">{request.reference}</span>
            </p>
            {progress.stage === 'awaiting_payment' ? (
              <ReservationCountdown
                expiresAt={request.expiresAt}
                serverNow={request.serverNow}
                untilLabel={P.detail.reservedUntil}
                endedLabel={P.detail.reservationEnded}
              />
            ) : progress.reviewDueAt && progress.stage === 'reported' && progress.catalogOpen ? (
              <p className="text-muted-foreground">
                {P.detail.reviewUntil(sellerShort, formatDateTimeEs(progress.reviewDueAt))}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <div className="order-3 space-y-2 md:col-start-2 md:row-start-2">
          {declared ? <Notice tone="info">{C.declared(sellerShort)}</Notice> : null}

          {receiptUrl && (hasAccounts || declared) ? (
            <>
              {declared ? null : (
                <div>
                  <h2 className="text-base font-semibold">{C.paidTitle}</h2>
                  <p className="text-muted-foreground text-sm">{C.paidHint}</p>
                </div>
              )}
              <DeclarePaymentLink
                href={receiptUrl}
                target={{ requestId }}
                alreadyDeclared={declared}
                afterDeclareHref={`/comprador/solicitudes/${requestId}`}
              />
              <p className="text-muted-foreground text-xs">{C.receiptNote}</p>
            </>
          ) : null}

          {questionUrl ? (
            <Button asChild variant="ghost" size="touch" className="w-full gap-2">
              <a href={questionUrl} target="_blank" rel="noopener noreferrer">
                <WhatsappIcon className="size-4" />
                {C.question}
              </a>
            </Button>
          ) : (
            <p className="text-muted-foreground text-sm">{C.noWhatsapp(sellerShort)}</p>
          )}
          <Button asChild variant="ghost" size="touch" className="w-full">
            <Link href="/comprador/boletas">{C.later}</Link>
          </Button>
        </div>

        <div className="order-2 space-y-4 md:col-start-1 md:row-span-2 md:row-start-1">
          <PayableAccounts
            result={accounts}
            sellerName={sellerShort}
            catalogOpen={progress.catalogOpen}
          />
          <Notice tone="neutral">{C.notice(sellerShort)}</Notice>
        </div>
      </div>

      <CatalogRefreshOnFocus
        refreshAt={
          progress.stage === 'awaiting_payment' ? [Date.parse(request.expiresAt)] : undefined
        }
      />
    </>
  )
}
