import { expect, type Page } from '@playwright/test'

/**
 * La flecha de una tarea, medida (V2-P-16, D-278): dentro de la cabecera de la
 * tarea, a la izquierda del título, de 44 × 44, con su nombre también en el globo
 * y centrada en la PRIMERA línea del título (la misma regla que `PageHeader`,
 * D-126), con 3 px de tolerancia.
 */
export async function medirFlechaDeTarea(page: Page, nombre: string) {
  const cabecera = page.locator('[data-task-header]')
  const flecha = cabecera.getByRole('button', { name: nombre, exact: true })
  await expect(flecha).toBeVisible()
  await expect(flecha).toHaveAttribute('title', nombre)
  const caja = (await flecha.boundingBox())!
  expect(caja.width).toBeGreaterThanOrEqual(44)
  expect(caja.height).toBeGreaterThanOrEqual(44)

  const linea = await cabecera.getByRole('heading', { level: 1 }).evaluate((el) => {
    const rango = document.createRange()
    rango.selectNodeContents(el)
    const primera = rango.getClientRects()[0]!
    return { top: primera.top, bottom: primera.bottom, left: primera.left }
  })
  expect(Math.abs(caja.y + caja.height / 2 - (linea.top + linea.bottom) / 2)).toBeLessThanOrEqual(3)
  // La flecha va a la izquierda del título, no encima.
  expect(caja.x + caja.width).toBeLessThanOrEqual(linea.left + 1)
}
