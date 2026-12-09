# ESTADO DE LAS FASES

Estado del producto y registro de lo entregado por fase. El relevo del último agente, el arranque y
las advertencias operativas viven en [`HANDOFF.md`](HANDOFF.md); no se duplican aquí.

- **Actualizado:** 2026-12-09: **rama candidata `release/rifas-2026-next`, PUBLICADA EN GITHUB SIN DESPLIEGUE; el
  producto no cambia** (encargos del dueño «Publicación controlada y preparación de la próxima versión» y «publicar la
  rama para la auditoría de ChatGPT»; **D-302**; sin código funcional, migraciones, merge, PR ni despliegue; `vercel.json`
  deja de desplegar `release/*`, I-252). (1) **Funcionalidades:** ninguna nueva. La rama parte de `69cef75` (U00.1),
  que contiene todas las ramas locales y remotas salvo una obsoleta, y lleva un commit de relevo: 84 commits por delante
  de `origin/main` (`1c7cfc4`) y 0 por detrás. (2) **Pruebas:** ninguna suite (crear una rama no la pide, D-291);
  integridad, ascendencia, escaneo de secretos de todo el historial, automatizaciones y bases en solo lectura (QA en la
  `0104`, leída; la habitual, detenida: su `0100` es heredada). (3) **Migraciones:** ninguna; producción sigue en la
  `0084` (heredado). (4) **Variables:** ninguna nueva. (5) **Pendiente:** **I-251, prioritaria** (datos personales reales ya
  publicados; el dueño mantiene el repositorio público por ahora). La rama se publicó tras revisar sus 128 imágenes y
  su texto nuevo, sin ningún despliegue en Vercel y con `main` y producción intactos. (6) **Antes de seguir:** `HANDOFF.md` §1.d, el inventario y la guía para auditar esta
  versión.
- **Antes, el 2026-12-08:** **B05.6 — I-247, texto agrandado y reflujo; B05.6 sigue en `READY_FOR_REVIEW`, solo en
  local, y el motor, apagado por omisión** (encargo del dueño tras `a0dbda0`, con autorización para corregirlo también
  sin el motor; **D-301, punto 16**; misma rama; sin push, merge ni despliegue). (1) **Funcionalidades:** con el texto
  al 150 y al 200 % y a 320, 375 y 390 px, la venta, sus opciones, la revisión, el éxito y el abono se adaptan **con el
  motor y sin él**: filas que pasan a dos líneas, botones que crecen en alto, cifras del éxito apiladas, el precio de la
  boleta bajo sus números; nada se achica ni se oculta (B05.6-X.4 sin cambio). Sin el motor y al 100 %, solo dos
  arreglos: el foco con Tab ya no queda bajo la barra inferior (WCAG 2.4.11) y la boleta ya no se corre 7 px. Guía
  manual al día. (2) **Pruebas:** sonda antes (hasta 196 px fuera) y después (0); E2E nueva apagado 4/4, laboratorio
  6/6 y `on` 4/4; reversos ❌ (completo, apagado 3 y laboratorio 3; foco 2/2); WebKit apagado y laboratorio 2/2 cada
  uno; `qa:affected` (14 archivos, motor apagado): unitarias **874 ✅** y **suite completa** de navegador **1.219 ✅, 1 ❌**, 100 omitidas: el fallo era de la propia E2E nueva (medía el éxito antes de que su botón principal quedara listo); corregida la prueba, aislada ×3 **6/6** y en laboratorio **2/2**;
  `verify` ✅ **2.794/2.794**; sin pruebas de base (ninguna afectada). (3) **Migraciones:** ninguna; la habitual sigue en la
  `0100`, sin tocar. (4) **Variables:** ninguna nueva. (5) **Pendiente:** la revisión manual consolidada del dueño
  (guía, no ejecutada), con el texto grande del sistema en un teléfono de verdad; **I-248** (WebKit: un campo de monto
  enfocado bajo la navegación, abierta); Safari en un iPhone, Firefox, I-243 e I-148 abiertas, publicar y encender el
  motor fuera de local. (6) **Antes de seguir:** §15 de `ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`; U01.1 y los
  generadores promocionales no están autorizados.
- **Antes, el mismo día:** **B05.6 — conformidad tipográfica; B05.6 sigue en `READY_FOR_REVIEW`, solo en local, y
  el motor, apagado por omisión** (encargo del dueño tras `9079152`; **D-301, punto 15**; misma rama; sin push, merge ni
  despliegue). (1) **Funcionalidades:** la tipografía de la venta y el pago, por **roles de uso** `type-*` en la
  extensión versionada **B05.6-X.4** del registro (once roles; siete de B03-T reutilizados tal cual, el número de
  boleta del Playground y seis variantes compactas medidas a 320, 375 y 390 px). Geist Sans sin cambio; `registry.json`
  sin cambio. **Solo con el motor**: sin él la clase no tiene regla y la tipografía legacy queda exacta. Sustituye la
  conclusión de la decisión D. Guía manual al día. (2) **Pruebas:** `verify:fast` ✅ 2.793 (+9); E2E nueva
  en cinco anchos: apagado, laboratorio y `on` 2/2 cada uno, tres reversos ❌; `qa:affected` (motor apagado, 50
  archivos) **514 ✅, 0 ❌**; `brand-components.spec.ts` entera en laboratorio **74 ✅**; arreglo del botón principal (sin rol) y la E2E nueva
  repetida; `verify` ✅ **2.794/2.794**; sin
  pruebas de base (ninguna afectada). (3) **Migraciones:** ninguna; la
  habitual sigue en la `0100`, sin tocar. (4) **Variables:** ninguna nueva. (5) **Pendiente:** la revisión manual del
  dueño (guía, no ejecutada); el texto al 200 % en el teléfono, que ya se salía sin el motor y con él más (I-247,
  seguimiento de composición propuesto); Safari en un iPhone, Firefox, I-243 e I-148 abiertas, publicar y encender el motor fuera
  de local. (6) **Antes de seguir:** §14 de `ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`; U01.1 y los
  generadores promocionales no están autorizados.
- **Antes, el mismo día:** **B05.6 — decisiones visuales A–E del dueño; B05.6 sigue en `READY_FOR_REVIEW`, solo
  en local, y el motor, apagado por omisión** (revisión del dueño de `10c2379`: «APTO CON OBSERVACIONES»; **D-301,
  punto 14**; misma rama; sin push, merge ni despliegue). (1) **Funcionalidades:** todo **solo con el motor**, sin
  cambio con él apagado: **A**, sin sombras nuevas en el pago (ya se cumplía; ahora lo mide una prueba); **B**, la
  boleta sin muescas (`--ui-ticket-notch`; venían de la Ticket Card de P02.1, no del prototipo B05); **C**, las cuatro
  cifras principales de dinero en el color del texto, no en el de la identidad (`--ui-money-emphasis`); **D**, la
  tipografía se conserva (ningún tamaño de la familia de pago coincide con un rol aprobado); **E**, en el teléfono
  «⋯» —o la X de un abono— sube a la fila de los números de la boleta (`--ui-ticket-options-row`,
  `--ui-ticket-price-span`) y el estado queda debajo. Guía manual al día. (2) **Pruebas:** `verify:fast` ✅ 2.784; E2E
  nueva a 320, 375 y 390 px: apagado, laboratorio y `on` 2/2 cada uno, reverso ❌ 2/2; `qa:affected` (motor
  apagado, 50 archivos) **511 ✅, 1 ❌** —`realtime-sync.spec.ts:928`, latencia en la página del comprador (sin nada
  cambiado), aislada 3/3—; `brand-components.spec.ts` entera en laboratorio **72 ✅**; `verify` ✅ **2.784/2.784**; sin
  pruebas de base (ninguna pedida). (3) **Migraciones:** ninguna; la habitual sigue en la `0100`, sin tocar. (4)
  **Variables:** ninguna nueva. (5) **Pendiente:** la revisión manual del dueño (guía, no ejecutada), confirmar la
  lectura de B, Safari en un iPhone, Firefox, I-243 e I-148 abiertas, publicar y encender el motor fuera de local.
  (6) **Antes de seguir:** §13 de `ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`; U01.1 y los generadores
  promocionales no están autorizados.
