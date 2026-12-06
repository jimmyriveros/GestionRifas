import { expect, type Locator, type Page, type TestInfo } from '@playwright/test'

/**
 * Ayudantes compartidos por las E2E del motor de marca (B04.1, B04.2 y B05.1).
 *
 * Nacieron en `brand-effects.spec.ts` (B04.2, D-295) y se mudaron aquí sin cambiar lo que
 * miden cuando B05.1 (D-296) necesitó la misma medida de contraste sobre fondos compuestos.
 */

export const BASE_URL = 'http://localhost:3000'
export const LAB_COOKIE = 'rifas-brand-lab'
export const BRAND_IDS = ['03C', '02A', '02B', '03A'] as const
export type BrandId = (typeof BRAND_IDS)[number]

export function rgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}

export async function setLabCookie(page: Page, value: string) {
  await page.context().addCookies([{ name: LAB_COOKIE, value, url: BASE_URL }])
}

/**
 * El contraste MÁS BAJO entre el color del texto y cualquier píxel de su fondo real (la
 * composición de imagen, velos, vidrio y efectos). Se oculta el texto, se fotografía su caja
 * y se recorre cada píxel en el navegador. Conservador: el peor píxel manda.
 */
export async function worstContrast(page: Page, target: Locator): Promise<number> {
  await target.scrollIntoViewIfNeeded()
  const color = await target.evaluate((el) => getComputedStyle(el).color)
  await target.evaluate((el) => {
    const s = (el as HTMLElement).style
    s.setProperty('color', 'transparent', 'important')
    s.setProperty('-webkit-text-fill-color', 'transparent', 'important')
    s.setProperty('text-shadow', 'none', 'important')
  })
  const png = await target.screenshot({ animations: 'disabled' })
  await target.evaluate((el) => {
    const s = (el as HTMLElement).style
    s.removeProperty('color')
    s.removeProperty('-webkit-text-fill-color')
    s.removeProperty('text-shadow')
  })
  return page.evaluate(
    async ({ b64, color }) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!
      // El color del texto en sRGB, sea cual sea su sintaxis (oklch, rgb…).
      canvas.width = 1
      canvas.height = 1
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 1, 1)
      const [tr, tg, tb] = ctx.getImageData(0, 0, 1, 1).data
      const img = new Image()
      img.src = `data:image/png;base64,${b64}`
      await img.decode()
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      const data = ctx.getImageData(0, 0, img.width, img.height).data
      const lin = (v: number) => {
        const c = v / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      }
      const lum = (r: number, g: number, b: number) =>
        0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
      const text = lum(tr!, tg!, tb!)
      let worst = 21
      for (let i = 0; i < data.length; i += 4) {
        const bg = lum(data[i]!, data[i + 1]!, data[i + 2]!)
        const ratio = (Math.max(text, bg) + 0.05) / (Math.min(text, bg) + 0.05)
        if (ratio < worst) worst = ratio
      }
      return Math.round(worst * 100) / 100
    },
    { b64: png.toString('base64'), color },
  )
}

/** Texto grande (WCAG 1.4.3): ≥ 24 px, o ≥ 18,66 px en negrita. */
export async function threshold(target: Locator): Promise<number> {
  const { size, weight } = await target.evaluate((el) => {
    const cs = getComputedStyle(el)
    return { size: parseFloat(cs.fontSize), weight: Number(cs.fontWeight) }
  })
  return size >= 24 || (size >= 18.66 && weight >= 700) ? 3 : 4.5
}

/**
 * Los efectos no bajan un texto del umbral. Se mide con y sin la capa. Si ya sin efectos no
 * llegaba (la ilustración del catálogo, I-242), se anota y se exige que los efectos no la
 * empeoren. Devuelve las dos medidas para quien quiera anotarlas.
 */
export async function effectsKeepContrast(
  page: Page,
  target: Locator,
  name: string,
  testInfo: TestInfo,
  tag = 'B04.2',
): Promise<{ withFx: number; withoutFx: number; min: number }> {
  const min = await threshold(target)
  const withFx = await worstContrast(page, target)
  await page.addStyleTag({ content: '.brand-fx{visibility:hidden!important}' })
  const withoutFx = await worstContrast(page, target)
  await page.evaluate(() =>
    document.querySelectorAll('style').forEach((s) => {
      if (s.textContent === '.brand-fx{visibility:hidden!important}') s.remove()
    }),
  )
  const description = `${name}: ${withFx} con efectos, ${withoutFx} sin ellos (mínimo ${min})`
  testInfo.annotations.push({ type: 'contraste', description })
  // También en el registro de la pasada: el reporte `list` no muestra las anotaciones.
  console.log(`[contraste ${tag}] ${description}`)
  if (withoutFx >= min) expect(withFx, `${name}: contraste con efectos`).toBeGreaterThanOrEqual(min)
  else expect(withFx, `${name}: los efectos no empeoran`).toBeGreaterThanOrEqual(withoutFx - 0.1)
  return { withFx, withoutFx, min }
}
