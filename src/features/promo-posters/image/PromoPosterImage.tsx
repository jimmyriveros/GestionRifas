/**
 * La composición de la boleta promocional `boleta_v1` (D-268, BR-Y35..BR-Y39).
 *
 * PURO, como `WeeklyResultsImage`: recibe lo ya leído —la rifa, los textos e
 * imágenes de la versión, el conjunto de boletas y las medidas de la fuente— y
 * devuelve el árbol que dibuja Satori. No lee archivos, ni la base, ni la hora:
 * la misma entrada da SIEMPRE la misma imagen, y las pruebas recorren el árbol
 * sin generar ningún PNG.
 *
 * TRES CAPAS, separadas a propósito (encargo de la Entrega 2):
 *
 *   * EL ARTE es código y es neutro: fondo morado, luz violeta, arco, suelo,
 *     monedas y confeti dibujados con degradados. Ningún vehículo, ningún premio
 *     y ningún texto viene incrustado: la maqueta aprobada guía, no se pega.
 *   * EL CONTENIDO de la rifa: su nombre, si tiene premio principal y premios
 *     diarios o semanales vigentes (solo se anuncian los que tiene), los tres
 *     textos y las tres imágenes de la versión. Sin imagen, el hueco lleva un
 *     dibujo neutro que no promete ningún premio.
 *   * LAS BOLETAS: hasta tres filas del conjunto, cada una con TODOS los números
 *     de su rifa, sus nombres y sus ceros, y el total del mismo conjunto. Nada de
 *     precios, abonos, saldos ni estados: el tipo de entrada no los tiene.
 *
 * LA COLOCACIÓN SE CALCULA AQUÍ (`posterLayout`), no la decide Satori: así una
 * prueba puede demostrar que nada se sale del lienzo y que el hueco del premio
 * nunca queda por debajo de su mínimo, con una boleta o con cincuenta.
 *
 * Satori manda en cómo se escribe: solo flexbox y posición absoluta, todo `div`
 * con más de un hijo lleva `display: flex`, estilos en línea y espacios de no
 * separación en cada texto de una línea (por qué, en `WeeklyResultsImage`).
 */

import { createElement, type CSSProperties, type ReactElement } from 'react'

import { __iconNode as giftIcon } from 'lucide-react/dist/esm/icons/gift.mjs'
import { __iconNode as ticketIcon } from 'lucide-react/dist/esm/icons/ticket.mjs'

import type { FontMetrics } from '@/features/weekly-results/image/font-metrics'
import {
  fitRaffleName,
  gradientText,
  raffleNameForImage,
  svgIcon,
  textWidth,
  type RaffleNameLayout,
} from '@/features/weekly-results/image/WeeklyResultsImage'

import { PROMO_IMAGE_COPY } from '../copy'
import { posterTicketSummary, POSTER_VISIBLE_TICKETS } from '../rules'

export const PROMO_POSTER_SIZE = { width: 1080, height: 1620 } as const

/** El nombre con el que se registran las fuentes; el mismo de la imagen semanal. */
export const PROMO_POSTER_FONT_FAMILY = 'Geist'

const WIDTH = PROMO_POSTER_SIZE.width
const HEIGHT = PROMO_POSTER_SIZE.height
const SIDE = 48
const CONTENT_WIDTH = WIDTH - SIDE * 2

/** La paleta de la maqueta. Vive solo aquí: la aplicación usa sus tokens; la imagen, no. */
const COLORS = {
  ink: '#0B0220',
  deep: '#170538',
  violet: '#8B3DFF',
  lilac: '#BB7EFF',
  lilacLight: '#DCCBFF',
  lime: '#C6F432',
  limeDeep: '#8FDB1D',
  gold: '#F7B733',
  goldDeep: '#C98512',
  white: '#FFFFFF',
} as const

const NBSP = ' '
function unbreakable(text: string): string {
  return text.replaceAll(' ', NBSP)
}

/* ---------------------------------------------------------------------------
 * La entrada
 * ------------------------------------------------------------------------- */

export type PromoPosterMode = 'real' | 'sample'

/** Una boleta del conjunto: sus números, en el orden de los números de la rifa. Nada más. */
export type PromoPosterTicket = { numbers: readonly string[] }

