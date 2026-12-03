/**
 * P04 — I-239: quien quedó sin acceso no sigue operando con una sesión
 * anterior (BR-A04, 0102, D-293).
 *
 * El caso exacto que persigue: el vendedor abrió la aplicación, el Dueño lo
 * suspendió (o desactivó su cuenta) y él sigue con la pantalla cargada y el
 * token vigente. Auth le deja llamar a la API; la base no le deja escribir.
 *
 * Cada escenario prepara sus boletas con la sesión del vendedor ANTES de
 * quitarle el acceso y vuelve a usar ESA MISMA sesión después. Las cifras
 * esperadas se escriben a mano. Un vendedor activo hace lo mismo y sí puede: la
 * guarda no le quita nada a quien conserva el acceso.
 *
 * También: `profiles` no deja cambiar por la API el estado, el correo ni la
 * fecha de activación de una cuenta (un perfil desactivado se reactivaba a sí
 * mismo), y nadie puede «actuar por» un vendedor fijando la variable del paso 1
 * del traspaso por su cuenta.
 */
import { randomUUID } from 'node:crypto'

import { Client as PgClient } from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { DB_URL, loadSeedContext, SEED_PASSWORD, signInAs, type Client } from './helpers'

let db: PgClient
let ctx: Awaited<ReturnType<typeof loadSeedContext>>

const STAMP = Date.now().toString(36)
const PRECIO = 120_000
const SIN_ACCESO = /Ya no tienes acceso como vendedor/

let org: string
let dueno: Client

const personas = new Map<string, { id: string; email: string }>()
const id = (clave: string) => personas.get(clave)!.id

async function persona(clave: string, nombre: string) {
  const email = `suspendido-${clave}@pruebas.test`.toLowerCase()
  // Por Auth y no por `profiles`: una pasada sin el arreglo deja cambiado el
  // correo del perfil (SA-05), y la siguiente no lo encontraría.
  const { rows: existente } = await db.query(`select id from auth.users where email = $1`, [email])
  let perfil: string | null = existente[0]?.id ?? null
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
    `update profiles set full_name = $2, email = $3, is_active = true,
            activated_at = coalesce(activated_at, now()) where id = $1`,
    [perfil, nombre, email],
  )
  personas.set(clave, { id: perfil, email })
  return perfil
}

async function alta(clave: string, nombre: string) {
  const perfil = await persona(clave, nombre)
  const { error } = await dueno.rpc('staff_create_seller_membership', {
    p_organization_id: org,
    p_profile_id: perfil,
    p_mode: 'fixed_per_ticket',
    p_fixed_amount: 20_000,
  })
  if (error) throw new Error(`Alta de ${nombre}: ${error.message}`)
  return perfil
}

