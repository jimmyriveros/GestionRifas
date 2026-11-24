/**
 * Compartir la boleta promocional (D-269, BR-Y41..BR-Y45): el enlace al portal,
 * el mensaje con el enlace al final UNA vez, lo que puede hacer el dispositivo
 * y el chat de WhatsApp. Puro: lo montado y la ruta van en
 * `promo-share-view.test.tsx` y en `tests/e2e/compartir-afiche.spec.ts`.
 */
import { describe, expect, it } from 'vitest'

import { PROMO_SHARE_COPY } from '@/features/promo-posters/copy'
import {
  composeShareMessage,
  defaultShareBody,
  portalTicketsPath,
  portalTicketsUrl,
  shareModeFor,
  whatsappChatUrl,
} from '@/features/promo-posters/share'
import type { ShareCapableNavigator } from '@/features/weekly-results/share'

const SELLER = '11111111-1111-4111-8111-111111111111'
const RAFFLE = '22222222-2222-4222-8222-222222222222'
const URL_PORTAL = `https://rifas.example/comprador/boletas?vendedor=${SELLER}&rifa=${RAFFLE}&vigencia=current`

describe('el enlace al portal', () => {
  it('lleva solo identificadores y los tres filtros de «Mis boletas»', () => {
    expect(portalTicketsPath(SELLER, RAFFLE)).toBe(
      `/comprador/boletas?vendedor=${SELLER}&rifa=${RAFFLE}&vigencia=current`,
    )
    expect(portalTicketsUrl('https://rifas.example', SELLER, RAFFLE)).toBe(URL_PORTAL)
    expect(portalTicketsUrl('https://rifas.example///', SELLER, RAFFLE)).toBe(URL_PORTAL)
    expect(portalTicketsUrl('http://localhost:3000', SELLER, RAFFLE)).toBe(
      `http://localhost:3000/comprador/boletas?vendedor=${SELLER}&rifa=${RAFFLE}&vigencia=current`,
    )
  })

  it('sin un origen de confianza no hay enlace: nunca uno relativo ni con ruta', () => {
    for (const origin of [
      '',
      '   ',
      '/comprador',
      'rifas.example',
      'https://rifas.example/app',
      'javascript:alert(1)',
    ]) {
      expect(portalTicketsUrl(origin, SELLER, RAFFLE)).toBeNull()
    }
  })
})

describe('el mensaje', () => {
  it('el texto predeterminado es el aprobado, y sin portal no lo menciona', () => {
    expect(defaultShareBody('Rifa Navidad', true)).toBe(
      'Estas son tus boletas de Rifa Navidad. Puedes consultar la lista completa y el detalle de tus compras en tu portal.',
    )
    expect(defaultShareBody('Rifa Navidad', false)).toBe('Estas son tus boletas de Rifa Navidad.')
  })

  it('el enlace va al final una vez, aunque se borre todo o se pegue a mano', () => {
    expect(composeShareMessage('Hola Ana', URL_PORTAL)).toBe(`Hola Ana\n\n${URL_PORTAL}`)
    expect(composeShareMessage('  Hola Ana \n', URL_PORTAL)).toBe(`Hola Ana\n\n${URL_PORTAL}`)
    expect(composeShareMessage('', URL_PORTAL)).toBe(URL_PORTAL)
    expect(composeShareMessage('   \n ', URL_PORTAL)).toBe(URL_PORTAL)
    const pegado = composeShareMessage(`Mira: ${URL_PORTAL} y me cuentas`, URL_PORTAL)
    expect(pegado.split(URL_PORTAL)).toHaveLength(2)
  })

  it('sin portal, el mensaje es solo el texto', () => {
    expect(composeShareMessage('Hola Ana', null)).toBe('Hola Ana')
    expect(composeShareMessage('', null)).toBe('')
  })
})

