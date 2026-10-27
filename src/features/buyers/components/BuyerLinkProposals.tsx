'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/feedback/ConfirmDialog'
import { Button } from '@/components/ui/button'

import { respondLinkProposal } from '../actions'
import { BUYER_COPY } from '../copy'
import type { BuyerLinkProposal } from '../queries'

const C = BUYER_COPY.links

/**
 * Las compras anteriores que un vendedor propone vincular (BR-Y17..BR-Y19).
 *
 * Antes de aceptar se ve quien lo propone, cuantas boletas tiene ese cliente y si el
 * celular que el vendedor tiene registrado coincide con el de la cuenta: NADA del
 * cliente de su cartera —ni su nombre ni su celular— sale de alli. Aceptar exige
 * confirmarlo; rechazar no borra nada del vendedor.
 */
export function BuyerLinkProposals({ proposals }: { proposals: BuyerLinkProposal[] }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState<BuyerLinkProposal | null>(null)

  if (proposals.length === 0) return null

  function respond(proposal: BuyerLinkProposal, accept: boolean) {
    startTransition(async () => {
      const result = await respondLinkProposal({ linkId: proposal.id, accept })
      if ('error' in result) {
        toast.error(result.error)
        return
      }
      toast.success(accept ? C.accepted : C.rejected)
      setConfirming(null)
      router.refresh()
    })
  }

  return (
    <section aria-labelledby="compras-anteriores" className="space-y-3">
      <h2 id="compras-anteriores" className="text-base font-semibold">
        {C.title}
      </h2>
      <ul className="space-y-3">
        {proposals.map((proposal) => (
          <li
            key={proposal.id}
            className="border-status-info-border bg-status-info-surface space-y-2 rounded-xl border p-4 text-sm"
          >
            <p>{C.description(proposal.sellerName, proposal.organizationName)}</p>
            <p className="text-muted-foreground">
              {`${C.count(proposal.ticketCount)} ${proposal.phoneMatches ? C.phoneMatches : C.phoneDiffers}`}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="touch" onClick={() => setConfirming(proposal)} disabled={pending}>
                {C.accept}
              </Button>
              <Button
                size="touch"
                variant="outline"
                onClick={() => respond(proposal, false)}
                disabled={pending}
              >
                {C.reject}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={confirming ? C.confirmTitle(confirming.sellerName) : C.title}
        description={C.note}
        confirmLabel={C.accept}
        pending={pending}
        onConfirm={() => confirming && respond(confirming, true)}
      />
    </section>
  )
}
