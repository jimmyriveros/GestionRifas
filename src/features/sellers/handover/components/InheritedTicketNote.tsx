import { ArrowRightLeftIcon } from 'lucide-react'

import { INHERITED_COPY } from '../copy'

/**
 * La marca de una boleta que el vendedor recibió de otro (V2-P-15, BR-TP12):
 * «Recibida de otro vendedor» y, si ya tenía abonos, la SUMA de lo abonado
 * antes de que la atendiera. Nunca los abonos uno por uno ni quién los recibió.
 * Con texto e icono, no solo color (CLAUDE.md §27).
 *
 * La suma va en su propio renglón, alineado con el texto: en un teléfono, con
 * «·» en la misma línea, se partía y el separador quedaba suelto al empezar el
 * segundo renglón (I-240 (6), P04). Sin `paidBefore` solo se marca la boleta:
 * es lo que usa el detalle, donde la tarjeta de abonos ya dice la suma.
 */
export function InheritedTicketNote({ paidBefore = 0 }: { paidBefore?: number }) {
  return (
    <p
      className="text-muted-foreground grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-1.5 text-xs"
      data-inherited-ticket
    >
      <ArrowRightLeftIcon className="mt-px size-3.5 shrink-0" aria-hidden />
      <span className="text-foreground font-medium">{INHERITED_COPY.mark}</span>
      {paidBefore > 0 ? (
        <span className="col-start-2" data-inherited-paid-before>
          {INHERITED_COPY.paidBefore(paidBefore)}
        </span>
      ) : null}
    </p>
  )
}
