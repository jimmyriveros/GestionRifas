/**
 * V2-P-15 — Salida de un vendedor: traspaso de clientes y boletas (0101, D-292,
 * BR-TP01..BR-TP16).
 *
 * TODO OCURRE EN UNA ORGANIZACION PROPIA, con un vendedor de origen por
 * escenario: un traspaso mueve TODO lo que le queda a quien sale, y cada
 * escenario necesita sus cifras aisladas (la trampa de I-035).
 *
 * Las escrituras de negocio van por las RPC y las sesiones reales: el Dueño
 * suspende y traspasa; cada vendedor vende y cobra. Las cifras que se esperan
 * estan escritas A MANO, con la aritmetica a la vista, igual que en
 * `V2-P-15_SPEC.md` §3.2. Ninguna sale de la funcion que se prueba.
 *
 * Tarifas: Julián (y los demás de origen) ganan $20.000 fijos; Laura, $30.000;
 * Pedro y Sara, $20.000; Héctor (jefe), $30.000 con Iván en su equipo a $20.000.
 */
import { randomUUID } from 'node:crypto'
import fs from 'node:fs'

import { Client as PgClient } from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { BUYER_CONSENT_VERSIONS } from '../../src/features/buyers/rules'

import {
  anonClient,
  DB_URL,
  loadSeedContext,
  SEED_PASSWORD,
  serviceClient,
  signInAs,
  USERS,
  voidPaymentAs,
  type Client,
} from './helpers'

let db: PgClient
let ctx: Awaited<ReturnType<typeof loadSeedContext>>

const STAMP = Date.now().toString(36)
const PRECIO = 120_000
const svc = serviceClient()

let org: string
let dueno: Client
let duenoBis: Client
let admin: Client

const personas = new Map<string, { id: string; email: string }>()
const sesiones = new Map<string, Client>()
const contador = new Map<string, number>()

const id = (clave: string) => personas.get(clave)!.id

// -----------------------------------------------------------------------------
// Preparacion
// -----------------------------------------------------------------------------

async function persona(clave: string, nombre: string) {
  const email = `traspaso-${clave}@pruebas.test`.toLowerCase()
  const { data: existente } = await ctx.svc
    .from('profiles')
    .select('id')
    .eq('email', email)
    .maybeSingle()
  let perfil = existente?.id ?? null
  if (perfil === null) {
    const { data, error } = await ctx.svc.auth.admin.createUser({
      email,
      password: SEED_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: nombre, phone: '3001234567' },
    })
    if (error) throw new Error(`No se pudo crear ${email}: ${error.message}`)
    perfil = data.user.id
  }
  await ctx.svc.auth.admin.updateUserById(perfil, { password: SEED_PASSWORD })
  await db.query(
    `update profiles set full_name = $2, is_active = true,
            activated_at = coalesce(activated_at, now()) where id = $1`,
    [perfil, nombre],
  )
  personas.set(clave, { id: perfil, email })
  return perfil
}

async function sesion(clave: string): Promise<Client> {
  const ya = sesiones.get(clave)
  if (ya) return ya
  const nueva = await signInAs(personas.get(clave)!.email)
  sesiones.set(clave, nueva)
  return nueva
}

async function alta(clave: string, nombre: string, fijo: number) {
  const perfil = await persona(clave, nombre)
  const { error } = await dueno.rpc('staff_create_seller_membership', {
    p_organization_id: org,
    p_profile_id: perfil,
    p_mode: 'fixed_per_ticket',
    p_fixed_amount: fijo,
  })
  if (error) throw new Error(`Alta de ${nombre}: ${error.message}`)
  return perfil
}

/** Por tramos (BR-G30): $20.000 desde la primera pagada, $30.000 desde la tercera. */
async function altaTramos(clave: string, nombre: string) {
  const perfil = await persona(clave, nombre)
  const { error } = await dueno.rpc('staff_create_seller_membership', {
    p_organization_id: org,
    p_profile_id: perfil,
    p_mode: 'tiered',
    p_tiers: [
      { min_tickets: 1, rate: 20_000 },
      { min_tickets: 3, rate: 30_000 },
    ],
  })
  if (error) throw new Error(`Alta de ${nombre}: ${error.message}`)
  return perfil
}

async function integrante(clave: string, nombre: string, padre: string, fijo: number) {
  const perfil = await persona(clave, nombre)
  const { error } = await (await sesion(padre)).from('memberships').insert({
    organization_id: org,
    profile_id: perfil,
    role: 'seller',
    parent_seller_id: id(padre),
    commission_model: 'fixed_per_ticket',
    fixed_commission_amount: fijo,
  })
  if (error) throw new Error(`Alta de ${nombre}: ${error.message}`)
  return perfil
}

async function cliente(
  clave: string,
  datos: { nombre?: string; telefono?: string; correo?: string; notas?: string } = {},
) {
  const { rows } = await db.query(
    `insert into clients (organization_id, seller_id, name, phone, email, notes)
     values ($1, $2, $3, $4, $5, $6) returning id`,
    [
      org,
      id(clave),
      datos.nombre ?? `Cliente de ${clave}`,
      datos.telefono ?? '3009990000',
      datos.correo ?? null,
      datos.notas ?? null,
    ],
  )
  return rows[0].id as string
}

async function rifa(nombre: string) {
  const { rows } = await db.query(
    `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by)
     values ($1, $2, $3, 'active', today_bogota() - 30, today_bogota() + 120,
             (select profile_id from memberships where organization_id = $1 and role = 'owner'))
     returning id`,
    [org, `${nombre} ${STAMP}`, PRECIO],
  )
  return rows[0].id as string
}

async function boletas(raffleId: string, clave: string, n: number): Promise<string[]> {
  const inicio = contador.get(raffleId) ?? 0
  contador.set(raffleId, inicio + n)
  const { rows } = await db.query(
    `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                          weekly_number, inventory_status)
     select $5, $1, $2, $2, lpad((($3::int + g) % 10000)::text, 4, '0'), '0001', 'available'
       from generate_series(1, $4::int) g
     returning id`,
    [raffleId, id(clave), inicio, n, org],
  )
  return rows.map((r) => r.id as string)
}

async function vender(clave: string, ids: string[], clientId: string, precio?: number) {
  const { error } = await (
    await sesion(clave)
  ).rpc('bulk_assign_tickets', {
    p_ticket_ids: ids,
    p_client_id: clientId,
    p_sale_price: precio,
  })
  if (error) throw new Error(`No se pudo vender: ${error.message}`)
}

async function clienteDe(ticketId: string) {
  const { rows } = await db.query(`select client_id from tickets where id = $1`, [ticketId])
  return rows[0].client_id as string
}

async function cobrar(clave: string, ticketId: string, monto: number) {
  const { data, error } = await (
    await sesion(clave)
  ).rpc('register_payment', {
    p_operation_id: randomUUID(),
    p_confirm_new: true,
    p_client_id: await clienteDe(ticketId),
    p_total_amount: monto,
    p_allocations: [{ ticket_id: ticketId, amount: monto }],
  })
  if (error) throw new Error(`No se pudo cobrar: ${error.message}`)
  return data as unknown as string
}

async function suspender(clave: string) {
  const { error } = await dueno.rpc('suspend_member', {
    p_organization_id: org,
    p_profile_id: id(clave),
    p_reason: 'Se retira de la organización',
  })
  if (error) throw new Error(`No se pudo suspender a ${clave}: ${error.message}`)
}

type Grupo = 'unsold' | 'unpaid' | 'partial' | 'paid'

async function traspasar(
  desde: string,
  hacia: string,
  grupos: Grupo[] = ['unsold', 'unpaid', 'partial', 'paid'],
  manual = true,
  op: string = randomUUID(),
  quien: Client = dueno,
) {
  return quien.rpc('seller_handover_apply', {
    p_operation_id: op,
    p_organization_id: org,
    p_seller_id: id(desde),
    p_to_seller_id: id(hacia),
    p_groups: grupos,
    p_manual_authorized: manual,
  })
}

async function traspasarOk(desde: string, hacia: string, grupos?: Grupo[], manual = true) {
  const { data, error } = await traspasar(desde, hacia, grupos, manual)
  if (error) throw new Error(`Traspaso ${desde} → ${hacia}: ${error.message}`)
  return data as Record<string, unknown>
}

