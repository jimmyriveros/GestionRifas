import 'server-only'

import type { Viewport } from 'next'
import { cookies } from 'next/headers'

import { brandThemeColor } from './theme-color'

import {
  BRAND_LAB_COOKIE,
  parseBrandEngineMode,
  resolveBrandRootState,
  type BrandEngineMode,
  type BrandRootState,
} from './themes'

/**
 * El modo del motor para este servidor: solo el entorno, sin cookies, así que leerlo no
 * vuelve dinámica ninguna ruta (B04.2, D-295).
 */
export function brandEngineMode(): BrandEngineMode {
  return parseBrandEngineMode(process.env.RIFAS_BRAND_ENGINE, process.env.VERCEL_ENV)
}

/** ¿Hay que pintar efectos de marca? Con el motor apagado, ni un nodo. */
export function brandEngineEnabled(): boolean {
  return brandEngineMode() !== 'off'
}

/**
 * El estado del tema para ESTA petición, leído en el servidor (B04.1, D-294).
 *
 * Se resuelve aquí, y no en el navegador, para que el HTML salga ya con la identidad y la
 * apariencia correctas: sin parpadeo al cargar y sin desajuste al hidratar.
 *
 * SOLO EL LABORATORIO LEE LA COOKIE. `cookies()` vuelve dinámica toda ruta que la llame, y
 * hay pantallas estáticas a propósito (`/denied`, «no encontrado»; `SECURITY.md`
 * §10.1.b.2). Con el motor apagado o en `on`, el tema depende solo del entorno y esas
 * pantallas siguen siendo estáticas. En `lab`, que solo existe en local o QA, todas se
 * vuelven dinámicas, y no importa: `next dev` ya lo era.
 *
 * `VERCEL_ENV` lo pone Vercel; en local no existe. Con él en `production`, `lab` baja a
 * `on` (`parseBrandEngineMode`).
 */
export async function resolveBrandRoot(): Promise<BrandRootState> {
  const base = {
    engine: process.env.RIFAS_BRAND_ENGINE,
    theme: process.env.RIFAS_BRAND_THEME,
    deployment: process.env.VERCEL_ENV,
  }
  const preview = resolveBrandRootState(base)
  if (preview.mode !== 'lab') return preview

  const labCookie = (await cookies()).get(BRAND_LAB_COOKIE)?.value
  return resolveBrandRootState({ ...base, labCookie })
}

/**
 * El `viewport` de una superficie con el motor (B05.3, D-298): solo su `theme-color`, el lienzo
 * de la identidad en la apariencia que se pinta (`theme-color.ts`). Lo demás —ancho, escala,
 * `viewport-fit`— lo pone la raíz y Next lo conserva.
 *
 * Sin motor devuelve un objeto vacío: se queda el `THEME_COLOR` de la raíz, como siempre. Y
 * como `resolveBrandRoot` solo lee la cookie en el laboratorio, una ruta estática sigue
 * siéndolo con el motor apagado o en `on`.
 */
export async function brandViewport(surface: 'app' | 'catalog'): Promise<Viewport> {
  const themeColor = brandThemeColor(await resolveBrandRoot(), surface)
  return themeColor ? { themeColor } : {}
}

/**
 * El color del manifiesto (B05.6, D-301; I-242 punto 3): el lienzo CLARO de la identidad
 * configurada, el mismo que la raíz pinta en los portales (`brandViewport('app')`). Sin motor,
 * `null`: el manifiesto se queda con `THEME_COLOR`, el blanco de siempre.
 *
 * Solo el entorno, NUNCA la cookie del laboratorio: el manifiesto es estático, lo guardan el
 * navegador y el service worker, y describe la aplicación instalada, no lo que este navegador
 * está probando. Con `lab`, la identidad configurada en `RIFAS_BRAND_THEME`, en claro.
 */
export function brandManifestColor(): string | null {
  return brandThemeColor(
    resolveBrandRootState({
      engine: process.env.RIFAS_BRAND_ENGINE,
      theme: process.env.RIFAS_BRAND_THEME,
      deployment: process.env.VERCEL_ENV,
    }),
    'app',
  )
}
