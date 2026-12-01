/**
 * Purchase & Sales Experience V2, P01: la experiencia del comprador en la base
 * (D-272, 0091, BR-Y46..BR-Y58).
 *
 * Con SESIONES REALES, como `buyer-portal.test.ts`: compradores creados como los
 * crea el registro, vendedores del seed y compras enviadas por el comprador.
 * `pg` como superusuario solo prepara, mueve el reloj y comprueba (D-043).
 *
 * DATOS PROPIOS. Una rifa «(pruebas v2)» en «Rifas Demo» y otra en «Rifas
 * Control», sus boletas, dos catálogos, una cuenta de pago por vendedor y tres
 * compradores. Todo se borra al final en una transacción (I-059).
 */
import { Client as PgClient } from 'pg'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import {
  BUYER_CONSENT_VERSIONS,
  PURCHASE_STAGES,
  purchaseStage,
  type PurchaseStage,
} from '../../src/features/buyers/rules'
import {
  anonClient,
  DB_URL,
  loadSeedContext,
  serviceClient,
  signInAs,
  USERS,
  type Client,
} from './helpers'

const RIFA = 'Rifa Compra V2 (pruebas v2)'
const RIFA_CTL = 'Rifa Compra V2 Control (pruebas v2)'
const SLUG = 'pruebas-v2-uno'
const SLUG_CTL = 'pruebas-v2-control'
const SLUGS = [SLUG, SLUG_CTL]
const EMAIL_DOMAIN = '@compra-v2-pruebas.test'
const PASSWORD = 'CompraV2Pruebas2026'
const LABEL = 'Etiqueta privada pruebas v2'
const PRICE = 120000

type Buyer = { client: Client; authId: string; accountId: string; email: string }

let db: PgClient
let ctx: Awaited<ReturnType<typeof loadSeedContext>>
let seller1: Client
let otherOrgSeller: Client
let owner: Client
let raffleId: string
let raffleCtlId: string
let ana: Buyer
let beto: Buyer
let caro: Buyer
let seq = 0
/** El siguiente número diario libre: cada prueba usa boletas propias. */
let nextDaily = 1
const svc = serviceClient()

// ---------------------------------------------------------------------------
// Preparación
// ---------------------------------------------------------------------------

async function crearComprador(nombre: string, phone: string): Promise<Buyer> {
  seq += 1
  const email = `v2-${Date.now()}-${seq}${EMAIL_DOMAIN}`
  const created = await svc.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: false,
    user_metadata: { rifas_account: 'buyer', full_name: nombre },
  })
  if (created.error || !created.data.user) throw new Error(created.error?.message)
  const authId = created.data.user.id
  const registered = await svc.rpc('buyer_register_account', {
    p_auth_user_id: authId,
    p_full_name: nombre,
    p_phone: phone,
    p_phone_country: 'CO',
    p_terms_version: BUYER_CONSENT_VERSIONS.terms,
    p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    p_marketing: false,
  })
  if (registered.error) throw new Error(registered.error.message)
  const confirmed = await svc.auth.admin.updateUserById(authId, { email_confirm: true })
  if (confirmed.error) throw new Error(confirmed.error.message)
  const client = anonClient()
  const login = await client.auth.signInWithPassword({ email, password: PASSWORD })
  if (login.error) throw new Error(login.error.message)
  return { client, authId, accountId: registered.data as string, email }
}

async function nuevaRifa(orgId: string, nombre: string, createdBy: string) {
  const { rows } = await db.query(
    `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by,
                          number_group_count, first_group_name, first_group_digits,
                          second_group_name, second_group_digits)
     values ($1, $2, $4, 'active', current_date, current_date + 60, $3, 2, 'Diario', 4, 'Semanal', 4)
     returning id`,
    [orgId, nombre, createdBy, PRICE],
  )
  return rows[0].id as string
}

async function boletas(
  raffle: string,
  orgId: string,
  sellerId: string,
  createdBy: string,
  n: number,
) {
  await db.query(
    `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                          weekly_number, inventory_status)
     select $1, $2, $3, $4, lpad(n::text, 4, '0'), '0001', 'available'
       from generate_series(1, $5::int) n`,
    [orgId, raffle, sellerId, createdBy, n],
  )
}

async function catalogo(sellerId: string, orgId: string, slug: string, raffle: string) {
  await db.query(
    `update memberships
        set public_slug = $3, public_catalog_enabled = true, public_whatsapp_number = '573001112233',
            public_raffle_id = $4
      where profile_id = $1 and organization_id = $2`,
    [sellerId, orgId, slug, raffle],
  )
}

/** `cantidad` números diarios que ninguna otra prueba ha usado. */
function diarios(cantidad: number): string[] {
  const out: string[] = []
  for (let i = 0; i < cantidad; i += 1) {
    out.push(String(nextDaily).padStart(4, '0'))
    nextDaily += 1
  }
  return out
}

/** Agrega boletas y envía el carrito: la compra queda en proceso. */
async function compra(buyer: Buyer, numeros: string[], slug = SLUG) {
  let cartId: string | null = null
  for (const daily of numeros) {
    const { data, error } = await buyer.client.rpc('buyer_cart_add', {
      p_slug: slug,
      p_daily: daily,
      p_weekly: '0001',
    })
    if (error) throw new Error(error.message)
    const row = data![0] as { outcome: string; cart_id: string | null }
    if (row.outcome !== 'added') throw new Error(`No se agregó ${daily}: ${row.outcome}`)
    cartId = row.cart_id
  }
  const { data, error } = await buyer.client.rpc('buyer_submit_cart', {
    p_cart_id: cartId!,
    p_request_key: crypto.randomUUID(),
  })
  if (error) throw new Error(error.message)
  const row = data![0] as { outcome: string; request_id: string | null }
  if (row.outcome !== 'submitted' || !row.request_id) throw new Error(`Envío: ${row.outcome}`)
  return row.request_id
}

async function lineas(requestId: string) {
  const { rows } = await db.query<{ id: string }>(
    'select id from buyer_request_lines where request_id = $1 order by position',
    [requestId],
  )
  return rows.map((r) => r.id)
}

async function atender(
  seller: Client,
  requestId: string,
  lines: { line_id: string; action: 'assign' | 'return'; amount?: number }[],
) {
  const assigns = lines.some((l) => l.action === 'assign')
  const { rows: fijado } = await db.query<{ client_id: string | null }>(
    'select client_id from buyer_requests where id = $1',
    [requestId],
  )
  const { rows: vinculo } = await db.query<{ client_id: string }>(
    `select k.client_id from buyer_client_links k
       join buyer_requests r on r.buyer_account_id = k.buyer_account_id and r.seller_id = k.seller_id
      where r.id = $1 and k.status = 'active'`,
    [requestId],
  )
  const linked = fijado[0]?.client_id ?? vinculo[0]?.client_id
  return seller.rpc('seller_process_buyer_request', {
    p_request_id: requestId,
    p_operation_id: crypto.randomUUID(),
    p_lines: lines,
    p_client_mode: assigns ? (linked ? 'linked' : 'new') : undefined,
    p_client_id: assigns && linked ? linked : undefined,
    p_payment_method: 'transfer',
  })
}

/** El vendedor devuelve lo que quede pendiente: la compra deja de contar para los límites. */
/**
 * Con el pago avisado, una boleta solo vuelve al catálogo con una resolución
 * (V2-P-18, 0099): para limpiar, «Cancelación acordada» sin dinero recibido.
 */
async function resolverSinVenta(seller: Client, requestId: string, lineIds: string[]) {
  for (const lineId of lineIds) {
    const { error } = await seller.rpc('seller_resolve_without_sale', {
      p_request_id: requestId,
      p_operation_id: crypto.randomUUID(),
      p_line_id: lineId,
      p_kind: 'agreed_cancellation',
      p_reason: 'Limpieza de la prueba',
      p_no_money: true,
    })
    if (error) throw new Error(error.message)
  }
}

async function tienePagoAvisado(requestId: string) {
  const { rows } = await db.query<{ declared: boolean }>(
    'select payment_declared_at is not null as declared from buyer_requests where id = $1',
    [requestId],
  )
  return rows[0]?.declared ?? false
}

async function devolverPendientes(requestId: string) {
  const { rows } = await db.query<{ id: string }>(
    "select id from buyer_request_lines where request_id = $1 and status = 'pending'",
    [requestId],
  )
  if (rows.length === 0) return
  if (await tienePagoAvisado(requestId)) {
    await resolverSinVenta(
      seller1,
      requestId,
      rows.map((l) => l.id),
    )
    return
  }
  const { error } = await atender(
    seller1,
    requestId,
    rows.map((l) => ({ line_id: l.id, action: 'return' as const })),
  )
  if (error) throw new Error(error.message)
}

async function progreso(buyer: Client, requestId: string) {
  const { data, error } = await buyer.rpc('buyer_purchase_progress', { p_request_id: requestId })
  if (error) throw new Error(error.message)
  return data?.[0]
}

async function declarar(buyer: Client, requestId: string, key = crypto.randomUUID()) {
  const { data, error } = await buyer.rpc('buyer_declare_payment', {
    p_request_id: requestId,
    p_report_key: key,
  })
  if (error) throw new Error(error.message)
  return data![0]!
}

async function cancelar(buyer: Client, requestId: string) {
  const { data, error } = await buyer.rpc('buyer_cancel_request', { p_request_id: requestId })
  if (error) throw new Error(error.message)
  return data![0]!
}

/** Vence la reserva de una compra, como lo haría el reloj. */
async function vencer(requestId: string) {
  await db.query(
    `update ticket_holds h set started_at = now() - interval '2 hours', expires_at = now() - interval '1 minute'
       from buyer_request_lines l where l.request_id = $1 and h.id = l.hold_id and h.ended_at is null`,
    [requestId],
  )
  await db.query(
    `update buyer_requests set submitted_at = now() - interval '2 hours', expires_at = now() - interval '1 minute'
      where id = $1`,
    [requestId],
  )
}

/** Vence el plazo de revisión de una compra con el pago declarado. */
async function vencerRevision(requestId: string) {
  await db.query(
    `update buyer_requests
        set submitted_at = now() - interval '3 days',
            payment_declared_at = now() - interval '2 days',
            review_due_at = now() - interval '1 minute',
            expires_at = now() - interval '1 minute'
      where id = $1`,
    [requestId],
  )
}

async function avisos(requestId: string, kind: string) {
  const { rows } = await db.query<{ n: string }>(
    'select count(*) n from notifications where entity_id = $1 and kind = $2',
    [requestId, kind],
  )
  return Number(rows[0]!.n)
}

async function dinero() {
  const { rows } = await db.query<{ pagos: string; asignaciones: string; abonado: string }>(
    `select (select count(*) from payments) pagos,
            (select count(*) from payment_allocations) asignaciones,
            (select coalesce(sum(paid_amount), 0) from tickets) abonado`,
  )
  return rows[0]
}

/** Si una boleta sale hoy en el catálogo público. */
async function enCatalogo(daily: string, slug = SLUG) {
  const { data, error } = await svc.rpc('public_catalog_tickets', {
    p_slug: slug,
    p_search: daily,
  })
  if (error) throw new Error(error.message)
  return (data ?? []).some((t) => t.daily_number === daily)
}

async function limpiar() {
  const { rows } = await db.query<{ id: string }>(
    'select id from raffles where name = any($1::text[])',
    [[RIFA, RIFA_CTL]],
  )
  const rifas = rows.map((row) => row.id)
  const { rows: compradores } = await db.query<{ id: string; auth_user_id: string }>(
    `select b.id, b.auth_user_id from buyer_accounts b
       join auth.users u on u.id = b.auth_user_id
      where u.email like '%' || $1`,
    [EMAIL_DOMAIN],
  )
  const buyerIds = compradores.map((c) => c.id)
  const authIds = compradores.map((c) => c.auth_user_id)
  const { rows: requests } = await db.query<{ id: string }>(
    'select id from buyer_requests where buyer_account_id = any($1::uuid[]) or raffle_id = any($2::uuid[])',
    [buyerIds, rifas],
  )
  const requestIds = requests.map((r) => r.id)
  const sellers = [ctx.ids.seller1, ctx.ids.otherOrgSeller]

  await db.query('begin')
  try {
    await db.query(
      `update memberships set public_slug = null, public_catalog_enabled = false,
              public_whatsapp_number = null, public_raffle_id = null
        where public_slug = any($1::text[]) or public_raffle_id = any($2::uuid[])`,
      [SLUGS, rifas],
    )
    await db.query(
      `delete from push_outbox where notification_id in
         (select id from notifications where entity_id = any($1::uuid[])
             or entity_id in (select id from tickets where raffle_id = any($2::uuid[])))`,
      [requestIds, rifas],
    )
    await db.query(
      `delete from notifications where entity_id = any($1::uuid[])
          or entity_id in (select id from tickets where raffle_id = any($2::uuid[]))`,
      [requestIds, rifas],
    )
    await db.query('delete from buyer_payment_reports where buyer_account_id = any($1::uuid[])', [
      buyerIds,
    ])
    await db.query(
      'delete from buyer_purchases where buyer_account_id = any($1::uuid[]) or raffle_id = any($2::uuid[])',
      [buyerIds, rifas],
    )
    await db.query('delete from buyer_client_links where buyer_account_id = any($1::uuid[])', [
      buyerIds,
    ])
    await db.query('delete from buyer_request_operations where request_id = any($1::uuid[])', [
      requestIds,
    ])
    await db.query('delete from buyer_line_resolutions where request_id = any($1::uuid[])', [
      requestIds,
    ])
    await db.query('delete from buyer_request_lines where request_id = any($1::uuid[])', [
      requestIds,
    ])
    await db.query('delete from buyer_requests where id = any($1::uuid[])', [requestIds])
    await db.query(
      'delete from buyer_cart_items where cart_id in (select id from buyer_carts where buyer_account_id = any($1::uuid[]))',
      [buyerIds],
    )
    await db.query('delete from buyer_carts where buyer_account_id = any($1::uuid[])', [buyerIds])
    for (const tabla of ['buyer_consents', 'buyer_account_events', 'buyer_identifiers']) {
      await db.query(`delete from ${tabla} where buyer_account_id = any($1::uuid[])`, [buyerIds])
    }
    await db.query('delete from buyer_accounts where id = any($1::uuid[])', [buyerIds])
    if (rifas.length > 0) {
      await db.query('delete from ticket_holds where raffle_id = any($1::uuid[])', [rifas])
      const { rows: pagos } = await db.query<{ id: string }>(
        `select distinct payment_id as id from payment_allocations where ticket_id in
           (select id from tickets where raffle_id = any($1::uuid[]))`,
        [rifas],
      )
      const paymentIds = pagos.map((p) => p.id)
      await db.query('delete from payment_allocations where payment_id = any($1::uuid[])', [
        paymentIds,
      ])
      await db.query('delete from payments where id = any($1::uuid[])', [paymentIds])
      await db.query(
        `delete from audit_logs where entity_id = any($1::uuid[])
            or entity_id in (select id from tickets where raffle_id = any($2::uuid[]))`,
        [paymentIds, rifas],
      )
      await db.query('delete from tickets where raffle_id = any($1::uuid[])', [rifas])
      await db.query(
        'delete from raffle_public_reservation_settings where raffle_id = any($1::uuid[])',
        [rifas],
      )
      await db.query('delete from commission_ledger where raffle_id = any($1::uuid[])', [rifas])
      await db.query('delete from seller_commissions where raffle_id = any($1::uuid[])', [rifas])
      await db.query('delete from raffles where id = any($1::uuid[])', [rifas])
    }
    const { rows: clientes } = await db.query<{ id: string }>(
      `select id from clients where email like '%' || $1`,
      [EMAIL_DOMAIN],
    )
    const clientIds = clientes.map((c) => c.id)
    await db.query('delete from clients where id = any($1::uuid[])', [clientIds])
    await db.query(
      `delete from audit_logs where entity_id = any($1::uuid[])
          or (entity_type in ('buyer_request', 'buyer_client_link', 'ticket')
              and (new_values ->> 'buyer_account_id') = any($2::text[]))
          or new_values ->> 'raffle_id' = any($3::text[])
          or (entity_type = 'payment_account' and entity_id in
                (select id from seller_payment_accounts where seller_id = any($4::uuid[])))`,
      [[...requestIds, ...rifas, ...clientIds], buyerIds, rifas, sellers],
    )
    await db.query('delete from seller_payment_accounts where seller_id = any($1::uuid[])', [
      sellers,
    ])
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  }
  for (const id of authIds) await svc.auth.admin.deleteUser(id)
}

beforeAll(async () => {
  db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  ctx = await loadSeedContext()
  await db.query("select set_app_feature_flag('buyer_portal', true)")
  await limpiar()

  ;[seller1, otherOrgSeller, owner] = await Promise.all([
    signInAs(USERS.seller1),
    signInAs(USERS.otherOrgSeller),
    signInAs(USERS.owner),
  ])

  raffleId = await nuevaRifa(ctx.demoOrg.id, RIFA, ctx.ids.owner)
  const { rows: ctlOwner } = await db.query(
    "select m.profile_id from memberships m where m.organization_id = $1 and m.role = 'owner'",
    [ctx.controlOrg.id],
  )
  raffleCtlId = await nuevaRifa(ctx.controlOrg.id, RIFA_CTL, ctlOwner[0].profile_id)
  await boletas(raffleId, ctx.demoOrg.id, ctx.ids.seller1, ctx.ids.owner, 200)
  await boletas(raffleCtlId, ctx.controlOrg.id, ctx.ids.otherOrgSeller, ctlOwner[0].profile_id, 20)
  await catalogo(ctx.ids.seller1, ctx.demoOrg.id, SLUG, raffleId)
  await catalogo(ctx.ids.otherOrgSeller, ctx.controlOrg.id, SLUG_CTL, raffleCtlId)

  for (const seller of [seller1, otherOrgSeller]) {
    const { error } = await seller.rpc('create_seller_payment_account', {
      p_kind: 'nequi',
      p_holder_name: 'Titular Pruebas V2',
      p_phone: '300 123 4567',
      p_label: LABEL,
    })
    if (error) throw new Error(error.message)
  }

  ana = await crearComprador('Ana Compra V2', '+573105552101')
  beto = await crearComprador('Beto Compra V2', '+573105552202')
  caro = await crearComprador('Caro Compra V2', '+573105552303')
}, 120_000)

afterAll(async () => {
  await db.query("select set_app_feature_flag('buyer_portal', true)")
  await limpiar()
  await db.end()
}, 120_000)

// ---------------------------------------------------------------------------
// La etapa visible
// ---------------------------------------------------------------------------
describe('La etapa de una compra (BR-Y46)', () => {
  it('PV-01: la función de la base y su espejo en TypeScript dicen lo mismo en todos los casos', async () => {
    const tiempos = { pasado: "now() - interval '1 hour'", futuro: "now() + interval '1 hour'" }
    const casos: {
      lines: number
      assigned: number
      returned: number
      expires: keyof typeof tiempos
      declared: boolean
      due: keyof typeof tiempos
    }[] = []
    for (const [assigned, returned] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
      [3, 0],
      [0, 3],
      [2, 1],
    ] as const) {
      for (const expires of ['pasado', 'futuro'] as const) {
        for (const declared of [false, true]) {
          for (const due of ['pasado', 'futuro'] as const) {
            casos.push({ lines: 3, assigned, returned, expires, declared, due })
          }
        }
      }
    }
    const vistos = new Set<string>()
    for (const caso of casos) {
      const { rows } = await db.query<{
        stage: PurchaseStage
        now: Date
        expires: Date
        due: Date
      }>(
        `select buyer_request_stage($1, $2, $3, ${tiempos[caso.expires]},
                                    ${caso.declared ? "now() - interval '2 hours'" : 'null'},
                                    ${caso.declared ? tiempos[caso.due] : 'null'}) stage,
                now() now, ${tiempos[caso.expires]} expires, ${tiempos[caso.due]} due`,
        [caso.lines, caso.assigned, caso.returned],
      )
      const row = rows[0]!
      const espejo = purchaseStage(
        {
          lineCount: caso.lines,
          assignedCount: caso.assigned,
          returnedCount: caso.returned,
          expiresAt: row.expires.toISOString(),
          paymentDeclaredAt: caso.declared
            ? new Date(row.now.getTime() - 7_200_000).toISOString()
            : null,
          reviewDueAt: caso.declared ? row.due.toISOString() : null,
        },
        row.now.getTime(),
      )
      expect(espejo, JSON.stringify(caso)).toBe(row.stage)
      vistos.add(row.stage)
    }
    expect([...vistos].sort()).toEqual([...PURCHASE_STAGES].sort())
  })

  it('PV-02: una compra recién iniciada está pendiente de pago; se puede declarar y cancelar', async () => {
    const id = await compra(ana, diarios(2))
    const p = await progreso(ana.client, id)
    expect(p).toMatchObject({
      stage: 'awaiting_payment',
      pending_count: 2,
      pending_value: 2 * PRICE,
      can_declare: true,
      can_cancel: true,
      catalog_open: true,
      payment_declared_at: null,
    })
    await cancelar(ana.client, id)
  })

  it('PV-03: una compra anterior a la 0091 —sin declaración ni cancelación— tiene una etapa coherente', async () => {
    const id = await compra(ana, diarios(1))
    await vencer(id)
    expect((await progreso(ana.client, id))?.stage).toBe('expired')
    // El estado de siempre no cambia: «Carritos» lo sigue viendo vencida.
    const { data } = await ana.client.rpc('buyer_request_detail', { p_request_id: id })
    expect(data?.[0]?.state).toBe('expired')
  })
})