async function comision(raffleId: string, clave: string) {
  const { rows } = await db.query(
    `select tickets_paid, rate, earned::bigint as earned, team_earned::bigint as team_earned,
            tier_tickets_paid, inherited_earned::bigint as inherited_earned, inherited_tickets
       from seller_commissions where raffle_id = $1 and seller_id = $2`,
    [raffleId, id(clave)],
  )
  const r = rows[0]
  if (!r) return null
  return {
    n: Number(r.tickets_paid),
    rate: Number(r.rate),
    earned: Number(r.earned),
    team: Number(r.team_earned),
    tier: Number(r.tier_tickets_paid),
    inherited: Number(r.inherited_earned),
    inheritedTickets: Number(r.inherited_tickets),
  }
}

/** BR-G10: la suma de los movimientos propios es la ganancia; la de equipo, la de equipo. */
async function libro(raffleId: string, clave: string) {
  const { rows } = await db.query(
    `select coalesce(sum(amount) filter (where not team_movement), 0)::bigint as propio,
            coalesce(sum(amount) filter (where team_movement), 0)::bigint as equipo,
            count(*) filter (where movement = 'inherited_share')::int as heredadas
       from commission_ledger where raffle_id = $1 and seller_id = $2`,
    [raffleId, id(clave)],
  )
  return {
    propio: Number(rows[0].propio),
    equipo: Number(rows[0].equipo),
    heredadas: Number(rows[0].heredadas),
  }
}

async function cuenta(raffleId: string, clave: string) {
  const { rows } = await db.query(
    `select collected::bigint as collected, holder_earned::bigint as earned,
            holder_team_earned::bigint as team, members_earned::bigint as members,
            total_due::bigint as total_due, balance::bigint as balance, status::text as status,
            holder_partial_paid::bigint as partial, handed_pending, fingerprint
       from settlement_account_rows($1, $2) where holder_id = $3`,
    [org, raffleId, id(clave)],
  )
  const r = rows[0]
  return {
    collected: Number(r.collected),
    earned: Number(r.earned),
    team: Number(r.team),
    members: Number(r.members),
    totalDue: Number(r.total_due),
    balance: Number(r.balance),
    status: r.status as string,
    partial: Number(r.partial),
    handedPending: Number(r.handed_pending),
    fingerprint: r.fingerprint as string,
  }
}

// -----------------------------------------------------------------------------
// Compradores (portal)
// -----------------------------------------------------------------------------

type Buyer = { client: Client; accountId: string }
const EMAIL_DOMAIN = '@traspaso-pruebas.test'
const BUYER_PASSWORD = 'TraspasoPruebas2026'

async function comprador(nombre: string, telefono: string): Promise<Buyer> {
  const email = `t-${STAMP}-${Math.random().toString(36).slice(2, 8)}${EMAIL_DOMAIN}`
  const created = await svc.auth.admin.createUser({
    email,
    password: BUYER_PASSWORD,
    email_confirm: false,
    user_metadata: { rifas_account: 'buyer', full_name: nombre },
  })
  if (created.error || !created.data.user) throw new Error(created.error?.message)
  const registered = await svc.rpc('buyer_register_account', {
    p_auth_user_id: created.data.user.id,
    p_full_name: nombre,
    p_phone: `+57${telefono}`,
    p_phone_country: 'CO',
    p_terms_version: BUYER_CONSENT_VERSIONS.terms,
    p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    p_marketing: false,
  })
  if (registered.error) throw new Error(registered.error.message)
  await svc.auth.admin.updateUserById(created.data.user.id, { email_confirm: true })
  const client = anonClient()
  const login = await client.auth.signInWithPassword({ email, password: BUYER_PASSWORD })
  if (login.error) throw new Error(login.error.message)
  return { client, accountId: registered.data as string }
}

async function vincular(clientId: string, clave: string, buyer: Buyer) {
  await db.query(
    `insert into buyer_client_links (organization_id, seller_id, client_id, buyer_account_id,
                                     status, origin, proposed_by, proposed_at, activated_at)
     values ($1, $2, $3, $4, 'active', 'seller_proposal', $2, now(), now())`,
    [org, id(clave), clientId, buyer.accountId],
  )
}

// -----------------------------------------------------------------------------
// Ciclo de vida de la suite
// -----------------------------------------------------------------------------

beforeAll(async () => {
  ctx = await loadSeedContext()
  db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  await db.query("select set_app_feature_flag('buyer_portal', true)")

  const { rows } = await db.query(`insert into organizations (name) values ($1) returning id`, [
    `Traspaso pruebas ${STAMP}`,
  ])
  org = rows[0].id
  const duenoId = await persona('dueno', 'Dueña Traspaso')
  await db.query(
    `insert into memberships (organization_id, profile_id, role) values ($1, $2, 'owner')`,
    [org, duenoId],
  )
  dueno = await sesion('dueno')
  duenoBis = await signInAs(personas.get('dueno')!.email)
  const adminId = await persona('admin', 'Admin Traspaso')
  await db.query(
    `insert into memberships (organization_id, profile_id, role) values ($1, $2, 'admin')`,
    [org, adminId],
  )
  admin = await sesion('admin')

  await alta('laura', 'Laura Receptora', 30_000)
  await alta('pedro', 'Pedro Receptor', 20_000)
  await alta('sara', 'Sara Intermedia', 20_000)
  await alta('oficina', 'Oficina principal', 15_000)
  await alta('hector', 'Héctor Jefe', 30_000)
  for (const clave of ['j1', 'j2', 'j3', 'j5', 'j6', 'j7', 'j8']) {
    await alta(clave, `Julián ${clave}`, 20_000)
  }
  await integrante('ivan', 'Iván del equipo', 'hector', 20_000)
}, 240_000)

afterAll(async () => {
  await db?.end()
})

// -----------------------------------------------------------------------------
// El dinero (BR-TP05..BR-TP08), con los ejemplos de V2-P-15_SPEC §3.2
// -----------------------------------------------------------------------------

