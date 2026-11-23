'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef } from 'react'

import { Notice } from '@/components/feedback/Notice'
import { RetryButton } from '@/components/feedback/RetryButton'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { syncNowWithServer, useNowSyncedWith } from '@/features/inventory/components/use-now'
import { minutesLeft } from '@/features/inventory/rules'
import type { BuyerRequestState } from '@/lib/constants'

import { BUYER_COPY } from '../copy'
import {
  requestPaymentView,
  whatsappIntentFor,
  type PaymentAccountsResult,
  type RequestPaymentView,
} from '../request-payment'
import { PaymentAccountCard } from './PaymentAccountCard'
import { RequestWhatsappButton } from './RequestWhatsappButton'

const P = BUYER_COPY.payment

/** Lo que hace falta para escribirle al vendedor; `null` si no tiene WhatsApp. */
export type RequestPaymentContact = {
  whatsappNumber: string
  sellerAlias: string | null
  raffleName: string
  count: number
  numbers: string[]
  label: string
} | null

/**
 * «Cómo pagar» en el detalle de una solicitud (D-267, BR-Y31, BR-Y32).
 *
 * Con la solicitud recien guardada y la reserva vigente enseña las cuentas
 * activas del vendedor y un boton de copiar por cuenta; en las demas
 * situaciones dice lo que corresponde —confirmar antes de pagar, revisar sus
 * boletas— sin cuentas ni botones de copiar (`requestPaymentView`).
 *
 * EL VENCIMIENTO SE VE SIN RECARGAR. Usa el MISMO reloj ajustado a la base que
 * la cuenta atras de la reserva (`use-now`, D-257) y la misma regla
 * (`minutesLeft` en 0): cuando la reserva termina con la pantalla abierta, el
 * bloque cambia y pide la pagina una vez, para que el estado y las boletas
 * digan lo mismo que la base. No hay otro temporizador ni otra definicion de
 * vencimiento, y nada de esto alarga la reserva.
 *
 * NO REGISTRA NADA. No hay boton de «Pagado», ni formulario, ni carga de
 * comprobantes: el pago se hace fuera de Rifas y lo confirma el vendedor
 * (BR-Y23). Reintentar vuelve a LEER la pagina; nunca reenvia el carrito.
 */
