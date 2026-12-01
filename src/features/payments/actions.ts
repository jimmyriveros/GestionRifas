'use server'

import { revalidatePath } from 'next/cache'

import { authorizeAction } from '@/lib/auth/guards'
import { mapPgError } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'
import type { ActionResultWith } from '@/lib/action-result'
import { ticketLabel } from '@/lib/tickets'

import { createPaymentSchema, updatePaymentAllocationSchema } from './schemas'

/**
 * Server Actions de pagos.
 *
 * TODA la logica financiera vive en las RPC `create_payment` y
 * `update_payment_allocation`. Desde la 0098 el abono entra por
 * `register_payment`, que envuelve a `create_payment` con un identificador de
 * operacion (V2-P-17): el reintento de un abono ya guardado devuelve el mismo. Son atomicas por construccion (una funcion
 * PL/pgSQL es una transaccion), bloquean las filas en orden para que dos
 * abonos simultaneos no puedan sobrepasar el precio, validan el cuadre exacto
 * y auditan.
 *
 * Aqui no se suma, no se resta y no se decide ningun estado: eso seria
 * reimplementar el nucleo del negocio en TypeScript, justo lo que `CLAUDE.md`
 * 29 prohibe («evitar calculos financieros unicamente en frontend»).
 *
 * SOLO EL VENDEDOR, desde D-198. Los abonos son de su cartera (BR-Q01): el
 * personal ya no los registra, no los corrige y no los anula, y las dos RPC le
 * responden lo mismo que ante un pago ajeno. `void_payment` sigue existiendo,
 * pero solo lo ejecuta `service_role`: por eso aqui ya no hay accion de anular.
 */

function revalidatePayments(clientId?: string, ticketIds: readonly string[] = []) {
  revalidatePath('/seller/payments')
  revalidatePath('/seller/dashboard')
  revalidatePath('/seller/tickets')
  // El DETALLE de una boleta tambien cambia con cada abono: abonado, saldo
  // pendiente, estado de pago e historial. Revalidar `/seller/tickets` NO
  // alcanza a sus segmentos dinamicos, asi que hay que nombrar el patron con
  // `'page'`, igual que ya hace la asignacion (`tickets/assign/actions.ts`).
  // Las rutas literales de las boletas tocadas cubren el detalle concreto al
  // que se vuelve (D-133); el patron cubre el resto.
  revalidatePath('/seller/tickets/[ticketId]', 'page')
  // El portal administrativo no ensena ningun abono, pero si el estado de pago
  // en dos valores y sus recuentos (BR-Q04): el abono que completa el precio
  // pasa una boleta de «Sin pagar» a «Pagada».
  revalidatePath('/owner/dashboard')
  revalidatePath('/owner/tickets')
  revalidatePath('/owner/tickets/[ticketId]', 'page')
  for (const ticketId of ticketIds) {
    revalidatePath(`/seller/tickets/${ticketId}`)
    revalidatePath(`/owner/tickets/${ticketId}`)
  }
  if (clientId) {
    revalidatePath(`/seller/clients/${clientId}`)
  }
}

/** El abono igual de hace unos minutos, para preguntar «¿Es un nuevo abono?» (V2-P-17). */
export type PreviousPayment = {
  id: string
  totalAmount: number
  createdAt: string
  paymentDate: string
  tickets: { ticketId: string; label: string; amount: number }[]
}

export type CreatePaymentOutcome =
  | { status: 'saved'; id: string; balances: TicketBalanceAfter[] }
  | { status: 'duplicate'; previous: PreviousPayment | null }

/** Cómo quedó una boleta después del abono, leído de la base (BR-F08). */
export type TicketBalanceAfter = {
  ticketId: string
  salePrice: number
  paidAmount: number
  pendingAmount: number
}

