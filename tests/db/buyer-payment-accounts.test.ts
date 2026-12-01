/**
 * «Cómo pagar»: las cuentas del vendedor de UNA solicitud del comprador
 * (D-267, 0088, BR-Y31, BR-Y32; Entrega 1 de `BUYER_CHECKOUT_DELIVERIES.md`).
 *
 * Con SESIONES REALES, como `buyer-portal.test.ts`: compradores creados como los
 * crea el registro, vendedores del seed que crean sus cuentas con sus propias
 * RPC y solicitudes enviadas por el comprador. `pg` como superusuario solo
 * prepara, mueve el reloj y comprueba (D-043).
 *
 * DATOS PROPIOS. Dos rifas «(pruebas pago)» —una en «Rifas Demo» y otra en
 * «Rifas Control»—, sus boletas, tres catalogos, las cuentas de tres vendedores
 * y dos compradores. Todo se borra al final en una transaccion (I-059), y las
 * cuentas de los vendedores del seed vuelven a quedar como estaban: ninguna.
 */
import { Client as PgClient } from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { BUYER_CONSENT_VERSIONS } from '../../src/features/buyers/rules'
import {
  anonClient,
  DB_URL,
  loadSeedContext,
  serviceClient,
  signInAs,
  USERS,
  type Client,
} from './helpers'

const RIFA = 'Rifa Pago Comprador (pruebas pago)'
const RIFA_CTL = 'Rifa Pago Comprador Control (pruebas pago)'
const SLUG_V1 = 'pruebas-pago-uno'
const SLUG_V2 = 'pruebas-pago-dos'
const SLUG_CTL = 'pruebas-pago-control'
const SLUGS = [SLUG_V1, SLUG_V2, SLUG_CTL]
const EMAIL_DOMAIN = '@pago-comprador-pruebas.test'
const PASSWORD = 'PagoComprador2026'
const CLIENT_PREFIX = 'Pago prueba'
/** La etiqueta privada del vendedor: no puede aparecer en ninguna respuesta al comprador. */
const LABEL = 'Etiqueta privada pruebas pago'

/** Las columnas que da la funcion, y ninguna mas. */
const COLUMNS = [
  'account_number',
  'account_type',
  'bank_name',
  'holder_name',
  'identifier',
  'kind',
  'phone',
  'sort_order',
]

let db: PgClient
let ctx: Awaited<ReturnType<typeof loadSeedContext>>
let seller1: Client
let otherOrgSeller: Client
let owner: Client

let raffleId: string
let raffleCtlId: string

type Buyer = { client: Client; authId: string; accountId: string; email: string }
let ana: Buyer
let beto: Buyer

/** Las cinco cuentas del vendedor 1, en el orden en que se crean. */
const SELLER1_ACCOUNTS = {
  nequi: { phone: '300 123 4567', holder: 'Ana Torres Pago' },
  daviplata: { phone: '+57 (301) 000-0007', holder: 'Beatriz Ñúñez de la Peña Pago' },
  bank: {
    bank: 'Banco de Bogotá',
    type: 'checking' as const,
    number: '0012-345 678',
    holder: 'Carlos Ruiz Pago',
  },
  breb: { identifier: '@Maria.Gomez_01', holder: 'María Gómez Pago' },
  other: { identifier: '0012-AbC/#', holder: 'Dora Ortiz Pago' },
}
const accountIds: Record<string, string> = {}

let numberSeq = 0
const svc = serviceClient()

// ---------------------------------------------------------------------------
// Preparacion
// ---------------------------------------------------------------------------