describe('V2-P-15 — el dinero de una boleta heredada', () => {
  it('HO-01 ejemplo del dueño (Notion 18.14): cada uno gana con SU tarifa por lo que cobró', async () => {
    const R = await rifa('Ejemplo 1')
    const [t] = await boletas(R, 'j1', 1)
    await vender('j1', [t!], await cliente('j1'))
    await cobrar('j1', t!, 50_000)
    await suspender('j1')

    const r = await traspasarOk('j1', 'laura', ['partial'])
    expect(r.moved_partial).toBe(1)

    const { rows: marca } = await db.query(
      `select seller_id, original_seller_id, paid_amount from tickets where id = $1`,
      [t],
    )
    expect(marca[0]).toMatchObject({
      seller_id: id('laura'),
      original_seller_id: id('j1'),
      paid_amount: '50000',
    })

    // Antes de quedar pagada: nadie gana nada todavia (BR-G05) y la cuenta de
    // Julián NO se puede dar por cerrada: tiene $50.000 en una boleta que ahora
    // atiende Laura (BR-TP08). Al personal solo le llega el recuento.
    expect((await cuenta(R, 'j1')).status).toBe('pending')
    expect((await cuenta(R, 'j1')).handedPending).toBe(1)
    expect((await cuenta(R, 'j1')).balance).toBe(0)

    await cobrar('laura', t!, 70_000)

    // Julián: 50.000 / 120.000 × 20.000 = 8.333,33 → $8.333.
    // Laura:  70.000 / 120.000 × 30.000 = 17.500   → $17.500.
    expect(await comision(R, 'j1')).toMatchObject({ n: 0, earned: 8_333, inherited: 8_333 })
    expect(await comision(R, 'laura')).toMatchObject({
      n: 0,
      tier: 0,
      earned: 17_500,
      inherited: 17_500,
      inheritedTickets: 1,
    })
    expect((await libro(R, 'j1')).propio).toBe(8_333)
    expect((await libro(R, 'laura')).propio).toBe(17_500)

    // Entregas: 50.000 − 8.333 = 41.667 y 70.000 − 17.500 = 52.500.
    const cj = await cuenta(R, 'j1')
    const cl = await cuenta(R, 'laura')
    expect(cj).toMatchObject({ collected: 50_000, earned: 8_333, totalDue: 41_667 })
    expect(cl).toMatchObject({ collected: 70_000, earned: 17_500, totalDue: 52_500 })
    expect(cj.handedPending).toBe(0)
    // La organización recibe 120.000 − 8.333 − 17.500 = 94.167.
    expect(cj.totalDue + cl.totalDue).toBe(94_167)
  })

  it('HO-02 la rebaja la sigue asumiendo quien la dio; el precio queda congelado', async () => {
    const R = await rifa('Ejemplo 4')
    const [propia, rebajada] = await boletas(R, 'j2', 2)
    const c = await cliente('j2')
    await vender('j2', [propia!], c)
    await cobrar('j2', propia!, PRECIO)
    // Rebaja de $20.000: el mínimo con una ganancia fija de $20.000.
    await vender('j2', [rebajada!], c, 100_000)
    await cobrar('j2', rebajada!, 40_000)
    await suspender('j2')
    await traspasarOk('j2', 'pedro', ['partial'])

    const precio = await (
      await sesion('pedro')
    ).rpc('update_ticket_sale_price', {
      p_ticket_id: rebajada!,
      p_sale_price: 120_000,
      p_expected_sale_price: 100_000,
    })
    expect(precio.error).not.toBeNull()

    await cobrar('pedro', rebajada!, 60_000)

    // Julián: su boleta propia 20.000 + 40.000/100.000 × 20.000 = 8.000 − rebaja 20.000 → 8.000.
    // Pedro:  60.000 / 100.000 × 20.000 = 12.000. Laura no paga la rebaja de Julián.
    expect(await comision(R, 'j2')).toMatchObject({ n: 1, earned: 8_000, inherited: 8_000 })
    expect(await comision(R, 'pedro')).toMatchObject({ n: 0, earned: 12_000, inherited: 12_000 })
    expect((await libro(R, 'j2')).propio).toBe(8_000)

    const cj = await cuenta(R, 'j2')
    const cp = await cuenta(R, 'pedro')
    expect(cj).toMatchObject({ collected: 160_000, totalDue: 152_000 })
    expect(cp).toMatchObject({ collected: 60_000, totalDue: 48_000 })
    // Lo mismo que sin traspaso: 220.000 − (2 × 20.000 − 20.000 de rebaja) = 200.000.
    expect(cj.totalDue + cp.totalDue).toBe(200_000)
  })

  it('HO-03 tres vendedores: cada uno por lo que cobró; la rebaja y la marca siguen en quien vendió', async () => {
    const R = await rifa('Ejemplo 3')
    const [t] = await boletas(R, 'j3', 1)
    await vender('j3', [t!], await cliente('j3'))
    await cobrar('j3', t!, 50_000)
    await suspender('j3')
    await traspasarOk('j3', 'sara', ['partial'])
    await cobrar('sara', t!, 30_000)
    await suspender('sara')

    // Sara tiene ahora $30.000 en una boleta que pasará a Pedro: tampoco cierra.
    await traspasarOk('sara', 'pedro', ['partial'])
    const { rows } = await db.query(`select original_seller_id from tickets where id = $1`, [t])
    expect(rows[0].original_seller_id).toBe(id('j3'))
    expect((await cuenta(R, 'sara')).handedPending).toBe(1)
    const cierre = await dueno.rpc('settlement_confirm_close', {
      p_raffle_id: R,
      p_seller_id: id('sara'),
      p_fingerprint: '',
    })
    expect(cierre.data ?? cierre.error?.message).toBe('changed')

    await cobrar('pedro', t!, 40_000)

    // 50 / 30 / 40 mil a $20.000: 8.333, 5.000 y 6.667; entregan 41.667, 25.000 y 33.333.
    expect((await comision(R, 'j3'))!.earned).toBe(8_333)
    expect((await comision(R, 'sara'))!.earned).toBe(5_000)
    expect((await comision(R, 'pedro'))!.earned).toBe(6_667)
    expect((await cuenta(R, 'j3')).totalDue).toBe(41_667)
    expect((await cuenta(R, 'sara')).totalDue).toBe(25_000)
    expect((await cuenta(R, 'pedro')).totalDue).toBe(33_333)
    expect((await cuenta(R, 'sara')).status).toBe('pending')
  })

  it('HO-04 tramos: recibir una cartera no sube de tramo; vender propias sí, también en las heredadas', async () => {
    const R = await rifa('Ejemplo 5')
    await altaTramos('tina', 'Tina por tramos')
    const ct = await cliente('tina')
    const propias = await boletas(R, 'tina', 3)
    await vender('tina', propias.slice(0, 2), ct)
    for (const t of propias.slice(0, 2)) await cobrar('tina', t, PRECIO)
    expect(await comision(R, 'tina')).toMatchObject({ n: 2, rate: 20_000, earned: 40_000 })

    const heredadas = await boletas(R, 'j5', 2)
    await vender('j5', heredadas, await cliente('j5'))
    await suspender('j5')
    await traspasarOk('j5', 'tina', ['unpaid'])
    for (const t of heredadas) await cobrar('tina', t, PRECIO)

    // Su tramo sigue contando 2: tarifa 20.000. Sus 2 propias + 2 heredadas enteras = 80.000.
    expect(await comision(R, 'tina')).toMatchObject({
      n: 2,
      tier: 2,
      rate: 20_000,
      earned: 80_000,
      inherited: 40_000,
    })

    // Vende una PROPIA y llega a 3: tarifa 30.000 en todas, también en las heredadas.
    await vender('tina', [propias[2]!], ct)
    await cobrar('tina', propias[2]!, PRECIO)
    // 3 × 30.000 + 2 × 30.000 = 150.000.
    expect(await comision(R, 'tina')).toMatchObject({ n: 3, rate: 30_000, earned: 150_000 })
    expect((await libro(R, 'tina')).propio).toBe(150_000)
    // Julián no ganó ni perdió nada: no cobró un peso de esas boletas.
    expect((await comision(R, 'j5'))?.earned ?? 0).toBe(0)
  })

  it('HO-05 equipos: el jefe gana su diferencia por la parte del dinero de su integrante', async () => {
    const R = await rifa('Ejemplo 6')
    const [t] = await boletas(R, 'ivan', 1)
    await vender('ivan', [t!], await cliente('ivan'))
    await cobrar('ivan', t!, 50_000)
    await suspender('ivan')
    await traspasarOk('ivan', 'pedro', ['partial'])
    await cobrar('pedro', t!, 70_000)

    // Iván 8.333; Héctor (30.000 − 20.000) × 50/120 = 4.166,67 → 4.167; Pedro 11.667.
    expect((await comision(R, 'ivan'))!.earned).toBe(8_333)
    expect(await comision(R, 'hector')).toMatchObject({ earned: 0, team: 4_167 })
    expect((await comision(R, 'pedro'))!.earned).toBe(11_667)
    expect((await libro(R, 'hector')).equipo).toBe(4_167)

    // Héctor entrega 50.000 − 8.333 − 4.167 = 37.500; Pedro 70.000 − 11.667 = 58.333.
    const ch = await cuenta(R, 'hector')
    expect(ch).toMatchObject({ collected: 50_000, team: 4_167, members: 8_333, totalDue: 37_500 })
    expect((await cuenta(R, 'pedro')).totalDue).toBe(58_333)
  })

  it('HO-06 anular un abono de una heredada pagada recalcula a todos los que la cobraron', async () => {
    const R = await rifa('Anulación')
    const [t] = await boletas(R, 'j6', 1)
    await vender('j6', [t!], await cliente('j6'))
    await cobrar('j6', t!, 50_000)
    await suspender('j6')
    await traspasarOk('j6', 'laura', ['partial'])
    const pago = await cobrar('laura', t!, 70_000)
    expect((await comision(R, 'j6'))!.earned).toBe(8_333)

    // D-198: anular no tiene EXECUTE para las sesiones; se ejecuta el cuerpo con la
    // identidad del Dueño, igual que el resto de pruebas de anulación (I-119).
    await voidPaymentAs(id('dueno'), pago, 'Abono registrado por error')

    // Ya no está pagada: nadie gana nada por ella y Julián vuelve a no poder cerrar.
    expect((await comision(R, 'j6'))!.earned).toBe(0)
    expect((await comision(R, 'laura'))!.earned).toBe(0)
    expect((await libro(R, 'j6')).propio).toBe(0)
    expect((await libro(R, 'laura')).propio).toBe(0)
    expect((await cuenta(R, 'j6')).handedPending).toBe(1)
  })

  it('HO-07 un cierre confirmado no se toca; la boleta pagada sigue siendo de quien la vendió', async () => {
    const R1 = await rifa('Cerrada antes')
    const R2 = await rifa('Abierta')
    await alta('j10', 'Julián j10', 20_000)
    const c = await cliente('j10')
    const [pagada] = await boletas(R1, 'j10', 1)
    await vender('j10', [pagada!], c)
    await cobrar('j10', pagada!, PRECIO)
    const { rows: hoy } = await db.query(`select today_bogota()::text as d`)
    const entrega = await dueno.rpc('settlement_record_transfer', {
      p_raffle_id: R1,
      p_seller_id: id('j10'),
      p_kind: 'delivery',
      p_amount: 100_000,
      p_received_on: hoy[0].d,
      p_expected_balance: 100_000,
      p_request_id: randomUUID(),
    })
    expect(entrega.error).toBeNull()
    const cierre = await dueno.rpc('settlement_confirm_close', {
      p_raffle_id: R1,
      p_seller_id: id('j10'),
      p_fingerprint: (await cuenta(R1, 'j10')).fingerprint,
    })
    // Entregar el saldo completo ya cierra la cuenta; confirmarla lo reconoce.
    expect(['closed', 'already_closed']).toContain(cierre.data)
    expect((await cuenta(R1, 'j10')).status).toBe('closed')

    const [abonada] = await boletas(R2, 'j10', 1)
    await vender('j10', [abonada!], c)
    await cobrar('j10', abonada!, 50_000)

    const foto = async () => ({
      ganancia: await comision(R1, 'j10'),
      cuenta: await cuenta(R1, 'j10'),
      cierres: (
        await db.query(
          `select version, fingerprint, figures from settlement_closings
            where raffle_id = $1 and seller_id = $2 order by version`,
          [R1, id('j10')],
        )
      ).rows,
      libro: await libro(R1, 'j10'),
    })
    const antes = await foto()
    await suspender('j10')
    const r = await traspasarOk('j10', 'pedro')
    expect(r).toMatchObject({ contact_changed: 1, moved_partial: 1 })

    // La rifa cerrada queda exactamente igual: ganancia, libro, cuenta y su foto.
    const despues = await foto()
    expect(despues).toEqual(antes)
    expect(despues.cuenta.status).toBe('closed')
    // La pagada sigue siendo de Julián; Pedro solo la atiende.
    const { rows } = await db.query(
      `select seller_id, contact_seller_id, original_seller_id from tickets where id = $1`,
      [pagada],
    )
    expect(rows[0]).toEqual({
      seller_id: id('j10'),
      contact_seller_id: id('pedro'),
      original_seller_id: null,
    })
  })
})

