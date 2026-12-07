import Link from 'next/link'
import type { ReactNode } from 'react'

import { Notice } from '@/components/feedback/Notice'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { BUYER_COPY } from '../copy'

/**
 * Una pagina de textos que la persona acepta (BR-Y04). LO QUE DICE ES UN
 * BORRADOR y la pagina lo dice antes que nada: ninguno de estos textos es
 * asesoria juridica ni un texto aprobado. Sirven para probar el recorrido y
 * guardar que version se acepto.
 */
export function LegalDraftPage({
  title,
  version,
  children,
}: {
  title: string
  version: string
  children: ReactNode
}) {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10">
      <Card className="border-border-glass bg-(--ui-buyer-panel-surface) backdrop-blur-md">
        <CardHeader>
          <CardTitle>
            <h1 className="text-xl font-semibold">{title}</h1>
          </CardTitle>
          <p className="text-muted-foreground text-xs">{`Versión ${version}`}</p>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-relaxed">
          <Notice tone="warning">
            <strong>{BUYER_COPY.legal.draftTitle}.</strong> {BUYER_COPY.legal.draftBody}
          </Notice>
          {children}
          <p>
            <Link href="/comprador/registro" className="text-primary underline underline-offset-2">
              Volver
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
