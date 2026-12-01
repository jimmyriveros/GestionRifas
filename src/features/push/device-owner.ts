'use client'

import { checkBuyerPushOwnership, releaseBuyerPushOnLogout } from '@/features/buyers/actions'

import { checkPushOwnership, releasePushOnLogout } from './actions'

/** De qué portal es la sesión: cada uno tiene su acción y su guarda (F7-25). */
export type PushAudience = 'staff' | 'buyer'

/**
 * El dueño de los avisos de ESTE navegador (V2-P-19, D-288).
 *
 * Una suscripción de push es de un navegador, no de una sesión: si alguien cierra
 * sesión y entra otra persona, el navegador sigue suscrito a nombre de la primera.
 * Dos defensas, y ninguna depende de la otra:
 *
 *   1. Aquí, en el cliente: al cerrar sesión se libera la suscripción, y al entrar
 *      a un portal se comprueba que sea de quien entró (si no, la base la revoca).
 *   2. En la base, siempre: el despachador entrega solo al dueño de hoy y vuelve a
 *      comprobarlo justo antes de mandar (`push_delivery_check`, 0100).
 *
 * Si esto falla —sin conexión, el navegador lo bloquea—, se calla: la segunda
 * defensa sigue en pie y el cierre de sesión no se detiene por un aviso.
 */

async function currentSubscription(): Promise<PushSubscription | null> {
  try {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return null
    const registration = await navigator.serviceWorker.getRegistration()
    return (await registration?.pushManager.getSubscription()) ?? null
  } catch {
    return null
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ])
}

/** Al entrar a un portal: si la suscripción de este navegador es de otra persona, se suelta. */
export async function reconcilePushOwner(audience: PushAudience): Promise<void> {
  const subscription = await currentSubscription()
  if (!subscription) return
  try {
    const result = await withTimeout(
      (audience === 'buyer' ? checkBuyerPushOwnership : checkPushOwnership)({
        endpoint: subscription.endpoint,
      }),
      5000,
    )
    if (result && 'ok' in result && result.data !== 'mine') {
      // De otra persona (ya revocada en la base) o desconocida: este navegador
      // queda sin suscripción, y quien está ahora la activa si la quiere.
      await subscription.unsubscribe()
    }
  } catch {
    // La comprobación al entregar sigue impidiendo el cruce.
  }
}

/** Antes de cerrar sesión: la suscripción deja de ser de nadie. Nunca bloquea la salida. */
export async function releasePushBeforeLogout(audience: PushAudience): Promise<void> {
  const subscription = await currentSubscription()
  if (!subscription) return
  try {
    await withTimeout(
      (audience === 'buyer' ? releaseBuyerPushOnLogout : releasePushOnLogout)({
        endpoint: subscription.endpoint,
      }),
      2500,
    )
  } catch {
    // Sin conexión: la base no entregará a otra cuenta de todos modos.
  }
  try {
    await withTimeout(subscription.unsubscribe(), 2500)
  } catch {
    // Igual que arriba.
  }
}
