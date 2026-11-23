/**
 * `useClipboard` (BR-K13, D-267): lo que enseñan sus cuatro consumidores
 * —«Comparte tu catálogo», «Resultados de la semana», «Para enviar ahora» y
 * «Cómo pagar»— tiene que ser el resultado del ÚLTIMO intento de copiar.
 *
 *   · `copied` y `failed` nunca son verdad a la vez, y los decide el último intento;
 *   · una respuesta anterior que llega tarde no los toca;
 *   · el éxito se apaga solo a los dos segundos, contados desde el último éxito;
 *   · `copy` sigue devolviendo lo que pasó en SU intento, que es lo que usan los avisos.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useClipboard } from '@/features/catalog/use-clipboard'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

type Clipboard = ReturnType<typeof useClipboard>

let container: HTMLDivElement
let root: Root
let hook: Clipboard

/** Entrega lo que devuelve el hook en cada pintado, para leerlo desde la prueba. */
function Sonda({ onRender }: { onRender: (value: Clipboard) => void }) {
  onRender(useClipboard())
  return null
}

function setClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
}

async function copiar(text = 'x'): Promise<boolean> {
  let ok = false
  await act(async () => {
    ok = await hook.copy(text)
  })
  return ok
}

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() =>
    root.render(
      <Sonda
        onRender={(value) => {
          hook = value
        }}
      />,
    ),
  )
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.useRealTimers()
  Reflect.deleteProperty(navigator, 'clipboard')
})

describe('useClipboard', () => {
  it('éxito y después un fallo: `copied` se apaga y `failed` se enciende al instante', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    let falla = false
    setClipboard(() => (falla ? Promise.reject(new Error('no')) : Promise.resolve()))

    expect(await copiar()).toBe(true)
    expect([hook.copied, hook.failed]).toEqual([true, false])

    await act(async () => {
      vi.advanceTimersByTime(500)
    })
    falla = true
    expect(await copiar()).toBe(false)
    expect([hook.copied, hook.failed]).toEqual([false, true])

    // El temporizador del éxito anterior quedó cancelado.
    await act(async () => {
      vi.advanceTimersByTime(3_000)
    })
    expect([hook.copied, hook.failed]).toEqual([false, true])
  })

  it('un fallo y después un éxito: `failed` se apaga', async () => {
    let falla = true
    setClipboard(() => (falla ? Promise.reject(new Error('no')) : Promise.resolve()))
    expect(await copiar()).toBe(false)
    expect([hook.copied, hook.failed]).toEqual([false, true])
    falla = false
    expect(await copiar()).toBe(true)
    expect([hook.copied, hook.failed]).toEqual([true, false])
  })

  it('sin portapapeles cuenta como fallo', async () => {
    expect(await copiar()).toBe(false)
    expect([hook.copied, hook.failed]).toEqual([false, true])
  })

  it('una respuesta anterior que llega tarde no toca el estado, pero devuelve lo que pasó', async () => {
    let terminarPrimero: () => void = () => {}
    setClipboard(
      vi
        .fn<(text: string) => Promise<void>>()
        .mockImplementationOnce(
          () =>
            new Promise<void>((resolve) => {
              terminarPrimero = resolve
            }),
        )
        .mockImplementationOnce(() => Promise.reject(new Error('no'))),
    )

    let primero: Promise<boolean> = Promise.resolve(false)
    await act(async () => {
      primero = hook.copy('a')
    })
    expect(await copiar('b')).toBe(false)
    expect([hook.copied, hook.failed]).toEqual([false, true])

    await act(async () => {
      terminarPrimero()
    })
    // Su texto sí llegó al portapapeles, y quien llamó lo sabe; lo que se ve no cambia.
    expect(await primero).toBe(true)
    expect([hook.copied, hook.failed]).toEqual([false, true])
  })

  it('el éxito se apaga a los dos segundos del ÚLTIMO éxito', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    setClipboard(() => Promise.resolve())

    await copiar()
    await act(async () => {
      vi.advanceTimersByTime(1_500)
    })
    await copiar()
    await act(async () => {
      vi.advanceTimersByTime(1_500)
    })
    expect(hook.copied).toBe(true)
    await act(async () => {
      vi.advanceTimersByTime(600)
    })
    expect([hook.copied, hook.failed]).toEqual([false, false])
  })
})
