'use client'

import { CheckCheckIcon, PlusIcon, SplitIcon, XIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useId, useRef, useState, useTransition, type ReactNode } from 'react'
import { toast } from 'sonner'

import { PaymentStatusBadge } from '@/components/data/StatusBadge'
import { FORM_PREPARING_LABEL, useHydrated } from '@/components/form/HydratedSubmitButton'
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
import { CustomerContext } from '@/features/clients/components/CustomerContext'
import { EDITOR_COPY } from '@/features/payments/editor/copy'
import { DistributionDialog } from '@/features/payments/editor/DistributionDialog'
import { ReviewDialog, type TicketResultRowData } from '@/features/payments/editor/ReviewDialog'
import { capOf, editorPaymentStatus } from '@/features/payments/editor/rules'
import { useLeaveGuard } from '@/features/payments/editor/leave-guard'
import { forgetOperationId, operationIdFor } from '@/features/payments/editor/operation-key'
import { TaskLayout, TaskSection } from '@/features/payments/editor/TaskLayout'
import { TaskSuccess } from '@/features/payments/editor/TaskSuccess'
import {
  TicketAllocationCard,
  type AllocationTicket,
} from '@/features/payments/editor/TicketAllocationCard'
import {
  MobileReviewBar,
  SummaryActionButton,
  SummaryDetails,
  TransactionSummary,
} from '@/features/payments/editor/TransactionSummary'
import { initialRaw, useAllocationDraft } from '@/features/payments/editor/use-allocation-draft'
import { SyncDraftNotice } from '@/features/realtime/components/SyncDraftNotice'
import { ticketCardNumbers } from '@/features/tickets/components/TicketCard'
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '@/lib/constants'
import { formatDateEs, formatTimeEs, todayBogota } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import { ticketLabel } from '@/lib/tickets'

import { createPayment, type PreviousPayment, type TicketBalanceAfter } from '../actions'
import { INSTALLMENT_COPY } from '../installment-copy'
import { paymentReturnKind } from '../return-to'
import type { PayableTicketWithRaffle } from '../queries'

const C = INSTALLMENT_COPY
const E = EDITOR_COPY
const METHODS: PaymentMethod[] = ['cash', 'transfer', 'other']

type LineData = AllocationTicket & { ticketId: string }

type Saved = {
  /** A dónde volver: el origen que había AL GUARDAR. La página recargada puede no reconocerlo ya. */
  returnTo: string
  total: number
  /** Lo registrado por boleta, en el orden en que se veía. */
  allocations: { ticketId: string; label: string; amount: number }[]
  balances: TicketBalanceAfter[]
}

type Props = {
  clientId: string
  clientName: string
  tickets: PayableTicketWithRaffle[]
  /** Las que se ven al empezar: solo la boleta de origen, o todas. */
  initialIds: readonly string[]
  originTicketId?: string
  /** A dónde volver: el origen reconstruido desde la URL (D-135). */
  returnTo: string
  /** Elegir otro cliente. */
  pickerHref: string
  /** La cabecera de la tarea —volver, título—; el éxito pinta la suya. */
  header: ReactNode
  contact?: ReactNode
  /** El abono que el comprador avisó desde su portal, si lo hay. */
  reported?: ReactNode
  /** Lo que se ve cuando el cliente ya no tiene boletas con saldo. */
  empty: ReactNode
}

/**
 * «Registrar abono» (P02.1 §12, D-277): el MISMO editor que la venta del
 * catálogo —la boleta, el campo «Recibido en este abono», «Pagar saldo»,
 * repartir, el resumen— con SU transacción: `create_payment`, la de siempre. La
 * de confirmar una venta no se usa aquí.
 *
 * - Desde una boleta, se ve SOLO esa boleta y se escribe directamente; «Agregar
 *   otras boletas» trae, de una en una, las demás del cliente con saldo (§12.1).
 * - Desde el cliente, se ven todas sus boletas con saldo (§12.2).
 * - Nunca hace falta escribir primero un monto global: el total sale de cada
 *   boleta.
 *
 * El precio de venta es de solo lectura: el tope de cada boleta es su SALDO real
 * (§12.5). La base vuelve a comprobarlo todo; la confirmación enseña el saldo que
 * ella devuelve, no uno calculado aquí.
 */