// -----------------------------------------------------------------------------
// Lo que una boleta normal sigue dando (regresión)
// -----------------------------------------------------------------------------

/**
 * Las definiciones de la 0100 viven en el reverso (`supabase/recovery/0101_a_0100.sql`);
 * aqui se cargan en `pg_temp` con otro nombre para compararlas con las de la 0101
 * sobre los MISMOS datos. Es la prueba de que una boleta que nunca cambio de
 * vendedor da exactamente lo mismo que antes.
 */
function definicion0100(nombre: string) {
  const reverso = fs.readFileSync('supabase/recovery/0101_a_0100.sql', 'utf8')
  const a = reverso.indexOf(`CREATE OR REPLACE FUNCTION public.${nombre}(`)
  if (a < 0) throw new Error(`El reverso no trae ${nombre}`)
  const b = reverso.indexOf('$function$', reverso.indexOf('$function$', a) + 10) + 10
  return reverso.slice(a, b)
}

describe('V2-P-15 — las boletas que nunca cambiaron de vendedor dan lo mismo que antes', () => {
  beforeAll(async () => {
    // Una rifa normal con todo lo que mueve el dinero: fijo, tramos que cruzan el
    // umbral, equipo, rebaja, abono parcial y un abono anulado.
    const R = await rifa('Normal')
    await altaTramos('tomas', 'Tomás por tramos')
    const cp = await cliente('pedro')
    const [p1, p2, p3] = await boletas(R, 'pedro', 3)
    await vender('pedro', [p1!, p2!, p3!], cp)
    await cobrar('pedro', p1!, PRECIO)
    const anulado = await cobrar('pedro', p2!, PRECIO)
    await cobrar('pedro', p3!, 50_000)
    await voidPaymentAs(id('dueno'), anulado, 'Abono registrado por error')
    await integrante('irene', 'Irene del equipo', 'hector', 20_000)
    const ci = await cliente('irene')
    const irene = await boletas(R, 'irene', 2)
    await vender('irene', irene, ci)
    for (const t of irene) await cobrar('irene', t, PRECIO)
    const ct = await cliente('tomas')
    const tomas = await boletas(R, 'tomas', 4)
    await vender('tomas', tomas, ct)
    for (const t of tomas.slice(0, 3)) await cobrar('tomas', t, PRECIO)
    const ch = await cliente('hector')
    const [h1] = await boletas(R, 'hector', 1)
    await vender('hector', [h1!], ch, 100_000)
    await cobrar('hector', h1!, 100_000)
    const cl = await cliente('laura')
    const [l1] = await boletas(R, 'laura', 1)
    await vender('laura', [l1!], cl, 90_000)
    await cobrar('laura', l1!, 90_000)
  }, 120_000)

  it('HO-10 la ganancia de la 0100 y la de la 0101 son idénticas: mismas filas, mismos movimientos', async () => {
    await db.query(
      definicion0100('recalc_seller_commission').replace(
        'public.recalc_seller_commission(',
        'pg_temp.old_recalc_seller_commission(',
      ),
    )
    const foto = async () => {
      const { rows: ganancias } = await db.query(
        `select raffle_id, seller_id, tickets_paid, rate, earned, team_tickets_paid, team_earned,
                tier_tickets_paid, team_shortfall
           from seller_commissions sc
          where not exists (select 1 from tickets t where t.raffle_id = sc.raffle_id
                                                    and t.original_seller_id is not null)
          order by raffle_id, seller_id`,
      )
      const { rows: movimientos } = await db.query(
        `select id, raffle_id, seller_id, movement::text, amount, team_movement from commission_ledger
          order by id`,
      )
      return { ganancias, movimientos }
    }
    // Lo guardado lo calculó la 0101. Se recalcula TODO con la 0100, dentro de una
    // transacción que se deshace: si las dos coinciden, la 0100 no cambia nada.
    const antes = await foto()
    await db.query('begin')
    try {
      await db.query(
        `select pg_temp.old_recalc_seller_commission(sc.organization_id, sc.raffle_id, sc.seller_id)
           from seller_commissions sc
          where not exists (select 1 from tickets t where t.raffle_id = sc.raffle_id
                                                    and t.original_seller_id is not null)
          order by sc.raffle_id, sc.seller_id`,
      )
      const con0100 = await foto()
      expect(antes.ganancias.length).toBeGreaterThan(5)
      expect(con0100.ganancias).toEqual(antes.ganancias)
      expect(con0100.movimientos).toEqual(antes.movimientos)
    } finally {
      await db.query('rollback')
    }
  })

  it('HO-11 el cierre de cuentas de la 0100 y el de la 0101 dan las mismas cifras sin heredadas', async () => {
    const tomar = definicion0100
    const figuras = tomar('settlement_seller_figures').replace(
      'public.settlement_seller_figures(',
      'pg_temp.old_settlement_seller_figures(',
    )
    const filas = tomar('settlement_account_rows')
      .replace('public.settlement_account_rows(', 'pg_temp.old_settlement_account_rows(')
      .replace(
        'select * from settlement_seller_figures(p_org, p_raffle)',
        'select * from pg_temp.old_settlement_seller_figures(p_org, p_raffle)',
      )
    await db.query(figuras)
    await db.query(filas)
    const { rows } = await db.query(
      `with r as (
         select ra.organization_id, ra.id from raffles ra
          where not exists (select 1 from tickets t where t.raffle_id = ra.id
                                                    and t.original_seller_id is not null)
       ),
       viejo as (
         select r.id as raffle_id, o.holder_id, o.counterpart_id, o.collected, o.holder_earned,
                o.total_due, o.balance, o.status::text as status, o.fingerprint,
                o.holder_partial_paid, o.changed_after_close
           from r cross join lateral pg_temp.old_settlement_account_rows(r.organization_id, r.id) o
       ),
       nuevo as (
         select r.id as raffle_id, n.holder_id, n.counterpart_id, n.collected, n.holder_earned,
                n.total_due, n.balance, n.status::text as status, n.fingerprint,
                n.holder_partial_paid, n.changed_after_close
           from r cross join lateral settlement_account_rows(r.organization_id, r.id) n
       )
       select (select count(*) from viejo)::int as filas,
              (select count(*) from (select * from viejo except select * from nuevo) d)::int as solo_viejo,
              (select count(*) from (select * from nuevo except select * from viejo) d)::int as solo_nuevo`,
    )
    expect(rows[0].filas).toBeGreaterThan(4)
    expect(rows[0]).toMatchObject({ solo_viejo: 0, solo_nuevo: 0 })
  })
})

