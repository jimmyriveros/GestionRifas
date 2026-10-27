'use client'

import { TimerIcon } from 'lucide-react'
import { useEffect } from 'react'

import { syncNowWithServer, useNow } from '@/features/inventory/components/use-now'
import { minutesLeft } from '@/features/inventory/rules'
import { formatTimeEs } from '@/lib/dates'

/**
 * Cuanto le queda a la reserva de una solicitud (BR-Y11, BR-Y13).
 *
 * SOLO INFORMA. Que la reserva sigue vigente lo decide la base, con su hora, en
 * cada operacion; aqui se usa el mismo reloj ajustado a la base que los
 * apartados internos (`use-now`, D-257), asi que un telefono atrasado no
 * alarga ni acorta nada. Recargar, ingresar otra vez o abrir otra pestaña no
 * reinicia el plazo: lo da la solicitud guardada.
 *
 * La hora de vencimiento se escribe siempre —viene de la base y no depende de
 * ningun reloj—; los minutos que faltan, solo con el reloj ya ajustado.
 */
export function ReservationCountdown({
  expiresAt,
  serverNow,
  untilLabel,
  endedLabel,
}: {
  expiresAt: string
  serverNow: string
  untilLabel: string
  endedLabel: string
}) {
  useEffect(() => {
    syncNowWithServer(serverNow)
  }, [serverNow])
  const now = useNow()
  const left = now === 0 ? null : minutesLeft(new Date(expiresAt).getTime(), now)

  if (left === 0) {
    return (
      <p className="text-muted-foreground flex items-center gap-2 text-sm" role="status">
        <TimerIcon className="size-4 shrink-0" aria-hidden />
        {endedLabel}
      </p>
    )
  }

  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" role="status">
      <TimerIcon className="text-status-warning-icon size-4 shrink-0" aria-hidden />
      <span>
        {`${untilLabel} `}
        <strong className="whitespace-nowrap">{formatTimeEs(expiresAt)}</strong>
      </span>
      {left !== null ? (
        <span className="text-muted-foreground whitespace-nowrap">
          {left === 1 ? '· Queda 1 minuto' : `· Quedan ${left} minutos`}
        </span>
      ) : null}
    </p>
  )
}