export function InstallmentTask(props: Props) {
  const router = useRouter()
  const [saved, setSaved] = useState<Saved | null>(null)
  const [round, setRound] = useState(0)

  // EL ÉXITO SOBREVIVE A LA RECARGA. Guardar revalida esta página; si el abono pagó
  // el último saldo, la página recargada ya no tiene boletas con saldo. Por eso la
  // página pinta siempre este componente, y él decide qué se ve.
  if (saved) {
    return (
      <InstallmentSuccess
        saved={saved}
        clientName={props.clientName}
        onAnother={() => {
          setSaved(null)
          setRound((value) => value + 1)
          router.refresh()
        }}
      />
    )
  }
  if (props.tickets.length === 0) {
    return (
      <div>
        {props.header}
        {props.empty}
      </div>
    )
  }
  return (
    <InstallmentEditor
      key={round}
      {...props}
      onSaved={(result) => setSaved({ ...result, returnTo: props.returnTo })}
    />
  )
}

function InstallmentEditor({
  clientId,
  clientName,
  tickets,
  initialIds,
  originTicketId,
  pickerHref,
  header,
  contact,
  reported,
  onSaved,
}: Props & { onSaved: (saved: Omit<Saved, 'returnTo'>) => void }) {
  const hydrated = useHydrated()
  const initial = new Set(initialIds)
  const draft = useAllocationDraft<LineData>(() =>
    tickets.map((ticket) => ({
      id: ticket.ticketId,
      price: ticket.salePrice,
      paid: ticket.paidAmount,
      raw: initialRaw(0),
      action: initial.has(ticket.ticketId) ? 'assign' : 'keep',
      data: {
        ticketId: ticket.ticketId,
        label: ticketLabel(ticket, ticket.numberFormat.groups.length),
        numbers: ticketCardNumbers(ticket, ticket.numberFormat),
        rafflePrice: ticket.rafflePrice,
      },
    })),
  )
  const { rows, totals, valid } = draft
  const selected = rows.filter((row) => row.action === 'assign')
  const others = rows.filter((row) => row.action !== 'assign')

  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [paymentDate, setPaymentDate] = useState(() => todayBogota())
  const [notes, setNotes] = useState('')
  const [distributing, setDistributing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  // «¿Es un nuevo abono?» (V2-P-17): `undefined` sin pregunta; `null`, sin detalles.
  const [duplicate, setDuplicate] = useState<PreviousPayment | null | undefined>(undefined)
  const [isPending, startTransition] = useTransition()
  const savingRef = useRef(false)
  const methodId = useId()
  // Lo escrito sin registrar no se pierde sin avisar (D-278).
  useLeaveGuard(draft.dirty || notes.trim() !== '')

  const raffles = [...new Set(tickets.map((ticket) => ticket.raffleName))]
  const canReview = valid && totals.received > 0 && !isPending
  const receivedText = valid ? formatCOP(totals.received) : E.summary.invalidTotal
  const afterText = valid ? formatCOP(Math.max(0, totals.balance)) : E.summary.invalidTotal

  function save(confirmNew = false) {
    // Un segundo toque mientras se guarda no hace nada (P02.1 §9).
    if (savingRef.current) return
    savingRef.current = true
    setError(null)
    const allocations = selected
      .filter((row) => row.amount > 0)
      .map((row) => ({ ticketId: row.id, amount: row.amount }))
    const total = allocations.reduce((sum, allocation) => sum + allocation.amount, 0)
    // El MISMO identificador en cada reintento de estos datos (V2-P-17, 0098).
    const operationId = operationIdFor({
      clientId,
      totalAmount: total,
      allocations,
      paymentDate,
      paymentMethod: method,
      notes,
    })
    startTransition(async () => {
      try {
        let result: Awaited<ReturnType<typeof createPayment>>
        try {
          result = await createPayment({
            operationId,
            confirmNew,
            clientId,
            totalAmount: total,
            paymentDate,
            paymentMethod: method,
            notes,
            allocations,
          })
        } catch {
          // Sin respuesta no se sabe si quedó; reintentar con la misma clave no repite nada.
          setError(C.lost)
          return
        }
        // Un abono rechazado no sale de aquí: todo lo escrito sigue en su sitio.
        if ('error' in result) {
          setError(result.error)
          return
        }
        if (result.data.status === 'duplicate') {
          setDuplicate(result.data.previous)
          return
        }
        forgetOperationId(clientId)
        setDuplicate(undefined)
        setReviewOpen(false)
        onSaved({
          total,
          allocations: allocations.map((allocation) => ({
            ...allocation,
            label: rows.find((row) => row.id === allocation.ticketId)?.data.label ?? '',
          })),
          balances: result.data.balances,
        })
      } finally {
        savingRef.current = false
      }
    })
  }

  const reviewRows: TicketResultRowData[] = selected.map((row) => {
    const after = Math.max(0, capOf(row) - row.amount)
    return {
      id: row.id,
      label: row.data.label,
      caption: E.review.priceLine(row.price),
      status: <PaymentStatusBadge status={editorPaymentStatus(row.amount, row.price, row.paid)} />,
      amount: formatCOP(row.amount),
      amountCaption: after > 0 ? C.review.missingAfter(after) : E.balance.complete,
    }
  })

  const reviewButton = (full: boolean) => (
    <SummaryActionButton
      onClick={() => setReviewOpen(true)}
      disabled={!hydrated || !canReview}
      full={full}
    >
      {hydrated ? C.summary.review : FORM_PREPARING_LABEL}
    </SummaryActionButton>
  )

  const main = (
    <TaskSection
      title={selected.length === 1 ? C.sectionOne : C.sectionMany}
      caption={C.caption}
      helpId="seller.installment.register"
      helpTopic={C.helpTopic}
    >
      {reported ? <div className="mt-3">{reported}</div> : null}
      {/* Un cambio que llega con algo escrito no lo pisa: se avisa (BR-Y96). */}
      <SyncDraftNotice
        active={draft.dirty || notes.trim() !== ''}
        entities={['payment', 'ticket']}
        kind="installment"
      />
      {selected.length > 1 ? (
        <div role="group" aria-label={E.bulk.groupAria} className="my-3.5 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-auto min-h-11 min-w-[7.875rem] flex-1 gap-[0.4375rem] px-3.5 py-2.5 font-semibold whitespace-normal md:flex-none"
            onClick={() => {
              draft.fullAll()
              setStatus(E.bulk.payAll)
            }}
          >
            <CheckCheckIcon className="size-[1.0625rem]" aria-hidden />
            {E.bulk.payAll}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-auto min-h-11 min-w-[7.875rem] flex-1 gap-[0.4375rem] px-3.5 py-2.5 font-semibold whitespace-normal md:flex-none"
            onClick={() => setDistributing(true)}
          >
            <SplitIcon className="size-[1.0625rem]" aria-hidden />
            {E.bulk.distribute}
          </Button>
        </div>
      ) : (
        <div className="h-3.5" />
      )}
      <p role="status" className="sr-only">
        {status ?? ''}
      </p>

      <div className="grid gap-3">
        {selected.map((row) => (
          <div key={row.id}>
            <TicketAllocationCard
              row={row}
              ticket={row.data}
              mode="installment"
              options={
                selected.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-muted-foreground size-11 p-0"
                    aria-label={C.removeAria(row.data.label)}
                    title={C.remove}
                    onClick={() => draft.setAction(row.id, 'keep')}
                  >
                    <XIcon className="size-5" aria-hidden />
                  </Button>
                ) : undefined
              }
              onRawChange={(raw) => draft.setRaw(row.id, raw)}
              onTidy={() => draft.tidy(row.id)}
              onFull={() => draft.full(row.id)}
              disabled={!hydrated}
            />
            {row.id === originTicketId && selected.length > 1 ? (
              <p className="text-muted-foreground mt-1 text-xs">{C.originNote}</p>
            ) : null}
          </div>
        ))}
      </div>

      {others.length > 0 ? (
        <div className="my-3.5">
          <Button
            type="button"
            variant="outline"
            className="h-11 gap-[0.4375rem] px-3.5 font-semibold"
            onClick={() => setAdding(true)}
          >
            <PlusIcon className="size-[1.0625rem]" aria-hidden />
            {C.addOthers}
          </Button>
        </div>
      ) : null}
    </TaskSection>
  )

  const aside = (
    <TransactionSummary
      title={C.summary.title}
      lines={[
        { label: E.summary.tickets(totals.assigned), value: formatCOP(totals.value) },
        { label: C.summary.before, value: formatCOP(totals.due) },
      ]}
      primaryLabel={C.summary.received}
      primaryValue={receivedText}
      primaryAria={valid ? undefined : E.summary.invalidTotalAria}
      secondaryLabel={C.summary.after}
      secondaryValue={afterText}
      fields={
        <>
          <div className="space-y-1.5">
            <Label htmlFor={methodId} className="text-xs font-semibold">
              {E.summary.method}
            </Label>
            <Select value={method} onValueChange={(value) => setMethod(value as PaymentMethod)}>
              <SelectTrigger id={methodId} size="touch" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {METHODS.map((value) => (
                  <SelectItem key={value} value={value}>
                    {PAYMENT_METHOD_LABELS[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <SummaryDetails
            summary={
              notes.trim() || paymentDate !== todayBogota()
                ? E.summary.dateAndNoteEdited
                : E.summary.dateAndNote
            }
          >
            <div className="space-y-1.5">
              <Label htmlFor="fecha-abono" className="text-xs font-semibold">
                {E.summary.date}
              </Label>
              <Input
                id="fecha-abono"
                type="date"
                size="touch"
                value={paymentDate}
                max={todayBogota()}
                onChange={(event) => setPaymentDate(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nota-abono" className="text-xs font-semibold">
                {E.summary.note}
              </Label>
              <Textarea
                id="nota-abono"
                rows={2}
                maxLength={500}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </div>
          </SummaryDetails>
        </>
      }
      notice={
        valid && totals.received === 0 ? (
          <p className="text-muted-foreground text-[0.8125rem]">{C.summary.empty}</p>
        ) : null
      }
      action={reviewButton(true)}
    />
  )

  return (
    <div className="group/task">
      {header}
      <CustomerContext
        name={clientName}
        caption={C.customerCaption(raffles)}
        contact={contact}
        contactLabel={C.contactLabel(clientName)}
        extra={
          <Button asChild variant="link" className="h-auto min-h-11 px-0">
            <Link href={pickerHref}>{C.change}</Link>
          </Button>
        }
      />

      <fieldset disabled={!hydrated} className="min-w-0">
        <TaskLayout main={main} aside={aside} />
      </fieldset>

      <MobileReviewBar
        label={E.mobileBar.total}
        value={receivedText}
        action={reviewButton(false)}
      />

      <DistributionDialog
        open={distributing}
        onOpenChange={setDistributing}
        mode="installment"
        targets={selected.map((row) => ({
          id: row.id,
          label: row.data.label,
          price: row.price,
          paid: row.paid,
          amount: row.amount,
          action: row.action,
        }))}
        onApply={(amounts, total) => {
          draft.apply(amounts)
          setDistributing(false)
          setStatus(E.distribution.applied(total, amounts.size))
          toast.success(E.distribution.applied(total, amounts.size))
        }}
      />

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="flex max-h-[calc(100dvh-1.25rem)] flex-col rounded-(--ui-task-dialog-radius) p-4 sm:max-w-[31.25rem] sm:p-[1.375rem]">
          <DialogHeader className="gap-1.5 pe-8 text-left">
            <DialogTitle className="text-[1.375rem] leading-tight font-bold">
              {C.addTitle}
            </DialogTitle>
            <DialogDescription className="text-[0.8125rem]">{C.addDescription}</DialogDescription>
          </DialogHeader>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {others.map((row) => (
              <li
                key={row.id}
                className="flex items-center gap-2.5 border-b py-[0.6875rem] last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold tabular-nums">{row.data.label}</p>
                  <p className="text-muted-foreground text-xs">
                    {C.addLine(row.price, capOf(row))}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 gap-1.5 text-xs font-semibold"
                  aria-label={C.addOneAria(row.data.label)}
                  onClick={() => {
                    draft.setAction(row.id, 'assign')
                    setStatus(C.added(row.data.label))
                    if (others.length === 1) setAdding(false)
                  }}
                >
                  <PlusIcon className="size-4" aria-hidden />
                  {C.addOne}
                </Button>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button type="button" className="h-11" onClick={() => setAdding(false)}>
              {C.addDone}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ReviewDialog
        open={reviewOpen}
        onOpenChange={(open) => {
          setReviewOpen(open)
          if (!open) setDuplicate(undefined)
        }}
        title={C.review.title}
        subtitle={C.review.subtitle(clientName, selected.filter((row) => row.amount > 0).length)}
        counts={E.review.counts({
          paid: totals.paid,
          partial: totals.partial,
          unpaid: totals.unpaid,
        })}
        groups={[{ rows: reviewRows }]}
        totals={[
          { label: C.review.value, value: formatCOP(totals.due) },
          { label: C.review.received, value: formatCOP(totals.received), emphasis: true },
          { label: C.review.balance, value: formatCOP(Math.max(0, totals.balance)) },
          { label: E.review.method, value: PAYMENT_METHOD_LABELS[method] },
          { label: E.review.date, value: formatDateEs(paymentDate) },
        ]}
        notice={{ tone: 'warning', text: E.review.check(totals.received) }}
        error={error}
        confirmLabel={C.review.confirm}
        onConfirm={() => save()}
        pending={isPending}
        confirmDisabled={!canReview}
        question={
          duplicate === undefined
            ? null
            : {
                title: C.duplicate.title,
                body: <DuplicateBody previous={duplicate} clientName={clientName} />,
                secondary: (
                  <Button
                    asChild
                    variant="outline"
                    className="h-auto min-h-11 min-w-fit flex-1 whitespace-normal sm:flex-none"
                  >
                    <Link href={`/seller/clients/${clientId}`}>{C.duplicate.view}</Link>
                  </Button>
                ),
                confirmLabel: C.duplicate.confirm,
                onConfirm: () => save(true),
              }
        }
      />
    </div>
  )
}

/** Lo que se sabe del abono anterior: valor, boletas, fecha y hora (V2-P-17). */
function DuplicateBody({
  previous,
  clientName,
}: {
  previous: PreviousPayment | null
  clientName: string
}) {
  if (!previous) return <p>{C.duplicate.unknown}</p>
  return (
    <>
      <p>{C.duplicate.lead(previous.totalAmount, clientName)}</p>
      <ul className="text-muted-foreground mt-1 text-xs">
        {previous.tickets.map((ticket) => (
          <li key={ticket.ticketId} className="tabular-nums">
            {C.duplicate.ticketLine(ticket.label, ticket.amount)}
          </li>
        ))}
        <li>
          {C.duplicate.when(formatDateEs(previous.createdAt), formatTimeEs(previous.createdAt))}
        </li>
      </ul>
      <p className="mt-1.5 font-medium">{C.duplicate.hint}</p>
    </>
  )
}

function InstallmentSuccess({
  saved,
  clientName,
  onAnother,
}: {
  saved: Saved
  clientName: string
  onAnother: () => void
}) {
  const returnTo = saved.returnTo
  const byId = new Map(saved.balances.map((balance) => [balance.ticketId, balance]))
  const complete = saved.allocations.every((allocation) => byId.has(allocation.ticketId))
  const pendingAfter = saved.allocations.reduce(
    (sum, allocation) => sum + (byId.get(allocation.ticketId)?.pendingAmount ?? 0),
    0,
  )
  const rows: TicketResultRowData[] = saved.allocations.map((allocation) => {
    const balance = byId.get(allocation.ticketId)
    return {
      id: allocation.ticketId,
      label: allocation.label,
      caption: balance ? E.review.priceLine(balance.salePrice) : '',
      status: balance ? (
        <PaymentStatusBadge
          status={editorPaymentStatus(0, balance.salePrice, balance.paidAmount)}
        />
      ) : null,
      amount: formatCOP(allocation.amount),
      amountCaption: balance
        ? balance.pendingAmount > 0
          ? C.success.pendingAfter(balance.pendingAmount)
          : C.success.paidOff
        : '',
    }
  })
  return (
    <div>
      <TaskSuccess
        title={C.success.title}
        lead={C.success.lead(clientName)}
        note={complete ? null : C.success.noBalances}
        metrics={[
          { label: C.success.registered, value: formatCOP(saved.total), emphasis: true },
          ...(complete ? [{ label: C.success.balance, value: formatCOP(pendingAfter) }] : []),
        ]}
        listTitle={C.success.listTitle}
        rows={rows}
        primary={
          <Button asChild className="h-auto min-h-11 w-full whitespace-normal">
            <Link href={returnTo} replace>
              {C.backTo[paymentReturnKind(returnTo)]}
            </Link>
          </Button>
        }
        secondary={
          <Button
            type="button"
            variant="outline"
            className="h-auto min-h-11 w-full whitespace-normal"
            onClick={onAnother}
          >
            {C.success.another}
          </Button>
        }
      />
    </div>
  )
}