async function cliente(clave: string, nombre: string) {
  const { rows } = await db.query(
    `insert into clients (organization_id, seller_id, name, phone)
     values ($1, $2, $3, '3009990000') returning id`,
    [org, id(clave), nombre],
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

let numero = 0
async function boletas(raffleId: string, clave: string, n: number): Promise<string[]> {
  const inicio = numero
  numero += n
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

type Escenario = {
  sesion: Client
  clienteA: string
  clienteB: string
  libre1: string
  libre2: string
  reasignar: string
  liberar: string
  precio: string
  abonada: string
  pago: string
}

/** Todo con la sesión del propio vendedor, mientras todavía tiene acceso. */
async function preparar(clave: string, nombre: string): Promise<Escenario> {
  await alta(clave, nombre)
  const sesion = await signInAs(personas.get(clave)!.email)
  const R = await rifa(`Sin acceso ${clave}`)
  const [libre1, libre2, reasignar, liberar, precio, abonada] = await boletas(R, clave, 6)
  const clienteA = await cliente(clave, `Cliente A de ${clave}`)
  const clienteB = await cliente(clave, `Cliente B de ${clave}`)

  const venta = await sesion.rpc('bulk_assign_tickets', {
    p_ticket_ids: [reasignar!, liberar!, precio!, abonada!],
    p_client_id: clienteA,
  })
  if (venta.error) throw new Error(`No se pudo vender: ${venta.error.message}`)

  const cobro = await sesion.rpc('register_payment', {
    p_operation_id: randomUUID(),
    p_confirm_new: true,
    p_client_id: clienteA,
    p_total_amount: 10_000,
    p_allocations: [{ ticket_id: abonada!, amount: 10_000 }],
  })
  if (cobro.error) throw new Error(`No se pudo cobrar: ${cobro.error.message}`)

  return {
    sesion,
    clienteA,
    clienteB,
    libre1: libre1!,
    libre2: libre2!,
    reasignar: reasignar!,
    liberar: liberar!,
    precio: precio!,
    abonada: abonada!,
    pago: cobro.data as unknown as string,
  }
}

/** Las cinco escrituras del vendedor sobre sus boletas que solo miraban el dueño de la fila. */
function escrituras(e: Escenario) {
  return {
    'vender una boleta (assign_ticket)': () =>
      e.sesion.rpc('assign_ticket', { p_ticket_id: e.libre1, p_client_id: e.clienteA }),
    'vender varias (bulk_assign_tickets)': () =>
      e.sesion.rpc('bulk_assign_tickets', { p_ticket_ids: [e.libre2], p_client_id: e.clienteA }),
    'cambiar el cliente (reassign_ticket_client)': () =>
      e.sesion.rpc('reassign_ticket_client', {
        p_ticket_id: e.reasignar,
        p_expected_client_id: e.clienteA,
        p_new_client_id: e.clienteB,
        p_reason: 'Se equivocó de cliente',
      }),
    'liberar la boleta (release_ticket_client)': () =>
      e.sesion.rpc('release_ticket_client', {
        p_ticket_id: e.liberar,
        p_expected_client_id: e.clienteA,
        p_reason: 'El cliente ya no la quiere',
      }),
    'cambiar el precio (update_ticket_sale_price)': () =>
      e.sesion.rpc('update_ticket_sale_price', {
        p_ticket_id: e.precio,
        p_sale_price: PRECIO - 5_000,
        p_expected_sale_price: PRECIO,
      }),
    'corregir un abono (update_payment_allocation)': () =>
      e.sesion.rpc('update_payment_allocation', {
        p_payment_id: e.pago,
        p_ticket_id: e.abonada,
        p_amount: 15_000,
        p_expected_amount: 10_000,
      }),
  }
}

/** Cada escritura con su respuesta: el mensaje de error, o «aceptada». */
async function intentar(e: Escenario) {
  const salida: Record<string, string> = {}
  for (const [nombre, escribir] of Object.entries(escrituras(e))) {
    const r = await escribir()
    salida[nombre] = r.error?.message ?? 'aceptada'
  }
  return salida
}

function rechazadas(e: Escenario) {
  return Object.fromEntries(
    Object.keys(escrituras(e)).map((nombre) => [nombre, expect.stringMatching(SIN_ACCESO)]),
  )
}

/** Lo que una escritura cambiaría: las seis boletas y el abono. */
async function foto(e: Escenario) {
  const { rows: tickets } = await db.query(
    `select id, inventory_status::text, client_id, sale_price::int, paid_amount::int, updated_at
       from tickets where id = any($1) order by id`,
    [[e.libre1, e.libre2, e.reasignar, e.liberar, e.precio, e.abonada]],
  )
  const { rows: abonos } = await db.query(
    `select ticket_id, amount::int from payment_allocations where payment_id = $1`,
    [e.pago],
  )
  const { rows: pagos } = await db.query(
    `select total_amount::int, voided_at from payments where id = $1`,
    [e.pago],
  )
  return { tickets, abonos, pagos }
}

beforeAll(async () => {
  ctx = await loadSeedContext()
  db = new PgClient({ connectionString: DB_URL })
  await db.connect()

  const { rows } = await db.query(`insert into organizations (name) values ($1) returning id`, [
    `Sin acceso pruebas ${STAMP}`,
  ])
  org = rows[0].id
  const duenoId = await persona('dueno', 'Dueño Sin Acceso')
  await db.query(
    `insert into memberships (organization_id, profile_id, role) values ($1, $2, 'owner')`,
    [org, duenoId],
  )
  dueno = await signInAs(personas.get('dueno')!.email)
}, 120_000)

afterAll(async () => {
  await db?.end()
})

describe('I-239 — un vendedor sin acceso no escribe con la sesión que ya tenía', () => {
  it('SA-01: suspendido por el Dueño, no vende, no cambia clientes ni precios y no corrige abonos', async () => {
    const e = await preparar('vera', 'Vera Suspendida')
    const antes = await foto(e)

    const { error } = await dueno.rpc('suspend_member', {
      p_organization_id: org,
      p_profile_id: id('vera'),
      p_reason: 'Se retira de la organización',
    })
    expect(error).toBeNull()

    expect(await intentar(e)).toEqual(rechazadas(e))
    // Nada cambió: ni las boletas, ni su versión, ni el abono.
    expect(await foto(e)).toEqual(antes)
  })

  it('SA-02: con la cuenta desactivada, tampoco', async () => {
    const e = await preparar('dario', 'Darío Desactivado')
    const antes = await foto(e)

    await db.query(`update profiles set is_active = false where id = $1`, [id('dario')])

    expect(await intentar(e)).toEqual(rechazadas(e))
    expect(await foto(e)).toEqual(antes)
  })

  it('SA-03: un vendedor con acceso hace lo mismo sin ningún cambio (control)', async () => {
    const e = await preparar('activa', 'Activa Control')
    for (const [nombre, escribir] of Object.entries(escrituras(e))) {
      const r = await escribir()
      expect(r.error, nombre).toBeNull()
    }
    const { rows } = await db.query(
      `select id, inventory_status::text as estado, client_id, sale_price::int as precio,
              paid_amount::int as abonado
         from tickets where id = any($1)`,
      [[e.libre1, e.libre2, e.reasignar, e.liberar, e.precio, e.abonada]],
    )
    const de = (ticket: string) => rows.find((r) => r.id === ticket)
    expect(de(e.libre1)).toMatchObject({ estado: 'assigned', client_id: e.clienteA })
    expect(de(e.libre2)).toMatchObject({ estado: 'assigned', client_id: e.clienteA })
    expect(de(e.reasignar)).toMatchObject({ client_id: e.clienteB })
    expect(de(e.liberar)).toMatchObject({ estado: 'available', client_id: null })
    expect(de(e.precio)).toMatchObject({ precio: PRECIO - 5_000 })
    expect(de(e.abonada)).toMatchObject({ abonado: 15_000 })
  })
})

describe('I-239 — sin acceso, su teléfono deja de recibir avisos', () => {
  it('SA-07: el despachador no entrega a un vendedor suspendido ni a una cuenta desactivada', async () => {
    // Vera (SA-01) quedó suspendida; Darío (SA-02), con la cuenta desactivada;
    // Activa conserva el acceso. Las tres son de esta organización y de ninguna
    // otra, así que su membresía de aquí es la que decide (P04, push).
    const { rows } = await db.query<{ vera: boolean; dario: boolean; activa: boolean }>(
      `select push_profile_can_receive($1) vera, push_profile_can_receive($2) dario,
              push_profile_can_receive($3) activa`,
      [id('vera'), id('dario'), id('activa')],
    )
    expect(rows[0]).toEqual({ vera: false, dario: false, activa: true })
  })
})

describe('I-239 — la cuenta no se reactiva ni se cambia por la puerta de la API', () => {
  it('SA-04: un perfil desactivado no se vuelve a activar a sí mismo', async () => {
    await persona('rosa', 'Rosa Desactivada')
    const sesion = await signInAs(personas.get('rosa')!.email)
    await db.query(`update profiles set is_active = false where id = $1`, [id('rosa')])

    const r = await sesion.from('profiles').update({ is_active: true }).eq('id', id('rosa'))
    expect(r.error?.message).toMatch(/no se pueden cambiar desde aquí/)
    const { rows } = await db.query(`select is_active from profiles where id = $1`, [id('rosa')])
    expect(rows[0].is_active).toBe(false)
  })

  it('SA-05: nadie cambia por la API el estado, el correo ni la fecha de activación; el nombre sí', async () => {
    await persona('tomas', 'Tomás Activo')
    const sesion = await signInAs(personas.get('tomas')!.email)
    const { rows: antes } = await db.query(
      `select email, activated_at, is_active from profiles where id = $1`,
      [id('tomas')],
    )

    const cambios = [
      { email: `otro-${STAMP}@pruebas.test` },
      { activated_at: null },
      { is_active: false },
    ]
    for (const cambio of cambios) {
      const propio = await sesion.from('profiles').update(cambio).eq('id', id('tomas'))
      expect(propio.error?.message, JSON.stringify(cambio)).toMatch(
        /no se pueden cambiar desde aquí/,
      )
    }
    // Tampoco el Dueño por esta vía: el estado de una persona se cambia en su
    // membresía, con las reglas de salida (BR-U02).
    await db.query(
      `insert into memberships (organization_id, profile_id, role) values ($1, $2, 'admin')`,
      [org, id('tomas')],
    )
    const ajeno = await dueno.from('profiles').update({ is_active: false }).eq('id', id('tomas'))
    expect(ajeno.error?.message).toMatch(/no se pueden cambiar desde aquí/)

    const { rows: despues } = await db.query(
      `select email, activated_at, is_active from profiles where id = $1`,
      [id('tomas')],
    )
    expect(despues).toEqual(antes)

    // Lo editable sigue siéndolo: el nombre, el alias y el teléfono.
    const nombre = await sesion
      .from('profiles')
      .update({ full_name: 'Tomás Cambiado', alias: 'Tomi', phone: '3007654321' })
      .eq('id', id('tomas'))
      .select('full_name')
    expect(nombre.error).toBeNull()
    expect(nombre.data).toEqual([{ full_name: 'Tomás Cambiado' }])
  })
})

describe('I-239 — «actuar por» un vendedor es solo del paso 1 del traspaso', () => {
  /** Como `authenticated`, con la variable del paso 1 fijada a mano. */
  async function actuandoPor(quien: string, vendedor: string, ticket: string, client: string) {
    const c = new PgClient({ connectionString: DB_URL })
    await c.connect()
    try {
      await c.query('begin')
      await c.query(`select set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify({ sub: id(quien), role: 'authenticated' }),
      ])
      await c.query('set local role authenticated')
      await c.query(`select set_config('rifas.acting_seller', $1, true)`, [
        `${org}:${id(vendedor)}`,
      ])
      await c.query(`select assign_ticket($1, $2)`, [ticket, client])
      await c.query('rollback')
      return null
    } catch (error) {
      await c.query('rollback')
      return (error as Error).message
    } finally {
      await c.end()
    }
  }

  it('SA-06: fijar la variable por su cuenta no sirve, ni al Dueño con un vendedor activo', async () => {
    await alta('quieta', 'Quieta Activa')
    await alta('otra', 'Otra Vendedora')
    const R = await rifa('Actuar por')
    const [t] = await boletas(R, 'quieta', 1)
    const c = await cliente('quieta', 'Cliente de Quieta')

    // Otra vendedora no tiene la capacidad del traspaso.
    expect(await actuandoPor('otra', 'quieta', t!, c)).toMatch(/No tienes permiso para atender/)
    // El Dueño la tiene, pero la vendedora conserva el acceso.
    expect(await actuandoPor('dueno', 'quieta', t!, c)).toMatch(/No tienes permiso para atender/)

    // Y la variable no se fija desde la API: `set_config` no está expuesta.
    const api = await dueno.rpc(
      'set_config' as never,
      {
        setting_name: 'rifas.acting_seller',
        new_value: `${org}:${id('quieta')}`,
        is_local: true,
      } as never,
    )
    expect(api.error).not.toBeNull()

    const { rows } = await db.query(`select inventory_status::text from tickets where id = $1`, [t])
    expect(rows[0].inventory_status).toBe('available')
  })
})
