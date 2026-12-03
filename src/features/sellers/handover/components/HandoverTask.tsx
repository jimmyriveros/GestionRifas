'use client'

import { AlertTriangleIcon, CalendarClockIcon } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, useTransition } from 'react'

import { Notice } from '@/components/feedback/Notice'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ReviewDialog, type TicketResultRowData } from '@/features/payments/editor/ReviewDialog'
import { TaskBackButton } from '@/features/payments/editor/TaskBackButton'
import { TaskHeader, TaskLayout, TaskSection } from '@/features/payments/editor/TaskLayout'
import { TaskSuccess } from '@/features/payments/editor/TaskSuccess'
import {
  MobileReviewBar,
  SummaryActionButton,
  TransactionSummary,
} from '@/features/payments/editor/TransactionSummary'
import { SyncScope } from '@/features/realtime/components/SyncScope'
import { PURCHASE_STAGE_LABELS, type PurchaseStage } from '@/lib/constants'
import { formatDateEs, formatDateTimeEs } from '@/lib/dates'

import { applySellerHandover, previewSellerHandover } from '../actions'
import { HANDOVER_COPY, HANDOVER_GROUPS, type HandoverGroup } from '../copy'
import {
  movingClients,
  movingInGroup,
  movingTickets,
  resultClients,
  resultTickets,
  type HandoverOverview,
  type HandoverResult,
  type ProtectedItem,
} from '../types'
import { HandoverResolveDialog } from './HandoverResolveDialog'

const C = HANDOVER_COPY

/** Los grupos que llevan cliente: los que dependen de la autorización de los clientes sin cuenta. */
const SOLD: readonly HandoverGroup[] = ['unpaid', 'partial', 'paid']

/**
 * La pantalla del traspaso (V2-P-15, D-292): un vendedor sin acceso y sus
 * boletas, con los dos pasos del contrato.
 *
 *   1. lo protegido —compras con dinero sin verificar—, compra por compra;
 *   2. quién recibe, qué grupos pasan y, si hay clientes sin cuenta de
 *      comprador, la autorización para pasar su nombre y su teléfono.
 *
 * Reutiliza la estructura de una tarea (D-277): `TaskLayout`, el resumen
 * lateral con la acción, la revisión antes de guardar y el éxito con lo que
 * devolvió la base. Todo lo que se ve son RECUENTOS que calcula la base
 * (`seller_handover_overview`): ni un cliente, ni un saldo (D-198).
 *
 * El identificador de la operación se conserva mientras lo elegido no cambie:
 * un doble clic o un reintento devuelven «ya estaba hecho», no un segundo
 * traspaso (BR-TP03).
 */
