'use client'

import { CheckCircle2Icon, ImageIcon } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PROMO_SHARE_COPY } from '@/features/promo-posters/copy'
import {
  PromoShareView,
  type PromoShareTarget,
} from '@/features/promo-posters/components/PromoShareView'

import type { ProcessBuyerRequestResult } from '../actions'
import { SELLER_REQUEST_COPY } from '../copy'

const C = SELLER_REQUEST_COPY.result
const S = PROMO_SHARE_COPY

/** Lo que respondió la base al guardar UNA operación, con su identificador. */
export type RequestOperationReport = Pick<
  ProcessBuyerRequestResult,
  'outcome' | 'assignedCount' | 'returnedCount' | 'receivedTotal' | 'clientId' | 'pendingCount'
> & { operationId: string }

type Saved = RequestOperationReport & {
  /** El `renderedAt` de la página cuando llegó la respuesta: hasta que cambie, los datos son de antes. */
  staleAt: string
}

type ShareContext = {
  report: (result: RequestOperationReport) => void
  saved: Saved | null
  target: PromoShareTarget | null
  /** Los datos de la página ya incluyen la operación guardada. */
  fresh: boolean
  open: boolean
  setOpen: (open: boolean) => void
  focusShare: () => void
  shareHeadingRef: React.RefObject<HTMLHeadingElement | null>
}

const RequestShareContext = createContext<ShareContext | null>(null)

/** Para `RequestLinesProcessor`: avisar de lo que se guardó. Fuera del coordinador, nada. */
export function useReportRequestOperation(): ((result: RequestOperationReport) => void) | null {
  return useContext(RequestShareContext)?.report ?? null
}

/**
 * Después de confirmar una solicitud: lo que se guardó y, si se asignó algo, la
 * boleta promocional para compartir con el cliente (D-269, BR-Y41).
 *
 * VIVE EN LA PÁGINA, NO EN EL FORMULARIO. Guardar llama a `router.refresh()`, y
 * con la última boleta atendida la lista se desmonta entera; el resultado y la
 * vista de compartir siguen aquí porque este componente se queda en su sitio.
 *
 * LOS DATOS SON LOS GUARDADOS. A quién, en qué rifa y cuántas boletas los dice
 * el servidor (`target`), leídos de la base y autorizados; el formulario solo
 * informa de la respuesta de la operación. Hasta que la página recargada llega
 * —`renderedAt` cambia—, la vista no se abre: enseñaría el recuento de antes.
 *
 * UNA SOLA VISTA. Hay un `PromoShareView` en la página, y una respuesta repetida
 * de la misma operación —`already_processed` tras una respuesta perdida— no abre
 * otra ni la cierra. Devolver boletas, dejarlas pendientes o un guardado fallido
 * no proponen compartir nada.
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
  const [open, setOpen] = useState(false)
  const renderedAtRef = useRef(renderedAt)
  const shareHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const [focusPending, setFocusPending] = useState(false)

  useEffect(() => {
    renderedAtRef.current = renderedAt
  }, [renderedAt])

  const savedIdRef = useRef<string | null>(null)
  const report = useCallback((result: RequestOperationReport) => {
    // La misma operación otra vez —una respuesta perdida y su reintento— no
    // cambia nada: ni se repite la vista ni se cierra la que esté abierta.
    if (savedIdRef.current === result.operationId) return
    savedIdRef.current = result.operationId
    setSaved({ ...result, staleAt: renderedAtRef.current })
    // Una operación nueva cambia las boletas del cliente: la vista se vuelve a
    // abrir desde el aviso y pide la imagen otra vez.
    setOpen(false)
  }, [])

  const fresh = saved !== null && renderedAt !== saved.staleAt

  // Abrir desde el aviso mueve el foco a la vista, una vez que existe.
  useEffect(() => {
    if (!focusPending || !open) return
    const node = shareHeadingRef.current
    if (!node) return
    node.focus()
    node.scrollIntoView({ block: 'start', behavior: 'smooth' })
    setFocusPending(false)
  }, [focusPending, open, target])

  const value = useMemo<ShareContext>(
    () => ({
      report,
      saved,
      target,
      fresh,
      open,
      setOpen,
      focusShare: () => {
        setOpen(true)
        setFocusPending(true)
      },
      shareHeadingRef,
    }),
    [report, saved, target, fresh, open],
  )

  return <RequestShareContext.Provider value={value}>{children}</RequestShareContext.Provider>
}

function useShareContext(): ShareContext {
  const context = useContext(RequestShareContext)
  if (!context) throw new Error('RequestShareCoordinator falta en la página.')
  return context
}

/** Si la última operación guardada propone compartir: asignó algo a un cliente. */
function proposesShare(saved: Saved | null): saved is Saved & { clientId: string } {
  return saved !== null && saved.assignedCount > 0 && saved.clientId !== null
}

