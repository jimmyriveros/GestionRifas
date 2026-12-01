import type { HelpEntry } from './registry'

/**
 * Los tips del Help Engine (nivel 3, BR-Y107): qué se recuerda y cuál se enseña.
 *
 * LA MEMORIA VIVE EN EL NAVEGADOR, por persona y por VERSIÓN de la ayuda, igual
 * que la de los recorridos (`features/tour/storage.ts`, D-074): es una
 * preferencia de interfaz, no un dato del negocio. No se envía a ningún sitio.
 * Si el almacenamiento no está disponible —modo privado—, el tip no se enseña:
 * mejor callar que repetirlo en cada visita.
 *
 * UNO A LA VEZ. Si dos tips cumplen su condición en la misma pantalla, se
 * enseña el de mayor prioridad; el otro espera a que ese se descarte.
 */

const PREFIX = 'rifas.help'

type TipRef = Pick<HelpEntry, 'id' | 'version'>

export function tipStorageKey(viewer: string, entry: TipRef): string {
  return `${PREFIX}.${viewer}.${entry.id}@${entry.version}`
}

function safely<T>(fallback: T, run: () => T): T {
  try {
    return run()
  } catch {
    return fallback
  }
}

export function isTipDismissed(viewer: string, entry: TipRef): boolean {
  return safely(true, () => window.localStorage.getItem(tipStorageKey(viewer, entry)) !== null)
}

export function dismissTip(viewer: string, entry: TipRef): void {
  safely(undefined, () =>
    window.localStorage.setItem(tipStorageKey(viewer, entry), new Date().toISOString()),
  )
}

type Candidate = Pick<HelpEntry, 'id' | 'priority'>

/** De los tips que hoy cumplen su condición, el único que se enseña. */
export function pickTip<T extends Candidate>(eligible: readonly T[]): T | null {
  let best: T | null = null
  for (const entry of eligible) {
    if (
      best === null ||
      entry.priority > best.priority ||
      (entry.priority === best.priority && entry.id < best.id)
    ) {
      best = entry
    }
  }
  return best
}

/**
 * El turno entre los tips montados a la vez. Un almacén mínimo para
 * `useSyncExternalStore`: cada `HelpTip` se apunta mientras cumple su condición
 * y pregunta si es el elegido.
 */
export function createTipTurn() {
  const candidates = new Map<string, Candidate>()
  const listeners = new Set<() => void>()

  function emit() {
    for (const listener of listeners) listener()
  }

  return {
    enter(entry: Candidate): () => void {
      candidates.set(entry.id, entry)
      emit()
      return () => {
        if (candidates.delete(entry.id)) emit()
      }
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    /** El id del tip al que le toca, o `null`. */
    current(): string | null {
      return pickTip([...candidates.values()])?.id ?? null
    },
  }
}

/** El turno de la página: hay una sola pantalla a la vez. */
export const tipTurn = createTipTurn()
