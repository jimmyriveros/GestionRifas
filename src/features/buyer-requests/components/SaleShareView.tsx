'use client'

import type { ReactNode } from 'react'

import { CustomerContext } from '@/features/clients/components/CustomerContext'
import { TaskBackButton } from '@/features/payments/editor/TaskBackButton'
import { TaskHeader } from '@/features/payments/editor/TaskLayout'
import { PromoShareView } from '@/features/promo-posters/components/PromoShareView'

import { SELLER_SALES_COPY } from '../sales-copy'
import { useSaleTask } from './RequestShareCoordinator'

const C = SELLER_SALES_COPY

/**
 * «Compartir boletas» después de confirmar (P02.1 §11): la misma tarea, otra
 * vista. Arriba, a quién y en qué rifa —una sola vez—; debajo, el Share Composer
 * de siempre (`PromoShareView`, D-269) con la imagen REAL de la rifa, el mensaje
 * y las opciones que el dispositivo de verdad permite.
 *
 * Compartir es posterior a la venta: volver, cancelar el menú o un fallo de la
 * imagen no tocan nada de lo guardado.
 */
export function SaleShareView({ raffleName, contact }: { raffleName: string; contact: ReactNode }) {
  const { saved, target, fresh, setView } = useSaleTask()
  if (!target) return null
  const proposed = saved !== null && saved.assignedCount > 0 && saved.clientId === target.clientId
  return (
    <div>
      <TaskHeader
        back={
          <TaskBackButton
            href="/seller/carritos"
            label={saved ? C.share.backToSuccess : C.share.backToPurchase}
            onClick={() => setView(saved ? 'success' : 'task')}
          />
        }
        title={C.share.title}
        description={C.share.description}
      />
      <CustomerContext
        name={target.clientName}
        caption={`${C.client.existingCaption} · ${raffleName}`}
        contact={contact}
        contactLabel={C.client.contactLabel(target.clientName)}
      />
      <PromoShareView
        key={saved?.operationId ?? 'inicial'}
        target={target}
        justAssigned={proposed && fresh ? saved.assignedCount : null}
        afterSave={proposed}
        showRecipient={false}
      />
    </div>
  )
}
