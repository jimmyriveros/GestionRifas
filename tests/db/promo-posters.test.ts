/**
 * La boleta promocional: plantilla versionada por rifa, sus imágenes y el
 * afiche de un cliente (D-268, 0089, BR-Y33..BR-Y40; Entrega 2 de
 * `BUYER_CHECKOUT_DELIVERIES.md`).
 *
 * Con SESIONES REALES para lo que se prueba (Dueño, Administrador, vendedores y
 * el Dueño de otra organización), como `buyer-payment-accounts.test.ts`. `pg`
 * como superusuario solo prepara, compara y, en PP-09, abre dos transacciones
 * con la identidad del Dueño para cruzar dos activaciones de verdad.
 *
 * DATOS PROPIOS: cuatro rifas «(pruebas promo)» —dos números, un número,
 * configurable con premios y otra organización—, sus boletas y dos clientes del
 * vendedor 1. Todo se borra al final en una transacción; las versiones y las
 * imágenes son inmutables, así que la limpieza apaga sus disparadores solo en
 * esa transacción (`session_replication_role = replica`).
 */
import { Client as PgClient } from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  PROMO_TEXT_MESSAGES,
  promoTextProblem,
  type PromoTextField,
} from '../../src/features/promo-posters/rules'
import { DB_URL, loadSeedContext, signInAs, USERS, type Client } from './helpers'

const MARK = '(pruebas promo)'
/** Un PNG de 1 × 1, válido. */
const PNG_A =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='
/** Otro PNG de 1 × 1 (otro color): otra huella. */
const PNG_B =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=='

let db: PgClient
let ctx: Awaited<ReturnType<typeof loadSeedContext>>
let owner: Client
let admin: Client
let seller1: Client
let seller2: Client
let otherOwner: Client
let otherSeller: Client

let rifaDos: string
let rifaUno: string
let rifaConfig: string
let rifaControl: string
let clienteA: string
let clienteB: string
let clienteUno: string

function uuid(): string {
  return crypto.randomUUID()
}

async function nuevaRifa(
  orgId: string,
  nombre: string,
  createdBy: string,
  opciones: { grupos: 1 | 2; estado?: 'draft' | 'active'; modo?: 'legacy' | 'configurable' },
): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by,
                          prize_mode, number_group_count, first_group_name, first_group_digits,
                          second_group_name, second_group_digits)
     values ($1, $2, 120000, $3, current_date, current_date + 120, $4, $5, $6,
             $7, $8, $9, $10)
     returning id`,
    [
      orgId,
      `${nombre} ${MARK}`,
      opciones.estado ?? 'active',
      createdBy,
      opciones.modo ?? 'legacy',
      opciones.grupos,
      opciones.grupos === 2 ? 'Diario' : 'Número',
      opciones.grupos === 2 ? 4 : 3,
      opciones.grupos === 2 ? 'Semanal' : null,
      opciones.grupos === 2 ? 4 : null,
    ],
  )
  return rows[0]!.id
}

async function nuevoCliente(orgId: string, sellerId: string, nombre: string): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `insert into clients (organization_id, seller_id, name, phone)
     values ($1, $2, $3, '3001112233') returning id`,
    [orgId, sellerId, `${nombre} ${MARK}`],
  )
  return rows[0]!.id
}

type Boleta = {
  diario: string
  semanal: string | null
  cliente: string | null
  estado: 'available' | 'assigned' | 'cancelled'
  asignada?: string
  rifa?: string
}

async function boleta(b: Boleta): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number, weekly_number,
                          inventory_status, client_id, assigned_at, sale_date, sale_price, cancelled_at)
     values ($1, $2, $3, $4, $5, $6, $7::text::ticket_inventory_status, $8, $9::timestamptz,
             case when $7::text = 'assigned' then current_date end,
             case when $7::text = 'assigned' then 120000 end,
             case when $7::text = 'cancelled' then now() end)
     returning id`,
    [
      ctx.demoOrg.id,
      b.rifa ?? rifaDos,
      ctx.ids.seller1,
      ctx.ids.owner,
      b.diario,
      b.semanal,
      b.estado,
      b.cliente,
      b.estado === 'assigned' ? (b.asignada ?? '2026-11-01T12:00:00Z') : null,
    ],
  )
  return rows[0]!.id
}

async function crearVersion(client: Client, raffleId: string, source: string | null = null) {
  const key = uuid()
  const { data, error } = await client.rpc('staff_promo_create_version', {
    p_raffle_id: raffleId,
    p_source_version_id: source,
    p_request_key: key,
  })
  if (error) throw new Error(error.message)
  return { ...data![0]!, key }
}

async function versionRow(id: string) {
  const { rows } = await db.query(`select * from raffle_promo_versions where id = $1`, [id])
  return rows[0] as {
    kicker: string
    daily_label: string
    weekly_label: string
    main_asset_id: string | null
    daily_asset_id: string | null
    weekly_asset_id: string | null
    locked_at: Date | null
    version_number: number
    based_on_version_id: string | null
  }
}