export type PromoPosterInput = {
  /** `sample` = vista previa del Dueño con números inventados, marcada en la imagen (BR-Y39). */
  mode: PromoPosterMode
  raffleName: string
  /** Los nombres de los números de la rifa, uno o dos, en su orden (D-261). */
  groupNames: readonly string[]
  texts: { kicker: string; dailyLabel: string; weeklyLabel: string }
  /** Lo que la rifa tiene configurado y vigente HOY (BR-Y35). */
  categories: { main: boolean; daily: boolean; weekly: boolean }
  /** Las imágenes de la versión como `data:` URI, o `null` si el hueco no tiene. */
  images: { main: string | null; daily: string | null; weekly: string | null }
  /**
   * Si el cliente puede entrar a su portal (D-269, BR-Y42): solo entonces, con
   * más de tres boletas, se escribe «Consulta todas tus boletas en tu portal».
   * Sin cuenta de comprador vinculada, esa frase sería una promesa falsa. La
   * vista de ejemplo del Dueño la enseña siempre.
   */
  portalHint: boolean
  /** Las boletas que se ven: las primeras del conjunto, como mucho tres. */
  tickets: readonly PromoPosterTicket[]
  /** El tamaño del conjunto entero, de la MISMA consulta que las filas (BR-Y36). */
  total: number
  metrics: FontMetrics
}

/* ---------------------------------------------------------------------------
 * Medidas
 * ------------------------------------------------------------------------- */

const HEADER_TOP = 40
/** Con la cápsula «Datos de ejemplo» arriba, el título baja para no tocarla. */
const SAMPLE_PILL = { top: 14, height: 36, offset: 34 } as const
const KICKER = {
  height: 50,
  gapAfter: 8,
  sizes: [32, 30, 28, 26, 24, 22, 20],
  maxWidth: 760,
} as const

const TITLE_MAX_WIDTH = 960
/** El tramo grande, en verde lima: las últimas palabras que caben a 96 px o más. */
const TAIL_SIZES = [140, 132, 124, 116, 108, 100, 96] as const
/** Si ni la última palabra cabe a 96 px —un nombre absurdo—, se sigue bajando. */
const TAIL_FALLBACK_SIZES = [88, 80, 72, 64, 56, 48, 40] as const
const LEAD_SIZES = [76, 72, 68, 64, 60, 56, 52, 48, 44, 40, 36, 32, 28] as const
const LEAD_LINE_HEIGHT = 1.04
const TAIL_LINE_HEIGHT = 1.02
const HEADER_GAP_AFTER = 12

/** El hueco del premio nunca baja de aquí, con cualquier entrada admitida. */
export const HERO_MIN_HEIGHT = 220

const CATEGORIES = { gapBefore: 14, height: 172, gapAfter: 22, gap: 24, image: 128 } as const

const PANEL = {
  padTop: 28,
  titleHeight: 60,
  subtitleHeight: 44,
  gapAfterHeader: 14,
  rowHeight: 112,
  rowGap: 12,
  gapAfterRows: 20,
  remainingHeight: 50,
  hintLineHeight: 36,
  gapBeforeSample: 14,
  sampleHeight: 34,
  padBottom: 28,
  side: 42,
  notch: 24,
} as const
const PANEL_INNER_WIDTH = CONTENT_WIDTH - PANEL.side * 2
const BOTTOM_MARGIN = 36

function leadMaxLines(fontSize: number): number {
  if (fontSize >= 60) return 1
  if (fontSize >= 44) return 2
  if (fontSize >= 36) return 3
  return 4
}

/* ---------------------------------------------------------------------------
 * El título: el nombre de la rifa, con sus últimas palabras grandes (la maqueta
 * dice «SORTEO CAMIONETA» en blanco y «KIA 2027» enorme en lima).
 * ------------------------------------------------------------------------- */

export type PosterTitle = {
  /** Las primeras palabras, en blanco, ya repartidas en líneas. */
  lead: RaffleNameLayout | null
  /** Las últimas, en lima y en una línea. */
  tail: { text: string; fontSize: number } | null
}

function fits(text: string, fontSize: number, metrics: FontMetrics): boolean {
  return textWidth(text, fontSize, metrics) <= TITLE_MAX_WIDTH
}

/**
 * Reparte el nombre YA preparado para la imagen (mayúsculas y solo glifos que
 * la fuente trae). Se queda con el MAYOR número de palabras finales que caben en
 * una línea a 96 px o más, al tamaño más grande posible; lo de delante va en
 * blanco, más pequeño y en hasta cuatro líneas. Nada se corta ni se reordena.
 */