// ---------------------------------------------------------------------------
// Declarar el pago
// ---------------------------------------------------------------------------
describe('Declarar el pago (BR-Y47..BR-Y50)', () => {
  it('PV-04: declara una vez, protege las boletas, avisa una vez y no mueve dinero', async () => {
    const numeros = diarios(2)
    const id = await compra(ana, numeros)
    const antes = await dinero()

    const r = await declarar(ana.client, id)
    expect(r.outcome).toBe('declared')
    const minutos =
      (new Date(r.review_due_at!).getTime() - new Date(r.payment_declared_at!).getTime()) / 60_000
    expect(minutos).toBe(1440)

    const p = await progreso(ana.client, id)
    expect(p).toMatchObject({ stage: 'reported', can_declare: false, can_cancel: false })

    const { rows: holds } = await db.query<{ infinito: boolean; ended: boolean }>(
      `select h.expires_at = 'infinity' infinito, h.ended_at is not null ended
         from buyer_request_lines l join ticket_holds h on h.id = l.hold_id where l.request_id = $1`,
      [id],
    )
    expect(holds).toHaveLength(2)
    expect(holds.every((h) => h.infinito && !h.ended)).toBe(true)

    const { rows: solicitud } = await db.query(
      'select expires_at = review_due_at igual, reservation_minutes from buyer_requests where id = $1',
      [id],
    )
    expect(solicitud[0]).toMatchObject({ igual: true, reservation_minutes: 15 })

    expect(await avisos(id, 'buyer_request.payment_reported')).toBe(1)
    expect(await dinero()).toEqual(antes)
    expect(await enCatalogo(numeros[0]!)).toBe(false)

    // «Carritos» del vendedor la sigue viendo abierta, y la hora que enseña es real.
    const { data: delVendedor } = await seller1.rpc('seller_buyer_request_detail', {
      p_request_id: id,
    })
    expect(delVendedor?.[0]?.state).toBe('new')
    const { rows: boleta } = await db.query<{ id: string }>(
      'select ticket_id id from buyer_request_lines where request_id = $1 limit 1',
      [id],
    )
    const { data: reservas } = await seller1.rpc('seller_ticket_reservations', {
      p_ticket_ids: [boleta[0]!.id],
    })
    expect(reservas).toHaveLength(1)
    expect(Number.isFinite(new Date(reservas![0]!.expires_at).getTime())).toBe(true)
    await devolverPendientes(id)
  })

  it('PV-05: volver a declarar —con la misma clave o con otra— no reinicia el plazo ni avisa otra vez', async () => {
    const id = await compra(ana, diarios(1))
    const key = crypto.randomUUID()
    const primera = await declarar(ana.client, id, key)
    const misma = await declarar(ana.client, id, key)
    const otra = await declarar(ana.client, id)
    expect(misma.outcome).toBe('already_declared')
    expect(otra.outcome).toBe('already_declared')
    expect(misma.review_due_at).toBe(primera.review_due_at)
    expect(otra.payment_declared_at).toBe(primera.payment_declared_at)
    expect(await avisos(id, 'buyer_request.payment_reported')).toBe(1)
    const { rows } = await db.query(
      'select count(*)::int n, max(reopened_count) reabierta from buyer_payment_reports where request_id = $1',
      [id],
    )
    expect(rows[0]).toMatchObject({ n: 1, reabierta: 2 })
    await devolverPendientes(id)
  })

  it('PV-06: dos declaraciones a la vez dejan una sola', async () => {
    const id = await compra(ana, diarios(1))
    const [a, b] = await Promise.all([declarar(ana.client, id), declarar(ana.client, id)])
    expect([a.outcome, b.outcome].sort()).toEqual(['already_declared', 'declared'])
    expect(await avisos(id, 'buyer_request.payment_reported')).toBe(1)
    await devolverPendientes(id)
  })

  it('PV-07: con la reserva vencida no declara ni protege nada; la boleta ya puede ser de otro', async () => {
    const numeros = diarios(1)
    const id = await compra(ana, numeros)
    await vencer(id)
    const r = await declarar(ana.client, id)
    expect(r.outcome).toBe('expired')
    expect((await progreso(ana.client, id))?.stage).toBe('expired')
    expect(await avisos(id, 'buyer_request.payment_reported')).toBe(0)
    expect(await enCatalogo(numeros[0]!)).toBe(true)

    // Otro comprador la pide: ya es suya, y la primera compra no la recupera.
    const deBeto = await compra(beto, numeros)
    expect((await declarar(ana.client, id)).outcome).toBe('expired')
    expect((await progreso(beto.client, deBeto))?.stage).toBe('awaiting_payment')
    await cancelar(beto.client, deBeto)
  })

  it('PV-08: vencido el plazo de revisión, requiere atención; nada se libera y el vendedor recibe UN recordatorio', async () => {
    const numeros = diarios(2)
    const id = await compra(ana, numeros)
    await declarar(ana.client, id)
    await vencerRevision(id)

    expect((await progreso(ana.client, id))?.stage).toBe('attention')
    expect(await enCatalogo(numeros[0]!)).toBe(false)
    // Nadie más la puede pedir.
    const intento = await beto.client.rpc('buyer_cart_add', {
      p_slug: SLUG,
      p_daily: numeros[0]!,
      p_weekly: '0001',
    })
    expect((intento.data![0] as { outcome: string }).outcome).toBe('unavailable')

    await db.query('select process_due_payment_reviews()')
    await db.query('select process_due_payment_reviews()')
    expect(await avisos(id, 'buyer_request.review_overdue')).toBe(1)

    // El vendedor la resuelve: asigna una con su dinero y devuelve la otra, esta
    // con su resolución porque el pago está avisado (V2-P-18, 0099).
    const [l1, l2] = await lineas(id)
    const { error } = await atender(seller1, id, [
      { line_id: l1!, action: 'assign', amount: PRICE },
    ])
    await resolverSinVenta(seller1, id, [l2!])
    expect(error).toBeNull()
    expect((await progreso(ana.client, id))?.stage).toBe('confirmed')
    const { rows } = await db.query(
      'select resolution from buyer_payment_reports where request_id = $1',
      [id],
    )
    expect(rows[0]?.resolution).toBe('attended')
    expect(await enCatalogo(numeros[1]!)).toBe(true)
  })

  it('PV-09: atendida en parte, sigue por confirmar lo que queda', async () => {
    const id = await compra(caro, diarios(2))
    await declarar(caro.client, id)
    const [l1] = await lineas(id)
    const { error } = await atender(seller1, id, [{ line_id: l1!, action: 'assign', amount: 0 }])
    expect(error).toBeNull()
    const p = await progreso(caro.client, id)
    expect(p).toMatchObject({ stage: 'reported', pending_count: 1, can_cancel: false })
    const { rows } = await db.query(
      'select resolved_at from buyer_payment_reports where request_id = $1',
      [id],
    )
    expect(rows[0]?.resolved_at).toBeNull()
    const [, l2] = await lineas(id)
    await resolverSinVenta(seller1, id, [l2!])
  })

  it('PV-10: el plazo de revisión es el de la rifa, y lo cambia quien cambia la reserva', async () => {
    const denegado = await seller1.rpc('set_raffle_payment_review_minutes', {
      p_raffle_id: raffleId,
      p_review_minutes: 120,
    })
    expect(denegado.error).not.toBeNull()
    const fuera = await owner.rpc('set_raffle_payment_review_minutes', {
      p_raffle_id: raffleId,
      p_review_minutes: 30,
    })
    expect(fuera.error?.message).toContain('entre 1 hora y 7 días')

    const cambio = await owner.rpc('set_raffle_payment_review_minutes', {
      p_raffle_id: raffleId,
      p_review_minutes: 120,
    })
    expect(cambio.error).toBeNull()
    expect(cambio.data?.[0]).toMatchObject({ review_minutes: 120, is_default: false })

    const id = await compra(beto, diarios(1))
    const r = await declarar(beto.client, id)
    const minutos =
      (new Date(r.review_due_at!).getTime() - new Date(r.payment_declared_at!).getTime()) / 60_000
    expect(minutos).toBe(120)
    const [l1] = await lineas(id)
    await resolverSinVenta(seller1, id, [l1!])
    await db.query('delete from raffle_public_reservation_settings where raffle_id = $1', [
      raffleId,
    ])
  })
})

// ---------------------------------------------------------------------------
// Cancelar
// ---------------------------------------------------------------------------
describe('Cancelar una compra (BR-Y51)', () => {
  it('PV-11: pendiente de pago se cancela; las boletas vuelven al catálogo y queda la traza', async () => {
    const numeros = diarios(2)
    const id = await compra(ana, numeros)
    expect(await enCatalogo(numeros[0]!)).toBe(false)

    const r = await cancelar(ana.client, id)
    expect(r).toMatchObject({ outcome: 'cancelled', released_count: 2 })
    const p = await progreso(ana.client, id)
    expect(p).toMatchObject({ stage: 'cancelled', cancelled_by: 'buyer', can_cancel: false })
    expect(await enCatalogo(numeros[0]!)).toBe(true)
    expect(await enCatalogo(numeros[1]!)).toBe(true)

    const { rows } = await db.query(
      `select (select count(*)::int from buyer_request_lines where request_id = $1 and status = 'returned') devueltas,
              (select count(*)::int from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
                where l.request_id = $1 and h.end_reason = 'returned') cerrados,
              (select count(*)::int from audit_logs where entity_id = $1 and action = 'buyer_request.cancel') auditoria,
              (select returned_count from buyer_requests where id = $1) contador`,
      [id],
    )
    expect(rows[0]).toEqual({ devueltas: 2, cerrados: 2, auditoria: 1, contador: 2 })
    expect(await avisos(id, 'buyer_request.cancelled')).toBe(1)

    expect((await cancelar(ana.client, id)).outcome).toBe('already_cancelled')
    expect(await avisos(id, 'buyer_request.cancelled')).toBe(1)
  })

  it('PV-12: con el pago declarado, con algo asignado o vencida, no se cancela', async () => {
    const declarada = await compra(ana, diarios(1))
    await declarar(ana.client, declarada)
    expect((await cancelar(ana.client, declarada)).outcome).toBe('declared')
    expect((await progreso(ana.client, declarada))?.stage).toBe('reported')

    const parcial = await compra(beto, diarios(2))
    const [l1] = await lineas(parcial)
    await atender(seller1, parcial, [{ line_id: l1!, action: 'assign', amount: 0 }])
    expect((await cancelar(beto.client, parcial)).outcome).toBe('has_assigned')

    const vencida = await compra(caro, diarios(1))
    await vencer(vencida)
    expect((await cancelar(caro.client, vencida)).outcome).toBe('expired')

    for (const [vendedor, id] of [
      [seller1, declarada],
      [seller1, parcial],
    ] as const) {
      const { rows } = await db.query<{ id: string }>(
        "select id from buyer_request_lines where request_id = $1 and status = 'pending'",
        [id],
      )
      if (await tienePagoAvisado(id)) {
        await resolverSinVenta(
          vendedor,
          id,
          rows.map((l) => l.id),
        )
      } else {
        await atender(
          vendedor,
          id,
          rows.map((l) => ({ line_id: l.id, action: 'return' as const })),
        )
      }
    }
  })

  it('PV-13: cancelar y confirmar a la vez dejan la compra en UN estado coherente', async () => {
    for (let ronda = 0; ronda < 4; ronda += 1) {
      const id = await compra(ana, diarios(1))
      const [l1] = await lineas(id)
      const [cancelada, atendida] = await Promise.all([
        cancelar(ana.client, id),
        atender(seller1, id, [{ line_id: l1!, action: 'assign', amount: PRICE }]),
      ])
      const { rows } = await db.query<{
        status: string
        assigned_count: number
        returned_count: number
        cancelled: boolean
        vendida: boolean
      }>(
        `select l.status, r.assigned_count, r.returned_count, r.cancelled_at is not null cancelled,
                t.inventory_status = 'assigned' vendida
           from buyer_requests r
           join buyer_request_lines l on l.request_id = r.id
           join tickets t on t.id = l.ticket_id
          where r.id = $1`,
        [id],
      )
      const row = rows[0]!
      if (cancelada.outcome === 'cancelled') {
        expect(atendida.error).not.toBeNull()
        expect(row).toMatchObject({
          status: 'returned',
          returned_count: 1,
          cancelled: true,
          vendida: false,
        })
      } else {
        expect(atendida.error).toBeNull()
        expect(row).toMatchObject({
          status: 'assigned',
          assigned_count: 1,
          cancelled: false,
          vendida: true,
        })
      }
    }
  })

  it('PV-14: cancelar y declarar a la vez: gana uno, y el otro lo dice', async () => {
    const id = await compra(beto, diarios(1))
    const [cancelada, declarada] = await Promise.all([
      cancelar(beto.client, id),
      declarar(beto.client, id),
    ])
    const etapa = (await progreso(beto.client, id))?.stage
    if (cancelada.outcome === 'cancelled') {
      expect(declarada.outcome).toBe('closed')
      expect(etapa).toBe('cancelled')
    } else {
      expect(cancelada.outcome).toBe('declared')
      expect(declarada.outcome).toBe('declared')
      expect(etapa).toBe('reported')
      const [l1] = await lineas(id)
      await resolverSinVenta(seller1, id, [l1!])
    }
  })
})

// ---------------------------------------------------------------------------
// Las cuentas para pagar y el abono posterior
// ---------------------------------------------------------------------------
describe('Las cuentas del vendedor y el abono de una boleta (BR-Y54, BR-Y55)', () => {
  it('PV-15: da las cuentas mientras la compra tiene boletas pendientes, también atendida en parte', async () => {
    const id = await compra(ana, diarios(2))
    const cuentas = async () =>
      (await ana.client.rpc('buyer_payable_accounts', { p_request_id: id })).data ?? []

    expect(await cuentas()).toHaveLength(1)
    expect(JSON.stringify(await cuentas())).not.toContain(LABEL)
    expect(Object.keys((await cuentas())[0]!)).not.toContain('id')

    const [l1, l2] = await lineas(id)
    await atender(seller1, id, [{ line_id: l1!, action: 'assign', amount: 20000 }])
    expect(await cuentas()).toHaveLength(1)
    // La de la 0088 no cambió: atendida en parte, no da ninguna.
    const vieja = await ana.client.rpc('buyer_request_payment_accounts', { p_request_id: id })
    expect(vieja.data).toHaveLength(0)

    await declarar(ana.client, id)
    expect(await cuentas()).toHaveLength(1)

    // Con el pago avisado, se devuelve con su resolución (V2-P-18, 0099).
    await resolverSinVenta(seller1, id, [l2!])
    expect(await cuentas()).toHaveLength(0)

    // Sin contexto, o con los dos, no da nada.
    expect((await ana.client.rpc('buyer_payable_accounts', {})).data).toHaveLength(0)
  })

  it('PV-16: una boleta confirmada con saldo da las cuentas; declarar su abono avisa una vez y un abono real lo resuelve', async () => {
    const id = await compra(beto, diarios(1))
    const [l1] = await lineas(id)
    await atender(seller1, id, [{ line_id: l1!, action: 'assign', amount: 20000 }])
    const { rows: compras } = await db.query<{ id: string; ticket_id: string; client_id: string }>(
      'select id, ticket_id, client_id from buyer_purchases where request_line_id = $1',
      [l1],
    )
    const purchase = compras[0]!

    const cuentas = await beto.client.rpc('buyer_payable_accounts', { p_purchase_id: purchase.id })
    expect(cuentas.data).toHaveLength(1)

    const antes = await dinero()
    const d1 = await beto.client.rpc('buyer_declare_installment', {
      p_purchase_id: purchase.id,
      p_report_key: crypto.randomUUID(),
    })
    expect(d1.data?.[0]?.outcome).toBe('declared')
    const d2 = await beto.client.rpc('buyer_declare_installment', {
      p_purchase_id: purchase.id,
      p_report_key: crypto.randomUUID(),
    })
    expect(d2.data?.[0]?.outcome).toBe('already_declared')
    expect(await dinero()).toEqual(antes)
    expect(await avisos(purchase.ticket_id, 'buyer_purchase.payment_reported')).toBe(1)
    const abierto = await beto.client.rpc('buyer_purchase_report', { p_purchase_id: purchase.id })
    expect(abierto.data).toHaveLength(1)

    // El vendedor registra el dinero con el motor de siempre.
    const pago = await seller1.rpc('register_payment', {
      p_operation_id: crypto.randomUUID(),
      p_confirm_new: true,
      p_client_id: purchase.client_id,
      p_total_amount: PRICE - 20000,
      p_allocations: [{ ticket_id: purchase.ticket_id, amount: PRICE - 20000 }],
      p_payment_method: 'transfer',
    })
    expect(pago.error).toBeNull()
    const resuelto = await beto.client.rpc('buyer_purchase_report', { p_purchase_id: purchase.id })
    expect(resuelto.data).toHaveLength(0)

    // Pagada: ni cuentas ni otra declaración.
    const pagada = await beto.client.rpc('buyer_payable_accounts', { p_purchase_id: purchase.id })
    expect(pagada.data).toHaveLength(0)
    const d3 = await beto.client.rpc('buyer_declare_installment', {
      p_purchase_id: purchase.id,
      p_report_key: crypto.randomUUID(),
    })
    expect(d3.data?.[0]?.outcome).toBe('paid')
  })

  it('PI-07 (V2-P-17, 0098): el abono avisado, atendido a la vez desde dos teléfonos, se registra UNA vez; el otro pregunta', async () => {
    const id = await compra(beto, diarios(1))
    const [l1] = await lineas(id)
    await atender(seller1, id, [{ line_id: l1!, action: 'assign', amount: 10000 }])
    const { rows: compras } = await db.query<{ id: string; ticket_id: string; client_id: string }>(
      'select id, ticket_id, client_id from buyer_purchases where request_line_id = $1',
      [l1],
    )
    const purchase = compras[0]!
    const aviso = await beto.client.rpc('buyer_declare_installment', {
      p_purchase_id: purchase.id,
      p_report_key: crypto.randomUUID(),
    })
    expect(aviso.data?.[0]?.outcome).toBe('declared')

    // Dos teléfonos, dos identificadores distintos, el mismo abono.
    const abono = {
      p_client_id: purchase.client_id,
      p_total_amount: 30000,
      p_allocations: [{ ticket_id: purchase.ticket_id, amount: 30000 }],
      p_payment_method: 'transfer' as const,
    }
    const [a, b] = await Promise.all([
      seller1.rpc('register_payment', { ...abono, p_operation_id: crypto.randomUUID() }),
      seller1.rpc('register_payment', { ...abono, p_operation_id: crypto.randomUUID() }),
    ])
    const codigos = [a.error?.code ?? 'ok', b.error?.code ?? 'ok'].sort()
    expect(codigos).toEqual(['RFDUP', 'ok'])
    const { rows: abonos } = await db.query<{ amount: string }>(
      'select amount from payment_allocations where ticket_id = $1 order by created_at',
      [purchase.ticket_id],
    )
    expect(abonos.map((r) => Number(r.amount))).toEqual([10000, 30000])
    const resuelto = await beto.client.rpc('buyer_purchase_report', { p_purchase_id: purchase.id })
    expect(resuelto.data).toHaveLength(0)
  })
})

// ---------------------------------------------------------------------------
// Lo que lee «Mis boletas»
// ---------------------------------------------------------------------------
describe('Las lecturas de «Mis boletas»', () => {
  it('PV-17: compras en proceso por prioridad, y el resumen con el saldo real', async () => {
    const pendiente = await compra(caro, diarios(1))
    const reportada = await compra(caro, diarios(1))
    await declarar(caro.client, reportada)
    const atencion = await compra(caro, diarios(1))
    await declarar(caro.client, atencion)
    await vencerRevision(atencion)

    const { data, error } = await caro.client.rpc('buyer_purchases_in_process')
    expect(error).toBeNull()
    const mias = (data ?? []).filter((r) => [pendiente, reportada, atencion].includes(r.request_id))
    expect(mias.map((r) => r.stage)).toEqual(['attention', 'awaiting_payment', 'reported'])
    expect(mias[0]).toMatchObject({
      seller_id: ctx.ids.seller1,
      pending_count: 1,
      ticket_price: PRICE,
    })

    const resumen = await caro.client.rpc('buyer_tickets_summary')
    const { rows } = await db.query<{ n: string; saldo: string }>(
      `select count(*) n, coalesce(sum(greatest(t.sale_price - t.paid_amount, 0)), 0) saldo
         from buyer_purchases p join tickets t on t.id = p.ticket_id
        where p.buyer_account_id = $1 and p.ended_at is null`,
      [caro.accountId],
    )
    expect(resumen.data?.[0]).toEqual({
      confirmed_count: Number(rows[0]!.n),
      pending_amount: Number(rows[0]!.saldo),
    })

    const catalogos = await caro.client.rpc('buyer_catalogs')
    expect(catalogos.data?.map((c) => c.catalog_slug)).toEqual([SLUG])

    for (const id of [reportada, atencion]) {
      const [l1] = await lineas(id)
      await resolverSinVenta(seller1, id, [l1!])
    }
    await cancelar(caro.client, pendiente)
  })
})

// ---------------------------------------------------------------------------
// Límites
// ---------------------------------------------------------------------------
describe('Límites contra el abuso (BR-Y52)', () => {
  it('PV-18: a la cuarta compra en revisión con el mismo vendedor, no declara', async () => {
    const ids: string[] = []
    for (let i = 0; i < 4; i += 1) ids.push(await compra(ana, diarios(1)))
    const resultados: string[] = []
    for (const id of ids) resultados.push((await declarar(ana.client, id)).outcome)
    expect(resultados).toEqual(['declared', 'declared', 'declared', 'limit'])
    const { rows } = await db.query<{ n: string }>(
      `select count(*) n from buyer_requests
        where buyer_account_id = $1 and seller_id = $2 and payment_declared_at is not null
          and assigned_count + returned_count < line_count`,
      [ana.accountId, ctx.ids.seller1],
    )
    expect(Number(rows[0]!.n)).toBe(3)
    // La que no se pudo declarar sigue pendiente de pago, con su reserva de siempre.
    const sinDeclarar = ids[resultados.indexOf('limit')]!
    expect((await progreso(ana.client, sinDeclarar))?.stage).toBe('awaiting_payment')
  })

  it('PV-19: con diez compras en proceso con un vendedor, la siguiente no se inicia', async () => {
    const { rows } = await db.query<{ n: string }>(
      `select count(*) n from buyer_requests r
        where r.buyer_account_id = $1 and r.seller_id = $2
          and buyer_request_stage(r.line_count, r.assigned_count, r.returned_count, r.expires_at,
                                  r.payment_declared_at, r.review_due_at)
              in ('awaiting_payment', 'reported', 'attention')`,
      [beto.accountId, ctx.ids.seller1],
    )
    const faltan = 10 - Number(rows[0]!.n)
    for (let i = 0; i < faltan; i += 1) await compra(beto, diarios(1))
    await expect(compra(beto, diarios(1))).rejects.toThrow(/compras en proceso con este vendedor/)
  })

  it('PV-25: tras veinte compras vencidas sin pago en un día con un vendedor, la siguiente no se inicia', async () => {
    const vencidasHoy = async () => {
      const { rows } = await db.query<{ n: string }>(
        `select count(*) n from buyer_requests r
          where r.buyer_account_id = $1 and r.seller_id = $2
            and r.payment_declared_at is null and r.assigned_count = 0 and r.cancelled_at is null
            and r.assigned_count + r.returned_count < r.line_count
            and r.expires_at <= now() and r.expires_at > now() - interval '24 hours'`,
        [caro.accountId, ctx.ids.seller1],
      )
      return Number(rows[0]!.n)
    }
    const faltan = 20 - (await vencidasHoy())
    for (let i = 0; i < faltan; i += 1) await vencer(await compra(caro, diarios(1)))
    expect(await vencidasHoy()).toBe(20)
    const numeros = diarios(1)
    await expect(compra(caro, numeros)).rejects.toThrow(/vencieron sin pago hoy/)
    // Negarse no reserva nada: la boleta sigue en el catálogo.
    expect(await enCatalogo(numeros[0]!)).toBe(true)

    // No es para siempre: solo cuentan las últimas 24 horas.
    await db.query(
      `update buyer_requests set submitted_at = submitted_at - interval '25 hours',
              expires_at = expires_at - interval '25 hours'
        where buyer_account_id = $1 and seller_id = $2 and payment_declared_at is null
          and assigned_count = 0 and cancelled_at is null and expires_at <= now()`,
      [caro.accountId, ctx.ids.seller1],
    )
    // La boleta del intento rechazado sigue en su carrito: la compra nueva la lleva también.
    const otra = await compra(caro, diarios(1))
    expect((await progreso(caro.client, otra))?.pending_count).toBe(2)
    expect((await progreso(caro.client, otra))?.stage).toBe('awaiting_payment')
    expect((await cancelar(caro.client, otra)).outcome).toBe('cancelled')
  })
})

