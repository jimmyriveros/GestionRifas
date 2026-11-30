'use server'

import { redirect } from 'next/navigation'

import { safeNextPath } from '@/features/auth/safe-next-path'
import type { ActionResult, ActionResultWith } from '@/lib/action-result'
import { mapPgError } from '@/lib/errors'
import { checkRateLimit, RATE_LIMITS, resetRateLimit } from '@/lib/rate-limit'
import { siteUrl } from '@/lib/site-url'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

import { BUYER_COPY } from './copy'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import {
  buyerActivateSchema,
  buyerLoginSchema,
  buyerNewPasswordSchema,
  buyerRecoverySchema,
  buyerRegisterSchema,
} from './schemas'
import { BUYER_CONSENT_VERSIONS, parseLoginIdentifier, toE164 } from './rules'

/**
 * Registro, ingreso y recuperacion del comprador (D-263, BR-Y01..BR-Y05).
 *
 * EL REGISTRO PUBLICO DE AUTH SIGUE CERRADO (D-254). La cuenta la crea ESTE
 * servidor con la clave de servicio, sin verificar, y la confirmacion del correo
 * la envia Auth con `resend({ type: 'signup' })`. Asi nadie crea por la API una
 * cuenta que no haya pasado por estas reglas, y registrarse nunca puede dar una
 * membresia: aqui no existe ningun dato de rol ni de organizacion.
 *
 * NADA REVELA SI UNA CUENTA EXISTE. Un correo ya registrado recibe la misma
 * respuesta que uno nuevo, y un celular que no ingresa recibe el mismo error
 * que una contraseña equivocada.
 */

const DISABLED = 'Las compras desde el catálogo todavía no están disponibles.'

/** Un correo que no existe (`.invalid`, RFC 2606): el ingreso por un celular desconocido tarda lo mismo. */
const NOBODY = 'nadie@comprador.invalid'

/** A donde vuelve quien ingresa: una ruta de Rifas o su portal. */
function destination(next: string | undefined): string {
  return safeNextPath(next) ?? '/comprador/boletas'
}

export async function registerBuyer(input: unknown): Promise<ActionResultWith<{ email: string }>> {
  if (!buyerPortalEnabled()) return { error: DISABLED }

  const parsed = buyerRegisterSchema.safeParse(input)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Revisa los datos ingresados.' }
  }
  const data = parsed.data
  const phone = toE164(data.phone, data.country)!

  for (const key of [`buyer-register:${data.email}`, `buyer-register:${phone}`]) {
    const rate = checkRateLimit(key, RATE_LIMITS.buyerRegister)
    if (!rate.allowed) return { error: rate.message }
  }

  const admin = createAdminClient()
  const createAuthUser = () =>
    admin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: false,
      // Solo `handle_new_auth_user` lee esta marca, al insertar: un comprador no
      // nace con perfil interno (0085, seccion 5.1). No decide ningun permiso.
      user_metadata: { rifas_account: 'buyer', full_name: data.fullName },
    })
  let created = await createAuthUser()
  // Dos registros A LA VEZ con el mismo correo (D-265): el indice unico de Auth
  // deja entrar a uno solo, pero al otro Auth le responde 500, no `email_exists`.
  // Un segundo intento ya ve la cuenta del primero y recibe la respuesta de
  // siempre; si el 500 era otra cosa pasajera, crea la cuenta. Nunca dos.
  if (created.error && (created.error.status ?? 0) >= 500) {
    created = await createAuthUser()
  }

  if (created.error || !created.data.user) {
    // El correo ya existe: la misma respuesta que si no existiera. Si su cuenta
    // esta pendiente de confirmar, se le reenvia el correo; si no, Auth no envia
    // nada. Ningun mensaje distingue los dos casos.
    if (created.error?.code === 'email_exists' || created.error?.status === 422) {
      await sendConfirmation(data.email)
      return { ok: true, data: { email: data.email } }
    }
    console.error('registerBuyer: createUser', created.error)
    return { error: mapPgError(created.error) }
  }

  const authUserId = created.data.user.id
  const registered = await admin.rpc('buyer_register_account', {
    p_auth_user_id: authUserId,
    p_full_name: data.fullName,
    p_phone: phone,
    p_phone_country: data.country,
    p_terms_version: BUYER_CONSENT_VERSIONS.terms,
    p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    p_marketing: data.marketing,
  })

  if (registered.error) {
    // Compensacion, como en una invitacion fallida: sin cuenta de comprador el
    // usuario no sirve para nada y dejaria el correo bloqueado.
    await admin.auth.admin.deleteUser(authUserId)
    return { error: mapPgError(registered.error) }
  }

  // Lo que eligio sin sesion pasa a la cuenta YA: sigue ahi aunque abra el
  // correo en otro telefono (BR-Y08). Si falla, sigue en su navegador.
  if (data.cart && data.cart.length > 0) {
    const merged = await admin.rpc('buyer_cart_merge_for_new_account', {
      p_auth_user_id: authUserId,
      p_items: data.cart,
    })
    if (merged.error) console.error('registerBuyer: carrito', merged.error)
  }

  await sendConfirmation(data.email)
  return { ok: true, data: { email: data.email } }
}

async function sendConfirmation(email: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: `${siteUrl()}/comprador/bienvenida` },
  })
  // Un correo confirmado responde con error y no recibe nada: es lo esperado.
  if (error && error.code !== 'email_address_invalid') {
    console.info('sendConfirmation', error.code ?? error.message)
  }
}