// -----------------------------------------------------------------------------
// Permisos, idempotencia y concurrencia
// -----------------------------------------------------------------------------

describe('V2-P-15 — quién puede y cuántas veces', () => {
  let libreJ7: string

  it('HO-20 sin la capacidad o desde otra organización: rechazado; un vendedor activo no se traspasa', async () => {
    const R = await rifa('Permisos')
    const [t, sinVender] = await boletas(R, 'j7', 2)
    libreJ7 = sinVender!
    await vender('j7', [t!], await cliente('j7'))

    // Vendedor activo: primero hay que suspenderlo.
    const activo = await traspasar('j7', 'laura')
    expect(activo.error?.message).toMatch(/Primero suspende o desactiva/)

    await suspender('j7')
    const otroDueno = await signInAs(USERS.otherOrgOwner)
    const vendedor = await sesion('laura')
    for (const quien of [admin, otroDueno, vendedor, anonClient()]) {
      const r = await traspasar('j7', 'laura', undefined, true, randomUUID(), quien)
      expect(r.error).not.toBeNull()
      const v = await quien.rpc('seller_handover_overview', {
        p_organization_id: org,
        p_seller_id: id('j7'),
      })
      expect(v.error).not.toBeNull()
    }
    // El vendedor suspendido no sigue cobrando con su sesión (BR-A04): Auth le
    // deja entrar, la base no le deja registrar el abono.
    const suspendido = await signInAs(personas.get('j7')!.email)
    const cobro = await suspendido.rpc('register_payment', {
      p_operation_id: randomUUID(),
      p_confirm_new: true,
      p_client_id: await clienteDe(t!),
      p_total_amount: 1_000,
      p_allocations: [{ ticket_id: t!, amount: 1_000 }],
    })
    expect(cobro.error?.message).toMatch(/Ya no tienes acceso como vendedor/)
    const { rows: abonos } = await db.query(
      `select count(*)::int n from payment_allocations where ticket_id = $1`,
      [t],
    )
    expect(abonos[0].n).toBe(0)
    // Nada cambió.
    const { rows } = await db.query(`select seller_id from tickets where id = $1`, [t])
    expect(rows[0].seller_id).toBe(id('j7'))
    // La función interna de «actuar por» no está expuesta.
    const interna = await dueno.rpc('acting_seller' as never)
    expect(interna.error).not.toBeNull()
  })

  it('HO-21 dos sesiones a la vez, doble clic y reintento: un solo traspaso', async () => {
    // Dos sesiones del Dueño, cada una con su operación, al mismo tiempo: una pasa
    // todo y la otra ya no encuentra nada que pasar.
    const opA = randomUUID()
    const opB = randomUUID()
    const [a, b] = await Promise.all([
      traspasar('j7', 'oficina', undefined, true, opA, dueno),
      traspasar('j7', 'laura', undefined, true, opB, duenoBis),
    ])
    const ganadora =
      a.error === null ? { r: a, op: opA, hacia: 'oficina' } : { r: b, op: opB, hacia: 'laura' }
    const perdedora = a.error === null ? b : a
    expect(perdedora.error?.message).toMatch(/No quedan boletas/)
    expect(ganadora.r.data).toMatchObject({ outcome: 'done', moved_unpaid: 1, unsold_moved: 1 })

    // La boleta sin vender cambia de vendedor sin marca de herencia: no tiene dinero.
    const { rows: libre } = await db.query(
      `select seller_id, original_seller_id from tickets where id = $1`,
      [libreJ7],
    )
    expect(libre[0]).toEqual({ seller_id: id(ganadora.hacia), original_seller_id: null })

    // Reintento con la misma operación: lo mismo, sin repetir nada.
    const otraVez = await traspasar('j7', ganadora.hacia, undefined, true, ganadora.op)
    expect(otraVez.data).toMatchObject({ outcome: 'already_done' })
    // El mismo identificador con otros datos se rechaza.
    const otro = await traspasar('j7', ganadora.hacia, ['unsold'], true, ganadora.op)
    expect(otro.error?.message).toMatch(/otros datos/)

    // Doble clic: la misma operación dos veces a la vez.
    const R = await rifa('Doble clic')
    await alta('j11', 'Julián j11', 20_000)
    const [t] = await boletas(R, 'j11', 1)
    await vender('j11', [t!], await cliente('j11'))
    await suspender('j11')
    const op = randomUUID()
    const [c, d] = await Promise.all([
      traspasar('j11', 'oficina', undefined, true, op),
      traspasar('j11', 'oficina', undefined, true, op),
    ])
    const resultados = [c, d].map((r) => (r.data as { outcome?: string } | null)?.outcome)
    expect(resultados.sort()).toEqual(['already_done', 'done'])

    const { rows } = await db.query(
      `select count(*)::int n from seller_handovers
        where organization_id = $1 and from_seller_id = any($2)`,
      [org, [id('j7'), id('j11')]],
    )
    expect(rows[0].n).toBe(2)
    // Pasó a la Oficina principal, una cuenta de vendedor como cualquier otra, sin cuentas de pago.
    const vista = await dueno.rpc('seller_handover_overview', {
      p_organization_id: org,
      p_seller_id: id('j7'),
      p_to_seller_id: id('oficina'),
    })
    expect((vista.data as { receiver: { has_accounts: boolean } }).receiver.has_accounts).toBe(
      false,
    )
  })
})

// -----------------------------------------------------------------------------
// Clientes, portal del comprador y avisos
// -----------------------------------------------------------------------------

