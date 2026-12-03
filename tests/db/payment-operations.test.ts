/**
 * V2-P-17 (0098, D-286): el abono manual se registra UNA vez por identificador de
 * operación, y un abono igual en los últimos 10 minutos pide confirmación.
 *
 * Los doce escenarios del encargo «P03 Final Closure», §5. Cada prueba usa boletas
 * NUEVAS para que el aviso de 10 minutos de una no toque a otra.
 */
import { Client as PgClient } from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  DB_URL,
  insertTicket,
  loadSeedContext,
  randomNumbers,
  signInAs,
  USERS,
  type Client,
} from './helpers'

let ctx: Awaited<ReturnType<typeof loadSeedContext>>
let seller1: Client
let seller2: Client
let db: PgClient
let clienteVendedor2: string
let fallos = 0

type Abono = {
  key?: string
  client?: string
  total: number
  allocations: { ticket_id: string; amount: number }[]
  notes?: string
  confirm?: boolean
}

function registrar(seller: Client, a: Abono) {
  return seller.rpc('register_payment', {
    p_operation_id: a.key ?? crypto.randomUUID(),
    p_client_id: a.client ?? ctx.clients.ana.id,
    p_total_amount: a.total,
    p_allocations: a.allocations,
    p_payment_date: '2026-12-01',
    p_payment_method: 'cash',
    p_notes: a.notes,
    p_confirm_new: a.confirm ?? false,
  })
}

async function boletaAsignada(seller: Client, sellerId: string, clientId: string) {
  const { daily, weekly } = randomNumbers()
  const created = await insertTicket(ctx.svc, {
    organization_id: ctx.demoOrg.id,
    raffle_id: ctx.demoRaffle.id,
    seller_id: sellerId,
    created_by: ctx.ids.owner,
    daily_number: daily,
    weekly_number: weekly,
  })
  if (created.error) throw new Error(created.error.message)
  const { error } = await seller.rpc('assign_ticket', {
    p_ticket_id: created.data!.id,
    p_client_id: clientId,
  })
  if (error) throw new Error(error.message)
  return created.data!.id
}

async function pagosDe(ticketId: string) {
  const { rows } = await db.query<{ n: string; abonado: string }>(
    `select count(distinct a.payment_id) n,
            coalesce((select paid_amount from tickets where id = $1), 0) abonado
       from payment_allocations a where a.ticket_id = $1`,
    [ticketId],
  )
  return { pagos: Number(rows[0]!.n), abonado: Number(rows[0]!.abonado) }
}

async function operaciones(key: string) {
  const { rows } = await db.query<{ n: string }>(
    'select count(*) n from payment_operations where operation_id = $1',
    [key],
  )
  return Number(rows[0]!.n)
}

/** Un disparador que hace fallar una escritura, como fallaría de verdad. */
async function conFallo(
  tabla: string,
  error: string,
  accion: () => Promise<unknown>,
  errcode = 'P0001',
) {
  fallos += 1
  const nombre = `pi_falla_${process.pid}_${fallos}`
  await db.query(`create or replace function public.${nombre}() returns trigger language plpgsql as $f$
    begin raise exception '${error}' using errcode = '${errcode}'; end $f$`)
  try {
    await db.query(
      `create trigger ${nombre} before insert on ${tabla} for each row execute function public.${nombre}()`,
    )
    await accion()
  } finally {
    await db.query(`drop trigger if exists ${nombre} on ${tabla}`)
    await db.query(`drop function if exists public.${nombre}()`)
  }
}

beforeAll(async () => {
  ctx = await loadSeedContext()
  seller1 = await signInAs(USERS.seller1)
  seller2 = await signInAs(USERS.seller2)
  db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  const { data, error } = await ctx.svc
    .from('clients')
    .select('id')
    .eq('seller_id', ctx.ids.seller2)
    .is('archived_at', null)
    .limit(1)
    .single()
  if (error) throw error
  clienteVendedor2 = data.id
})

afterAll(async () => {
  await db.end()
})

