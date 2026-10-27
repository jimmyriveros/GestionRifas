import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { Client as PgClient } from 'pg'
import WebSocket from 'ws'

import type { Database } from '../../src/types/database.types'

/**
 * PREPARACION de datos para las pruebas end-to-end, con la service role.
 *
 * Se usa unicamente para dejar la base en el estado de partida que la prueba
 * necesita (por ejemplo, una boleta pendiente de aprobacion, que hoy solo puede
 * crear el portal del vendedor, que llega en la Fase 4).
 *
 * El ACTO que se prueba siempre ocurre por la interfaz, con la sesion real del
 * usuario: si se usara la service role para eso, la prueba pasaria aunque no
 * existiera ninguna politica de seguridad (docs/TESTING.md, D-043).
 */

export const LOCAL_URL = 'http://127.0.0.1:54321'
export const LOCAL_SERVICE_ROLE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

export const DB_URL = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'

export const LOCAL_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

export function serviceClient(): SupabaseClient<Database> {
  return createClient<Database>(LOCAL_URL, LOCAL_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    realtime: { transport: WebSocket as any },
  })
}

/**
 * Cliente con la SESION REAL de una persona, para preparar escenarios que solo
 * existen pasando por una regla de negocio.
 *
 * Lo necesita el cobro de boletas: `create_payment` empieza por `require_auth()`
 * y el cuadre pago/asignaciones es un constraint diferido, asi que no se puede
 * imitar con inserciones sueltas de service role. Sigue siendo PREPARACION —lo
 * que la prueba comprueba ocurre por la interfaz—, pero por el camino real.
 */
export async function signedInClient(
  email: string,
  password = 'DesarrolloLocal2026',
): Promise<SupabaseClient<Database>> {
  const client = createClient<Database>(LOCAL_URL, LOCAL_ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    realtime: { transport: WebSocket as any },
  })
  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw new Error(`No se pudo iniciar sesion como ${email}: ${error.message}`)
  return client
}

/**
 * Borra TODO lo que cuelga de unos vendedores, en UNA transaccion.
 *
 * No se puede hacer con PostgREST, y el motivo es de diseño del esquema, no una
 * limitacion del cliente:
 *
 *   * Borrar las asignaciones de un pago SIN borrar el pago deja la suma en
 *     cero y el cuadre diferido `check_payment_balance` lo rechaza al COMMIT.
 *   * Borrar el pago primero choca con `alloc_payment_client_fk`, que es
 *     RESTRICT: sus asignaciones todavia lo referencian.
 *
 * Como cada peticion de PostgREST es una transaccion propia, las dos cosas
 * tienen que ocurrir juntas. Por eso aqui va una conexion directa.
 *
 * Se descubrio porque la limpieza fallaba EN SILENCIO: las cuentas de prueba se
 * acumulaban, el panel del Dueño crecia y acababa tumbando la prueba del
 * recorrido guiado, que mide donde cae el globo.
 */
