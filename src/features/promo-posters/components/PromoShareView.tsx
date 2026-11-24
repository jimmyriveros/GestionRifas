'use client'

import { CopyIcon, DownloadIcon, RefreshCwIcon, RotateCcwIcon, Share2Icon } from 'lucide-react'
import { useId, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { WhatsappIcon } from '@/features/catalog/components/WhatsappIcon'
import { isShareCancelled } from '@/features/catalog/share'
import { useClipboard } from '@/features/catalog/use-clipboard'
import { saveFile } from '@/features/weekly-results/share'

import { PROMO_SELLER_COPY, PROMO_SHARE_COPY } from '../copy'
import { hasPortalAccess, type ClientPortalStatus } from '../rules'
import {
  composeShareMessage,
  defaultShareBody,
  shareModeFor,
  whatsappChatUrl,
  type ShareMode,
} from '../share'
import { PosterImageFrame } from './PromoPosterPreview'
import { usePosterImage } from './use-poster-image'

const C = PROMO_SHARE_COPY

/** A quién y qué se comparte. Lo arma el servidor con datos guardados y autorizados. */
export type PromoShareTarget = {
  clientId: string
  clientName: string
  raffleId: string
  raffleName: string
  /** El teléfono para abrir el chat: el del comprador en una solicitud, el de la ficha en la cartera. */
  phone: string | null
  /** El enlace absoluto a «Mis boletas», o `null` si el cliente no tiene portal (BR-Y42). */
  portalUrl: string | null
  portalStatus: ClientPortalStatus
  /** Las boletas que el cliente tiene HOY en la rifa (BR-Y36), leídas al cargar la página. */
  ticketCount: number
  hasTemplate: boolean
  fileName: string
}

/**
 * Revisar la boleta promocional de un cliente y compartirla con su mensaje
 * (D-269, BR-Y41..BR-Y45). Una sola vista: la usan la ficha del cliente y el
 * detalle de una solicitud después de confirmarla.
 *
 * LO MISMO QUE SE VE ES LO QUE SE ENVÍA. La imagen se pide una vez
 * (`usePosterImage`) y su `Blob` es el que se descarga y se comparte; el mensaje
 * es UNA cadena —el texto de este envío y el enlace al final, una vez— que se ve,
 * se copia y se comparte igual.
 *
 * COMPARTIR NECESITA EL GESTO: `navigator.share()` se llama dentro del clic, con
 * el archivo ya en memoria. Lo que ofrece depende del dispositivo: imagen y
 * mensaje juntos, solo la imagen —y el mensaje para pegar—, o descargar, copiar
 * y abrir WhatsApp con el texto escrito. Cancelar el menú no es un error.
 *
 * NADA DE ESTO REGISTRA NI ENVÍA NADA (BR-S14, BR-W08): ni «enviado», ni
 * «entregado», ni «pagado». «Reintentar imagen» vuelve a pedir la imagen y nada
 * más: la operación de venta no se toca.
 */
export function PromoShareView({
  target,
  justAssigned = null,
  afterSave = false,
}: {
  target: PromoShareTarget
  /** Las boletas que asignó la operación recién guardada, para separarlas de las que ya tenía. */
  justAssigned?: number | null
  /** Abierta justo después de confirmar: un fallo de la imagen recuerda que la venta sí quedó. */
  afterSave?: boolean
}) {
  const id = useId()
  const finalRef = useRef<HTMLDivElement>(null)
  const withPortal = target.portalUrl !== null
  const defaultBody = defaultShareBody(target.raffleName, withPortal)
  const [body, setBody] = useState(defaultBody)
  const [sharing, setSharing] = useState(false)
  const { copy, failed: copyFailed } = useClipboard()

  const eligible = target.ticketCount > 0
  const imageUrl =
    eligible && target.hasTemplate
      ? `/api/promo-poster/client?clientId=${target.clientId}&raffleId=${target.raffleId}`
      : null
  const { image, retry } = usePosterImage(imageUrl)

  const message = composeShareMessage(body, target.portalUrl)
  const title = C.shareTitle(target.raffleName)
  const chatUrl = whatsappChatUrl(target.phone, message)

  const mode: ShareMode | null = useMemo(() => {
    if (image.kind !== 'ready' || typeof navigator === 'undefined') return null
    const file = new File([image.blob], target.fileName, { type: 'image/png' })
    return shareModeFor(navigator, file, title, message)
  }, [image, target.fileName, title, message])

  // Sin imagen que compartir —no hay plantilla, falló o el dispositivo no
  // comparte archivos—, el mensaje sale por WhatsApp o copiado.
  const messageOnly = !target.hasTemplate || image.kind === 'failed' || mode === 'none'

  function share() {
    if (image.kind !== 'ready' || mode === null || mode === 'none') return
    const file = new File([image.blob], target.fileName, { type: 'image/png' })
    const data: ShareData =
      mode === 'files_and_text' ? { files: [file], title, text: message } : { files: [file] }
    setSharing(true)
    navigator
      .share(data)
      .catch((error: unknown) => {
        // Cerrar el menú a propósito no es un error: la vista y el mensaje se quedan.
        if (!isShareCancelled(error)) toast.error(C.shareFailed)
      })
      .finally(() => setSharing(false))
  }

  async function copyMessage() {
    // Nunca se da por copiado lo que no se copió (D-116, BR-K13).
    if (await copy(message)) {
      toast.success(C.copied)
      return
    }
    // El aviso de debajo del mensaje lo dice y se queda: sin un segundo anuncio.
    const node = finalRef.current
    const selection = typeof window === 'undefined' ? null : window.getSelection()
    if (node && selection) {
      selection.selectAllChildren(node)
      node.focus()
    }
  }

  const portalNotice =
    target.portalStatus === 'rejected'
      ? C.rejected
      : !hasPortalAccess(target.portalStatus)
        ? C.noPortal
        : target.portalUrl === null
          ? C.noSiteUrl
          : target.portalStatus === 'proposed'
            ? C.proposed
            : null

  return (
    <div className="space-y-5">
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted-foreground text-xs font-medium">{C.recipient}</dt>
          <dd className="font-medium break-words">{target.clientName}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-xs font-medium">{C.phone}</dt>
          <dd className="break-all">{target.phone ?? C.noPhone}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-xs font-medium">{C.raffle}</dt>
          <dd className="break-words">{target.raffleName}</dd>
        </div>
      </dl>

      {!eligible ? (
        <Notice tone="neutral">{PROMO_SELLER_COPY.noTickets}</Notice>
      ) : (
        <>
          <p className="text-sm">
            {C.scope(target.ticketCount, target.clientName, target.raffleName, justAssigned)}
          </p>
          {portalNotice ? (
            <Notice tone={target.portalStatus === 'proposed' ? 'info' : 'warning'}>
              {portalNotice}
            </Notice>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
            <div className="space-y-3">
              {target.hasTemplate ? (
                <>
                  <PosterImageFrame
                    image={image}
                    alt={C.imageAlt(target.clientName, target.raffleName)}
                  />
                  {image.kind === 'failed' && afterSave ? (
                    <p className="text-sm">{C.imageFailedSaved}</p>
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    size="touch"
                    className="sm:h-11"
                    onClick={retry}
                    disabled={image.kind === 'loading'}
                  >
                    <RefreshCwIcon className="size-4" aria-hidden />
                    {image.kind === 'failed' ? C.retryImage : C.refreshImage}
                  </Button>
                </>
              ) : (
                <Notice tone="warning">
                  <span className="block">{PROMO_SELLER_COPY.noTemplate}</span>
                  <span className="mt-1 block">{C.noTemplateMessageOnly}</span>
                </Notice>
              )}
            </div>

            <div className="min-w-0 space-y-4">
              <div className="grid gap-2">
                <Label htmlFor={`${id}-body`}>{C.messageLabel}</Label>
                <Textarea
                  id={`${id}-body`}
                  value={body}
                  rows={4}
                  maxLength={1000}
                  onChange={(event) => setBody(event.target.value)}
                  aria-describedby={`${id}-body-help`}
                />
                <p id={`${id}-body-help`} className="text-muted-foreground text-sm">
                  {withPortal ? C.messageHelp : C.messageHelpNoLink}
                </p>
                {body !== defaultBody ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="touch"
                    className="justify-self-start sm:h-11"
                    onClick={() => setBody(defaultBody)}
                  >
                    <RotateCcwIcon className="size-4" aria-hidden />
                    {C.restore}
                  </Button>
                ) : null}
              </div>

              {target.portalUrl ? (
                <div className="space-y-1">
                  <p className="text-sm font-medium">{C.linkLabel}</p>
                  <p className="bg-muted rounded-md px-3 py-2 font-mono text-xs break-all">
                    {target.portalUrl}
                  </p>
                  <p className="text-muted-foreground text-sm">{C.linkHelp}</p>
                </div>
              ) : null}

              <div className="space-y-1">
                <p id={`${id}-final`} className="text-sm font-medium">
                  {C.finalLabel}
                </p>
                <div
                  ref={finalRef}
                  tabIndex={0}
                  aria-labelledby={`${id}-final`}
                  data-share-message
                  className="border-input focus-visible:ring-ring/50 rounded-md border px-3 py-2 text-sm break-words whitespace-pre-wrap select-all focus-visible:ring-[3px] focus-visible:outline-none"
                >
                  {message}
                </div>
                {copyFailed ? (
                  <p role="alert" className="text-sm">
                    {C.copyFailed}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2">
                {target.hasTemplate && mode !== 'none' ? (
                  <Button
                    type="button"
                    size="touch"
                    className="sm:h-11"
                    onClick={share}
                    disabled={image.kind !== 'ready' || mode === null || sharing}
                  >
                    <Share2Icon className="size-4" aria-hidden />
                    {sharing ? C.sharing : mode === 'files_only' ? C.shareImage : C.shareBoth}
                  </Button>
                ) : null}
                {target.hasTemplate ? (
                  <Button
                    type="button"
                    variant={mode === 'none' ? 'default' : 'outline'}
                    size="touch"
                    className="sm:h-11"
                    disabled={image.kind !== 'ready'}
                    onClick={() => {
                      if (image.kind === 'ready') saveFile(image.url, target.fileName)
                    }}
                  >
                    <DownloadIcon className="size-4" aria-hidden />
                    {C.download}
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  size="touch"
                  className="sm:h-11"
                  onClick={() => void copyMessage()}
                >
                  <CopyIcon className="size-4" aria-hidden />
                  {C.copyMessage}
                </Button>
                {chatUrl && messageOnly ? (
                  <Button asChild variant="outline" size="touch" className="sm:h-11">
                    <a
                      href={chatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={C.openWhatsappAria(target.clientName)}
                    >
                      <WhatsappIcon className="size-4" />
                      {C.openWhatsapp}
                    </a>
                  </Button>
                ) : null}
              </div>

              {target.hasTemplate && mode !== null ? (
                <p className="text-muted-foreground text-sm">
                  {mode === 'files_and_text'
                    ? C.hintBoth
                    : mode === 'files_only'
                      ? C.hintImageOnly
                      : chatUrl
                        ? C.hintNone
                        : C.hintNoneNoPhone}
                </p>
              ) : null}
              {!chatUrl && messageOnly ? (
                <p className="text-muted-foreground text-sm">{C.noPhoneHint}</p>
              ) : null}
              <p className="text-muted-foreground text-xs">{C.notSent}</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
