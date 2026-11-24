'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useMemo, useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'

import { StatusBadge } from '@/components/data/StatusBadge'
import { Notice } from '@/components/feedback/Notice'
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
import { searchClientOptions } from '@/features/clients/actions'
import { ClientOptionsPicker } from '@/features/clients/components/ClientOptionsPicker'
import type { ClientOption } from '@/features/clients/queries'
import { useRemoteSearch } from '@/features/search/use-remote-search'
import {
  BUYER_LINE_STATUS_TONES,
  PAYMENT_METHOD_LABELS,
  SELLER_LINE_STATUS_LABELS,
  type PaymentMethod,
} from '@/lib/constants'
import { todayBogota } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { SEARCH_MIN_CHARS } from '@/lib/search'
import { ticketLabel } from '@/lib/tickets'
import { cn } from '@/lib/utils'

import { processBuyerRequest } from '../actions'
import { SELLER_REQUEST_COPY } from '../copy'
import type { LinkedClientOption, SellerRequestLine } from '../queries'
import { useReportRequestOperation } from './RequestShareCoordinator'

const C = SELLER_REQUEST_COPY

type Decision = { action: 'keep' | 'assign' | 'return'; amount: number; salePrice: number }

type ClientChoice =
  | { mode: 'linked'; clientId: string; name: string }
  | { mode: 'new' }
  | { mode: 'existing'; clientId: string | null; name: string | null }

/**
 * Atender las boletas de UNA pagina de una solicitud (BR-Y20..BR-Y24).
 *
 * Por boleta se elige: dejarla pendiente, asignarla —sin abono, con un abono o
 * con el pago completo, y con su precio si se rebaja (BR-P)— o devolverla al
 * catalogo. Antes de guardar se ve el resumen: cuantas se asignan, cuanto dinero
 * se recibio y a que cliente. Guardar es UNA operacion atomica con un
 * identificador propio: si la respuesta se pierde, reintentar no vende ni cobra
 * dos veces (`processBuyerRequest`).
 *
 * Lo guardado se le cuenta a la página (`RequestShareCoordinator`, D-269): el
 * resultado y la boleta promocional para compartir viven fuera de este
 * formulario, que se desmonta al atender la última boleta.
 */
