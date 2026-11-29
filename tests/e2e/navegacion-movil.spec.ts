import { expect, test, type Page } from '@playwright/test'

import { ACCOUNTS, loginAs } from './fixtures'

/**
 * Barra de navegacion inferior del telefono (D-106).
 *
 * Corre con viewport de telefono (proyecto `movil`). Comprueba lo unico que no
 * se puede comprobar en escritorio: que la barra lateral desaparece, que la
 * inferior la sustituye con cuatro opciones, que sigue marcando el modulo
 * correcto dentro de una ficha de detalle, y que no tapa el final de la pagina
 * ni desborda a lo ancho a 320 px.
 */

// Con el portal del comprador encendido —así corre `dev:local`—, «Ventas» ocupa el
// sitio de «Pagos», que queda en el menú general (V2-P-06, D-275).
const OPCIONES = ['Panel', 'Boletas', 'Ventas', 'Clientes'] as const

/** Los anchos del encargo: telefono pequeno, estandar y grande. */
const ANCHOS = [320, 375, 390, 430]

function barra(page: Page) {
  return page.getByRole('navigation', { name: 'Navegación principal' })
}

function opcion(page: Page, nombre: string) {
  // «Ventas» puede llevar su contador: «Ventas 2 por atender». El nombre EMPIEZA igual.
  return nombre === 'Ventas'
    ? barra(page).getByRole('link', { name: /^Ventas/ })
    : barra(page).getByRole('link', { name: nombre, exact: true })
}

/** La opcion encendida: `aria-current="page"`, no un color. */
function activa(page: Page) {
  return barra(page).locator('a[aria-current="page"]')
}