export function fitPosterTitle(name: string, metrics: FontMetrics): PosterTitle {
  const words = name.split(' ').filter((word) => word !== '')
  if (words.length === 0) return { lead: null, tail: null }

  const withLead = (count: number, fontSize: number): PosterTitle => {
    const tail = { text: words.slice(-count).join(' '), fontSize }
    const leadWords = words.slice(0, -count)
    if (leadWords.length === 0) return { lead: null, tail }
    const sizes = LEAD_SIZES.filter((size) => size < fontSize)
    return {
      lead: fitRaffleName(leadWords.join(' '), metrics, {
        maxWidth: TITLE_MAX_WIDTH,
        sizes: sizes.length > 0 ? sizes : [28],
        maxLines: leadMaxLines,
      }),
      tail,
    }
  }

  for (let count = words.length; count >= 1; count -= 1) {
    const text = words.slice(-count).join(' ')
    const size = TAIL_SIZES.find((candidate) => fits(text, candidate, metrics))
    if (size !== undefined) return withLead(count, size)
  }

  const last = words[words.length - 1] ?? ''
  const fallback = TAIL_FALLBACK_SIZES.find((candidate) => fits(last, candidate, metrics))
  if (fallback !== undefined) return withLead(1, fallback)

  // Una palabra que no cabe ni a 40 px: todo en blanco, partido sin cortar nada.
  return {
    lead: fitRaffleName(name, metrics, {
      maxWidth: TITLE_MAX_WIDTH,
      sizes: LEAD_SIZES,
      maxLines: leadMaxLines,
    }),
    tail: null,
  }
}

function titleHeight(title: PosterTitle): number {
  const lead = title.lead ? title.lead.lines.length * title.lead.fontSize * LEAD_LINE_HEIGHT : 0
  const tail = title.tail ? title.tail.fontSize * TAIL_LINE_HEIGHT : 0
  return Math.ceil(lead + tail + (title.lead && title.tail ? 2 : 0))
}

/** El tamaño más grande al que un texto cabe en una línea; el último si ninguno. */
function fitSingleLine(
  text: string,
  sizes: readonly number[],
  maxWidth: number,
  metrics: FontMetrics,
  letterSpacing = 0,
): number {
  const chars = Array.from(text).length
  for (const size of sizes) {
    if (textWidth(text, size, metrics) + letterSpacing * chars <= maxWidth) return size
  }
  return sizes[sizes.length - 1] ?? 16
}

/* ---------------------------------------------------------------------------
 * La colocación
 * ------------------------------------------------------------------------- */

export type PosterLayout = {
  headerTop: number
  kicker: { top: number; fontSize: number; text: string } | null
  title: PosterTitle
  titleTop: number
  hero: { top: number; height: number }
  categories: { top: number; height: number } | null
  panel: { top: number; height: number; rows: number; remaining: number; total: number }
}

export function panelHeight(
  rows: number,
  total: number,
  sample: boolean,
  portalHint = true,
): number {
  const { remaining } = posterTicketSummary(total)
  return (
    PANEL.padTop +
    PANEL.titleHeight +
    (total > POSTER_VISIBLE_TICKETS ? PANEL.subtitleHeight : 0) +
    PANEL.gapAfterHeader +
    rows * PANEL.rowHeight +
    Math.max(rows - 1, 0) * PANEL.rowGap +
    (remaining > 0
      ? PANEL.gapAfterRows +
        PANEL.remainingHeight +
        (portalHint ? PANEL.hintLineHeight * PROMO_IMAGE_COPY.portalHint.length : 0)
      : 0) +
    (sample ? PANEL.gapBeforeSample + PANEL.sampleHeight : 0) +
    PANEL.padBottom
  )
}

/** Lo que se puede dibujar del nombre de la rifa, o `null` si no queda nada. */
export function posterTitleText(raffleName: string, metrics: FontMetrics): string | null {
  const text = raffleNameForImage(raffleName, metrics)
  return text === '' ? null : text
}

export function posterLayout(input: PromoPosterInput): PosterLayout {
  const { metrics } = input
  const sample = input.mode === 'sample'
  const { shown, remaining } = posterTicketSummary(input.total)

  const headerTop = HEADER_TOP + (sample ? SAMPLE_PILL.offset : 0)
  let cursor = headerTop

  let kicker: PosterLayout['kicker'] = null
  if (input.categories.main) {
    const text = raffleNameForImage(input.texts.kicker, metrics)
    if (text !== '') {
      kicker = {
        top: cursor,
        text,
        fontSize: fitSingleLine(text, KICKER.sizes, KICKER.maxWidth, metrics, 5),
      }
      cursor += KICKER.height + KICKER.gapAfter
    }
  }

  const titleText = posterTitleText(input.raffleName, metrics)
  if (titleText === null) {
    throw new Error('El nombre de la rifa no tiene caracteres que la imagen pueda dibujar')
  }
  const title = fitPosterTitle(titleText, metrics)
  const titleTop = cursor
  cursor += titleHeight(title) + HEADER_GAP_AFTER

  const hasCategories = input.categories.daily || input.categories.weekly
  const categoriesBlock = hasCategories
    ? CATEGORIES.gapBefore + CATEGORIES.height + CATEGORIES.gapAfter
    : 0
  const panel = panelHeight(shown, input.total, sample, input.portalHint)
  const panelTop = HEIGHT - BOTTOM_MARGIN - panel
  const heroTop = cursor
  const heroHeight = panelTop - categoriesBlock - heroTop

  return {
    headerTop,
    kicker,
    title,
    titleTop,
    hero: { top: heroTop, height: heroHeight },
    categories: hasCategories
      ? { top: heroTop + heroHeight + CATEGORIES.gapBefore, height: CATEGORIES.height }
      : null,
    panel: { top: panelTop, height: panel, rows: shown, remaining, total: input.total },
  }
}

