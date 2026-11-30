import { CheckIcon, InfoIcon, PhoneIcon } from 'lucide-react'
import Link from 'next/link'

import { EmptyState } from '@/components/data/EmptyState'
import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { listInstallmentReports } from '@/features/buyer-requests/queries'
import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import { getClientDetail } from '@/features/clients/queries'
import { ClientPicker } from '@/features/payments/components/ClientPicker'
import { InstallmentTask } from '@/features/payments/components/InstallmentEditor'
import { EDITOR_COPY } from '@/features/payments/editor/copy'
import { TaskBackButton } from '@/features/payments/editor/TaskBackButton'
import { TaskHeader } from '@/features/payments/editor/TaskLayout'
import { INSTALLMENT_COPY } from '@/features/payments/installment-copy'
import { listClientsWithBalance, listPayableTicketsWithRaffle } from '@/features/payments/queries'
import {
  parsePaymentOrigin,
  paymentNewHref,
  paymentReturnKind,
  paymentReturnTo,
} from '@/features/payments/return-to'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { formatDateTimeEs } from '@/lib/dates'
import { normalizeWhatsappNumber, whatsappUrl } from '@/lib/whatsapp'

const C = INSTALLMENT_COPY

export const metadata = { title: 'Registrar abono' }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function single(value: string | string[] | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return first === '' ? undefined : first
}

/**
 * «Registrar abono» (P02.1 §12, D-277). Tres entradas, un solo editor:
 *
 * - desde una boleta (`?clientId=…&ticketId=…`): solo esa boleta al empezar;
 * - desde el cliente (`?clientId=…`): todas sus boletas con saldo;
 * - desde «Mis pagos» (sin cliente): primero se elige el cliente.
 *
 * La dirección y sus parámetros son los de siempre (D-133, D-135): los enlaces
 * guardados siguen abriendo lo mismo. El cliente y sus boletas los decide RLS.
 */
export default async function NewPaymentPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const clientId = single(params.clientId)
  // De qué boleta viene el vendedor, si es que viene de una (D-133).
  const fromTicketId = single(params.ticketId)
  const from = single(params.from)
  const origin = parsePaymentOrigin(from)
  const pickerHref = paymentNewHref({ from: origin })
  const fallbackHref = paymentReturnTo({
    from,
    fromTicketId,
    payableTicketIds: [],
  }).href
  const back = (
    <TaskBackButton href={fallbackHref} label={C.backTo[paymentReturnKind(fallbackHref)]} />
  )

  if (!clientId) {
    const clients = await listClientsWithBalance()

    return (
      <div>
        <TaskHeader back={back} title={C.title} description={C.chooseDescription} />
        <section className="max-w-[38.75rem]">
          {clients.length === 0 ? (
            <EmptyState
              icon={<CheckIcon className="size-8" aria-hidden />}
              title={C.empty.noClients}
              description={C.empty.noClientsText}
              action={
                <Button asChild variant="outline">
                  <Link href="/seller/tickets?inventoryStatus=available">
                    {C.empty.seeAvailable}
                  </Link>
                </Button>
              }
            />
          ) : (
            <ClientPicker clients={clients} />
          )}
        </section>
      </div>
    )
  }

  // RLS: si el cliente es de otro vendedor, no existe para quien consulta.
  const [client, tickets] = await Promise.all([
    getClientDetail(clientId),
    listPayableTicketsWithRaffle(clientId),
  ])

  if (!client) {
    return (
      <div>
        <TaskHeader back={back} title={C.title} />
        <EmptyState
          title={C.empty.clientNotFound}
          description={C.empty.clientNotFoundText}
          action={
            <Button asChild variant="outline">
              <Link href={pickerHref}>{C.empty.otherClient}</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const payableIds = tickets.map((ticket) => ticket.ticketId)
  const { originTicketId, href: returnTo } = paymentReturnTo({
    from,
    fromTicketId,
    // El id sale de la fila que RLS ya dejó ver, no del parámetro crudo.
    clientId: client.id,
    payableTicketIds: payableIds,
  })
  // Desde una boleta, solo esa al empezar (§12.1); si no, todas las que tienen saldo (§12.2).
  const initialIds = originTicketId ? [originTicketId] : payableIds

  // Un abono que el comprador avisó desde su portal: dinero POR VERIFICAR (§12.4).
  // Se resuelve solo cuando el abono se registra en esa boleta (`0091`).
  const reports = buyerPortalEnabled() ? await listInstallmentReports().catch(() => []) : []
  const report = reports.find((item) =>
    originTicketId ? item.ticketId === originTicketId : payableIds.includes(item.ticketId),
  )

  const whatsapp = normalizeWhatsappNumber(client.phone)
  const contact = (
    <div className="bg-surface-muted space-y-2 rounded-lg p-3 text-sm">
      <p className="flex items-center gap-2">
        <PhoneIcon className="text-muted-foreground size-4" aria-hidden />
        <a href={`tel:${client.phone}`} className="underline underline-offset-2">
          {client.phone}
        </a>
      </p>
      {whatsapp ? (
        <Button asChild variant="outline" className="bg-card h-11 w-full gap-2 sm:w-auto">
          <a
            href={whatsappUrl(whatsapp, '')}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={C.whatsappAria(client.name)}
          >
            <WhatsappIcon className="size-4" />
            {C.whatsapp}
          </a>
        </Button>
      ) : null}
    </div>
  )

  return (
    <InstallmentTask
      clientId={client.id}
      clientName={client.name}
      tickets={tickets}
      initialIds={initialIds}
      originTicketId={originTicketId}
      returnTo={returnTo}
      pickerHref={pickerHref}
      header={
        <TaskHeader
          back={
            <TaskBackButton
              href={returnTo}
              label={C.backTo[paymentReturnKind(returnTo)]}
              leaveTitle={EDITOR_COPY.leave.installment}
            />
          }
          title={C.title}
          description={C.description}
        />
      }
      contact={contact}
      // Sin boletas con saldo se dice, pero dentro de la misma tarea: si se acaba de
      // pagar el último saldo, la confirmación tiene que seguir a la vista.
      empty={
        <EmptyState
          icon={<CheckIcon className="size-8" aria-hidden />}
          title={C.empty.noBalance(client.name)}
          description={C.empty.noBalanceText}
          action={
            <Button asChild variant="outline">
              <Link href={pickerHref}>{C.empty.otherClient}</Link>
            </Button>
          }
        />
      }
      reported={
        report ? (
          <Notice tone="info" density="compact" icon={<InfoIcon />}>
            {C.reported(formatDateTimeEs(report.declaredAt))}
          </Notice>
        ) : null
      }
    />
  )
}