async function crearComprador(nombre: string, phone: string): Promise<Buyer> {
  numberSeq += 1
  const email = `pago-${Date.now()}-${numberSeq}${EMAIL_DOMAIN}`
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

async function nuevaRifa(orgId: string, nombre: string, createdBy: string, grupos: 1 | 2) {
  const { rows } = await db.query(
    grupos === 2
      ? `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by,
                             number_group_count, first_group_name, first_group_digits,
                             second_group_name, second_group_digits)
         values ($1, $2, 120000, 'active', current_date, current_date + 60, $3, 2, 'Diario', 4, 'Semanal', 4)
         returning id`
      : `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by,
                             number_group_count, first_group_name, first_group_digits,
                             second_group_name, second_group_digits)
         values ($1, $2, 50000, 'active', current_date, current_date + 60, $3, 1, 'Número', 3, null, null)
         returning id`,
    [orgId, nombre, createdBy],
  )
  return rows[0].id as string
}

async function boletas(
  raffle: string,
  orgId: string,
  sellerId: string,
  createdBy: string,
  desde: number,
  cantidad: number,
  grupos: 1 | 2,
) {
  await db.query(
    grupos === 2
      ? `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                              weekly_number, inventory_status)
         select $1, $2, $3, $4, lpad(n::text, 4, '0'), '0001', 'available'
           from generate_series($5::int, $5::int + $6::int - 1) n`
      : `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                              inventory_status)
         select $1, $2, $3, $4, lpad(n::text, 3, '0'), 'available'
           from generate_series($5::int, $5::int + $6::int - 1) n`,
    [orgId, raffle, sellerId, createdBy, desde, cantidad],
  )
}

async function catalogo(sellerId: string, orgId: string, slug: string, raffle: string, wa: string) {
  await db.query(
    `update memberships
        set public_slug = $3, public_catalog_enabled = true, public_whatsapp_number = $4,
            public_raffle_id = $5
      where profile_id = $1 and organization_id = $2`,
    [sellerId, orgId, slug, wa, raffle],
  )
}

/** Agrega boletas por su numero diario y envia el carrito; devuelve la solicitud. */
async function solicitud(
  buyer: Buyer,
  slug: string,
  diarios: string[],
  semanal: string | null = '0001',
) {
  let cartId: string | null = null
  for (const daily of diarios) {
    const { data, error } = await buyer.client.rpc('buyer_cart_add', {
      p_slug: slug,
      p_daily: daily,
      p_weekly: semanal ?? undefined,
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

/**
 * El vendedor atiende la solicitud. La primera venta a un comprador crea su
 * cliente; las siguientes reutilizan el ya vinculado (BR-Y18, BR-Y19).
 */
async function atender(
  seller: Client,
  requestId: string,
  lines: { line_id: string; action: 'assign' | 'return'; amount?: number }[],
) {
  const assigns = lines.some((l) => l.action === 'assign')
  const { rows: vinculo } = await db.query<{ client_id: string }>(
    `select k.client_id from buyer_client_links k
       join buyer_requests r on r.buyer_account_id = k.buyer_account_id and r.seller_id = k.seller_id
      where r.id = $1 and k.status = 'active'`,
    [requestId],
  )
  const linked = vinculo[0]?.client_id
  const { data, error } = await seller.rpc('seller_process_buyer_request', {
    p_request_id: requestId,
    p_operation_id: crypto.randomUUID(),
    p_lines: lines,
    p_client_mode: assigns ? (linked ? 'linked' : 'new') : undefined,
    p_client_id: assigns && linked ? linked : undefined,
    p_payment_method: 'transfer',
  })
  if (error) throw new Error(error.message)
  return data
}

/** Las cuentas que le da la base al comprador para una solicitud. */
async function cuentas(buyer: Client, requestId: string) {
  return buyer.rpc('buyer_request_payment_accounts', { p_request_id: requestId })
}

async function estado(buyer: Client, requestId: string): Promise<string | undefined> {
  const { data, error } = await buyer.rpc('buyer_request_detail', { p_request_id: requestId })
  if (error) throw new Error(error.message)
  return data?.[0]?.state
}

/** Recuento de lo que «Cómo pagar» NO puede cambiar. */
async function huella() {
  const { rows } = await db.query(
    `select (select count(*) from payments) payments,
            (select count(*) from payment_allocations) allocations,
            (select count(*) from buyer_requests) requests,
            (select count(*) from buyer_request_lines) lines,
            (select count(*) from buyer_request_operations) operations,
            (select count(*) from ticket_holds) holds,
            (select coalesce(max(expires_at)::text, '') from ticket_holds) holds_max_expiry,
            (select coalesce(max(expires_at)::text, '') from buyer_requests) requests_max_expiry,
            (select count(*) from tickets where client_id is not null) sold,
            (select count(*) from clients) clients,
            (select count(*) from audit_logs) audits,
            (select count(*) from buyer_account_events) events,
            (select count(*) from notifications) notifications,
            (select count(*) from seller_payment_accounts) accounts,
            (select coalesce(max(updated_at)::text, '') from seller_payment_accounts) accounts_updated`,
  )
  return rows[0]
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
         (select id from notifications where entity_id = any($1::uuid[]))`,
      [requestIds],
    )
    await db.query('delete from notifications where entity_id = any($1::uuid[])', [requestIds])
    await db.query(
      `delete from notifications where entity_id in
         (select id from tickets where raffle_id = any($1::uuid[]))`,
      [rifas],
    )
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
      `select id from clients where name like $1 || '%' or email like '%' || $2`,
      [CLIENT_PREFIX, EMAIL_DOMAIN],
    )
    const clientIds = clientes.map((c) => c.id)
    await db.query('delete from clients where id = any($1::uuid[])', [clientIds])
    await db.query(
      `delete from audit_logs where entity_id = any($1::uuid[])
          or (entity_type in ('buyer_request', 'buyer_client_link')
              and (new_values ->> 'buyer_account_id') = any($2::text[]))
          or new_values ->> 'raffle_id' = any($3::text[])
          or (entity_type = 'payment_account' and entity_id in
                (select id from seller_payment_accounts where seller_id = any($4::uuid[])))`,
      [
        [...requestIds, ...rifas, ...clientIds],
        buyerIds,
        rifas,
        [ctx.ids.seller1, ctx.ids.seller2, ctx.ids.otherOrgSeller],
      ],
    )
    await db.query('delete from seller_payment_accounts where seller_id = any($1::uuid[])', [
      [ctx.ids.seller1, ctx.ids.seller2, ctx.ids.otherOrgSeller],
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

  raffleId = await nuevaRifa(ctx.demoOrg.id, RIFA, ctx.ids.owner, 2)
  const { rows: ctlOwner } = await db.query(
    "select m.profile_id from memberships m where m.organization_id = $1 and m.role = 'owner'",
    [ctx.controlOrg.id],
  )
  raffleCtlId = await nuevaRifa(ctx.controlOrg.id, RIFA_CTL, ctlOwner[0].profile_id, 1)
  await boletas(raffleId, ctx.demoOrg.id, ctx.ids.seller1, ctx.ids.owner, 1, 30, 2)
  await boletas(raffleId, ctx.demoOrg.id, ctx.ids.seller2, ctx.ids.owner, 101, 10, 2)
  await boletas(
    raffleCtlId,
    ctx.controlOrg.id,
    ctx.ids.otherOrgSeller,
    ctlOwner[0].profile_id,
    1,
    10,
    1,
  )
  await catalogo(ctx.ids.seller1, ctx.demoOrg.id, SLUG_V1, raffleId, '573003456789')
  await catalogo(ctx.ids.seller2, ctx.demoOrg.id, SLUG_V2, raffleId, '573004567890')
  await catalogo(ctx.ids.otherOrgSeller, ctx.controlOrg.id, SLUG_CTL, raffleCtlId, '573012222222')

  // Las cuentas las crea cada vendedor con sus RPC, con la etiqueta privada.
  const a = SELLER1_ACCOUNTS
  const creadas = [
    await seller1.rpc('create_seller_payment_account', {
      p_kind: 'nequi',
      p_holder_name: a.nequi.holder,
      p_phone: a.nequi.phone,
      p_label: LABEL,
    }),
    await seller1.rpc('create_seller_payment_account', {
      p_kind: 'daviplata',
      p_holder_name: a.daviplata.holder,
      p_phone: a.daviplata.phone,
      p_label: LABEL,
    }),
    await seller1.rpc('create_seller_payment_account', {
      p_kind: 'bank',
      p_holder_name: a.bank.holder,
      p_bank_name: a.bank.bank,
      p_account_type: a.bank.type,
      p_account_number: a.bank.number,
      p_label: LABEL,
    }),
    await seller1.rpc('create_seller_payment_account', {
      p_kind: 'breb',
      p_holder_name: a.breb.holder,
      p_identifier: a.breb.identifier,
      p_label: LABEL,
    }),
    await seller1.rpc('create_seller_payment_account', {
      p_kind: 'other',
      p_holder_name: a.other.holder,
      p_identifier: a.other.identifier,
      p_label: LABEL,
    }),
  ]
  for (const [i, kind] of ['nequi', 'daviplata', 'bank', 'breb', 'other'].entries()) {
    const { data, error } = creadas[i]!
    if (error) throw new Error(`${kind}: ${error.message}`)
    accountIds[kind] = (data as { id: string }).id
  }
  const ctl = await otherOrgSeller.rpc('create_seller_payment_account', {
    p_kind: 'nequi',
    p_holder_name: 'Otra Organización Pago',
    p_phone: '315 999 0000',
    p_label: LABEL,
  })
  if (ctl.error) throw new Error(ctl.error.message)

  ana = await crearComprador('Ana Pago Compradora', '+573105551101')
  beto = await crearComprador('Beto Pago Comprador', '+573105551202')
}, 120_000)

afterAll(async () => {
  await db.query("select set_app_feature_flag('buyer_portal', true)")
  await limpiar()
  await db.end()
}, 120_000)

// ---------------------------------------------------------------------------
// Lo que da: las cuentas activas, en su orden, sin nada privado
// ---------------------------------------------------------------------------

describe('Las cuentas de la solicitud', () => {
  let requestId: string

  beforeAll(async () => {
    requestId = await solicitud(ana, SLUG_V1, ['0001', '0002'])
  })

  it('BP-01: las cinco formas, en el orden del vendedor, con el dato tal como se guardó', async () => {
    expect(await estado(ana.client, requestId)).toBe('new')
    const { data, error } = await cuentas(ana.client, requestId)
    expect(error).toBeNull()
    const a = SELLER1_ACCOUNTS
    expect(data).toEqual([
      {
        sort_order: 1,
        kind: 'nequi',
        holder_name: a.nequi.holder,
        phone: a.nequi.phone,
        bank_name: null,
        account_type: null,
        account_number: null,
        identifier: null,
      },
      {
        sort_order: 2,
        kind: 'daviplata',
        holder_name: a.daviplata.holder,
        phone: a.daviplata.phone,
        bank_name: null,
        account_type: null,
        account_number: null,
        identifier: null,
      },
      {
        sort_order: 3,
        kind: 'bank',
        holder_name: a.bank.holder,
        phone: null,
        bank_name: a.bank.bank,
        account_type: 'checking',
        account_number: a.bank.number,
        identifier: null,
      },
      {
        sort_order: 4,
        kind: 'breb',
        holder_name: a.breb.holder,
        phone: null,
        bank_name: null,
        account_type: null,
        account_number: null,
        identifier: a.breb.identifier,
      },
      {
        sort_order: 5,
        kind: 'other',
        holder_name: a.other.holder,
        phone: null,
        bank_name: null,
        account_type: null,
        account_number: null,
        identifier: a.other.identifier,
      },
    ])
  })

  it('BP-02: ni el id de la cuenta ni su etiqueta privada viajan en la respuesta', async () => {
    const { data } = await cuentas(ana.client, requestId)
    for (const row of data ?? []) expect(Object.keys(row).sort()).toEqual(COLUMNS)
    const json = JSON.stringify(data)
    expect(json).not.toContain(LABEL)
    for (const id of Object.values(accountIds)) expect(json).not.toContain(id)
  })

  it('BP-03: la tabla sigue cerrada al comprador; solo la función da las cuentas', async () => {
    const { data, error } = await ana.client
      .from('seller_payment_accounts')
      .select('id, label, phone')
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it('BP-04: una cuenta archivada, editada o movida se ve así en la siguiente lectura', async () => {
    const archive = await seller1.rpc('archive_seller_payment_account', {
      p_id: accountIds.daviplata!,
    })
    expect(archive.error).toBeNull()
    const update = await seller1.rpc('update_seller_payment_account', {
      p_id: accountIds.breb!,
      p_holder_name: 'María Gómez Pago',
      p_identifier: '@NuevaLlave.007',
      p_label: LABEL,
    })
    expect(update.error).toBeNull()
    const reorder = await seller1.rpc('reorder_seller_payment_accounts', {
      p_ids: [accountIds.other!, accountIds.breb!, accountIds.bank!, accountIds.nequi!],
    })
    expect(reorder.error).toBeNull()

    const { data } = await cuentas(ana.client, requestId)
    expect((data ?? []).map((r) => [r.sort_order, r.kind])).toEqual([
      [1, 'other'],
      [2, 'breb'],
      [3, 'bank'],
      [4, 'nequi'],
    ])
    expect(data?.find((r) => r.kind === 'breb')?.identifier).toBe('@NuevaLlave.007')
    expect(data?.some((r) => r.kind === 'daviplata')).toBe(false)

    // Vuelve a usar la archivada: aparece al final, sin congelar nada en la solicitud.
    const restore = await seller1.rpc('restore_seller_payment_account', {
      p_id: accountIds.daviplata!,
    })
    expect(restore.error).toBeNull()
    const despues = await cuentas(ana.client, requestId)
    expect((despues.data ?? []).map((r) => r.kind)).toEqual([
      'other',
      'breb',
      'bank',
      'nequi',
      'daviplata',
    ])
  })

  it('BP-05: leer, una y otra vez, no paga, no reserva, no alarga ni audita nada', async () => {
    const antes = await huella()
    for (let i = 0; i < 5; i += 1) await cuentas(ana.client, requestId)
    await cuentas(beto.client, requestId)
    await cuentas(anonClient(), requestId)
    expect(await huella()).toEqual(antes)
  })
})

// ---------------------------------------------------------------------------
// De quien: solo el comprador de la solicitud, y del vendedor de la solicitud
// ---------------------------------------------------------------------------

describe('Aislamiento', () => {
  let deAna: string
  let deBeto: string
  let deAnaOtraOrg: string

  beforeAll(async () => {
    deAna = await solicitud(ana, SLUG_V1, ['0003'])
    deBeto = await solicitud(beto, SLUG_V2, ['0101'])
    deAnaOtraOrg = await solicitud(ana, SLUG_CTL, ['001'], null)
  })

  it('BP-06: otra persona compradora no lee las cuentas de una solicitud ajena', async () => {
    const { data, error } = await cuentas(beto.client, deAna)
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it('BP-07: una solicitud inexistente responde igual que una ajena', async () => {
    const inventada = await cuentas(ana.client, crypto.randomUUID())
    expect(inventada.error).toBeNull()
    expect(inventada.data).toEqual([])
    // Ni el id de un vendedor ni el de una cuenta sirven como solicitud.
    for (const id of [ctx.ids.seller1, accountIds.nequi!]) {
      const { data, error } = await cuentas(ana.client, id)
      expect(error).toBeNull()
      expect(data).toEqual([])
    }
  })

  it('BP-08: cada solicitud trae las cuentas de SU vendedor, también en otra organización', async () => {
    const otra = await cuentas(ana.client, deAnaOtraOrg)
    expect(otra.data).toEqual([
      {
        sort_order: 1,
        kind: 'nequi',
        holder_name: 'Otra Organización Pago',
        phone: '315 999 0000',
        bank_name: null,
        account_type: null,
        account_number: null,
        identifier: null,
      },
    ])
    const propia = await cuentas(ana.client, deAna)
    expect((propia.data ?? []).length).toBe(5)
    expect(JSON.stringify(propia.data)).not.toContain('Otra Organización Pago')
  })

  it('BP-09: un vendedor sin cuentas activas da una lista vacía, sin error', async () => {
    const { data, error } = await cuentas(beto.client, deBeto)
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it('BP-10: sin sesión, sin cuenta de comprador o sin correo confirmado, no lee nada', async () => {
    const anon = await cuentas(anonClient(), deAna)
    expect(anon.data).toBeNull()
    expect(anon.error?.code).toBe('42501')

    for (const interno of [seller1, owner]) {
      const { data, error } = await cuentas(interno, deAna)
      expect(data).toBeNull()
      expect(error?.message).toBe('Ingresa con tu cuenta de comprador para continuar.')
    }

    await db.query('update auth.users set email_confirmed_at = null where id = $1', [ana.authId])
    try {
      const { data, error } = await cuentas(ana.client, deAna)
      expect(data).toBeNull()
      expect(error?.message).toBe('Ingresa con tu cuenta de comprador para continuar.')
    } finally {
      await db.query('update auth.users set email_confirmed_at = now() where id = $1', [ana.authId])
    }
  })

  it('BP-11: con el portal apagado no responde, aunque se la llame por la API', async () => {
    await db.query("select set_app_feature_flag('buyer_portal', false)")
    try {
      const { data, error } = await cuentas(ana.client, deAna)
      expect(data).toBeNull()
      expect(error?.code).toBe('0A000')
    } finally {
      await db.query("select set_app_feature_flag('buyer_portal', true)")
    }
  })

  it('BP-12: solo la ejecutan las sesiones autenticadas, con su search_path fijo', async () => {
    const { rows } = await db.query(
      `select has_function_privilege('anon', p.oid, 'EXECUTE') anon,
              has_function_privilege('authenticated', p.oid, 'EXECUTE') authenticated,
              p.prosecdef, p.provolatile, p.proconfig
         from pg_proc p where p.proname = 'buyer_request_payment_accounts'`,
    )
    expect(rows).toEqual([
      {
        anon: false,
        authenticated: true,
        prosecdef: true,
        provolatile: 's',
        proconfig: ['search_path=public, pg_temp'],
      },
    ])
  })
})

// ---------------------------------------------------------------------------
// Cuando: solo mientras la solicitud invita a pagar (BR-Y31)
// ---------------------------------------------------------------------------

describe('Según el estado de la solicitud', () => {
  it('BP-13: con la reserva vencida no da cuentas, y nada la alarga', async () => {
    const requestId = await solicitud(ana, SLUG_V1, ['0004', '0005'])
    expect((await cuentas(ana.client, requestId)).data?.length).toBe(5)
    await db.query(
      `update buyer_requests set submitted_at = now() - interval '20 minutes',
              expires_at = now() - interval '1 minute' where id = $1`,
      [requestId],
    )
    await db.query(
      `update ticket_holds set started_at = now() - interval '20 minutes', expires_at = now() - interval '1 minute'
        where id in (select hold_id from buyer_request_lines where request_id = $1)`,
      [requestId],
    )
    const { rows: antes } = await db.query('select expires_at from buyer_requests where id = $1', [
      requestId,
    ])
    expect(await estado(ana.client, requestId)).toBe('expired')
    const { data, error } = await cuentas(ana.client, requestId)
    expect(error).toBeNull()
    expect(data).toEqual([])
    const { rows: despues } = await db.query(
      'select expires_at from buyer_requests where id = $1',
      [requestId],
    )
    expect(despues).toEqual(antes)
  })

  it('BP-14: atendida en parte, no da cuentas (primero se consulta y se contacta)', async () => {
    const requestId = await solicitud(ana, SLUG_V1, ['0006', '0007'])
    const [primera] = await lineas(requestId)
    await atender(seller1, requestId, [{ line_id: primera!, action: 'assign', amount: 0 }])
    expect(await estado(ana.client, requestId)).toBe('partial')
    const { data, error } = await cuentas(ana.client, requestId)
    expect(error).toBeNull()
    expect(data).toEqual([])
  })

  it('BP-15: atendida entera —asignadas o devueltas— no da cuentas', async () => {
    const asignada = await solicitud(ana, SLUG_V1, ['0008'])
    const [l1] = await lineas(asignada)
    await atender(seller1, asignada, [{ line_id: l1!, action: 'assign', amount: 0 }])
    expect(await estado(ana.client, asignada)).toBe('done')
    expect((await cuentas(ana.client, asignada)).data).toEqual([])

    const devuelta = await solicitud(ana, SLUG_V1, ['0009', '0010'])
    const ids = await lineas(devuelta)
    await atender(
      seller1,
      devuelta,
      ids.map((id) => ({ line_id: id, action: 'return' as const })),
    )
    expect(await estado(ana.client, devuelta)).toBe('done')
    expect((await cuentas(ana.client, devuelta)).data).toEqual([])
  })

  it('BP-16: con el catálogo cerrado o el vendedor inactivo no da cuentas; al reabrir, sí', async () => {
    const requestId = await solicitud(ana, SLUG_V1, ['0011'])
    expect((await cuentas(ana.client, requestId)).data?.length).toBe(5)

    await db.query(
      'update memberships set public_catalog_enabled = false where profile_id = $1 and organization_id = $2',
      [ctx.ids.seller1, ctx.demoOrg.id],
    )
    try {
      expect((await cuentas(ana.client, requestId)).data).toEqual([])
    } finally {
      await db.query(
        'update memberships set public_catalog_enabled = true where profile_id = $1 and organization_id = $2',
        [ctx.ids.seller1, ctx.demoOrg.id],
      )
    }

    await db.query(
      'update memberships set is_active = false where profile_id = $1 and organization_id = $2',
      [ctx.ids.seller1, ctx.demoOrg.id],
    )
    try {
      expect((await cuentas(ana.client, requestId)).data).toEqual([])
    } finally {
      await db.query(
        'update memberships set is_active = true where profile_id = $1 and organization_id = $2',
        [ctx.ids.seller1, ctx.demoOrg.id],
      )
    }

    // Desde la 0092 (BR-Y59) desactivar al vendedor CANCELA una compra pendiente
    // de pago y libera sus boletas: al reactivarlo no vuelve, así que tampoco hay
    // cuentas que enseñar. Otra compra, ya con el vendedor activo, sí las tiene.
    expect((await cuentas(ana.client, requestId)).data).toEqual([])
    const { rows } = await db.query<{ cancelled_by: string | null }>(
      'select cancelled_by from buyer_requests where id = $1',
      [requestId],
    )
    expect(rows[0]!.cancelled_by).toBe('seller_inactive')
    const otra = await solicitud(ana, SLUG_V1, ['0011'])
    expect((await cuentas(ana.client, otra)).data?.length).toBe(5)
  })
})