/** Una huella de lo que el afiche NO debe tocar: ventas, pagos, reservas, compras, paz y salvo. */
async function huellaNegocio(): Promise<string> {
  const { rows } = await db.query<{ huella: string }>(`
    select md5(concat_ws('|',
      (select coalesce(string_agg(md5(t::text), ',' order by t.id), '') from tickets t),
      (select coalesce(string_agg(md5(p::text), ',' order by p.id), '') from payments p),
      (select coalesce(string_agg(md5(a::text), ',' order by a.id), '') from payment_allocations a),
      (select coalesce(string_agg(md5(h::text), ',' order by h.id), '') from ticket_holds h),
      (select coalesce(string_agg(md5(b::text), ',' order by b.id), '') from buyer_purchases b),
      (select coalesce(string_agg(md5(l::text), ',' order by l.id), '') from buyer_request_lines l),
      (select count(*)::text from notifications)
    )) as huella`)
  return rows[0]!.huella
}

beforeAll(async () => {
  db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  ctx = await loadSeedContext()
  ;[owner, admin, seller1, seller2, otherOwner, otherSeller] = await Promise.all([
    signInAs(USERS.owner),
    signInAs(USERS.admin),
    signInAs(USERS.seller1),
    signInAs(USERS.seller2),
    signInAs(USERS.otherOrgOwner),
    signInAs(USERS.otherOrgSeller),
  ])

  const { rows: duenoControl } = await db.query<{ id: string }>(
    `select id from profiles where email = $1`,
    [USERS.otherOrgOwner],
  )
  rifaDos = await nuevaRifa(ctx.demoOrg.id, 'Rifa Promo Dos', ctx.ids.owner, { grupos: 2 })
  rifaUno = await nuevaRifa(ctx.demoOrg.id, 'Rifa Promo Uno', ctx.ids.owner, { grupos: 1 })
  rifaConfig = await nuevaRifa(ctx.demoOrg.id, 'Rifa Promo Config', ctx.ids.owner, {
    grupos: 2,
    estado: 'draft',
    modo: 'configurable',
  })
  rifaControl = await nuevaRifa(ctx.controlOrg.id, 'Rifa Promo Control', duenoControl[0]!.id, {
    grupos: 2,
  })
  clienteA = await nuevoCliente(ctx.demoOrg.id, ctx.ids.seller1, 'Promo Cliente A')
  clienteB = await nuevoCliente(ctx.demoOrg.id, ctx.ids.seller1, 'Promo Cliente B')
  clienteUno = await nuevoCliente(ctx.demoOrg.id, ctx.ids.seller1, 'Promo Cliente Uno')
})

