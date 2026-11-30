'use client'

import { ArrowRightIcon, ChevronRightIcon, MailIcon, TicketIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type ReactNode,
} from 'react'

import { EmptyState } from '@/components/data/EmptyState'
import { Button } from '@/components/ui/button'
import type { NumberGroup } from '@/lib/ticket-number-format'
import { ticketLabel } from '@/lib/tickets'

import { buyerCheckoutSessionReady, resendBuyerConfirmation } from '../auth-actions'
import { BuyerLoginForm } from '../components/BuyerLoginForm'
import { BuyerRecoveryRequestForm } from '../components/BuyerRecoveryForms'
import { BuyerRegisterForm } from '../components/BuyerRegisterForm'
import { BUYER_COPY } from '../copy'
import { readLocalCart, rememberReturnPath, subscribeLocalCart } from '../local-cart'
import { CheckoutColumns } from './CheckoutLayout'
import {
  CHECKOUT_FORM_CLASSES,
  CHECKOUT_LINK_CLASSES,
  CheckoutTicketLine,
} from './CheckoutSelection'
import { CheckoutSummary } from './CheckoutSummary'
import { checkoutPaths, maskEmail } from './stage'

const K = BUYER_COPY.checkout
const A = K.account

type Mode = 'choose' | 'login' | 'register' | 'recover' | 'sent'

type CartNumbers = { daily: string; weekly: string | null }

/**
 * Paso 2 · Tu cuenta, sin sesión todavía (D-279). Todo pasa DENTRO del
 * checkout: elegir cómo seguir, iniciar sesión, crear la cuenta, recuperar el
 * acceso y esperar la activación, con la selección y su total al lado. No se
 * sale a otra composición ni se pierde lo elegido.
 *
 * REUTILIZA LA AUTENTICACIÓN DE SIEMPRE: `BuyerLoginForm` (`loginBuyer`),
 * `BuyerRegisterForm` (`registerBuyer`, que pasa lo elegido a la cuenta antes de
 * confirmar el correo), `BuyerRecoveryRequestForm` y el reenvío del correo, con
 * sus límites y sus respuestas que no dicen si una cuenta existe (BR-Y03). Nada
 * de esto reserva una boleta (BR-Y13).
 *
 * LA VUELTA. Iniciar sesión vuelve a esta misma dirección con `?listo=lista`; el
 * enlace de activación, por la bienvenida, con `?listo=activada`; elegir una
 * contraseña nueva, también aquí. Con la sesión ya válida, la página pasa lo
 * elegido a la cuenta y abre «Tu cuenta» satisfecho. La sesión la decide el
 * servidor, nunca el parámetro.
 *
 * ACTIVACIÓN EN OTRA PESTAÑA. Mientras se ve «Revisa tu correo», volver a esta
 * pestaña pregunta UNA vez al servidor si ya hay sesión (la cookie es del mismo
 * navegador). Nunca consulta en bucle.
 */
