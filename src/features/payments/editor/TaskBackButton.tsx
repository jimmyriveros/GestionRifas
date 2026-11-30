'use client'

import { useRef, useState } from 'react'

import { BackButton } from '@/components/data/BackButton'
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'

import { EDITOR_COPY } from './copy'
import { clearTaskDirty, isTaskDirty } from './leave-guard'

/**
 * La flecha de volver de una tarea (V2-P-16, D-278; BR-X09), junto al título de
 * `TaskHeader`. Es la `BackButton` de siempre —44 px, nombre accesible y globo
 * con el mismo texto— en modo CONTEXTUAL: vuelve al destino que la tarea conoce
 * («Ventas pendientes», la boleta, el cliente, «Mis pagos», el panel) y usa el
 * historial solo si la pantalla anterior es ese destino.
 *
 * Con `onClick` vuelve a otra vista de la MISMA tarea sin navegar: de compartir
 * a la venta confirmada.
 *
 * Si hay algo escrito sin guardar (`useLeaveGuard`), pregunta antes de salir.
 */
export function TaskBackButton({
  href,
  label,
  leaveTitle,
  onClick,
}: {
  /** El destino de contexto; también el de repuesto. */
  href: string
  /** «Volver a Ventas pendientes»: el nombre accesible y el globo. */
  label: string
  /** El título del aviso de salir sin guardar: «Salir sin confirmar la venta». */
  leaveTitle?: string
  onClick?: () => void
}) {
  const [asking, setAsking] = useState(false)
  const pending = useRef<(() => void) | null>(null)

  return (
    <>
      <BackButton
        fallbackHref={href}
        label={label}
        mode="context"
        onNavigate={(go) => {
          const leave = onClick ?? go
          if (!isTaskDirty()) return leave()
          pending.current = leave
          setAsking(true)
        }}
      />
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={leaveTitle ?? EDITOR_COPY.leave.title}
        description={EDITOR_COPY.leave.description}
        confirmLabel={EDITOR_COPY.leave.confirm}
        cancelLabel={EDITOR_COPY.leave.cancel}
        destructive
        onConfirm={() => {
          setAsking(false)
          clearTaskDirty()
          pending.current?.()
          pending.current = null
        }}
      />
    </>
  )
}
