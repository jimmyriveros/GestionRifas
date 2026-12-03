import { z } from 'zod'

import { paymentMethodSchema } from '@/features/payments/schemas'

import { HANDOVER_COPY, HANDOVER_GROUPS } from './copy'

/**
 * La forma de lo que llega a las acciones del traspaso (V2-P-15). Solo la
 * FORMA: quién puede, en qué estado y con qué dinero lo decide la base
 * (`seller_handover_*`, 0101), en una transacción.
 */

const invalid = HANDOVER_COPY.errors.invalid

const groupsSchema = z
  .array(z.enum(HANDOVER_GROUPS))
  .max(HANDOVER_GROUPS.length)
  .transform((groups) => [...new Set(groups)])

export const handoverPreviewSchema = z.object({
  sellerId: z.uuid(invalid),
  toSellerId: z.uuid(invalid).nullable(),
  groups: groupsSchema,
  manualAuthorized: z.boolean(),
})

export const handoverApplySchema = z.object({
  operationId: z.uuid(invalid),
  sellerId: z.uuid(invalid),
  toSellerId: z.uuid(invalid),
  groups: groupsSchema.refine((groups) => groups.length > 0, HANDOVER_COPY.summary.chooseGroup),
  manualAuthorized: z.boolean(),
})

export const handoverResolveSchema = z
  .object({
    operationId: z.uuid(invalid),
    sellerId: z.uuid(invalid),
    kind: z.enum(['purchase', 'installment']),
    itemId: z.uuid(invalid),
    decision: z.enum(['keep', 'close', 'confirm', 'register']),
    note: z.string().trim().max(500).optional(),
    amount: z.number().int().positive().max(1_000_000_000).optional(),
    paymentMethod: paymentMethodSchema.optional(),
    paymentDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    noMoneyConfirmed: z.boolean().optional(),
  })
  .refine(
    (value) =>
      (value.kind === 'purchase' && value.decision !== 'register') ||
      (value.kind === 'installment' && value.decision !== 'confirm'),
    invalid,
  )

export type HandoverPreviewInput = z.infer<typeof handoverPreviewSchema>
export type HandoverApplyInput = z.infer<typeof handoverApplySchema>
export type HandoverResolveInput = z.infer<typeof handoverResolveSchema>