- **Antes, el 2026-12-07 por la noche:** **B05.6 — cierre de pendientes de conformidad; B05.6 sigue en
  `READY_FOR_REVIEW`, solo en local, y el motor, apagado por omisión** (revisión del dueño de `ca6008f`: «APTO CON
  OBSERVACIONES»; **D-301, adenda, puntos 11 a 13**; misma rama; sin push, merge ni despliegue). (1) **Funcionalidades:**
  comparación de los 15 escenarios de `designs/Rifas_Seller_Experience_V2_1_B05` con las pantallas reales; dos
  incumplimientos corregidos **solo con el motor** —los siete diálogos de pago y venta y el panel de opciones de una
  boleta, de 16 a 14 px (`--ui-task-dialog-radius`); sus opciones, de 9 a 8 px (`--ui-option-radius`)—, sin cambio con
  el motor apagado; cinco diferencias de la referencia esperan la decisión del dueño (relieve en el pago, muescas,
  color de las cifras, tamaños de títulos y números, «⋯» en el teléfono); sin diferencia funcional importante. **Arreglo
  de `FocusReveal`** (también sin motor): ya no devuelve al campo enfocado a quien desplazó el contenedor mientras su
  anillo crecía. Guía manual ampliada (teléfono por HTTPS en la red de la casa, cuatro identidades, dinero). (2)
  **Pruebas:** regresión de `qa:affected` para los radios (motor apagado, 50 archivos) **505 ✅, 1 ❌** —«Premios», del
  producto: el desplazamiento de `FocusReveal`, 4 de 5 aislada; tras el arreglo, 3/3—; FocusReveal nuevas 12/12;
  reverso ❌; Chromium (control), teclado entero 11/11; **WebKit automatizado** (por HTTPS en 127.0.0.1: aplica el HSTS
  de la aplicación sobre HTTP), motor apagado: I-244, I-245, I-246 y la barra inferior del teléfono ✅, salvo una
  pestaña que es un enlace (Tab no llega a enlaces en WebKit); laboratorio (barras, campos, diálogos, movimiento reducido, desbordes, barra del sistema y contexto de pago en 4 × 2, ocho combinaciones en los cuatro portales, radios): **15/15**; **Firefox no arranca en este
  equipo**. Alcance de `FocusReveal` según `qa:affected`, **163/163** (14 archivos); `verify` ✅, **2.782/2.782**; sin pruebas de base (ninguna pedida). (3) **Migraciones:** ninguna; la habitual sigue en la `0100`, sin tocar. (4) **Variables:**
  ninguna nueva. (5) **Pendiente:** la revisión manual del dueño (guía `B05.6_GUIA_REVISION_MANUAL.md`, no ejecutada),
  Safari en un iPhone de verdad, Firefox, las cinco diferencias A–E, I-243 e I-148 abiertas, publicar y encender el
  motor fuera de local. (6) **Antes de seguir:** §12 de `ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`; U01.1 y los
  generadores promocionales no están autorizados.
- **Antes, el mismo día:** **B05.6 — Design System Conformance, `READY_FOR_REVIEW`, solo en local; el motor sigue
  apagado por omisión** (Rifas UX Evolution / Design System; **D-301**; rama `feature/b05-6-design-system-conformance`,
  desde `a11e7f5`; sin push, merge ni despliegue). (1) **Funcionalidades:** **A** — con el motor, la raíz lleva como
  `theme-color` el lienzo de la identidad y el manifiesto, el lienzo claro de la identidad configurada (nunca la cookie
  del laboratorio); «Mi cierre de cuentas» del vendedor y la cuenta de un integrante, en **contexto de pago**; la
  pestaña activa de `Tabs` y las opciones de `TicketOptionsMenu` y `ResolveWithoutSaleDialog`, con tokens. **B**, con
  el motor apagado **y** encendido, por autorización expresa del dueño — **I-244**: la campana se recorre con las
  flechas, `Intro` y `Escape`; **I-245**: la fila de tabla que se abre con el teclado y la opción de una lista muestran
  su contorno; **I-246**: lo enfocado con el teclado dentro de algo que se desplaza se trae entero (`FocusReveal`) y las
  pestañas de reportes llevan su contorno por dentro. **C** — los cuatro portales en las ocho combinaciones de
  identidad y apariencia, medidos: la misma identidad, barra del sistema, letra y botón principal, y la intensidad de
  cada contexto; sin desborde a 320/390/768/1440; **ningún incumplimiento visual** que corregir. Sin cambios de flujos,
  reglas, estados, cálculos, permisos, privacidad, textos, APIs, RPC ni datos. (2) **Pruebas:** arranque CRITICAL, `test:db` **1.876 ✅** (1 omitida) y `verify` ✅; motor apagado: la huella nueva
  de B05.6, tomada **antes** del cambio, y las de B05.1 a B05.5, **idénticas**; rutas estáticas idénticas (9);
  laboratorio: los 4 archivos de marca y teclado **104 ✅, 0 ❌** (antes, 4 ❌ corregidos: tres de la prueba y un recorte
  de foco del producto, «Editar precio», por la transición de `Button`); `on` **10/10**; reverso: 4 unitarias y 5 E2E
  fallan sin las correcciones; E2E completa con el motor apagado **1.205 ✅, 1 ❌** —la huella nueva, por los datos de la
  suite (el selector de rifa); medida ya sin depender de ellos, 2/2 con y sin selector—, I-243 e I-148 pasaron;
  `verify` final ✅, **2.779/2.779** unitarias. Solo Chromium.
  (3) **Migraciones:** ninguna; la base habitual sigue en la `0100`, sin tocar. (4) **Variables:** las de B04.1
  (`RIFAS_BRAND_ENGINE`, `RIFAS_BRAND_THEME`); ninguna nueva; la bandera del portal del comprador sigue independiente
  del motor. (5) **Pendiente:** la revisión manual del dueño con la guía preparada (`B05.6_GUIA_REVISION_MANUAL.md`, no
  ejecutada); **Safari y Firefox sin probar** (Playwright pide WebKit 2336 y Firefox 1538; no instalados, sin
  autorización de descarga); las referencias HTML del vendedor B05 no están en `designs/`; I-242 (4), las plantillas
  promocionales, aparte; I-243 e I-148 abiertas; publicar las tres correcciones de teclado y foco y encender el motor
  fuera de local, decisiones del dueño. (6) **Antes de seguir:** leer `ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`
  §1–§5 y §9; U01.1 y lo que siga a B05.6 no están autorizados. Detalle: ese documento y `TEST_RESULTS`, «B05.6».
- **Antes, el mismo día:** **B05.5 — Management Experience & Design System Adoption, `READY_FOR_REVIEW`, solo en
  local y apagado por omisión** (Rifas UX Evolution / Design System; **D-300**; rama `feature/b05-5-management-experience`,
  desde `fa50b95`; sin push, merge ni despliegue). (1) **Funcionalidades:** casi todo el portal del dueño y del
  administrador ya cumplía por herencia (B05.1–B05.4); con el motor, el **selector de modo de creación**
  (`CreationModeSwitch`, I-242 punto 5) toma los papeles de navegación —carril de tarjeta opaca, el modo que se ve en
  la navegación seleccionada con el texto de marca y el relieve— con cinco tokens `--ui-segmented-*` que retiran 5
  valores a mano; la **cuenta de un vendedor** (`/owner/settlements/[sellerId]`) pasa a **contexto de pago**
  (intensidad 0, sin luz, patrón ni franja) y el resto del portal sigue operativo (0,25); el **foco** de 3 px llega
  desde la pieza de origen a los enlaces de celda, los botones de orden, las filas seleccionables, el menú lateral, la
  barra inferior, las tarjetas de boleta, las pestañas de reportes, las opciones del traspaso, las tarjetas de
  configuración, las fichas enlazadas, las ejecuciones y la lista de cuentas —**por dentro** donde un borde con
  desplazamiento lo recortaría—; son piezas compartidas, así que el vendedor gana el mismo foco con el motor. Dueño y
  administrador, mismo diseño. Sin cambios de flujos, reglas, estados, cálculos, permisos, textos, notificaciones ni
  datos. (2) **Pruebas:** motor apagado: la huella nueva del portal del dueño, tomada antes del cambio, y las
  anteriores, **idénticas**; laboratorio: los tres archivos de marca **93 ✅, 0 ❌** (ocho combinaciones, paridad con el
  administrador, foco a 390 y 1440 en claro y oscuro, sin desborde a cuatro anchos); `on` **3/3**; las unitarias nuevas
  fallan con el código anterior (5); E2E completa con el motor apagado **1.200 ✅, 2 ❌**, 96 omitidas —I-148 (3/3 aislada)
  y la huella nueva por los datos de la suite (la prueba ya fija la rifa; 3/3)—; sin pruebas de base; `verify` final ✅,
  **2.764/2.764** unitarias. Corregidos, de la prueba y del sistema de pruebas: un cuelgue de Playwright al cerrar el
  contexto con capturas en la traza y una prueba que dependía del orden de la suite. (3) **Migraciones:** ninguna; la base habitual sigue en la `0100`, sin tocar.
  (4) **Variables:** las de B04.1 (`RIFAS_BRAND_ENGINE`, `RIFAS_BRAND_THEME`); ninguna nueva. (5) **Pendiente:** I-242
  (el `theme-color` de la raíz y el manifiesto —B05.6— y las plantillas promocionales —aparte—); I-243 abierta; I-244;
  **I-245**, nueva y anterior a la fase: sin motor, la fila seleccionable de una tabla no muestra su foco; **I-246**,
  nueva y anterior: en el teléfono, Chromium no trae a la vista con Tab una pestaña de reportes a medias; la cuenta del
  vendedor con equipo, todavía operativa (B05.6); el selector de modo y la cuenta como pantalla de pago, decisiones del
  dueño; un teléfono real antes de encender el motor. (6) **Antes de seguir:** leer
  `ux-evolution/B05.5_MANAGEMENT_EXPERIENCE.md` §2–§5 y §11–§13; B05.6 y U01.1 no están autorizadas. Detalle: ese
  documento y `TEST_RESULTS`, «B05.5».
