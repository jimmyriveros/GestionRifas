/**
 * La flecha de volver de las tareas (V2-P-16, D-278; BR-X09).
 *
 * - `navigation-history` sabe cuál es la entrada anterior del historial, también
 *   cuando solo cambiaron los parámetros, y deja de saberlo tras un movimiento
 *   con los botones del navegador.
 * - `BackButton` en modo contextual usa el historial SOLO si la pantalla anterior
 *   es el destino; si no, va al destino sustituyendo la entrada de la tarea. El
 *   modo de siempre (D-089) no cambia.
 * - `TaskBackButton` pregunta antes de perder lo escrito y no pregunta si no hay
 *   nada.
 * - El borrador del editor dice si algo cambió respecto de como empezó.
 * - `paymentReturnKind` nombra el destino del abono.
 */
import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const router = { back: vi.fn(), push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }
vi.mock('next/navigation', () => ({ useRouter: () => router }))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

async function freshHistory() {
  vi.resetModules()
  return import('@/lib/navigation-history')
}

describe('navigation-history: la entrada anterior', () => {
  it('sin cambios de ruta no hay pantalla anterior, aunque se haya apuntado una dirección', async () => {
    const h = await freshHistory()
    h.registerUrl('/seller/carritos/1')
    expect(h.previousInternalUrl()).toBeNull()
    expect(h.previousEntryIs('/seller/carritos')).toBe(false)
  })

  it('compara la ruta: la anterior puede llevar sus filtros', async () => {
    const h = await freshHistory()
    h.registerUrl('/seller/payments?method=cash')
    h.registerRouteChange()
    h.registerUrl('/seller/payments/new?from=payments')
    expect(h.previousEntryIs('/seller/payments')).toBe(true)
    expect(h.previousEntryIs('/seller/tickets/1')).toBe(false)
  })

  it('un cambio de solo parámetros también es una entrada: elegir el cliente', async () => {
    const h = await freshHistory()
    h.registerUrl('/seller/payments')
    h.registerRouteChange()
    h.registerUrl('/seller/payments/new?from=payments')
    h.registerUrl('/seller/payments/new?from=payments&clientId=abc')
    // Atrás llevaría a elegir el cliente, no a «Mis pagos».
    expect(h.previousEntryIs('/seller/payments')).toBe(false)
  })

  it('tras atrás o adelante del navegador, la anterior deja de conocerse', async () => {
    const h = await freshHistory()
    h.registerUrl('/seller/carritos')
    h.registerRouteChange()
    h.registerUrl('/seller/carritos/1')
    h.registerHistoryTraversal()
    h.registerUrl('/seller/carritos')
    expect(h.previousInternalUrl()).toBeNull()
  })

  it('la misma dirección dos veces no cuenta como otra entrada', async () => {
    const h = await freshHistory()
    h.registerUrl('/seller/carritos')
    h.registerRouteChange()
    h.registerUrl('/seller/carritos/1')
    h.registerUrl('/seller/carritos/1')
    expect(h.previousEntryIs('/seller/carritos')).toBe(true)
  })
})

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  router.back.mockReset()
  router.push.mockReset()
  router.replace.mockReset()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  document.body.innerHTML = ''
})

function byLabel(label: string) {
  return document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)
}
function byText(text: string) {
  return [...document.querySelectorAll('button')].find((b) => b.textContent === text) ?? null
}

describe('BackButton en modo contextual', () => {
  it('con la pantalla anterior igual al destino, vuelve con el historial', async () => {
    const h = await import('@/lib/navigation-history')
    const { BackButton } = await import('@/components/data/BackButton')
    h.registerUrl('/seller/carritos')
    h.registerRouteChange()
    h.registerUrl('/seller/carritos/x')
    act(() =>
      root.render(
        <BackButton
          fallbackHref="/seller/carritos"
          label="Volver a Ventas pendientes"
          mode="context"
        />,
      ),
    )
    act(() => byLabel('Volver a Ventas pendientes')!.click())
    expect(router.back).toHaveBeenCalledTimes(1)
    expect(router.replace).not.toHaveBeenCalled()
  })

  it('si la anterior es otra pantalla, va al destino y sustituye la tarea', async () => {
    const h = await import('@/lib/navigation-history')
    const { BackButton } = await import('@/components/data/BackButton')
    h.registerUrl('/seller/dashboard')
    h.registerRouteChange()
    h.registerUrl('/seller/carritos/y')
    act(() =>
      root.render(
        <BackButton
          fallbackHref="/seller/carritos"
          label="Volver a Ventas pendientes"
          mode="context"
        />,
      ),
    )
    act(() => byLabel('Volver a Ventas pendientes')!.click())
    expect(router.back).not.toHaveBeenCalled()
    expect(router.replace).toHaveBeenCalledWith('/seller/carritos')
  })

  it('el modo de siempre sigue prefiriendo el historial (D-089)', async () => {
    const h = await import('@/lib/navigation-history')
    const { BackButton } = await import('@/components/data/BackButton')
    h.registerUrl('/seller/dashboard')
    h.registerRouteChange()
    h.registerUrl('/seller/tickets/1')
    act(() => root.render(<BackButton fallbackHref="/seller/tickets" />))
    act(() => byLabel('Volver')!.click())
    expect(router.back).toHaveBeenCalledTimes(1)
  })
})

