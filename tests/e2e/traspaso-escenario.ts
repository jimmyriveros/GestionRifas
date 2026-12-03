import { type Page } from '@playwright/test'

import { TOURS } from '../../src/features/tour/tours'

import { serviceClient, setBuyerPortalFlag, signedInClient } from './db-setup'
import { SEED_PASSWORD } from './fixtures'
import { conDb, crearComprador, PASSWORD as BUYER_PASSWORD } from './portal-comprador-pago-helpers'

/**
 * El escenario de la salida de un vendedor (V2-P-15, D-292; P04), en una
 * ORGANIZACION PROPIA: el traspaso mueve TODO lo que le queda a quien sale, y en
 * la organizacion del seed se llevaria boletas de las demas suites.
 *
 * Las personas, con sus sesiones independientes en la prueba:
 *
 *   Dueño y Administrador   el personal; solo el Dueño pasa boletas (BR-TP01).
 *   Julián (20.000 fijos)   vende a Ana una boleta que abona con $50.000 (tA) y
 *                           otra que cobra completa (tD); Beto le compra tB por
 *                           el catalogo y avisa del pago: queda protegida.
 *   Laura (30.000 fijos)    recibe; tiene una cuenta Nequi para recibir pagos.
 *   Ana y Beto              compradores con cuenta (portal del comprador).
 *
 * TODO SE PREPARA POR LAS RPC Y LAS SESIONES REALES, salvo lo que no tiene una:
 * la organizacion, sus dos personas del personal, la rifa y el inventario, como
 * en `tests/db/seller-handover.test.ts`.
 */

export const PRECIO = 120_000
const SUFIJO = Date.now().toString(36)
const DOMINIO = '@traspaso-e2e.test'
export const SLUG = `traspaso-e2e-${SUFIJO}`

export type Persona = { id: string; email: string; nombre: string }

export type Escenario = {
  org: string
  raffleId: string
  raffleName: string
  dueno: Persona
  admin: Persona
  julian: Persona
  laura: Persona
  ana: { email: string; authId: string; clientId: string }
  beto: { email: string; authId: string }
  /** tA abonada con 50.000 por Julián; tD pagada; tB la del catalogo de Beto. */
  tickets: { tA: string; tD: string; tB: string }
  numeros: { tA: string; tD: string; tB: string }
  /** La compra de Beto, con el pago avisado: protegida. */
  compraBeto: string
  lauraNequi: string
  julianNequi: string
  portalAntes: boolean
}

async function persona(clave: string, nombre: string): Promise<Persona> {
  const svc = serviceClient()
  const email = `${clave}-${SUFIJO}${DOMINIO}`
  const { data, error } = await svc.auth.admin.createUser({
    email,
    password: SEED_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: nombre, phone: '3001234567' },
  })
  if (error || !data.user) throw new Error(`No se pudo crear ${email}: ${error?.message}`)
  await conDb((db) =>
    db.query(
      `update profiles set full_name = $2, is_active = true,
              activated_at = coalesce(activated_at, now()) where id = $1`,
      [data.user.id, nombre],
    ),
  )
  return { id: data.user.id, email, nombre }
}

function numero(): string {
  return String(Math.floor(Math.random() * 10_000)).padStart(4, '0')
}

