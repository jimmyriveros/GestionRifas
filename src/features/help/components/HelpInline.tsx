import { cn } from '@/lib/utils'

import { getHelp, type HelpId } from '../registry'

/**
 * Nivel 1 — ayuda integrada (BR-Y105): la frase imprescindible para no
 * equivocarse, SIEMPRE a la vista, junto a lo que explica. No se pliega ni se
 * descarta: si es crítica, no depende de que alguien la abra.
 */
export function HelpInline({ id, className }: { id: HelpId; className?: string }) {
  const entry = getHelp(id)
  return (
    <p className={cn('text-muted-foreground text-[0.8125rem]', className)} data-help-inline={id}>
      {entry.body.join(' ')}
    </p>
  )
}
