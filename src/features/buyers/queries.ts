import 'server-only'

import type {
  BuyerLineStatus,
  BuyerRequestState,
  PaymentMethod,
  TicketPaymentStatus,
} from '@/lib/constants'
import { createClient } from '@/lib/supabase/server'
import { numberFormatFromRow, type RaffleNumberFormat } from '@/lib/ticket-number-format'

import type { RequestPaymentAccount } from './request-payment'

/**
 * Lecturas del portal del comprador (D-263). Todas por funciones de la 0085: las
 * tablas no conceden nada a una sesion, y lo que el comprador ve lo decide el
 * tipo de retorno de esas funciones —sin notas, sin cartera, sin la venta
 * posterior a otra persona—, no lo que esta pantalla elija pintar.
 */

export const BUYER_PAGE_SIZE = 20
export const CART_PAGE_SIZE = 50

type FormatRow = {
  number_group_count: number
  first_group_name: string
  first_group_digits: number
  second_group_name: string | null
  second_group_digits: number | null
}

function formatOf(row: FormatRow): RaffleNumberFormat {
  return numberFormatFromRow(row)
}

// ---------------------------------------------------------------------------
// Carritos
// ---------------------------------------------------------------------------

export type BuyerCart = {
  id: string
  catalogSlug: string | null
  catalogOpen: boolean
  sellerName: string
  sellerAlias: string | null
  sellerWhatsapp: string | null
  organizationName: string
  raffleName: string
  ticketPrice: number
  itemCount: number
  availableCount: number
  numberFormat: RaffleNumberFormat
  reservationMinutes: number
  updatedAt: string
}

export async function listBuyerCarts(cartId?: string): Promise<BuyerCart[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_cart_list', { p_cart_id: cartId })
  if (error) throw error
  return (data ?? []).map((row) => ({
    id: row.cart_id,
    catalogSlug: row.catalog_slug,
    catalogOpen: row.catalog_open,
    sellerName: row.seller_name,
    sellerAlias: row.seller_alias,
    sellerWhatsapp: row.seller_whatsapp,
    organizationName: row.organization_name,
    raffleName: row.raffle_name,
    ticketPrice: Number(row.ticket_price),
    itemCount: Number(row.item_count),
    availableCount: Number(row.available_count),
    numberFormat: formatOf(row),
    reservationMinutes: row.reservation_minutes,
    updatedAt: row.updated_at,
  }))
}

export type BuyerCartItem = {
  id: string
  dailyNumber: string
  weeklyNumber: string | null
  available: boolean
}

export async function listBuyerCartItems(
  cartId: string,
  page: number,
): Promise<{ items: BuyerCartItem[]; total: number }> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_cart_item_list', {
    p_cart_id: cartId,
    p_limit: CART_PAGE_SIZE,
    p_offset: (Math.max(page, 1) - 1) * CART_PAGE_SIZE,
  })
  if (error) throw error
  const rows = data ?? []
  return {
    items: rows.map((row) => ({
      id: row.item_id,
      dailyNumber: row.daily_number,
      weeklyNumber: row.weekly_number,
      available: row.availability === 'available',
    })),
    total: Number(rows[0]?.total_count ?? 0),
  }
}

/** Cuales de las boletas que se ven en un catalogo ya estan en el carrito, y cuantas tiene. */
export async function catalogCartMarks(
  slug: string,
  numbers: { daily: string; weekly: string | null }[],
): Promise<{ keys: string[]; count: number }> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_cart_marks', {
    p_slug: slug,
    p_numbers: numbers,
  })
  if (error) return { keys: [], count: 0 }
  const rows = data ?? []
  return {
    keys: rows
      .filter((row) => row.daily_number !== null)
      .map((row) => numbersKey(row.daily_number!, row.weekly_number)),
    count: Number(rows[0]?.cart_count ?? 0),
  }
}

/** La clave con la que el catalogo reconoce una boleta: sus numeros. */
export function numbersKey(daily: string, weekly: string | null): string {
  return weekly === null ? daily : `${daily}/${weekly}`
}