afterAll(async () => {
  try {
    await db.query('begin')
    await db.query(`set local session_replication_role = replica`)
    const raffles = [rifaDos, rifaUno, rifaConfig, rifaControl].filter(Boolean)
    await db.query(`delete from raffle_promo_selections where raffle_id = any($1)`, [raffles])
    const { rows: assets } = await db.query<{ id: string }>(
      `select unnest(array[main_asset_id, daily_asset_id, weekly_asset_id]) as id
         from raffle_promo_versions where raffle_id = any($1)`,
      [raffles],
    )
    await db.query(`delete from raffle_promo_versions where raffle_id = any($1)`, [raffles])
    await db.query(
      `delete from promo_assets a
        where a.id = any($1)
          and not exists (select 1 from raffle_promo_versions v
                           where a.id in (v.main_asset_id, v.daily_asset_id, v.weekly_asset_id))`,
      [assets.map((row) => row.id).filter(Boolean)],
    )
    await db.query(
      `delete from notifications where kind = 'raffle_prize.changed'
         and (data ->> 'raffle_id')::uuid = any ($1::uuid[])`,
      [raffles],
    )
    await db.query(
      `delete from audit_logs where entity_type = 'raffle_prize'
         and (coalesce(new_values, old_values) ->> 'raffle_id')::uuid = any ($1::uuid[])`,
      [raffles],
    )
    await db.query(
      `delete from raffle_prize_reward_options where version_id in (
         select id from raffle_prize_versions where raffle_id = any ($1::uuid[]))`,
      [raffles],
    )
    await db.query(
      `delete from raffle_prize_schedule_rules where version_id in (
         select id from raffle_prize_versions where raffle_id = any ($1::uuid[]))`,
      [raffles],
    )
    await db.query(`delete from raffle_prizes where raffle_id = any ($1::uuid[])`, [raffles])
    await db.query(`delete from raffle_prize_versions where raffle_id = any ($1::uuid[])`, [
      raffles,
    ])
    await db.query(`delete from tickets where raffle_id = any($1)`, [raffles])
    await db.query(`delete from clients where name like $1`, [`%${MARK}`])
    // Una rifa activa nace con las filas de ganancia de cada vendedor.
    await db.query(`delete from seller_commissions where raffle_id = any($1)`, [raffles])
    await db.query(`delete from audit_logs where entity_id = any($1)`, [raffles])
    await db.query(`delete from raffles where id = any($1)`, [raffles])
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
})

// ---------------------------------------------------------------------------
// Permisos y aislamiento
// ---------------------------------------------------------------------------

describe('PP-01..PP-03 quién gestiona la boleta promocional', () => {
  it('PP-01: la capacidad nueva es solo del Dueño por omisión', async () => {
    const { rows } = await db.query<{ owner: boolean; admin: boolean; seller: boolean }>(`
      select 'raffles.promo.manage' = any (app_role_default_capabilities('owner')) as owner,
             'raffles.promo.manage' = any (app_role_default_capabilities('admin')) as admin,
             'raffles.promo.manage' = any (app_role_default_capabilities('seller')) as seller`)
    expect(rows[0]).toEqual({ owner: true, admin: false, seller: false })
  })

  it('PP-02: el Dueño crea desde la plantilla, y un reintento con la misma clave no crea otra', async () => {
    const key = uuid()
    const primera = await owner.rpc('staff_promo_create_version', {
      p_raffle_id: rifaDos,
      p_source_version_id: null,
      p_request_key: key,
    })
    expect(primera.error).toBeNull()
    expect(primera.data![0]!).toMatchObject({ version_number: 1, created: true })

    const reintento = await owner.rpc('staff_promo_create_version', {
      p_raffle_id: rifaDos,
      p_source_version_id: null,
      p_request_key: key,
    })
    expect(reintento.error).toBeNull()
    expect(reintento.data![0]!).toEqual({ ...primera.data![0]!, created: false })

    const fila = await versionRow(primera.data![0]!.version_id)
    expect(fila).toMatchObject({
      kicker: 'Premio mayor',
      daily_label: 'Premios diarios',
      weekly_label: 'Premios semanales',
      main_asset_id: null,
      locked_at: null,
    })
    const { data: versiones } = await owner.rpc('staff_promo_versions', { p_raffle_id: rifaDos })
    expect(versiones).toHaveLength(1)
  })

  it('PP-03: Administrador, vendedor y el Dueño de otra organización no ven ni tocan nada', async () => {
    const { version_id: versionId } = (
      await owner.rpc('staff_promo_versions', { p_raffle_id: rifaDos })
    ).data![0]!
    for (const [nombre, quien] of [
      ['admin', admin],
      ['vendedor', seller1],
      ['otro dueño', otherOwner],
    ] as const) {
      const raffle = await quien.rpc('staff_promo_raffle', { p_raffle_id: rifaDos })
      expect(raffle.error, nombre).toBeNull()
      expect(raffle.data, nombre).toEqual([])
      const versiones = await quien.rpc('staff_promo_versions', { p_raffle_id: rifaDos })
      expect(versiones.data, nombre).toEqual([])

      const crear = await quien.rpc('staff_promo_create_version', {
        p_raffle_id: rifaDos,
        p_source_version_id: null,
        p_request_key: uuid(),
      })
      expect(crear.error?.message, nombre).toBe('No encontramos esta rifa.')

      for (const [rpc, args] of [
        ['staff_promo_preview_input', { p_version_id: versionId }],
        [
          'staff_promo_update_texts',
          {
            p_version_id: versionId,
            p_kicker: 'Hola',
            p_daily_label: 'Dia',
            p_weekly_label: 'Sem',
          },
        ],
        [
          'staff_promo_store_asset',
          {
            p_version_id: versionId,
            p_slot: 'main',
            p_mime_type: 'image/png',
            p_data_base64: PNG_A,
          },
        ],
        ['staff_promo_clear_asset', { p_version_id: versionId, p_slot: 'main' }],
        ['staff_promo_activate_version', { p_version_id: versionId, p_expected_active_id: null }],
      ] as const) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (quien.rpc as any)(rpc, args)
        expect(error?.message, `${nombre} ${rpc}`).toBe(
          'No encontramos esta versión de la boleta promocional.',
        )
      }
    }
    // Nada cambió.
    const fila = await versionRow(versionId)
    expect(fila.kicker).toBe('Premio mayor')
    expect(fila.main_asset_id).toBeNull()
    const { rows } = await db.query(`select 1 from raffle_promo_selections where raffle_id = $1`, [
      rifaDos,
    ])
    expect(rows).toHaveLength(0)
  })

  it('PP-04: las tablas no se leen ni se escriben desde una sesión, y anon no ejecuta nada', async () => {
    for (const tabla of [
      'promo_assets',
      'raffle_promo_versions',
      'raffle_promo_selections',
    ] as const) {
      const { error } = await owner.from(tabla).select('*').limit(1)
      expect(error?.code, tabla).toBe('42501')
    }
    const { rows } = await db.query<{ proname: string }>(`
      select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public'
         and (p.proname like 'staff_promo_%' or p.proname like 'seller_promo_%' or p.proname like 'promo_%')
         and has_function_privilege('anon', p.oid, 'EXECUTE')`)
    expect(rows).toEqual([])
    const { rows: internas } = await db.query<{ proname: string }>(`
      select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.proname like 'promo_%'
         and has_function_privilege('authenticated', p.oid, 'EXECUTE')`)
    expect(internas).toEqual([])
  })
})

// ---------------------------------------------------------------------------
// Textos, imágenes y versiones
// ---------------------------------------------------------------------------

