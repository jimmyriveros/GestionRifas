'use client'

import {
  ChevronRightIcon,
  CopyIcon,
  DownloadIcon,
  ImageOffIcon,
  LinkIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  Share2Icon,
} from 'lucide-react'
import { useId, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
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

/** El dispositivo comparte texto con su menú nativo: lo que queda sin imagen. */
function canShareText(text: string): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false
  if (typeof navigator.canShare !== 'function') return true
  try {
    return navigator.canShare({ text })
  } catch {
    return false
  }
}

/**
 * Share Composer (P02.1 §11, D-277, sobre D-269): revisar la boleta promocional
 * de un cliente y compartirla con su mensaje. Una sola vista: la usan la ficha
 * del cliente y la venta recién confirmada.
 *
 * LO QUE EL VENDEDOR DECIDE ES POCO: mirar la imagen, cambiar el mensaje si
 * quiere y compartir. A la izquierda, la imagen REAL de la rifa (la plantilla en
 * uso, BR-Y35; nunca un dibujo de ejemplo); a la derecha, el mensaje y UNA acción
 * principal según lo que el dispositivo de verdad permite:
 *
 * - comparte archivos con texto → «Compartir imagen y mensaje», con el menú del
 *   teléfono;
 * - comparte archivos sin texto → «Compartir imagen», y se copia el mensaje;
 * - no comparte archivos → «Copiar mensaje», con descargar y abrir WhatsApp;
 * - sin imagen → el mensaje con su enlace, por el menú del teléfono si lo hay.
 *
 * Nunca se ofrece un botón que el navegador no puede ejecutar. El enlace largo
 * no se pinta: va dentro del mensaje, y «Ver mensaje final» lo enseña entero.
 *
 * LO MISMO QUE SE VE ES LO QUE SE ENVÍA. La imagen se pide una vez y su `Blob` es
 * el que se descarga y se comparte; el mensaje es UNA cadena —el texto de este
 * envío y el enlace al final— que se ve, se copia y se comparte igual.
 *
 * NADA DE ESTO REGISTRA NI ENVÍA NADA (BR-S14, BR-W08): abrir WhatsApp o el menú
 * no dice que el cliente recibió algo. Cancelar el menú no es un error. Un fallo
 * de la imagen no toca la venta: se reintenta la imagen y nada más.
 */
