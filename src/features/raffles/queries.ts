import 'server-only'

import {
  addInventory,
  readAdminTicketInventory,
  ZERO_INVENTORY,
  type InventoryCounts,
} from '@/features/tickets/admin-queries'
import { PAGE_SIZE } from '@/lib/constants'
import type { PagedList } from '@/lib/list-page'
import type { ListSort } from '@/lib/list-sort'
import { fetchAllRows } from '@/lib/supabase/paginate'
import { createClient } from '@/lib/supabase/server'
import type { RaffleStatus } from '@/lib/constants'
import type { Database } from '@/types/database.types'
import {
  numberFormatFromRow,
  RAFFLE_NUMBER_FORMAT_COLUMNS,
  type RaffleNumberFormat,
  type RaffleNumberFormatRow,
} from '@/lib/ticket-number-format'

/**
 * Lecturas de rifas para RSC. Todas pasan por el cliente de servidor sujeto a
 * RLS: la politica `raffles_select` limita las filas a la organizacion del
 * usuario, asi que no hay que filtrar por `organization_id` por seguridad
 * (docs/ARCHITECTURE.md 7.1).
 */

export type RaffleSummary = {
  id: string
  shortCode: string
  name: string
  status: RaffleStatus
  ticketPrice: number
  startDate: string
  endDate: string
  allowSellerTicketCreation: boolean
  ticketsTotal: number
  ticketsAvailable: number
  ticketsAssigned: number
  ticketsPendingApproval: number
  ticketsCancelled: number
  totalSold: number
  /**
   * Lo que RECIBIO el vendedor (I-240, D-293): de lo abonado a sus boletas, sin
   * lo que recibio otro vendedor antes de que se las pasaran.
   */
  totalCollected: number
  /** Eso que recibio el anterior, que va aparte (`v_raffle_summary`, 0103). */
  collectedBeforeHandover: number
  /** De las boletas: `totalSold` menos TODO lo abonado, tambien lo de antes. */
  pendingAmount: number
}

/**
 * Las rifas con su dinero, para el reporte «Boletas por rifa» del VENDEDOR.
 *
 * `v_raffle_summary` es `security_invoker`: a un vendedor le suma solo sus
 * boletas. El personal ya no la usa (D-198); lee `listAdminRaffleSummaries`.
 */
export async function listRaffleSummaries(): Promise<RaffleSummary[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('v_raffle_summary')
    .select('*')
    .order('short_code', { ascending: false })

  if (error) throw error

  return (data ?? []).map(mapSummaryRow)
}

/**
 * Una rifa en el portal ADMINISTRATIVO (D-198, BR-Q08): sus datos y los
 * recuentos de sus boletas, sin lo vendido, lo recaudado ni el saldo.
 *
 * El precio de la rifa si esta: es su configuracion, no lo que un vendedor
 * negocio con un cliente.
 */
export type AdminRaffleSummary = {
  id: string
  shortCode: string
  name: string
  status: RaffleStatus
  ticketPrice: number
  startDate: string
  endDate: string
  allowSellerTicketCreation: boolean
} & InventoryCounts

export type AdminRaffleDetail = AdminRaffleSummary & {
  description: string | null
  createdAt: string
  closedAt: string | null
  /** BR-J13: `legacy` es el comparador de siempre; `configurable`, sus propios premios. */
  prizeMode: 'legacy' | 'configurable'
  /** D-261: cuantos numeros tiene cada boleta, como se llaman y sus cifras. */
  numberFormat: RaffleNumberFormat
}

const ADMIN_RAFFLE_COLUMNS = `id, short_code, name, status, ticket_price, start_date, end_date, allow_seller_ticket_creation, description, created_at, closed_at, prize_mode, ${RAFFLE_NUMBER_FORMAT_COLUMNS}`

type AdminRaffleRow = RaffleNumberFormatRow & {
  id: string
  short_code: string
  name: string
  status: RaffleStatus
  ticket_price: number
  start_date: string
  end_date: string
  allow_seller_ticket_creation: boolean
  description: string | null
  created_at: string
  closed_at: string | null
  prize_mode: 'legacy' | 'configurable'
}

function inventoryByRaffle(
  rows: Awaited<ReturnType<typeof readAdminTicketInventory>>,
): Map<string, InventoryCounts> {
  const byRaffle = new Map<string, InventoryCounts>()
  for (const row of rows) {
    byRaffle.set(row.raffleId, addInventory(byRaffle.get(row.raffleId) ?? ZERO_INVENTORY, row))
  }
  return byRaffle
}

function mapAdminRaffle(row: AdminRaffleRow, counts: InventoryCounts): AdminRaffleDetail {
  return {
    id: row.id,
    shortCode: row.short_code,
    name: row.name,
    status: row.status,
    ticketPrice: row.ticket_price,
    startDate: row.start_date,
    endDate: row.end_date,
    allowSellerTicketCreation: row.allow_seller_ticket_creation,
    description: row.description,
    createdAt: row.created_at,
    closedAt: row.closed_at,
    prizeMode: row.prize_mode,
    numberFormat: numberFormatFromRow(row),
    ...counts,
  }
}