describe('PP-05..PP-08 editar un borrador', () => {
  it('PP-05: las frases de un texto son las MISMAS en la pantalla y en la base', async () => {
    const casos: [PromoTextField, string][] = [
      ['kicker', ''],
      ['kicker', '   '],
      ['kicker', 'A'],
      ['kicker', 'x'.repeat(29)],
      ['kicker', 'Premio\nmayor'],
      ['daily_label', 'Premios diarios'],
      ['daily_label', 'y'.repeat(25)],
      ['weekly_label', 'Ñandú semanal'],
      ['weekly_label', '\t'],
    ]
    for (const [field, value] of casos) {
      const { rows } = await db.query<{ problem: string | null }>(
        `select promo_text_problem($1, $2) as problem`,
        [field, value],
      )
      expect(rows[0]!.problem, `${field}: ${JSON.stringify(value)}`).toBe(
        promoTextProblem(field, value),
      )
    }
    expect(PROMO_TEXT_MESSAGES.length('kicker')).toBe(
      'El texto sobre el nombre de la rifa tiene de 2 a 28 caracteres.',
    )
  })

  it('PP-06: el Dueño cambia los textos de un borrador; un texto inválido no cambia nada', async () => {
    const { version_id: versionId } = (
      await owner.rpc('staff_promo_versions', { p_raffle_id: rifaDos })
    ).data![0]!
    const malo = await owner.rpc('staff_promo_update_texts', {
      p_version_id: versionId,
      p_kicker: 'X',
      p_daily_label: 'Premios diarios',
      p_weekly_label: 'Premios semanales',
    })
    expect(malo.error?.message).toBe(PROMO_TEXT_MESSAGES.length('kicker'))

    const bueno = await owner.rpc('staff_promo_update_texts', {
      p_version_id: versionId,
      p_kicker: '  Gran premio  ',
      p_daily_label: 'Cada día',
      p_weekly_label: 'Cada sábado',
    })
    expect(bueno.error).toBeNull()
    expect(await versionRow(versionId)).toMatchObject({
      kicker: 'Gran premio',
      daily_label: 'Cada día',
      weekly_label: 'Cada sábado',
    })
  })

  it('PP-07: una imagen se valida, se guarda una vez por huella y no se modifica ni se borra', async () => {
    const { version_id: versionId } = (
      await owner.rpc('staff_promo_versions', { p_raffle_id: rifaDos })
    ).data![0]!
    for (const [mime, data] of [
      ['image/png', 'esto no es base64 !!'],
      ['image/png', Buffer.from('GIF89a........').toString('base64')],
      ['image/jpeg', PNG_A],
      ['image/gif', PNG_A],
    ] as const) {
      const { error } = await owner.rpc('staff_promo_store_asset', {
        p_version_id: versionId,
        p_slot: 'main',
        p_mime_type: mime,
        p_data_base64: data,
      })
      expect(error?.message, `${mime} ${data.slice(0, 10)}`).toBe(
        'No pudimos leer la imagen. Elige un archivo PNG o JPG.',
      )
    }
    const grande = Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      Buffer.alloc(3 * 1024 * 1024),
    ]).toString('base64')
    const demasiado = await owner.rpc('staff_promo_store_asset', {
      p_version_id: versionId,
      p_slot: 'main',
      p_mime_type: 'image/png',
      p_data_base64: grande,
    })
    expect(demasiado.error?.message).toBe('La imagen pesa demasiado. Elige una de hasta 3 MB.')

    const hueco = await owner.rpc('staff_promo_store_asset', {
      p_version_id: versionId,
      p_slot: 'fondo',
      p_mime_type: 'image/png',
      p_data_base64: PNG_A,
    })
    expect(hueco.error?.message).toBe('Ese espacio de la boleta no lleva imagen.')

    const main = await owner.rpc('staff_promo_store_asset', {
      p_version_id: versionId,
      p_slot: 'main',
      p_mime_type: 'image/png',
      p_data_base64: PNG_A,
    })
    expect(main.error).toBeNull()
    const daily = await owner.rpc('staff_promo_store_asset', {
      p_version_id: versionId,
      p_slot: 'daily',
      p_mime_type: 'image/png',
      p_data_base64: PNG_A,
    })
    expect(daily.data).toBe(main.data)
    const fila = await versionRow(versionId)
    expect(fila.main_asset_id).toBe(main.data)
    expect(fila.daily_asset_id).toBe(main.data)

    const { rows } = await db.query<{ sha256: string; byte_size: number }>(
      `select sha256, byte_size from promo_assets where id = $1`,
      [main.data],
    )
    expect(rows[0]!.sha256).toMatch(/^[0-9a-f]{64}$/)
    expect(rows[0]!.byte_size).toBe(Buffer.from(PNG_A, 'base64').byteLength)

    await expect(
      db.query(`update promo_assets set mime_type = 'image/jpeg' where id = $1`, [main.data]),
    ).rejects.toThrow('no se modifica ni se borra')
    await expect(db.query(`delete from promo_assets where id = $1`, [main.data])).rejects.toThrow(
      'no se modifica ni se borra',
    )
    await expect(
      db.query(`delete from raffle_promo_versions where id = $1`, [versionId]),
    ).rejects.toThrow('no se borran')

    const quitar = await owner.rpc('staff_promo_clear_asset', {
      p_version_id: versionId,
      p_slot: 'daily',
    })
    expect(quitar.error).toBeNull()
    expect((await versionRow(versionId)).daily_asset_id).toBeNull()
    const { rows: sigue } = await db.query(`select 1 from promo_assets where id = $1`, [main.data])
    expect(sigue).toHaveLength(1)
  })

  it('PP-08: duplicar copia textos e imágenes de la MISMA rifa; de otra rifa, no', async () => {
    const { version_id: origen } = (
      await owner.rpc('staff_promo_versions', { p_raffle_id: rifaDos })
    ).data![0]!
    const copia = await crearVersion(owner, rifaDos, origen)
    expect(copia.version_number).toBe(2)
    const [a, b] = [await versionRow(origen), await versionRow(copia.version_id)]
    expect(b).toMatchObject({
      kicker: a.kicker,
      daily_label: a.daily_label,
      weekly_label: a.weekly_label,
      main_asset_id: a.main_asset_id,
      daily_asset_id: a.daily_asset_id,
      weekly_asset_id: a.weekly_asset_id,
      based_on_version_id: origen,
      locked_at: null,
    })

    const ajena = await owner.rpc('staff_promo_create_version', {
      p_raffle_id: rifaUno,
      p_source_version_id: origen,
      p_request_key: uuid(),
    })
    expect(ajena.error?.message).toBe('No encontramos la versión que quieres duplicar.')
  })
})

