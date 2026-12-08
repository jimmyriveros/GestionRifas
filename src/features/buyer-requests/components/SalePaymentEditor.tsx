'use client'

import { CheckCheckIcon, MoreHorizontalIcon, SplitIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useId, useRef, useState, useTransition, type ReactNode } from 'react'
import { toast } from 'sonner'

import { PaymentStatusBadge, StatusBadge } from '@/components/data/StatusBadge'
import { Notice } from '@/components/feedback/Notice'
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
import { useHelpViewer } from '@/features/help/components/HelpProvider'
import { HelpTip } from '@/features/help/components/HelpTip'
import { AmountField } from '@/features/payments/editor/AmountField'
import { EDITOR_COPY } from '@/features/payments/editor/copy'
import { DistributionDialog } from '@/features/payments/editor/DistributionDialog'
import { ReviewDialog, type TicketResultRowData } from '@/features/payments/editor/ReviewDialog'
import {
  editorPaymentStatus,
  operationFingerprint,
  parseAmountInput,
} from '@/features/payments/editor/rules'
import { TaskLayout, TaskSection } from '@/features/payments/editor/TaskLayout'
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
import { TicketOptionsMenu } from '@/features/payments/editor/TicketOptionsMenu'
import { useLeaveGuard } from '@/features/payments/editor/leave-guard'
import { initialRaw, useAllocationDraft } from '@/features/payments/editor/use-allocation-draft'
import { SyncDraftNotice } from '@/features/realtime/components/SyncDraftNotice'
import { ticketCardNumbers } from '@/features/tickets/components/TicketCard'
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '@/lib/constants'
import { formatDateEs, todayBogota } from '@/lib/dates'
import { formatCOP } from '@/lib/money'
import type { RaffleNumberFormat } from '@/lib/ticket-number-format'
import { ticketLabel } from '@/lib/tickets'

import { flagBuyerRequest, processBuyerRequest } from '../actions'
import { SELLER_REQUEST_COPY } from '../copy'
import type { LinkedClientOption, SellerRequestLine } from '../queries'
import { RESOLVE_COPY, SELLER_SALES_COPY } from '../sales-copy'
import { ClientChooser, type ClientChoice } from './ClientChooser'
import { ResolveWithoutSaleDialog, type ResolveTarget } from './ResolveWithoutSaleDialog'
import { useReportRequestOperation } from './RequestShareCoordinator'

const C = SELLER_SALES_COPY
const E = EDITOR_COPY
const OLD = SELLER_REQUEST_COPY

type LineData = AllocationTicket & { canAssign: boolean }

type Props = {
  requestId: string
  /** TODAS las boletas por atender de la compra (hasta 100), no una página. */
  lines: SellerRequestLine[]
  numberFormat: RaffleNumberFormat
  ticketPrice: number
  minSalePrice: number
  raffleActive: boolean
  raffleName: string
  fixedClient: { id: string; name: string } | null
  linkedClients: LinkedClientOption[]
  buyerName: string
  /** La base deja marcar «No encuentro el pago»: hay pago avisado y no está marcada. */
  canFlag: boolean
  /** La cabecera de la tarea: volver, título y etapa. La pinta el servidor. */
  header: ReactNode
  /** El aviso de la etapa (pago avisado, plazo vencido…), bajo el cliente. */
  notice?: ReactNode
  /** El contacto de quien compra, que se abre desde el cliente. */
  contact: ReactNode
  /** Lo secundario del resumen: referencia, fecha de la compra, reserva. */
  footer: ReactNode
  /** Avisos que van sobre las boletas: más de 100 por atender, ya resueltas antes. */
  linesNotice?: ReactNode
  /** La compra tiene un pago avisado sin verificar: el menú lo recuerda antes de devolver. */
  paymentDeclared?: boolean
  /** La compra ya tiene «No encuentro el pago» (V2-P-18). */
  flagged?: boolean
  /** Las boletas que esperan la devolución de su dinero (V2-P-18, E). */
  refundPendingLineIds?: readonly string[]
  /** «3 boletas · Compra del …»: la fecha de creación, a la vista (Escenario 12, D-279). */
  purchaseLine?: string
  /** El panel temporal de la compra, junto al cliente (Escenario 12, D-279). */
  timePanel?: ReactNode
}

