import {
  BanknoteIcon,
  CheckIcon,
  CircleAlertIcon,
  ClockIcon,
  InfoIcon,
  XIcon,
  type LucideIcon,
} from 'lucide-react'

import { StatusBadge } from '@/components/data/StatusBadge'
import {
  PURCHASE_STAGE_LABELS,
  PURCHASE_STAGE_TONES,
  type PurchaseStage,
  type StatusTone,
} from '@/lib/constants'
import { HelpButton } from '@/features/help/components/HelpButton'
import { cn } from '@/lib/utils'

import { BUYER_COPY } from '../copy'
import { purchaseFirstStepLabel, purchasePhrase, purchaseStepIndex } from '../purchase-status'

const C = BUYER_COPY.purchase

const STAGE_ICONS: Record<PurchaseStage, LucideIcon> = {
  awaiting_payment: BanknoteIcon,
  reported: ClockIcon,
  attention: CircleAlertIcon,
  confirmed: CheckIcon,
  expired: XIcon,
  cancelled: XIcon,
}

/** El círculo del icono usa los mismos tokens que la insignia de su tono. */
const TONE_SURFACES: Record<StatusTone, string> = {
  success: 'bg-status-success-surface text-status-success-text border-status-success-border',
  warning: 'bg-status-warning-surface text-status-warning-text border-status-warning-border',
  error: 'bg-status-error-surface text-status-error-text border-status-error-border',
  info: 'bg-status-info-surface text-status-info-text border-status-info-border',
  neutral: 'bg-status-neutral-surface text-status-neutral-text border-status-neutral-border',
}

/** La insignia de la etapa de una compra: el nombre fijado en `constants.ts`. */
export function PurchaseStageBadge({ stage }: { stage: PurchaseStage }) {
  return (
    <StatusBadge tone={PURCHASE_STAGE_TONES[stage]}>{PURCHASE_STAGE_LABELS[stage]}</StatusBadge>
  )
}

/**
 * El estado de una compra, dicho una sola vez (BR-Y46): icono, nombre de la
 * etapa y una frase con lo que pasa y a quién le toca. El nombre es el título de
 * la pantalla; el color solo lo subraya (CLAUDE.md §27).
 */
export function PurchaseStatusHero({
  stage,
  sellerName,
  cancelledBy,
  attentionReason = null,
}: {
  stage: PurchaseStage
  sellerName: string
  cancelledBy: string | null
  attentionReason?: string | null
}) {
  const Icon = STAGE_ICONS[stage]
  return (
    <div className="flex flex-col items-center gap-3 py-2 text-center">
      <span
        aria-hidden
        className={cn(
          'flex size-14 items-center justify-center rounded-full border',
          TONE_SURFACES[PURCHASE_STAGE_TONES[stage]],
        )}
      >
        <Icon className="size-7" />
      </span>
      <h1 className="text-2xl font-semibold">{PURCHASE_STAGE_LABELS[stage]}</h1>
      <p className="text-muted-foreground max-w-md text-sm">
        {purchasePhrase(stage, sellerName, cancelledBy, attentionReason)}
      </p>
    </div>
  )
}

/**
 * Pago → Confirmación → Mis boletas. ORIENTA, no navega. Una compra cerrada sin
 * boletas —vencida o cancelada— no tiene etapas: no se pinta.
 */
export function PurchaseSteps({ stage }: { stage: PurchaseStage }) {
  const current = purchaseStepIndex(stage)
  if (current === null) return null
  const labels = [purchaseFirstStepLabel(stage), C.steps.confirm, C.steps.tickets]

  return (
    <ol aria-label={C.steps.label} className="mx-auto flex w-full max-w-md items-start">
      {labels.map((label, index) => {
        const done = index < current
        const active = index === current
        return (
          <li
            key={label}
            aria-current={active ? 'step' : undefined}
            className="relative flex flex-1 flex-col items-center gap-1.5 text-center"
          >
            {index > 0 ? (
              <span
                aria-hidden
                className={cn(
                  'absolute top-4 right-1/2 h-0.5 w-full -translate-y-1/2',
                  done || active ? 'bg-primary' : 'bg-border-glass-strong',
                )}
              />
            ) : null}
            <span
              aria-hidden
              className={cn(
                'relative z-10 flex size-8 items-center justify-center rounded-full text-sm font-semibold tabular-nums',
                done && 'bg-primary text-primary-foreground',
                active &&
                  'bg-status-info-surface text-status-info-text border-status-info-border border-2',
                !done &&
                  !active &&
                  'bg-background border-border-glass-strong text-muted-foreground border',
              )}
            >
              {done ? <CheckIcon className="size-4" /> : index + 1}
            </span>
            <span
              className={cn(
                'text-xs',
                active ? 'text-foreground font-medium' : 'text-muted-foreground',
              )}
            >
              <span className="sr-only">
                {`${done ? C.steps.done : active ? C.steps.current : C.steps.upcoming}: `}
              </span>
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/**
 * «¿Qué sucede ahora?», en «Por confirmar»: quién hace qué y qué le toca al
 * comprador, que es esperar. Usa los tokens Info del tema, y su título es un
 * encabezado de verdad para quien recorre la pantalla por títulos.
 */
export function PurchaseNextStep({ sellerName }: { sellerName: string }) {
  return (
    <section
      aria-labelledby="purchase-next-title"
      className="border-status-info-border bg-status-info-surface text-status-info-text space-y-1.5 rounded-xl border px-4 py-3 text-sm"
    >
      <h2 id="purchase-next-title" className="flex items-center gap-2 font-semibold">
        <InfoIcon className="text-status-info-icon size-4 shrink-0" aria-hidden />
        {C.next.title}
      </h2>
      <p>{C.next.body(sellerName)}</p>
      <p className="font-medium">{C.next.wait}</p>
    </section>
  )
}

/**
 * «¿Cómo funciona mi compra?»: ayuda bajo demanda, sin hover y sin bloquear nada.
 * Un `details` nativo: se abre con el teclado y con el dedo, y vuelve a estar ahí
 * cada vez que se necesita.
 */
export function PurchaseHelp() {
  return (
    <details className="border-border-glass group rounded-xl border bg-(--ui-buyer-panel-surface) text-sm">
      <summary className="ui-focus text-link flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 font-medium [&::-webkit-details-marker]:hidden">
        <CircleAlertIcon className="size-4 shrink-0" aria-hidden />
        {C.help.toggle}
      </summary>
      <div className="space-y-2 px-4 pb-4">
        <ol className="space-y-2">
          {C.help.items.map(([title, body], index) => (
            <li key={title}>
              <strong className="font-semibold">{`${index + 1}. ${title}: `}</strong>
              {body}
            </li>
          ))}
        </ol>
        <p className="text-muted-foreground">{C.help.note}</p>
        {/* Help Engine (D-282): «Por confirmar», «Requiere atención» y lo demás. */}
        <HelpButton screen="buyer.purchase" variant="link" label={C.help.more} />
      </div>
    </details>
  )
}
