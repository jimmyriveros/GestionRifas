'use client'

import { CheckIcon, CopyIcon } from 'lucide-react'
import { useId, useRef } from 'react'

import { Button } from '@/components/ui/button'
import { useClipboard } from '@/features/catalog/use-clipboard'
import {
  accountDestination,
  type PaymentAccountDetails,
} from '@/features/payment-accounts/accounts'
import { BANK_ACCOUNT_TYPE_LABELS, PAYMENT_ACCOUNT_KIND_LABELS } from '@/lib/constants'

import { BUYER_COPY } from '../copy'

const P = BUYER_COPY.payment

/** Que texto toca: el telefono, el numero de cuenta, la llave de Bre-B o el identificador de «Otros». */
type CopyKey = keyof typeof P.copy

/**
 * Una cuenta del vendedor en «Cómo pagar» (D-267, BR-Y31): donde, el dato que se
 * teclea en el banco, el titular y UN boton que copia ese dato.
 *
 * COPIA SOLO EL DESTINO, tal como se guardo (`accountDestination`): ni el
 * titular, ni el banco, ni una frase. Es lo que el comprador pega en su banco.
 *
 * SE DICE QUE SE COPIO SOLO SI SE COPIO (D-116). `useClipboard` devuelve si el
 * portapapeles respondio; si no —contexto inseguro, permiso negado—, el dato
 * queda seleccionado y la tarjeta explica que se copie a mano. El dato es texto
 * normal y `select-all`: un toque lo selecciona entero en el telefono.
 *
 * El aviso vive en una region `status` que esta siempre en la tarjeta, vacia
 * mientras no hay nada que decir: una region que aparece con su texto no
 * siempre se anuncia. Copiar no cambia nada en la base: es un acto local.
 */
export function PaymentAccountCard({
  account,
  plain = false,
}: {
  account: PaymentAccountDetails
  /** Dentro de la tarjeta del checkout (D-279): sin su propio borde ni fondo. */
  plain?: boolean
}) {
  const headingId = useId()
  const valueRef = useRef<HTMLElement>(null)
  // `copied` y `failed` son siempre los del ÚLTIMO intento (`useClipboard`).
  const { copy, copied, failed } = useClipboard()
  const attemptRef = useRef(0)

  const destination = accountDestination(account)
  const title =
    account.kind === 'bank'
      ? (account.bankName ?? PAYMENT_ACCOUNT_KIND_LABELS.bank)
      : PAYMENT_ACCOUNT_KIND_LABELS[account.kind]

  if (!destination) return null

  const key: CopyKey =
    destination.field === 'identifier'
      ? account.kind === 'breb'
        ? 'breb'
        : 'other'
      : destination.field
  const fieldLabel = P.fields[key]

  /** Deja el dato seleccionado para copiarlo a mano cuando el portapapeles no responde. */
  function selectValue() {
    const node = valueRef.current
    const selection = window.getSelection()
    if (!node || !selection) return
    const range = document.createRange()
    range.selectNodeContents(node)
    selection.removeAllRanges()
    selection.addRange(range)
  }

  async function handleCopy() {
    if (!destination) return
    const attempt = ++attemptRef.current
    const ok = await copy(destination.value)
    // Un intento anterior que falla tarde no selecciona nada: ya hubo otro.
    if (!ok && attempt === attemptRef.current) selectValue()
  }

  const status = copied ? P.copied[key] : failed ? P.copyFailed : ''

  return (
    <article
      aria-labelledby={headingId}
      className={
        plain
          ? 'space-y-3'
          : 'border-border-glass space-y-3 rounded-xl border bg-(--ui-buyer-account-surface) p-4'
      }
    >
      <h3 id={headingId} className="text-base font-semibold break-words">
        {title}
      </h3>

      <dl className="space-y-2 text-sm">
        {account.kind === 'bank' && account.accountType ? (
          <div>
            <dt className="text-muted-foreground text-xs">{P.fields.accountType}</dt>
            <dd>{BANK_ACCOUNT_TYPE_LABELS[account.accountType]}</dd>
          </div>
        ) : null}
        <div>
          <dt className="text-muted-foreground text-xs">{fieldLabel}</dt>
          {/*
            El dato ENTERO, nunca recortado: `break-all` parte una llave larga
            en vez de sacarla de la tarjeta, y la fuente fija distingue un cero
            de una «O». Es el mismo texto que se copia.
          */}
          <dd
            ref={valueRef}
            className="font-mono text-lg font-semibold break-all tabular-nums select-all"
          >
            {destination.value}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-xs">{P.fields.holder}</dt>
          <dd className="break-words">{account.holderName}</dd>
        </div>
      </dl>

      <Button
        type="button"
        variant="outline"
        size="touch"
        className={
          plain ? 'h-11 gap-2 text-xs font-semibold sm:h-11' : 'w-full gap-2 sm:h-11 sm:w-auto'
        }
        onClick={() => void handleCopy()}
      >
        {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
        {P.copy[key]}
        <span className="sr-only">{P.copySubject(title, destination.value)}</span>
      </Button>

      <p role="status" className={failed ? 'text-status-warning-text text-sm' : 'text-sm'}>
        {status}
      </p>
    </article>
  )
}
