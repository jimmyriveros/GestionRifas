import Link from 'next/link'
import { notFound } from 'next/navigation'

import { MetricCard } from '@/components/data/MetricCard'
import { PageHeader } from '@/components/data/PageHeader'
import { Notice } from '@/components/feedback/Notice'
import { AccountStatusBadge } from '@/components/data/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CatalogSettingsCard } from '@/features/catalog/components/CatalogSettingsCard'
import { catalogPublicUrl, getCatalogSettings, isCatalogLive } from '@/features/catalog/queries'
import { SellerAgreementCard } from '@/features/commissions/components/SellerAgreementCard'
import type { RecalculatedRaffle } from '@/features/commissions/components/SellerAgreementDialog'
import { getCommissionTemplate, getSellerAgreement } from '@/features/commissions/queries'
import { SellerPrizeSummary } from '@/features/prize-awards/components/SellerPrizeSummary'
import { readAdminSellerPrizeTotals } from '@/features/prize-awards/queries'
import { listRaffleOptions } from '@/features/raffles/queries'
import { HandoverEntryCard } from '@/features/sellers/handover/components/HandoverEntryCard'
import { readHandoverOverview } from '@/features/sellers/handover/queries'
import { getSellerWithInventory } from '@/features/sellers/queries'
import { readAdminTicketInventory } from '@/features/tickets/admin-queries'
import { listOrgMembers, readPendingAfterExit } from '@/features/users/queries'
import { UserRowActions } from '@/features/users/components/UserRowActions'
import { DEACTIVATION_COPY } from '@/features/users/deactivation'
import { hasCapability } from '@/lib/auth/capability-resolver'
import { requireStaff } from '@/lib/auth/guards'
import { formatDateEs } from '@/lib/dates'

/**
 * Ficha de un vendedor en el portal administrativo.
 *
 * LA CARTERA ES SUYA (D-198, BR-Q08). La ficha ya no ensena su dinero —vendido,
 * recaudado, saldo—, ni su ganancia con el total de rebajas, ni cuantos clientes
 * tiene, ni un enlace a ellos. Conserva lo que el personal administra: sus
 * datos, su inventario, su equipo, su catalogo y asignarle boletas.
 *
 * Desde D-208 ensena ademas sus PREMIOS GANADOS: cuantos, cuanto dinero cierto,
 * cuantos con el valor pendiente y a cuantos clientes DISTINTOS les tocaron.
 * Ese ultimo es un recuento que calcula la base; ningun dato de esos clientes
 * llega, y no es el numero de clientes de su cartera (BR-J21).
 *
 * Desde D-237 ensena COMO SE LE PAGA —la regla, no lo ganado— y deja cambiarla
 * a quien tiene la capacidad `sellers.earnings.manage`. Lo que se recalcula al
 * cambiarla se explica con RECUENTOS de boletas cobradas, los mismos que el
 * personal ya ve en el inventario: ni un importe de su cartera.
 *
 * Desde V2-P-15 (D-292), con el vendedor SIN ACCESO y la capacidad
 * `sellers.handover`, ofrece pasar sus boletas a otro vendedor, con recuentos.
 */
