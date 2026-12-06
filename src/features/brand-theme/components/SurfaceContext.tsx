import type { ReactNode } from 'react'

import type { BrandContext } from '../themes'

/**
 * Declara el contexto de uso de una parte de la pantalla (B04.1, D-294).
 *
 * El contexto elige cuánta expresión de marca admite la superficie —`--ds-effect-intensity`:
 * catálogo 1, cliente 0,55, panel 0,25, pago 0—, nunca colores, permisos ni datos. Los
 * armazones ya lo declaran (`CatalogBackdrop`, `AppShell`); esto es para marcar dentro de
 * ellos una parte de pago, donde no va ningún efecto.
 *
 * `display: contents`: el envoltorio no crea caja, así que no cambia la disposición de lo que
 * envuelve; las variables CSS se heredan igual, porque siguen el árbol del documento.
 */
export function SurfaceContext({
  context,
  children,
}: {
  context: BrandContext
  children: ReactNode
}) {
  return (
    <div data-context={context} className="contents">
      {children}
    </div>
  )
}
