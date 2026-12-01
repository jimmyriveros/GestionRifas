import { parseSyncEvent, type SyncEntity } from './contract'

/**
 * El coordinador de Realtime Sync: decide CUÁNDO se vuelve a pedir la pantalla.
 *
 * No sabe nada de websockets ni de React: recibe señales y avisos de «revalida»
 * y llama a `refresh` —`router.refresh()`— lo menos posible:
 *
 *   * una señal repetida se descarta por su `id`;
 *   * una señal de una entidad que ninguna pantalla montada escucha, también;
 *   * varias señales seguidas se juntan en UN refresco (`debounceMs`), y dos
 *     refrescos nunca van más juntos que `minIntervalMs`;
 *   * mientras alguien tiene un borrador abierto (`addHold`) no se refresca
 *     nada: queda pendiente y se le avisa, para que decida cuándo actualizar.
 *
 * El orden de llegada no importa: ninguna señal trae un estado. Ante la duda
 * —reconexión, volver a la pestaña— se revalida entero.
 */

export type SyncTimers = {
  now: () => number
  setTimeout: (run: () => void, ms: number) => unknown
  clearTimeout: (handle: unknown) => void
}

export type SyncCoordinatorOptions = {
  refresh: () => void
  /** Se llama cuando un refresco lo provocó una señal remota (para anunciarlo). */
  onRemoteRefresh?: () => void
  /**
   * Si ahora se puede pedir la pantalla. Sin conexión, Next convierte un
   * `router.refresh()` fallido en una recarga completa, que cae en «Sin
   * conexión»: lo pendiente se guarda y se pide con `revalidate()` al volver la
   * conexión (revisión de P03, D-283; prueba RT12).
   */
  canRefresh?: () => boolean
  debounceMs?: number
  minIntervalMs?: number
  timers?: SyncTimers
}

export type SyncEventOutcome = 'invalid' | 'duplicate' | 'out_of_scope' | 'held' | 'scheduled'

export type SyncScopeOptions = {
  /** Esta pantalla también se revalida al volver a la pestaña o recuperar la conexión. */
  revalidateOnReturn?: boolean
}

const SEEN_LIMIT = 500

const defaultTimers: SyncTimers = {
  now: () => Date.now(),
  setTimeout: (run, ms) => globalThis.setTimeout(run, ms),
  clearTimeout: (handle) => globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
}

export class SyncCoordinator {
  private readonly refresh: () => void
  private readonly onRemoteRefresh?: () => void
  private readonly canRefresh: () => boolean
  private readonly debounceMs: number
  private readonly minIntervalMs: number
  private readonly timers: SyncTimers

  private readonly seen = new Set<string>()
  private readonly scopes = new Map<
    symbol,
    { entities: ReadonlySet<SyncEntity>; onReturn: boolean }
  >()
  private readonly holds = new Set<symbol>()
  private readonly pending = new Set<SyncEntity | 'all'>()
  private readonly listeners = new Set<() => void>()

  private timer: unknown = null
  private remote = false
  private lastRefreshAt = Number.NEGATIVE_INFINITY

  constructor(options: SyncCoordinatorOptions) {
    this.refresh = options.refresh
    this.onRemoteRefresh = options.onRemoteRefresh
    this.canRefresh = options.canRefresh ?? (() => true)
    this.debounceMs = options.debounceMs ?? 120
    this.minIntervalMs = options.minIntervalMs ?? 800
    this.timers = options.timers ?? defaultTimers
  }

  /** Una pantalla declara qué entidades le importan. Devuelve cómo dejar de escuchar. */
  addScope(entities: readonly SyncEntity[], options: SyncScopeOptions = {}): () => void {
    const key = Symbol('scope')
    this.scopes.set(key, {
      entities: new Set(entities),
      onReturn: options.revalidateOnReturn ?? false,
    })
    return () => {
      this.scopes.delete(key)
    }
  }

  /** Protege un borrador: mientras exista, nada se refresca solo. */
  addHold(): () => void {
    const key = Symbol('hold')
    this.holds.add(key)
    return () => {
      if (!this.holds.delete(key)) return
      // Al soltar el último, lo que quedó pendiente se pide ahora.
      if (this.holds.size === 0 && this.pending.size > 0) this.schedule(true)
    }
  }

