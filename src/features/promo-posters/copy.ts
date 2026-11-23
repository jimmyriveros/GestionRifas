/**
 * TODOS los textos de la boleta promocional, juntos (D-268;
 * `UX_COPY_GUIDELINES.md`, Anexo B).
 *
 * El glosario manda: **boleta promocional** es la imagen; **plantilla**, el
 * diseño del que nace; **versión**, cada guardado de esa imagen para una rifa,
 * como la de la lista general (D-237). Se dice **en uso**, no «activa», porque
 * «Activo» es lo que dice una cuenta de persona (BR-E14). Nunca «ganador»
 * (BR-L15), ni «enviado»: descargar guarda la imagen en el dispositivo y no
 * manda nada (BR-S14).
 *
 * PURO: lo leen las pantallas de los dos portales, las rutas de la imagen y la
 * composición.
 */

import type { PromoAssetSlot, PromoSampleCount, PromoTextField } from './rules'

function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many
}

/** Lo que se escribe DENTRO de la imagen. En mayúsculas lo pone la composición. */
export const PROMO_IMAGE_COPY = {
  ticketsTitle: 'Tus números',
  /** Solo con más de tres: «3 de tus 5 boletas». */
  shownOf: (shown: number, total: number) => `${shown} de tus ${total} boletas`,
  remaining: (count: number) =>
    count === 1 ? 'Tienes 1 boleta más.' : `Tienes ${count} boletas más.`,
  /** La indicación aprobada. El enlace va en el mensaje (Entrega 3), nunca en la imagen. */
  portalHint: ['Consulta todas tus boletas en tu portal.', 'El enlace está en el mensaje.'],
  /** La marca de la vista previa del Dueño: en la pantalla y en lo que se descarga (BR-Y39). */
  sampleMark: 'Datos de ejemplo',
} as const

const TEXT_LABELS: Record<PromoTextField, string> = {
  kicker: 'Texto sobre el nombre de la rifa',
  daily_label: 'Título de los premios diarios',
  weekly_label: 'Título de los premios semanales',
}

const SLOT_LABELS: Record<PromoAssetSlot, string> = {
  main: 'Ilustración del premio mayor',
  daily: 'Imagen de los premios diarios',
  weekly: 'Imagen de los premios semanales',
}