export function CheckoutAccountStep({
  slug,
  ticketPrice,
  raffleName,
  sellerName,
  groups,
  notice,
}: {
  slug: string
  ticketPrice: number
  raffleName: string
  sellerName: string
  groups: readonly NumberGroup[]
  /** Un aviso de la sesión abierta en este navegador, si la hay (D-265). */
  notice?: ReactNode
}) {
  const router = useRouter()
  const subscribe = useCallback((onChange: () => void) => subscribeLocalCart(onChange), [])
  const snapshot = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(readLocalCart(slug)),
    () => null,
  )
  const items = useMemo(
    () => (snapshot === null ? null : (JSON.parse(snapshot) as CartNumbers[])),
    [snapshot],
  )

  const [mode, setMode] = useState<Mode>('choose')
  const [email, setEmail] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [checking, startChecking] = useTransition()
  const [resending, startResending] = useTransition()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  // Al cambiar de vista, el foco va a su título: quien escucha sabe dónde está.
  useEffect(() => {
    if (!moved.current) return
    headingRef.current?.focus()
  }, [mode])

  function go(next: Mode) {
    moved.current = true
    setMessage(null)
    if (next === 'recover') rememberReturnPath(checkoutPaths.account(slug, 'lista'))
    setMode(next)
  }

  const continueWithSession = useCallback(() => {
    router.replace(checkoutPaths.account(slug, 'activada'))
  }, [router, slug])

  const check = useCallback(
    (manual: boolean) => {
      startChecking(async () => {
        try {
          const { ready } = await buyerCheckoutSessionReady()
          if (ready) {
            continueWithSession()
            return
          }
          if (manual) setMessage(A.stillPending)
        } catch {
          if (manual) setMessage(A.resendFailed)
        }
      })
    },
    [continueWithSession],
  )

  // Escenario C: la activación en otra pestaña del mismo navegador. Una consulta
  // por cada vuelta a esta pestaña, solo mientras se espera la activación.
  useEffect(() => {
    if (mode !== 'sent') return
    function onVisible() {
      if (document.visibilityState === 'visible') check(false)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [mode, check])

  function resend() {
    if (!email) return
    setMessage(null)
    startResending(async () => {
      try {
        await resendBuyerConfirmation({ identifier: email })
        setMessage(A.resent)
      } catch {
        setMessage(A.resendFailed)
      }
    })
  }

  if (items === null) {
    return (
      <div
        aria-busy="true"
        className="grid gap-4 min-[901px]:grid-cols-[minmax(0,1fr)_18.75rem] min-[901px]:gap-6 min-[1101px]:grid-cols-[minmax(0,1fr)_21.25rem]"
      >
        <span className="sr-only">{BUYER_COPY.anonymous.loading}</span>
        <div className="bg-surface-skeleton h-72 animate-pulse rounded-[14px] motion-reduce:animate-none" />
        <div className="bg-surface-skeleton h-72 animate-pulse rounded-[14px] motion-reduce:animate-none" />
      </div>
    )
  }

  // Sin boletas no hay compra que continuar: se vuelve a elegir.
  if (items.length === 0 && mode !== 'sent') {
    return (
      <div className="mx-auto max-w-xl">
        <EmptyState
          icon={<TicketIcon className="size-6" aria-hidden />}
          title={K.selection.emptyTitle}
          description={K.selection.emptyDescription}
          action={
            <Button asChild className="h-11">
              <Link href={`/catalogo/${slug}`}>{K.selection.emptyAction}</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const groupCount = groups.length === 1 ? 1 : 2
  const heading = (text: string) => (
    <h2 ref={headingRef} tabIndex={-1} className="text-lg font-bold outline-none">
      {text}
    </h2>
  )
  const switchLink = (text: string, target: Mode) => (
    <button type="button" className={CHECKOUT_LINK_CLASSES} onClick={() => go(target)}>
      {text}
    </button>
  )

  let body: ReactNode
  if (mode === 'login') {
    body = (
      <div className={`max-w-[28.75rem] ${CHECKOUT_FORM_CLASSES}`} data-checkout-auth="login">
        {heading(A.loginTitle)}
        <p className="text-muted-foreground mt-[3px] mb-4 text-[0.8125rem]">{A.loginBody}</p>
        <BuyerLoginForm
          next={checkoutPaths.account(slug, 'lista')}
          submitLabel={A.login}
          forgotLabel={A.forgot}
          onForgotPassword={() => go('recover')}
        />
        <p className="text-muted-foreground mt-2.5 text-[0.8125rem]">
          {A.noAccount} {switchLink(A.createAccount, 'register')}
        </p>
      </div>
    )
  } else if (mode === 'register') {
    body = (
      <div className={`max-w-[28.75rem] ${CHECKOUT_FORM_CLASSES}`} data-checkout-auth="register">
        {heading(A.registerTitle)}
        <p className="text-muted-foreground mt-[3px] mb-4 text-[0.8125rem]">{A.registerBody}</p>
        {notice ? <div className="mb-4">{notice}</div> : null}
        <BuyerRegisterForm
          next={checkoutPaths.account(slug, 'activada')}
          onRegistered={(registered) => {
            setEmail(registered)
            go('sent')
          }}
        />
        <p className="text-muted-foreground mt-2.5 text-[0.8125rem]">
          {A.haveAccount} {switchLink(A.login, 'login')}
        </p>
      </div>
    )
  } else if (mode === 'recover') {
    body = (
      <div className={`max-w-[28.75rem] ${CHECKOUT_FORM_CLASSES}`} data-checkout-auth="recover">
        {heading(A.recoverTitle)}
        <p className="text-muted-foreground mt-[3px] mb-4 text-[0.8125rem]">{A.recoverBody}</p>
        <BuyerRecoveryRequestForm />
        <p className="mt-2.5">{switchLink(A.backToLogin, 'login')}</p>
      </div>
    )
  } else if (mode === 'sent') {
    body = (
      <div className="grid justify-items-center gap-3 py-3 text-center" data-checkout-auth="sent">
        <span
          aria-hidden
          className="bg-status-info-surface text-status-info-text grid size-14 place-items-center rounded-full"
        >
          <MailIcon className="size-7" strokeWidth={1.7} />
        </span>
        {heading(A.sentTitle)}
        <p className="text-muted-foreground max-w-md text-[0.8125rem] leading-normal">
          {A.sentBody(maskEmail(email ?? ''))} {A.sentNotReserved}
        </p>
        <p className="text-muted-foreground max-w-md text-xs">{A.sentExisting}</p>
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full max-w-sm font-semibold"
          onClick={() => check(true)}
          disabled={checking}
        >
          {checking ? A.checking : A.checkAgain}
        </Button>
        <div className="flex flex-wrap justify-center gap-x-3">
          <button
            type="button"
            className={CHECKOUT_LINK_CLASSES}
            onClick={resend}
            disabled={resending}
          >
            {resending ? A.resending : A.resend}
          </button>
          {switchLink(A.changeEmail, 'register')}
          {switchLink(A.login, 'login')}
        </div>
        <p role="status" className="text-[0.8125rem]">
          {message ?? ''}
        </p>
      </div>
    )
  } else {
    body = (
      <div data-checkout-auth="choose">
        {heading(A.chooseTitle)}
        <p className="text-muted-foreground mt-[3px] text-[0.8125rem]">{A.chooseBody}</p>
        {notice ? <div className="mt-4">{notice}</div> : null}
        <div className="mt-5 grid gap-3">
          <ChoiceButton primary title={A.login} hint={A.loginHint} onClick={() => go('login')} />
          <ChoiceButton title={A.register} hint={A.registerHint} onClick={() => go('register')} />
        </div>
      </div>
    )
  }

  const count = items.length
  return (
    <CheckoutColumns
      main={
        <section
          aria-label={A.title}
          className="bg-card overflow-hidden rounded-[14px] border p-3.5 md:p-5"
        >
          {body}
          {mode !== 'sent' && message ? (
            <p role="status" className="mt-3 text-[0.8125rem]">
              {message}
            </p>
          ) : null}
        </section>
      }
      aside={
        <>
          <CheckoutSummary count={count} total={count * ticketPrice} note={K.summary.notReserved} />
          {count > 0 ? (
            <details className="group text-muted-foreground mt-2.5 border-t pt-2.5 text-xs">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold [&::-webkit-details-marker]:hidden">
                <ChevronRightIcon
                  className="size-4 transition-transform group-open:rotate-90"
                  aria-hidden
                />
                {K.summary.showNumbers}
              </summary>
              <div className="bg-card text-foreground overflow-hidden rounded-[14px] border">
                <p className="text-muted-foreground p-3.5 text-xs">
                  {`${raffleName} · ${K.selection.sellerLine(sellerName)}`}
                </p>
                <ul>
                  {items.map((item) => {
                    const label = ticketLabel(
                      { dailyNumber: item.daily, weeklyNumber: item.weekly },
                      groupCount,
                    )
                    return (
                      <li key={label} className="border-t p-3.5">
                        <CheckoutTicketLine
                          row={{
                            key: label,
                            ariaLabel: label,
                            numbers: groups.map((group) => ({
                              label: group.name,
                              value:
                                (group.slot === 'daily_number' ? item.daily : item.weekly) ?? '—',
                            })),
                            price: ticketPrice,
                          }}
                        />
                      </li>
                    )
                  })}
                </ul>
              </div>
            </details>
          ) : null}
        </>
      }
    />
  )
}

/** Una de las dos maneras de seguir: grande, con su explicación, y una flecha. */
function ChoiceButton({
  title,
  hint,
  primary = false,
  onClick,
}: {
  title: string
  hint: string
  primary?: boolean
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      variant={primary ? 'default' : 'outline'}
      onClick={onClick}
      className={`h-auto min-h-11 w-full justify-between gap-3 p-4 text-left font-semibold whitespace-normal ${primary ? '' : 'bg-card'}`}
    >
      <span>
        {title}
        <small
          className={
            primary
              ? 'text-primary-foreground/80 mt-[3px] block text-[0.8125rem] font-normal'
              : 'text-muted-foreground mt-[3px] block text-[0.8125rem] font-normal'
          }
        >
          {hint}
        </small>
      </span>
      <ArrowRightIcon className="size-4 shrink-0" aria-hidden />
    </Button>
  )
}
