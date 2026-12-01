import { describe, expect, it, vi } from 'vitest'

import {
  catalogSyncTopic,
  parseSyncEvent,
  SYNC_ENTITIES,
  SYNC_REPLAY_LIMIT,
  syncChannelConfig,
  userSyncTopic,
} from '../../src/features/realtime/contract'
import { SyncCoordinator, type SyncTimers } from '../../src/features/realtime/coordinator'

/**
 * Rifas Realtime Sync (D-280): el contrato de las señales y el coordinador que
 * decide cuándo se vuelve a pedir la pantalla. Sin navegador ni websocket: el
 * tiempo es un reloj falso.
 */

const UID = 'f1d405c0-0ffb-4716-b7d7-92870fbb49d2'

let counter = 0
function signal(entity: string, extra: Record<string, unknown> = {}) {
  counter += 1
  const id = `00000000-0000-4000-8000-${counter.toString().padStart(12, '0')}`
  return {
    id,
    v: 1,
    type: `${entity}.changed`,
    entity,
    entity_id: null,
    at: '2026-11-30T12:00:00Z',
    ...extra,
  }
}

/** Un reloj que avanza a mano. */
function fakeTimers() {
  let now = 0
  let seq = 0
  const pending = new Map<number, { at: number; run: () => void }>()
  const timers: SyncTimers = {
    now: () => now,
    setTimeout: (run, ms) => {
      seq += 1
      pending.set(seq, { at: now + ms, run })
      return seq
    },
    clearTimeout: (handle) => {
      pending.delete(handle as number)
    },
  }
  function advance(ms: number) {
    const target = now + ms
    for (;;) {
      const next = [...pending.entries()].sort((a, b) => a[1].at - b[1].at)[0]
      if (!next || next[1].at > target) break
      pending.delete(next[0])
      now = next[1].at
      next[1].run()
    }
    now = target
  }
  return { timers, advance, pendingCount: () => pending.size }
}

function setup(
  options: { debounceMs?: number; minIntervalMs?: number; online?: () => boolean } = {},
) {
  const clock = fakeTimers()
  const refresh = vi.fn()
  const onRemoteRefresh = vi.fn()
  const coordinator = new SyncCoordinator({
    refresh,
    onRemoteRefresh,
    canRefresh: options.online,
    debounceMs: options.debounceMs ?? 100,
    minIntervalMs: options.minIntervalMs ?? 500,
    timers: clock.timers,
  })
  return { ...clock, refresh, onRemoteRefresh, coordinator }
}