// ---------------------------------------------------------------------------
// Aislamiento y privilegios
// ---------------------------------------------------------------------------
describe('Aislamiento', () => {
  it('PV-20: lo ajeno responde igual que lo inexistente, en todas las funciones', async () => {
    const id = await compra(caro, diarios(1))
    const inexistente = crypto.randomUUID()
    for (const objetivo of [id, inexistente]) {
      expect((await declarar(beto.client, objetivo)).outcome).toBe('not_found')
      expect((await cancelar(beto.client, objetivo)).outcome).toBe('not_found')
      expect(await progreso(beto.client, objetivo)).toBeUndefined()
      const cuentas = await beto.client.rpc('buyer_payable_accounts', { p_request_id: objetivo })
      expect(cuentas.data).toHaveLength(0)
    }
    expect((await progreso(caro.client, id))?.stage).toBe('awaiting_payment')
    const delOtro = await beto.client.rpc('buyer_purchases_in_process')
    expect((delOtro.data ?? []).some((r) => r.request_id === id)).toBe(false)
    await cancelar(caro.client, id)
  })

  it('PV-21: cada compra trae las cuentas de SU vendedor, también en otra organización', async () => {
    const { data: agregado } = await caro.client.rpc('buyer_cart_add', {
      p_slug: SLUG_CTL,
      p_daily: '0001',
      p_weekly: '0001',
    })
    const cartId = (agregado![0] as { cart_id: string }).cart_id
    const { data: enviado } = await caro.client.rpc('buyer_submit_cart', {
      p_cart_id: cartId,
      p_request_key: crypto.randomUUID(),
    })
    const id = (enviado![0] as { request_id: string }).request_id
    const { rows } = await db.query<{ seller_id: string }>(
      'select seller_id from buyer_requests where id = $1',
      [id],
    )
    expect(rows[0]!.seller_id).toBe(ctx.ids.otherOrgSeller)
    const cuentas = await caro.client.rpc('buyer_payable_accounts', { p_request_id: id })
    expect(cuentas.data).toHaveLength(1)
    // El vendedor de la otra organización no puede declarar ni cancelar por ella.
    const ajeno = await seller1.rpc('buyer_cancel_request', { p_request_id: id })
    expect(ajeno.error).not.toBeNull()
    await cancelar(caro.client, id)
  })

  it('PV-22: sin sesión no se ejecuta ninguna, y con el portal apagado no responden', async () => {
    const anon = anonClient()
    const llamadas = [
      anon.rpc('buyer_declare_payment', {
        p_request_id: crypto.randomUUID(),
        p_report_key: crypto.randomUUID(),
      }),
      anon.rpc('buyer_cancel_request', { p_request_id: crypto.randomUUID() }),
      anon.rpc('buyer_purchases_in_process'),
      anon.rpc('buyer_tickets_summary'),
      anon.rpc('buyer_purchase_progress', { p_request_id: crypto.randomUUID() }),
      anon.rpc('buyer_catalogs'),
      anon.rpc('buyer_payable_accounts', { p_request_id: crypto.randomUUID() }),
      anon.rpc('buyer_declare_installment', {
        p_purchase_id: crypto.randomUUID(),
        p_report_key: crypto.randomUUID(),
      }),
      anon.rpc('buyer_purchase_report', { p_purchase_id: crypto.randomUUID() }),
    ]
    for (const r of await Promise.all(llamadas)) expect(r.error).not.toBeNull()

    await db.query("select set_app_feature_flag('buyer_portal', false)")
    try {
      const apagado = await ana.client.rpc('buyer_purchases_in_process')
      expect(apagado.error).not.toBeNull()
      const declarar2 = await ana.client.rpc('buyer_declare_payment', {
        p_request_id: crypto.randomUUID(),
        p_report_key: crypto.randomUUID(),
      })
      expect(declarar2.error).not.toBeNull()
    } finally {
      await db.query("select set_app_feature_flag('buyer_portal', true)")
    }
  })

  it('PV-23: privilegios exactos, search_path fijo y la tabla cerrada', async () => {
    const { rows } = await db.query<{ name: string; anon: boolean; auth: boolean; fijo: boolean }>(
      `select p.proname name,
              has_function_privilege('anon', p.oid, 'execute') anon,
              has_function_privilege('authenticated', p.oid, 'execute') auth,
              coalesce(p.proconfig::text, '') like '%search_path=public, pg_temp%' fijo
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public'
          and p.proname in ('buyer_declare_payment', 'buyer_cancel_request', 'buyer_purchases_in_process',
                            'buyer_tickets_summary', 'buyer_purchase_progress', 'buyer_catalogs',
                            'buyer_payable_accounts', 'buyer_declare_installment', 'buyer_purchase_report',
                            'buyer_request_stage', 'buyer_notify_payment_report',
                            'process_due_payment_reviews', 'buyer_requests_guard_limits')
        order by 1`,
    )
    const internas = [
      'buyer_request_stage',
      'buyer_notify_payment_report',
      'process_due_payment_reviews',
      'buyer_requests_guard_limits',
    ]
    expect(rows).toHaveLength(13)
    for (const row of rows) {
      expect(row.anon, row.name).toBe(false)
      expect(row.fijo, row.name).toBe(true)
      expect(row.auth, row.name).toBe(!internas.includes(row.name))
    }
    const directa = await ana.client.from('buyer_payment_reports').select('id').limit(1)
    expect(directa.error).not.toBeNull()
  })

  it('PV-24: el personal no tiene ninguna lectura de las declaraciones', async () => {
    const lectura = await owner.from('buyer_payment_reports').select('id').limit(1)
    expect(lectura.error).not.toBeNull()
    const funcion = await owner.rpc('buyer_purchases_in_process')
    expect(funcion.error).not.toBeNull()
  })
})

