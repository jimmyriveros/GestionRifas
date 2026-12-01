import { NextResponse } from 'next/server'

import { getAuthUser } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'

/**
 * El token con el que el navegador se une a SU canal de Realtime Sync (D-280,
 * `docs/SECURITY.md` §4.36).
 *
 * POR QUÉ EXISTE. La sesión vive en cookies que refresca el proxy; el navegador
 * no tiene un cliente de Supabase con su propio refresco —no se añade uno: dos
 * refrescos de la misma sesión compiten—. Esta ruta entrega el token de acceso
 * VIGENTE de quien la llama, y nada más:
 *
 *   * primero se verifica la sesión contra Auth (`getUser`), nunca solo la cookie;
 *   * no acepta ningún parámetro: el token es el de la sesión, de nadie más;
 *   * es el MISMO token que ya viaja en las cookies de esa persona —no concede
 *     nada nuevo— y con él Realtime evalúa `sync_can_listen` en la base;
 *   * `private, no-store`: no se guarda en ninguna caché.
 *
 * Sin sesión responde 401 y el navegador deja de escuchar.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const PRIVATE_NO_STORE = 'private, no-store, max-age=0'

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': PRIVATE_NO_STORE } })
}

export async function GET() {
  const user = await getAuthUser()
  if (!user) return reply(401, { userId: null })

  const supabase = await createClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session?.access_token) return reply(401, { userId: null })

  return reply(200, {
    userId: user.id,
    token: session.access_token,
    expiresAt: session.expires_at ?? null,
  })
}
