/**
 * Portal del comprador: cuenta, carritos, solicitudes con reserva y su gestion
 * por el vendedor (D-263, 0085, BR-Y01..BR-Y30).
 *
 * Las pruebas operan con SESIONES REALES: compradores creados como los crea el
 * registro —usuario de Auth con la clave de servicio y `buyer_register_account`—
 * y los vendedores y el personal del seed. `pg` como superusuario solo prepara,
 * mueve el reloj, provoca fallos y comprueba (D-043).
 *
 * DATOS PROPIOS. Dos rifas «(pruebas)» —una de dos números de cuatro cifras en
 * «Rifas Demo» y otra de UN número de tres cifras en «Rifas Control»—, sus
 * boletas, los catalogos de tres vendedores y los compradores de la suite. Todo
 * se borra al final en una transaccion (I-059).
 */
import { Client as PgClient } from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  BUYER_CONSENT_VERSIONS,
  BUYER_PAYMENT_POLICY,
  BUYER_RULE_MESSAGES,
  BUYER_RESERVATION_DEFAULT_MINUTES,
  amountAbovePriceMessage,
  buyerNameProblem,
  buyerPaymentProblem,
  buyerPhoneProblem,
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

const RIFA = 'Rifa Comprador (pruebas)'
const RIFA_CTL = 'Rifa Comprador Control (pruebas)'
const SLUG_V1 = 'pruebas-comprador-uno'
const SLUG_V2 = 'pruebas-comprador-dos'
const SLUG_CTL = 'pruebas-comprador-control'
const SLUGS = [SLUG_V1, SLUG_V2, SLUG_CTL]
const EMAIL_DOMAIN = '@comprador-pruebas.test'
const PASSWORD = 'CompradorPrueba2026'
const CLIENT_PREFIX = 'Comprador prueba'

let db: PgClient
let ctx: Awaited<ReturnType<typeof loadSeedContext>>
let owner: Client
let admin: Client
let seller1: Client
let seller2: Client
let otherOrgSeller: Client

let raffleId: string
let raffleCtlId: string

type Buyer = { client: Client; authId: string; accountId: string; email: string; phone: string }

let ana: Buyer
let beto: Buyer

type SubmitRow = {
  outcome: string
  request_id: string | null
  reference: string | null
  expires_at: string | null
  line_count: number | null
  remaining_count: number
  unavailable_items: { item_id: string; daily_number: string; weekly_number: string | null }[]
}

type ProcessRow = {
  outcome: string
  assigned_count: number
  returned_count: number
  received_total: number
  payment_id: string | null
  client_id: string | null
  pending_count: number
}

let numberSeq = 0
const svc = serviceClient()

// ---------------------------------------------------------------------------
// Preparacion
// ---------------------------------------------------------------------------

async function crearComprador(
  nombre: string,
  phone: string,
  options: { confirm?: boolean } = {},
): Promise<Buyer> {
  numberSeq += 1
  const email = `comprador-${Date.now()}-${numberSeq}${EMAIL_DOMAIN}`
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
  if (options.confirm !== false) {
    const confirmed = await svc.auth.admin.updateUserById(authId, { email_confirm: true })
    if (confirmed.error) throw new Error(confirmed.error.message)
  }
  const client = anonClient()
  if (options.confirm !== false) {
    const login = await client.auth.signInWithPassword({ email, password: PASSWORD })
    if (login.error) throw new Error(login.error.message)
  }
  return { client, authId, accountId: registered.data as string, email, phone }
}

async function nuevaRifa(
  orgId: string,
  nombre: string,
  createdBy: string,
  grupos: 1 | 2,
  price = 120000,
): Promise<string> {
  const { rows } = await db.query(
    grupos === 2
      ? `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by,
                             number_group_count, first_group_name, first_group_digits,
                             second_group_name, second_group_digits)
         values ($1, $2, $3, 'active', current_date, current_date + 60, $4, 2, 'Diario', 4, 'Semanal', 4)
         returning id`
      : `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by,
                             number_group_count, first_group_name, first_group_digits,
                             second_group_name, second_group_digits)
         values ($1, $2, $3, 'active', current_date, current_date + 60, $4, 1, 'Número', 3, null, null)
         returning id`,
    [orgId, nombre, price, createdBy],
  )
  return rows[0].id as string
}

/** Boletas disponibles de un vendedor, con números consecutivos. */
async function boletas(
  raffle: string,
  orgId: string,
  sellerId: string,
  createdBy: string,
  desde: number,
  cantidad: number,
  grupos: 1 | 2,
  semanal = '0001',
) {
  await db.query(
    grupos === 2
      ? `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                              weekly_number, inventory_status)
         select $1, $2, $3, $4, lpad(n::text, 4, '0'), $7, 'available'
           from generate_series($5::int, $5::int + $6::int - 1) n`
      : `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                              inventory_status)
         select $1, $2, $3, $4, lpad(n::text, 3, '0'), 'available'
           from generate_series($5::int, $5::int + $6::int - 1) n`,
    grupos === 2
      ? [orgId, raffle, sellerId, createdBy, desde, cantidad, semanal]
      : [orgId, raffle, sellerId, createdBy, desde, cantidad],
  )
}

async function catalogo(
  sellerId: string,
  orgId: string,
  slug: string,
  raffle: string,
  whatsapp: string,
) {
  await db.query(
    `update memberships
        set public_slug = $3, public_catalog_enabled = true, public_whatsapp_number = $4,
            public_raffle_id = $5
      where profile_id = $1 and organization_id = $2`,
    [sellerId, orgId, slug, whatsapp, raffle],
  )
}

async function ticketId(raffle: string, daily: string, weekly: string | null): Promise<string> {
  const { rows } = await db.query(
    `select id from tickets where raffle_id = $1 and daily_number = $2
        and weekly_number is not distinct from $3`,
    [raffle, daily, weekly],
  )
  if (!rows[0]) throw new Error(`No existe la boleta ${daily}/${weekly}`)
  return rows[0].id as string
}

async function agregar(buyer: Buyer, slug: string, daily: string, weekly: string | null = '0001') {
  const { data, error } = await buyer.client.rpc('buyer_cart_add', {
    p_slug: slug,
    p_daily: daily,
    p_weekly: weekly ?? undefined,
  })
  if (error) throw new Error(error.message)
  return data![0] as { outcome: string; cart_id: string | null; item_id: string | null }
}

async function enviar(buyer: Buyer, cartId: string, key: string = crypto.randomUUID()) {
  const { data, error } = await buyer.client.rpc('buyer_submit_cart', {
    p_cart_id: cartId,
    p_request_key: key,
  })
  if (error) throw new Error(error.message)
  return data![0] as unknown as SubmitRow
}

async function lineas(requestId: string) {
  const { rows } = await db.query<{
    id: string
    ticket_id: string
    hold_id: string
    status: string
    daily_number: string
  }>(
    `select l.id, l.ticket_id, l.hold_id, l.status, t.daily_number
       from buyer_request_lines l join tickets t on t.id = l.ticket_id
      where l.request_id = $1 order by l.position`,
    [requestId],
  )
  return rows
}

async function atender(
  seller: Client,
  requestId: string,
  lines: { line_id: string; action: 'assign' | 'return'; amount?: number; sale_price?: number }[],
  options: { clientMode?: string; clientId?: string; operationId?: string } = {},
) {
  return seller.rpc('seller_process_buyer_request', {
    p_request_id: requestId,
    p_operation_id: options.operationId ?? crypto.randomUUID(),
    p_lines: lines,
    p_client_mode: options.clientMode,
    p_client_id: options.clientId,
    p_payment_method: 'transfer',
  })
}

async function catalogoPublico(slug: string) {
  const { data: tickets, error } = await svc.rpc('public_catalog_tickets', {
    p_slug: slug,
    p_limit: 61,
  })
  if (error) throw new Error(error.message)
  const { data: meta } = await svc.rpc('public_catalog_seller', { p_slug: slug })
  return {
    numbers: (tickets ?? []).map((t) => t.daily_number),
    available: Number(meta![0]!.available_count),
    taken: Number(meta![0]!.taken_count),
  }
}