export async function purgeSellers(ids: string[]): Promise<void> {
  if (ids.length === 0) return

  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    await db.query('begin')
    // Las membresias, identificadas ANTES de borrarlas: su bitacora se borra al
    // final (D-234).
    const { rows: membresias } = await db.query<{ id: string }>(
      'select id from memberships where profile_id = any($1)',
      [ids],
    )
    // Pagos y sus asignaciones, juntos: es la unica forma de que cuadre.
    await db.query(
      `delete from payment_allocations pa using payments p
        where pa.payment_id = p.id and p.seller_id = any($1)`,
      [ids],
    )
    await db.query('delete from payments where seller_id = any($1)', [ids])

    await db.query(
      `delete from payment_allocations
        where ticket_id in (select id from tickets where seller_id = any($1))`,
      [ids],
    )
    await db.query(
      `delete from notifications
        where entity_id in (select id from tickets where seller_id = any($1))
           or entity_id in (select id from memberships where profile_id = any($1))
           or recipient_profile_id = any($1)`,
      [ids],
    )
    // Sus apartados del inventario comun (D-257): apuntan a la membresia con
    // RESTRICT, y la boleta apartada no es suya —no tiene vendedor—, asi que el
    // borrado de abajo no los alcanza.
    await db.query('delete from ticket_holds where seller_id = any($1)', [ids])
    await db.query('delete from tickets where seller_id = any($1)', [ids])
    await db.query('delete from clients where seller_id = any($1)', [ids])
    await db.query('delete from commission_ledger where seller_id = any($1)', [ids])
    await db.query('delete from seller_commissions where seller_id = any($1)', [ids])

    // Lo que estas personas HICIERON queda en la bitacora y en los avisos con su
    // perfil como actor, y esas FK son RESTRICT: sin esto, borrar la cuenta de
    // Auth falla. Desde D-198 ocurre en cuanto un vendedor de prueba cobra por su
    // cuenta, que es la unica forma de cobrar (antes el abono lo registraba el Dueño).
    await db.query('delete from notifications where actor_profile_id = any($1)', [ids])
    await db.query('delete from audit_logs where actor_profile_id = any($1)', [ids])

    // Integrantes antes que sus jefes: la FK del vendedor padre es RESTRICT.
    await db.query(
      'delete from memberships where profile_id = any($1) and parent_seller_id is not null',
      [ids],
    )
    await db.query('delete from memberships where profile_id = any($1)', [ids])

    // Y la bitacora de esas membresias (D-234), como la de `purgeTestData`
    // (D-233). Dar de alta a un vendedor de prueba y borrarlo deja dos filas SIN
    // actor —`membership.create` y `membership.delete`, esta ultima escrita por
    // el disparador en esta misma transaccion—, asi que la limpieza por actor de
    // arriba no las alcanza: cada pasada de una suite con vendedores propios
    // dejaba dos. Tambien las que hablan de la PERSONA —su acuerdo de ganancia
    // (D-237) se anota con el perfil como entidad y el personal como actor—.
    await db.query('delete from audit_logs where entity_id = any($1) or entity_id = any($2)', [
      membresias.map((fila) => fila.id),
      ids,
    ])
    // Sus listas de tramos personalizadas (D-237). Se irian solas al borrar el
    // perfil, pero borrarlas aqui deja la base limpia aunque la cuenta de Auth
    // no llegue a borrarse.
    await db.query(
      `delete from commission_tier_lists where kind = 'custom' and owner_profile_id = any($1)`,
      [ids],
    )
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
}

/**
 * Borra lo que crea una suite: sus clientes, sus boletas y —si las hubo— sus
 * programaciones de lotería.
 *
 * Hermana de `purgeSellers`, y por la misma razón: **una prueba que crea
 * clientes tiene que borrarlos** (I-035). El listado de «Mis clientes» del
 * vendedor enseña los 25 primeros por nombre sin buscar nada, así que una suite
 * que deja catorce clientes empuja fuera de la primera página al que otra
 * prueba estaba mirando, y esa otra prueba falla apuntando al sitio equivocado.
 * Pasó al añadir `cambiar-cliente.spec.ts`: `seller-clients` dejó de encontrar
 * su «Cliente archivable».
 *
 * Va por `pg` y en UNA transacción por lo de siempre: `payments_balanced` es un
 * constraint trigger diferido y PostgREST manda cada `delete` en su propia
 * transacción, así que borrar las asignaciones sueltas revienta —y el cliente
 * de Supabase **devuelve** el error en vez de lanzarlo, de modo que la limpieza
 * fallaría en silencio (I-059).
 *
 * **Y su bitácora** (D-233), como `purgeTestRaffles`: crear un cliente o una
 * boleta deja una fila en `audit_logs`, y sin esto cada pasada dejaba tres por
 * suite. Solo las filas de lo que esta limpieza borra, identificadas ANTES de
 * borrar, y al final, porque borrar también deja la suya.
 */
