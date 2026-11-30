'use client'

import { useEffect } from 'react'

/**
 * Salir sin guardar (V2-P-16, D-278).
 *
 * Una tarea con lo escrito sin guardar —una venta o un abono a medias— lo dice
 * aquí, y dos cosas lo consultan:
 *
 * - la flecha de la tarea (`TaskBackButton`), que pregunta antes de salir;
 * - el navegador, al recargar o cerrar la pestaña (`beforeunload`), que enseña
 *   su propio aviso.
 *
 * Variable de módulo, como `navigation-history`: solo hay una tarea en
 * pantalla, y la flecha la lee en el momento del toque, sin volver a pintarse.
 * Lo que NO cubre: el botón «atrás» del navegador y los enlaces del menú, que
 * el enrutador de Next no deja detener.
 */
let dirty = false

export function isTaskDirty(): boolean {
  return dirty
}

/** Tras confirmar la salida: nada debe volver a preguntar. */
export function clearTaskDirty() {
  dirty = false
}

export function useLeaveGuard(active: boolean) {
  useEffect(() => {
    dirty = active
    if (!active) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      // Los navegadores que aún lo piden para enseñar su aviso.
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      dirty = false
    }
  }, [active])
}
