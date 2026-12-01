'use client'

import { useSyncExternalStore } from 'react'

const noop = () => () => {}

/**
 * La clase que necesita un panel PORTALIZADO —un menú, un popover, una hoja—
 * para verse con el tema Catalog (D-281, D-282).
 *
 * `.catalog-theme` redefine los tokens DENTRO del armazón del catálogo y del
 * portal del comprador, pero Radix pinta sus paneles en `body`, fuera de él: sin
 * esto, la bandeja de avisos y la ayuda del comprador salían con la superficie
 * clara de los portales internos. El panel lleva él también `.catalog-theme`, y
 * `.catalog-panel` (globals.css) le da el fondo de un panel.
 *
 * Devuelve `''` en los portales internos, donde manda Light/Dark, y en el
 * servidor: un panel solo existe abierto, y abierto ya hay documento.
 */
export function useCatalogSurfaceClass(): string {
  const inCatalog = useSyncExternalStore(
    noop,
    () => document.querySelector('.catalog-theme') !== null,
    () => false,
  )
  return inCatalog ? 'catalog-theme catalog-panel' : ''
}