describe('V2-P-17: el abono manual, una vez por operación (0098)', () => {
  it('PI-01 doble toque: el mismo identificador dos veces registra UN abono y devuelve el mismo', async () => {
    const t = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const key = crypto.randomUUID()
    const abono = { key, total: 10_000, allocations: [{ ticket_id: t, amount: 10_000 }] }
    const a = await registrar(seller1, abono)
    const b = await registrar(seller1, abono)
    expect(a.error).toBeNull()
    expect(b.error).toBeNull()
    expect(b.data).toBe(a.data)
    expect(await pagosDe(t)).toEqual({ pagos: 1, abonado: 10_000 })
    expect(await operaciones(key)).toBe(1)
  })

  it('PI-02 dos solicitudes A LA VEZ con el mismo identificador: un abono, la misma respuesta', async () => {
    const t = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const key = crypto.randomUUID()
    const abono = { key, total: 15_000, allocations: [{ ticket_id: t, amount: 15_000 }] }
    const [a, b] = await Promise.all([registrar(seller1, abono), registrar(seller1, abono)])
    expect(a.error).toBeNull()
    expect(b.error).toBeNull()
    expect(a.data).toBe(b.data)
    expect(await pagosDe(t)).toEqual({ pagos: 1, abonado: 15_000 })
  })

  it('PI-03 se corta ANTES de guardar (tiempo de espera): nada queda, y el reintento lo registra una vez', async () => {
    const t = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const key = crypto.randomUUID()
    const abono = { key, total: 20_000, allocations: [{ ticket_id: t, amount: 20_000 }] }
    await conFallo(
      'payments',
      'canceling statement due to statement timeout',
      async () => {
        const { error } = await registrar(seller1, abono)
        expect(error?.code).toBe('57014')
      },
      '57014',
    )
    expect(await pagosDe(t)).toEqual({ pagos: 0, abonado: 0 })
    expect(await operaciones(key)).toBe(0)
    const retry = await registrar(seller1, abono)
    expect(retry.error).toBeNull()
    expect(await pagosDe(t)).toEqual({ pagos: 1, abonado: 20_000 })
  })

  it('PI-04 la respuesta se pierde DESPUÉS de guardar: el reintento devuelve el abono original sin repetirlo', async () => {
    const t = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const key = crypto.randomUUID()
    const abono = { key, total: 25_000, allocations: [{ ticket_id: t, amount: 25_000 }] }
    const original = await registrar(seller1, abono) // la pantalla nunca ve esta respuesta
    const retry = await registrar(seller1, abono)
    expect(retry.error).toBeNull()
    expect(retry.data).toBe(original.data)
    expect(await pagosDe(t)).toEqual({ pagos: 1, abonado: 25_000 })
  })

  it('PI-05 se cierra y se vuelve a abrir la pantalla: con el identificador guardado, el original, aunque pasen horas; sin él, la pregunta', async () => {
    const t = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const key = crypto.randomUUID()
    const abono = { key, total: 30_000, allocations: [{ ticket_id: t, amount: 30_000 }] }
    const original = await registrar(seller1, abono)
    // Sin el identificador (otro navegador, la memoria borrada): pregunta.
    const sinClave = await registrar(seller1, { ...abono, key: undefined })
    expect(sinClave.error?.code).toBe('RFDUP')
    expect(sinClave.error?.details).toBe(original.data)
    // Pasan dos horas: el identificador no caduca.
    await db.query(`update payments set created_at = now() - interval '2 hours' where id = $1`, [
      original.data,
    ])
    const tarde = await registrar(seller1, abono)
    expect(tarde.data).toBe(original.data)
    expect(await pagosDe(t)).toEqual({ pagos: 1, abonado: 30_000 })
  })

  it('PI-06 el mismo identificador con OTROS datos se rechaza y no registra nada', async () => {
    const t = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const key = crypto.randomUUID()
    await registrar(seller1, {
      key,
      total: 10_000,
      allocations: [{ ticket_id: t, amount: 10_000 }],
    })
    for (const otro of [
      { key, total: 12_000, allocations: [{ ticket_id: t, amount: 12_000 }] },
      { key, total: 10_000, allocations: [{ ticket_id: t, amount: 10_000 }], notes: 'otra nota' },
    ]) {
      const { error } = await registrar(seller1, otro)
      expect(error?.message).toBe(
        'Este abono ya se había enviado con otros datos. Vuelve a abrir el abono para registrarlo.',
      )
    }
    expect(await pagosDe(t)).toEqual({ pagos: 1, abonado: 10_000 })
  })

  it('PI-08 desde otro teléfono, el mismo abono con otro identificador pregunta; confirmado, se registra', async () => {
    const t = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const abono = { total: 40_000, allocations: [{ ticket_id: t, amount: 40_000 }] }
    const primero = await registrar(seller1, abono)
    const segundo = await registrar(seller1, abono)
    expect(segundo.error?.code).toBe('RFDUP')
    expect(segundo.error?.message).toBe(
      'Hace unos minutos registraste un abono igual para este cliente. Confirma si es un abono nuevo.',
    )
    expect(segundo.error?.details).toBe(primero.data)
    expect(await pagosDe(t)).toEqual({ pagos: 1, abonado: 40_000 })
    const confirmado = await registrar(seller1, { ...abono, confirm: true })
    expect(confirmado.error).toBeNull()
    expect(await pagosDe(t)).toEqual({ pagos: 2, abonado: 80_000 })
  })

  it('PI-09 un segundo abono legítimo del mismo valor: el aviso solo con boletas en común y dentro de los 10 minutos', async () => {
    const t1 = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const t2 = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const p1 = await registrar(seller1, {
      total: 5_000,
      allocations: [{ ticket_id: t1, amount: 5_000 }],
    })
    expect(p1.error).toBeNull()
    // Otra boleta, mismo valor: no es el mismo abono.
    const otraBoleta = await registrar(seller1, {
      total: 5_000,
      allocations: [{ ticket_id: t2, amount: 5_000 }],
    })
    expect(otraBoleta.error).toBeNull()
    // Otro valor en la misma boleta: tampoco.
    const otroValor = await registrar(seller1, {
      total: 6_000,
      allocations: [{ ticket_id: t1, amount: 6_000 }],
    })
    expect(otroValor.error).toBeNull()
    // Pasados los 10 minutos, el mismo abono ya no pregunta.
    await db.query(
      `update payments set created_at = now() - interval '11 minutes' where client_id = $1 and created_at > now() - interval '10 minutes'`,
      [ctx.clients.ana.id],
    )
    const despues = await registrar(seller1, {
      total: 5_000,
      allocations: [{ ticket_id: t1, amount: 5_000 }],
    })
    expect(despues.error).toBeNull()
    expect(await pagosDe(t1)).toEqual({ pagos: 3, abonado: 16_000 })
    // Un abono anulado tampoco cuenta.
    await db.query(
      'update payments set voided_at = now(), voided_by = $2, void_reason = $3 where id = $1',
      [despues.data, ctx.ids.owner, 'Prueba PI-09'],
    )
    const tras = await registrar(seller1, {
      total: 5_000,
      allocations: [{ ticket_id: t1, amount: 5_000 }],
    })
    expect(tras.error).toBeNull()
  })

  it('PI-10 otro vendedor no puede leer, reutilizar ni saltarse la operación', async () => {
    const t = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const key = crypto.randomUUID()
    const abono = { key, total: 9_000, allocations: [{ ticket_id: t, amount: 9_000 }] }
    const mio = await registrar(seller1, abono)
    // Con MI identificador y MI cliente: la respuesta de siempre ante un cliente ajeno.
    const ajeno = await registrar(seller2, abono)
    expect(ajeno.error?.message).toBe('El cliente no existe o no tienes acceso a el.')
    // Con mi identificador y SU cliente: su propio abono, sin tocar el mío.
    const t2 = await boletaAsignada(seller2, ctx.ids.seller2, clienteVendedor2)
    const suyo = await registrar(seller2, {
      key,
      client: clienteVendedor2,
      total: 9_000,
      allocations: [{ ticket_id: t2, amount: 9_000 }],
    })
    expect(suyo.error).toBeNull()
    // I-238 (P04): es el único abono de vendedor2 en este archivo y se quedaba en la
    // base; según el orden de los archivos, F6-04 de `reports-phase6` lo encontraba
    // («un vendedor SIN pagos obtiene ceros»). Anularlo no basta: los reportes cuentan
    // también los anulados. Se borra al terminar, pase lo que pase, como en
    // `audit-phase9` (A-03): asignaciones y pago en UNA transacción, con la conexión de
    // superusuario de la prueba (`DELETE` está revocado para la aplicación, 0010); la
    // operación se va en cascada.
    try {
      expect(suyo.data).not.toBe(mio.data)
      expect(await operaciones(key)).toBe(2)
      // Nadie lee la tabla ni llama a la función de antes.
      const lectura = await seller1.from('payment_operations' as never).select('*')
      expect(lectura.error?.code).toBe('42501')
      const directa = await seller1.rpc(
        'create_payment' as never,
        {
          p_client_id: ctx.clients.ana.id,
          p_total_amount: 1_000,
          p_allocations: [{ ticket_id: t, amount: 1_000 }],
        } as never,
      )
      expect(directa.error?.code).toBe('42501')
      expect(await pagosDe(t)).toEqual({ pagos: 1, abonado: 9_000 })
    } finally {
      await db.query('begin')
      try {
        await db.query('delete from payment_allocations where payment_id = $1', [suyo.data])
        await db.query('delete from payments where id = $1', [suyo.data])
        await db.query('commit')
      } catch (error) {
        await db.query('rollback')
        throw error
      }
    }
  })

  it('PI-11 un fallo dentro de create_payment no deja ni abono ni operación; el identificador sigue libre', async () => {
    const t = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const key = crypto.randomUUID()
    const { data: precio } = await ctx.svc.from('tickets').select('sale_price').eq('id', t).single()
    const sobrepago = Number(precio!.sale_price) + 1
    const fallido = await registrar(seller1, {
      key,
      total: sobrepago,
      allocations: [{ ticket_id: t, amount: sobrepago }],
    })
    expect(fallido.error?.message).toMatch(/supera su saldo pendiente/)
    expect(await operaciones(key)).toBe(0)
    expect(await pagosDe(t)).toEqual({ pagos: 0, abonado: 0 })
    const corregido = await registrar(seller1, {
      key,
      total: 1_000,
      allocations: [{ ticket_id: t, amount: 1_000 }],
    })
    expect(corregido.error).toBeNull()
    expect(await pagosDe(t)).toEqual({ pagos: 1, abonado: 1_000 })
  })

  it('PI-12 un fallo al guardar la operación deshace también el abono', async () => {
    const t = await boletaAsignada(seller1, ctx.ids.seller1, ctx.clients.ana.id)
    const key = crypto.randomUUID()
    const abono = { key, total: 7_000, allocations: [{ ticket_id: t, amount: 7_000 }] }
    await conFallo('payment_operations', 'fallo provocado (PI-12)', async () => {
      const { error } = await registrar(seller1, abono)
      expect(error?.message).toBe('fallo provocado (PI-12)')
    })
    expect(await pagosDe(t)).toEqual({ pagos: 0, abonado: 0 })
    expect(await operaciones(key)).toBe(0)
    const { rows } = await db.query<{ n: string }>(
      "select count(*) n from audit_logs where action = 'payment.create' and created_at > now() - interval '1 minute' and new_values ->> 'ticket_id' = $1",
      [t],
    )
    expect(Number(rows[0]!.n)).toBe(0)
    const retry = await registrar(seller1, abono)
    expect(retry.error).toBeNull()
    expect(await pagosDe(t)).toEqual({ pagos: 1, abonado: 7_000 })
  })
})
