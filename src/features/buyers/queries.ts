import 'server-only'

import type {
  BuyerLineStatus,
  BuyerRequestState,
  PaymentMethod,
  TicketPaymentStatus,
} from '@/lib/constants'
import { createClient } from '@/lib/supabase/server'
import { numberFormatFromRow, type RaffleNumberFormat } from '@/lib/ticket-number-format'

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

export type BuyerLinePayment = {
  salePrice: number
  paidAmount: number
  status: TicketPaymentStatus
}

/**
 * El estado de pago de las boletas YA CONFIRMADAS de una compra, por línea
 * (0095, BR-Y104): lo que «Compra confirmada» dice de cada una. Es dinero del
 * propio comprador. Si la lectura falla, la pantalla sigue sin ese detalle.
 */
export async function listBuyerRequestLinePayments(
  requestId: string,
): Promise<Map<string, BuyerLinePayment>> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_request_line_payments', {
    p_request_id: requestId,
  })
  const result = new Map<string, BuyerLinePayment>()
  if (error) return result
  for (const row of data ?? []) {
    result.set(row.line_id, {
      salePrice: Number(row.sale_price),
      paidAmount: Number(row.paid_amount),
      status: row.payment_status as TicketPaymentStatus,
    })
  }
  return result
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

/**
 * Lo que el comprador sabe de su dinero en cada boleta resuelta sin venta
 * (V2-P-18, 0099): si espera una devolución o si ya se la confirmaron. Nunca el
 * motivo ni la evidencia del vendedor (`buyer_purchase_resolutions`).
 */
export async function listBuyerPurchaseResolutions(
  requestId: string,
): Promise<Map<string, 'refund_pending' | 'refund_done'>> {
  const supabase = await createClient()
  const { data } = await supabase.rpc('buyer_purchase_resolutions', { p_request_id: requestId })
  const out = new Map<string, 'refund_pending' | 'refund_done'>()
  for (const row of data ?? []) {
    if (row.state === 'refund_pending' || row.state === 'refund_done')
      out.set(row.line_id, row.state)
  }
  return out
}