export async function createPayment(
  input: unknown,
): Promise<ActionResultWith<CreatePaymentOutcome>> {
  // BR-F02: el vendedor registra los pagos de sus clientes, y desde D-198 es el
  // unico. Quien no sea vendedor de la organizacion no llega ni a la RPC.
  const auth = await authorizeAction(['seller'])
  if ('error' in auth) return auth

  const parsed = createPaymentSchema.safeParse(input)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Revisa los datos ingresados.' }
  }
  const values = parsed.data

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('register_payment', {
    p_operation_id: values.operationId,
    p_confirm_new: values.confirmNew,
    p_client_id: values.clientId,
    p_total_amount: values.totalAmount,
    p_allocations: values.allocations.map((allocation) => ({
      ticket_id: allocation.ticketId,
      amount: allocation.amount,
    })),
    p_payment_date: values.paymentDate,
    p_payment_method: values.paymentMethod,
    p_notes: values.notes === '' ? undefined : values.notes,
  })

  if (error?.code === 'RFDUP') {
    // Un abono igual hace unos minutos: no se registró nada y se pregunta.
    return {
      ok: true,
      data: { status: 'duplicate', previous: await previousPayment(supabase, error.details) },
    }
  }
  if (error) return { error: mapPgError(error) }

  // La confirmación enseña el saldo que QUEDÓ (P02.1 §12.5): se lee de la base,
  // que es quien lo calcula, después de guardar. Si esta lectura falla, el abono
  // ya está guardado: se devuelve sin saldos y la pantalla no inventa ninguno.
  const ticketIds = values.allocations.map((allocation) => allocation.ticketId)
  const { data: rows } = await supabase
    .from('v_ticket_balances')
    .select('ticket_id, sale_price, paid_amount, pending_amount')
    .in('ticket_id', ticketIds)
  const balances: TicketBalanceAfter[] = (rows ?? []).flatMap((row) =>
    row.ticket_id
      ? [
          {
            ticketId: row.ticket_id,
            salePrice: row.sale_price ?? 0,
            paidAmount: row.paid_amount ?? 0,
            pendingAmount: row.pending_amount ?? 0,
          },
        ]
      : [],
  )

  revalidatePayments(values.clientId, ticketIds)
  return { ok: true, data: { status: 'saved', id: data as string, balances } }
}

/**
 * El abono anterior, leído con la sesión del vendedor (RLS): solo puede ser uno
 * suyo. Si no se puede leer, la pregunta se hace igual, sin los detalles.
 */
async function previousPayment(
  supabase: Awaited<ReturnType<typeof createClient>>,
  paymentId: string | undefined,
): Promise<PreviousPayment | null> {
  if (!paymentId || !/^[0-9a-f-]{36}$/i.test(paymentId)) return null
  const { data } = await supabase
    .from('payments')
    .select(
      'id, total_amount, created_at, payment_date, payment_allocations(ticket_id, amount, tickets(daily_number, weekly_number))',
    )
    .eq('id', paymentId)
    .maybeSingle()
  if (!data) return null
  return {
    id: data.id,
    totalAmount: Number(data.total_amount),
    createdAt: data.created_at,
    paymentDate: data.payment_date,
    tickets: (data.payment_allocations ?? [])
      .filter((allocation) => Number(allocation.amount) > 0)
      .map((allocation) => ({
        ticketId: allocation.ticket_id,
        label: ticketLabel({
          dailyNumber: allocation.tickets?.daily_number ?? null,
          weeklyNumber: allocation.tickets?.weekly_number ?? null,
        }),
        amount: Number(allocation.amount),
      })),
  }
}

/**
 * Corregir el valor de un abono activo (BR-F16, D-134).
 *
 * Solo el vendedor dueno del cliente (D-198). La RPC lo vuelve a comprobar: no
 * basta con ocultar el boton. Un pago anulado no se toca (BR-F15). Aqui no se
 * suma ni se decide estado: `update_payment_allocation` escribe el importe y
 * los disparadores vigentes recalculan saldo, estado y ganancia.
 */
export async function updatePaymentAllocation(
  input: unknown,
): Promise<ActionResultWith<{ id: string }>> {
  const auth = await authorizeAction(['seller'])
  if ('error' in auth) return auth

  const parsed = updatePaymentAllocationSchema.safeParse(input)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Revisa los datos ingresados.' }
  }
  const values = parsed.data

  const supabase = await createClient()

  const { data: payment } = await supabase
    .from('payments')
    .select('client_id')
    .eq('id', values.paymentId)
    .maybeSingle()

  const { data, error } = await supabase.rpc('update_payment_allocation', {
    p_payment_id: values.paymentId,
    p_ticket_id: values.ticketId,
    p_amount: values.amount,
    p_expected_amount: values.expectedAmount,
  })

  if (error) return { error: mapPgError(error) }

  revalidatePayments(payment?.client_id ?? undefined, [values.ticketId])
  return { ok: true, data: { id: data as string } }
}