// ---------------------------------------------------------------------------
// Activar
// ---------------------------------------------------------------------------

describe('PP-09..PP-12 activar una versión', () => {
  it('PP-09: activar bloquea la versión, deja UNA en uso y repetirlo no cambia nada', async () => {
    const versiones = (await owner.rpc('staff_promo_versions', { p_raffle_id: rifaDos })).data!
    const v1 = versiones.find((v) => v.version_number === 1)!.version_id

    const activar = await owner.rpc('staff_promo_activate_version', {
      p_version_id: v1,
      p_expected_active_id: null,
    })
    expect(activar.error).toBeNull()
    expect(activar.data![0]!).toMatchObject({ version_number: 1, changed: true })

    const otra = await owner.rpc('staff_promo_activate_version', {
      p_version_id: v1,
      p_expected_active_id: null,
    })
    expect(otra.data![0]!).toMatchObject({ changed: false })

    expect((await versionRow(v1)).locked_at).not.toBeNull()
    for (const [rpc, args] of [
      [
        'staff_promo_update_texts',
        { p_version_id: v1, p_kicker: 'Otro texto', p_daily_label: 'Dia', p_weekly_label: 'Sem' },
      ],
      [
        'staff_promo_store_asset',
        { p_version_id: v1, p_slot: 'weekly', p_mime_type: 'image/png', p_data_base64: PNG_B },
      ],
      ['staff_promo_clear_asset', { p_version_id: v1, p_slot: 'main' }],
    ] as const) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (owner.rpc as any)(rpc, args)
      expect(error?.message, rpc).toBe(
        'Esta versión ya se usó y no se cambia. Duplícala para hacer cambios.',
      )
    }
    await expect(
      db.query(`update raffle_promo_versions set kicker = 'Cambio a mano' where id = $1`, [v1]),
    ).rejects.toThrow('ya se usó')

    const { rows } = await db.query(
      `select version_id from raffle_promo_selections where raffle_id = $1`,
      [rifaDos],
    )
    expect(rows).toEqual([{ version_id: v1 }])
    const { rows: bitacora } = await db.query(
      `select new_values from audit_logs
        where entity_id = $1 and action = 'raffle.promo_version_activated'`,
      [rifaDos],
    )
    expect(bitacora).toHaveLength(1)
  })

  it('PP-10: si la versión en uso cambió mientras se revisaba, se rechaza; activar otra conserva la anterior', async () => {
    const versiones = (await owner.rpc('staff_promo_versions', { p_raffle_id: rifaDos })).data!
    const v1 = versiones.find((v) => v.version_number === 1)!
    const v2 = versiones.find((v) => v.version_number === 2)!

    const vieja = await owner.rpc('staff_promo_activate_version', {
      p_version_id: v2.version_id,
      p_expected_active_id: null,
    })
    expect(vieja.error?.message).toBe(
      'La boleta promocional de esta rifa cambió mientras la revisabas. Vuelve a cargar la página.',
    )

    const antes = await versionRow(v1.version_id)
    const activar = await owner.rpc('staff_promo_activate_version', {
      p_version_id: v2.version_id,
      p_expected_active_id: v1.version_id,
    })
    expect(activar.data![0]!).toMatchObject({ version_number: 2, changed: true })
    // La anterior sigue entera, con sus imágenes.
    expect(await versionRow(v1.version_id)).toEqual(antes)

    // Reemplazar una imagen en un borrador nuevo no toca a quien apuntaba a la anterior.
    const v3 = await crearVersion(owner, rifaDos, v1.version_id)
    const nueva = await owner.rpc('staff_promo_store_asset', {
      p_version_id: v3.version_id,
      p_slot: 'main',
      p_mime_type: 'image/png',
      p_data_base64: PNG_B,
    })
    expect(nueva.data).not.toBe(antes.main_asset_id)
    expect((await versionRow(v1.version_id)).main_asset_id).toBe(antes.main_asset_id)
    expect((await versionRow(v2.version_id)).main_asset_id).toBe(antes.main_asset_id)
  })

  it('PP-11: activar en una rifa no toca otra, y la selección no puede apuntar a la versión de otra rifa', async () => {
    const otra = await crearVersion(owner, rifaUno)
    const { error } = await owner.rpc('staff_promo_activate_version', {
      p_version_id: otra.version_id,
      p_expected_active_id: null,
    })
    expect(error).toBeNull()
    const { rows } = await db.query<{ raffle_id: string; version_id: string }>(
      `select raffle_id, version_id from raffle_promo_selections where raffle_id = any($1) order by raffle_id`,
      [[rifaDos, rifaUno]],
    )
    expect(rows).toHaveLength(2)
    const dos = rows.find((row) => row.raffle_id === rifaDos)!
    expect((await versionRow(dos.version_id)).version_number).toBe(2)

    await expect(
      db.query(`update raffle_promo_selections set version_id = $1 where raffle_id = $2`, [
        otra.version_id,
        rifaDos,
      ]),
    ).rejects.toThrow(/raffle_promo_selections_version_fk/)
  })

  it('PP-12: dos activaciones a la vez dejan UNA versión en uso; la segunda se rechaza sin pisar', async () => {
    const a = await crearVersion(owner, rifaUno)
    const b = await crearVersion(owner, rifaUno)
    const { rows: actual } = await db.query<{ version_id: string }>(
      `select version_id from raffle_promo_selections where raffle_id = $1`,
      [rifaUno],
    )
    const esperada = actual[0]!.version_id

    const conexion = async () => {
      const c = new PgClient({ connectionString: DB_URL })
      await c.connect()
      await c.query('begin')
      await c.query(`select set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify({ sub: ctx.ids.owner, role: 'authenticated' }),
      ])
      await c.query('set local role authenticated')
      return c
    }
    const [c1, c2] = [await conexion(), await conexion()]
    try {
      await c1.query(`select * from staff_promo_activate_version($1, $2)`, [a.version_id, esperada])
      // La segunda espera el cerrojo de la rifa mientras la primera no termine.
      const segunda = c2
        .query(`select * from staff_promo_activate_version($1, $2)`, [b.version_id, esperada])
        .then(
          () => 'ok' as const,
          (error: Error) => error.message,
        )
      await new Promise((resolve) => setTimeout(resolve, 300))
      await c1.query('commit')
      const resultado = await segunda
      expect(resultado).toBe(
        'La boleta promocional de esta rifa cambió mientras la revisabas. Vuelve a cargar la página.',
      )
      await c2.query('rollback')
    } finally {
      await c1.end()
      await c2.end()
    }
    const { rows } = await db.query<{ version_id: string }>(
      `select version_id from raffle_promo_selections where raffle_id = $1`,
      [rifaUno],
    )
    expect(rows).toEqual([{ version_id: a.version_id }])
    expect((await versionRow(b.version_id)).locked_at).toBeNull()
  })
})

// ---------------------------------------------------------------------------
// Lo que se dibuja: categorías y el conjunto de boletas de un cliente
// ---------------------------------------------------------------------------

describe('PP-13..PP-20 el afiche', () => {
  it('PP-13: las categorías salen de los premios configurables vigentes; una rifa heredada no anuncia ninguna', async () => {
    const dia = new Date(Date.now() + 40 * 86_400_000)
    if (dia.getUTCDay() === 0) dia.setUTCDate(dia.getUTCDate() + 1)
    const fecha = dia.toISOString().slice(0, 10)
    const isoDia = dia.getUTCDay() === 0 ? 7 : dia.getUTCDay()
    const regla = [
      {
        start_date: fecha,
        end_date: fecha,
        weekdays: [isoDia],
        lottery_mode: 'corresponding',
        lottery_code: null,
      },
    ]
    for (const [titulo, categoria, campo] of [
      ['Premio principal', 'main', 'weekly_number'],
      ['Premio diario', 'daily', 'daily_number'],
    ] as const) {
      const { error } = await owner.rpc('create_raffle_prize', {
        p_raffle_id: rifaConfig,
        p_title: titulo,
        p_category: categoria,
        p_reward_mode: 'fixed',
        p_reward_options: [{ description: null, amount: 1_000_000 }],
        p_number_field: campo,
        p_rules: regla,
        p_digits: categoria === 'main' ? 'four' : 'last_three',
      })
      expect(error, titulo).toBeNull()
    }
    const config = await owner.rpc('staff_promo_raffle', { p_raffle_id: rifaConfig })
    expect(config.data![0]!).toMatchObject({
      prize_mode: 'configurable',
      has_main_prize: true,
      daily_prize_count: 1,
      weekly_prize_count: 0,
    })
    const heredada = await owner.rpc('staff_promo_raffle', { p_raffle_id: rifaDos })
    expect(heredada.data![0]!).toMatchObject({
      prize_mode: 'legacy',
      has_main_prize: false,
      daily_prize_count: 0,
      weekly_prize_count: 0,
    })
    const version = await crearVersion(owner, rifaConfig)
    const preview = await owner.rpc('staff_promo_preview_input', {
      p_version_id: version.version_id,
    })
    expect((preview.data as { categories: unknown }).categories).toEqual({
      main: true,
      daily: true,
      weekly: false,
    })
  })

  it('PP-14: el conjunto es de las boletas ASIGNADAS hoy al cliente, en orden fijo, y el total sale de la misma consulta', async () => {
    // Cinco del cliente A, en tres asignaciones distintas.
    await boleta({
      diario: '0105',
      semanal: '2005',
      cliente: clienteA,
      estado: 'assigned',
      asignada: '2026-11-02T12:00:00Z',
    })
    await boleta({
      diario: '0103',
      semanal: '2003',
      cliente: clienteA,
      estado: 'assigned',
      asignada: '2026-11-03T12:00:00Z',
    })
    await boleta({
      diario: '0102',
      semanal: '2002',
      cliente: clienteA,
      estado: 'assigned',
      asignada: '2026-11-03T12:00:00Z',
    })
    await boleta({
      diario: '0104',
      semanal: '2004',
      cliente: clienteA,
      estado: 'assigned',
      asignada: '2026-11-03T12:00:00Z',
    })
    await boleta({
      diario: '0001',
      semanal: '0007',
      cliente: clienteA,
      estado: 'assigned',
      asignada: '2026-10-20T12:00:00Z',
    })
    // Lo que NO entra: otra persona, sin vender, anulada y otra rifa.
    await boleta({
      diario: '0900',
      semanal: '2900',
      cliente: clienteB,
      estado: 'assigned',
      asignada: '2026-11-04T12:00:00Z',
    })
    await boleta({ diario: '0901', semanal: '2901', cliente: null, estado: 'available' })
    await boleta({ diario: '0902', semanal: '2902', cliente: null, estado: 'cancelled' })
    await boleta({
      diario: '777',
      semanal: null,
      cliente: clienteA,
      estado: 'assigned',
      rifa: rifaUno,
      asignada: '2026-11-05T12:00:00Z',
    })

    const { data, error } = await seller1.rpc('seller_promo_poster_input', {
      p_client_id: clienteA,
      p_raffle_id: rifaDos,
    })
    expect(error).toBeNull()
    const afiche = data as { status: string; total: number; tickets: unknown[] }
    expect(afiche.status).toBe('ready')
    expect(afiche.total).toBe(5)
    // La asignación más reciente primero (las tres del 3 de noviembre), y dentro
    // de ella por sus números: ni por la hora de inserción ni por el id.
    expect(afiche.tickets).toEqual([
      { daily_number: '0102', weekly_number: '2002' },
      { daily_number: '0103', weekly_number: '2003' },
      { daily_number: '0104', weekly_number: '2004' },
    ])
    // Reproducible.
    const otra = await seller1.rpc('seller_promo_poster_input', {
      p_client_id: clienteA,
      p_raffle_id: rifaDos,
    })
    expect(otra.data).toEqual(data)

    const rifas = await seller1.rpc('seller_promo_client_raffles', { p_client_id: clienteA })
    expect(rifas.error).toBeNull()
    const enDos = rifas.data!.find((r) => r.raffle_id === rifaDos)!
    const enUno = rifas.data!.find((r) => r.raffle_id === rifaUno)!
    expect(Number(enDos.ticket_count)).toBe(5)
    expect(enDos.has_template).toBe(true)
    expect(Number(enUno.ticket_count)).toBe(1)
  })

  it('PP-15: liberar, cambiar de cliente o anular saca la boleta del conjunto, y el total baja con ella', async () => {
    const { rows } = await db.query<{ id: string; daily_number: string }>(
      `select id, daily_number from tickets where raffle_id = $1 and client_id = $2 order by daily_number`,
      [rifaDos, clienteA],
    )
    const porNumero = new Map(rows.map((row) => [row.daily_number, row.id]))
    await db.query(
      `update tickets set client_id = null, inventory_status = 'available', assigned_at = null,
                          sale_date = null, sale_price = null where id = $1`,
      [porNumero.get('0102')],
    )
    await db.query(`update tickets set client_id = $2 where id = $1`, [
      porNumero.get('0103'),
      clienteB,
    ])

    const { data } = await seller1.rpc('seller_promo_poster_input', {
      p_client_id: clienteA,
      p_raffle_id: rifaDos,
    })
    const afiche = data as { total: number; tickets: { daily_number: string }[] }
    expect(afiche.total).toBe(3)
    expect(afiche.tickets.map((t) => t.daily_number)).toEqual(['0104', '0105', '0001'])
  })

  it('PP-16: una rifa de UN número conserva sus ceros y no inventa un segundo número', async () => {
    await boleta({
      diario: '007',
      semanal: null,
      cliente: clienteUno,
      estado: 'assigned',
      rifa: rifaUno,
    })
    const { data } = await seller1.rpc('seller_promo_poster_input', {
      p_client_id: clienteUno,
      p_raffle_id: rifaUno,
    })
    const afiche = data as {
      raffle: { number_group_count: number; second_group_name: string | null }
      tickets: unknown[]
      total: number
    }
    expect(afiche.raffle.number_group_count).toBe(1)
    expect(afiche.raffle.second_group_name).toBeNull()
    expect(afiche.tickets).toEqual([{ daily_number: '007', weekly_number: null }])
    expect(afiche.total).toBe(1)
  })

  it('PP-17: lo ajeno responde igual que lo inexistente: otro vendedor, otra organización y el personal', async () => {
    for (const [nombre, quien] of [
      ['vendedor 2', seller2],
      ['vendedor de otra organización', otherSeller],
      ['dueño', owner],
      ['admin', admin],
    ] as const) {
      const afiche = await quien.rpc('seller_promo_poster_input', {
        p_client_id: clienteA,
        p_raffle_id: rifaDos,
      })
      expect(afiche.error, nombre).toBeNull()
      expect(afiche.data, nombre).toBeNull()
      const rifas = await quien.rpc('seller_promo_client_raffles', { p_client_id: clienteA })
      expect(rifas.data, nombre).toEqual([])
    }
    // El cliente es suyo, pero la rifa es de otra organización.
    const otraRifa = await seller1.rpc('seller_promo_poster_input', {
      p_client_id: clienteA,
      p_raffle_id: rifaControl,
    })
    expect(otraRifa.data).toBeNull()
    const inexistente = await seller1.rpc('seller_promo_poster_input', {
      p_client_id: uuid(),
      p_raffle_id: rifaDos,
    })
    expect(inexistente.data).toBeNull()
  })

  it('PP-18: sin versión en uso, sin boletas o con la rifa cerrada, no hay afiche', async () => {
    const otraRifa = await nuevaRifa(ctx.demoOrg.id, 'Rifa Promo Sin Plantilla', ctx.ids.owner, {
      grupos: 2,
    })
    try {
      await boleta({
        diario: '0500',
        semanal: '2500',
        cliente: clienteB,
        estado: 'assigned',
        rifa: otraRifa,
      })
      const sinPlantilla = await seller1.rpc('seller_promo_poster_input', {
        p_client_id: clienteB,
        p_raffle_id: otraRifa,
      })
      expect(sinPlantilla.data).toEqual({ status: 'no_template' })
    } finally {
      await db.query(`delete from tickets where raffle_id = $1`, [otraRifa])
      await db.query(`delete from seller_commissions where raffle_id = $1`, [otraRifa])
      await db.query(`delete from audit_logs where entity_id = $1`, [otraRifa])
      await db.query(`delete from raffles where id = $1`, [otraRifa])
    }

    const sinBoletas = await seller1.rpc('seller_promo_poster_input', {
      p_client_id: clienteUno,
      p_raffle_id: rifaDos,
    })
    expect(sinBoletas.data).toEqual({ status: 'no_tickets' })

    await db.query('begin')
    try {
      await db.query(`update raffles set status = 'closed' where id = $1`, [rifaDos])
      await db.query(`select set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify({ sub: ctx.ids.seller1, role: 'authenticated' }),
      ])
      await db.query('set local role authenticated')
      const { rows } = await db.query<{ r: unknown }>(
        `select seller_promo_poster_input($1, $2) as r`,
        [clienteA, rifaDos],
      )
      expect(rows[0]!.r).toEqual({ status: 'raffle_inactive' })
    } finally {
      await db.query('rollback')
    }
  })

  it('PP-19: el afiche no lleva dinero ni datos del cliente, y generarlo no cambia ventas, pagos ni reservas', async () => {
    const antes = await huellaNegocio()
    const { data } = await seller1.rpc('seller_promo_poster_input', {
      p_client_id: clienteA,
      p_raffle_id: rifaDos,
    })
    await seller1.rpc('seller_promo_client_raffles', { p_client_id: clienteA })
    const v = (await owner.rpc('staff_promo_versions', { p_raffle_id: rifaDos })).data![0]!
    await owner.rpc('staff_promo_preview_input', { p_version_id: v.version_id })
    expect(await huellaNegocio()).toBe(antes)

    const texto = JSON.stringify(data)
    for (const prohibido of [
      'sale_price',
      'paid',
      'pending',
      'payment',
      'balance',
      'phone',
      'Promo Cliente',
      'client',
      '120000',
    ]) {
      expect(texto, prohibido).not.toContain(prohibido)
    }
    const { rows } = await db.query<{ proname: string; provolatile: string }>(`
      select p.proname, p.provolatile from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public'
         and p.proname in ('seller_promo_poster_input', 'seller_promo_client_raffles', 'staff_promo_preview_input',
                           'staff_promo_raffle', 'staff_promo_versions', 'promo_client_tickets', 'promo_render_payload')
       order by 1`)
    expect(rows.every((row) => row.provolatile === 's')).toBe(true)
    expect(rows).toHaveLength(7)
  })

  it('PP-20: con el portal del comprador apagado en la base, ninguna responde', async () => {
    const v = (await owner.rpc('staff_promo_versions', { p_raffle_id: rifaDos })).data![0]!
    await db.query('begin')
    try {
      await db.query(`update app_feature_flags set enabled = false where key = 'buyer_portal'`)
      await db.query(`select set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify({ sub: ctx.ids.owner, role: 'authenticated' }),
      ])
      await db.query('set local role authenticated')
      await db.query('savepoint s')
      for (const sql of [
        `select * from staff_promo_versions('${rifaDos}')`,
        `select staff_promo_preview_input('${v.version_id}')`,
        `select * from staff_promo_create_version('${rifaDos}', null, '${uuid()}')`,
        `select seller_promo_poster_input('${clienteA}', '${rifaDos}')`,
      ]) {
        await expect(db.query(sql), sql).rejects.toThrow(
          'Las compras desde el catálogo todavía no están disponibles.',
        )
        await db.query('rollback to savepoint s')
      }
    } finally {
      await db.query('rollback')
    }
  })
})
