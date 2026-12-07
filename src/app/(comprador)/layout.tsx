import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { brandViewport } from '@/features/brand-theme/resolve'
import { CatalogBackdrop } from '@/features/catalog/components/CatalogBackdrop'
import { buyerPortalEnabled } from '@/lib/buyer-portal'

/**
 * Armazon del portal del comprador (D-263): el tema y el fondo del catalogo
 * publico, porque quien llega aqui viene de un catalogo y no tiene por que
 * sentir que cambio de aplicacion. Sin `AppShell`: no hay menu lateral ni
 * barra inferior del personal.
 *
 * APAGADO, NO EXISTE. Sin `RIFAS_BUYER_PORTAL=on` en el servidor, ninguna
 * pantalla de este grupo se sirve: responden «no encontrado».
 *
 * `noindex, nofollow`, como el catalogo (BR-K01): nada de esto se promociona en
 * buscadores.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: { default: 'Tu cuenta', template: '%s · Rifas' },
}

/** La barra del sistema con el motor: la del catálogo, del que viene (B05.3, D-298). */
export const generateViewport = () => brandViewport('catalog')

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  if (!buyerPortalEnabled()) notFound()
  return <CatalogBackdrop context="buyer">{children}</CatalogBackdrop>
}