export async function purgeTestData(options: {
  clientIds?: string[]
  /** Boletas que no cuelgan de ninguno de esos clientes (una sin vender). */
  ticketIds?: string[]
  lotteryScheduleIds?: string[]
}): Promise<void> {
  const clientIds = options.clientIds ?? []
  const ticketIds = options.ticketIds ?? []
  const scheduleIds = options.lotteryScheduleIds ?? []
  if (clientIds.length === 0 && ticketIds.length === 0 && scheduleIds.length === 0) return

  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  // Todas las boletas afectadas: las que se pasaron y las de esos clientes.
  const tickets = `(select id from tickets where id = any($2) or client_id = any($1))`
  const args = [clientIds, ticketIds]
  try {
    await db.query('begin')
    const { rows: borrados } = await db.query<{ id: string }>(
      `select id from tickets where id = any($2) or client_id = any($1)
       union all
       select id from payments where client_id = any($1)`,
      args,
    )
    await db.query(
      `delete from payment_allocations pa using payments p
        where pa.payment_id = p.id and p.client_id = any($1)`,
      [clientIds],
    )
    await db.query('delete from payments where client_id = any($1)', [clientIds])
    await db.query(`delete from payment_allocations where ticket_id in ${tickets}`, args)

    // La fotografía de un sorteo es inmutable a propósito (BR-L11): el
    // disparador se apaga SOLO dentro de esta transacción de limpieza.
    await db.query(
      'alter table lottery_ticket_matches disable trigger lottery_ticket_matches_immutable',
    )
    await db.query(`delete from lottery_ticket_matches where ticket_id in ${tickets}`, args)
    await db.query(
      'alter table lottery_ticket_matches enable trigger lottery_ticket_matches_immutable',
    )

    await db.query(`delete from notifications where entity_id in ${tickets}`, args)
    await db.query(`delete from tickets where id in ${tickets}`, args)
    await db.query('delete from clients where id = any($1)', [clientIds])
    await db.query('delete from lottery_results where schedule_id = any($1)', [scheduleIds])
    await db.query('delete from lottery_draw_schedules where id = any($1)', [scheduleIds])
    await db.query('delete from audit_logs where entity_id = any($1)', [
      [...clientIds, ...scheduleIds, ...borrados.map((row) => row.id)],
    ])
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
}

/**
 * Muchos abonos de UNA boleta, en una sola transaccion (I-156).
 *
 * `createPaymentWithAllocation` abre una conexion por abono; para cruzar el
 * tope de 100 del historial hacen falta mas de cien, y ahi eso pesa. Cada abono
 * lleva su importe y su fecha; todos comparten `created_at`, y eso es a
 * proposito: obliga al historial a desempatar por `payment_id`.
 */
export async function createPaymentsInBulk(
  refs: SeedRefs,
  options: { clientId: string; ticketId: string; amounts: number[]; dates: string[] },
): Promise<void> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    await db.query('begin')
    await db.query(
      `with datos as (
         select * from unnest($5::bigint[], $6::date[]) as d(amount, payment_date)
       ), creados as (
         insert into payments (organization_id, seller_id, client_id, total_amount,
                               payment_date, payment_method, created_by)
         select $1, $2, $3, d.amount, d.payment_date, 'cash', $2 from datos d
         returning id, total_amount
       )
       insert into payment_allocations (organization_id, client_id, payment_id, ticket_id, amount)
       select $1, $3, c.id, $4, c.total_amount from creados c`,
      [
        refs.organizationId,
        refs.sellerId,
        options.clientId,
        options.ticketId,
        options.amounts,
        options.dates,
      ],
    )
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
}

/**
 * Borra RIFAS CREADAS POR UNA PRUEBA, con todo lo que cuelga de ellas.
 *
 * POR QUE HACE FALTA. `svc.from('raffles').delete()` NO bastaba, y fallaba en
 * silencio porque nadie miraba su `error`: el disparador `tickets_sync_commission`
 * crea una fila de `seller_commissions` al insertar sus boletas, y esa fila la
 * referencia (`seller_commissions_raffle_org_fk`, `on delete restrict`). La rifa
 * se quedaba, vacia, en cada pasada (medido el 2026-09-23 en `orden-movil` y
 * `orden-personal-movil`). Con pagos pasa lo mismo con `commission_ledger`.
 *
 * SOLO LO SUYO. Todo se elige por el id de ESAS rifas, de sus boletas, de los
 * pagos asignados a esas boletas y de los clientes que se pasan —que la prueba
 * creo—. Ni un `like` por nombre ni un barrido general: no es la limpieza de
 * I-151.
 *
 * El ORDEN importa: las boletas se borran antes que sus comisiones, porque su
 * disparador las recalcula; y la bitacora al final, porque borrar tambien deja
 * su propia fila. Todo en UNA transaccion, y un fallo se LANZA.
 */
