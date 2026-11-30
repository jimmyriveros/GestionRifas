'use client'

import { Share2Icon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'

import { PROMO_SELLER_COPY, PROMO_SHARE_COPY } from '../copy'
import { PromoShareView, type PromoShareTarget } from './PromoShareView'

/**
 * La boleta promocional REAL de un cliente en una rifa, a petición (D-268,
 * D-269), en su ficha: la misma vista para compartir que el detalle de una
 * solicitud, para volver a prepararla cuando haga falta.
 *
 * No se pide al abrir la ficha: componerla cuesta y casi nadie la necesita cada
 * vez. Se pide al tocar «Preparar para compartir», una vez, y lo que se descarga
 * y se comparte es ese mismo archivo. Las boletas, su orden y su total los
 * decide la base; la pantalla no manda ningún número.
 */
export function SellerPromoPoster({ target }: { target: PromoShareTarget }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant={open ? 'outline' : 'default'}
        size="touch"
        className="sm:h-11"
        aria-expanded={open}
        aria-label={open ? undefined : PROMO_SHARE_COPY.prepareRaffleAria(target.raffleName)}
        onClick={() => setOpen((current) => !current)}
      >
        <Share2Icon className="size-4" aria-hidden />
        {open ? PROMO_SELLER_COPY.hide : PROMO_SHARE_COPY.prepare}
      </Button>
      {open ? <PromoShareView target={target} showRecipient={false} /> : null}
    </div>
  )
}