// ---------------------------------------------------------------------------
// Solicitudes
// ---------------------------------------------------------------------------

export type BuyerRequestSummary = {
  id: string
  reference: string
  sellerId: string
  sellerName: string
  sellerAlias: string | null
  organizationName: string
  raffleId: string
  raffleName: string
  lineCount: number
  assignedCount: number
  returnedCount: number
  state: BuyerRequestState
  submittedAt: string
  expiresAt: string
  serverNow: string
}

export async function listBuyerRequests(filters: {
  state?: string
  sellerId?: string
  raffleId?: string
  page: number
}): Promise<{ requests: BuyerRequestSummary[]; total: number }> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_requests_list', {
    p_state: filters.state,
    p_seller_id: filters.sellerId,
    p_raffle_id: filters.raffleId,
    p_limit: BUYER_PAGE_SIZE,
    p_offset: (Math.max(filters.page, 1) - 1) * BUYER_PAGE_SIZE,
  })
  if (error) throw error
  const rows = data ?? []
  return {
    requests: rows.map((row) => ({
      id: row.request_id,
      reference: row.reference,
      sellerId: row.seller_id,
      sellerName: row.seller_name,
      sellerAlias: row.seller_alias,
      organizationName: row.organization_name,
      raffleId: row.raffle_id,
      raffleName: row.raffle_name,
      lineCount: row.line_count,
      assignedCount: row.assigned_count,
      returnedCount: row.returned_count,
      state: row.state as BuyerRequestState,
      submittedAt: row.submitted_at,
      expiresAt: row.expires_at,
      serverNow: row.server_now,
    })),
    total: Number(rows[0]?.total_count ?? 0),
  }
}

export type BuyerRequestDetail = {
  id: string
  reference: string
  sellerName: string
  sellerAlias: string | null
  sellerWhatsapp: string | null
  organizationName: string
  raffleName: string
  ticketPrice: number
  numberFormat: RaffleNumberFormat
  lineCount: number
  assignedCount: number
  returnedCount: number
  reservedCount: number
  state: BuyerRequestState
  reservationMinutes: number
  submittedAt: string
  expiresAt: string
  catalogSlug: string | null
  serverNow: string
}

export async function getBuyerRequest(requestId: string): Promise<BuyerRequestDetail | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_request_detail', { p_request_id: requestId })
  if (error) throw error
  const row = data?.[0]
  if (!row) return null
  return {
    id: row.request_id,
    reference: row.reference,
    sellerName: row.seller_name,
    sellerAlias: row.seller_alias,
    sellerWhatsapp: row.seller_whatsapp,
    organizationName: row.organization_name,
    raffleName: row.raffle_name,
    ticketPrice: Number(row.ticket_price),
    numberFormat: formatOf(row),
    lineCount: row.line_count,
    assignedCount: row.assigned_count,
    returnedCount: row.returned_count,
    reservedCount: Number(row.reserved_count),
    state: row.state as BuyerRequestState,
    reservationMinutes: row.reservation_minutes,
    submittedAt: row.submitted_at,
    expiresAt: row.expires_at,
    catalogSlug: row.catalog_slug,
    serverNow: row.server_now,
  }
}

export type BuyerRequestLine = {
  id: string
  dailyNumber: string
  weeklyNumber: string | null
  status: BuyerLineStatus
  purchaseId: string | null
}

export async function listBuyerRequestLines(
  requestId: string,
  page: number,
): Promise<{ lines: BuyerRequestLine[]; total: number }> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_request_line_list', {
    p_request_id: requestId,
    p_limit: CART_PAGE_SIZE,
    p_offset: (Math.max(page, 1) - 1) * CART_PAGE_SIZE,
  })
  if (error) throw error
  const rows = data ?? []
  return {
    lines: rows.map((row) => ({
      id: row.line_id,
      dailyNumber: row.daily_number,
      weeklyNumber: row.weekly_number,
      status: row.status as BuyerLineStatus,
      purchaseId: row.purchase_id,
    })),
    total: Number(rows[0]?.total_count ?? 0),
  }
}