export default async function SellerDetailPage({
  params,
}: {
  params: Promise<{ sellerId: string }>
}) {
  const { sellerId } = await params
  const membership = await requireStaff()
  const seller = await getSellerWithInventory(sellerId)

  if (!seller) notFound()

  // Su lugar en la estructura comercial (BR-E08), su catalogo publico (BR-K12),
  // sus premios ganados (D-208) y su acuerdo de ganancia con la lista general
  // (D-237). En la MISMA espera: son lecturas independientes. El inventario por
  // rifa ya lo leyo `getSellerWithInventory` y esta memorizado por peticion:
  // pedirlo aqui no cuesta otra consulta.
  const [
    orgSellers,
    catalog,
    raffles,
    prizes,
    agreement,
    template,
    inventory,
    canManage,
    canHandover,
  ] = await Promise.all([
    listOrgMembers(['seller']),
    getCatalogSettings(sellerId),
    listRaffleOptions(),
    readAdminSellerPrizeTotals(sellerId),
    getSellerAgreement(membership.organizationId, sellerId),
    getCommissionTemplate(membership.organizationId),
    readAdminTicketInventory(null),
    hasCapability(membership, 'sellers.earnings.manage'),
    hasCapability(membership, 'sellers.handover'),
  ])

  // Inactivo y con operaciones protegidas: es una suspensión con pendientes, y
  // el personal lee CUÁNTAS son, nunca de quién ni por cuánto (BR-Y60, BR-Y62).
  const [pendingAfterExit, handover] = seller.isActive
    ? [0, null]
    : await Promise.all([
        readPendingAfterExit(membership.organizationId, sellerId),
        // V2-P-15: solo quien puede pasar sus boletas lee los recuentos (D-292).
        canHandover ? readHandoverOverview(membership.organizationId, sellerId) : null,
      ])

  const team = orgSellers.filter((member) => member.parentSellerId === sellerId)
  const parent = seller.parentSellerId
    ? (orgSellers.find((member) => member.profileId === seller.parentSellerId) ?? null)
    : null

  // Las rifas que recalcularia un cambio de acuerdo (BR-G31): donde el o su
  // equipo tienen boletas cobradas. Son recuentos, no dinero.
  const counted = new Set([sellerId, ...team.map((member) => member.profileId)])
  const paidByRaffle = new Map<string, number>()
  for (const row of inventory) {
    // La fila del inventario comun (sin vendedor, D-257) no tiene nada cobrado.
    if (row.sellerId === null || !counted.has(row.sellerId) || row.ticketsPaid === 0) continue
    paidByRaffle.set(row.raffleId, (paidByRaffle.get(row.raffleId) ?? 0) + row.ticketsPaid)
  }
  const recalculated: RecalculatedRaffle[] = raffles
    .filter((raffle) => paidByRaffle.has(raffle.id))
    .map((raffle) => ({ name: raffle.name, count: paidByRaffle.get(raffle.id) ?? 0 }))

  return (
    <div className="space-y-6">
      <PageHeader
        title={seller.fullName}
        titleBadge={
          <AccountStatusBadge isActive={seller.isActive} activatedAt={seller.activatedAt} />
        }
        description={seller.alias ?? undefined}
        backHref="/owner/sellers"
        actions={
          <UserRowActions
            member={seller}
            currentRole={membership.role}
            currentProfileId={membership.profileId}
          />
        }
      />

      {pendingAfterExit > 0 ? (
        <Notice tone="warning">
          <strong className="font-semibold">
            {DEACTIVATION_COPY.pendingBadge(pendingAfterExit)}.
          </strong>{' '}
          {DEACTIVATION_COPY.pendingExplained}
        </Notice>
      ) : null}

      {handover?.seller.withoutAccess ? <HandoverEntryCard overview={handover} /> : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            <h2>Datos de contacto</h2>
          </CardTitle>
        </CardHeader>
        {/* El estado ya no esta aqui: vive junto al nombre, arriba. */}
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Field label="Correo">{seller.email}</Field>
          <Field label="Teléfono">{seller.phone}</Field>
          <Field label="Alta">{formatDateEs(seller.createdAt)}</Field>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Inventario</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          <MetricCard label="Boletas" value={seller.ticketsTotal} />
          <MetricCard label="Disponibles" value={seller.ticketsAvailable} />
          <MetricCard label="Asignadas" value={seller.ticketsAssigned} />
          <MetricCard label="Pendientes de aprobación" value={seller.ticketsPendingApproval} />
          <MetricCard label="Borradores" value={seller.ticketsDraft} />
        </div>
      </div>

      {/* También de un vendedor desactivado: sus premios se conservan. Los
          clientes con premio son un NÚMERO; ningún dato suyo llega (D-208). */}
      <SellerPrizeSummary sellerId={seller.profileId} result={prizes} />

      {agreement ? (
        <SellerAgreementCard
          seller={{ profileId: seller.profileId, fullName: seller.fullName }}
          agreement={agreement}
          parentName={parent?.fullName ?? null}
          hasTeam={team.length > 0}
          template={template ? { id: template.id, tiers: template.tiers } : null}
          recalculated={recalculated}
          canManage={canManage}
        />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            <h2>Equipo</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* «Cómo se le paga» vive en su propia tarjeta desde D-237: aqui
              decia «la mitad» o «por niveles» segun tuviera padre, y ya no es
              verdad —un vendedor directo puede cobrar un fijo o por tramos, y
              un integrante, un fijo—. */}
          <Field label="Vendedor a cargo">
            {parent ? (
              <Link href={`/owner/sellers/${parent.profileId}`} className="hover:underline">
                {parent.fullName}
              </Link>
            ) : (
              <span className="text-muted-foreground">Depende del Dueño o el Administrador</span>
            )}
          </Field>

          <div>
            <p className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
              Su equipo
            </p>
            {team.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No tiene vendedores a su cargo. Cualquier vendedor puede armar el suyo.
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {team.map((member) => (
                  <li key={member.profileId}>
                    <Link
                      href={`/owner/sellers/${member.profileId}`}
                      className="bg-muted hover:bg-accent inline-flex rounded-md px-2 py-1 text-sm"
                    >
                      {member.fullName}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>

      {/*
        Solo para vendedores: el catalogo publica boletas, y un Administrador no
        tiene. `getCatalogSettings` ya devuelve `null` para cualquier otro rol.
      */}
      {catalog ? (
        <CatalogSettingsCard
          profileId={seller.profileId}
          sellerName={seller.fullName}
          raffles={raffles.map((raffle) => ({ id: raffle.id, name: raffle.name }))}
          enabled={catalog.enabled}
          slug={catalog.slug}
          publicUrl={catalog.slug ? catalogPublicUrl(catalog.slug) : null}
          whatsappNumber={catalog.whatsappNumber}
          raffleId={catalog.raffleId}
          raffleName={catalog.raffleName}
          isLive={isCatalogLive(catalog)}
        />
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="touch">
          <Link href={`/owner/tickets?sellerId=${seller.profileId}`}>Ver sus boletas</Link>
        </Button>
        <Button asChild variant="outline" size="touch">
          <Link href={`/owner/tickets/bulk?sellerId=${seller.profileId}`}>Asignarle boletas</Link>
        </Button>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
      <div className="text-sm">{children}</div>
    </div>
  )
}