export function RequestLinesProcessor({
  requestId,
  lines,
  groupCount,
  ticketPrice,
  minSalePrice,
  raffleActive,
  fixedClient,
  linkedClients,
  buyerName,
}: {
  requestId: string
  lines: SellerRequestLine[]
  groupCount: 1 | 2
  ticketPrice: number
  minSalePrice: number
  raffleActive: boolean
  /** El cliente que ya tiene la solicitud: no se elige otro. */
  fixedClient: { id: string; name: string } | null
  linkedClients: LinkedClientOption[]
  buyerName: string
}) {
  const router = useRouter()
  const reportOperation = useReportRequestOperation()
  const [decisions, setDecisions] = useState<Record<string, Decision>>({})
  const [clientChoice, setClientChoice] = useState<ClientChoice>(() =>
    linkedClients[0]
      ? { mode: 'linked', clientId: linkedClients[0].id, name: linkedClients[0].name }
      : { mode: 'new' },
  )
  const [method, setMethod] = useState<PaymentMethod>('transfer')
  const [paymentDate, setPaymentDate] = useState(() => todayBogota())
  const [notes, setNotes] = useState('')
  const [reviewOpen, setReviewOpen] = useState(false)
  const [operationId, setOperationId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const savingRef = useRef(false)

  const pendingLines = lines.filter(
    (line) => line.status === 'reserved' || line.status === 'expired',
  )

  function decide(lineId: string, change: Partial<Decision>) {
    // Cambiar algo invalida la operacion preparada: el resumen tiene que volver a verse.
    setOperationId(null)
    setDecisions((current) => {
      const previous = current[lineId] ?? { action: 'keep', amount: 0, salePrice: ticketPrice }
      return { ...current, [lineId]: { ...previous, ...change } }
    })
  }

  function bulk(action: Decision['action'], full = false) {
    setOperationId(null)
    setDecisions((current) => {
      const next = { ...current }
      for (const line of pendingLines) {
        if (action === 'assign' && !line.canAssign) continue
        const previous = current[line.id] ?? { action: 'keep', amount: 0, salePrice: ticketPrice }
        next[line.id] = {
          ...previous,
          action,
          amount: action === 'assign' ? (full ? previous.salePrice : 0) : 0,
        }
      }
      return next
    })
  }

  const chosen = useMemo(
    () =>
      pendingLines
        .map((line) => ({ line, decision: decisions[line.id] }))
        .filter((item): item is { line: SellerRequestLine; decision: Decision } =>
          Boolean(item.decision && item.decision.action !== 'keep'),
        ),
    [pendingLines, decisions],
  )
  const assigned = chosen.filter((item) => item.decision.action === 'assign')
  const returned = chosen.filter((item) => item.decision.action === 'return')
  const received = assigned.reduce((sum, item) => sum + item.decision.amount, 0)
  const needsClient = assigned.length > 0 && !fixedClient
  const clientName = fixedClient
    ? fixedClient.name
    : clientChoice.mode === 'new'
      ? buyerName
      : clientChoice.name

  const problems = assigned
    .map(({ line, decision }) => {
      if (decision.salePrice < minSalePrice || decision.salePrice > ticketPrice) {
        return `${ticketLabel(line, groupCount)}: ${C.priceHint(minSalePrice, ticketPrice)}`
      }
      if (decision.amount > decision.salePrice) {
        return `${ticketLabel(line, groupCount)}: el valor recibido supera su precio (${formatCOP(decision.salePrice)}).`
      }
      return null
    })
    .filter(Boolean) as string[]

  const clientMissing = needsClient && clientChoice.mode === 'existing' && !clientChoice.clientId

  function openReview() {
    setError(null)
    if (chosen.length === 0) {
      toast.error(C.nothingChosen)
      return
    }
    if (!operationId) setOperationId(crypto.randomUUID())
    setReviewOpen(true)
  }

  function save() {
    // Un doble clic llega antes de que el botón se desactive: el segundo no sale.
    if (!operationId || savingRef.current) return
    savingRef.current = true
    // Un reintento no deja a la vista el aviso del intento anterior.
    setError(null)
    const savingId = operationId
    startTransition(async () => {
      try {
        await saveOperation(savingId)
      } finally {
        savingRef.current = false
      }
    })
  }

  async function saveOperation(savingId: string) {
    let result: Awaited<ReturnType<typeof processBuyerRequest>>
    try {
      result = await processBuyerRequest({
        requestId,
        operationId: savingId,
        lines: chosen.map(({ line, decision }) => ({
          lineId: line.id,
          action: decision.action,
          amount: decision.action === 'assign' ? decision.amount : 0,
          salePrice:
            decision.action === 'assign' && decision.salePrice !== ticketPrice
              ? decision.salePrice
              : null,
        })),
        clientMode: needsClient ? clientChoice.mode : null,
        clientId:
          needsClient && clientChoice.mode !== 'new' ? (clientChoice.clientId ?? null) : null,
        paymentDate: received > 0 ? paymentDate : null,
        paymentMethod: method,
        notes: received > 0 && notes.trim() ? notes.trim() : null,
      })
    } catch {
      // La respuesta no llegó: puede que se haya guardado. El identificador se
      // queda, y volver a confirmar devuelve lo guardado sin repetirlo.
      setError(C.result.lost)
      return
    }
    if ('error' in result) {
      // El mismo identificador se queda: reintentar manda la MISMA operacion.
      setError(result.error)
      return
    }
    if (reportOperation) {
      reportOperation({
        operationId: savingId,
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
          ? C.alreadySaved
          : C.saved(result.data.assignedCount, result.data.returnedCount),
      )
    }
    setReviewOpen(false)
    setOperationId(null)
    setDecisions({})
    router.refresh()
  }

  return (
    <div className="space-y-4">
      {!fixedClient && pendingLines.some((line) => line.canAssign) ? (
        <ClientChooser
          choice={clientChoice}
          onChange={(choice) => {
            setOperationId(null)
            setClientChoice(choice)
          }}
          linkedClients={linkedClients}
        />
      ) : null}

      {pendingLines.length > 1 ? (
        <div className="space-y-2">
          <p className="text-muted-foreground text-xs">{C.bulkTitle}</p>
          <div className="flex flex-wrap gap-2">
            {raffleActive ? (
              <>
                <Button type="button" variant="outline" size="sm" onClick={() => bulk('assign')}>
                  {C.bulkAssignUnpaid}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => bulk('assign', true)}
                >
                  {C.bulkAssignPaid}
                </Button>
              </>
            ) : null}
            <Button type="button" variant="outline" size="sm" onClick={() => bulk('return')}>
              {C.bulkReturn}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => bulk('keep')}>
              {C.bulkClear}
            </Button>
          </div>
        </div>
      ) : null}

      <ul className="space-y-3">
        {lines.map((line) => {
          const label = ticketLabel(line, groupCount)
          const decision = decisions[line.id] ?? {
            action: 'keep' as const,
            amount: 0,
            salePrice: ticketPrice,
          }
          const open = line.status === 'reserved' || line.status === 'expired'
          return (
            <li key={line.id} className="bg-card space-y-3 rounded-xl border p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-lg font-semibold tabular-nums">{label}</span>
                <StatusBadge tone={BUYER_LINE_STATUS_TONES[line.status]}>
                  {SELLER_LINE_STATUS_LABELS[line.status]}
                </StatusBadge>
              </div>

              {line.status === 'assigned' ? (
                <p className="text-muted-foreground text-sm">
                  {C.assigned(line.receivedAmount ?? 0)}
                </p>
              ) : line.status === 'returned' ? (
                <p className="text-muted-foreground text-sm">{C.returned}</p>
              ) : null}

              {open ? (
                <>
                  {!line.canAssign ? (
                    <p className="text-status-warning-text text-sm">{C.unavailable}</p>
                  ) : null}
                  <div
                    role="radiogroup"
                    aria-label={C.decisionLabel(label)}
                    className="flex flex-wrap gap-2"
                  >
                    {(['keep', 'assign', 'return'] as const).map((action) => {
                      const disabled = action === 'assign' && (!line.canAssign || !raffleActive)
                      const selected = decision.action === action
                      return (
                        <button
                          key={action}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          disabled={disabled}
                          onClick={() => decide(line.id, { action })}
                          className={cn(
                            'min-h-11 rounded-full border px-3 text-sm transition-colors disabled:opacity-40 sm:min-h-9',
                            selected
                              ? 'border-primary bg-primary/10 font-semibold'
                              : 'hover:bg-muted text-muted-foreground',
                          )}
                        >
                          {C.decision[action]}
                        </button>
                      )
                    })}
                  </div>

                  {decision.action === 'assign' ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor={`monto-${line.id}`}>{C.amountLabel}</Label>
                        <MoneyInput
                          id={`monto-${line.id}`}
                          size="touch"
                          value={decision.amount}
                          onChange={(value) => decide(line.id, { amount: value ?? 0 })}
                        />
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => decide(line.id, { amount: 0 })}
                          >
                            {C.amountNone}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => decide(line.id, { amount: decision.salePrice })}
                          >
                            {C.amountFull}
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`precio-${line.id}`}>{C.priceLabel}</Label>
                        <MoneyInput
                          id={`precio-${line.id}`}
                          size="touch"
                          value={decision.salePrice}
                          onChange={(value) => decide(line.id, { salePrice: value ?? ticketPrice })}
                        />
                        <p className="text-muted-foreground text-xs">
                          {C.priceHint(minSalePrice, ticketPrice)}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </>
              ) : null}
            </li>
          )
        })}
      </ul>

      {received > 0 ? (
        <fieldset className="space-y-3 rounded-xl border p-3">
          <legend className="px-1 text-sm font-semibold">{C.paymentTitle}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="forma-pago">{C.paymentMethod}</Label>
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
              <Label htmlFor="fecha-abono">{C.paymentDate}</Label>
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
            <Label htmlFor="nota-abono">{C.paymentNotes}</Label>
            <Textarea
              id="nota-abono"
              value={notes}
              maxLength={500}
              onChange={(event) => setNotes(event.target.value)}
            />
            <p className="text-muted-foreground text-xs">{C.paymentNotesHint}</p>
          </div>
        </fieldset>
      ) : null}

      {pendingLines.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" size="touch" onClick={openReview} disabled={isPending}>
            {C.review}
          </Button>
          <p className="text-muted-foreground text-sm" aria-live="polite">
            {chosen.length > 0
              ? `${C.summaryAssigned(assigned.length)} · ${formatCOP(received)}`
              : ''}
          </p>
        </div>
      ) : null}

      <Dialog open={reviewOpen} onOpenChange={(open) => !isPending && setReviewOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{C.summaryTitle}</DialogTitle>
            <DialogDescription>{C.summaryAtomic}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            {assigned.length > 0 ? (
              <div className="space-y-1">
                <p className="font-semibold">{C.summaryAssigned(assigned.length)}</p>
                <p className="text-muted-foreground">
                  {/* Solo los grupos que tienen boletas: «0 pagadas» no dice nada. */}
                  {[
                    [
                      assigned.filter((a) => a.decision.amount === 0).length,
                      C.summaryUnpaid,
                    ] as const,
                    [
                      assigned.filter(
                        (a) => a.decision.amount > 0 && a.decision.amount < a.decision.salePrice,
                      ).length,
                      C.summaryPartial,
                    ] as const,
                    [
                      assigned.filter((a) => a.decision.amount === a.decision.salePrice).length,
                      C.summaryPaid,
                    ] as const,
                  ]
                    .filter(([count]) => count > 0)
                    .map(([count, text]) => text(count))
                    .join(' · ')}
                </p>
                <ul className="max-h-40 space-y-0.5 overflow-y-auto font-mono text-xs">
                  {assigned.map(({ line, decision }) => (
                    <li key={line.id}>
                      {C.summaryLine(
                        ticketLabel(line, groupCount),
                        decision.salePrice,
                        decision.amount,
                      )}
                    </li>
                  ))}
                </ul>
                <p>
                  <span className="text-muted-foreground">{`${C.summaryClient}: `}</span>
                  {clientName ?? '—'}
                </p>
              </div>
            ) : null}
            {returned.length > 0 ? (
              <p>
                <span className="font-semibold">{C.summaryReturned(returned.length)}</span>
                <span className="text-muted-foreground block font-mono text-xs">
                  {returned.map(({ line }) => ticketLabel(line, groupCount)).join(', ')}
                </span>
              </p>
            ) : null}
            <p className="text-base">
              <span className="text-muted-foreground">{`${C.summaryReceived}: `}</span>
              <strong className="tabular-nums">{formatCOP(received)}</strong>
              {received > 0 ? (
                <span className="text-muted-foreground">{` · ${PAYMENT_METHOD_LABELS[method]}`}</span>
              ) : null}
            </p>
            {received > 0 ? (
              <Notice tone="warning" density="compact">
                {C.summaryCheck}
              </Notice>
            ) : null}
            {problems.length > 0 ? (
              <ul className="text-destructive list-disc ps-5" role="alert">
                {problems.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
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
              {C.back}
            </Button>
            <Button
              type="button"
              size="touch"
              onClick={save}
              disabled={isPending || problems.length > 0 || clientMissing}
            >
              {isPending ? C.confirming : C.confirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ClientChooser({
  choice,
  onChange,
  linkedClients,
}: {
  choice: ClientChoice
  onChange: (choice: ClientChoice) => void
  linkedClients: LinkedClientOption[]
}) {
  const searchClients = useCallback(async (term: string) => {
    const result = await searchClientOptions(term)
    if ('error' in result) throw new Error(result.error)
    return result.data
  }, [])
  const search = useRemoteSearch<ClientOption>({
    search: searchClients,
    initialResults: [],
    minChars: SEARCH_MIN_CHARS.people,
  })

  return (
    <fieldset className="space-y-3 rounded-xl border p-3">
      <legend className="px-1 text-sm font-semibold">{C.clientQuestion}</legend>
      <div role="radiogroup" className="space-y-2">
        {linkedClients.map((client) => (
          <ChoiceRow
            key={client.id}
            checked={choice.mode === 'linked' && choice.clientId === client.id}
            onSelect={() => onChange({ mode: 'linked', clientId: client.id, name: client.name })}
            label={C.clientLinked(client.name)}
          />
        ))}
        <ChoiceRow
          checked={choice.mode === 'new'}
          onSelect={() => onChange({ mode: 'new' })}
          label={C.clientNew}
          hint={C.clientNewHint}
        />
        <ChoiceRow
          checked={choice.mode === 'existing'}
          onSelect={() => onChange({ mode: 'existing', clientId: null, name: null })}
          label={C.clientExisting}
          hint={C.clientExistingHint}
        />
      </div>
      {choice.mode === 'existing' ? (
        <ClientOptionsPicker
          inputId="buscar-cliente-solicitud"
          search={search}
          selectedId={choice.clientId}
          onSelect={(clientId) => {
            const client = search.results.find((option) => option.id === clientId)
            onChange({ mode: 'existing', clientId, name: client?.name ?? null })
          }}
          emptyMessage={C.clientSearchEmpty}
        />
      ) : null}
    </fieldset>
  )
}

function ChoiceRow({
  checked,
  onSelect,
  label,
  hint,
}: {
  checked: boolean
  onSelect: () => void
  label: string
  hint?: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        'flex min-h-11 w-full flex-col items-start rounded-lg border px-3 py-2 text-left text-sm transition-colors',
        checked ? 'border-primary bg-primary/10' : 'hover:bg-muted',
      )}
    >
      <span className={cn(checked && 'font-semibold')}>{label}</span>
      {hint ? <span className="text-muted-foreground text-xs">{hint}</span> : null}
    </button>
  )
}