describe('V2-P-15 — clientes y portal del comprador', () => {
  let R: string
  let ana: Buyer
  let beto: Buyer
  let tAna: string
  let tAnaPagada: string
  let tBeto: string
  let tManual: string
  let tManual2: string
  let clienteLauraAna: string
  let compraAna: string

  beforeAll(async () => {
    R = await rifa('Portal')
    ana = await comprador('Ana Compradora', '3101112233')
    beto = await comprador('Beto Comprador', '3104445566')

    // Laura ya atiende a Ana con un cliente vinculado a su cuenta: se reutiliza.
    clienteLauraAna = await cliente('laura', { nombre: 'Ana (de Laura)', telefono: '3101112233' })
    await vincular(clienteLauraAna, 'laura', ana)
    // Laura tiene un cliente suyo con el mismo teléfono que un cliente manual de Julián.
    await cliente('laura', { nombre: 'Marta de Laura', telefono: '3207778899' })
    // Las de corridas anteriores se archivan: son cinco puestos por persona.
    await db.query(
      `update seller_payment_accounts set archived_at = now(), sort_order = null
        where seller_id = $1 and archived_at is null`,
      [id('laura')],
    )
    await db.query(
      `insert into seller_payment_accounts (organization_id, seller_id, kind, holder_name, phone, sort_order)
       values ($1, $2, 'nequi', 'Laura Receptora', $3, 1)`,
      // Una cuenta por corrida: Laura es la misma persona en cada organización de prueba.
      [org, id('laura'), `300${String(Date.now() % 10_000_000).padStart(7, '0')}`],
    )

    const cAna = await cliente('j8', { nombre: 'Ana para Julián', telefono: '3101112233' })
    await vincular(cAna, 'j8', ana)
    const cBeto = await cliente('j8', {
      nombre: 'Beto para Julián',
      telefono: '3104445566',
      correo: 'beto-privado@correo.test',
      notas: 'Nota privada de Julián',
    })
    await vincular(cBeto, 'j8', beto)
    const cManual = await cliente('j8', {
      nombre: 'Marta sin cuenta',
      telefono: '3207778899',
      correo: 'marta@correo.test',
      notas: 'Le gusta el 7',
    })
    const cManual2 = await cliente('j8', { nombre: 'Rosa sin cuenta', telefono: '3151231234' })

    ;[tAna, tAnaPagada, tBeto, tManual, tManual2] = (await boletas(R, 'j8', 5)) as [
      string,
      string,
      string,
      string,
      string,
    ]
    await vender('j8', [tAna, tAnaPagada], cAna)
    await vender('j8', [tBeto], cBeto)
    await vender('j8', [tManual], cManual)
    await vender('j8', [tManual2], cManual2)
    await cobrar('j8', tAna, 50_000)
    await cobrar('j8', tAnaPagada, PRECIO)
    await cobrar('j8', tManual2, 30_000)
    await db.query(`update tickets set clearance_receipt_delivered_at = now() where id = $1`, [
      tAnaPagada,
    ])
    const { rows } = await db.query(
      `select id from buyer_purchases where ticket_id = $1 and ended_at is null`,
      [tAna],
    )
    compraAna = rows[0].id
    await suspender('j8')
  }, 120_000)

  it('HO-30 la vista previa del Dueño: solo recuentos, sin nombres ni abonos', async () => {
    const { data, error } = await dueno.rpc('seller_handover_overview', {
      p_organization_id: org,
      p_seller_id: id('j8'),
      p_to_seller_id: id('laura'),
      p_groups: ['unpaid', 'partial', 'paid'],
      p_manual_authorized: false,
    })
    expect(error).toBeNull()
    const v = data as {
      tickets: Record<string, number>
      clients: Record<string, number>
      receiver: { has_accounts: boolean }
    }
    expect(v.tickets).toMatchObject({ unpaid: 2, partial: 2, paid: 1 })
    expect(v.clients).toMatchObject({ with_buyer: 2, manual: 2, reused: 1 })
    // Los dos clientes sin cuenta: una vendida sin abono y una abonada.
    expect((data as { clients: { manual_by_group: unknown } }).clients.manual_by_group).toEqual({
      unpaid: 1,
      partial: 1,
      paid: 0,
    })
    expect(v.receiver.has_accounts).toBe(true)
    const texto = JSON.stringify(data)
    for (const privado of [
      'Ana para Julián',
      'Marta sin cuenta',
      'beto-privado',
      '50000',
      '30000',
    ]) {
      expect(texto).not.toContain(privado)
    }
    // Con la autorización, el posible duplicado de Marta aparece (sin nombres).
    const conManual = await dueno.rpc('seller_handover_overview', {
      p_organization_id: org,
      p_seller_id: id('j8'),
      p_to_seller_id: id('laura'),
      p_groups: ['unpaid', 'partial', 'paid'],
      p_manual_authorized: true,
    })
    expect(
      (conManual.data as { clients: { possible_duplicates: number } }).clients.possible_duplicates,
    ).toBe(1)
  })

  it('HO-31 sin autorización los clientes manuales se quedan; con cuenta, reutiliza o crea sin copiar datos privados', async () => {
    const r = await traspasarOk('j8', 'laura', ['unpaid', 'partial', 'paid'], false)
    expect(r).toMatchObject({
      moved_unpaid: 1,
      moved_partial: 1,
      contact_changed: 1,
      clients_reused: 1,
      clients_new_buyer: 1,
      clients_new_manual: 0,
      manual_left_clients: 2,
      manual_left_tickets: 2,
    })

    const { rows } = await db.query(
      `select t.id, t.seller_id, t.client_id, t.contact_seller_id,
              c.name, c.phone, c.email, c.notes, c.handover_id is not null as heredado
         from tickets t join clients c on c.id = t.client_id where t.id = any($1)`,
      [[tAna, tBeto, tManual, tAnaPagada]],
    )
    const fila = (t: string) => rows.find((x) => x.id === t)!
    expect(fila(tAna)).toMatchObject({ seller_id: id('laura'), client_id: clienteLauraAna })
    expect(fila(tBeto)).toMatchObject({
      seller_id: id('laura'),
      name: 'Beto Comprador',
      email: null,
      notes: null,
      heredado: true,
    })
    expect(fila(tBeto).phone).toMatch(/3104445566$/)
    // La manual sigue con Julián; la pagada sigue siendo de Julián con Laura de contacto.
    expect(fila(tManual).seller_id).toBe(id('j8'))
    expect(fila(tAnaPagada)).toMatchObject({ seller_id: id('j8'), contact_seller_id: id('laura') })

    // Con la autorización, en un segundo traspaso, pasan con nombre y teléfono, nada más.
    const r2 = await traspasarOk('j8', 'laura', ['unpaid', 'partial'], true)
    expect(r2).toMatchObject({ clients_new_manual: 2, moved_unpaid: 1, moved_partial: 1 })
    const { rows: m } = await db.query(
      `select c.name, c.phone, c.email, c.notes from tickets t join clients c on c.id = t.client_id
        where t.id = $1`,
      [tManual],
    )
    expect(m[0]).toEqual({
      name: 'Marta sin cuenta',
      phone: '3207778899',
      email: null,
      notes: null,
    })
    // La ficha de Julián no se tocó.
    const { rows: orig } = await db.query(
      `select count(*)::int n from clients where seller_id = $1 and organization_id = $2 and handover_id is null`,
      [id('j8'), org],
    )
    expect(orig[0].n).toBe(4)
  })

  it('HO-32 los pagos no se reescriben; quien recibe ve solo la suma de antes', async () => {
    const { rows } = await db.query(
      `select p.seller_id, pa.client_id from payment_allocations pa join payments p on p.id = pa.payment_id
        where pa.ticket_id = $1`,
      [tAna],
    )
    expect(rows).toHaveLength(1)
    expect(rows[0].seller_id).toBe(id('j8'))
    expect(rows[0].client_id).not.toBe(clienteLauraAna)

    const laura = await sesion('laura')
    const ajenos = await laura.from('payments').select('id').eq('seller_id', id('j8'))
    expect(ajenos.data ?? []).toHaveLength(0)
    const { data } = await laura.rpc('seller_inherited_tickets', { p_client_id: clienteLauraAna })
    expect(data).toEqual([{ ticket_id: tAna, client_id: clienteLauraAna, paid_before: 50_000 }])

    // La pagada: solo lectura y el paz y salvo, que se conservó.
    const contacto = await laura.rpc('seller_contact_tickets', { p_client_id: clienteLauraAna })
    expect(contacto.data).toHaveLength(1)
    expect(contacto.data![0]!.clearance_receipt_delivered_at).not.toBeNull()
    const pys = await laura.rpc('set_ticket_clearance_delivery', {
      p_ticket_id: tAnaPagada,
      p_delivered: false,
      p_expected_delivered_at: contacto.data![0]!.clearance_receipt_delivered_at,
    })
    expect(pys.error).toBeNull()
  })

  it('HO-33 el comprador: la misma compra, su nuevo vendedor, sus cuentas, todos sus abonos y un aviso', async () => {
    const { rows } = await db.query(
      `select id, seller_id, client_id from buyer_purchases where ticket_id = $1 and ended_at is null`,
      [tAna],
    )
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      id: compraAna,
      seller_id: id('laura'),
      client_id: clienteLauraAna,
    })

    const lista = await ana.client.rpc('buyer_tickets', {})
    const mias = (lista.data ?? []).filter((x) => x.is_current)
    expect(mias.map((x) => x.seller_name).sort()).toEqual(['Laura Receptora', 'Laura Receptora'])

    const pagos = await ana.client.rpc('buyer_ticket_payments', { p_purchase_id: compraAna })
    expect(pagos.data?.map((p) => Number(p.amount))).toEqual([50_000])

    const cuentas = await ana.client.rpc('buyer_payable_accounts', { p_purchase_id: compraAna })
    expect(cuentas.data?.map((c) => c.holder_name)).toEqual(['Laura Receptora'])

    const { rows: avisos } = await db.query(
      `select count(*)::int n from buyer_notifications
        where buyer_account_id = $1 and kind = 'purchase.seller_changed'`,
      [ana.accountId],
    )
    expect(avisos[0].n).toBe(1)
    const { rows: aLaura } = await db.query(
      `select count(*)::int n from notifications
        where recipient_profile_id = $1 and kind = 'seller.handover_received'
          and entity_id in (select id from seller_handovers
                            where from_seller_id = $2 and organization_id = $3)`,
      [id('laura'), id('j8'), org],
    )
    expect(aLaura[0].n).toBe(2)

    // Laura cobra el resto: la compra queda pagada en la misma fila.
    await cobrar('laura', tAna, 70_000)
    const detalle = await ana.client.rpc('buyer_ticket_detail', { p_purchase_id: compraAna })
    expect(detalle.data?.[0]).toMatchObject({
      payment_status: 'paid',
      seller_name: 'Laura Receptora',
    })
  })
})

