/**
 * El entorno con el que la aplicación corre contra la instancia LOCAL de Supabase.
 *
 * Lo comparten `npm run dev:local` (D-047) y `npm run qa:e2e` (D-291): el servidor de desarrollo
 * y la compilación optimizada de QA tienen que ver exactamente la misma configuración, o una
 * prueba que pasa en uno fallaría en el otro por algo que no es código.
 *
 * Next.js NO sobrescribe las variables que ya existen en el entorno del proceso, así que estas
 * ganan sobre `.env.local`, que tiene las del proyecto real.
 */
import { resolveTarget } from './supabase-target'

export const LOCAL_APP_PORT = 3000

export function localAppEnv(base: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const target = resolveTarget(['--local'], {})
  if (!target.isLocal || !target.url.startsWith('http://127.0.0.1')) {
    throw new Error('El entorno local no resolvió una dirección local: no se arranca nada.')
  }
  return {
    ...base,
    NEXT_PUBLIC_SUPABASE_URL: target.url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: target.anonKey,
    SUPABASE_SERVICE_ROLE_KEY: target.serviceRoleKey,
    SEED_DEFAULT_PASSWORD: target.seedPassword,
    NEXT_PUBLIC_SITE_URL: base.NEXT_PUBLIC_SITE_URL ?? `http://localhost:${LOCAL_APP_PORT}`,
    // El portal del comprador (D-263) solo se enciende contra la base local. La base tiene su
    // propia bandera, que enciende `npm run seed:local`.
    RIFAS_BUYER_PORTAL: 'on',
    TZ: 'UTC',
  }
}