/* ---------------------------------------------------------------------------
 * Piezas. Funciones que devuelven elementos, no componentes: Satori recorre el
 * árbol y no ejecuta React.
 * ------------------------------------------------------------------------- */

function flankLine(width: number, side: 'left' | 'right', color: string): ReactElement {
  const fade = 'rgba(0, 0, 0, 0)'
  return (
    <div
      style={{
        display: 'flex',
        width,
        height: 4,
        borderRadius: 2,
        backgroundImage:
          side === 'left'
            ? `linear-gradient(90deg, ${fade} 0%, ${color} 100%)`
            : `linear-gradient(90deg, ${color} 0%, ${fade} 100%)`,
      }}
    />
  )
}

/** Un texto con halo de color y su propio relleno: dos nodos, porque Satori no hace las dos cosas en uno. */
function glowingText(
  text: string,
  typography: CSSProperties,
  fill: CSSProperties,
  glow: string,
): ReactElement {
  return (
    <div style={{ display: 'flex', position: 'relative' }}>
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          top: 0,
          left: 0,
          ...typography,
          color: COLORS.violet,
          textShadow: glow,
        }}
      >
        {text}
      </div>
      <div style={{ display: 'flex', ...typography, ...fill }}>{text}</div>
    </div>
  )
}

/** El fondo: base morada, luz violeta arriba, viñeta abajo. Sin un solo texto. */
function background(): ReactElement[] {
  return [
    <div
      key="base"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: WIDTH,
        height: HEIGHT,
        display: 'flex',
        backgroundImage: `linear-gradient(180deg, #1B0640 0%, ${COLORS.deep} 38%, #10032A 68%, ${COLORS.ink} 100%)`,
      }}
    />,
    <div
      key="luz"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: WIDTH,
        height: 1000,
        display: 'flex',
        backgroundImage:
          'radial-gradient(ellipse at 50% 30%, rgba(150, 72, 255, 0.5) 0%, rgba(120, 50, 230, 0.2) 34%, rgba(80, 20, 180, 0) 66%)',
      }}
    />,
    <div
      key="vineta"
      style={{
        position: 'absolute',
        top: HEIGHT - 700,
        left: 0,
        width: WIDTH,
        height: 700,
        display: 'flex',
        backgroundImage:
          'radial-gradient(ellipse at 50% 100%, rgba(139, 61, 255, 0.26) 0%, rgba(139, 61, 255, 0) 64%)',
      }}
    />,
  ]
}

/**
 * Confeti en los dos bordes del escenario del premio, donde no hay texto: el
 * título ocupa de x = 60 a x = 1020 y el confeti vive fuera de esa franja.
 * Posiciones fijas, en fracciones del escenario: la imagen es determinista.
 */
const CONFETTI = [
  { x: 14, f: 0.06, w: 12, h: 32, r: -28, c: COLORS.gold },
  { x: 30, f: 0.42, w: 10, h: 26, r: 34, c: COLORS.lime },
  { x: 12, f: 0.78, w: 12, h: 28, r: 62, c: COLORS.lilac },
  { x: 1046, f: 0.04, w: 12, h: 32, r: 24, c: COLORS.gold },
  { x: 1030, f: 0.36, w: 10, h: 26, r: -40, c: COLORS.lilac },
  { x: 1050, f: 0.7, w: 12, h: 28, r: 18, c: COLORS.lime },
] as const

function confetti(top: number, height: number): ReactElement[] {
  return CONFETTI.map((piece, index) => (
    <div
      key={`confeti-${index}`}
      style={{
        position: 'absolute',
        left: piece.x,
        top: Math.round(top + height * piece.f),
        width: piece.w,
        height: piece.h,
        display: 'flex',
        borderRadius: 3,
        backgroundColor: piece.c,
        transform: `rotate(${piece.r}deg)`,
        boxShadow: `0 0 10px ${piece.c}`,
      }}
    />
  ))
}

