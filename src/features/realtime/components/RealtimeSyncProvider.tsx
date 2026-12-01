'use client'

import type { RealtimeChannel, RealtimeClient } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'

import {
  catalogSyncTopic,
  SYNC_BROADCAST_EVENT,
  syncChannelConfig,
  userSyncTopic,
  type SyncEntity,
} from '@/features/realtime/contract'
import { SyncCoordinator, type SyncScopeOptions } from '@/features/realtime/coordinator'
import { SYNC_COPY } from '@/features/realtime/copy'

/**
 * Rifas Realtime Sync en el navegador (D-280, `docs/purchase-sales-v2/ARCHITECTURE.md` §13).
 *
 * UN proveedor por portal: abre UNA conexión, se une al canal privado de la
 * persona —y al de disponibilidad de un catálogo, si se le pasa— y entrega cada
 * señal al coordinador, que decide cuándo llamar a `router.refresh()`.
 *
 * LO DE ANTES DE UNIRSE (revisión de P03, D-283, RT25). `readAt` es la hora del
 * servidor en que se leyó la pantalla: el canal pide al unirse lo publicado desde
 * entonces (replay). Lo confirmado en ese hueco llega como cualquier señal, y si
 * no hubo nada no se relee nada.
 *
 * NO DEPENDE DE QUE LAS SEÑALES LLEGUEN (BR-Y95). También revalida:
 *   * al volver a unirse al canal después de una caída;
 *   * al volver a la pestaña, al recuperar la conexión y al volver con «Atrás»
 *     desde la caché del navegador (el regreso desde WhatsApp es eso);
 *   * cada `FALLBACK_POLL_MS` mientras el canal está caído y la pestaña a la
 *     vista: nunca con el canal sano.
 *
 * Y NO ESCRIBE NADA. Recibir una señal solo vuelve a LEER, con la sesión y los
 * permisos de siempre.
 *
 * Al cambiar `userId` —otra cuenta, o ninguna— el efecto se deshace: se dejan
 * los canales y se cierra la conexión antes de abrir la siguiente.
 */

const FALLBACK_POLL_MS = 30_000
const TOKEN_MARGIN_MS = 60_000
const ANNOUNCE_MS = 4_000
/** Rechazos seguidos tras los que se deja un canal: la base dijo que no, y no va a cambiar sola. */
const MAX_CHANNEL_ERRORS = 3

type SyncContextValue = {
  coordinator: SyncCoordinator
}

const SyncContext = createContext<SyncContextValue | null>(null)

type TokenReply = { userId: string | null; token?: string; expiresAt?: number | null }

function realtimeEndpoint(): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!base) return null
  try {
    const url = new URL('realtime/v1', base.endsWith('/') ? base : `${base}/`)
    url.protocol = url.protocol.replace('http', 'ws')
    return url.href
  } catch {
    return null
  }
}

