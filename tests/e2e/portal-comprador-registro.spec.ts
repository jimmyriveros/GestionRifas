import { expect, test, type Browser, type Page } from '@playwright/test'
import { Client as PgClient } from 'pg'

import { DB_URL, loadSeedRefs, serviceClient, setBuyerPortalFlag, type SeedRefs } from './db-setup'
import { ACCOUNTS, loginAs, SEED_PASSWORD } from './fixtures'
import { mailIds, newMailsTo, waitForMail } from './mailpit'

/**
 * El registro del comprador pide SIEMPRE el correo, y un correo es una sola cuenta
 * de comprador (D-265, BR-Y01, BR-Y03).
 *
 *   1. Con la sesión del dueño abierta en el navegador, «Crear cuenta» del carrito
 *      ya no lleva a «Activar» con el correo del dueño: pide el correo y crea OTRA
 *      cuenta, que sigue sin acceso interno. Es el caso que reportó el dueño el
 *      2026-11-01 —el cliente le apareció al vendedor con `owner@demo.test`—.
 *   2. Sin correo no hay registro.
 *   3. Dos envíos a la vez con el mismo correo, escrito distinto, dejan una sola
 *      cuenta; y repetirlo con otro nombre y otro celular no crea otra.
 *   4. Escribir el correo de una persona interna no la usa ni se vincula con ella;
 *      esa persona habilita su única cuenta de comprador después de ingresar, y la
 *      pantalla le dice con qué correo.
 *
 * Las garantías de la base —correo normalizado, carreras sobre la misma fila— están
 * en `tests/db/buyer-portal.test.ts` (BY-41, BY-42).
 */
test.describe.configure({ mode: 'serial' })

const SLUG = 'registro-e2e-k7w2'
const WHATSAPP = '573009990011'
const EMAIL_DOMAIN = '@registro-e2e.test'
const PASSWORD = 'RegistroE2E2026'
const sufijo = Date.now().toString(36)
const EMAIL_NUEVO = `john-${sufijo}${EMAIL_DOMAIN}`
const EMAIL_CARRERA = `carrera-${sufijo}${EMAIL_DOMAIN}`
const NOMBRE = 'John Cliente E2E'

const DIARIO = String(7000 + Math.floor(Math.random() * 900))
const BOLETAS = [
  { daily: DIARIO, weekly: '9401' },
  { daily: DIARIO, weekly: '9402' },
] as const
const etiqueta = (b: { daily: string; weekly: string }) => `${b.daily} / ${b.weekly}`