function coin(key: string, left: number, top: number, size: number): ReactElement {
  return (
    <div
      key={key}
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: size / 2,
        backgroundImage: `linear-gradient(150deg, #FFE08A 0%, ${COLORS.gold} 45%, ${COLORS.goldDeep} 100%)`,
        boxShadow: '0 0 18px rgba(247, 183, 51, 0.55)',
      }}
    >
      <div
        style={{
          display: 'flex',
          width: size * 0.68,
          height: size * 0.68,
          borderRadius: (size * 0.68) / 2,
          border: `${Math.max(2, Math.round(size / 18))}px solid rgba(255, 236, 170, 0.75)`,
        }}
      />
    </div>
  )
}

/**
 * El escenario del premio: arco de luz recortado por el hueco, suelo brillante
 * y tres monedas en los márgenes. Debajo, la ilustración del Dueño o, si no la
 * hay, un emblema neutro: un boleto dentro de un aro, que no promete nada.
 */
function hero(top: number, height: number, image: string | null): ReactElement {
  const ring = Math.min(900, Math.round(height * 1.3))
  const ringTop = Math.round(height * 0.85 - ring / 2)
  const emblem = Math.min(420, Math.round(height * 0.6))
  return (
    <div
      key="escenario"
      data-zone="hero"
      style={{
        position: 'absolute',
        left: 0,
        top,
        width: WIDTH,
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: (WIDTH - ring) / 2,
          top: ringTop,
          width: ring,
          height: ring,
          display: 'flex',
          borderRadius: ring / 2,
          border: '4px solid rgba(187, 126, 255, 0.78)',
          boxShadow: '0 0 46px rgba(139, 61, 255, 0.85), inset 0 0 46px rgba(139, 61, 255, 0.55)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: height - 120,
          width: WIDTH - 120,
          height: 180,
          display: 'flex',
          backgroundImage:
            'radial-gradient(ellipse at 50% 50%, rgba(170, 100, 255, 0.5) 0%, rgba(139, 61, 255, 0) 66%)',
        }}
      />
      {coin('moneda-1', 54, Math.round(height * 0.14), 74)}
      {coin('moneda-2', WIDTH - 128, Math.round(height * 0.5), 62)}
      {coin('moneda-3', 118, Math.round(height * 0.68), 46)}
      {image !== null ? (
        // eslint-disable-next-line @next/next/no-img-element -- Satori solo entiende <img>: next/image no existe dentro de un PNG.
        <img
          data-image="main"
          src={image}
          alt=""
          width={CONTENT_WIDTH}
          height={height - 8}
          style={{ width: CONTENT_WIDTH, height: height - 8, objectFit: 'contain' }}
        />
      ) : (
        <div
          data-image="main-fallback"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: emblem,
            height: emblem,
            borderRadius: emblem / 2,
            border: `4px solid ${COLORS.lilac}`,
            backgroundImage:
              'radial-gradient(circle at 50% 40%, rgba(139, 61, 255, 0.55) 0%, rgba(40, 10, 90, 0.9) 100%)',
            boxShadow: '0 0 40px rgba(139, 61, 255, 0.75)',
          }}
        >
          {svgIcon(ticketIcon, Math.round(emblem * 0.5), COLORS.lime, 1.6)}
        </div>
      )}
    </div>
  )
}