/**
 * Las cuentas activas del vendedor de UNA solicitud del comprador, en su orden
 * (D-267, BR-Y31). Recibe la solicitud y nada mas: el vendedor y la
 * organizacion los resuelve la base desde ella, y solo si es del comprador de
 * la sesion (`buyer_request_payment_accounts`, 0088). La fila no trae `id` ni
 * la etiqueta privada del vendedor.
 *
 * LANZA ante un error en vez de devolver una lista vacia: «no pudimos cargar
 * las cuentas» y «no tiene cuentas» son dos cosas distintas en la pantalla.
 */
export async function listBuyerRequestPaymentAccounts(
  requestId: string,
): Promise<RequestPaymentAccount[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_request_payment_accounts', {
    p_request_id: requestId,
  })
  if (error) throw error
  return (data ?? []).map((row) => ({
    sortOrder: row.sort_order,
    kind: row.kind,
    holderName: row.holder_name,
    phone: row.phone,
    bankName: row.bank_name,
    accountType: row.account_type,
    accountNumber: row.account_number,
    identifier: row.identifier,
  }))
}

/** Los primeros numeros de una solicitud, para el mensaje de WhatsApp. */
export async function requestNumbersPreview(
  requestId: string,
  limit = 20,
): Promise<{ numbers: { dailyNumber: string; weeklyNumber: string | null }[]; total: number }> {
  const supabase = await createClient()
  const { data } = await supabase.rpc('buyer_request_line_list', {
    p_request_id: requestId,
    p_limit: limit,
    p_offset: 0,
  })
  const rows = data ?? []
  return {
    numbers: rows.map((row) => ({
      dailyNumber: row.daily_number,
      weeklyNumber: row.weekly_number,
    })),
    total: Number(rows[0]?.total_count ?? 0),
  }
}

// ---------------------------------------------------------------------------
// Boletas
// ---------------------------------------------------------------------------

export type BuyerTicket = {
  purchaseId: string
  sellerId: string
  sellerName: string
  sellerAlias: string | null
  organizationName: string
  raffleId: string
  raffleName: string
  numberFormat: RaffleNumberFormat
  dailyNumber: string
  weeklyNumber: string | null
  saleDate: string
  salePrice: number
  paidAmount: number
  pendingAmount: number | null
  paymentStatus: TicketPaymentStatus | null
  isCurrent: boolean
  endedAt: string | null
  endReason: string | null
}

export async function listBuyerTickets(filters: {
  sellerId?: string
  raffleId?: string
  paymentStatus?: string
  current?: string
  page: number
}): Promise<{ tickets: BuyerTicket[]; total: number }> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_tickets', {
    p_seller_id: filters.sellerId,
    p_raffle_id: filters.raffleId,
    p_payment_status: filters.paymentStatus,
    p_current: filters.current,
    p_limit: BUYER_PAGE_SIZE,
    p_offset: (Math.max(filters.page, 1) - 1) * BUYER_PAGE_SIZE,
  })
  if (error) throw error
  const rows = data ?? []
  return {
    tickets: rows.map((row) => ({
      purchaseId: row.purchase_id,
      sellerId: row.seller_id,
      sellerName: row.seller_name,
      sellerAlias: row.seller_alias,
      organizationName: row.organization_name,
      raffleId: row.raffle_id,
      raffleName: row.raffle_name,
      numberFormat: formatOf(row),
      dailyNumber: row.daily_number,
      weeklyNumber: row.weekly_number,
      saleDate: row.sale_date,
      salePrice: Number(row.sale_price),
      paidAmount: Number(row.paid_amount),
      pendingAmount: row.pending_amount === null ? null : Number(row.pending_amount),
      paymentStatus: (row.payment_status as TicketPaymentStatus | null) ?? null,
      isCurrent: row.is_current,
      endedAt: row.ended_at,
      endReason: row.end_reason,
    })),
    total: Number(rows[0]?.total_count ?? 0),
  }
}

