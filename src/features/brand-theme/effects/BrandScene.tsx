import 'server-only'

import { cn } from '@/lib/utils'

import { brandEngineEnabled } from '../resolve'
import {
  AmbientLight,
  BrandFxLayer,
  InteractionField,
  NeonCurve,
  OrganicPattern,
} from './primitives'

/**
 * Las composiciones de efectos que usan los armazones (B04.2, D-295).
 *
 * Con el motor apagado (`RIFAS_BRAND_ENGINE` sin definir, como producción) no pinta NADA:
 * ni un nodo, así que la página es byte a byte la de antes. Lee solo el entorno —no la
 * cookie del laboratorio—, de modo que no vuelve dinámica ninguna ruta.
 *
 * Solo desde componentes de servidor (`server-only`): un componente de cliente que quiera
 * una escena la recibe ya pintada, como `BuyerHeader` con `decoration`.
 *
 *   * `backdrop`: el fondo de una página (el catálogo). Luz ambiental, campo de puntos, la
 *     órbita luminosa y el motivo de la identidad, arriba, alrededor del premio; se apaga
 *     hacia abajo para que las boletas se lean sobre un fondo tranquilo. La materia
 *     (`OrganicSurface`) queda para composiciones de B05: en el catálogo caía detrás de las
 *     cifras.
 *   * `band`: una cabecera. Luz al final, el motivo tenue y un contorno luminoso abajo.
 *
 * Las dos son decoración de página (`scope="page"`): desaparecen mientras haya en
 * pantalla un contexto de pago. La intensidad la pone el contexto que las contiene.
 */
export function BrandScene({
  variant,
  className,
}: {
  variant: 'backdrop' | 'band'
  className?: string
}) {
  if (!brandEngineEnabled()) return null

  if (variant === 'band') {
    return (
      <BrandFxLayer variant="band" scope="page" className={cn('-z-10', className)}>
        <AmbientLight />
        <OrganicPattern lines={2} />
        <NeonCurve shape="contour" />
      </BrandFxLayer>
    )
  }

  return (
    <BrandFxLayer variant="backdrop" scope="page" className={cn('-z-10', className)}>
      <AmbientLight />
      <InteractionField />
      <OrganicPattern />
      <NeonCurve />
    </BrandFxLayer>
  )
}
