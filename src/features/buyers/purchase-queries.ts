import 'server-only'

import type { PurchaseStage } from '@/lib/constants'
import { createClient } from '@/lib/supabase/server'

import type { RequestPaymentAccount } from './request-payment'

/**
 * Lecturas de la experiencia unificada del comprador (D-272, 0091). Como las de
 * `queries.ts`: todo por funciones, y lo que se ve —la etapa de una compra, lo
 * que se puede hacer con ella, las cuentas del vendedor— lo decide la base.
 */

export type PurchaseInProcess = {
  requestId: string
  reference: string
  sellerName: string
  sellerAlias: string | null
  organizationName: string
  raffleName: string
  ticketPrice: number
  lineCount: number
  pendingCount: number
  assignedCount: number
  stage: PurchaseStage
  submittedAt: string
  expiresAt: string
  reviewDueAt: string | null
  cancelledBy: string | null
  closedAt: string | null
  serverNow: string
}

/** Las compras en proceso y las que se cerraron sin boletas en los últimos días. */
export async function listPurchasesInProcess(): Promise<PurchaseInProcess[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_purchases_in_process')
  if (error) throw error
  return (data ?? []).map((row) => ({
    requestId: row.request_id,
    reference: row.reference,
    sellerName: row.seller_name,
    sellerAlias: row.seller_alias,
    organizationName: row.organization_name,
    raffleName: row.raffle_name,
    ticketPrice: Number(row.ticket_price),
    lineCount: row.line_count,
    pendingCount: row.pending_count,
    assignedCount: row.assigned_count,
    stage: row.stage as PurchaseStage,
    submittedAt: row.submitted_at,
    expiresAt: row.expires_at,
    reviewDueAt: row.review_due_at,
    cancelledBy: row.cancelled_by,
    closedAt: row.closed_at,
    serverNow: row.server_now,
  }))
}

export type TicketsSummary = { confirmedCount: number; pendingAmount: number }

/** Cuántas boletas confirmadas tiene el comprador y cuánto debe por ellas, hoy. */
export async function getTicketsSummary(): Promise<TicketsSummary> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_tickets_summary')
  if (error) throw error
  const row = data?.[0]
  return {
    confirmedCount: Number(row?.confirmed_count ?? 0),
    pendingAmount: Number(row?.pending_amount ?? 0),
  }
}

export type PurchaseProgress = {
  stage: PurchaseStage
  pendingCount: number
  pendingValue: number
  paymentDeclaredAt: string | null
  reviewDueAt: string | null
  cancelledBy: string | null
  canDeclare: boolean
  canCancel: boolean
  catalogOpen: boolean
  /** Por qué requiere atención: `payment_not_found` si el vendedor no encontró el pago. */
  attentionReason: string | null
  serverNow: string
}

/** La etapa de una compra y lo que el comprador puede hacer con ella AHORA. */
export async function getPurchaseProgress(requestId: string): Promise<PurchaseProgress | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_purchase_progress', {
    p_request_id: requestId,
  })
  if (error) throw error
  const row = data?.[0]
  if (!row) return null
  return {
    stage: row.stage as PurchaseStage,
    pendingCount: row.pending_count,
    pendingValue: Number(row.pending_value),
    paymentDeclaredAt: row.payment_declared_at,
    reviewDueAt: row.review_due_at,
    cancelledBy: row.cancelled_by,
    canDeclare: row.can_declare,
    canCancel: row.can_cancel,
    catalogOpen: row.catalog_open,
    attentionReason: row.attention_reason,
    serverNow: row.server_now,
  }
}

/**
 * Las cuentas activas del vendedor de una compra en proceso o de una boleta
 * confirmada con saldo (BR-Y54). LANZA ante un error: «no pudimos cargarlas» y
 * «no tiene cuentas» son dos cosas distintas en la pantalla.
 */
export async function listPayableAccounts(
  context: { requestId: string } | { purchaseId: string },
): Promise<RequestPaymentAccount[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc(
    'buyer_payable_accounts',
    'requestId' in context
      ? { p_request_id: context.requestId }
      : { p_purchase_id: context.purchaseId },
  )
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

/** Desde cuándo hay un abono declarado sin resolver en una boleta, o `null`. */
export async function getInstallmentReport(purchaseId: string): Promise<string | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_purchase_report', {
    p_purchase_id: purchaseId,
  })
  if (error) throw error
  return data?.[0]?.declared_at ?? null
}

export type BuyerCatalog = {
  sellerName: string
  sellerAlias: string | null
  organizationName: string
  raffleName: string
  catalogSlug: string
}

/** Los catálogos, todavía publicados, de los vendedores con los que ya compró. */
export async function listBuyerCatalogs(): Promise<BuyerCatalog[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('buyer_catalogs')
  if (error) throw error
  return (data ?? []).map((row) => ({
    sellerName: row.seller_name,
    sellerAlias: row.seller_alias,
    organizationName: row.organization_name,
    raffleName: row.raffle_name,
    catalogSlug: row.catalog_slug,
  }))
}
