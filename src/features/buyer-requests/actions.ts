'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import type { ActionResult, ActionResultWith } from '@/lib/action-result'
import { authorizeAction, authorizeCapability } from '@/lib/auth/guards'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { mapPgError } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'

import { BUYER_OPERATION_MAX_LINES } from '@/features/buyers/rules'

/**
 * Atender boletas de una solicitud (BR-Y20..BR-Y24). La operacion entera es UNA
 * transaccion en la base (`seller_process_buyer_request`): o queda todo —las
 * ventas, el abono y el estado de cada boleta— o no queda nada. El identificador
 * lo genera la pantalla al abrir el resumen y lo repite si hay que reintentar:
 * la base no vende, no cobra ni audita dos veces la misma operacion.
 */

const lineSchema = z.object({
  lineId: z.uuid(),
  action: z.enum(['assign', 'return']),
  amount: z.number().int().min(0).max(999_999_999_999).default(0),
  salePrice: z.number().int().min(1).max(999_999_999_999).nullable().default(null),
})

const processSchema = z.object({
  requestId: z.uuid(),
  operationId: z.uuid(),
  lines: z.array(lineSchema).min(1).max(BUYER_OPERATION_MAX_LINES),
  clientMode: z.enum(['linked', 'new', 'existing']).nullable(),
  clientId: z.uuid().nullable(),
  paymentDate: z.iso.date().nullable(),
  paymentMethod: z.enum(['cash', 'transfer', 'other']),
  notes: z.string().max(500).nullable(),
})

export type ProcessBuyerRequestInput = z.input<typeof processSchema>

export type ProcessBuyerRequestResult = {
  outcome: 'processed' | 'already_processed'
  assignedCount: number
  returnedCount: number
  receivedTotal: number
  paymentId: string | null
  clientId: string | null
  pendingCount: number
}

export async function processBuyerRequest(
  input: unknown,
): Promise<ActionResultWith<ProcessBuyerRequestResult>> {
  if (!buyerPortalEnabled())
    return { error: 'Las compras desde el catálogo todavía no están disponibles.' }
  const auth = await authorizeAction(['seller'])
  if ('error' in auth) return auth

  const parsed = processSchema.safeParse(input)
  if (!parsed.success) return { error: 'Revisa las boletas y los valores de la operación.' }
  const data = parsed.data

  const supabase = await createClient()
  const { data: rows, error } = await supabase.rpc('seller_process_buyer_request', {
    p_request_id: data.requestId,
    p_operation_id: data.operationId,
    p_lines: data.lines.map((line) => ({
      line_id: line.lineId,
      action: line.action,
      amount: line.action === 'assign' ? line.amount : 0,
      sale_price: line.action === 'assign' ? line.salePrice : null,
    })),
    p_client_mode: data.clientMode ?? undefined,
    p_client_id: data.clientId ?? undefined,
    p_payment_date: data.paymentDate ?? undefined,
    p_payment_method: data.paymentMethod,
    p_payment_notes: data.notes?.trim() ? data.notes.trim() : undefined,
  })
  if (error) return { error: mapPgError(error) }
  const row = rows?.[0]
  if (!row) return { error: 'Ocurrió un error. Intenta de nuevo.' }

  revalidatePath('/seller/carritos')
  revalidatePath(`/seller/carritos/${data.requestId}`)
  revalidatePath('/seller/tickets')
  // Confirmar una venta mueve también la cartera y el dinero (BR-Y76): quien
  // vaya después a sus clientes, sus pagos o su panel los encuentra al día.
  revalidatePath('/seller/clients')
  revalidatePath('/seller/payments')
  revalidatePath('/seller/dashboard')

  return {
    ok: true,
    data: {
      outcome: row.outcome === 'already_processed' ? 'already_processed' : 'processed',
      assignedCount: row.assigned_count,
      returnedCount: row.returned_count,
      receivedTotal: Number(row.received_total),
      paymentId: row.payment_id,
      clientId: row.client_id,
      pendingCount: row.pending_count,
    },
  }
}

const reservationSettingsSchema = z.object({
  raffleId: z.uuid(),
  durationMinutes: z
    .number()
    .int()
    .min(5, 'La reserva debe durar entre 5 y 180 minutos.')
    .max(180, 'La reserva debe durar entre 5 y 180 minutos.'),
  extensionMinutes: z
    .number()
    .int()
    .min(5, 'Cada prórroga debe durar entre 5 y 180 minutos.')
    .max(180, 'Cada prórroga debe durar entre 5 y 180 minutos.')
    .nullable(),
  maxExtensions: z
    .number()
    .int()
    .min(0, 'Las prórrogas deben estar entre 0 y 10.')
    .max(10, 'Las prórrogas deben estar entre 0 y 10.'),
  reviewHours: z
    .number()
    .int()
    .min(1, 'El plazo para revisar un pago debe estar entre 1 y 168 horas.')
    .max(168, 'El plazo para revisar un pago debe estar entre 1 y 168 horas.'),
})

/**
 * La reserva de las solicitudes de una rifa (BR-Y11): solo el Dueño
 * (`raffles.holds.manage`), y vale para las solicitudes nuevas. La prorroga
 * automatica no se enciende desde aqui: sus parametros se guardan para mas
 * adelante y la base impide activarla.
 */
