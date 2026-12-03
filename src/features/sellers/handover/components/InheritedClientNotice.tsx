import { ArrowRightLeftIcon } from 'lucide-react'
import Link from 'next/link'

import { Notice } from '@/components/feedback/Notice'
import { HelpToggle } from '@/features/help/components/HelpToggle'

import { INHERITED_COPY } from '../copy'

/**
 * En la ficha de un cliente que el vendedor recibió de otro (V2-P-15): qué ve y
 * qué no ve —lo abonado antes es una suma, no los abonos— y, si ya tenía un
 * cliente suyo con el mismo teléfono, el aviso de que puede ser la misma
 * persona. No se une nada solo: decide el vendedor (BR-TP14).
 */
export function InheritedClientNotice({
  samePhone,
}: {
  samePhone: { id: string; name: string } | null
}) {
  return (
    <div className="space-y-2" data-inherited-client>
      <Notice tone="info" icon={<ArrowRightLeftIcon />}>
        <div className="flex flex-wrap items-center gap-x-2">
          <strong className="font-semibold">{INHERITED_COPY.clientNotice.title}</strong>
          <HelpToggle id="seller.client.inherited" topic={INHERITED_COPY.clientNotice.title} />
        </div>
        <p>{INHERITED_COPY.clientNotice.body}</p>
      </Notice>
      {samePhone ? (
        <Notice tone="warning">
          {INHERITED_COPY.duplicate(samePhone.name)}{' '}
          <Link href={`/seller/clients/${samePhone.id}`} className="font-semibold underline">
            {INHERITED_COPY.duplicateLink(samePhone.name)}
          </Link>
        </Notice>
      ) : null}
    </div>
  )
}
