'use client'

import { Share2Icon } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { Button } from '@/components/ui/button'
import type { PromoShareTarget } from '@/features/promo-posters/components/PromoShareView'
import type { PaymentMethod } from '@/lib/constants'

import type { ProcessBuyerRequestResult } from '../actions'
import { SELLER_SALES_COPY } from '../sales-copy'

/** Lo que respondió la base al guardar UNA operación, con lo que se envió. */
export type RequestOperationReport = Pick<
  ProcessBuyerRequestResult,
  'outcome' | 'assignedCount' | 'returnedCount' | 'receivedTotal' | 'clientId' | 'pendingCount'
> & {
  operationId: string
  /** Las líneas que esta operación asignó y devolvió: el éxito las lee de la base. */
  assignedLineIds: readonly string[]
  returnedLineIds: readonly string[]
  /** El valor de las boletas asignadas, con los precios que la base aceptó. */
  assignedValue: number
  /** Se creó el cliente en esta operación (modo «nuevo» sin cliente previo). */
  newClient: boolean
  /** El nombre con el que se guardó, mientras llega el de la base. */
  clientName: string
  method: PaymentMethod | null
  paymentDate: string | null
}

type Saved = RequestOperationReport & {
  /** El `renderedAt` de la página cuando llegó la respuesta: hasta que cambie, los datos son de antes. */
  staleAt: string
}

/** Qué vista de la tarea se ve: el trabajo, la venta confirmada o compartir. */
export type SaleView = 'task' | 'success' | 'share'

type ShareContext = {
  report: (result: RequestOperationReport) => void
  saved: Saved | null
  target: PromoShareTarget | null
  /** Los datos de la página ya incluyen la operación guardada. */
  fresh: boolean
  view: SaleView
  setView: (view: SaleView) => void
}

const RequestShareContext = createContext<ShareContext | null>(null)

/** Para el editor: avisar de lo que se guardó. Fuera del coordinador, nada. */
export function useReportRequestOperation(): ((result: RequestOperationReport) => void) | null {
  return useContext(RequestShareContext)?.report ?? null
}

export function useSaleTask(): ShareContext {
  const context = useContext(RequestShareContext)
  if (!context) throw new Error('RequestShareCoordinator falta en la página.')
  return context
}

/**
 * La tarea de confirmar una venta tiene TRES vistas en la misma dirección
 * (P02.1 §6, §10, §11): el trabajo («Confirmar venta»), el resultado («¡Venta
 * confirmada!») y compartir («Compartir boletas»). Este coordinador guarda en
 * cuál está y lo que respondió la base.
 *
 * VIVE EN LA PÁGINA, NO EN EL EDITOR. Guardar llama a `router.refresh()`, y con
 * la última boleta atendida el editor desaparece; el resultado y compartir
 * siguen aquí porque este componente se queda en su sitio.
 *
 * NADA SE MUESTRA ANTES DE QUE RESPONDA EL SERVIDOR. La vista de éxito aparece
 * con la respuesta de `seller_process_buyer_request`, y sus boletas son las que
 * la base devuelve al recargar (`renderedAt` cambia). A quién se comparte, en qué
 * rifa y cuántas boletas lo dice el servidor (`target`); hasta que la página
 * recargada llega, compartir no se abre: enseñaría el recuento de antes.
 *
 * UNA RESPUESTA REPETIDA NO CAMBIA NADA. La misma operación otra vez —una
 * respuesta perdida y su reintento— no abre otra vista ni cierra la que esté.
 */
export function RequestShareCoordinator({
  target,
  renderedAt,
  children,
}: {
  target: PromoShareTarget | null
  renderedAt: string
  children: ReactNode
}) {
  const [saved, setSaved] = useState<Saved | null>(null)
  const [view, setViewState] = useState<SaleView>('task')
  const renderedAtRef = useRef(renderedAt)

  useEffect(() => {
    renderedAtRef.current = renderedAt
  }, [renderedAt])

  const savedIdRef = useRef<string | null>(null)
  const report = useCallback((result: RequestOperationReport) => {
    if (savedIdRef.current === result.operationId) return
    savedIdRef.current = result.operationId
    setSaved({ ...result, staleAt: renderedAtRef.current })
    setViewState('success')
  }, [])

  const setView = useCallback((next: SaleView) => {
    setViewState(next)
    // Cada vista empieza arriba: es otra pantalla para quien la usa.
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
  }, [])

  const fresh = saved !== null && renderedAt !== saved.staleAt

  const value = useMemo<ShareContext>(
    () => ({ report, saved, target, fresh, view, setView }),
    [report, saved, target, fresh, view, setView],
  )

  return <RequestShareContext.Provider value={value}>{children}</RequestShareContext.Provider>
}

/**
 * Lo que se ve según la vista: el trabajo (los `children`, que pinta el
 * servidor), el éxito o compartir. Las dos últimas las arma quien llama.
 */
export function SaleWorkspace({
  success,
  share,
  children,
}: {
  success: ReactNode
  share: ReactNode
  children: ReactNode
}) {
  const { view, saved, target } = useSaleTask()
  if (view === 'success' && saved) return <>{success}</>
  if (view === 'share' && target) return <>{share}</>
  return <>{children}</>
}

/**
 * Para una compra ya cerrada a la que se vuelve después: compartir otra vez sus
 * boletas con el cliente, sin repetir la confirmación (BR-Y41).
 */
export function OpenShareButton() {
  const { target, setView } = useSaleTask()
  if (!target) return null
  return (
    <Button
      type="button"
      className="h-auto min-h-11 w-full gap-2 whitespace-normal"
      onClick={() => setView('share')}
      aria-label={SELLER_SALES_COPY.success.shareAria(target.clientName)}
    >
      <Share2Icon className="size-4" aria-hidden />
      {SELLER_SALES_COPY.share.open}
    </Button>
  )
}