function headerBlock(layout: PosterLayout): ReactElement[] {
  const blocks: ReactElement[] = []

  if (layout.kicker) {
    blocks.push(
      <div
        key="sobre-titulo"
        data-zone="kicker"
        style={{
          position: 'absolute',
          left: 0,
          top: layout.kicker.top,
          width: WIDTH,
          height: KICKER.height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {flankLine(110, 'left', COLORS.lilac)}
        <div
          style={{
            display: 'flex',
            marginLeft: 22,
            marginRight: 22,
            fontSize: layout.kicker.fontSize,
            fontWeight: 800,
            letterSpacing: 5,
            color: COLORS.white,
          }}
        >
          {unbreakable(layout.kicker.text)}
        </div>
        {flankLine(110, 'right', COLORS.lilac)}
      </div>,
    )
  }

  const { lead, tail } = layout.title
  const lines: ReactElement[] = []
  lead?.lines.forEach((line, index) => {
    lines.push(
      <div key={`titulo-${index}`} style={{ display: 'flex' }}>
        {glowingText(
          line.join(NBSP),
          { fontSize: lead.fontSize, fontWeight: 900, lineHeight: LEAD_LINE_HEIGHT },
          // Sin tramo lima (un nombre absurdo), la última línea toma su color.
          tail === null && index === lead.lines.length - 1
            ? gradientText('#EEFFB0', COLORS.limeDeep)
            : { color: COLORS.white },
          '0 0 22px rgba(139, 61, 255, 0.9)',
        )}
      </div>,
    )
  })
  if (tail) {
    lines.push(
      <div key="titulo-grande" style={{ display: 'flex', marginTop: lead ? 2 : 0 }}>
        {glowingText(
          unbreakable(tail.text),
          { fontSize: tail.fontSize, fontWeight: 900, lineHeight: TAIL_LINE_HEIGHT },
          gradientText('#EEFFB0', COLORS.limeDeep),
          '0 0 30px rgba(198, 244, 50, 0.55)',
        )}
      </div>,
    )
  }

  blocks.push(
    <div
      key="titulo"
      data-zone="title"
      style={{
        position: 'absolute',
        left: 0,
        top: layout.titleTop,
        width: WIDTH,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {lines}
    </div>,
  )

  return blocks
}

function categoryCard(
  kind: 'daily' | 'weekly',
  label: string,
  image: string | null,
  width: number,
  metrics: FontMetrics,
  alone: boolean,
): ReactElement {
  // Sola en la fila, la tarjeta centra su contenido y no deja el lado derecho vacío.
  const labelWidth = Math.min(width - 4 - 36 - CATEGORIES.image - 22, alone ? 560 : width)
  const text = raffleNameForImage(label, metrics)
  const fitted = fitRaffleName(text, metrics, {
    maxWidth: labelWidth,
    sizes: [46, 44, 42, 40, 38, 36, 34, 32, 30, 28, 26, 24, 22],
    maxLines: (size) => (size >= 34 ? 2 : 3),
  })
  return (
    <div
      key={kind}
      data-category={kind}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: alone ? 'center' : 'flex-start',
        width,
        height: CATEGORIES.height,
        paddingLeft: 18,
        paddingRight: 18,
        borderRadius: 30,
        border: '2px solid rgba(187, 126, 255, 0.75)',
        backgroundImage:
          'linear-gradient(140deg, rgba(76, 28, 150, 0.92) 0%, rgba(30, 9, 70, 0.95) 100%)',
        boxShadow: '0 0 26px rgba(139, 61, 255, 0.55)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          width: CATEGORIES.image,
          height: CATEGORIES.image,
        }}
      >
        {image !== null ? (
          // eslint-disable-next-line @next/next/no-img-element -- Satori solo entiende <img>.
          <img
            data-image={kind}
            src={image}
            alt=""
            width={CATEGORIES.image}
            height={CATEGORIES.image}
            style={{ width: CATEGORIES.image, height: CATEGORIES.image, objectFit: 'contain' }}
          />
        ) : (
          <div
            data-image={`${kind}-fallback`}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 116,
              height: 116,
              borderRadius: 58,
              backgroundImage:
                'linear-gradient(150deg, rgba(139, 61, 255, 0.95) 0%, rgba(70, 22, 150, 0.95) 100%)',
              boxShadow: '0 0 22px rgba(247, 183, 51, 0.35)',
            }}
          >
            {svgIcon(giftIcon, 66, COLORS.gold, 2)}
          </div>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          marginLeft: 22,
          flexGrow: alone ? 0 : 1,
          flexShrink: 1,
        }}
      >
        {fitted.lines.map((line, index) => (
          <div
            key={`linea-${index}`}
            style={{
              display: 'flex',
              fontSize: fitted.fontSize,
              fontWeight: 900,
              lineHeight: 1.04,
              color: COLORS.white,
            }}
          >
            {line.join(NBSP)}
          </div>
        ))}
        <div
          style={{
            display: 'flex',
            marginTop: 10,
            width: Math.min(150, labelWidth),
            height: 6,
            borderRadius: 3,
            backgroundImage: `linear-gradient(90deg, ${COLORS.lime} 0%, rgba(198, 244, 50, 0) 100%)`,
          }}
        />
      </div>
    </div>
  )
}

function categoriesRow(input: PromoPosterInput, top: number): ReactElement {
  const cards: { kind: 'daily' | 'weekly'; label: string; image: string | null }[] = []
  if (input.categories.daily) {
    cards.push({ kind: 'daily', label: input.texts.dailyLabel, image: input.images.daily })
  }
  if (input.categories.weekly) {
    cards.push({ kind: 'weekly', label: input.texts.weeklyLabel, image: input.images.weekly })
  }
  // Una sola categoría ocupa el ancho entero; dos se reparten la fila.
  const width = cards.length === 1 ? CONTENT_WIDTH : (CONTENT_WIDTH - CATEGORIES.gap) / cards.length
  return (
    <div
      key="categorias"
      data-zone="categories"
      style={{
        position: 'absolute',
        left: SIDE,
        top,
        width: CONTENT_WIDTH,
        height: CATEGORIES.height,
        display: 'flex',
        justifyContent: 'space-between',
      }}
    >
      {cards.map((card) =>
        categoryCard(card.kind, card.label, card.image, width, input.metrics, cards.length === 1),
      )}
    </div>
  )
}

