import { PageHeader } from '@/components/data/PageHeader'
import { HelpCenter } from '@/features/help/components/HelpCenter'
import { HELP_COPY } from '@/features/help/copy'

export const metadata = { title: 'Ayuda' }

/**
 * El centro de ayuda del vendedor (Help Engine, D-282, BR-Y108): todas las
 * ayudas de su rol, tal como salen del registro. No consulta la base ni lee
 * nada de nadie: es texto.
 */
export default function SellerHelpPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader title={HELP_COPY.center.title} description={HELP_COPY.center.description} />
      <HelpCenter role="seller" />
    </div>
  )
}
