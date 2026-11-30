import 'server-only'

import { PAGE_SIZE, type PaymentMethod } from '@/lib/constants'
import { pageBeyondEnd } from '@/lib/list-page'
import type { ListSort } from '@/lib/list-sort'
import { SEARCH_OPTIONS_LIMIT, searchNeedle } from '@/lib/search'
import { fetchAllRows } from '@/lib/supabase/paginate'
import { createClient } from '@/lib/supabase/server'
import {
  numberFormatFromRow,
  RAFFLE_NUMBER_FORMAT_COLUMNS,
  type RaffleNumberFormat,
  type RaffleNumberFormatRow,
} from '@/lib/ticket-number-format'

import type { PayableTicket } from './allocation'

/**
 * Lecturas de pagos. Todas sobre `v_payment_history`, que se ejecuta con
 * `security_invoker`: el personal ve los pagos de su organizacion y un vendedor
 * solo los suyos, sin que este codigo tenga que filtrar por seguridad
 * (docs/ARCHITECTURE.md 7.1).
 */

export type PaymentAllocationRow = {
  ticketId: string
  /**
   * La boleta se nombra por sus dos numeros (BR-N11). `v_payment_history`
   * sigue trayendo `internal_code` en su JSON —es informacion administrativa
   * legitima—, pero ninguna pantalla lo muestra, asi que no se mapea.
   */
  dailyNumber: string | null
  weeklyNumber: string | null
  amount: number
}

export type PaymentListItem = {
  id: string
  clientId: string
  clientName: string
  sellerId: string
  /** NULL si quien consulta no puede ver ese perfil (I-015). */
  sellerName: string | null
  totalAmount: number
  paymentDate: string
  paymentMethod: PaymentMethod
  notes: string | null
  createdAt: string
  createdByName: string | null
  isActive: boolean
  voidedAt: string | null
  voidedByName: string | null
  voidReason: string | null
  allocations: PaymentAllocationRow[]
}

export type PaymentFilters = {
  clientId?: string
  /**
   * Solo los pagos con una asignacion a ESTA boleta (I-156). Se filtra en la
   * base sobre `allocations` (jsonb): antes el detalle de la boleta traia los
   * 100 pagos mas recientes del cliente y elegia en el navegador.
   */
  ticketId?: string
  sellerId?: string
  /** `active` = vigentes, `voided` = anulados, sin valor = todos. */
  status?: 'active' | 'voided'
  method?: PaymentMethod
  dateFrom?: string
  dateTo?: string
  page?: number
  pageSize?: number
  /** Orden pedido desde la URL, ya validado contra `PAYMENT_SORT_COLUMNS`. */
  sort?: ListSort<PaymentSortColumn> | null
}

/**
 * Las columnas por las que se puede pedir orden (P1-B).
 *
 * Son los `id` de las columnas de `PaymentsTable`, para que la cabecera pulsada
 * y el parametro de la URL sean el mismo nombre. Fuera quedan «Boletas» y
 * «Acción», que ya no se podian ordenar.
 */
export const PAYMENT_SORT_COLUMNS = [
  'clientName',
  'paymentDate',
  'totalAmount',
  'paymentMethod',
  'isActive',
] as const

export type PaymentSortColumn = (typeof PAYMENT_SORT_COLUMNS)[number]

/** De nombre de columna a columna de la vista. Lo que no este aqui no se pide. */
const PAYMENT_SORT_DB: Record<PaymentSortColumn, string> = {
  clientName: 'client_name',
  paymentDate: 'payment_date',
  totalAmount: 'total_amount',
  paymentMethod: 'payment_method',
  isActive: 'is_active',
}

type HistoryRow = {
  payment_id: string | null
  client_id: string | null
  client_name: string | null
  seller_id: string | null
  seller_name: string | null
  total_amount: number | null
  payment_date: string | null
  payment_method: PaymentMethod | null
  notes: string | null
  created_at: string | null
  created_by_name: string | null
  is_active: boolean | null
  voided_at: string | null
  voided_by_name: string | null
  void_reason: string | null
  allocations: unknown
}