export async function purgeTestRaffles(options: {
  raffleIds: string[]
  clientIds?: string[]
}): Promise<void> {
  const raffleIds = options.raffleIds.filter(Boolean)
  const clientIds = (options.clientIds ?? []).filter(Boolean)
  if (raffleIds.length === 0 && clientIds.length === 0) return

  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    await db.query('begin')
    const { rows: tickets } = await db.query<{ id: string }>(
      'select id from tickets where raffle_id = any($1)',
      [raffleIds],
    )
    const ticketIds = tickets.map((row) => row.id)
    const { rows: payments } = await db.query<{ id: string }>(
      `select distinct payment_id as id from payment_allocations where ticket_id = any($1)
       union
       select id from payments where client_id = any($2)`,
      [ticketIds, clientIds],
    )
    const paymentIds = payments.map((row) => row.id)
    // Las generaciones por rangos de esas rifas (D-257): sus boletas las
    // referencian y ellas a la rifa, las dos con RESTRICT.
    const { rows: runs } = await db.query<{ id: string }>(
      'select id from ticket_generation_runs where raffle_id = any($1)',
      [raffleIds],
    )
    const runIds = runs.map((row) => row.id)
    const entityIds = [...raffleIds, ...ticketIds, ...clientIds, ...paymentIds, ...runIds]

    await db.query('delete from payment_allocations where payment_id = any($1)', [paymentIds])
    await db.query('delete from payments where id = any($1)', [paymentIds])
    await db.query('delete from notifications where entity_id = any($1)', [entityIds])
    // Una boleta con un apartado vigente no se deja borrar (`tickets_guard_hold`).
    await db.query('delete from ticket_holds where raffle_id = any($1)', [raffleIds])
    await db.query('delete from tickets where id = any($1)', [ticketIds])
    await db.query('delete from ticket_generation_runs where id = any($1)', [runIds])
    await db.query('delete from raffle_hold_settings where raffle_id = any($1)', [raffleIds])
    await db.query('delete from commission_ledger where raffle_id = any($1)', [raffleIds])
    await db.query('delete from seller_commissions where raffle_id = any($1)', [raffleIds])
    await db.query('delete from clients where id = any($1)', [clientIds])
    const borradas = await db.query('delete from raffles where id = any($1)', [raffleIds])
    if (borradas.rowCount !== raffleIds.length) {
      throw new Error(
        `purgeTestRaffles: se pidieron ${raffleIds.length} rifas y se borraron ${borradas.rowCount}`,
      )
    }
    await db.query('delete from audit_logs where entity_id = any($1)', [entityIds])
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
}

/**
 * Borra lo que crea una prueba del inventario comun (D-257): las boletas de sus
 * generaciones —con sus apartados, sus ventas y sus abonos—, las generaciones,
 * los clientes que se pasan y, si la prueba cambio los apartados de una rifa,
 * esa configuracion, que vuelve a los valores de siempre.
 *
 * POR QUE NO BASTA `purgeTestData`: una boleta con un apartado vigente no se
 * deja borrar (`tickets_guard_hold`), y las boletas generadas apuntan a su
 * generacion con RESTRICT (`tickets_generation_run_fk`). Asi que va en este
 * orden: apartados, ventas, boletas, generaciones y, al final, la bitacora.
 *
 * SOLO LO SUYO. Las generaciones se eligen por id, las boletas por su
 * generacion y la bitacora por esos ids. Los lotes y la configuracion se anotan
 * sin entidad o con la de la rifa del seed, asi que esas filas se eligen por su
 * accion, por las boletas que nombran o la rifa que cambiaron, y por ser de
 * despues de `since`. Ni un barrido por nombre (I-151). En UNA transaccion, y
 * un fallo se LANZA.
 */
