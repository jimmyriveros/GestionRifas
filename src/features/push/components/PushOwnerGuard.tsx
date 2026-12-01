'use client'

import { useEffect } from 'react'

import { reconcilePushOwner, type PushAudience } from '../device-owner'

/**
 * Al entrar a un portal, comprueba que los avisos de este navegador sean de quien
 * entró (V2-P-19). Sin interfaz: si no lo son, se sueltan en silencio.
 */
export function PushOwnerGuard({ audience }: { audience: PushAudience }) {
  useEffect(() => {
    void reconcilePushOwner(audience)
  }, [audience])
  return null
}
