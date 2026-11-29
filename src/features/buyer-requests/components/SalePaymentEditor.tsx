'use client'

import { CheckCheckIcon, MoreHorizontalIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'

import { PaymentProgressBar } from '@/components/data/PaymentProgressBar'
import { PaymentStatusBadge } from '@/components/data/StatusBadge'
import { Notice } from '@/components/feedback/Notice'
import { FORM_PREPARING_LABEL, useHydrated } from '@/components/form/HydratedSubmitButton'
import { MoneyInput } from '@/components/form/MoneyInput'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '@/lib/constants'
import { todayBogota } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { ticketLabel } from '@/lib/tickets'

import { flagBuyerRequest, processBuyerRequest } from '../actions'
import { SELLER_REQUEST_COPY } from '../copy'
import {
  amountProblem,
  distributeGlobal,
  editorPaymentStatus,
  editorTotals,
  markAllPaid,
  operationFingerprint,
  type EditorAction,
  type EditorLine,
} from '../payment-editor'
import type { LinkedClientOption, SellerRequestLine } from '../queries'
import { SELLER_SALES_COPY } from '../sales-copy'
import { ClientChooser, type ClientChoice } from './ClientChooser'
import { useReportRequestOperation } from './RequestShareCoordinator'

const C = SELLER_SALES_COPY
const E = C.editor
const OLD = SELLER_REQUEST_COPY

type Props = {
  requestId: string
  /** TODAS las boletas por atender de la compra (hasta 100), no una página. */
  lines: SellerRequestLine[]
  groupCount: 1 | 2
  ticketPrice: number
  minSalePrice: number
  raffleActive: boolean
  fixedClient: { id: string; name: string } | null
  linkedClients: LinkedClientOption[]
  buyerName: string
  /** La base deja marcar «No encuentro el pago»: hay pago avisado y no está marcada. */
  canFlag: boolean
}

type Row = EditorLine & { line: SellerRequestLine }

/**
 * Smart Payment Editor (D-275, BR-Y71..BR-Y75): con qué se confirma una venta.
 *
 * Cada boleta por atender llega lista para ASIGNAR con $0, y el vendedor escribe
 * lo que recibió: todo de un toque, un monto global que se reparte por igual, o
 * boleta por boleta. El estado —sin pagar, abonada, pagada— se deriva; nunca se
 * elige. Devolver o dejar pendiente una boleta es la excepción, en su menú.
 *
 * NADA SE GUARDA HASTA CONFIRMAR, y entonces se guarda todo junto o nada: la
 * transacción es `seller_process_buyer_request`, la de siempre. La pantalla no
 * anticipa el resultado: enseña lo guardado cuando la base responde.
 *
 * LA CLAVE DE LA OPERACIÓN CAMBIA CON CUALQUIER CAMBIO (`operationFingerprint`):
 * un reintento idéntico repite la misma clave —y no duplica nada—; cambiar un
 * peso, una boleta o el cliente es otra operación.
 */
export function SalePaymentEditor({
  requestId,
  lines,
  groupCount,
  ticketPrice,
  minSalePrice,
  raffleActive,
  fixedClient,
  linkedClients,
  buyerName,
  canFlag,
}: Props) {
  const router = useRouter()
  const reportOperation = useReportRequestOperation()
  const hydrated = useHydrated()
  const [rows, setRows] = useState<Row[]>(() =>
    lines.map((line) => ({
      line,
      id: line.id,
      price: ticketPrice,
      amount: 0,
      action: line.canAssign && raffleActive ? 'assign' : 'keep',
    })),
  )
  const onlyLinked = linkedClients.length === 1 ? linkedClients[0]! : null
  const [clientChoice, setClientChoice] = useState<ClientChoice>(() =>
    linkedClients[0]
      ? { mode: 'linked', clientId: linkedClients[0].id, name: linkedClients[0].name }
      : { mode: 'new' },
  )
  const [choosing, setChoosing] = useState(linkedClients.length > 1)
  const [globalAmount, setGlobalAmount] = useState<number | null>(null)
  const [globalMessage, setGlobalMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(
    null,
  )
  const [method, setMethod] = useState<PaymentMethod>('transfer')
  const [paymentDate, setPaymentDate] = useState(() => todayBogota())
  const [notes, setNotes] = useState('')
  const [reviewOpen, setReviewOpen] = useState(false)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [isFlagging, startFlagging] = useTransition()
  const savingRef = useRef(false)
  const operationRef = useRef<{ fingerprint: string; id: string } | null>(null)

  const totals = useMemo(() => editorTotals(rows), [rows])
  const assignedRows = rows.filter((row) => row.action === 'assign')
  const problems = assignedRows.filter(
    (row) =>
      amountProblem(row.amount, row.price) !== null ||
      row.price < minSalePrice ||
      row.price > ticketPrice,
  )
  const needsClient = totals.assigned > 0 && !fixedClient
  const clientMissing = needsClient && clientChoice.mode === 'existing' && !clientChoice.clientId
  const clientName = fixedClient
    ? fixedClient.name
    : clientChoice.mode === 'new'
      ? buyerName
      : (clientChoice.name ?? buyerName)
  const nothingToSave = totals.assigned + totals.returned === 0
  const canDiscount = minSalePrice < ticketPrice

  function update(id: string, change: Partial<Pick<Row, 'amount' | 'action' | 'price'>>) {
    setGlobalMessage(null)
    setRows((current) =>
      current.map((row) => {
        if (row.id !== id) return row
        const next = { ...row, ...change }
        // Fuera de la venta no hay monto; y bajar el precio no deja un abono mayor.
        if (next.action !== 'assign') next.amount = 0
        return next
      }),
    )
  }

  function allPaid() {
    setGlobalMessage(null)
    setGlobalAmount(null)
    setRows((current) => markAllPaid(current))
  }

  function distribute() {
    if (globalAmount === null || globalAmount <= 0) {
      setGlobalMessage({ tone: 'error', text: E.globalEmpty })
      return
    }
    const result = distributeGlobal(rows, globalAmount)
    if (result.leftover > 0) {
      // No se trunca a escondidas: se dice el máximo y no se cambia nada.
      setGlobalMessage({ tone: 'error', text: E.globalTooMuch(totals.value) })
      return
    }
    setRows(result.lines)
    setGlobalMessage({ tone: 'ok', text: E.distributed(globalAmount, totals.assigned) })
  }

  function returnAll() {
    setGlobalMessage(null)
    setRows((current) => current.map((row) => ({ ...row, action: 'return', amount: 0 })))
    setOptionsOpen(false)
  }

  function flag() {
    startFlagging(async () => {
      const result = await flagBuyerRequest({ requestId })
      setOptionsOpen(false)
      if ('error' in result) {
        toast.error(result.error)
        return
      }
      const message = C.exceptions.flagOutcome[result.data.outcome] ?? result.data.outcome
      if (result.data.outcome === 'flagged') toast.success(message)
      else toast.message(message)
      router.refresh()
    })
  }

  function currentOperationId(): string {
    const fingerprint = operationFingerprint({
      lines: rows,
      client: fixedClient
        ? `fixed:${fixedClient.id}`
        : `${clientChoice.mode}:${'clientId' in clientChoice ? (clientChoice.clientId ?? '') : ''}`,
      method,
      date: paymentDate,
      notes,
    })
    if (operationRef.current?.fingerprint !== fingerprint) {
      operationRef.current = { fingerprint, id: crypto.randomUUID() }
    }
    return operationRef.current.id
  }

  function openReview() {
    setError(null)
    if (nothingToSave) {
      toast.error(E.nothing)
      return
    }
    setReviewOpen(true)
  }

  function save() {
    if (savingRef.current) return
    savingRef.current = true
    setError(null)
    const operationId = currentOperationId()
    startTransition(async () => {
      try {
        await saveOperation(operationId)
      } finally {
        savingRef.current = false
      }
    })
  }

  async function saveOperation(operationId: string) {
    const chosen = rows.filter((row) => row.action !== 'keep')
    let result: Awaited<ReturnType<typeof processBuyerRequest>>
    try {
      result = await processBuyerRequest({
        requestId,
        operationId,
        lines: chosen.map((row) => ({
          lineId: row.id,
          action: row.action === 'assign' ? 'assign' : 'return',
          amount: row.action === 'assign' ? row.amount : 0,
          salePrice: row.action === 'assign' && row.price !== ticketPrice ? row.price : null,
        })),
        clientMode: needsClient ? clientChoice.mode : null,
        clientId:
          needsClient && clientChoice.mode !== 'new' ? (clientChoice.clientId ?? null) : null,
        paymentDate: totals.received > 0 ? paymentDate : null,
        paymentMethod: method,
        notes: totals.received > 0 && notes.trim() ? notes.trim() : null,
      })
    } catch {
      // No se sabe si se guardó: reintentar con la MISMA clave no repite nada.
      setError(OLD.result.lost)
      return
    }
    if ('error' in result) {
      setError(result.error)
      return
    }
    if (reportOperation) {
      reportOperation({
        operationId,
        outcome: result.data.outcome,
        assignedCount: result.data.assignedCount,
        returnedCount: result.data.returnedCount,
        receivedTotal: result.data.receivedTotal,
        clientId: result.data.clientId,
        pendingCount: result.data.pendingCount,
      })
    } else {
      toast.success(
        result.data.outcome === 'already_processed'
          ? OLD.alreadySaved
          : OLD.saved(result.data.assignedCount, result.data.returnedCount),
      )
    }
    setReviewOpen(false)
    operationRef.current = null
    router.refresh()
  }

  return (
    // Hasta que la página termina de cargar, el editor no acepta nada: lo escrito
    // antes se perdería sin aviso (I-204, D-247).
    <fieldset disabled={!hydrated} className="min-w-0 space-y-5">
      {/* Customer Resolution (BR-Y74): sin elegir cuando no hay duda. */}
      <section aria-labelledby="sale-client-title" className="space-y-2">
        <h2 id="sale-client-title" className="text-base font-semibold">
          {C.client.title}
        </h2>
        {fixedClient ? (
          <p className="text-sm">
            <span className="font-medium">{fixedClient.name}</span>
            {' · '}
            <span className="text-muted-foreground">{C.client.existing}</span>
          </p>
        ) : linkedClients.length > 1 ? (
          <p className="text-muted-foreground text-sm">{C.client.severalLinked}</p>
        ) : onlyLinked && !choosing ? (
          <p className="text-sm">
            <span className="font-medium">{onlyLinked.name}</span>
            {' · '}
            <span className="text-muted-foreground">{C.client.existing}</span>
          </p>
        ) : !choosing ? (
          <p className="text-sm">
            <span className="font-medium">{buyerName}</span>
            {' · '}
            <span className="text-muted-foreground">{C.client.willBeAdded}</span>
          </p>
        ) : null}
        {!fixedClient && totals.assigned > 0 && choosing ? (
          <ClientChooser
            choice={clientChoice}
            onChange={setClientChoice}
            linkedClients={linkedClients}
          />
        ) : null}
        {!fixedClient && linkedClients.length === 0 && totals.assigned > 0 ? (
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto min-h-11 px-0 sm:min-h-0"
            onClick={() => {
              if (choosing) setClientChoice({ mode: 'new' })
              setChoosing((value) => !value)
            }}
          >
            {choosing ? C.client.changeHide : C.client.change}
          </Button>
        ) : null}
      </section>

      <section aria-labelledby="sale-payment-title" className="space-y-3">
        <div>
          <h2 id="sale-payment-title" className="text-base font-semibold">
            {E.title}
          </h2>
          <p className="text-muted-foreground text-sm">{E.hint}</p>
        </div>

        {!raffleActive ? <Notice tone="warning">{E.raffleClosed}</Notice> : null}

        {totals.assigned > 0 ? (
          <div className="bg-muted/40 space-y-3 rounded-xl border p-3">
            <Button
              type="button"
              variant="outline"
              size="touch"
              className="w-full gap-2 sm:w-auto"
              onClick={allPaid}
            >
              <CheckCheckIcon className="size-4" aria-hidden />
              {E.markAllPaid}
            </Button>
            {totals.assigned > 1 ? (
              <div className="space-y-1.5">
                <Label htmlFor="monto-global">{E.globalLabel}</Label>
                <div className="flex gap-2">
                  <MoneyInput
                    id="monto-global"
                    size="touch"
                    className="min-w-0 flex-1"
                    value={globalAmount}
                    aria-describedby="monto-global-ayuda"
                    onChange={(value) => {
                      setGlobalAmount(value)
                      setGlobalMessage(null)
                    }}
                  />
                  <Button type="button" variant="secondary" size="touch" onClick={distribute}>
                    {E.distribute}
                  </Button>
                </div>
                <p id="monto-global-ayuda" className="text-muted-foreground text-xs">
                  {E.distributeHint}
                </p>
                <p
                  role="status"
                  className={
                    globalMessage?.tone === 'error'
                      ? 'text-destructive text-sm'
                      : 'text-muted-foreground text-sm'
                  }
                >
                  {globalMessage?.text ?? ''}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        <ul className="space-y-3">
          {rows.map((row) => {
            const label = ticketLabel(row.line, groupCount)
            const status = editorPaymentStatus(row.amount, row.price)
            const problem = row.action === 'assign' ? amountProblem(row.amount, row.price) : null
            const priceProblem =
              row.action === 'assign' && (row.price < minSalePrice || row.price > ticketPrice)
            const percentage = row.price > 0 ? Math.round((row.amount / row.price) * 100) : 0
            return (
              <li key={row.id} className="bg-card space-y-3 rounded-xl border p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-lg font-semibold tabular-nums">{label}</span>
                  <div className="flex items-center gap-1">
                    {row.action === 'assign' ? <PaymentStatusBadge status={status} /> : null}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-touch" aria-label={E.optionsAria(label)}>
                          <MoreHorizontalIcon className="size-4" aria-hidden />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuRadioGroup
                          value={row.action}
                          onValueChange={(value) =>
                            update(row.id, { action: value as EditorAction })
                          }
                        >
                          <DropdownMenuRadioItem
                            value="assign"
                            disabled={!row.line.canAssign || !raffleActive}
                          >
                            {E.optionAssign}
                          </DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="keep">{E.optionKeep}</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="return">
                            {E.optionReturn}
                          </DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                {!row.line.canAssign ? (
                  <p className="text-status-warning-text text-sm">{E.unavailable}</p>
                ) : null}

                {row.action === 'keep' ? (
                  <p className="text-muted-foreground text-sm">{E.kept}</p>
                ) : row.action === 'return' ? (
                  <p className="text-muted-foreground text-sm">{E.returning}</p>
                ) : (
                  <div className="space-y-2">
                    <div className="space-y-1.5">
                      <Label htmlFor={`monto-${row.id}`}>{E.amountLabel(label)}</Label>
                      <MoneyInput
                        id={`monto-${row.id}`}
                        size="touch"
                        value={row.amount}
                        aria-invalid={problem ? true : undefined}
                        aria-describedby={`estado-${row.id}`}
                        onChange={(value) => update(row.id, { amount: value ?? 0 })}
                      />
                    </div>
                    <PaymentProgressBar
                      percentage={Math.min(100, percentage)}
                      status={status}
                      label={`${Math.min(100, percentage)} % abonado`}
                    />
                    <p
                      id={`estado-${row.id}`}
                      className={
                        problem ? 'text-destructive text-sm' : 'text-muted-foreground text-sm'
                      }
                    >
                      {problem
                        ? E.amountAbovePrice(row.price)
                        : `${formatCOP(row.amount)} de ${formatCOP(row.price)}${
                            row.amount < row.price ? ` · ${E.missing(row.price - row.amount)}` : ''
                          }`}
                    </p>
                    {canDiscount ? (
                      <details className="group">
                        <summary className="text-link flex min-h-11 cursor-pointer list-none items-center text-sm font-medium sm:min-h-0 [&::-webkit-details-marker]:hidden">
                          {E.priceLabel}
                        </summary>
                        <div className="space-y-1.5 pt-1">
                          <Label htmlFor={`precio-${row.id}`} className="sr-only">
                            {`${E.priceLabel} ${label}`}
                          </Label>
                          <MoneyInput
                            id={`precio-${row.id}`}
                            size="touch"
                            value={row.price}
                            aria-invalid={priceProblem ? true : undefined}
                            onChange={(value) => update(row.id, { price: value ?? ticketPrice })}
                          />
                          <p
                            className={
                              priceProblem
                                ? 'text-destructive text-xs'
                                : 'text-muted-foreground text-xs'
                            }
                          >
                            {OLD.priceHint(minSalePrice, ticketPrice)}
                          </p>
                        </div>
                      </details>
                    ) : null}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      {totals.received > 0 ? (
        <details className="rounded-xl border px-3">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold [&::-webkit-details-marker]:hidden">
            {`${E.paymentDetails} · ${PAYMENT_METHOD_LABELS[method]}`}
          </summary>
          <div className="space-y-3 pb-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="forma-pago">{OLD.paymentMethod}</Label>
                <Select value={method} onValueChange={(value) => setMethod(value as PaymentMethod)}>
                  <SelectTrigger id="forma-pago" size="touch" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((value) => (
                      <SelectItem key={value} value={value}>
                        {PAYMENT_METHOD_LABELS[value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fecha-abono">{OLD.paymentDate}</Label>
                <Input
                  id="fecha-abono"
                  type="date"
                  size="touch"
                  value={paymentDate}
                  max={todayBogota()}
                  onChange={(event) => setPaymentDate(event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nota-abono">{OLD.paymentNotes}</Label>
              <Textarea
                id="nota-abono"
                value={notes}
                maxLength={500}
                onChange={(event) => setNotes(event.target.value)}
              />
              <p className="text-muted-foreground text-xs">{OLD.paymentNotesHint}</p>
            </div>
          </div>
        </details>
      ) : null}

      {totals.assigned > 0 ? (
        <dl className="space-y-1 rounded-xl border p-3 text-sm" aria-live="polite">
          <div className="flex justify-between gap-2">
            <dt className="text-muted-foreground">{E.totals.value}</dt>
            <dd className="tabular-nums">{formatCOP(totals.value)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="font-semibold">{E.totals.received}</dt>
            <dd className="text-lg font-semibold tabular-nums">{formatCOP(totals.received)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted-foreground">{E.totals.balance}</dt>
            <dd className="tabular-nums">{formatCOP(Math.max(0, totals.balance))}</dd>
          </div>
        </dl>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          type="button"
          size="touch"
          className="w-full sm:w-auto"
          onClick={openReview}
          disabled={isPending || problems.length > 0}
        >
          {!hydrated
            ? FORM_PREPARING_LABEL
            : totals.assigned > 0 || totals.returned === 0
              ? E.confirm
              : E.confirmReturn}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="touch"
          className="w-full sm:w-auto"
          onClick={() => setOptionsOpen(true)}
        >
          {C.exceptions.open}
        </Button>
      </div>

      <details className="rounded-xl border text-sm">
        <summary className="text-link flex min-h-11 cursor-pointer list-none items-center px-3 font-medium [&::-webkit-details-marker]:hidden">
          {E.help.toggle}
        </summary>
        <ol className="list-decimal space-y-1 px-3 ps-8 pb-3">
          {E.help.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </details>

      {/* Opciones de la compra: lo que se hace cuando NO se puede confirmar. */}
      <Dialog open={optionsOpen} onOpenChange={(open) => !isFlagging && setOptionsOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{C.exceptions.open}</DialogTitle>
            <DialogDescription>{C.exceptions.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            {canFlag ? (
              <div className="space-y-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="touch"
                  className="w-full"
                  onClick={flag}
                  disabled={isFlagging}
                >
                  {isFlagging ? C.exceptions.notFoundPending : C.exceptions.notFound}
                </Button>
                <p className="text-muted-foreground">{C.exceptions.notFoundHint}</p>
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Button
                type="button"
                variant="outline"
                size="touch"
                className="w-full"
                onClick={returnAll}
                disabled={isFlagging}
              >
                {C.exceptions.returnAll}
              </Button>
              <p className="text-muted-foreground">{C.exceptions.returnAllHint}</p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="touch"
              onClick={() => setOptionsOpen(false)}
              disabled={isFlagging}
            >
              {C.exceptions.close}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reviewOpen} onOpenChange={(open) => !isPending && setReviewOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{C.summary.title}</DialogTitle>
            <DialogDescription>{C.summary.atomic}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            {totals.assigned > 0 ? (
              <>
                <p>
                  <span className="text-muted-foreground">{`${C.summary.client}: `}</span>
                  <span className="font-medium">
                    {needsClient && clientChoice.mode === 'new'
                      ? C.summary.clientNew(clientName)
                      : clientName}
                  </span>
                </p>
                <ul className="space-y-0.5">
                  {/* Solo los grupos que tienen boletas: «0 pagadas» no dice nada. */}
                  {totals.paid > 0 ? <li>{C.summary.paid(totals.paid)}</li> : null}
                  {totals.partial > 0 ? <li>{C.summary.partial(totals.partial)}</li> : null}
                  {totals.unpaid > 0 ? <li>{C.summary.unpaid(totals.unpaid)}</li> : null}
                </ul>
                <dl className="space-y-1 rounded-lg border p-3">
                  <div className="flex justify-between gap-2">
                    <dt className="font-semibold">{C.summary.received}</dt>
                    <dd className="font-semibold tabular-nums">{formatCOP(totals.received)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">{C.summary.balance}</dt>
                    <dd className="tabular-nums">{formatCOP(Math.max(0, totals.balance))}</dd>
                  </div>
                  {totals.received > 0 ? (
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">{OLD.summaryMethod}</dt>
                      <dd>{PAYMENT_METHOD_LABELS[method]}</dd>
                    </div>
                  ) : null}
                </dl>
                {totals.received > 0 ? (
                  <Notice tone="warning" density="compact">
                    {C.summary.check}
                  </Notice>
                ) : (
                  <Notice tone="info" density="compact">
                    {C.summary.noPayment}
                  </Notice>
                )}
              </>
            ) : null}
            {totals.returned > 0 ? <p>{C.summary.returned(totals.returned)}.</p> : null}
            {totals.kept > 0 ? (
              <p className="text-muted-foreground">{C.summary.kept(totals.kept)}.</p>
            ) : null}
            {clientMissing ? (
              <p role="alert" className="text-destructive">
                {C.client.missing}
              </p>
            ) : null}
            {error ? (
              <p role="alert" className="bg-destructive/10 text-destructive rounded-md px-3 py-2">
                {error}
              </p>
            ) : null}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="touch"
              onClick={() => setReviewOpen(false)}
              disabled={isPending}
            >
              {C.summary.back}
            </Button>
            <Button
              type="button"
              size="touch"
              onClick={save}
              disabled={isPending || problems.length > 0 || clientMissing}
            >
              {isPending ? C.summary.confirming : C.summary.confirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </fieldset>
  )
}