export async function purgeCommonInventory(options: {
  runIds: string[]
  clientIds?: string[]
  /** Rifas cuyos apartados cambio la prueba. */
  holdSettingsRaffleIds?: string[]
  /** Cuando empezo la prueba: lo de la bitacora sin entidad propia es posterior. */
  since: string
}): Promise<void> {
  const runIds = options.runIds.filter(Boolean)
  const clientIds = (options.clientIds ?? []).filter(Boolean)
  const settingsRaffleIds = (options.holdSettingsRaffleIds ?? []).filter(Boolean)
  if (runIds.length === 0 && clientIds.length === 0 && settingsRaffleIds.length === 0) return

  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    await db.query('begin')
    const { rows: tickets } = await db.query<{ id: string }>(
      'select id from tickets where generation_run_id = any($1) or client_id = any($2)',
      [runIds, clientIds],
    )
    const ticketIds = tickets.map((row) => row.id)
    const { rows: payments } = await db.query<{ id: string }>(
      `select distinct payment_id as id from payment_allocations where ticket_id = any($1)
       union
       select id from payments where client_id = any($2)`,
      [ticketIds, clientIds],
    )
    const paymentIds = payments.map((row) => row.id)
    const { rows: holds } = await db.query<{ id: string }>(
      'select id from ticket_holds where ticket_id = any($1)',
      [ticketIds],
    )
    const entityIds = [
      ...ticketIds,
      ...clientIds,
      ...paymentIds,
      ...runIds,
      ...holds.map((row) => row.id),
    ]

    await db.query('delete from payment_allocations where payment_id = any($1)', [paymentIds])
    await db.query('delete from payments where id = any($1)', [paymentIds])
    // La fotografia de un sorteo es inmutable (BR-L11): el disparador se apaga
    // SOLO dentro de esta transaccion, como en `purgeTestData`.
    await db.query(
      'alter table lottery_ticket_matches disable trigger lottery_ticket_matches_immutable',
    )
    await db.query('delete from lottery_ticket_matches where ticket_id = any($1)', [ticketIds])
    await db.query(
      'alter table lottery_ticket_matches enable trigger lottery_ticket_matches_immutable',
    )
    await db.query('delete from notifications where entity_id = any($1)', [entityIds])
    await db.query('delete from ticket_holds where ticket_id = any($1)', [ticketIds])
    await db.query('delete from tickets where id = any($1)', [ticketIds])
    await db.query('delete from clients where id = any($1)', [clientIds])
    await db.query('delete from ticket_generation_runs where id = any($1)', [runIds])
    await db.query('delete from raffle_hold_settings where raffle_id = any($1)', [
      settingsRaffleIds,
    ])

    await db.query('delete from audit_logs where entity_id = any($1)', [entityIds])
    await db.query(
      `delete from audit_logs
        where action in ('ticket.inventory_assign', 'ticket.inventory_recover')
          and created_at >= $2
          and new_values -> 'ticket_ids' ?| $1::text[]`,
      [ticketIds, options.since],
    )
    await db.query(
      `delete from audit_logs
        where action = 'raffle.hold_settings' and entity_id = any($1) and created_at >= $2`,
      [settingsRaffleIds, options.since],
    )
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
}

/**
 * Las generaciones que dejo una prueba con estos rangos en esta rifa, tambien
 * las de un intento que fallo antes de poder apuntar su id.
 */
export async function generationRunIds(options: {
  raffleId: string
  dailyFrom: string
  dailyTo: string
  /** `null` en una rifa de un solo número, que no tiene segundo rango (D-261). */
  weeklyFrom: string | null
  weeklyTo: string | null
  since: string
}): Promise<string[]> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    const { rows } = await db.query<{ id: string }>(
      `select id from ticket_generation_runs
        where raffle_id = $1 and daily_from = $2 and daily_to = $3
          and weekly_from is not distinct from $4 and weekly_to is not distinct from $5
          and created_at >= $6`,
      [
        options.raffleId,
        options.dailyFrom,
        options.dailyTo,
        options.weeklyFrom,
        options.weeklyTo,
        options.since,
      ],
    )
    return rows.map((row) => row.id)
  } finally {
    await db.end()
  }
}

