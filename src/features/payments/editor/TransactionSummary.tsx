'use client'

import { ChevronRightIcon } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * Transaction Summary (P02.1 §6.3, D-277): el resumen financiero DERIVADO de los
 * montos de cada boleta y la acción principal. No se edita nada aquí salvo la
 * forma de pago, la fecha y la nota, que son de la operación entera.
 *
 * Una sola vez en la pantalla: no se repite en otra tarjeta. Lo recibido es la
 * métrica principal (29 px, el verde de la marca); el saldo, la secundaria
 * (21 px). Lo secundario —referencia, fecha de la compra— va plegado.
 *
 * En el teléfono el botón principal NO se pinta aquí: vive en la barra inferior
 * compacta (`MobileReviewBar`), y este resumen queda debajo de las boletas.
 *
 * TEXTO AGRANDADO (I-247, D-301 punto 16): `wrap-break-word` se hereda en todo el
 * resumen. Solo actúa cuando una palabra o una cifra no cabe en la línea entera —al
 * 100 % nunca—, y entonces la parte en vez de sacarla de la pantalla.
 */
export function TransactionSummary({
  title,
  lines,
  primaryLabel,
  primaryValue,
  primaryAria,
  secondaryLabel,
  secondaryValue,
  extraLines,
  fields,
  notice,
  action,
  footer,
}: {
  title: string
  /** Las filas de arriba: «3 boletas $345.000», «Saldo antes …». */
  lines: readonly { label: string; value: string }[]
  primaryLabel: string
  primaryValue: string
  /** Lo que se anuncia cuando la cifra no se puede calcular. */
  primaryAria?: string
  secondaryLabel: string
  secondaryValue: string
  extraLines?: readonly { label: string; value: string }[]
  /** Forma de pago, fecha y nota. */
  fields?: ReactNode
  notice?: ReactNode
  /** El botón principal; se oculta en el teléfono, donde lo lleva la barra inferior. */
  action: ReactNode
  footer?: { summary: string; content: ReactNode }
}) {
  return (
    <aside
      aria-label={title}
      className="bg-card rounded-xl border p-4 wrap-break-word min-[951px]:p-5"
      data-transaction-summary
    >
      <h2 className="type-section-title mb-3.5 text-lg font-bold">{title}</h2>
      {lines.map((line) => (
        <SummaryLine key={line.label} {...line} />
      ))}
      <hr className="my-3.5" />
      <p className="type-label text-muted-foreground text-[0.8125rem]">{primaryLabel}</p>
      <p
        className="type-money-total mt-1 mb-3 text-[1.5625rem] leading-[1.2] font-bold tracking-[-0.0625rem] text-(--ui-money-emphasis) tabular-nums md:text-[1.8125rem]"
        aria-live="polite"
        aria-label={primaryAria}
        data-summary-received
      >
        {primaryValue}
      </p>
      <p className="type-label text-muted-foreground text-[0.8125rem]">{secondaryLabel}</p>
      <p
        className="type-money-secondary mt-0.5 mb-3 text-[1.3125rem] font-semibold tracking-[-0.03125rem] tabular-nums"
        data-summary-balance
      >
        {secondaryValue}
      </p>
      {extraLines?.map((line) => (
        <SummaryLine key={line.label} {...line} />
      ))}
      {fields ? (
        <>
          <hr className="my-3.5" />
          {fields}
        </>
      ) : null}
      {notice ? <div className="my-3">{notice}</div> : null}
      <div className="mt-3 hidden md:block">{action}</div>
      {footer ? (
        <details className="group text-muted-foreground mt-2.5 border-t pt-2.5 text-xs">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold [&::-webkit-details-marker]:hidden">
            <ChevronRightIcon
              className="size-4 transition-transform group-open:rotate-90"
              aria-hidden
            />
            {footer.summary}
          </summary>
          <div className="pb-1">{footer.content}</div>
        </details>
      ) : null}
    </aside>
  )
}

/**
 * Etiqueta y cifra en una fila. Con el texto agrandado (I-247) la cifra baja a su propia
 * línea, a la derecha, en vez de salirse: `flex-wrap` decide con el ancho real de lo
 * escrito, y `max-w-full` deja que una cifra más ancha que la línea entera se parta
 * (`wrap-break-word`, heredado del resumen) en vez de empujar la página. Al 100 % caben
 * en una fila y nada cambia.
 */
function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <p className="type-body text-muted-foreground my-2 flex flex-wrap items-center justify-between gap-2.5 text-[0.8125rem]">
      <span>{label}</span>
      <strong className="text-foreground ms-auto max-w-full tabular-nums">{value}</strong>
    </p>
  )
}

/** Un bloque plegable dentro del resumen: «Fecha y nota». */
export function SummaryDetails({
  summary,
  children,
  defaultOpen = false,
}: {
  summary: string
  children: ReactNode
  defaultOpen?: boolean
}) {
  return (
    <details
      open={defaultOpen || undefined}
      className="group text-muted-foreground mt-2.5 border-t pt-2.5 text-xs"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold [&::-webkit-details-marker]:hidden">
        <ChevronRightIcon
          className="size-4 transition-transform group-open:rotate-90"
          aria-hidden
        />
        {summary}
      </summary>
      <div className="text-foreground space-y-3 pb-1 text-sm">{children}</div>
    </details>
  )
}

