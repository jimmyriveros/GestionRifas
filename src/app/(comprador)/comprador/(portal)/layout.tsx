import { BuyerHeader } from '@/features/buyers/components/BuyerHeader'
import { LocalCartSync } from '@/features/buyers/components/LocalCartSync'
import { requireBuyer } from '@/features/buyers/session'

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
  const profile = await requireBuyer('/comprador/boletas')
  const firstName = profile.fullName.split(' ')[0] ?? profile.fullName

  return (
    <>
      <BuyerHeader firstName={firstName} hasInternalAccess={profile.hasInternalAccess} />
      {/* En el teléfono la navegación va abajo, fija: el contenido le deja su sitio. */}
      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-12">
        <LocalCartSync />
        {children}
      </main>
    </>
  )
}
