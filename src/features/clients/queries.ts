import 'server-only'

import { listOrgMembers } from '@/features/users/queries'
import { PAGE_SIZE } from '@/lib/constants'
import { pageBeyondEnd } from '@/lib/list-page'
import type { ListSort } from '@/lib/list-sort'

export {
  CLIENT_SORT_COLUMNS,
  type ClientSortColumn,
} from './sort-options'
import type { ClientSortColumn } from './sort-options'
import { SEARCH_OPTIONS_LIMIT, searchNeedle } from '@/lib/search'
import { createClient } from '@/lib/supabase/server'

/**
 * Consulta GLOBAL de clientes para el portal administrativo (CLAUDE.md 21).
 * La creacion, edicion y archivado de clientes es del portal del vendedor y
 * llega en la Fase 4; aqui solo se lee.
 *
 * La politica `clients_select` ya limita las filas: el personal ve toda la
 * organizacion y un vendedor solo su propia cartera.
 */

export type ClientListItem = {
  id: string
  name: string
  alias: string | null
  phone: string
  email: string | null
  sellerId: string
  sellerName: string
  archivedAt: string | null
  ticketsCount: number
  totalPurchased: number
  totalPaid: number
  pendingAmount: number
}

export type ClientFilters = {
  sellerId?: string
  search?: string
  includeArchived?: boolean
  page?: number
  pageSize?: number
  /** Orden pedido desde la URL, ya validado contra `CLIENT_SORT_COLUMNS`. */
  sort?: ListSort<ClientSortColumn> | null
}

/**
 * Las columnas por las que se puede pedir orden (P1-B). Son los `id` de las
 * columnas de `ClientsTable`, para que la cabecera pulsada y el parametro de la
 * URL sean el mismo nombre.
 */


/** De nombre de columna a columna de la vista. Lo que no este aqui no se pide. */
const CLIENT_SORT_DB: Record<ClientSortColumn, string> = {
  name: 'name',
  phone: 'phone',
  ticketsCount: 'tickets_count',
  totalPurchased: 'total_purchased',
  totalPaid: 'total_paid',
  pendingAmount: 'pending_amount',
  archivedAt: 'archived_at',
}

/**
 * Deja el termino listo para `ilike` contra `search_text`.
 *
 * Dos cosas distintas, en este orden:
 *
 * 1. `searchNeedle` lo normaliza como lo esta la columna —minusculas, sin
 *    acentos, y solo digitos si parece un telefono—. Es la misma funcion que
 *    usa el navegador, para que las dos capas busquen exactamente lo mismo.
 * 2. Se quitan los caracteres que romperian el filtro: `%` y `_` son comodines
 *    de `ilike`, y coma, parentesis y comillas son sintaxis de PostgREST.
 *
 * No es defensa contra inyeccion —de eso se encarga PostgREST, que envia el
 * valor como parametro—, es evitar que el termino signifique otra cosa.
 */
