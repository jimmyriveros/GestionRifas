/**
 * Lo que pasa en el detalle de una solicitud después de guardar (D-269,
 * BR-Y41): el resultado se dice arriba, solo una operación con boletas
 * asignadas propone compartir, la propuesta espera a la página recargada, una
 * respuesta repetida no abre otra vista y el resultado sobrevive a que el
 * formulario desaparezca.
 *
 * La vista de compartir se sustituye por un doble que cuenta cuántas hay y
 * con qué datos: ella tiene sus propias pruebas (`promo-share-view.test.tsx`).
 */
import { act, useEffect } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mounts: { justAssigned: number | null; afterSave: boolean }[] = []
vi.mock('@/features/promo-posters/components/PromoShareView', () => ({
  PromoShareView: (props: { justAssigned: number | null; afterSave: boolean }) => {
    useEffect(() => {
      mounts.push({ justAssigned: props.justAssigned, afterSave: props.afterSave })
    }, [props.justAssigned, props.afterSave])
    return <div data-share-view>vista</div>
  },
}))

const {
  RequestOperationResult,
  RequestShareCoordinator,
  RequestSharePanel,
  useReportRequestOperation,
} = await import('@/features/buyer-requests/components/RequestShareCoordinator')
type Report =
  import('@/features/buyer-requests/components/RequestShareCoordinator').RequestOperationReport
type Target = import('@/features/promo-posters/components/PromoShareView').PromoShareTarget
const { SELLER_REQUEST_COPY } = await import('@/features/buyer-requests/copy')
const { PROMO_SHARE_COPY } = await import('@/features/promo-posters/copy')

const R = SELLER_REQUEST_COPY.result
const S = PROMO_SHARE_COPY

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const CLIENT = '33333333-3333-4333-8333-333333333333'
const TARGET: Target = {
  clientId: CLIENT,
  clientName: 'Ana Torres',
  raffleId: '22222222-2222-4222-8222-222222222222',
  raffleName: 'Rifa Navidad',
  phone: '+57 300 123 4567',
  portalUrl: null,
  portalStatus: 'active',
  ticketCount: 3,
  hasTemplate: true,
  fileName: 'boleta.png',
}

function report(change: Partial<Report> = {}): Report {
  return {
    operationId: 'op-1',
    outcome: 'processed',
    assignedCount: 1,
    returnedCount: 0,
    receivedTotal: 0,
    clientId: CLIENT,
    pendingCount: 1,
    ...change,
  }
}

let container: HTMLDivElement
let root: Root
let send: ((result: Report) => void) | null = null

function Reporter() {
  const fn = useReportRequestOperation()
  useEffect(() => {
    send = fn
  }, [fn])
  return <div data-form>formulario</div>
}

function render(options: { target: Target | null; renderedAt: string; form?: boolean }) {
  act(() =>
    root.render(
      <RequestShareCoordinator target={options.target} renderedAt={options.renderedAt}>
        <RequestOperationResult />
        <RequestSharePanel />
        {options.form === false ? null : <Reporter />}
      </RequestShareCoordinator>,
    ),
  )
}

function buttons(name: string): HTMLButtonElement[] {
  return [...container.querySelectorAll('button')].filter((b) =>
    (b.textContent ?? '').includes(name),
  )
}

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  mounts.length = 0
  send = null
  Element.prototype.scrollIntoView = vi.fn()
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