describe('TaskBackButton: salir sin guardar', () => {
  async function load() {
    const { TaskBackButton } = await import('@/features/payments/editor/TaskBackButton')
    const { useLeaveGuard } = await import('@/features/payments/editor/leave-guard')
    const { EDITOR_COPY } = await import('@/features/payments/editor/copy')
    function Tarea({ initialDirty, onClick }: { initialDirty: boolean; onClick: () => void }) {
      const [dirty, setDirty] = useState(initialDirty)
      useLeaveGuard(dirty)
      return (
        <>
          <TaskBackButton
            href="/seller/carritos"
            label="Volver a Ventas pendientes"
            leaveTitle={EDITOR_COPY.leave.sale}
            onClick={onClick}
          />
          <button type="button" onClick={() => setDirty(false)}>
            guardar
          </button>
        </>
      )
    }
    return { Tarea, EDITOR_COPY }
  }

  it('sin nada escrito no pregunta', async () => {
    const { Tarea } = await load()
    const onClick = vi.fn()
    act(() => root.render(<Tarea initialDirty={false} onClick={onClick} />))
    act(() => byLabel('Volver a Ventas pendientes')!.click())
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[role="alertdialog"]')).toBeNull()
  })

  it('con algo escrito pregunta; «Seguir editando» no sale y «Salir sin guardar» sí', async () => {
    const { Tarea, EDITOR_COPY } = await load()
    const onClick = vi.fn()
    act(() => root.render(<Tarea initialDirty onClick={onClick} />))
    act(() => byLabel('Volver a Ventas pendientes')!.click())
    const dialog = document.querySelector('[role="alertdialog"]')
    expect(dialog?.textContent).toContain(EDITOR_COPY.leave.sale)
    expect(dialog?.textContent).toContain(EDITOR_COPY.leave.description)
    act(() => byText(EDITOR_COPY.leave.cancel)!.click())
    expect(onClick).not.toHaveBeenCalled()

    act(() => byLabel('Volver a Ventas pendientes')!.click())
    act(() => byText(EDITOR_COPY.leave.confirm)!.click())
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('al recargar con algo escrito, el navegador avisa; sin nada, no', async () => {
    const { Tarea } = await load()
    act(() => root.render(<Tarea initialDirty onClick={vi.fn()} />))
    const conCambios = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(conCambios)
    expect(conCambios.defaultPrevented).toBe(true)

    act(() => byText('guardar')!.click())
    const sinCambios = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(sinCambios)
    expect(sinCambios.defaultPrevented).toBe(false)
  })
})

describe('el borrador sabe si algo cambió', () => {
  it('escribir, quitar una boleta o cambiar el precio lo marcan; volver a lo de antes, no', async () => {
    const { useAllocationDraft, initialRaw } =
      await import('@/features/payments/editor/use-allocation-draft')
    type Draft = ReturnType<typeof useAllocationDraft<null>>
    let draft: Draft | null = null
    function Probe() {
      draft = useAllocationDraft<null>(() => [
        { id: 'a', price: 120_000, paid: 0, raw: initialRaw(0), action: 'assign', data: null },
        { id: 'b', price: 120_000, paid: 0, raw: initialRaw(0), action: 'assign', data: null },
      ])
      return null
    }
    act(() => root.render(<Probe />))
    expect(draft!.dirty).toBe(false)
    act(() => draft!.setRaw('a', '50000'))
    expect(draft!.dirty).toBe(true)
    act(() => draft!.setRaw('a', '0'))
    expect(draft!.dirty).toBe(false)
    act(() => draft!.setAction('b', 'keep'))
    expect(draft!.dirty).toBe(true)
    act(() => draft!.setAction('b', 'assign'))
    act(() => draft!.setPrice('b', 110_000))
    expect(draft!.dirty).toBe(true)
  })
})

describe('paymentReturnKind', () => {
  it('nombra cada destino del abono', async () => {
    const { paymentReturnKind } = await import('@/features/payments/return-to')
    const { INSTALLMENT_COPY } = await import('@/features/payments/installment-copy')
    const label = (href: string) => INSTALLMENT_COPY.backTo[paymentReturnKind(href)]
    expect(label('/seller/tickets/11111111-1111-4111-8111-111111111111')).toBe('Volver a la boleta')
    expect(label('/seller/clients/11111111-1111-4111-8111-111111111111')).toBe('Volver al cliente')
    expect(label('/seller/dashboard')).toBe('Volver al panel')
    expect(label('/seller/payments')).toBe('Volver a Mis pagos')
  })
})
