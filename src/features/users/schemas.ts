import { z } from 'zod'

import {
  agreementFields,
  agreementFormFields,
  commissionModelSchema,
  requireAmountForFixed,
  requireValidCustomTiers,
} from '@/features/commissions/schemas'
import { PHONE_REGEX } from '@/lib/constants'

import { DEACTIVATION_COPY, SUSPENSION_REASON_MAX, SUSPENSION_REASON_MIN } from './deactivation'

/**
 * Alta y edicion de usuarios de la organizacion.
 *
 * El rol `owner` NO es elegible: transferir la propiedad esta fuera del MVP
 * (BR-U04) y ninguna pantalla debe poder crear un segundo dueno. La politica
 * `memberships_insert_staff` lo impide ademas en la base de datos.
 */

const fullName = z
  .string()
  .trim()
  .min(2, 'El nombre debe tener al menos 2 caracteres.')
  .max(120, 'El nombre no puede superar 120 caracteres.')

const alias = z.string().trim().max(60, 'El alias no puede superar 60 caracteres.')

// BR-U08: telefono obligatorio, alias opcional.
const phone = z.string().trim().regex(PHONE_REGEX, 'Ingresa un teléfono válido (7 a 20 dígitos).')

export const manageableRoleSchema = z.enum(['admin', 'seller'])
export type ManageableRole = z.infer<typeof manageableRoleSchema>

/**
 * Campos que muestra el formulario, iguales en alta y edicion. El correo solo
 * se envia al crear (en edicion es de solo lectura) y el rol lo fija la
 * pantalla, no la persona.
 */
export const userFormSchema = z.object({
  fullName,
  alias,
  phone,
  // Se limpia ANTES de validar. Escrito al reves —`z.email().trim()`— un correo
  // pegado con un espacio al final se rechazaba con «Ingresa un correo válido»,
  // que es un mensaje que no ayuda a arreglar nada. Importa sobre todo al
  // CORREGIR un correo mal escrito (BR-E16): ahi la gente pega, no teclea.
  email: z.string().trim().toLowerCase().pipe(z.email('Ingresa un correo válido.')),
})
export type UserFormInput = z.infer<typeof userFormSchema>

/**
 * El alta del personal. Con `seller` exige ademas el acuerdo con el que nace
 * (BR-G30, D-237): una ganancia fija o por tramos —la lista general o unos
 * personalizados—, nunca la mitad. Con `admin` esos campos se ignoran: un
 * administrador no vende.
 */
export const createUserSchema = userFormSchema
  .extend({
    role: manageableRoleSchema,
    ...agreementFields,
    commissionModel: commissionModelSchema.optional(),
  })
  .superRefine((values, ctx) => {
    if (values.role !== 'seller') return
    if (!values.commissionModel) {
      ctx.addIssue({
        code: 'custom',
        path: ['commissionModel'],
        message: 'Elige cómo se le va a pagar: una ganancia fija o por tramos.',
      })
      return
    }
    requireAmountForFixed(values, ctx)
  })
export type CreateUserInput = z.infer<typeof createUserSchema>

/**
 * El formulario compartido de alta y edicion (`UserDialog`): los datos de la
 * persona y, cuando la seccion «Cómo le vas a pagar» se dibuja, su acuerdo. Sin
 * la seccion, `commissionModel` se queda en `tiered` sin tramos y valida igual
 * que el alta de un administrador. Cada accion vuelve a validar con SU esquema.
 */
export const userDialogSchema = userFormSchema
  .extend(agreementFormFields)
  .superRefine((values, ctx) => {
    requireAmountForFixed(values, ctx)
    requireValidCustomTiers(values, ctx)
  })

export const updateUserSchema = z.object({
  profileId: z.uuid('Usuario no válido.'),
  fullName,
  alias,
  phone,
})
export type UpdateUserInput = z.infer<typeof updateUserSchema>

export const setUserActiveSchema = z.object({
  profileId: z.uuid('Usuario no válido.'),
  isActive: z.boolean(),
})
export type SetUserActiveInput = z.infer<typeof setUserActiveSchema>

export const deactivationBlockersSchema = z.object({
  profileId: z.uuid('Usuario no válido.'),
})

export const suspendUserSchema = z.object({
  profileId: z.uuid('Usuario no válido.'),
  reason: z
    .string()
    .trim()
    .min(SUSPENSION_REASON_MIN, DEACTIVATION_COPY.reasonTooShort)
    .max(SUSPENSION_REASON_MAX, DEACTIVATION_COPY.reasonTooLong),
})

export const resendInvitationSchema = z.object({
  profileId: z.uuid('Usuario no válido.'),
})

export const userFormDefaults: UserFormInput = {
  fullName: '',
  alias: '',
  phone: '',
  email: '',
}
