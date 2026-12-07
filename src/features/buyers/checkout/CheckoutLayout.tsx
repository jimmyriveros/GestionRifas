import { ArrowLeftIcon, CheckIcon } from 'lucide-react'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'

import { HelpButton } from '@/features/help/components/HelpButton'
import { cn } from '@/lib/utils'

import { BUYER_COPY } from '../copy'
import { checkoutStepStates, type CheckoutStep } from './stage'

const S = BUYER_COPY.checkout.steps
const LABELS = [S.selection, S.account, S.payment] as const

/**
 * Checkout Layout (P02.1 Final Refinement V2.2, D-279): la composición COMÚN de
 * las tres etapas de una compra desde un catálogo —Selección, Tu cuenta y
 * Pago—, con sesión y sin ella. Quien inicia sesión a mitad de la compra sigue
 * viendo la misma pantalla: el mismo volver, los mismos tres pasos, el mismo
 * título y el mismo resumen a la derecha.
 *
 * SOLO COMPONE. Qué etapa se ve lo decide cada página con lo que sabe el
 * servidor —la sesión, el carrito guardado, la compra y su reserva—, nunca un
 * parámetro de la dirección por sí solo (D-279). Ninguna etapa reserva nada: la
 * reserva la crea «Continuar al pago», en la base (BR-Y13).
 *
 * MEDIDAS DE `designs/Rifas_Experience_V2_2`: contenido de 1.056 px como máximo;
 * volver de 13 px; pasos con 18 px arriba y 28 abajo (14 y 22 en el teléfono);
 * título de 28 px (25 en el teléfono) y 22 px hasta el contenido; dos columnas
 * desde 901 px, con el resumen de 300 px hasta 1.100 y de 340 px después, 24 px
 * entre ellas; por debajo, el resumen va DEBAJO del contenido.
 */
export function CheckoutLayout({
  back,
  step,
  accountDone,
  title,
  subtitle,
  banner,
  children,
}: {
  back: { href: string; label: string }
  step: CheckoutStep
  /** El paso «Tu cuenta» ya está satisfecho: hay una sesión de comprador válida. */
  accountDone: boolean
  title: string
  subtitle?: string
  /** Avisos de la etapa, entre el título y el contenido. */
  banner?: ReactNode
  /** El contenido; casi siempre `CheckoutColumns`. */
  children: ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-[66rem]" data-checkout data-checkout-step={step}>
      <Link
        href={back.href}
        className="ui-focus text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 -ms-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-[0.8125rem] outline-none focus-visible:ring-[3px]"
      >
        <ArrowLeftIcon className="size-5" strokeWidth={1.7} aria-hidden />
        {back.label}
      </Link>

      <CheckoutSteps step={step} accountDone={accountDone} />

      <div className="mb-[1.375rem]">
        <div className="flex flex-wrap items-start justify-between gap-x-3">
          <h1 className="text-[1.5625rem] leading-[1.2] font-bold md:text-[1.75rem]">{title}</h1>
          {/* Help Engine (D-282): en el pago, cómo pagar; antes, la reserva y la cuenta. */}
          {step === 3 ? (
            <HelpButton id="buyer.payment.how" />
          ) : (
            <HelpButton screen="buyer.checkout" topic="cómo comprar" />
          )}
        </div>
        {subtitle ? (
          <p className="text-muted-foreground mt-[3px] text-[0.8125rem] leading-normal">
            {subtitle}
          </p>
        ) : null}
      </div>

      {banner ? <div className="mb-3 space-y-3">{banner}</div> : null}

      {children}
    </div>
  )
}

/**
 * Las dos columnas del checkout: el contenido de la etapa y el resumen. Va
 * aparte del layout para que una vista del navegador —el carrito de quien no
 * ingresó, que vive en este teléfono— pueda pintar las dos con su estado.
 */
export function CheckoutColumns({ main, aside }: { main: ReactNode; aside?: ReactNode }) {
  return (
    <div
      className={cn(
        aside &&
          'grid gap-4 min-[901px]:grid-cols-[minmax(0,1fr)_18.75rem] min-[901px]:items-start min-[901px]:gap-6 min-[1101px]:grid-cols-[minmax(0,1fr)_21.25rem]',
      )}
      data-checkout-columns
    >
      <div className="min-w-0">{main}</div>
      {aside ? (
        <div
          className="min-w-0 min-[901px]:sticky min-[901px]:top-[calc(3.5rem+1rem)]"
          data-checkout-aside
        >
          {aside}
        </div>
      ) : null}
    </div>
  )
}

/**
 * Los tres pasos, siempre con el mismo nombre, el mismo orden y el mismo
 * dibujo (D-279). ORIENTAN, no navegan: ningún paso es un enlace.
 *
 * El activo va en el violeta de la acción y en negrita, con
 * `aria-current="step"`; uno satisfecho lleva una marca de verificación y lo
 * dice a quien escucha («completado»): el color nunca es la única señal
 * (CLAUDE.md §27). «Tu cuenta» puede estar satisfecho desde el principio, si ya
 * hay sesión.
 */
export function CheckoutSteps({ step, accountDone }: { step: CheckoutStep; accountDone: boolean }) {
  const states = checkoutStepStates(step, accountDone)
  return (
    <nav aria-label={S.label} className="mt-3.5 mb-[1.375rem] md:mt-[1.125rem] md:mb-7">
      <ol className="flex items-center justify-between gap-[5px] md:justify-start md:gap-2.5">
        {states.map((state, index) => (
          <Fragment key={LABELS[index]}>
            {index > 0 ? (
              <li
                aria-hidden
                role="presentation"
                className="bg-border mt-3.5 h-px min-w-2 flex-1 self-start md:mt-0 md:w-8 md:flex-none md:self-center"
              />
            ) : null}
            <li
              aria-current={state.active ? 'step' : undefined}
              data-step-state={state.active ? 'active' : state.done ? 'done' : 'pending'}
              className={cn(
                'flex flex-col items-center gap-1 text-[0.6875rem] whitespace-nowrap md:flex-row md:gap-[7px] md:text-[0.8125rem]',
                state.active ? 'text-foreground font-bold' : 'text-muted-foreground',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-full border text-xs font-normal tabular-nums',
                  state.done
                    ? 'bg-status-success-surface text-status-success-text border-status-success-border'
                    : state.active
                      ? 'bg-primary border-primary text-primary-foreground'
                      : 'border-border',
                )}
              >
                {state.done ? (
                  <CheckIcon className="size-[0.9375rem]" strokeWidth={1.7} />
                ) : (
                  index + 1
                )}
              </span>
              <span>
                <span className="sr-only">{S.number(index + 1, LABELS.length)}</span>
                {LABELS[index]}
                {state.done ? <span className="sr-only">{S.done}</span> : null}
              </span>
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  )
}
