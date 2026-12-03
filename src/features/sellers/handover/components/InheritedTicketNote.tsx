import { ArrowRightLeftIcon } from 'lucide-react'

import { INHERITED_COPY } from '../copy'

/**
 * La marca de una boleta que el vendedor recibió de otro (V2-P-15, BR-TP12):
 * «Recibida de otro vendedor» y, si ya tenía abonos, la SUMA de lo abonado
 * antes de que la atendiera. Nunca los abonos uno por uno ni quién los recibió.
 * Con texto e icono, no solo color (CLAUDE.md §27).
 */
export function InheritedTicketNote({ paidBefore }: { paidBefore: number }) {
  return (
    <p
      className="text-muted-foreground flex flex-wrap items-center gap-x-1.5 text-xs"
      data-inherited-ticket
    >
      <ArrowRightLeftIcon className="size-3.5 shrink-0" aria-hidden />
      <span className="text-foreground font-medium">{INHERITED_COPY.mark}</span>
      {paidBefore > 0 ? <span>· {INHERITED_COPY.paidBefore(paidBefore)}</span> : null}
    </p>
  )
}