function ticketRow(
  ticket: PromoPosterTicket,
  index: number,
  groupNames: readonly string[],
  metrics: FontMetrics,
): ReactElement {
  const columns = groupNames.length
  const columnWidth = (PANEL_INNER_WIDTH - 4 - (columns - 1) * 2) / columns
  const numberSize = columns === 1 ? 84 : 76
  return (
    <div
      key={`boleta-${index}`}
      data-ticket={index}
      style={{
        display: 'flex',
        alignItems: 'center',
        width: PANEL_INNER_WIDTH,
        height: PANEL.rowHeight,
        marginTop: index === 0 ? 0 : PANEL.rowGap,
        borderRadius: 22,
        border: '2px solid rgba(187, 126, 255, 0.6)',
        backgroundImage:
          'linear-gradient(180deg, rgba(48, 16, 100, 0.72) 0%, rgba(22, 6, 52, 0.72) 100%)',
      }}
    >
      {groupNames.map((name, slot) => {
        const label = raffleNameForImage(name, metrics)
        const labelSize = fitSingleLine(
          label,
          [26, 24, 22, 20, 18, 16, 14],
          columnWidth - 40,
          metrics,
          2,
        )
        return [
          slot > 0 ? (
            <div
              key={`separador-${slot}`}
              style={{
                display: 'flex',
                width: 2,
                height: 78,
                backgroundColor: 'rgba(187, 126, 255, 0.45)',
              }}
            />
          ) : null,
          <div
            key={`numero-${slot}`}
            data-slot={slot}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: columnWidth,
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: labelSize,
                fontWeight: 800,
                letterSpacing: 2,
                color: COLORS.lilac,
              }}
            >
              {unbreakable(label)}
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: numberSize,
                fontWeight: 900,
                lineHeight: 1,
                ...gradientText(COLORS.white, COLORS.lilacLight),
              }}
            >
              {ticket.numbers[slot]}
            </div>
          </div>,
        ]
      })}
    </div>
  )
}

function ticketsPanel(input: PromoPosterInput, layout: PosterLayout): ReactElement {
  const { metrics } = input
  const { rows, remaining, total } = layout.panel
  const sample = input.mode === 'sample'
  const title = raffleNameForImage(PROMO_IMAGE_COPY.ticketsTitle, metrics)
  const notchTop = Math.round(layout.panel.height / 2 - PANEL.notch)

  return (
    <div
      key="boletas"
      data-zone="tickets"
      style={{
        position: 'absolute',
        left: SIDE,
        top: layout.panel.top,
        width: CONTENT_WIDTH,
        height: layout.panel.height,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: PANEL.padTop,
        borderRadius: 36,
        border: `3px solid ${COLORS.lilac}`,
        backgroundImage:
          'linear-gradient(180deg, rgba(58, 16, 120, 0.94) 0%, rgba(30, 8, 70, 0.96) 55%, rgba(20, 5, 48, 0.97) 100%)',
        boxShadow: '0 0 40px rgba(139, 61, 255, 0.6)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: PANEL.titleHeight,
        }}
      >
        {flankLine(130, 'left', COLORS.lime)}
        <div
          style={{
            display: 'flex',
            marginLeft: 24,
            marginRight: 24,
            fontSize: 56,
            fontWeight: 900,
            color: COLORS.white,
          }}
        >
          {unbreakable(title)}
        </div>
        {flankLine(130, 'right', COLORS.lime)}
      </div>
      {total > POSTER_VISIBLE_TICKETS ? (
        <div
          data-text="shown-of"
          style={{
            display: 'flex',
            alignItems: 'center',
            height: PANEL.subtitleHeight,
            fontSize: 32,
            fontWeight: 600,
            color: COLORS.lilacLight,
          }}
        >
          {unbreakable(PROMO_IMAGE_COPY.shownOf(rows, total))}
        </div>
      ) : null}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          marginTop: PANEL.gapAfterHeader,
        }}
      >
        {input.tickets.map((ticket, index) => ticketRow(ticket, index, input.groupNames, metrics))}
      </div>
      {remaining > 0 ? (
        <div
          data-text="remaining"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: PANEL.gapAfterRows,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              height: PANEL.remainingHeight,
              fontSize: 42,
              fontWeight: 900,
              color: COLORS.lime,
            }}
          >
            {unbreakable(PROMO_IMAGE_COPY.remaining(remaining))}
          </div>
          {(input.portalHint ? PROMO_IMAGE_COPY.portalHint : []).map((line) => (
            <div
              key={line}
              style={{
                display: 'flex',
                alignItems: 'center',
                height: PANEL.hintLineHeight,
                fontSize: 30,
                fontWeight: 600,
                color: COLORS.white,
              }}
            >
              {unbreakable(line)}
            </div>
          ))}
        </div>
      ) : null}
      {sample ? (
        <div
          data-text="sample-mark"
          style={{
            display: 'flex',
            alignItems: 'center',
            height: PANEL.sampleHeight,
            marginTop: PANEL.gapBeforeSample,
          }}
        >
          {flankLine(120, 'left', COLORS.lilac)}
          <div
            style={{
              display: 'flex',
              marginLeft: 18,
              marginRight: 18,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 4,
              color: COLORS.lilac,
            }}
          >
            {unbreakable(raffleNameForImage(PROMO_IMAGE_COPY.sampleMark, metrics))}
          </div>
          {flankLine(120, 'right', COLORS.lilac)}
        </div>
      ) : null}
      {/* Las muescas de una boleta de papel, en los dos costados. */}
      {(['left', 'right'] as const).map((side) => (
        <div
          key={`muesca-${side}`}
          style={{
            position: 'absolute',
            top: notchTop,
            ...(side === 'left' ? { left: -PANEL.notch - 3 } : { right: -PANEL.notch - 3 }),
            width: PANEL.notch * 2,
            height: PANEL.notch * 2,
            display: 'flex',
            borderRadius: PANEL.notch,
            backgroundColor: '#12042C',
            border: `3px solid ${COLORS.lilac}`,
          }}
        />
      ))}
    </div>
  )
}