function mapAllocations(value: unknown): PaymentAllocationRow[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (typeof item !== 'object' || item === null) return []
    const row = item as Record<string, unknown>
    if (typeof row.ticket_id !== 'string') return []
    return [
      {
        ticketId: row.ticket_id,
        dailyNumber: typeof row.daily_number === 'string' ? row.daily_number : null,
        weeklyNumber: typeof row.weekly_number === 'string' ? row.weekly_number : null,
        amount: typeof row.amount === 'number' ? row.amount : 0,
      },
    ]
  })
}

function mapPayment(row: HistoryRow): PaymentListItem {
  return {
    id: row.payment_id ?? '',
    clientId: row.client_id ?? '',
    clientName: row.client_name ?? '',
    sellerId: row.seller_id ?? '',
    sellerName: row.seller_name,
    totalAmount: row.total_amount ?? 0,
    paymentDate: row.payment_date ?? '',
    paymentMethod: row.payment_method ?? 'cash',
    notes: row.notes,
    createdAt: row.created_at ?? '',
    createdByName: row.created_by_name,
    isActive: row.is_active ?? true,
    voidedAt: row.voided_at,
    voidedByName: row.voided_by_name,
    voidReason: row.void_reason,
    allocations: mapAllocations(row.allocations),
  }
}

/**
 * Los filtros de la lista, aplicados a una consulta ya empezada.
 *
 * Mismo patron que `applyTicketFilters` en boletas, y por la misma razon: la
 * consulta se arma DOS veces —una para la pagina y otra, si esa pagina no
 * existe, solo para recontar— y las dos tienen que filtrar exactamente igual.
 */
type PaymentQuery<Q> = {
  eq(column: string, value: string): Q
  gte(column: string, value: string): Q
  lte(column: string, value: string): Q
  is(column: string, value: null): Q
  not(column: string, operator: string, value: null): Q
  contains(column: string, value: unknown): Q
}

function applyPaymentFilters<Q extends PaymentQuery<Q>>(query: Q, filters: PaymentFilters): Q {
  let next = query
  if (filters.clientId) next = next.eq('client_id', filters.clientId)
  // `allocations` es jsonb: el valor va como TEXTO JSON. Con un array, supabase-js
  // lo escribe como array de PostgreSQL y la base responde 22P02 (medido).
  if (filters.ticketId) {
    next = next.contains('allocations', JSON.stringify([{ ticket_id: filters.ticketId }]))
  }
  if (filters.sellerId) next = next.eq('seller_id', filters.sellerId)
  if (filters.method) next = next.eq('payment_method', filters.method)
  if (filters.dateFrom) next = next.gte('payment_date', filters.dateFrom)
  if (filters.dateTo) next = next.lte('payment_date', filters.dateTo)
  // BR-F09: los pagos anulados NO desaparecen; se filtran, que es distinto.
  if (filters.status === 'active') next = next.is('voided_at', null)
  if (filters.status === 'voided') next = next.not('voided_at', 'is', null)
  return next
}

