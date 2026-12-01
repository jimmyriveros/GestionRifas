import { expect, type Page } from '@playwright/test'
import { Client as PgClient } from 'pg'

import { formatCOP } from '../../src/lib/money'
import { DB_URL, loadSeedRefs, serviceClient, setBuyerPortalFlag, type SeedRefs } from './db-setup'

/**
 * Los dos catálogos de las suites del carrito de quien no ingresó (D-266):
 *
 *   · DOS números: el de vendedor2 en la rifa del seed (Diario y Semanal, de
 *     cuatro cifras), con 14 boletas propias, como `portal-comprador-movil`.
 *   · UN número: una rifa «(e2e)» de tres cifras en «Rifas Control», con el
 *     catálogo de su vendedor y dos boletas, `007` y `101` —el cero de delante
 *     tiene que llegar entero a la pantalla—.
 *
 * Guarda las dos membresías como estaban y las devuelve al final, con todo lo que
 * la suite creó: boletas, la rifa, cuentas de comprador y sus carritos.
 */

export const EMAIL_DOMAIN = '@carrito-e2e.test'
export const PASSWORD = 'CarritoE2E2026'
export const ONE_NUMBER_PRICE = 50000

export type CartFixture = {
  refs: SeedRefs
  slug: string
  oneSlug: string
  daily: string
  weeklies: string[]
  sellerName: string
  raffleName: string
  ticketPrice: number
  oneRaffleId: string
  oneSellerId: string
  controlOrgId: string
  portalBefore: boolean
  memberships: { profileId: string; organizationId: string; before: Record<string, unknown> }[]
  tickets: string[]
}

async function withDb<T>(fn: (db: PgClient) => Promise<T>): Promise<T> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    return await fn(db)
  } finally {
    await db.end()
  }
}

export async function mountCartCatalogs(tag: string): Promise<CartFixture> {
  const refs = await loadSeedRefs()
  const portalBefore = await setBuyerPortalFlag(true)
  const slug = `carrito-e2e-${tag}-d4x7`
  const oneSlug = `carrito-e2e-${tag}-u1n3`
  const daily = String(5100 + Math.floor(Math.random() * 800))
  const weeklies = Array.from({ length: 14 }, (_, index) => String(9601 + index))

  return withDb(async (db) => {
    const memberships: CartFixture['memberships'] = []
    const tickets: string[] = []

    const { rows: control } = await db.query<{ org: string; owner: string; seller: string }>(
      `select o.id as org,
              (select m.profile_id from memberships m where m.organization_id = o.id and m.role = 'owner' limit 1) as owner,
              (select p.id from profiles p where p.email = 'vendedor@control.test') as seller
         from organizations o where o.name = 'Rifas Control'`,
    )
    const { org: controlOrgId, owner: controlOwnerId, seller: oneSellerId } = control[0]!

    const { rows: info } = await db.query<{ seller: string; raffle: string; price: string }>(
      `select (select full_name from profiles where id = $1) as seller,
              r.name as raffle, r.ticket_price::text as price
         from raffles r where r.id = $2`,
      [refs.otherSellerId, refs.raffleId],
    )

    for (const [profileId, organizationId] of [
      [refs.otherSellerId, refs.organizationId],
      [oneSellerId, controlOrgId],
    ] as const) {
      const { rows } = await db.query(
        `select public_slug, public_catalog_enabled, public_whatsapp_number, public_raffle_id
           from memberships where profile_id = $1 and organization_id = $2`,
        [profileId, organizationId],
      )
      memberships.push({ profileId, organizationId, before: rows[0]! })
    }

    for (const weekly of weeklies) {
      const { rows } = await db.query<{ id: string }>(
        `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                              weekly_number, inventory_status)
         values ($1, $2, $3, $4, $5, $6, 'available') returning id`,
        [refs.organizationId, refs.raffleId, refs.otherSellerId, refs.ownerId, daily, weekly],
      )
      tickets.push(rows[0]!.id)
    }
    await db.query(
      `update memberships set public_slug = $3, public_catalog_enabled = true,
              public_whatsapp_number = '573009990033', public_raffle_id = $4
        where profile_id = $1 and organization_id = $2`,
      [refs.otherSellerId, refs.organizationId, slug, refs.raffleId],
    )

    const { rows: raffle } = await db.query<{ id: string }>(
      `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by,
                            number_group_count, first_group_name, first_group_digits,
                            second_group_name, second_group_digits)
       values ($1, $2, $3, 'active', current_date, current_date + 60, $4, 1, 'Número', 3, null, null)
       returning id`,
      [controlOrgId, `Rifa carrito ${tag} (e2e)`, ONE_NUMBER_PRICE, controlOwnerId],
    )
    const oneRaffleId = raffle[0]!.id
    for (const number of ['007', '101']) {
      const { rows } = await db.query<{ id: string }>(
        `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                              inventory_status)
         values ($1, $2, $3, $4, $5, 'available') returning id`,
        [controlOrgId, oneRaffleId, oneSellerId, controlOwnerId, number],
      )
      tickets.push(rows[0]!.id)
    }
    await db.query(
      `update memberships set public_slug = $3, public_catalog_enabled = true,
              public_whatsapp_number = '573009990044', public_raffle_id = $4
        where profile_id = $1 and organization_id = $2`,
      [oneSellerId, controlOrgId, oneSlug, oneRaffleId],
    )

    return {
      refs,
      slug,
      oneSlug,
      daily,
      weeklies,
      sellerName: info[0]!.seller,
      raffleName: info[0]!.raffle,
      ticketPrice: Number(info[0]!.price),
      oneRaffleId,
      oneSellerId,
      controlOrgId,
      portalBefore,
      memberships,
      tickets,
    }
  })
}

