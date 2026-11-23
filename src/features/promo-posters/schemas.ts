import { z } from 'zod'

import { PROMO_ASSET_SLOTS, promoTextProblem, type PromoTextField } from './rules'

/**
 * Lo que aceptan las Server Actions de la boleta promocional (D-268). La rifa y
 * la versión viajan como identificadores, nunca la organización: la base la
 * deduce de la versión y de la sesión (`docs/SECURITY.md` §5).
 */

function promoText(field: PromoTextField) {
  return z.string().superRefine((value, context) => {
    const problem = promoTextProblem(field, value)
    if (problem) context.addIssue({ code: 'custom', message: problem })
  })
}

export const createPromoVersionSchema = z.object({
  raffleId: z.uuid(),
  sourceVersionId: z.uuid().nullable(),
  requestKey: z.uuid(),
})

export const updatePromoTextsSchema = z.object({
  raffleId: z.uuid(),
  versionId: z.uuid(),
  kicker: promoText('kicker'),
  dailyLabel: promoText('daily_label'),
  weeklyLabel: promoText('weekly_label'),
})

export type UpdatePromoTextsInput = z.infer<typeof updatePromoTextsSchema>

export const promoAssetSlotSchema = z.object({
  raffleId: z.uuid(),
  versionId: z.uuid(),
  slot: z.enum(PROMO_ASSET_SLOTS),
})

export const activatePromoVersionSchema = z.object({
  raffleId: z.uuid(),
  versionId: z.uuid(),
  expectedActiveId: z.uuid().nullable(),
})
