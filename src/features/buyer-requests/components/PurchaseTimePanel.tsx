'use client'

import { InfoIcon } from 'lucide-react'
import { useEffect } from 'react'

import { PurchaseStageBadge } from '@/features/buyers/components/PurchaseStatus'
import { syncNowWithServer, useNow } from '@/features/inventory/components/use-now'
import { PURCHASE_STAGE_LABELS } from '@/lib/constants'
import { formatDateTimeEs } from '@/lib/dates'

import { SELLER_SALES_COPY } from '../sales-copy'
import { formatRemaining, type TimePanelInfo } from '../time-panel'

const T = SELLER_SALES_COPY.timePanel

/**
 * El panel temporal de una compra (Escenario 12, D-279): su estado, el plazo
 * que corre y lo que significa. Muted, junto al cliente en pantallas anchas y
 * debajo en el teléfono.
 *
 * LA CUENTA REGRESIVA SOLO INFORMA. Usa el reloj ajustado a la base (`use-now`,
 * cada 15 s) y la fecha GUARDADA: recargar, volver o cambiar de dispositivo no
 * la reinicia. Al llegar a cero no decide nada: la página vuelve a pedirse
 * (`CatalogRefreshOnFocus`) y la base dice la etapa nueva. La cifra no se
 * anuncia en cada cambio; el cambio de ETAPA sí, por la región `status`.
 */
export function PurchaseTimePanel({ info, serverNow }: { info: TimePanelInfo; serverNow: string }) {
  useEffect(() => {
    syncNowWithServer(serverNow)
  }, [serverNow])
  const now = useNow()
  const target = info.countdownTo ? Date.parse(info.countdownTo) : null
  const left = target !== null && now !== 0 ? target - now : null

  const title = T[info.kind]
  let line: React.ReactNode = null
  if (info.kind === 'reservation') {
    line =
      left !== null && left <= 0 ? (
        T.reservationOver
      ) : (
        <>
          {`${T.expiresIn} `}
          <strong className="text-foreground tabular-nums" data-countdown>
            {left === null ? '…' : formatRemaining(left)}
          </strong>
        </>
      )
  } else if (info.kind === 'review' || (info.kind === 'notFound' && info.countdownTo)) {
    line =
      left !== null && left <= 0 ? (
        T.reviewOver
      ) : (
        <>
          {`${T.remaining} `}
          <strong className="text-foreground tabular-nums" data-countdown>
            {left === null ? '…' : formatRemaining(left)}
          </strong>
        </>
      )
  } else if (info.kind === 'reviewEnded' || info.kind === 'notFound') {
    line = T.reviewOver
  } else if (info.dateAt) {
    const when = formatDateTimeEs(info.dateAt)
    line =
      info.kind === 'confirmed'
        ? T.confirmedAt(when)
        : info.kind === 'expired'
          ? T.expiredAt(when)
          : T.cancelledAt(when)
  }

  return (
    <section
      aria-label={T.label}
      className="bg-surface-muted grid gap-2 rounded-[10px] px-4 py-3"
      data-purchase-time-panel={info.kind}
    >
      {/* El cambio de etapa se anuncia una vez; la cuenta regresiva, nunca. */}
      <p role="status" className="sr-only">
        {PURCHASE_STAGE_LABELS[info.stage]}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="text-sm">{title}</strong>
        <PurchaseStageBadge stage={info.stage} />
      </div>
      {line ? (
        <p className="text-muted-foreground flex items-start gap-1.5 text-[0.8125rem]">
          <InfoIcon className="mt-0.5 size-4 shrink-0" strokeWidth={1.7} aria-hidden />
          <span>{line}</span>
        </p>
      ) : null}
      {info.protectedTickets || info.canResend ? (
        <p className="text-muted-foreground text-[0.8125rem]">
          {[info.canResend ? T.canResend : null, info.protectedTickets ? T.protected : null]
            .filter(Boolean)
            .join(' ')}
        </p>
      ) : null}
    </section>
  )
}