- **Antes, el mismo día:** **B05.4 — Buyer Experience & Design System Adoption, `READY_FOR_REVIEW`, solo en local
  y apagado por omisión** (Rifas UX Evolution / Design System; **D-299**; rama `feature/b05-4-buyer-experience`, desde
  `9ba886a`; sin push, merge ni despliegue). (1) **Funcionalidades:** con el motor, el portal del comprador va sobre la
  **tarjeta opaca de la identidad** (no vidrio: importes, formularios y textos legales; sin escena detrás); ocho tokens
  `--ui-buyer-*` retiran 28 valores a mano en 13 archivos; la sección activa usa la navegación seleccionada del
  registro; el checkout del portal pasa a **contexto de pago** (con el pago y el abono: intensidad 0 y sin la franja de
  la cabecera); el foco de 3 px separado 3 llega a los `Button` dentro de disparadores, a la ayuda, a la campana y a los
  controles propios del comprador, **por dentro** donde un borde con desplazamiento lo recortaría; el velo de la
  portada clara del catálogo pasa a las extensiones por apariencia (`B05.4-X.3`): la oscura, exacta a la de B05.3; la
  clara deja de lavar la foto en escritorio y cubre el subtítulo en el teléfono. Sin cambios de flujos, reglas, estados,
  cálculos, permisos, textos, reservas, plazos, WhatsApp ni datos. (2) **Pruebas:** motor apagado: la huella nueva del portal del comprador, tomada antes del cambio, y las anteriores,
  **idénticas**; laboratorio: los tres archivos de marca **84 ✅, 1 ❌** de la prueba → las dos corregidas **3/3** (cuatro
  identidades × dos apariencias, portada clara a cuatro anchos, foco sin recortes a 390 y 1440, sin desborde, la
  bandera del portal en sus dos valores); `on` **2/2**; las unitarias nuevas fallan con el código anterior (9); E2E
  completa con el motor apagado **1.197 ✅, 0 ❌, 0 intermitentes**, 87 omitidas (laboratorio y `on`); sin pruebas de
  base (`qa:affected` no pide ninguna); `verify` final ✅ tipos, lint 0 errores y las 2 advertencias de siempre,
  **2.760/2.760** unitarias en 142 archivos y la compilación.
  (3) **Migraciones:** ninguna; la base habitual sigue en la `0100`, sin tocar. (4) **Variables:** las de B04.1
  (`RIFAS_BRAND_ENGINE`, `RIFAS_BRAND_THEME`); ninguna nueva. (5) **Pendiente:** I-242 (el `theme-color` de la raíz y el
  manifiesto —B05.6—, las plantillas promocionales —aparte— y `CreationModeSwitch` —B05.5—); I-243 abierta; **I-244**,
  nueva y anterior a la fase: las filas del menú de la campana no se alcanzan con el teclado; el foco de los demás
  portales fuera de las piezas tocadas (B05.6); la tarjeta opaca, el foco interior y el velo claro, decisiones del dueño;
  un teléfono real antes de encender el motor. (6) **Antes de seguir:** leer `ux-evolution/B05.4_BUYER_EXPERIENCE.md`
  §2–§5 y §11–§13; B05.5, B05.6 y U01.1 no están autorizadas. Detalle: ese documento y `TEST_RESULTS`, «B05.4».
- **Antes, el día anterior, por la noche:** **B05.3 — Catalog Experience & Design System Adoption, `READY_FOR_REVIEW`,
  solo en local y apagado por omisión** (Rifas UX Evolution / Design System; **D-298**; rama
  `feature/b05-3-catalog-experience`, desde `05c3824`; sin push, merge ni despliegue). (1) **Funcionalidades:** con el
  motor, el catálogo y el portal del comprador son **oscuros por omisión y claros** cuando la raíz pide la apariencia
  clara (hoy, el laboratorio), con la precedencia documentada y sin selector, preferencia guardada ni segundo motor;
  vidrio versionado en las extensiones (`B05.3-X.2`), opaco con «más contraste» y sin desenfoque en las boletas; el
  lima, el violeta y el vidrio a mano del catálogo y su carrito pasan a 16 tokens (`--ui-catalog-*` y la sombra de su
  barra); `AnonymousCartView` pide la sombra de barra de B05.2; `theme-color` del catálogo y del portal del comprador,
  el lienzo de la identidad. Sin cambios de flujos, reglas, estados, cálculos, permisos, textos, reservas ni datos.
  (2) **Pruebas:** motor apagado: dos huellas nuevas tomadas antes del cambio y las ocho anteriores, **idénticas**
  después (**10/10**); laboratorio: los tres archivos de marca **74/74** (6 errores de la prueba en la 1.ª pasada,
  corregidos); `on` **2/2**; las unitarias nuevas fallan con el código anterior (47); E2E completa con el motor apagado **1.196 ✅, 0 ❌, 0 intermitentes**, 76 omitidas (laboratorio y `on`); sin
  pruebas de base, por encargo (la fase no toca la base); `verify` final ✅ tipos, lint 0 errores y las 2 advertencias
  de siempre, **2.755/2.755** unitarias en 142 archivos y la compilación.
  (3) **Migraciones:** ninguna; la base habitual sigue en la `0100`, sin tocar. (4) **Variables:** las de B04.1
  (`RIFAS_BRAND_ENGINE`, `RIFAS_BRAND_THEME`); ninguna nueva. (5) **Pendiente:** I-242 (el `theme-color` de la raíz y el
  manifiesto —B05.6—, las plantillas promocionales —tratamiento aparte— y `CreationModeSwitch` —B05.5—); I-243
  abierta; el foco de los botones dentro de disparadores y el de `HelpButton`; la apariencia clara del catálogo y el
  vidrio, decisiones del dueño; un teléfono real antes de encender el motor. (6) **Antes de seguir:** leer
  `ux-evolution/B05.3_CATALOG_EXPERIENCE.md` §2, §3, §11–§13; B05.4, B05.5, B05.6 y U01.1 no están autorizadas.
  Detalle: ese documento y `TEST_RESULTS`, «B05.3».
- **Antes, ese mismo día, por la noche:** **B05.2 — Seller Experience & Design System Adoption, `READY_FOR_REVIEW`,
  solo en local y apagado por omisión** (Rifas UX Evolution / Design System; **D-297**; rama
  `feature/b05-2-seller-experience`, desde `086ca93`; sin push, merge ni despliegue). (1) **Funcionalidades:** las
  extensiones del contrato (elevaciones elevada, flotante y **de barra**, y el foco) viven versionadas en
  `registry-extensions.json` (`B05.2-X.1`, extiende `B03-T.1`, que no se toca) y el generador las escribe como `--ds-*`;
  con el motor, los `--ui-*` son solo adaptadores; foco de **3 px separado 3** (Playground); radio del diálogo desde
  `--ds-radius-xl`; el portal del vendedor retira sus cinco sombras a mano (menú lateral flotante, detalle de loterías,
  barra de selección, recorrido guiado, barra del abono) y registrar un abono y atender una venta pendiente pasan a
  **contexto de pago** (intensidad 0). Sin cambios de flujos, reglas, estados, cálculos, permisos, textos ni datos.
  (2) **Pruebas:** motor apagado: seis huellas de `brand-components` (dos nuevas, tomadas antes del cambio), idénticas después, y la
  paridad `dark:` en rutas reales y en el catálogo (**8/8**); `qa:affected -- --run` sobre los archivos de la fase (la
  sube a CRITICAL por la ruta de `payments/editor/TransactionSummary.tsx`): unitarias **1.083/1.083**, base **33/33** (las
  3 de loterías que alcanza el mapa; sin `test:db` completa, por encargo) y E2E completa **1.194 ✅, 0 ❌**, 59 omitidas;
  laboratorio: los tres archivos de marca **57/57** tras dos errores de la prueba, el pago del vendedor **2/2**; los
  seis reversos de las unitarias nuevas fallan sin su arreglo; `verify` final ✅ tipos, lint 0 errores y las 2
  advertencias de siempre, **2.738/2.738** unitarias en 142 archivos y la compilación. (3) **Migraciones:** ninguna; la base habitual sigue en la `0100`, sin tocar.
  (4) **Variables:** las de B04.1 (`RIFAS_BRAND_ENGINE`, `RIFAS_BRAND_THEME`); ninguna nueva. (5) **Pendiente:** I-242
  (puntos 1, 3 y 4; del 5, el carrito y el vidrio del catálogo —B05.3— y `CreationModeSwitch` —B05.5—); I-243 abierta;
  las extensiones `B05.2-X.1`, el foco de 3 px y la tipografía, decisiones del dueño; un teléfono real antes de
  encender el motor. (6) **Antes de seguir:** leer `ux-evolution/B05.2_SELLER_EXPERIENCE.md` §2, §3, §7 y §12–§13;
  B05.3 y U01.1 no están autorizadas. Detalle: ese documento y `TEST_RESULTS`, «B05.2».
- **Antes, ese mismo día, por la tarde:** **B05.1 — Global UI Foundation & Shared Components, `READY_FOR_REVIEW`,
  solo en local y apagado por omisión** (Rifas UX Evolution / Design System; **D-296**; rama
  `feature/b05-1-global-ui-foundation`, desde `c2aa4fd`; sin push, merge ni despliegue). (1) **Funcionalidades:** los
  componentes compartidos de `src/components/ui/` heredan la identidad desde una capa de tokens de componente
  (`component-tokens.css`): sin motor, los valores de siempre; con el motor, los roles del registro —superficie de
  tarjeta y borde de control en campos y contorno, elevación de tarjeta y de capa flotante, diálogo de radio xl, encima
  y pulsado del registro, foco con contorno de 2 px del color de la identidad, 120 ms de respuesta—; el destructivo con
  los tokens de Figma, igual en toda identidad; la variante `dark:` es la apariencia oscura del motor. (2) **Pruebas:**
  motor apagado: huellas de `brand-components` tomadas antes del cambio, **4/4** idénticas después;
  `qa:affected -- --run` sobre los archivos de la fase: unitarias **1.097/1.097** y E2E completa **1.190 ✅, 0 ❌**; sin
  `test:db` (ninguna alcanzada); laboratorio: un defecto del producto —el foco de los campos dentro de `FormControl`—,
  corregido con su unitaria, y tres de la prueba; `brand-components` con la esencial **156/156**; contraste de la
  tarjeta de cifras del catálogo con la órbita, peor 5,81 (mínimo 4,5); `verify` final ✅ tipos, lint 0 errores y las 2 advertencias de siempre, **2.730/2.730** unitarias en 142 archivos y la compilación (2 min 4 s). (3) **Migraciones:** ninguna; la base habitual sigue en la `0100` y la de QA en la `0104`.
  (4) **Variables:** las de B04.1 (`RIFAS_BRAND_ENGINE`, `RIFAS_BRAND_THEME`); ninguna nueva. (5) **Pendiente:** I-242
  (puntos 1, 3 y 4, y las sombras de las barras fijas del pago y del carrito); cinco sombras de Tailwind en pantallas;
  las dos extensiones del contrato y la tipografía, decisiones del dueño; un teléfono real antes de encender el motor.
  (6) **Antes de seguir:** leer `ux-evolution/B05.1_GLOBAL_UI_FOUNDATION.md` §3, §4, §8 y §12–§13; B05.2 y U01.1 no
  están autorizadas. Detalle: ese documento y `TEST_RESULTS`, «B05.1».
