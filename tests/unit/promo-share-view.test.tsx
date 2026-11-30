/**
 * La vista para compartir la boleta promocional montada de verdad (D-269,
 * BR-Y41..BR-Y45): una sola imagen para ver, descargar y compartir; el mensaje
 * con el enlace al final una vez; lo que ofrece según el dispositivo; cancelar
 * no es un error; un fallo al copiar deja el texto a mano; y reintentar la
 * imagen solo pide la imagen.
 *
 * El recorrido contra la base, con la confirmación real, está en
 * `tests/e2e/compartir-afiche.spec.ts` y `compartir-afiche-movil.spec.ts`.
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
const toast = { success: vi.fn(), error: vi.fn() }
vi.mock('sonner', () => ({ toast }))

const { PromoShareView } = await import('@/features/promo-posters/components/PromoShareView')
type Target = import('@/features/promo-posters/components/PromoShareView').PromoShareTarget
const { PROMO_SHARE_COPY: C, PROMO_SELLER_COPY } = await import('@/features/promo-posters/copy')

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const PORTAL =
  'http://localhost:3000/comprador/boletas?vendedor=11111111-1111-4111-8111-111111111111&rifa=22222222-2222-4222-8222-222222222222&vigencia=current'
const DEFAULT = `Estas son tus boletas de Rifa Navidad. Puedes consultar la lista completa y el detalle de tus compras en tu portal.`

const BASE: Target = {
  clientId: '33333333-3333-4333-8333-333333333333',
  clientName: 'Ana Torres',
  raffleId: '22222222-2222-4222-8222-222222222222',
  raffleName: 'Rifa Navidad',
  phone: '+57 300 123 4567',
  portalUrl: PORTAL,
  portalStatus: 'active',
  ticketCount: 2,
  hasTemplate: true,
  fileName: 'boleta-promocional-r001.png',
}

let container: HTMLDivElement
let root: Root
let fetchMock: ReturnType<typeof vi.fn>
const originalShare = Object.getOwnPropertyDescriptor(navigator, 'share')
const originalCanShare = Object.getOwnPropertyDescriptor(navigator, 'canShare')
const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')

function pngResponse() {
  return new Response(new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' }), {
    status: 200,
    headers: { 'content-type': 'image/png' },
  })
}

function setNavigator(name: 'share' | 'canShare' | 'clipboard', value: unknown) {
  Object.defineProperty(navigator, name, { configurable: true, writable: true, value })
}

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  saveFile.mockReset()
  toast.success.mockReset()
  toast.error.mockReset()
  fetchMock = vi.fn(async () => pngResponse())
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal(
    'URL',
    Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:imagen-1'), revokeObjectURL: vi.fn() }),
  )
  setNavigator('share', undefined)
  setNavigator('canShare', undefined)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
  for (const [name, original] of [
    ['share', originalShare],
    ['canShare', originalCanShare],
    ['clipboard', originalClipboard],
  ] as const) {
    if (original) Object.defineProperty(navigator, name, original)
    else delete (navigator as unknown as Record<string, unknown>)[name]
  }
})

function buttons(name: string): HTMLButtonElement[] {
  return [...container.querySelectorAll('button')].filter((b) =>
    (b.textContent ?? '').includes(name),
  )
}

function button(name: string): HTMLButtonElement {
  const found = buttons(name)[0]
  if (!found) throw new Error(`No está el botón ${name}`)
  return found
}

function link(name: string): HTMLAnchorElement | null {
  return (
    [...container.querySelectorAll('a')].find((a) => (a.textContent ?? '').includes(name)) ?? null
  )
}

function finalMessage(): string {
  return container.querySelector('[data-share-message]')?.textContent ?? ''
}

function textarea(): HTMLTextAreaElement {
  return container.querySelector('textarea')!
}

function type(value: string) {
  const input = textarea()
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!
  act(() => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function flush() {
  for (let i = 0; i < 6; i += 1) await act(async () => Promise.resolve())
}

async function mount(
  target: Partial<Target> = {},
  props: { justAssigned?: number; afterSave?: boolean } = {},
) {
  act(() => root.render(<PromoShareView target={{ ...BASE, ...target }} {...props} />))
  await flush()
}

describe('PromoShareView — el mensaje', () => {
  it('arranca con el texto aprobado y el enlace al final, una vez', async () => {
    await mount()
    expect(textarea().value).toBe(DEFAULT)
    expect(finalMessage()).toBe(`${DEFAULT}\n\n${PORTAL}`)
    // El enlace largo no se pinta suelto: va dentro del mensaje, plegado en «Ver mensaje final».
    expect(container.querySelector('details')?.open).toBe(false)
    expect(container.querySelector('details')?.textContent).toContain(PORTAL)
    expect(container.textContent).toContain(C.linkAuto)
    expect(container.textContent).toContain(C.messageTitle('Ana Torres'))
    expect(container.textContent).toContain('Ana Torres')
    expect(container.textContent).toContain('+57 300 123 4567')
    expect(container.textContent).toContain(C.scope(2, 'Ana Torres', 'Rifa Navidad'))
  })

  it('editar vale para este envío, borrar todo deja el enlace y se puede volver al predeterminado', async () => {
    await mount()
    expect(buttons(C.restore)).toHaveLength(0)
    type('')
    expect(finalMessage()).toBe(PORTAL)
    type('Hola Ana, te mando tus números.')
    expect(finalMessage()).toBe(`Hola Ana, te mando tus números.\n\n${PORTAL}`)
    type(`Mira tu portal: ${PORTAL}`)
    expect(finalMessage().split(PORTAL)).toHaveLength(2)
    act(() => button(C.restore).click())
    expect(textarea().value).toBe(DEFAULT)
    expect(buttons(C.restore)).toHaveLength(0)
  })

  it('sin portal: el mensaje no lo promete, no hay enlace y se dice por qué', async () => {
    await mount({ portalUrl: null, portalStatus: null })
    expect(textarea().value).toBe('Estas son tus boletas de Rifa Navidad.')
    expect(finalMessage()).toBe('Estas son tus boletas de Rifa Navidad.')
    expect(container.textContent).toContain(C.noPortal)
    expect(container.textContent).toContain(C.messageHelpNoLink)
    expect(container.textContent).not.toContain('/comprador/boletas')
  })

  it('con el vínculo rechazado o sin origen de confianza, también sin enlace y con su motivo', async () => {
    await mount({ portalUrl: null, portalStatus: 'rejected' })
    expect(container.textContent).toContain(C.rejected)
    act(() => root.unmount())
    root = createRoot(container)
    await mount({ portalUrl: null, portalStatus: 'active' })
    expect(container.textContent).toContain(C.noSiteUrl)
  })

  it('con el vínculo propuesto avisa de lo que verá hoy', async () => {
    await mount({ portalStatus: 'proposed' })
    expect(container.textContent).toContain(C.proposed)
    expect(finalMessage()).toContain(PORTAL)
  })
})

describe('PromoShareView — compartir según el dispositivo', () => {
  it('sin compartir archivos: descargar, copiar y WhatsApp con el mensaje escrito', async () => {
    await mount()
    expect(buttons(C.shareBoth)).toHaveLength(0)
    expect(buttons(C.shareImage)).toHaveLength(0)
    // Sin compartir archivos, la acción principal es copiar, y se explica cómo terminar.
    expect(container.textContent).toContain(C.hintFallback)
    expect(buttons(C.copyMessage)).toHaveLength(1)
    const chat = link(C.openWhatsapp)
    expect(chat?.getAttribute('href')).toBe(
      `https://wa.me/573001234567?text=${encodeURIComponent(`${DEFAULT}\n\n${PORTAL}`)}`,
    )
    act(() => button(C.download).click())
    expect(saveFile).toHaveBeenCalledWith('blob:imagen-1', BASE.fileName)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('archivo y texto: comparte el MISMO archivo y el mensaje completo', async () => {
    const share = vi.fn(async (_data: ShareData) => undefined)
    setNavigator('canShare', () => true)
    setNavigator('share', share)
    await mount()
    expect(container.textContent).toContain(C.hintNative)
    // Las alternativas siguen a mano: descargar, copiar y abrir el chat.
    expect(buttons(C.download)).toHaveLength(1)
    expect(buttons(C.copyMessage)).toHaveLength(1)
    expect(link(C.openWhatsapp)).not.toBeNull()
    await act(async () => button(C.shareBoth).click())
    await flush()
    expect(share).toHaveBeenCalledTimes(1)
    const data = share.mock.calls[0]![0] as unknown as ShareData
    expect(data.text).toBe(`${DEFAULT}\n\n${PORTAL}`)
    expect(data.title).toBe(C.shareTitle('Rifa Navidad'))
    const file = data.files![0]!
    expect(file.name).toBe(BASE.fileName)
    expect(file.type).toBe('image/png')
    // Que sea el MISMO archivo que se ve —bytes iguales— se comprueba en el navegador
    // real (compartir-afiche-movil.spec.ts): jsdom no compone un File con el Blob de fetch.
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('solo archivo: comparte la imagen sola y explica que el mensaje se pega aparte', async () => {
    const share = vi.fn(async (_data: ShareData) => undefined)
    setNavigator('canShare', (data: ShareData) => !data.text)
    setNavigator('share', share)
    await mount()
    expect(container.textContent).toContain(C.hintImageOnly)
    expect(buttons(C.copyMessage)).toHaveLength(1)
    await act(async () => button(C.shareImage).click())
    await flush()
    const data = share.mock.calls[0]![0] as unknown as ShareData
    expect(data.text).toBeUndefined()
    expect(data.files).toHaveLength(1)
    expect(finalMessage()).toBe(`${DEFAULT}\n\n${PORTAL}`)
  })

  it('cancelar el menú no es un error: la vista y el mensaje se quedan', async () => {
    setNavigator('canShare', () => true)
    setNavigator(
      'share',
      // En el navegador es un DOMException, que hereda de Error; el de jsdom no.
      vi.fn(async () => Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' }))),
    )
    await mount()
    type('Mi mensaje')
    await act(async () => button(C.shareBoth).click())
    await flush()
    expect(toast.error).not.toHaveBeenCalled()
    expect(textarea().value).toBe('Mi mensaje')
    expect(button(C.shareBoth).disabled).toBe(false)
  })

  it('un fallo de verdad al compartir lo dice', async () => {
    setNavigator('canShare', () => true)
    setNavigator(
      'share',
      vi.fn(async () => Promise.reject(new Error('fallo'))),
    )
    await mount()
    await act(async () => button(C.shareBoth).click())
    await flush()
    expect(toast.error).toHaveBeenCalledWith(C.shareFailed)
  })
})

describe('PromoShareView — copiar', () => {
  it('copia el mensaje completo y lo confirma', async () => {
    const writeText = vi.fn(async () => undefined)
    setNavigator('clipboard', { writeText })
    await mount()
    await act(async () => button(C.copyMessage).click())
    await flush()
    expect(writeText).toHaveBeenCalledWith(`${DEFAULT}\n\n${PORTAL}`)
    expect(toast.success).toHaveBeenCalledWith(C.copied)
  })

  it('si no se puede copiar, lo dice una vez, se queda y deja el texto seleccionado', async () => {
    setNavigator('clipboard', { writeText: vi.fn(async () => Promise.reject(new Error('no'))) })
    await mount()
    await act(async () => button(C.copyMessage).click())
    await flush()
    expect(toast.success).not.toHaveBeenCalled()
    const alert = container.querySelector('[role="alert"]')
    expect(alert?.textContent).toBe(C.copyFailed)
    const selection = window.getSelection()
    expect(selection?.rangeCount).toBe(1)
    // jsdom no convierte la selección en texto: se comprueba dónde está. Que el texto
    // seleccionado sea el mensaje entero se mira en el navegador (compartir-afiche.spec.ts).
    const message = container.querySelector('[data-share-message]')!
    expect(selection!.getRangeAt(0).startContainer).toBe(message)
    expect(message.textContent).toBe(`${DEFAULT}\n\n${PORTAL}`)
    expect(document.activeElement).toBe(container.querySelector('[data-share-message]'))
  })
})

describe('PromoShareView — teléfono, imagen y boletas', () => {
  it('sin teléfono o con uno que no sirve: descargar y copiar, sin chat, con su explicación', async () => {
    await mount({ phone: null })
    expect(link(C.openWhatsapp)).toBeNull()
    expect(container.textContent).toContain(C.noPhone)
    expect(container.textContent).toContain(C.noPhoneHint)
    expect(buttons(C.download)).toHaveLength(1)
    expect(buttons(C.copyMessage)).toHaveLength(1)
    act(() => root.unmount())
    root = createRoot(container)
    await mount({ phone: '12' })
    expect(link(C.openWhatsapp)).toBeNull()
  })

  it('si la imagen falla, recuerda que la operación quedó y reintenta pidiendo solo la imagen', async () => {
    fetchMock.mockImplementationOnce(
      async () =>
        new Response(JSON.stringify({ error: 'No pudimos preparar la imagen.' }), {
          status: 500,
          headers: { 'content-type': 'application/json' },
        }),
    )
    await mount({}, { afterSave: true })
    expect(container.textContent).toContain('No pudimos preparar la imagen.')
    expect(container.textContent).toContain(C.imageFailedSaved)
    // Sin imagen, el mensaje sale igual: copiar y WhatsApp siguen ahí.
    expect(link(C.openWhatsapp)).not.toBeNull()
    // Sin imagen no se ofrece descargarla.
    expect(buttons(C.download)).toHaveLength(0)
    act(() => button(C.retryImage).click())
    await flush()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    for (const call of fetchMock.mock.calls) {
      expect(String(call[0])).toBe(
        `/api/promo-poster/client?clientId=${BASE.clientId}&raffleId=${BASE.raffleId}`,
      )
    }
    expect(container.querySelector('img')?.getAttribute('src')).toBe('blob:imagen-1')
  })

  it('sin boleta promocional en uso: no pide imagen y deja enviar el mensaje', async () => {
    await mount({ hasTemplate: false })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(container.textContent).toContain(PROMO_SELLER_COPY.noTemplate)
    expect(container.textContent).toContain(C.noImageTitle)
    expect(container.textContent).toContain(C.noImageText(true))
    expect(container.querySelector('img')).toBeNull()
    expect(buttons(C.download)).toHaveLength(0)
    expect(buttons(C.copyMessage)).toHaveLength(1)
    expect(link(C.openWhatsapp)).not.toBeNull()
  })

  it('sin boletas hoy: lo explica y no pide nada', async () => {
    await mount({ ticketCount: 0 })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(container.textContent).toContain(PROMO_SELLER_COPY.noTickets)
    expect(container.querySelector('textarea')).toBeNull()
  })

  it('recién asignadas, separa las de esta operación de las que ya tenía', async () => {
    await mount({ ticketCount: 5 }, { justAssigned: 2 })
    expect(container.textContent).toContain(C.scope(5, 'Ana Torres', 'Rifa Navidad', 2))
  })

  it('nada dice que algo se envió, se pagó o se entregó', async () => {
    setNavigator('canShare', () => true)
    setNavigator(
      'share',
      vi.fn(async () => undefined),
    )
    await mount()
    const text = (container.textContent ?? '').toLowerCase()
    for (const word of ['enviado', 'entregado', 'pagado', 'paz y salvo']) {
      expect(text).not.toContain(word)
    }
    expect(text).toContain(C.notSent.toLowerCase())
  })
})
