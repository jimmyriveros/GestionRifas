import { ArrowLeftIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BUYER_COPY } from '@/features/buyers/copy'
import { loadPayableAccounts, PayableAccounts } from '@/features/buyers/components/PayableAccounts'
import { DeclarePaymentLink } from '@/features/buyers/components/PurchaseControls'
import { getInstallmentReport } from '@/features/buyers/purchase-queries'
import { getBuyerTicket } from '@/features/buyers/queries'
import { SyncScope } from '@/features/realtime/components/SyncScope'
import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import { shortSellerName } from '@/features/catalog/whatsapp'
import { ticketNumbersLabel } from '@/features/tickets/components/TicketNumbers'
import { formatCOP } from '@/lib/money'
import { whatsappUrl } from '@/lib/whatsapp'

const P = BUYER_COPY.purchase
const C = P.installment

export const metadata = { title: 'Realizar un abono' }

const UUID = /^[0-9a-f-]{36}$/i

/**
 * «Realizar un abono» de una boleta ya confirmada (D-272, BR-Y54, BR-Y55): el
 * saldo de hoy, las cuentas del vendedor de ESA boleta y el comprobante por
 * WhatsApp. No crea otra compra ni otro carrito, y no cambia el saldo: el abono
 * lo registra el vendedor cuando recibe el dinero.
 */
export default async function BuyerTicketInstallmentPage({
  params,
}: {
  params: Promise<{ purchaseId: string }>
}) {
  const { purchaseId } = await params
  if (!UUID.test(purchaseId)) notFound()

  const ticket = await getBuyerTicket(purchaseId)
  if (!ticket) notFound()
  const pending = ticket.pendingAmount ?? 0
  // Pagada, o ya no es suya: no hay abono que hacer. La boleta lo explica.
  if (!ticket.isCurrent || pending <= 0) redirect(`/comprador/boletas/${purchaseId}`)

  const [accounts, declaredAt] = await Promise.all([
    loadPayableAccounts({ purchaseId }),
    getInstallmentReport(purchaseId),
  ])

  const label = ticketNumbersLabel(ticket)
  const sellerShort = shortSellerName(ticket.sellerName, ticket.sellerAlias)
  const declared = declaredAt !== null
  const hasAccounts = accounts.status === 'loaded' && accounts.accounts.length > 0
  const noAccounts = accounts.status === 'loaded' && !hasAccounts
  const receiptUrl = ticket.sellerWhatsapp
    ? whatsappUrl(
        ticket.sellerWhatsapp,
        P.whatsapp.installment({
          sellerShortName: sellerShort,
          raffleName: ticket.raffleName,
          ticket: label,
          pending: formatCOP(pending),
        }),
      )
    : null
  const questionUrl = ticket.sellerWhatsapp
    ? whatsappUrl(
        ticket.sellerWhatsapp,
        BUYER_COPY.tickets.contactMessage(sellerShort, label, ticket.raffleName),
      )
    : null

  return (
    <>
      <Button asChild variant="ghost" size="touch" className="gap-1.5 px-2">
        <Link href={`/comprador/boletas/${purchaseId}`}>
          <ArrowLeftIcon className="size-4" aria-hidden />
          {C.back}
        </Link>
      </Button>

      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{C.title}</h1>
        {/* Sin cuentas, la frase contradice el aviso de abajo (I-240 (4), P04). */}
        {noAccounts ? null : (
          <p className="text-muted-foreground text-sm">{C.description(sellerShort)}</p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] md:grid-rows-[auto_1fr] md:items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <Card className="border-border-glass order-1 bg-(--ui-buyer-panel-surface) md:col-start-2 md:row-start-1">
          <CardContent className="space-y-2 pt-6 text-sm">
            <p className="text-muted-foreground text-xs">{C.balanceLabel}</p>
            <p className="text-3xl font-semibold tabular-nums">{formatCOP(pending)}</p>
            <p className="text-muted-foreground">
              <span className="text-foreground font-mono font-semibold tabular-nums">{label}</span>
              {` · ${ticket.raffleName} · ${ticket.sellerName}`}
            </p>
          </CardContent>
        </Card>

        <div className="order-3 space-y-2 md:col-start-2 md:row-start-2">
          {declared ? <Notice tone="info">{C.declared(sellerShort)}</Notice> : null}
          {receiptUrl && (hasAccounts || declared) ? (
            <>
              {declared ? null : (
                <div>
                  <h2 className="text-base font-semibold">{P.checkout.paidTitle}</h2>
                  <p className="text-muted-foreground text-sm">{P.checkout.paidHint}</p>
                </div>
              )}
              <DeclarePaymentLink
                href={receiptUrl}
                target={{ purchaseId }}
                alreadyDeclared={declared}
              />
              <p className="text-muted-foreground text-xs">{P.checkout.receiptNote}</p>
            </>
          ) : null}
          {questionUrl ? (
            <Button asChild variant="ghost" size="touch" className="w-full gap-2">
              <a href={questionUrl} target="_blank" rel="noopener noreferrer">
                <WhatsappIcon className="size-4" />
                {P.checkout.question}
              </a>
            </Button>
          ) : (
            <p className="text-muted-foreground text-sm">{P.checkout.noWhatsapp(sellerShort)}</p>
          )}
        </div>

        <div className="order-2 space-y-4 md:col-start-1 md:row-span-2 md:row-start-1">
          <PayableAccounts result={accounts} sellerName={sellerShort} catalogOpen />
          <Notice tone="neutral">{P.checkout.notice(sellerShort)}</Notice>
        </div>
      </div>

      <SyncScope entities={['payment', 'purchase', 'ticket']} />
    </>
  )
}