// -----------------------------------------------------------------------------
// Paso 1: lo protegido
// -----------------------------------------------------------------------------

describe('V2-P-15 — paso 1: el Dueño resuelve lo protegido a nombre de quien recibió', () => {
  it('HO-40 un abono avisado bloquea; registrarlo lo deja a nombre del vendedor y la boleta pasa', async () => {
    const R = await rifa('Paso 1')
    const cara = await comprador('Cara Compradora', '3112223344')
    await alta('j9', 'Julián j9', 20_000)
    const c = await cliente('j9', { nombre: 'Cara para Julián', telefono: '3112223344' })
    await vincular(c, 'j9', cara)
    const [t, t2] = await boletas(R, 'j9', 2)
    await vender('j9', [t!, t2!], c)
    await cobrar('j9', t!, 20_000)
    const { rows: compra } = await db.query(
      `select id from buyer_purchases where ticket_id = $1 and ended_at is null`,
      [t],
    )
    const declarado = await cara.client.rpc('buyer_declare_installment', {
      p_purchase_id: compra[0].id,
      p_report_key: randomUUID(),
    })
    expect(declarado.data?.[0]?.outcome).toBe('declared')
    await suspender('j9')

    const protegido = await dueno.rpc('seller_handover_protected', {
      p_organization_id: org,
      p_seller_id: id('j9'),
    })
    expect(protegido.data).toHaveLength(1)
    const item = protegido.data![0]!
    expect(item.kind).toBe('installment')

    // Sin resolver, no pasa.
    const r1 = await traspasarOk('j9', 'pedro', ['unpaid', 'partial'])
    expect(r1).toMatchObject({ moved_unpaid: 1, moved_partial: 0, protected_left: 1 })

    // Registrar el abono que recibió Julián: queda a su nombre, registrado por el Dueño.
    const reg = await dueno.rpc('seller_handover_resolve', {
      p_organization_id: org,
      p_operation_id: randomUUID(),
      p_seller_id: id('j9'),
      p_kind: 'installment',
      p_item_id: item.item_id!,
      p_decision: 'register',
      p_amount: 30_000,
      p_note: 'Julián confirmó que recibió el abono',
    })
    expect(reg.error).toBeNull()
    const pagoId = (reg.data as { payment_id: string }).payment_id
    const { rows: pago } = await db.query(
      `select seller_id, created_by, total_amount from payments where id = $1`,
      [pagoId],
    )
    expect(pago[0]).toMatchObject({
      seller_id: id('j9'),
      created_by: id('dueno'),
      total_amount: '30000',
    })

    const r2 = await traspasarOk('j9', 'pedro', ['partial'])
    expect(r2).toMatchObject({ moved_partial: 1, protected_left: 0 })
    const { rows: ya } = await db.query(
      `select seller_id, original_seller_id, paid_amount from tickets where id = $1`,
      [t],
    )
    expect(ya[0]).toMatchObject({
      seller_id: id('pedro'),
      original_seller_id: id('j9'),
      paid_amount: '50000',
    })
  })

  it('HO-41 sin la capacidad o con el vendedor activo, el paso 1 se rechaza', async () => {
    const r = await admin.rpc('seller_handover_resolve', {
      p_organization_id: org,
      p_operation_id: randomUUID(),
      p_seller_id: id('laura'),
      p_kind: 'purchase',
      p_item_id: randomUUID(),
      p_decision: 'keep',
    })
    expect(r.error).not.toBeNull()
    const activo = await dueno.rpc('seller_handover_resolve', {
      p_organization_id: org,
      p_operation_id: randomUUID(),
      p_seller_id: id('laura'),
      p_kind: 'purchase',
      p_item_id: randomUUID(),
      p_decision: 'keep',
    })
    expect(activo.error?.message).toMatch(/Primero suspende o desactiva/)
  })
})

// -----------------------------------------------------------------------------
// P04, I-240 (0103, D-293): lo que cobró cada uno se lee aparte de lo abonado
// -----------------------------------------------------------------------------

describe('P04 — I-240: en una boleta heredada, lo que recibió cada vendedor', () => {
  let R: string
  let t: string

  beforeAll(async () => {
    // El ejemplo del encargo: Julián recibe $50.000, sale, y Laura recibe $70.000.
    await alta('j20', 'Julián j20', 20_000)
    R = await rifa('I-240 cifras')
    ;[t] = (await boletas(R, 'j20', 1)) as [string]
    await vender('j20', [t], await cliente('j20'))
    await cobrar('j20', t, 50_000)
    await suspender('j20')
    await traspasarOk('j20', 'laura', ['partial'])
  }, 120_000)

  async function resumen(clave: string) {
    const s = await sesion(clave)
    const v = await s
      .from('v_seller_summary')
      .select('total_sold, total_collected, pending_amount, collected_before_handover')
      .eq('raffle_id', R)
      .maybeSingle()
    if (v.error) throw new Error(`v_seller_summary: ${v.error.message}`)
    const r = await s
      .from('v_raffle_summary')
      .select('total_collected, collected_before_handover')
      .eq('raffle_id', R)
      .maybeSingle()
    if (r.error) throw new Error(`v_raffle_summary: ${r.error.message}`)
    return { vendedor: v.data, rifa: r.data }
  }

  it('HO-50 «Ya cobraste» de Laura: lo abonado sigue siendo $120.000, lo de antes se lee aparte', async () => {
    // Antes de que Laura cobre: todo lo abonado lo recibió Julián.
    const antes = await resumen('laura')
    expect(antes.vendedor).toEqual({
      total_sold: PRECIO,
      total_collected: 50_000,
      pending_amount: 70_000,
      collected_before_handover: 50_000,
    })

    await cobrar('laura', t, 70_000)

    // D-172 sigue valiendo: pendiente = vendido − abonado. Lo propio: 120.000 − 50.000.
    const despues = await resumen('laura')
    expect(despues.vendedor).toEqual({
      total_sold: PRECIO,
      total_collected: 120_000,
      pending_amount: 0,
      collected_before_handover: 50_000,
    })
    expect(despues.rifa).toEqual({ total_collected: 120_000, collected_before_handover: 50_000 })
  })

  it('HO-51 lo de antes solo lo ve quien atiende la boleta; nadie más saca pagos ajenos', async () => {
    const leer = async (s: Client, ticket: string) => {
      const { data, error } = await s.rpc('ticket_paid_before_handover', { p_ticket_id: ticket })
      if (error) throw new Error(error.message)
      return Number(data)
    }
    expect(await leer(await sesion('laura'), t)).toBe(50_000)
    // Quien vendió antes, otro vendedor y el Dueño: 0, aunque el pago exista.
    expect(await leer(await sesion('j20'), t)).toBe(0)
    expect(await leer(await sesion('pedro'), t)).toBe(0)
    expect(await leer(dueno, t)).toBe(0)
    // Una boleta propia que nunca cambió de vendedor: 0.
    const [propia] = await boletas(R, 'laura', 1)
    await vender('laura', [propia!], await cliente('laura'))
    await cobrar('laura', propia!, 30_000)
    expect(await leer(await sesion('laura'), propia!)).toBe(0)
    expect((await resumen('laura')).vendedor).toMatchObject({
      total_collected: 150_000,
      collected_before_handover: 50_000,
    })
    // Sin sesión no se llama.
    const anon = await anonClient().rpc('ticket_paid_before_handover', { p_ticket_id: t })
    expect(anon.error).not.toBeNull()
  })

  it('HO-52 «Mi equipo»: el recaudado de un integrante es lo que él recibió', async () => {
    const R2 = await rifa('I-240 equipo')
    await alta('j21', 'Julián j21', 20_000)
    await integrante('ivan2', 'Iván dos del equipo', 'hector', 20_000)
    const [tt] = await boletas(R2, 'j21', 1)
    await vender('j21', [tt!], await cliente('j21'))
    await cobrar('j21', tt!, 50_000)
    await suspender('j21')
    await traspasarOk('j21', 'ivan2', ['partial'])
    await cobrar('ivan2', tt!, 70_000)

    const { data, error } = await (
      await sesion('hector')
    ).rpc('team_sales_summary', {
      p_raffle_id: R2,
    })
    expect(error).toBeNull()
    const fila = (data ?? []).find((f: { seller_id: string }) => f.seller_id === id('ivan2'))
    expect(fila).toMatchObject({ total_sold: PRECIO, total_collected: 70_000, pending_amount: 0 })
  })

  it('HO-53 la parte de la ganancia que salió de boletas heredadas: solo la leen quienes ya leen esa cuenta', async () => {
    const leer = async (s: Client) => {
      const { data, error } = await s.rpc('inherited_ticket_shares', { p_raffle_id: R })
      if (error) throw new Error(error.message)
      return Object.fromEntries(
        (data ?? []).map(
          (f: { seller_id: string; inherited_earned: number; inherited_tickets: number }) => [
            f.seller_id,
            [Number(f.inherited_earned), Number(f.inherited_tickets)],
          ],
        ),
      )
    }
    // Julián 50.000/120.000 × 20.000 = 8.333; Laura 70.000/120.000 × 30.000 = 17.500.
    const todos = { [id('j20')]: [8_333, 1], [id('laura')]: [17_500, 1] }
    expect(await leer(dueno)).toEqual(todos)
    expect(await leer(admin)).toEqual(todos)
    expect(await leer(await sesion('laura'))).toEqual({ [id('laura')]: [17_500, 1] })
    expect(await leer(await sesion('pedro'))).toEqual({})
    expect(await leer(await sesion('hector'))).toEqual({})
    const anon = await anonClient().rpc('inherited_ticket_shares', { p_raffle_id: R })
    expect(anon.error).not.toBeNull()
  })
})

