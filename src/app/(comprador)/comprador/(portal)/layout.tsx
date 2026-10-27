import { BuyerHeader } from '@/features/buyers/components/BuyerHeader'
import { LocalCartSync } from '@/features/buyers/components/LocalCartSync'
import { requireBuyer } from '@/features/buyers/session'

/**
 * El portal del comprador con sesion (D-263): «Mis boletas», «Mis
 * solicitudes», «Carritos» y «Mi cuenta». Sin sesion de comprador no se pinta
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
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 pt-6 pb-[calc(3rem+env(safe-area-inset-bottom,0px))]">
        <LocalCartSync />
        {children}
      </main>
    </>
  )
}