export async function saveReservationSettings(input: unknown): Promise<ActionResult> {
  if (!buyerPortalEnabled())
    return { error: 'Las compras desde el catálogo todavía no están disponibles.' }
  const auth = await authorizeCapability('raffles.holds.manage', {
    roles: ['owner', 'admin'],
    deniedMessage: 'No tienes permiso para cambiar la reserva del catálogo de esta rifa.',
  })
  if ('error' in auth) return auth

  const parsed = reservationSettingsSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Revisa los valores.' }

  const supabase = await createClient()
  const { error } = await supabase.rpc('set_raffle_public_reservation_settings', {
    p_raffle_id: parsed.data.raffleId,
    p_duration_minutes: parsed.data.durationMinutes,
    p_extension_minutes: parsed.data.extensionMinutes ?? undefined,
    p_max_extensions: parsed.data.maxExtensions,
  })
  if (error) return { error: mapPgError(error) }
  // El plazo de revisión (BR-Y48) es otra regla de la misma reserva: se guarda después, y un
  // fallo aquí lo dice sin deshacer lo anterior —guardar otra vez deja las dos como se pidió—.
  const review = await supabase.rpc('set_raffle_payment_review_minutes', {
    p_raffle_id: parsed.data.raffleId,
    p_review_minutes: parsed.data.reviewHours * 60,
  })
  if (review.error) return { error: mapPgError(review.error) }
  revalidatePath(`/owner/raffles/${parsed.data.raffleId}`)
  return { ok: true }
}

const flagSchema = z.object({ requestId: z.uuid() })

/**
 * «No encuentro el pago» (BR-Y70, D-275): el vendedor marca una compra con el
 * pago avisado. La base la pasa a Requiere atención, conserva sus boletas y no
 * registra ni libera nada; el comprador lee que revise o reenvíe el comprobante.
 * Devuelve lo que de verdad pasó: si entre tanto se cerró o ya estaba marcada,
 * se dice eso.
 */
export async function flagBuyerRequest(
  input: unknown,
): Promise<ActionResultWith<{ outcome: string }>> {
  if (!buyerPortalEnabled())
    return { error: 'Las compras desde el catálogo todavía no están disponibles.' }
  const auth = await authorizeAction(['seller'])
  if ('error' in auth) return auth

  const parsed = flagSchema.safeParse(input)
  if (!parsed.success) return { error: 'No encontramos esta compra.' }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_flag_buyer_request', {
    p_request_id: parsed.data.requestId,
  })
  if (error) return { error: mapPgError(error) }
  const outcome = data?.[0]?.outcome
  if (!outcome) return { error: 'Ocurrió un error. Intenta de nuevo.' }

  revalidatePath('/seller/carritos')
  revalidatePath(`/seller/carritos/${parsed.data.requestId}`)
  return { ok: true, data: { outcome } }
}

/**
 * «Resolver sin venta» (V2-P-18, 0099): una boleta de una compra con el pago
 * avisado. La base decide qué resolución cabe —«No encuentro el pago» antes,
 * las confirmaciones, la devolución pendiente— y la boleta solo vuelve al
 * catálogo cuando la resolución lo permite. Aquí solo se valida la forma.
 */
const resolveSchema = z.object({
  requestId: z.uuid(),
  operationId: z.uuid(),
  lineId: z.uuid(),
  kind: z.enum([
    'payment_not_found',
    'receipt_incorrect',
    'agreed_cancellation',
    'refund_pending',
    'refund_done',
  ]),
  reason: z
    .string()
    .trim()
    .min(3, 'Escribe el motivo.')
    .max(500, 'El motivo puede tener hasta 500 caracteres.'),
  accountsReviewed: z.boolean(),
  noMoney: z.boolean(),
  evidence: z
    .string()
    .trim()
    .max(300, 'La referencia de la devolución puede tener hasta 300 caracteres.')
    .optional(),
})

export type ResolveWithoutSaleKind = z.infer<typeof resolveSchema>['kind']

export async function resolveWithoutSale(
  input: unknown,
): Promise<ActionResultWith<{ outcome: string }>> {
  if (!buyerPortalEnabled())
    return { error: 'Las compras desde el catálogo todavía no están disponibles.' }
  const auth = await authorizeAction(['seller'])
  if ('error' in auth) return auth

  const parsed = resolveSchema.safeParse(input)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Revisa los datos de la resolución.' }
  }
  const values = parsed.data

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_resolve_without_sale', {
    p_request_id: values.requestId,
    p_operation_id: values.operationId,
    p_line_id: values.lineId,
    p_kind: values.kind,
    p_reason: values.reason,
    p_accounts_reviewed: values.accountsReviewed,
    p_no_money: values.noMoney,
    p_evidence: values.kind === 'refund_done' ? values.evidence : undefined,
  })
  if (error) return { error: mapPgError(error) }
  const outcome = data?.[0]?.outcome
  if (!outcome) return { error: 'Ocurrió un error. Intenta de nuevo.' }

  revalidatePath('/seller/carritos')
  revalidatePath(`/seller/carritos/${values.requestId}`)
  return { ok: true, data: { outcome } }
}