export function HandoverTask({
  initial,
  items,
}: {
  initial: HandoverOverview
  items: readonly ProtectedItem[]
}) {
  const sellerId = initial.seller.id
  const from = initial.seller.name
  const [toSellerId, setToSellerId] = useState<string | null>(null)
  const [groups, setGroups] = useState<HandoverGroup[]>(() =>
    HANDOVER_GROUPS.filter((group) => initial.tickets[group] > 0),
  )
  const [manualAuthorized, setManualAuthorized] = useState(false)
  const [overview, setOverview] = useState(initial)
  const [previewError, setPreviewError] = useState<string | null>(null)
  const [previewing, startPreview] = useTransition()
  const [reviewOpen, setReviewOpen] = useState(false)
  const [applying, startApply] = useTransition()
  const [applyError, setApplyError] = useState<string | null>(null)
  const [result, setResult] = useState<HandoverResult | null>(null)
  const [resolveTarget, setResolveTarget] = useState<ProtectedItem | null>(null)
  const operationRef = useRef<{ fingerprint: string; id: string } | null>(null)
  const latest = useRef(0)
  const receiverId = useId()
  const manualId = useId()

  // Los recuentos con lo elegido. También al volver a pedir la página (`initial`
  // cambia tras resolver una compra): la base es quien cuenta.
  useEffect(() => {
    const ticket = ++latest.current
    startPreview(async () => {
      const response = await previewSellerHandover({
        sellerId,
        toSellerId,
        groups,
        manualAuthorized,
      }).catch(() => null)
      if (ticket !== latest.current) return
      if (!response || 'error' in response) {
        setPreviewError(response?.error ?? C.resolve.lost)
        return
      }
      setPreviewError(null)
      setOverview(response.overview)
    })
  }, [sellerId, toSellerId, groups, manualAuthorized, initial])

  const receiver = overview.receiver
  const receiverName =
    receiver?.name ?? initial.receivers.find((r) => r.id === toSellerId)?.name ?? '—'
  const soldSelected = groups.some((group) => SOLD.includes(group))
  const showManual = soldSelected && overview.clients.manual > 0
  const authorized = showManual && manualAuthorized
  // Sin autorización, las boletas de clientes sin cuenta se quedan (BR-TP09).
  const manualPasses = !showManual || manualAuthorized
  const tickets = movingTickets(overview, groups, manualPasses)
  const clients = soldSelected ? movingClients(overview, authorized) : 0
  const canReview =
    overview.seller.withoutAccess && toSellerId !== null && groups.length > 0 && tickets > 0
  const blockedReason =
    toSellerId === null
      ? C.summary.chooseReceiver
      : groups.length === 0 || tickets === 0
        ? C.summary.chooseGroup
        : null

  function toggleGroup(group: HandoverGroup, on: boolean) {
    setGroups((current) =>
      on
        ? HANDOVER_GROUPS.filter((g) => g === group || current.includes(g))
        : current.filter((g) => g !== group),
    )
  }

  function apply() {
    if (!toSellerId || !canReview || applying) return
    setApplyError(null)
    const payload = { sellerId, toSellerId, groups, manualAuthorized: authorized }
    const fingerprint = JSON.stringify(payload)
    if (operationRef.current?.fingerprint !== fingerprint) {
      operationRef.current = { fingerprint, id: crypto.randomUUID() }
    }
    const operationId = operationRef.current.id
    startApply(async () => {
      let response: Awaited<ReturnType<typeof applySellerHandover>>
      try {
        response = await applySellerHandover({ ...payload, operationId })
      } catch {
        setApplyError(C.resolve.lost)
        return
      }
      if ('error' in response) {
        setApplyError(response.error)
        return
      }
      operationRef.current = null
      setReviewOpen(false)
      setResult(response.result)
    })
  }

  if (result) {
    return <HandoverSuccess result={result} from={from} sellerId={sellerId} />
  }

  const header = (
    <TaskHeader
      back={<TaskBackButton href={`/owner/sellers/${sellerId}`} label={C.header.back(from)} />}
      title={C.header.title}
      description={overview.seller.withoutAccess ? C.header.description(from) : undefined}
    />
  )

  if (!overview.seller.withoutAccess) {
    return (
      <div>
        {header}
        <Notice tone="warning" icon={<AlertTriangleIcon />}>
          {C.hasAccess(from)}
        </Notice>
      </div>
    )
  }

  const nextDraw = overview.protected.nextDrawAt
  const reviewGroups: TicketResultRowData[] = groups
    .map((group) => ({ group, count: movingInGroup(overview, group, manualPasses) }))
    .filter(({ count }) => count > 0)
    .map(({ group, count }) => ({
      id: group,
      label: C.review.row[group](count),
      caption: C.groups.hints[group](from),
      status: null,
      amount: '',
      amountCaption: '',
    }))
  if (authorized) {
    reviewGroups.push({
      id: 'manual',
      label: C.review.manualRow(overview.clients.manual),
      caption: C.review.manualRowCaption,
      status: null,
      amount: '',
      amountCaption: '',
    })
  }

  const extraLines = [
    ...(groups.includes('paid') && movingInGroup(overview, 'paid', manualPasses) > 0
      ? [
          {
            label: C.summary.paidContact,
            value: String(movingInGroup(overview, 'paid', manualPasses)),
          },
        ]
      : []),
    ...(overview.tickets.discounted > 0
      ? [{ label: C.summary.discounted, value: String(overview.tickets.discounted) }]
      : []),
    ...(receiver && (overview.clients.reused ?? 0) > 0
      ? [{ label: C.summary.reused(receiver.name), value: String(overview.clients.reused) }]
      : []),
    ...(receiver && (overview.clients.possibleDuplicates ?? 0) > 0
      ? [{ label: C.summary.duplicates, value: String(overview.clients.possibleDuplicates) }]
      : []),
    ...(showManual && !manualAuthorized
      ? [{ label: C.summary.manualLeft, value: String(overview.clients.manualTickets) }]
      : []),
  ]

  const action = (full: boolean) => (
    <SummaryActionButton
      onClick={() => setReviewOpen(true)}
      disabled={!canReview || previewing}
      full={full}
    >
      {C.summary.action}
    </SummaryActionButton>
  )

  return (
    <div className="group/task">
      <SyncScope entities={['purchase', 'ticket', 'payment']} />
      {header}
      <TaskLayout
        main={
          <div className="space-y-6">
            {items.length > 0 ? (
              <TaskSection
                title={C.protected.title}
                caption={C.protected.caption(from)}
                helpId="staff.handover.protected"
              >
                {nextDraw ? (
                  <div className="mt-3">
                    <Notice tone="info" density="compact" icon={<CalendarClockIcon />}>
                      {C.protected.nextDraw(formatDateTimeEs(nextDraw))}
                    </Notice>
                  </div>
                ) : null}
                <ul className="mt-3 divide-y rounded-xl border" data-handover-protected>
                  {items.map((item) => (
                    <ProtectedRow
                      key={item.id}
                      item={item}
                      onResolve={() => setResolveTarget(item)}
                    />
                  ))}
                </ul>
              </TaskSection>
            ) : null}

            <TaskSection title={C.receiver.title} caption={C.receiver.caption}>
              <div className="mt-3 space-y-2">
                {initial.receivers.length === 0 ? (
                  <Notice tone="warning" density="compact" icon={<AlertTriangleIcon />}>
                    {C.receiver.none}
                  </Notice>
                ) : (
                  <>
                    <Label htmlFor={receiverId} className="text-xs font-semibold">
                      {C.receiver.label}
                    </Label>
                    <Select
                      value={toSellerId ?? undefined}
                      onValueChange={(value) => setToSellerId(value)}
                    >
                      <SelectTrigger id={receiverId} className="h-11 w-full" data-handover-receiver>
                        <SelectValue placeholder={C.receiver.placeholder} />
                      </SelectTrigger>
                      <SelectContent>
                        {initial.receivers.map((option) => (
                          <SelectItem key={option.id} value={option.id}>
                            {option.name}
                            {option.hasAccounts ? '' : C.receiver.noAccountsSuffix}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {receiver && !receiver.hasAccounts ? (
                      <Notice tone="warning" density="compact" icon={<AlertTriangleIcon />}>
                        {C.receiver.noAccounts(receiver.name)}
                      </Notice>
                    ) : null}
                  </>
                )}
              </div>
            </TaskSection>

            <TaskSection
              title={C.groups.title}
              caption={C.groups.caption}
              helpId="staff.handover.transfer"
            >
              <ul className="mt-3 divide-y rounded-xl border" data-handover-groups>
                {HANDOVER_GROUPS.map((group) => (
                  <GroupRow
                    key={group}
                    group={group}
                    count={overview.tickets[group]}
                    checked={groups.includes(group)}
                    hint={C.groups.hints[group](from)}
                    onChange={(on) => toggleGroup(group, on)}
                  />
                ))}
              </ul>
              {overview.tickets.protected > 0 ? (
                <p className="text-muted-foreground mt-2 text-xs">
                  {C.groups.protectedLeft(overview.tickets.protected, from)}
                </p>
              ) : null}
            </TaskSection>

            {showManual ? (
              <TaskSection title={C.manual.title}>
                <p className="mt-1 text-sm">
                  {C.manual.body(overview.clients.manual, overview.clients.manualTickets)}
                </p>
                <div className="mt-2 flex min-h-11 items-center gap-2.5">
                  <Checkbox
                    id={manualId}
                    checked={manualAuthorized}
                    onCheckedChange={(value) => setManualAuthorized(value === true)}
                    data-handover-manual
                  />
                  <Label htmlFor={manualId} className="text-sm font-medium">
                    {C.manual.authorize}
                  </Label>
                </div>
                {manualAuthorized ? null : (
                  <p className="text-muted-foreground text-xs">{C.manual.left(from)}</p>
                )}
              </TaskSection>
            ) : null}

            {previewError ? (
              <p
                role="alert"
                className="bg-status-error-surface text-status-error-text border-status-error-border rounded-md border px-3 py-2 text-sm"
              >
                {previewError}
              </p>
            ) : null}

            <MobileReviewBar
              label={C.summary.moving}
              value={String(tickets)}
              action={action(false)}
            />
          </div>
        }
        aside={
          <TransactionSummary
            title={C.summary.title}
            lines={[
              { label: C.summary.receiver, value: receiverName },
              { label: C.summary.clients, value: String(clients) },
            ]}
            primaryLabel={C.summary.moving}
            primaryValue={String(tickets)}
            secondaryLabel={C.summary.protected}
            secondaryValue={String(overview.tickets.protected)}
            extraLines={extraLines}
            notice={
              blockedReason ? (
                <p className="text-muted-foreground text-xs" aria-live="polite">
                  {previewing ? C.summary.loading : blockedReason}
                </p>
              ) : null
            }
            action={action(true)}
          />
        }
      />

      <ReviewDialog
        open={reviewOpen}
        onOpenChange={(open) => {
          setReviewOpen(open)
          if (!open) setApplyError(null)
        }}
        title={C.review.title}
        subtitle={C.review.subtitle(from, receiverName)}
        counts={C.review.counts(tickets, clients)}
        groups={[{ rows: reviewGroups }]}
        totals={[
          { label: C.summary.moving, value: String(tickets), emphasis: true },
          { label: C.summary.clients, value: String(clients) },
          ...(overview.tickets.protected > 0
            ? [{ label: C.summary.protected, value: String(overview.tickets.protected) }]
            : []),
        ]}
        notice={
          receiver && !receiver.hasAccounts
            ? { tone: 'warning', text: C.receiver.noAccounts(receiver.name) }
            : { tone: 'info', text: C.review.buyersNotice }
        }
        error={applyError}
        confirmLabel={C.review.confirm}
        onConfirm={apply}
        pending={applying}
        confirmDisabled={!canReview}
      />

      <HandoverResolveDialog
        sellerId={sellerId}
        sellerName={from}
        target={resolveTarget}
        onOpenChange={(open) => {
          if (!open) setResolveTarget(null)
        }}
      />
    </div>
  )
}

function ProtectedRow({ item, onResolve }: { item: ProtectedItem; onResolve: () => void }) {
  const label =
    item.kind === 'purchase' ? C.protected.purchase(item.reference) : C.protected.installment
  const stage =
    item.kind === 'installment'
      ? C.protected.installment
      : (PURCHASE_STAGE_LABELS[item.stage as PurchaseStage] ?? item.stage)
  return (
    <li
      className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-3"
      data-protected-item={item.id}
    >
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {label}
          {item.kind === 'purchase' ? <Badge variant="outline">{stage}</Badge> : null}
          {item.refundPending ? <Badge variant="outline">{C.protected.refundPending}</Badge> : null}
        </p>
        <p className="text-muted-foreground text-xs">
          {item.raffleName} · {item.numbers}
        </p>
        <p className="text-muted-foreground text-xs">
          {C.protected.detail(item.ticketCount, item.ticketTotal)}
          {item.declaredAt ? ` · ${C.protected.declared(formatDateEs(item.declaredAt))}` : ''}
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        className="h-11"
        onClick={onResolve}
        aria-label={C.protected.actionAria(label)}
      >
        {C.protected.action}
      </Button>
    </li>
  )
}

function GroupRow({
  group,
  count,
  checked,
  hint,
  onChange,
}: {
  group: HandoverGroup
  count: number
  checked: boolean
  hint: string
  onChange: (on: boolean) => void
}) {
  const id = useId()
  const disabled = count === 0
  return (
    <li className="flex items-start gap-3 px-3.5 py-3" data-handover-group={group}>
      <Checkbox
        id={id}
        checked={checked && !disabled}
        disabled={disabled}
        onCheckedChange={(value) => onChange(value === true)}
        className="mt-0.5"
      />
      <div className="min-w-0 flex-1">
        <Label
          htmlFor={id}
          className="flex items-center justify-between gap-2 text-sm font-semibold"
        >
          <span>{C.groups.labels[group]}</span>
          <span className="tabular-nums">{count}</span>
        </Label>
        <p className="text-muted-foreground text-xs">{hint}</p>
      </div>
    </li>
  )
}

function HandoverSuccess({
  result,
  from,
  sellerId,
}: {
  result: HandoverResult
  from: string
  sellerId: string
}) {
  const S = C.success
  const tickets = resultTickets(result)
  const clients = resultClients(result)
  const already = result.outcome === 'already_done'
  const warnings = [
    result.protectedLeft > 0 ? S.protectedLeft(result.protectedLeft, from) : null,
    result.manualLeftClients > 0
      ? S.manualLeft(result.manualLeftClients, result.manualLeftTickets, from)
      : null,
  ].filter(Boolean)

  return (
    <TaskSuccess
      title={already ? S.alreadyTitle : S.title(result.toName)}
      lead={already ? S.alreadyLead(result.toName) : S.lead(tickets, clients)}
      note={!already && result.buyersNotified > 0 ? S.buyersNotified(result.buyersNotified) : null}
      metrics={[
        { label: S.metrics.tickets, value: String(tickets), emphasis: true },
        { label: S.metrics.clients, value: String(clients) },
      ]}
      warning={warnings.length > 0 ? warnings.join(' ') : null}
      primary={
        <Button asChild size="touch">
          <Link href={`/owner/sellers/${sellerId}`}>{S.backTo(from)}</Link>
        </Button>
      }
      secondary={
        result.toSellerId ? (
          <Button asChild variant="outline" size="touch">
            <Link href={`/owner/sellers/${result.toSellerId}`}>{S.seeReceiver(result.toName)}</Link>
          </Button>
        ) : null
      }
    />
  )
}
