/**
 * Las tres vistas de «Confirmar venta» después de guardar (P02.1 §10–§11, D-277,
 * sobre D-269): la venta confirmada sale de la respuesta del servidor, sus
 * boletas de la página recargada, compartir espera a esa página, una respuesta
 * repetida no cambia nada, una venta parcial lo dice y el resultado sobrevive a
 * que el editor desaparezca.
 *
 * La vista de compartir se sustituye por un doble que cuenta cuántas hay y con
 * qué datos: ella tiene sus propias pruebas (`promo-share-view.test.tsx`).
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
vi.mock('next/navigation', () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
}))

const { RequestShareCoordinator, SaleWorkspace, useReportRequestOperation } =
  await import('@/features/buyer-requests/components/RequestShareCoordinator')
const { SaleSuccess } = await import('@/features/buyer-requests/components/SaleSuccess')
const { SaleShareView } = await import('@/features/buyer-requests/components/SaleShareView')
type Report =
  import('@/features/buyer-requests/components/RequestShareCoordinator').RequestOperationReport
type Target = import('@/features/promo-posters/components/PromoShareView').PromoShareTarget
type Line = import('@/features/buyer-requests/queries').SellerRequestLine
const { SELLER_SALES_COPY } = await import('@/features/buyer-requests/sales-copy')

const C = SELLER_SALES_COPY.success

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

const LINES: Line[] = [
  {
    id: 'l1',
    ticketId: 't1',
    dailyNumber: '0301',
    weeklyNumber: '3001',
    status: 'assigned',
    receivedAmount: 90_000,
    salePrice: 120_000,
    resolvedAt: null,
    canAssign: true,
  },
  {
    id: 'l2',
    ticketId: 't2',
    dailyNumber: '0302',
    weeklyNumber: '3002',
    status: 'assigned',
    receivedAmount: 105_000,
    salePrice: 105_000,
    resolvedAt: null,
    canAssign: true,
  },
  {
    id: 'l3',
    ticketId: 't3',
    dailyNumber: '2032',
    weeklyNumber: '2365',
    status: 'returned',
    receivedAmount: null,
    salePrice: null,
    resolvedAt: null,
    canAssign: true,
  },
]

function report(change: Partial<Report> = {}): Report {
  return {
    operationId: 'op-1',
    outcome: 'processed',
    assignedCount: 1,
    returnedCount: 0,
    receivedTotal: 90_000,
    clientId: CLIENT,
    pendingCount: 0,
    assignedLineIds: ['l1'],
    returnedLineIds: [],
    assignedValue: 120_000,
    newClient: false,
    clientName: 'Ana Torres',
    method: 'transfer',
    paymentDate: '2026-11-29',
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
  return <div data-form>editor</div>
}

function render(options: { target: Target | null; renderedAt: string; form?: boolean }) {
  act(() =>
    root.render(
      <RequestShareCoordinator target={options.target} renderedAt={options.renderedAt}>
        <SaleWorkspace
          success={<SaleSuccess resolvedLines={LINES} groupCount={2} reference="SUE8ZBP" />}
          share={<SaleShareView raffleName="Rifa Navidad" contact={null} />}
        >
          {options.form === false ? <div data-closed>cerrada</div> : <Reporter />}
        </SaleWorkspace>
      </RequestShareCoordinator>,
    ),
  )
}

function buttons(name: string): HTMLButtonElement[] {
  return [...container.querySelectorAll('button')].filter((b) =>
    (b.textContent ?? '').includes(name),
  )
}
const text = () => container.textContent ?? ''

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  mounts.length = 0
  send = null
  window.scrollTo = vi.fn()
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

describe('Venta confirmada', () => {
  it('sin guardar nada se ve el editor, no el éxito', () => {
    render({ target: TARGET, renderedAt: 't1' })
    expect(container.querySelector('[data-form]')).not.toBeNull()
    expect(text()).not.toContain(C.title)
  })

  it('aparece con la respuesta del servidor y compartir espera a la página recargada', () => {
    render({ target: null, renderedAt: 't1' })
    act(() => send!(report()))
    expect(text()).toContain(C.title)
    expect(text()).toContain(C.lead(1, 'Ana Torres'))
    expect(text()).toContain(C.existingClient)
    expect(text()).toContain('$90.000')
    // Saldo pendiente de la operación: valor de lo asignado − lo recibido.
    expect(text()).toContain('$30.000')
    expect(container.querySelector('[data-form]')).toBeNull()
    // Hasta que llegan los datos nuevos, compartir espera y la lista se actualiza.
    expect(buttons(C.preparing)[0]?.disabled).toBe(true)
    expect(container.querySelectorAll('[data-result-row]')).toHaveLength(0)

    render({ target: TARGET, renderedAt: 't2' })
    const rows = container.querySelectorAll('[data-result-row]')
    expect(rows).toHaveLength(1)
    expect(rows[0]!.textContent).toContain('0301 / 3001')
    expect(rows[0]!.textContent).toContain('Precio de venta $120.000')
    expect(rows[0]!.textContent).toContain('Abonada')
    expect(rows[0]!.textContent).toContain('Faltan $30.000')
    const share = buttons(C.share)
    expect(share).toHaveLength(1)
    expect(share[0]!.disabled).toBe(false)
    act(() => share[0]!.click())
    expect(container.querySelectorAll('[data-share-view]')).toHaveLength(1)
    expect(mounts).toEqual([{ justAssigned: 1, afterSave: true }])
  })

  it('el cliente nuevo se dice con su nombre; la operación recuperada, que no se repitió', () => {
    render({ target: null, renderedAt: 't1' })
    act(() => send!(report({ newClient: true, clientName: 'Camila Reyes' })))
    expect(text()).toContain(C.newClient('Camila Reyes'))

    act(() => root.unmount())
    root = createRoot(container)
    render({ target: null, renderedAt: 't1' })
    act(() => send!(report({ operationId: 'op-9', outcome: 'already_processed' })))
    expect(text()).toContain(C.already)
  })

  it('la misma operación otra vez no cambia de vista', () => {
    render({ target: TARGET, renderedAt: 't1' })
    act(() => send!(report()))
    render({ target: TARGET, renderedAt: 't2' })
    act(() => buttons(C.share)[0]!.click())
    act(() => send!(report({ outcome: 'already_processed' })))
    expect(container.querySelectorAll('[data-share-view]')).toHaveLength(1)
    expect(mounts).toHaveLength(1)
  })

  it('con boletas por atender se dice parcial, cuántas quedan, y se puede volver a ellas', () => {
    render({ target: TARGET, renderedAt: 't1' })
    act(() =>
      send!(
        report({
          assignedCount: 1,
          returnedCount: 1,
          pendingCount: 2,
          assignedLineIds: ['l1'],
          returnedLineIds: ['l3'],
        }),
      ),
    )
    render({ target: TARGET, renderedAt: 't2' })
    expect(text()).toContain(C.partialTitle)
    expect(text()).not.toContain(C.title)
    expect(text()).toContain(C.pending(2))
    expect(text()).toContain(C.alsoReturned(1))
    const rows = container.querySelectorAll('[data-result-row]')
    expect(rows).toHaveLength(2)
    expect(rows[1]!.textContent).toContain(C.returnedRow)
    act(() => buttons(C.continuePending)[0]!.click())
    expect(container.querySelector('[data-form]')).not.toBeNull()
  })

  it('solo devolver no propone compartir', () => {
    render({ target: TARGET, renderedAt: 't1' })
    act(() =>
      send!(
        report({
          assignedCount: 0,
          returnedCount: 1,
          receivedTotal: 0,
          clientId: null,
          assignedLineIds: [],
          returnedLineIds: ['l3'],
          assignedValue: 0,
        }),
      ),
    )
    expect(text()).toContain(C.returnedTitle)
    expect(buttons(C.share)).toHaveLength(0)
    expect(buttons(C.preparing)).toHaveLength(0)
  })

  it('sigue aunque el editor desaparezca al atender la última boleta, y compartir vuelve al éxito', () => {
    render({ target: TARGET, renderedAt: 't1' })
    act(() => send!(report({ pendingCount: 0 })))
    render({ target: TARGET, renderedAt: 't2', form: false })
    expect(text()).toContain(C.title)
    act(() => buttons(C.share)[0]!.click())
    expect(container.querySelectorAll('[data-share-view]')).toHaveLength(1)
    // La flecha junto al título (V2-P-16): sin texto, con su nombre accesible.
    const back = container.querySelector<HTMLButtonElement>(
      `button[aria-label="${SELLER_SALES_COPY.share.backToSuccess}"]`,
    )
    expect(back?.getAttribute('title')).toBe(SELLER_SALES_COPY.share.backToSuccess)
    act(() => back!.click())
    expect(text()).toContain(C.title)
  })

  it('el título recibe el foco al aparecer, para que se anuncie', () => {
    render({ target: TARGET, renderedAt: 't1' })
    act(() => send!(report()))
    expect(document.activeElement?.tagName).toBe('H1')
    expect(document.activeElement?.textContent).toBe(C.title)
  })
})
