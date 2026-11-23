import 'server-only'

import {
  PROMO_IMAGE_MAX_SIDE,
  PROMO_IMAGE_MIN_SIDE,
  PROMO_STORED_MAX_BYTES,
  PROMO_UPLOAD_ACCEPT,
  PROMO_UPLOAD_MAX_BYTES,
} from './rules'

/**
 * Una imagen que sube el Dueño, lista para guardarse (D-268, BR-Y34).
 *
 * NO SE GUARDA LO QUE LLEGÓ. Se decodifica con `sharp` —si no es una imagen de
 * verdad, falla aquí—, se gira según su EXIF, se acota a 1400 px de lado y se
 * vuelve a codificar SIN METADATOS: PNG si tiene transparencia (la ilustración
 * de un premio suele tenerla) y JPEG si no. Así lo guardado es siempre algo que
 * el motor de la imagen sabe dibujar (Satori no lee WebP) y nunca un archivo
 * con datos ocultos. La base vuelve a comprobar la firma y el tamaño.
 */

export type PromoUploadProblem = 'too_big' | 'wrong_type' | 'unreadable' | 'too_small'

export type PromoUploadResult =
  | { ok: true; mimeType: 'image/png' | 'image/jpeg'; base64: string }
  | { ok: false; problem: PromoUploadProblem }

/** Los píxeles que `sharp` acepta decodificar: de sobra para una foto de teléfono. */
const MAX_INPUT_PIXELS = 50_000_000

export async function normalizePromoUpload(file: File): Promise<PromoUploadResult> {
  if (file.size === 0) return { ok: false, problem: 'unreadable' }
  if (file.size > PROMO_UPLOAD_MAX_BYTES) return { ok: false, problem: 'too_big' }
  if (!(PROMO_UPLOAD_ACCEPT as readonly string[]).includes(file.type)) {
    return { ok: false, problem: 'wrong_type' }
  }

  const input = Buffer.from(await file.arrayBuffer())

  let sharp: typeof import('sharp').default
  try {
    sharp = (await import('sharp')).default
  } catch (error) {
    // Sin `sharp` no hay forma de comprobar la imagen: no se guarda nada.
    console.error('promo-posters: no se pudo cargar sharp', error)
    return { ok: false, problem: 'unreadable' }
  }

  try {
    const image = sharp(input, { limitInputPixels: MAX_INPUT_PIXELS, failOn: 'error' }).rotate()
    const meta = await image.metadata()
    if (!meta.format || !['png', 'jpeg', 'webp'].includes(meta.format)) {
      return { ok: false, problem: 'wrong_type' }
    }
    const width = meta.autoOrient?.width ?? meta.width ?? 0
    const height = meta.autoOrient?.height ?? meta.height ?? 0
    if (Math.max(width, height) < PROMO_IMAGE_MIN_SIDE) return { ok: false, problem: 'too_small' }

    const resized = image.resize({
      width: PROMO_IMAGE_MAX_SIDE,
      height: PROMO_IMAGE_MAX_SIDE,
      fit: 'inside',
      withoutEnlargement: true,
    })
    const output = meta.hasAlpha
      ? await resized.png({ compressionLevel: 9, palette: false }).toBuffer()
      : await resized.jpeg({ quality: 88, mozjpeg: true }).toBuffer()

    if (output.byteLength > PROMO_STORED_MAX_BYTES) return { ok: false, problem: 'too_big' }

    return {
      ok: true,
      mimeType: meta.hasAlpha ? 'image/png' : 'image/jpeg',
      base64: output.toString('base64'),
    }
  } catch {
    return { ok: false, problem: 'unreadable' }
  }
}