export function PromoShareView({
  target,
  justAssigned = null,
  afterSave = false,
  showRecipient = true,
}: {
  target: PromoShareTarget
  /** Las boletas que asignó la operación recién guardada, para separarlas de las que ya tenía. */
  justAssigned?: number | null
  /** Abierta justo después de confirmar: un fallo de la imagen recuerda que la venta sí quedó. */
  afterSave?: boolean
  /** A quién y en qué rifa, si la pantalla no lo dice ya arriba. */
  showRecipient?: boolean
}) {
  const id = useId()
  const finalRef = useRef<HTMLDivElement>(null)
  const detailsRef = useRef<HTMLDetailsElement>(null)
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

  // Sin imagen que compartir —no hay plantilla o falló—, el mensaje sale solo.
  const noImage = !target.hasTemplate || image.kind === 'failed'
  const textShare = noImage && canShareText(message)
  const fileShare = !noImage && mode !== null && mode !== 'none'
  const imageReady = image.kind === 'ready'

  function shareFiles() {
    if (image.kind !== 'ready' || mode === null || mode === 'none') return
    const file = new File([image.blob], target.fileName, { type: 'image/png' })
    const data: ShareData =
      mode === 'files_and_text' ? { files: [file], title, text: message } : { files: [file] }
    runShare(data)
  }

  function runShare(data: ShareData) {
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
    // El mensaje final se abre y queda seleccionado para copiarlo a mano.
    if (detailsRef.current) detailsRef.current.open = true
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

  const downloadButton =
    target.hasTemplate && image.kind !== 'failed' ? (
      <Button
        type="button"
        variant="outline"
        className="h-11 flex-1 gap-[0.4375rem] font-semibold"
        disabled={!imageReady}
        onClick={() => {
          if (image.kind === 'ready') saveFile(image.url, target.fileName)
        }}
      >
        <DownloadIcon className="size-[1.0625rem]" aria-hidden />
        {C.download}
      </Button>
    ) : null
  const whatsappButton = chatUrl ? (
    <Button asChild variant="outline" className="h-11 flex-1 gap-[0.4375rem] font-semibold">
      <a
        href={chatUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={C.openWhatsappAria(target.clientName)}
      >
        <WhatsappIcon className="size-[1.0625rem]" />
        {C.openWhatsapp}
      </a>
    </Button>
  ) : null
  const copyButton = (primary: boolean) => (
    <Button
      type="button"
      variant={primary ? 'default' : 'outline'}
      className={
        primary ? 'h-11 w-full gap-[0.4375rem]' : 'h-11 flex-1 gap-[0.4375rem] font-semibold'
      }
      onClick={() => void copyMessage()}
    >
      <CopyIcon className="size-[1.0625rem]" aria-hidden />
      {C.copyMessage}
    </Button>
  )

  return (
    <div className="space-y-4" data-share-composer>
      {showRecipient ? (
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
      ) : null}

      {!eligible ? (
        <Notice tone="neutral">{PROMO_SELLER_COPY.noTickets}</Notice>
      ) : (
        <>
          {portalNotice ? (
            <Notice
              tone={target.portalStatus === 'proposed' ? 'info' : 'warning'}
              density="compact"
            >
              {portalNotice}
            </Notice>
          ) : null}

          <div className="mx-auto flex max-w-[56.25rem] flex-col gap-[1.375rem] min-[951px]:gap-9 md:grid md:grid-cols-[minmax(0,20.625rem)_minmax(0,1fr)] md:gap-5">
            {/* La imagen REAL: la plantilla en uso de la rifa, con las boletas de hoy. */}
            <div className="min-w-0">
              {target.hasTemplate ? (
                <div className="mx-auto w-full max-w-[16.875rem] md:max-w-[20.625rem]">
                  <PosterImageFrame
                    image={image}
                    alt={C.imageAlt(target.clientName, target.raffleName)}
                  />
                  <p className="text-muted-foreground mt-3 text-center text-[0.8125rem]">
                    {C.scope(
                      target.ticketCount,
                      target.clientName,
                      target.raffleName,
                      justAssigned,
                    )}
                  </p>
                  {image.kind === 'failed' && afterSave ? (
                    <p className="mt-2 text-center text-sm">{C.imageFailedSaved}</p>
                  ) : null}
                  <div className="mt-1 flex justify-center">
                    <Button
                      type="button"
                      variant="ghost"
                      className="text-muted-foreground h-11 gap-1.5 text-[0.8125rem] font-semibold"
                      onClick={retry}
                      disabled={image.kind === 'loading'}
                    >
                      <RefreshCwIcon className="size-4" aria-hidden />
                      {image.kind === 'failed' ? C.retryImage : C.refreshImage}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-muted-foreground grid justify-items-center gap-2 px-3 py-10 text-center">
                  <ImageOffIcon className="size-6" strokeWidth={1.7} aria-hidden />
                  <h3 className="text-foreground text-[1.0625rem] font-semibold">
                    {C.noImageTitle}
                  </h3>
                  <p className="text-sm">{C.noImageText(withPortal)}</p>
                  <p className="text-xs">{PROMO_SELLER_COPY.noTemplate}</p>
                </div>
              )}
            </div>

            <section aria-labelledby={`${id}-title`} className="min-w-0">
              <h2
                id={`${id}-title`}
                className="mb-1.5 text-lg font-bold tracking-[-0.025rem] md:text-[1.1875rem]"
              >
                {C.messageTitle(target.clientName)}
              </h2>
              <Textarea
                id={`${id}-body`}
                value={body}
                rows={5}
                maxLength={1000}
                onChange={(event) => setBody(event.target.value)}
                aria-labelledby={`${id}-title`}
                aria-describedby={`${id}-body-help`}
                className="min-h-36"
              />
              <p
                id={`${id}-body-help`}
                className="text-muted-foreground mt-2 flex items-start gap-1.5 text-[0.8125rem]"
              >
                {withPortal ? <LinkIcon className="mt-0.5 size-4 shrink-0" aria-hidden /> : null}
                {withPortal ? C.linkAuto : C.messageHelpNoLink}
              </p>
              {body !== defaultBody ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 gap-1.5 px-1.5"
                  onClick={() => setBody(defaultBody)}
                >
                  <RotateCcwIcon className="size-4" aria-hidden />
                  {C.restore}
                </Button>
              ) : null}

              <details
                ref={detailsRef}
                className="group text-muted-foreground mt-2.5 border-t pt-2.5 text-xs"
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold [&::-webkit-details-marker]:hidden">
                  <ChevronRightIcon
                    className="size-4 transition-transform group-open:rotate-90"
                    aria-hidden
                  />
                  {C.finalToggle}
                </summary>
                <div
                  ref={finalRef}
                  tabIndex={0}
                  aria-label={C.finalLabel}
                  data-share-message
                  className="text-foreground border-border-input focus-visible:ring-focus-ring/50 mb-1 rounded-md border px-3 py-2 text-sm [overflow-wrap:anywhere] break-words whitespace-pre-wrap select-all focus-visible:ring-[3px] focus-visible:outline-none"
                >
                  {message}
                </div>
              </details>
              {copyFailed ? (
                <p role="alert" className="mt-2 text-sm">
                  {C.copyFailed}
                </p>
              ) : null}

              <div className="mt-[1.125rem] grid gap-2.5">
                {fileShare ? (
                  <Button
                    type="button"
                    className="h-11 w-full gap-[0.4375rem]"
                    onClick={shareFiles}
                    disabled={sharing}
                  >
                    <Share2Icon className="size-[1.0625rem]" aria-hidden />
                    {sharing ? C.sharing : mode === 'files_only' ? C.shareImage : C.shareBoth}
                  </Button>
                ) : textShare ? (
                  <Button
                    type="button"
                    className="h-11 w-full gap-[0.4375rem]"
                    onClick={() => runShare({ title, text: message })}
                    disabled={sharing}
                  >
                    <Share2Icon className="size-[1.0625rem]" aria-hidden />
                    {sharing ? C.sharing : withPortal ? C.shareText : C.shareTextNoLink}
                  </Button>
                ) : target.hasTemplate && image.kind === 'loading' ? (
                  <Button type="button" className="h-11 w-full" disabled aria-busy>
                    {C.preparingImage}
                  </Button>
                ) : (
                  copyButton(true)
                )}

                <p className="text-muted-foreground text-[0.8125rem]">
                  {fileShare
                    ? mode === 'files_only'
                      ? C.hintImageOnly
                      : C.hintNative
                    : textShare
                      ? C.hintNative
                      : chatUrl
                        ? noImage
                          ? C.hintFallbackNoImage
                          : C.hintFallback
                        : C.noPhoneHint}{' '}
                  {C.notSent}
                </p>

                <div className="flex flex-wrap gap-2">
                  {noImage ? null : downloadButton}
                  {fileShare || textShare ? copyButton(false) : null}
                  {whatsappButton}
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  )
}
