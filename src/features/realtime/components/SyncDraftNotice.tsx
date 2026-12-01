'use client'

import { RefreshCwIcon } from 'lucide-react'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { useSyncHold } from '@/features/realtime/components/RealtimeSyncProvider'
import type { SyncEntity } from '@/features/realtime/contract'
import { SYNC_COPY } from '@/features/realtime/copy'

/**
 * Un borrador abierto no se sobrescribe en silencio (BR-Y96, D-280).
 *
 * Mientras `active` —hay algo escrito sin guardar—, Realtime Sync NO vuelve a
 * pedir la pantalla. Si mientras tanto cambia algo de `entities`, aparece este
 * aviso y la persona decide cuándo actualizar. Guardar sigue siendo seguro sin
 * tocarlo: la base revalida la operación entera dentro de su transacción.
 *
 * Sin proveedor de Realtime Sync no pinta nada.
 */
export function SyncDraftNotice({
  active,
  entities,
  kind,
}: {
  active: boolean
  entities: readonly SyncEntity[]
  kind: keyof typeof SYNC_COPY.draft
}) {
  const { pending, flush } = useSyncHold(active, entities)
  if (!pending) return null
  const copy = SYNC_COPY.draft[kind]

  return (
    <div className="mt-3" data-sync-draft-notice>
      <Notice
        tone="warning"
        live
        icon={<RefreshCwIcon />}
        action={
          <Button type="button" variant="outline" size="sm" className="min-h-11" onClick={flush}>
            {copy.action}
          </Button>
        }
      >
        <strong className="font-semibold">{copy.title}.</strong> {copy.body}
      </Notice>
    </div>
  )
}
