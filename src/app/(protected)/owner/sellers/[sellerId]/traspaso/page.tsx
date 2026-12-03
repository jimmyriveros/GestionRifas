import { notFound } from 'next/navigation'

import { HandoverTask } from '@/features/sellers/handover/components/HandoverTask'
import { listHandoverProtected, readHandoverOverview } from '@/features/sellers/handover/queries'
import { hasCapability } from '@/lib/auth/capability-resolver'
import { requireStaff } from '@/lib/auth/guards'

/**
 * Pasar las boletas de un vendedor sin acceso a otro (V2-P-15, D-292).
 *
 * Sin la capacidad `sellers.handover` la página no existe: la base tampoco
 * respondería (`seller_handover_org`). Un vendedor de otra organización, o que
 * no es vendedor, da «Página no encontrada» por la misma razón. Lo protegido se
 * lee solo si el vendedor ya no tiene acceso: antes no hay nada que resolver
 * aquí.
 */
export default async function SellerHandoverPage({
  params,
}: {
  params: Promise<{ sellerId: string }>
}) {
  const { sellerId } = await params
  const membership = await requireStaff()
  if (!(await hasCapability(membership, 'sellers.handover'))) notFound()

  const overview = await readHandoverOverview(membership.organizationId, sellerId)
  if (!overview) notFound()

  const items = overview.seller.withoutAccess
    ? await listHandoverProtected(membership.organizationId, sellerId)
    : []

  return <HandoverTask initial={overview} items={items} />
}
