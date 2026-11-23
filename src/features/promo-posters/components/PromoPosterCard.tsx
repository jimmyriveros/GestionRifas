import { ImageIcon } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { PROMO_STAFF_COPY } from '../copy'
import { listStaffPromoVersions } from '../queries'

const C = PROMO_STAFF_COPY

/**
 * La boleta promocional en la ficha de una rifa (D-268): qué versión está en uso
 * y el camino a configurarla. Solo la monta la página cuando quien mira tiene
 * `raffles.promo.manage` y el portal del comprador está encendido.
 */
export async function PromoPosterCard({ raffleId }: { raffleId: string }) {
  const versions = await listStaffPromoVersions(raffleId)
  const active = versions.find((version) => version.isActive)

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-base">
          <h3>{C.cardTitle}</h3>
        </CardTitle>
        <Button asChild variant="outline" size="touch" className="sm:h-11">
          <Link href={`/owner/raffles/${raffleId}/promo`}>
            <ImageIcon className="size-4" aria-hidden />
            {C.cardAction}
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-1 text-sm">
        <p>{active ? C.cardStatusActive(active.versionNumber) : C.cardStatusNone}</p>
        <p className="text-muted-foreground">{C.whereReal}</p>
      </CardContent>
    </Card>
  )
}