- **Antes, ese mismo día:** **B04.2 — Brand Effects Engine, `READY_FOR_REVIEW`, solo en local y
  apagado por omisión** (Rifas UX Evolution / Design System; **D-295**; rama `feature/b04-2-brand-effects-engine`, desde
  `992571f`; sin push, merge ni despliegue). (1) **Funcionalidades:** efectos de marca reutilizables para las cuatro
  identidades —neón de cuatro capas, el motivo de cada identidad y un campo de puntos, luz ambiental y materia
  decorativa, y un progreso luminoso—, sin un color propio y con la intensidad del contexto (catálogo 1, cliente 0,55,
  panel 0,25, pago 0: nada); el catálogo sustituye el brillo y las estrellas violetas por la escena; una franja en las
  cabeceras del cliente y del panel; galería solo de laboratorio en `/laboratorio/efectos`. Además, las referencias
  locales a la aprobación de B03-T, corregidas (aprobado el 2026-12-06, Notion B03-T.2). (2) **Pruebas:** `verify:fast` 2.704/2.704; con el motor apagado (como producción), `qa:affected -- --run` sobre los archivos de la fase: unitarias 679/679 y E2E completa **1.185 ✅, 1 ❌** (`cabecera-contextual` :101, intermitente de la prueba: aislada 36/36, I-243); sin `test:db` (ninguna alcanzada); laboratorio: `brand-effects.spec.ts` **13/13** tras corregir un defecto del producto (el núcleo del neón en oscuro) y tres de la prueba, y `brand-theme` con la esencial **148/148**; `on`: rendimiento sin cambios en CLS, LCP ni desplazamiento (+19 ms de hilo principal, CPU ×4); contraste sobre la escena, peor caso 8,25.
  (3) **Migraciones:** ninguna; la base habitual sigue en la `0100` y la de QA en la `0104`. (4) **Variables:** las de
  B04.1 (`RIFAS_BRAND_ENGINE`, `RIFAS_BRAND_THEME`); ninguna nueva. (5) **Pendiente:** I-242 sin su punto (2), para
  B05; medir en un teléfono real antes de encender el motor fuera de local. (6) **Antes de seguir:** leer
  `ux-evolution/B04.2_BRAND_EFFECTS_ENGINE.md` §4 y §6; B05 y U01.1 no están autorizadas. Detalle: ese documento y
  `TEST_RESULTS`, «B04.2».
- **Antes, ese mismo día:** **B04.1 — Brand Theme Engine, `READY_FOR_REVIEW`, solo en local y apagado por
  omisión** (Rifas UX Evolution / Design System; **D-294**; rama `feature/b04-1-brand-theme-engine`; sin push, merge ni
  despliegue). (1) **Funcionalidades:** cuatro identidades de B03-T (03C principal y repuesto, 02A, 02B, 03A) en claro
  y en oscuro, con identidad, apariencia y contexto independientes, pintadas por el servidor en `<html>`; registro
  copiado sin cambios y CSS generado; estados de pago iguales en las cuatro; selector de prueba solo local o QA.
  (2) **Pruebas:** motor apagado (como producción): unitarias 2.686/2.686, `test:db` 1.876 ✅ y 1 omitida, E2E completa 1.183 ✅ y 2 ❌
  de las pruebas, corregidas y repetidas 33/33; laboratorio: `brand-theme.spec.ts` 15/15 (reverso, 10 ❌) y la
  esencial 133/133 tras pasar el selector a una franja (flotando tapaba dos botones); `verify` final ✅. (3) **Migraciones:** ninguna; la base habitual sigue en la `0100` y la de QA en la `0104`.
  (4) **Variables:** `RIFAS_BRAND_ENGINE` (`off` por omisión, `on`, `lab`) y `RIFAS_BRAND_THEME`, ambas opcionales;
  sin ellas, la aplicación de siempre. (5) **Pendiente:** I-242 (lo que todavía no sigue la identidad: catálogo siempre
  oscuro, capas violetas, `THEME_COLOR`, imágenes compuestas); B03-T (Master, JSON y Playground) lo aprobó el dueño
  el 2026-12-06 (Notion, B03-T.2). (6) **Antes de seguir:** leer `ux-evolution/B04.1_BRAND_THEME_ENGINE.md` §5–§7 y §11; B04.2 no está
  autorizada. Detalle: ese documento y `TEST_RESULTS`, «B04.1».
- **Antes:** 2026-12-03, por la tarde: **conciliación de pendientes de P04**, sin migraciones ni código. I-228,
  I-229, I-232 e I-233 tenían descripciones **desactualizadas**: la `0098` (abono con clave de reintento), la `0099`
  (resolver sin venta), la `0100` (push del comprador) y la `0101` (traspaso) ya estaban hechas. I-239: ningún camino
  de escritura de un vendedor sin acceso quedó desprotegido. Pruebas enfocadas: 9 archivos de base de datos, **275/275** sobre QA recién reiniciada. P04 sigue en
  **`READY_FOR_REVIEW`**. Detalle: `purchase-sales-v2/PHASE_STATUS.md`, «Conciliación».
- **Antes:** 2026-12-03: **P04 de Purchase & Sales V2 — correcciones finales, seguridad y estabilización, SOLO EN
  QA** (encargo «RIFAS — P04 Correcciones finales, seguridad y estabilización»; **D-293**; migraciones **`0102`**,
  **`0103`** y **`0104`**, con sus reversos ensayados en QA; **no aplicadas a la base habitual**, que sigue en la `0100`;
  sin push, merge ni despliegue). Sin funciones ni reglas nuevas: un vendedor sin acceso ya no escribe con la sesión que
  tenía (**I-239**); cada vendedor lee como suyo solo lo que recibió en las boletas heredadas, con lo de antes en una
  nota (**I-240**); una pagada ya atendida no vuelve a pasar en otro traspaso (**I-241**, nueva, hallada por la E2E del
  traspaso); **I-238** era de la prueba. E2E nueva del traspaso con cuatro sesiones. Regresión única: `test:db`
  **1.873 ✅ y 3 ❌, de las pruebas y corregidas; repetida sobre QA reiniciada, 1.876 ✅ y 1 omitida en 75 archivos**, `verify` en verde: tipos, lint 0 errores y 2 advertencias (las de siempre), 2.658/2.658 unitarias en 139 archivos y compilación, E2E completa **1.169 ✅, 7 ❌ y 8 sin correr en 45 min 11 s; los 7 eran de las pruebas: corregidos, los 8 archivos afectados repetidos sobre QA reiniciada (61/61) y la prueba del teclado tres veces seguidas (51/51)**. P04 en **`READY_FOR_REVIEW`**: la revisión manual del
  dueño **no está preparada**, por encargo, y producción no está autorizada. Detalle: `purchase-sales-v2/PHASE_STATUS.md`
  y `TEST_RESULTS`, «P04».
- **Antes:** 2026-12-02, más tarde: **V2-P-15 implementada, SOLO EN QA** — salida de un vendedor: traspaso de
  clientes y boletas (encargo «RIFAS — V2-P-15: Implementación definitiva de reasignación de cartera»; **D-292**,
  BR-TP01..BR-TP16, migración **`0101`** y su reverso, ensayado en QA; **no aplicada a la base habitual**; sin push,
  merge ni despliegue). El dueño respondió las cuatro preguntas: la tarifa de cada uno, al quedar pagada, sin excepción
  para pagos a la organización y sin cambiar la regla de premios. Desde la ficha de un vendedor sin acceso, el Dueño
  resuelve lo protegido —el dinero, a nombre de quien lo recibió— y pasa sus boletas a otro vendedor; quien recibe ve lo
  heredado con la suma abonada antes; el comprador, a su nuevo vendedor y sus cuentas. Corregido BR-A04 en
  `create_payment`. Pruebas: `test:db` **1.862 ✅ + 1 omitida** (74/74; I-238 no se repitió), unitarias **2.654/2.654**, `verify` en verde y E2E completa **1.177/1.178 en 46 min 39 s**: el fallo, de la prueba (`orden-movil` :389, el foco de Radix), corregido y repetido aislado **111/111**. **I-228** implementada en QA; nuevas **I-239** e **I-240**. Esta fue la última
  implementación funcional del cierre de P03; **P04 sin autorizar**. Detalle: `purchase-sales-v2/V2-P-15_SPEC.md` §10
  y `TEST_RESULTS`, «V2-P-15».
