import { z } from 'zod'

/**
 * Validacion de pagos y abonos (CLAUDE.md 18, BR-F02..BR-F06).
 *
 * El dinero son PESOS ENTEROS: `int()` no es cosmetico, impide que llegue un
 * decimal desde el navegador (BR-P02).
 */

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Selecciona una fecha válida.')

const money = z
  .number({ error: 'Ingresa un valor.' })
  .int('El valor debe ser un número entero de pesos.')
  .positive('El valor debe ser mayor que cero.')
  .max(1_000_000_000, 'El valor es demasiado alto.')

/**
 * El mismo dinero, pero admitiendo el cero (BR-F16, D-158).
 *
 * SOLO sirve para CORREGIR un abono que ya existe: dejarlo en $0 es como se
 * deshace uno aplicado a la boleta equivocada. Registrar un abono nuevo sigue
 * usando `money`, que exige mayor que cero (BR-F03).
 */
const moneyOrZero = z
  .number({ error: 'Ingresa un valor.' })
  .int('El valor debe ser un número entero de pesos.')
  .nonnegative('El valor no puede ser negativo.')
  .max(1_000_000_000, 'El valor es demasiado alto.')

export const paymentMethodSchema = z.enum(['cash', 'transfer', 'other'])

export const paymentAllocationSchema = z.object({
  ticketId: z.uuid('Boleta no válida.'),
  amount: money,
})
export type PaymentAllocationInput = z.infer<typeof paymentAllocationSchema>

export const createPaymentSchema = z
  .object({
    /** V2-P-17 (0098): uno por abono, el mismo en cada reintento. */
    operationId: z.uuid('Falta el identificador de la operación. Vuelve a cargar la página.'),
    /** «Registrar otro abono»: la respuesta a «¿Es un nuevo abono?». */
    confirmNew: z.boolean().default(false),
    clientId: z.uuid('Selecciona un cliente.'),
    totalAmount: money,
    paymentDate: isoDate,
    paymentMethod: paymentMethodSchema,
    notes: z.string().trim().max(500, 'Las notas no pueden superar 500 caracteres.'),
    allocations: z
      .array(paymentAllocationSchema)
      .min(1, 'Reparte el abono entre al menos una boleta.'),
  })
  // BR-F05: el reparto debe cuadrar EXACTAMENTE con el total. La RPC lo vuelve
  // a comprobar dentro de la transaccion; esto solo adelanta el mensaje.
  .refine(
    (data) => data.allocations.reduce((sum, item) => sum + item.amount, 0) === data.totalAmount,
    {
      message: 'La suma de lo repartido debe ser igual al valor del abono.',
      path: ['allocations'],
    },
  )
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>

/**
 * Corregir el valor de UN abono activo (D-134, BR-F16).
 *
 * `expectedAmount` es el valor que la pantalla estaba mostrando: la RPC lo
 * compara con el de la fila bloqueada y rechaza si otro cambio llego antes.
 *
 * Los dos aceptan cero (D-158): el nuevo valor porque asi se deshace un abono
 * aplicado a la boleta equivocada, y el esperado porque un abono ya corregido
 * a $0 se puede volver a subir.
 */
export const updatePaymentAllocationSchema = z.object({
  paymentId: z.uuid('Pago no válido.'),
  ticketId: z.uuid('Boleta no válida.'),
  amount: moneyOrZero,
  expectedAmount: moneyOrZero,
})
export type UpdatePaymentAllocationInput = z.infer<typeof updatePaymentAllocationSchema>