function samplePill(metrics: FontMetrics): ReactElement {
  return (
    <div
      key="capsula-ejemplo"
      data-text="sample-pill"
      style={{
        position: 'absolute',
        top: SAMPLE_PILL.top,
        right: 24,
        height: SAMPLE_PILL.height,
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 18,
        paddingRight: 18,
        borderRadius: SAMPLE_PILL.height / 2,
        backgroundColor: 'rgba(11, 2, 32, 0.85)',
        border: `2px solid ${COLORS.lime}`,
        fontSize: 20,
        fontWeight: 800,
        letterSpacing: 3,
        color: COLORS.lime,
      }}
    >
      {unbreakable(raffleNameForImage(PROMO_IMAGE_COPY.sampleMark, metrics))}
    </div>
  )
}

/**
 * Comprueba lo que la imagen no puede dibujar mal. LANZA en vez de componer
 * algo engañoso: un afiche real vacío, filas que no son del total, una boleta a
 * la que le falta un número o un número que la rifa no tiene.
 */
export function assertPosterInput(input: PromoPosterInput): void {
  const { shown } = posterTicketSummary(input.total)
  if (!Number.isInteger(input.total) || input.total < 1) {
    throw new Error('La boleta promocional necesita al menos una boleta')
  }
  if (input.tickets.length !== shown) {
    throw new Error('Las filas no corresponden al total del conjunto')
  }
  if (input.groupNames.length !== 1 && input.groupNames.length !== 2) {
    throw new Error('Una boleta tiene uno o dos números')
  }
  for (const ticket of input.tickets) {
    if (ticket.numbers.length !== input.groupNames.length) {
      throw new Error('Cada boleta lleva todos los números de su rifa')
    }
    if (ticket.numbers.some((value) => !/^[0-9]{1,4}$/.test(value))) {
      throw new Error('Un número de boleta lleva de 1 a 4 cifras')
    }
  }
}

/** El árbol de la imagen. */
export function promoPosterImage(input: PromoPosterInput): ReactElement {
  assertPosterInput(input)
  const layout = posterLayout(input)
  if (layout.hero.height < HERO_MIN_HEIGHT) {
    throw new Error('La composición no deja sitio para el premio')
  }

  return createElement(
    'div',
    {
      'data-poster': input.mode,
      style: {
        display: 'flex',
        position: 'relative',
        width: WIDTH,
        height: HEIGHT,
        overflow: 'hidden',
        backgroundColor: COLORS.ink,
        fontFamily: PROMO_POSTER_FONT_FAMILY,
        color: COLORS.white,
      },
    },
    ...background(),
    ...confetti(layout.hero.top, layout.hero.height),
    hero(layout.hero.top, layout.hero.height, input.images.main),
    ...headerBlock(layout),
    layout.categories ? categoriesRow(input, layout.categories.top) : null,
    ticketsPanel(input, layout),
    input.mode === 'sample' ? samplePill(input.metrics) : null,
  )
}