/**
 * Las versiones de la lista general que creo una prueba (D-237), con su
 * bitacora, para que la vigente vuelva a ser la que habia.
 *
 * SOLO LAS POSTERIORES a `afterVersion` y solo las que ningun acuerdo usa: una
 * version que ya recibio alguien es historia de su acuerdo y no se toca. En UNA
 * transaccion, y un fallo se LANZA, como el resto de las limpiezas.
 */
export async function purgeTemplateVersions(
  organizationId: string,
  afterVersion: number,
): Promise<void> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    await db.query('begin')
    const { rows } = await db.query<{ id: string }>(
      `select l.id from commission_tier_lists l
        where l.organization_id = $1
          and l.kind = 'template'
          and l.template_version > $2
          and not exists (
            select 1 from memberships m
             where m.direct_tier_list_id = l.id or m.team_tier_list_id = l.id
          )`,
      [organizationId, afterVersion],
    )
    const ids = rows.map((row) => row.id)
    await db.query('delete from audit_logs where entity_id = any($1)', [ids])
    await db.query('delete from commission_tier_lists where id = any($1)', [ids])
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
}

export type SeedRefs = {
  organizationId: string
  raffleId: string
  ownerId: string
  sellerId: string
  otherSellerId: string
}

export async function loadSeedRefs(): Promise<SeedRefs> {
  const svc = serviceClient()

  const { data: org } = await svc
    .from('organizations')
    .select('id')
    .eq('name', 'Rifas Demo')
    .single()
  const { data: raffle } = await svc
    .from('raffles')
    .select('id')
    .eq('name', 'Rifa Navidad 2026')
    .single()
  const { data: profiles } = await svc.from('profiles').select('id, email')

  const byEmail = (email: string) => profiles!.find((p) => p.email === email)!.id

  return {
    organizationId: org!.id,
    raffleId: raffle!.id,
    ownerId: byEmail('owner@demo.test'),
    sellerId: byEmail('vendedor1@demo.test'),
    otherSellerId: byEmail('vendedor2@demo.test'),
  }
}

/** Un recurso que pertenece a OTRO vendedor, para probar el aislamiento. */
export async function findOtherSellerResources(
  refs: SeedRefs,
): Promise<{ ticketId: string | null; clientId: string | null }> {
  const svc = serviceClient()

  const [{ data: tickets }, { data: clients }] = await Promise.all([
    svc.from('tickets').select('id').eq('seller_id', refs.otherSellerId).limit(1),
    svc.from('clients').select('id').eq('seller_id', refs.otherSellerId).limit(1),
  ])

  return { ticketId: tickets?.[0]?.id ?? null, clientId: clients?.[0]?.id ?? null }
}

/**
 * Crea un cliente y devuelve su id y nombre.
 *
 * Sin `sellerId` es del vendedor 1, que es lo que necesitan casi todas las
 * pruebas. Se le puede pasar otro para montar el escenario de una cartera
 * ajena: la correccion de cliente comprueba que esos NO se ofrecen (D-168).
 */
export async function createClientFor(
  refs: SeedRefs,
  name: string,
  sellerId = refs.sellerId,
  /**
   * Formato del telefono. Se puede pasar uno HISTORICO —con paréntesis, guiones
   * o indicativo— para comprobar que la mascara visual no lo reescribe (D-184).
   */
  phone = '3005550000',
): Promise<{ id: string; name: string; phone: string }> {
  const svc = serviceClient()
  const { data, error } = await svc
    .from('clients')
    .insert({
      organization_id: refs.organizationId,
      seller_id: sellerId,
      name,
      phone,
    })
    .select('id, name, phone')
    .single()

  if (error) throw error
  return data
}

/**
 * Boleta YA VENDIDA a un cliente, lista para recibir abonos.
 *
 * Se inserta directamente con la service role en vez de llamar a
 * `assign_ticket`: esa RPC necesita `auth.uid()`, que no existe con la clave de
 * servicio. Es PREPARACION del estado de partida; el acto que se prueba —el
 * registro del abono— pasa siempre por la interfaz (D-043).
 */