export async function listPayments(
  filters: PaymentFilters,
): Promise<{ rows: PaymentListItem[]; total: number; page: number; pageSize: number }> {
  const supabase = await createClient()
  const pageSize = filters.pageSize ?? PAGE_SIZE
  const page = Math.max(1, filters.page ?? 1)

  const query = applyPaymentFilters(
    supabase.from('v_payment_history').select('*', { count: 'exact' }),
    filters,
  )

  /*
    EL ORDEN LO APLICA LA BASE, sobre el conjunto filtrado entero (P1-B).
    Antes se ordenaba en el navegador las 25 filas ya servidas.

    `nullsFirst: false` a proposito: en PostgreSQL un `desc` pone los nulos
    PRIMERO, asi que ordenar por un importe opcional encabezaria la lista con
    las filas que no lo tienen.

    Y `id` al final SIEMPRE, tambien en el orden por defecto: sin un desempate
    estable, dos filas con la misma fecha pueden cambiar de pagina entre dos
    consultas y una se ve dos veces mientras otra no se ve nunca.
  */
  const ordered = filters.sort
    ? query.order(PAYMENT_SORT_DB[filters.sort.column], {
        ascending: filters.sort.direction === 'asc',
        nullsFirst: false,
      })
    : query.order('payment_date', { ascending: false }).order('created_at', { ascending: false })

  const { data, error, count } = await ordered
    // La vista no expone `id`, sino `payment_id`.
    .order('payment_id', { ascending: true })
    .range((page - 1) * pageSize, page * pageSize - 1)

  if (error) {
    if (!pageBeyondEnd(error)) throw error
    // La pagina no existe. Se recuenta sin traer filas, para que la barra siga
    // diciendo cuantos pagos hay y se pueda volver a una pagina que exista.
    const { count: real } = await applyPaymentFilters(
      supabase.from('v_payment_history').select('payment_id', { head: true, count: 'exact' }),
      filters,
    )
    return { rows: [], total: real ?? 0, page, pageSize }
  }

  return {
    rows: ((data ?? []) as HistoryRow[]).map(mapPayment),
    total: count ?? 0,
    page,
    pageSize,
  }
}

/**
 * Las columnas por las que se ordena el historial de UN cliente (I-156): las de
 * «Mis pagos» menos «Cliente», que en su propia ficha seria el mismo nombre en
 * todas las filas y ni siquiera se pinta (`showClient={false}`).
 */
export const CLIENT_PAYMENT_SORT_COLUMNS = PAYMENT_SORT_COLUMNS.filter(
  (column) => column !== 'clientName',
)

/**
 * Historial de un cliente concreto, para su ficha (BR-C09, BR-F13), PAGINADO
 * EN LA BASE (I-156).
 *
 * Antes pedia los 100 mas recientes y los pintaba todos: un cliente con 130
 * ensenaba 100 y nada decia que faltaran 30. Ahora es `listPayments` tal cual
 * —una consulta, 25 filas, orden sobre el conjunto entero y `payment_id` como
 * desempate—, con los mismos `page`, `sort` y `dir` que «Mis pagos».
 */
export async function listClientPayments(
  clientId: string,
  options: { page?: number; sort?: ListSort<PaymentSortColumn> | null } = {},
): Promise<{ rows: PaymentListItem[]; total: number; page: number; pageSize: number }> {
  return listPayments({ clientId, page: options.page, sort: options.sort })
}

/**
 * Todos los pagos de UNA boleta, para su detalle (I-156).
 *
 * Antes eran los 100 mas recientes DEL CLIENTE, filtrados despues en el
 * navegador: con un cliente de mas de cien abonos, uno antiguo de esta boleta
 * desaparecia de su historial. Ahora el filtro lo hace la base y se leen todos,
 * por tramos —una boleta tiene un punado de abonos, anulados incluidos, y su
 * tarjeta los ensena todos—.
 */
export async function listTicketPayments(
  ticketId: string,
  clientId: string,
): Promise<PaymentListItem[]> {
  const supabase = await createClient()
  const { rows } = await fetchAllRows<HistoryRow>((from, to) =>
    applyPaymentFilters(supabase.from('v_payment_history').select('*'), { clientId, ticketId })
      .order('payment_date', { ascending: false })
      .order('created_at', { ascending: false })
      .order('payment_id', { ascending: true })
      .range(from, to),
  )
  return rows.map(mapPayment)
}

export type PayableTicketDetail = PayableTicket & {
  salePrice: number
  paidAmount: number
}

/** Una boleta con saldo y lo que hace falta para pintarla en el editor de abonos. */
export type PayableTicketWithRaffle = PayableTicketDetail & {
  raffleId: string
  raffleName: string
  /** El precio de la rifa: si el de venta es otro, se pinta tachado como referencia. */
  rafflePrice: number
  numberFormat: RaffleNumberFormat
}