export function RealtimeSyncProvider({
  userId,
  catalogSlug,
  entities,
  readAt,
  children,
}: {
  /** `auth.uid()` de la sesión, leído en el servidor. `null`: nadie con sesión. */
  userId: string | null
  /** El catálogo publicado que se está viendo, si es el caso. */
  catalogSlug?: string | null
  /** Lo que escucha el armazón del portal (la campana, los contadores del menú). */
  entities?: readonly SyncEntity[]
  /**
   * Hora del servidor (ms) en que se leyó la pantalla: `syncReadAt()`. Al unirse,
   * el canal pide lo publicado desde entonces. Sin ella, se une como antes.
   */
  readAt?: number | null
  children: ReactNode
}) {
  const router = useRouter()
  // La última hora recibida; la lee la conexión al abrirse, sin reconectar por ella.
  const readAtRef = useRef(readAt ?? null)
  useEffect(() => {
    readAtRef.current = readAt ?? null
  }, [readAt])
  const [announcement, setAnnouncement] = useState('')
  // Solo para diagnóstico y pruebas: nada de la interfaz depende de este estado.
  const [linkState, setLinkState] = useState<'idle' | 'joined' | 'down'>('idle')

  // Uno por proveedor, para toda su vida: `router` y `setAnnouncement` son estables.
  const [coordinator] = useState(() => {
    let announceTimer: ReturnType<typeof setTimeout> | null = null
    return new SyncCoordinator({
      refresh: () => router.refresh(),
      // Sin conexión no se pide nada: `onOnline` lo pide al volver.
      canRefresh: () => typeof navigator === 'undefined' || navigator.onLine !== false,
      onRemoteRefresh: () => {
        setAnnouncement(SYNC_COPY.updated)
        if (announceTimer !== null) clearTimeout(announceTimer)
        announceTimer = setTimeout(() => setAnnouncement(''), ANNOUNCE_MS)
      },
    })
  })

  useEffect(() => () => coordinator.dispose(), [coordinator])

  // Lo que escucha el armazón, en cualquier pantalla del portal.
  const shellEntities = (entities ?? []).join(',')
  useEffect(() => {
    if (shellEntities === '') return
    return coordinator.addScope(shellEntities.split(',') as SyncEntity[])
  }, [coordinator, shellEntities])

  // La conexión y los canales.
  useEffect(() => {
    const endpoint = realtimeEndpoint()
    const apiKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    const topics = [
      userId ? userSyncTopic(userId) : null,
      catalogSlug ? catalogSyncTopic(catalogSlug) : null,
    ].filter((topic): topic is string => topic !== null)
    if (!endpoint || !apiKey || topics.length === 0) return

    let disposed = false
    let cached: { token: string; expiresAtMs: number } | null = null
    let sessionLost = false
    const joined = new Set<string>()
    const dropped = new Set<string>()
    // La hora en que el servidor leyó la pantalla de ESTA conexión.
    const channelOptions = syncChannelConfig(readAtRef.current)
    const errors = new Map<string, number>()

    /** El token vigente de la sesión. Sin sesión la base no autoriza ningún canal. */
    async function accessToken(): Promise<string | null> {
      if (!userId || sessionLost) return apiKey ?? null
      if (cached && cached.expiresAtMs - TOKEN_MARGIN_MS > Date.now()) return cached.token
      try {
        const response = await fetch('/api/realtime/token', {
          cache: 'no-store',
          redirect: 'manual',
          credentials: 'same-origin',
        })
        const reply: TokenReply | null = response.ok ? await response.json() : null
        if (reply?.token && reply.userId === userId) {
          cached = {
            token: reply.token,
            expiresAtMs: reply.expiresAt ? reply.expiresAt * 1000 : Date.now() + 5 * 60_000,
          }
          return cached.token
        }
        if (response.status === 401 || response.type === 'opaqueredirect' || reply) {
          // La sesión terminó o es de otra persona: se deja de escuchar el canal
          // privado y la pantalla se vuelve a pedir, para que decida el servidor.
          onSessionLost()
        }
      } catch {
        // Sin red: se reintenta en el siguiente latido. El token anterior, si
        // sigue vigente, vale.
        if (cached && cached.expiresAtMs > Date.now()) return cached.token
      }
      return apiKey ?? null
    }

    // La librería de Realtime se carga AQUÍ, cuando hay un canal que abrir, y no
    // con el armazón: importarla arriba la metía en el JavaScript inicial de todas
    // las pantallas, también en las que no abren ningún canal.
    let client: RealtimeClient | null = null
    const channels = new Map<string, RealtimeChannel>()

    function onSessionLost() {
      if (sessionLost || disposed) return
      sessionLost = true
      cached = null
      const privateTopic = userId ? userSyncTopic(userId) : null
      const channel = privateTopic ? channels.get(privateTopic) : undefined
      if (channel && privateTopic) {
        channels.delete(privateTopic)
        joined.delete(privateTopic)
        dropped.delete(privateTopic)
        void client?.removeChannel(channel)
      }
      coordinator.revalidate({ force: true })
    }

    async function start() {
      const { RealtimeClient: Client } = await import('@supabase/supabase-js')
      if (disposed) return
      const socket = new Client(endpoint!, { params: { apikey: apiKey! }, accessToken })
      client = socket
      await socket.setAuth()
      if (disposed) {
        socket.disconnect()
        return
      }
      for (const topic of topics) {
        const channel = socket
          .channel(topic, channelOptions)
          .on('broadcast', { event: SYNC_BROADCAST_EVENT }, (message) => {
            coordinator.handleEvent(message.payload)
          })
          .subscribe((status) => {
            if (disposed) return
            if (status === 'SUBSCRIBED') {
              // Volver a unirse tras una caída: pudo perderse cualquier señal. (Lo
              // de antes de la PRIMERA unión lo trae el replay, arriba.)
              if (dropped.delete(topic)) coordinator.revalidate()
              joined.add(topic)
              errors.delete(topic)
              if (joined.size >= channels.size) setLinkState('joined')
            } else if (
              status === 'CHANNEL_ERROR' ||
              status === 'TIMED_OUT' ||
              status === 'CLOSED'
            ) {
              if (joined.delete(topic) || status !== 'CLOSED') dropped.add(topic)
              setLinkState('down')
              if (status !== 'CHANNEL_ERROR') return
              // Un canal que la base rechaza —acceso revocado, o una base sin la
              // migración— no se reintenta sin fin: la pantalla sigue al día al
              // volver a ella, como antes de Realtime Sync.
              const count = (errors.get(topic) ?? 0) + 1
              errors.set(topic, count)
              if (count >= MAX_CHANNEL_ERRORS && channels.get(topic) === channel) {
                channels.delete(topic)
                dropped.delete(topic)
                void socket.removeChannel(channel)
              }
            }
          })
        channels.set(topic, channel)
      }
    }
    void start()

    // Con el canal caído y la pestaña a la vista, una revalidación espaciada.
    const poll = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      if (joined.size < channels.size) coordinator.revalidate()
    }, FALLBACK_POLL_MS)

    return () => {
      disposed = true
      window.clearInterval(poll)
      for (const channel of channels.values()) void client?.removeChannel(channel)
      client?.disconnect()
    }
  }, [coordinator, userId, catalogSlug])

  // Volver a mirar la pantalla: lo que cambió mientras tanto no llegó por el canal.
  useEffect(() => {
    function onVisibilityChange() {
      if (document.visibilityState === 'visible') coordinator.revalidate()
    }
    function onOnline() {
      coordinator.revalidate()
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) coordinator.revalidate()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('online', onOnline)
    window.addEventListener('pageshow', onPageShow)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('pageshow', onPageShow)
    }
  }, [coordinator])

  const value = useMemo(() => ({ coordinator }), [coordinator])

  return (
    <SyncContext.Provider value={value}>
      {children}
      {/*
        Quien no ve la pantalla se entera de que cambió, sin que nada lo
        interrumpa. Es una región viva SIN `role="status"`: varias pantallas ya
        tienen su propia región de estado —la barra de selección múltiple, el
        plazo de una compra— y dos «status» en la misma pantalla compiten.
      */}
      <span
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        data-sync-announcer
        data-sync-state={linkState}
      >
        {announcement}
      </span>
    </SyncContext.Provider>
  )
}

