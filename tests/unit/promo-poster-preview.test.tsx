/**
 * La vista previa de la boleta promocional montada de verdad (D-268): pide la
 * imagen UNA vez, descarga ESE mismo archivo, dice el motivo de un rechazo y
 * reintenta sin pintar nada de respaldo.
 *
 * El recorrido contra la base, con la ruta y el PNG reales, está en
 * `tests/e2e/boleta-promocional.spec.ts`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/image', () => ({
  default: (props: { src: string; alt: string }) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={props.src} alt={props.alt} />
  },
}))
const saveFile = vi.fn()
vi.mock('@/features/weekly-results/share', () => ({ saveFile }))

const { PromoPosterPreview } =
  await import('@/features/promo-posters/components/PromoPosterPreview')
const { PROMO_PREVIEW_COPY } = await import('@/features/promo-posters/copy')

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  saveFile.mockReset()
  vi.stubGlobal(
    'URL',
    Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:imagen-1'), revokeObjectURL: vi.fn() }),
  )
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

function button(name: string): HTMLButtonElement {
  const found = [...container.querySelectorAll('button')].find((b) =>
    (b.textContent ?? '').includes(name),
  )
  if (!found) throw new Error(`No está el botón ${name}`)
  return found
}

async function flush() {
  for (let i = 0; i < 5; i += 1) await act(async () => Promise.resolve())
}

function mount(url = '/api/promo-poster/client?clientId=a&raffleId=b') {
  act(() =>
    root.render(
      <PromoPosterPreview
        imageUrl={url}
        fileName="boleta.png"
        alt="Boleta de Ana"
        downloadLabel="Descargar imagen"
      />,
    ),
  )
}

describe('PromoPosterPreview', () => {
  it('descarga exactamente la imagen que se ve, sin pedirla otra vez', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' }), {
          status: 200,
          headers: { 'content-type': 'image/png' },
        }),
    )
    vi.stubGlobal('fetch', fetchMock)
    mount()
    expect(button('Descargar imagen').disabled).toBe(true)
    expect(container.textContent).toContain(PROMO_PREVIEW_COPY.loading)
    await flush()

    const img = container.querySelector('img')
    expect(img?.getAttribute('src')).toBe('blob:imagen-1')
    expect(img?.getAttribute('alt')).toBe('Boleta de Ana')
    act(() => button('Descargar imagen').click())
    expect(saveFile).toHaveBeenCalledWith('blob:imagen-1', 'boleta.png')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('un rechazo dice su motivo, no pinta ninguna imagen y «Reintentar» la vuelve a pedir', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ error: 'Este cliente no tiene boletas asignadas en una rifa activa.' }),
          {
            status: 409,
            headers: { 'content-type': 'application/json' },
          },
        ),
      )
      .mockResolvedValueOnce(
        new Response(new Blob([new Uint8Array([1])], { type: 'image/png' }), {
          status: 200,
          headers: { 'content-type': 'image/png' },
        }),
      )
    vi.stubGlobal('fetch', fetchMock)
    mount()
    await flush()
    expect(container.textContent).toContain(
      'Este cliente no tiene boletas asignadas en una rifa activa.',
    )
    expect(container.querySelector('img')).toBeNull()
    expect(button('Descargar imagen').disabled).toBe(true)

    act(() => button(PROMO_PREVIEW_COPY.retry).click())
    await flush()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(container.querySelector('img')).not.toBeNull()
  })

  it('un fallo de red usa la frase de siempre', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response('x', { status: 500, headers: { 'content-type': 'text/plain' } }),
      ),
    )
    mount()
    await flush()
    expect(container.textContent).toContain(PROMO_PREVIEW_COPY.failed)
  })
})