/**
 * Las rifas con sus recuentos, para el personal. Dos lecturas fijas: la tabla
 * de rifas —que el personal si lee— y el agregado de `admin_ticket_inventory`.
 */
export async function listAdminRaffleSummaries(): Promise<AdminRaffleSummary[]> {
  const supabase = await createClient()
  // Igual que el mapa de miembros: PostgREST corta en 1.000 filas sin avisar
  // (I-011), y aqui el corte no se notaria —una rifa que falta parece una rifa
  // que no existe—. El `id` cierra el orden para que dos codigos iguales no
  // bailen entre lecturas.
  const [{ rows: data }, inventory] = await Promise.all([
    fetchAllRows<AdminRaffleRow>((from, to) =>
      supabase
        .from('raffles')
        .select(ADMIN_RAFFLE_COLUMNS)
        .order('short_code', { ascending: false })
        .order('id', { ascending: true })
        .range(from, to),
    ),
    readAdminTicketInventory(null),
  ])

  const byRaffle = inventoryByRaffle(inventory)
  return data.map((row) => mapAdminRaffle(row, byRaffle.get(row.id) ?? ZERO_INVENTORY))
}

export async function getAdminRaffleDetail(raffleId: string): Promise<AdminRaffleDetail | null> {
  const supabase = await createClient()
  const [{ data, error }, inventory] = await Promise.all([
    supabase.from('raffles').select(ADMIN_RAFFLE_COLUMNS).eq('id', raffleId).maybeSingle(),
    readAdminTicketInventory(raffleId),
  ])

  if (error) throw error
  if (!data) return null

  return mapAdminRaffle(
    data as AdminRaffleRow,
    inventoryByRaffle(inventory).get(raffleId) ?? ZERO_INVENTORY,
  )
}

export type RaffleOption = {
  id: string
  name: string
  shortCode: string
  status: RaffleStatus
  ticketPrice: number
  allowSellerTicketCreation: boolean
  /** D-261: los formularios piden y validan los numeros con la estructura de la rifa. */
  numberFormat: RaffleNumberFormat
}

/**
 * Rifas para selectores (creacion de boletas, filtros).
 *
 * Las ACTIVAS van primero: son las que admiten venta, y son las que la persona
 * espera encontrar preseleccionadas al crear boletas. Ordenar solo por codigo
 * dejaba arriba la ultima rifa creada, que suele ser un borrador.
 */
const RAFFLE_STATUS_ORDER: Record<RaffleStatus, number> = {
  active: 0,
  draft: 1,
  closed: 2,
  cancelled: 3,
}

export async function listRaffleOptions(): Promise<RaffleOption[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('raffles')
    .select(`id, name, short_code, status, ticket_price, allow_seller_ticket_creation, ${RAFFLE_NUMBER_FORMAT_COLUMNS}`)
    .order('short_code', { ascending: false })

  if (error) throw error

  return (data ?? [])
    .map((row) => ({
      id: row.id,
      name: row.name,
      shortCode: row.short_code,
      status: row.status,
      ticketPrice: row.ticket_price,
      allowSellerTicketCreation: row.allow_seller_ticket_creation,
      numberFormat: numberFormatFromRow(row),
    }))
    .sort((a, b) => RAFFLE_STATUS_ORDER[a.status] - RAFFLE_STATUS_ORDER[b.status])
}

export type NonconformingTicket = {
  ticketId: string
  dailyNumber: string | null
  weeklyNumber: string | null
  inventoryStatus: Database['public']['Enums']['ticket_inventory_status']
  problem: string
}

/**
 * Las boletas de una rifa que no tienen su formato (D-261): las que ya existian
 * antes de la 0084. Solo el personal; la lista blanca de D-198 —numeros y
 * estado—. Pocas: se piden las primeras y el total.
 */
export async function listNonconformingTickets(
  raffleId: string,
  limit = 10,
): Promise<{ total: number; tickets: NonconformingTicket[] }> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('admin_raffle_nonconforming_tickets', {
    p_raffle_id: raffleId,
    p_limit: limit,
  })
  if (error) throw error
  const rows = data ?? []
  return {
    total: rows[0]?.total_count ?? 0,
    tickets: rows.map((row) => ({
      ticketId: row.ticket_id,
      dailyNumber: row.daily_number,
      weeklyNumber: row.weekly_number,
      inventoryStatus: row.inventory_status,
      problem: row.problem,
    })),
  }
}

