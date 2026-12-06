import { BrandScene } from '@/features/brand-theme/effects/BrandScene'
import { BuyerHeader } from '@/features/buyers/components/BuyerHeader'
import { LocalCartSync } from '@/features/buyers/components/LocalCartSync'
import { requireBuyer } from '@/features/buyers/session'
import { HelpProvider } from '@/features/help/components/HelpProvider'
import { BuyerNotificationBell } from '@/features/notifications/components/BuyerNotificationBell'
import { PushOwnerGuard } from '@/features/push/components/PushOwnerGuard'
import { RealtimeSyncProvider } from '@/features/realtime/components/RealtimeSyncProvider'
import { realtimeSyncEnabled } from '@/features/realtime/enabled'
import { syncReadAt } from '@/features/realtime/read-at'
import { getAuthUser } from '@/lib/auth/session'

/**
 * El portal del comprador con sesion (D-263, D-272): «Comprar», «Mis boletas»
 * —con sus compras en proceso— y «Mi cuenta». Sin sesion de comprador no se pinta
 * nada: la guarda manda a su ingreso, o a activar la cuenta a quien ya tiene
 * acceso interno.
 *
 * Al entrar, lo que se hubiera elegido sin sesion en este navegador pasa a la
 * cuenta (`LocalCartSync`).
 */
export default async function BuyerPortalLayout({ children }: { children: React.ReactNode }) {
  // Antes de leer nada: Realtime Sync pide lo publicado desde aquí (D-283).
  const readAt = syncReadAt()
  const profile = await requireBuyer('/comprador/boletas')
  const firstName = profile.fullName.split(' ')[0] ?? profile.fullName
  // Realtime Sync (D-280): el canal privado es el de la sesión, no el de la cuenta.
  const user = realtimeSyncEnabled() ? await getAuthUser() : null

  return (
    <RealtimeSyncProvider
      userId={user?.id ?? null}
      entities={['notification', 'access']}
      readAt={readAt}
    >
      {/* V2-P-19: los avisos de este navegador, de quien entró. */}
      <PushOwnerGuard audience="buyer" />
      <BuyerHeader
        firstName={firstName}
        hasInternalAccess={profile.hasInternalAccess}
        notifications={<BuyerNotificationBell />}
        decoration={<BrandScene variant="band" />}
      />
      {/* En el teléfono la navegación va abajo, fija: el contenido le deja su sitio. */}
      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-12">
        <LocalCartSync />
        <HelpProvider viewer={profile.accountId}>{children}</HelpProvider>
      </main>
    </RealtimeSyncProvider>
  )
}