export async function resendBuyerConfirmation(input: unknown): Promise<ActionResult> {
  if (!buyerPortalEnabled()) return { error: DISABLED }
  const parsed = buyerRecoverySchema.safeParse(input)
  if (!parsed.success) return { ok: true }
  const identifier = parseLoginIdentifier(parsed.data.identifier)
  if (identifier.kind !== 'email') return { ok: true }

  const rate = checkRateLimit(`buyer-resend:${identifier.email}`, RATE_LIMITS.buyerResend)
  if (!rate.allowed) return { ok: true }

  await sendConfirmation(identifier.email)
  return { ok: true }
}

/** El correo con el que se ingresa: el escrito, o el de la cuenta de ese celular. */
async function loginEmail(raw: string): Promise<{ email: string } | { error: string }> {
  const identifier = parseLoginIdentifier(raw)
  if (identifier.kind === 'invalid') return { error: identifier.message }
  if (identifier.kind === 'email') return { email: identifier.email }

  const admin = createAdminClient()
  const { data, error } = await admin.rpc('buyer_login_email_for_phone', {
    p_phone: identifier.phone,
  })
  if (error) {
    console.error('loginEmail', error)
    return { email: NOBODY }
  }
  return { email: data ?? NOBODY }
}

export async function loginBuyer(
  input: unknown,
): Promise<ActionResult & { unconfirmed?: boolean }> {
  if (!buyerPortalEnabled()) return { error: DISABLED }
  const parsed = buyerLoginSchema.safeParse(input)
  if (!parsed.success) return { error: 'Revisa los datos ingresados.' }

  const rateKey = `buyer-login:${parsed.data.identifier.trim().toLowerCase()}`
  const rate = checkRateLimit(rateKey, RATE_LIMITS.login)
  if (!rate.allowed) return { error: rate.message }

  const resolved = await loginEmail(parsed.data.identifier)
  if ('error' in resolved) return resolved

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: resolved.email,
    password: parsed.data.password,
  })

  if (error) {
    if (error.code === 'email_not_confirmed') {
      return { error: BUYER_COPY.login.notConfirmed, unconfirmed: true }
    }
    if (error.code === 'invalid_credentials' || error.status === 400) {
      return { error: BUYER_COPY.login.invalid }
    }
    return { error: mapPgError(error) }
  }

  const { data: state } = await supabase.rpc('buyer_session_state')
  const row = state?.[0]
  if (!row?.has_account) {
    if (row?.has_internal_access) {
      resetRateLimit(rateKey)
      redirect(`/comprador/activar?next=${encodeURIComponent(destination(parsed.data.next))}`)
    }
    await supabase.auth.signOut()
    return { error: BUYER_COPY.login.noBuyerAccount }
  }

  resetRateLimit(rateKey)
  redirect(destination(parsed.data.next))
}

export async function requestBuyerPasswordReset(input: unknown): Promise<ActionResult> {
  if (!buyerPortalEnabled()) return { error: DISABLED }
  const parsed = buyerRecoverySchema.safeParse(input)
  if (!parsed.success) return { ok: true }

  const resolved = await loginEmail(parsed.data.identifier)
  if ('error' in resolved) return resolved
  if (resolved.email === NOBODY) return { ok: true }

  // Al superar el limite se responde igual que siempre: decir «demasiados
  // intentos» revelaria que ese correo existe.
  const rate = checkRateLimit(`password-reset:${resolved.email}`, RATE_LIMITS.passwordReset)
  if (!rate.allowed) return { ok: true }

  const supabase = await createClient()
  await supabase.auth.resetPasswordForEmail(resolved.email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/comprador/nueva-contrasena`,
  })
  return { ok: true }
}

export async function setBuyerNewPassword(input: unknown): Promise<ActionResult> {
  if (!buyerPortalEnabled()) return { error: DISABLED }
  const parsed = buyerNewPasswordSchema.safeParse(input)
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? 'Revisa los datos ingresados.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
  if (error) return { error: mapPgError(error) }

  // Vuelve a donde iba: la bienvenida recoge lo elegido en este telefono.
  redirect('/comprador/bienvenida?origen=contrasena')
}

export async function activateBuyerAccount(input: unknown): Promise<ActionResult> {
  if (!buyerPortalEnabled()) return { error: DISABLED }
  const parsed = buyerActivateSchema.safeParse(input)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Revisa los datos ingresados.' }
  }
  if (!parsed.data.acceptTerms || !parsed.data.acceptPrivacy) {
    return { error: BUYER_COPY.register.acceptRequired }
  }

  const supabase = await createClient()
  const { error } = await supabase.rpc('buyer_activate_account', {
    p_full_name: parsed.data.fullName,
    p_phone: toE164(parsed.data.phone, parsed.data.country)!,
    p_phone_country: parsed.data.country,
    p_terms_version: BUYER_CONSENT_VERSIONS.terms,
    p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    p_marketing: parsed.data.marketing,
  })
  if (error) return { error: mapPgError(error) }

  redirect(destination(parsed.data.next))
}

/**
 * Si este navegador ya tiene una sesión de comprador lista para comprar (D-279).
 *
 * La usa «Revisa tu correo» del checkout cuando la persona vuelve a la pestaña
 * —quizá activó la cuenta en otra— o toca «Ya activé mi cuenta». Solo LEE: no
 * crea sesión, no reserva nada y no dice nada de ninguna otra cuenta. Una vez
 * por vuelta, nunca en bucle.
 */
export async function buyerCheckoutSessionReady(): Promise<{ ready: boolean }> {
  if (!buyerPortalEnabled()) return { ready: false }
  const supabase = await createClient()
  const { data: user } = await supabase.auth.getUser()
  if (!user.user) return { ready: false }
  const { data } = await supabase.rpc('buyer_session_state')
  const row = data?.[0]
  return { ready: Boolean(row?.portal_enabled && row.has_account && row.email_confirmed) }
}

export async function logoutBuyer(): Promise<never> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/comprador/ingresar')
}