export function RequestPaymentPanel({
  state,
  expiresAt,
  serverNow,
  catalogOpen,
  assignedCount,
  sellerName,
  reference,
  accounts,
  contact,
}: {
  state: BuyerRequestState
  expiresAt: string
  serverNow: string
  catalogOpen: boolean
  assignedCount: number
  sellerName: string
  reference: string
  accounts: PaymentAccountsResult
  contact: RequestPaymentContact
}) {
  const router = useRouter()
  const headingId = useId()

  // El vencimiento solo se juzga con el reloj YA AJUSTADO a la hora de esta
  // lectura (`useNowSyncedWith` da 0 hasta entonces): hasta ajustarlo manda el
  // estado que dio la base, nunca el reloj del telefono.
  useEffect(() => {
    syncNowWithServer(serverNow)
  }, [serverNow])
  const now = useNowSyncedWith(serverNow)
  const reservationOver = now !== 0 && minutesLeft(Date.parse(expiresAt), now) === 0

  const view = requestPaymentView({
    state,
    reservationOver,
    catalogOpen,
    assignedCount,
    accounts,
  })

  // La reserva termino con la pantalla abierta: UNA lectura por cada vez que
  // pasa a vencida, para que la insignia y las boletas lo digan tambien —no una
  // por tic ni por pintado—. Si la base todavia no lo ve —unos cientos de
  // milisegundos de diferencia—, la respuesta ajusta el reloj, el bloque vuelve
  // a vigente y el siguiente tic lo intenta otra vez.
  const live = state === 'new' || state === 'partial'
  const refreshedRef = useRef(false)
  useEffect(() => {
    if (!live || !reservationOver) {
      refreshedRef.current = false
      return
    }
    if (refreshedRef.current) return
    refreshedRef.current = true
    router.refresh()
  }, [live, reservationOver, router])

  return (
    <Card
      role="region"
      aria-labelledby={headingId}
      className="border-border-glass bg-surface-glass-subtle gap-4"
      data-payment-view={view.kind}
    >
      <CardHeader className="px-4 sm:px-6">
        <CardTitle>
          <h2 id={headingId} className="text-base font-semibold">
            {titleFor(view)}
          </h2>
        </CardTitle>
        <p className="text-muted-foreground text-sm break-words">
          {`${P.sellerLabel}: ${sellerName} · ${P.referenceLabel}: `}
          <span className="text-foreground font-mono font-medium">{reference}</span>
        </p>
      </CardHeader>

      <CardContent className="space-y-4 px-4 text-sm sm:px-6">
        <ViewBody view={view} sellerName={sellerName} />

        <div className="space-y-2">
          {view.kind === 'pay' ? <p>{P.sellerConfirms(sellerName)}</p> : null}
          {contact ? (
            <>
              {view.kind === 'pay' ? (
                <p className="text-muted-foreground">{P.receiptHint}</p>
              ) : null}
              <RequestWhatsappButton
                whatsappNumber={contact.whatsappNumber}
                sellerName={sellerName}
                sellerAlias={contact.sellerAlias}
                reference={reference}
                raffleName={contact.raffleName}
                count={contact.count}
                numbers={contact.numbers}
                label={contact.label}
                intent={whatsappIntentFor(view)}
                className="w-full sm:h-11 sm:w-auto"
              />
            </>
          ) : (
            <p className="text-muted-foreground">{P.noWhatsapp(sellerName)}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function titleFor(view: RequestPaymentView): string {
  switch (view.kind) {
    case 'pay':
    case 'no-accounts':
    case 'accounts-error':
      return P.title
    case 'expired':
    case 'closed':
      return P.confirmTitle
    case 'partial':
      return P.partialTitle
    case 'done':
      return P.doneTitle
  }
}

function TicketsLink() {
  return (
    <Button asChild variant="outline" size="touch" className="w-full sm:h-11 sm:w-auto">
      <Link href="/comprador/boletas">{P.viewTickets}</Link>
    </Button>
  )
}

function ViewBody({ view, sellerName }: { view: RequestPaymentView; sellerName: string }) {
  const router = useRouter()

  switch (view.kind) {
    case 'pay':
      return (
        <>
          <p>{P.intro}</p>
          <ul aria-label={P.accountsLabel(sellerName)} className="grid gap-3 md:grid-cols-2">
            {view.accounts.map((account) => (
              <li key={account.sortOrder}>
                <PaymentAccountCard account={account} />
              </li>
            ))}
          </ul>
        </>
      )
    case 'no-accounts':
      return <Notice tone="info">{P.noAccounts(sellerName)}</Notice>
    case 'accounts-error':
      return (
        <Notice
          tone="warning"
          action={
            <RetryButton retry={() => router.refresh()} className="w-full sm:h-11 sm:w-auto" />
          }
        >
          {P.accountsError(sellerName)}
        </Notice>
      )
    case 'expired':
      return (
        <>
          <Notice tone="warning">
            <strong className="font-semibold">{P.expired(sellerName)}</strong> {P.expiredWhy}
          </Notice>
          {view.assigned > 0 ? (
            <>
              <p>{P.expiredAssigned(view.assigned)}</p>
              <TicketsLink />
            </>
          ) : null}
        </>
      )
    case 'closed':
      return <Notice tone="warning">{P.closed(sellerName)}</Notice>
    case 'partial':
      return (
        <>
          <p>{P.partial(sellerName)}</p>
          <TicketsLink />
        </>
      )
    case 'done':
      return view.assigned > 0 ? (
        <>
          <p>{P.done(sellerName)}</p>
          <TicketsLink />
        </>
      ) : (
        <p>{P.doneReturned(sellerName)}</p>
      )
  }
}