describe('el contrato de una señal', () => {
  it('el canal de una persona lleva su identificador, y nada que no sea un uuid sirve', () => {
    expect(userSyncTopic(UID)).toBe(`sync:user:${UID}`)
    expect(userSyncTopic(UID.toUpperCase())).toBe(`sync:user:${UID}`)
    expect(userSyncTopic('otro')).toBeNull()
    expect(userSyncTopic(`${UID}' or 1=1`)).toBeNull()
    expect(userSyncTopic('*')).toBeNull()
  })

  it('el canal de un catálogo acepta solo un enlace válido', () => {
    expect(catalogSyncTopic('laura-moreno-7k2m')).toBe('sync:catalog:laura-moreno-7k2m')
    expect(catalogSyncTopic('ab')).toBeNull()
    expect(catalogSyncTopic('Laura Moreno')).toBeNull()
    expect(catalogSyncTopic('a:b')).toBeNull()
  })

  it('acepta una señal bien formada y no conserva nada más que lo del contrato', () => {
    const event = parseSyncEvent({
      ...signal('purchase', { entity_id: UID }),
      // Si alguien colara datos en la señal, el contrato no los deja pasar.
      buyer_name: 'Darío',
      amount: 170000,
    })
    expect(event).toMatchObject({
      v: 1,
      entity: 'purchase',
      entityId: UID,
      type: 'purchase.changed',
    })
    expect(Object.keys(event!).sort()).toEqual(['at', 'entity', 'entityId', 'id', 'type', 'v'])
  })

  it.each([
    ['nada', null],
    ['un texto', 'purchase.changed'],
    ['otra versión', { ...signal('purchase'), v: 2 }],
    ['sin identificador', { ...signal('purchase'), id: undefined }],
    ['un identificador que no es uuid', { ...signal('purchase'), id: '1' }],
    ['una entidad desconocida', signal('confirm_sale')],
  ])('descarta %s', (_caso, payload) => {
    expect(parseSyncEvent(payload)).toBeNull()
  })

  it('el identificador de la entidad es una pista: si no es un uuid, se ignora', () => {
    expect(parseSyncEvent(signal('ticket', { entity_id: '1 or 1=1' }))?.entityId).toBeNull()
  })

  it('las entidades son las cinco del contrato', () => {
    expect([...SYNC_ENTITIES]).toEqual(['purchase', 'payment', 'ticket', 'notification', 'access'])
  })

  // Revisión de P03 (D-283, RT25): al unirse, el canal pide lo publicado desde que
  // el servidor leyó la pantalla. Sin esa hora, se une como antes.
  it('RT25 · el canal se une pidiendo lo publicado desde la lectura de la pantalla', () => {
    expect(syncChannelConfig(1_764_600_000_123.7)).toEqual({
      config: {
        private: true,
        broadcast: { replay: { since: 1_764_600_000_123, limit: SYNC_REPLAY_LIMIT } },
      },
    })
    expect(SYNC_REPLAY_LIMIT).toBeLessThanOrEqual(25)
  })

  it.each([null, undefined, 0, -5, Number.NaN, Number.POSITIVE_INFINITY])(
    'sin una hora válida (%s) el canal se une sin replay, privado como siempre',
    (readAt) => {
      expect(syncChannelConfig(readAt)).toEqual({ config: { private: true } })
    },
  )
})

