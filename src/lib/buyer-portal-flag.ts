import 'server-only'

import { cache } from 'react'

import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Si el carrito del catalogo publico esta encendido en ESTA peticion (D-263).
 *
 * Mira los dos interruptores a la vez: el del servidor y la bandera
 * `buyer_portal` de la base. El catalogo es la unica pantalla publica que cambia
 * con el portal, y por eso es la unica que lee la base para decidirlo: con la
 * bandera apagada sigue con «Solicitar» por WhatsApp (BR-K09) aunque el servidor
 * tenga el portal encendido. Las pantallas del comprador no lo necesitan: cada
 * funcion de la base ya responde que no esta disponible (BR-Y30).
 *
 * Un fallo al leer la bandera cuenta como apagada: el catalogo de siempre sigue
 * funcionando.
 */
export const catalogCartEnabled = cache(async (): Promise<boolean> => {
  if (!buyerPortalEnabled()) return false
  const { data, error } = await createAdminClient()
    .from('app_feature_flags')
    .select('enabled')
    .eq('key', 'buyer_portal')
    .maybeSingle()
  if (error) return false
  return data?.enabled === true
})