/** El alto medido de la barra inferior, en la raíz, mientras existe (I-247). */
const MOBILE_REVIEW_BAR_HEIGHT = '--mobile-review-bar-height'

/**
 * Lo que la página reserva debajo mientras la barra flota (I-247). Es CSS y no un ajuste desde
 * el código porque el navegador desplaza al enfocar ANTES de que el código se entere: el CSS lo
 * evalúa en ese mismo momento. Con un campo enfocado la barra se posa (`static`, abajo) y el campo
 * ya reserva lo suyo (`AmountField`): ahí no se suma nada y el campo se desplaza como siempre.
 * Medio rem más, para el contorno del foco. React la sube al `<head>` una sola vez.
 */
const MOBILE_REVIEW_BAR_RESERVE = `@media (width < 48rem) {
  :root:has([data-mobile-review-bar]):not(:has([class~="group/task"] :is(input, textarea):focus)) {
    scroll-padding-bottom: calc(var(--bottom-nav-space) + var(${MOBILE_REVIEW_BAR_HEIGHT}, 0px) + 0.5rem);
  }
}`

/**
 * La barra inferior compacta del teléfono (P02.1 §6.4): el importe principal y
 * la acción de revisión, encima de la navegación inferior.
 *
 * - Va `sticky`, no `fixed`: al final de la página se posa en su sitio y no tapa
 *   la última boleta ni el resumen.
 * - Se apoya en `--bottom-nav-space`, la misma medida que reserva `AppShell`
 *   para la navegación inferior y el área segura del iPhone.
 * - Con un campo enfocado deja de flotar (`group-has-…`): el teclado del teléfono
 *   y la barra no se pelean por el poco alto que queda, y ningún error de un
 *   campo queda debajo de ella.
 * - Desde 768 px no existe: allí la acción está en el resumen lateral.
 * - Con el texto agrandado (I-247) el botón baja a su propia fila, a la derecha, cuando
 *   la cifra y él no caben juntos; lo decide el ancho real de lo escrito (`flex-auto`
 *   y `flex-wrap`), no un ancho fijo. Al 100 % van en una fila, como siempre.
 * - No tapa lo que recibe el foco (I-247; WCAG 2.4.11): mientras flota, la página reserva
 *   debajo, con `scroll-padding-bottom`, la navegación inferior más el alto REAL de la barra
 *   —que con el texto agrandado puede ocupar dos filas—, y el navegador lleva lo enfocado por
 *   encima de las dos. Es la idea de la barra del carrito (`AnonymousCartView`), medida. No
 *   mueve nada: solo cambia hasta dónde desplaza el navegador al enfocar.
 */
export function MobileReviewBar({
  label,
  value,
  action,
}: {
  label: string
  value: string
  action: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const bar = ref.current
    if (!bar) return
    const root = document.documentElement
    const measure = () =>
      root.style.setProperty(MOBILE_REVIEW_BAR_HEIGHT, `${Math.ceil(bar.offsetHeight)}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(bar)
    return () => {
      observer.disconnect()
      root.style.removeProperty(MOBILE_REVIEW_BAR_HEIGHT)
    }
  }, [])
  return (
    <div
      ref={ref}
      className={cn(
        'bg-card sticky bottom-[var(--bottom-nav-space)] z-30 -mx-4 mt-4 flex flex-wrap items-center gap-2.5 border-t px-4 py-2.5 wrap-break-word shadow-(--ui-shadow-bar) md:hidden',
        'group-has-[input:focus]/task:static group-has-[input:focus]/task:shadow-none group-has-[textarea:focus]/task:static',
      )}
      data-mobile-review-bar
    >
      <style href="mobile-review-bar-reserve" precedence="default">
        {MOBILE_REVIEW_BAR_RESERVE}
      </style>
      <div className="text-muted-foreground min-w-0 flex-auto text-xs">
        {label}
        <strong className="type-money-secondary text-foreground block text-lg tabular-nums">
          {value}
        </strong>
      </div>
      <div className="ms-auto max-w-full shrink-0">{action}</div>
    </div>
  )
}

/** El botón principal del resumen, igual en el resumen y en la barra del teléfono. */
export function SummaryActionButton({
  children,
  onClick,
  disabled,
  full = false,
}: {
  children: ReactNode
  onClick: () => void
  disabled?: boolean
  full?: boolean
}) {
  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        // Sin rol `type-*` (D-301 punto 15): es la acción principal, un `Button`, y conserva su
        // tipografía; con `label` bajaría de 14 a 13 px en el computador. Con el texto
        // agrandado (I-247) su texto se parte en dos líneas y el botón crece hacia abajo: nunca
        // baja de 44 px (`min-h-11`), que es lo que mide al 100 %.
        'h-auto min-h-11 px-3.5 text-[0.8125rem] font-semibold whitespace-normal md:text-sm',
        full && 'w-full',
      )}
    >
      {children}
    </Button>
  )
}
