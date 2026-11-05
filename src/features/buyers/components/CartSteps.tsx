import { cn } from '@/lib/utils'

import { BUYER_COPY } from '../copy'

const C = BUYER_COPY.anonymous.steps
const STEPS = [C.cart, C.account, C.send] as const

/**
 * Por donde va quien compra desde un catalogo (D-266): Carrito → Tu cuenta →
 * Enviar solicitud. ORIENTA, no navega: ningun paso es un enlace, porque los que
 * vienen todavia no se pueden completar desde aqui, y el de hoy lleva
 * `aria-current="step"`.
 *
 * No reutiliza `RaffleWizardSteps` a proposito: aquel es del portal del
 * personal, con sus textos y su color de acento; este vive en el tema del
 * catalogo y no se toca otro portal por parecerse.
 */
export function CartSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <nav aria-label={C.label}>
      <ol className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {STEPS.map((step, index) => {
          const number = index + 1
          const active = number === current
          return (
            <li
              key={step}
              aria-current={active ? 'step' : undefined}
              className={cn(
                'flex items-center gap-2',
                active ? 'text-foreground font-medium' : 'text-muted-foreground',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs tabular-nums',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'border-border-glass-strong border',
                )}
              >
                {number}
              </span>
              <span>
                <span className="sr-only">{C.number(number, STEPS.length)}</span>
                {step}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