/** Un celular colombiano que no choque con el de otra ejecución. */
function celular(): string {
  const digits = `3${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
}

let refs: SeedRefs
let membresiaAntes: Record<string, unknown> | null = null
let portalAntes = false
let adminId = ''
const creadas: string[] = []

async function consulta<T extends Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  try {
    return (await db.query<T>(sql, params)).rows
  } finally {
    await db.end()
  }
}

/** Cuántas cuentas de Auth y de comprador hay con ese correo, sin importar cómo se escribió. */
async function cuentasCon(email: string): Promise<{ auth: number; comprador: number }> {
  const [row] = await consulta<{ auth: number; comprador: number }>(
    `select (select count(*)::int from auth.users where lower(btrim(email)) = lower(btrim($1))) as auth,
            (select count(*)::int from buyer_accounts where email = lower(btrim($1))) as comprador`,
    [email],
  )
  return row!
}

async function llenarRegistro(
  page: Page,
  datos: { nombre: string; email?: string; celular: string },
): Promise<void> {
  await page.getByLabel('Nombres').fill(datos.nombre)
  if (datos.email !== undefined) {
    await page.getByLabel('Correo', { exact: true }).fill(datos.email)
  }
  await page.getByLabel('Celular', { exact: true }).fill(datos.celular)
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByLabel('Confirma la contraseña', { exact: true }).fill(PASSWORD)
  await page
    .getByRole('checkbox', { name: 'Acepto los términos de las compras por catálogo' })
    .click()
  await page
    .getByRole('checkbox', {
      name: 'Autorizo el tratamiento de mis datos para gestionar mis solicitudes y compras',
    })
    .click()
}

/** Una ventana nueva, sin ninguna sesión, ya en el registro. */
async function registroAnonimo(browser: Browser): Promise<Page> {
  const context = await browser.newContext()
  const page = await context.newPage()
  await page.goto('/comprador/registro')
  await expect(page.getByLabel('Correo', { exact: true })).toBeVisible()
  return page
}

test.beforeAll(async () => {
  refs = await loadSeedRefs()
  portalAntes = await setBuyerPortalFlag(true)
  const svc = serviceClient()

  const [admin] = await consulta<{ id: string }>('select id from profiles where email = $1', [
    ACCOUNTS.admin,
  ])
  adminId = admin!.id

  const { data: antes, error: antesError } = await svc
    .from('memberships')
    .select('public_slug, public_catalog_enabled, public_whatsapp_number, public_raffle_id')
    .eq('profile_id', refs.otherSellerId)
    .eq('organization_id', refs.organizationId)
    .single()
  if (antesError) throw antesError
  membresiaAntes = antes

  for (const boleta of BOLETAS) {
    const { data, error } = await svc
      .from('tickets')
      .insert({
        organization_id: refs.organizationId,
        raffle_id: refs.raffleId,
        seller_id: refs.otherSellerId,
        daily_number: boleta.daily,
        weekly_number: boleta.weekly,
        inventory_status: 'available',
        created_by: refs.ownerId,
      })
      .select('id')
      .single()
    if (error) throw error
    creadas.push(data.id)
  }

  const { error } = await svc
    .from('memberships')
    .update({
      public_slug: SLUG,
      public_catalog_enabled: true,
      public_whatsapp_number: WHATSAPP,
      public_raffle_id: refs.raffleId,
    })
    .eq('profile_id', refs.otherSellerId)
    .eq('organization_id', refs.organizationId)
  if (error) throw error
})

test.afterAll(async () => {
  const svc = serviceClient()
  const db = new PgClient({ connectionString: DB_URL })
  await db.connect()
  const { rows: cuentas } = await db.query<{ id: string; auth_user_id: string }>(
    `select b.id, b.auth_user_id from buyer_accounts b join auth.users u on u.id = b.auth_user_id
      where u.email like '%' || $1 or b.auth_user_id = $2`,
    [EMAIL_DOMAIN, adminId],
  )
  const accountIds = cuentas.map((c) => c.id)
  try {
    await db.query('begin')
    await db.query(
      'delete from buyer_cart_items where cart_id in (select id from buyer_carts where buyer_account_id = any($1::uuid[]))',
      [accountIds],
    )
    await db.query('delete from buyer_carts where buyer_account_id = any($1::uuid[])', [accountIds])
    for (const tabla of ['buyer_consents', 'buyer_account_events', 'buyer_identifiers']) {
      await db.query(`delete from ${tabla} where buyer_account_id = any($1::uuid[])`, [accountIds])
    }
    await db.query('delete from buyer_accounts where id = any($1::uuid[])', [accountIds])
    await db.query('delete from tickets where id = any($1::uuid[])', [creadas])
    if (membresiaAntes) {
      await db.query(
        `update memberships set public_slug = $1, public_catalog_enabled = $2,
                public_whatsapp_number = $3, public_raffle_id = $4
          where profile_id = $5 and organization_id = $6`,
        [
          membresiaAntes.public_slug,
          membresiaAntes.public_catalog_enabled,
          membresiaAntes.public_whatsapp_number,
          membresiaAntes.public_raffle_id,
          refs.otherSellerId,
          refs.organizationId,
        ],
      )
    }
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  } finally {
    await db.end()
  }
  // Solo los usuarios de Auth de esta suite: el del administrador es del seed.
  const sueltos = await consulta<{ id: string }>(
    `select id from auth.users where email like '%' || $1`,
    [EMAIL_DOMAIN],
  )
  for (const row of sueltos) await svc.auth.admin.deleteUser(row.id)
  await setBuyerPortalFlag(portalAntes)
})

test('con la sesión del dueño abierta, «Crear cuenta» pide el correo y crea otra cuenta, sin acceso interno', async ({
  page,
}) => {
  await loginAs(page, ACCOUNTS.owner)

  await page.goto(`/catalogo/${SLUG}?q=${DIARIO}`)
  for (const boleta of BOLETAS) {
    await page
      .getByRole('button', { name: `Agregar al carrito la boleta ${etiqueta(boleta)}` })
      .click()
  }
  await page.getByRole('link', { name: 'Ver carrito' }).click()
  await page.waitForURL(`**/catalogo/${SLUG}/carrito`)
  await page.getByRole('link', { name: 'Continuar', exact: true }).click()
  await page.waitForURL(`**/catalogo/${SLUG}/carrito/cuenta`)
  await page.getByRole('button', { name: /^Crear una cuenta/ }).click()

  // El registro, no la activación: el correo se pide y la sesión abierta se nombra.
  await expect(page.getByLabel('Correo', { exact: true })).toBeVisible()
  await expect(page.getByLabel('Correo', { exact: true })).toHaveValue('')
  await expect(page.getByText(`la sesión de ${ACCOUNTS.owner}`, { exact: false })).toBeVisible()

  await llenarRegistro(page, { nombre: NOMBRE, email: EMAIL_NUEVO, celular: celular() })
  const antes = await mailIds()
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page.getByText('Revisa tu correo')).toBeVisible()

  // Una cuenta nueva, con SU correo; el dueño sigue sin cuenta de comprador.
  const [nueva] = await consulta<{
    origin: string
    full_name: string
    perfiles: number
    membresias: number
  }>(
    `select b.origin, b.full_name,
            (select count(*)::int from profiles p where p.id = b.auth_user_id) as perfiles,
            (select count(*)::int from memberships m where m.profile_id = b.auth_user_id) as membresias
       from buyer_accounts b where b.email = $1`,
    [EMAIL_NUEVO],
  )
  expect(nueva).toEqual({ origin: 'signup', full_name: NOMBRE, perfiles: 0, membresias: 0 })
  const [dueno] = await consulta<{ n: number }>(
    'select count(*)::int as n from buyer_accounts where auth_user_id = $1',
    [refs.ownerId],
  )
  expect(dueno!.n).toBe(0)

  // Confirmar el correo cambia la sesión a la cuenta nueva y conserva lo elegido.
  const correo = await waitForMail(EMAIL_NUEVO, antes)
  const enlace = correo.links.find(
    (link) => link.includes('/auth/confirm') && link.includes('type=signup'),
  )
  expect(enlace, 'el correo trae el enlace de confirmación').toBeTruthy()
  await page.goto(enlace!)
  await page.waitForURL(/\/comprador\/carritos\/[0-9a-f-]{36}\?cuenta=activada/, {
    timeout: 30_000,
  })
  // D-279: «¡Cuenta activada!» dentro de «Tu cuenta», con la selección conservada.
  await expect(page.getByRole('heading', { name: '¡Cuenta activada!' })).toBeVisible()
  await page.getByText('Ver números seleccionados').click()
  await expect(page.getByRole('listitem', { name: `Boleta ${etiqueta(BOLETAS[0])}` })).toBeVisible()

  // Un comprador nuevo no entra a ningún portal interno.
  for (const interno of ['/owner/dashboard', '/seller/dashboard']) {
    await page.goto(interno)
    await page.waitForURL('**/comprador/**')
    expect(new URL(page.url()).pathname.startsWith('/comprador/')).toBe(true)
  }
})

test('sin correo no hay registro', async ({ browser }) => {
  const page = await registroAnonimo(browser)
  const nombre = `Sin Correo ${sufijo}`
  await llenarRegistro(page, { nombre, celular: celular() })
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page.getByText('Ingresa un correo válido.')).toBeVisible()
  await expect(page.getByText('Revisa tu correo')).toHaveCount(0)
  const [row] = await consulta<{ n: number }>(
    'select count(*)::int as n from buyer_accounts where full_name = $1',
    [nombre],
  )
  expect(row!.n).toBe(0)
  await page.context().close()
})

test('dos registros a la vez con el mismo correo, escrito distinto, dejan una sola cuenta', async ({
  browser,
}) => {
  const [a, b] = await Promise.all([registroAnonimo(browser), registroAnonimo(browser)])
  await llenarRegistro(a, {
    nombre: 'Carrera Uno',
    email: EMAIL_CARRERA.toUpperCase(),
    celular: celular(),
  })
  await llenarRegistro(b, {
    nombre: 'Carrera Dos',
    email: `  ${EMAIL_CARRERA.replace('carrera', 'Carrera')}  `,
    celular: celular(),
  })
  await Promise.all([
    a.getByRole('button', { name: 'Crear cuenta' }).click(),
    b.getByRole('button', { name: 'Crear cuenta' }).click(),
  ])
  // La misma respuesta para las dos: ninguna dice si el correo ya existía.
  await expect(a.getByText('Revisa tu correo')).toBeVisible()
  await expect(b.getByText('Revisa tu correo')).toBeVisible()
  expect(await cuentasCon(EMAIL_CARRERA)).toEqual({ auth: 1, comprador: 1 })

  // Repetirlo con otro nombre y otro celular tampoco crea otra.
  const c = await registroAnonimo(browser)
  await llenarRegistro(c, { nombre: 'Carrera Tres', email: EMAIL_CARRERA, celular: celular() })
  await c.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(c.getByText('Revisa tu correo')).toBeVisible()
  // La salida es ingresar o recuperar, la misma para todo el mundo.
  const hecho = c.getByRole('status')
  await expect(hecho.getByRole('link', { name: 'Ingresar' })).toBeVisible()
  await expect(hecho.getByRole('link', { name: 'Recuperar mi contraseña' })).toBeVisible()
  expect(await cuentasCon(EMAIL_CARRERA)).toEqual({ auth: 1, comprador: 1 })
  const [cuenta] = await consulta<{ full_name: string }>(
    'select full_name from buyer_accounts where email = $1',
    [EMAIL_CARRERA],
  )
  expect(['Carrera Uno', 'Carrera Dos']).toContain(cuenta!.full_name)

  for (const page of [a, b, c]) await page.context().close()
})

test('el correo de una persona interna no se usa al escribirlo; ella habilita su única cuenta de comprador después de ingresar', async ({
  browser,
  page,
}) => {
  // 1. Alguien escribe el correo del administrador: misma respuesta, nada creado, ningún correo.
  const ajena = await registroAnonimo(browser)
  await llenarRegistro(ajena, {
    nombre: 'Persona Ajena',
    email: ACCOUNTS.admin,
    celular: celular(),
  })
  const antes = await mailIds()
  await ajena.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(ajena.getByText('Revisa tu correo')).toBeVisible()
  expect(await cuentasCon(ACCOUNTS.admin)).toEqual({ auth: 1, comprador: 0 })
  expect(await newMailsTo(ACCOUNTS.admin, antes, 3_000)).toBe(0)
  await ajena.context().close()

  // 2. El administrador ingresa con SU contraseña y ve con qué correo se activa.
  await page.goto('/comprador/ingresar')
  await page.getByLabel('Correo o celular').fill(ACCOUNTS.admin)
  await page.getByLabel('Contraseña', { exact: true }).fill(SEED_PASSWORD)
  await page.getByRole('button', { name: 'Ingresar' }).click()
  await page.waitForURL('**/comprador/activar**')
  const correo = page.getByLabel('Correo', { exact: true })
  await expect(correo).toHaveValue(ACCOUNTS.admin)
  await expect(correo).toBeDisabled()
  await page.getByLabel('Nombres').fill('Andrés Admin Comprador')
  await page.getByLabel('Celular', { exact: true }).fill(celular())
  await page
    .getByRole('checkbox', { name: 'Acepto los términos de las compras por catálogo' })
    .click()
  await page
    .getByRole('checkbox', {
      name: 'Autorizo el tratamiento de mis datos para gestionar mis solicitudes y compras',
    })
    .click()
  await page.getByRole('button', { name: 'Activar mi cuenta de comprador' }).click()
  await page.waitForURL('**/comprador/boletas')

  const [activada] = await consulta<{ origin: string; rol: string; activa: boolean }>(
    `select b.origin, m.role::text as rol, m.is_active as activa
       from buyer_accounts b join memberships m on m.profile_id = b.auth_user_id
      where b.auth_user_id = $1`,
    [adminId],
  )
  expect(activada).toEqual({ origin: 'existing_identity', rol: 'admin', activa: true })

  // 3. Escribir su correo otra vez, con otro nombre y otro celular, no crea otra cuenta.
  const otra = await registroAnonimo(browser)
  await llenarRegistro(otra, {
    nombre: 'Otro Nombre',
    email: ACCOUNTS.admin.toUpperCase(),
    celular: celular(),
  })
  await otra.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(otra.getByText('Revisa tu correo')).toBeVisible()
  expect(await cuentasCon(ACCOUNTS.admin)).toEqual({ auth: 1, comprador: 1 })
  const [nombre] = await consulta<{ full_name: string }>(
    'select full_name from buyer_accounts where auth_user_id = $1',
    [adminId],
  )
  expect(nombre!.full_name).toBe('Andrés Admin Comprador')
  await otra.context().close()
})
