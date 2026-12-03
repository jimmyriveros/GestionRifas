import 'server-only'

import { createClient } from '@/lib/supabase/server'

import { parseOverview, type HandoverOverview, type ProtectedItem } from './types'

/**
 * Lecturas del traspaso (V2-P-15). Las dos piden la capacidad
 * `sellers.handover` EN LA BASE (`seller_handover_org`): sin ella responden con
 * un error de permiso, y la pantalla no enseña nada.
 */

/** Los recuentos de la ficha y de la pantalla del traspaso, sin quién recibe. */
export async function readHandoverOverview(
  organizationId: string,
  sellerId: string,
): Promise<HandoverOverview | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_handover_overview', {
    p_organization_id: organizationId,
    p_seller_id: sellerId,
  })
  if (error) {
    // Sin la capacidad, o el vendedor no es de esta organización: no hay nada que enseñar.
    if (error.code === '42501' || error.code === '22P02') return null
    throw new Error(error.message)
  }
  return parseOverview(data)
}

/** Lo protegido, compra por compra: referencia, rifa, números y valor. Ningún cliente. */
export async function listHandoverProtected(
  organizationId: string,
  sellerId: string,
): Promise<ProtectedItem[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_handover_protected', {
    p_organization_id: organizationId,
    p_seller_id: sellerId,
  })
  if (error) {
    if (error.code === '42501' || error.code === '22P02') return []
    throw new Error(error.message)
  }
  return (data ?? []).map((row) => ({
    kind: row.kind === 'installment' ? 'installment' : 'purchase',
    id: row.item_id,
    reference: row.reference,
    raffleName: row.raffle_name,
    numbers: row.numbers,
    ticketCount: row.ticket_count,
    ticketTotal: row.ticket_total,
    stage: row.stage,
    declaredAt: row.declared_at,
    refundPending: row.refund_pending === true,
  }))
}

/**
 * Del vendedor que recibe: lo abonado antes de que atendiera cada boleta
 * heredada. Sin cliente, las de toda su cartera (el panel).
 */
export async function readInheritedTickets(
  clientId?: string,
): Promise<Map<string, { paidBefore: number }>> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc(
    'seller_inherited_tickets',
    clientId ? { p_client_id: clientId } : {},
  )
  if (error) throw new Error(error.message)
  return new Map((data ?? []).map((row) => [row.ticket_id, { paidBefore: row.paid_before }]))
}

export type ContactTicket = {
  ticketId: string
  raffleName: string
  numberGroupCount: number
  dailyNumber: string | null
  weeklyNumber: string | null
  clearanceDeliveredAt: string | null
  clearanceAssumedDelivered: boolean
}

/** Del vendedor que recibe: las pagadas de otro que solo atiende (BR-TP10). */
export async function listContactTickets(clientId: string): Promise<ContactTicket[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_contact_tickets', { p_client_id: clientId })
  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => ({
    ticketId: row.ticket_id,
    raffleName: row.raffle_name,
    numberGroupCount: row.number_group_count,
    dailyNumber: row.daily_number,
    weeklyNumber: row.weekly_number,
    clearanceDeliveredAt: row.clearance_receipt_delivered_at,
    clearanceAssumedDelivered: row.clearance_receipt_assumed_delivered === true,
  }))
}

/**
 * Otro cliente DEL MISMO VENDEDOR con el mismo teléfono (los últimos diez
 * dígitos): «Puede ser la misma persona que …» (BR-TP14). No se une nada solo; la
 * RLS ya acota a su cartera.
 */
export async function findSamePhoneClient(
  clientId: string,
  phone: string,
): Promise<{ id: string; name: string } | null> {
  const digits = phone.replace(/[^0-9]/g, '').slice(-10)
  if (digits.length < 7) return null
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('clients')
    .select('id, name, phone')
    .neq('id', clientId)
    .is('archived_at', null)
    .ilike('phone', `%${digits.slice(-4)}`)
    .limit(50)
  if (error) throw new Error(error.message)
  const match = (data ?? []).find(
    (row) => (row.phone ?? '').replace(/[^0-9]/g, '').slice(-10) === digits,
  )
  return match ? { id: match.id, name: match.name } : null
}
