import type { HandoverGroup } from './copy'

/**
 * Lo que devuelven `seller_handover_overview` y `seller_handover_apply` (0101),
 * leído con cuidado: la base responde `jsonb`, y aquí se convierte en tipos sin
 * suponer nada. Un campo que falta vale cero o `null`, nunca `undefined`.
 *
 * Son RECUENTOS (D-198, BR-TP16): ningún nombre ni dato de un cliente.
 */

export type HandoverReceiver = { id: string; name: string; hasAccounts: boolean }

export type HandoverOverview = {
  seller: { id: string; name: string; withoutAccess: boolean }
  tickets: Record<HandoverGroup | 'protected' | 'discounted', number>
  protected: { purchases: number; installments: number; nextDrawAt: string | null }
  clients: {
    withBuyer: number
    manual: number
    /** `null` mientras no se ha elegido quién recibe. */
    reused: number | null
    possibleDuplicates: number | null
    manualTickets: number
    /** Las de clientes sin cuenta, por grupo: sin autorización, no pasan. */
    manualByGroup: { unpaid: number; partial: number; paid: number }
  }
  receiver: (HandoverReceiver & { active: boolean }) | null
  receivers: HandoverReceiver[]
  lastHandover: { id: string; createdAt: string; toSellerId: string; toName: string } | null
}

export type HandoverResult = {
  outcome: 'done' | 'already_done'
  handoverId: string | null
  toSellerId: string | null
  toName: string
  movedUnpaid: number
  movedPartial: number
  contactChanged: number
  unsoldMoved: number
  clientsReused: number
  clientsNewBuyer: number
  clientsNewManual: number
  manualLeftClients: number
  manualLeftTickets: number
  protectedLeft: number
  buyersNotified: number
}

export type ProtectedItem = {
  kind: 'purchase' | 'installment'
  id: string
  reference: string | null
  raffleName: string
  numbers: string
  ticketCount: number
  ticketTotal: number
  stage: string
  declaredAt: string | null
  refundPending: boolean
}

type Json = Record<string, unknown>

function obj(value: unknown): Json {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Json) : {}
}

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function numOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function strOrNull(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null
}

export function parseOverview(raw: unknown): HandoverOverview {
  const data = obj(raw)
  const seller = obj(data.seller)
  const tickets = obj(data.tickets)
  const prot = obj(data.protected)
  const clients = obj(data.clients)
  const manualByGroup = obj(clients.manual_by_group)
  const receiver = data.receiver ? obj(data.receiver) : null
  const last = data.last_handover ? obj(data.last_handover) : null
  return {
    seller: {
      id: str(seller.id),
      name: str(seller.name, 'Vendedor'),
      withoutAccess: seller.without_access === true,
    },
    tickets: {
      unsold: num(tickets.unsold),
      unpaid: num(tickets.unpaid),
      partial: num(tickets.partial),
      paid: num(tickets.paid),
      protected: num(tickets.protected),
      discounted: num(tickets.discounted),
    },
    protected: {
      purchases: num(prot.purchases),
      installments: num(prot.installments),
      nextDrawAt: strOrNull(prot.next_draw_at),
    },
    clients: {
      withBuyer: num(clients.with_buyer),
      manual: num(clients.manual),
      reused: numOrNull(clients.reused),
      possibleDuplicates: numOrNull(clients.possible_duplicates),
      manualTickets: num(clients.manual_tickets),
      manualByGroup: {
        unpaid: num(manualByGroup.unpaid),
        partial: num(manualByGroup.partial),
        paid: num(manualByGroup.paid),
      },
    },
    receiver: receiver
      ? {
          id: str(receiver.id),
          name: str(receiver.name, 'Vendedor'),
          active: receiver.active === true,
          hasAccounts: receiver.has_accounts === true,
        }
      : null,
    receivers: Array.isArray(data.receivers)
      ? data.receivers.map((item) => {
          const r = obj(item)
          return {
            id: str(r.id),
            name: str(r.name, 'Vendedor'),
            hasAccounts: r.has_accounts === true,
          }
        })
      : [],
    lastHandover: last
      ? {
          id: str(last.id),
          createdAt: str(last.created_at),
          toSellerId: str(last.to_seller_id),
          toName: str(last.to_name, 'Vendedor'),
        }
      : null,
  }
}

export function parseResult(raw: unknown): HandoverResult {
  const data = obj(raw)
  return {
    outcome: data.outcome === 'already_done' ? 'already_done' : 'done',
    handoverId: strOrNull(data.handover_id),
    toSellerId: strOrNull(data.to_seller_id),
    toName: str(data.to_name, 'Vendedor'),
    movedUnpaid: num(data.moved_unpaid),
    movedPartial: num(data.moved_partial),
    contactChanged: num(data.contact_changed),
    unsoldMoved: num(data.unsold_moved),
    clientsReused: num(data.clients_reused),
    clientsNewBuyer: num(data.clients_new_buyer),
    clientsNewManual: num(data.clients_new_manual),
    manualLeftClients: num(data.manual_left_clients),
    manualLeftTickets: num(data.manual_left_tickets),
    protectedLeft: num(data.protected_left),
    buyersNotified: num(data.buyers_notified),
  }
}

/**
 * Cuántas boletas de UN grupo pasan: sin autorización, las de clientes sin
 * cuenta se quedan (BR-TP09). Las sin vender no tienen cliente.
 */
export function movingInGroup(
  overview: HandoverOverview,
  group: HandoverGroup,
  manualAuthorized: boolean,
): number {
  const left = group === 'unsold' || manualAuthorized ? 0 : overview.clients.manualByGroup[group]
  return Math.max(0, overview.tickets[group] - left)
}

/** Cuántas boletas pasan con lo elegido: lo mismo que suma el aviso de quien recibe. */
export function movingTickets(
  overview: HandoverOverview,
  groups: readonly HandoverGroup[],
  manualAuthorized: boolean,
): number {
  return groups.reduce((sum, group) => sum + movingInGroup(overview, group, manualAuthorized), 0)
}

/** Cuántos clientes pasan: los que tienen cuenta y, con autorización, los demás. */
export function movingClients(overview: HandoverOverview, manualAuthorized: boolean): number {
  return overview.clients.withBuyer + (manualAuthorized ? overview.clients.manual : 0)
}

/** Lo que pasa en total, según el resultado guardado. */
export function resultTickets(result: HandoverResult): number {
  return result.movedUnpaid + result.movedPartial + result.contactChanged + result.unsoldMoved
}

export function resultClients(result: HandoverResult): number {
  return result.clientsReused + result.clientsNewBuyer + result.clientsNewManual
}
