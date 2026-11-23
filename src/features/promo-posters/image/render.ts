import 'server-only'

import { ImageResponse } from 'next/og'

import { loadImageFonts } from '@/features/weekly-results/image/assets'

import { PROMO_POSTER_SIZE, promoPosterImage, type PromoPosterInput } from './PromoPosterImage'

/**
 * El PNG de la boleta promocional, entero y en memoria (D-268).
 *
 * El mismo motor que «Resultados de la semana» (`renderWeeklyResultsPng`): las
 * mismas fuentes del repositorio, el mismo `sharp` de `lib/og-renderer` y la
 * misma regla de ESPERAR AL ÚLTIMO BYTE, para que un fallo de Satori sea una
 * excepción —un 500 sin detalles— y no un PNG cortado con estado 200.
 *
 * Sin caché de ningún tipo y sin guardar nada: se compone cuando se pide, con
 * los datos de ese momento (BR-Y39). Generar no escribe en la base.
 */
export async function renderPromoPosterPng(
  input: Omit<PromoPosterInput, 'metrics'>,
): Promise<ArrayBuffer> {
  const { fonts, metrics } = await loadImageFonts()
  const element = promoPosterImage({ ...input, metrics })
  const image = new ImageResponse(element, { ...PROMO_POSTER_SIZE, fonts })
  return image.arrayBuffer()
}
