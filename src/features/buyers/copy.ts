import { formatCOP } from '@/lib/money'

/**
 * Todos los textos del portal del comprador y de los carritos del catalogo
 * (D-263), juntos, como pide `UX_COPY_GUIDELINES` (Anexo B).
 *
 * Le hablan a alguien que NO usa la aplicacion por dentro: llego por un enlace
 * de WhatsApp, quiere unas boletas y no sabe que es una cartera ni un vendedor
 * a cargo. Tres reglas propias, ademas de las de la guia:
 *
 *   · Añadir al carrito no reserva nada, y se dice. La reserva empieza cuando
 *     se envia la solicitud y dura lo que diga la base (15 minutos si nadie lo
 *     cambio).
 *   · Nada de lo que hay aqui es un texto juridico aprobado. Los terminos y el
 *     aviso de datos son BORRADORES y lo dicen en pantalla (BR-Y04).
 *   · Nunca se dice que el vendedor recibio el mensaje de WhatsApp ni que el
 *     pago llego: lo confirma el vendedor (BR-W08, BR-Y23).
 */

export function plural(count: number, one: string, many: string): string {
  return `${count.toLocaleString('es-CO')} ${count === 1 ? one : many}`
}

export const BUYER_COPY = {
  brand: 'Rifas',

  nav: {
    buy: 'Comprar',
    tickets: 'Mis boletas',
    account: 'Mi cuenta',
    sectionsLabel: 'Secciones de tu cuenta',
    logout: 'Cerrar sesión',
    internalPanel: 'Ir a mi panel de Rifas',
    greeting: (firstName: string) => `Hola, ${firstName}`,
    accountKind: 'Tu cuenta de comprador',
  },

  login: {
    title: 'Ingresa a tu cuenta',
    description: 'Con tu cuenta ves tus boletas y tus compras con cualquier vendedor.',
    identifierLabel: 'Correo o celular',
    identifierPlaceholder: 'ana@correo.com o 300 123 4567',
    identifierHint: 'Si escribes el celular sin indicativo, entendemos que es de Colombia.',
    passwordLabel: 'Contraseña',
    submit: 'Ingresar',
    submitting: 'Ingresando…',
    forgot: '¿Olvidaste tu contraseña?',
    noAccount: '¿Todavía no tienes cuenta?',
    register: 'Crear cuenta',
    invalid: 'El correo, el celular o la contraseña no coinciden. Revísalos e inténtalo de nuevo.',
    notConfirmed:
      'Todavía no confirmaste tu correo. Abre el enlace que te enviamos para terminar de crear tu cuenta.',
    resend: 'Enviar el correo otra vez',
    resent:
      'Si la cuenta está pendiente de confirmar, te enviamos otro correo. Revisa también la carpeta de spam.',
    noBuyerAccount:
      'Esta cuenta no tiene compras desde el catálogo. Si eres comprador, crea tu cuenta con otro correo.',
    linkExpired: 'El enlace no es válido o ya expiró. Pide otro desde aquí.',
    passwordUpdated: 'Tu contraseña se actualizó. Ingresa con ella.',
    keepCart: 'Tus boletas elegidas siguen guardadas en este teléfono.',
  },

  register: {
    title: 'Crea tu cuenta',
    description: 'Una sola cuenta para tus compras con cualquier vendedor.',
    nameLabel: 'Nombres',
    namePlaceholder: 'Ejemplo: María González',
    emailLabel: 'Correo',
    emailPlaceholder: 'ana@correo.com',
    emailHint: 'Te enviaremos un enlace para confirmarlo.',
    countryLabel: 'País del celular',
    phoneLabel: 'Celular',
    phoneHint: 'El vendedor lo usará para escribirte por WhatsApp. Por ahora no lo verificamos.',
    passwordLabel: 'Contraseña',
    passwordHint: 'Al menos 8 caracteres.',
    confirmLabel: 'Confirma la contraseña',
    termsLabel: 'Acepto los términos de las compras por catálogo',
    privacyLabel: 'Autorizo el tratamiento de mis datos para gestionar mis solicitudes y compras',
    marketingLabel: 'Quiero recibir novedades y promociones (opcional)',
    readTerms: 'Leer los términos',
    readPrivacy: 'Leer cómo se usan tus datos',
    draftNotice: 'Textos provisionales: todavía no tienen revisión legal.',
    submit: 'Crear cuenta',
    submitting: 'Creando tu cuenta…',
    haveAccount: '¿Ya tienes cuenta?',
    login: 'Ingresar',
    notIdentification:
      'Estos datos sirven para contactarte y para entrar a tu cuenta. No son una verificación de identidad.',
    doneTitle: 'Revisa tu correo',
    doneBody: (email: string) =>
      `Te enviamos un enlace a ${email} para confirmar tu cuenta. Ábrelo para seguir con tu compra.`,
    // La misma frase para todo el mundo: no dice si el correo ya tenía cuenta (BR-Y03).
    doneExisting:
      'Si ya tenías una cuenta con ese correo, no creamos otra: ingresa o recupera tu contraseña.',
    doneRecover: 'Recuperar mi contraseña',
    doneCart: 'Lo que elegiste quedó guardado en tu cuenta.',
    // Hay una sesión del personal abierta en este navegador (D-265): el registro
    // sigue pidiendo el correo y lo dice, para que nadie crea que está usando esa.
    internalSession: (email: string) =>
      `En este navegador está abierta la sesión de ${email}. La cuenta que crees aquí será otra, con el correo que escribas abajo.`,
    activateInstead: 'Si ese es tu correo, activa tu cuenta de comprador',
    passwordsDontMatch: 'Las contraseñas no coinciden.',
    acceptRequired:
      'Para crear la cuenta tienes que aceptar los términos y el tratamiento de tus datos.',
  },

  recovery: {
    title: 'Recupera tu contraseña',
    description: 'Escribe tu correo o tu celular y te enviaremos un enlace a tu correo.',
    submit: 'Enviar enlace',
    submitting: 'Enviando…',
    sent: 'Si existe una cuenta con ese dato, te enviamos un enlace para elegir una contraseña nueva. Revisa tu correo.',
    back: 'Volver a ingresar',
    newTitle: 'Elige tu contraseña nueva',
    newDescription: 'Desde ahora ingresarás con ella.',
    newLabel: 'Contraseña nueva',
    confirmLabel: 'Confirma la contraseña nueva',
    save: 'Guardar contraseña',
    saving: 'Guardando…',
    noSession: 'El enlace ya no sirve. Pide otro desde «¿Olvidaste tu contraseña?».',
  },

  welcome: {
    title: 'Tu correo quedó confirmado',
    description: 'Te llevamos a lo que estabas haciendo.',
    goCarts: 'Ver mis carritos',
    // Despues de elegir una contraseña nueva: no confirmo ningun correo.
    passwordTitle: 'Tu contraseña quedó guardada',
    goTickets: 'Ver mis boletas',
  },

  activate: {
    title: 'Activa tu cuenta de comprador',
    description:
      'Ya tienes acceso a Rifas. Con los mismos datos de ingreso puedes comprar desde los catálogos y ver tus compras.',
    note: 'Activarla no cambia tu acceso a tu panel ni le da a nadie acceso a tu organización.',
    // El correo se ENSEÑA: es el de la sesión abierta y no se cambia aquí (D-265).
    emailNote:
      'Tu cuenta de comprador usará este correo, el mismo con el que ingresas a Rifas. Si no es el tuyo, ingresa con otra cuenta.',
    submit: 'Activar mi cuenta de comprador',
    submitting: 'Activando…',
    // Quien llego aqui con su usuario interno puede no querer activarla: vuelve a
    // su panel, o sale para entrar con la cuenta de comprador de otra persona.
    otherAccount: 'Ingresar con otra cuenta',
  },

  account: {
    title: 'Mi cuenta',
    description: 'Tus datos de contacto y tu contraseña.',
    dataTitle: 'Tus datos',
    dataHint:
      'Si los cambias, los vendedores conservan los datos con los que les compraste. Escríbeles si necesitas que los actualicen.',
    emailHint: 'Para cambiar el correo, escríbele al vendedor que te atiende.',
    phoneLogin: 'Puedes ingresar con este celular.',
    phoneNotLogin: 'Este celular todavía no sirve para ingresar: confirma tu correo primero.',
    phoneConflict:
      'Otra cuenta ya ingresa con este celular, así que tú ingresas con tu correo. El celular sigue sirviendo para que te escriban.',
    phoneUnverified: 'No verificamos el celular: solo lo guardamos.',
    save: 'Guardar cambios',
    saving: 'Guardando…',
    saved: 'Los cambios fueron guardados.',
    securityTitle: 'Seguridad',
    securityDescription: 'Cambia la contraseña con la que ingresas.',
    privacyTitle: 'Tus autorizaciones',
    termsAccepted: (version: string) => `Aceptaste los términos (versión ${version}).`,
    privacyAccepted: (version: string) =>
      `Autorizaste el tratamiento de tus datos (versión ${version}).`,
    marketingLabel: 'Quiero recibir novedades y promociones',
    marketingHint: 'Es opcional y puedes cambiarlo cuando quieras.',
    marketingSaved: 'Guardamos tu preferencia.',
  },

  catalog: {
    add: 'Agregar al carrito',
    added: 'En tu carrito',
    remove: 'Quitar del carrito',
    adding: 'Agregando…',
    cartBar: (count: number) => plural(count, 'boleta en tu carrito', 'boletas en tu carrito'),
    viewCart: 'Ver carrito',
    notReserved:
      'Agregar al carrito no aparta ningún número. La reserva empieza cuando continúas al pago.',
    unavailable: 'Esta boleta ya no está disponible.',
    addFailed: 'No pudimos agregar la boleta. Revisa la conexión e inténtalo de nuevo.',
  },

  cart: {
    title: 'Tu carrito',
    listTitle: 'Carritos',
    listDescription: 'Lo que elegiste en cada catálogo. Cada carrito es de un vendedor y una rifa.',
    emptyTitle: 'Tu carrito está vacío',
    emptyDescription: 'Vuelve al catálogo y elige los números que te gusten.',
    emptyListTitle: 'No tienes carritos abiertos',
    emptyListDescription:
      'Cuando agregues boletas desde el catálogo de un vendedor, aparecerán aquí. Tus compras están en «Mis boletas».',
    seller: 'Vendedor',
    raffle: 'Rifa',
    ticketsLabel: 'Boletas',
    price: 'Precio de cada boleta',
    total: 'Total',
    count: (count: number) => plural(count, 'boleta', 'boletas'),
    available: 'Disponible',
    unavailable: 'No disponible',
    remove: 'Quitar',
    removeUnavailable: 'Quitar las no disponibles',
    removedUnavailable: (count: number) =>
      count === 0
        ? 'Todas siguen disponibles.'
        : `Quitamos ${plural(count, 'boleta', 'boletas')} no disponibles.`,
    backToCatalog: 'Volver al catálogo',
    catalogClosed:
      'Este catálogo ya no recibe compras. Escríbele al vendedor para saber si sigue vendiendo.',
    send: 'Continuar al pago',
    sending: 'Reservando tus boletas…',
    reservationNotice: (minutes: number) =>
      `Al continuar, reservamos estas boletas por ${minutes} minutos para que hagas el pago.`,
    localTitle: 'Lo que elegiste',
    unavailableTitle: 'Algunas boletas ya no están disponibles',
    unavailableBody:
      'Alguien las pidió o el vendedor ya las vendió. Revisa tu carrito: quítalas y continúa al pago otra vez. No cambiamos ningún número por otro.',
    blockNotice: (count: number) =>
      `Cada compra lleva hasta ${count.toLocaleString('es-CO')} boletas. Las demás siguen en tu carrito para la siguiente.`,
    syncing: 'Guardando en tu cuenta lo que elegiste…',
    synced: (count: number) => `Guardamos en tu cuenta ${plural(count, 'boleta', 'boletas')}.`,
    syncSkipped: (count: number) =>
      `${plural(count, 'boleta ya no estaba disponible', 'boletas ya no estaban disponibles')} y no se guardaron.`,
    syncFailed:
      'No pudimos guardar lo que elegiste. Sigue en este teléfono: vuelve a intentarlo en unos segundos.',
  },

  // El carrito de quien todavía no ingresó (D-266). Le habla a alguien que acaba de
  // elegir en un catálogo: qué eligió, cuánto cuesta, cómo seguir y cuándo empieza
  // la reserva. NO promete nada que no ocurrió: lo elegido no está reservado ni
  // se dice disponible, y crear la cuenta no envía la solicitud.
  anonymous: {
    subtitle: 'Revisa tus números antes de continuar.',
    steps: {
      label: 'Pasos de tu compra',
      // Solo lo oye un lector de pantalla, delante de cada paso.
      number: (step: number, total: number) => `Paso ${step} de ${total}: `,
      cart: 'Carrito',
      account: 'Tu cuenta',
      send: 'Pago',
    },
    raffleKicker: 'Rifa',
    sellerLine: (seller: string) => `Vendedor · ${seller}`,
    ticketKicker: (position: number) => `Boleta ${String(position).padStart(2, '0')}`,
    // «Quitar» ya existe (`cart.remove`); esto es lo que oye quien no la ve.
    removeSubject: (ticket: string) => ` la boleta ${ticket}`,
    priceSubject: 'Precio de esta boleta: ',
    chooseMore: 'Elegir más boletas',
    summaryTitle: 'Resumen de tu selección',
    summaryLine: (count: number, price: string) =>
      `${plural(count, 'boleta', 'boletas')} × ${price}`,
    currency: 'COP',
    continueTitle: 'Continúa con tu cuenta',
    continueBody: 'Para continuar al pago, crea una cuenta o ingresa.',
    createAndContinue: 'Crear cuenta y continuar',
    haveAccount: 'Ya tengo cuenta',
    accountBenefit: 'Podrás ver tus boletas y seguir tus compras.',
    notReservedTitle: 'Aún no están reservadas',
    notReservedBody:
      'La reserva empieza al continuar al pago. Después de ingresar verás el plazo antes de reservar.',
    savedHere: 'Tu selección está guardada en este navegador.',
    // Quitar se puede deshacer en el mismo sitio de la lista.
    removed: 'Quitaste la boleta',
    undo: 'Deshacer',
    undoSubject: (ticket: string) => ` (agregar otra vez la boleta ${ticket})`,
    emptyAction: 'Elegir boletas',
    barTotal: (count: number) => `Total · ${plural(count, 'boleta', 'boletas')}`,
    loading: 'Abriendo tu carrito…',
    // Lo que se anuncia al quitar o al deshacer (región `polite`).
    announceRemoved: (ticket: string, count: number, total: string) =>
      count === 0
        ? `Quitaste la boleta ${ticket}. Tu selección quedó vacía.`
        : `Quitaste la boleta ${ticket}. ${count === 1 ? 'Queda' : 'Quedan'} ${plural(count, 'boleta', 'boletas')}, ${total} en total.`,
    announceRestored: (ticket: string, count: number, total: string) =>
      `Volviste a agregar la boleta ${ticket}. Tienes ${plural(count, 'boleta', 'boletas')}, ${total} en total.`,
  },

  // El Checkout Layout (P02.1 Final Refinement V2.2, D-279): las tres etapas
  // de una compra desde un catálogo, iguales con sesión y sin ella. Le habla a
  // quien compra; el vendedor y la rifa se nombran, nunca «tu vendedora».
  // Nada de lo que dicen las dos primeras etapas reserva una boleta: la reserva
  // empieza al pulsar «Continuar al pago» y la crea la base (BR-Y13).
  checkout: {
    steps: {
      label: 'Pasos de tu compra',
      // Solo lo oye un lector de pantalla, delante y detrás de cada paso.
      number: (step: number, total: number) => `Paso ${step} de ${total}: `,
      done: ', completado',
      selection: 'Selección',
      account: 'Tu cuenta',
      payment: 'Pago',
    },
    back: {
      catalog: 'Volver al catálogo',
      selection: 'Volver a la selección',
      purchase: 'Volver a la compra',
    },
    selection: {
      title: 'Tu selección',
      subtitle: 'Revisa tus números antes de continuar.',
      raffleKicker: 'Rifa',
      sellerLine: (seller: string) => `Vendedor · ${seller}`,
      price: 'Precio de venta',
      remove: 'Quitar',
      chooseMore: 'Elegir más boletas',
      unavailable: 'Esta boleta ya no está disponible. Retírala para continuar.',
      conflict: (count: number) =>
        count === 1
          ? 'Una boleta dejó de estar disponible. Revisa tu selección.'
          : `${count.toLocaleString('es-CO')} boletas dejaron de estar disponibles. Revisa tu selección.`,
      removeUnavailable: 'Quitar las no disponibles',
      emptyTitle: 'Tu selección está vacía',
      emptyDescription: 'Elige nuevas boletas en el catálogo para continuar.',
      emptyAction: 'Elegir boletas',
      ticketsTitle: 'Boletas seleccionadas',
    },
    summary: {
      title: 'Resumen de tu selección',
      total: 'Total de tu compra',
      currency: 'COP',
      buyingAs: (name: string) => `Comprando como ${name}`,
      session: 'Sesión iniciada',
      notReserved: 'Tus boletas aún no están reservadas. La reserva empieza al continuar al pago.',
      reservationMinutes: (minutes: number) =>
        `Al continuar, reservamos tus boletas por ${minutes} minutos para que hagas el pago.`,
      showNumbers: 'Ver números seleccionados',
      continue: 'Continuar',
      continueToPay: 'Continuar al pago',
      reserving: 'Reservando tus boletas…',
      priceChanged:
        'Cambió el precio de las boletas de esta rifa. Revisa el nuevo total y vuelve a continuar.',
      closed:
        'Este catálogo ya no recibe compras. Escríbele al vendedor para saber si sigue vendiendo.',
    },
    account: {
      title: 'Tu cuenta',
      subtitle: 'Continúa sin perder tu selección.',
      chooseTitle: '¿Cómo quieres continuar?',
      chooseBody: 'Tu cuenta te permite consultar tus boletas y pagos.',
      login: 'Iniciar sesión',
      loginHint: 'Ya tengo una cuenta',
      register: 'Crear una cuenta',
      registerHint: 'Es mi primera compra',
      loginTitle: 'Inicia sesión',
      loginBody: 'Ingresa con la cuenta que ya tienes.',
      registerTitle: 'Crea tu cuenta',
      registerBody: 'Completa tus datos para consultar tus boletas.',
      noAccount: '¿Aún no tienes cuenta?',
      createAccount: 'Crear cuenta',
      haveAccount: '¿Ya tienes cuenta?',
      forgot: 'Olvidé mi contraseña',
      recoverTitle: 'Recupera tu acceso',
      recoverBody:
        'Escribe tu correo o tu celular y te enviaremos un enlace a tu correo. Al volver, seguirás con tu compra.',
      backToLogin: 'Volver a iniciar sesión',
      backToChoices: 'Ver otras opciones',
      sentTitle: 'Revisa tu correo',
      sentBody: (email: string) =>
        `Te enviamos un enlace de activación a ${email}. Activa tu cuenta para continuar con tu compra.`,
      sentNotReserved: 'Tus boletas aún no están reservadas.',
      // La misma frase para todo el mundo: no dice si el correo ya tenía cuenta (BR-Y03).
      sentExisting:
        'Si ya tenías una cuenta con ese correo, no creamos otra: inicia sesión o recupera tu contraseña.',
      resend: 'Reenviar correo',
      resending: 'Reenviando…',
      resent:
        'Si tu cuenta todavía no está activada, te enviamos otro enlace. Revisa también la carpeta de spam.',
      resendFailed: 'No pudimos pedir otro correo. Revisa la conexión e inténtalo de nuevo.',
      changeEmail: 'Cambiar correo',
      checkAgain: 'Ya activé mi cuenta',
      checking: 'Comprobando…',
      stillPending:
        'Todavía no vemos tu cuenta activada en este navegador. Si la activaste en otro teléfono, inicia sesión aquí para continuar.',
      readyTitle: '¡Tu cuenta está lista!',
      activatedTitle: '¡Cuenta activada!',
      readyBody: (firstName: string) =>
        `Hola, ${firstName}. Conservamos tus boletas. Ya puedes continuar con tu compra.`,
      readyNote: 'Tu reserva comenzará al continuar.',
      sessionExpired:
        'Tu sesión terminó. Inicia sesión otra vez para continuar: conservamos tu selección.',
      syncing: 'Guardando tu selección en tu cuenta…',
      activatedChoose: 'Tu cuenta está activada. Elige tu selección para continuar con tu compra.',
    },
    payment: {
      reserved: 'Tus boletas están reservadas.',
      direct: (seller: string) => `${seller} recibe el dinero directamente.`,
    },
  },

  submitted: {
    remaining: (count: number) => `Quedan ${plural(count, 'boleta', 'boletas')} en tu carrito.`,
    sendNext: 'Enviar las que quedan',
  },

  requests: {
    openTicketAria: (ticket: string) => `Ver la boleta ${ticket}`,
  },

  // «Cómo pagar», en el detalle de una solicitud (D-267, BR-Y31, BR-Y32). Lo lee
  // quien acaba de enviarla o vuelve a mirarla: dónde pagar, a quién y qué pasa
  // después. El pago se hace FUERA de Rifas y lo confirma el vendedor; copiar un
  // dato o abrir WhatsApp no registra nada, y ningún texto puede sugerirlo.
  payment: {
    accountsLabel: (seller: string) => `Cuentas de ${seller}`,
    // Los datos de cada cuenta. «Celular», y no «Teléfono», porque es la palabra
    // del portal del comprador (BR-Y03); el vendedor lo escribe en «Teléfono».
    fields: {
      phone: 'Celular',
      accountNumber: 'Número de cuenta',
      accountType: 'Tipo de cuenta',
      breb: 'Llave',
      other: 'Número o identificador',
      holder: 'Titular',
    },
    copy: {
      phone: 'Copiar celular',
      accountNumber: 'Copiar número de cuenta',
      breb: 'Copiar llave',
      other: 'Copiar identificador',
    },
    // Solo lo oye un lector de pantalla, detrás del botón: con dos cuentas de
    // Nequi, «Copiar celular» a secas no dice cuál (D-114).
    copySubject: (account: string, value: string) => ` de ${account}: ${value}`,
    // Solo después de que el portapapeles dijo que sí (D-116).
    copied: {
      phone: 'Celular copiado.',
      accountNumber: 'Número de cuenta copiado.',
      breb: 'Llave copiada.',
      other: 'Identificador copiado.',
    },
    copyFailed: 'No pudimos copiarlo. Selecciona el dato y cópialo a mano.',
  },

  tickets: {
    openAria: (ticket: string, raffle: string) => `Ver la boleta ${ticket} de ${raffle}`,
    // El mensaje con el que el comprador le escribe al vendedor por una boleta.
    contactMessage: (sellerFirstName: string, ticket: string, raffle: string) =>
      `Hola, ${sellerFirstName}. Te escribo por mi boleta ${ticket} de la rifa ${raffle}.`,
    title: 'Mis boletas',
    description: 'Tus boletas de todos los vendedores, con lo que llevas abonado.',
    emptyTitle: 'Todavía no tienes boletas',
    emptyDescription:
      'Aparecen cuando tu vendedor confirma tu compra, o cuando aceptas tus compras anteriores.',
    detailTitle: 'Detalle boleta',
    seller: 'Vendedor',
    raffle: 'Rifa',
    saleDate: 'Fecha de compra',
    price: 'Precio',
    paid: 'Abonado',
    pending: 'Saldo pendiente',
    payments: 'Abonos de esta boleta',
    paymentsEmpty:
      'Todavía no hay abonos registrados. Los registra el vendedor cuando recibe el dinero.',
    voided: 'Anulado',
    correctedToZero: 'Corregido a $0',
    ended: 'Ya no es tuya',
    endedReason: {
      released: 'El vendedor deshizo esta venta. Se conserva aquí como historia.',
      client_changed: 'El vendedor corrigió a quién se le vendió esta boleta.',
      cancelled: 'Esta boleta se anuló.',
    } as Record<string, string>,
    matches: 'Coincidencias con resultados',
    matchesEmpty: 'Esta boleta todavía no coincide con ningún resultado.',
    matchNote:
      'Una coincidencia no es un premio confirmado. El vendedor te confirmará lo que corresponda.',
    matchPrize: 'Premio relacionado',
    matchConflict: 'La fuente oficial publicó otro número. Requiere verificación.',
    contact: 'Escribirle al vendedor',
    // Las opciones de «Mostrar» (D-265), con «Todas» al final. No «Vigentes»:
    // «vigente» es la palabra de un premio (Anexo A). El historial son las que
    // dejaron de ser suyas —la insignia sigue diciendo «Ya no es tuya»—, no las
    // pagadas ni las de una rifa terminada.
    showCurrent: 'Mis boletas actuales',
    showHistory: 'Historial de boletas',
    emptyFilteredTitle: 'No hay boletas con estos filtros',
  },

  filters: {
    seller: 'Vendedor',
    raffle: 'Rifa',
    paymentStatus: 'Estado de pago',
    state: 'Estado',
    current: 'Mostrar',
    all: 'Todos',
    allFem: 'Todas',
    clear: 'Limpiar filtros',
    emptyFilteredDescription: 'Cambia o limpia los filtros para ver las demás.',
  },

  links: {
    title: 'Compras anteriores',
    description: (seller: string, organization: string) =>
      `${seller}, de ${organization}, dice que ya le compraste antes. Si aceptas, verás aquí esas compras.`,
    count: (count: number) =>
      'Según sus registros, le compraste ' + plural(count, 'boleta', 'boletas') + '.',
    phoneMatches: 'El celular que tiene registrado coincide con el tuyo.',
    phoneDiffers: 'El celular que tiene registrado no coincide con el tuyo.',
    accept: 'Sí, son mis compras',
    confirmTitle: (seller: string) => '¿Le compraste a ' + seller + '?',
    reject: 'No son mías',
    accepted: 'Ya ves esas compras en «Mis boletas».',
    rejected: 'Rechazamos la propuesta. No verás esas compras.',
    note: 'Acepta solo si de verdad le compraste a este vendedor.',
  },

  // ---------------------------------------------------------------------------
  // La experiencia unificada (D-272, BR-Y46..BR-Y58): «Mis boletas» como centro,
  // la compra en proceso con su etapa, el pago y el abono posterior. Para el
  // comprador, lo que envía ya no se llama «solicitud»: es una COMPRA en proceso
  // (Anexo A). Los nombres de las seis etapas viven en `constants.ts`.
  // ---------------------------------------------------------------------------
  purchase: {
    home: {
      description: 'Consulta tus compras y el estado de tus boletas.',
      confirmedMetric: 'Boletas confirmadas',
      pendingMetric: 'Saldo pendiente',
      inProcessTitle: 'Compras en proceso',
      closedTitle: 'Compras cerradas hace poco',
      confirmedTitle: 'Boletas confirmadas',
      emptyTitle: 'Aún no tienes boletas',
      emptyDescription: 'Elige tus números en el catálogo de tu vendedor para comenzar.',
      emptyWithProcess: 'Cuando tu vendedor confirme la compra, tus boletas aparecerán aquí.',
      findTickets: 'Buscar boletas',
      filterToggle: 'Filtrar boletas',
      sellerTickets: (count: number) => plural(count, 'boleta', 'boletas'),
      purchaseOf: (raffle: string, date: string) => `${raffle} · Compra del ${date}`,
    },
    // La insignia de la tarjeta de una compra en proceso: qué le toca a quién.
    cardHint: {
      awaiting_payment: 'Falta tu pago',
      reported: 'En revisión',
      attention: 'Revisa tu pago',
      expired: 'Cerrada',
      cancelled: 'Cerrada',
      confirmed: 'Lista',
    },
    cardSummary: (count: number, seller: string) =>
      `${plural(count, 'boleta', 'boletas')} · ${seller}`,
    openAria: (stage: string, seller: string) =>
      `Ver la compra ${stage.toLowerCase()} con ${seller}`,
    value: 'Valor de la compra',
    phrase: {
      awaiting_payment: (seller: string) => `Realiza el pago y envíale el comprobante a ${seller}.`,
      // Lo que sigue lo dice el bloque «¿Qué sucede ahora?», justo debajo de las etapas.
      reported: 'Ya indicaste que realizaste un pago.',
      confirmed: 'Tus boletas ya están en «Mis boletas».',
      attention: (seller: string) =>
        `${seller} todavía no ha confirmado tu pago. Escríbele para revisarlo.`,
      // El vendedor marcó «No encuentro el pago» (BR-Y70): se dice sin culpar a nadie.
      attentionNotFound: (seller: string) =>
        `${seller} no encuentra tu pago. Revisa tu comprobante y vuelve a enviárselo.`,
      expired: 'La reserva terminó sin un pago y las boletas volvieron al catálogo.',
      cancelledByBuyer: 'Cancelaste esta compra. Las boletas volvieron al catálogo.',
      // El vendedor dejó de vender antes de que hubiera un pago (BR-Y59).
      cancelledBySellerExit: (seller: string) =>
        `${seller} ya no recibe compras, así que esta compra se canceló. No tienes que pagar por ella.`,
      cancelledBySeller: (seller: string) =>
        `${seller} no te asignó las boletas de esta compra, así que no tienes que pagar por ellas.`,
    },
    steps: {
      label: 'Etapas de tu compra',
      pay: 'Pago',
      // Con el pago avisado y sin verificar: la etapa hecha no dice «Pago», que se
      // leería como una transferencia comprobada.
      payReported: 'Pago reportado',
      confirm: 'Confirmación',
      tickets: 'Mis boletas',
      done: 'Hecho',
      current: 'Etapa actual',
      upcoming: 'Pendiente',
    },
    // El bloque de «Por confirmar»: qué pasa ahora y qué le toca al comprador (nada).
    next: {
      title: '¿Qué sucede ahora?',
      body: (seller: string) =>
        `${seller} verificará tu pago. Cuando lo confirme, tus boletas aparecerán en Mis boletas y tu saldo se actualizará automáticamente.`,
      wait: 'Por ahora, solo debes esperar su confirmación.',
    },
    help: {
      toggle: '¿Cómo funciona mi compra?',
      items: [
        ['Pendiente de pago', 'Realiza el pago y envía el comprobante por WhatsApp.'],
        ['Por confirmar', 'Tu vendedor verifica el dinero que recibió.'],
        ['Compra confirmada', 'Tus boletas ya son tuyas; pueden tener saldo por pagar.'],
      ] as const,
      note: 'Rifas no recibe el dinero: le pagas directamente a tu vendedor.',
      more: 'Más ayuda sobre tu compra',
    },
    detail: {
      back: 'Mis boletas',
      seller: 'Tu vendedor',
      // V2-P-18 (D-287): el dinero de una boleta resuelta sin venta.
      refundPending: (seller: string) =>
        `${seller} indicó que te devolverá el dinero de esta boleta. Sigue protegida hasta que confirme la devolución.`,
      refundDone: (seller: string) =>
        `${seller} confirmó que te devolvió el dinero de esta boleta.`,
      total: 'Total',
      pendingTotal: 'Total por pagar',
      // D-281: lo que «Compra confirmada» dice del dinero de cada boleta.
      balance: 'Saldo pendiente',
      missing: (amount: string) => `Falta ${amount}`,
      info: 'Información de la compra',
      reference: 'Referencia',
      started: 'Iniciada',
      tickets: 'Boletas de la compra',
      reservedUntil: 'Tus boletas están reservadas hasta las',
      reservationEnded: 'La reserva terminó',
      // La fecha ya termina en «a. m.» o «p. m.»: la frase no lleva otro punto.
      // No dice «hasta»: al terminar el plazo nada se libera solo (BR-Y49).
      reviewUntil: (seller: string, date: string) =>
        `Tus boletas están protegidas mientras se revisa tu pago. ${seller} tiene plazo para revisarlo hasta el ${date}`,
      reviewOverdue:
        'El plazo de revisión terminó. Tus boletas siguen protegidas mientras se resuelve.',
      notFound:
        'Tus boletas siguen protegidas. Comprueba que la transferencia salió de tu cuenta y a la cuenta correcta; al reenviar el comprobante, tu compra vuelve a quedar por confirmar.',
      // Con el catálogo cerrado la protección SIGUE: desde la 0092 ni desactivar ni
      // suspender al vendedor libera la reserva de un pago avisado (BR-Y59).
      reviewCatalogClosed: (seller: string) =>
        `Tus boletas siguen protegidas. ${seller} no está recibiendo compras nuevas en este momento: escríbele para revisar tu pago.`,
      partial: (assigned: number, pending: number) =>
        `${plural(assigned, 'boleta ya es tuya', 'boletas ya son tuyas')}; ${plural(pending, 'sigue en proceso', 'siguen en proceso')}.`,
      lineStatus: {
        reserved: 'Reservada',
        expired: 'Sin reserva',
        assigned: 'Confirmada',
        returned: 'No asignada',
      },
      paidAfterExpiry: (seller: string) =>
        `¿Pagaste después de que venciera la reserva? Escríbele a ${seller}: si la boleta ya es de otra persona, no se puede recuperar.`,
    },
    actions: {
      payInstructions: 'Ver instrucciones de pago',
      cancel: 'Cancelar compra',
      contact: (seller: string) => `Escribirle a ${seller}`,
      viewTickets: 'Ver mis boletas',
      findOthers: 'Buscar otras boletas',
      retry: 'Volver a intentarlo',
      retrying: 'Revisando disponibilidad…',
      backToPurchase: 'Volver a la compra',
      backToTickets: 'Volver a Mis boletas',
      resendReceipt: 'Reenviar comprobante por WhatsApp',
    },
    cancel: {
      title: 'Cancelar compra',
      description: (count: number) =>
        count === 1
          ? 'Tu boleta volverá al catálogo y otra persona podrá comprarla. No se puede deshacer.'
          : `Tus ${count.toLocaleString('es-CO')} boletas volverán al catálogo y otra persona podrá comprarlas. No se puede deshacer.`,
      confirm: 'Cancelar compra',
      keep: 'Conservar compra',
      pending: 'Cancelando…',
      done: 'Cancelaste la compra. Las boletas volvieron al catálogo.',
      outcome: {
        already_cancelled: 'Esta compra ya estaba cancelada.',
        declared:
          'Ya indicaste que pagaste esta compra, así que no se puede cancelar desde aquí. Escríbele a tu vendedor.',
        has_assigned:
          'Tu vendedor ya te asignó boletas de esta compra. Escríbele para revisar lo que falta.',
        expired: 'La reserva de esta compra ya terminó: no queda nada por cancelar.',
        closed: 'Esta compra ya está cerrada.',
        not_found: 'No encontramos esta compra.',
      } as Record<string, string>,
    },
    retry: {
      notFound: 'No encontramos esta compra.',
      catalogClosed:
        'El catálogo de este vendedor ya no recibe compras. Escríbele para saber si sigue vendiendo.',
      nothing: 'Esta compra no tiene boletas para volver a elegir.',
      noneAvailable:
        'Estas boletas ya no están disponibles. Busca otras en el catálogo: no cambiamos ningún número por otro.',
      done: (added: number, unavailable: number) =>
        unavailable === 0
          ? `Pusimos ${plural(added, 'boleta', 'boletas')} en tu carrito. Revísalas y continúa al pago.`
          : `Pusimos ${plural(added, 'boleta', 'boletas')} en tu carrito; ${plural(unavailable, 'ya no estaba disponible', 'ya no estaban disponibles')}.`,
    },
    checkout: {
      title: 'Realiza tu pago',
      description: (seller: string) => `Transfiere a una de las cuentas de ${seller}.`,
      summary: (count: number, seller: string) =>
        `${plural(count, 'boleta', 'boletas')} · ${seller}`,
      ticketsToggle: 'Ver boletas de la compra',
      moreTickets: (count: number) => `y ${count.toLocaleString('es-CO')} más`,
      accountsTitle: '¿A dónde transfiero?',
      notice: (seller: string) =>
        `Rifas no recibe el dinero. ${seller} verifica el pago y registra lo que recibió.`,
      justStarted: 'Tu compra quedó guardada y tus boletas están reservadas.',
      paidTitle: '¿Ya realizaste el pago?',
      paidHint: 'Abre WhatsApp, adjunta el comprobante y envía el mensaje.',
      sendReceipt: 'Enviar comprobante por WhatsApp',
      resendReceipt: 'Abrir WhatsApp otra vez',
      receiptNote: 'Abrir WhatsApp no envía nada por ti ni registra tu pago.',
      question: 'Tengo una pregunta',
      later: 'Continuar más tarde',
      declared: (seller: string) =>
        `Ya indicaste que pagaste. ${seller} tiene que verificarlo; tu saldo cambia cuando lo registre.`,
      noAccountsTitle: 'No hay cuentas disponibles.',
      noAccounts: (seller: string) =>
        `Escríbele a ${seller} para saber cómo pagarle. No transfieras a una cuenta que no te confirme.`,
      accountsError: (seller: string) =>
        `No pudimos cargar las cuentas de ${seller}. Tu compra sigue guardada: vuelve a intentarlo en unos segundos.`,
      closedCatalog: (seller: string) =>
        `El catálogo de ${seller} ya no recibe compras. Escríbele antes de pagar.`,
      noWhatsapp: (seller: string) =>
        `${seller} no tiene WhatsApp registrado en Rifas, así que no podemos abrir el chat desde aquí.`,
      notPayable: 'Esta compra ya no espera un pago.',
      outcome: {
        expired:
          'La reserva de esta compra ya terminó, así que tu aviso no quedó registrado. Escríbele a tu vendedor antes de transferir.',
        limit:
          'Ya tienes varias compras en revisión con este vendedor. Espera a que confirme alguna o escríbele.',
        closed: 'Esta compra ya está cerrada.',
        not_found: 'No encontramos esta compra.',
        seller_inactive:
          'Este vendedor no está recibiendo pagos en Rifas en este momento, así que tu aviso no quedó registrado. Escríbele antes de transferir.',
      } as Record<string, string>,
    },
    // Los mensajes de WhatsApp. El del comprobante lo envía el comprador, y dice
    // lo que él declara; el valor es el de la compra, nunca «pagué tanto»: la
    // aplicación no sabe cuánto transfirió (BR-Y53).
    whatsapp: {
      receipt: (input: {
        sellerShortName: string
        raffleName: string
        numbers: string[]
        more: number
        value: string
        reference: string
      }) =>
        [
          `Hola, ${input.sellerShortName}. Realicé un pago para mi compra de boletas.`,
          '',
          `Rifa: ${input.raffleName}`,
          `Boletas: ${input.numbers.join(', ')}${input.more > 0 ? ` y ${input.more.toLocaleString('es-CO')} más` : ''}`,
          `Valor de la compra: ${input.value}`,
          `Referencia: ${input.reference}`,
          '',
          'Adjunto el comprobante para que puedas verificar el pago. ¡Gracias!',
        ].join('\n'),
      question: (input: { sellerShortName: string; raffleName: string; reference: string }) =>
        `Hola, ${input.sellerShortName}. Tengo una pregunta sobre mi compra ${input.reference} de la rifa ${input.raffleName}.`,
      installment: (input: {
        sellerShortName: string
        raffleName: string
        ticket: string
        pending: string
      }) =>
        `Hola, ${input.sellerShortName}. Realicé un abono para mi boleta ${input.ticket} de la rifa ${input.raffleName}. Saldo antes del abono: ${input.pending}. Adjunto el comprobante para que puedas verificarlo.`,
    },
    installment: {
      title: 'Realizar un abono',
      description: (seller: string) => `Transfiere a una de las cuentas de ${seller}.`,
      balanceLabel: 'Saldo de tu boleta',
      action: 'Realizar un abono',
      back: 'Volver a la boleta',
      declared: (seller: string) =>
        `Indicaste un abono de esta boleta. Tu saldo cambia cuando ${seller} lo registre.`,
      paid: 'Esta boleta ya está pagada.',
      outcome: {
        paid: 'Esta boleta ya está pagada.',
        limit:
          'Ya tienes varios abonos en revisión con este vendedor. Espera a que registre alguno o escríbele.',
        not_found: 'No encontramos esta boleta.',
        seller_inactive:
          'Este vendedor no está recibiendo pagos en Rifas en este momento, así que tu aviso no quedó registrado. Escríbele antes de transferir.',
      } as Record<string, string>,
    },
    ticket: {
      value: 'Valor',
      paid: 'Abonado',
      missing: 'Falta',
      balance: 'Saldo pendiente',
      toPay: 'Te falta por pagar',
      progressLabel: (percentage: number) => `${percentage} % abonado`,
      paymentState: 'Estado del pago',
      history: 'Abonos de esta boleta',
    },
    buy: {
      title: 'Comprar',
      description: 'Cada catálogo es de un vendedor. Elige tus números y continúa al pago.',
      cartsTitle: 'Tu carrito',
      cartsHint: 'Elegir boletas no las reserva: la reserva empieza al continuar al pago.',
      catalogsTitle: 'Catálogos de tus vendedores',
      openCatalog: 'Ver catálogo',
      continueCart: 'Revisar y continuar',
      emptyTitle: 'Todavía no tienes un catálogo para comprar',
      emptyDescription:
        'Pídele a tu vendedor el enlace de su catálogo. Cuando compres, aparecerá aquí para volver cuando quieras.',
    },
    loading: 'Cargando tus boletas…',
    errorTitle: 'No pudimos cargar esta pantalla',
    errorDescription: 'Suele ser algo pasajero. Vuelve a intentarlo en unos segundos.',
  },

  legal: {
    draftTitle: 'Texto provisional',
    draftBody:
      'Este texto es un borrador para probar la aplicación. Todavía no tiene revisión legal y no es el texto definitivo.',
  },

  errors: {
    generic: 'Algo no salió bien. Revisa la conexión e inténtalo de nuevo.',
    session: 'Tu sesión terminó. Vuelve a ingresar.',
  },
} as const

export function cartTotalText(count: number, price: number): string {
  return formatCOP(count * price)
}
