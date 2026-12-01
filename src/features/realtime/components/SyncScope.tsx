'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import {
  useSyncCoordinator,
  useSyncScope,
} from '@/features/realtime/components/RealtimeSyncProvider'
import type { SyncEntity } from '@/features/realtime/contract'

/**
 * Lo que mantiene al día UNA pantalla (BR-K11, D-257, D-279 y, desde D-280,
 * Realtime Sync). Es el antiguo `CatalogRefreshOnFocus`, que sigue haciendo lo
 * suyo y además declara qué señales le importan a la pantalla.
 *
 *   * `entities`    qué entidades la afectan (`purchase`, `payment`, `ticket`…).
 *                   Cuando la base publica que una cambió, la pantalla se vuelve
 *                   a pedir. Solo dentro de un `RealtimeSyncProvider`.
 *   * volver a la pestaña o recuperar la conexión la vuelve a pedir siempre: es
 *     exactamente cuando la persona va a mirar, y lo que pasó mientras tanto no
 *     llegó por ningún canal.
 *   * `intervalMs`  la vuelve a pedir cada tanto, SOLO con la pestaña a la vista
 *                   (el inventario común, que tiene plazos).
 *   * `refreshAt`   instantes (ms de la época) en que algo cambia sin que nadie
 *                   toque nada —el vencimiento de una reserva—.
 *
 * NADA DE ESTO DECIDE NADA. La base interpreta cada vencimiento y cada permiso
 * en cada consulta; esto solo evita que la pantalla enseñe un estado viejo.
 * `router.refresh()` vuelve a pedir el Server Component y conserva el estado de
 * los componentes de cliente: no se pierde el foco, el scroll ni lo escrito.
 *
 * Dentro de un proveedor todo pasa por su coordinador, que junta los refrescos
 * y respeta un borrador abierto. Fuera —una página sin portal— se comporta como
 * siempre.
 */
export function SyncScope({
  entities,
  intervalMs,
  refreshAt,
}: {
  entities?: readonly SyncEntity[]
  intervalMs?: number
  refreshAt?: readonly number[]
} = {}) {
  const router = useRouter()
  const coordinator = useSyncCoordinator()

  useSyncScope(entities ?? [], { revalidateOnReturn: true })

  // Sin proveedor no hay quien escuche la visibilidad: lo hace la pantalla.
  useEffect(() => {
    if (coordinator) {
      // Sin entidades no quedó registrada arriba, y aun así debe revalidarse al volver.
      if ((entities ?? []).length > 0) return
      return coordinator.addScope([], { revalidateOnReturn: true })
    }
    function onVisibilityChange() {
      if (document.visibilityState === 'visible') router.refresh()
    }
    function onOnline() {
      router.refresh()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('online', onOnline)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('online', onOnline)
    }
    // `entities` solo decide si hace falta el registro vacío.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coordinator, router, (entities ?? []).length > 0])

  useEffect(() => {
    if (!intervalMs || intervalMs <= 0) return
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      if (coordinator) coordinator.revalidate({ force: true })
      else router.refresh()
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [coordinator, router, intervalMs])

  // Una sola alarma: la del próximo instante que todavía no llegó. Al
  // refrescarse la página llegan los instantes nuevos y se programa la
  // siguiente. Un segundo de margen, para pedirla cuando la base ya lo ve
  // vencido. La lista viaja como texto para que el efecto no se rehaga en cada
  // pintado.
  const schedule = (refreshAt ?? []).join(',')
  useEffect(() => {
    if (schedule === '') return
    const now = Date.now()
    const next = schedule
      .split(',')
      .map(Number)
      .filter((at) => at > now)
      .sort((a, b) => a - b)[0]
    if (next === undefined) return
    const delay = Math.min(next - now + 1_000, 2_147_000_000)
    const timer = window.setTimeout(() => {
      if (coordinator) coordinator.revalidate({ force: true })
      else router.refresh()
    }, delay)
    return () => window.clearTimeout(timer)
  }, [coordinator, router, schedule])

  return null
}
