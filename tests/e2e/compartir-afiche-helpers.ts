import { type Page } from '@playwright/test'
import { createHash } from 'node:crypto'
import { Client as PgClient } from 'pg'

import { DB_URL, signedInClient, type SeedRefs } from './db-setup'
import { ACCOUNTS } from './fixtures'

/**
 * Preparación de «Compartir la boleta promocional» (D-269, Entrega 3).
 *
 * Se apoya en `portal-comprador-pago-helpers.ts` —boletas del vendedor 2 en la
 * rifa del seed, su catálogo y dos cuentas de comprador—, y añade lo que esta
 * entrega necesita: una boleta promocional en uso para esa rifa, creada y
 * activada por el Dueño con sus RPC, y las lecturas que comprueban que la
 * venta, el pago y la auditoría quedaron UNA vez. Liberar, cambiar el cliente
 * y abonar después los hace el vendedor 2 con su sesión (D-043).
 */

async function conDb<T>(fn: (db: PgClient) => Promise<T>): Promise<T> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    return await fn(db)
  } finally {
    await db.end()
  }
}

/** «7123 / 9401», como se nombra una boleta del seed en pantalla. */
export function etiqueta(diario: string): string {
  return `${diario} / 9401`
}

/** El Dueño crea y activa la primera versión de la boleta promocional de la rifa del seed. */
export async function activarAficheSemilla(refs: SeedRefs): Promise<void> {
  const ya = await conDb(async (db) => {
    const { rows } = await db.query<{ n: string }>(
      'select count(*) n from raffle_promo_versions where raffle_id = $1',
      [refs.raffleId],
    )
    return Number(rows[0]!.n)
  })
  if (ya > 0)
    throw new Error(
      'La rifa del seed ya tiene boleta promocional: la suite necesita una base sembrada.',
    )
  const owner = await signedInClient(ACCOUNTS.owner)
  const created = await owner.rpc('staff_promo_create_version', {
    p_raffle_id: refs.raffleId,
    p_source_version_id: null,
    p_request_key: crypto.randomUUID(),
  })
  if (created.error) throw new Error(created.error.message)
  const activated = await owner.rpc('staff_promo_activate_version', {
    p_version_id: created.data![0]!.version_id,
    p_expected_active_id: null,
  })
  if (activated.error) throw new Error(activated.error.message)
}

/** Las versiones son inmutables: se borran solo aquí, con sus disparadores apagados. */
export async function retirarAficheSemilla(refs: SeedRefs | undefined): Promise<void> {
  if (!refs) return
  await conDb(async (db) => {
    await db.query('begin')
    try {
      await db.query('set local session_replication_role = replica')
      const { rows: assets } = await db.query<{ id: string | null }>(
        `select unnest(array[main_asset_id, daily_asset_id, weekly_asset_id]) as id
           from raffle_promo_versions where raffle_id = $1`,
        [refs.raffleId],
      )
      await db.query('delete from raffle_promo_selections where raffle_id = $1', [refs.raffleId])
      await db.query(
        `delete from audit_logs where entity_id in (select id from raffle_promo_versions where raffle_id = $1)`,
        [refs.raffleId],
      )
      await db.query('delete from raffle_promo_versions where raffle_id = $1', [refs.raffleId])
      await db.query(
        `delete from promo_assets a where a.id = any($1::uuid[])
            and not exists (select 1 from raffle_promo_versions v
                             where a.id in (v.main_asset_id, v.daily_asset_id, v.weekly_asset_id))`,
        [assets.map((row) => row.id).filter((id): id is string => id !== null)],
      )
      await db.query('commit')
    } catch (error) {
      await db.query('rollback')
      throw error
    }
  })
}

export type Rastro = {
  operations: number
  sold: number
  payments: number
  paymentsTotal: number
  allocations: number
  assignAudits: number
  purchases: number
}

