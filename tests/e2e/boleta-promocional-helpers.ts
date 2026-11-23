import { Client as PgClient } from 'pg'
import sharp from 'sharp'

import { DB_URL, signedInClient } from './db-setup'
import { ACCOUNTS } from './fixtures'

/**
 * Preparación de la boleta promocional para las E2E (D-268).
 *
 * Con `pg` como superusuario solo se PREPARA: dos rifas propias —una de dos
 * números con premios configurables (premio principal y diario) y otra de un
 * número—, tres clientes del vendedor 1 y sus boletas ya vendidas. Lo que la
 * prueba comprueba —crear, editar, subir, activar, previsualizar y descargar—
 * ocurre por la interfaz, con la sesión real (D-043).
 *
 * Todo se borra al final en una transacción; versiones e imágenes son
 * inmutables, así que la limpieza apaga sus disparadores solo ahí.
 */

export const PROMO_MARK = '(e2e promo)'

export type PromoScenario = {
  raffleId: string
  raffleName: string
  shortCode: string
  oneRaffleId: string
  oneRaffleName: string
  clientId: string
  clientName: string
  oneClientId: string
  emptyClientId: string
}

async function withDb<T>(work: (db: PgClient) => Promise<T>): Promise<T> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    return await work(db)
  } finally {
    await db.end()
  }
}

function futureWeekday(daysAhead: number): { date: string; weekday: number } {
  const day = new Date(Date.now() + daysAhead * 86_400_000)
  if (day.getUTCDay() === 0) day.setUTCDate(day.getUTCDate() + 1)
  return {
    date: day.toISOString().slice(0, 10),
    weekday: day.getUTCDay() === 0 ? 7 : day.getUTCDay(),
  }
}

export async function setupPromoScenario(tag: string): Promise<PromoScenario> {
  const scenario = await withDb(async (db) => {
    const { rows: refs } = await db.query<{ org: string; owner: string; seller: string }>(
      `select o.id as org,
              (select id from profiles where email = $1) as owner,
              (select id from profiles where email = $2) as seller
         from organizations o where o.name = 'Rifas Demo'`,
      [ACCOUNTS.owner, ACCOUNTS.seller],
    )
    const { org, owner, seller } = refs[0]!

    const raffleName = `Sorteo Camioneta ${tag} ${PROMO_MARK}`
    const { rows: dos } = await db.query<{ id: string; short_code: string }>(
      `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by,
                            prize_mode)
       values ($1, $2, 120000, 'draft', current_date, current_date + 120, $3, 'configurable')
       returning id, short_code`,
      [org, raffleName, owner],
    )
    const oneRaffleName = `Rifa Un Numero ${tag} ${PROMO_MARK}`
    const { rows: uno } = await db.query<{ id: string }>(
      `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by,
                            number_group_count, first_group_name, first_group_digits,
                            second_group_name, second_group_digits)
       values ($1, $2, 120000, 'active', current_date, current_date + 120, $3, 1, 'Número', 3, null, null)
       returning id`,
      [org, oneRaffleName, owner],
    )

    const client = async (name: string) => {
      const { rows } = await db.query<{ id: string }>(
        `insert into clients (organization_id, seller_id, name, phone)
         values ($1, $2, $3, '3001112233') returning id`,
        [org, seller, `${name} ${PROMO_MARK}`],
      )
      return rows[0]!.id
    }
    const clientName = `Ana Promo ${tag}`
    const clientId = await client(clientName)
    const oneClientId = await client(`Beto Promo ${tag}`)
    const emptyClientId = await client(`Carla Promo ${tag}`)

    const ticket = async (
      raffle: string,
      owner_: string,
      daily: string,
      weekly: string | null,
      assignedAt: string,
    ) => {
      await db.query(
        `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number, weekly_number,
                              inventory_status, client_id, assigned_at, sale_date, sale_price)
         values ($1, $2, $3, $4, $5, $6, 'assigned', $7, $8::timestamptz, current_date, 120000)`,
        [org, raffle, seller, owner, daily, weekly, owner_, assignedAt],
      )
    }
    // Cinco de Ana: la asignación más reciente primero, y dentro de ella por números.
    await ticket(dos[0]!.id, clientId, '0102', '2002', '2026-11-20T15:00:00Z')
    await ticket(dos[0]!.id, clientId, '0104', '2004', '2026-11-20T15:00:00Z')
    await ticket(dos[0]!.id, clientId, '0103', '2003', '2026-11-20T15:00:00Z')
    await ticket(dos[0]!.id, clientId, '0105', '2005', '2026-11-10T15:00:00Z')
    await ticket(dos[0]!.id, clientId, '0106', '2006', '2026-11-09T15:00:00Z')
    await ticket(uno[0]!.id, oneClientId, '007', null, '2026-11-20T15:00:00Z')

    return {
      raffleId: dos[0]!.id,
      raffleName,
      shortCode: dos[0]!.short_code,
      oneRaffleId: uno[0]!.id,
      oneRaffleName,
      clientId,
      clientName,
      oneClientId,
      emptyClientId,
    }
  })

  // Los premios, con la sesión del Dueño: el premio principal y uno diario.
  const owner = await signedInClient(ACCOUNTS.owner)
  const { date, weekday } = futureWeekday(45)
  for (const [title, category, field, digits] of [
    ['Premio principal', 'main', 'weekly_number', 'four'],
    ['Premio diario', 'daily', 'daily_number', 'last_three'],
  ] as const) {
    const { error } = await owner.rpc('create_raffle_prize', {
      p_raffle_id: scenario.raffleId,
      p_title: title,
      p_category: category,
      p_reward_mode: 'fixed',
      p_reward_options: [{ description: null, amount: 1_000_000 }],
      p_number_field: field,
      p_rules: [
        {
          start_date: date,
          end_date: date,
          weekdays: [weekday],
          lottery_mode: 'corresponding',
          lottery_code: null,
        },
      ],
      p_digits: digits,
    })
    if (error) throw new Error(`premio ${title}: ${error.message}`)
  }

  // Una rifa configurable nace en borrador (0058) y se activa con sus premios listos.
  await withDb((db) =>
    db.query(`update raffles set status = 'active' where id = $1`, [scenario.raffleId]),
  )

  // La rifa de un número ya tiene una versión en uso, creada por el Dueño.
  const created = await owner.rpc('staff_promo_create_version', {
    p_raffle_id: scenario.oneRaffleId,
    p_source_version_id: null,
    p_request_key: crypto.randomUUID(),
  })
  if (created.error) throw new Error(created.error.message)
  const activated = await owner.rpc('staff_promo_activate_version', {
    p_version_id: created.data![0]!.version_id,
    p_expected_active_id: null,
  })
  if (activated.error) throw new Error(activated.error.message)

  return scenario
}