  /** Llega algo por el canal. */
  handleEvent(payload: unknown): SyncEventOutcome {
    const event = parseSyncEvent(payload)
    if (!event) return 'invalid'
    if (this.seen.has(event.id)) return 'duplicate'
    this.remember(event.id)

    if (!this.listens(event.entity)) return 'out_of_scope'
    if (this.holds.size > 0) {
      this.markPending(event.entity)
      return 'held'
    }
    this.pending.add(event.entity)
    this.schedule(true)
    return 'scheduled'
  }

  /**
   * Revalida sin señal: al reconectar, al volver a la pestaña, al recuperar la
   * conexión o a una hora conocida. `force` salta la comprobación de pantallas
   * (lo usa una pantalla que lo pide para sí misma).
   */
  revalidate(options: { force?: boolean } = {}): 'skipped' | 'held' | 'scheduled' {
    // Lo que quedó esperando —sin conexión— se pide aunque ninguna pantalla haya
    // pedido revalidar al volver: era una señal que sí le importaba.
    if (!options.force && !this.hasReturnScope() && this.pending.size === 0) return 'skipped'
    if (this.holds.size > 0) {
      this.markPending('all')
      return 'held'
    }
    this.pending.add('all')
    this.schedule(false)
    return 'scheduled'
  }

  /** La persona pidió ver lo nuevo aunque tenga un borrador abierto. */
  flush(): void {
    this.clearTimer()
    // Sin conexión, recargar sacaría a la persona de su borrador: sigue pendiente.
    if (!this.canRefresh()) return
    this.run()
  }

  /** ¿Hay cambios esperando por un borrador abierto, de alguna de estas entidades? */
  hasPending(entities?: readonly SyncEntity[]): boolean {
    if (this.holds.size === 0 || this.pending.size === 0) return false
    if (!entities || this.pending.has('all')) return true
    return entities.some((entity) => this.pending.has(entity))
  }

  /** Para `useSyncExternalStore`. */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /**
   * Al desmontar: no queda ninguna alarma viva. Las pantallas y los borradores
   * se dan de baja solos (cada `addScope` y `addHold` devuelve cómo).
   */
  dispose(): void {
    this.clearTimer()
    this.remote = false
  }

  private listens(entity: SyncEntity): boolean {
    for (const scope of this.scopes.values()) if (scope.entities.has(entity)) return true
    return false
  }

  private hasReturnScope(): boolean {
    for (const scope of this.scopes.values()) if (scope.onReturn) return true
    return false
  }

  private remember(id: string) {
    this.seen.add(id)
    if (this.seen.size > SEEN_LIMIT) {
      const oldest = this.seen.values().next().value
      if (oldest !== undefined) this.seen.delete(oldest)
    }
  }

  private markPending(entity: SyncEntity | 'all') {
    const before = this.pending.size
    this.pending.add(entity)
    if (this.pending.size !== before) this.notify()
  }

  private schedule(remote: boolean) {
    this.remote = this.remote || remote
    if (this.timer !== null) return
    const sinceLast = this.timers.now() - this.lastRefreshAt
    const wait = Math.max(this.debounceMs, this.minIntervalMs - sinceLast)
    this.timer = this.timers.setTimeout(() => {
      this.timer = null
      if (this.holds.size > 0) {
        this.notify()
        return
      }
      // Sin conexión: lo pendiente se conserva y lo pide `revalidate()` al volver.
      if (!this.canRefresh()) return
      this.run()
    }, wait)
  }

  private run() {
    const remote = this.remote
    this.remote = false
    this.pending.clear()
    this.lastRefreshAt = this.timers.now()
    this.refresh()
    if (remote) this.onRemoteRefresh?.()
    this.notify()
  }

  private clearTimer() {
    if (this.timer === null) return
    this.timers.clearTimeout(this.timer)
    this.timer = null
  }

  private notify() {
    for (const listener of this.listeners) listener()
  }
}
