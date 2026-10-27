import { PlusIcon, TicketIcon } from 'lucide-react'
import Link from 'next/link'

import { DataTablePagination } from '@/components/data/DataTablePagination'
import { EmptyState } from '@/components/data/EmptyState'
import { PageHeader } from '@/components/data/PageHeader'
import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { SELLER_REQUEST_COPY } from '@/features/buyer-requests/copy'
import { countOpenSellerRequests } from '@/features/buyer-requests/queries'
import { CLIENT_FILTER_OPTIONS_LIMIT, listClientOptions } from '@/features/clients/queries'
import { INVENTORY_COPY } from '@/features/inventory/copy'
import { getSellerInventorySummary } from '@/features/inventory/queries'
import { listRaffleOptions } from '@/features/raffles/queries'
import { ticketSearchEmptyDescription } from '@/features/search/hints'
import { TicketFilters } from '@/features/tickets/components/TicketFilters'
import { TicketsList } from '@/features/tickets/components/TicketsList'
import { listTickets, TICKET_SORT_COLUMNS } from '@/features/tickets/queries'
import { inventoryStatusSchema, paymentStatusSchema } from '@/features/tickets/schemas'
import { TicketListSlot } from '@/features/tickets/selection/components/SelectedTicketsView'
import { TicketSelectionModeButton } from '@/features/tickets/selection/components/TicketSelectionModeButton'
import { TicketSelectionToolbar } from '@/features/tickets/selection/components/TicketSelectionToolbar'
import { TicketSelectionProvider } from '@/features/tickets/selection/TicketSelectionContext'
import { getWhatsappSettings } from '@/features/whatsapp/queries'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { parseListSort } from '@/lib/list-sort'
import { SEARCH_OPTIONS_LIMIT } from '@/lib/search'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function single(value: string | string[] | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return first === '' ? undefined : first
}