export async function createAssignedTicket(
  refs: SeedRefs,
  options: { dailyNumber: string; weeklyNumber: string; clientId: string; salePrice: number },
): Promise<{ id: string; internalCode: string }> {
  const svc = serviceClient()
  const { data, error } = await svc
    .from('tickets')
    .insert({
      organization_id: refs.organizationId,
      raffle_id: refs.raffleId,
      seller_id: refs.sellerId,
      client_id: options.clientId,
      daily_number: options.dailyNumber,
      weekly_number: options.weeklyNumber,
      inventory_status: 'assigned',
      sale_price: options.salePrice,
      sale_date: new Date().toISOString().slice(0, 10),
      assigned_at: new Date().toISOString(),
      created_by: refs.ownerId,
    })
    .select('id, internal_code')
    .single()

  if (error) throw error
  return { id: data.id, internalCode: data.internal_code }
}

/** Saldo pendiente actual de una boleta, leido de la vista de saldos. */
export async function ticketBalance(
  ticketId: string,
): Promise<{ paidAmount: number; pendingAmount: number; paymentStatus: string }> {
  const svc = serviceClient()
  const { data, error } = await svc
    .from('v_ticket_balances')
    .select('paid_amount, pending_amount, payment_status')
    .eq('ticket_id', ticketId)
    .single()

  if (error) throw error
  return {
    paidAmount: data.paid_amount ?? 0,
    pendingAmount: data.pending_amount ?? 0,
    paymentStatus: data.payment_status ?? 'unpaid',
  }
}

/**
 * Anula un pago ejecutando el cuerpo REAL de `void_payment` con la identidad de
 * una persona del personal.
 *
 * Desde D-198 ninguna sesion puede ejecutar esa funcion —queda sin `EXECUTE`
 * para `authenticated`— y la aplicacion no ofrece anular pagos. Para PREPARAR
 * un escenario con un pago anulado se abre una conexion directa y se fija
 * `request.jwt.claims` dentro de la transaccion, igual que `asProfile` en
 * `tests/db/helpers.ts`. No prueba ninguna politica: lo que se comprueba
 * despues ocurre por la interfaz.
 */
export async function voidPaymentAsStaff(
  profileId: string,
  paymentId: string,
  reason: string,
): Promise<void> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    await db.query('begin')
    await db.query(`select set_config('request.jwt.claims', $1, true)`, [
      JSON.stringify({ sub: profileId, role: 'authenticated' }),
    ])
    await db.query('select void_payment($1, $2)', [paymentId, reason])
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
}

/**
 * Lo vendido por TODA la organizacion —la suma de `sale_price` de sus boletas
 * asignadas, la misma cuenta de `v_raffle_summary`—, leido sin RLS.
 *
 * Desde D-198 ninguna pantalla del personal enseña esa cifra, asi que las
 * pruebas que comparan al vendedor con la organizacion la leen aqui.
 */
export async function organizationSoldTotal(organizationId: string): Promise<number> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    const { rows } = await db.query<{ total: string }>(
      `select coalesce(sum(sale_price), 0)::bigint as total
         from tickets
        where organization_id = $1 and inventory_status = 'assigned'`,
      [organizationId],
    )
    return Number(rows[0]!.total)
  } finally {
    await db.end()
  }
}

/** Precio vigente de la rifa del seed. */
export async function raffleTicketPrice(refs: SeedRefs): Promise<number> {
  const svc = serviceClient()
  const { data, error } = await svc
    .from('raffles')
    .select('ticket_price')
    .eq('id', refs.raffleId)
    .single()

  if (error) throw error
  return data.ticket_price
}

/** Crea una boleta en el estado indicado y devuelve su codigo interno. */
export async function createTicket(
  refs: SeedRefs,
  options: {
    dailyNumber: string
    weeklyNumber: string
    inventoryStatus: Database['public']['Enums']['ticket_inventory_status']
    /** Quien la aprobo y cuando (BR-I09). Sin esto queda sin fecha de aprobacion. */
    approval?: { by: string; at: string }
  },
): Promise<{ id: string; internalCode: string }> {
  const svc = serviceClient()
  const { data, error } = await svc
    .from('tickets')
    .insert({
      organization_id: refs.organizationId,
      raffle_id: refs.raffleId,
      seller_id: refs.sellerId,
      daily_number: options.dailyNumber,
      weekly_number: options.weeklyNumber,
      inventory_status: options.inventoryStatus,
      created_by: refs.sellerId,
      ...(options.approval
        ? { approved_by: options.approval.by, approved_at: options.approval.at }
        : {}),
    })
    .select('id, internal_code')
    .single()

  if (error) throw error
  return { id: data.id, internalCode: data.internal_code }
}

