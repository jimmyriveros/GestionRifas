import { ArrowLeftIcon } from 'lucide-react'
import Link from 'next/link'

import { BUYER_COPY } from '@/features/buyers/copy'
import { HelpCenter } from '@/features/help/components/HelpCenter'
import { HELP_COPY } from '@/features/help/copy'

export const metadata = { title: 'Ayuda' }

/**
 * El centro de ayuda del comprador (Help Engine, D-282, BR-Y108): cómo comprar,
 * cómo pagar y qué significa cada etapa. Vive dentro de su portal —con su
 * sesión y su encabezado— y se llega desde «Mi cuenta» y desde cualquier panel
 * de ayuda. No consulta la base: es texto.
 */
export default function BuyerHelpPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <Link
        href="/comprador/boletas"
        className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1.5 text-sm"
      >
        <ArrowLeftIcon className="size-4" aria-hidden />
        {BUYER_COPY.nav.tickets}
      </Link>
      <div>
        <h1 className="text-2xl font-semibold">{HELP_COPY.center.title}</h1>
        <p className="text-muted-foreground mt-1 text-sm">{HELP_COPY.center.description}</p>
      </div>
      <HelpCenter role="buyer" />
    </div>
  )
}
