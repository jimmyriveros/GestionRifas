'use client'

import { ImageIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'

import { PROMO_SELLER_COPY } from '../copy'
import { PromoPosterPreview } from './PromoPosterPreview'

const C = PROMO_SELLER_COPY

/**
 * La boleta promocional REAL de un cliente en una rifa, a petición (D-268).
 *
 * No se pide al abrir la ficha: componerla cuesta y casi nadie la necesita cada
 * vez. Se pide al tocar «Ver boleta promocional», una vez, y lo que se descarga
 * es ese mismo archivo. Las boletas, su orden y su total los decide la base; la
 * pantalla no manda ningún número.
 */
export function SellerPromoPoster({
  clientId,
  clientName,
  raffleId,
  raffleName,
  fileName,
}: {
  clientId: string
  clientName: string
  raffleId: string
  raffleName: string
  fileName: string
}) {
  const [open, setOpen] = useState(false)
  const imageUrl = `/api/promo-poster/client?clientId=${clientId}&raffleId=${raffleId}`

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        size="touch"
        className="sm:h-11"
        aria-expanded={open}
        aria-label={open ? undefined : C.showAria(raffleName)}
        onClick={() => setOpen((current) => !current)}
      >
        <ImageIcon className="size-4" aria-hidden />
        {open ? C.hide : C.show}
      </Button>
      {open ? (
        <>
          <PromoPosterPreview
            imageUrl={imageUrl}
            fileName={fileName}
            alt={C.alt(clientName, raffleName)}
            downloadLabel={C.download}
          />
          <p className="text-muted-foreground text-sm">{C.downloadNote}</p>
        </>
      ) : null}
    </div>
  )
}
