import { EyeIcon, PencilIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PageHeader } from '@/components/data/PageHeader'
import { Notice } from '@/components/feedback/Notice'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ActivatePromoVersionButton,
  CreatePromoVersionButton,
} from '@/features/promo-posters/components/PromoVersionButtons'
import { PROMO_STAFF_COPY } from '@/features/promo-posters/copy'
import { getStaffPromoRaffle, listStaffPromoVersions } from '@/features/promo-posters/queries'
import { isUuid } from '@/features/promo-posters/rules'
import { hasCapability } from '@/lib/auth/capability-resolver'
import { requireStaff } from '@/lib/auth/guards'
import { buyerPortalEnabled } from '@/lib/buyer-portal'
import { formatDateEs } from '@/lib/dates'
import { cn } from '@/lib/utils'

const C = PROMO_STAFF_COPY

/**
 * La boleta promocional de una rifa (D-268, BR-Y33): la plantilla de la que
 * nace, sus versiones, cuál está en uso y cómo crear otra.
 *
 * QUIEN ENTRA: personal con `raffles.promo.manage` —solo el Dueño por omisión—,
 * y solo con el portal del comprador encendido: la imagen remite a él. La
 * imagen con las boletas de un cliente NO se genera aquí: el personal no ve la
 * cartera (D-198); la prepara su vendedor desde la ficha del cliente.
 */
export default async function RafflePromoPage({
  params,
}: {
  params: Promise<{ raffleId: string }>
}) {
  if (!buyerPortalEnabled()) notFound()
  const { raffleId } = await params
  if (!isUuid(raffleId)) notFound()
  const membership = await requireStaff()

  if (!(await hasCapability(membership, 'raffles.promo.manage'))) {
    return (
      <div className="space-y-6">
        <PageHeader title={C.title} backHref={`/owner/raffles/${raffleId}`} />
        <Notice tone="neutral">{C.onlyOwner}</Notice>
      </div>
    )
  }

  const raffle = await getStaffPromoRaffle(raffleId)
  if (!raffle) notFound()
  const versions = await listStaffPromoVersions(raffle.id)
  const editable = raffle.status === 'draft' || raffle.status === 'active'
  const active = versions.find((version) => version.isActive) ?? null

  return (
    <div className="space-y-6">
      <PageHeader
        title={C.title}
        description={`${raffle.name} · ${C.description}`}
        backHref={`/owner/raffles/${raffle.id}`}
      />

      <div className="space-y-2">
        <Notice tone="info">{C.whereReal}</Notice>
        <p className="text-muted-foreground text-sm">{C.fromConfig}</p>
        {!editable ? <Notice tone="neutral">{C.closedRaffle}</Notice> : null}
      </div>

      {versions.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <h2>{C.empty.title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">{C.empty.body}</p>
            <div className="bg-muted/40 space-y-3 rounded-lg border p-4">
              <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                {C.template.title}
              </p>
              <p className="font-medium">{C.template.name}</p>
              <p className="text-muted-foreground text-sm">{C.template.description}</p>
              {editable ? (
                <CreatePromoVersionButton
                  raffleId={raffle.id}
                  sourceVersionId={null}
                  label={C.template.use}
                  pendingLabel={C.template.using}
                  icon="template"
                />
              ) : null}
            </div>
          </CardContent>
        </Card>
      ) : (
        <section aria-labelledby="promo-versiones" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="promo-versiones" className="text-lg font-semibold">
              {C.versions.title}
            </h2>
            {editable ? (
              <CreatePromoVersionButton
                raffleId={raffle.id}
                sourceVersionId={null}
                label={C.template.newFromTemplate}
                pendingLabel={C.template.using}
                variant="outline"
                icon="template"
              />
            ) : null}
          </div>
          {active === null ? <Notice tone="warning">{C.versions.noneActive}</Notice> : null}
          <ul className="space-y-3">
            {versions.map((version) => {
              const status = version.isActive
                ? C.versions.status.active
                : version.lockedAt
                  ? C.versions.status.used
                  : C.versions.status.draft
              const canEdit = editable && version.lockedAt === null
              const label = C.versions.label(version.versionNumber)
              return (
                <li key={version.id}>
                  <Card className={cn(version.isActive && 'border-primary')}>
                    <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">{label}</h3>
                          <span
                            className={cn(
                              'rounded-full border px-2 py-0.5 text-xs font-semibold',
                              version.isActive
                                ? 'bg-status-success-surface text-status-success-text border-status-success-border'
                                : 'bg-muted text-muted-foreground',
                            )}
                          >
                            {status}
                          </span>
                        </div>
                        <p className="text-muted-foreground text-sm">
                          {version.basedOnVersionNumber !== null
                            ? C.versions.copyOf(version.basedOnVersionNumber)
                            : C.versions.fromTemplate}
                          {' · '}
                          {C.versions.created(formatDateEs(version.createdAt))}
                        </p>
                        {version.isActive && version.activatedAt ? (
                          <p className="text-sm">
                            {C.versions.activeSince(formatDateEs(version.activatedAt))}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="touch" className="sm:h-11">
                          <Link
                            href={`/owner/raffles/${raffle.id}/promo/${version.id}`}
                            aria-label={`${canEdit ? C.versions.edit : C.versions.view} la ${label.toLowerCase()}`}
                          >
                            {canEdit ? (
                              <PencilIcon className="size-4" aria-hidden />
                            ) : (
                              <EyeIcon className="size-4" aria-hidden />
                            )}
                            {canEdit ? C.versions.edit : C.versions.view}
                          </Link>
                        </Button>
                        {editable ? (
                          <CreatePromoVersionButton
                            raffleId={raffle.id}
                            sourceVersionId={version.id}
                            label={C.versions.duplicate}
                            pendingLabel={C.versions.duplicating}
                            accessibleLabel={`${C.versions.duplicate} la ${label.toLowerCase()}`}
                            variant="outline"
                          />
                        ) : null}
                        {editable && !version.isActive ? (
                          <ActivatePromoVersionButton
                            raffleId={raffle.id}
                            versionId={version.id}
                            versionNumber={version.versionNumber}
                            expectedActiveId={active?.id ?? null}
                          />
                        ) : null}
                      </div>
                    </CardContent>
                  </Card>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
