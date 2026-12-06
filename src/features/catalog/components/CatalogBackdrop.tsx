import type { ReactNode } from 'react'

import type { BrandContext } from '@/features/brand-theme/themes'

/**
 * El tema y el fondo del catalogo publico (D-163), en una sola pieza.
 *
 * Lo usan DOS armazones: el del catalogo (`(catalogo)`) y el del portal del
 * comprador (`(comprador)`, D-263), que tiene que verse como el catalogo del que
 * viene quien compra. `catalog-theme` redefine los tokens de color dentro de este
 * arbol, asi que `Button`, `Input`, `Badge` o `Card` se pintan violeta sin una
 * segunda version de ninguno.
 *
 * Las dos capas decorativas son `fixed` y `aria-hidden`: no entran en el flujo,
 * no reciben toques y no se repintan al desplazarse.
 *
 * `data-context` declara el contexto de uso para el motor de marca (B04.1, D-294): el
 * catálogo admite la expresión completa y el portal del cliente, algo menos. No cambia
 * colores ni permisos.
 */
export function CatalogBackdrop({
  children,
  context = 'catalog',
}: {
  children: ReactNode
  context?: Extract<BrandContext, 'catalog' | 'buyer'>
}) {
  return (
    <div
      data-context={context}
      className="catalog-theme text-foreground relative isolate min-h-svh ps-[var(--safe-left)] pe-[var(--safe-right)]"
    >
      <div className="catalog-glow -z-10" aria-hidden />
      <div className="catalog-stars -z-10" aria-hidden />
      {children}
    </div>
  )
}