/**
 * Devuelve una membresia a su estado activo.
 *
 * Se usa para RESTITUIR el seed despues de una prueba que desactiva a alguien
 * (BR-A04). Va por la service role a proposito: si la restitucion dependiera de
 * la interfaz, un fallo o un timeout en mitad de la prueba dejaria al vendedor
 * inactivo y las DEMAS pruebas empezarian a fallar por un motivo que no tiene
 * nada que ver con ellas. Preparar y restituir estado es justo para lo que se
 * admite la service role (docs/TESTING.md §2.1).
 */
export async function setMembershipActive(email: string, isActive: boolean): Promise<void> {
  const svc = serviceClient()

  const { data: profile, error: profileError } = await svc
    .from('profiles')
    .select('id')
    .eq('email', email)
    .single()
  if (profileError) throw profileError

  const { error } = await svc
    .from('memberships')
    .update({ is_active: isActive })
    .eq('profile_id', profile.id)
  if (error) throw error
}

/**
 * Enciende o apaga la bandera `buyer_portal` de la base (D-263) y devuelve como
 * estaba, para dejarla igual al terminar.
 *
 * `npm run dev:local` pone el portal del servidor encendido y `seed:local`
 * enciende la bandera, asi que el catalogo publico sale con el carrito. Las
 * suites que prueban el catalogo de PRODUCCION —«Solicitar» por WhatsApp,
 * BR-K09— la apagan: el catalogo la lee en cada peticion (`catalogCartEnabled`).
 */
export async function setBuyerPortalFlag(enabled: boolean): Promise<boolean> {
  const svc = serviceClient()
  const { data, error: readError } = await svc
    .from('app_feature_flags')
    .select('enabled')
    .eq('key', 'buyer_portal')
    .maybeSingle()
  if (readError) throw readError
  const { error } = await svc.rpc('set_app_feature_flag', {
    p_key: 'buyer_portal',
    p_enabled: enabled,
  })
  if (error) throw error
  return data?.enabled === true
}

/**
 * Un pago con su reparto, en UNA transaccion.
 *
 * `payments_balance_check` NO es diferible: salta en el mismo `insert` del
 * pago, cuando todavia no hay ninguna asignacion, asi que los dos `insert`
 * sueltos de la service role fallan con «la suma de las asignaciones (0) debe
 * ser igual al total». Se abre una conexion directa y se hacen los dos dentro
 * de la misma transaccion, como `voidPaymentAsStaff`.
 *
 * Es PREPARACION del estado de partida; lo que se prueba despues ocurre por la
 * interfaz (D-043).
 */
export async function createPaymentWithAllocation(
  refs: SeedRefs,
  options: {
    clientId: string
    ticketId: string
    amount: number
    method: string
    paymentDate: string
    /**
     * El vendedor del cliente, si no es el vendedor 1. Una boleta que queda
     * PAGADA le apunta la ganancia a su vendedor (`commission_ledger`), y en
     * uno propio de la suite la borra `purgeSellers` con el resto (D-234).
     */
    sellerId?: string
  },
): Promise<string> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    await db.query('begin')
    const { rows } = await db.query(
      `insert into payments (organization_id, seller_id, client_id, total_amount,
                             payment_date, payment_method, created_by)
       values ($1, $2, $3, $4, $5, $6, $2) returning id`,
      [
        refs.organizationId,
        options.sellerId ?? refs.sellerId,
        options.clientId,
        options.amount,
        options.paymentDate,
        options.method,
      ],
    )
    const paymentId = rows[0].id as string
    await db.query(
      `insert into payment_allocations (organization_id, client_id, payment_id, ticket_id, amount)
       values ($1, $2, $3, $4, $5)`,
      [refs.organizationId, options.clientId, paymentId, options.ticketId, options.amount],
    )
    await db.query('commit')
    return paymentId
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
}
