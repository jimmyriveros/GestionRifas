import { z } from 'zod'

import { BUYER_COPY } from './copy'
import {
  BUYER_CART_MERGE_MAX_ITEMS,
  BUYER_PHONE_COUNTRIES,
  buyerNameProblem,
  buyerPhoneProblem,
  normalizeBuyerName,
  toE164,
} from './rules'

/**
 * Los formularios del portal del comprador. Los mensajes son los de
 * `rules.ts`, que son los mismos que responde la base (BR-Y02..BR-Y04).
 */

const passwordField = z
  .string()
  .min(8, 'Debe tener al menos 8 caracteres.')
  .max(72, 'Debe tener como máximo 72 caracteres.')

const countryField = z.enum(
  BUYER_PHONE_COUNTRIES.map((country) => country.code) as [string, ...string[]],
  { message: 'Elige el país de tu celular.' },
)

/** Lo que el visitante eligio sin sesion, por catalogo. */
export const localCartItemSchema = z.object({
  slug: z.string().min(3).max(80),
  daily: z.string().regex(/^[0-9]{1,4}$/),
  weekly: z
    .string()
    .regex(/^[0-9]{1,4}$/)
    .nullable(),
})
export type LocalCartItem = z.infer<typeof localCartItemSchema>

export const localCartItemsSchema = z.array(localCartItemSchema).max(BUYER_CART_MERGE_MAX_ITEMS)

export const buyerRegisterSchema = z
  .object({
    fullName: z.string().transform(normalizeBuyerName),
    // Obligatorio, y se limpia ANTES de validar, como en `users/schemas.ts`: sin
    // espacios por fuera y en minusculas, que es como la base guarda la copia
    // (`buyer_accounts_email`). Sin equivalencias de alias, puntos ni proveedores
    // (D-265). Escrito al reves, un correo con un espacio al final se rechazaba.
    email: z
      .string({ message: 'Ingresa un correo válido.' })
      .trim()
      .toLowerCase()
      .pipe(z.email('Ingresa un correo válido.')),
    country: countryField,
    phone: z.string(),
    password: passwordField,
    confirmPassword: passwordField,
    acceptTerms: z.boolean(),
    acceptPrivacy: z.boolean(),
    marketing: z.boolean(),
    next: z.string().optional(),
    cart: localCartItemsSchema.optional(),
  })
  .superRefine((data, context) => {
    const name = buyerNameProblem(data.fullName)
    if (name) context.addIssue({ code: 'custom', path: ['fullName'], message: name })
    const phone = buyerPhoneProblem(toE164(data.phone, data.country))
    if (phone) context.addIssue({ code: 'custom', path: ['phone'], message: phone })
    if (data.password !== data.confirmPassword) {
      context.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: BUYER_COPY.register.passwordsDontMatch,
      })
    }
    if (!data.acceptTerms || !data.acceptPrivacy) {
      context.addIssue({
        code: 'custom',
        path: ['acceptTerms'],
        message: BUYER_COPY.register.acceptRequired,
      })
    }
  })
export type BuyerRegisterInput = z.input<typeof buyerRegisterSchema>

export const buyerLoginSchema = z.object({
  identifier: z.string().max(200),
  password: z.string().min(1, 'Ingresa tu contraseña.'),
  next: z.string().optional(),
})
export type BuyerLoginInput = z.infer<typeof buyerLoginSchema>

export const buyerRecoverySchema = z.object({
  identifier: z.string().max(200),
})

export const buyerNewPasswordSchema = z
  .object({ password: passwordField, confirmPassword: passwordField })
  .refine((data) => data.password === data.confirmPassword, {
    message: BUYER_COPY.register.passwordsDontMatch,
    path: ['confirmPassword'],
  })

export const buyerProfileSchema = z
  .object({
    fullName: z.string().transform(normalizeBuyerName),
    country: countryField,
    phone: z.string(),
  })
  .superRefine((data, context) => {
    const name = buyerNameProblem(data.fullName)
    if (name) context.addIssue({ code: 'custom', path: ['fullName'], message: name })
    const phone = buyerPhoneProblem(toE164(data.phone, data.country))
    if (phone) context.addIssue({ code: 'custom', path: ['phone'], message: phone })
  })
export type BuyerProfileInput = z.input<typeof buyerProfileSchema>

export const buyerActivateSchema = buyerProfileSchema.and(
  z.object({
    acceptTerms: z.boolean(),
    acceptPrivacy: z.boolean(),
    marketing: z.boolean(),
    next: z.string().optional(),
  }),
)
export type BuyerActivateInput = z.input<typeof buyerActivateSchema>
