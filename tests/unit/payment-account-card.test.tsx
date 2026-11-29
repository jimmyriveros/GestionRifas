/**
 * La tarjeta de una cuenta del vendedor montada de verdad (D-267, BR-Y32): el
 * portapapeles que responde y el que falla, y lo que dice después del ÚLTIMO
 * intento. La usan «Realiza tu pago» y «Realizar un abono» (D-272).
 *
 * El navegador de verdad, con permisos de portapapeles y a 320 px, está en
 * `tests/e2e/compra-v2.spec.ts`. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const refresh = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh }),
  usePathname: () => '/comprador/solicitudes/x',
  useSearchParams: () => new URLSearchParams(),
}))

const { PaymentAccountCard } = await import('@/features/buyers/components/PaymentAccountCard')
const { BUYER_COPY } = await import('@/features/buyers/copy')

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const P = BUYER_COPY.payment

const BREB = {
  sortOrder: 1,
  kind: 'breb' as const,
  holderName: 'María Gómez',
  phone: null,
  bankName: null,
  accountType: null,
  accountNumber: null,
  identifier: '@Maria.Gomez_01',
}
const BANK = {
  sortOrder: 2,
  kind: 'bank' as const,
  holderName: 'Carlos Ruiz',
  phone: null,
  bankName: 'Banco de Bogotá',
  accountType: 'savings' as const,
  accountNumber: '0012-345 678',
  identifier: null,
}

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  refresh.mockReset()
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(navigator, 'clipboard')
})

function setClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  })
}

function button(name: string): HTMLButtonElement {
  const found = [...container.querySelectorAll('button')].find((b) =>
    (b.textContent ?? '').startsWith(name),
  )
  if (!found) throw new Error(`No está el botón ${name}`)
  return found
}

async function click(target: HTMLElement) {
  await act(async () => {
    target.click()
  })
}

describe('La tarjeta de una cuenta', () => {
  it('copia solo el dato, exacto, y lo dice después de que el portapapeles respondió', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    setClipboard(writeText)
    act(() => root.render(<PaymentAccountCard account={BREB} />))

    const status = container.querySelector('[role="status"]')!
    expect(status.textContent).toBe('')
    const copiar = button('Copiar llave')
    // El nombre accesible dice cuál: con dos cuentas iguales, «Copiar llave» a secas no basta.
    expect(copiar.textContent).toBe('Copiar llave de Bre-B: @Maria.Gomez_01')

    await click(copiar)
    expect(writeText).toHaveBeenCalledWith('@Maria.Gomez_01')
    expect(status.textContent).toBe('Llave copiada.')
  })

  it('la cuenta bancaria enseña banco, tipo, número y titular, y copia solo el número', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    setClipboard(writeText)
    act(() => root.render(<PaymentAccountCard account={BANK} />))

    const texto = container.textContent ?? ''
    for (const parte of [
      'Banco de Bogotá',
      'Tipo de cuenta',
      'Ahorros',
      'Número de cuenta',
      '0012-345 678',
      'Titular',
      'Carlos Ruiz',
    ]) {
      expect(texto).toContain(parte)
    }
    await click(button('Copiar número de cuenta'))
    expect(writeText).toHaveBeenCalledWith('0012-345 678')
    expect(container.querySelector('[role="status"]')!.textContent).toBe(
      'Número de cuenta copiado.',
    )
  })

  it('si el portapapeles falla, no dice que copió: deja el dato seleccionado y explica cómo', async () => {
    setClipboard(() => Promise.reject(new Error('NotAllowedError')))
    act(() => root.render(<PaymentAccountCard account={BREB} />))

    await click(button('Copiar llave'))
    const status = container.querySelector('[role="status"]')!
    expect(status.textContent).toBe(P.copyFailed)
    expect(window.getSelection()?.toString()).toBe('@Maria.Gomez_01')
  })

  it('sin portapapeles —contexto inseguro— tampoco', async () => {
    act(() => root.render(<PaymentAccountCard account={BREB} />))
    await click(button('Copiar llave'))
    expect(container.querySelector('[role="status"]')!.textContent).toBe(P.copyFailed)
  })
})

describe('La tarjeta dice lo que pasó en el ÚLTIMO intento de copiar', () => {
  const status = () => container.querySelector('[role="status"]')!.textContent
  const iconoCopiado = () => container.querySelector('svg.lucide-check')
  const iconoCopiar = () => container.querySelector('svg.lucide-copy')

  beforeEach(() => {
    window.getSelection()?.removeAllRanges()
  })

  it('éxito y, antes de los dos segundos, un fallo: el error sale al instante y el éxito se va', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    let falla = false
    setClipboard(() => (falla ? Promise.reject(new Error('NotAllowedError')) : Promise.resolve()))
    act(() => root.render(<PaymentAccountCard account={BREB} />))

    await click(button('Copiar llave'))
    expect(status()).toBe('Llave copiada.')
    expect(iconoCopiado()).not.toBeNull()

    // Medio segundo después —el aviso de éxito dura dos—, el segundo intento falla.
    await act(async () => {
      vi.advanceTimersByTime(500)
    })
    falla = true
    await click(button('Copiar llave'))
    expect(status()).toBe(P.copyFailed)
    expect(iconoCopiado()).toBeNull()
    expect(iconoCopiar()).not.toBeNull()
    // La copia a mano sigue a mano: el dato, entero y seleccionado.
    expect(window.getSelection()?.toString()).toBe('@Maria.Gomez_01')

    // Y el temporizador del éxito anterior no borra el error al cumplirse.
    await act(async () => {
      vi.advanceTimersByTime(2_500)
    })
    expect(status()).toBe(P.copyFailed)
  })

  it('un fallo y después un éxito: el error se va y se dice que se copió', async () => {
    let falla = true
    setClipboard(() => (falla ? Promise.reject(new Error('NotAllowedError')) : Promise.resolve()))
    act(() => root.render(<PaymentAccountCard account={BREB} />))

    await click(button('Copiar llave'))
    expect(status()).toBe(P.copyFailed)
    falla = false
    await click(button('Copiar llave'))
    expect(status()).toBe('Llave copiada.')
    expect(iconoCopiado()).not.toBeNull()
  })

  it('una respuesta anterior que llega tarde no pisa el resultado del último intento', async () => {
    // Primer intento lento que acaba bien; el segundo falla enseguida.
    let terminarPrimero: () => void = () => {}
    const writeText = vi
      .fn<(text: string) => Promise<void>>()
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            terminarPrimero = resolve
          }),
      )
      .mockImplementationOnce(() => Promise.reject(new Error('NotAllowedError')))
    setClipboard(writeText)
    act(() => root.render(<PaymentAccountCard account={BREB} />))

    await click(button('Copiar llave'))
    await click(button('Copiar llave'))
    expect(status()).toBe(P.copyFailed)

    await act(async () => {
      terminarPrimero()
    })
    expect(writeText).toHaveBeenCalledTimes(2)
    expect(status()).toBe(P.copyFailed)
    expect(iconoCopiado()).toBeNull()
  })

  it('y al revés: un fallo anterior que llega tarde no quita el éxito ni selecciona nada', async () => {
    let fallarPrimero: () => void = () => {}
    const writeText = vi
      .fn<(text: string) => Promise<void>>()
      .mockImplementationOnce(
        () =>
          new Promise<void>((_, reject) => {
            fallarPrimero = () => reject(new Error('NotAllowedError'))
          }),
      )
      .mockImplementationOnce(() => Promise.resolve())
    setClipboard(writeText)
    act(() => root.render(<PaymentAccountCard account={BREB} />))

    await click(button('Copiar llave'))
    await click(button('Copiar llave'))
    expect(status()).toBe('Llave copiada.')

    await act(async () => {
      fallarPrimero()
    })
    expect(status()).toBe('Llave copiada.')
    expect(iconoCopiado()).not.toBeNull()
    expect(window.getSelection()?.toString()).toBe('')
  })
})