// -----------------------------------------------------------------------------
// P04 — I-241: una pagada sigue siendo de quien la vendió (BR-TP10), así que
// después del traspaso seguía contando como «por pasar». Una segunda pestaña del
// Dueño, o un traspaso nuevo, la volvía a pasar: otro traspaso registrado y otro
// aviso a cada comprador. Solo pasa la que nadie con acceso atiende.
// -----------------------------------------------------------------------------
describe('P04 — I-241: una pagada que ya tiene quién la atienda no vuelve a pasar', () => {
  let t: string

  beforeAll(async () => {
    await alta('j22', 'Julián j22', 20_000)
    await alta('r22', 'Rosa r22', 30_000)
    const R = await rifa('I-241 contacto')
    ;[t] = (await boletas(R, 'j22', 1)) as [string]
    await vender('j22', [t], await cliente('j22'))
    await cobrar('j22', t, PRECIO)
    await suspender('j22')
    await traspasarOk('j22', 'r22', ['paid'])
  }, 120_000)

  async function pagadasPorPasar() {
    const { data, error } = await dueno.rpc('seller_handover_overview', {
      p_organization_id: org,
      p_seller_id: id('j22'),
    })
    if (error) throw new Error(`seller_handover_overview: ${error.message}`)
    return (data as { tickets: { paid: number } }).tickets.paid
  }

  async function boleta() {
    const { rows } = await db.query(
      `select seller_id, contact_seller_id from tickets where id = $1`,
      [t],
    )
    return rows[0]
  }

  async function traspasosDeJ22() {
    const { rows } = await db.query(
      `select count(*)::int n from seller_handovers
        where organization_id = $1 and from_seller_id = $2`,
      [org, id('j22')],
    )
    return rows[0].n as number
  }

  it('HO-54 con quien la atiende con acceso, no queda nada por pasar y otro traspaso no repite nada', async () => {
    expect(await boleta()).toEqual({ seller_id: id('j22'), contact_seller_id: id('r22') })
    expect(await pagadasPorPasar()).toBe(0)

    // La pestaña que llegó tarde (a la misma persona) y un traspaso nuevo (a otra).
    const tarde = await traspasar('j22', 'r22', ['paid'])
    expect(tarde.error?.message).toMatch(/No quedan boletas/)
    const otra = await traspasar('j22', 'laura', ['paid'])
    expect(otra.error?.message).toMatch(/No quedan boletas/)

    expect(await traspasosDeJ22()).toBe(1)
    expect(await boleta()).toEqual({ seller_id: id('j22'), contact_seller_id: id('r22') })
  })

  it('HO-55 si quien la atendía también pierde el acceso, vuelve a quedar por pasar', async () => {
    await suspender('r22')
    expect(await pagadasPorPasar()).toBe(1)

    expect(await traspasarOk('j22', 'laura', ['paid'])).toMatchObject({
      outcome: 'done',
      contact_changed: 1,
    })
    expect(await boleta()).toEqual({ seller_id: id('j22'), contact_seller_id: id('laura') })
    expect(await pagadasPorPasar()).toBe(0)
    expect(await traspasosDeJ22()).toBe(2)
  })
})

// -----------------------------------------------------------------------------
// P04 — el aviso del traspaso en el teléfono del comprador (BR-TP13, D-288). Lo que
// se puede comprobar sin claves VAPID ni un teléfono: que el aviso entra en la cola
// del despachador, sin datos personales, y que solo saldría hacia ESE dispositivo.
// La entrega real no se simula: sigue pendiente (I-233 (1)).
// -----------------------------------------------------------------------------
describe('P04 — el aviso del traspaso llega a la cola del teléfono del comprador, sin datos', () => {
  const ENDPOINT = `https://push.example.test/send/${randomUUID()}`
  let sara: Buyer | undefined

  afterAll(async () => {
    // Lo suyo y nada más: la cola la comparten las pruebas del despachador.
    if (sara) {
      await db.query(
        `delete from push_outbox where buyer_notification_id in
           (select id from buyer_notifications where buyer_account_id = $1)`,
        [sara.accountId],
      )
    }
    await db.query('delete from push_subscriptions where endpoint = $1', [ENDPOINT])
  })

  it('HO-56 un aviso genérico, solo hacia el dispositivo de quien compró', async () => {
    await alta('j23', 'Julián j23', 20_000)
    const R = await rifa('Push del traspaso')
    sara = await comprador('Sara Compradora', '3168889900')
    const cSara = await cliente('j23', { nombre: 'Sara para Julián', telefono: '3168889900' })
    await vincular(cSara, 'j23', sara)
    const [t] = (await boletas(R, 'j23', 1)) as [string]
    await vender('j23', [t], cSara)
    await cobrar('j23', t, 40_000)
    const suscrita = await sara.client.rpc('upsert_buyer_push_subscription', {
      p_endpoint: ENDPOINT,
      p_p256dh: 'B' + 'A'.repeat(86),
      p_auth: 'C'.repeat(22),
    })
    expect(suscrita.error).toBeNull()

    await suspender('j23')
    await traspasarOk('j23', 'laura', ['partial'])

    const { rows: cola } = await db.query<{ id: string; payload: Record<string, unknown> }>(
      `select o.id, o.payload from push_outbox o
         join buyer_notifications n on n.id = o.buyer_notification_id
        where n.buyer_account_id = $1 and n.kind = 'purchase.seller_changed'`,
      [sara.accountId],
    )
    expect(cola).toHaveLength(1)
    // Lo que viaja: el tipo y la entidad. Ni un nombre, ni un número, ni un monto.
    expect(Object.keys(cola[0]!.payload).sort()).toEqual(['entity_id', 'entity_type', 'kind'])
    expect(cola[0]!.payload.kind).toBe('purchase.seller_changed')
    expect(JSON.stringify(cola[0]!.payload)).not.toMatch(/Laura|Sara|Julián|40000|3168889900/)

    // Como al tomarla el despachador: «enviando». Solo sale hacia ese dispositivo,
    // con la época con la que se tomó.
    const { rows: sub } = await db.query<{ id: string; owner_epoch: number }>(
      'select id, owner_epoch from push_subscriptions where endpoint = $1',
      [ENDPOINT],
    )
    await db.query(`update push_outbox set status = 'sending' where id = $1`, [cola[0]!.id])
    const comprobar = async (epoch: number) => {
      const { rows } = await db.query<{ ok: boolean }>(
        'select push_delivery_check($1, $2, $3) as ok',
        [cola[0]!.id, sub[0]!.id, epoch],
      )
      return rows[0]!.ok
    }
    expect(await comprobar(sub[0]!.owner_epoch)).toBe(true)
    expect(await comprobar(sub[0]!.owner_epoch + 1)).toBe(false)
  })
})
