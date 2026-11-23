import { notFound } from 'next/navigation'

import { PageHeader } from '@/components/data/PageHeader'
import { Notice } from '@/components/feedback/Notice'
import { PromoVersionEditor } from '@/features/promo-posters/components/PromoVersionEditor'
import {
  ActivatePromoVersionButton,
  CreatePromoVersionButton,
} from '@/features/promo-posters/components/PromoVersionButtons'
import { PROMO_STAFF_COPY } from '@/features/promo-posters/copy'
import { getStaffPromoRaffle, listStaffPromoVersions } from '@/features/promo-posters/queries'
import { isUuid, posterFileName } from '@/features/promo-posters/rules'
import { hasCapability } from '@/lib/auth/capability-resolver'
import { requireStaff } from '@/lib/auth/guards'
import { buyerPortalEnabled } from '@/lib/buyer-portal'

const C = PROMO_STAFF_COPY

/**
 * Una versión de la boleta promocional de una rifa (D-268, BR-Y34): sus textos,
 * sus imágenes y la vista previa con datos de ejemplo. Un borrador se edita; una
 * versión que ya se usó se ve y se duplica. Desde aquí también se activa.
 *
 * La versión se busca entre las de ESTA rifa: un id de otra rifa u otra
 * organización da «no encontrado», igual que uno que no existe.
 */
export default async function RafflePromoVersionPage({
  params,
}: {
  params: Promise<{ raffleId: string; versionId: string }>
}) {
  if (!buyerPortalEnabled()) notFound()
  const { raffleId, versionId } = await params
  if (!isUuid(raffleId) || !isUuid(versionId)) notFound()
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
  const version = versions.find((item) => item.id === versionId)
  if (!version) notFound()

  const raffleEditable = raffle.status === 'draft' || raffle.status === 'active'
  const editable = raffleEditable && version.lockedAt === null
  const active = versions.find((item) => item.isActive) ?? null
  const label = C.versions.label(version.versionNumber)

  return (
    <div className="space-y-6">
      <PageHeader
        title={C.editor.title(version.versionNumber)}
        description={`${C.title} · ${raffle.name}`}
        backHref={`/owner/raffles/${raffle.id}/promo`}
        backLabel={C.editor.back}
        actions={
          raffleEditable ? (
            <>
              <CreatePromoVersionButton
                raffleId={raffle.id}
                sourceVersionId={version.id}
                label={C.versions.duplicate}
                pendingLabel={C.versions.duplicating}
                accessibleLabel={`${C.versions.duplicate} la ${label.toLowerCase()}`}
                variant="outline"
              />
              {!version.isActive ? (
                <ActivatePromoVersionButton
                  raffleId={raffle.id}
                  versionId={version.id}
                  versionNumber={version.versionNumber}
                  expectedActiveId={active?.id ?? null}
                />
              ) : null}
            </>
          ) : undefined
        }
      />

      {version.isActive ? (
        <Notice tone="success">{C.editor.activeNotice}</Notice>
      ) : version.lockedAt ? (
        <Notice tone="neutral">{C.editor.lockedNotice}</Notice>
      ) : raffleEditable ? (
        <Notice tone="info">{C.editor.draftNotice}</Notice>
      ) : (
        <Notice tone="neutral">{C.closedRaffle}</Notice>
      )}
      {version.isActive && version.lockedAt ? (
        <p className="text-muted-foreground text-sm">{C.editor.lockedNotice}</p>
      ) : null}

      <PromoVersionEditor
        key={version.id}
        raffleId={raffle.id}
        versionId={version.id}
        versionNumber={version.versionNumber}
        editable={editable}
        texts={{
          kicker: version.kicker,
          dailyLabel: version.dailyLabel,
          weeklyLabel: version.weeklyLabel,
        }}
        assets={{
          main: version.hasMainAsset,
          daily: version.hasDailyAsset,
          weekly: version.hasWeeklyAsset,
        }}
        categories={{
          hasMainPrize: raffle.hasMainPrize,
          dailyCount: raffle.dailyPrizeCount,
          weeklyCount: raffle.weeklyPrizeCount,
        }}
        revision={version.updatedAt}
        fileName={posterFileName(raffle.shortCode, true, version.versionNumber)}
      />
    </div>
  )
}
