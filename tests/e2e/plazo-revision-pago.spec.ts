import { expect, test } from '@playwright/test'

import { loadSeedRefs, setBuyerPortalFlag, type SeedRefs } from './db-setup'
import { ACCOUNTS, loginAs } from './fixtures'
import { conDb } from './portal-comprador-pago-helpers'

/**
 * El plazo para revisar un pago declarado se configura por rifa (D-272, BR-Y48),
 * en el mismo diálogo de la reserva del catálogo: lo lee el personal, lo cambia el
 * Dueño, se escribe en horas y vale para los pagos que se avisen desde ahora.
 */
test.describe.configure({ mode: 'serial' })

let refs: SeedRefs
let portalAntes: boolean

async function minutosGuardados(): Promise<number | null> {
  return conDb(async (db) => {
    const { rows } = await db.query<{ review_minutes: number | null }>(
      'select review_minutes from raffle_public_reservation_settings where raffle_id = $1',
      [refs.raffleId],
    )
    return rows[0]?.review_minutes ?? null
  })
}

test.beforeAll(async () => {
  refs = await loadSeedRefs()
  portalAntes = await setBuyerPortalFlag(true)
})

test.afterAll(async () => {
  await conDb((db) =>
    db.query(
      'update raffle_public_reservation_settings set review_minutes = null where raffle_id = $1',
      [refs.raffleId],
    ),
  )
  await setBuyerPortalFlag(portalAntes)
})

test('el dueño lee el plazo, lo cambia en horas y la ficha lo dice', async ({ page }) => {
  await loginAs(page, ACCOUNTS.owner)
  await page.goto(`/owner/raffles/${refs.raffleId}`)

  const tarjeta = page.locator('[data-slot="card"]', {
    has: page.getByRole('heading', { name: 'Reserva de las solicitudes del catálogo' }),
  })
  await expect(tarjeta).toContainText(
    'Cuando alguien avisa que pagó, sus boletas siguen reservadas hasta 24 horas mientras el vendedor revisa el pago.',
  )
  await expect(tarjeta).toContainText('Pasado ese plazo no se liberan solas')

  await tarjeta
    .getByRole('button', { name: 'Cambiar la reserva de las solicitudes del catálogo' })
    .click()
  const dialogo = page.getByRole('dialog', { name: 'Reserva de las solicitudes' })
  const horas = dialogo.getByLabel('Horas para revisar un pago')
  await expect(horas).toHaveValue('24')
  await expect(dialogo.getByText('Entre 1 y 168 horas (7 días).', { exact: false })).toBeVisible()

  // Fuera de rango: lo dice, no guarda y conserva lo escrito.
  await horas.fill('200')
  await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(dialogo.getByRole('alert')).toHaveText(
    'El plazo para revisar un pago debe estar entre 1 y 168 horas.',
  )
  await expect(horas).toHaveValue('200')
  expect(await minutosGuardados()).toBeNull()

  await horas.fill('48')
  await dialogo.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(dialogo).toBeHidden()
  await expect(tarjeta).toContainText('siguen reservadas hasta 48 horas')
  expect(await minutosGuardados()).toBe(48 * 60)
})

test('un administrador lo lee y no puede cambiarlo', async ({ page }) => {
  await loginAs(page, ACCOUNTS.admin)
  await page.goto(`/owner/raffles/${refs.raffleId}`)
  const tarjeta = page.locator('[data-slot="card"]', {
    has: page.getByRole('heading', { name: 'Reserva de las solicitudes del catálogo' }),
  })
  await expect(tarjeta).toContainText('siguen reservadas hasta 48 horas')
  await expect(tarjeta).toContainText('Solo el dueño puede cambiarla.')
  await expect(tarjeta.getByRole('button')).toHaveCount(0)
})