function sanitizeSearch(value: string): string {
  return searchNeedle(value).replace(/[(),."'\\*%_]/g, '')
}

/**
 * Los filtros de la lista, aplicados a una consulta ya empezada. Mismo patron
 * que `applyTicketFilters`: la consulta se arma dos veces —la pagina y, si esa
 * pagina no existe, el recuento— y las dos filtran igual.
 *
 * BR-C08: nombre, alias, telefono y correo estan concatenados y normalizados en
 * `search_text` (migracion 0017), asi que un solo `ilike` sustituye al `or` de
 * cuatro ramas de antes y ademas encuentra «José» escribiendo «jose».
 */
type ClientQuery<Q> = {
  eq(column: string, value: string): Q
  is(column: string, value: null): Q
  ilike(column: string, pattern: string): Q
}

function applyClientFilters<Q extends ClientQuery<Q>>(
  query: Q,
  filters: ClientFilters,
  search: string,
): Q {
  let next = query
  if (filters.sellerId) next = next.eq('seller_id', filters.sellerId)
  if (!filters.includeArchived) next = next.is('archived_at', null)
  if (search !== '') next = next.ilike('search_text', `%${search}%`)
  return next
}

export async function listClients(
  filters: ClientFilters,
): Promise<{ rows: ClientListItem[]; total: number; page: number; pageSize: number }> {
  const supabase = await createClient()
  const pageSize = filters.pageSize ?? PAGE_SIZE
  const page = Math.max(1, filters.page ?? 1)

  const search = filters.search ? sanitizeSearch(filters.search) : ''
  const query = applyClientFilters(
    supabase.from('v_client_balances').select('*', { count: 'exact' }),
    filters,
    search,
  )

  /*
    EL ORDEN LO APLICA LA BASE (P1-B). `nullsFirst: false` porque un `desc`
    en PostgreSQL pone los nulos primero: ordenar por «Estado» —que es
    `archived_at`— encabezaria la lista con los clientes activos, que son
    justo los que no tienen fecha. Y `client_id` cierra siempre, para que dos
    nombres iguales no bailen entre paginas.
  */
  const ordered = filters.sort
    ? query.order(CLIENT_SORT_DB[filters.sort.column], {
        ascending: filters.sort.direction === 'asc',
        nullsFirst: false,
      })
    : query.order('name', { ascending: true })

  const { data, error, count } = await ordered
    .order('client_id', { ascending: true })
    .range((page - 1) * pageSize, page * pageSize - 1)

  if (error) {
    if (!pageBeyondEnd(error)) throw error
    // La pagina no existe: cero filas, pero el total de verdad.
    const { count: real } = await applyClientFilters(
      supabase.from('v_client_balances').select('client_id', { head: true, count: 'exact' }),
      filters,
      search,
    )
    return { rows: [], total: real ?? 0, page, pageSize }
  }

  const sellerNames = await sellerNameMap()

  return {
    rows: (data ?? []).map((row) => ({
      id: row.client_id ?? '',
      name: row.name ?? '',
      alias: row.alias,
      phone: row.phone ?? '',
      email: row.email,
      sellerId: row.seller_id ?? '',
      sellerName: sellerNames.get(row.seller_id ?? '') ?? 'Vendedor',
      archivedAt: row.archived_at,
      ticketsCount: row.tickets_count ?? 0,
      totalPurchased: row.total_purchased ?? 0,
      totalPaid: row.total_paid ?? 0,
      pendingAmount: row.pending_amount ?? 0,
    })),
    total: count ?? 0,
    page,
    pageSize,
  }
}

export type ClientDetail = ClientListItem & {
  notes: string | null
  createdAt: string
  /** El traspaso que lo creó (V2-P-15): un cliente que atendía otro vendedor. */
  handoverId: string | null
}

export async function getClientDetail(clientId: string): Promise<ClientDetail | null> {
  const supabase = await createClient()

  const [{ data: balances, error: balancesError }, { data: client, error: clientError }] =
    await Promise.all([
      supabase.from('v_client_balances').select('*').eq('client_id', clientId).maybeSingle(),
      supabase
        .from('clients')
        .select('notes, created_at, handover_id')
        .eq('id', clientId)
        .maybeSingle(),
    ])

  if (balancesError) throw balancesError
  if (clientError) throw clientError
  if (!balances || !client) return null

  const sellerNames = await sellerNameMap()

  return {
    id: balances.client_id ?? clientId,
    name: balances.name ?? '',
    alias: balances.alias,
    phone: balances.phone ?? '',
    email: balances.email,
    sellerId: balances.seller_id ?? '',
    sellerName: sellerNames.get(balances.seller_id ?? '') ?? 'Vendedor',
    archivedAt: balances.archived_at,
    ticketsCount: balances.tickets_count ?? 0,
    totalPurchased: balances.total_purchased ?? 0,
    totalPaid: balances.total_paid ?? 0,
    pendingAmount: balances.pending_amount ?? 0,
    notes: client.notes,
    createdAt: client.created_at,
    handoverId: client.handover_id,
  }
}

/**
 * Solo el NOMBRE de un cliente, para rotular un filtro —«Solo los premios de Ana
 * Torres», D-208— sin traer su saldo ni su historial, que `getClientDetail`
 * lee en tres consultas. Incluye a un cliente archivado: su historial se
 * conserva. Por RLS, uno ajeno responde `null`, igual que uno inexistente.
 */
export async function getClientName(
  clientId: string,
): Promise<{ id: string; name: string } | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('clients')
    .select('id, name')
    .eq('id', clientId)
    .maybeSingle()

  if (error) throw error
  return data ? { id: data.id, name: data.name } : null
}

export type ClientOption = {
  id: string
  name: string
  alias: string | null
  phone: string
}

/**
 * Tope del desplegable «Cliente» de los filtros de boletas.
 *
 * Ese desplegable NO tiene buscador: es una lista fija, asi que su tope es un
 * limite real de lo que se puede filtrar. Se conserva el que ya tenia (200)
 * para no recortar nada al pasar los selectores a busqueda en servidor; que un
 * desplegable fijo tenga techo es una limitacion anterior y aparte (I-037).
 */
export const CLIENT_FILTER_OPTIONS_LIMIT = 200

/**
 * Clientes elegibles para asignar una boleta.
 *
 * Excluye los archivados (BR-C07) y, por RLS, un vendedor solo obtiene los
 * suyos.
 *
 * Sin `search` devuelve el PRIMER bloque alfabetico, que es lo que se ve al
 * abrir el dialogo. Con `search` la consulta va a la base de datos entera: ese
 * es el punto. Antes se traian 200 clientes al navegador y se filtraban en
 * memoria, asi que a partir del cliente 201 no habia forma de encontrarlo
 * (I-036) — y el vendedor no recibia ningun aviso de que faltaban.
 *
 * `sellerId` ACOTA a una cartera concreta (D-168). Hace falta en el portal
 * administrativo: alli la RLS devuelve los clientes de toda la organizacion, y
 * al corregir el cliente de una boleta solo valen los del vendedor de ESA
 * boleta (BR-C05). Es un filtro de usabilidad, no una frontera: quien elige el
 * valor es el servidor, y `reassign_ticket_client` lo vuelve a comprobar.
 */
export async function listClientOptions(
  search?: string,
  limit = SEARCH_OPTIONS_LIMIT,
  scope?: { sellerId?: string },
): Promise<ClientOption[]> {
  const supabase = await createClient()
  let query = supabase.from('clients').select('id, name, alias, phone').is('archived_at', null)

  if (scope?.sellerId) query = query.eq('seller_id', scope.sellerId)

  const needle = search ? sanitizeSearch(search) : ''
  if (needle !== '') query = query.ilike('search_text', `%${needle}%`)

  const { data, error } = await query.order('name', { ascending: true }).limit(limit)

  if (error) throw error

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    alias: row.alias,
    phone: row.phone,
  }))
}

async function sellerNameMap(): Promise<Map<string, string>> {
  const members = await listOrgMembers(['owner', 'admin', 'seller'])
  return new Map(members.map((member) => [member.profileId, member.fullName]))
}