/** El coordinador del portal, o `null` fuera de un proveedor. */
export function useSyncCoordinator(): SyncCoordinator | null {
  return useContext(SyncContext)?.coordinator ?? null
}

/**
 * Una pantalla declara qué entidades la afectan. Sin proveedor no hace nada.
 * `entities` debe ser estable en contenido; viaja como texto al efecto.
 */
export function useSyncScope(entities: readonly SyncEntity[], options: SyncScopeOptions = {}) {
  const coordinator = useSyncCoordinator()
  const key = entities.join(',')
  const onReturn = options.revalidateOnReturn ?? false
  useEffect(() => {
    if (!coordinator || key === '') return
    return coordinator.addScope(key.split(',') as SyncEntity[], { revalidateOnReturn: onReturn })
  }, [coordinator, key, onReturn])
}

const noopSubscribe = () => () => {}

/**
 * Protege un borrador (BR-Y96): mientras `active`, la pantalla no se actualiza
 * sola. Devuelve si hay cambios esperando —de esas entidades— y cómo pedirlos.
 */
export function useSyncHold(
  active: boolean,
  entities?: readonly SyncEntity[],
): { pending: boolean; flush: () => void } {
  const coordinator = useSyncCoordinator()
  const key = entities?.join(',') ?? ''

  useEffect(() => {
    if (!coordinator || !active) return
    return coordinator.addHold()
  }, [coordinator, active])

  const getSnapshot = useCallback(
    () =>
      coordinator
        ? coordinator.hasPending(key === '' ? undefined : (key.split(',') as SyncEntity[]))
        : false,
    [coordinator, key],
  )
  const pending = useSyncExternalStore(
    coordinator ? coordinator.subscribe : noopSubscribe,
    getSnapshot,
    () => false,
  )
  const flush = useCallback(() => coordinator?.flush(), [coordinator])

  return { pending: active && pending, flush }
}