describe('RequestShareCoordinator', () => {
  it('dice lo guardado y propone compartir cuando llega la página recargada', () => {
    render({ target: null, renderedAt: 't1' })
    act(() => send!(report({ receivedTotal: 0 })))
    const text = () => container.textContent ?? ''
    expect(text()).toContain(R.title)
    expect(text()).toContain(R.assigned(1, null))
    expect(text()).toContain(R.noPayment)
    expect(text()).toContain(R.pending(1))
    expect(text()).toContain(R.shareHint)
    // Hasta que llegan los datos nuevos, el botón espera.
    expect(buttons(R.preparing)[0]?.disabled).toBe(true)
    expect(container.querySelector('[data-share-view]')).toBeNull()

    render({ target: TARGET, renderedAt: 't2' })
    expect(text()).toContain(R.assigned(1, 'Ana Torres'))
    const open = buttons(S.prepare)
    expect(open).toHaveLength(1)
    expect(open[0]!.disabled).toBe(false)
    act(() => open[0]!.click())
    expect(container.querySelectorAll('[data-share-view]')).toHaveLength(1)
    expect(mounts).toEqual([{ justAssigned: 1, afterSave: true }])
    // Abierta, ya no hay otro «Preparar para compartir» en pantalla.
    expect(buttons(S.prepare)).toHaveLength(0)
  })

  it('la misma operación otra vez no abre otra vista ni cierra la abierta', () => {
    render({ target: TARGET, renderedAt: 't1' })
    act(() => send!(report()))
    render({ target: TARGET, renderedAt: 't2' })
    act(() => buttons(S.prepare)[0]!.click())
    act(() => send!(report({ outcome: 'already_processed' })))
    expect(container.querySelectorAll('[data-share-view]')).toHaveLength(1)
    expect(mounts).toHaveLength(1)
    // Sigue diciendo lo de la primera respuesta.
    expect(container.textContent).toContain(R.title)
  })

  it('una respuesta perdida y su reintento: la recuperada dice que ya estaba guardada', () => {
    render({ target: null, renderedAt: 't1' })
    act(() => send!(report({ outcome: 'already_processed', assignedCount: 2 })))
    expect(container.textContent).toContain(R.alreadyTitle)
    expect(container.textContent).toContain(R.already)
    expect(container.textContent).toContain(R.assigned(2, null))
  })

  it('solo devolver no propone compartir, aunque el cliente ya tenga boletas', () => {
    render({ target: TARGET, renderedAt: 't1' })
    act(() =>
      send!(report({ assignedCount: 0, returnedCount: 2, clientId: null, pendingCount: 0 })),
    )
    render({ target: TARGET, renderedAt: 't2' })
    expect(container.textContent).toContain(R.returned(2))
    expect(container.textContent).toContain(R.done)
    expect(container.textContent).not.toContain(R.shareHint)
    // La tarjeta de siempre sigue para volver a prepararla, cerrada y con su botón.
    expect(buttons(S.prepare)).toHaveLength(1)
    expect(container.querySelector('[data-share-view]')).toBeNull()
    expect(mounts).toHaveLength(0)
  })

  it('sin guardar nada no hay aviso, y sin cliente no hay tarjeta', () => {
    render({ target: null, renderedAt: 't1' })
    expect(container.textContent).not.toContain(R.title)
    expect(buttons(S.prepare)).toHaveLength(0)
  })

  it('una operación nueva cierra la vista: se vuelve a abrir con la imagen nueva', () => {
    render({ target: TARGET, renderedAt: 't1' })
    act(() => send!(report()))
    render({ target: TARGET, renderedAt: 't2' })
    act(() => buttons(S.prepare)[0]!.click())
    expect(mounts).toHaveLength(1)

    act(() => send!(report({ operationId: 'op-2', assignedCount: 2, pendingCount: 0 })))
    expect(container.querySelector('[data-share-view]')).toBeNull()
    render({ target: { ...TARGET, ticketCount: 5 }, renderedAt: 't3' })
    act(() => buttons(S.prepare)[0]!.click())
    expect(mounts).toEqual([
      { justAssigned: 1, afterSave: true },
      { justAssigned: 2, afterSave: true },
    ])
  })

  it('el resultado sigue aunque el formulario desaparezca al atender la última boleta', () => {
    render({ target: TARGET, renderedAt: 't1' })
    act(() => send!(report({ pendingCount: 0 })))
    render({ target: TARGET, renderedAt: 't2', form: false })
    expect(container.querySelector('[data-form]')).toBeNull()
    expect(container.textContent).toContain(R.done)
    act(() => buttons(S.prepare)[0]!.click())
    expect(container.querySelectorAll('[data-share-view]')).toHaveLength(1)
  })

  it('el aviso recibe el foco al aparecer, y abrir lleva el foco a la tarjeta', () => {
    render({ target: TARGET, renderedAt: 't1' })
    act(() => send!(report()))
    expect(document.activeElement?.hasAttribute('data-operation-result')).toBe(true)
    render({ target: TARGET, renderedAt: 't2' })
    act(() => buttons(S.prepare)[0]!.click())
    expect(document.activeElement?.textContent).toBe(S.cardTitle)
  })
})