export type BuyerTicketDetail = Omit<BuyerTicket, 'sellerId' | 'raffleId'> & {
  sellerWhatsapp: string | null
  raffleStatus: string
  startedAt: string
  source: 'request' | 'link'
  requestReference: string | null
  requestId: string | null
}

export async function getBuyerTicket(purchaseId: string): Promise<BuyerTicketDetail | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_ticket_detail', { p_purchase_id: purchaseId })
  if (error) throw error
  const row = data?.[0]
  if (!row) return null
  return {
    purchaseId: row.purchase_id,
    sellerName: row.seller_name,
    sellerAlias: row.seller_alias,
    sellerWhatsapp: row.seller_whatsapp,
    organizationName: row.organization_name,
    raffleName: row.raffle_name,
    raffleStatus: row.raffle_status,
    numberFormat: formatOf(row),
    dailyNumber: row.daily_number,
    weeklyNumber: row.weekly_number,
    saleDate: row.sale_date,
    salePrice: Number(row.sale_price),
    paidAmount: Number(row.paid_amount),
    pendingAmount: row.pending_amount === null ? null : Number(row.pending_amount),
    paymentStatus: (row.payment_status as TicketPaymentStatus | null) ?? null,
    isCurrent: row.is_current,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    endReason: row.end_reason,
    source: row.source === 'link' ? 'link' : 'request',
    requestReference: row.request_reference,
    requestId: row.request_id,
  }
}

export type BuyerTicketPayment = {
  paymentDate: string
  amount: number
  method: PaymentMethod
  isVoided: boolean
}

export async function listBuyerTicketPayments(purchaseId: string): Promise<BuyerTicketPayment[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_ticket_payments', { p_purchase_id: purchaseId })
  if (error) throw error
  return (data ?? []).map((row) => ({
    paymentDate: row.payment_date,
    amount: Number(row.amount),
    method: row.payment_method,
    isVoided: row.is_voided,
  }))
}

export type BuyerTicketMatch = {
  lotteryCode: string
  drawNumber: string
  referenceDate: string
  winningNumber: string | null
  inConflict: boolean
  matchField: 'daily_number' | 'weekly_number'
  matchedNumber: string
  prizeTitle: string | null
  prizeDigits: string | null
}

export async function listBuyerTicketMatches(purchaseId: string): Promise<BuyerTicketMatch[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_ticket_matches', { p_purchase_id: purchaseId })
  if (error) throw error
  return (data ?? []).map((row) => ({
    lotteryCode: row.lottery_code,
    drawNumber: row.draw_number,
    referenceDate: row.reference_date,
    winningNumber: row.winning_number,
    inConflict: row.in_conflict,
    matchField: row.match_field,
    matchedNumber: row.matched_number,
    prizeTitle: row.prize_title,
    prizeDigits: row.prize_digits,
  }))
}

export type BuyerFilterOption = { id: string; label: string; detail: string }

export async function buyerFilterOptions(): Promise<{
  sellers: BuyerFilterOption[]
  raffles: BuyerFilterOption[]
}> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_filter_options')
  if (error) throw error
  const rows = data ?? []
  return {
    sellers: rows
      .filter((r) => r.kind === 'seller')
      .map((r) => ({ id: r.id, label: r.label, detail: r.detail })),
    raffles: rows
      .filter((r) => r.kind === 'raffle')
      .map((r) => ({ id: r.id, label: r.label, detail: r.detail })),
  }
}

// ---------------------------------------------------------------------------
// Compras anteriores
// ---------------------------------------------------------------------------

export type BuyerLinkProposal = {
  id: string
  sellerName: string
  sellerAlias: string | null
  organizationName: string
  proposedAt: string
  ticketCount: number
  phoneMatches: boolean
}

export async function listBuyerLinkProposals(): Promise<BuyerLinkProposal[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_link_proposals')
  if (error) throw error
  return (data ?? []).map((row) => ({
    id: row.link_id,
    sellerName: row.seller_name,
    sellerAlias: row.seller_alias,
    organizationName: row.organization_name,
    proposedAt: row.proposed_at,
    ticketCount: Number(row.ticket_count),
    phoneMatches: row.phone_matches,
  }))
}