async function limpiar() {
  const { rows } = await db.query<{ id: string }>(
    'select id from raffles where name = any($1::text[])',
    [[RIFA, RIFA_CTL]],
  )
  const rifas = rows.map((row) => row.id)
  const { rows: cuentas } = await db.query<{ id: string; auth_user_id: string }>(
    `select b.id, b.auth_user_id from buyer_accounts b
       join auth.users u on u.id = b.auth_user_id
      where u.email like '%' || $1`,
    [EMAIL_DOMAIN],
  )
  const accountIds = cuentas.map((c) => c.id)
  const authIds = cuentas.map((c) => c.auth_user_id)
  const { rows: requests } = await db.query<{ id: string }>(
    'select id from buyer_requests where buyer_account_id = any($1::uuid[]) or raffle_id = any($2::uuid[])',
    [accountIds, rifas],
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
    await db.query("delete from push_subscriptions where endpoint like '%comprador-pruebas%'")
    await db.query(
      'delete from buyer_purchases where buyer_account_id = any($1::uuid[]) or raffle_id = any($2::uuid[])',
      [accountIds, rifas],
    )
    await db.query('delete from buyer_client_links where buyer_account_id = any($1::uuid[])', [
      accountIds,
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
      [accountIds],
    )
    await db.query('delete from buyer_carts where buyer_account_id = any($1::uuid[])', [accountIds])
    await db.query('delete from buyer_consents where buyer_account_id = any($1::uuid[])', [
      accountIds,
    ])
    await db.query('delete from buyer_account_events where buyer_account_id = any($1::uuid[])', [
      accountIds,
    ])
    await db.query('delete from buyer_identifiers where buyer_account_id = any($1::uuid[])', [
      accountIds,
    ])
    await db.query('delete from buyer_accounts where id = any($1::uuid[])', [accountIds])
    if (rifas.length > 0) {
      await db.query('delete from ticket_holds where raffle_id = any($1::uuid[])', [rifas])
      await db.query(
        `delete from payment_allocations where ticket_id in
           (select id from tickets where raffle_id = any($1::uuid[]))`,
        [rifas],
      )
      await db.query(
        `delete from payments p where not exists
           (select 1 from payment_allocations pa where pa.payment_id = p.id)
           and p.client_id in (select id from clients where name like $1 || '%')`,
        [CLIENT_PREFIX],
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
    await db.query(`delete from clients where name like $1 || '%'`, [CLIENT_PREFIX])
    await db.query(
      `delete from audit_logs where entity_id = any($1::uuid[])
          or (entity_type in ('buyer_request', 'buyer_client_link')
              and (new_values ->> 'buyer_account_id') = any($2::text[]))
          or new_values ->> 'raffle_id' = any($3::text[])`,
      [[...requestIds, ...rifas], accountIds, rifas],
    )
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  }
  for (const id of authIds) {
    await svc.auth.admin.deleteUser(id)
  }
  // Los usuarios de Auth sin cuenta que dejo una prueba (los de registro fallido).
  const { rows: sueltos } = await db.query<{ id: string }>(
    `select id from auth.users where email like '%' || $1`,
    [EMAIL_DOMAIN],
  )
  for (const row of sueltos) await svc.auth.admin.deleteUser(row.id)
}

beforeAll(async () => {
  db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  ctx = await loadSeedContext()
  await db.query("select set_app_feature_flag('buyer_portal', true)")
  await limpiar()

  ;[owner, admin, seller1, seller2, otherOrgSeller] = await Promise.all([
    signInAs(USERS.owner),
    signInAs(USERS.admin),
    signInAs(USERS.seller1),
    signInAs(USERS.seller2),
    signInAs(USERS.otherOrgSeller),
  ])

  raffleId = await nuevaRifa(ctx.demoOrg.id, RIFA, ctx.ids.owner, 2)
  const { rows: ctlOwner } = await db.query(
    "select m.profile_id from memberships m where m.organization_id = $1 and m.role = 'owner'",
    [ctx.controlOrg.id],
  )
  raffleCtlId = await nuevaRifa(ctx.controlOrg.id, RIFA_CTL, ctlOwner[0].profile_id, 1, 50000)

  await boletas(raffleId, ctx.demoOrg.id, ctx.ids.seller1, ctx.ids.owner, 1, 40, 2)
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

  ana = await crearComprador('Ana Compradora', '+573105550101')
  beto = await crearComprador('Beto Comprador', '+573105550202')
}, 120_000)

afterAll(async () => {
  await limpiar()
  await db.end()
}, 120_000)

// ---------------------------------------------------------------------------
// Reglas en espejo (BR-Y02..BR-Y04, BR-Y22)
// ---------------------------------------------------------------------------

describe('Reglas en espejo con TypeScript', () => {
  it('BY-01: las frases del nombre y del celular son las mismas en la base y en la aplicación', async () => {
    const nombres = ['', ' Ana', 'A', 'Ana\nTorres', 'x'.repeat(121), 'Ana Torres']
    for (const nombre of nombres) {
      const { rows } = await db.query('select buyer_name_problem($1) as p', [nombre])
      expect(rows[0].p, nombre).toBe(buyerNameProblem(nombre))
    }
    const celulares = [
      '',
      '3001234567',
      '+57300123456',
      '+573001234567',
      '+576011234567',
      '+5491112345678',
    ]
    for (const celular of celulares) {
      const { rows } = await db.query('select buyer_phone_problem($1) as p', [celular])
      expect(rows[0].p, celular).toBe(buyerPhoneProblem(celular))
    }
  })

  it('BY-02: la forma de cobro y las versiones de los textos coinciden', async () => {
    const casos: [string, number, number][] = [
      ['allow_unpaid', 0, 120000],
      ['allow_unpaid', -1, 120000],
      ['allow_unpaid', 130000, 120000],
      ['require_deposit', 0, 120000],
      ['require_full', 60000, 120000],
      ['require_full', 120000, 120000],
      ['otra', 0, 120000],
    ]
    for (const [policy, amount, price] of casos) {
      const { rows } = await db.query('select buyer_payment_problem($1, $2, $3) as p', [
        policy,
        amount,
        price,
      ])
      expect(rows[0].p, `${policy} ${amount}`).toBe(buyerPaymentProblem(policy, amount, price))
    }
    expect(amountAbovePriceMessage(120000)).toContain('$120.000')
    const { rows } = await db.query(
      `select buyer_consent_version('terms') t, buyer_consent_version('privacy') p,
              buyer_consent_version('marketing') m, buyer_reservation_default_minutes() d,
              buyer_payment_policy() pol`,
    )
    expect(rows[0]).toEqual({
      t: BUYER_CONSENT_VERSIONS.terms,
      p: BUYER_CONSENT_VERSIONS.privacy,
      m: BUYER_CONSENT_VERSIONS.marketing,
      d: BUYER_RESERVATION_DEFAULT_MINUTES,
      pol: BUYER_PAYMENT_POLICY,
    })
    // La política de hoy: se asigna con o sin abono (BR-Y22).
    expect(BUYER_PAYMENT_POLICY).toBe('allow_unpaid')
  })
})

// ---------------------------------------------------------------------------
// La cuenta (BR-Y01..BR-Y06)
// ---------------------------------------------------------------------------

describe('Cuenta del comprador', () => {
  it('BY-03: registrarse no crea perfil interno ni membresía, y guarda lo aceptado con su versión', async () => {
    const { rows } = await db.query(
      `select (select count(*) from profiles where id = $1)::int as perfiles,
              (select count(*) from memberships where profile_id = $1)::int as membresias,
              (select array_agg(document || ':' || version || ':' || accepted order by document)
                 from buyer_consents where buyer_account_id = $2) as consentimientos,
              (select origin from buyer_accounts where id = $2) as origen`,
      [ana.authId, ana.accountId],
    )
    expect(rows[0].perfiles).toBe(0)
    expect(rows[0].membresias).toBe(0)
    expect(rows[0].origen).toBe('signup')
    expect(rows[0].consentimientos).toEqual([
      `marketing:${BUYER_CONSENT_VERSIONS.marketing}:false`,
      `privacy:${BUYER_CONSENT_VERSIONS.privacy}:true`,
      `terms:${BUYER_CONSENT_VERSIONS.terms}:true`,
    ])
  })

  it('BY-04: solo el servidor registra y resuelve un celular; una sesión no puede', async () => {
    const intento = await ana.client.rpc('buyer_register_account', {
      p_auth_user_id: ana.authId,
      p_full_name: 'Otra',
      p_phone: '+573001112233',
      p_phone_country: 'CO',
      p_terms_version: BUYER_CONSENT_VERSIONS.terms,
      p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    })
    expect(intento.error?.code).toBe('42501')
    const resolver = await ana.client.rpc('buyer_login_email_for_phone', { p_phone: ana.phone })
    expect(resolver.error?.code).toBe('42501')
    const anonimo = await anonClient().rpc('buyer_login_email_for_phone', { p_phone: ana.phone })
    expect(anonimo.error).not.toBeNull()
    const servidor = await svc.rpc('buyer_login_email_for_phone', { p_phone: ana.phone })
    expect(servidor.data).toBe(ana.email)
  })

  it('BY-05: el registro rechaza datos sin forma y textos de otra versión, con las frases de siempre', async () => {
    const created = await svc.auth.admin.createUser({
      email: `rechazo-${Date.now()}${EMAIL_DOMAIN}`,
      password: PASSWORD,
      user_metadata: { rifas_account: 'buyer' },
    })
    const id = created.data.user!.id
    const base = {
      p_auth_user_id: id,
      p_full_name: 'Carla Prueba',
      p_phone: '+573001112233',
      p_phone_country: 'CO',
      p_terms_version: BUYER_CONSENT_VERSIONS.terms,
      p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    }
    const telefono = await svc.rpc('buyer_register_account', { ...base, p_phone: '+57600' })
    expect(telefono.error?.message).toBe(BUYER_RULE_MESSAGES.phoneFormat)
    const version = await svc.rpc('buyer_register_account', {
      ...base,
      p_terms_version: 'terminos-viejos',
    })
    expect(version.error?.message).toContain('Los textos que aceptaste cambiaron')
    await svc.auth.admin.deleteUser(id)
  })

  it('BY-06: sin el correo verificado no hay ingreso ni portal', async () => {
    const pendiente = await crearComprador('Carla Pendiente', '+573105550303', { confirm: false })
    const login = await anonClient().auth.signInWithPassword({
      email: pendiente.email,
      password: PASSWORD,
    })
    expect(login.error?.code).toBe('email_not_confirmed')
    // Con una sesión forzada (JWT de esa cuenta), la base sigue diciendo que no.
    await db.query('begin')
    try {
      await db.query(`select set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify({ sub: pendiente.authId, role: 'authenticated' }),
      ])
      await expect(db.query('select * from buyer_profile()')).rejects.toThrow(
        'Ingresa con tu cuenta de comprador',
      )
    } finally {
      await db.query('rollback')
    }
    const { rows } = await db.query(
      "select login_enabled from buyer_identifiers where buyer_account_id = $1 and kind = 'phone'",
      [pendiente.accountId],
    )
    expect(rows[0].login_enabled).toBe(false)
  })

  it('BY-07: el celular sirve para ingresar solo a la primera cuenta verificada; la otra queda en conflicto, sin saber de quién', async () => {
    const otra = await crearComprador('Dora Duplicada', ana.phone)
    const { rows } = await db.query(
      `select buyer_account_id, login_enabled, in_conflict, verified_at
         from buyer_identifiers where kind = 'phone' and value = $1 order by created_at`,
      [ana.phone],
    )
    expect(rows.map((r) => [r.login_enabled, r.in_conflict])).toEqual([
      [true, false],
      [false, true],
    ])
    // Ningun celular figura como verificado: no hay forma de comprobarlo todavia.
    expect(rows.every((r) => r.verified_at === null)).toBe(true)
    const perfil = await otra.client.rpc('buyer_profile')
    expect(perfil.data![0]!.phone_in_conflict).toBe(true)
    expect(JSON.stringify(perfil.data)).not.toContain(ana.email)
    const { error } = await db
      .query(
        "update buyer_identifiers set verified_at = now() where buyer_account_id = $1 and kind = 'phone'",
        [otra.accountId],
      )
      .then(
        () => ({ error: null }),
        (e: Error) => ({ error: e }),
      )
    expect(error?.message).toContain('buyer_identifiers_phone_unverified')
  })

  it('BY-08: una persona interna activa su cuenta de comprador con la misma identidad y sin perder su rol', async () => {
    const vendedor = await signInAs(USERS.seller2)
    const { data, error } = await vendedor.rpc('buyer_activate_account', {
      p_full_name: 'Laura Moreno',
      p_phone: '+573004567890',
      p_phone_country: 'CO',
      p_terms_version: BUYER_CONSENT_VERSIONS.terms,
      p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    })
    expect(error).toBeNull()
    const estado = await vendedor.rpc('buyer_session_state')
    expect(estado.data![0]).toMatchObject({ has_account: true, has_internal_access: true })
    const { rows } = await db.query(
      `select b.origin, (select role from memberships where profile_id = $1 and is_active) as rol
         from buyer_accounts b where b.id = $2`,
      [ctx.ids.seller2, data],
    )
    expect(rows[0]).toEqual({ origin: 'existing_identity', rol: 'seller' })
    // Repetirlo devuelve la misma cuenta.
    const otra = await vendedor.rpc('buyer_activate_account', {
      p_full_name: 'Laura Moreno',
      p_phone: '+573004567890',
      p_phone_country: 'CO',
      p_terms_version: BUYER_CONSENT_VERSIONS.terms,
      p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    })
    expect(otra.data).toBe(data)
    await db.query('delete from buyer_consents where buyer_account_id = $1', [data])
    await db.query('delete from buyer_account_events where buyer_account_id = $1', [data])
    await db.query('delete from buyer_identifiers where buyer_account_id = $1', [data])
    await db.query('delete from buyer_accounts where id = $1', [data])
  })

  it('BY-09: un comprador no es miembro de nada: no lee boletas, clientes ni pagos, ni las funciones del personal o del vendedor', async () => {
    const tickets = await ana.client.from('tickets').select('id').limit(5)
    expect(tickets.data ?? []).toHaveLength(0)
    const clients = await ana.client.from('clients').select('id').limit(5)
    expect(clients.data ?? []).toHaveLength(0)
    const payments = await ana.client.from('payments').select('id').limit(5)
    expect(payments.data ?? []).toHaveLength(0)
    const buyerTables = await ana.client.from('buyer_requests').select('id').limit(1)
    expect(buyerTables.error?.code).toBe('42501')
    const adminList = await ana.client.rpc('admin_list_tickets', {})
    expect(adminList.data ?? []).toHaveLength(0)
    const sellerList = await ana.client.rpc('seller_buyer_requests', {})
    expect(sellerList.data ?? []).toHaveLength(0)
    const estado = await ana.client.rpc('buyer_session_state')
    expect(estado.data![0]).toMatchObject({ has_account: true, has_internal_access: false })
  })

  it('BY-10: con la bandera apagada nada del comprador funciona, ni por la API', async () => {
    await db.query("select set_app_feature_flag('buyer_portal', false)")
    try {
      const perfil = await ana.client.rpc('buyer_profile')
      expect(perfil.error?.message).toBe(
        'Las compras desde el catálogo todavía no están disponibles.',
      )
      const add = await ana.client.rpc('buyer_cart_add', {
        p_slug: SLUG_V1,
        p_daily: '0001',
        p_weekly: '0001',
      })
      expect(add.error?.code).toBe('0A000')
      const vendedor = await seller1.rpc('seller_buyer_requests', {})
      expect(vendedor.error?.code).toBe('0A000')
    } finally {
      await db.query("select set_app_feature_flag('buyer_portal', true)")
    }
  })

  it('BY-11: cambiar el perfil no toca el cliente ni la solicitud que ya recibió el vendedor', async () => {
    const carla = await crearComprador('Carla Perfil', '+573105550404')
    const add = await agregar(carla, SLUG_V1, '0040')
    const sent = await enviar(carla, add.cart_id!)
    const [line] = await lineas(sent.request_id!)
    const op = await atender(
      seller1,
      sent.request_id!,
      [{ line_id: line!.id, action: 'assign', amount: 0 }],
      {
        clientMode: 'new',
      },
    )
    expect(op.error).toBeNull()
    const clientId = (op.data![0] as ProcessRow).client_id
    await db.query('update clients set name = $2 where id = $1', [
      clientId,
      `${CLIENT_PREFIX} Carla`,
    ])

    const upd = await carla.client.rpc('buyer_update_profile', {
      p_full_name: 'Carla Cambiada',
      p_phone: '+573105559999',
      p_phone_country: 'CO',
    })
    expect(upd.error).toBeNull()
    const { rows } = await db.query(
      `select c.name, c.phone, r.buyer_name, r.buyer_phone
         from buyer_requests r join clients c on c.id = $2 where r.id = $1`,
      [sent.request_id, clientId],
    )
    expect(rows[0]).toEqual({
      name: `${CLIENT_PREFIX} Carla`,
      phone: '+573105550404',
      buyer_name: 'Carla Perfil',
      buyer_phone: '+573105550404',
    })
  })
})

// ---------------------------------------------------------------------------
// Carritos (BR-Y07..BR-Y10)
// ---------------------------------------------------------------------------

describe('Carritos', () => {
  it('BY-12: añadir no reserva; un número no se repite y lo ajeno o lo vendido no entra', async () => {
    const primera = await agregar(beto, SLUG_V1, '0002')
    expect(primera.outcome).toBe('added')
    const repetida = await agregar(beto, SLUG_V1, '0002')
    expect(repetida).toMatchObject({ outcome: 'already', item_id: primera.item_id })
    // La 0101 es de Laura, no de Julián: por el catálogo de Julián no existe.
    expect((await agregar(beto, SLUG_V1, '0101')).outcome).toBe('not_found')
    expect((await agregar(beto, SLUG_V1, '9999')).outcome).toBe('not_found')
    expect((await agregar(beto, 'no-existe-este-catalogo', '0002')).outcome).toBe('catalog_closed')

    const { rows } = await db.query(
      'select count(*)::int as n from ticket_holds where ticket_id = $1 and ended_at is null',
      [await ticketId(raffleId, '0002', '0001')],
    )
    expect(rows[0].n).toBe(0)
    expect((await catalogoPublico(SLUG_V1)).numbers).toContain('0002')
  })

  it('BY-13: carritos separados por vendedor y rifa, también de otra organización, sin borrar los demás', async () => {
    await agregar(beto, SLUG_V2, '0101')
    await agregar(beto, SLUG_CTL, '001', null)
    const { data, error } = await beto.client.rpc('buyer_cart_list', {})
    expect(error).toBeNull()
    const nombres = data!
      .map((c) => `${c.organization_name}|${c.seller_name}|${c.item_count}`)
      .sort()
    expect(nombres).toEqual([
      'Rifas Control|Mateo Suarez|1',
      'Rifas Demo|Julian Vargas|1',
      'Rifas Demo|Laura Moreno|1',
    ])
    const control = data!.find((c) => c.organization_name === 'Rifas Control')!
    expect(control.number_group_count).toBe(1)
    const items = await beto.client.rpc('buyer_cart_item_list', { p_cart_id: control.cart_id })
    expect(items.data![0]).toMatchObject({
      daily_number: '001',
      weekly_number: null,
      availability: 'available',
    })
  })

  it('BY-14: pasar lo elegido sin sesión dice qué pasó con cada boleta, en el mismo orden', async () => {
    const vendida = await ticketId(raffleId, '0003', '0001')
    await db.query(
      `update tickets set client_id = $2, inventory_status = 'assigned', sale_price = 120000,
              base_price = 120000, sale_date = current_date, assigned_at = now()
        where id = $1`,
      [vendida, ctx.clients.ana.id],
    )
    const { data, error } = await beto.client.rpc('buyer_cart_merge', {
      p_items: [
        { slug: SLUG_V1, daily: '0004', weekly: '0001' },
        { slug: SLUG_V1, daily: '0003', weekly: '0001' },
        { slug: SLUG_V1, daily: '0004', weekly: '0001' },
        { slug: SLUG_V1, daily: 'abcd', weekly: '0001' },
        { slug: 'cerrado-no-existe', daily: '0004', weekly: '0001' },
      ],
    })
    expect(error).toBeNull()
    expect(data!.map((r) => r.outcome)).toEqual([
      'added',
      'unavailable',
      'already',
      'not_found',
      'catalog_closed',
    ])
    const grande = await beto.client.rpc('buyer_cart_merge', {
      p_items: Array.from({ length: 501 }, () => ({
        slug: SLUG_V1,
        daily: '0004',
        weekly: '0001',
      })),
    })
    expect(grande.error?.message).toContain('500')
  })

  it('BY-15: otra cuenta no ve ni toca un carrito ajeno', async () => {
    const { data } = await beto.client.rpc('buyer_cart_list', {})
    const cart = data![0]!
    const ajeno = await ana.client.rpc('buyer_cart_item_list', { p_cart_id: cart.cart_id })
    expect(ajeno.data ?? []).toHaveLength(0)
    const quitar = await ana.client.rpc('buyer_cart_remove_unavailable', {
      p_cart_id: cart.cart_id,
    })
    expect(quitar.data).toBe(0)
    const enviarAjeno = await ana.client.rpc('buyer_submit_cart', {
      p_cart_id: cart.cart_id,
      p_request_key: crypto.randomUUID(),
    })
    expect(enviarAjeno.error?.message).toBe('Este carrito no existe o no es tuyo.')
  })
})

// ---------------------------------------------------------------------------
// Solicitud y reserva (BR-Y11..BR-Y16)
// ---------------------------------------------------------------------------

describe('Solicitud y reserva', () => {
  let requestId: string

  it('BY-16: confirmar reserva todo el bloque con la hora de la base, saca las boletas del catálogo y avisa al vendedor', async () => {
    const dispositivo = {
      endpoint: `https://fcm.googleapis.com/fcm/send/comprador-pruebas-${'x'.repeat(20)}`,
      p256dh: `B${'Ab3_-'.repeat(17)}x`,
      auth: `${'aB9_-'.repeat(4)}xy`,
    }
    await db.query(
      'insert into push_subscriptions (profile_id, endpoint, p256dh, auth) values ($1, $2, $3, $4)',
      [ctx.ids.seller1, dispositivo.endpoint, dispositivo.p256dh, dispositivo.auth],
    )
    const antes = await catalogoPublico(SLUG_V1)
    const ana1 = await agregar(ana, SLUG_V1, '0010')
    await agregar(ana, SLUG_V1, '0011')
    await agregar(ana, SLUG_V1, '0012')
    await agregar(ana, SLUG_V1, '0013')

    const key = crypto.randomUUID()
    const sent = await enviar(ana, ana1.cart_id!, key)
    expect(sent).toMatchObject({ outcome: 'submitted', line_count: 4, remaining_count: 0 })
    requestId = sent.request_id!
    expect(sent.reference).toMatch(/^S[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/)

    const { rows } = await db.query(
      `select r.reservation_minutes, extract(epoch from r.expires_at - r.submitted_at)::int as segundos,
              (select count(*) from ticket_holds h join buyer_request_lines l on l.hold_id = h.id
                where l.request_id = r.id and h.kind = 'public' and h.ended_at is null
                  and h.seller_id = $2 and h.expires_at = r.expires_at)::int as reservas
         from buyer_requests r where r.id = $1`,
      [requestId, ctx.ids.seller1],
    )
    expect(rows[0]).toEqual({ reservation_minutes: 15, segundos: 900, reservas: 4 })

    const despues = await catalogoPublico(SLUG_V1)
    for (const n of ['0010', '0011', '0012', '0013']) expect(despues.numbers).not.toContain(n)
    expect(despues.available).toBe(antes.available - 4)
    expect(despues.taken).toBe(antes.taken + 4)

    const { rows: avisos } = await db.query(
      `select n.recipient_profile_id, n.actor_profile_id, n.data, o.payload
         from notifications n left join push_outbox o on o.notification_id = n.id
        where n.kind = 'buyer_request.submitted' and n.entity_id = $1`,
      [requestId],
    )
    expect(avisos).toHaveLength(1)
    expect(avisos[0].recipient_profile_id).toBe(ctx.ids.seller1)
    expect(avisos[0].actor_profile_id).toBeNull()
    expect(avisos[0].payload).toEqual({ kind: 'buyer_request.submitted', entity_id: requestId })
    expect(JSON.stringify(avisos[0].payload)).not.toContain('Ana')
    expect(avisos[0].data).toMatchObject({ line_count: 4, buyer_first_name: 'Ana' })

    // La misma confirmación otra vez: la misma solicitud, el mismo plazo, ningún aviso más.
    const otraVez = await enviar(ana, ana1.cart_id!, key)
    expect(otraVez).toMatchObject({
      outcome: 'already_submitted',
      request_id: requestId,
      expires_at: sent.expires_at,
    })
    const { rows: n } = await db.query(
      "select count(*)::int as n from notifications where kind = 'buyer_request.submitted' and entity_id = $1",
      [requestId],
    )
    expect(n[0].n).toBe(1)
  })

  it('BY-17: con una solicitud en curso la boleta no se vende por el camino de siempre ni la toca el personal', async () => {
    const id = await ticketId(raffleId, '0010', '0001')
    const venta = await seller1.rpc('bulk_assign_tickets', {
      p_ticket_ids: [id],
      p_client_id: ctx.clients.ana.id,
    })
    expect(venta.error?.message).toContain('solicitud de compra en curso')
    const recuperar = await owner.rpc('admin_recover_inventory_tickets', { p_ticket_ids: [id] })
    expect(recuperar.error?.message).toContain('solicitud de compra en curso')
    const mover = await admin.rpc('bulk_change_ticket_seller', {
      p_ticket_ids: [id],
      p_seller_id: ctx.ids.seller2,
    })
    expect(mover.error?.message).toContain('solicitud de compra en curso')
  })

  it('BY-18: los apartados internos no ven la reserva pública ni la pueden usar', async () => {
    const id = await ticketId(raffleId, '0011', '0001')
    const { rows } = await db.query(
      "select h.id from ticket_holds h where h.ticket_id = $1 and h.kind = 'public' and h.ended_at is null",
      [id],
    )
    const holdId = rows[0].id as string
    for (const fn of ['extend_ticket_hold', 'return_ticket_hold'] as const) {
      const r = await seller1.rpc(fn, { p_hold_id: holdId })
      expect(r.error?.message, fn).toBe('El apartado no existe o no es tuyo.')
    }
    const vender = await seller1.rpc('sell_ticket_hold', {
      p_hold_id: holdId,
      p_client_id: ctx.clients.ana.id,
    })
    expect(vender.error?.message).toBe('El apartado no existe o no es tuyo.')
    const mios = await seller1.rpc('seller_ticket_holds', {})
    expect((mios.data ?? []).some((h) => h.hold_id === holdId)).toBe(false)
    const tomar = await seller1.rpc('take_ticket_hold', {
      p_ticket_id: id,
      p_request_id: crypto.randomUUID(),
    })
    expect(tomar.error?.message).toBe('Esta boleta ya no está disponible. Busca otra libre.')
    const interno = await seller1.rpc('seller_inventory_tickets', {
      p_raffle_id: raffleId,
      p_daily: '0011',
      p_only_free: false,
    })
    expect(interno.data![0]).toMatchObject({
      availability: 'mine',
      hold_id: null,
      hold_expires_at: null,
    })
    const resumen = await seller1.rpc('seller_inventory_summary')
    const fila = resumen.data!.find((r) => r.raffle_id === raffleId)!
    expect(Number(fila.my_active_holds)).toBe(0)
  })

  it('BY-19: «Mis boletas» sabe cuáles tiene pedidas, y nadie más lo sabe', async () => {
    const ids: string[] = []
    for (const n of ['0010', '0011', '0020']) ids.push(await ticketId(raffleId, n, '0001'))
    const mias = await seller1.rpc('seller_ticket_reservations', { p_ticket_ids: ids })
    expect(mias.data!.map((r) => r.request_id)).toEqual([requestId, requestId])
    const ajenas = await seller2.rpc('seller_ticket_reservations', { p_ticket_ids: ids })
    expect(ajenas.data ?? []).toHaveLength(0)
  })

  it('BY-20: dos compradores sobre la misma boleta, a la vez: la reserva es de uno solo', async () => {
    for (const n of ['0021', '0022', '0023']) {
      const a = await agregar(ana, SLUG_V1, n)
      const b = await agregar(beto, SLUG_V1, n)
      const [ra, rb] = await Promise.all([enviar(ana, a.cart_id!), enviar(beto, b.cart_id!)])
      const outcomes = [ra.outcome, rb.outcome].sort()
      expect(outcomes, n).toEqual(['submitted', 'unavailable'])
      const { rows } = await db.query(
        'select count(*)::int as n from ticket_holds where ticket_id = $1 and ended_at is null and expires_at > now()',
        [await ticketId(raffleId, n, '0001')],
      )
      expect(rows[0].n).toBe(1)
      // El que perdió revisa: se quitan las no disponibles y su carrito queda limpio.
      const perdedor = ra.outcome === 'unavailable' ? ana : beto
      const cart = ra.outcome === 'unavailable' ? a.cart_id! : b.cart_id!
      const fallido = ra.outcome === 'unavailable' ? ra : rb
      expect(fallido.unavailable_items.map((i) => i.daily_number)).toContain(n)
      await perdedor.client.rpc('buyer_cart_remove_unavailable', { p_cart_id: cart })
    }
  })

  it('BY-21: si una sola boleta ya no se puede pedir, no se crea nada y se dice cuál', async () => {
    const a = await agregar(beto, SLUG_V1, '0024')
    await agregar(beto, SLUG_V1, '0025')
    const id = await ticketId(raffleId, '0025', '0001')
    await db.query(
      `update tickets set client_id = $2, inventory_status = 'assigned', sale_price = 120000,
              base_price = 120000, sale_date = current_date, assigned_at = now() where id = $1`,
      [id, ctx.clients.carlos.id],
    )
    const { rows: antes } = await db.query(
      'select count(*)::int as n from buyer_requests where buyer_account_id = $1',
      [beto.accountId],
    )
    const sent = await enviar(beto, a.cart_id!)
    expect(sent.outcome).toBe('unavailable')
    expect(sent.unavailable_items.map((i) => i.daily_number)).toEqual(['0025'])
    const { rows } = await db.query(
      `select (select count(*)::int from buyer_requests where buyer_account_id = $1) as solicitudes,
              (select count(*)::int from ticket_holds where ticket_id = $2 and ended_at is null) as reservas`,
      [beto.accountId, await ticketId(raffleId, '0024', '0001')],
    )
    expect(rows[0]).toEqual({ solicitudes: antes[0].n, reservas: 0 })
    const quitadas = await beto.client.rpc('buyer_cart_remove_unavailable', {
      p_cart_id: a.cart_id!,
    })
    expect(quitadas.data).toBeGreaterThanOrEqual(1)
  })

  it('BY-22: un catálogo apagado, una rifa cerrada o un vendedor desactivado no reciben solicitudes', async () => {
    const a = await agregar(beto, SLUG_V2, '0102')
    await db.query('update memberships set public_catalog_enabled = false where public_slug = $1', [
      SLUG_V2,
    ])
    try {
      const r = await beto.client.rpc('buyer_submit_cart', {
        p_cart_id: a.cart_id!,
        p_request_key: crypto.randomUUID(),
      })
      expect(r.error?.message).toContain('Este catálogo ya no recibe solicitudes')
    } finally {
      await db.query(
        'update memberships set public_catalog_enabled = true where public_slug = $1',
        [SLUG_V2],
      )
    }
    // La rifa cerrada, dentro de una transaccion que se deshace: con la sesion de
    // Beto, como la pediria la API.
    await db.query('begin')
    try {
      await db.query("update raffles set status = 'closed' where id = $1", [raffleId])
      await db.query(`select set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify({ sub: beto.authId, role: 'authenticated' }),
      ])
      await expect(
        db.query('select * from buyer_submit_cart($1, $2)', [a.cart_id, crypto.randomUUID()]),
      ).rejects.toThrow('Este catálogo ya no recibe solicitudes')
    } finally {
      await db.query('rollback')
    }
    await db.query(
      'update memberships set is_active = false where profile_id = $1 and organization_id = $2',
      [ctx.ids.seller2, ctx.demoOrg.id],
    )
    try {
      const r = await beto.client.rpc('buyer_submit_cart', {
        p_cart_id: a.cart_id!,
        p_request_key: crypto.randomUUID(),
      })
      expect(r.error?.message).toContain('Este catálogo ya no recibe solicitudes')
    } finally {
      await db.query(
        'update memberships set is_active = true where profile_id = $1 and organization_id = $2',
        [ctx.ids.seller2, ctx.demoOrg.id],
      )
    }
  })

  it('BY-23: cambiar el plazo vale para las nuevas; lo configura solo el Dueño y la prórroga no se enciende', async () => {
    const adminIntento = await admin.rpc('set_raffle_public_reservation_settings', {
      p_raffle_id: raffleId,
      p_duration_minutes: 30,
    })
    expect(adminIntento.error?.code).toBe('42501')
    const vendedorIntento = await seller1.rpc('set_raffle_public_reservation_settings', {
      p_raffle_id: raffleId,
      p_duration_minutes: 30,
    })
    expect(vendedorIntento.error).not.toBeNull()
    const lectura = await admin.rpc('raffle_public_reservation_settings_for', {
      p_raffle_id: raffleId,
    })
    expect(lectura.data![0]).toMatchObject({
      duration_minutes: 15,
      is_default: true,
      can_manage: false,
    })

    const { data, error } = await owner.rpc('set_raffle_public_reservation_settings', {
      p_raffle_id: raffleId,
      p_duration_minutes: 30,
      p_extension_minutes: 10,
      p_max_extensions: 2,
    })
    expect(error).toBeNull()
    expect(data![0]).toMatchObject({
      duration_minutes: 30,
      auto_extension_enabled: false,
      extension_minutes: 10,
      max_extensions: 2,
    })
    const antes = await db.query('select expires_at from buyer_requests where id = $1', [requestId])
    const nueva = await agregar(beto, SLUG_V1, '0026')
    const sent = await enviar(beto, nueva.cart_id!)
    const { rows } = await db.query(
      'select reservation_minutes from buyer_requests where id = $1',
      [sent.request_id],
    )
    expect(rows[0].reservation_minutes).toBe(30)
    const despues = await db.query('select expires_at from buyer_requests where id = $1', [
      requestId,
    ])
    expect(despues.rows[0].expires_at).toEqual(antes.rows[0].expires_at)

    await expect(
      db.query(
        'update raffle_public_reservation_settings set auto_extension_enabled = true where raffle_id = $1',
        [raffleId],
      ),
    ).rejects.toThrow('raffle_public_reservation_settings_no_auto_extension')
    await owner.rpc('set_raffle_public_reservation_settings', {
      p_raffle_id: raffleId,
      p_duration_minutes: 15,
    })
  })

  it('BY-24: al vencer, la boleta vuelve sola al catálogo de su vendedor, sin ningún proceso', async () => {
    const a = await agregar(beto, SLUG_V1, '0027')
    const sent = await enviar(beto, a.cart_id!)
    expect((await catalogoPublico(SLUG_V1)).numbers).not.toContain('0027')
    await db.query(
      `update ticket_holds set started_at = now() - interval '20 minutes', expires_at = now() - interval '1 minute'
        where id in (select hold_id from buyer_request_lines where request_id = $1)`,
      [sent.request_id],
    )
    await db.query(
      `update buyer_requests set submitted_at = now() - interval '20 minutes', expires_at = now() - interval '1 minute'
        where id = $1`,
      [sent.request_id],
    )
    expect((await catalogoPublico(SLUG_V1)).numbers).toContain('0027')
    const { rows } = await db.query('select seller_id from tickets where id = $1', [
      await ticketId(raffleId, '0027', '0001'),
    ])
    expect(rows[0].seller_id).toBe(ctx.ids.seller1)
    const detalle = await beto.client.rpc('buyer_request_detail', {
      p_request_id: sent.request_id!,
    })
    expect(detalle.data![0]!.state).toBe('expired')
    const lineasComprador = await beto.client.rpc('buyer_request_line_list', {
      p_request_id: sent.request_id!,
    })
    expect(lineasComprador.data![0]!.status).toBe('expired')

    // Otra persona la pide; la línea vencida ya no se puede asignar a la primera.
    const c = await agregar(ana, SLUG_V1, '0027')
    const otra = await enviar(ana, c.cart_id!)
    expect(otra.outcome).toBe('submitted')
    const [linea] = await lineas(sent.request_id!)
    const op = await atender(
      seller1,
      sent.request_id!,
      [{ line_id: linea!.id, action: 'assign' }],
      {
        clientMode: 'new',
      },
    )
    expect(op.error?.message).toBe(
      'La boleta 0027 / 0001 ya no está disponible. Devuélvela para cerrar esta línea.',
    )
  })

  it('BY-25: un carrito de más de 1.000 boletas sale en solicitudes completas, una tras otra', async () => {
    await boletas(raffleId, ctx.demoOrg.id, ctx.ids.seller1, ctx.ids.owner, 1000, 1200, 2, '0002')
    const items = Array.from({ length: 1200 }, (_, i) => ({
      slug: SLUG_V1,
      daily: String(1000 + i).padStart(4, '0'),
      weekly: '0002',
    }))
    const { data: previos } = await beto.client.rpc('buyer_cart_list', {})
    const yaHabia = Number(previos!.find((c) => c.seller_name === 'Julian Vargas')?.item_count ?? 0)
    for (let i = 0; i < items.length; i += 500) {
      const r = await beto.client.rpc('buyer_cart_merge', { p_items: items.slice(i, i + 500) })
      expect(r.error).toBeNull()
    }
    const { data: carts } = await beto.client.rpc('buyer_cart_list', {})
    const cart = carts!.find((c) => c.seller_name === 'Julian Vargas')!
    const total = yaHabia + 1200
    expect(Number(cart.item_count)).toBe(total)

    const t0 = Date.now()
    const primera = await enviar(beto, cart.cart_id)
    const ms = Date.now() - t0
    expect(primera).toMatchObject({
      outcome: 'submitted',
      line_count: 1000,
      remaining_count: total - 1000,
    })
    expect(ms).toBeLessThan(8000)
    const segunda = await enviar(beto, cart.cart_id)
    expect(segunda).toMatchObject({
      outcome: 'submitted',
      line_count: total - 1000,
      remaining_count: 0,
    })

    const paginada = await seller1.rpc('seller_buyer_request_lines', {
      p_request_id: primera.request_id!,
      p_limit: 50,
      p_offset: 950,
    })
    expect(paginada.data).toHaveLength(50)
    expect(Number(paginada.data![0]!.total_count)).toBe(1000)
  })
})

// ---------------------------------------------------------------------------
// El vendedor atiende (BR-Y17..BR-Y24)
// ---------------------------------------------------------------------------

describe('El vendedor atiende la solicitud', () => {
  let requestId: string
  let lines: Awaited<ReturnType<typeof lineas>>
  let clientId: string

  beforeAll(async () => {
    const a = await agregar(ana, SLUG_V1, '0030')
    for (const n of ['0031', '0032', '0033', '0034', '0035']) await agregar(ana, SLUG_V1, n)
    const sent = await enviar(ana, a.cart_id!)
    requestId = sent.request_id!
    lines = await lineas(requestId)
  })

  it('BY-26: solo su vendedor la ve; ni otro vendedor ni el personal', async () => {
    const mio = await seller1.rpc('seller_buyer_request_detail', { p_request_id: requestId })
    expect(mio.data![0]).toMatchObject({
      buyer_name: 'Ana Compradora',
      line_count: 6,
      state: 'new',
    })
    for (const [quien, cliente] of [
      ['vendedor 2', seller2],
      ['dueño', owner],
      ['administrador', admin],
      ['otra organización', otherOrgSeller],
    ] as const) {
      const r = await cliente.rpc('seller_buyer_request_detail', { p_request_id: requestId })
      expect(r.data ?? [], quien).toHaveLength(0)
      const l = await cliente.rpc('seller_buyer_request_lines', { p_request_id: requestId })
      expect(l.data ?? [], quien).toHaveLength(0)
      const op = await atender(cliente, requestId, [{ line_id: lines[0]!.id, action: 'return' }])
      expect(op.error?.message, quien).toBe('La solicitud no existe o no es tuya.')
    }
  })

  it('BY-27: un fallo a mitad no deja ni la venta, ni el abono, ni el cliente, ni el estado', async () => {
    await db.query(`
      create or replace function pruebas_falla_pago() returns trigger language plpgsql as $$
      begin raise exception 'fallo provocado por la prueba'; end $$;
      create trigger pruebas_falla_pago before insert on payments
        for each row execute function pruebas_falla_pago();`)
    try {
      const op = await atender(
        seller1,
        requestId,
        [
          { line_id: lines[0]!.id, action: 'assign', amount: 50000 },
          { line_id: lines[1]!.id, action: 'return' },
        ],
        { clientMode: 'new' },
      )
      expect(op.error?.message).toContain('fallo provocado por la prueba')
    } finally {
      await db.query(
        'drop trigger pruebas_falla_pago on payments; drop function pruebas_falla_pago();',
      )
    }
    const { rows } = await db.query(
      `select (select count(*)::int from buyer_request_lines where request_id = $1 and status <> 'pending') as atendidas,
              (select assigned_count + returned_count from buyer_requests where id = $1) as contador,
              (select client_id from buyer_requests where id = $1) as cliente,
              (select count(*)::int from tickets where id = any($2::uuid[]) and inventory_status = 'assigned') as vendidas,
              (select count(*)::int from buyer_client_links where request_id = $1) as vinculos,
              (select count(*)::int from ticket_holds where id = any($3::uuid[]) and ended_at is null) as reservas`,
      [requestId, lines.map((l) => l.ticket_id), lines.map((l) => l.hold_id)],
    )
    expect(rows[0]).toEqual({
      atendidas: 0,
      contador: 0,
      cliente: null,
      vendidas: 0,
      vinculos: 0,
      reservas: 6,
    })
  })

  it('BY-28: sin abono, con abono y con pago completo, y una devuelta: todo en una operación, con un solo abono', async () => {
    const opId = crypto.randomUUID()
    const payload = [
      { line_id: lines[0]!.id, action: 'assign' as const, amount: 0 },
      { line_id: lines[1]!.id, action: 'assign' as const, amount: 50000 },
      { line_id: lines[2]!.id, action: 'assign' as const, amount: 120000 },
      { line_id: lines[3]!.id, action: 'return' as const },
    ]
    const op = await atender(seller1, requestId, payload, { clientMode: 'new', operationId: opId })
    expect(op.error).toBeNull()
    const result = op.data![0] as ProcessRow
    expect(result).toMatchObject({
      outcome: 'processed',
      assigned_count: 3,
      returned_count: 1,
      received_total: 170000,
      pending_count: 2,
    })
    clientId = result.client_id!
    await db.query('update clients set name = $2 where id = $1', [clientId, `${CLIENT_PREFIX} Ana`])

    const { rows } = await db.query<{
      daily_number: string
      payment_status: string
      paid_amount: number
      client_id: string
    }>(
      `select daily_number, payment_status, paid_amount::int, client_id from tickets
        where id = any($1::uuid[]) order by daily_number`,
      [lines.slice(0, 3).map((l) => l.ticket_id)],
    )
    expect(rows.map((r) => [r.daily_number, r.payment_status, r.paid_amount])).toEqual([
      ['0030', 'unpaid', 0],
      ['0031', 'partial', 50000],
      ['0032', 'paid', 120000],
    ])
    const { rows: pagos } = await db.query(
      `select p.total_amount::int, p.payment_method, count(pa.*)::int as reparto
         from payments p join payment_allocations pa on pa.payment_id = p.id
        where p.id = $1 group by p.id`,
      [result.payment_id],
    )
    expect(pagos[0]).toEqual({ total_amount: 170000, payment_method: 'transfer', reparto: 2 })
    const { rows: holds } = await db.query(
      'select end_reason from ticket_holds where id = any($1::uuid[]) order by id',
      [lines.slice(0, 4).map((l) => l.hold_id)],
    )
    expect(holds.map((h) => h.end_reason).sort()).toEqual(['returned', 'sold', 'sold', 'sold'])
    expect((await catalogoPublico(SLUG_V1)).numbers).toContain('0033')

    const detalle = await seller1.rpc('seller_buyer_request_detail', { p_request_id: requestId })
    expect(detalle.data![0]).toMatchObject({
      state: 'partial',
      client_id: clientId,
      client_link_status: 'active',
    })

    // La misma operación otra vez: lo mismo, sin un segundo abono.
    const repetida = await atender(seller1, requestId, payload, {
      clientMode: 'new',
      operationId: opId,
    })
    expect(repetida.data![0]).toMatchObject({
      outcome: 'already_processed',
      payment_id: result.payment_id,
    })
    const { rows: n } = await db.query(
      'select count(*)::int as n from payments where client_id = $1',
      [clientId],
    )
    expect(n[0].n).toBe(1)
    const distinta = await atender(seller1, requestId, payload.slice(0, 1), { operationId: opId })
    expect(distinta.error?.message).toBe(
      'Esta operación ya se registró con otros datos. Vuelve a abrir la solicitud.',
    )
  })

  it('BY-29: lo que no cabe se rechaza con las reglas de siempre: sobrepago, línea atendida, más de 100', async () => {
    const sobre = await atender(seller1, requestId, [
      { line_id: lines[4]!.id, action: 'assign', amount: 130000 },
    ])
    expect(sobre.error?.message).toBe(`Boleta 0034 / 0001: ${amountAbovePriceMessage(120000)}`)
    const atendida = await atender(seller1, requestId, [
      { line_id: lines[0]!.id, action: 'return' },
    ])
    expect(atendida.error?.message).toContain('ya se atendió')
    const muchas = await atender(
      seller1,
      requestId,
      Array.from({ length: 101 }, () => ({
        line_id: crypto.randomUUID(),
        action: 'return' as const,
      })),
    )
    expect(muchas.error?.message).toContain('hasta 100 boletas')
    const devueltaConAbono = await atender(seller1, requestId, [
      { line_id: lines[4]!.id, action: 'return', amount: 1000 },
    ])
    expect(devueltaConAbono.error?.message).toBe(
      'Una boleta que devuelves al catálogo no lleva abono.',
    )
  })

  it('BY-30: dos operaciones a la vez sobre la misma línea: una sola la atiende', async () => {
    const [a, b] = await Promise.all([
      atender(seller1, requestId, [{ line_id: lines[4]!.id, action: 'assign', amount: 0 }]),
      atender(seller1, requestId, [{ line_id: lines[4]!.id, action: 'return' }]),
    ])
    const errores = [a.error, b.error].filter(Boolean)
    expect(errores).toHaveLength(1)
    expect(errores[0]!.message).toContain('ya se atendió')
  })

  it('BY-31: la siguiente solicitud del mismo comprador reutiliza su cliente: no se crea otro', async () => {
    const a = await agregar(ana, SLUG_V1, '0036')
    const sent = await enviar(ana, a.cart_id!)
    const detalle = await seller1.rpc('seller_buyer_request_detail', {
      p_request_id: sent.request_id!,
    })
    expect(detalle.data![0]).toMatchObject({ suggested_client_id: clientId })
    const opciones = await seller1.rpc('seller_buyer_request_clients', {
      p_request_id: sent.request_id!,
    })
    expect(opciones.data!.map((c) => c.client_id)).toEqual([clientId])
    const [linea] = await lineas(sent.request_id!)
    const { count: antes } = await svc
      .from('clients')
      .select('id', { count: 'exact', head: true })
      .eq('seller_id', ctx.ids.seller1)
    const op = await atender(
      seller1,
      sent.request_id!,
      [{ line_id: linea!.id, action: 'assign', amount: 0 }],
      {
        clientMode: 'linked',
        clientId,
      },
    )
    expect(op.error).toBeNull()
    const { count: despues } = await svc
      .from('clients')
      .select('id', { count: 'exact', head: true })
      .eq('seller_id', ctx.ids.seller1)
    expect(despues).toBe(antes)
  })
})

// ---------------------------------------------------------------------------
// Lo que ve el comprador y la vinculación de compras anteriores (BR-Y17..BR-Y19, BR-Y25..BR-Y28)
// ---------------------------------------------------------------------------

describe('Lo que ve el comprador', () => {
  it('BY-32: ve sus boletas de dos organizaciones, con abonado y saldo, sin notas ni datos de la cartera', async () => {
    const a = await agregar(ana, SLUG_CTL, '005', null)
    const sent = await enviar(ana, a.cart_id!)
    const [linea] = await lineas(sent.request_id!)
    const op = await atender(
      otherOrgSeller,
      sent.request_id!,
      [{ line_id: linea!.id, action: 'assign', amount: 20000 }],
      {
        clientMode: 'new',
      },
    )
    expect(op.error).toBeNull()
    await db.query("update payments set notes = 'nota interna del vendedor' where id = $1", [
      (op.data![0] as ProcessRow).payment_id,
    ])
    await db.query('update clients set name = $2 where id = $1', [
      (op.data![0] as ProcessRow).client_id,
      `${CLIENT_PREFIX} Ana Control`,
    ])

    const { data, error } = await ana.client.rpc('buyer_tickets', { p_limit: 100 })
    expect(error).toBeNull()
    const orgs = new Set(data!.map((t) => t.organization_name))
    expect([...orgs].sort()).toEqual(['Rifas Control', 'Rifas Demo'])
    const control = data!.find((t) => t.organization_name === 'Rifas Control')!
    expect(control).toMatchObject({
      daily_number: '005',
      weekly_number: null,
      number_group_count: 1,
      first_group_name: 'Número',
      sale_price: 50000,
      paid_amount: 20000,
      pending_amount: 30000,
      payment_status: 'partial',
      is_current: true,
    })
    const pagos = await ana.client.rpc('buyer_ticket_payments', {
      p_purchase_id: control.purchase_id,
    })
    expect(pagos.data).toHaveLength(1)
    expect(JSON.stringify(pagos.data)).not.toContain('nota interna')
    expect(Object.keys(pagos.data![0]!).sort()).toEqual([
      'amount',
      'is_voided',
      'payment_date',
      'payment_method',
      'recorded_at',
    ])

    // Ana no es miembro de ninguna de las dos organizaciones.
    const { rows } = await db.query(
      'select count(*)::int as n from memberships where profile_id = $1',
      [ana.authId],
    )
    expect(rows[0].n).toBe(0)
    // Beto no ve nada de Ana.
    const ajeno = await beto.client.rpc('buyer_ticket_detail', {
      p_purchase_id: control.purchase_id,
    })
    expect(ajeno.data ?? []).toHaveLength(0)
    const ajenoPagos = await beto.client.rpc('buyer_ticket_payments', {
      p_purchase_id: control.purchase_id,
    })
    expect(ajenoPagos.data ?? []).toHaveLength(0)
  })

  it('BY-33: liberada y revendida a otra persona, conserva su historia y no ve la venta nueva', async () => {
    const { data } = await ana.client.rpc('buyer_tickets', { p_limit: 100 })
    const sinAbono = data!.find((t) => t.daily_number === '0030' && t.is_current)!
    const ticket = await ticketId(raffleId, '0030', '0001')
    const { rows: c } = await db.query('select client_id from tickets where id = $1', [ticket])
    const liberar = await seller1.rpc('release_ticket_client', {
      p_ticket_id: ticket,
      p_expected_client_id: c[0].client_id,
      p_reason: 'El cliente desistió en la prueba',
    })
    expect(liberar.error).toBeNull()
    const reventa = await seller1.rpc('bulk_assign_tickets', {
      p_ticket_ids: [ticket],
      p_client_id: ctx.clients.carlos.id,
      p_sale_price: 110000,
    })
    expect(reventa.error).toBeNull()

    const detalle = await ana.client.rpc('buyer_ticket_detail', {
      p_purchase_id: sinAbono.purchase_id,
    })
    expect(detalle.data![0]).toMatchObject({
      is_current: false,
      end_reason: 'released',
      sale_price: 120000,
      paid_amount: 0,
      payment_status: null,
    })
    const pagos = await ana.client.rpc('buyer_ticket_payments', {
      p_purchase_id: sinAbono.purchase_id,
    })
    expect(pagos.data ?? []).toHaveLength(0)
    const { rows } = await db.query(
      'select count(*)::int as n from buyer_purchases where ticket_id = $1 and ended_at is null',
      [ticket],
    )
    expect(rows[0].n).toBe(0)
  })

  it('BY-34: corregir el cliente termina su compra; volver a su cliente vinculado la abre otra vez', async () => {
    const ticket = await ticketId(raffleId, '0036', '0001')
    const { rows } = await db.query('select client_id from tickets where id = $1', [ticket])
    const cambio = await seller1.rpc('reassign_ticket_client', {
      p_ticket_id: ticket,
      p_expected_client_id: rows[0].client_id,
      p_new_client_id: ctx.clients.ana.id,
      p_reason: 'Era de otra persona (prueba)',
    })
    expect(cambio.error).toBeNull()
    const { rows: compras } = await db.query(
      'select ended_at is null as vigente, end_reason from buyer_purchases where ticket_id = $1 order by created_at',
      [ticket],
    )
    expect(compras).toEqual([{ vigente: false, end_reason: 'client_changed' }])
    const vuelta = await seller1.rpc('reassign_ticket_client', {
      p_ticket_id: ticket,
      p_expected_client_id: ctx.clients.ana.id,
      p_new_client_id: rows[0].client_id,
      p_reason: 'Vuelve a su cliente (prueba)',
    })
    expect(vuelta.error).toBeNull()
    const { rows: otraVez } = await db.query(
      'select source from buyer_purchases where ticket_id = $1 and ended_at is null',
      [ticket],
    )
    expect(otraVez).toEqual([{ source: 'link' }])
  })

  it('BY-35: compras anteriores: el vendedor propone, el comprador acepta; sin coincidencias automáticas', async () => {
    // Beatriz Rojas es una clienta de Julián con su mismo celular que Beto: nada se vincula solo.
    const { rows: original } = await db.query('select phone from clients where id = $1', [
      ctx.clients.beatriz.id,
    ])
    await db.query('update clients set phone = $2 where id = $1', [
      ctx.clients.beatriz.id,
      '+573105550202',
    ])
    try {
      const antes = await beto.client.rpc('buyer_tickets', { p_limit: 100 })
      const a = await agregar(beto, SLUG_V1, '0037')
      const sent = await enviar(beto, a.cart_id!)
      const sugerido = await seller1.rpc('seller_buyer_request_detail', {
        p_request_id: sent.request_id!,
      })
      expect(sugerido.data![0]!.suggested_client_id).toBeNull()

      const [linea] = await lineas(sent.request_id!)
      const op = await atender(
        seller1,
        sent.request_id!,
        [{ line_id: linea!.id, action: 'assign', amount: 0 }],
        {
          clientMode: 'existing',
          clientId: ctx.clients.beatriz.id,
        },
      )
      expect(op.error).toBeNull()
      const despues = await beto.client.rpc('buyer_tickets', { p_limit: 100 })
      // Solo la boleta de su solicitud; las de Beatriz, todavía no.
      expect(despues.data!.length).toBe(antes.data!.length + 1)

      const propuestas = await beto.client.rpc('buyer_link_proposals')
      expect(propuestas.data).toHaveLength(1)
      const propuesta = propuestas.data![0]!
      expect(propuesta).toMatchObject({ seller_name: 'Julian Vargas', phone_matches: true })
      expect(Number(propuesta.ticket_count)).toBeGreaterThanOrEqual(1)
      expect(JSON.stringify(propuesta)).not.toContain('Beatriz')

      // Ana no puede responder la propuesta de Beto.
      const ajena = await ana.client.rpc('buyer_respond_link', {
        p_link_id: propuesta.link_id,
        p_accept: true,
      })
      expect(ajena.error?.message).toBe('Esta propuesta no existe o no es para ti.')

      const acepta = await beto.client.rpc('buyer_respond_link', {
        p_link_id: propuesta.link_id,
        p_accept: true,
      })
      expect(acepta.data).toBe('accepted')
      const { rows: vigentes } = await db.query(
        "select count(*)::int as n from tickets where client_id = $1 and inventory_status = 'assigned'",
        [ctx.clients.beatriz.id],
      )
      const final = await beto.client.rpc('buyer_tickets', { p_current: 'current', p_limit: 100 })
      const deJulian = final.data!.filter((t) => t.seller_name === 'Julian Vargas')
      expect(deJulian.length).toBe(vigentes[0].n)
      const otraVez = await beto.client.rpc('buyer_respond_link', {
        p_link_id: propuesta.link_id,
        p_accept: true,
      })
      expect(otraVez.data).toBe('already_accepted')
    } finally {
      await db.query('update clients set phone = $2 where id = $1', [
        ctx.clients.beatriz.id,
        original[0].phone,
      ])
    }
  })

  it('BY-36: un vínculo contradictorio se rechaza: un cliente es de una sola cuenta', async () => {
    const a = await agregar(ana, SLUG_V1, '0038')
    const sent = await enviar(ana, a.cart_id!)
    const [linea] = await lineas(sent.request_id!)
    const op = await atender(
      seller1,
      sent.request_id!,
      [{ line_id: linea!.id, action: 'assign', amount: 0 }],
      {
        clientMode: 'existing',
        clientId: ctx.clients.beatriz.id,
      },
    )
    expect(op.error?.message).toBe(
      'Ese cliente ya está vinculado con otra cuenta de comprador. Elige otro o crea uno nuevo.',
    )
    const ajeno = await atender(
      seller1,
      sent.request_id!,
      [{ line_id: linea!.id, action: 'assign', amount: 0 }],
      {
        clientMode: 'existing',
        clientId: ctx.clients.fabio.id,
      },
    )
    // Fabio es cliente de otro vendedor.
    expect(ajeno.error?.message).toBe('El cliente no existe o no es tuyo.')
    const vinculo = await atender(
      seller1,
      sent.request_id!,
      [{ line_id: linea!.id, action: 'assign', amount: 0 }],
      {
        clientMode: 'linked',
        clientId: ctx.clients.beatriz.id,
      },
    )
    expect(vinculo.error?.message).toBe(
      'Ese cliente no está vinculado con esta cuenta. Elige otro.',
    )
  })

  it('BY-37: desactivar el catálogo no le quita su historial', async () => {
    await db.query('update memberships set public_catalog_enabled = false where public_slug = $1', [
      SLUG_V1,
    ])
    try {
      const { data, error } = await ana.client.rpc('buyer_tickets', { p_limit: 100 })
      expect(error).toBeNull()
      expect(data!.some((t) => t.seller_name === 'Julian Vargas')).toBe(true)
      const solicitudes = await ana.client.rpc('buyer_requests_list', {})
      expect(solicitudes.data!.length).toBeGreaterThan(0)
    } finally {
      await db.query(
        'update memberships set public_catalog_enabled = true where public_slug = $1',
        [SLUG_V1],
      )
    }
  })

  it('BY-38: la bitácora del personal no enseña nada de compradores ni solicitudes', async () => {
    const { data } = await owner.rpc('admin_audit_log', { p_limit: 500 })
    const texto = JSON.stringify(data)
    expect(texto).not.toContain('buyer_request')
    expect(texto).not.toContain('buyer_client_link')
    expect(texto).not.toContain('Ana Compradora')
  })
})

// ---------------------------------------------------------------------------
// D-265: los filtros del comprador y un correo, una cuenta (0087)
// ---------------------------------------------------------------------------

describe('D-265: filtros de «Mis solicitudes» y «Mis boletas»', () => {
  // Una compradora propia, con boletas propias (3000..3009 / 0009): las cuentas
  // de las demás pruebas no cambian lo que se cuenta aquí.
  let gina: Buyer
  let clienteGina: string
  const req: Record<string, string> = {}

  async function solicitar(numeros: string[]): Promise<string> {
    let cart = ''
    for (const n of numeros) cart = (await agregar(gina, SLUG_V1, n, '0009')).cart_id!
    const sent = await enviar(gina, cart)
    expect(sent.outcome).toBe('submitted')
    return sent.request_id!
  }

  async function vencer(requestId: string) {
    await db.query(
      `update ticket_holds set started_at = now() - interval '20 minutes', expires_at = now() - interval '1 minute'
        where id in (select hold_id from buyer_request_lines where request_id = $1)`,
      [requestId],
    )
    await db.query(
      `update buyer_requests set submitted_at = now() - interval '20 minutes', expires_at = now() - interval '1 minute'
        where id = $1`,
      [requestId],
    )
  }

  async function lineaDe(requestId: string, numero: string): Promise<string> {
    return (await lineas(requestId)).find((l) => l.daily_number === numero)!.id
  }

  /** Todas las páginas de un filtro, de `porPagina` en `porPagina`, con el total de cada una. */
  async function paginas(
    params: { p_state?: string; p_current?: string },
    porPagina: number,
    funcion: 'buyer_requests_list' | 'buyer_tickets',
  ) {
    const filas: Array<Record<string, unknown>> = []
    const totales = new Set<number>()
    for (let offset = 0; offset < 20; offset += porPagina) {
      const { data, error } = await gina.client.rpc(funcion, {
        ...params,
        p_limit: porPagina,
        p_offset: offset,
      } as never)
      expect(error).toBeNull()
      const rows = (data ?? []) as Array<Record<string, unknown>>
      if (rows.length === 0) break
      for (const row of rows) totales.add(Number(row.total_count))
      filas.push(...rows)
    }
    return { filas, totales: [...totales] }
  }

  beforeAll(async () => {
    gina = await crearComprador(`${CLIENT_PREFIX} Gina`, '+573105550909')
    await boletas(raffleId, ctx.demoOrg.id, ctx.ids.seller1, ctx.ids.owner, 3000, 10, 2, '0009')

    // Nueva: nadie la ha tocado y la reserva sigue.
    req.nueva = await solicitar(['3000'])
    // Atendida en parte: una asignada —pagada entera—, otra pendiente.
    req.parcial = await solicitar(['3001', '3002'])
    const primera = await atender(
      seller1,
      req.parcial,
      [{ line_id: await lineaDe(req.parcial, '3001'), action: 'assign', amount: 120000 }],
      { clientMode: 'new' },
    )
    expect(primera.error).toBeNull()
    clienteGina = (primera.data![0] as ProcessRow).client_id!
    // Reserva vencida, sin nada atendido.
    req.vencida = await solicitar(['3003'])
    await vencer(req.vencida)
    // Atendida en parte y DESPUÉS vencida: sigue pendiente.
    req.parcialVencida = await solicitar(['3004', '3005'])
    expect(
      (
        await atender(
          seller1,
          req.parcialVencida,
          [{ line_id: await lineaDe(req.parcialVencida, '3004'), action: 'assign', amount: 0 }],
          { clientMode: 'linked', clientId: clienteGina },
        )
      ).error,
    ).toBeNull()
    await vencer(req.parcialVencida)
    // Atendida devolviendo todas sus boletas: finalizada sin ninguna compra.
    req.devuelta = await solicitar(['3006'])
    expect(
      (
        await atender(seller1, req.devuelta, [
          { line_id: await lineaDe(req.devuelta, '3006'), action: 'return' },
        ])
      ).error,
    ).toBeNull()
    // Atendida con una asignada y otra devuelta.
    req.mixta = await solicitar(['3007', '3008'])
    expect(
      (
        await atender(
          seller1,
          req.mixta,
          [
            { line_id: await lineaDe(req.mixta, '3007'), action: 'assign', amount: 0 },
            { line_id: await lineaDe(req.mixta, '3008'), action: 'return' },
          ],
          { clientMode: 'linked', clientId: clienteGina },
        )
      ).error,
    ).toBeNull()
  }, 60_000)

  it('BY-39: «Pendientes» junta nueva, en parte y vencida; «Finalizadas», las atendidas aunque se devolvieran; se agrupa antes de paginar y contar', async () => {
    const pendientes = await paginas({ p_state: 'pending' }, 2, 'buyer_requests_list')
    expect(pendientes.totales).toEqual([4])
    expect(pendientes.filas).toHaveLength(4)
    expect(new Set(pendientes.filas.map((r) => r.request_id))).toEqual(
      new Set([req.nueva, req.parcial, req.vencida, req.parcialVencida]),
    )
    const estados = Object.fromEntries(pendientes.filas.map((r) => [r.request_id, r.state]))
    expect(estados).toEqual({
      [req.nueva!]: 'new',
      [req.parcial!]: 'partial',
      [req.vencida!]: 'expired',
      [req.parcialVencida!]: 'expired',
    })

    const finalizadas = await paginas({ p_state: 'done' }, 1, 'buyer_requests_list')
    expect(finalizadas.totales).toEqual([2])
    expect(
      Object.fromEntries(
        finalizadas.filas.map((r) => [r.request_id, [r.assigned_count, r.returned_count]]),
      ),
    ).toEqual({ [req.devuelta!]: [0, 1], [req.mixta!]: [1, 1] })

    const todas = await paginas({}, 4, 'buyer_requests_list')
    expect(todas.totales).toEqual([6])
    expect(todas.filas).toHaveLength(6)

    // Los valores de antes significan lo mismo: `open` no incluye las vencidas.
    const abiertas = await gina.client.rpc('buyer_requests_list', { p_state: 'open' })
    expect(new Set(abiertas.data!.map((r) => r.request_id))).toEqual(
      new Set([req.nueva, req.parcial]),
    )
    const vencidas = await gina.client.rpc('buyer_requests_list', { p_state: 'expired' })
    expect(new Set(vencidas.data!.map((r) => r.request_id))).toEqual(
      new Set([req.vencida, req.parcialVencida]),
    )
    // Y el `open` del vendedor no cambió: sus solicitudes en curso, sin las vencidas.
    const vendedor = await seller1.rpc('seller_buyer_requests', {
      p_state: 'open',
      p_search: `${CLIENT_PREFIX} Gina`,
      p_limit: 100,
    })
    expect(new Set(vendedor.data!.map((r) => r.request_id))).toEqual(
      new Set([req.nueva, req.parcial]),
    )

    // Vencida no es finalizada: lo pendiente de una vencida se puede asignar si sigue libre.
    const asignarVencida = await atender(
      seller1,
      req.vencida!,
      [{ line_id: await lineaDe(req.vencida!, '3003'), action: 'assign', amount: 0 }],
      { clientMode: 'linked', clientId: clienteGina },
    )
    expect(asignarVencida.error).toBeNull()
    const despues = await paginas({ p_state: 'done' }, 10, 'buyer_requests_list')
    expect(despues.totales).toEqual([3])
    expect(despues.filas.map((r) => r.request_id)).toContain(req.vencida)
  })

  it('BY-40: «Mostrar» separa las actuales del historial —liberada o con otro cliente—, una pagada sigue siendo actual, y el total es el del filtro', async () => {
    const liberar = await seller1.rpc('release_ticket_client', {
      p_ticket_id: await ticketId(raffleId, '3007', '0009'),
      p_expected_client_id: clienteGina,
      p_reason: 'El cliente desistió (prueba D-265)',
    })
    expect(liberar.error).toBeNull()
    const corregir = await seller1.rpc('reassign_ticket_client', {
      p_ticket_id: await ticketId(raffleId, '3004', '0009'),
      p_expected_client_id: clienteGina,
      p_new_client_id: ctx.clients.ana.id,
      p_reason: 'Era de otra persona (prueba D-265)',
    })
    expect(corregir.error).toBeNull()

    const actuales = await paginas({ p_current: 'current' }, 1, 'buyer_tickets')
    expect(actuales.totales).toEqual([2])
    expect(
      Object.fromEntries(actuales.filas.map((t) => [t.daily_number, t.payment_status])),
    ).toEqual({ '3001': 'paid', '3003': 'unpaid' })

    const historial = await paginas({ p_current: 'ended' }, 1, 'buyer_tickets')
    expect(historial.totales).toEqual([2])
    expect(
      Object.fromEntries(
        historial.filas.map((t) => [t.daily_number, [t.is_current, t.end_reason]]),
      ),
    ).toEqual({ '3004': [false, 'client_changed'], '3007': [false, 'released'] })
    // El detalle conserva el motivo.
    const motivo = await gina.client.rpc('buyer_ticket_detail', {
      p_purchase_id: historial.filas.find((t) => t.daily_number === '3007')!.purchase_id as string,
    })
    expect(motivo.data![0]).toMatchObject({ is_current: false, end_reason: 'released' })

    const todas = await paginas({}, 3, 'buyer_tickets')
    expect(todas.totales).toEqual([4])
    expect(todas.filas.map((t) => t.daily_number).sort()).toEqual(['3001', '3003', '3004', '3007'])
  })
})

describe('D-265: un correo, una sola cuenta de comprador', () => {
  // Usuarios de Auth de esta prueba: el dominio en minúsculas, para que la
  // limpieza de siempre los encuentre aunque la parte local cambie de forma.
  async function usuario(etiqueta: string): Promise<string> {
    numberSeq += 1
    const created = await svc.auth.admin.createUser({
      email: `${etiqueta}-${Date.now()}-${numberSeq}${EMAIL_DOMAIN}`,
      password: PASSWORD,
      email_confirm: false,
      user_metadata: { rifas_account: 'buyer', full_name: etiqueta },
    })
    if (created.error || !created.data.user) throw new Error(created.error?.message)
    return created.data.user.id
  }

  /** El correo de Auth puesto a mano, SIN pasar por Auth: lo que la base tiene que aguantar sola. */
  async function correoAMano(authId: string, email: string) {
    await db.query('update auth.users set email = $2 where id = $1', [authId, email])
  }

  function registrar(conexion: PgClient, authId: string, nombre: string, celular: string) {
    return conexion.query(`select buyer_register_account($1, $2, $3, 'CO', $4, $5, false) as id`, [
      authId,
      nombre,
      celular,
      BUYER_CONSENT_VERSIONS.terms,
      BUYER_CONSENT_VERSIONS.privacy,
    ])
  }

  async function cuentasCon(email: string): Promise<number> {
    const { rows } = await db.query(
      'select count(*)::int as n from buyer_accounts where email = lower(btrim($1))',
      [email],
    )
    return rows[0].n
  }

  /** Lanza la consulta de `b` mientras `a` tiene su fila sin confirmar, y comprueba que `b` espera. */
  async function aLaVez(
    primero: (c: PgClient) => Promise<unknown>,
    segundo: (c: PgClient) => Promise<unknown>,
  ): Promise<{ segundo: 'ok' | string }> {
    const a = new PgClient({ connectionString: DB_URL })
    const b = new PgClient({ connectionString: DB_URL })
    await Promise.all([a.connect(), b.connect()])
    try {
      await a.query('begin')
      await b.query('begin')
      await primero(a)
      let terminado = false
      const pendiente = segundo(b).then(
        () => {
          terminado = true
          return 'ok' as const
        },
        (error: { code?: string; constraint?: string }) => {
          terminado = true
          return `${error.code}:${error.constraint ?? ''}`
        },
      )
      await new Promise((resolve) => setTimeout(resolve, 400))
      // De verdad a la vez: el segundo está esperando a que el primero confirme.
      expect(terminado).toBe(false)
      await a.query('commit')
      const resultado = await pendiente
      await b.query(resultado === 'ok' ? 'commit' : 'rollback')
      return { segundo: resultado }
    } finally {
      await Promise.all([a.end(), b.end()])
    }
  }

  it('BY-41: dos identidades con el mismo correo escrito distinto no tienen dos cuentas, tampoco a la vez y aunque Auth no lo impidiera', async () => {
    const correo = `doble-${Date.now()}${EMAIL_DOMAIN}`

    // Una tras otra: la segunda falla entera, sin dejar media cuenta.
    const [x, y] = await Promise.all([usuario('doble-x'), usuario('doble-y')])
    await correoAMano(x, correo)
    await correoAMano(y, ` ${correo.replace('doble', 'DOBLE')}`)
    await registrar(db, x, 'Equis Primera', '+573105551001')
    await expect(registrar(db, y, 'Ye Segunda', '+573105551002')).rejects.toMatchObject({
      code: '23505',
      constraint: 'buyer_identifiers_login_value',
    })
    expect(await cuentasCon(correo)).toBe(1)
    const { rows: huerfanas } = await db.query(
      'select count(*)::int as n from buyer_accounts where auth_user_id = $1',
      [y],
    )
    expect(huerfanas[0].n).toBe(0)

    // A la vez, con otro correo: una sola cuenta.
    const otro = `carrera-${Date.now()}${EMAIL_DOMAIN}`
    const [p, q] = await Promise.all([usuario('carrera-p'), usuario('carrera-q')])
    await correoAMano(p, otro)
    await correoAMano(q, otro.toUpperCase().replace(EMAIL_DOMAIN.toUpperCase(), EMAIL_DOMAIN))
    const carrera = await aLaVez(
      (c) => registrar(c, p, 'Pe Carrera', '+573105551003'),
      (c) => registrar(c, q, 'Cu Carrera', '+573105551004'),
    )
    expect(carrera.segundo).toBe('23505:buyer_identifiers_login_value')
    expect(await cuentasCon(otro)).toBe(1)

    // Y un comprador no puede pasarse al correo de otro cambiando el de Auth: la
    // copia de su cuenta (`buyer_sync_auth_user`) choca y el cambio no se guarda.
    const z = await crearComprador(`${CLIENT_PREFIX} Zeta`, '+573105551005')
    const mayusculas = correo.toUpperCase().replace(EMAIL_DOMAIN.toUpperCase(), EMAIL_DOMAIN)
    await expect(correoAMano(z.authId, mayusculas)).rejects.toMatchObject({
      code: '23505',
      constraint: 'buyer_identifiers_login_value',
    })
    expect(await cuentasCon(correo)).toBe(1)
    const { rows: deZeta } = await db.query('select email from auth.users where id = $1', [
      z.authId,
    ])
    expect(deZeta[0].email).toBe(z.email)
  })

  it('BY-42: la misma identidad, a la vez o repitiendo con otro nombre y otro celular, sigue con una sola cuenta', async () => {
    const id = await usuario('misma')
    const carrera = await aLaVez(
      (c) => registrar(c, id, 'Misma Persona', '+573105551006'),
      (c) => registrar(c, id, 'Otro Nombre', '+573105551007'),
    )
    expect(carrera.segundo).toBe('23505:buyer_accounts_auth_user_key')
    const { rows } = await db.query(
      `select count(*)::int as n, min(full_name) as nombre, min(phone_e164) as celular
         from buyer_accounts where auth_user_id = $1`,
      [id],
    )
    expect(rows[0]).toEqual({ n: 1, nombre: 'Misma Persona', celular: '+573105551006' })

    // Repetirla después devuelve la misma cuenta, sin cambiar sus datos.
    const { rows: antes } = await db.query(
      'select id from buyer_accounts where auth_user_id = $1',
      [id],
    )
    const otra = await registrar(db, id, 'Tercer Nombre', '+573105551008')
    expect(otra.rows[0].id).toBe(antes[0].id)
    const { rows: despues } = await db.query(
      'select full_name, phone_e164 from buyer_accounts where auth_user_id = $1',
      [id],
    )
    expect(despues[0]).toEqual({ full_name: 'Misma Persona', phone_e164: '+573105551006' })
  })
})
