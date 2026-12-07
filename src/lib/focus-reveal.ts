/**
 * I-246 (B05.6, D-301): lo que recibe el foco con el teclado dentro de algo que se desplaza se ve
 * ENTERO, con su indicador.
 *
 * Chromium no desplaza un contenedor si el control ya se ve en parte, y cuando lo desplaza deja la
 * caja del control pegada al borde: el contorno de foco, que sale de la caja, queda cortado. Pasaba
 * de lado (una pestaña a medias en la fila de pestañas de reportes, a 390 px; una fila más ancha que
 * su tabla) y de arriba abajo (la última opción de un panel que se desplaza).
 *
 * Aquí está solo la cuenta, sin el navegador, para probarla sola. La aplica `FocusReveal`.
 */

/** Un tramo en un eje, en píxeles de la ventana: de `start` a `end`. */
export type Span = { start: number; end: number }

/** Menos de medio píxel no se corrige: es redondeo, no un recorte. */
const TOLERANCE = 0.5

/**
 * Cuánto hay que desplazar un contenedor en un eje (con signo, en píxeles enteros) para que el
 * elemento con su indicador quede dentro de lo visible. `view`: lo visible del contenedor (su caja
 * de relleno); `target`: la caja del elemento; `extent`: lo que el indicador sale de la caja.
 *
 * Lo justo, nunca más: si ya se ve, 0. Si no cabe entero (una fila más ancha que su tabla), se
 * alinea su inicio, que es por donde se lee.
 */
export function revealDelta(view: Span, target: Span, extent: number): number {
  const start = target.start - extent
  const end = target.end + extent
  let delta = 0
  if (end - start > view.end - view.start + TOLERANCE) {
    delta = start - view.start
  } else if (start < view.start - TOLERANCE) {
    delta = start - view.start
  } else if (end > view.end + TOLERANCE) {
    delta = end - view.end
  }
  if (Math.abs(delta) <= TOLERANCE) return 0
  // Hacia afuera: un píxel de más se ve; uno de menos deja el contorno cortado.
  return delta > 0 ? Math.ceil(delta) : Math.floor(delta)
}

/** Lo que importa del estilo calculado para saber hasta dónde llega el indicador de foco. */
export type FocusStyle = {
  outlineStyle: string
  outlineWidth: string
  outlineOffset: string
  boxShadow: string
}

/**
 * Hasta dónde sale el indicador de foco de la caja del elemento: el contorno (ancho más
 * separación) o un anillo (una sombra sin desplazamiento ni desenfoque, que no sea interior).
 * 0 si va por dentro o no hay.
 */
export function focusIndicatorExtent(style: FocusStyle): number {
  const width = parseFloat(style.outlineWidth) || 0
  const offset = parseFloat(style.outlineOffset) || 0
  const outline = style.outlineStyle === 'none' ? 0 : Math.max(0, width + offset)
  let ring = 0
  if (style.boxShadow && style.boxShadow !== 'none') {
    // Las sombras van separadas por comas que no están dentro de un color `rgb(...)`.
    for (const part of style.boxShadow.split(/,(?![^(]*\))/)) {
      if (/\binset\b/.test(part)) continue
      const color = part.match(/(rgba?|oklch|oklab|lab|lch|hsla?|color)\([^)]*\)/)?.[0] ?? ''
      if (/,\s*0\)$|\/\s*0\)$/.test(color)) continue
      const [x = 0, y = 0, blur = 0, spread = 0] = (
        part.replace(color, '').match(/-?[\d.]+px/g) ?? []
      ).map(parseFloat)
      if (x === 0 && y === 0 && blur === 0 && spread > 0) ring = Math.max(ring, spread)
    }
  }
  return Math.max(outline, ring)
}