describe('el coordinador', () => {
  it('una señal de algo que la pantalla escucha la vuelve a pedir una vez, y se anuncia', () => {
    const t = setup()
    t.coordinator.addScope(['purchase'])
    expect(t.coordinator.handleEvent(signal('purchase'))).toBe('scheduled')
    expect(t.refresh).not.toHaveBeenCalled()
    t.advance(100)
    expect(t.refresh).toHaveBeenCalledTimes(1)
    expect(t.onRemoteRefresh).toHaveBeenCalledTimes(1)
  })

  it('una señal de algo que ninguna pantalla escucha no pide nada', () => {
    const t = setup()
    t.coordinator.addScope(['notification'])
    expect(t.coordinator.handleEvent(signal('ticket'))).toBe('out_of_scope')
    t.advance(5_000)
    expect(t.refresh).not.toHaveBeenCalled()
  })

  it('RT18 · una señal repetida se descarta por su identificador', () => {
    const t = setup()
    t.coordinator.addScope(['purchase'])
    const repeated = signal('purchase')
    expect(t.coordinator.handleEvent(repeated)).toBe('scheduled')
    t.advance(1_000)
    expect(t.coordinator.handleEvent(repeated)).toBe('duplicate')
    expect(t.coordinator.handleEvent({ ...repeated })).toBe('duplicate')
    t.advance(5_000)
    expect(t.refresh).toHaveBeenCalledTimes(1)
  })

  it('una ráfaga —la misma operación tocó varias tablas— es UN refresco', () => {
    const t = setup()
    t.coordinator.addScope(['purchase', 'payment', 'ticket', 'notification'])
    for (const entity of ['purchase', 'payment', 'ticket', 'notification', 'purchase', 'ticket']) {
      t.coordinator.handleEvent(signal(entity))
    }
    t.advance(100)
    expect(t.refresh).toHaveBeenCalledTimes(1)
  })

  it('dos refrescos nunca van más juntos que el intervalo mínimo', () => {
    const t = setup({ debounceMs: 100, minIntervalMs: 500 })
    t.coordinator.addScope(['purchase'])
    t.coordinator.handleEvent(signal('purchase'))
    t.advance(100)
    expect(t.refresh).toHaveBeenCalledTimes(1)
    // Otra señal 50 ms después: espera a que pase el intervalo, no los 100 ms.
    t.advance(50)
    t.coordinator.handleEvent(signal('purchase'))
    t.advance(100)
    expect(t.refresh).toHaveBeenCalledTimes(1)
    t.advance(350)
    expect(t.refresh).toHaveBeenCalledTimes(2)
  })

  it('RT19 · el orden de llegada no importa: ninguna señal trae un estado', () => {
    const t = setup()
    t.coordinator.addScope(['purchase'])
    const vieja = signal('purchase', { at: '2026-11-30T10:00:00Z' })
    const nueva = signal('purchase', { at: '2026-11-30T12:00:00Z' })
    // Llega primero la nueva y después la vieja: las dos solo piden releer.
    expect(t.coordinator.handleEvent(nueva)).toBe('scheduled')
    expect(t.coordinator.handleEvent(vieja)).toBe('scheduled')
    t.advance(100)
    expect(t.refresh).toHaveBeenCalledTimes(1)
  })

  it('RT23 · con un borrador abierto nada se refresca solo: queda pendiente y se avisa', () => {
    const t = setup()
    t.coordinator.addScope(['purchase', 'notification'])
    const listener = vi.fn()
    t.coordinator.subscribe(listener)
    const release = t.coordinator.addHold()

    expect(t.coordinator.handleEvent(signal('purchase'))).toBe('held')
    t.advance(10_000)
    expect(t.refresh).not.toHaveBeenCalled()
    expect(t.coordinator.hasPending(['purchase'])).toBe(true)
    // El aviso del editor de la compra no salta por un aviso de la campana.
    expect(t.coordinator.hasPending(['payment'])).toBe(false)
    expect(listener).toHaveBeenCalled()

    // Al soltar el borrador —se guardó o se descartó—, lo pendiente se pide.
    release()
    t.advance(100)
    expect(t.refresh).toHaveBeenCalledTimes(1)
    expect(t.coordinator.hasPending()).toBe(false)
  })

  it('con un borrador abierto, «Actualizar ahora» sí refresca', () => {
    const t = setup()
    t.coordinator.addScope(['purchase'])
    t.coordinator.addHold()
    t.coordinator.handleEvent(signal('purchase'))
    t.coordinator.flush()
    expect(t.refresh).toHaveBeenCalledTimes(1)
    expect(t.coordinator.hasPending(['purchase'])).toBe(false)
  })

  it('soltar un borrador sin nada pendiente no pide nada', () => {
    const t = setup()
    t.coordinator.addScope(['purchase'])
    const release = t.coordinator.addHold()
    release()
    release()
    t.advance(5_000)
    expect(t.refresh).not.toHaveBeenCalled()
  })

  it('RT14 · volver a la pantalla revalida solo si una pantalla lo pidió', () => {
    const t = setup()
    t.coordinator.addScope(['notification'])
    expect(t.coordinator.revalidate()).toBe('skipped')
    const leave = t.coordinator.addScope(['purchase'], { revalidateOnReturn: true })
    expect(t.coordinator.revalidate()).toBe('scheduled')
    t.advance(100)
    expect(t.refresh).toHaveBeenCalledTimes(1)
    // No fue una señal remota: no se anuncia como una actualización que llegó sola.
    expect(t.onRemoteRefresh).not.toHaveBeenCalled()
    leave()
    expect(t.coordinator.revalidate()).toBe('skipped')
  })

  it('una pantalla puede pedir su propia revalidación —un vencimiento conocido—', () => {
    const t = setup()
    expect(t.coordinator.revalidate({ force: true })).toBe('scheduled')
    t.advance(100)
    expect(t.refresh).toHaveBeenCalledTimes(1)
  })

  it('revalidar con un borrador abierto también espera', () => {
    const t = setup()
    t.coordinator.addScope(['purchase'], { revalidateOnReturn: true })
    const release = t.coordinator.addHold()
    expect(t.coordinator.revalidate()).toBe('held')
    expect(t.coordinator.hasPending(['purchase'])).toBe(true)
    release()
    t.advance(100)
    expect(t.refresh).toHaveBeenCalledTimes(1)
  })

  it('al dejar la pantalla ya no escucha: RT20, cambiar de pantalla limpia la suscripción', () => {
    const t = setup()
    const leave = t.coordinator.addScope(['purchase'])
    leave()
    expect(t.coordinator.handleEvent(signal('purchase'))).toBe('out_of_scope')
  })

  it('al desmontar no queda ninguna alarma viva', () => {
    const t = setup()
    t.coordinator.addScope(['purchase'])
    t.coordinator.handleEvent(signal('purchase'))
    expect(t.pendingCount()).toBe(1)
    t.coordinator.dispose()
    expect(t.pendingCount()).toBe(0)
    t.advance(5_000)
    expect(t.refresh).not.toHaveBeenCalled()
  })

  it('lo que no es una señal del contrato no hace nada', () => {
    const t = setup()
    t.coordinator.addScope(['purchase'])
    expect(t.coordinator.handleEvent({ entity: 'purchase', confirm: true })).toBe('invalid')
    expect(t.coordinator.handleEvent('purchase.changed')).toBe('invalid')
    t.advance(5_000)
    expect(t.refresh).not.toHaveBeenCalled()
  })

  it('la memoria de señales vistas no crece sin tope', () => {
    const t = setup()
    t.coordinator.addScope(['purchase'])
    const first = signal('purchase')
    t.coordinator.handleEvent(first)
    for (let i = 0; i < 600; i += 1) t.coordinator.handleEvent(signal('purchase'))
    // La primera ya salió de la memoria: vuelve a pedir releer, que es inofensivo.
    expect(t.coordinator.handleEvent(first)).toBe('scheduled')
  })

  // Revisión de P03 (D-283): sin conexión, un refresco fallido recarga la página
  // entera y cae en «Sin conexión» (RT12). Se espera a recuperarla.
  it('sin conexión no se pide la pantalla: lo que llegó queda pendiente y se pide al volver', () => {
    let online = true
    const t = setup({ online: () => online })
    t.coordinator.addScope(['purchase'])
    t.coordinator.handleEvent(signal('purchase'))
    online = false
    t.advance(1_000)
    expect(t.refresh).not.toHaveBeenCalled()
    // La campana —sin revalidar al volver— también recupera lo que quedó esperando.
    online = true
    expect(t.coordinator.revalidate()).toBe('scheduled')
    t.advance(1_000)
    expect(t.refresh).toHaveBeenCalledTimes(1)
    expect(t.onRemoteRefresh).toHaveBeenCalledTimes(1)
  })

  it('sin conexión, revalidar al volver a la pestaña tampoco recarga', () => {
    let online = false
    const t = setup({ online: () => online })
    t.coordinator.addScope(['purchase'], { revalidateOnReturn: true })
    expect(t.coordinator.revalidate()).toBe('scheduled')
    t.advance(5_000)
    expect(t.refresh).not.toHaveBeenCalled()
    online = true
    t.coordinator.revalidate()
    t.advance(1_000)
    expect(t.refresh).toHaveBeenCalledTimes(1)
  })

  it('sin conexión, «Actualizar ahora» no saca a la persona de su borrador', () => {
    let online = false
    const t = setup({ online: () => online })
    t.coordinator.addScope(['purchase'])
    const release = t.coordinator.addHold()
    t.coordinator.handleEvent(signal('purchase'))
    t.coordinator.flush()
    expect(t.refresh).not.toHaveBeenCalled()
    expect(t.coordinator.hasPending(['purchase'])).toBe(true)
    online = true
    t.coordinator.flush()
    expect(t.refresh).toHaveBeenCalledTimes(1)
    release()
  })
})
