'use client'

import { LightbulbIcon } from 'lucide-react'
import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'

import { HELP_COPY } from '../copy'
import { getHelp, type HelpId } from '../registry'
import { dismissTip, isTipDismissed, tipTurn } from '../tips'

/**
 * Nivel 3 — un tip (BR-Y107): una recomendación breve que aparece cuando viene
 * al caso y se puede descartar.
 *
 *   * `when` es la condición, y la decide la pantalla con lo que ya tiene delante
 *     —cuántas boletas hay, si se usó o no un botón—. No se sigue a nadie ni se
 *     guarda nada de lo que hace;
 *   * descartado, no vuelve para esa persona (`viewer`) ni esa versión de la
 *     ayuda; el contenido sigue consultable en el centro de ayuda;
 *   * si varios cumplen su condición a la vez, se ve UNO: el de mayor prioridad;
 *   * no tapa nada: ocupa su sitio en el flujo, no flota sobre los controles, y
 *     se anuncia de forma amable (`role="status"`), sin robar el foco.
 *
 * `action` es la acción relacionada —un botón de verdad de la pantalla—, para
 * que la sugerencia se pueda seguir de un toque.
 */
export function HelpTip({
  id,
  when,
  viewer,
  action,
  className,
}: {
  id: HelpId
  when: boolean
  /** Quién lo ve: separa el descarte entre personas que comparten un dispositivo. */
  viewer: string
  action?: ReactNode
  className?: string
}) {
  const entry = getHelp(id)
  // Sin `localStorage` hasta que hay ventana: en el servidor y al hidratar, nada.
  const [dismissed, setDismissed] = useState<boolean | null>(null)

  useEffect(() => {
    const stored = isTipDismissed(viewer, entry)
    // Lectura de un almacén externo al montar: una vez por persona y ayuda.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDismissed(stored)
  }, [viewer, entry])

  const eligible = when && dismissed === false

  useEffect(() => {
    if (!eligible) return
    return tipTurn.enter(entry)
  }, [eligible, entry])

  const current = useSyncExternalStore(tipTurn.subscribe, tipTurn.current, () => null)

  const dismiss = useCallback(() => {
    dismissTip(viewer, entry)
    setDismissed(true)
  }, [viewer, entry])

  if (!eligible || current !== entry.id) return null

  return (
    <div
      role="status"
      className={
        className ??
        'border-status-info-border bg-status-info-surface text-status-info-text my-3 flex flex-col gap-2 rounded-lg border px-3 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between'
      }
      data-help-tip={entry.id}
    >
      <p className="flex min-w-0 items-start gap-2">
        <LightbulbIcon className="text-status-info-icon mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          <span className="sr-only">{`${HELP_COPY.tip.label}: `}</span>
          {entry.body.join(' ')}
        </span>
      </p>
      <span className="flex shrink-0 flex-wrap items-center gap-2">
        {action}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="min-h-11"
          onClick={dismiss}
          aria-label={HELP_COPY.tip.dismissAria(entry.title)}
        >
          {HELP_COPY.tip.dismiss}
        </Button>
      </span>
    </div>
  )
}
