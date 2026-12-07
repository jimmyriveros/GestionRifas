import registryJson from './registry.json'
import type { BrandAppearance, BrandRootState, BrandThemeId } from './themes'

const registry = registryJson as unknown as {
  themes: Record<BrandThemeId, Record<BrandAppearance, Record<string, string>>>
}

/**
 * El color de la barra del sistema (`<meta name="theme-color">`) con el motor (B05.3, D-298,
 * I-242): el lienzo de la identidad (`surface-canvas` del registro) en la apariencia que se
 * pinta, para que la barra del teléfono continúe la pantalla. En minúsculas, como lo escribe el
 * generador en `brand-themes.css` (el registro trae algunos en mayúsculas).
 *
 * La apariencia es la de `<html>` cuando la fija (el laboratorio); si no, la de la superficie:
 * oscura en el catálogo y el portal del comprador, clara en los portales internos. Es la misma
 * precedencia que aplica el CSS (`globals.css`, `brand-themes.css`).
 *
 * Sin motor devuelve `null`: quien llama se queda con `THEME_COLOR`, el de siempre.
 */
export function brandThemeColor(state: BrandRootState, surface: 'app' | 'catalog'): string | null {
  if (state.mode === 'off') return null
  const appearance = state.appearance ?? (surface === 'catalog' ? 'dark' : 'light')
  return registry.themes[state.brand]?.[appearance]?.['surface-canvas']?.toLowerCase() ?? null
}