export async function unmountCartCatalogs(fixture: CartFixture): Promise<void> {
  const svc = serviceClient()
  const authIds = await withDb(async (db) => {
    const { rows: cuentas } = await db.query<{ id: string; auth_user_id: string }>(
      `select b.id, b.auth_user_id from buyer_accounts b join auth.users u on u.id = b.auth_user_id
        where u.email like '%' || $1`,
      [EMAIL_DOMAIN],
    )
    const accountIds = cuentas.map((c) => c.id)
    await db.query('begin')
    try {
      const { rows: requests } = await db.query<{ id: string }>(
        'select id from buyer_requests where buyer_account_id = any($1::uuid[])',
        [accountIds],
      )
      const requestIds = requests.map((r) => r.id)
      await db.query(
        `delete from push_outbox where notification_id in
           (select id from notifications where entity_id = any($1::uuid[]))`,
        [requestIds],
      )
      await db.query('delete from notifications where entity_id = any($1::uuid[])', [requestIds])
      await db.query('delete from buyer_line_resolutions where request_id = any($1::uuid[])', [
        requestIds,
      ])
      await db.query('delete from buyer_request_lines where request_id = any($1::uuid[])', [
        requestIds,
      ])
      await db.query('delete from buyer_requests where id = any($1::uuid[])', [requestIds])
      await db.query(
        'delete from buyer_cart_items where cart_id in (select id from buyer_carts where buyer_account_id = any($1::uuid[]))',
        [accountIds],
      )
      await db.query('delete from buyer_carts where buyer_account_id = any($1::uuid[])', [
        accountIds,
      ])
      for (const table of ['buyer_consents', 'buyer_account_events', 'buyer_identifiers']) {
        await db.query(`delete from ${table} where buyer_account_id = any($1::uuid[])`, [
          accountIds,
        ])
      }
      await db.query('delete from buyer_accounts where id = any($1::uuid[])', [accountIds])
      for (const membership of fixture.memberships) {
        await db.query(
          `update memberships set public_slug = $1, public_catalog_enabled = $2,
                  public_whatsapp_number = $3, public_raffle_id = $4
            where profile_id = $5 and organization_id = $6`,
          [
            membership.before.public_slug,
            membership.before.public_catalog_enabled,
            membership.before.public_whatsapp_number,
            membership.before.public_raffle_id,
            membership.profileId,
            membership.organizationId,
          ],
        )
      }
      await db.query('delete from ticket_holds where ticket_id = any($1::uuid[])', [
        fixture.tickets,
      ])
      await db.query('delete from tickets where id = any($1::uuid[])', [fixture.tickets])
      await db.query('delete from raffle_hold_settings where raffle_id = $1', [fixture.oneRaffleId])
      // `raffles_sync_commission` le abre su fila de ganancia al vendedor al crear la rifa.
      await db.query('delete from commission_ledger where raffle_id = $1', [fixture.oneRaffleId])
      await db.query('delete from seller_commissions where raffle_id = $1', [fixture.oneRaffleId])
      await db.query(
        `delete from audit_logs where entity_id = any($1::uuid[]) or new_values ->> 'raffle_id' = $2`,
        [[fixture.oneRaffleId, ...fixture.tickets], fixture.oneRaffleId],
      )
      await db.query('delete from raffles where id = $1', [fixture.oneRaffleId])
      await db.query('commit')
    } catch (error) {
      await db.query('rollback')
      throw error
    }
    const { rows: users } = await db.query<{ id: string }>(
      `select id from auth.users where email like '%' || $1`,
      [EMAIL_DOMAIN],
    )
    return users.map((u) => u.id)
  })
  for (const id of authIds) await svc.auth.admin.deleteUser(id)
  await setBuyerPortalFlag(fixture.portalBefore)
}

/** Lo elegido sin sesión, escrito directo en el navegador: así una lista larga no cuesta 14 clics. */
export async function seedLocalCart(
  page: Page,
  slug: string,
  items: { daily: string; weekly: string | null }[],
): Promise<void> {
  await page.goto(`/catalogo/${slug}`)
  await page.evaluate(
    ([key, value]) => window.localStorage.setItem(key!, value!),
    [`rifas:carrito:${slug}`, JSON.stringify(items)],
  )
}

export async function overflowX(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
}

/** Las solicitudes y las reservas públicas de una cuenta: registrarse o ingresar no crea ninguna. */
export async function requestsAndReservations(
  email: string,
): Promise<{ requests: number; holds: number }> {
  return withDb(async (db) => {
    const { rows } = await db.query<{ requests: number; holds: number }>(
      `select (select count(*)::int from buyer_requests r join buyer_accounts b on b.id = r.buyer_account_id
                where b.email = $1) as requests,
              (select count(*)::int from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
                 join buyer_requests r on r.id = l.request_id join buyer_accounts b on b.id = r.buyer_account_id
                where b.email = $1) as holds`,
      [email],
    )
    return rows[0]!
  })
}

/** El mismo formato de la pantalla: `$120.000`. */
export const money = formatCOP

export async function expectNoOverflow(page: Page): Promise<void> {
  expect(await overflowX(page)).toBeLessThanOrEqual(0)
}
