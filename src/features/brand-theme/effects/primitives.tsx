import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import {
  BAND_VIEWBOX,
  NEON_CONTOUR,
  NEON_ORBIT,
  PATTERN_PATHS,
  SCENE_VIEWBOX,
  surfaceMask,
  type PatternSlug,
  type SurfaceShape,
} from './geometry'

/**
 * Las piezas del Brand Effects Engine (B04.2, D-295). Marcado puro: sin estado, sin efectos
 * y sin un color —el color lo pone `effects.css` con los tokens de la identidad—, así que
 * sirven en componentes de servidor y de cliente.
 *
 * TODAS VAN DENTRO DE UNA `BrandFxLayer`, que es la que lleva `aria-hidden`, deja pasar los
 * toques y multiplica todo por la intensidad del contexto. Una pieza suelta fuera de una
 * capa no se ve (`.brand-fx` decide la visibilidad).
 */

type LayerProps = {
  /** Cómo se coloca: fondo de página (fijo), franja de una cabecera o pieza en una caja. */
  variant: 'backdrop' | 'band' | 'tile'
  /**
   * `page`: es decoración de toda la página (el fondo, una cabecera) y desaparece mientras
   * haya en pantalla un contexto sin efectos (pago). `local`: solo depende de su contexto.
   */
  scope?: 'page' | 'local'
  className?: string
  children: React.ReactNode
}

/** La raíz de toda capa decorativa. */
export function BrandFxLayer({ variant, scope = 'local', className, children }: LayerProps) {
  return (
    <div
      aria-hidden
      data-brand-fx={variant}
      data-fx-scope={scope}
      className={cn('brand-fx', `brand-fx-${variant}`, className)}
    >
      {children}
    </div>
  )
}

/** Iluminación ambiental: la luz de la identidad y su ambiente, en dos focos radiales. */
export function AmbientLight() {
  return <div data-fx-part="ambient" className="brand-fx-ambient" />
}

/** Puntos de un campo de interacción (el polvo de estrellas, con los tokens). */
export function InteractionField() {
  return <div data-fx-part="field" className="brand-fx-field" />
}

const NEON_LAYERS = ['far', 'near', 'core', 'reflection'] as const

/**
 * Una curva luminosa: halo ambiental, halo cercano, núcleo y reflejo. `orbit` es la de la
 * escena; `contour`, el borde bajo de una cabecera (se estira a lo ancho).
 */
export function NeonCurve({ shape = 'orbit' }: { shape?: 'orbit' | 'contour' }) {
  const contour = shape === 'contour'
  return (
    <div data-fx-part="neon" data-shape={shape} className="brand-fx-neon">
      {NEON_LAYERS.map((layer) => (
        <svg
          key={layer}
          viewBox={contour ? BAND_VIEWBOX : SCENE_VIEWBOX}
          preserveAspectRatio={contour ? 'none' : 'xMidYMid meet'}
          focusable="false"
          className={`brand-fx-neon-${layer}`}
        >
          <path d={contour ? NEON_CONTOUR : NEON_ORBIT} />
        </svg>
      ))}
    </div>
  )
}

const PATTERNS = Object.entries(PATTERN_PATHS) as [PatternSlug, string][]

/**
 * El motivo de la identidad como líneas de un campo (`lines` copias que se alejan y se
 * apagan). Trae los cuatro motivos: el CSS generado deja ver el de la identidad activa.
 */
export function OrganicPattern({ lines = 3 }: { lines?: 1 | 2 | 3 }) {
  return (
    <svg
      data-fx-part="pattern"
      viewBox={SCENE_VIEWBOX}
      preserveAspectRatio="xMidYMid slice"
      focusable="false"
      className="brand-fx-pattern"
    >
      {PATTERNS.map(([slug, d]) => (
        <g key={slug} data-pattern={slug}>
          {Array.from({ length: lines }, (_, line) => (
            <path
              key={line}
              d={d}
              data-line={line}
              transform={line ? `translate(${line * 7} ${line * 11})` : undefined}
            />
          ))}
        </g>
      ))}
    </svg>
  )
}

/** Una superficie de materia viva: gelatinosa, translúcida. No es un isotipo. */
export function OrganicSurface({ shape = 'materia' }: { shape?: SurfaceShape }) {
  return (
    <div
      data-fx-part="surface"
      data-shape={shape}
      className="brand-fx-surface"
      style={{ '--fx-shape': surfaceMask(shape) } as CSSProperties}
    />
  )
}

/**
 * Una barra de progreso luminosa, para progreso que NO es dinero ni urgencia (un recorrido,
 * una carga). Nunca en un pago: esas barras conservan su color de estado (B03-T §5). Es
 * funcional, así que no va dentro de una capa: con intensidad 0 queda una barra plana.
 */
export function GlowProgress({
  value,
  label,
  className,
}: {
  /** De 0 a 100. */
  value: number
  label: string
  className?: string
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn('brand-fx-progress', className)}
    >
      <div className="brand-fx-progress-value" style={{ width: `${clamped}%` }} />
    </div>
  )
}