describe('qué puede hacer el dispositivo', () => {
  const file = new File([new Uint8Array([1])], 'boleta.png', { type: 'image/png' })

  function nav(canShare: (data: ShareData) => boolean): ShareCapableNavigator {
    return { share: async () => undefined, canShare } as unknown as ShareCapableNavigator
  }

  it('archivo y texto, solo archivo o nada', () => {
    expect(
      shareModeFor(
        nav(() => true),
        file,
        't',
        'x',
      ),
    ).toBe('files_and_text')
    expect(
      shareModeFor(
        nav((data) => !data.text),
        file,
        't',
        'x',
      ),
    ).toBe('files_only')
    expect(
      shareModeFor(
        nav(() => false),
        file,
        't',
        'x',
      ),
    ).toBe('none')
    expect(shareModeFor(undefined, file, 't', 'x')).toBe('none')
    expect(shareModeFor({} as ShareCapableNavigator, file, 't', 'x')).toBe('none')
  })

  it('un canShare que lanza no rompe nada', () => {
    const lanza = nav(() => {
      throw new Error('no')
    })
    expect(shareModeFor(lanza, file, 't', 'x')).toBe('none')
    let llamada = 0
    const segunda = nav(() => {
      llamada += 1
      if (llamada === 2) throw new Error('no')
      return true
    })
    expect(shareModeFor(segunda, file, 't', 'x')).toBe('files_only')
  })
})

describe('el chat de WhatsApp', () => {
  it('normaliza el número y deja el mensaje escrito', () => {
    expect(whatsappChatUrl('+57 300 123 4567', 'Hola\n\nhttps://x')).toBe(
      `https://wa.me/573001234567?text=${encodeURIComponent('Hola\n\nhttps://x')}`,
    )
    expect(whatsappChatUrl('300 123 4567', 'Hola')).toBe('https://wa.me/573001234567?text=Hola')
  })

  it('sin teléfono o con uno que no sirve, no hay chat', () => {
    expect(whatsappChatUrl(null, 'Hola')).toBeNull()
    expect(whatsappChatUrl('', 'Hola')).toBeNull()
    expect(whatsappChatUrl('12', 'Hola')).toBeNull()
    expect(whatsappChatUrl('abc', 'Hola')).toBeNull()
  })
})

describe('qué boletas dice la vista que muestra la imagen (BR-Y43)', () => {
  const S = PROMO_SHARE_COPY.scope

  it('sin operación reciente cuenta las de hoy', () => {
    expect(S(1, 'Ana', 'Rifa')).toBe(
      'La imagen muestra la boleta que Ana tiene hoy contigo en Rifa.',
    )
    expect(S(2, 'Ana', 'Rifa')).toBe(
      'La imagen muestra las 2 boletas que Ana tiene hoy contigo en Rifa.',
    )
    expect(S(5, 'Ana', 'Rifa')).toBe(
      'La imagen muestra las 5 boletas que Ana tiene hoy contigo en Rifa. Muestra tres y dice cuántas faltan.',
    )
  })

  it('recién asignadas, separa las de hoy de las que ya tenía y no dice que todas son de hoy', () => {
    expect(S(5, 'Ana', 'Rifa', 2)).toBe(
      'La imagen muestra las 5 boletas que Ana tiene hoy contigo en Rifa: las 2 que acabas de asignar y 3 que ya tenía. Muestra tres y dice cuántas faltan.',
    )
    expect(S(2, 'Ana', 'Rifa', 1)).toBe(
      'La imagen muestra las 2 boletas que Ana tiene hoy contigo en Rifa: la que acabas de asignar y 1 que ya tenía.',
    )
    expect(S(1, 'Ana', 'Rifa', 1)).toBe(
      'La imagen muestra la boleta que acabas de asignar a Ana en Rifa.',
    )
    expect(S(2, 'Ana', 'Rifa', 2)).toBe(
      'La imagen muestra las 2 boletas que acabas de asignar a Ana en Rifa.',
    )
  })

  it('si ya no tiene todas las que se asignaron, no inventa una cuenta', () => {
    expect(S(1, 'Ana', 'Rifa', 2)).toBe(
      'La imagen muestra la boleta que Ana tiene hoy contigo en Rifa.',
    )
  })
})

describe('los textos no dicen que algo se envió, se pagó o se entregó (BR-S14, BR-W08)', () => {
  it('ninguno', () => {
    const textos = Object.values(PROMO_SHARE_COPY)
      .map((value) =>
        typeof value === 'function'
          ? (value as (...a: unknown[]) => string)(2, 'Ana', 'Rifa', 1)
          : value,
      )
      .join(' ')
      .toLowerCase()
    for (const prohibida of [
      'enviado',
      'enviada',
      'entregado',
      'pagado',
      'paz y salvo',
      'ganador',
      'link',
    ]) {
      expect(textos).not.toContain(prohibida)
    }
  })
})