/** Lo que dejó una solicitud: si se vendió o cobró dos veces, se ve aquí. */
export async function rastro(requestId: string): Promise<Rastro> {
  return conDb(async (db) => {
    const { rows } = await db.query(
      `with lineas as (select ticket_id from buyer_request_lines where request_id = $1),
            pagos as (select distinct a.payment_id from payment_allocations a
                       where a.ticket_id in (select ticket_id from lineas))
       select (select count(*) from buyer_request_operations where request_id = $1)::int operations,
              (select count(*) from tickets where id in (select ticket_id from lineas)
                 and client_id is not null)::int sold,
              (select count(*) from pagos)::int payments,
              (select coalesce(sum(total_amount), 0) from payments where id in (select payment_id from pagos))::int payments_total,
              (select count(*) from payment_allocations where ticket_id in (select ticket_id from lineas))::int allocations,
              (select count(*) from audit_logs where entity_type = 'ticket'
                 and entity_id in (select ticket_id from lineas)
                 and action = 'ticket.assign_client')::int assign_audits,
              (select count(*) from buyer_purchases where ticket_id in (select ticket_id from lineas))::int purchases`,
      [requestId],
    )
    const row = rows[0]
    return {
      operations: row.operations,
      sold: row.sold,
      payments: row.payments,
      paymentsTotal: row.payments_total,
      allocations: row.allocations,
      assignAudits: row.assign_audits,
      purchases: row.purchases,
    }
  })
}

/** El cliente que tiene hoy una boleta (por su número diario). */
export async function clienteDe(ticketIds: string[], diario: string, refs: SeedRefs) {
  return conDb(async (db) => {
    const { rows } = await db.query<{ id: string; client_id: string | null }>(
      `select id, client_id from tickets where id = any($1::uuid[]) and daily_number = $2
          and raffle_id = $3`,
      [ticketIds, diario, refs.raffleId],
    )
    return rows[0]!
  })
}

/** El vendedor 2 libera una boleta sin abonos (D-169). */
export async function liberar(ticketId: string, clientId: string): Promise<void> {
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const { error } = await seller.rpc('release_ticket_client', {
    p_ticket_id: ticketId,
    p_expected_client_id: clientId,
    p_reason: 'Prueba E2E: el cliente ya no la quiere',
  })
  if (error) throw new Error(error.message)
}

/** El vendedor 2 le pone otro cliente —nuevo, suyo— a una boleta sin abonos (D-168). */
export async function cambiarCliente(ticketId: string, clientId: string): Promise<string> {
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const refs = await conDb(async (db) => {
    const { rows } = await db.query<{ organization_id: string; seller_id: string }>(
      'select organization_id, seller_id from tickets where id = $1',
      [ticketId],
    )
    return rows[0]!
  })
  const { data, error } = await seller
    .from('clients')
    .insert({
      organization_id: refs.organization_id,
      seller_id: refs.seller_id,
      name: `Otro cliente E2E compartir ${Date.now().toString(36)}`,
      phone: '3005550101',
    })
    .select('id')
    .single()
  if (error) throw new Error(error.message)
  const { error: reassign } = await seller.rpc('reassign_ticket_client', {
    p_ticket_id: ticketId,
    p_expected_client_id: clientId,
    p_new_client_id: data.id,
    p_reason: 'Prueba E2E: era de otra persona',
  })
  if (reassign) throw new Error(reassign.message)
  return data.id
}

/** El vendedor 2 registra un abono después, por su RPC de siempre. */
export async function abonar(clientId: string, ticketId: string, amount: number): Promise<void> {
  const seller = await signedInClient(ACCOUNTS.otherSeller)
  const { error } = await seller.rpc('register_payment', {
    p_operation_id: crypto.randomUUID(),
    p_confirm_new: true,
    p_client_id: clientId,
    p_total_amount: amount,
    p_allocations: [{ ticket_id: ticketId, amount }],
    p_payment_date: new Date().toISOString().slice(0, 10),
    p_payment_method: 'cash',
  })
  if (error) throw new Error(error.message)
}

/**
 * La huella del PNG que va a verse: los bytes de la respuesta de la ruta, que
 * son los del `Blob` que la vista pinta, descarga y comparte (`usePosterImage`).
 * Se lee en la red porque la CSP de la página —`connect-src` sin `blob:`— no
 * deja releer el `blob:` desde la página. Se llama ANTES del clic que la pide.
 */
export function huellaDeLaImagen(page: Page): Promise<string> {
  return page
    .waitForResponse(
      (response) =>
        response.url().includes('/api/promo-poster/client') &&
        response.status() === 200 &&
        (response.headers()['content-type'] ?? '').startsWith('image/png'),
      { timeout: 60_000 },
    )
    .then((response) => response.body())
    .then((bytes) => createHash('sha256').update(bytes).digest('hex'))
}

export function huellaDeBytes(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex')
}

/** Las acciones del servidor que salen de la página: confirmar es una, reintentar la imagen no. */
export function contarAcciones(page: Page): { readonly count: number } {
  const counter = { count: 0 }
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.headers()['next-action']) counter.count += 1
  })
  return counter
}