type SummaryRow = Partial<{
  raffle_id: string | null
  short_code: string | null
  name: string | null
  status: RaffleStatus | null
  ticket_price: number | null
  start_date: string | null
  end_date: string | null
  allow_seller_ticket_creation: boolean | null
  tickets_total: number | null
  tickets_available: number | null
  tickets_assigned: number | null
  tickets_pending_approval: number | null
  tickets_cancelled: number | null
  total_sold: number | null
  total_collected: number | null
  collected_before_handover: number | null
  pending_amount: number | null
}>

// Las columnas de una vista llegan como opcionales en los tipos generados
// (PostgreSQL no puede garantizar NOT NULL a traves de una vista), aunque en la
// practica nunca son nulas. El mapeo las normaliza una sola vez.
function mapSummaryRow(row: SummaryRow): RaffleSummary {
  return {
    id: row.raffle_id ?? '',
    shortCode: row.short_code ?? '',
    name: row.name ?? '',
    status: row.status ?? 'draft',
    ticketPrice: row.ticket_price ?? 0,
    startDate: row.start_date ?? '',
    endDate: row.end_date ?? '',
    allowSellerTicketCreation: row.allow_seller_ticket_creation ?? false,
    ticketsTotal: row.tickets_total ?? 0,
    ticketsAvailable: row.tickets_available ?? 0,
    ticketsAssigned: row.tickets_assigned ?? 0,
    ticketsPendingApproval: row.tickets_pending_approval ?? 0,
    ticketsCancelled: row.tickets_cancelled ?? 0,
    totalSold: row.total_sold ?? 0,
    totalCollected: (row.total_collected ?? 0) - (row.collected_before_handover ?? 0),
    collectedBeforeHandover: row.collected_before_handover ?? 0,
    pendingAmount: row.pending_amount ?? 0,
  }
}

/**
 * Una PAGINA de «Rifas», ordenada y contada POR LA BASE (D-214).
 *
 * Por `admin_list_raffles` (migracion 0076) y no por PostgREST, por lo mismo
 * que «Vendedores»: la fila lleva recuentos de BOLETAS y el personal no las
 * puede leer (`tickets_select` es del vendedor). La funcion es
 * `security definer` y se acota con `current_staff_org_ids()`.
 *
 * `listAdminRaffleSummaries` se conserva tal cual: los reportes necesitan la
 * lista entera, y ahi traerla es el trabajo, no un desperdicio.
 */
export async function listAdminRafflesPage(options: {
  page: number
  sort: ListSort | null
}): Promise<PagedList<AdminRaffleSummary>> {
  const supabase = await createClient()
  const pageSize = PAGE_SIZE
  const page = Math.max(1, options.page)

  const { data, error } = await supabase.rpc('admin_list_raffles', {
    ...(options.sort
      ? { p_sort_column: options.sort.column, p_sort_direction: options.sort.direction }
      : {}),
    p_limit: pageSize,
    p_offset: (page - 1) * pageSize,
  })

  if (error) throw error

  const rows = data ?? []

  /*
    UNA PAGINA QUE NO EXISTE devuelve cero filas, y con ellas se iria el
    recuento: `total_count` viaja repetido en CADA fila, asi que sin filas la
    barra diria «de 0» en una lista que si tiene. Se vuelve a preguntar por la
    primera, que es una sola fila, y solo en ese caso.
  */
  let total = Number(rows[0]?.total_count ?? 0)
  if (rows.length === 0 && page > 1) {
    const { data: primera } = await supabase.rpc('admin_list_raffles', {
      p_limit: 1,
      p_offset: 0,
    })
    total = Number(primera?.[0]?.total_count ?? 0)
  }

  return {
    rows: rows.map((row) => ({
      id: row.id ?? '',
      shortCode: row.short_code ?? '',
      name: row.name ?? '',
      status: row.status ?? 'draft',
      ticketPrice: Number(row.ticket_price ?? 0),
      startDate: row.start_date ?? '',
      endDate: row.end_date ?? '',
      allowSellerTicketCreation: row.allow_seller_ticket_creation ?? false,
      ticketsTotal: Number(row.tickets_total ?? 0),
      ticketsAvailable: Number(row.tickets_available ?? 0),
      ticketsAssigned: Number(row.tickets_assigned ?? 0),
      ticketsPendingApproval: Number(row.tickets_pending_approval ?? 0),
      ticketsDraft: Number(row.tickets_draft ?? 0),
      ticketsCancelled: Number(row.tickets_cancelled ?? 0),
      ticketsPaid: Number(row.tickets_paid ?? 0),
      ticketsNotPaid: Number(row.tickets_not_paid ?? 0),
    })),
    total,
    page,
    pageSize,
  }
}

/**
 * Las columnas por las que se puede ordenar «Rifas» (P1-H).
 *
 * «Vigencia» es una sola columna con las dos fechas; se ordena por la de
 * inicio, que es por la que se busca una rifa en un listado.
 */
export const RAFFLE_SORT_COLUMNS = [
  'shortCode',
  'name',
  'status',
  'ticketPrice',
  'ticketsTotal',
  'ticketsAssigned',
  'startDate',
] as const