test.describe('Navegación inferior en el teléfono', () => {
  test('sustituye a la barra lateral y ofrece las cuatro opciones', async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)

    // La lateral sigue en el HTML —es la misma lista— pero Tailwind la oculta.
    await expect(page.locator('[data-tour="nav-sidebar"]')).toBeHidden()
    await expect(barra(page)).toBeVisible()

    // Ni una mas ni una menos, y en el orden del encargo.
    await expect(barra(page).getByRole('link')).toHaveCount(4)
    for (const nombre of OPCIONES) {
      await expect(opcion(page, nombre)).toBeVisible()
    }

    // Y el boton de menú del cajón lateral ya no existe: las dos navegaciones
    // no conviven en el teléfono.
    await expect(page.getByRole('button', { name: 'Abrir menú' })).toHaveCount(0)
  })

  /**
   * Hasta D-198 el dueño veía las mismas cuatro que el vendedor. «Clientes» y
   * «Pagos» eran la cartera de los vendedores y salieron de las tres barras a la
   * vez, así que abajo le quedan dos; lo demás sigue en el menú de usuario (la
   * última prueba de este archivo).
   */
  test('el dueño ve Panel y Boletas, sin Clientes ni Pagos (D-198)', async ({ page }) => {
    await loginAs(page, ACCOUNTS.owner)

    await expect(barra(page).getByRole('link')).toHaveCount(2)
    for (const nombre of ['Panel', 'Boletas']) {
      await expect(opcion(page, nombre)).toBeVisible()
    }
    for (const nombre of ['Clientes', 'Pagos', 'Reportes']) {
      await expect(barra(page).getByRole('link', { name: nombre })).toHaveCount(0)
    }
  })

  test('cada opción lleva a la ruta de siempre y queda marcada', async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
    await expect(activa(page)).toHaveText(/Panel/)

    await opcion(page, 'Boletas').tap()
    await page.waitForURL('**/seller/tickets')
    await expect(activa(page)).toHaveText(/Boletas/)

    await opcion(page, 'Clientes').tap()
    await page.waitForURL('**/seller/clients')
    await expect(activa(page)).toHaveText(/Clientes/)

    await opcion(page, 'Ventas').tap()
    await page.waitForURL('**/seller/carritos')
    await expect(activa(page)).toHaveText(/Ventas/)
    await expect(page.getByRole('heading', { level: 1, name: 'Ventas pendientes' })).toBeVisible()

    // «Pagos» no desaparece: se llega desde el menú general.
    await expect(barra(page).getByRole('link', { name: 'Pagos', exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: /Menú de usuario/ }).tap()
    await page.getByRole('menuitem', { name: 'Mis pagos' }).tap()
    await page.waitForURL('**/seller/payments')
    await expect(page.getByRole('heading', { level: 1, name: 'Mis pagos' })).toBeVisible()

    await opcion(page, 'Panel').tap()
    await page.waitForURL('**/seller/dashboard')
    await expect(activa(page)).toHaveText(/Panel/)
  })

  test('dentro del detalle de una boleta sigue visible y sigue en «Boletas»', async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
    await page.goto('/seller/tickets')

    const primera = page.getByRole('link', { name: /Ver la boleta/ }).first()
    await expect(primera).toBeVisible()
    await primera.tap()
    await page.waitForURL(/\/seller\/tickets\/[0-9a-f-]+$/)

    await expect(barra(page)).toBeVisible()
    await expect(activa(page)).toHaveText(/Boletas/)
  })

  test('una pantalla fuera de la barra no enciende ninguna opción', async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
    await page.goto('/seller/team')

    await expect(barra(page)).toBeVisible()
    await expect(activa(page)).toHaveCount(0)
  })

  test('no tapa el final de la página', async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)
    await page.goto('/seller/tickets')
    // En el telefono la lista son tarjetas, no una tabla (D-107).
    await expect(page.getByRole('list', { name: 'Boletas' })).toBeVisible()

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))

    // El ultimo elemento real del contenido termina por encima del borde
    // superior de la barra: el hueco lo reserva el armazon, no cada pantalla.
    const barraCaja = (await barra(page).boundingBox())!
    const ultimo = page.locator('main *:not(:has(*))').last()
    const ultimoCaja = (await ultimo.boundingBox())!
    expect(ultimoCaja.y + ultimoCaja.height).toBeLessThanOrEqual(barraCaja.y)
  })

  test('cabe desde 320 px sin cortar etiquetas ni desbordar a lo ancho', async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)

    for (const ancho of ANCHOS) {
      await page.setViewportSize({ width: ancho, height: 800 })
      await expect(barra(page)).toBeVisible()

      const desborde = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(desborde, `desborde horizontal a ${ancho} px`).toBeLessThanOrEqual(0)

      for (const nombre of OPCIONES) {
        const caja = (await opcion(page, nombre).boundingBox())!
        // Diana comoda para el dedo: al menos 44 px de alto y de ancho.
        expect(caja.height, `alto de «${nombre}» a ${ancho} px`).toBeGreaterThanOrEqual(44)
        expect(caja.width, `ancho de «${nombre}» a ${ancho} px`).toBeGreaterThanOrEqual(44)
        expect(caja.x + caja.width, `«${nombre}» se sale a ${ancho} px`).toBeLessThanOrEqual(
          ancho + 1,
        )
      }

      // Y la etiqueta se lee entera: nada de «Client…».
      const cortada = await opcion(page, 'Clientes').evaluate((link) => {
        const label = link.lastElementChild as HTMLElement
        return label.scrollWidth > label.clientWidth
      })
      expect(cortada, `«Clientes» cortada a ${ancho} px`).toBe(false)
    }
  })
})

test.describe('Reportes en el teléfono', () => {
  test('sale del menú de usuario, con su ruta y su pantalla de siempre', async ({ page }) => {
    await loginAs(page, ACCOUNTS.seller)

    await page.getByRole('button', { name: /Menú de usuario/ }).tap()
    const reportes = page.getByRole('menuitem', { name: 'Reportes' })
    await expect(reportes).toBeVisible()
    await reportes.click()

    await page.waitForURL('**/seller/reports')
    await expect(barra(page)).toBeVisible()
  })

  test('el dueño encuentra ahí también rifas, vendedores y administradores', async ({ page }) => {
    await loginAs(page, ACCOUNTS.owner)

    await page.getByRole('button', { name: /Menú de usuario/ }).tap()
    for (const nombre of [
      'Rifas',
      'Vendedores',
      'Premios ganados',
      'Reportes',
      'Administradores',
    ]) {
      await expect(page.getByRole('menuitem', { name: nombre })).toBeVisible()
    }
    // Y la cartera tampoco se cuela por aquí (D-198).
    for (const nombre of ['Clientes', 'Pagos']) {
      await expect(page.getByRole('menuitem', { name: nombre })).toHaveCount(0)
    }
  })
})
