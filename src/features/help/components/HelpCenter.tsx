import { helpAnchor, helpCenterGroups, type HelpRole } from '../registry'
import { HelpContent } from './HelpContent'

/**
 * Nivel 5 — el centro de ayuda (BR-Y108): todas las ayudas de un rol, por
 * módulo, para volver a consultarlas. Es una LISTA que sale del registro: no
 * tiene buscador, ni administración, ni contenido propio. Una ayuda nueva en el
 * registro aparece aquí sola.
 *
 * Cada pregunta es un `details` nativo —se abre con el teclado y con el dedo— y
 * tiene su ancla, para enlazarla desde un aviso o desde otra ayuda.
 */
export function HelpCenter({ role }: { role: HelpRole }) {
  const groups = helpCenterGroups(role)

  return (
    <div className="space-y-8" data-help-center={role}>
      {groups.map((group) => (
        <section key={group.module} aria-labelledby={`ayuda-${helpAnchor(group.module)}`}>
          <h2 id={`ayuda-${helpAnchor(group.module)}`} className="mb-2 text-lg font-semibold">
            {group.module}
          </h2>
          <ul className="divide-border border-border divide-y rounded-xl border">
            {group.entries.map((entry) => (
              <li key={entry.id} id={helpAnchor(entry.id)} className="scroll-mt-20 px-4">
                <details className="group">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 font-medium [&::-webkit-details-marker]:hidden">
                    {entry.title}
                    <span
                      aria-hidden
                      className="text-muted-foreground transition-transform group-open:rotate-90"
                    >
                      ›
                    </span>
                  </summary>
                  <div className="pb-4">
                    <HelpContent entry={entry} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
