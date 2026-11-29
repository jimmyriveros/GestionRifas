import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { RESERVATION_SETTINGS_COPY } from '../copy'
import { getReservationSettings } from '../queries'
import { ReservationSettingsDialog } from './ReservationSettingsDialog'

const C = RESERVATION_SETTINGS_COPY

/**
 * La reserva de las solicitudes del catalogo en la ficha de una rifa (D-263,
 * BR-Y11). Junto a los apartados de los vendedores, que son otra cosa. La lee el
 * personal; el boton para cambiarla solo aparece si la base dice que quien mira
 * puede (`can_manage`, la capacidad del Dueño).
 */
export async function ReservationSettingsCard({
  raffleId,
  editable,
}: {
  raffleId: string
  editable: boolean
}) {
  const settings = await getReservationSettings(raffleId)
  if (!settings) return null
  const reviewHours = Math.max(1, Math.round(settings.reviewMinutes / 60))

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-base">
          <h3>{C.title}</h3>
        </CardTitle>
        {settings.canManage && editable ? (
          <ReservationSettingsDialog
            raffleId={raffleId}
            durationMinutes={settings.durationMinutes}
            extensionMinutes={settings.extensionMinutes}
            maxExtensions={settings.maxExtensions}
            reviewHours={reviewHours}
          />
        ) : null}
      </CardHeader>
      <CardContent className="space-y-1 text-sm">
        <p>{C.duration(settings.durationMinutes)}</p>
        <p>{C.noExtension}</p>
        <p>
          {C.review(reviewHours)} {C.reviewAfter}
        </p>
        {settings.extensionMinutes !== null && settings.maxExtensions > 0 ? (
          <p className="text-muted-foreground">
            {C.extensionPlanned(settings.extensionMinutes, settings.maxExtensions)}
          </p>
        ) : null}
        {!settings.canManage ? <p className="text-muted-foreground">{C.onlyOwner}</p> : null}
      </CardContent>
    </Card>
  )
}
