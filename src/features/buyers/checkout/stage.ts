/**
 * Las reglas puras del Checkout Layout (P02.1 Final Refinement V2.2, D-279).
 *
 * Nada de esto autoriza ni reserva: lo que el servidor sabe —la sesión, el
 * carrito guardado, la compra— elige la etapa, y estas funciones solo dicen
 * cómo se dibuja. Se prueban aparte (`tests/unit/checkout-stage.test.ts`).
 */

/** 1 Selección · 2 Tu cuenta · 3 Pago. */
export type CheckoutStep = 1 | 2 | 3

export type CheckoutStepState = { active: boolean; done: boolean }

/**
 * Cómo se ve cada uno de los tres pasos. Un paso anterior al activo está
 * satisfecho; «Tu cuenta» lo está, además, en cuanto hay sesión de comprador,
 * aunque se esté todavía en Selección. Pago nunca se marca satisfecho aquí: lo
 * que sigue al pago es el seguimiento de la compra, que tiene sus etapas.
 */
export function checkoutStepStates(
  step: CheckoutStep,
  accountDone: boolean,
): [CheckoutStepState, CheckoutStepState, CheckoutStepState] {
  return [
    { active: step === 1, done: step > 1 },
    { active: step === 2, done: step > 2 || accountDone },
    { active: step === 3, done: false },
  ]
}

/**
 * Cómo se llegó a «Tu cuenta» con la sesión ya lista: al iniciar sesión, o al
 * abrir el enlace de activación. Solo cambia el título del mensaje; cualquier
 * otro valor se ignora. Que la sesión es válida lo comprueba la página.
 */
export type CheckoutReadyKind = 'lista' | 'activada'

export function parseReadyKind(value: unknown): CheckoutReadyKind | null {
  const raw = Array.isArray(value) ? value[0] : value
  return raw === 'lista' || raw === 'activada' ? raw : null
}

/**
 * El correo que se enseña en «Revisa tu correo»: las dos primeras letras y el
 * dominio, para reconocerlo sin escribirlo entero en una pantalla que otra
 * persona puede estar mirando. «dario.lopez@correo.com» → «da•••@correo.com».
 */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@')
  if (at <= 0) return '•••'
  const local = email.slice(0, at)
  const domain = email.slice(at + 1)
  const visible = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2)
  return `${visible}•••@${domain}`
}

/** La primera palabra de un nombre, para el saludo: «Darío López» → «Darío». */
export function firstNameOf(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName
}

/**
 * Las direcciones del checkout de un catálogo. Viven aquí para que la página,
 * el formulario y la vuelta después de ingresar o activar escriban la misma.
 */
export const checkoutPaths = {
  selection: (slug: string) => `/catalogo/${slug}/carrito`,
  account: (slug: string, ready?: CheckoutReadyKind) =>
    `/catalogo/${slug}/carrito/cuenta${ready ? `?listo=${ready}` : ''}`,
  /** El carrito guardado en la cuenta de ese catálogo; `cuenta` pinta «Tu cuenta» satisfecho. */
  accountCart: (slug: string, ready?: CheckoutReadyKind) =>
    `/comprador/carritos?catalogo=${encodeURIComponent(slug)}${ready ? `&cuenta=${ready}` : ''}`,
} as const