export async function prepararTraspaso(): Promise<Escenario> {
  const portalAntes = await setBuyerPortalFlag(true)

  const org = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      `insert into organizations (name) values ($1) returning id`,
      [`Traspaso E2E ${SUFIJO}`],
    )
    return rows[0]!.id
  })

  const dueno = await persona('dueno', 'Dueña Traspaso')
  const admin = await persona('admin', 'Admin Traspaso')
  await conDb((db) =>
    db.query(
      `insert into memberships (organization_id, profile_id, role)
       values ($1, $2, 'owner'), ($1, $3, 'admin')`,
      [org, dueno.id, admin.id],
    ),
  )
  const duenoApi = await signedInClient(dueno.email)

  const julian = await persona('julian', `Julián Salida ${SUFIJO}`)
  const laura = await persona('laura', `Laura Recibe ${SUFIJO}`)
  for (const [p, fijo] of [
    [julian, 20_000],
    [laura, 30_000],
  ] as const) {
    const { error } = await duenoApi.rpc('staff_create_seller_membership', {
      p_organization_id: org,
      p_profile_id: p.id,
      p_mode: 'fixed_per_ticket',
      p_fixed_amount: fijo,
    })
    if (error) throw new Error(`Alta de ${p.nombre}: ${error.message}`)
  }

  const raffleName = `Rifa traspaso ${SUFIJO}`
  const raffleId = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      `insert into raffles (organization_id, name, ticket_price, status, start_date, end_date, created_by)
       values ($1, $2, $3, 'active', today_bogota() - 10, today_bogota() + 60, $4)
       returning id`,
      [org, raffleName, PRECIO, dueno.id],
    )
    return rows[0]!.id
  })

  const numeros = { tA: numero(), tD: numero(), tB: numero() }
  while (new Set(Object.values(numeros)).size < 3) numeros.tB = numero()
  const tickets = await conDb(async (db) => {
    const ids: Record<string, string> = {}
    for (const [clave, daily] of Object.entries(numeros)) {
      const { rows } = await db.query<{ id: string }>(
        `insert into tickets (organization_id, raffle_id, seller_id, created_by, daily_number,
                              weekly_number, inventory_status)
         values ($1, $2, $3, $3, $4, '0001', 'available') returning id`,
        [org, raffleId, julian.id, daily],
      )
      ids[clave] = rows[0]!.id
    }
    return ids as Escenario['tickets']
  })

  // Las cuentas para recibir pagos: la de Julián no la debe ver nadie después.
  const cuenta = async (p: Persona, phone: string) => {
    const api = await signedInClient(p.email)
    const { data, error } = await api.rpc('create_seller_payment_account', {
      p_kind: 'nequi',
      p_holder_name: p.nombre,
      p_label: `Nequi de ${p.nombre.split(' ')[0]}`,
      p_phone: phone,
    })
    if (error) throw new Error(`Cuenta de ${p.nombre}: ${error.message}`)
    return (data as { id: string }).id
  }
  const julianNequi = await cuenta(julian, '3105550101')
  const lauraNequi = await cuenta(laura, '3205550202')

  // Ana: compradora con cuenta, vinculada al cliente de Julián.
  const anaCuenta = await crearComprador(`Ana Traspaso ${SUFIJO}`, '+573101112233', DOMINIO)
  const julianApi = await signedInClient(julian.email)
  const anaCliente = await conDb(async (db) => {
    const { rows } = await db.query<{ id: string }>(
      `insert into clients (organization_id, seller_id, name, phone)
       values ($1, $2, $3, '3101112233') returning id`,
      [org, julian.id, `Ana Traspaso ${SUFIJO}`],
    )
    const clientId = rows[0]!.id
    const { rows: cuentaRows } = await db.query<{ id: string }>(
      `select id from buyer_accounts where auth_user_id = $1`,
      [anaCuenta.authId],
    )
    await db.query(
      `insert into buyer_client_links (organization_id, seller_id, client_id, buyer_account_id,
                                       status, origin, proposed_by, proposed_at, activated_at)
       values ($1, $2, $3, $4, 'active', 'seller_proposal', $2, now(), now())`,
      [org, julian.id, clientId, cuentaRows[0]!.id],
    )
    return clientId
  })

  const vender = await julianApi.rpc('bulk_assign_tickets', {
    p_ticket_ids: [tickets.tA, tickets.tD],
    p_client_id: anaCliente,
  })
  if (vender.error) throw new Error(`Venta a Ana: ${vender.error.message}`)
  for (const [ticket, monto] of [
    [tickets.tA, 50_000],
    [tickets.tD, PRECIO],
  ] as const) {
    const { error } = await julianApi.rpc('register_payment', {
      p_operation_id: crypto.randomUUID(),
      p_confirm_new: true,
      p_client_id: anaCliente,
      p_total_amount: monto,
      p_allocations: [{ ticket_id: ticket, amount: monto }],
    })
    if (error) throw new Error(`Abono de Ana: ${error.message}`)
  }

  // Beto compra tB por el catálogo de Julián y avisa del pago: queda protegida.
  const svc = serviceClient()
  const { error: catalogoError } = await svc
    .from('memberships')
    .update({
      public_slug: SLUG,
      public_catalog_enabled: true,
      public_whatsapp_number: '573009992222',
      public_raffle_id: raffleId,
    })
    .eq('profile_id', julian.id)
    .eq('organization_id', org)
  if (catalogoError) throw catalogoError
  const beto = await crearComprador(`Beto Traspaso ${SUFIJO}`, '+573114445566', DOMINIO)
  const betoApi = await signedInClient(beto.email, BUYER_PASSWORD)
  const agregado = await betoApi.rpc('buyer_cart_add', {
    p_slug: SLUG,
    p_daily: numeros.tB,
    p_weekly: '0001',
  })
  if (agregado.error || agregado.data?.[0]?.outcome !== 'added') {
    throw new Error(`Carrito de Beto: ${agregado.error?.message ?? agregado.data?.[0]?.outcome}`)
  }
  const enviado = await betoApi.rpc('buyer_submit_cart', {
    p_cart_id: agregado.data[0]!.cart_id!,
    p_request_key: crypto.randomUUID(),
  })
  const compraBeto = enviado.data?.[0]?.request_id
  if (enviado.error || !compraBeto) throw new Error(`Envío de Beto: ${enviado.error?.message}`)
  const avisado = await betoApi.rpc('buyer_declare_payment', {
    p_request_id: compraBeto,
    p_report_key: crypto.randomUUID(),
  })
  if (avisado.error || avisado.data?.[0]?.outcome !== 'declared') {
    throw new Error(`Aviso de Beto: ${avisado.error?.message ?? avisado.data?.[0]?.outcome}`)
  }

  return {
    org,
    raffleId,
    raffleName,
    dueno,
    admin,
    julian,
    laura,
    ana: { ...anaCuenta, clientId: anaCliente },
    beto,
    tickets,
    numeros,
    compraBeto,
    lauraNequi,
    julianNequi,
    portalAntes,
  }
}

/** El portal vuelve a como estaba; la organización propia se queda, como en las de base. */
export async function terminarTraspaso(esc: Escenario | undefined): Promise<void> {
  if (!esc) return
  await setBuyerPortalFlag(esc.portalAntes)
}

/** Da por vistos los recorridos guiados de estas personas: el seed no las conoce. */
export async function silenciarRecorridos(page: Page, personas: Persona[]): Promise<void> {
  const keys = personas.flatMap((p) => TOURS.map((tour) => `rifas.tour.${p.id}.${tour.id}`))
  await page.addInitScript((storageKeys: string[]) => {
    for (const key of storageKeys) window.localStorage.setItem(key, 'e2e')
  }, keys)
}
