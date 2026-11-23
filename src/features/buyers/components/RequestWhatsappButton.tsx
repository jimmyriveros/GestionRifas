import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import { shortSellerName } from '@/features/catalog/whatsapp'
import { Button } from '@/components/ui/button'
import { whatsappUrl } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

import { BUYER_COPY } from '../copy'
import type { RequestWhatsappIntent } from '../request-payment'

/**
 * Avisarle al vendedor por WhatsApp, con la referencia y un resumen (BR-Y23).
 *
 * Es un enlace normal a `wa.me`: abrirlo no cambia nada de la solicitud, que ya
 * esta guardada y el vendedor ya la tiene en su carrito, y nada dice que el
 * mensaje se envio (BR-W08). Nombra hasta 20 boletas y cuenta las demas: un
 * mensaje de mil numeros no se lee.
 *
 * `intent` elige la ultima frase segun lo que enseña «Cómo pagar» (D-267); sin
 * ella, la de siempre. Ninguna dice que el comprador ya pago.
 */
export function RequestWhatsappButton({
  whatsappNumber,
  sellerName,
  sellerAlias,
  reference,
  raffleName,
  count,
  numbers,
  label = BUYER_COPY.submitted.whatsapp,
  intent,
  className,
}: {
  whatsappNumber: string
  sellerName: string
  sellerAlias: string | null
  reference: string
  raffleName: string
  count: number
  numbers: string[]
  label?: string
  intent?: RequestWhatsappIntent
  className?: string
}) {
  const shown = numbers.slice(0, 20)
  const message = BUYER_COPY.requests.whatsappMessage({
    sellerShortName: shortSellerName(sellerName, sellerAlias),
    reference,
    raffleName,
    count,
    numbers: shown,
    more: Math.max(0, count - shown.length),
    intent,
  })

  return (
    <Button asChild size="touch" variant="outline" className={cn('gap-2', className)}>
      <a href={whatsappUrl(whatsappNumber, message)} target="_blank" rel="noopener noreferrer">
        <WhatsappIcon className="size-4" />
        {label}
      </a>
    </Button>
  )
}
