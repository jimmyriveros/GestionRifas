import { BRAND_THEMES, BRAND_THEME_IDS, type BrandThemeId } from '../themes'

/**
 * La geometría de los efectos de marca (B04.2, D-295). AQUÍ NO HAY UN SOLO COLOR: el color
 * sale de los tokens de escena de la identidad activa (`--ds-scene-*`), así que estas formas
 * sirven igual para las cuatro.
 *
 * La órbita luminosa y el motivo de cada identidad son los del Playground de B03-T, aprobado
 * el 2026-12-06, en su caja de 340 × 220. El contorno de las cabeceras y las tres formas de
 * materia son recursos decorativos simples, **no un isotipo**: no se usan como logotipo ni
 * se aprueban como tal (B03-T §5, encargo B04.2 §5.D).
 */

/** La caja de la escena del Playground. */
export const SCENE_VIEWBOX = '0 0 340 220'

/** La curva luminosa de la escena: una órbita abierta. */
export const NEON_ORBIT = 'M19 146C37 52 158 22 278 49C358 68 324 152 222 177C138 198 64 185 44 156'

/**
 * El contorno luminoso de una cabecera: una curva baja junto al borde inferior. Se estira
 * a lo ancho (`preserveAspectRatio="none"`) y el trazo no se deforma
 * (`vector-effect: non-scaling-stroke`).
 */
export const BAND_VIEWBOX = '0 0 1000 56'
export const NEON_CONTOUR = 'M0 54C170 51 330 43 500 43C670 43 830 50 1000 46'

/** Los motivos de B03-T, en el orden de las identidades (Playground, `#patternShape`). */
export const PATTERN_PATHS = {
  campo: 'M40 79C103 13 223 12 301 72M39 177C125 229 246 200 312 134',
  orbita: 'M-10 161Q116 -7 340 68M10 192Q150 45 343 112',
  cinta: 'M-5 65C120 177 219 -9 350 123M-5 89C120 201 219 15 350 147',
  anillo:
    'M44 110A126 75 0 1 0 296 110A126 75 0 1 0 44 110M20 110A150 93 0 1 0 320 110A150 93 0 1 0 20 110',
} as const

export type PatternSlug = keyof typeof PATTERN_PATHS

/** «Órbita» → `orbita`: el nombre del registro, sin tildes ni mayúsculas. */
export function patternSlug(name: string): PatternSlug {
  const slug = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  if (!(slug in PATTERN_PATHS)) throw new Error(`No hay geometría para el motivo «${name}».`)
  return slug as PatternSlug
}

/** El motivo de cada identidad, leído del registro (`BRAND_THEMES[id].pattern`). */
export const PATTERN_BY_BRAND = Object.fromEntries(
  BRAND_THEME_IDS.map((id) => [id, patternSlug(BRAND_THEMES[id].pattern)]),
) as Record<BrandThemeId, PatternSlug>

/**
 * Formas de materia viva: superficies gelatinosas o translúcidas para componer. Cada una es
 * una máscara (su relleno lo pone el CSS con los tokens), así que no necesita un `id` de
 * SVG ni se repite por identidad. `materia` es la del Playground.
 */
export const SURFACE_SHAPES = {
  materia: {
    viewBox: '30 25 240 145',
    d: 'M52 122C35 74 94 39 130 67C159 88 185 27 222 46C268 73 232 128 195 135C165 141 143 116 115 141C87 165 61 145 52 122Z',
  },
  gota: {
    viewBox: '0 0 100 104',
    d: 'M50 6C68 30 86 48 86 66A36 36 0 0 1 14 66C14 48 32 30 50 6Z',
  },
  semilla: {
    viewBox: '0 0 100 100',
    d: 'M8 58C20 20 70 6 92 30C100 60 64 96 30 92C12 90 4 76 8 58Z',
  },
} as const

export type SurfaceShape = keyof typeof SURFACE_SHAPES

/** La máscara CSS de una forma: un SVG en línea, sin color propio. */
export function surfaceMask(shape: SurfaceShape): string {
  const { viewBox, d } = SURFACE_SHAPES[shape]
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'><path d='${d}'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