// ---------------------------------------------------------------------------
// El catálogo cerrado y el vendedor desactivado
// ---------------------------------------------------------------------------
describe('Con el catálogo cerrado o el vendedor desactivado (BR-Y54, I-226)', () => {
  it('PV-26: con el catálogo cerrado no hay cuentas; la reserva sigue y se puede cancelar', async () => {
    const dani = await crearComprador('Dani Compra V2', '+573105552404')
    const numeros = diarios(1)
    const id = await compra(dani, numeros)
    const cuentas = async () =>
      (await dani.client.rpc('buyer_payable_accounts', { p_request_id: id })).data ?? []
    expect((await cuentas()).length).toBeGreaterThan(0)

    await db.query(
      'update memberships set public_catalog_enabled = false where profile_id = $1 and public_slug = $2',
      [ctx.ids.seller1, SLUG],
    )
    try {
      const p = await progreso(dani.client, id)
      expect(p?.stage).toBe('awaiting_payment')
      expect(p?.catalog_open).toBe(false)
      expect(await cuentas()).toEqual([])
      // Cerrar el catálogo no cierra la reserva: el comprador todavía puede cancelarla.
      expect((await cancelar(dani.client, id)).outcome).toBe('cancelled')
    } finally {
      await db.query(
        'update memberships set public_catalog_enabled = true where profile_id = $1 and public_slug = $2',
        [ctx.ids.seller1, SLUG],
      )
    }
    expect(await enCatalogo(numeros[0]!)).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// Desactivación segura de vendedores (0092, BR-Y59..BR-Y66, D-274)
// ---------------------------------------------------------------------------
describe('Desactivación segura de vendedores (BR-Y59..BR-Y66)', () => {
  let admin: Client
  let otherOwner: Client
  let seller2: Client

  /** Desactiva o reactiva como lo hace la aplicación: un UPDATE del personal, por la API. */
  function cambiarAcceso(staff: Client, activo: boolean, profileId = ctx.ids.seller1) {
    return staff
      .from('memberships')
      .update({ is_active: activo })
      .eq('profile_id', profileId)
      .eq('organization_id', ctx.demoOrg.id)
      .select('id, is_active')
  }

  async function reactivar() {
    await db.query(
      'update memberships set is_active = true where profile_id = $1 and organization_id = $2',
      [ctx.ids.seller1, ctx.demoOrg.id],
    )
    // La sesión del vendedor se abrió antes: vuelve a valer en cuanto la membresía está activa.
  }

  async function apartado(requestId: string) {
    const { rows } = await db.query<{
      end_reason: string | null
      abierto: boolean
      sin_vencimiento: boolean
    }>(
      `select h.end_reason, h.ended_at is null abierto, h.expires_at = 'infinity' sin_vencimiento
         from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
        where l.request_id = $1 order by l.position`,
      [requestId],
    )
    return rows
  }

  async function activo() {
    const { rows } = await db.query<{ is_active: boolean }>(
      'select is_active from memberships where profile_id = $1 and organization_id = $2',
      [ctx.ids.seller1, ctx.demoOrg.id],
    )
    return rows[0]!.is_active
  }

  async function pendientes(staff: Client, profileId = ctx.ids.seller1) {
    return staff.rpc('member_deactivation_blockers', {
      p_organization_id: ctx.demoOrg.id,
      p_profile_id: profileId,
    })
  }

  beforeAll(async () => {
    admin = await signInAs(USERS.admin)
    otherOwner = await signInAs(USERS.otherOrgOwner)
    seller2 = await signInAs(USERS.seller2)
    // Las pruebas anteriores dejan compras por resolver: aquí se cuenta lo pendiente del vendedor,
    // así que se parte de cero.
    const { rows } = await db.query<{ id: string }>(
      `select id from buyer_requests
        where seller_id = $1 and assigned_count + returned_count < line_count`,
      [ctx.ids.seller1],
    )
    for (const row of rows) await devolverPendientes(row.id)
    await db.query(
      `update buyer_payment_reports set resolved_at = now(), resolution = 'purchase_ended'
        where seller_id = $1 and resolved_at is null`,
      [ctx.ids.seller1],
    )
  })

  it('SD-01: con un pago declarado la desactivación normal se rechaza, dice cuántas son y no cambia nada', async () => {
    const eva = await crearComprador('Eva Compra V2', '+573105552505')
    const id = await compra(eva, diarios(1))
    expect((await declarar(eva.client, id)).outcome).toBe('declared')
    const antes = await dinero()

    for (const staff of [owner, admin]) {
      const r = await cambiarAcceso(staff, false)
      expect(r.error?.message).toBe(
        'No se puede desactivar todavía a esta persona: tiene 1 operación con dinero por verificar. Pídele que las resuelva antes, o usa la suspensión inmediata si es una urgencia de seguridad.',
      )
    }
    expect(await activo()).toBe(true)
    expect(await apartado(id)).toEqual([{ end_reason: null, abierto: true, sin_vencimiento: true }])
    expect((await progreso(eva.client, id))?.stage).toBe('reported')
    expect(await dinero()).toEqual(antes)

    // Tampoco se le cambia el rol para sacarlo de vendedor.
    const rol = await owner
      .from('memberships')
      .update({ role: 'admin' })
      .eq('profile_id', ctx.ids.seller1)
      .eq('organization_id', ctx.demoOrg.id)
      .select('id')
    expect(rol.error?.message).toMatch(/1 operación con dinero por verificar/)

    // Resuelta la compra, la desactivación normal pasa, y se reactiva.
    await devolverPendientes(id)
    const ok = await cambiarAcceso(owner, false)
    expect(ok.error).toBeNull()
    expect(ok.data).toEqual([expect.objectContaining({ is_active: false })])
    await reactivar()
  })

  it('SD-02: «Requiere atención» y un aviso de abono sin registrar también la impiden', async () => {
    const fabi = await crearComprador('Fabi Compra V2', '+573105552506')
    const revisada = await compra(fabi, diarios(1))
    await declarar(fabi.client, revisada)
    await vencerRevision(revisada)
    expect((await progreso(fabi.client, revisada))?.stage).toBe('attention')

    const conAbono = await compra(fabi, diarios(1))
    const [linea] = await lineas(conAbono)
    await atender(seller1, conAbono, [{ line_id: linea!, action: 'assign', amount: 20000 }])
    const { rows } = await db.query<{ id: string }>(
      'select id from buyer_purchases where request_line_id = $1',
      [linea],
    )
    const aviso = await fabi.client.rpc('buyer_declare_installment', {
      p_purchase_id: rows[0]!.id,
      p_report_key: crypto.randomUUID(),
    })
    expect(aviso.data?.[0]?.outcome).toBe('declared')

    const cuenta = await pendientes(owner)
    expect(cuenta.data).toEqual([
      expect.objectContaining({ payment_review: 1, installment_reports: 1, is_active: true }),
    ])
    expect((await cambiarAcceso(owner, false)).error?.message).toMatch(
      /2 operaciones con dinero por verificar/,
    )

    // Resuelta la compra en revisión, el aviso de abono sigue impidiéndola solo.
    await devolverPendientes(revisada)
    expect((await cambiarAcceso(owner, false)).error?.message).toMatch(
      /1 operación con dinero por verificar/,
    )
    expect(await activo()).toBe(true)
    await db.query(
      "update buyer_payment_reports set resolved_at = now(), resolution = 'purchase_ended' where purchase_id = $1",
      [rows[0]!.id],
    )
  })

  it('SD-03: una compra pendiente de pago se cancela y libera; lo confirmado y el dinero no se tocan', async () => {
    const gabi = await crearComprador('Gabi Compra V2', '+573105552507')
    const [libre, parcialA, parcialB] = diarios(3)
    const pendiente = await compra(gabi, [libre!])
    const parcial = await compra(gabi, [parcialA!, parcialB!])
    const [l1] = await lineas(parcial)
    await atender(seller1, parcial, [{ line_id: l1!, action: 'assign', amount: 50000 }])
    const antes = await dinero()
    const { rows: vendidas } = await db.query<{ n: string }>(
      "select count(*) n from tickets where seller_id = $1 and inventory_status = 'assigned'",
      [ctx.ids.seller1],
    )

    expect((await pendientes(owner)).data).toEqual([
      expect.objectContaining({ awaiting_payment: 2, payment_review: 0, installment_reports: 0 }),
    ])
    const r = await cambiarAcceso(owner, false)
    expect(r.error).toBeNull()
    try {
      expect(await apartado(pendiente)).toEqual([
        { end_reason: 'seller_inactive', abierto: false, sin_vencimiento: false },
      ])
      const { rows } = await db.query<{
        cancelled_by: string | null
        returned_count: number
        assigned_count: number
      }>(
        'select cancelled_by, returned_count, assigned_count from buyer_requests where id = any($1) order by line_count',
        [[pendiente, parcial]],
      )
      expect(rows).toEqual([
        { cancelled_by: 'seller_inactive', returned_count: 1, assigned_count: 0 },
        { cancelled_by: 'seller_inactive', returned_count: 1, assigned_count: 1 },
      ])
      expect((await progreso(gabi.client, pendiente))?.stage).toBe('cancelled')
      // La atendida en parte conserva lo confirmado: queda confirmada, con su boleta y su abono.
      expect((await progreso(gabi.client, parcial))?.stage).toBe('confirmed')
      expect(await dinero()).toEqual(antes)
      const { rows: despues } = await db.query<{ n: string }>(
        "select count(*) n from tickets where seller_id = $1 and inventory_status = 'assigned'",
        [ctx.ids.seller1],
      )
      expect(despues[0]!.n).toBe(vendidas[0]!.n)
      // La boleta liberada vuelve a estar disponible, sin apartado.
      const { rows: boleta } = await db.query<{ libre: boolean }>(
        `select not exists (select 1 from ticket_holds h where h.ticket_id = t.id and h.ended_at is null) libre
           from tickets t where t.raffle_id = $1 and t.daily_number = $2`,
        [raffleId, libre],
      )
      expect(boleta[0]!.libre).toBe(true)
      // Queda la traza de por qué se canceló.
      const { rows: bitacora } = await db.query(
        "select 1 from audit_logs where action = 'buyer_request.cancel_seller_exit' and entity_id = $1",
        [pendiente],
      )
      expect(bitacora).toHaveLength(1)
    } finally {
      await reactivar()
    }
  })

  it('SD-04: solo quien tiene la capacidad suspende, con motivo; ni el Administrador, ni un vendedor, ni otra organización', async () => {
    const motivo = 'Sospecha de uso indebido de la cuenta'
    const args = {
      p_organization_id: ctx.demoOrg.id,
      p_profile_id: ctx.ids.seller1,
      p_reason: motivo,
    }
    for (const quien of [admin, seller2, otherOwner, anonClient()]) {
      const r = await quien.rpc('suspend_member', args)
      expect(r.error).not.toBeNull()
    }
    expect((await admin.rpc('suspend_member', args)).error?.message).toBe(
      'No tienes permiso para suspender a esta persona.',
    )
    expect((await owner.rpc('suspend_member', { ...args, p_reason: 'corto' })).error?.message).toBe(
      'Escribe el motivo de la suspensión, con al menos 10 caracteres.',
    )
    expect(
      (await owner.rpc('suspend_member', { ...args, p_profile_id: ctx.ids.owner })).error?.message,
    ).toBe('No puedes suspender tu propia cuenta.')
    expect(await activo()).toBe(true)

    // El recuento: el personal lo lee; un vendedor y otra organización, no.
    expect((await pendientes(admin)).data).toEqual([
      expect.objectContaining({ can_suspend: false }),
    ])
    expect((await pendientes(owner)).data).toEqual([expect.objectContaining({ can_suspend: true })])
    expect((await pendientes(seller2)).data).toEqual([])
    expect((await pendientes(otherOwner)).data).toEqual([])
    // Solo cantidades: ni clientes, ni importes, ni referencias, ni boletas.
    expect(Object.keys((await pendientes(owner)).data![0]!).sort()).toEqual([
      'awaiting_payment',
      'can_suspend',
      'installment_reports',
      'is_active',
      'payment_review',
      'settlement_open',
    ])
  })

  it('SD-05: la suspensión quita el acceso al instante y NO libera lo protegido por un pago declarado', async () => {
    const hugo = await crearComprador('Hugo Compra V2', '+573105552508')
    const [protegida, suelta] = diarios(2)
    const declarada = await compra(hugo, [protegida!])
    expect((await declarar(hugo.client, declarada)).outcome).toBe('declared')
    const sinPago = await compra(hugo, [suelta!])
    const antes = await dinero()

    const r = await owner.rpc('suspend_member', {
      p_organization_id: ctx.demoOrg.id,
      p_profile_id: ctx.ids.seller1,
      p_reason: 'Sospecha de uso indebido de la cuenta',
    })
    try {
      expect(r.error).toBeNull()
      expect(r.data).toEqual([{ payment_review: 1, installment_reports: 0, cancelled_requests: 1 }])
      expect(await activo()).toBe(false)
      // Lo protegido sigue protegido; lo que no tenía pago se canceló.
      expect(await apartado(declarada)).toEqual([
        { end_reason: null, abierto: true, sin_vencimiento: true },
      ])
      expect((await progreso(hugo.client, declarada))?.stage).toBe('reported')
      expect((await progreso(hugo.client, sinPago))?.stage).toBe('cancelled')
      expect(await dinero()).toEqual(antes)

      // El acceso está revocado de verdad: su sesión de antes ya no lee ni atiende.
      const lectura = await seller1.rpc('seller_buyer_requests', { p_limit: 10, p_offset: 0 })
      expect(lectura.error !== null || (lectura.data ?? []).length === 0).toBe(true)
      const [l1] = await lineas(declarada)
      const intento = await atender(seller1, declarada, [{ line_id: l1!, action: 'return' }])
      expect(intento.error).not.toBeNull()
      expect(await apartado(declarada)).toEqual([
        { end_reason: null, abierto: true, sin_vencimiento: true },
      ])

      // El personal ve cuántas quedan, y nada más; no hay una segunda suspensión.
      expect((await pendientes(owner)).data).toEqual([
        expect.objectContaining({ is_active: false, payment_review: 1, can_suspend: false }),
      ])
      const { rows: bitacora } = await db.query<{ new_values: Record<string, unknown> }>(
        "select new_values from audit_logs where action = 'user.suspend' order by created_at desc limit 1",
      )
      expect(bitacora[0]!.new_values).toMatchObject({
        reason: 'Sospecha de uso indebido de la cuenta',
        payment_review: 1,
        cancelled_requests: 1,
      })

      // A un vendedor suspendido no se le abre una revisión nueva.
      const otra = await db.query<{ id: string }>(
        "select id from buyer_requests where id = $1 and cancelled_by = 'seller_inactive'",
        [sinPago],
      )
      expect(otra.rows).toHaveLength(1)

      // Una reactivación legítima le deja terminar lo suyo: nada se perdió.
      await reactivar()
      const cierre = await atender(seller1, declarada, [
        { line_id: l1!, action: 'assign', amount: PRICE },
      ])
      expect(cierre.error).toBeNull()
      expect((await progreso(hugo.client, declarada))?.stage).toBe('confirmed')
    } finally {
      await reactivar()
    }
  })

  it('SD-06: a un vendedor inactivo no se le declara un pago nuevo, ni se le empieza una compra', async () => {
    const ines = await crearComprador('Inés Compra V2', '+573105552509')
    const id = await compra(ines, diarios(1))
    // Inactivo sin pasar por los disparadores: el caso de una compra que se coló justo antes.
    await db.query("set session_replication_role = 'replica'")
    await db.query(
      'update memberships set is_active = false where profile_id = $1 and organization_id = $2',
      [ctx.ids.seller1, ctx.demoOrg.id],
    )
    await db.query("set session_replication_role = 'origin'")
    try {
      expect((await declarar(ines.client, id)).outcome).toBe('seller_inactive')
      expect(await apartado(id)).toEqual([
        { end_reason: null, abierto: true, sin_vencimiento: false },
      ])
      await expect(
        db.query(
          `insert into buyer_requests (reference, buyer_account_id, organization_id, seller_id, raffle_id,
                                       request_key, buyer_name, buyer_phone, line_count, reservation_minutes,
                                       submitted_at, expires_at)
           select 'SZZZZZ9', buyer_account_id, organization_id, seller_id, raffle_id, gen_random_uuid(),
                  buyer_name, buyer_phone, 1, 15, now(), now() + interval '15 minutes'
             from buyer_requests where id = $1`,
          [id],
        ),
      ).rejects.toThrow('Este vendedor ya no recibe compras. Busca tus boletas en otro catálogo.')
    } finally {
      await reactivar()
      await devolverPendientes(id)
    }
  })

  it('SD-07: declarar y desactivar a la vez se ordenan: gana quien llega primero y nadie queda a medias', async () => {
    const juan = await crearComprador('Juan Compra V2', '+573105552510')
    const [uno, dos] = diarios(2)
    const primera = await compra(juan, [uno!])
    const segunda = await compra(juan, [dos!])
    const comoComprador = (c: PgClient) =>
      c.query(
        `select set_config('request.jwt.claims', $1, true), set_config('role', 'authenticated', true)`,
        [JSON.stringify({ sub: juan.authId, role: 'authenticated' })],
      )
    const a = new PgClient({ connectionString: DB_URL })
    const b = new PgClient({ connectionString: DB_URL })
    await a.connect()
    await b.connect()
    try {
      // 1. La declaración va primero y no ha terminado: la desactivación ESPERA y luego se rechaza.
      await a.query('begin')
      await comoComprador(a)
      const d = await a.query<{ outcome: string }>(
        'select outcome from buyer_declare_payment($1, gen_random_uuid())',
        [primera],
      )
      expect(d.rows[0]!.outcome).toBe('declared')
      let resuelta = false
      const desactivar = b
        .query(
          'update memberships set is_active = false where profile_id = $1 and organization_id = $2',
          [ctx.ids.seller1, ctx.demoOrg.id],
        )
        .then(
          () => 'aplicada',
          (e: Error) => e.message,
        )
        .finally(() => {
          resuelta = true
        })
      await new Promise((r) => setTimeout(r, 400))
      expect(resuelta).toBe(false)
      await a.query('commit')
      expect(await desactivar).toMatch(/1 operación con dinero por verificar/)
      expect(await activo()).toBe(true)
      expect(await apartado(primera)).toEqual([
        { end_reason: null, abierto: true, sin_vencimiento: true },
      ])

      // 2. La desactivación va primero: no puede, por la compra ya declarada. Se resuelve y se repite
      //    con la segunda compra, todavía sin pago: la declaración ESPERA y encuentra la compra cerrada.
      await devolverPendientes(primera)
      await b.query('begin')
      await b.query(
        'update memberships set is_active = false where profile_id = $1 and organization_id = $2',
        [ctx.ids.seller1, ctx.demoOrg.id],
      )
      await a.query('begin')
      await comoComprador(a)
      let declarada = false
      const declarar2 = a
        .query<{ outcome: string }>(
          'select outcome from buyer_declare_payment($1, gen_random_uuid())',
          [segunda],
        )
        .finally(() => {
          declarada = true
        })
      await new Promise((r) => setTimeout(r, 400))
      expect(declarada).toBe(false)
      await b.query('commit')
      expect((await declarar2).rows[0]!.outcome).toBe('seller_inactive')
      await a.query('commit')
      expect(await apartado(segunda)).toEqual([
        { end_reason: 'seller_inactive', abierto: false, sin_vencimiento: false },
      ])
      const { rows } = await db.query<{ n: string }>(
        'select count(*) n from buyer_payment_reports where request_id = $1',
        [segunda],
      )
      expect(rows[0]!.n).toBe('0')
    } finally {
      await a.query('rollback').catch(() => undefined)
      await b.query('rollback').catch(() => undefined)
      await a.end()
      await b.end()
      await reactivar()
    }
  })

  it('SD-08: cancelar, vencer y desactivar a la vez no dejan una reserva viva ni duplican nada', async () => {
    const kira = await crearComprador('Kira Compra V2', '+573105552511')
    const [n1, n2] = diarios(2)
    const cancelada = await compra(kira, [n1!])
    const vencida = await compra(kira, [n2!])
    await vencer(vencida)
    const [c, d] = await Promise.all([
      cancelar(kira.client, cancelada),
      cambiarAcceso(owner, false),
    ])
    try {
      expect(d.error).toBeNull()
      expect(['cancelled', 'closed', 'already_cancelled']).toContain(c.outcome)
      for (const id of [cancelada, vencida]) {
        const filas = await apartado(id)
        expect(filas.every((f) => !f.abierto)).toBe(true)
      }
      const { rows } = await db.query<{ returned_count: number; cancelled_by: string | null }>(
        'select returned_count, cancelled_by from buyer_requests where id = $1',
        [cancelada],
      )
      expect(rows[0]!.returned_count).toBe(1)
      // La vencida sigue contando como vencida: no se reescribe su historia.
      expect((await progreso(kira.client, vencida))?.stage).toBe('expired')
    } finally {
      await reactivar()
    }
  })
})

// ---------------------------------------------------------------------------
// P02: «Ventas pendientes» y «No encuentro el pago» (0093, BR-Y68..BR-Y78, D-275)
// ---------------------------------------------------------------------------
describe('La experiencia del vendedor (BR-Y68..BR-Y78)', () => {
  let seller2: Client
  let leo: Buyer

  async function pendientes(client: Client) {
    const { data, error } = await client.rpc('seller_pending_sales', { p_limit: 100, p_offset: 0 })
    if (error) throw new Error(error.message)
    return data ?? []
  }

  async function contador(client: Client) {
    const { data, error } = await client.rpc('seller_pending_sales_count')
    if (error) throw new Error(error.message)
    return data![0]!
  }

  async function marcar(client: Client, requestId: string) {
    const { data, error } = await client.rpc('seller_flag_buyer_request', {
      p_request_id: requestId,
    })
    if (error) throw new Error(error.message)
    return data![0]!
  }

  async function reservaViva(requestId: string) {
    const { rows } = await db.query<{ vivas: string }>(
      `select count(*) vivas from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
        where l.request_id = $1 and h.ended_at is null and h.expires_at = 'infinity'`,
      [requestId],
    )
    return Number(rows[0]!.vivas)
  }

  beforeAll(async () => {
    seller2 = await signInAs(USERS.seller2)
    leo = await crearComprador('Leo Compra V2', '+573105552520')
    // Se parte de cero: lo pendiente del vendedor es lo que cuentan estas pruebas.
    const { rows } = await db.query<{ id: string }>(
      'select id from buyer_requests where seller_id = $1 and assigned_count + returned_count < line_count',
      [ctx.ids.seller1],
    )
    for (const row of rows) await devolverPendientes(row.id)
    await db.query(
      `update buyer_payment_reports set resolved_at = now(), resolution = 'purchase_ended'
        where seller_id = $1 and resolved_at is null`,
      [ctx.ids.seller1],
    )
  })

  it('SV-01: Ventas pendientes ordena por lo que le toca al vendedor y solo la ve él', async () => {
    const espera = await compra(leo, diarios(1))
    const declarada = await compra(leo, diarios(2))
    await declarar(leo.client, declarada)
    const atencion = await compra(leo, diarios(1))
    await declarar(leo.client, atencion)
    await vencerRevision(atencion)
    const confirmada = await compra(leo, diarios(1))
    const [l] = await lineas(confirmada)
    await atender(seller1, confirmada, [{ line_id: l!, action: 'assign', amount: PRICE }])
    const vencida = await compra(leo, diarios(1))
    await vencer(vencida)

    const filas = await pendientes(seller1)
    expect(filas.map((f) => [f.request_id, f.stage])).toEqual([
      [atencion, 'attention'],
      [declarada, 'reported'],
      [espera, 'awaiting_payment'],
    ])
    const fila = filas.find((f) => f.request_id === declarada)!
    expect(fila.pending_count).toBe(2)
    expect(Number(fila.pending_value)).toBe(2 * PRICE)
    expect(Number(fila.total_count)).toBe(3)
    // La etapa es la misma que lee el comprador.
    expect((await progreso(leo.client, declarada))?.stage).toBe(fila.stage)

    // Ni otro vendedor, ni otra organización, ni el personal, ni un anónimo.
    expect(await pendientes(seller2)).toEqual([])
    expect(await pendientes(otherOrgSeller)).toEqual([])
    expect(await pendientes(owner)).toEqual([])
    expect((await anonClient().rpc('seller_pending_sales')).error).not.toBeNull()

    // El contador: SOLO lo que requiere una acción suya.
    expect(await contador(seller1)).toEqual({
      needs_action: 2,
      awaiting_buyer: 1,
      installment_reports: 0,
    })
    expect(await contador(seller2)).toEqual({
      needs_action: 0,
      awaiting_buyer: 0,
      installment_reports: 0,
    })

    // Las cerradas hace poco: la vencida, y no la confirmada.
    const { data: cerradas } = await seller1.rpc('seller_recent_closed_sales', { p_limit: 50 })
    const ids = (cerradas ?? []).map((c) => c.request_id)
    // (La lista tiene tope: si las pruebas anteriores ya la llenaron con cierres más
    // recientes, la vencida puede no caber; lo que nunca entra es una confirmada.)
    expect(ids.includes(vencida) || ids.length === 50).toBe(true)
    expect((cerradas ?? []).every((c) => c.stage === 'expired' || c.stage === 'cancelled')).toBe(
      true,
    )
    expect(ids).not.toContain(confirmada)
    expect((await seller2.rpc('seller_recent_closed_sales', { p_limit: 50 })).data).toEqual([])
  })

  it('SV-02: «No encuentro el pago» pasa a Requiere atención, conserva las boletas y no mueve dinero', async () => {
    const sinAviso = await compra(leo, diarios(1))
    expect((await marcar(seller1, sinAviso)).outcome).toBe('not_declared')

    const id = await compra(leo, diarios(2))
    await declarar(leo.client, id)
    const antes = await dinero()
    const avisosAntes = await avisos(id, 'buyer_request.review_overdue')

    // Ni otro vendedor ni el propio comprador la marcan.
    expect((await marcar(seller2, id)).outcome).toBe('not_found')
    expect((await marcar(leo.client, id)).outcome).toBe('not_found')

    expect((await marcar(seller1, id)).outcome).toBe('flagged')
    const p = await progreso(leo.client, id)
    expect(p?.stage).toBe('attention')
    expect(p?.attention_reason).toBe('payment_not_found')
    expect(await reservaViva(id)).toBe(2)
    expect(await dinero()).toEqual(antes)
    expect((await cancelar(leo.client, id)).outcome).toBe('declared')
    // Repetir no hace nada, y no se le manda a sí mismo el recordatorio del plazo vencido.
    expect((await marcar(seller1, id)).outcome).toBe('already_flagged')
    await db.query('select process_due_payment_reviews()')
    expect(await avisos(id, 'buyer_request.review_overdue')).toBe(avisosAntes)
    const { rows: bitacora } = await db.query(
      "select 1 from audit_logs where action = 'buyer_request.flag' and entity_id = $1",
      [id],
    )
    expect(bitacora).toHaveLength(1)
    const fila = (await pendientes(seller1)).find((f) => f.request_id === id)!
    expect([fila.stage, fila.attention_reason]).toEqual(['attention', 'payment_not_found'])

    // Reenviar el comprobante la devuelve a Por confirmar, con un plazo nuevo y UN aviso.
    const reenvio = await declarar(leo.client, id)
    expect(reenvio.outcome).toBe('resent')
    const q = await progreso(leo.client, id)
    expect(q?.stage).toBe('reported')
    expect(q?.attention_reason).toBeNull()
    expect(new Date(q!.review_due_at!).getTime()).toBeGreaterThan(Date.now() + 3_600_000)
    expect(await avisos(id, 'buyer_request.payment_resent')).toBe(1)
    expect(await reservaViva(id)).toBe(2)
    // Volver a abrir WhatsApp sin que el vendedor marque otra vez: nada nuevo.
    expect((await declarar(leo.client, id)).outcome).toBe('already_declared')
    expect(await avisos(id, 'buyer_request.payment_resent')).toBe(1)
    expect(await dinero()).toEqual(antes)

    // Marcada y después confirmada: la venta de siempre, y deja de estar pendiente.
    await marcar(seller1, id)
    const ls = await lineas(id)
    const venta = await atender(
      seller1,
      id,
      ls.map((line_id) => ({ line_id, action: 'assign' as const, amount: PRICE })),
    )
    expect(venta.error).toBeNull()
    expect((await progreso(leo.client, id))?.stage).toBe('confirmed')
    expect((await pendientes(seller1)).some((f) => f.request_id === id)).toBe(false)
    await devolverPendientes(sinAviso)
  })

  it('SV-03: un abono avisado aparece para SU vendedor, y las cuentas se enseñan aunque el catálogo esté cerrado', async () => {
    const id = await compra(leo, diarios(1))
    const [l] = await lineas(id)
    await atender(seller1, id, [{ line_id: l!, action: 'assign', amount: 30000 }])
    const { rows } = await db.query<{ id: string; ticket_id: string }>(
      'select id, ticket_id from buyer_purchases where request_line_id = $1',
      [l],
    )
    const purchase = rows[0]!
    const enProceso = await compra(leo, diarios(1))

    await db.query(
      'update memberships set public_catalog_enabled = false where profile_id = $1 and organization_id = $2',
      [ctx.ids.seller1, ctx.demoOrg.id],
    )
    try {
      // La boleta ya es suya: puede pagarla aunque el vendedor no reciba compras nuevas.
      const abono = await leo.client.rpc('buyer_payable_accounts', { p_purchase_id: purchase.id })
      expect(abono.data?.length).toBeGreaterThan(0)
      // Una compra en proceso sigue necesitando el catálogo abierto.
      const compraCerrada = await leo.client.rpc('buyer_payable_accounts', {
        p_request_id: enProceso,
      })
      expect(compraCerrada.data).toEqual([])

      const aviso = await leo.client.rpc('buyer_declare_installment', {
        p_purchase_id: purchase.id,
        p_report_key: crypto.randomUUID(),
      })
      expect(aviso.data?.[0]?.outcome).toBe('declared')
    } finally {
      await db.query(
        'update memberships set public_catalog_enabled = true where profile_id = $1 and organization_id = $2',
        [ctx.ids.seller1, ctx.demoOrg.id],
      )
    }

    const { data: mios } = await seller1.rpc('seller_installment_reports', { p_limit: 50 })
    const fila = (mios ?? []).find((r) => r.purchase_id === purchase.id)!
    expect(fila.ticket_id).toBe(purchase.ticket_id)
    expect(Number(fila.pending_amount)).toBe(PRICE - 30000)
    expect((await seller2.rpc('seller_installment_reports', { p_limit: 50 })).data).toEqual([])
    expect((await owner.rpc('seller_installment_reports', { p_limit: 50 })).data).toEqual([])
    expect((await contador(seller1)).installment_reports).toBe(1)

    // Con la rifa ANULADA no hay cuentas: esa sí es una restricción real.
    await db.query("update raffles set status = 'cancelled' where id = $1", [raffleId])
    try {
      const anulada = await leo.client.rpc('buyer_payable_accounts', { p_purchase_id: purchase.id })
      expect(anulada.data).toEqual([])
    } finally {
      await db.query("update raffles set status = 'active' where id = $1", [raffleId])
    }
    await devolverPendientes(enProceso)
  })

  it('SV-04: los límites contra el abuso salen de UNA política, y las cuatro funciones de antes la leen', async () => {
    const { rows } = await db.query(
      `select p.*, buyer_open_requests_limit() a, buyer_review_limit() b,
              buyer_expired_requests_limit() c, buyer_installment_reports_limit() d
         from buyer_abuse_policy() p`,
    )
    expect(rows[0]).toEqual({
      open_requests: 10,
      in_review: 3,
      expired_per_day: 20,
      installment_reports: 5,
      a: 10,
      b: 3,
      c: 20,
      d: 5,
    })
    // La política no es ejecutable desde la aplicación: es interna.
    const { rows: permiso } = await db.query<{ ok: boolean }>(
      "select has_function_privilege('authenticated', 'buyer_abuse_policy()', 'EXECUTE') ok",
    )
    expect(permiso[0]!.ok).toBe(false)
  })
})

// ===========================================================================
// P03 — Realtime Sync, Notification Engine y recordatorios (0094, 0095)
// ===========================================================================
describe('P03 · Realtime Sync y Notification Engine (D-280, D-281)', () => {
  let seller2: Client
  let dana: Buyer
  let eli: Buyer
  let p03Daily = 300

  /** Boletas propias de este bloque: 0301 en adelante. */
  function numeros(cantidad: number): string[] {
    const out: string[] = []
    for (let i = 0; i < cantidad; i += 1) {
      p03Daily += 1
      out.push(String(p03Daily).padStart(4, '0'))
    }
    return out
  }

  const canalDe = (authId: string) => `sync:user:${authId}`

  /** Las señales publicadas por lo que haga `accion`: se leen de `realtime.messages`. */
  async function senales(accion: () => Promise<unknown>) {
    const { rows: antes } = await db.query<{ id: string }>(
      "select id from realtime.messages where topic like 'sync:%'",
    )
    const vistos = new Set(antes.map((r) => r.id))
    await accion()
    const { rows } = await db.query<{
      id: string
      topic: string
      event: string
      private: boolean
      payload: Record<string, unknown>
    }>("select id, topic, event, private, payload from realtime.messages where topic like 'sync:%'")
    return rows.filter((r) => !vistos.has(r.id))
  }

  /** Intenta unirse a un canal privado con la sesión de `client`. */
  async function unirse(client: Client, topic: string) {
    await client.realtime.setAuth()
    const recibidas: unknown[] = []
    const channel = client.channel(topic, { config: { private: true } })
    const status = await new Promise<string>((resolve) => {
      const timer = setTimeout(() => resolve('TIMED_OUT'), 8_000)
      channel
        .on('broadcast', { event: 'sync' }, (m) => recibidas.push(m.payload))
        .subscribe((s) => {
          if (s === 'SUBSCRIBED' || s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') {
            clearTimeout(timer)
            resolve(s)
          }
        })
    })
    return { status, recibidas, channel, salir: () => client.removeChannel(channel) }
  }

  async function bandeja(buyer: Buyer) {
    const { data, error } = await buyer.client.rpc('buyer_notification_feed', { p_limit: 50 })
    if (error) throw new Error(error.message)
    return data ?? []
  }

  async function avisosComprador(buyer: Buyer, entityId?: string) {
    const { rows } = await db.query<{
      kind: string
      data: Record<string, unknown>
      dedupe_key: string
    }>(
      `select kind, data, dedupe_key from buyer_notifications
        where buyer_account_id = $1 and ($2::uuid is null or entity_id = $2)
        order by created_at, kind`,
      [buyer.accountId, entityId ?? null],
    )
    return rows
  }

  const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))

  beforeAll(async () => {
    seller2 = await signInAs(USERS.seller2)
    await db.query(
      `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                            weekly_number, inventory_status)
       select $1, $2, $3, $4, lpad(n::text, 4, '0'), '0001', 'available'
         from generate_series(301, 380) n`,
      [ctx.demoOrg.id, raffleId, ctx.ids.seller1, ctx.ids.owner],
    )
    dana = await crearComprador('Dana Sync P03', '+573105553101')
    eli = await crearComprador('Eli Sync P03', '+573105553202')
  }, 120_000)

  afterAll(async () => {
    await db.query(
      "delete from push_outbox where notification_id in (select id from notifications where kind = 'sales.attention_escalation' and entity_id = any($1::uuid[]))",
      [[ctx.ids.seller1, ctx.ids.seller2]],
    )
    await db.query(
      "delete from notifications where kind = 'sales.attention_escalation' and entity_id = any($1::uuid[])",
      [[ctx.ids.seller1, ctx.ids.seller2]],
    )
    await seller1.removeAllChannels()
    await seller2.removeAllChannels()
    await dana.client.removeAllChannels()
    await eli.client.removeAllChannels()
  })

  // ---------------------------------------------------------------- Seguridad
  it('RS-01 (RT21): cada persona se une SOLO a su canal; un identificador ajeno o manipulado se rechaza', async () => {
    const propio = await unirse(seller1, canalDe(ctx.ids.seller1))
    expect(propio.status).toBe('SUBSCRIBED')
    const comprador = await unirse(dana.client, canalDe(dana.authId))
    expect(comprador.status).toBe('SUBSCRIBED')

    for (const [client, topic] of [
      [seller2, canalDe(ctx.ids.seller1)],
      [dana.client, canalDe(ctx.ids.seller1)],
      [eli.client, canalDe(dana.authId)],
      [seller1, canalDe(dana.authId)],
      [anonClient(), canalDe(dana.authId)],
      [seller1, 'sync:user:00000000-0000-0000-0000-000000000000'],
      [seller1, 'sync:user:%'],
      [seller1, `sync:org:${ctx.demoOrg.id}`],
      [seller1, 'sync:catalog:no-existe-este-catalogo'],
    ] as const) {
      const intento = await unirse(client, topic)
      expect(intento.status, topic).toBe('CHANNEL_ERROR')
      await intento.salir()
    }
    await propio.salir()
    await comprador.salir()
  }, 120_000)

  it('RS-02: la autorización vive en la base: `sync_can_listen` con cada sesión', async () => {
    const mio = await seller1.rpc(
      'sync_can_listen' as never,
      { p_topic: canalDe(ctx.ids.seller1) } as never,
    )
    expect(mio.data).toBe(true)
    const ajeno = await seller1.rpc(
      'sync_can_listen' as never,
      { p_topic: canalDe(ctx.ids.seller2) } as never,
    )
    expect(ajeno.data).toBe(false)
    const anon = await anonClient().rpc(
      'sync_can_listen' as never,
      { p_topic: canalDe(ctx.ids.seller1) } as never,
    )
    // Sin sesión la función ni siquiera es ejecutable (I-020).
    expect(anon.data).not.toBe(true)
    // El canal de un catálogo publicado: con sesión sí; sin sesión, ni la función (I-020).
    const catalogo = await dana.client.rpc(
      'sync_can_listen' as never,
      { p_topic: `sync:catalog:${SLUG}` } as never,
    )
    expect(catalogo.data).toBe(true)
    const sinSesion = await anonClient().rpc(
      'sync_can_listen' as never,
      { p_topic: `sync:catalog:${SLUG}` } as never,
    )
    expect(sinSesion.data).not.toBe(true)
  })

  it('RS-03: las funciones que publican son internas, y ningún navegador puede escribir una señal', async () => {
    const { rows } = await db.query<{ fn: string; ok: boolean }>(
      `select p.proname fn, has_function_privilege('authenticated', p.oid, 'EXECUTE') ok
         from pg_proc p
        where p.pronamespace = 'public'::regnamespace
          and (p.proname like 'sync\\_%' or p.proname in ('buyer_notify', 'process_purchase_followups',
               'process_expired_buyer_requests', 'purchase_followup_policy'))`,
    )
    const abiertas = rows.filter((r) => r.ok).map((r) => r.fn)
    expect(abiertas).toEqual(['sync_can_listen'])

    // Sin política de INSERT: una señal falsa por el canal propio no llega a la otra pestaña.
    const { rows: politicas } = await db.query<{ polname: string; polcmd: string }>(
      "select polname, polcmd from pg_policy where polrelid = 'realtime.messages'::regclass",
    )
    expect(politicas).toEqual([{ polname: 'rifas_sync_listen', polcmd: 'r' }])

    const otraPestana = anonClient()
    await otraPestana.auth.signInWithPassword({ email: dana.email, password: PASSWORD })
    const escucha = await unirse(otraPestana, canalDe(dana.authId))
    const emisor = await unirse(dana.client, canalDe(dana.authId))
    expect(escucha.status).toBe('SUBSCRIBED')
    await emisor.channel.send({
      type: 'broadcast',
      event: 'sync',
      payload: { id: crypto.randomUUID(), v: 1, entity: 'purchase', type: 'purchase.changed' },
    })
    await espera(1_500)
    expect(escucha.recibidas).toHaveLength(0)
    await escucha.salir()
    await emisor.salir()
    await otraPestana.removeAllChannels()
  }, 60_000)

  // ------------------------------------------------------------------ Señales
  it('RS-04 (RT01): iniciar una compra publica al vendedor, al comprador y al catálogo, y a nadie más', async () => {
    let id = ''
    const nuevas = await senales(async () => {
      id = await compra(dana, numeros(2))
    })
    const porCanal = new Map<string, string[]>()
    for (const s of nuevas) {
      porCanal.set(s.topic, [...(porCanal.get(s.topic) ?? []), String(s.payload.entity)])
    }
    expect([...porCanal.keys()].sort()).toEqual(
      [canalDe(ctx.ids.seller1), canalDe(dana.authId), `sync:catalog:${SLUG}`].sort(),
    )
    expect(porCanal.get(canalDe(ctx.ids.seller1))).toEqual(
      expect.arrayContaining(['purchase', 'notification', 'ticket']),
    )
    expect(porCanal.get(canalDe(dana.authId))).toContain('purchase')
    expect(porCanal.get(`sync:catalog:${SLUG}`)).toEqual(['ticket'])

    // Una señal por canal y entidad: dos boletas no publican dos veces.
    const claves = nuevas.map((s) => `${s.topic}|${s.payload.entity}|${s.payload.entity_id}`)
    expect(new Set(claves).size).toBe(claves.length)

    // SIN DATOS: solo lo del contrato. Ni nombres, ni importes, ni teléfonos.
    for (const s of nuevas) {
      expect(s.event).toBe('sync')
      expect(s.private).toBe(true)
      expect(Object.keys(s.payload).sort()).toEqual([
        'at',
        'entity',
        'entity_id',
        'id',
        'type',
        'v',
      ])
      expect(JSON.stringify(s.payload)).not.toMatch(/Dana|120000|57310|@/)
    }
    await devolverPendientes(id)
  })

  it('RS-05: una transacción revertida no publica nada, y mil cambios publican una señal', async () => {
    const revertida = await senales(async () => {
      await db.query('begin')
      await db.query('select sync_emit_user($1, $2, null)', [ctx.ids.seller1, 'payment'])
      await db.query('rollback')
    })
    expect(revertida).toHaveLength(0)

    const lote = await senales(async () => {
      await db.query('begin')
      await db.query(
        `update tickets set sale_price = sale_price where raffle_id = $1 and daily_number between '0361' and '0380'`,
        [raffleId],
      )
      for (let i = 0; i < 50; i += 1) {
        await db.query('select sync_emit_user($1, $2, null)', [ctx.ids.seller1, 'ticket'])
      }
      await db.query('commit')
    })
    expect(lote.filter((s) => s.topic === canalDe(ctx.ids.seller1))).toHaveLength(1)
  })

  it('RS-06 (RT02, RT03): avisar del pago y confirmar la venta publican a los dos; el otro vendedor no recibe nada', async () => {
    const id = await compra(dana, numeros(2))
    const declarado = await senales(() => declarar(dana.client, id))
    expect(declarado.map((s) => s.topic)).toEqual(
      expect.arrayContaining([canalDe(ctx.ids.seller1), canalDe(dana.authId)]),
    )
    expect(
      declarado.some(
        (s) => s.topic === canalDe(ctx.ids.seller1) && s.payload.entity === 'notification',
      ),
    ).toBe(true)

    const [a, b] = await lineas(id)
    const confirmada = await senales(async () => {
      const { error } = await atender(seller1, id, [
        { line_id: a!, action: 'assign', amount: PRICE },
        { line_id: b!, action: 'assign', amount: 50000 },
      ])
      expect(error).toBeNull()
    })
    const paraComprador = confirmada
      .filter((s) => s.topic === canalDe(dana.authId))
      .map((s) => s.payload.entity)
    expect(paraComprador).toEqual(
      expect.arrayContaining(['purchase', 'ticket', 'payment', 'notification']),
    )
    const ajenos = confirmada.filter(
      (s) => s.topic === canalDe(ctx.ids.seller2) || s.topic === canalDe(eli.authId),
    )
    expect(ajenos).toHaveLength(0)

    // NE-01: un solo aviso, de compra confirmada; el dinero de la venta no se repite como abono.
    const avisos = await avisosComprador(dana, id)
    expect(avisos.map((n) => n.kind)).toEqual(['purchase.confirmed'])
    expect(JSON.stringify(avisos[0]!.data)).not.toMatch(/120000|170000|50000|57310/)
    const pagos = (await avisosComprador(dana)).filter((n) => n.kind.startsWith('payment.'))
    expect(pagos).toHaveLength(0)

    // BR-Y104: lo que «Compra confirmada» lee de cada boleta, y solo su dueño.
    const { data: estados } = await dana.client.rpc('buyer_request_line_payments', {
      p_request_id: id,
    })
    expect(estados!.map((e) => [e.payment_status, Number(e.paid_amount)])).toEqual([
      ['paid', PRICE],
      ['partial', 50000],
    ])
    const { data: ajeno } = await eli.client.rpc('buyer_request_line_payments', {
      p_request_id: id,
    })
    expect(ajeno).toEqual([])
  })

  it('RS-07 (RT22): a un vendedor suspendido se le avisa de su acceso, deja de poder unirse y no se le publica nada más', async () => {
    const antes = await unirse(seller2, canalDe(ctx.ids.seller2))
    expect(antes.status).toBe('SUBSCRIBED')
    try {
      const alSuspender = await senales(() =>
        db.query(
          'update memberships set is_active = false where profile_id = $1 and organization_id = $2',
          [ctx.ids.seller2, ctx.demoOrg.id],
        ),
      )
      expect(
        alSuspender
          .filter((s) => s.topic === canalDe(ctx.ids.seller2))
          .map((s) => s.payload.entity),
      ).toEqual(['access'])
      await espera(800)
      expect(antes.recibidas.length).toBeGreaterThanOrEqual(1)

      // Con una conexión que ya tenía abierta: lo que pase después NO se le publica.
      const despues = await senales(() =>
        db.query('select sync_emit_user($1, $2, null), sync_emit_user($1, $3, null)', [
          ctx.ids.seller2,
          'purchase',
          'payment',
        ]),
      )
      expect(despues.filter((s) => s.topic === canalDe(ctx.ids.seller2))).toHaveLength(0)

      await antes.salir()
      const reintento = await unirse(seller2, canalDe(ctx.ids.seller2))
      expect(reintento.status).toBe('CHANNEL_ERROR')
      await reintento.salir()
    } finally {
      await db.query(
        'update memberships set is_active = true where profile_id = $1 and organization_id = $2',
        [ctx.ids.seller2, ctx.demoOrg.id],
      )
    }
  }, 60_000)

  it('RS-08: el canal de un catálogo existe mientras está publicado, y solo con sesión', async () => {
    const sinSesion = await unirse(anonClient(), `sync:catalog:${SLUG}`)
    expect(sinSesion.status).toBe('CHANNEL_ERROR')
    await sinSesion.salir()

    const visitante = eli.client
    const abierto = await unirse(visitante, `sync:catalog:${SLUG}`)
    expect(abierto.status).toBe('SUBSCRIBED')
    await abierto.salir()
    await db.query('update memberships set public_catalog_enabled = false where public_slug = $1', [
      SLUG,
    ])
    try {
      const cerrado = await unirse(visitante, `sync:catalog:${SLUG}`)
      expect(cerrado.status).toBe('CHANNEL_ERROR')
      await cerrado.salir()
    } finally {
      await db.query(
        'update memberships set public_catalog_enabled = true where public_slug = $1',
        [SLUG],
      )
      await visitante.removeAllChannels()
    }
  }, 60_000)

  // -------------------------------------------------------------------- Avisos
  it('NE-02 (RT04): una confirmación parcial no se avisa como completa; al completarse, sí', async () => {
    const id = await compra(eli, numeros(3))
    await declarar(eli.client, id)
    const [a, b, c] = await lineas(id)
    expect(
      (await atender(seller1, id, [{ line_id: a!, action: 'assign', amount: 0 }])).error,
    ).toBeNull()
    expect((await avisosComprador(eli, id)).map((n) => n.kind)).toEqual([
      'purchase.partially_confirmed',
    ])
    expect((await avisosComprador(eli, id))[0]!.data).toMatchObject({
      assigned_count: 1,
      pending_count: 2,
    })

    // Devolver una sin asignar nada: se dice, y no como confirmación. Con el pago
    // avisado, con su resolución (V2-P-18, 0099).
    await resolverSinVenta(seller1, id, [b!])
    expect((await avisosComprador(eli, id)).map((n) => n.kind).sort()).toEqual([
      'purchase.partially_confirmed',
      'purchase.tickets_returned',
    ])

    expect(
      (await atender(seller1, id, [{ line_id: c!, action: 'assign', amount: 0 }])).error,
    ).toBeNull()
    expect((await avisosComprador(eli, id)).map((n) => n.kind).sort()).toEqual([
      'purchase.confirmed',
      'purchase.partially_confirmed',
      'purchase.tickets_returned',
    ])
  })

  it('NE-03 (RT06, RT07): un abono avisa una vez; el que salda la boleta dice «pagada» y no las dos cosas', async () => {
    const id = await compra(eli, numeros(1))
    const [a] = await lineas(id)
    expect(
      (await atender(seller1, id, [{ line_id: a!, action: 'assign', amount: 0 }])).error,
    ).toBeNull()
    const { rows } = await db.query<{ id: string; ticket_id: string; client_id: string }>(
      'select id, ticket_id, client_id from buyer_purchases where request_line_id = $1',
      [a],
    )
    const purchase = rows[0]!
    const abonar = (amount: number) =>
      seller1.rpc('register_payment', {
        p_operation_id: crypto.randomUUID(),
        p_confirm_new: true,
        p_client_id: purchase.client_id,
        p_total_amount: amount,
        p_allocations: [{ ticket_id: purchase.ticket_id, amount }],
        p_payment_method: 'transfer',
      })

    const senalesAbono = await senales(async () => {
      expect((await abonar(40000)).error).toBeNull()
    })
    expect(
      senalesAbono.filter((s) => s.topic === canalDe(eli.authId)).map((s) => s.payload.entity),
    ).toEqual(expect.arrayContaining(['payment', 'notification']))
    let pagos = (await avisosComprador(eli, purchase.id)).map((n) => n.kind)
    expect(pagos).toEqual(['payment.registered'])

    expect((await abonar(PRICE - 40000)).error).toBeNull()
    pagos = (await avisosComprador(eli, purchase.id)).map((n) => n.kind).sort()
    expect(pagos).toEqual(['payment.registered', 'payment.ticket_paid'])
    for (const aviso of await avisosComprador(eli, purchase.id)) {
      expect(JSON.stringify(aviso.data)).not.toMatch(/40000|80000|120000/)
    }
  })

  it('NE-04 (RT08): «No encuentro el pago» avisa al comprador una vez por marca', async () => {
    const id = await compra(dana, numeros(1))
    await declarar(dana.client, id)
    const nuevas = await senales(async () => {
      const { error } = await seller1.rpc('seller_flag_buyer_request', { p_request_id: id })
      expect(error).toBeNull()
    })
    expect(
      nuevas.some((s) => s.topic === canalDe(dana.authId) && s.payload.entity === 'purchase'),
    ).toBe(true)
    expect((await avisosComprador(dana, id)).map((n) => n.kind)).toEqual([
      'purchase.payment_not_found',
    ])
    // Las boletas siguen protegidas: el aviso no libera nada.
    const { rows } = await db.query<{ vivas: string }>(
      `select count(*) vivas from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
        where l.request_id = $1 and h.ended_at is null`,
      [id],
    )
    expect(Number(rows[0]!.vivas)).toBe(1)
    await devolverPendientes(id)
    // Todas devueltas por el vendedor: se dice, con su motivo.
    const todos = await avisosComprador(dana, id)
    expect(todos.map((n) => n.kind).sort()).toEqual([
      'purchase.cancelled',
      'purchase.payment_not_found',
    ])
    expect(todos.find((n) => n.kind === 'purchase.cancelled')!.data.reason).toBe('returned')
  })

  it('NE-05 (RT09): la compra vencida sin pago se marca una vez, avisa al comprador y publica a los dos y al catálogo', async () => {
    const id = await compra(dana, numeros(1))
    await vencer(id)
    const nuevas = await senales(() => db.query('select process_expired_buyer_requests()'))
    const canales = nuevas.map((s) => s.topic)
    expect(canales).toEqual(
      expect.arrayContaining([
        canalDe(ctx.ids.seller1),
        canalDe(dana.authId),
        `sync:catalog:${SLUG}`,
      ]),
    )
    await db.query('select process_expired_buyer_requests()')
    expect((await avisosComprador(dana, id)).map((n) => n.kind)).toEqual(['purchase.expired'])

    // Una con el pago avisado NO se marca como vencida aunque pase el reloj.
    const avisada = await compra(dana, numeros(1))
    await declarar(dana.client, avisada)
    await vencerRevision(avisada)
    await db.query('select process_expired_buyer_requests()')
    expect((await avisosComprador(dana, avisada)).map((n) => n.kind)).not.toContain(
      'purchase.expired',
    )
    await devolverPendientes(avisada)
  })

  it('NE-06: la bandeja es de su dueño: se lee, se cuenta y se marca solo lo propio', async () => {
    const mia = await bandeja(dana)
    expect(mia.length).toBeGreaterThan(0)
    expect(Number(mia[0]!.unread_count)).toBe(mia.filter((n) => n.read_at === null).length)
    const deEli = await bandeja(eli)
    const idsEli = deEli.map((n) => n.id)
    expect(mia.some((n) => idsEli.includes(n.id))).toBe(false)

    // Marcar con identificadores AJENOS no marca nada.
    const ajeno = await dana.client.rpc('buyer_mark_notifications_read', { p_ids: idsEli })
    expect(ajeno.data).toBe(0)
    expect((await bandeja(eli)).every((n) => n.read_at === null)).toBe(true)

    const uno = await dana.client.rpc('buyer_mark_notifications_read', { p_ids: [mia[0]!.id] })
    expect(uno.data).toBe(1)
    const marcar = await senales(
      () => dana.client.rpc('buyer_mark_notifications_read') as unknown as Promise<unknown>,
    )
    // Leída en otro dispositivo: la señal va a su canal.
    expect(
      marcar.some((s) => s.topic === canalDe(dana.authId) && s.payload.entity === 'notification'),
    ).toBe(true)
    const { data: sinLeer } = await dana.client.rpc('buyer_notifications_unread_count')
    expect(sinLeer).toBe(0)

    // Sin acceso directo a la tabla, ni para su dueño ni para el personal ni sin sesión.
    for (const client of [dana.client, owner, seller1, anonClient()]) {
      const directo = await client.from('buyer_notifications' as never).select('*')
      expect(directo.data ?? []).toEqual([])
    }
    // El personal y un vendedor no tienen bandeja de comprador.
    const personal = await owner.rpc('buyer_notification_feed', { p_limit: 5 })
    expect(personal.error).not.toBeNull()
  })

  it('NE-07 (RT24): si el aviso falla, la venta queda guardada igual', async () => {
    const id = await compra(eli, numeros(1))
    const [a] = await lineas(id)
    await db.query(`create function pg_temp.p03_falla() returns trigger language plpgsql as $f$
      begin raise exception 'fallo provocado del aviso'; end $f$`)
    await db.query(
      'create trigger p03_falla before insert on buyer_notifications for each row execute function pg_temp.p03_falla()',
    )
    try {
      const { error } = await atender(seller1, id, [
        { line_id: a!, action: 'assign', amount: PRICE },
      ])
      expect(error).toBeNull()
    } finally {
      await db.query('drop trigger p03_falla on buyer_notifications')
    }
    const { rows } = await db.query<{ status: string; paid: string }>(
      `select l.status, t.paid_amount::text paid from buyer_request_lines l join tickets t on t.id = l.ticket_id
        where l.id = $1`,
      [a],
    )
    expect(rows[0]).toEqual({ status: 'assigned', paid: String(PRICE) })
    expect(await avisosComprador(eli, id)).toHaveLength(0)
  })

  it('NE-08: el abono avisado dice al vendedor de qué cliente es', async () => {
    const id = await compra(eli, numeros(1))
    const [a] = await lineas(id)
    expect(
      (await atender(seller1, id, [{ line_id: a!, action: 'assign', amount: 0 }])).error,
    ).toBeNull()
    const { rows } = await db.query<{ id: string; ticket_id: string }>(
      'select id, ticket_id from buyer_purchases where request_line_id = $1',
      [a],
    )
    const aviso = await eli.client.rpc('buyer_declare_installment', {
      p_purchase_id: rows[0]!.id,
      p_report_key: crypto.randomUUID(),
    })
    expect(aviso.error).toBeNull()
    const { rows: avisos } = await db.query<{ data: Record<string, unknown> }>(
      "select data from notifications where kind = 'buyer_purchase.payment_reported' and entity_id = $1",
      [rows[0]!.ticket_id],
    )
    expect(avisos[0]!.data.client_first_name).toBe('Eli')
  })

  // ------------------------------------------------- Recordatorios y escalamiento
  it('NE-09: la política de plazos vive en un solo sitio', async () => {
    const { rows } = await db.query('select * from purchase_followup_policy()')
    expect(rows[0].batch_limit).toBe(200)
    const { rows: horas } = await db.query<{ a: number; b: number }>(
      `select extract(epoch from second_reminder_after) / 3600 a, extract(epoch from escalation_after) / 3600 b
         from purchase_followup_policy()`,
    )
    expect([Number(horas[0]!.a), Number(horas[0]!.b)]).toEqual([24, 48])
    const { rows: jobs } = await db.query<{ jobname: string; schedule: string }>(
      "select jobname, schedule from cron.job where jobname in ('buyer-purchases-expired', 'buyer-purchase-followups') order by 1",
    )
    expect(jobs).toEqual([
      { jobname: 'buyer-purchase-followups', schedule: '*/5 * * * *' },
      { jobname: 'buyer-purchases-expired', schedule: '* * * * *' },
    ])
  })

  it('NE-10: segundo recordatorio una vez, escalamiento por recuentos una vez al día, y nada si se resolvió', async () => {
    const pendiente = await compra(dana, numeros(1))
    const resuelta = await compra(eli, numeros(1))
    await declarar(dana.client, pendiente)
    await declarar(eli.client, resuelta)
    for (const id of [pendiente, resuelta]) await vencerRevision(id)
    await db.query('select process_due_payment_reviews()')

    // Todavía no pasaron 24 horas desde el vencimiento: nada.
    await db.query('select process_purchase_followups()')
    expect(await avisos(pendiente, 'buyer_request.review_second_reminder')).toBe(0)

    // La que se resuelve antes del plazo no recibe más recordatorios.
    await devolverPendientes(resuelta)
    const atrasar = (horas: number) =>
      db.query(
        `update buyer_requests set review_due_at = now() - make_interval(hours => $2),
                payment_declared_at = now() - make_interval(hours => $2 + 24),
                submitted_at = now() - make_interval(hours => $2 + 25)
          where id = any($1::uuid[])`,
        [[pendiente, resuelta], horas],
      )
    await atrasar(25)
    await db.query('select process_purchase_followups()')
    await db.query('select process_purchase_followups()')
    expect(await avisos(pendiente, 'buyer_request.review_second_reminder')).toBe(1)
    expect(await avisos(resuelta, 'buyer_request.review_second_reminder')).toBe(0)
    // El plazo y la protección no se movieron.
    const { rows: hold } = await db.query<{ vivas: string }>(
      `select count(*) vivas from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
        where l.request_id = $1 and h.ended_at is null`,
      [pendiente],
    )
    expect(Number(hold[0]!.vivas)).toBe(1)

    const escalados = async () => {
      const { rows } = await db.query<{ recipient: string; data: Record<string, unknown> }>(
        `select recipient_profile_id recipient, data from notifications
          where kind = 'sales.attention_escalation' and entity_id = $1`,
        [ctx.ids.seller1],
      )
      return rows
    }
    expect(await escalados()).toHaveLength(0)
    await atrasar(49)
    await db.query('select process_purchase_followups()')
    await db.query('select process_purchase_followups()')
    const avisosPersonal = await escalados()
    // El vendedor 1 no tiene vendedor a cargo: lo reciben el Dueño y el Administrador, una vez.
    expect(avisosPersonal.map((n) => n.recipient).sort()).toEqual(
      [ctx.ids.owner, ctx.ids.admin].sort(),
    )
    for (const aviso of avisosPersonal) {
      // SOLO cantidades: quién y cuántas. Ni cliente, ni referencia, ni importe.
      expect(Object.keys(aviso.data).sort()).toEqual(['audience', 'count', 'day', 'seller_name'])
      expect(aviso.data.audience).toBe('staff')
      expect(Number(aviso.data.count)).toBeGreaterThanOrEqual(1)
      expect(JSON.stringify(aviso.data)).not.toMatch(/Dana|Eli|120000|S[2-9A-Z]{6}/)
    }
    // El escalamiento no da permisos: el personal sigue sin leer la compra.
    const { data: compraAjena } = await owner
      .from('buyer_requests')
      .select('id')
      .eq('id', pendiente)
    expect(compraAjena ?? []).toEqual([])

    // Otra compra que cruza el plazo el mismo día no repite el aviso a las mismas personas.
    const otra = await compra(eli, numeros(1))
    await declarar(eli.client, otra)
    await vencerRevision(otra)
    await db.query(
      `update buyer_requests set review_due_at = now() - interval '49 hours' where id = $1`,
      [otra],
    )
    await db.query('select process_purchase_followups()')
    expect(await escalados()).toHaveLength(2)

    await devolverPendientes(pendiente)
    await devolverPendientes(otra)
  }, 60_000)

  // ------------------------------------- Revisión de P03 (D-283, encargo del 2026-12-01)
  it('NE-11 (V2-P-20): con vendedor a cargo, el escalamiento va SOLO a él, con recuentos; inactivo, al personal', async () => {
    // El vendedor 1 pasa, solo durante la prueba, al equipo del vendedor 2. Sin
    // disparadores: esta prueba es del enrutamiento del escalamiento, y cambiar de
    // equipo recalcula ganancias según las ventas que hayan dejado OTROS archivos
    // (una rebaja, una rifa de otra prueba), lo que la hacía depender del orden.
    // Con vendedor a cargo, la membresía exige una ganancia fija o una lista de equipo
    // (`memberships_team_tier_list_shape`): se pone una fija y al final se devuelve
    // exactamente lo que había.
    let antes: Record<string, unknown> | null = null
    const equipo = async (parent: string | null) => {
      await db.query('begin')
      try {
        await db.query('set local session_replication_role = replica')
        if (parent) {
          const { rows } = await db.query(
            `select commission_model, fixed_commission_amount, team_tier_list_id
               from memberships where profile_id = $1 and organization_id = $2`,
            [ctx.ids.seller1, ctx.demoOrg.id],
          )
          antes = rows[0] as Record<string, unknown>
          await db.query(
            `update memberships
                set parent_seller_id = $1, commission_model = 'fixed_per_ticket',
                    fixed_commission_amount = 10000, team_tier_list_id = null
              where profile_id = $2 and organization_id = $3`,
            [parent, ctx.ids.seller1, ctx.demoOrg.id],
          )
        } else {
          await db.query(
            `update memberships
                set parent_seller_id = null, commission_model = $1,
                    fixed_commission_amount = $2, team_tier_list_id = $3
              where profile_id = $4 and organization_id = $5`,
            [
              antes?.commission_model,
              antes?.fixed_commission_amount,
              antes?.team_tier_list_id,
              ctx.ids.seller1,
              ctx.demoOrg.id,
            ],
          )
        }
        await db.query('commit')
      } catch (error) {
        await db.query('rollback')
        throw error
      }
    }
    await equipo(ctx.ids.seller2)
    const escalados = async () => {
      const { rows } = await db.query<{ recipient: string; data: Record<string, unknown> }>(
        `select recipient_profile_id recipient, data from notifications
          where kind = 'sales.attention_escalation' and entity_id = $1 order by created_at`,
        [ctx.ids.seller1],
      )
      return rows
    }
    const id = await compra(dana, numeros(1))
    try {
      await declarar(dana.client, id)
      await vencerRevision(id)
      await db.query('select process_due_payment_reviews()')
      // Del plan del dueño: el plazo de revisión venció hace 49 h → toca escalar.
      await db.query(
        `update buyer_requests set review_due_at = now() - interval '49 hours' where id = $1`,
        [id],
      )
      // Los avisos de NE-10 al personal son de OTRO día de escalamiento: se apartan.
      await db.query(
        `delete from notifications where kind = 'sales.attention_escalation' and entity_id = $1`,
        [ctx.ids.seller1],
      )
      await db.query('select process_purchase_followups()')
      await db.query('select process_purchase_followups()')

      const avisos = await escalados()
      expect(avisos.map((n) => n.recipient)).toEqual([ctx.ids.seller2])
      expect(Object.keys(avisos[0]!.data).sort()).toEqual([
        'audience',
        'count',
        'day',
        'seller_name',
      ])
      expect(avisos[0]!.data.audience).toBe('team')
      expect(Number(avisos[0]!.data.count)).toBeGreaterThanOrEqual(1)
      expect(JSON.stringify(avisos[0]!.data)).not.toMatch(/Dana|120000|S[2-9A-Z]{6}/)

      // Escalar no le da al vendedor a cargo ni la compra ni el dinero de su integrante.
      const { data: compraDelIntegrante } = await seller2
        .from('buyer_requests')
        .select('id')
        .eq('id', id)
      expect(compraDelIntegrante ?? []).toEqual([])
      const { data: pagosDelIntegrante } = await seller2
        .from('payments')
        .select('id')
        .eq('seller_id', ctx.ids.seller1)
      expect(pagosDelIntegrante ?? []).toEqual([])
      const { data: detalle } = await seller2.rpc('buyer_request_line_payments', {
        p_request_id: id,
      })
      expect(detalle ?? []).toEqual([])

      // Si el vendedor a cargo ya no está activo, lo reciben el Dueño y el Administrador.
      const otra = await compra(dana, numeros(1))
      await declarar(dana.client, otra)
      await vencerRevision(otra)
      await db.query(
        `update buyer_requests set review_due_at = now() - interval '49 hours' where id = $1`,
        [otra],
      )
      await db.query('update profiles set is_active = false where id = $1', [ctx.ids.seller2])
      try {
        await db.query('select process_purchase_followups()')
      } finally {
        await db.query('update profiles set is_active = true where id = $1', [ctx.ids.seller2])
      }
      const despues = await escalados()
      expect(
        despues
          .slice(1)
          .map((n) => n.recipient)
          .sort(),
      ).toEqual([ctx.ids.owner, ctx.ids.admin].sort())
      expect(despues.slice(1).every((n) => n.data.audience === 'staff')).toBe(true)
      await devolverPendientes(otra)
    } finally {
      await equipo(null)
      await devolverPendientes(id)
    }
  }, 60_000)

  it('RS-09: si publicar la señal falla DENTRO de la transacción, la venta y su dinero quedan guardados', async () => {
    // `realtime.messages` es de Realtime: solo un superusuario le pone un disparador.
    const admin = new PgClient({
      connectionString: DB_URL.replace('postgres:postgres@', 'supabase_admin:postgres@'),
    })
    await admin.connect()
    const id = await compra(eli, numeros(1))
    const [a] = await lineas(id)
    const antes = await dinero()
    try {
      await admin.query(`create function public.p03_falla_senal() returns trigger language plpgsql as $f$
        begin raise exception 'fallo provocado de la señal'; end $f$`)
      await admin.query(
        'create trigger p03_falla_senal before insert on realtime.messages for each row execute function public.p03_falla_senal()',
      )
      const { error } = await atender(seller1, id, [
        { line_id: a!, action: 'assign', amount: PRICE },
      ])
      expect(error).toBeNull()
    } finally {
      await admin.query('drop trigger if exists p03_falla_senal on realtime.messages')
      await admin.query('drop function if exists public.p03_falla_senal()')
      await admin.end()
    }
    const { rows } = await db.query<{ status: string; paid: string }>(
      `select l.status, t.paid_amount::text paid from buyer_request_lines l join tickets t on t.id = l.ticket_id
        where l.id = $1`,
      [a],
    )
    expect(rows[0]).toEqual({ status: 'assigned', paid: String(PRICE) })
    const despues = await dinero()
    expect(Number(despues!.pagos)).toBe(Number(antes!.pagos) + 1)
    expect(Number(despues!.abonado)).toBe(Number(antes!.abonado) + PRICE)
    // Y el aviso del comprador, que no depende de Realtime, sí se guardó.
    expect((await avisosComprador(eli, id)).map((n) => n.kind)).toEqual(['purchase.confirmed'])
  }, 60_000)

  // ---------------------------------------------- I-234 (0096, D-284)
  // Un aviso por ACONTECIMIENTO, y ninguna compra marcada como avisada, recordada
  // o escalada sin su aviso guardado. Sustituye a NE-12, que fijaba el defecto.
  describe('I-234 (0096): un aviso por acontecimiento y ninguna marca sin su aviso', () => {
    let fallos = 0
    /** Una conexión más, para las ejecuciones concurrentes. */
    async function otraConexion() {
      const c = new PgClient({ connectionString: DB_URL })
      await c.connect()
      return c
    }
    async function avisosVencida(accountId: string) {
      const { rows } = await db.query<{ entity_id: string; data: Record<string, unknown> }>(
        `select entity_id, data from buyer_notifications
          where buyer_account_id = $1 and kind = 'purchase.expired' order by created_at`,
        [accountId],
      )
      return rows
    }
    async function marcadas(ids: string[], columna: string) {
      const { rows } = await db.query<{ n: string }>(
        `select count(*) n from buyer_requests where id = any($1::uuid[]) and ${columna} is not null`,
        [ids],
      )
      return Number(rows[0]!.n)
    }
    /** Un disparador que hace fallar el guardado de un aviso, como fallaría de verdad. */
    async function conFallo(tabla: string, condicion: string, accion: () => Promise<unknown>) {
      fallos += 1
      const fn = `public.i234_falla_${fallos}`
      await db.query(`create function ${fn}() returns trigger language plpgsql as $f$
        begin if ${condicion} then raise exception 'fallo provocado del aviso (I-234)'; end if; return new; end $f$`)
      await db.query(
        `create trigger i234_falla_${fallos} before insert or update on ${tabla} for each row execute function ${fn}()`,
      )
      try {
        await accion()
      } finally {
        await db.query(`drop trigger i234_falla_${fallos} on ${tabla}`)
        await db.query(`drop function ${fn}()`)
      }
    }
    async function devolverCon(seller: Client, requestId: string) {
      const { rows } = await db.query<{ id: string }>(
        "select id from buyer_request_lines where request_id = $1 and status = 'pending'",
        [requestId],
      )
      if (rows.length === 0) return
      if (await tienePagoAvisado(requestId)) {
        await resolverSinVenta(
          seller,
          requestId,
          rows.map((l) => l.id),
        )
        return
      }
      const { error } = await atender(
        seller,
        requestId,
        rows.map((l) => ({ line_id: l.id, action: 'return' as const })),
      )
      if (error) throw new Error(error.message)
    }
    async function escalamientos(sellerId: string) {
      const { rows } = await db.query<{
        recipient: string
        count: number
        read_at: string | null
        day: string
      }>(
        `select recipient_profile_id recipient, (data ->> 'count')::int count, read_at, data ->> 'day' as day
           from notifications where kind = 'sales.attention_escalation' and entity_id = $1
          order by recipient_profile_id`,
        [sellerId],
      )
      return rows
    }
    async function vencidasSinResolver(sellerId: string) {
      const { rows } = await db.query<{ n: string }>(
        `select count(*) n from buyer_requests
          where seller_id = $1 and payment_declared_at is not null and review_due_at <= now()
            and assigned_count + returned_count < line_count`,
        [sellerId],
      )
      return Number(rows[0]!.n)
    }
    async function cruzarEscalamiento(ids: string[]) {
      await db.query(
        `update buyer_requests
            set review_due_at = now() - interval '49 hours',
                review_overdue_notified_at = coalesce(review_overdue_notified_at, now())
          where id = any($1::uuid[])`,
        [ids],
      )
    }

    beforeAll(async () => {
      // Boletas propias de este bloque para el vendedor 1, a continuación de las de P03.
      await db.query(
        `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                              weekly_number, inventory_status)
         select $1, $2, $3, $4, lpad(n::text, 4, '0'), '0001', 'available'
           from generate_series(381, 440) n
         on conflict do nothing`,
        [ctx.demoOrg.id, raffleId, ctx.ids.seller1, ctx.ids.owner],
      )
    })

    afterAll(async () => {
      await db.query(
        "delete from push_outbox where notification_id in (select id from notifications where kind = 'sales.attention_escalation' and entity_id = any($1::uuid[]))",
        [[ctx.ids.seller1, ctx.ids.otherOrgSeller]],
      )
      await db.query(
        "delete from notifications where kind = 'sales.attention_escalation' and entity_id = any($1::uuid[])",
        [[ctx.ids.seller1, ctx.ids.otherOrgSeller]],
      )
    })

    // ---------------------------------------------------- Compras vencidas
    it('I234-01: la primera y la segunda compra vencida del mismo comprador avisan, cada una una vez', async () => {
      const fede = await crearComprador('Fede Vencida I234', '+573105553303')
      const primera = await compra(fede, numeros(1))
      await vencer(primera)
      await db.query('select process_expired_buyer_requests()')
      const segunda = await compra(fede, numeros(1))
      await vencer(segunda)
      await db.query('select process_expired_buyer_requests()')
      await db.query('select process_expired_buyer_requests()')
      expect(await marcadas([primera, segunda], 'expiry_notified_at')).toBe(2)
      expect((await avisosVencida(fede.accountId)).map((n) => n.entity_id)).toEqual([
        primera,
        segunda,
      ])
    }, 60_000)

    it('I234-02: varias compras que vencen a la vez, con vendedores y rifas distintos: un aviso por compra, no por boleta', async () => {
      const gabi = await crearComprador('Gabi Vencida I234', '+573105553404')
      const dos = await compra(gabi, numeros(2))
      const una = await compra(gabi, numeros(1))
      const otraOrg = await compra(gabi, ['0018', '0019'], SLUG_CTL)
      for (const id of [dos, una, otraOrg]) await vencer(id)
      await db.query('select process_expired_buyer_requests()')
      const avisos = await avisosVencida(gabi.accountId)
      expect(avisos.map((n) => n.entity_id).sort()).toEqual([dos, una, otraOrg].sort())
      const deOtra = avisos.find((n) => n.entity_id === otraOrg)!
      expect(deOtra.data.raffle_name).toBe(RIFA_CTL)
      expect(avisos.find((n) => n.entity_id === dos)!.data.raffle_name).toBe(RIFA)
      // Sin importes ni teléfonos (BR-Y99).
      expect(JSON.stringify(avisos)).not.toMatch(/120000|\+57/)
    }, 60_000)

    it('I234-03: dos ejecuciones a la vez marcan y avisan cada compra una sola vez', async () => {
      const hugo = await crearComprador('Hugo Vencida I234', '+573105553505')
      const ids = [
        await compra(hugo, numeros(1)),
        await compra(hugo, numeros(1)),
        await compra(hugo, numeros(1)),
      ]
      for (const id of ids) await vencer(id)
      const [a, b] = await Promise.all([otraConexion(), otraConexion()])
      try {
        const [ra, rb] = await Promise.all([
          a.query<{ n: number }>('select process_expired_buyer_requests() n'),
          b.query<{ n: number }>('select process_expired_buyer_requests() n'),
        ])
        // Entre las dos —y la tarea programada de QA, que también corre cada minuto— suman las tres.
        expect(Number(ra.rows[0]!.n) + Number(rb.rows[0]!.n)).toBeLessThanOrEqual(3)
      } finally {
        await a.end()
        await b.end()
      }
      await db.query('select process_expired_buyer_requests()')
      expect(await marcadas(ids, 'expiry_notified_at')).toBe(3)
      expect((await avisosVencida(hugo.accountId)).map((n) => n.entity_id).sort()).toEqual(
        [...ids].sort(),
      )
    }, 60_000)

    it('I234-04: si el aviso no se puede guardar, la compra NO queda marcada; la siguiente ejecución lo recupera', async () => {
      const inés = await crearComprador('Ines Vencida I234', '+573105553606')
      const id = await compra(inés, numeros(1))
      // El fallo se instala ANTES de vencerla: la tarea programada de QA corre cada minuto.
      await conFallo(
        'buyer_notifications',
        `new.buyer_account_id = '${inés.accountId}'`,
        async () => {
          await vencer(id)
          await db.query('select process_expired_buyer_requests()')
        },
      )
      expect(await marcadas([id], 'expiry_notified_at')).toBe(0)
      expect(await avisosVencida(inés.accountId)).toHaveLength(0)
      // La recuperación: sin fallo, aviso y marca juntos.
      await db.query('select process_expired_buyer_requests()')
      expect(await marcadas([id], 'expiry_notified_at')).toBe(1)
      expect((await avisosVencida(inés.accountId)).map((n) => n.entity_id)).toEqual([id])
    }, 60_000)

    // ------------------------------------------- El primer recordatorio, por ciclo
    it('I234-05: tras «No encuentro el pago» y el reenvío, el plazo nuevo tiene SU primer recordatorio, una vez', async () => {
      const juan = await crearComprador('Juan Ciclo I234', '+573105553707')
      const id = await compra(juan, numeros(1))
      await declarar(juan.client, id)
      await vencerRevision(id)
      await db.query('select process_due_payment_reviews()')
      expect(await avisos(id, 'buyer_request.review_overdue')).toBe(1)

      const { error } = await seller1.rpc('seller_flag_buyer_request', { p_request_id: id })
      expect(error).toBeNull()
      expect((await declarar(juan.client, id)).outcome).toBe('resent')
      // Con un fallo al guardar, el ciclo nuevo NO queda como recordado.
      await conFallo(
        'notifications',
        `new.kind = 'buyer_request.review_overdue' and new.entity_id = '${id}'`,
        async () => {
          await vencerRevision(id)
          await db.query('select process_due_payment_reviews()')
        },
      )
      expect(await marcadas([id], 'review_overdue_notified_at')).toBe(0)
      expect(await avisos(id, 'buyer_request.review_overdue')).toBe(1)
      // Recuperado: el recordatorio del ciclo nuevo, y repetir no lo duplica.
      await db.query('select process_due_payment_reviews()')
      await db.query('select process_due_payment_reviews()')
      expect(await marcadas([id], 'review_overdue_notified_at')).toBe(1)
      const { rows } = await db.query<{ cycle: string | null }>(
        `select data ->> 'cycle' cycle from notifications
          where kind = 'buyer_request.review_overdue' and entity_id = $1 order by created_at`,
        [id],
      )
      expect(rows).toHaveLength(2)
      expect(rows[0]!.cycle).not.toBe(rows[1]!.cycle)
      await devolverPendientes(id)
    }, 60_000)

    // ---------------------------------------------------------- Escalamiento
    it('I234-06: una compra que cruza el plazo el mismo día ACTUALIZA el aviso —recuento y sin leer—; ninguna queda marcada sin contarse', async () => {
      await db.query(
        "delete from notifications where kind = 'sales.attention_escalation' and entity_id = $1",
        [ctx.ids.seller1],
      )
      const kiko = await crearComprador('Kiko Escala I234', '+573105553808')
      const a = await compra(kiko, numeros(1))
      const b = await compra(kiko, numeros(1))
      const resuelta = await compra(kiko, numeros(1))
      for (const id of [a, b, resuelta]) await declarar(kiko.client, id)
      // La resuelta antes del plazo no escala.
      await devolverPendientes(resuelta)
      await cruzarEscalamiento([a, resuelta])
      await db.query('select process_purchase_followups()')

      const primero = await escalamientos(ctx.ids.seller1)
      expect(primero.map((n) => n.recipient).sort()).toEqual([ctx.ids.owner, ctx.ids.admin].sort())
      expect(primero.every((n) => n.count === primero[0]!.count)).toBe(true)
      const recuentoA = await vencidasSinResolver(ctx.ids.seller1)
      expect(primero[0]!.count).toBe(recuentoA)
      expect(await marcadas([a], 'review_escalated_at')).toBe(1)
      expect(await marcadas([resuelta], 'review_escalated_at')).toBe(0)

      // El personal ya lo leyó; repetir el trabajo no cambia nada.
      await db.query(
        "update notifications set read_at = now() where kind = 'sales.attention_escalation' and entity_id = $1",
        [ctx.ids.seller1],
      )
      await db.query('select process_purchase_followups()')
      expect((await escalamientos(ctx.ids.seller1)).every((n) => n.read_at !== null)).toBe(true)

      // La segunda cruza el plazo ese mismo día: el MISMO aviso, con el recuento nuevo y sin leer.
      await cruzarEscalamiento([b])
      await db.query('select process_purchase_followups()')
      const despues = await escalamientos(ctx.ids.seller1)
      expect(despues).toHaveLength(2)
      expect(despues.every((n) => n.read_at === null)).toBe(true)
      expect(despues[0]!.count).toBe(await vencidasSinResolver(ctx.ids.seller1))
      expect(despues[0]!.count).toBeGreaterThan(primero[0]!.count)
      expect(await marcadas([a, b], 'review_escalated_at')).toBe(2)

      // Ninguna compra escalada de este vendedor sin un aviso del día que la cuente.
      const { rows: sinAviso } = await db.query<{ n: string }>(
        `select count(*) n from buyer_requests r
          where r.seller_id = $1 and r.review_escalated_at is not null
            and not exists (select 1 from notifications n
                             where n.kind = 'sales.attention_escalation' and n.entity_id = r.seller_id
                               and n.data ->> 'day' = to_char(r.review_escalated_at at time zone 'America/Bogota', 'YYYY-MM-DD'))`,
        [ctx.ids.seller1],
      )
      expect(Number(sinAviso[0]!.n)).toBe(0)
      for (const id of [a, b]) await devolverPendientes(id)
    }, 90_000)

    it('I234-07: si el aviso del escalamiento no se puede guardar, ninguna compra queda escalada; la siguiente ejecución lo recupera', async () => {
      await db.query(
        "delete from notifications where kind = 'sales.attention_escalation' and entity_id = $1",
        [ctx.ids.seller1],
      )
      const lalo = await crearComprador('Lalo Escala I234', '+573105553909')
      const id = await compra(lalo, numeros(1))
      await declarar(lalo.client, id)
      await conFallo(
        'notifications',
        `new.kind = 'sales.attention_escalation' and new.entity_id = '${ctx.ids.seller1}' and new.recipient_profile_id = '${ctx.ids.admin}'`,
        async () => {
          await cruzarEscalamiento([id])
          await db.query('select process_purchase_followups()')
        },
      )
      // Falló el del Administrador: tampoco queda el del Dueño, ni la marca.
      expect(await escalamientos(ctx.ids.seller1)).toHaveLength(0)
      expect(await marcadas([id], 'review_escalated_at')).toBe(0)
      await db.query('select process_purchase_followups()')
      expect((await escalamientos(ctx.ids.seller1)).map((n) => n.recipient).sort()).toEqual(
        [ctx.ids.owner, ctx.ids.admin].sort(),
      )
      expect(await marcadas([id], 'review_escalated_at')).toBe(1)
      await devolverPendientes(id)
    }, 60_000)

    it('I234-08: dos ejecuciones a la vez dejan un aviso por destinatario y cada compra escalada una vez', async () => {
      await db.query(
        "delete from notifications where kind = 'sales.attention_escalation' and entity_id = $1",
        [ctx.ids.seller1],
      )
      const memo = await crearComprador('Memo Escala I234', '+573105554010')
      const ids = [await compra(memo, numeros(1)), await compra(memo, numeros(1))]
      for (const id of ids) await declarar(memo.client, id)
      await cruzarEscalamiento(ids)
      const [x, y] = await Promise.all([otraConexion(), otraConexion()])
      try {
        await Promise.all([
          x.query('select process_purchase_followups()'),
          y.query('select process_purchase_followups()'),
        ])
      } finally {
        await x.end()
        await y.end()
      }
      await db.query('select process_purchase_followups()')
      const avisosDia = await escalamientos(ctx.ids.seller1)
      expect(avisosDia.map((n) => n.recipient).sort()).toEqual(
        [ctx.ids.owner, ctx.ids.admin].sort(),
      )
      expect(avisosDia[0]!.count).toBe(await vencidasSinResolver(ctx.ids.seller1))
      expect(await marcadas(ids, 'review_escalated_at')).toBe(2)
      for (const id of ids) await devolverPendientes(id)
    }, 60_000)

    it('I234-09: vendedores distintos escalan por separado, cada uno a SU personal, sin datos del cliente', async () => {
      const nora = await crearComprador('Nora Escala I234', '+573105554111')
      const demo = await compra(nora, numeros(1))
      const ctl = await compra(nora, ['0020'], SLUG_CTL)
      await declarar(nora.client, demo)
      await declarar(nora.client, ctl)
      await cruzarEscalamiento([demo, ctl])
      await db.query('select process_purchase_followups()')
      const { rows: duenoCtl } = await db.query<{ profile_id: string }>(
        "select profile_id from memberships where organization_id = $1 and role in ('owner', 'admin') and is_active order by profile_id",
        [ctx.controlOrg.id],
      )
      const deCtl = await escalamientos(ctx.ids.otherOrgSeller)
      expect(deCtl.map((n) => n.recipient).sort()).toEqual(duenoCtl.map((r) => r.profile_id).sort())
      const deDemo = await escalamientos(ctx.ids.seller1)
      expect(deDemo.some((n) => duenoCtl.some((r) => r.profile_id === n.recipient))).toBe(false)
      const { rows: datos } = await db.query<{ data: Record<string, unknown> }>(
        "select data from notifications where kind = 'sales.attention_escalation' and entity_id = any($1::uuid[])",
        [[ctx.ids.seller1, ctx.ids.otherOrgSeller]],
      )
      for (const d of datos) {
        expect(Object.keys(d.data).sort()).toEqual(['audience', 'count', 'day', 'seller_name'])
      }
      expect(JSON.stringify(datos)).not.toMatch(/Nora|120000|S[2-9A-Z]{6}/)
      await devolverPendientes(demo)
      await devolverCon(otherOrgSeller, ctl)
    }, 60_000)
  })
  describe('D-285 (0097): la secuencia completa en cada ciclo de revisión', () => {
    async function ciclo(id: string) {
      const { rows } = await db.query<{
        review_cycle: number
        second: string | null
        escalated: string | null
        overdue: string | null
      }>(
        `select review_cycle, review_second_reminder_at as second, review_escalated_at as escalated,
                review_overdue_notified_at as overdue
           from buyer_requests where id = $1`,
        [id],
      )
      return rows[0]!
    }
    async function ciclosDe(id: string, kind: string) {
      const { rows } = await db.query<{ cycle: string | null }>(
        `select data ->> 'cycle' cycle from notifications
          where kind = $2 and entity_id = $1 order by created_at`,
        [id, kind],
      )
      return rows.map((r) => r.cycle)
    }
    async function marcarNoEncuentro(id: string) {
      const { data, error } = await seller1.rpc('seller_flag_buyer_request', { p_request_id: id })
      if (error) throw new Error(error.message)
      return (data as { outcome: string }[])[0]!.outcome
    }
    /** El paso del tiempo: el plazo del ciclo vigente quedó `horas` atrás. */
    async function plazoHace(id: string, horas: number) {
      await db.query(
        `update buyer_requests set submitted_at = least(submitted_at, now() - make_interval(hours => $2 + 48)),
                payment_declared_at = least(payment_declared_at, now() - make_interval(hours => $2 + 47)),
                review_due_at = now() - make_interval(hours => $2),
                expires_at = now() - make_interval(hours => $2)
          where id = $1`,
        [id, horas],
      )
    }
    async function trabajos(veces = 1) {
      for (let i = 0; i < veces; i += 1) {
        await db.query('select process_due_payment_reviews()')
        await db.query('select process_purchase_followups()')
      }
    }
    async function escalamientosDe(sellerId: string) {
      const { rows } = await db.query<{ count: number; day: string; read_at: string | null }>(
        `select (data ->> 'count')::int count, data ->> 'day' as day, read_at
           from notifications where kind = 'sales.attention_escalation' and entity_id = $1
          order by created_at`,
        [sellerId],
      )
      return rows
    }
    async function boletasApartadas(id: string) {
      const { rows } = await db.query<{ n: string }>(
        `select count(*) n from buyer_request_lines l join ticket_holds h on h.id = l.hold_id
          where l.request_id = $1 and h.ended_at is null`,
        [id],
      )
      return Number(rows[0]!.n)
    }

    beforeAll(async () => {
      await db.query(
        `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                              weekly_number, inventory_status)
         select $1, $2, $3, $4, lpad(n::text, 4, '0'), '0001', 'available'
           from generate_series(441, 520) n
         on conflict do nothing`,
        [ctx.demoOrg.id, raffleId, ctx.ids.seller1, ctx.ids.owner],
      )
    })

    beforeEach(async () => {
      await db.query(
        "delete from push_outbox where notification_id in (select id from notifications where kind = 'sales.attention_escalation' and entity_id = $1)",
        [ctx.ids.seller1],
      )
      await db.query(
        "delete from notifications where kind = 'sales.attention_escalation' and entity_id = $1",
        [ctx.ids.seller1],
      )
    })

    it('CY-01: el reenvío abre un ciclo con su primer y segundo recordatorio y su escalamiento; el anterior queda intacto', async () => {
      const ana = await crearComprador('Ana Ciclos', '+573105556001')
      const id = await compra(ana, numeros(1))
      const antes = await dinero()
      await declarar(ana.client, id)

      // Ciclo 1, entero: a las 49 horas de su plazo.
      await plazoHace(id, 49)
      await trabajos()
      expect(await ciclosDe(id, 'buyer_request.review_overdue')).toHaveLength(1)
      expect(await ciclosDe(id, 'buyer_request.review_second_reminder')).toHaveLength(1)
      expect((await ciclo(id)).escalated).not.toBeNull()
      expect(await escalamientosDe(ctx.ids.seller1)).toHaveLength(2) // dueño y administrador

      // «No encuentro el pago» y el reenvío: ciclo 2, con las marcas pendientes.
      expect(await marcarNoEncuentro(id)).toBe('flagged')
      expect((await declarar(ana.client, id)).outcome).toBe('resent')
      const c2 = await ciclo(id)
      expect(c2.review_cycle).toBe(2)
      expect(c2.second).toBeNull()
      expect(c2.escalated).toBeNull()
      expect(c2.overdue).toBeNull()

      // Ciclo 2, entero.
      await plazoHace(id, 49)
      await trabajos()
      const primeros = await ciclosDe(id, 'buyer_request.review_overdue')
      const segundos = await ciclosDe(id, 'buyer_request.review_second_reminder')
      expect(primeros).toHaveLength(2)
      expect(segundos).toHaveLength(2)
      expect(new Set(segundos).size).toBe(2)
      expect(segundos[1]).toBe(primeros[1])
      expect((await ciclo(id)).escalated).not.toBeNull()
      // El mismo día: el aviso del escalamiento se ACTUALIZA, no se duplica (0096).
      expect(await escalamientosDe(ctx.ids.seller1)).toHaveLength(2)

      // Nada se liberó y ningún saldo cambió.
      expect(await boletasApartadas(id)).toBe(1)
      expect(await dinero()).toEqual(antes)
      await devolverPendientes(id)
    }, 60_000)

    it('CY-02: volver a abrir WhatsApp o reintentar la declaración no abre un ciclo, tampoco después de un reenvío', async () => {
      const bea = await crearComprador('Bea Ciclos', '+573105556002')
      const id = await compra(bea, numeros(1))
      const key = crypto.randomUUID()
      await declarar(bea.client, id, key)
      expect((await declarar(bea.client, id, key)).outcome).toBe('already_declared')
      expect((await declarar(bea.client, id)).outcome).toBe('already_declared')
      expect((await ciclo(id)).review_cycle).toBe(1)

      await plazoHace(id, 30)
      await trabajos()
      const marcas = await ciclo(id)
      expect(marcas.second).not.toBeNull()
      expect((await declarar(bea.client, id)).outcome).toBe('already_declared')
      expect(await ciclo(id)).toEqual(marcas)

      // El reenvío, dos veces seguidas (doble toque): UN ciclo nuevo.
      await marcarNoEncuentro(id)
      const [a, b] = await Promise.all([declarar(bea.client, id), declarar(bea.client, id)])
      expect([a.outcome, b.outcome].sort()).toEqual(['already_declared', 'resent'])
      expect((await ciclo(id)).review_cycle).toBe(2)
      expect(await avisos(id, 'buyer_request.payment_resent')).toBe(1)
      await devolverPendientes(id)
    }, 60_000)

    it('CY-03: los trabajos repetidos —también a la vez— no duplican ningún aviso', async () => {
      const ciro = await crearComprador('Ciro Ciclos', '+573105556003')
      const id = await compra(ciro, numeros(1))
      await declarar(ciro.client, id)
      await plazoHace(id, 49)
      await trabajos(3)
      const [x, y] = [
        new PgClient({ connectionString: DB_URL }),
        new PgClient({ connectionString: DB_URL }),
      ]
      await Promise.all([x.connect(), y.connect()])
      try {
        await Promise.all([
          x.query('select process_purchase_followups()'),
          y.query('select process_purchase_followups()'),
        ])
      } finally {
        await Promise.all([x.end(), y.end()])
      }
      expect(await avisos(id, 'buyer_request.review_overdue')).toBe(1)
      expect(await avisos(id, 'buyer_request.review_second_reminder')).toBe(1)
      expect(await escalamientosDe(ctx.ids.seller1)).toHaveLength(2)
      await devolverPendientes(id)
    }, 60_000)

    it('CY-04: los reenvíos no aplazan el escalamiento para siempre: desde el tercer ciclo sale en la siguiente pasada', async () => {
      const dora = await crearComprador('Dora Ciclos', '+573105556004')
      const id = await compra(dora, numeros(1))
      await declarar(dora.client, id)

      // Ciclo 2 con el plazo por delante: no escala todavía.
      await marcarNoEncuentro(id)
      await declarar(dora.client, id)
      await trabajos()
      expect((await ciclo(id)).escalated).toBeNull()
      expect(await escalamientosDe(ctx.ids.seller1)).toHaveLength(0)

      // Ciclo 3, recién abierto y con su plazo por delante: escala ya.
      await marcarNoEncuentro(id)
      expect((await declarar(dora.client, id)).outcome).toBe('resent')
      expect((await ciclo(id)).review_cycle).toBe(3)
      await trabajos()
      expect((await ciclo(id)).escalated).not.toBeNull()
      const dia = await escalamientosDe(ctx.ids.seller1)
      expect(dia).toHaveLength(2)
      // La cuenta incluye la compra que escaló por su ciclo, aunque no haya vencido.
      expect(dia[0]!.count).toBeGreaterThanOrEqual(1)
      // Y no se repite en las pasadas siguientes del mismo ciclo.
      await trabajos(2)
      expect(await escalamientosDe(ctx.ids.seller1)).toHaveLength(2)
      await devolverPendientes(id)
    }, 60_000)

    it('CY-05: el escalamiento de un día anterior no se borra ni se reescribe con el ciclo nuevo', async () => {
      const eva = await crearComprador('Eva Ciclos', '+573105556005')
      const id = await compra(eva, numeros(1))
      await declarar(eva.client, id)
      await plazoHace(id, 49)
      await trabajos()
      // El aviso de hoy pasa a ser «de ayer», y se lee.
      await db.query(
        `update notifications set data = jsonb_set(data, '{day}', to_jsonb('2000-01-01'::text)),
                read_at = now()
          where kind = 'sales.attention_escalation' and entity_id = $1`,
        [ctx.ids.seller1],
      )
      await marcarNoEncuentro(id)
      await declarar(eva.client, id)
      await plazoHace(id, 49)
      await trabajos()
      const todos = await escalamientosDe(ctx.ids.seller1)
      expect(todos).toHaveLength(4)
      const viejos = todos.filter((n) => n.day === '2000-01-01')
      expect(viejos).toHaveLength(2)
      expect(viejos.every((n) => n.read_at !== null)).toBe(true)
      await devolverPendientes(id)
    }, 60_000)

    it('CY-06: un fallo al guardar el segundo recordatorio del ciclo nuevo no deja la marca; se recupera solo', async () => {
      const fede = await crearComprador('Fede Ciclos', '+573105556006')
      const id = await compra(fede, numeros(1))
      await declarar(fede.client, id)
      await plazoHace(id, 30)
      await trabajos()
      await marcarNoEncuentro(id)
      await declarar(fede.client, id)
      await plazoHace(id, 30)
      await db.query('select process_due_payment_reviews()')
      await db.query(`create function public.cy06_falla() returns trigger language plpgsql as $f$
        begin if new.kind = 'buyer_request.review_second_reminder' and new.entity_id = '${id}'
        then raise exception 'fallo provocado (CY-06)'; end if; return new; end $f$`)
      await db.query(
        'create trigger cy06_falla before insert on notifications for each row execute function public.cy06_falla()',
      )
      try {
        await db.query('select process_purchase_followups()')
      } finally {
        await db.query('drop trigger cy06_falla on notifications')
        await db.query('drop function public.cy06_falla()')
      }
      expect((await ciclo(id)).second).toBeNull()
      expect(await avisos(id, 'buyer_request.review_second_reminder')).toBe(1)
      await db.query('select process_purchase_followups()')
      expect((await ciclo(id)).second).not.toBeNull()
      expect(await avisos(id, 'buyer_request.review_second_reminder')).toBe(2)
      await devolverPendientes(id)
    }, 60_000)
  })
  describe('V2-P-18 (0099): resolver sin venta una boleta con el pago avisado', () => {
    type Kind =
      | 'payment_not_found'
      | 'receipt_incorrect'
      | 'agreed_cancellation'
      | 'refund_pending'
      | 'refund_done'
    function resolver(
      seller: Client,
      requestId: string,
      lineId: string,
      kind: Kind,
      extra: {
        reason?: string
        reviewed?: boolean
        noMoney?: boolean
        evidence?: string
        operationId?: string
      } = {},
    ) {
      return seller.rpc('seller_resolve_without_sale', {
        p_request_id: requestId,
        p_operation_id: extra.operationId ?? crypto.randomUUID(),
        p_line_id: lineId,
        p_kind: kind,
        p_reason: extra.reason ?? 'Lo revisé con el cliente',
        p_accounts_reviewed: extra.reviewed ?? false,
        p_no_money: extra.noMoney ?? false,
        p_evidence: extra.evidence,
      })
    }
    async function estadoLinea(lineId: string) {
      const { rows } = await db.query<{ status: string; held: boolean; daily: string }>(
        `select l.status, (h.ended_at is null) as held, t.daily_number as daily
           from buyer_request_lines l
           join ticket_holds h on h.id = l.hold_id
           join tickets t on t.id = l.ticket_id
          where l.id = $1`,
        [lineId],
      )
      return rows[0]!
    }
    async function resoluciones(lineId: string) {
      const { rows } = await db.query<{
        kind: string
        consumed: boolean
        closed_reason: string | null
      }>(
        `select kind, consumed_at is not null as consumed, closed_reason
           from buyer_line_resolutions where line_id = $1 order by created_at`,
        [lineId],
      )
      return rows
    }

    beforeAll(async () => {
      await db.query(
        `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                              weekly_number, inventory_status)
         select $1, $2, $3, $4, lpad(n::text, 4, '0'), '0001', 'available'
           from generate_series(521, 600) n
         on conflict do nothing`,
        [ctx.demoOrg.id, raffleId, ctx.ids.seller1, ctx.ids.owner],
      )
    })

    it('RV-01: con el pago avisado, ningún camino devuelve la boleta sin resolución; sin pago avisado, las reglas de siempre', async () => {
      const gil = await crearComprador('Gil Resolver', '+573105557001')
      const id = await compra(gil, numeros(2))
      const [a, b] = await lineas(id)
      // A. Sin pago avisado: devolver es lo de siempre.
      expect((await atender(seller1, id, [{ line_id: a!, action: 'return' }])).error).toBeNull()
      await declarar(gil.client, id)
      const { error } = await atender(seller1, id, [{ line_id: b!, action: 'return' }])
      expect(error?.message).toBe(
        'Esta boleta tiene un pago avisado: para devolverla al catálogo usa «Resolver sin venta».',
      )
      expect(await estadoLinea(b!)).toMatchObject({ status: 'pending', held: true })
      // Tampoco con una escritura directa a la tabla (la garantía es la base, no la RPC).
      await expect(
        db.query(
          `update buyer_request_lines set status = 'returned', resolved_at = now(), operation_id = gen_random_uuid() where id = $1`,
          [b],
        ),
      ).rejects.toThrow(/Resolver sin venta/)
      // Y la resolución solo vale para una compra con el pago avisado.
      const sinAviso = await compra(gil, numeros(1))
      const [c] = await lineas(sinAviso)
      const r = await resolver(seller1, sinAviso, c!, 'agreed_cancellation', { noMoney: true })
      expect(r.error?.message).toBe(
        'Esta compra no tiene un pago avisado: devuelve la boleta desde «Confirmar venta».',
      )
      await devolverPendientes(sinAviso)
      await devolverPendientes(id)
    }, 60_000)

    it('RV-02 (B) pago no encontrado: exige «No encuentro el pago», motivo, cuentas revisadas y que no hay dinero; libera y avisa', async () => {
      const hugo = await crearComprador('Hugo Resolver', '+573105557002')
      const numerosHugo = numeros(1)
      const id = await compra(hugo, numerosHugo)
      const [a] = await lineas(id)
      await declarar(hugo.client, id)
      const antes = await dinero()

      const sinMarca = await resolver(seller1, id, a!, 'payment_not_found', {
        reviewed: true,
        noMoney: true,
      })
      expect(sinMarca.error?.message).toBe(
        'Primero indica «No encuentro el pago». Después podrás devolver la boleta.',
      )
      await seller1.rpc('seller_flag_buyer_request', { p_request_id: id })
      for (const [extra, mensaje] of [
        [{ reviewed: true }, 'Confirma que revisaste tus cuentas y que no encontraste el dinero.'],
        [{ noMoney: true }, 'Confirma que revisaste tus cuentas y que no encontraste el dinero.'],
        [{ reviewed: true, noMoney: true, reason: ' x ' }, 'Escribe el motivo.'],
      ] as const) {
        const r = await resolver(seller1, id, a!, 'payment_not_found', extra)
        expect(r.error?.message).toBe(mensaje)
      }
      expect(await estadoLinea(a!)).toMatchObject({ status: 'pending', held: true })

      const op = crypto.randomUUID()
      const ok = await resolver(seller1, id, a!, 'payment_not_found', {
        reviewed: true,
        noMoney: true,
        operationId: op,
      })
      expect(ok.error).toBeNull()
      expect(ok.data?.[0]?.outcome).toBe('returned')
      // El reintento no repite nada.
      const otra = await resolver(seller1, id, a!, 'payment_not_found', {
        reviewed: true,
        noMoney: true,
        operationId: op,
      })
      expect(otra.data?.[0]?.outcome).toBe('already_resolved')
      expect(await estadoLinea(a!)).toMatchObject({ status: 'returned', held: false })
      expect(await enCatalogo(numerosHugo[0]!)).toBe(true)
      expect(await resoluciones(a!)).toEqual([
        { kind: 'payment_not_found', consumed: true, closed_reason: null },
      ])
      expect(await dinero()).toEqual(antes)
      // Un aviso al comprador, con la resolución; la bitácora, sin el motivo.
      const { rows: avisosB } = await db.query<{ kind: string; data: Record<string, unknown> }>(
        "select kind, data from buyer_notifications where entity_id = $1 and kind like 'purchase.%' order by created_at",
        [id],
      )
      expect(avisosB.map((n) => n.kind)).toEqual([
        'purchase.payment_not_found',
        'purchase.cancelled',
      ])
      expect(avisosB[1]!.data.resolution).toBe('payment_not_found')
      const { rows: bitacora } = await db.query<{ new_values: Record<string, unknown> }>(
        "select new_values from audit_logs where entity_id = $1 and action = 'buyer_request.resolve_without_sale'",
        [id],
      )
      expect(bitacora).toHaveLength(1)
      expect(JSON.stringify(bitacora)).not.toContain('Lo revisé')
    }, 60_000)

    it('RV-03 (C) comprobante incorrecto: las mismas protecciones', async () => {
      const ines = await crearComprador('Inés Resolver', '+573105557003')
      const id = await compra(ines, numeros(1))
      const [a] = await lineas(id)
      await declarar(ines.client, id)
      expect(
        (await resolver(seller1, id, a!, 'receipt_incorrect', { reviewed: true, noMoney: true }))
          .error?.message,
      ).toBe('Primero indica «No encuentro el pago». Después podrás devolver la boleta.')
      await seller1.rpc('seller_flag_buyer_request', { p_request_id: id })
      expect(
        (await resolver(seller1, id, a!, 'receipt_incorrect', { reviewed: true })).error?.message,
      ).toBe('Confirma que revisaste tus cuentas y que no encontraste el dinero.')
      const ok = await resolver(seller1, id, a!, 'receipt_incorrect', {
        reviewed: true,
        noMoney: true,
      })
      expect(ok.data?.[0]?.outcome).toBe('returned')
    }, 60_000)

    it('RV-04 (D) cancelación acordada: sin «No encuentro el pago», con motivo y sin dinero recibido', async () => {
      const juli = await crearComprador('Juli Resolver', '+573105557004')
      const id = await compra(juli, numeros(1))
      const [a] = await lineas(id)
      await declarar(juli.client, id)
      expect((await resolver(seller1, id, a!, 'agreed_cancellation')).error?.message).toBe(
        'Confirma que no recibiste dinero por esta boleta. Si lo recibiste, elige «Recibí dinero y lo voy a devolver».',
      )
      const ok = await resolver(seller1, id, a!, 'agreed_cancellation', { noMoney: true })
      expect(ok.data?.[0]?.outcome).toBe('returned')
      expect(await estadoLinea(a!)).toMatchObject({ status: 'returned' })
    }, 60_000)

    it('RV-05 (E) dinero recibido por devolver: la boleta sigue protegida, sin pago ni saldo, con UN aviso; nada la libera sin la devolución', async () => {
      const kai = await crearComprador('Kai Resolver', '+573105557005')
      const numerosKai = numeros(1)
      const id = await compra(kai, numerosKai)
      const [a] = await lineas(id)
      await declarar(kai.client, id)
      const antes = await dinero()

      expect(
        (await resolver(seller1, id, a!, 'refund_pending', { noMoney: true })).error?.message,
      ).toBe('Confirma que revisaste tus cuentas y que recibiste dinero que vas a devolver.')
      const op = crypto.randomUUID()
      const ok = await resolver(seller1, id, a!, 'refund_pending', {
        reviewed: true,
        operationId: op,
      })
      expect(ok.data?.[0]?.outcome).toBe('refund_pending')
      expect(
        (await resolver(seller1, id, a!, 'refund_pending', { reviewed: true, operationId: op }))
          .data?.[0]?.outcome,
      ).toBe('already_resolved')
      expect(
        (await resolver(seller1, id, a!, 'refund_pending', { reviewed: true })).error?.message,
      ).toBe('Esta boleta ya tiene una devolución de dinero pendiente.')

      expect(await estadoLinea(a!)).toMatchObject({ status: 'pending', held: true })
      expect(await enCatalogo(numerosKai[0]!)).toBe(false)
      expect(await dinero()).toEqual(antes)
      const { rows: avisosE } = await db.query<{ kind: string; dedupe_key: string }>(
        "select kind, dedupe_key from buyer_notifications where entity_id = $1 and kind = 'purchase.refund_pending'",
        [id],
      )
      expect(avisosE).toHaveLength(1)

      // Ni otra resolución, ni la venta de siempre, la devuelven mientras tanto.
      await seller1.rpc('seller_flag_buyer_request', { p_request_id: id })
      expect(
        (await resolver(seller1, id, a!, 'payment_not_found', { reviewed: true, noMoney: true }))
          .error?.message,
      ).toBe(
        'Esta boleta tiene una devolución de dinero pendiente: confírmala antes de devolverla.',
      )
      expect((await atender(seller1, id, [{ line_id: a!, action: 'return' }])).error?.message).toBe(
        'Esta boleta tiene un pago avisado: para devolverla al catálogo usa «Resolver sin venta».',
      )

      // Revisada y esperando la devolución: sin recordatorios de revisar el pago.
      await db.query(
        "delete from notifications where entity_id = $1 and kind like 'buyer_request.review_%'",
        [id],
      )
      await db.query(
        'update buyer_requests set review_overdue_notified_at = null, review_second_reminder_at = null where id = $1',
        [id],
      )
      await vencerRevision(id)
      await db.query(
        "update buyer_requests set review_due_at = now() - interval '30 hours' where id = $1",
        [id],
      )
      await db.query('select process_due_payment_reviews()')
      await db.query('select process_purchase_followups()')
      expect(await avisos(id, 'buyer_request.review_overdue')).toBe(0)
      expect(await avisos(id, 'buyer_request.review_second_reminder')).toBe(0)
      expect(await estadoLinea(a!)).toMatchObject({ status: 'pending', held: true })
    }, 60_000)

    it('RV-06 (F) dinero devuelto: exige la devolución pendiente y la evidencia; cierra la pendiente y libera', async () => {
      const lia = await crearComprador('Lía Resolver', '+573105557006')
      const numerosLia = numeros(1)
      const id = await compra(lia, numerosLia)
      const [a] = await lineas(id)
      await declarar(lia.client, id)
      expect(
        (await resolver(seller1, id, a!, 'refund_done', { evidence: 'Nequi 123' })).error?.message,
      ).toBe('Esta boleta no tiene una devolución de dinero pendiente.')
      await resolver(seller1, id, a!, 'refund_pending', { reviewed: true })
      expect(
        (await resolver(seller1, id, a!, 'refund_done', { evidence: ' ' })).error?.message,
      ).toBe('Escribe cómo devolviste el dinero: el medio y la referencia.')
      const ok = await resolver(seller1, id, a!, 'refund_done', {
        evidence: 'Nequi, referencia M123456',
        reason: 'Le devolví el dinero completo',
      })
      expect(ok.data?.[0]?.outcome).toBe('refunded')
      expect(await estadoLinea(a!)).toMatchObject({ status: 'returned', held: false })
      expect(await enCatalogo(numerosLia[0]!)).toBe(true)
      expect(await resoluciones(a!)).toEqual([
        { kind: 'refund_pending', consumed: false, closed_reason: 'refunded' },
        { kind: 'refund_done', consumed: true, closed_reason: null },
      ])
      const { rows } = await db.query<{ data: Record<string, unknown> }>(
        "select data from buyer_notifications where entity_id = $1 and kind = 'purchase.cancelled'",
        [id],
      )
      expect(rows[0]?.data.resolution).toBe('refund_done')
      // El comprador ve el estado de su dinero, nunca el motivo ni la evidencia.
      const vista = await lia.client.rpc('buyer_purchase_resolutions', { p_request_id: id })
      expect(vista.data?.map((r) => r.state)).toEqual(['refund_done'])
      expect(JSON.stringify(vista.data)).not.toMatch(/Nequi|devolví/)
    }, 60_000)

    it('RV-07 (H) por boleta: cada una se resuelve por separado y nada se extiende solo', async () => {
      const mia = await crearComprador('Mía Resolver', '+573105557007')
      const id = await compra(mia, numeros(3))
      const [a, b, c] = await lineas(id)
      await declarar(mia.client, id)
      await resolver(seller1, id, a!, 'refund_pending', { reviewed: true })
      await resolver(seller1, id, b!, 'agreed_cancellation', { noMoney: true })
      expect(
        (await atender(seller1, id, [{ line_id: c!, action: 'assign', amount: 0 }])).error,
      ).toBeNull()
      expect((await estadoLinea(a!)).status).toBe('pending')
      expect((await estadoLinea(b!)).status).toBe('returned')
      expect((await estadoLinea(c!)).status).toBe('assigned')
      // Vendida al final: la devolución pendiente se cierra como vendida.
      expect(
        (await atender(seller1, id, [{ line_id: a!, action: 'assign', amount: 0 }])).error,
      ).toBeNull()
      expect(await resoluciones(a!)).toEqual([
        { kind: 'refund_pending', consumed: false, closed_reason: 'sold' },
      ])
    }, 60_000)

    it('RV-08 (G) el pago aparece después: la resolución se conserva y la boleta, si sigue libre, se compra por el camino de siempre', async () => {
      const noa = await crearComprador('Noa Resolver', '+573105557008')
      const numerosNoa = numeros(1)
      const id = await compra(noa, numerosNoa)
      const [a] = await lineas(id)
      await declarar(noa.client, id)
      await seller1.rpc('seller_flag_buyer_request', { p_request_id: id })
      await resolver(seller1, id, a!, 'payment_not_found', { reviewed: true, noMoney: true })
      const otra = await compra(noa, numerosNoa)
      expect(otra).not.toBe(id)
      expect(await resoluciones(a!)).toHaveLength(1)
      await devolverPendientes(otra)
    }, 60_000)

    it('RV-09 nadie más resuelve ni lee: otro vendedor, el personal, otro comprador ni la API directa', async () => {
      const ole = await crearComprador('Ole Resolver', '+573105557009')
      const pia = await crearComprador('Pía Resolver', '+573105557010')
      const id = await compra(ole, numeros(1))
      const [a] = await lineas(id)
      await declarar(ole.client, id)
      await resolver(seller1, id, a!, 'refund_pending', {
        reviewed: true,
        reason: 'Recibí $120.000 por Nequi',
      })
      for (const ajeno of [seller2, owner]) {
        const r = await resolver(ajeno, id, a!, 'agreed_cancellation', { noMoney: true })
        expect(r.error?.message).toBe('La solicitud no existe o no es tuya.')
        const lectura = await ajeno.rpc('seller_purchase_resolutions', { p_request_id: id })
        expect(lectura.data ?? []).toHaveLength(0)
      }
      const propia = await seller1.rpc('seller_purchase_resolutions', { p_request_id: id })
      expect(propia.data?.[0]).toMatchObject({ kind: 'refund_pending', is_open: true })
      const delComprador = await ole.client.rpc('buyer_purchase_resolutions', { p_request_id: id })
      expect(delComprador.data?.map((r) => Object.keys(r).sort())).toEqual([
        ['at', 'line_id', 'state'],
      ])
      const deOtro = await pia.client.rpc('buyer_purchase_resolutions', { p_request_id: id })
      expect(deOtro.data ?? []).toHaveLength(0)
      const directa = await seller1.from('buyer_line_resolutions' as never).select('*')
      expect(directa.error?.code).toBe('42501')
      await resolver(seller1, id, a!, 'refund_done', { evidence: 'Nequi M1' })
    }, 60_000)

    it('RV-10 la devolución pendiente actualiza sola las pantallas del vendedor y del comprador, sin datos', async () => {
      const quim = await crearComprador('Quim Resolver', '+573105557011')
      const id = await compra(quim, numeros(1))
      const [a] = await lineas(id)
      await declarar(quim.client, id)
      const nuevas = await senales(async () => {
        await resolver(seller1, id, a!, 'refund_pending', { reviewed: true })
      })
      const topics = nuevas.map((s) => s.topic)
      expect(topics).toContain(canalDe(ctx.ids.seller1))
      expect(topics).toContain(canalDe(quim.authId))
      for (const s of nuevas) {
        expect(Object.keys(s.payload).sort()).toEqual([
          'at',
          'entity',
          'entity_id',
          'id',
          'type',
          'v',
        ])
      }
      await resolver(seller1, id, a!, 'refund_done', { evidence: 'Nequi M2' })
    }, 60_000)
  })
  describe('V2-P-19 (0100): avisos en el teléfono del comprador, sin cruzar cuentas', () => {
    const P256 = 'B' + 'A'.repeat(86)
    const AUTH = 'C'.repeat(22)
    function endpointNuevo() {
      return `https://push.example.test/send/${crypto.randomUUID()}`
    }
    async function suscribirComprador(buyer: Buyer, endpoint: string) {
      const { error } = await buyer.client.rpc('upsert_buyer_push_subscription', {
        p_endpoint: endpoint,
        p_p256dh: P256,
        p_auth: AUTH,
      })
      if (error) throw new Error(error.message)
    }
    async function fila(endpoint: string) {
      const { rows } = await db.query<{
        id: string
        profile_id: string | null
        buyer_account_id: string | null
        owner_epoch: number
        revoked: boolean
      }>(
        `select id, profile_id, buyer_account_id, owner_epoch, revoked_at is not null as revoked
           from push_subscriptions where endpoint = $1`,
        [endpoint],
      )
      return rows[0]
    }
    async function colaDe(buyer: Buyer) {
      const { rows } = await db.query<{ id: string; kind: string; status: string }>(
        `select o.id, o.payload ->> 'kind' kind, o.status::text status
           from push_outbox o join buyer_notifications n on n.id = o.buyer_notification_id
          where n.buyer_account_id = $1 order by o.created_at`,
        [buyer.accountId],
      )
      return rows
    }
    /** Toma la cola como el despachador y devuelve, por aviso del comprador, sus dispositivos. */
    async function tomar(buyer: Buyer) {
      const { rows } = await db.query<{
        outbox_id: string
        subscription_id: string | null
        endpoint: string | null
        owner_epoch: number | null
      }>('select outbox_id, subscription_id, endpoint, owner_epoch from claim_push_outbox(200)')
      const mias = new Set((await colaDe(buyer)).map((r) => r.id))
      return rows.filter((r) => mias.has(r.outbox_id))
    }
    async function comprobar(outboxId: string, subscriptionId: string, epoch: number) {
      const { rows } = await db.query<{ ok: boolean }>(
        'select push_delivery_check($1, $2, $3) as ok',
        [outboxId, subscriptionId, epoch],
      )
      return rows[0]!.ok
    }

    afterAll(async () => {
      await db.query(
        "delete from push_subscriptions where endpoint like 'https://push.example.test/%'",
      )
    })

    it('PU-01: un aviso del encargo encola UNA entrega para el teléfono del comprador; los demás, solo la campana', async () => {
      const rosa = await crearComprador('Rosa Push', '+573105558001')
      const ep = endpointNuevo()
      await suscribirComprador(rosa, ep)
      expect(await fila(ep)).toMatchObject({
        profile_id: null,
        buyer_account_id: rosa.accountId,
        owner_epoch: 1,
      })

      const id = await compra(rosa, numeros(2))
      await declarar(rosa.client, id)
      const [a, b] = await lineas(id)
      await atender(seller1, id, [{ line_id: a!, action: 'assign', amount: 0 }])
      await resolverSinVenta(seller1, id, [b!])
      // Confirmación parcial (del encargo) → teléfono; devolución → solo campana.
      const kinds = (await colaDe(rosa)).map((r) => r.kind)
      expect(kinds).toEqual(['purchase.partially_confirmed'])
      // El mismo aviso no se vuelve a encolar (la deduplicación de I-234 llega al teléfono).
      const { rows: n } = await db.query<{ id: string }>(
        "select id from buyer_notifications where buyer_account_id = $1 and kind = 'purchase.partially_confirmed'",
        [rosa.accountId],
      )
      await expect(
        db.query('insert into push_outbox (buyer_notification_id, payload) values ($1, $2)', [
          n[0]!.id,
          { kind: 'purchase.partially_confirmed' },
        ]),
      ).rejects.toThrow(/push_outbox_buyer_notification_once/)
      // Lo que viaja: el tipo y a qué lleva; nunca importes ni nombres.
      const { rows: payloads } = await db.query<{ payload: Record<string, unknown> }>(
        'select payload from push_outbox where buyer_notification_id = $1',
        [n[0]!.id],
      )
      expect(Object.keys(payloads[0]!.payload).sort()).toEqual(['entity_id', 'entity_type', 'kind'])
    }, 60_000)

    it('PU-02: se entrega al dueño de HOY; una cuenta nueva en el mismo navegador nunca recibe lo pendiente de la anterior', async () => {
      const sara = await crearComprador('Sara Push', '+573105558002')
      const teo = await crearComprador('Teo Push', '+573105558003')
      const ep = endpointNuevo()
      await suscribirComprador(sara, ep)
      const id = await compra(sara, numeros(1))
      const [a] = await lineas(id)
      await atender(seller1, id, [{ line_id: a!, action: 'assign', amount: 0 }])
      const pendientes = await colaDe(sara)
      expect(pendientes.map((r) => r.kind)).toEqual(['purchase.confirmed'])

      // El despachador la toma con el dispositivo de Sara, época 1…
      const tomada = await tomar(sara)
      expect(tomada).toHaveLength(1)
      expect(tomada[0]).toMatchObject({ endpoint: ep, owner_epoch: 1 })
      expect(await comprobar(tomada[0]!.outbox_id, tomada[0]!.subscription_id!, 1)).toBe(true)

      // …y antes de mandarla, Teo activa los avisos en el MISMO navegador.
      await suscribirComprador(teo, ep)
      expect(await fila(ep)).toMatchObject({ buyer_account_id: teo.accountId, owner_epoch: 2 })
      expect(await comprobar(tomada[0]!.outbox_id, tomada[0]!.subscription_id!, 1)).toBe(false)

      // Vuelta a la cola: ya no hay dispositivo de Sara al que mandarla.
      await db.query(
        "update push_outbox set status = 'queued', next_attempt_at = now() where id = $1",
        [tomada[0]!.outbox_id],
      )
      const otraVez = await tomar(sara)
      expect(otraVez.map((r) => r.subscription_id)).toEqual([null])
    }, 60_000)

    it('PU-03: al entrar con otra cuenta, el navegador se libera; el dueño lo conserva; nadie aprende de quién era', async () => {
      const uma = await crearComprador('Uma Push', '+573105558004')
      const vic = await crearComprador('Vic Push', '+573105558005')
      const ep = endpointNuevo()
      await suscribirComprador(uma, ep)
      const mio = await uma.client.rpc('release_push_endpoint', { p_endpoint: ep })
      expect(mio.data).toBe('mine')
      const ajeno = await vic.client.rpc('release_push_endpoint', { p_endpoint: ep })
      expect(ajeno.data).toBe('released')
      expect(await fila(ep)).toMatchObject({ revoked: true, owner_epoch: 2 })
      const nada = await vic.client.rpc('release_push_endpoint', { p_endpoint: endpointNuevo() })
      expect(nada.data).toBe('none')
      // Un aviso nuevo de Uma ya no encuentra ese dispositivo.
      const id = await compra(uma, numeros(1))
      const [a] = await lineas(id)
      await atender(seller1, id, [{ line_id: a!, action: 'assign', amount: 0 }])
      expect(await colaDe(uma)).toHaveLength(0)
      // Borrar: solo el dueño.
      await suscribirComprador(vic, ep)
      expect(
        (await uma.client.rpc('delete_buyer_push_subscription', { p_endpoint: ep })).data,
      ).toBe(false)
      expect(
        (await vic.client.rpc('delete_buyer_push_subscription', { p_endpoint: ep })).data,
      ).toBe(true)
      expect(await fila(ep)).toBeUndefined()
    }, 60_000)

    it('PU-04: el personal que cambia a otra persona en el navegador sube la época; un perfil inactivo no recibe', async () => {
      const ep = endpointNuevo()
      const { error } = await seller1.rpc('upsert_push_subscription', {
        p_endpoint: ep,
        p_p256dh: P256,
        p_auth: AUTH,
      })
      expect(error).toBeNull()
      expect(await fila(ep)).toMatchObject({ profile_id: ctx.ids.seller1, owner_epoch: 1 })
      // Otra persona activa los avisos en el mismo navegador.
      await owner.rpc('upsert_push_subscription', { p_endpoint: ep, p_p256dh: P256, p_auth: AUTH })
      expect(await fila(ep)).toMatchObject({ profile_id: ctx.ids.owner, owner_epoch: 2 })
      // La misma persona otra vez: no cambia de dueño, no sube.
      await owner.rpc('upsert_push_subscription', { p_endpoint: ep, p_p256dh: P256, p_auth: AUTH })
      expect((await fila(ep))!.owner_epoch).toBe(2)
      const { rows } = await db.query<{ ok: boolean }>(
        'select push_profile_can_receive($1) ok, push_profile_can_receive($2) no',
        [ctx.ids.owner, crypto.randomUUID()],
      )
      expect(rows[0]).toMatchObject({ ok: true, no: false })
    }, 60_000)

    it('PU-05: nadie lee dispositivos ajenos ni la cola; las funciones del despachador no son de la API', async () => {
      const wen = await crearComprador('Wen Push', '+573105558006')
      const xio = await crearComprador('Xio Push', '+573105558007')
      const ep = endpointNuevo()
      await suscribirComprador(wen, ep)
      expect(
        ((await wen.client.from('push_subscriptions').select('endpoint')).data ?? []).map(
          (r) => r.endpoint,
        ),
      ).toEqual([ep])
      expect(
        (await xio.client.from('push_subscriptions').select('endpoint')).data ?? [],
      ).toHaveLength(0)
      expect(
        (await seller1.from('push_subscriptions').select('endpoint').eq('endpoint', ep)).data ?? [],
      ).toHaveLength(0)
      for (const [fn, args] of [
        ['claim_push_outbox', { p_limit: 1 }],
        [
          'push_delivery_check',
          {
            p_outbox_id: crypto.randomUUID(),
            p_subscription_id: crypto.randomUUID(),
            p_owner_epoch: 1,
          },
        ],
      ] as const) {
        const r = await wen.client.rpc(fn as never, args as never)
        expect(r.error?.code).toBe('42501')
      }
    }, 60_000)

    it('PU-06: el vendedor que también compra tiene sus dos identidades en el mismo navegador, sin cambiar de dueño', async () => {
      const { rows: yaEra } = await db.query<{ id: string }>(
        'select id from buyer_accounts where auth_user_id = $1',
        [ctx.ids.seller2],
      )
      if (yaEra.length === 0) {
        await db.query(
          `insert into buyer_accounts (auth_user_id, full_name, email, phone_e164, phone_country, origin)
           values ($1, 'Vendedor Dos Compra', 'vendedor2@demo.test', '+573105558099', 'CO', 'existing_identity')`,
          [ctx.ids.seller2],
        )
      }
      const ep = endpointNuevo()
      try {
        expect(
          (
            await seller2.rpc('upsert_push_subscription', {
              p_endpoint: ep,
              p_p256dh: P256,
              p_auth: AUTH,
            })
          ).error,
        ).toBeNull()
        const comoComprador = await seller2.rpc('upsert_buyer_push_subscription', {
          p_endpoint: ep,
          p_p256dh: P256,
          p_auth: AUTH,
        })
        expect(comoComprador.error).toBeNull()
        const f1 = await fila(ep)
        expect(f1!.profile_id).toBe(ctx.ids.seller2)
        expect(f1!.buyer_account_id).not.toBeNull()
        expect(f1!.owner_epoch).toBe(1)
        expect((await seller2.rpc('release_push_endpoint', { p_endpoint: ep })).data).toBe('mine')
        // Otra persona en ese navegador: pierde las DOS identidades y sube la época.
        await owner.rpc('upsert_push_subscription', {
          p_endpoint: ep,
          p_p256dh: P256,
          p_auth: AUTH,
        })
        expect(await fila(ep)).toMatchObject({
          profile_id: ctx.ids.owner,
          buyer_account_id: null,
          owner_epoch: 2,
        })
      } finally {
        if (yaEra.length === 0) {
          await db.query('delete from buyer_accounts where auth_user_id = $1', [ctx.ids.seller2])
        }
      }
    }, 60_000)
  })
})
