import { ChevronRightIcon, InfoIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { Notice } from '@/components/feedback/Notice'
import { CheckoutColumns, CheckoutLayout } from '@/features/buyers/checkout/CheckoutLayout'
import { CHECKOUT_LINK_CLASSES } from '@/features/buyers/checkout/CheckoutSelection'
import { CheckoutSummary } from '@/features/buyers/checkout/CheckoutSummary'
import { BUYER_COPY } from '@/features/buyers/copy'
import { loadPayableAccounts, PayableAccounts } from '@/features/buyers/components/PayableAccounts'
import {
  CancelPurchaseButton,
  DeclarePaymentLink,
} from '@/features/buyers/components/PurchaseControls'
import { ReservationCountdown } from '@/features/buyers/components/ReservationCountdown'
import { getPurchaseProgress } from '@/features/buyers/purchase-queries'
import { isPurchaseOpen } from '@/features/buyers/purchase-status'
import { getBuyerRequest, requestNumbersPreview } from '@/features/buyers/queries'
import { getBuyerProfile } from '@/features/buyers/session'
import { SyncScope } from '@/features/realtime/components/SyncScope'
import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import { shortSellerName } from '@/features/catalog/whatsapp'
import { formatDateTimeEs } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { ticketLabel } from '@/lib/tickets'
import { whatsappUrl } from '@/lib/whatsapp'

const P = BUYER_COPY.purchase
const C = P.checkout
const K = BUYER_COPY.checkout

export const metadata = { title: 'Realiza tu pago' }

const UUID = /^[0-9a-f-]{36}$/i

type Props = {
  params: Promise<{ requestId: string }>
  searchParams: Promise<{ enviada?: string; carrito?: string; quedan?: string }>
}

/**
 * Paso 3 · Pago: «Realiza tu pago» (D-272, BR-Y53, BR-Y54; en el Checkout
 * Layout desde D-279). Cuánto es, a dónde se transfiere y cómo se le avisa al
 * vendedor, con los dos primeros pasos satisfechos y la misma composición que
 * Selección y Tu cuenta. El pago ocurre por fuera de Rifas: aquí solo se
 * enseñan las cuentas del vendedor de ESTA compra y se abre WhatsApp con el
 * mensaje escrito.
 *
 * Solo existe mientras la compra espera un pago o su confirmación: cerrada o
 * confirmada, vuelve a la compra, que dice lo que pasó. El plazo de la reserva
 * es el guardado en la compra: volver aquí no lo reinicia. `?enviada=1` solo
 * pinta el aviso de recién iniciada; las cuentas no dependen de él.
 */
export default async function BuyerPurchasePaymentPage({ params, searchParams }: Props) {
  const [{ requestId }, query] = await Promise.all([params, searchParams])
  if (!UUID.test(requestId)) notFound()

  const [request, progress, profile] = await Promise.all([
    getBuyerRequest(requestId),
    getPurchaseProgress(requestId),
    getBuyerProfile(),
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
  const awaiting = progress.stage === 'awaiting_payment'
  const hasAccounts = accounts.status === 'loaded' && accounts.accounts.length > 0
  // Sin cuentas, «Transfiere a una de las cuentas de…» contradice el aviso de
  // abajo (I-240 (4), P04). Si la lectura falló, el vendedor puede tenerlas.
  const noAccounts = accounts.status === 'loaded' && !hasAccounts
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

  const action = (
    <>
      {awaiting ? (
        <div className="bg-status-warning-surface text-status-warning-text border-status-warning-border rounded-lg border px-[13px] py-[11px]">
          <ReservationCountdown
            expiresAt={request.expiresAt}
            serverNow={request.serverNow}
            untilLabel={P.detail.reservedUntil}
            endedLabel={P.detail.reservationEnded}
          />
        </div>
      ) : progress.reviewDueAt && progress.stage === 'reported' && progress.catalogOpen ? (
        <p className="text-muted-foreground text-[0.8125rem]">
          {P.detail.reviewUntil(sellerShort, formatDateTimeEs(progress.reviewDueAt))}
        </p>
      ) : null}

      {declared ? <Notice tone="info">{C.declared(sellerShort)}</Notice> : null}

      {receiptUrl && (hasAccounts || declared) ? (
        <>
          <DeclarePaymentLink
            href={receiptUrl}
            target={{ requestId }}
            alreadyDeclared={declared}
            afterDeclareHref={`/comprador/solicitudes/${requestId}`}
            className="h-11 font-semibold sm:h-11"
          />
          {/* Para quien ya transfirió (D-279): qué hace este botón y qué no. */}
          <p className="text-muted-foreground text-[0.8125rem] leading-normal">
            {declared ? C.receiptNote : `${C.paidHint} ${C.receiptNote}`}
          </p>
        </>
      ) : null}

      <div className="flex flex-wrap gap-x-1.5">
        {questionUrl ? (
          <a
            href={questionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={CHECKOUT_LINK_CLASSES}
          >
            <WhatsappIcon className="size-4" />
            {C.question}
          </a>
        ) : (
          <p className="text-muted-foreground text-sm">{C.noWhatsapp(sellerShort)}</p>
        )}
        <Link href="/comprador/boletas" className={CHECKOUT_LINK_CLASSES}>
          {C.later}
        </Link>
        {awaiting && !declared ? (
          <CancelPurchaseButton
            requestId={requestId}
            pendingCount={progress.pendingCount}
            className={`${CHECKOUT_LINK_CLASSES} w-auto bg-transparent hover:bg-transparent`}
          />
        ) : null}
      </div>
    </>
  )

  const details = (
    <details className="group text-muted-foreground mt-2.5 border-t pt-2.5 text-xs">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold [&::-webkit-details-marker]:hidden">
        <ChevronRightIcon
          className="size-4 transition-transform group-open:rotate-90"
          aria-hidden
        />
        {C.ticketsToggle}
      </summary>
      <ul className="divide-y text-sm">
        {numbers.map((label) => (
          <li key={label} className="text-foreground flex items-center justify-between gap-2 py-2">
            <span className="font-mono font-semibold tabular-nums">{label}</span>
            <span className="tabular-nums">{formatCOP(request.ticketPrice)}</span>
          </li>
        ))}
      </ul>
      {more > 0 ? <p className="pt-1">{C.moreTickets(more)}</p> : null}
      <p className="pt-2">
        {`${P.detail.reference} `}
        <span className="text-foreground font-mono font-medium">{request.reference}</span>
      </p>
    </details>
  )

  return (
    <>
      <CheckoutLayout
        back={{ href: `/comprador/solicitudes/${requestId}`, label: K.back.purchase }}
        step={3}
        accountDone
        title={C.title}
        subtitle={noAccounts ? undefined : C.description(sellerShort)}
        banner={
          justStarted && remaining > 0 && remainingCart ? (
            <Notice tone="info">
              {BUYER_COPY.submitted.remaining(remaining)}{' '}
              <Link
                href={`/comprador/carritos/${remainingCart}`}
                className="font-medium underline underline-offset-2"
              >
                {BUYER_COPY.submitted.sendNext}
              </Link>
            </Notice>
          ) : undefined
        }
      >
        <CheckoutColumns
          main={
            <div className="space-y-3">
              {awaiting && !declared ? (
                <Notice tone="info" icon={<InfoIcon />}>
                  {justStarted ? C.justStarted : K.payment.reserved}
                </Notice>
              ) : null}
              <PayableAccounts
                result={accounts}
                sellerName={sellerShort}
                catalogOpen={progress.catalogOpen}
                variant="checkout"
              />
              <Notice tone="info" icon={<InfoIcon />}>
                {C.notice(sellerShort)}
              </Notice>
            </div>
          }
          aside={
            <CheckoutSummary
              count={progress.pendingCount}
              total={progress.pendingValue}
              buyerName={profile?.fullName ?? null}
              action={action}
              details={details}
            />
          }
        />
      </CheckoutLayout>

      <SyncScope
        entities={['purchase']}
        refreshAt={awaiting ? [Date.parse(request.expiresAt)] : undefined}
      />
    </>
  )
}