export default async function SellerTicketsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams

  const inventoryStatus = inventoryStatusSchema.safeParse(single(params.inventoryStatus))
  const paymentStatus = paymentStatusSchema.safeParse(single(params.paymentStatus))
  const requestedPage = Number.parseInt(single(params.page) ?? '1', 10)
  // Lo que no este en la lista blanca se ignora y manda el orden por defecto.
  const sort = parseListSort(single(params.sort), single(params.dir), TICKET_SORT_COLUMNS)

  // No se filtra por `sellerId`: `tickets_select` ya limita las filas a las
  // boletas de quien consulta (BR-U07). Pasar el id por la URL no cambiaria
  // nada, y por eso tampoco se acepta.
  // La configuracion de WhatsApp viaja con el HTML de esta pagina (D-176): el
  // dialogo de exito de la venta masiva no consulta nada al abrirse. Va en el
  // mismo `Promise.all` para no anadir un viaje en serie.
  const [{ rows, total, page, pageSize }, raffles, clients, whatsappSettings, inventory] =
    await Promise.all([
      listTickets({
        raffleId: single(params.raffleId),
        clientId: single(params.clientId),
        inventoryStatus: inventoryStatus.success ? inventoryStatus.data : undefined,
        paymentStatus: paymentStatus.success ? paymentStatus.data : undefined,
        search: single(params.q),
        page: Number.isNaN(requestedPage) ? 1 : requestedPage,
        sort,
      }),
      listRaffleOptions(),
      // Alimenta el desplegable «Cliente» de los filtros, que no tiene buscador:
      // su tope es el de siempre, no el pequeno de los selectores con busqueda.
      listClientOptions(undefined, CLIENT_FILTER_OPTIONS_LIMIT),
      getWhatsappSettings(),
      // Lo libre del inventario comun de sus rifas activas (D-257): un aviso con
      // enlace, solo si hay algo que apartar. Un fallo de esta lectura NO tumba
      // «Mis boletas», como `getWhatsappSettings`: sin ella solo falta el aviso,
      // y la llamada fallida ya queda en el registro del servidor (D-251).
      getSellerInventorySummary().catch(() => []),
    ])
  // Solo cuenta donde se puede apartar: con el cupo en 0, «Buscar y apartar»
  // llevaria a una pantalla en la que no se puede (BR-I27).
  const freeInCommon = inventory
    .filter((item) => item.maxActivePerSeller > 0)
    .reduce((sum, item) => sum + item.freeCount, 0)

  // D-263: las solicitudes del catalogo con reserva vigente. Sus boletas no se
  // venden por aqui: se atienden en «Carritos». Un fallo de esta lectura no
  // tumba «Mis boletas»: solo falta el aviso.
  const openRequests = buyerPortalEnabled() ? await countOpenSellerRequests().catch(() => 0) : 0

  const canCreate = raffles.some(
    (raffle) => raffle.status === 'active' && raffle.allowSellerTicketCreation,
  )

  const hasFilters = Boolean(
    single(params.q) ??
    single(params.raffleId) ??
    single(params.clientId) ??
    single(params.inventoryStatus) ??
    single(params.paymentStatus),
  )

  // Los mismos filtros que la consulta, para que «seleccionar todas las que
  // coinciden» seleccione exactamente lo que hay en pantalla (seccion 16).
  const selectionFilters = {
    raffleId: single(params.raffleId),
    clientId: single(params.clientId),
    inventoryStatus: inventoryStatus.success ? inventoryStatus.data : undefined,
    paymentStatus: paymentStatus.success ? paymentStatus.data : undefined,
    search: single(params.q),
  }

  // Precio vigente de cada rifa: el total de una venta se suma boleta a boleta,
  // nunca con una cifra fija (seccion 30).
  const rafflePrices = Object.fromEntries(raffles.map((raffle) => [raffle.id, raffle.ticketPrice]))

  // Primeros clientes del vendedor para el selector del dialogo; a partir de
  // ahi se busca en el servidor (I-036).
  const clientOptions = clients.slice(0, SEARCH_OPTIONS_LIMIT)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mis boletas"
        description="Busca por el número de la boleta o por el nombre del cliente, y asigna las que ya vendiste."
        // Una sola accion y un titulo corto: en el telefono caben en la misma
        // fila, y asi la primera boleta sube casi 50 px (D-108).
        inlineActions
        compactAction={
          canCreate ? (
            <Button asChild>
              <Link href="/seller/tickets/new">
                <PlusIcon className="size-4" aria-hidden />
                Crear boletas
              </Link>
            </Button>
          ) : undefined
        }
      />

      {openRequests > 0 ? (
        <Notice
          tone="warning"
          density="compact"
          action={
            <Button asChild size="touch" variant="outline">
              <Link href="/seller/carritos?estado=open">
                {SELLER_REQUEST_COPY.myTicketsNoticeAction}
              </Link>
            </Button>
          }
        >
          {SELLER_REQUEST_COPY.myTicketsNotice(openRequests)}
        </Notice>
      ) : null}

      {freeInCommon > 0 ? (
        <Notice
          tone="info"
          density="compact"
          action={
            <Button asChild size="touch" variant="outline">
              <Link href="/seller/inventory">{INVENTORY_COPY.seller.myTicketsNoticeAction}</Link>
            </Button>
          }
        >
          {INVENTORY_COPY.seller.myTicketsNotice(freeInCommon)}
        </Notice>
      ) : null}

      {/* La seleccion multiple envuelve filtros y tabla a la vez: buscar
          varias veces y quedarse con boletas de cada busqueda es justo el caso
          de un vendedor que atiende a un cliente (seccion 11). */}
      <TicketSelectionProvider storageKey="seller-tickets" pageIds={rows.map((row) => row.id)}>
        <div className="space-y-6">
          {/* Sin selector de rifa: el negocio opera una sola y elegirla no
              acota nada. La consulta sigue aceptando `raffleId` por URL, asi
              que un enlace antiguo sigue funcionando (D-088). */}
          <TicketFilters
            clients={clients.map((client) => ({ value: client.id, label: client.name }))}
            // Junto a «Filtros», en la misma fila (D-108). Sin boletas en la
            // lista no se ofrece: no habria nada que seleccionar.
            secondaryAction={rows.length > 0 ? <TicketSelectionModeButton /> : null}
          />

          {rows.length === 0 ? (
            <EmptyState
              icon={<TicketIcon className="size-8" aria-hidden />}
              title={
                hasFilters ? 'Ninguna boleta coincide con los filtros' : 'Todavía no tienes boletas'
              }
              description={
                ticketSearchEmptyDescription(single(params.q), hasFilters) ??
                (canCreate
                  ? 'Puedes crear tus propias boletas: quedarán pendientes de aprobación.'
                  : 'Tu administrador todavía no te ha asignado boletas. Pídeselas cuando las necesites.')
              }
              action={
                !hasFilters && canCreate ? (
                  <Button asChild>
                    <Link href="/seller/tickets/new">Crear mis primeras boletas</Link>
                  </Button>
                ) : null
              }
            />
          ) : (
            <>
              <TicketSelectionToolbar
                portal="seller"
                total={total}
                filters={selectionFilters}
                clients={clientOptions}
                rafflePrices={rafflePrices}
                whatsappSettings={whatsappSettings}
              />
              <TicketListSlot basePath="/seller/tickets" showSeller={false} showRaffle={false}>
                <TicketsList
                  tickets={rows}
                  basePath="/seller/tickets"
                  showSeller={false}
                  showRaffle={false}
                />
                <DataTablePagination
                  total={total}
                  page={page}
                  pageSize={pageSize}
                  items="tickets"
                />
              </TicketListSlot>
            </>
          )}
        </div>
      </TicketSelectionProvider>
    </div>
  )
}
