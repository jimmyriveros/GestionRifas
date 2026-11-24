/**
 * Si un cliente de la cartera tiene una cuenta de comprador vinculada (D-269,
 * 0090, BR-Y42): `seller_client_portal_status`. Lo usa la boleta promocional
 * para no prometer un portal que no existe, en la imagen y en el mensaje.
 *
 * Con SESIONES REALES para lo que se prueba (vendedores, Dueño, Administrador y
 * el vendedor de otra organización). `pg` como superusuario solo prepara: dos
 * clientes del vendedor 1, uno del vendedor 2, una cuenta de comprador y sus
 * vínculos escritos a mano. Todo se borra al final en una transacción.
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

const MARK = '(pruebas portal cliente)'
const EMAIL_DOMAIN = '@portal-cliente-pruebas.test'

let db: PgClient
let ctx: Awaited<ReturnType<typeof loadSeedContext>>
let seller1: Client
let seller2: Client
let owner: Client
let admin: Client
let otherOrgSeller: Client

let sinVinculo: string
let conVinculo: string
let deOtro: string
let compradorId: string
let compradorAuth: string
let banderaAntes: boolean

async function nuevoCliente(sellerId: string, nombre: string): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `insert into clients (organization_id, seller_id, name, phone)
     values ($1, $2, $3, '3001112233') returning id`,
    [ctx.demoOrg.id, sellerId, `${nombre} ${MARK}`],
  )
  return rows[0]!.id
}

async function vincular(clientId: string, status: 'proposed' | 'active' | 'rejected') {
  const { rows } = await db.query<{ id: string }>(
    `insert into buyer_client_links (organization_id, seller_id, client_id, buyer_account_id, status,
                                     origin, proposed_by, activated_at, rejected_at)
     select c.organization_id, c.seller_id, c.id, $2, $3, 'seller_proposal', c.seller_id,
            case when $3 = 'active' then now() end, case when $3 = 'rejected' then now() end
       from clients c where c.id = $1
     returning id`,
    [clientId, compradorId, status],
  )
  return rows[0]!.id
}

async function estado(quien: Client, clientId: string) {
  return quien.rpc('seller_client_portal_status', { p_client_id: clientId })
}

beforeAll(async () => {
  db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  ctx = await loadSeedContext()
  ;[seller1, seller2, owner, admin, otherOrgSeller] = await Promise.all([
    signInAs(USERS.seller1),
    signInAs(USERS.seller2),
    signInAs(USERS.owner),
    signInAs(USERS.admin),
    signInAs(USERS.otherOrgSeller),
  ])

  const flag = await db.query<{ enabled: boolean }>(
    `select enabled from app_feature_flags where key = 'buyer_portal'`,
  )
  banderaAntes = flag.rows[0]?.enabled === true
  await db.query(`select set_app_feature_flag('buyer_portal', true)`)

  sinVinculo = await nuevoCliente(ctx.ids.seller1, 'Sin vínculo')
  conVinculo = await nuevoCliente(ctx.ids.seller1, 'Con vínculo')
  deOtro = await nuevoCliente(ctx.ids.seller2, 'Del vendedor 2')

  const svc = serviceClient()
  const email = `comprador-${Date.now()}${EMAIL_DOMAIN}`
  const created = await svc.auth.admin.createUser({
    email,
    password: 'PortalCliente2026',
    email_confirm: true,
    user_metadata: { rifas_account: 'buyer', full_name: 'Comprador portal cliente' },
  })
  if (created.error || !created.data.user) throw new Error(created.error?.message)
  compradorAuth = created.data.user.id
  const registered = await svc.rpc('buyer_register_account', {
    p_auth_user_id: compradorAuth,
    p_full_name: 'Comprador portal cliente',
    p_phone: `+57310${String(Date.now()).slice(-7)}`,
    p_phone_country: 'CO',
    p_terms_version: BUYER_CONSENT_VERSIONS.terms,
    p_privacy_version: BUYER_CONSENT_VERSIONS.privacy,
    p_marketing: false,
  })
  if (registered.error) throw new Error(registered.error.message)
  compradorId = registered.data as string
})

afterAll(async () => {
  await db.query('begin')
  try {
    await db.query('delete from buyer_client_links where buyer_account_id = $1', [compradorId])
    for (const tabla of ['buyer_consents', 'buyer_account_events', 'buyer_identifiers']) {
      await db.query(`delete from ${tabla} where buyer_account_id = $1`, [compradorId])
    }
    await db.query('delete from buyer_accounts where id = $1', [compradorId])
    await db.query(`delete from audit_logs where entity_id = any($1::uuid[])`, [
      [sinVinculo, conVinculo, deOtro, compradorId],
    ])
    await db.query(`delete from clients where name like $1`, [`%${MARK}`])
    await db.query(`select set_app_feature_flag('buyer_portal', $1)`, [banderaAntes])
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  }
  await serviceClient().auth.admin.deleteUser(compradorAuth)
  await db.end()
})

describe('seller_client_portal_status (0090, D-269)', () => {
  it('CPS-01 sin vínculo responde null: no hay portal al que llevarlo', async () => {
    const { data, error } = await estado(seller1, sinVinculo)
    expect(error).toBeNull()
    expect(data).toBeNull()
  })

  it('CPS-02 propuesto, activo y rechazado se distinguen; uno vivo gana a uno rechazado', async () => {
    const link = await vincular(conVinculo, 'proposed')
    expect((await estado(seller1, conVinculo)).data).toBe('proposed')

    await db.query(
      `update buyer_client_links set status = 'active', activated_at = now() where id = $1`,
      [link],
    )
    expect((await estado(seller1, conVinculo)).data).toBe('active')

    await db.query(
      `update buyer_client_links set status = 'rejected', activated_at = null, rejected_at = now()
        where id = $1`,
      [link],
    )
    expect((await estado(seller1, conVinculo)).data).toBe('rejected')

    // Rechazó antes y ahora hay otra propuesta: manda la viva.
    await vincular(conVinculo, 'proposed')
    expect((await estado(seller1, conVinculo)).data).toBe('proposed')
  })

  it('CPS-03 solo el vendedor del cliente: otro vendedor, el personal y otra organización leen null', async () => {
    await vincular(deOtro, 'active')
    expect((await estado(seller2, deOtro)).data).toBe('active')

    for (const quien of [seller1, owner, admin, otherOrgSeller]) {
      const { data, error } = await estado(quien, deOtro)
      expect(error).toBeNull()
      expect(data).toBeNull()
    }
    // Ni siquiera el personal ve el de un cliente del vendedor 1 (D-198).
    expect((await estado(owner, conVinculo)).data).toBeNull()
  })

  it('CPS-04 un identificador inexistente responde igual que uno ajeno', async () => {
    const { data, error } = await estado(seller1, crypto.randomUUID())
    expect(error).toBeNull()
    expect(data).toBeNull()
  })

  it('CPS-05 sin sesión no se puede llamar', async () => {
    const { data, error } = await estado(anonClient(), conVinculo)
    expect(data).toBeNull()
    expect(error).not.toBeNull()
  })

  it('CPS-06 con el portal apagado en la base responde el aviso de siempre', async () => {
    await db.query(`select set_app_feature_flag('buyer_portal', false)`)
    try {
      const { error } = await estado(seller1, conVinculo)
      expect(error?.code).toBe('0A000')
      expect(error?.message).toBe('Las compras desde el catálogo todavía no están disponibles.')
    } finally {
      await db.query(`select set_app_feature_flag('buyer_portal', true)`)
    }
  })

  it('CPS-07 es de solo lectura, con search_path fijo y sin EXECUTE para anon', async () => {
    const { rows } = await db.query<{
      volatile: string
      definer: boolean
      config: string[] | null
      anon: boolean
      authenticated: boolean
      result: string
    }>(
      `select p.provolatile as volatile, p.prosecdef as definer, p.proconfig as config,
              has_function_privilege('anon', p.oid, 'execute') as anon,
              has_function_privilege('authenticated', p.oid, 'execute') as authenticated,
              pg_get_function_result(p.oid) as result
         from pg_proc p where p.oid = 'seller_client_portal_status(uuid)'::regprocedure`,
    )
    const fn = rows[0]!
    expect(fn.volatile).toBe('s')
    expect(fn.definer).toBe(true)
    expect(fn.config).toContain('search_path=public, pg_temp')
    expect(fn.anon).toBe(false)
    expect(fn.authenticated).toBe(true)
    expect(fn.result).toBe('text')
  })
})
