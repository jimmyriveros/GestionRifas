import { CircleHelpIcon } from 'lucide-react'
import Link from 'next/link'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm'
import { BUYER_COPY } from '@/features/buyers/copy'
import { HELP_COPY } from '@/features/help/copy'
import { HELP_CENTER_PATH } from '@/features/help/registry'
import {
  BuyerMarketingSwitch,
  BuyerProfileForm,
} from '@/features/buyers/components/BuyerProfileForm'
import { phoneCountry } from '@/features/buyers/rules'
import { PushNotificationsCard } from '@/features/push/components/PushNotificationsCard'
import { listPushEndpoints } from '@/features/push/queries'
import { requireBuyer } from '@/features/buyers/session'

const C = BUYER_COPY.account

export const metadata = { title: 'Mi cuenta' }

/**
 * «Mi cuenta» (BR-Y04..BR-Y06): datos de contacto, contraseña y autorizaciones.
 * La contraseña se cambia con el formulario de siempre (`ChangePasswordForm`):
 * es la misma cuenta de Auth.
 */
export default async function BuyerAccountPage() {
  const [profile, pushEndpoints] = await Promise.all([
    requireBuyer('/comprador/cuenta'),
    listPushEndpoints('buyer'),
  ])
  const country = phoneCountry(profile.phoneCountry)
  const national =
    country && profile.phoneE164.startsWith(`+${country.dial}`)
      ? profile.phoneE164.slice(country.dial.length + 1)
      : profile.phoneE164

  const phoneStatus = profile.phoneInConflict
    ? C.phoneConflict
    : profile.phoneLoginEnabled
      ? `${C.phoneLogin} ${C.phoneUnverified}`
      : C.phoneNotLogin

  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{C.title}</h1>
        <p className="text-muted-foreground text-sm">{C.description}</p>
        {/* El centro de ayuda del comprador (Help Engine, D-282). */}
        <p>
          <Link
            href={HELP_CENTER_PATH.buyer}
            className="text-link inline-flex min-h-11 items-center gap-1.5 text-sm font-medium underline underline-offset-2"
          >
            <CircleHelpIcon className="size-4" aria-hidden />
            {HELP_COPY.center.link}
          </Link>
        </p>
      </div>

      <Card className="border-border-glass bg-(--ui-buyer-panel-surface)">
        <CardHeader>
          <CardTitle>
            <h2 className="text-base font-semibold">{C.dataTitle}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <BuyerProfileForm
            email={profile.email}
            phoneStatus={phoneStatus}
            defaults={{
              fullName: profile.fullName,
              country: profile.phoneCountry,
              phone: national,
            }}
          />
        </CardContent>
      </Card>

      <Card className="border-border-glass bg-(--ui-buyer-panel-surface)">
        <CardHeader>
          <CardTitle>
            <h2 className="text-base font-semibold">{C.securityTitle}</h2>
          </CardTitle>
          <CardDescription>{C.securityDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>

      {/* V2-P-19: los avisos en este dispositivo, pedidos aquí y nunca solos. */}
      <PushNotificationsCard endpoints={pushEndpoints} audience="buyer" />

      <Card className="border-border-glass bg-(--ui-buyer-panel-surface)">
        <CardHeader>
          <CardTitle>
            <h2 className="text-base font-semibold">{C.privacyTitle}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {profile.termsVersion ? <p>{C.termsAccepted(profile.termsVersion)}</p> : null}
          {profile.privacyVersion ? <p>{C.privacyAccepted(profile.privacyVersion)}</p> : null}
          <BuyerMarketingSwitch accepted={profile.marketingAccepted} />
        </CardContent>
      </Card>
    </>
  )
}