- **Antes, ese mismo día, por la noche:** **metodología permanente de desarrollo y QA (D-291)**, mantenimiento sin fase ni
  etiqueta; sin migraciones, push ni despliegue; ninguna función comercial cambia. Cuatro modalidades (AUDIT, FAST, STANDARD,
  CRITICAL) con matriz de validación, presupuesto y medición de tiempos (`CLAUDE.md` §37); `verify:fast`, `qa:affected`,
  `qa:e2e` (compilación optimizada **local**, con guardas) y `test:e2e:smoke`; la prueba de la pausa ya no exige un segundo
  commit; migraciones por destino (§38); historial de `HANDOFF`, `PHASE_STATUS` y `TEST_RESULTS` en `docs/history/`, sin
  cambios. Regresión de referencia: unitarias 2.642/2.642; `test:db` 1.843 + 2 de **I-238** (orden de archivos, anterior);
  E2E completa **1.175/1.178 en 42 min 56 s** (antes, 1 h 18 min), con los 3 fallos corregidos en las pruebas y repetidos
  aislados. Pendiente del dueño: mover el proyecto al disco NVMe (**I-235**). P04 sigue sin autorizar. Detalle en
  `TEST_RESULTS`, «Optimización del desarrollo y QA».
- **Antes, ese mismo día, por la tarde:** **V2-P-15, contrato definitivo del traspaso de clientes y boletas, sin implementar** (sin migraciones, push ni despliegue): ganancia proporcional al dinero cobrado solo en boletas heredadas, rebaja para quien la dio, heredadas fuera de los tramos, pagadas solo con cambio de contacto; una migración sobre los motores de siempre. Quedan cuatro preguntas: `purchase-sales-v2/V2-P-15_SPEC.md` §9 y `PENDING_DECISIONS.md`, Parte 6.
- **Antes, ese mismo día:** V2-P-15 replanteada como traspaso de boletas (propuesta, Parte 5).
- **Antes:** 2026-12-02, **última revisión local de P03, SOLO EN LOCAL** (D-290; sin migraciones nuevas, push ni despliegue): el dueño aprobó los bloques A–D y el escalamiento desde el tercer ciclo; **`0097`–`0100` aplicadas a la base habitual** con respaldo, restauración comprobada y ensayo, sin cambio de datos; el diálogo «Resolver sin venta», compacto; **V2-P-15 reescrita como contrato mínimo, sin implementar**. P03 `READY_FOR_REVIEW` a la espera de la última revisión del dueño; **P04 no autorizada**. Detalle: `purchase-sales-v2/PHASE_STATUS.md`.
- **Antes:** 2026-12-01, por la noche, **cierre de P03 SOLO EN QA** (D-285..D-289, migraciones **`0097`**..**`0100`**): el dueño aprobó la revisión manual de P03; secuencia de recordatorios por ciclo, abono idempotente (V2-P-17), «Resolver sin venta» (V2-P-18) y push del comprador (V2-P-19) implementados y probados en QA; V2-P-15 en especificación. **La base habitual sigue en la `0096`** hasta una sola autorización. P03 `READY_FOR_REVIEW`; **P04 no autorizada**. Detalle: `purchase-sales-v2/PHASE_STATUS.md`. Antes, por la tarde, **I-234 corregida, SOLO EN LOCAL** (D-284, migración **`0096`**, en QA y en
  la base local habitual con respaldo nuevo; sin push ni despliegue): un aviso por acontecimiento y ninguna compra
  marcada como avisada, recordada o escalada sin su aviso. P03 sigue en **`READY_FOR_REVIEW`**; P04 no autorizada.
  Las decisiones pendientes antes de producción (V2-P-15, 17, 18 y 19, y dos más de I-234), explicadas en
  `purchase-sales-v2/PENDING_DECISIONS.md`, Parte 2.
- **Antes:** 2026-12-01, **preparación de la revisión de P03 de V2, decisiones y estabilización, SOLO EN LOCAL**
  (encargo del dueño «RIFAS — P03 Preparación de revisión…»; **D-283**; sin migraciones nuevas; sin push ni
  despliegue). **P02 y P02.1 pasan a `VERIFIED`** por aprobación del dueño; la arquitectura de P03 queda aprobada y
  P03 sigue en **`READY_FOR_REVIEW`**; **P04 no autorizada**. La **`0094`** y la **`0095`** están ahora también en la
  **base local habitual**, con respaldo probado (`build/purchase-sales-v2/habitual-0095/`). **V2-P-20 aprobado** (24 h
  y 48 h desde el vencimiento de la revisión; ya coincidía). Dos defectos de Realtime corregidos (lo confirmado antes
  de unirse al canal, y el refresco sin conexión), los dos fallos de `configuracion-cobro` explicados (eran de las
  pruebas) y **I-234** nueva (avisos que se pierden). Propuestas de `V2-P-15`, `V2-P-17`, `V2-P-18` y `V2-P-19`, sin
  aplicar: `purchase-sales-v2/PRE_PRODUCTION_PROPOSALS.md`. Detalle en `purchase-sales-v2/PHASE_STATUS.md` y
  `TEST_RESULTS`, «Preparación de la revisión de P03».
- **Antes:** 2026-11-30, **P03 de Purchase & Sales Experience V2 — Realtime Sync, Notification Engine y Help
  Engine, SOLO EN LOCAL** (encargo del dueño «RIFAS — P03»; **D-280, D-281, D-282**, BR-Y92..BR-Y109; migraciones
  **`0094`** y **`0095`**, solo en la pila de QA; sin push ni despliegue). **El dueño aprobó P02.1** —experiencia
  funcional y visual—, sin cerrar sus observaciones técnicas ni las pruebas físicas. P03: lo que confirma una persona se
  ve de inmediato en la pantalla de la otra, por una señal sin datos que publica la base y un canal privado que ella
  misma autoriza; bandeja de avisos del comprador; segundo recordatorio y escalamiento por recuentos; y un registro de
  ayudas con cinco niveles. P03 en **`READY_FOR_REVIEW`**; P04 sin autorizar. Detalle en
  `purchase-sales-v2/PHASE_STATUS.md` y `TEST_RESULTS`, «P03».
- **Entradas anteriores (D-291):** desde la revisión final de V2.2 hacia atrás, en
  [`history/PHASE_STATUS_REGISTRO.md`](history/PHASE_STATUS_REGISTRO.md) §1, sin cambios.
- **Estado global:** plan de 10 fases completado; mantenimiento posterior en curso.
  Cabecera contextual (D-150): el título, la flecha y un CTA suben a la cabecera
  fija de `AppShell` cuando el `PageHeader` sale de la vista. Sin migración.
  **Ya en producción** (`d102108`).
  Etapas 1 a 6 de resultados oficiales de loterías: contrato, adaptadores, sync, Panel,
  Route Handler y programador de producción (`0036`–`0039`, D-140..D-149).
- **Fase siguiente:** ninguna autorizada
- **Estado del programador (2026-09-01, D-156):** `0041` **aplicada** al proyecto real, `145feab`
  **desplegado** y los diez cron **reactivados**. El **primer tick autorizado** entró a las 19:30 UTC
  y dejó **312 programaciones** oficiales de CNJSA y **3 resultados confirmados**; el cerrojo se tomó
  y se liberó. Ya no quedan cambios sin desplegar. **Observado el 2026-09-01 (D-157):** producción
  corre `f9c6e49`, los diez cron siguen activos y sin duplicar, y los tres números guardados coinciden
  con lo que publican hoy sus fuentes. **Lo que falta por demostrar es que un cron dispare el ciclo
  solo**: `lottery_sync_runs` sigue en **7 corridas**, las del tick manual, porque los jobs se
  reactivaron después de las ventanas diurnas. El primero natural es a las **22:20 Bogotá**.
- **Aviso operativo:** de las seis loterías, **tres se confirman solas** en producción —Cruz Roja,
  Medellín y Boyacá, con sus números leídos por el primer tick real— y **tres se revisan a mano**:
  **Cundinamarca** (**I-086**, actas escaneadas), **Bogotá** (**I-087**, Cloudflare y Turnstile) y,
  desde el 2026-09-01, el **Meta** (**I-091**): responde a Colombia pero **bloquea a la IP de
  Vercel**. D-154 lo había dado por automatizable midiéndolo desde el equipo del dueño; desde el
  servidor no lo es. Ninguno de los tres se elude.
- **Aviso operativo:** el adaptador del **Meta** publicaba un número mayor **inventado**
  (**I-088**, corregido en D-154). No llegó a producción. Si tocas `parse/results.ts`, lee antes
  `ARCHITECTURE` §8.19.c: la lectura anclada y el largo exacto de la tirada de dígitos son lo que
  impide que vuelva.
- **Aviso operativo:** producción **sigue siendo el seed de desarrollo** — dos organizaciones y
  cuatro cuentas `@demo.test` que pueden iniciar sesión (**I-077**, abierto el 2026-08-27). Decidirlo
  es condición previa a que entren vendedores reales

## Resumen de fases y mantenimiento

> **Nota del 2026-10-04 (mantenimiento), sin reescribir las filas:** esta tabla se fue escribiendo por partes y
> quedó atrás. **Todas las entregas que nombra están en producción**: lo servido es `0490d69`, que contiene cada uno
> de sus commits, y la base tiene `0001`–`0080` (comprobado en solo lectura el 2026-10-04). En concreto, lo que las
> filas todavía llaman «sin desplegar», «solo en local» o «espera autorización»: «Estado de cobro» y D-172 a D-174,
> el abono a $0 (`0042`), las etapas de loterías, Bre-B y «Otros» (`0073`–`0074`), el historial de premios
> (`0067`–`0072`), la configuración de ganancias (`0078`–`0079`), Color v2 y el cierre de cuentas (`0080`). La fila
> «Bloqueada» tampoco aplica: I-140 se corrigió el 2026-09-19. Las incidencias que nombra (I-021, I-023, I-024,
> I-030, I-037, I-046–I-052) siguen como dice `KNOWN_ISSUES`. **Hoy no hay ninguna fase en curso**; lo vigente está
> en la entrada «Actualizado» de arriba y en `HANDOFF` §1.