/**
 * Las boletas con saldo de un cliente, con su rifa (P02.1 §12): el nombre y el
 * formato de sus números (D-261) y el precio de la rifa para enseñar la rebaja.
 * El precio de venta y el saldo siguen saliendo de `v_ticket_balances`.
 */
export async function listPayableTicketsWithRaffle(
  clientId: string,
): Promise<PayableTicketWithRaffle[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('v_ticket_balances')
    .select(
      'ticket_id, raffle_id, daily_number, weekly_number, sale_price, paid_amount, pending_amount',
    )
    .eq('client_id', clientId)
    .eq('inventory_status', 'assigned')
    .gt('pending_amount', 0)
    .order('daily_number', { ascending: true })
    .order('weekly_number', { ascending: true })
  if (error) throw error
  const tickets = (data ?? []).filter((row) => row.ticket_id && row.raffle_id)
  const raffleIds = [...new Set(tickets.map((row) => row.raffle_id as string))]
  if (raffleIds.length === 0) return []

  const { data: raffles, error: raffleError } = await supabase
    .from('raffles')
    .select(`id, name, ticket_price, ${RAFFLE_NUMBER_FORMAT_COLUMNS}`)
    .in('id', raffleIds)
  if (raffleError) throw raffleError
  const byId = new Map(
    (raffles ?? []).map((raffle) => [
      raffle.id,
      {
        name: raffle.name,
        price: Number(raffle.ticket_price),
        format: numberFormatFromRow(raffle as RaffleNumberFormatRow),
      },
    ]),
  )

  return tickets.flatMap((row) => {
    const raffle = byId.get(row.raffle_id as string)
    if (!raffle) return []
    return [
      {
        ticketId: row.ticket_id as string,
        dailyNumber: row.daily_number,
        weeklyNumber: row.weekly_number,
        salePrice: row.sale_price ?? 0,
        paidAmount: row.paid_amount ?? 0,
        pendingAmount: row.pending_amount ?? 0,
        raffleId: row.raffle_id as string,
        raffleName: raffle.name,
        rafflePrice: raffle.price,
        numberFormat: raffle.format,
      },
    ]
  })
}

/** Clientes del vendedor con saldo pendiente, para elegir a quien abonar. */
export type ClientWithBalance = {
  id: string
  name: string
  alias: string | null
  phone: string
  pendingAmount: number
  ticketsCount: number
}

/**
 * Clientes con saldo pendiente, para elegir a quien se le abona.
 *
 * Sin `search` devuelve el primer bloque alfabetico; con `search` consulta
 * contra todos los que el vendedor puede ver. Como en los selectores de
 * asignacion, antes se traian 200 y se filtraban en memoria: el cliente 201 no
 * aparecia por mucho que se escribiera su nombre (I-036).
 */
export async function listClientsWithBalance(
  search?: string,
  limit = SEARCH_OPTIONS_LIMIT,
): Promise<ClientWithBalance[]> {
  const supabase = await createClient()
  let query = supabase
    .from('v_client_balances')
    .select('client_id, name, alias, phone, pending_amount, tickets_count')
    .is('archived_at', null)
    .gt('pending_amount', 0)

  const needle = search ? searchNeedle(search).replace(/[(),."'\\*%_]/g, '') : ''
  if (needle !== '') query = query.ilike('search_text', `%${needle}%`)

  const { data, error } = await query.order('name', { ascending: true }).limit(limit)

  if (error) throw error

  return (data ?? []).flatMap((row) =>
    row.client_id
      ? [
          {
            id: row.client_id,
            name: row.name ?? '',
            alias: row.alias,
            phone: row.phone ?? '',
            pendingAmount: row.pending_amount ?? 0,
            ticketsCount: row.tickets_count ?? 0,
          },
        ]
      : [],
  )
}
