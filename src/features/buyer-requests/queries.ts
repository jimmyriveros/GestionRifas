import 'server-only'

import type { BuyerLineStatus, BuyerRequestState, RaffleStatus } from '@/lib/constants'
import { createClient } from '@/lib/supabase/server'
import { numberFormatFromRow, type RaffleNumberFormat } from '@/lib/ticket-number-format'

/**
 * Lecturas de «Carritos» del vendedor (D-263, BR-Y20..BR-Y24). Solo el vendedor
 * de cada solicitud la ve: lo decide la base (`seller_buyer_*`, 0085), que no
 * devuelve nada al personal, a otro vendedor ni a otra organizacion.
 */

export const SELLER_REQUESTS_PAGE_SIZE = 25
export const SELLER_REQUEST_LINES_PAGE_SIZE = 50

export type SellerRequestSummary = {
  id: string
  reference: string
  buyerName: string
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

export async function listSellerRequests(filters: {
  state?: string
  raffleId?: string
  from?: string
  to?: string
  search?: string
  page: number
}): Promise<{ requests: SellerRequestSummary[]; total: number }> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_buyer_requests', {
    p_state: filters.state,
    p_raffle_id: filters.raffleId,
    p_from: filters.from,
    p_to: filters.to,
    p_search: filters.search,
    p_limit: SELLER_REQUESTS_PAGE_SIZE,
    p_offset: (Math.max(filters.page, 1) - 1) * SELLER_REQUESTS_PAGE_SIZE,
  })
  if (error) throw error
  const rows = data ?? []
  return {
    requests: rows.map((row) => ({
      id: row.request_id,
      reference: row.reference,
      buyerName: row.buyer_name,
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

export async function countOpenSellerRequests(): Promise<number> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_buyer_requests_open_count')
  if (error) return 0
  return Number(data ?? 0)
}

export type SellerRequestDetail = {
  id: string
  reference: string
  buyerName: string
  buyerEmail: string
  buyerPhone: string
  raffleId: string
  raffleName: string
  raffleStatus: RaffleStatus
  ticketPrice: number
  minSalePrice: number
  numberFormat: RaffleNumberFormat
  lineCount: number
  assignedCount: number
  returnedCount: number
  reservedCount: number
  state: BuyerRequestState
  reservationMinutes: number
  submittedAt: string
  expiresAt: string
  clientId: string | null
  clientName: string | null
  clientLinkStatus: 'proposed' | 'active' | 'rejected' | null
  suggestedClientId: string | null
  suggestedClientName: string | null
  serverNow: string
}

export async function getSellerRequest(requestId: string): Promise<SellerRequestDetail | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_buyer_request_detail', {
    p_request_id: requestId,
  })
  if (error) throw error
  const row = data?.[0]
  if (!row) return null
  return {
    id: row.request_id,
    reference: row.reference,
    buyerName: row.buyer_name,
    buyerEmail: row.buyer_email,
    buyerPhone: row.buyer_phone,
    raffleId: row.raffle_id,
    raffleName: row.raffle_name,
    raffleStatus: row.raffle_status,
    ticketPrice: Number(row.ticket_price),
    minSalePrice: Number(row.min_sale_price),
    numberFormat: numberFormatFromRow(row),
    lineCount: row.line_count,
    assignedCount: row.assigned_count,
    returnedCount: row.returned_count,
    reservedCount: Number(row.reserved_count),
    state: row.state as BuyerRequestState,
    reservationMinutes: row.reservation_minutes,
    submittedAt: row.submitted_at,
    expiresAt: row.expires_at,
    clientId: row.client_id,
    clientName: row.client_name,
    clientLinkStatus: (row.client_link_status as SellerRequestDetail['clientLinkStatus']) ?? null,
    suggestedClientId: row.suggested_client_id,
    suggestedClientName: row.suggested_client_name,
    serverNow: row.server_now,
  }
}

export type SellerRequestLine = {
  id: string
  ticketId: string
  dailyNumber: string
  weeklyNumber: string | null
  status: BuyerLineStatus
  receivedAmount: number | null
  salePrice: number | null
  resolvedAt: string | null
  canAssign: boolean
}

export async function listSellerRequestLines(
  requestId: string,
  options: { status?: string; page: number },
): Promise<{ lines: SellerRequestLine[]; total: number }> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_buyer_request_lines', {
    p_request_id: requestId,
    p_status: options.status,
    p_limit: SELLER_REQUEST_LINES_PAGE_SIZE,
    p_offset: (Math.max(options.page, 1) - 1) * SELLER_REQUEST_LINES_PAGE_SIZE,
  })
  if (error) throw error
  const rows = data ?? []
  return {
    lines: rows.map((row) => ({
      id: row.line_id,
      ticketId: row.ticket_id,
      dailyNumber: row.daily_number,
      weeklyNumber: row.weekly_number,
      status: row.status as BuyerLineStatus,
      receivedAmount: row.received_amount === null ? null : Number(row.received_amount),
      salePrice: row.sale_price === null ? null : Number(row.sale_price),
      resolvedAt: row.resolved_at,
      canAssign: row.can_assign,
    })),
    total: Number(rows[0]?.total_count ?? 0),
  }
}

export type LinkedClientOption = { id: string; name: string; phone: string }

export async function listSellerRequestClients(requestId: string): Promise<LinkedClientOption[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_buyer_request_clients', {
    p_request_id: requestId,
  })
  if (error) throw error
  return (data ?? []).map((row) => ({
    id: row.client_id,
    name: row.client_name,
    phone: row.client_phone,
  }))
}

/** Cuales de las boletas de la pagina tienen una solicitud en curso (BR-Y14). */
export async function sellerTicketReservations(
  ticketIds: string[],
): Promise<Map<string, { requestId: string; reference: string; expiresAt: string }>> {
  if (ticketIds.length === 0) return new Map()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_ticket_reservations', {
    p_ticket_ids: ticketIds,
  })
  if (error) return new Map()
  return new Map(
    (data ?? []).map((row) => [
      row.ticket_id,
      { requestId: row.request_id, reference: row.reference, expiresAt: row.expires_at },
    ]),
  )
}

export type ReservationSettings = {
  durationMinutes: number
  autoExtensionEnabled: boolean
  extensionMinutes: number | null
  maxExtensions: number
  /** Cuánto se protege una compra con el pago declarado mientras se revisa (BR-Y48). */
  reviewMinutes: number
  isDefault: boolean
  canManage: boolean
}

/** La reserva de las solicitudes de una rifa (BR-Y11). La lee el personal; la cambia el Dueño. */
export async function getReservationSettings(
  raffleId: string,
): Promise<ReservationSettings | null> {
  const supabase = await createClient()
  const [{ data, error }, review] = await Promise.all([
    supabase.rpc('raffle_public_reservation_settings_for', { p_raffle_id: raffleId }),
    supabase.rpc('raffle_payment_review_minutes_for', { p_raffle_id: raffleId }),
  ])
  if (error) throw error
  if (review.error) throw review.error
  const row = data?.[0]
  const reviewRow = review.data?.[0]
  if (!row || !reviewRow) return null
  return {
    reviewMinutes: reviewRow.review_minutes,
    durationMinutes: row.duration_minutes,
    autoExtensionEnabled: row.auto_extension_enabled,
    extensionMinutes: row.extension_minutes,
    maxExtensions: row.max_extensions,
    isDefault: row.is_default,
    canManage: row.can_manage,
  }
}