| Clasificación | Estado actual |
|---|---|
| **Completada** | Fases 0 a 9, y el mantenimiento posterior: equipos, avisos y comisiones (2026-08-12), dos formas de pago (2026-08-13), corregir a un integrante pendiente (2026-08-14), el precio de la boleta a $120.000 (2026-08-15), la rebaja del vendedor (2026-08-17), buscar boletas por el cliente (2026-08-21), la auditoría de rendimiento con volumen real y la navegación medida desde el clic (2026-08-22), el **rediseño del detalle de boleta** (2026-08-22), la navegación y las pantallas del teléfono (2026-08-23 y 2026-08-24, D-106 a D-111) , el **rediseño del panel del vendedor** (2026-08-25, D-112), el **rediseño de la ficha del cliente** (2026-08-25, D-113), la **aplicación instalable** con su logo y su ofrecimiento de instalación (2026-08-26, D-115 a D-123), el **dinero fuera de los anillos** y el desbordamiento a 320 px (2026-08-26, D-124 y D-125) y los **tres ajustes de presentación** — el negocio deja de llamarse «Rifas Demo», la flecha de volver se alinea con su título y el detalle de una boleta se titula «Detalle boleta» — (2026-08-27, D-126), el **reparto del equipo** (2026-08-27, D-127), el cierre de **I-078** (2026-08-27, D-128), la **columna «Abono» del importador** (2026-08-27, D-129), **el dinero de cada boleta en la lista** (2026-08-27, D-130), **volver al detalle de la boleta tras registrar un abono** (2026-08-28, D-133), **editar el valor de un abono vigente** (2026-08-28, D-134, **en producción** el 2026-08-29), **volver al origen tras registrar un abono** (2026-08-29, D-135, **en producción** el 2026-08-29) y **las tarjetas de «Mis clientes» en el teléfono** (2026-08-29, D-136, **en producción** el 2026-08-29) y **editar el precio de venta de una boleta asignada** (D-137, BR-P13, migración `0035`, **en producción** el 2026-08-29) y **el rediseño de «Registrar abono» en el teléfono** (D-138, **en producción** el 2026-08-29) y **Fecha ya no tapa Método en ese formulario** (D-139, I-079, **en producción** el 2026-08-29) y **la cabecera contextual al hacer scroll** (D-150, 2026-08-30, **en producción**) y **el reporte «Ventas por fecha» del portal del vendedor** (D-151, BR-T05..BR-T07, migración `0040`, 2026-08-31, **ya en producción**) y **«Estado de cobro»: el dinero del panel del vendedor en una sola sección** (D-171, 2026-09-08, sin migración, **sin desplegar**) y **`I-099` resuelto en la raíz: `cn` distingue un rol tipográfico de un color** (D-172, 2026-09-08, sin migración, **sin desplegar**) y **el total explicado y el reparto demostrado** (D-173, 2026-09-08, sin migración, **sin desplegar**) y **`I-101` cerrado: lo elegido manda sobre el cursor** (D-174, 2026-09-08, sin migración, **sin desplegar**) |
| **En curso** | **Corregir un abono a $0** (D-158, BR-F17, migración `0042`, 2026-09-01): editar un abono vigente admite el cero y deja la boleta como si no se hubiera registrado, sin borrar la fila ni anular el pago; crear un abono de $0 sigue prohibido. **Ya en producción** (`ef7bf62`; `0042` aplicada tras respaldo, CI 2/2, despliegue verificado por el identificador `a0c4bc43dcf3`). Antes: loterías, **etapa 6/6 de corrección** (D-157, 2026-09-01): **observación del ciclo real**, de solo lectura. Los tres números guardados coinciden dígito a dígito con lo que publican hoy sus fuentes; las tres bloqueadas fallan por su causa documentada; el Panel enseña lo correcto y no consulta internet. **Pendiente de demostrar: que un cron dispare el ciclo solo** — las 7 corridas siguen siendo las del tick manual. Nuevo: **I-092**. Antes, etapa 5/6 (D-156): promoción a producción. `0041` aplicada, `145feab` desplegado, los 10 cron reactivados y el **primer tick real** entrado: 312 programaciones oficiales y 3 resultados confirmados. Cundinamarca 4818 queda **pendiente** porque su acta es un escaneo, y el **Meta deja de confirmarse solo en producción** (I-091). Antes, etapa 4/6 (D-155): el recuadro pasa a su propio límite de Suspense y el Panel deja de esperarlo —primer byte de 1.628 a 131 ms con la consulta local retrasada 1,5 s—. Sin migración, sin índice nuevo, **sin desplegar**. Antes, etapa 3/6 (D-154): validación real de las seis fuentes oficiales. Cuatro confirmadas contra la fuente y contra el cronograma; tres defectos corregidos, uno de ellos un número mayor **inventado** (I-088). **Sin migración, sin desplegar.** Antes, etapa 2/6 (D-153): Cundinamarca se lee del **acta oficial en PDF** y el verificador de billetes queda retirado. Antes, etapa 1/6 (D-152, `0041`): horizonte de 10 días, tope de 6 descargas por tick, orden determinista y reintentos por sorteo, también **solo local**. Etapas 1 a 6 de construcción entregadas (D-140..D-149); el programador está **activo** desde el 2026-09-01 |
| **Pendiente** | Ninguna fase. **Cierre de cuentas** (D-241, `0080`, 2026-09-30): implementado y probado **solo en local**; su publicación, **preparada y ensayada** con los privilegios de producción —`RUNBOOK` §11: aditiva y sin pausa, la base primero y el código después—, **espera autorización**, y la puesta en marcha del primer día la decide el dueño. **Configuración de ganancias** (D-237 a D-240): **EN PRODUCCIÓN desde el 2026-09-30** (`5f84e13` sobre `0079`). **Colores v2 y el detalle de boleta del vendedor según Figma** (D-230 a D-233): **EN PRODUCCIÓN desde el 2026-09-28** (`ee3d793`, `DEPLOYMENT` §3.2.q); pendiente la revisión del dueño con su sesión. I-172 quedó cerrada (D-232). **Bre-B y «Otros» en las cuentas para recibir pagos** (D-209, `0073` y `0074`): implementado y probado **solo en local**; su promoción —base primero, código después, `DEPLOYMENT` §2.2— **espera autorización**. **Historial de premios ganados**: las **etapas 0 a 3** están entregadas —la 1 corregida, la 2 con sus pantallas y la 3 con la auditoría y el procedimiento de promoción— (D-208 aprobada, migraciones `0067`–`0072` **solo en local**) y la **Etapa 4** —producción, por puertas (`RUNBOOK` §9)— **espera autorización**. Mantenimiento no activo I-030, I-037 e I-046–I-052; prerrequisitos operativos I-021, I-023 e I-024 |
| **Bloqueada** | Ninguna fase. Fuera del plan de fases, el **historial de premios ganados está en producción** (2026-09-19): las puertas 1 y 2 terminaron; la 3 está desplegada y en verde en vivo, pero su **CI en rojo por I-140** la dejó sin cerrar. Corregir esa prueba y desplegarla, o aceptarla, es decisión del dueño (`HANDOFF` §1.a) |

`Bloqueada` describe una fase autorizada que no puede avanzar. Los controles para operar con datos
reales y los defectos sin tarea activa se muestran como pendientes y se detallan en
`KNOWN_ISSUES.md`; no se ocultan bajo el cierre del plan.

| Fase | Nombre | Estado | Entrega funcional | Etiqueta (destino real) |
|---|---|---|---|---|
| 0 | Arquitectura y planificación | Completada | `b4b991c` | `fase-0` → `b4b991c` |
| 1 | Proyecto base y autenticación | Completada | `34b3cb1` | `fase-1` → `34b3cb1` |
| 2 | Base de datos, restricciones y RLS | Completada | `954531c` | `fase-2` → `954531c` |
| 3 | Portal Owner y Admin | Completada | `439e64d` | `fase-3` → `d37ed01` |
| 4 | Portal Seller y clientes | Completada | `36ef2e1` | `fase-4` → `5ff2084` |
| 5 | Pagos, abonos y saldos | Completada | `ecc9eac` | `fase-5` → `3b3bd13` |
| 6 | Dashboards, reportes y UI/UX | Completada | `791e585` | `fase-6` → `791e585` |
| 7 | Pruebas, seguridad y endurecimiento | Completada | `caa6298` | `fase-7` → `caa6298` |
| 8 | Despliegue y documentación operativa | Completada | `bcd6dc0` | `fase-8` → `bcd6dc0` |
| 9 | Auditoría final independiente | Completada | `a8c4083` | `fase-9` → `0becc47` |

Las etiquetas 3, 4, 5 y 9 apuntan a checkpoints documentales posteriores al commit funcional. Es
historia válida; no deben moverse para hacer coincidir las columnas.

---

> **Las secciones de cada fase (D-291).** Las Fases 0 a 9, con los seis puntos de `CLAUDE.md` §34.3 de cada
> una, y el mantenimiento posterior se mudaron sin cambios a
> [`history/PHASE_STATUS_REGISTRO.md`](history/PHASE_STATUS_REGISTRO.md) §2 y §3. Son fotografías de su
> momento; el estado vigente es el de arriba.

## Referencias operativas