/**
 * Lo que se guardó, arriba de la lista. Lo dice la respuesta de la base —con sus
 * recuentos de ESTA operación—, y recibe el foco al aparecer para que se oiga.
 */
export function RequestOperationResult() {
  const { saved, target, fresh, open, focusShare } = useShareContext()
  const ref = useRef<HTMLDivElement>(null)
  const operationId = saved?.operationId ?? null

  useEffect(() => {
    if (operationId) ref.current?.focus()
  }, [operationId])

  if (!saved) return null
  const share = proposesShare(saved)
  const ready = share && fresh && target !== null && target.clientId === saved.clientId

  return (
    <div ref={ref} tabIndex={-1} className="focus-visible:outline-none" data-operation-result>
      <Notice
        tone="success"
        icon={<CheckCircle2Icon />}
        action={
          share && !open ? (
            <Button
              type="button"
              size="touch"
              className="sm:h-11"
              disabled={!ready}
              onClick={focusShare}
              aria-label={ready && target ? S.prepareAria(target.clientName) : undefined}
            >
              <ImageIcon className="size-4" aria-hidden />
              {ready ? S.prepare : C.preparing}
            </Button>
          ) : null
        }
      >
        <span role="status" className="block space-y-1">
          <span className="block font-semibold">
            {saved.outcome === 'already_processed' ? C.alreadyTitle : C.title}
          </span>
          {saved.outcome === 'already_processed' ? (
            <span className="block">{C.already}</span>
          ) : null}
          {saved.assignedCount > 0 ? (
            <span className="block">
              {C.assigned(
                saved.assignedCount,
                target && target.clientId === saved.clientId ? target.clientName : null,
              )}
            </span>
          ) : null}
          {saved.returnedCount > 0 ? (
            <span className="block">{C.returned(saved.returnedCount)}</span>
          ) : null}
          {saved.assignedCount > 0 ? (
            <span className="block">
              {saved.receivedTotal > 0 ? C.received(saved.receivedTotal) : C.noPayment}
            </span>
          ) : null}
          <span className="block">
            {saved.pendingCount > 0 ? C.pending(saved.pendingCount) : C.done}
          </span>
          {share ? <span className="block">{C.shareHint}</span> : null}
        </span>
      </Notice>
    </div>
  )
}

/**
 * La boleta promocional para compartir, en el detalle de la solicitud. Está
 * mientras la solicitud tenga cliente y boletas asignadas, para volver a
 * prepararla después sin repetir la confirmación (BR-Y41).
 */
export function RequestSharePanel() {
  const { saved, target, fresh, open, setOpen, shareHeadingRef } = useShareContext()
  const headingId = useId()
  if (!target) return null

  // Recién guardada una operación de este cliente, el botón de abrir es el del
  // aviso, y la tarjeta aparece al abrirla: un solo botón en pantalla.
  const proposed = proposesShare(saved) && saved.clientId === target.clientId
  if (proposed && !open) return null
  const justAssigned = proposed && fresh ? saved.assignedCount : null

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2
            id={headingId}
            ref={shareHeadingRef}
            tabIndex={-1}
            className="text-base font-semibold focus-visible:outline-none"
          >
            {S.cardTitle}
          </h2>
        </CardTitle>
        <CardDescription>{S.cardDescription(target.clientName, target.raffleName)}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {open ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="touch"
              className="sm:h-11"
              aria-expanded
              onClick={() => setOpen(false)}
            >
              {S.hide}
            </Button>
            <PromoShareView
              key={saved?.operationId ?? 'inicial'}
              target={target}
              justAssigned={justAssigned}
              afterSave={proposed}
            />
          </>
        ) : (
          <Button
            type="button"
            size="touch"
            className="sm:h-11"
            aria-expanded={false}
            aria-label={S.prepareAria(target.clientName)}
            onClick={() => setOpen(true)}
          >
            <ImageIcon className="size-4" aria-hidden />
            {S.prepare}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
