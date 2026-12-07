import Link from 'next/link'
import type { ReactNode } from 'react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

/**
 * La tarjeta de las pantallas de entrada del comprador: ingresar, crear la
 * cuenta, recuperar la contraseña (D-263). Centrada y de cristal, sobre el fondo
 * del catalogo: quien llega aqui viene de ver unos numeros y no tiene que sentir
 * que salio a otra aplicacion.
 */
export function BuyerAuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center gap-4 px-4 py-10">
      <Link
        href="/comprador/boletas"
        className="text-foreground mx-auto flex items-center gap-2 text-sm font-semibold"
      >
        <span
          className="ring-primary/40 text-primary-foreground flex size-8 items-center justify-center rounded-full bg-[linear-gradient(140deg,var(--ds-brand-default),var(--ds-brand-hover))] text-xs ring-1"
          aria-hidden
        >
          R
        </span>
        Rifas
      </Link>
      <Card className="border-border-glass bg-(--ui-buyer-panel-surface) backdrop-blur-md">
        <CardHeader>
          <CardTitle>
            <h1 className="text-xl font-semibold">{title}</h1>
          </CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </CardHeader>
        <CardContent className="space-y-4">{children}</CardContent>
      </Card>
      {footer ? <div className="text-muted-foreground text-center text-sm">{footer}</div> : null}
    </main>
  )
}