| Necesidad | Fuente vigente |
|---|---|
| Arrancar, sembrar y verificar local | `HANDOFF.md` §2 y §7 |
| Comandos npm | `README.md` |
| Promover una migración | `DEPLOYMENT.md` §2.2 — respaldo, `--dry-run`, `--yes` y `verify:remote` |
| Respaldar o restaurar | `RUNBOOK.md` §5 |
| Alta de organización y primer Owner | `OPERATIONS.md` §1 |

No copies comandos de producción desde un snapshot de fase: usa siempre el procedimiento propietario
anterior. En particular, un `db push` aislado no es el procedimiento autorizado.

---

## Historial

| Fecha | Fase | Cambio |
|---|---|---|
| 2026-08-02 | 0 | Documentación completa, repositorio inicializado. |
| 2026-08-03 | 1 | Proyecto base, autenticación, migración de identidad, seed, pruebas en navegador. |
| 2026-08-03 | 2 | Esquema de negocio, RLS, RPC, auditoría, seed y 111 pruebas de BD. Aplicado a local y remoto. |
| 2026-08-03 | — | Documentación reestructurada para continuidad entre sesiones: se añaden `HANDOFF.md` y `TEST_RESULTS.md`, y `CLAUDE.md` §34. |
| 2026-08-03 | 3 | Portal Owner y Admin completo: rifas, usuarios, vendedores, boletas, carga masiva de 1.000, clientes y dashboard. Migración `0011`, 41 pruebas E2E con Playwright, 32 pruebas de BD nuevas. Dos defectos reales detectados y corregidos. |
| 2026-08-03 | — | Migración `0011` aplicada al proyecto Supabase real y verificada. Cierra I-011. |
| 2026-08-03 | 4 | Portal Seller completo: dashboard propio, boletas, creación con aprobación, clientes y asignación con creación de cliente en el flujo. Sin migraciones. +27 pruebas de BD, +31 E2E (incluido el ciclo completo en móvil), +19 unitarias. |
| 2026-08-03 | 5 | Pagos y abonos: registro con reparto entre boletas, historial, anulación administrativa y consulta global. Migración `0012`. Dos defectos reales detectados y corregidos (I-015, I-016). +29 pruebas de BD, +17 E2E, +27 unitarias. |
| 2026-08-04 | 6 | Dashboards completos, cinco reportes con filtros y exportación a CSV en los dos portales, y pulido de UX y accesibilidad. Migración `0013` (dos funciones de agregación de pagos). Dos defectos reales detectados y corregidos (I-017 fechas un día antes, I-018 menú de usuario sin nombre accesible). +39 pruebas de BD (incluida la de volumen a 5.000 boletas), +31 E2E, +25 unitarias. |
| 2026-08-04 | 7 | Endurecimiento: cabeceras de seguridad con CSP por nonce, limitación de intentos y las 25 pruebas mínimas automatizadas por fin (la 1, la 2 y la 25 se daban por cubiertas sin estarlo). Migración `0014`: la RLS deja de llamar a una función por fila y pasa de ~1.667 ms a ~1,2 ms (I-019). DT-12 saldada subiendo Next a 16.3.0: `npm audit` en 0. Código muerto eliminado. +15 pruebas de BD, +22 E2E, +36 unitarias. |
| 2026-08-05 | — | **Después de la Fase 9**, sin abrir fase nueva: guía permanente de UX Writing en `docs/UX_COPY_GUIDELINES.md`, importada desde `CLAUDE.md` §35 con `@docs/UX_COPY_GUIDELINES.md` y con seis reglas obligatorias de aplicación (D-072). Reglas de redacción unificadas: `CLAUDE.md` §27, `ARCHITECTURE.md` §8.3 y `BUSINESS_RULES.md` BR-X08 ahora apuntan a la guía en vez de decir cada uno lo suyo. |
| 2026-08-05 | — | **Recorrido guiado interactivo** (`src/features/tour/`, D-074 y D-075): resalta un elemento y lo explica en un globo, con progreso «Paso N de M», avanzar, volver y omitir. Ocho recorridos —cuatro por portal— con todos sus textos en `tours.ts`. Sin dependencias nuevas: el globo se posiciona con el Popover de `radix-ui`, que ya estaba. Los pasos apuntan a `data-tour` puestos en componentes compartidos, así que una pantalla nueva hereda los anclajes. Un paso cuyo elemento no exista o no esté visible se descarta solo (así el paso de la barra lateral cede al del menú en el teléfono). Lo visto se recuerda por perfil en `localStorage`. **+29 unitarias y +10 E2E**, todas ejecutadas: 192 unitarias ✅, 266 de base de datos ✅, **152 E2E ✅** y `verify` ✅. Las E2E destaparon dos defectos reales, corregidos: dos diálogos anidados (accesibilidad) y un `setState` durante el render al terminar el recorrido (I-031). Sin migraciones. |
| 2026-08-05 | — | **Guía aplicada a los textos existentes** (D-073), ya con autorización del usuario: 302 correcciones de ortografía en 89 archivos de `src/` —incluidas las etiquetas de estado de `constants.ts` («Dueño», «Pendiente de aprobación»)— y 18 archivos de pruebas ajustados a los textos nuevos. Cierra I-029. `CLAUDE.md.txt` borrado: cierra I-004. Las palabras cuya tilde depende del significado se revisaron a mano, una por una. **Los ~46 mensajes que lanza la base de datos quedan fuera** y se registran como I-030: cambiarlos exige una migración sobre producción. Sin migraciones ni cambios de esquema. Suites: 163 unitarias ✅, 266 de base de datos ✅, `verify` ✅, 142 E2E ✅. |
| 2026-08-05 | 8 | Despliegue real a producción: `https://gestion-rifas.vercel.app`, mismo proyecto Supabase de siempre como producción (D-066, sin staging). `scripts/create-organization.ts` para el bootstrap de organización/Owner (D-068). CI con GitHub Actions (D-069). Estrategia de backups reescrita de cero al descubrir que el proyecto real está en plan Free: respaldo lógico manual verificado (D-070, I-024) — un intento inicial expuso `auth.users` completo y se corrigió antes de salir de la máquina. Cabeceras, aislamiento de rutas y ausencia de secretos verificados contra producción real; los tres roles los probó el usuario (login está prohibido para un agente). Sin migraciones nuevas. |
| 2026-08-06 | — | **Usabilidad de tablas y listas** (D-076, D-077), a petición del usuario y sin abrir fase nueva. (a) **La fila entera abre el detalle**, no solo el enlace del código: `DataTable` acepta `rowHref` u `onRowActivate`, y la fila trae puntero, hover propio, foco visible y activación con `Enter`/`Espacio`. Lo aplican boletas, clientes, rifas, vendedores y pagos; `UsersTable` no, porque no hay pantalla de detalle de usuario. Las reglas de qué clic la abre viven en `row-activation.ts` — el caso que no es evidente es el menú de Radix, que vive en un portal pero cuyo clic React propaga igual hasta la fila. (b) **Corregido I-033**: el cliente elegido al asignar una boleta se volvía ilegible al pasar el cursor (contraste **1,01**), porque `hover:bg-accent` y `bg-primary text-primary-foreground` convivían en la misma lista de clases. Los estados pasan a escribirse como ramas excluyentes en un componente compartido, `OptionList`, usado también por el selector de cliente de los abonos. **+15 unitarias y +9 E2E**, todas ejecutadas: 207 unitarias ✅, 266 de base de datos ✅, **161 E2E ✅** y `verify` ✅. Las pruebas de contraste se comprobaron **al revés**, restaurando el CSS defectuoso. Sin migraciones ni cambios de esquema. |
| 2026-08-06 | — | **Búsqueda híbrida** (D-078, D-079), a petición del usuario y sin abrir fase nueva. Los cuatro buscadores de lista y los dos selectores de cliente buscan solos tras una pausa de 350 ms, al momento con `Enter` o con el botón, y se limpian con un toque. **No se añadió una capa de fetch**: en este proyecto el término vive en la URL y `router.replace` ES la petición, así que el debounce retrasa la navegación y la cancelación la hace el router; donde sí hay Server Action —los selectores— se descartan las respuestas viejas con un testigo de secuencia, porque una Server Action no se puede abortar. **Lo importante del trabajo no fue la comodidad sino un fallo de corrección**: los selectores precargaban 200 clientes y filtraban en memoria, de modo que un vendedor con más de 200 no podía encontrar a los últimos ni para venderles ni para cobrarles, y sin ningún aviso (I-036). Migración `0017`: columna generada `clients.search_text` (acentos y teléfonos normalizados, con `translate` en vez de la extensión `unaccent` para no depender del esquema donde quede instalada) e índice de trigramas en `tickets.internal_code`, que se buscaba sin ninguno — medido con 20.000 boletas: **13,9 ms → 0,9 ms**. **+19 unitarias, +26 de base de datos y +13 E2E**: 226 unitarias ✅, 292 de base de datos ✅, **174 E2E ✅** y `verify` ✅. Ocho errores propios encontrados y corregidos por el camino, incluidos dos **pruebas vacías** que no podían fallar, una función que nacía ejecutable por `anon` y **I-038**, un fallo intermitente que resultó ser una carrera de navegación en el helper `loginAs`, no un defecto de pagos. **La migración `0017` está aplicada solo en local**: llevarla al proyecto real exige autorización y respaldo previo (D-070). |
| 2026-08-07 | — | **Migración `0017` aplicada al proyecto real**, con autorización explícita del usuario y respaldo lógico previo (D-070). Producción pasa a tener la búsqueda normalizada: «Jose» encuentra a «José», el teléfono se halla escrito de cualquier forma, y la búsqueda de boletas deja de hacer barrido secuencial. Verificada allí de las dos maneras: por catálogo —`verify:remote` 13/13 más 13 comprobaciones propias de `0017`, tres de ellas de privilegios, que es justo donde este proyecto ya tuvo dos divergencias local/remoto (D-038, I-020)— y **por comportamiento**, insertando un cliente con tildes y ñ dentro de una transacción, comprobando que se encuentra escribiéndolo sin ellas y revirtiendo: 6 clientes antes y 6 después. Las 17 migraciones están ahora en local y en producción. |
| 2026-08-08 | — | **Una boleta se busca por sus números, no por su código** (BR-N11, D-080), a petición del usuario y sin abrir fase nueva. La búsqueda deja de mirar `internal_code` y pasa a ser **parcial** sobre los dos números, **ordenada por relevancia** —diario exacto, diario empieza, diario contiene, y después lo mismo con el semanal—. El orden lo decide SQL y no el navegador, porque la lista está paginada en servidor: reordenar la página visible dejaría la mejor coincidencia escondida en la página 7. El código interno sale de todas las listas (tabla de boletas, panel, pagos, reparto de abonos) y baja al detalle, bajo «Información administrativa». Migración `0018`: la función `search_tickets` (`security invoker`, hereda `tickets_select`) y dos índices de trigramas sobre los números. **+19 de base de datos, +10 unitarias y +2 E2E**: 238 unitarias ✅, 311 de base de datos ✅, **178 E2E ✅** y `verify` ✅. Seis errores propios encontrados por el camino, incluidos un orden de resultados sin sentido —visto en una captura de la tabla, no en una prueba— y el cambio de orden del reparto de abonos, que es un efecto lateral real y queda documentado. **La `0018` está aplicada solo en local** y el código ya la llama: desplegar sin aplicarla rompe la búsqueda de boletas en producción (I-040). |
| 2026-08-08 | — | **Importar boletas desde CSV y JSON** (BR-N12, D-081), a petición del usuario y sin abrir fase nueva. Un solo importador para los tres roles: no recibe el rol, recibe el contexto —rifa, vendedor, a dónde volver— y quién puede hacer qué lo deciden la Server Action y la base de datos. El recorrido nunca se salta la parada: elegir archivo → mapear columnas si hace falta → **vista previa** → confirmar → resultado; elegir el archivo no escribe nada. Lee CSV de Excel (marca BOM, saltos de Windows, separador `;`, comillas) y JSON, con reconocimiento automático de encabezados y mapeo manual cuando no los reconoce. **Sin reglas de boletas nuevas**: valida con `validateBulkRows`, el mismo motor de la carga manual, y guarda por los mismos caminos. Migración `0019`: `taken_ticket_combinations` —para que un vendedor sepa que una combinación está tomada **sin ver de quién es**— y `log_ticket_import`, que deja la importación en `audit_logs` sin guardar el archivo. **+26 unitarias, +14 de base de datos y +8 E2E**: 264 unitarias ✅, 325 de base de datos ✅, **186 E2E ✅** y `verify` ✅. Cuatro errores propios corregidos por el camino, dos de ellos destapados por una captura de pantalla y no por una prueba. **La `0019` está aplicada solo en local** (I-042). |
| 2026-08-08 | — | **Selección múltiple y acciones masivas en la lista de boletas** (BR-B01..BR-B08, D-082 a D-085), a petición del usuario y sin abrir fase nueva. Se pueden marcar varias boletas y actuar sobre todas: el vendedor las **vende a un cliente de una vez**; el Dueño y el Administrador **aprueban, anulan, cambian de vendedor y eliminan**. La selección se identifica por `ticket.id`, tope de 1.000, y **sobrevive a buscar, filtrar, ordenar y cambiar de página** porque vive fuera de React, en `sessionStorage` leído con `useSyncExternalStore`; «Limpiar filtros» y «Limpiar selección» son botones distintos que no se tocan. En escritorio, columna de casillas de siempre y barra de acciones en línea; en el teléfono, **modo selección explícito** donde la fila entera es la diana —la casilla se ve de 20 px y se toca en 44—, con pulsación larga como atajo y barra pegada abajo. Las seleccionadas **no se suben arriba** (mueve las filas bajo el dedo): en su lugar, «Ver seleccionadas» cambia la lista sin tocar los filtros. **Ninguna regla nueva de boletas**: el cuerpo de `assign_ticket` y `cancel_ticket` se extrae a dos helpers que usan tanto la acción individual como la masiva, y el cambio de vendedor pasa de TypeScript a SQL, donde una llamada directa a la API ya no puede saltárselo. **Eliminar es lo único nuevo**, y es borrado físico acotado a boletas cargadas por error —sin cliente, sin venta, sin abonos y **nunca anuladas**, cuya combinación queda reservada por BR-N08—; el proyecto sigue sin conceder `DELETE` a nadie (D-038). Migración `0020`: cinco funciones públicas y tres piezas internas sin `EXECUTE` para nadie. **+22 unitarias, +46 de base de datos y +26 E2E**: 286 unitarias ✅, 371 de base de datos ✅, **212 E2E ✅** y `verify` ✅. Seis errores propios corregidos por el camino, el mayor de ellos una carrera de hidratación que hacía fallar 13 pruebas culpando al producto. **La `0020` está aplicada en local y en producción** (2026-08-08, autorizada explícitamente). |
| 2026-08-09 | — | **Clientes opcionales en la importación CSV/JSON** (BR-N12, D-087), a petición del usuario y sin abrir fase. Si una fila incluye cliente, nombre y **celular son obligatorios juntos**; el archivo puede mezclar otras sin cliente y los formatos antiguos siguen iguales. Owner/Admin agrupa por nombre + celular normalizados, reutiliza solo una coincidencia activa/exacta/única de la cartera seleccionada y bloquea archivados, duplicados o el mismo celular con otro nombre. Seller conserva `pending_approval` sin cliente. Migración `0021`: vista previa acotada a cartera e importación transaccional que reutiliza `assign_ticket_row`; cliente, boletas, asignaciones y contador se revierten juntos. **+7 unitarias, +7 de base de datos y +1 E2E**: 293 unitarias ✅, 378 de base de datos ✅, **213 E2E ✅** y `verify` ✅. La primera corrida E2E quedó 212/213 por una frase antigua en la prueba; corregida, la spec pasó 9/9 y la repetición completa 213/213. `0021` se promovió al proyecto real el mismo día, con respaldo y verificaciones remotas; I-054 quedó resuelto y el push de `main` activó el despliegue coordinado. |
| 2026-08-10 | — | **«Mis boletas» del vendedor deja de mostrar la rifa** (D-088), a petición del usuario y sin abrir fase nueva. El negocio operará una sola rifa, así que el filtro «Rifa» ofrecía una única opción y la columna «Rifa» repetía el mismo valor en todas las filas. Se ocultan los dos **solo en el portal del vendedor**, reutilizando el mecanismo que ya existía —`TicketFilters` oculta los selectores que no se le pasan, y `showRaffle` es el hermano de `showSeller` en `TicketsTable`—; «Ver seleccionadas» recibe la misma opción porque es la misma pantalla. El portal administrativo conserva filtro y columna, y la consulta sigue aceptando `raffleId` por la URL, de modo que un enlace guardado sigue filtrando y «Limpiar filtros» sabe quitarlo. Sin migraciones, sin cambios de esquema, RLS ni consultas. **+2 aserciones** en `seller-tickets.spec.ts`: 293 unitarias ✅, 378 de base de datos ✅, **213 E2E ✅** y `verify` ✅, más comprobación visual de las dos pantallas. En el mismo trabajo se corrigieron dos derivas documentales: el conteo de E2E (212 → 213) en `HANDOFF` §7 y `ARCHITECTURE` §2, y «las 20 migraciones» → 21 en `ARCHITECTURE` §11. **Publicado en producción el mismo día** con autorización expresa: `--dry-run` sin migraciones pendientes, CI 2/2, despliegue de Vercel `READY` sobre el SHA del commit y producción en HTTP 200. |
| 2026-08-10 | — | **Flecha de volver en las pantallas de detalle** (BR-X09, D-089), a petición del usuario y sin abrir fase nueva. Un botón/enlace textual «Volver a…» —o, en 6 de 10 pantallas, ninguno— se reemplaza por una flecha junto al título, compartida vía `PageHeader backHref`. Prefiere el historial real de la sesión y no construye ningún sistema propio de filtros/scroll: como esos datos ya viven en la URL (§6.b de `HANDOFF`), `router.back()` los conserva solo. Cuando no hay pantalla anterior real —URL directa, pestaña nueva— cae en un destino de repuesto por entidad, sin salir nunca de la aplicación. Componentes nuevos: `BackButton` (mismo patrón de diana de 44 px que `SelectionCheckbox`, D-085) y `navigation-history.ts` (contador de variable de módulo, no `sessionStorage`: una prueba E2E propia del Caso E encontró que la versión con `sessionStorage` heredaba el historial del login al abrir un detalle por URL directa justo después de iniciar sesión). Sin migraciones, sin cambios de esquema, RLS ni consultas. **+2 specs E2E nuevos**: 293 unitarias ✅, 378 de base de datos ✅, **224 E2E ✅** (213 anteriores + 11 nuevas) y `verify` ✅. **Publicado en producción el mismo día** con autorización expresa: `--dry-run` sin migraciones pendientes, CI 2/2, despliegue de Vercel `READY` sobre el SHA del commit y producción en HTTP 200. |

---