export async function purgePromoScenario(scenario: PromoScenario | undefined): Promise<void> {
  if (!scenario) return
  const raffles = [scenario.raffleId, scenario.oneRaffleId]
  await withDb(async (db) => {
    await db.query('begin')
    try {
      await db.query(`set local session_replication_role = replica`)
      const { rows: assets } = await db.query<{ id: string | null }>(
        `select unnest(array[main_asset_id, daily_asset_id, weekly_asset_id]) as id
           from raffle_promo_versions where raffle_id = any($1::uuid[])`,
        [raffles],
      )
      await db.query(`delete from raffle_promo_selections where raffle_id = any($1::uuid[])`, [
        raffles,
      ])
      await db.query(`delete from raffle_promo_versions where raffle_id = any($1::uuid[])`, [
        raffles,
      ])
      await db.query(
        `delete from promo_assets a where a.id = any($1::uuid[])
            and not exists (select 1 from raffle_promo_versions v
                             where a.id in (v.main_asset_id, v.daily_asset_id, v.weekly_asset_id))`,
        [assets.map((row) => row.id).filter((id): id is string => id !== null)],
      )
      await db.query(
        `delete from notifications where (data ->> 'raffle_id')::uuid = any($1::uuid[])`,
        [raffles],
      )
      await db.query(
        `delete from audit_logs where entity_type = 'raffle_prize'
           and (coalesce(new_values, old_values) ->> 'raffle_id')::uuid = any($1::uuid[])`,
        [raffles],
      )
      await db.query(
        `delete from raffle_prize_reward_options where version_id in (
           select id from raffle_prize_versions where raffle_id = any($1::uuid[]))`,
        [raffles],
      )
      await db.query(
        `delete from raffle_prize_schedule_rules where version_id in (
           select id from raffle_prize_versions where raffle_id = any($1::uuid[]))`,
        [raffles],
      )
      await db.query(`delete from raffle_prizes where raffle_id = any($1::uuid[])`, [raffles])
      await db.query(`delete from raffle_prize_versions where raffle_id = any($1::uuid[])`, [
        raffles,
      ])
      await db.query(`delete from tickets where raffle_id = any($1::uuid[])`, [raffles])
      await db.query(`delete from clients where name like $1`, [`%${PROMO_MARK}`])
      await db.query(`delete from seller_commissions where raffle_id = any($1::uuid[])`, [raffles])
      await db.query(`delete from audit_logs where entity_id = any($1::uuid[])`, [raffles])
      await db.query(`delete from raffles where id = any($1::uuid[])`, [raffles])
      await db.query('commit')
    } catch (error) {
      await db.query('rollback')
      throw error
    }
  })
}

/** Lo que el afiche no puede tocar: boletas, pagos, apartados y reservas. */
export async function businessFingerprint(): Promise<string> {
  return withDb(async (db) => {
    const { rows } = await db.query<{ huella: string }>(`
      select md5(concat_ws('|',
        (select coalesce(string_agg(md5(t::text), ',' order by t.id), '') from tickets t),
        (select coalesce(string_agg(md5(p::text), ',' order by p.id), '') from payments p),
        (select coalesce(string_agg(md5(a::text), ',' order by a.id), '') from payment_allocations a),
        (select coalesce(string_agg(md5(h::text), ',' order by h.id), '') from ticket_holds h),
        (select coalesce(string_agg(md5(b::text), ',' order by b.id), '') from buyer_purchases b)
      )) as huella`)
    return rows[0]!.huella
  })
}

/** Una ilustración de prueba: un PNG con fondo transparente, hecho aquí, sin archivos externos. */
export async function testIllustration(): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420">
    <rect x="60" y="150" width="520" height="170" rx="60" fill="#e8e8f0"/>
    <circle cx="170" cy="330" r="60" fill="#222"/><circle cx="470" cy="330" r="60" fill="#222"/>
    <rect x="160" y="80" width="300" height="110" rx="40" fill="#cfd2e6"/>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

/** Ancho y alto de un PNG, leídos de su cabecera. */
export function pngSize(buffer: Buffer): { width: number; height: number; isPng: boolean } {
  const isPng = buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  return { isPng, width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}
