import Link from 'next/link'

import { HELP_COPY } from '../copy'
import type { HelpEntry } from '../registry'

/**
 * El contenido de UNA ayuda: sus pasos, sus párrafos y a dónde seguir. Sin
 * estado: lo pintan igual el panel bajo demanda, la ayuda abierta en el sitio y
 * el centro de ayuda.
 */
export function HelpContent({ entry }: { entry: HelpEntry }) {
  return (
    <div className="space-y-2 text-sm leading-relaxed" data-help-content={entry.id}>
      {entry.steps && entry.steps.length > 0 ? (
        <ol className="list-decimal space-y-1 ps-5" aria-label={HELP_COPY.center.stepsLabel}>
          {entry.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : null}
      {entry.body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {entry.related ? (
        <p>
          <Link
            href={entry.related.href}
            className="text-link inline-flex min-h-11 items-center font-medium underline underline-offset-2"
          >
            {entry.related.label}
          </Link>
        </p>
      ) : null}
    </div>
  )
}