/**
 * «Confirmar venta» (P02.1 §6–§9, D-277, sobre D-275): el vendedor escribe lo que
 * recibió por cada boleta de la compra y la confirma.
 *
 * LOS MONTOS DE CADA BOLETA SON LA ÚNICA FUENTE. «Marcar todas como pagadas» y
 * «Repartir un pago» solo escriben en ellos; el total se deriva, y lo que se
 * repartió no queda como obligación (§8). El estado de cada boleta es una
 * proyección; nada se guarda hasta «Confirmar venta» en la revisión.
 *
 * SE GUARDA TODO JUNTO O NADA: `seller_process_buyer_request`, la transacción de
 * siempre, sin cambios de contrato. La clave de la operación cambia con
 * CUALQUIER cambio (`operationFingerprint`): un reintento idéntico no duplica
 * nada. Ante un error, todo lo escrito sigue aquí.
 */
export function SalePaymentEditor({
  requestId,
  lines,
  numberFormat,
  ticketPrice,
  minSalePrice,
  raffleActive,
  raffleName,
  fixedClient,
  linkedClients,
  buyerName,
  canFlag,
  header,
  notice,
  contact,
  footer,
  linesNotice,
  paymentDeclared = false,
  flagged = false,
  refundPendingLineIds = [],
  purchaseLine,
  timePanel,
}: Props) {
  const router = useRouter()
  const [resolving, setResolving] = useState<ResolveTarget | null>(null)
  const refundPending = new Set(refundPendingLineIds)
  const reportOperation = useReportRequestOperation()
  const hydrated = useHydrated()
  const groupCount = numberFormat.groups.length
  const draft = useAllocationDraft<LineData>(() =>
    lines.map((line) => ({
      id: line.id,
      price: ticketPrice,
      paid: 0,
      raw: initialRaw(0),
      action: line.canAssign && raffleActive ? 'assign' : 'keep',
      data: {
        label: ticketLabel(line, groupCount),
        numbers: ticketCardNumbers(line, numberFormat),
        rafflePrice: ticketPrice,
        canAssign: line.canAssign,
      },
    })),
  )
  const { rows, totals, valid } = draft

  const [clientChoice, setClientChoice] = useState<ClientChoice>(() =>
    linkedClients[0]
      ? { mode: 'linked', clientId: linkedClients[0].id, name: linkedClients[0].name }
      : { mode: 'new' },
  )
  const [choosing, setChoosing] = useState(linkedClients.length > 1)
  const [method, setMethod] = useState<PaymentMethod>('transfer')
  const [paymentDate, setPaymentDate] = useState(() => todayBogota())
  const [notes, setNotes] = useState('')
  const [priceEdit, setPriceEdit] = useState<{ id: string; raw: string } | null>(null)
  const [distributing, setDistributing] = useState(false)
  // Solo para el tip de «Repartir un pago»: si ya usó una acción para todas, no
  // hace falta sugerírsela. Vive en esta pantalla; no se guarda ni se envía.
  const [usedBulk, setUsedBulk] = useState(false)
  const helpViewer = useHelpViewer()
  const [reviewOpen, setReviewOpen] = useState(false)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Lo escrito sin confirmar no se pierde sin avisar (D-278).
  useLeaveGuard(draft.dirty || notes.trim() !== '')
  const [isPending, startTransition] = useTransition()
  const [isFlagging, startFlagging] = useTransition()
  const savingRef = useRef(false)
  const operationRef = useRef<{ fingerprint: string; id: string } | null>(null)
  const methodId = useId()

  const assignedRows = rows.filter((row) => row.action === 'assign')
  const priceProblems = assignedRows.filter(
    (row) => row.price < minSalePrice || row.price > ticketPrice,
  )
  const needsClient = totals.assigned > 0 && !fixedClient
  const isNewClient = needsClient && clientChoice.mode === 'new'
  const clientMissing = needsClient && clientChoice.mode === 'existing' && !clientChoice.clientId
  const clientName = fixedClient
    ? fixedClient.name
    : clientChoice.mode === 'new'
      ? buyerName
      : (clientChoice.name ?? buyerName)
  const nothingToSave = totals.assigned + totals.returned === 0
  const canDiscount = minSalePrice < ticketPrice
  const canReview = valid && priceProblems.length === 0 && !nothingToSave && !isPending
  const onlyReturns = totals.assigned === 0 && totals.returned > 0
  const receivedText = valid ? formatCOP(totals.received) : E.summary.invalidTotal
  const balanceText = valid ? formatCOP(Math.max(0, totals.balance)) : E.summary.invalidTotal

  function announce(text: string) {
    setStatus(text)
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
      lines: draft.lines,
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
      toast.error(C.editor.nothing)
      return
    }
    if (!canReview) return
    setReviewOpen(true)
  }

  function save() {
    // Un segundo toque mientras se guarda no hace nada (P02.1 §9).
    if (savingRef.current || clientMissing) return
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
    const received = totals.received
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
        paymentDate: received > 0 ? paymentDate : null,
        paymentMethod: method,
        notes: received > 0 && notes.trim() ? notes.trim() : null,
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
    const linkedIds = new Set(linkedClients.map((client) => client.id))
    reportOperation?.({
      operationId,
      outcome: result.data.outcome,
      assignedCount: result.data.assignedCount,
      returnedCount: result.data.returnedCount,
      receivedTotal: result.data.receivedTotal,
      clientId: result.data.clientId,
      pendingCount: result.data.pendingCount,
      assignedLineIds: chosen.filter((row) => row.action === 'assign').map((row) => row.id),
      returnedLineIds: chosen.filter((row) => row.action === 'return').map((row) => row.id),
      assignedValue: totals.value,
      // Solo si la base no tenía cliente y el que devolvió no es uno ya vinculado.
      newClient:
        isNewClient && result.data.clientId !== null && !linkedIds.has(result.data.clientId),
      clientName,
      method: received > 0 ? method : null,
      paymentDate: received > 0 ? paymentDate : null,
    })
    setReviewOpen(false)
    operationRef.current = null
    router.refresh()
  }

  // -------------------------------------------------------------------------
  // La revisión: cada boleta identificada, agrupada por lo que le pasa (§9).
  // -------------------------------------------------------------------------
  const reviewRow = (row: (typeof rows)[number]): TicketResultRowData => {
    if (row.action !== 'assign') {
      return {
        id: row.id,
        label: row.data.label,
        caption: E.review.priceLine(row.price),
        status: (
          <StatusBadge tone="warning">
            {row.action === 'keep' ? E.ticket.keep : E.ticket.return}
          </StatusBadge>
        ),
        amount: '—',
        amountCaption: row.action === 'keep' ? C.review.keptCaption : C.review.returnedCaption,
      }
    }
    const missing = row.price - row.amount
    return {
      id: row.id,
      label: row.data.label,
      caption: E.review.priceLine(row.price),
      status: <PaymentStatusBadge status={editorPaymentStatus(row.amount, row.price)} />,
      amount: formatCOP(row.amount),
      amountCaption: missing > 0 ? E.review.missing(missing) : E.review.received,
    }
  }
  const reviewGroups = [
    {
      title: totals.kept + totals.returned > 0 ? C.review.assigned(clientName) : undefined,
      rows: assignedRows.map(reviewRow),
    },
    { title: C.review.kept, rows: rows.filter((row) => row.action === 'keep').map(reviewRow) },
    {
      title: C.review.returned,
      rows: rows.filter((row) => row.action === 'return').map(reviewRow),
    },
  ].filter((group) => group.rows.length > 0)

  const priceRow = priceEdit ? rows.find((row) => row.id === priceEdit.id) : null
  const priceParsed = priceEdit ? parseAmountInput(priceEdit.raw) : null
  const priceOk =
    priceParsed?.ok === true &&
    priceParsed.value >= minSalePrice &&
    priceParsed.value <= ticketPrice

  const reviewButton = (full: boolean) => (
    <SummaryActionButton onClick={openReview} disabled={!hydrated || !canReview} full={full}>
      {!hydrated ? FORM_PREPARING_LABEL : onlyReturns ? C.summary.reviewReturn : C.summary.review}
    </SummaryActionButton>
  )

  const main = (
    <TaskSection
      title={C.editor.title}
      caption={C.editor.caption}
      helpId="seller.sale.confirm"
      helpTopic={C.editor.helpTopic}
    >
      {!raffleActive ? (
        <div className="mt-3">
          <Notice tone="warning">{C.editor.raffleClosed}</Notice>
        </div>
      ) : null}
      {linesNotice ? <div className="mt-3">{linesNotice}</div> : null}
      {/* Un cambio que llega con algo escrito no lo pisa: se avisa (BR-Y96). */}
      <SyncDraftNotice
        active={draft.dirty || notes.trim() !== ''}
        entities={['purchase']}
        kind="sale"
      />

      {totals.assigned > 1 ? (
        <div role="group" aria-label={E.bulk.groupAria} className="my-3.5 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-auto min-h-11 min-w-[7.875rem] flex-1 gap-[0.4375rem] px-3.5 py-2.5 font-semibold whitespace-normal md:flex-none"
            onClick={() => {
              draft.fullAll()
              setUsedBulk(true)
              announce(E.bulk.markAll)
            }}
          >
            <CheckCheckIcon className="size-[1.0625rem]" aria-hidden />
            {E.bulk.markAll}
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

      {/* Nivel 3 del Help Engine: quien va escribiendo boleta por boleta y no ha
          usado el reparto recibe UNA sugerencia, que puede descartar. */}
      <HelpTip
        id="seller.sale.distribute.tip"
        viewer={helpViewer}
        when={
          !usedBulk &&
          !distributing &&
          draft.rows.filter((row) => row.action === 'assign' && row.amount > 0).length >= 2
        }
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11"
            onClick={() => setDistributing(true)}
          >
            {E.bulk.distribute}
          </Button>
        }
      />

      <p role="status" className="sr-only">
        {status ?? ''}
      </p>

      <div className="grid gap-3">
        {rows.map((row) => {
          const optionButton = (
            <TicketOptionsMenu
              label={row.data.label}
              price={row.price}
              action={row.action}
              canAssign={row.data.canAssign && raffleActive}
              assignBlockedReason={
                !raffleActive
                  ? E.menu.raffleClosed
                  : !row.data.canAssign
                    ? E.menu.unavailable
                    : undefined
              }
              onEditPrice={
                canDiscount ? () => setPriceEdit({ id: row.id, raw: String(row.price) }) : undefined
              }
              amount={row.action === 'assign' && !row.problem ? row.amount : 0}
              paymentDeclared={paymentDeclared}
              onResolve={() =>
                setResolving({
                  lineId: row.id,
                  label: row.data.label,
                  refundPending: refundPending.has(row.id),
                })
              }
              resolveLabel={
                refundPending.has(row.id)
                  ? RESOLVE_COPY.menu.refundOption
                  : RESOLVE_COPY.menu.option
              }
              resolveHint={
                refundPending.has(row.id) ? RESOLVE_COPY.menu.refundHint : RESOLVE_COPY.menu.hint
              }
              onChoose={(action) => {
                draft.setAction(row.id, action)
                announce(E.menu.announce[action])
              }}
            />
          )
          return (
            <div key={row.id}>
              <TicketAllocationCard
                row={row}
                ticket={row.data}
                mode="sale"
                options={optionButton}
                onRawChange={(raw) => draft.setRaw(row.id, raw)}
                onTidy={() => draft.tidy(row.id)}
                onFull={() => draft.full(row.id)}
                disabled={!hydrated}
              />
              {refundPending.has(row.id) ? (
                <p
                  className="text-status-warning-text mt-1.5 text-xs font-medium"
                  data-refund-pending
                >
                  {RESOLVE_COPY.pendingNote}
                </p>
              ) : null}
              {row.action === 'assign' && (row.price < minSalePrice || row.price > ticketPrice) ? (
                <p className="text-status-error-text mt-1.5 text-xs">
                  {C.price.outOfRange(minSalePrice, ticketPrice)}
                </p>
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="my-3.5">
        <Button
          type="button"
          variant="ghost"
          className="text-muted-foreground h-11 gap-1.5 px-1.5 font-semibold"
          onClick={() => setOptionsOpen(true)}
        >
          <MoreHorizontalIcon className="size-5" aria-hidden />
          {C.exceptions.open}
        </Button>
      </div>
    </TaskSection>
  )

  const aside = (
    <TransactionSummary
      title={C.summary.title}
      lines={[{ label: E.summary.tickets(totals.assigned), value: formatCOP(totals.value) }]}
      primaryLabel={C.summary.received}
      primaryValue={receivedText}
      primaryAria={valid ? undefined : E.summary.invalidTotalAria}
      secondaryLabel={C.summary.balance}
      secondaryValue={balanceText}
      extraLines={
        totals.kept + totals.returned > 0
          ? [{ label: C.summary.unassigned, value: String(totals.kept + totals.returned) }]
          : undefined
      }
      fields={
        totals.received > 0 ? (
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
                  {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((value) => (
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
                <Label htmlFor="fecha-venta" className="text-xs font-semibold">
                  {E.summary.date}
                </Label>
                <Input
                  id="fecha-venta"
                  type="date"
                  size="touch"
                  value={paymentDate}
                  max={todayBogota()}
                  onChange={(event) => setPaymentDate(event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nota-venta" className="text-xs font-semibold">
                  {E.summary.note}
                </Label>
                <Textarea
                  id="nota-venta"
                  value={notes}
                  maxLength={500}
                  rows={2}
                  onChange={(event) => setNotes(event.target.value)}
                  aria-describedby="nota-venta-ayuda"
                />
                <p id="nota-venta-ayuda" className="text-muted-foreground text-xs">
                  {OLD.paymentNotesHint}
                </p>
              </div>
            </SummaryDetails>
          </>
        ) : null
      }
      notice={
        nothingToSave ? (
          <Notice tone="neutral" density="compact">
            {C.editor.nothing}
          </Notice>
        ) : totals.assigned > 0 && totals.received === 0 && valid ? (
          <Notice tone="warning" density="compact">
            {C.summary.noPayment}
          </Notice>
        ) : null
      }
      action={reviewButton(true)}
      footer={{ summary: C.detail.referenceDetails, content: footer }}
    />
  )

  const customer = (
    <CustomerContext
      bare={Boolean(timePanel)}
      meta={purchaseLine}
      name={clientName}
      caption={`${needsClient && clientChoice.mode === 'new' ? C.client.newCaption : C.client.existingCaption} · ${raffleName}`}
      contact={contact}
      contactLabel={C.client.contactLabel(buyerName)}
      extra={
        !fixedClient && totals.assigned > 0 ? (
          <div className="space-y-2">
            {linkedClients.length > 1 ? (
              <p className="text-muted-foreground text-sm">{C.client.severalLinked}</p>
            ) : null}
            {choosing ? (
              <ClientChooser
                choice={clientChoice}
                onChange={setClientChoice}
                linkedClients={linkedClients}
              />
            ) : null}
            {linkedClients.length === 0 ? (
              <Button
                type="button"
                variant="link"
                className="h-auto min-h-11 px-0"
                onClick={() => {
                  if (choosing) setClientChoice({ mode: 'new' })
                  setChoosing((value) => !value)
                }}
              >
                {choosing ? C.client.changeHide : C.client.change}
              </Button>
            ) : null}
            {clientMissing ? (
              <p className="text-status-error-text text-sm">{C.client.missing}</p>
            ) : null}
          </div>
        ) : null
      }
    />
  )

  return (
    <div className="group/task">
      {header}
      {timePanel ? (
        // Escenario 12 (D-279): el cliente y la compra a la izquierda, el estado
        // y sus plazos a la derecha; apilados cuando no hay sitio para los dos.
        <div className="@container/purchase-head">
          <div
            className="mb-4 grid gap-2.5 border-b pt-2 pb-4 @min-[49rem]/purchase-head:mb-[1.375rem] @min-[49rem]/purchase-head:grid-cols-2 @min-[49rem]/purchase-head:items-center @min-[49rem]/purchase-head:gap-5 @min-[49rem]/purchase-head:pt-4 @min-[49rem]/purchase-head:pb-[1.375rem]"
            data-purchase-head
          >
            <div className="min-w-0">{customer}</div>
            {timePanel}
          </div>
        </div>
      ) : (
        customer
      )}
      {notice ? <div className="-mt-1.5 mb-5">{notice}</div> : null}

      <fieldset disabled={!hydrated} className="min-w-0">
        <TaskLayout main={main} aside={aside} />
      </fieldset>

      <MobileReviewBar
        label={E.mobileBar.total}
        value={receivedText}
        action={reviewButton(false)}
      />

      <ResolveWithoutSaleDialog
        requestId={requestId}
        target={resolving}
        flagged={flagged}
        onOpenChange={(open) => {
          if (!open) setResolving(null)
        }}
      />

      <DistributionDialog
        open={distributing}
        onOpenChange={setDistributing}
        mode="sale"
        targets={assignedRows.map((row) => ({
          id: row.id,
          label: row.data.label,
          price: row.price,
          paid: 0,
          amount: row.amount,
          action: row.action,
        }))}
        onApply={(amounts, total) => {
          draft.apply(amounts)
          setUsedBulk(true)
          setDistributing(false)
          announce(E.distribution.applied(total, amounts.size))
          toast.success(E.distribution.applied(total, amounts.size))
        }}
      />

      <Dialog open={priceEdit !== null} onOpenChange={(open) => !open && setPriceEdit(null)}>
        <DialogContent className="rounded-(--ui-task-dialog-radius) p-4 sm:max-w-[31.25rem] sm:p-[1.375rem]">
          <DialogHeader className="gap-1.5 pe-8 text-left">
            <DialogTitle className="text-[1.375rem] leading-tight font-bold">
              {C.price.title}
            </DialogTitle>
            <DialogDescription className="text-[0.8125rem]">
              {priceRow ? C.price.caption(priceRow.data.label, ticketPrice) : ''}
            </DialogDescription>
          </DialogHeader>
          {priceEdit ? (
            <div className="space-y-3">
              <AmountField
                id="precio-acordado"
                label={C.price.label}
                value={priceEdit.raw}
                onChange={(raw) => setPriceEdit({ ...priceEdit, raw })}
                error={
                  priceEdit.raw !== '' && !priceOk
                    ? C.price.outOfRange(minSalePrice, ticketPrice)
                    : null
                }
                hint={C.price.hint(minSalePrice)}
              />
              {priceOk && priceParsed?.ok && priceRow && priceParsed.value < priceRow.amount ? (
                <Notice tone="warning" density="compact">
                  {C.price.belowReceived(priceRow.amount)}
                </Notice>
              ) : null}
            </div>
          ) : null}
          <DialogFooter className="flex-row flex-wrap gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="h-auto min-h-11 min-w-fit flex-1 whitespace-normal sm:flex-none"
              onClick={() => setPriceEdit(null)}
            >
              {C.price.cancel}
            </Button>
            <Button
              type="button"
              className="h-auto min-h-11 min-w-fit flex-1 whitespace-normal sm:flex-none"
              disabled={!priceOk}
              onClick={() => {
                if (!priceEdit || !priceParsed?.ok) return
                draft.setPrice(priceEdit.id, priceParsed.value)
                setPriceEdit(null)
              }}
            >
              {C.price.apply}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Opciones de la compra: lo que se hace cuando NO se puede confirmar. */}
      <Dialog open={optionsOpen} onOpenChange={(open) => !isFlagging && setOptionsOpen(open)}>
        <DialogContent className="rounded-(--ui-task-dialog-radius) p-4 sm:max-w-[31.25rem] sm:p-[1.375rem]">
          <DialogHeader className="gap-1.5 pe-8 text-left">
            <DialogTitle className="text-[1.375rem] leading-tight font-bold">
              {C.exceptions.open}
            </DialogTitle>
            <DialogDescription>{C.exceptions.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            {canFlag ? (
              <div className="space-y-1.5">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full"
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
                className="h-11 w-full"
                onClick={() => {
                  draft.setAll('return')
                  setOptionsOpen(false)
                }}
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
              variant="outline"
              className="h-11"
              onClick={() => setOptionsOpen(false)}
              disabled={isFlagging}
            >
              {C.exceptions.close}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ReviewDialog
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        title={C.review.title}
        subtitle={
          onlyReturns
            ? C.review.subtitleReturn(totals.returned)
            : C.review.subtitle(clientName, totals.assigned, isNewClient)
        }
        counts={E.review.counts({
          paid: totals.paid,
          partial: totals.partial,
          unpaid: totals.unpaid,
          kept: totals.kept,
          returned: totals.returned,
        })}
        groups={reviewGroups}
        totals={
          onlyReturns
            ? []
            : [
                { label: C.review.value, value: formatCOP(totals.value) },
                { label: C.review.received, value: formatCOP(totals.received), emphasis: true },
                { label: C.review.balance, value: formatCOP(Math.max(0, totals.balance)) },
                ...(totals.received > 0
                  ? [
                      { label: E.review.method, value: PAYMENT_METHOD_LABELS[method] },
                      { label: E.review.date, value: formatDateEs(paymentDate) },
                    ]
                  : []),
              ]
        }
        notice={
          onlyReturns
            ? { tone: 'info', text: C.review.onlyReturn }
            : totals.received > 0
              ? { tone: 'warning', text: E.review.check(totals.received) }
              : { tone: 'warning', text: C.review.noPayment(clientName, totals.balance) }
        }
        error={error ?? (clientMissing ? C.client.missing : null)}
        confirmLabel={onlyReturns ? C.review.confirmReturn : C.review.confirm}
        onConfirm={save}
        pending={isPending}
        confirmDisabled={!canReview || clientMissing}
      />
    </div>
  )
}