/** El portal administrativo: la gestión del Dueño (BR-Y33, BR-Y34). */
export const PROMO_STAFF_COPY = {
  title: 'Boleta promocional',
  description:
    'La imagen que reciben los clientes con sus números. Elige el diseño, cambia sus textos e imágenes y decide qué versión se usa.',
  /** En la ficha de la rifa. */
  cardTitle: 'Boleta promocional',
  cardStatusActive: (version: number) => `Versión ${version} en uso.`,
  cardStatusNone: 'Ninguna versión en uso todavía.',
  cardAction: 'Configurar boleta',
  /** Dónde se prepara la imagen real: el personal no ve clientes (D-198). */
  whereReal:
    'La imagen con las boletas de cada cliente la prepara su vendedor desde la ficha del cliente, con la versión en uso.',
  fromConfig:
    'El nombre de la rifa, sus premios y los números de cada cliente salen de la rifa y de sus ventas: aquí no se escriben.',
  closedRaffle: 'La rifa ya no está activa: su boleta promocional se puede ver, pero no cambiar.',
  onlyOwner: 'Solo el dueño configura la boleta promocional.',

  template: {
    title: 'Plantilla',
    name: 'Boleta morada',
    description:
      'El premio mayor arriba, las tarjetas de premios en el centro y hasta tres boletas del cliente abajo.',
    use: 'Usar esta plantilla',
    newFromTemplate: 'Nueva desde la plantilla',
    using: 'Creando...',
    created: (version: number) => `Creamos la versión ${version} desde la plantilla.`,
  },

  empty: {
    title: 'Esta rifa todavía no tiene boleta promocional',
    body: 'Empieza con la plantilla y adáptala a tu rifa. Nada se usa hasta que actives una versión.',
  },

  versions: {
    title: 'Versiones',
    noneActive:
      'Ninguna versión está en uso: los vendedores todavía no pueden preparar la imagen de sus clientes.',
    label: (version: number) => `Versión ${version}`,
    status: { active: 'En uso', draft: 'Borrador', used: 'Usada antes' },
    created: (date: string) => `Creada el ${date}`,
    copyOf: (version: number) => `Copia de la versión ${version}`,
    fromTemplate: 'Desde la plantilla',
    activeSince: (date: string) => `En uso desde el ${date}`,
    edit: 'Editar',
    view: 'Ver',
    duplicate: 'Duplicar',
    duplicating: 'Duplicando...',
    duplicated: (version: number, source: number) =>
      `Creamos la versión ${version}, una copia de la versión ${source}.`,
    activate: 'Activar',
  },

  activate: {
    title: (version: number) => `Activar la versión ${version}`,
    description:
      'Las próximas imágenes se prepararán con esta versión. Las que ya se descargaron no cambian, y esta versión ya no se podrá editar: para cambiarla, la duplicas.',
    confirm: 'Activar versión',
    pending: 'Activando...',
    done: (version: number) => `La versión ${version} quedó en uso.`,
    already: (version: number) => `La versión ${version} ya estaba en uso.`,
  },

  editor: {
    title: (version: number) => `Versión ${version}`,
    draftNotice: 'Borrador: los cambios no se usan hasta que actives esta versión.',
    lockedNotice: 'Esta versión ya se usó y no se cambia. Duplícala para hacer cambios.',
    activeNotice: 'Esta es la versión en uso: con ella se preparan las imágenes de los clientes.',
    textsTitle: 'Textos',
    imagesTitle: 'Imágenes',
    textLabel: (field: PromoTextField) => TEXT_LABELS[field],
    /** Si el texto se verá, según los premios de la rifa (BR-Y35). */
    textShown: {
      kicker: (shown: boolean) =>
        shown
          ? 'Se muestra: la rifa tiene un premio principal.'
          : 'No se muestra: la rifa no tiene un premio principal configurado.',
      daily_label: (count: number) =>
        count > 0
          ? `Se muestra: la rifa tiene ${count} ${plural(count, 'premio diario', 'premios diarios')}.`
          : 'No se muestra: la rifa no tiene premios diarios.',
      weekly_label: (count: number) =>
        count > 0
          ? `Se muestra: la rifa tiene ${count} ${plural(count, 'premio semanal', 'premios semanales')}.`
          : 'No se muestra: la rifa no tiene premios semanales.',
    },
    textPlaceholder: {
      kicker: 'Ejemplo: Premio mayor',
      daily_label: 'Ejemplo: Premios diarios',
      weekly_label: 'Ejemplo: Premios semanales',
    } satisfies Record<PromoTextField, string>,
    save: 'Guardar cambios',
    saving: 'Guardando...',
    saved: (version: number) => `Los cambios de la versión ${version} quedaron guardados.`,
    unsavedHint: 'La vista previa muestra lo guardado. Guarda los cambios para verlos en ella.',
    back: 'Volver a la boleta promocional',

    slotLabel: (slot: PromoAssetSlot) => SLOT_LABELS[slot],
    slotHelp: {
      main: 'Mejor con fondo transparente. Sin ella, la boleta lleva un fondo decorativo.',
      daily: 'Sin ella, la tarjeta lleva un dibujo de regalo.',
      weekly: 'Sin ella, la tarjeta lleva un dibujo de regalo.',
    } satisfies Record<PromoAssetSlot, string>,
    fileRule: 'PNG, JPG o WebP de hasta 4 MB.',
    withImage: 'Con imagen',
    withoutImage: 'Sin imagen',
    upload: 'Subir imagen',
    replace: 'Cambiar imagen',
    remove: 'Quitar imagen',
    uploading: 'Subiendo...',
    removing: 'Quitando...',
    uploaded: (slot: PromoAssetSlot) => `${SLOT_LABELS[slot]}: lista en la vista previa.`,
    removed: (slot: PromoAssetSlot) => `${SLOT_LABELS[slot]}: quitada.`,
    fileTooBig: 'La imagen pesa más de 4 MB. Elige una más liviana.',
    fileWrongType: 'Elige una imagen PNG, JPG o WebP.',
    fileUnreadable: 'No pudimos leer la imagen. Elige un archivo PNG, JPG o WebP.',
    fileTooSmall: 'La imagen es muy pequeña: elige una de al menos 200 píxeles de lado.',
  },

  preview: {
    title: 'Vista previa',
    badge: 'Datos de ejemplo',
    explanation:
      'Los números y la cantidad de boletas son de ejemplo. La imagen real lleva las boletas de cada cliente.',
    sampleLabel: 'Boletas de ejemplo',
    sampleOption: (count: PromoSampleCount) => (count === 1 ? '1 boleta' : `${count} boletas`),
    download: 'Descargar ejemplo',
    alt: (version: number, count: number) =>
      `Vista previa de la boleta promocional, versión ${version}, con ${count} ${plural(count, 'boleta', 'boletas')} de ejemplo`,
  },
} as const

/** El portal del vendedor: la imagen REAL de un cliente suyo (BR-Y35..BR-Y37). */
export const PROMO_SELLER_COPY = {
  title: 'Boleta promocional',
  description: 'La imagen con hasta tres de sus boletas de cada rifa, sin precios ni abonos.',
  noTickets:
    'Este cliente no tiene boletas asignadas en una rifa activa, así que no hay boleta promocional que preparar.',
  tickets: (count: number) => `${count} ${plural(count, 'boleta asignada', 'boletas asignadas')}`,
  noTemplate:
    'Esta rifa todavía no tiene una boleta promocional en uso. Pídele a quien administra la rifa que la active.',
  show: 'Ver boleta promocional',
  showAria: (raffle: string) => `Ver boleta promocional de ${raffle}`,
  hide: 'Ocultar boleta promocional',
  download: 'Descargar imagen',
  downloadNote: 'Descargar no envía nada: guarda la imagen en este dispositivo.',
  alt: (client: string, raffle: string) => `Boleta promocional de ${client} en ${raffle}`,
} as const

/** Lo que comparten las dos vistas previas. */
export const PROMO_PREVIEW_COPY = {
  loading: 'Preparando la imagen…',
  downloading: 'Descargando...',
  failed: 'No pudimos preparar la imagen. Suele ser algo pasajero.',
  retry: 'Reintentar',
} as const

/** Lo que responden las dos rutas de la imagen. Sin detalles técnicos (D-044). */
export const PROMO_API_COPY = {
  signIn: 'Inicia sesión para ver la imagen.',
  inactive: 'Tu cuenta no está activa.',
  forbidden: 'No tienes permiso para ver esta imagen.',
  invalid: 'La dirección de la imagen no es válida.',
  notFound: 'No encontramos esa imagen.',
  portalOff: 'La boleta promocional todavía no está disponible.',
  raffleInactive: 'La rifa ya no está activa: no hay boleta promocional que preparar.',
  noTemplate: PROMO_SELLER_COPY.noTemplate,
  noTickets: PROMO_SELLER_COPY.noTickets,
  failed: 'No pudimos preparar la imagen. Vuelve a intentarlo.',
} as const
