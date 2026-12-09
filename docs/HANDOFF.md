# HANDOFF — punto de entrada para una sesión nueva

Memoria operativa compartida entre Claude Code y Codex. Lee primero las instrucciones de tu agente
(`CLAUDE.md` o `AGENTS.md`), revisa Git y continúa aquí. `PHASE_STATUS.md` responde qué estado tiene el
producto; este archivo responde qué necesita saber el siguiente agente para trabajar sin romper la
continuidad.

**Plan de tres entregas, 2026-11-23:** el recorrido de cuentas de pago, plantilla promocional y
compartir al cliente vive en [`BUYER_CHECKOUT_DELIVERIES.md`](BUYER_CHECKOUT_DELIVERIES.md), con la
maqueta aprobada. **Las tres entregas están implementadas solo en local (D-267 con la `0088`, D-268 con la `0089`,
D-269 con la `0090`; §1.a)**. Compartir no se probó en un teléfono ni en WhatsApp de verdad. Nada de esto autoriza
publicación.

**Purchase & Sales Experience V2, 2026-11-29:** la evolución del recorrido de compra y venta se trabaja por fases
P00–P04, con su documentación en [`purchase-sales-v2/`](purchase-sales-v2/MASTER_PLAN.md) (D-270). **Al 2026-12-03:
P00, P01, P02 y P02.1 están `VERIFIED`; P03 está en `READY_FOR_REVIEW`; V2-P-15 (`0101`, D-292) y P04 —correcciones
finales, `0102`–`0104`, D-293— están hechas **solo en QA**, sin la revisión del dueño ni autorización para producción.**
**La base local habitual tiene datos de revisión del dueño: no se reinicia ni se siembra. Está en la `0100` desde el
2026-12-02 (D-290), con respaldo probado en `build/purchase-sales-v2/habitual-0100/`; la `0101`–`0104` no se le
aplican sin su autorización. Las pruebas corren
contra la pila de QA** (`npm run qa:start`, D-271,
`TESTING.md` §2.a).

**Rifas UX Evolution, 2026-12-06:** U00 (auditoría) y U01.1 (brief de la venta manual) son documentos, en
[`ux-evolution/`](ux-evolution/U00_AUDIT.md). **B04.1 —motor de identidad de marca, D-294—, B04.2 —efectos de marca,
D-295—, B05.1 —componentes compartidos, D-296—, B05.2 —portal del vendedor, D-297—, B05.3 —catálogo y su carrito,
D-298—, B05.4 —portal del comprador, D-299—, B05.5 —portal del dueño y del administrador, D-300— y B05.6 —conformidad
del sistema y accesibilidad (I-244, I-245, I-246, también sin motor), D-301, con su cierre de pendientes del
mismo día: referencias del vendedor, WebKit y un arreglo de `FocusReveal`, las decisiones visuales A–E del dueño del
2026-12-08 la conformidad tipográfica del mismo día (roles `type-*`), solo con el motor, e I-247, el texto agrandado, también
sin el motor— están en
`READY_FOR_REVIEW`, solo en local y apagados por omisión, sin migraciones** (§1.a).

**Rama candidata `release/rifas-2026-next`, 2026-12-09:** creada sobre `69cef75` (U00.1) para integrar la versión de
la próxima rifa (D-302) y **publicada en GitHub el mismo día, sin despliegue**: por decisión del dueño el repositorio
sigue público, I-251 (datos personales reales ya publicados) queda abierta y prioritaria, y `vercel.json` impide que
las ramas `release/*` se desplieguen (I-252). `main` y producción no cambiaron. Para auditar esta versión, empieza por
§1.d; los enlaces están en §1.d.1.

## 0. Cómo entregar el relevo

Después de trabajo significativo, actualiza el bloque §1.a con una sola fotografía vigente:

| Campo | Contenido obligatorio |
|---|---|
| Resultado | Qué se terminó y qué quedó deliberadamente fuera |
| Archivos | Archivos o carpetas realmente tocados |
| Reutilización | Patrones y piezas existentes que se conservaron o ampliaron |
| Decisiones | `D-*`, `BR-*`, suposiciones y alternativas descartadas |
| Verificación | Comandos, resultados, errores encontrados y correcciones |
| Advertencias | Trampas, precondiciones y acciones que no deben ejecutarse sin autorización |
| Pendiente | Problemas, bloqueos, confirmación humana y siguiente acción exacta |
| Git | Rama, commit base observado y cambios sin commit. El hash de entrega puede quedar en el reporte final; no crees otro commit solo para que un documento cite a su propio commit |

No conviertas este archivo en otro historial: el detalle cronológico vive en `TEST_RESULTS.md`,
`KNOWN_ISSUES.md` y el historial de Git. No copies aquí el estado completo de las fases.

---

## 1. Estado actual

| | |
|---|---|
| **Rama candidata `release/rifas-2026-next`, PUBLICADA EN GITHUB SIN DESPLIEGUE (2026-12-09; D-302, I-252; push solo de esta rama; sin merge, PR, despliegue ni cambios en las bases)** | Encargo del dueño: consolidar el desarrollo para la próxima rifa y dejarlo listo para una auditoría independiente. La rama parte de `69cef75`, que contiene todas las ramas locales y remotas salvo una ya marcada como obsoleta: 84 commits por delante de `origin/main` (`1c7cfc4`) y 0 por detrás. El push quedó detenido primero (repositorio público, I-251 e I-252) y se hizo después, el mismo día, por decisión del dueño: repositorio público, I-251 abierta y prioritaria, y `vercel.json` sin despliegue para `release/*`. Inventario y guía de lectura en §1.d; relevo en §1.a |
| **P00 de Purchase & Sales Experience V2: auditoría y plan (2026-11-29; solo documentación; sin migración, push ni despliegue)** | Encargo del dueño. Se auditó el recorrido de compra y venta contra el código, las migraciones `0085`–`0090`, la especificación de Notion y los dos prototipos HTML de `designs/`; quedaron la matriz de reutilización, la arquitectura objetivo, el mapeo de estados, el plan P01–P04, la matriz de pruebas y las decisiones pendientes. Nada del producto cambió. Detalle en §1.a y en [`purchase-sales-v2/`](purchase-sales-v2/MASTER_PLAN.md) |
| **D-269, SOLO EN LOCAL: compartir la boleta promocional, la Entrega 3 de `BUYER_CHECKOUT_DELIVERIES.md` (2026-11-23; migración `0090`; sin push ni despliegue)** | Encargo del dueño. Al confirmar una solicitud, el vendedor ve lo guardado y, si asignó algo, prepara la imagen con las boletas que el cliente tiene hoy, un mensaje de ese envío y el enlace a su portal —solo con cuenta de comprador vinculada—, y lo comparte, descarga o copia; lo mismo desde la ficha del cliente. Nada de esto toca la venta ni el cobro. Detalle en §1.a |
| **D-268, SOLO EN LOCAL: la boleta promocional, la Entrega 2 de `BUYER_CHECKOUT_DELIVERIES.md` (2026-11-23; migración `0089`; sin push ni despliegue)** | Encargo del dueño. Cada rifa tiene su boleta promocional en versiones: el Dueño elige la plantilla, la duplica, cambia tres textos y tres imágenes, la previsualiza con datos de ejemplo y activa una versión; el vendedor prepara y descarga la imagen real de cada cliente suyo. La real no la genera el personal (D-198). Detalle en §1.a |
| **D-267, SOLO EN LOCAL: «Cómo pagar», la Entrega 1 de `BUYER_CHECKOUT_DELIVERIES.md` (2026-11-23; migración `0088`; sin push ni despliegue)** | Encargo del dueño. El detalle de la solicitud del comprador enseña las cuentas activas del vendedor con un botón de copiar por cuenta, mientras la solicitud está Nueva y el catálogo abierto; en los demás estados, confirmar antes de pagar, revisar sus boletas o nada que pagar. La base da las cuentas por la solicitud, sin abrir la tabla y sin la etiqueta privada. Detalle en §1.a |
| **D-266, SOLO EN LOCAL: el carrito de quien todavía no ingresó, rediseñado (2026-11-05; sin migración, push ni despliegue)** | Encargo del dueño con una propuesta visual. Qué eligió, cuánto cuesta, cómo sigue y cuándo empieza la reserva: dos columnas, pasos que no navegan, «Quitar» con «Deshacer» en su sitio, el vacío sin camino a enviar y, en el teléfono, una barra inferior solo mientras el resumen no se ve. Los recorridos de registro e ingreso, sin cambios. Detalle en §1.a |
| **D-265, SOLO EN LOCAL: el correo del registro del comprador y los filtros de «Mis boletas» y «Mis solicitudes» (2026-11-05; migración `0087`; sin push ni despliegue)** | Encargo del dueño, mantenimiento. **Causa del correo `owner@demo.test`, confirmada en su base de revisión y reproducida:** con la sesión del dueño abierta, «Crear cuenta» saltaba a «Activar», que no enseñaba el correo; el dueño activó su propia cuenta de comprador creyendo registrar a «John Cliente» (I-221). Ahora el registro pide siempre el correo y nombra la sesión abierta, «Activar» enseña el correo, un correo es una sola cuenta —también con dos registros a la vez— y los filtros agrupan en la base. Detalle en §1.a |
| **I-218, SOLO EN LOCAL: el catálogo interno de los apartados en las rifas de un número (2026-10-26; migración `0086`; sin push ni despliegue)** | Encargo del dueño. `seller_inventory_tickets` deja de exigir un segundo número que la rifa no tiene. Va después de la `0085`. Detalle en §1.a |
| **D-263 y D-264, SOLO EN LOCAL y apagado por omisión: el portal del comprador (2026-10-26; migración `0085`; sin push, despliegue ni cambios en producción)** | Encargo del dueño. Una cuenta de comprador —sin perfil ni membresía— para elegir boletas en los catálogos de cualquier vendedor, enviarlas como solicitud con reserva de 15 minutos y ver sus compras; el vendedor las atiende en «Carritos» con la venta y el abono de siempre, en operaciones atómicas. Doble interruptor: `RIFAS_BUYER_PORTAL=on` y la bandera `buyer_portal`. **No se habilita en producción** mientras siga pendiente validar la reserva y el registro (I-219). Detalle en §1.a |
| **D-257 a D-262 EN PRODUCCIÓN (2026-10-21, 21:16–21:24 UTC; `1c7cfc4`, con la `0081`–`0084`)** | Con la autorización del dueño para I0–I7 por la forma B: la rama `publicar/inventario-comun-d261` empujada sin `force`, PR #16 con CI 2/2; respaldo **COMPLETO y verificado** en local; las cuatro migraciones de 21:16:09 a 21:16:44 UTC; `verify:remote` 61/61; puerta **CONTINUAR** con 0 filas tocadas y 0 boletas fuera de formato; `main` por avance rápido `b1f8dc1..1c7cfc4` y `dpl_J7bcAc1…` READY a las 21:22. En vivo, todo en verde. **La revisión del dueño con su sesión: conforme**, con los registros limpios y 0 filas escritas; `NEXT_PUBLIC_SITE_URL`, confirmada. Detalle en §1.a |
| **La publicación de D-257 a D-261, PREPARADA Y ENSAYADA EN LOCAL, con D-262 (2026-10-20, por la noche; nada publicado ni empujado)** | Encargo del dueño: preparar otra vez la publicación con la `0081`, la `0082`, la `0083` y la `0084`, en local sobre una copia de producción. Al ensayar con escrituras en curso, la `0084` de D-261 **acababa en un interbloqueo** con una boleta nueva y tiraba creaciones de boleta: corregido en **D-262** —lo que toca `tickets` y `raffles`, en un solo bloque final; el esquema, el mismo—. Con eso, **0 caídas** en siete pasadas —en directo, con 94 y con 200 ms de ida y vuelta—; `55P03` sin aplicar nada si una tabla está ocupada; la `0083` y la `0084` juntas fallan, como deben; la puerta comprueba la auditoría y da **CONTINUAR** con 0 filas tocadas, también con boletas fuera de formato; el código servido funciona con la base nueva (**1.059/1.063**) y con rifas nuevas (**3/3**). `RUNBOOK` §13 y `DEPLOYMENT` §3.3.j, **vigentes y sin autorizar**; I-216, resuelta en local. Detalle en §1.a |
| **D-261, SOLO EN LOCAL: los números de cada boleta los define su rifa (2026-10-20; migraciones `0083` y `0084`; sin push, despliegue ni cambios en producción)** | Encargo del dueño, que amplía el inventario común. Al crear una rifa se elige si cada boleta lleva **uno o dos** números, su nombre y sus cifras **exactas** (2, 3 o 4), con un resumen antes de confirmar; después **no cambia**, por ninguna vía. El formato se exige en la base en todas las entradas, la unicidad de un solo número no depende de nulos, el generador pone el ancho de la rifa y los premios comparan también las **dos últimas** con **4 > 3 > 2** por cliente. Las rifas que ya existían quedan Diario 4 + Semanal 4, con auditoría; producción tiene **0** boletas fuera de formato. **La preparación de la publicación anterior deja de estar vigente** (I-216). Detalle en §1.a |
| **I-214, SOLO EN LOCAL: la generación deja al día la estadística de `tickets` (D-260, 2026-10-20; dentro de la `0081`, nada publicado ni empujado)** | Encargo de la sesión que prepara la publicación, con las condiciones del dueño. **La causa, confirmada en la copia de producción:** solo le pasaba a un vendedor **con equipo** —el principal de producción lo tiene—: con la estadística de antes de generar, la cuenta de su equipo en `recalc_seller_commission` recorría las 100.000 boletas de la rifa por cada boleta entregada. **Arreglo:** `admin_process_ticket_generation` analiza `tickets` en su primer bloque y en el último (`skip_locked`), sin cerrojo para lecturas ni escrituras. A ese vendedor, 1.000 boletas en 0,28 s nada más generar, antes `57014`. Sin tope ni espera nuevos. `verify` ✅, `test:db` **1.622 + 1** (la de volumen falla con la `0081` de antes), E2E del inventario 8/8, el recorrido por la pantalla con 100.000, 1/1; la publicación, ensayada otra vez con el **delta esperado nuevo**. `feature/inventario-comun` y `publicar/inventario-comun`, con el mismo árbol. Relevo en §1.a |
| **D-257, D-258 e I-211: la publicación, PREPARADA Y ENSAYADA EN LOCAL, con D-259 (2026-10-19, por la noche; nada publicado ni empujado)** | Encargo del dueño. I-211 integrada en `feature/inventario-comun` por avance rápido. `verify` sobre lo integrado —la compilación pendiente— y `test:db` **1.618 + 1** con lo final. **Ensayo sobre una copia de producción** (el respaldo del 2026-10-01 más la `0080`), con escrituras de boletas en curso, privilegios alojados y la ida y vuelta de producción: la `0081` tal como estaba bloqueaba `tickets` **10–14 s** y hacía caer ventas y lecturas (**I-212**) → **D-259**: privilegios antes y cerrojos en un bloque `do`, con el mismo esquema byte a byte; ahora **0,5–0,6 s** y ninguna caída, y con una lectura larga se rinde sin aplicar nada. `verify:remote` habría quedado en rojo (**I-213**), corregido. Puerta: **CONTINUAR**, 0 filas tocadas. **100.000 boletas: +65,9 MB**; entregar, vender y cobrar cada una, +4,7 KB: una rifa de 100.000 vendida entera **no cabe en el plan gratuito** (I-210). **I-214**, nueva: el primer lote grande justo después de generar cae por los 8 s. El código servido (`b1f8dc1`) contra la base nueva: E2E completa **1.059/1.063**, los 4 explicados —I-075, I-090 dos veces y la guarda de la pausa, que se niega a propósito—, y la reversión con inventario común ya generado, 3/3. Procedimiento en `RUNBOOK` §13 y `DEPLOYMENT` §3.3.j. **Falta la autorización del dueño.** Relevo en §1.a |
| **I-211, SOLO EN LOCAL: «Aprobada» en el detalle del vendedor, solo cuando dice algo (2026-10-19; sin migración, push ni despliegue)** | Encargo de la sesión de D-258, que la vio al revisarlo. El detalle del vendedor escribía «Aprobada: Todavía no» en toda boleta sin fecha de aprobación, y las del personal nunca la tienen: parecían pendientes. Ahora aplica la regla del detalle del personal (D-234), con una sola pieza para los dos portales, `ApprovalDetailLine`. **Medido:** unitarias 2.237/2.237 —la nueva falla con la regla anterior—; la E2E nueva, roja con el código anterior y verde con el arreglo; las tres suites de los detalles, 76/76. Un commit encima de D-258. Relevo en §1.a |
| **D-257 y D-258, SOLO EN LOCAL: inventario común, generación por rangos y apartados (2026-10-19; migraciones `0081` y `0082`; sin push ni despliegue)** | Encargo del dueño. Boletas sin vendedor en el inventario común de cada rifa, generadas por rangos —hasta 100.000, por bloques, con vista previa y continuables—, entregadas por lotes y recuperadas; y apartados del vendedor de 30 minutos, 10 a la vez, con una extensión, devolución y venta, configurables solo por el Dueño. La base decide disponibilidad, hora, permisos y cupos. **I-209, decidida por el dueño (D-258):** liberar una venta que salió de un apartado devuelve la boleta al inventario común. **Medido:** `verify` 2.234/2.234, `test:db` 1.618 + 1, las E2E del inventario y de las pantallas tocadas, y 100.000 boletas en ~9 s locales. Antes de publicar, I-210 y un ensayo de la `0081` y la `0082` juntas. Relevo en §1.a |
| **D-253 y D-254 EN PRODUCCIÓN (2026-10-11, 18:12 UTC; `b1f8dc1`, sin migración ni pausa; Auth sin tocar)** | Con la autorización del dueño para P1–P2: rama empujada sin `force`, PR #15 con CI 2/2, avance rápido de `main` a las 18:11:07 y `dpl_8v5s7XD…` READY a las 18:12:08. En vivo, todo en verde: `/auth/confirm` servida, el `next` hostil ya no llega al formulario, el ojo intacto; `verify:remote` 58/58; registros sin errores. CI de `main`: run **`38162750164`** (`push`): ✅ **2/2** (18:11:13–18:19:08 UTC), **2.218/2.218** unitarias y **1.573 ✅ y 1 omitida** de base. **Punto de reversión:** `dpl_DpnW…` (`c13d831`). **Auth, configurado** por el dueño el 2026-10-12 (P4, P7, P6 y P5, en ese orden: sin SMTP propio el panel no deja editar las plantillas) y **P8 conforme** con correos reales: I-206, I-208 e I-023, resueltas. Relevo en §1.a |
| **D-253 y D-254, PREPARADOS sobre `c13d831` (2026-10-11; nada publicado ni cambiado en Auth)** | La rama integró `main` (`0593ffb`) sin cambiar su árbol: conserva el ojo y, frente a lo servido, solo añade los 22 archivos de D-253 y D-254. `verify` 2.218/2.218; acceso, invitaciones y el ojo 77/77. P0 en solo lectura: `c13d831` servido, `verify:remote` 58/58, registro abierto. El dueño eligió **Gmail** y escribirá él la contraseña de aplicación. **Falta su autorización** para push y despliegue y, después, cada paso de Auth (`DEPLOYMENT` §3.3.h). Relevo en §1.a |
| **D-255 y D-256 EN PRODUCCIÓN (2026-10-09, 00:10 UTC; `c13d831`, sin migración ni pausa; publicados solos, desde una rama aislada)** | Con la autorización expresa del dueño para **solo** el ojo (`DEPLOYMENT` §3.3.i y §3.2.z). Rama **`feature/ojo-contrasena`** desde `origin/main` en un árbol aparte, con los nueve archivos del ojo **idénticos** a los de `5ca911c` y la documentación de D-255 y D-256 escrita sobre la de `main`; **D-253 y D-254, fuera**, y esta rama, intacta. **Candidato, medido:** `verify` 2.069/2.069 (I-171 en el árbol nuevo, resuelta con LF), `test:db` 1.573 + 1, E2E completa 1.050/1.052 con I-075 (3/30 frente a 2/30 con el código de producción) e I-090 (verde sobre siembra limpia). **PR #14**, CI 2/2 sobre `c13d831`; avance rápido de `main` a las 00:09:49; `dpl_DpnWDddYPEJgPpJHr9g8JoS1cxih` READY a las 00:10:51 y `45dc3d9a49ac` servido desde las 00:11:04. En vivo, todo en verde, y el ojo probado en el `/login` real con valores ficticios, sin enviar nada; `verify:remote` 58/58; registros limpios. **Punto de reversión** `dpl_DVrzUEmmJZUtAHrZwAHvUkCp4RKd` (`783b08f`): compatible; quita el ojo. **Pendiente:** la revisión del dueño con su sesión. Relevo en §1.a |
| **D-256, SOLO EN LOCAL: el ojo también en «Nueva contraseña» y «Cambiar contraseña» (2026-10-08; sin migración, push ni despliegue)** | Encargo del dueño, seguido de D-255. El ojo pasa a un componente, **`PasswordInput`** (`components/form/`), que usan los tres formularios con contraseña; «¿Olvidaste tu contraseña?» solo pide el correo. Un ojo por campo, cada uno con su nombre —«Mostrar nueva contraseña», «Mostrar confirmación de contraseña»—. Se tapa cuando el campo se desactiva —el formulario se envía—, **no** cuando la validación falla: «Las contraseñas no coinciden.» deja verlas. **Medido:** unitaria nueva 8/8 (8 fallan con los formularios anteriores); E2E nuevas 3/3 (3 fallan con los anteriores) y las 5 de D-255, en verde; `verify` 2.218/2.218; `test:db` 1.573 + 1; E2E completa **1.061/1.063** en 56,0 min, en una sola pasada con el código inmóvil; los 2 fallos, anteriores y conocidos: **I-075** (`back-navigation:25`, la primera de la pasada; aislada, 1 de 10 con este código y 1 de 10 con el de antes de D-255) e **I-090** (`ventas-por-fecha:163`, 55 frente a < 26). **Falta:** la revisión a mano del dueño y autorizar push y despliegue. Relevo en §1.a |
| **D-255, SOLO EN LOCAL: el ojo del campo de contraseña del ingreso (2026-10-08; sin migración, push ni despliegue)** | Encargo del dueño, solo para `/login`. «Mostrar contraseña» / «Ocultar contraseña» dentro del campo: el mismo `<input>` cambia de `type`; el ojo es `type="button"`, desactivado hasta hidratar y mientras se ingresa; al enviar, el campo vuelve a ocultarse; con la contraseña a la vista, corrector y autocorrector apagados; el ojo propio de Edge, quitado. **Encontrado y corregido:** al cambiar el `type` con un clic, Chrome llevaba el cursor al principio. **Medido:** unitaria 6/6 (6 fallan con el formulario anterior); E2E nueva 5/5 (2 fallan sin la corrección del cursor) y, con I-204 y D-253, 20/20; `verify` 2.210/2.210; `test:db` 1.573 + 1; E2E completa **1.059/1.060** en 55,4 min, en una sola pasada con el código inmóvil; el único fallo, **I-090** (`ventas-por-fecha:163`, 55 frente a < 26), anterior y conocido. **Falta:** la revisión a mano del dueño —un gestor de contraseñas real y un iPhone— y autorizar push y despliegue. Relevo en §1.a |
| **D-254, SOLO EN LOCAL: invitaciones y recuperación con el registro público cerrado (2026-10-07; I-206, I-208, I-049; sin migración, push ni despliegue; Auth de producción sin cambiar)** | Segundo trabajo del encargo. **Leído en producción** (solo lectura): registro público abierto; según Supabase, su correo integrado solo entrega al equipo del proyecto, así que **una invitación no llega a un vendedor de fuera**. **Encontrado y corregido en local (I-208):** el enlace de la invitación y el de «Reenviar acceso» acababan en «El enlace no es válido o ya expiró» —la sesión llegaba en el fragmento— y la recuperación solo servía en el mismo navegador. **Hecho:** `/auth/confirm` (`verifyOtp` con `token_hash`), plantillas en español, registro cerrado en la pila local, `lib/site-url.ts` y `check:env` (I-049). **Medido:** `invitaciones` 5/5, suites del acceso 69/69, `verify` 2.204/2.204, `test:db` 1.573 + 1; E2E completa 1.052/1.055, con los 3 fallos anteriores y conocidos (I-148, I-090, I-164). **Falta, con autorización:** proveedor de correo (el dueño no tiene dominio), y el orden de `DEPLOYMENT` §3.3.h. Relevo en §1.a |
| **D-253, SOLO EN LOCAL: el destino después de ingresar no sale de Rifas (2026-10-07; I-207; sin migración, push ni despliegue)** | Encargo del dueño, primero de dos. Codex encontró que `safeNextPath` aceptaba `/\evil.test`; medido aquí, también `/<TAB>/`, `/<LF>/` y `/<CR>/`: tras ingresar, el router de Next llevaba a `http://evil.test/path`. El callback no salía del sitio, pero acababa en `/evil.test/path`. **Hecho:** un solo validador, `features/auth/safe-next-path.ts`, que resuelve como el navegador y exige el mismo origen, en `login`, su página y `/auth/callback`. **Medido:** unitarias 119 (46 fallan con el anterior), E2E 6 (3 fallan con el anterior), 42/42 con las suites del ingreso; `verify` 2.174/2.174; `test:db` 1.573 + 1 (una pasada con 1 fallo de `rpc.test.ts`, no reproducido). **I-207, abierta en producción** hasta publicar. Siguiente: I-206. Relevo en §1.a |
| **Supabase ACTUALIZADO para corregir I-202 (2026-10-05, 19:05–19:16 UTC; imagen 17.11.0.002, PostgREST 14.18; sin código, migración ni despliegue)** | Con la autorización del dueño, de V0 a W5 de `RUNBOOK` §12.3 en la misma sesión: respaldo real cifrado en USB, **restauración comprobada en local** (el dueño entró en su copia; borrada después), respaldo W2 y foto W3, botón del dueño a las 19:05. **Medido:** la API, sin servicio de 19:06:17 a 19:12:54; Auth estable a las 19:14:06. **Después:** PostgREST **14.18**, Postgres 17.11, Auth v2.197.0; 0 filas tocadas; `verify:remote` 58/58; Vault, cuentas, sesiones y `cron`, intactos; dos diferencias de estructura equivalentes (I-205). **W6, conforme:** el dueño abrió el panel y «Mis boletas» sin volver a entrar; en la última hora, 109 × 200 y ningún 4xx ni 5xx, escrituras normales y ningún `PGRST303` desde la actualización. **Pendiente:** I-202 a los 7 y 14 días; borrar la copia del USB como mucho el 2026-10-20; I-205 e I-206 para decidir. Relevo en §1.a |
| **I-202: opción A AUTORIZADA y custodia en USB (2026-10-05, 17:03 UTC)** | El dueño autoriza el respaldo cifrado de datos y cuentas, su ensayo de restauración solo en local y la eliminación de la copia local al terminar. La franja actual ya está elegida; falta la ruta del USB, frase/prueba y capturas de Auth. Pide un prompt para que **Claude continúe**. Nada extraído ni actualizado; autorización vigente en `RUNBOOK` §12.2.c y relevo en §1.a |
| **I-202: el dueño elige la franja ACTUAL (2026-10-05, 16:58 UTC)** | A las 11:56 de Bogotá: 0 acciones de personas en 15 min, 0 solicitudes en curso, sin recordatorios en 3 h; `verify:remote` **58/58**. Docker iniciado y la imagen local necesaria disponible. Falta autorizar el respaldo real, elegir su custodia y completar su ensayo antes de confirmar. Se continúa en esta sesión conforme a `RUNBOOK` §12.3; relevo en §1.a |
| **I-202: la oferta del panel CONFIRMADA por el dueño (2026-10-05, 16:47 UTC)** | Imagen actual **17.6.1.155**; destino elegido **17.11.0.002**, con PostgREST **14.18**; caída anunciada de hasta **1 h** y sin avisos adicionales al seleccionar. La parte del panel de V0 está comprobada; el respaldo, la custodia y el resto de V0 siguen pendientes. No se confirmó la actualización ni se autorizó extraer datos. Detalle en `RUNBOOK` §12.1; relevo en §1.a |
| **La actualización de Supabase (I-202), REVISADA Y LISTA PARA AUTORIZAR (2026-10-05, 15:41–16:15 UTC; solo lectura y documentación; nada actualizado, extraído ni enviado)** | Producción, leída: sigue en **PostgREST 14.5**, Auth v2.197.0, Postgres 17.6, `0080`, y sirve `783b08f`. **Destino:** ninguna imagen estable nueva desde 17.11.0.003; las candidatas fijan PostgREST **14.18** y las mismas versiones de nuestras extensiones; ningún aviso de 17.11 aplica. **Hallado y escrito:** la guía añade un `pg_basebackup` al final de la caída y la vía Free de «pausar y restaurar» (no es un sustituto); la opción A lee las cuentas en el alojado gracias a `BYPASSRLS` (metadatos); el Vault, 2/2 descifrables; con D-248 publicado, quien entre en la caída va a `/login` sin perder la sesión, salvo token vencido con un código que `auth-js` no trate como pasajero; «Cerrar sesión» es global, así que la prueba guiada usa una ventana privada. **Preparado:** la opción A sobre `take-backup.ts` con su prueba de restauración real, `build/i202/ventana.mts` y el ensayo de las fotos de puerta contra producción (estructura `{}`, CONTINUAR); la franja **2:00–3:30 en Bogotá**, medida (0 acciones en 28 días); la intervención V0–W6 con quién y cuándo seguir o detenerse (`RUNBOOK` §12.3–§12.5); la base de I-202, **8 en 7 días**, por tramos. Relevo en §1.a |
| **El lote D-249 a D-252 EN PRODUCCIÓN (2026-10-05, 14:02 UTC; `783b08f`, sin migración ni pausa)** | **Publicado** con la autorización expresa del dueño (`DEPLOYMENT` §3.3.g y §3.2.y). El 2026-10-04: P0 en solo lectura, la rama empujada sin `force`, **PR #13** y CI **2/2** sobre `783b08f`; la vista previa, en rojo por D-066. **Detenido por la red**: desde las 22:31 UTC este equipo no conectaba con Vercel (I-203), y `main` no se avanzó sin poder comprobar lo servido. El 2026-10-05: P0 repetida, la franja a las 14:00 (la hora 13 es del programador), avance rápido a las 14:00:56, `dpl_DVrzUEmmJZUtAHrZwAHvUkCp4RKd` READY a las 14:02:21 y `cb4c9bb027e0` servido desde las 14:02:26. En vivo, todo en verde; `verify:remote` 58/58; base en `0080`; CI de `main` 2/2. **La revisión del dueño: «todo ok».** En sus registros, **un 500 de I-202** (`PGRST303`, `/seller/tickets`, 14:45:11) y la misma ruta en 200 a los 7 s; ninguna `[rifas:supabase]`. **Punto de reversión** `dpl_9vnY27T4Pi4QPr7hTbmwiJGk76Ni` (`0490d69`): compatible con la base, **pero reintroduce** I-200 y la fuga de los tres formularios. Relevo en §1.a |
| **Mantenimiento del 2026-10-04, SOLO EN LOCAL (D-249 a D-252; sin migración, push ni despliegue)** | Encargo del dueño. **D-249**: cliente, rifa y boleta ya no mandan datos por la URL antes de hidratar (el resto de I-204). **D-250**: `take-backup.ts` con manifiesto, que la restauración comprueba (I-024; ensayado con datos sintéticos). **D-251**: dos líneas del registro —llamadas a Supabase de 1 s o más, 5xx o sin respuesta (ningún 4xx), e instancia nueva— que orientarán sobre I-190 e I-198 cuando se publique; I-202 se sigue con otras señales, que ya existen (`RUNBOOK` §12.6). **D-252**: un orden, un filtro o una página con la búsqueda en camino la conservan (I-200). **Cierre de cuentas:** I-195 medido —producción 19–20 ms; 5.000 boletas, 15 ms; 50.000, 73 ms— y la lentitud de la batería, aislada (base sin estadísticas); I-194, I-196 e I-197 comprobados en producción, sin cambios, y con propuestas para decidir. El lote, preparado en `DEPLOYMENT` §3.3.g; la actualización de Supabase, aparte (`RUNBOOK` §12). Fuera, por decisión del dueño: I-021, I-066 e I-077 |
| **I-204 e I-115 EN PRODUCCIÓN (2026-10-02, 17:31 UTC; `0490d69`, sin migración ni pausa); y la actualización de Supabase, más preparada (sin actualizar)** | **Publicados** con la autorización del dueño (`DEPLOYMENT` §3.2.x): P0 en solo lectura, PR #12 con CI **2/2** sobre `0490d69`, la franja comprobada a las 17:30:43, avance rápido de `main` a las 17:30:54, `dpl_9vnY27T4Pi4QPr7hTbmwiJGk76Ni` READY a las 17:31:42 y `bcd4c51d90ca` servido desde las 17:31:56. En vivo, todo en verde: I-204 en el HTML inicial y, en un Chromium sin escribir nada, el botón que se habilita con JavaScript y sigue desactivado sin él; `verify:remote` 58/58; registros sin errores. **Punto de reversión** `dpl_9VeXSZsyQw84TDvYHhxiA8jFoSPW` (`a5d90f9`): compatible con la base, **pero reintroduce los dos defectos**. **La E2E no fue una sola pasada**: las 1.024 pruebas, en dos ejecuciones con el mismo código. **La revisión del dueño, hecha** (18:16–18:17 UTC): su único comentario, que el clic en «Mis boletas» tarda; los registros, sin errores, y nada de esta entrega toca esa pantalla; a las 18:28–18:31, desde su equipo, **I-203 activo** —16 de 18 conexiones nuevas a Rifas tardaron ≈1–3 s en abrirse, y 0 de 16 hacia otros sitios— (`DEPLOYMENT` §3.2.x). **Supabase, sin actualizar:** PostgREST 14.18 probado en local con la imagen oficial, **no concluyente** (52 ciclos: 1 rechazo de la 14.15, 0 de la 14.18); la **opción A** del respaldo, preparada y ensayada en local sin extraer nada de producción (`RUNBOOK` §12.2.c). **Incidente menor:** al validar una comprobación contra un build local, 8 peticiones llegaron a la API de producción con la clave local y fueron **rechazadas**, sin leer ni escribir nada (`TEST_RESULTS`) |
| **La actualización de Supabase, REVISADA antes de pedir la autorización (2026-10-02; `RUNBOOK` §12; solo documentación; nada se actualizó)** | **Qué versión:** las imágenes 17.6.1.178 y 17.11.0.002 fijan PostgREST 14.18; la que ofrece el proyecto solo la ve el dueño (el dashboard, o un token de solo lectura para `upgrade/eligibility`). **Qué cambia y qué puede afectarnos:** §12.2.a —31 MB, sin extensiones obsoletas, sin ranuras ni roles propios; de 14.5 a 14.18 solo correcciones; Auth va aparte—. **Qué cubre el respaldo:** §12.2.b —el de §5.1 **no** es una recuperación completa: deja fuera las 7 cuentas, 2 secretos de Vault, el historial de 80 migraciones, 3 trabajos de `cron` y la configuración de Auth— y tres opciones para las cuentas: A, volcado cifrado temporal; B, plan Pro; C, asumir el riesgo. **Cierre de I-202:** tres pruebas juntas (§12.6). I-203 sigue aparte, y no hay reintentos ni instrumentación nuevos. **Falta del dueño:** la versión ofrecida y la opción de respaldo; y, si quiere la prueba local con 14.18, permiso para descargar ≈ 6 MB (PostgREST) o ≈ 351 MB (Postgres) |
| **I-115 corregida SOLO EN LOCAL, encima de I-204 (2026-10-02; D-248; sin migración, push ni despliegue)** | Autorizado por el dueño. `getActiveMembership` **lanza** `MembershipCheckError` ante un fallo de lectura que no sea la pausa; `null` es solo «sin membresía activa». Pantallas, la portada incluida: «Algo salió mal» y «Reintentar», sin cerrar nada; acciones: «No pudimos comprobar tu acceso…», sin hacer nada; inicio de sesión: la sesión se queda; las dos rutas de la API: 503. La cuenta inactiva sigue saliendo de todos sus dispositivos. **Medido:** unitaria 25 (15 fallan con el código anterior) y E2E 5 con un `PGRST303` real de la PostgREST local, solo para un perfil (4 fallan con el anterior). Con el código inmóvil: `verify` **2.013/2.013**, `test:db` **1.572 + 1** y la E2E completa —535 en verde hasta que el servidor de desarrollo cumplió su plazo de 30 min en segundo plano, y lo que no terminó, relanzado: escritorio **246/246** y móvil **246/246**—; detalle en `TEST_RESULTS`, «I-115». **Publicación:** `DEPLOYMENT` §3.3.f, sin autorizar |
| **I-204 corregida SOLO EN LOCAL, lista para publicarse sola (2026-10-02; D-247; sin migración, push ni despliegue)** | Autorizado por el dueño. Los cuatro formularios de acceso y de contraseña traen la protección en el HTML del servidor: `method="post"` y el botón desactivado hasta hidratar (`AuthSubmitButton`), que dice «Preparando el formulario…»; sin JavaScript, un aviso en `<noscript>`. **Medido:** unitaria 12/12 (8 fallan con el código anterior) y E2E 9/9 en `next dev` y en un build de producción (6 fallan con el anterior, siempre en la fuga). Con el código inmóvil: `verify` **1.988/1.988**, `test:db` **1.572 + 1** sobre base recién sembrada (la primera pasada, I-185) y la E2E completa —escritorio **773/773**; el móvil, cortado por el entorno al cerrarse la sesión anterior y relanzado entero, **246/246**—; detalle en `TEST_RESULTS`, «I-204». **Siguiente:** I-115, también autorizada |
| **La lentitud intermitente e I-202, DIAGNOSTICADAS por separado (2026-10-02, 01:17–02:10 UTC; D-246; producción solo leída, pruebas locales; sin código, migración ni despliegue)** | **Lentitud (I-203, nueva):** las esperas largas ocurren **al abrir la conexión** hacia Vercel desde la red del equipo del dueño —1, 3 o 15 s exactos, los reintentos de SYN de Windows—, también hacia `vercel.com` y nunca hacia Cloudflare, Supabase, Google o GitHub; el servidor responde en 0,1–0,8 s. Falta saber **dónde** se pierden los paquetes: la prueba de redes del dueño (`build/login-lento/medicion-2/prueba-redes.ps1`). **I-202:** el proyecto alojado ejecuta **PostgREST 14.5** y el defecto de la hora atrasada se corrige en **14.18**; reproducido en local con tokens reales. En una navegación el vendedor ve «Algo salió mal»; en una carga de documento, o con «Reintentar» mientras dura, **pierde la sesión en todos sus dispositivos** y lee «Tu cuenta está inactiva» (**I-115**). La corrección es **actualizar el proyecto** (`RUNBOOK` §12), **sin autorizar**. **I-204, nueva:** «Ingresar» antes de hidratar pone la contraseña en la URL. **Plazo:** los registros de Supabase de I-202 caducan hacia el **2026-10-02 a las 21:18 UTC**. La publicación de D-244 y D-245 sigue cerrada y conforme. Relevo en §1.a |
| **D-244 y D-245 EN PRODUCCIÓN (2026-10-01, 17:02 UTC; `a5d90f9`, sin migración ni pausa)** | **Publicados** con la autorización del dueño (`DEPLOYMENT` §3.3.d y §3.2.w): «Revisar cuenta» y «Cuentas con tu equipo» avisan en el mismo clic, y una búsqueda pendiente ya no cancela la fila elegida (I-199). **Local:** E2E completa del candidato **1.009/1.010**, con el código sin cambios durante la pasada; buscador y cierre 46/46; el único fallo, **I-090**, lo aceptó el dueño. **CI:** 2/2 en el PR #11 y en `main`. **Producción:** `dpl_9VeXSZsyQw84TDvYHhxiA8jFoSPW`, READY a las 17:02:13, `5c813f6adf4e` servido; `instrumentation-client` en las cuatro páginas públicas; `verify:remote` 58/58; 0 errores ni 5xx. **Punto de reversión:** `dpl_Gem4RUcLh5xzACmp2vQZ29cX48wZ` (`edbc778`), compatible. **I-201** nueva, registrada. **La revisión del dueño, conforme** (23:14–23:18 UTC: «Todo se vio bien, no noté nada raro»), sin movimientos contables; «Cuentas con tu equipo» no se abrió y queda probado solo en local. **I-202**, ficha nueva para un `PGRST303` anterior y sin investigar. Relevo en §1.a |
| **La búsqueda pendiente ya no cancela la navegación elegida (I-199) y «Cuentas con tu equipo» avisa: SOLO EN LOCAL, candidato junto con D-244 (2026-09-30 en Bogotá, D-245; I-200 nueva; sin push ni despliegue)** | **Hecho:** `useUrlSearch` descarta la búsqueda pendiente al **empezar** una navegación que sale de la pantalla o va Atrás/Adelante —`onRouterTransitionStart` en `src/instrumentation-client.ts`, `lib/navigation-start.ts`— y, dentro de la pantalla, no la cancela y la construye sobre la dirección a la que se va. Lo heredan cierre, boletas de los dos portales, clientes y el catálogo, sin arreglos por lista. «Cuentas con tu equipo» lleva `RowLinkPendingChevron` con el nombre del integrante. **Medido:** 9 de las 13 pruebas nuevas fallan con el buscador anterior y pasan con el nuevo; las 3 del equipo, igual con la tarjeta; en builds de producción, la carrera pasa de 2 navegaciones y la lista a 1 y la fila elegida, sin peticiones ni desplazamientos de más en buscar o abrir. **Abierto:** I-200 (la carrera al revés, anterior) e I-198, sin atribuir. `verify` ✅ 1.976; `test:db` ✅ 1.572 + 1. Relevo en §1.a |
| **«Revisar cuenta» sin aviso: la respuesta visual, corregida SOLO EN LOCAL; la causa, sin demostrar (2026-09-30 en Bogotá, D-244; I-198 e I-199; sin push ni despliegue)** | El dueño vio en producción la lista quieta y sin aviso tras pulsar «Revisar cuenta». **Hecho:** `RowLinkPending` (`useLinkStatus`, el recurso del menú): el botón dice «Abriendo cuenta…» en el mismo clic, la tarjeta del teléfono cambia de fondo y gira su flecha, y se anuncia «Abriendo la cuenta de {nombre}…»; la precarga no cambia. Medido en un build de producción local: aviso a 1 ms del clic, la misma única petición y el mismo tiempo de apertura; con demoras, cuelgues y fallos siempre acaba en la cuenta pulsada o la abre un segundo clic. **Sin demostrar** la causa del incidente (I-198): los registros son compatibles con un servidor lento ese tramo. **Encontrado y sin corregir:** I-199, la búsqueda con pausa cancela la apertura de una fila pulsada justo después. Los avisos de consola de la captura **no son de Rifas**. `verify` ✅ 1.966; `test:db` ✅ 1.572 + 1; E2E del cierre **15/15**, con 5 nuevas. Relevo en §1.a |
| **El cierre de cuentas EN PRODUCCIÓN (2026-10-01, 01:03 UTC; D-241 a D-243; `0080` y `edbc778`)** | **Publicado** con la autorización del dueño para C0–C7 de `RUNBOOK` §11, sin pausa ni interrupción: `0080` aplicada (24,7 s) y **`edbc778`** servido (`dpl_Gem4RUcLh5xzACmp2vQZ29cX48wZ`, build `a691f412c09e`). `verify:remote` 55 + 3 rojas a propósito antes y **58/58** después; C5 **CONTINUAR**, sin diferencias con lo ensayado ni filas tocadas; CI del PR y de `main`, 2/2; en vivo, todo en verde; registros sin errores. Las tablas del cierre, vacías: nadie registró nada; «Recibido $0» es lo correcto y los 4 premios siguen sin pago registrado. **La revisión del dueño (C7), conforme**, sin un movimiento registrado. Reversión del código: `dpl_Ai8D4euCmirhhtYvBqzWQKhG4ZEq` (`5f84e13`), compatible |
| **El candidato del cierre de cuentas, PREPARADO EN LOCAL (2026-09-30, D-243; sin push, migración ni despliegue)** | El dueño confirmó que **los vendedores todavía no le han entregado dinero** —«Recibido $0» es correcto— y que **no hubo premios pagados** en los 25 sorteos sin resultado guardado (no que no hubo premios ganados, ni que el historial esté completo). Sin cambios en el producto: I-194 e I-197 quedan como límites documentados que no requieren cambios para esta puesta en marcha; I-196 no afecta hoy. Los 4 premios del historial no se marcan solos: falta saber de cada uno si se pagó, quién, la fecha y, si su valor está por confirmar, el importe (`RUNBOOK` §11.2.a). **Candidato:** la cabeza de la rama con D-243; su código es el verificado en D-242 (`verify` ✅ 1.966, `test:db` ✅ 1.572 + 1) y su `0080`, la ensayada. **Falta:** C0 (lectura de producción), C1 (push y CI), la franja y la autorización de migrar y desplegar |
| **La puesta en marcha del cierre de cuentas, REVISADA (2026-09-30, D-242; producción en solo lectura; nada publicado)** | El dueño confirmó «Entrega parcial», que el vendedor a cargo registre y confirme los premios de sus integrantes, y la cadena. **«Empezar a contar desde hoy» se retira**: la cuenta suma todas las boletas pagadas y lo ya entregado quedaría pendiente (Z10-01); se registra la **historia real**, con fechas y por quien corresponde (BR-Z19, `RUNBOOK` §11.2). En producción, leída: la rifa activa tiene **25 sorteos sin resultado guardado** con ventas reales —sus dos cuentas con el dueño no se tratan como definitivas hasta que el dueño confirme (I-194, BR-Z20)—, **222 boletas a medias** —una entrega de abonos o de dinero bruto no cabe (I-197)— y ningún vendedor a cargo desactivado (I-196, BR-Z21). `verify` ✅ 1.966; `test:db` ✅ 1.572 + 1 (+9, `Z10`..`Z13`). **Falta la información del dueño** |
| **Cierre de cuentas, SOLO EN LOCAL (2026-09-30, D-241, `0080`)** | **Implementado, probado y con la publicación preparada y ensayada; nada publicado.** Dueño y Administrador: «Cierre de cuentas» (`/owner/settlements`); vendedores: «Mi cierre de cuentas» (`/seller/settlement`), con las cuentas de su equipo. El dinero sigue integrante → vendedor a cargo → dueño; la cuenta la calcula `settlement_account_rows` desde `seller_commissions`; solo confirma quien recibe; nada se borra. `verify` ✅ 1.966; `test:db` ✅ 1.563 + 1; `test:e2e` 986/989, con un fallo propio repetido en verde y dos conocidos (I-148, I-090). Publicar: `RUNBOOK` §11, **sin autorizar** |
| **La configuración de ganancias EN PRODUCCIÓN (2026-09-30, 18:00 UTC; D-236 a D-240; `0078` y `0079`)** | **Publicada** con la autorización conjunta del dueño para P4–P10: `0078` y `0079` aplicadas (36,0 s) y **`5f84e13`** servido (`dpl_Ai8D4euCmirhhtYvBqzWQKhG4ZEq`, build `334960b56704`). Pausa **cerrada 12 min 5 s** —de 12:48 a 1:00 p. m. en Bogotá— y **retirada**. `verify:remote` **54/54**; P9 en **CONTINUAR** contra la foto de P6; revisión del dueño conforme; registros sin errores. Producción **abierta y funcionando**. Siguiente trabajo del dueño: «Cierre de cuentas». I-190 e I-193, abiertas |
| **P4: comprobaciones previas en producción, SOLO LECTURA; la pausa NO se instaló (2026-09-30, 14:08–14:11 UTC)** | Autorizada P4, condicionada a que la franja sirviera. **P0 repetida, conforme**: proyecto `zqwu…`, sirve `9a64986`, base en `0077`, sin pausa ni gancho, `main` y el candidato `5f84e13` donde se esperaba. **Diagnóstico previo, limpio** (una boleta cobrada y un movimiento más que en P3: actividad normal). **La franja no era adecuada**: a las 09:10 de Bogotá quedaban 50 minutos antes de la hora del programador (10:00) y la ventana necesita del orden de 90, estimados. **No se instaló nada; producción sigue abierta e igual que antes.** Propuestas: miércoles 30/09 de 4:00 a 6:00 p. m. o de 7:00 a 9:00 p. m. (Bogotá). I-190 e I-193, abiertas |
| **D-240: I-191 e I-192 corregidas y el ensayo de P3 repetido, SOLO EN LOCAL (2026-09-30, 13:05–13:40 UTC; sin migración)** | Por decisión del dueño, **antes de la ventana**. **P9** (`gate-compare --operation migrations`) comprueba los efectos de datos de la `0078` y la `0079` —derivados de la foto de antes y de las reglas de la migración, por entidad— y da **CONTINUAR** sobre la copia; **DETENER** en las 8 alteraciones probadas. **La recuperación** (`scripts/earning-recovery.ts`) devuelve a las funciones que recrea el permiso exacto de la foto de antes de migrar: estructura **idéntica** y dinero con la misma huella, con privilegios alojados (7 concesiones) y locales (0). **La restauración** (`scripts/restore-backup.ts`) es una orden que se detiene ante el primer fallo. `verify` y `test:db` en verde sobre `86e13fc`. Producción, **sin tocar ni leer**. **Candidato nuevo: `5f84e13b93ad58ad7b0f8f8676d959169bd010a2`**, empujado sin `force` a la rama del PR #9 —que sigue en borrador—, con CI ✅ **2/2** (run `36723630637`). **P4 y siguientes, sin autorizar; I-190, abierta** |
| **P3: ensayo sobre una copia de producción restaurada en local (2026-09-30, 02:54–03:08 UTC)** | **Pasada en lo que comprueba**, sobre el candidato `30e28c5`: respaldo de producción limpio (0 `"auth".`, 0 credenciales) y consistente (A = B, 0 filas); copia **fiel** (12.360 filas iguales, 0 ajustes de privilegios); `0078`+`0079` en 8,8 s con el **dinero idéntico**, 0 problemas de acuerdos y **las cinco revocaciones efectivas** con los privilegios alojados; recuperación en 0,43 s, `0077`, dinero idéntico. **Dos hallazgos que decide el dueño antes de la ventana:** **I-191** (la comparación por fila de P9 dirá DETENER por diseño) e **I-192** (la recuperación deja 7 funciones sin `service_role`, más restrictivo). **D-236 sigue en el lote**, por decisión del dueño. Producción, solo leída. Relevo en §1.a |
| **P2: la rama de la publicación, su PR y su CI (2026-09-30, 02:30–02:45 UTC)** | **Empujada** `feature/detalle-boleta-admin` por avance rápido `cac81e8..30e28c5` (13 commits, sin `force`); **PR #9 en borrador** hacia `main` —fusionarlo desde GitHub publicaría código incompatible con `0077`—; **SHA verificado `30e28c56922940ab38611c64c16a7cceabf86b97`**; CI ✅ **2/2** (run `36660506172`: verificación 02:35:00–02:37:24, base de datos 02:35:00–02:41:25 UTC); la vista previa de Vercel, en rojo por D-066 exactamente. Antes, en solo lectura: producción sirve `9a64986`, base en `0077`, sin pausa. **D-236 va en la rama y su publicación sigue pendiente del dueño.** Nada publicado ni migrado. Relevo en §1.a |
| **I-190: la ficha del vendedor tardó más de lo habitual — diagnosticada, ABIERTA (2026-09-30)** | En la revisión del dueño con el puente servido **la navegación funcionó**; abrir la ficha de un vendedor como Administrador tardó más de lo habitual. **Registros leídos dentro de la hora:** la sesión de 02:01:08 a 02:02:32 UTC, tres aperturas de fichas, todo 200, sin errores ni renovación de sesión; **ninguna fuente de Vercel guarda la duración** en este plan (logs, CLI y observabilidad), así que ni la visita exacta ni su tiempo se pueden medir. **No se encontró una regresión atribuible al puente en las comparaciones realizadas**, en local con builds de producción: primera apertura 178 frente a 184 ms, posteriores 156,5 frente a 167, **las mismas 10 llamadas** a Supabase. Causa: **sin demostrar**. Relevo en §1.a |
| **PB: el puente de la pausa EN PRODUCCIÓN (2026-09-30, 01:16 UTC; D-239, sin migración)** | **Publicado** `9a64986` —`cac81e8` con solo el manejo de la pausa— por avance rápido desde `cac81e8` a las 01:15:19 UTC, tras el CI **2/2** del PR #8; `dpl_EWVDMtZTmjZmAo3N3wrmt53Qtpu8` **READY a las 01:16:22 UTC** con el alias `gestion-rifas.vercel.app`. En vivo: `41ee2474757c` servido, 36/36 rutas con **`/mantenimiento` en 200**, 7/7 cabeceras, 0 secretos, `verify:remote` 49/49, registros sin errores. **Base sin tocar:** `0077`, **sin la pausa instalada**. **Punto de reversión:** `dpl_BtpaT5y83gtFjBJ1DxioNZ5VAAaK` (`cac81e8`). Fusionado en local en `feature/detalle-boleta-admin` (`0e268df`, 0 archivos), sin empujar. **Siguiente: autorizar P2.** Relevo en §1.a |
| **Diagnóstico previo EN PRODUCCIÓN, SOLO LECTURA (2026-09-29, 23:39–23:46 UTC; P0 y P1 de `RUNBOOK` §10.2)** | **Conforme, nada escrito.** Proyecto `zqwu…`, confirmado por la CSP servida; sirve **`cac81e8`** (`b21a1caa33c5`, `dpl_BtpaT5y83gtFjBJ1DxioNZ5VAAaK`); base en **`0077`**, sin `0078` ni `0079`, sin esquema `pausa` ni gancho. Diagnóstico previo **limpio**: ninguna diferencia en comisiones ni ledger, nada que decidir. `verify:remote` **49 OK + los 5 en rojo esperados**; la matriz de la `0078` son 32 funciones que aún no existen y 5 con `service_role` que la migración revoca. `PGOPTIONS` no impuso la solo lectura: se revisaron las consultas. **Siguiente: la autorización del puente (PB).** Relevo en §1.a |
| **La publicación de D-237 y D-238, PREPARADA Y ENSAYADA, SOLO EN LOCAL (2026-09-29, D-239, sin migración)** | Lo que la revisión señaló, comprobado: la `0079` puede fallar con la `0078` ya confirmada (**I-186**, reproducido también por una sesión corriente entre las dos), la ventana no se controlaba y la recuperación podía negarse con el código anterior ya servido. **La pausa de la API** (`supabase/maintenance/`, `scripts/maintenance-pause.ts`): cerrada, PostgREST rechaza con 423 toda petición salvo la de un perfil permitido, **drena** las que estaban dentro y solo **abre** si la base, el commit y lo servido son pareja; en la aplicación, `/mantenimiento` con la sesión intacta. **El puente** —`cac81e8` con solo eso— en la rama local `fix/puente-pausa-publicacion`, sin publicar. **Estados** y comprobación previa con el guardia del propio script (`scripts/earning-recovery-check.ts`); si se puede volver, primero el esquema. **Restauración completa** (I-183) con I-187 e I-188 encontradas y corregidas. **I-184 aceptada** por el dueño. `verify` 1.887/1.887, `test:db` 1.510 + 1, E2E 103/103. **Nada publicado.** Relevo en §1.a |
| **Revisión de D-237 antes de publicarla, SOLO EN LOCAL (2026-09-29, D-238, `0079`)** | **Dos defectos confirmados y corregidos, los dos anteriores a D-237 (desde la `0031`):** reorganizar no le daba sus boletas al padre nuevo cuando el integrante ganaba lo mismo (**I-180**), y el Dueño y el Administrador cambiaban por PostgREST el acuerdo de equipo de un integrante, que es de su padre (**I-181**). La `0079` corrige los dos disparadores y se comprueba sola. **Diagnóstico previo** sobre `0077` (`scripts/earning-precheck.ts`), **publicación y recuperación ensayadas** (`RUNBOOK` §10): con tráfico la `0078` se interbloquea (**I-182**), así que se migra sin tráfico y con `lock_timeout`; recuperación de datos preservados `supabase/recovery/0079_a_0077.sql`. Decide el dueño **I-184**. **Sin publicar.** Relevo en §1.a |
| **Configuración de ganancias, SOLO EN LOCAL (2026-09-29, D-237, `0078`)** | Lista general de tramos versionada en «Configuración» → «Ganancias de vendedores»; alta del personal con fijo o tramos (generales o personalizados), nunca la mitad; ficha «Cómo se le paga» con cambio explícito; el tramo del jefe cuenta su equipo y gana su tarifa menos la del integrante; ningún integrante gana más que su padre. **Quien cobraba la mitad la conserva.** `verify` 1.823/1.823, `test:db` 1.483 + 1, E2E 966/973 con los siete explicados. **Sin publicar: `RUNBOOK` §10, no autorizado.** Relevo en §1.a |
| **I-174 resuelta, SOLO EN LOCAL (2026-09-28 en Bogotá, D-236)** | El proxy aplica lo que Supabase pide escribir —cookies renovadas o borradas y `Cache-Control`, `Expires` y `Pragma`— también a la **redirección a `/login`**, que antes salía sin ello. Reproducido antes con Auth simulado y en un build de producción con GoTrue local: la 307 perdía el borrado de una sesión revocada y `/login` repetía la renovación fallida (errores del servidor **2 + 2 → 2 + 0**). **No confirma la causa** de la agrupación `Invalid Refresh Token`. Sin migraciones ni cambios en `getUser()`, `signOut()`, políticas, dependencias o configuración. **Sin publicar**: producción sigue en `cac81e8`. Relevo en §1.a |
| **I-173 EN PRODUCCIÓN (2026-09-28, D-235)** | **Publicado** `cac81e8` por avance rápido desde `5a53bfc` a las 18:00:43 UTC, tras el CI **2/2** del PR #7; `dpl_BtpaT5y83gtFjBJ1DxioNZ5VAAaK` **READY a las 18:01:41 UTC** con el alias `gestion-rifas.vercel.app`. Sin migraciones: siguen `0001`–`0077`. En vivo, en solo lectura: `b21a1caa33c5` servido, 35/35 rutas, 7/7 cabeceras, 0 secretos, `verify:remote` 49/49 y 0 errores. **Punto de reversión:** `dpl_28diGFnRGMkFDbAGBMEFLKiLViv2` (`5a53bfc`), compatible. **Cerrada el 2026-09-29 con la aprobación del dueño**, que revisó en producción lo que tenía a mano; el caso de una boleta pendiente, **validado solo en local** (no hay ninguna en producción). Relevo en §1.a. *Lo que se publicó:* en el detalle de boleta del **vendedor**, «Estado y resumen de pago» reparte «Estado» y «Estado de pago» por el ancho de la **tarjeta** —`@container`, una columna hasta 22 rem y dos desde ahí—, la regla de «Estado y venta» del administrativo. «Pendiente de aprobación» ya no se monta sobre «Sin venta» (27 px a 320, 7 a 360). Escritorio, igual que antes; tableta, los estados apilados. Una línea de código y una prueba de regresión que falla con el componente anterior. **Sin empujar.** Relevo en §1.a |
| **El detalle de boleta administrativo EN PRODUCCIÓN (2026-09-28, D-234)** | **Publicado** `5a53bfc` por avance rápido desde `ee3d793` a las 14:00:27 UTC, tras el CI **2/2** del PR #6; `dpl_28diGFnRGMkFDbAGBMEFLKiLViv2` **READY a las 14:01:11 UTC** con el alias `gestion-rifas.vercel.app`. Sin migraciones: siguen `0001`–`0077`. En vivo, en solo lectura: `9344d62d5e40` servido, los 5 selectores de D-234 en la CSS, 35/35 rutas, 7/7 cabeceras, 0 secretos, `verify:remote` 49/49 y 0 errores. **Punto de reversión:** `dpl_92arEyyhRL4L8uHLNt1iGjGsn5BA` (`ee3d793`), compatible. **Revisado por el dueño con su sesión como Administrador y como Vendedor**, con sus registros leídos dentro de la hora y limpios; **como Dueño, no confirmado** en producción. *Lo que se publicó:* cuatro tarjetas —Números de la boleta, Vendedor y rifa, Estado y venta, Detalles de la boleta— con las piezas del vendedor (`TicketDetailParts`, `RecordLinkCard`), una columna hasta `lg` y dos desde ahí; las cinco acciones, a 44 px en el teléfono y en su fila bajo el título hasta `lg` (`PageHeader stackActions`). **D-198 intacto**: mismas consultas, acciones, RPC y permisos; sin migración. El detalle del **vendedor**, idéntico byte a byte en 84 capturas. Relevo en §1.a |
| **Color v2 y el detalle de boleta del vendedor EN PRODUCCIÓN (2026-09-28, D-230 a D-233)** | **Publicado** `ee3d793` por avance rápido desde `6943b7f` a las 00:22:20 UTC, tras el CI **2/2** del PR #5; `dpl_92arEyyhRL4L8uHLNt1iGjGsn5BA` **READY a las 00:23:10 UTC** con el alias `gestion-rifas.vercel.app`. Sin migraciones: siguen `0001`–`0077`. En vivo, en solo lectura: `087eb866b494` servido, Color v2 en la CSS, 35/35 rutas, 7/7 cabeceras, 0 secretos, `verify:remote` 49/49 y 0 errores. **Punto de reversión:** `dpl_8A5qzJkasdV7tt3HtN23YuH1j8Tc` (`6943b7f`), compatible. **Revisión del dueño con su sesión, hecha** (00:31–00:33 UTC), con sus registros leídos dentro de la hora: todo 200, sin `POST` ni errores. Relevo en §1.a |
| **El lote D-211 a D-226 EN PRODUCCIÓN (D-229, 2026-09-26): `0075`–`0077` y `6943b7f`, con el puente como punto de reversión; P0–P10 cerradas** | **Publicado el 2026-09-26** con autorización expresa del dueño (`DEPLOYMENT` §3.3.a, P0–P8): `0075`–`0077` aplicadas de 01:34:40 a 01:34:57 UTC —respaldo validado en local, `verify:remote` **49/49** y la comparación por fila **CONTINUAR** con 0 filas tocadas— y **`6943b7f`** servido desde las 01:37:51 UTC (`dpl_8A5qzJkasdV7tt3HtN23YuH1j8Tc`), por avance rápido desde el puente, con el CI **2/2** en el PR #4 y en `main`. **Reversión del código: el puente**, `dpl_EP2hsFeRaE63MjRbQRLukvHk9cQA`, sin tocar la base; la pulsa el dueño. **P9 y P10, cerradas** el mismo día con las sesiones del dueño; los registros de la imagen, leídos con una segunda prueba (17:38 UTC): dos 200 desde `6943b7f`, sin errores. *Lo que sigue en esta celda es la historia de la preparación.* **El puente (D-228; opción A de D-227, aprobada por el dueño): EN PRODUCCIÓN desde el 2026-09-26 a las 00:15:38 UTC** —`e6c2c5f`, `9acbfa8` con **solo** Next 16.3.6, `dpl_EP2hsFeRaE63MjRbQRLukvHk9cQA`—, por avance rápido tras el CI 2/2; S4 **cerrada**: el dueño vio y descargó la imagen semanal con su sesión en ~1 s, con los registros limpios, y `/_next/image` lo sirve Vercel. **Fusionado en la rama del lote, en local** (`5f5dace`, 0 archivos cambiados, sin rebase). **La puerta del lote —P0–P10 con PB, el empuje de la rama y su CI antes de migrar— está preparada y NO autorizada** (`DEPLOYMENT` §3.3.a). Antes, medido en local: E2E **794/798** en `0074` y en `0077`, con sus cinco fallos distintos **reproducidos en `9acbfa8` con Next 16.3.0**; la imagen semanal en los tres órdenes con el optimizador, también en el artefacto Linux; unitarias **1.522/1.522** en Linux. **Comprobado en producción, solo lectura, el 2026-09-25 (D-227):** sirve `9acbfa8` con Next 16.3.0 (`dpl_7zSz…`, el último despliegue de producción); tiene `0001`–`0074` y le faltan **exactamente** `0075`–`0077`; `verify:remote` **45 OK + las 4 esperadas**. **Pendiente:** `0075`–`0077` y D-211 a D-226. **Medido en local:** transición sin fallos, `9acbfa8` compatible con `0077`, privilegios A/B, recuperación probada y **ningún fallo de E2E de `HEAD` sin causa** (D-222). **I-163 corregido en local** (D-223): E2E completa 908/909, solo I-090; su proceso hijo ya falla sin excepciones sin capturar (corrección de D-223) y `sharp` se carga al generar la imagen, no al arrancar (**I-167 resuelta en local**, D-224); el empaquetado, **ensayado en Linux** en local (I-166). **D-225:** `list-order` ya no deja datos (I-169); I-168 es anterior al lote y **también de `next start`** —defecto de Next corregido solo en *canary*; en Vercel no aplica según Next, sin comprobar—, con su prueba ya sincronizada (D-226). **D-226:** `next` y `eslint-config-next` en **16.3.6** por GHSA-vcvr-r3jv-pc5j y otros dos avisos críticos; producción está en su rango **sin explotabilidad demostrada** (I-170); con 16.3.6 el optimizador ya no quita el cargador SVG y el proceso hijo de D-223 se retiró. **También comprobado (D-227):** `search_tickets` ya tiene `service_role`, así que publicar no lo cambia (I-132 sigue abierta en su parte general); los disparadores de recarga de PostgREST, activos e iguales a los locales; Node **24.x** por configuración, sin la versión exacta. **Dictamen: nada impide autorizar la publicación.** La reversión: el puente ya está publicado, así que **tras publicar el lote se volvería al puente**, con 16.3.6, si no se despliega nada entre medias. Nada de esto autoriza publicar el lote |
| **Códigos de rifa a partir de 1.000 (SOLO EN LOCAL, 2026-09-23, D-220, `0077`)** | **I-157 cerrada.** R999 → R1000 → R1001 sin recortar; ningún código existente cambia. Quedan I-160 (orden por código de texto, decisión pendiente) e I-161 |
| **Historial de abonos de la ficha, paginado (SOLO EN LOCAL, 2026-09-23, D-219)** | **I-156 cerrada.** La ficha pagina sus abonos en la base y el detalle de boleta filtra los suyos en la base. `DataTablePagination` ya no suelta el foco y, con `scrollTargetId`, no devuelve arriba del todo. Queda **I-159** (boletas de la ficha, mismo corte). Sin migración |
| **Estados del vendedor al buscar y limpieza de las pruebas de orden (SOLO EN LOCAL, 2026-09-23, D-218)** | Buscando, la frase de los estados de «Mis boletas» dice el orden de texto de `search_tickets` («primero Asignada»); sin buscar, el del enumerado. Las pruebas de orden ya no dejan rifas: dos pasadas seguidas, nueve recuentos idénticos. §1.c ya no presenta I-155 como pendiente. Sin migración |
| **Ordenar desde el teléfono en el portal del personal (SOLO EN LOCAL, 2026-09-23, D-217)** | **I-155 cerrada en los dos portales.** «Boletas» del Dueño y del Administrador usa el mismo control con su lista blanca: Boleta, Rifa y Vendedor; nunca cliente ni dinero. Sus estados se describen con frases propias porque `admin_list_tickets` los ordena como texto. Dos defectos del control compartido, corregidos para los dos portales: venía vacío en el HTML del servidor y recortaba la frase más larga a 320 px. Sin migración ni consultas |
| **Correspondencia del control de orden (SOLO EN LOCAL, 2026-09-23, D-216 y su corrección)** | **CERRADO en `8514ef9`.** El selector decía un orden y la lista salía en otro, en cuatro combinaciones. Un orden válido que el teléfono no ofrece ya no cae al valor por defecto: se describe («Rifa, de la Z a la A»). Buscando, «Mis boletas» sale por **relevancia**, y la opción que restablece lo dice **también** cuando además hay un orden descrito. Y `?sort=name` en «Mis clientes» es el orden de siempre pedido por su nombre: se enseña como tal **sin reescribir la dirección**. Se distingue de un orden que la consulta **rechaza**, que sí cae al de siempre. **La prueba que exigía el comportamiento equivocado se invirtió.** Sin migración |
| **Ordenar desde el teléfono (SOLO EN LOCAL, 2026-09-22, D-215)** | **I-155 cerrada para el portal del vendedor.** «Mis boletas» y «Mis clientes» tienen en el teléfono un control de orden en su propia línea, cuyas opciones nombran la columna y el sentido —«Falta, de mayor a menor»—. No cabía como tercer botón a 320 px ni podía ir dentro de «Filtros», que cuenta filtros y escondería el orden activo. Reutiliza la ordenación de servidor de D-213/D-214; sin dependencias, sin consultas y **sin migración**. Al probar el teclado apareció un defecto propio —el control perdía el foco al deshabilitarse— y se corrigió. **Sigue abierto** el mismo hueco en el portal del personal |
| **Orden y paginación EN LA BASE (SOLO EN LOCAL, 2026-09-22, D-214)** | **Cierre de P1-B y P1-H.** Las siete listas ordenan y paginan en PostgreSQL: Vendedores, Rifas y Administradores dejan de leer su lista entera —migración 0076, dos vistas y dos funciones— y «Cliente», «Falta», «Progreso» y «Vendedor» vuelven a ofrecer orden. **I-153 e I-154 resueltas**; I-158 era anterior. Medido con 20.033 boletas: de 2 consultas y 2.206 filas a 1 consulta y 25 filas. D-198 intacto: el personal no obtiene ni una fila de la vista del vendedor |
| **Orden y paginación de listas (SOLO EN LOCAL, 2026-09-22, D-213)** | **P1-B y P1-H.** Siete listas ordenan **sobre el conjunto filtrado entero** —cuatro en la base, tres en el servidor—; el orden vive en la dirección y vuelve a la página 1 al cambiarlo. **Vendedores, Rifas y Administradores** paginan y ya no se truncan en las 1.000 filas de PostgREST. Migración **`0075`**: el orden pedido manda sobre la relevancia en `search_tickets` y `admin_list_tickets`, con **lista blanca en SQL** y la del personal **sin cliente ni dinero** (D-198). Lo que la base no puede ordenar **deja de ofrecerse** (I-154). Tres pendientes anotados: I-153, I-154, I-155 |
| **Foco al cerrar una confirmación (SOLO EN LOCAL, 2026-09-21, D-212)** | **I-152 resuelta.** `ConfirmDialog` dejaba el foco en `body`; ahora vuelve al control que lo abrió —también cuando se abre desde un menú, donde el destino es el «⋯»— y, si ese control desaparece al repintarse el árbol («Anular boleta»), al contenido. Arregla sus **doce** usos sin tocar ninguno, sin dependencias y sin cambios visuales. **Sigue abierto:** «Asignar la boleta», que usa `Dialog` |
| **Cierre del bloque 1 (SOLO EN LOCAL, 2026-09-21, D-211)** | **Los siete fallos de E2E eran de la base local, comprobado en tres pasadas** (acumulada 7/31 · en `git stash` los mismos 7 · recién sembrada **31/31**). Se corrigió un defecto propio: con «Cantidad» vacía ya no se anuncia un error que no se pinta. Se documentan dos ajenos, **I-151** y **I-152**, sin corregirlos. La propuesta de persistencia quedó **rectificada**: `sessionStorage` no sobrevive al cierre de la pestaña y el efecto de `beforeunload` sobre la caché de navegación depende del navegador |
| **Auditoría visual, bloque 1 (SOLO EN LOCAL, 2026-09-21, D-211)** | **Tres arreglos de interfaz, sin migración.** En modo selección los dos números de una boleta **ya no son enlace**: tocarlos marca en vez de abrir el detalle (P1-A). «Generar filas» **pregunta** antes de borrar filas escritas, y solo si hay algo que perder (P1-C). La cantidad **no se recorta en silencio**: fuera de rango no se genera, se explica el límite y el campo conserva lo escrito (P2-3). `beforeunload` queda **fuera** por decisión del usuario. Los tres se reprodujeron antes de tocarlos. Relevo en §1.a |
| **Alineación de campos D-210 — EN PRODUCCIÓN desde el 2026-09-19** | **`9acbfa8` servido**: identificador `484ebe210458`, CSS con `content-start`. PR #2, CI 2/2 en el PR y en `main`. Avance rápido `6401bd0..9acbfa8`. **Punto de reversión:** `dpl_5XSSrdetXhFpNoyig8SHEHgfYG7y` (`6401bd0`), no `318357c`. Sin migración. **Pendiente del dueño:** Día/Hora con sesión. Relevo en §1.a |
| **Prueba de oscuro de D-210, corregida (SOLO EN LOCAL, 2026-09-19 — antes de publicar)** | La E2E «en oscuro» **no activaba `.dark`** en `73f3e83`. Ahora la clase se pone después de abrir el diálogo y se exige el token `#0a0a0a`. `FormItem` no se tocó |
| **Alineación de campos en la misma fila (SOLO EN LOCAL, 2026-09-19, D-210 — antes de publicar)** | **`FormItem` empaqueta hacia arriba** (`content-start`): Día y Hora, y el resto de filas con ayuda o error, dejan de desnivelarse. Medido **14 px** antes, 0 después |
| **Bre-B y «Otros» en las cuentas para recibir pagos — EN PRODUCCIÓN desde el 2026-09-19 (D-209), con I-140 corregida** | **Producción tiene `0073` y `0074`** (aplicadas de 17:53:21 a 17:53:39 UTC, con respaldo validado y **CONTINUAR** en cada comparación por fila: 0 filas tocadas) **y sirve `6401bd0`** (`dpl_5XSSrdetXhFpNoyig8SHEHgfYG7y`, READY a las 17:57:44 UTC): en vivo en verde, `verify:remote` **46/46**, sin errores de ejecución y el CI **2/2** en el PR y en `main`. **I-140 corregida en la prueba**: ya no pone en rojo el CI. Punto de reversión del código: `dpl_Fn6UBZjA6vTPbjViHDaV6GGWuemE` (`318357c`), usable **solo mientras no haya cuentas Bre-B ni «Otros»** (`DEPLOYMENT` §2.2). **Pendiente del dueño:** las comprobaciones con sesión. Relevo en §1.a |
| **Bre-B y «Otros» en las cuentas para recibir pagos (SOLO EN LOCAL, 2026-09-19, D-209 — antes de la promoción)** | **Dos formas más en «Configuración» → «Cuentas para recibir pagos»**, con su columna `identifier` —la llave de Bre-B o el número o identificador de «Otros»—, guardada **tal cual** y sin espacios exteriores (BR-M10). Duplicados: las formas de siempre, por dígitos; las nuevas, por el identificador **entero y con mayúsculas** (BR-M08). Migraciones **`0073`** (solo el enumerado) y **`0074`** (columna, CHECK, índice, dos funciones de la regla y las dos RPC con `p_identifier`), **solo en local**. **Producción no se tocó ni se leyó**: sigue en `0072` y `318357c`. `test:db` **1.402 + 1**, `verify` **1.522**, E2E **775/779** con las 8 nuevas en verde —los 4 fallos, conocidos o anteriores a D-209: I-090, I-106 e I-148—; ensayo sobre datos existentes **12/12**, escenario B idéntico y `verify-remote` local **46/46**. Relevo en §1.a; orden de promoción, **sin ejecutar**, en `DEPLOYMENT` §2.2 |
| Historial de premios ganados (EN PRODUCCIÓN desde el 2026-09-19 — puertas 1 y 2 hechas; puerta 3 desplegada y detenida por el CI, I-140) | **Producción tiene `0067`–`0072`, los dos premios reconocidos y `318357c` servido.** Puerta 1: respaldo validado, delta idéntico al aprobado, `verify:remote` 44/44, CONTINUAR. Puerta 2: Bogotá 2862 y Cundinamarca 4820, «Premio diario», $500.000 cada uno, por el cargador con su huella; T1 = T0 + 2 premios + $1.000.000, 2 clientes. Puerta 3: `dpl_Fn6UBZjA6vTPbjViHDaV6GGWuemE` READY, `76a253b25ca1` servido, en verde en vivo, 44/44, CONTINUAR, sin errores de ejecución, **pero el CI de `318357c` en rojo por I-140** (1 de 1.374): no cerrada, **sin revertir**. Pendiente del dueño: I-140 y los recorridos con sesión. Relevo en §1.a |
| Historial de premios ganados (ETAPA 4 — PREPARACIÓN DE LA PROMOCIÓN, SOLO LECTURA EN PRODUCCIÓN, 2026-09-18; Y SU CORRECCIÓN I-145, EN LOCAL) | **La promoción está preparada y comprobada; ninguna puerta que escribe está autorizada.** **Producción, leída sin escribir:** migraciones `0001`–`0066` —pendientes, exactamente `0067`–`0072`—; `verify:remote` **41 + 3 en rojo a propósito**; la estructura en `0066`, idéntica a una base local con **todos** sus privilegios; las **dos coincidencias, como las confirmó el dueño**, y un único «Premio diario» vigente; el historial, en 0; ninguna otra coincidencia vendida del sistema de siempre. ⚠️ **El despliegue servido es `6da9bcb`, no `da81663`**: dos commits solo de documentación encima, mismo código; cambia el punto de reversión de la puerta 3. **El cargador tiene su modo de producción** —reutiliza la puerta de la transición y exige el proyecto esperado, la organización dos veces y la huella de una vista previa en los dos destinos—, probado con el script de verdad contra la situación reproducida; las **herramientas de puerta están versionadas** —foto por fila, comparación con la «Opción A», sonda del historial y ensayo con los privilegios de producción—; y `RUNBOOK` §9 está **rehecho**. **Después, en local (I-145):** el comparador de la puerta daba CONTINUAR con fotos locales presentadas como de producción —lo encontró el dueño—; ahora las fotos son `gate-snapshot/v2` y ningún veredicto sale sin comprobar su procedencia y la conexión, y las de la Etapa 4 se toman de nuevo. `verify` **1.497**, `test:db` **1.373 + 1 omitida**; la E2E, la de la Etapa 3 (768/771). **Sin migración.** Relevo en §1.a |
| Historial de premios ganados (ETAPA 3 — AUDITORÍA EN LOCAL Y PROMOCIÓN PREPARADA, 2026-09-18) | **La auditoría encontró siete cosas y las siete se demostraron antes de tocarlas; tres migraciones nuevas, solo en local.** **`0070`**: el personal no podía elegir en «Vendedor» a quien vendió y hoy es Administrador —ahora sale como «Nombre (ya no vende)»—. **`0071`**: `anon` obtenía el inicio operativo por PostgREST pese a su `REVOKE`, porque la función inmutable se plegaba en un plan reutilizado (**I-141**). **`0072`**: ensayando en local con el privilegio por defecto de producción, `current_seller_org_ids()` nacía ejecutable por `service_role` (**I-143**). Además, el aviso de cobertura dejó de desmentir a un premio conservado cuyo resultado entró en conflicto —«con el resultado sin confirmar o por verificar» y «puede que esos sorteos tengan premios que no aparecen aquí»—, y tres pruebas dejaron de compararse consigo mismas o de deducir un bloqueo del reloj. Auditado **sin defecto**: la matriz de acceso de nueve personas por PostgREST, lo ajeno igual a lo inexistente, el volumen (3.000 boletas, 328 premios, un modelo independiente del motor), el rendimiento (**4–14 ms**, sin índices) y **42** pantallas. **El procedimiento de promoción está en `RUNBOOK` §9: preparado, no autorizado.** Nada se leyó ni se escribió en producción |
| Historial de premios ganados (ETAPA 2 — LAS PANTALLAS, EN LOCAL, 2026-09-17) | **Existen `/seller/prizes`, `/owner/prizes` y los resúmenes de las fichas del cliente y del vendedor, solo en local.** Leen con la sesión por las cuatro funciones y `prize_award_coverage()`; la interfaz **no suma nada** y el personal **no recibe ni envía** un dato de cliente. Una migración nueva, **`0069`**: la cobertura contaba como pendientes sorteos cancelados o suspendidos y los de rifas en borrador o anuladas —reproducido antes de tocarlo, **I-138**—. La revisión visual encontró tres defectos y los tres se corrigieron: la tabla no cabía a 1.440 px, un nombre largo se montaba sobre la columna de al lado y, en la barra de filtros **compartida con los reportes**, 9 px de desplazamiento lateral a 320 px (**I-139**, anterior a este encargo). **Ni una escritura en producción.** La Etapa 3 —auditoría— necesita autorización propia. Relevo en §1.a |
| Historial de premios ganados (ETAPA 1 CORREGIDA — BASE Y LECTURAS EN LOCAL, SIN PANTALLAS, 2026-09-17) | **La revisión de la Etapa 1 encontró siete cosas y las siete se reprodujeron antes de tocarlas** (migración **`0068`**, solo en local): la unicidad de un reconocimiento contaba los **anulados** e impedía anular y volver a registrar; el informe del cargador hablaba de la **entrada** y no de lo almacenado, y ante otro importe respondía «ya estaba» sin escribir; un **duplicado dentro de la petición** pasaba sin aviso; las lecturas del vendedor **no exigían su rol**, y **el mismo hueco era anterior a este encargo** —un ex vendedor ya Administrador leía por PostgREST las fotografías de sus antiguas ventas con el `client_id` dentro, **I-137**—; `numbers_changed` miraba **los dos** números; el origen **declarado** presentaba las condiciones de hoy como históricas; y **la carrera de I-134 no estaba cerrada** —«la clave ajena serializa» era una conclusión equivocada: las dos operaciones confirmaban y dejaban la fotografía con un número que la boleta ya no tenía—. Todo corregido, con **BR-J23**, el **suelo** del historial en la base y la **cobertura pendiente** calculada. `test:db` **1.329**, `verify` en verde y `verify:remote` **41+1 en rojo a propósito**. **Sin pantallas —Etapa 2, sin autorización— y sin una sola escritura en producción.** Relevo en §1.a |
| Historial de premios ganados (ETAPA 1 de 4 — base y lecturas en local, 2026-09-17) | **El contrato está aprobado (D-208) y la base está hecha, solo en local.** Migración **`0067`**: `declared_prize_awards` —el premio que reconoce el **negocio** sobre una coincidencia que el motor no puede premiar—, `prize_award_rows` como única definición de qué es un premio ganado, las **cuatro lecturas** con sus **cuatro indicadores** en PostgreSQL, el cargador de la service role y el cerrojo de **BR-I16** —los números de una boleta con coincidencias no cambian por ninguna vía—. Reglas **BR-J17..BR-J22**. Los **dos premios confirmados** —**$1.000.000**— están ensayados de punta a punta en local, idempotentes. **I-134 e I-135 resueltas en local**; **I-133 acotada**: el tramo 09/08–24/08 sigue **pendiente de información** (respuesta H2). `test:db` **1.305**, `verify` en verde, y `verify:remote` **41+1 en rojo a propósito** hasta promover la `0067`. **Sin pantallas —Etapa 2, sin autorización— y sin una sola escritura en producción.** Relevo en §1.a |
| Historial de premios ganados (ETAPA 0 de 4 — contrato propuesto, 2026-09-17) | **Lo que existe es una propuesta y un diagnóstico; no hay código ni regla nueva.** El contrato está en **D-208**, marcada **PROPUESTA NO APROBADA**: pantallas y rutas (`/seller/prizes`, `/owner/prizes`, resumen en la ficha del cliente y acceso desde la ficha del vendedor), permisos —la política de `0057` ya da al vendedor **solo lo suyo, sin equipo**, y el personal iría por una proyección `admin_*` de lista blanca, sin un solo dato de cliente—, contabilización —premios **ganados**, no entregados; dos cifras de dinero y nunca una— y la estrategia histórica. **Cobertura real, verificada en el proyecto real en solo lectura:** inicio operativo **2026-08-09**; **20** resultados confirmados (25/08 → 16/09); **2** coincidencias fotografiadas y **0** premios registrados; las dos coincidencias **conservan el sistema de siempre** y por diseño no pueden llevar premio. Entre el 09/08 y el 24/08, **13** sorteos de la ventana sin ningún resultado. **Abre I-133** (cobertura), **I-134** (el personal puede editar los números de una boleta que ya salió en un sorteo) e **I-135** (un resultado confirmado puede pasar a `conflict`). **Bloqueante:** el dueño responde las seis preguntas de D-208 antes de la Etapa 1. **Nada se escribió en producción.** Relevo en §1.a |
| Premios configurables por rifa (ENTREGA 5 COMPLETA — EN PRODUCCIÓN desde el 2026-09-17) | **Las tres puertas, el 2026-09-17 (`RUNBOOK` §8):** `0058`–`0066` aplicadas de 14:04:05 a 14:05:58 UTC y `da81663` desplegado; la rifa **«SORTEO CAMIONETA KIA 2027»** termina el **21/12/2026** desde las 15:21:19 —5 avisos, y la guardó una sesión autorizada de Administrador, desviación aceptada por el dueño— y es **`configurable`** desde las **17:40:12.566 UTC**, con la transición `af9cdbe2-0d50-43db-b12a-42ded57b1cae`, sus **seis** premios y los **45** sorteos anteriores en el sistema de siempre. `verify:remote` **41/41**. **Pendiente solo** observar, en lectura, el primer resultado posterior al instante (Bogotá 2864 del 17/09; su único premio aplicable es el Premio diario). Relevo en §1.a. **Antes, Puerta 1 suspendida y `0066` (2026-09-17, D-207):** la Puerta 1 —`0058`–`0065` y `be26419`— se autorizó y **no escribió nada**: el preflight de solo lectura vio que en el proyecto real toda función nueva nace ejecutable por `service_role` y en local no (**I-132**), y que **35 funciones de la entrega** habrían quedado al alcance de la clave de servicio. El dueño la **suspendió**. La **`0066`** fija quién ejecuta cada una de las 62 —las seis RPC con sesión, `admin_audit_log` con su contrato, y solo `transition_raffle_prize_mode` y `confirm_lottery_result` con la service role; las otras 53, **nadie**— y se comprueba a sí misma; `verify:remote` **41**. **La próxima Puerta 1 tiene que autorizar `0058`–`0066` y el commit nuevo.** Relevo en §1.a. **Antes, corrección de D-206 (2026-09-16, `0065`):** el aviso de fechas llega **también a quien las cambia**, que sigue siendo su actor, y la **puerta 2** la hace **el Dueño con su sesión** desde Editar —el agente se detiene, da los pasos y solo verifica en lectura—; la frontera temporal y los 25 sorteos, aprobados por el dueño y sin cambios. **Antes, corrección local de la Entrega 5 (2026-09-16, D-206, `0064`):** el dueño confirmó la rifa y decidió **extenderla al 21/12/2026** —todavía no—; los sorteos cuyo corte llegó antes de la transición **conservan el sistema de siempre** con el **instante efectivo**, así que los 25 de **I-127** ya no bloquean ni se pierden; y cambiar las fechas de una rifa activa **avisa** (BR-R12). `RUNBOOK` §8 tiene **tres puertas** y ninguna se ha pedido. **Antes, Entrega 5 (2026-09-16, D-205):** la parte local está hecha y en `7d80c18` —I-128 resuelta, la puerta de producción del script, `verify:remote` +3—, y el preflight de **solo lectura** del proyecto real **la detuvo**: la rifa real —`d64af684-1378-45b9-bb71-2141a58a5013`, «SORTEO CAMIONETA KIA 2027»— **termina el 01/11/2026** y no contiene ningún premio (**I-129**), y tiene **25 sorteos jugados sin resultado confirmado** (**I-127**). **Producción no se tocó**. Relevo en §1.a. **Estado al 2026-09-16, sin ambigüedad:** en la rama `feature/premios-configurables` —**sin fusionar, sin empujar y sin desplegar**— existen **cuatro** entregas, y ninguna más. **Entrega 1, el contrato y el modelo** (D-199, D-200 y D-201; `0058` y `0059`; BR-J01..BR-J15): `raffle_prizes` (identidad, orden, estado y puntero), `raffle_prize_versions` (condiciones **inmutables**, una por guardado), `raffle_prize_schedule_rules` (períodos canónicos) y `raffle_prize_reward_options` (una fila por alternativa), escritas **solo** por **seis RPC** —crear, publicar, archivar, restaurar, reordenar e historial— y autorizadas por la **capacidad** `raffles.prizes.manage` (`has_org_capability` en la base; `authorizeCapability` en la aplicación). **Entrega 2, el panel** (D-202, `0060`, con su corrección y su cierre visual): `/owner/raffles/[raffleId]/prizes` y `/review`, el proceso de tres pasos para crear una rifa, **«Revisar y activar» como único camino** para activar un borrador configurable y **`hasCapability(membership, …)` como resolvedor central** de capacidades. **Entrega 3, el motor** (D-203, `0061`, **corregida** con `0062`): al confirmar un resultado, `match_lottery_result` corre la rama de siempre para las rifas `legacy` y los premios de las `configurable` —la versión publicada **estrictamente antes del corte** `least(original, oficial)`, que calcula **solo** `raffle_prize_draw_cutoff`; cuatro cifras o las tres últimas; y **las cuatro mandan sobre las tres POR CLIENTE**—, y guarda cada coincidencia con su premio y **su versión** en `lottery_ticket_match_prizes`, inmutable e idempotente. Los avisos **cuentan boletas** y dicen que una boleta **coincide con este resultado**. **Entrega 4, la transición** (D-204, `0063`): `transition_raffle_prize_mode`, **solo para la service role**, convierte **una** rifa que ya existía —elegida por su identificador, con su organización, nombre, estado y fechas comprobados— **entera o nada** y **sin tocar** boletas, clientes, pagos ni coincidencias: premios, modo, **un** aviso por membresía activa y **una** fila de bitácora del «Sistema». **Por omisión es una vista previa** que ejecuta todo y lo deshace. **Se niega** mientras quede en la ventana de la rifa un sorteo jugado sin resultado confirmado (**I-127**: probable en producción). La puerta del disparador es una fila de `raffle_prize_transitions` escrita **en la misma transacción**, que nadie más puede escribir. Los **seis** premios confirmados viven **una sola vez** en `confirmedRafflePrizes` (`transition.ts`); el diario y el de los sábados empiezan en el **primer sorteo pendiente el día de la transición**, y «semanal, un lunes, con Cundinamarca» **fue un ejemplo**, no un séptimo premio. `scripts/raffle-prize-transition.ts` **se niega sin `--local`**. **Todas las rifas que ya existían siguen en `prize_mode = 'legacy'`**: el mecanismo solo se ejecutó sobre datos locales, y **ninguna sesión puede cambiar el modo de una existente**. **El proyecto real sigue en la `0057`**: no tiene ni la `0058` ni ninguna posterior, y producción conserva «quedo» sin tilde (I-124) hasta desplegar. **La Entrega 5** —auditoría, rendimiento, despliegue y la transición de la rifa real (`RUNBOOK` §8)— **necesita autorización propia y no la tiene**. Lo que hay que saber antes de tocarlo: **el estado es parte de la versión**; **el calendario se guarda canónico en filas**, nunca en JSON; **la versión que aplica a un sorteo se calcula**, así que un cambio en una rifa activa **solo afecta a lo que no se ha jugado**; **no escribas `least` fuera de `raffle_prize_draw_cutoff`**; **la recompensa son alternativas con posición**, con el modo `fixed`/`winner_choice` **explícito**; **dos premios que se cruzan son un error**, no una suma, aunque **cuatro cifras y últimas tres sí conviven**; **nadie vuelve a escribir `role === 'admin'`**; y **la transición no se hace a mano**: ni un `UPDATE` de `prize_mode`, ni una fila escrita en `raffle_prize_transitions`, ni el disparador apagado. Relevo en §1.a |
| **La cartera es del vendedor (EN PRODUCCIÓN)** | Desde el 2026-09-14 (D-198, BR-Q01..BR-Q10, migración **`0057`**) el Dueño y el Administrador **no leen ni tocan** clientes, precios, abonos, saldos, pagos ni ganancias de ningún vendedor: las políticas de la cartera son solo del vendedor y el portal administrativo lee por siete proyecciones `admin_*` de lista blanca. Sin «Clientes» ni «Pagos»; el panel, «Vendedores», «Rifas» y «Reportes» cuentan boletas; la búsqueda es solo por número y el pago tiene dos estados, «Pagada» y «Sin pagar». Se suspendieron anular pagos, anular boletas vendidas e importar ventas (I-116). **Sustituye** lo que dice de dinero la fila «Panel administrativo, rediseñado». 🚀 **En producción desde el 2026-09-15**: `0057` aplicada justo antes del código y `46b7cf0` desplegado (I-118, resuelto). Revertir una mitad sin la otra vuelve a romper el portal administrativo. Volver atrás: el procedimiento de D-198 |
| **Resultados de la semana** | Desde el 2026-09-13 (D-194, D-195, BR-H01..BR-H08) «Configuración» del vendedor tiene una **cuarta tarjeta** que lleva a `/seller/settings/weekly-results`: los seis números mayores de la **última semana terminada** —lunes a sábado en Bogotá, nunca la semana en curso—, una **imagen PNG de 1080 × 1350** para su grupo y el mensaje que la acompaña. **Todo o nada:** sin los seis resultados `confirmed` no hay imagen ni mensaje, y la pantalla nombra lo que falta. La rifa es **la del catálogo** del vendedor y **no se adivina**. La imagen la compone `GET /api/weekly-results/image?week=` con `ImageResponse` **al pedirla** —sin tabla, bucket, cron, IA ni salida a internet— y el navegador la pide **una vez**: compartir y descargar usan ese mismo archivo. **Cero migraciones y cero dependencias.** El fondo es **JPEG y no WebP**, porque Satori no decodifica WebP, y tres pesos de **Geist** viven en el repositorio. ⚠️ **Antes de tocar la imagen lee `ARCHITECTURE` §8.25**: ningún texto lleva espacios normales (U+00A0), dos capas de fondo recortadas al texto no se pintan y `textShadow` tiñe el texto recortado. 🚀 **DESPLEGADO** el 2026-09-13 (`a929e23`, `dpl_GqmtKzfL6GAWYKtyYHYJSNbWmTDS`), **sin migración**: la base de producción no se tocó. La imagen **ya se generó en producción**: la que el usuario compartió el mismo día (`IMG_1735.PNG`) es idéntica píxel a píxel al render local fuera de los nombres de las tarjetas. **Después**, un ajuste visual —«CUNDI.» solo dentro del PNG y los cinco nombres de las tarjetas diarias un 30 % más grandes— se **DESPLEGÓ** el mismo día (`1a6b4af`, `dpl_3pJj2LiMoXksZ82BM3qyCzf4fQL6`). **Y el mensaje puede ser el del vendedor** (D-197, BR-H09, BR-H10), 🚀 **DESPLEGADO** el mismo día (`6dd23e5`, `dpl_37A7ydZucjhBGuyjv5rHD5tXW2ye`): «Usar mi propio mensaje» dentro de «Mensaje para tu grupo». El predeterminado **sigue en el código**; la base guarda **solo** el interruptor y el texto, en dos columnas de `memberships` (**`0056`**, aplicada al proyecto real antes de subir el código) escritas por `set_seller_weekly_results_message`, que **no recibe vendedor**. ⚠️ **El texto vive en `WeeklyResultsShare`, no en el editor**: la vista previa, copiar y compartir leen la misma cadena, guardada o no. **El proyecto real tiene 56 migraciones**, igual que local |
| **Cuentas de cobro y recordatorios: ENCARGO COMPLETO Y DESPLEGADO (7 de 7)** | 🚀 **EN PRODUCCIÓN desde el 2026-09-12** (`25cdb5a`): la base real tiene las **55 migraciones** (`0051`–`0055`), las cinco tablas, las 8 RPC y los **tres `pg_cron` corriendo cada minuto**. ✅ **El canal del teléfono está ARMADO**: las cuatro variables de Vercel y los dos secretos del Vault están puestos, y el camino Vault → `pg_net` → Vercel → despachador responde **200** (con un secreto incorrecto, **401**). **Falta una sola cosa: que alguien vea un aviso llegar a un teléfono de verdad.** **`pg_net` la instalaba la pila local sola y NO estaba en el proyecto real** — la declara la `0055` (**I-112**). **EL CANAL ESTÁ COMPLETO:** un recordatorio que vence materializa su **ocurrencia**, escribe la **campana**, **encola el aviso en la misma transacción** y un despachador protegido lo cifra y lo entrega al teléfono **con la aplicación cerrada**. Configuración (`0051`), pantallas (D-188), motor (`0052`, D-189), suscripciones y service worker (`0053`, D-190), outbox y envío (`0054`, D-191). **Web Push estándar sobre el `crypto` de Node, sin Firebase y sin ninguna dependencia**, con el calendario de claves comprobado contra los valores publicados del **RFC 8291**. Lo que hay que saber antes de tocarlo: **tablas propias, no columnas de `memberships`**; **una política por tabla y es de `SELECT`** —salvo `push_outbox`, que **no la lee nadie**—, así que las RPC son la única puerta; **NO toques `reminders_sync_next_run`**, que si recalculara siempre dejaría el recordatorio en bucle; **la ocurrencia se escribe ANTES que la campana**; **el motor y el despachador no los ejecuta ninguna sesión**; **el `endpoint` es único GLOBAL** y activar en un móvil compartido **cambia el dueño**; **NO crees un segundo service worker**; **no toques el calendario de claves sin volver a correr `webpush-rfc.test.ts`**; y **la firma VAPID va en `ieee-p1363`, no DER**. ⚠️ **Una tabla nueva en `public` nace con `SELECT` para `authenticated`**: hay un privilegio por defecto del esquema. **Los tres `pg_cron` están CORRIENDO en local.** **AUDITADO** (Etapa 6, D-192): **47 sondas adversarias, 46 rebotaron**; la que pasó es **I-110** —quien conozca el `endpoint` de otra persona puede quitarle el dispositivo—, **aceptada con motivo escrito y NO corregida**, con el arreglo redactado y `P-04b` vigilándola: **lee `AUDIT_REPORT` §12.3 antes de tocar `upsert_push_subscription`**. Rama `feature/cuentas-y-recordatorios`, **sin fusionar** |
| **Teléfono con separadores** | Desde el 2026-09-09 (D-184) los campos de teléfono se escriben **«300 123 4567»** y **«+57 300 123 4567»**. Un componente, `PhoneInput`, y un módulo puro, `lib/phone.ts`, para las **ocho** pantallas donde se escribe uno. **MOSTRAR NO ES GUARDAR:** formatear ocurre al pintar y **no** dispara `onChange`, así que un teléfono guardado con otro formato se ve legible y se envía tal cual; solo una edición explícita del campo adopta la forma nueva. **NO hubo migración de datos ni actualización masiva.** Los grupos aparecen desde el **octavo** dígito a propósito: `PHONE_REGEX` cuenta caracteres y no dígitos (**I-108**), y agrupar antes aceptaría teléfonos de seis cifras. La búsqueda, el enlace `wa.me` y la identidad de clientes del importador **reciben exactamente lo mismo**, porque la máscara no toca los dígitos. Donde el teléfono se **lee** —tabla, ficha, CSV, catálogo— no cambia nada. **DESPLEGADO** el 2026-09-10 (`9900635`), **sin migración**: la base de producción no se tocó. Antes de subir se confirmó en producción, con una sonda de solo lectura, que **ninguno de los 565 teléfonos guardados** tiene espacios en los bordes, así que guardar sin tocar devuelve la misma cadena en todos |
| **Panel administrativo, rediseñado** | Desde el 2026-09-09 (D-182, D-183) el panel del dueño se lee en el mismo orden que el del vendedor: **el dinero primero** —«Resumen de cobranza» pasa de y = 518 a y = 267— y con el **reparto por estado de pago dentro**, que dice cuánto debe cada grupo y enlaza a `/owner/tickets` filtrado. Debajo, «Resumen por vendedor» e «Inventario» comparten fila en **7/5 desde `lg`**, y la tabla ordena por **saldo pendiente** y enseña cinco. Se van «Pendientes de aprobación» (la contaba ya el aviso ámbar), «Boletas creadas recientemente» **y su consulta**, y el título «Cobranza»; «Total de boletas» pasa a **«Registradas»**. **Cero migraciones, cero consultas nuevas, cero reglas.** El reparto es la MISMA pieza que el vendedor (`CollectionBreakdownSection`). **DESPLEGADO** el 2026-09-09 (`523b4bc`), **sin migración**: la base de producción no se tocó |
| Última fase completada | **9 — Auditoría final independiente. El plan de 10 fases está terminado** |
| **Panel del vendedor: el nivel 0** | Desde el 2026-09-09 (D-180, ajustado el mismo día por **D-181**) el panel abre con **«Comparte tu catálogo»** y **«Loterías»**, los dos compactos, en la misma fila desde `lg` y **con la misma altura** (`lg:self-stretch`, la única excepción a `items-start` de la rejilla); detrás va «Estado de cobro» y los **accesos rápidos cierran** la pantalla. **NO vuelvas a poner clases `order-*`**: el orden del documento es ahora el visual en los dos tamaños y hay una prueba que compara las dos listas. El recuadro de loterías tiene **dos formas** (`variant`): `full` es la del portal administrativo y **no cambió**; `compact` son dos filas y un panel que **se superpone al contenido** —no lo empuja— y se cierra al tocar fuera o con `Escape`. Su botón **«Ver detalle» vive en el encabezado**, arriba a la derecha. Eso obliga a un componente **cliente** para el armazón, `LotteryCompactCard`: **no le metas consultas ni cálculos** —el detalle le baja ya dibujado— y ten presente que **sin JavaScript el detalle ya no se puede abrir** (D-181). **No devuelvas el `<details>`:** hay pruebas que miden que abrir no mueva «Estado de cobro». **`nextScheduled` no es `nextDraw`** —el segundo se calla cuando hoy hay sorteo, y eso es lo que hace que el portal administrativo pinte una sola tarjeta azul—. La cifra del catálogo sale de **`availableByRaffle`**, no de `totals.ticketsAvailable`, que suma todas las rifas. **DESPLEGADO** el 2026-09-09 (`13ac421`), **sin migración**: la base de producción no se tocó |
| **Diana táctil de los diálogos** | **Terminada el 2026-09-08** (D-177 y D-178; `I-102`, `I-103` e `I-104` cerradas). En `AlertDialog` el suelo lo pone el **primitivo** —**no le pongas `size` a los botones de un `ConfirmDialog`**—; en `Dialog` lo ponen las **pantallas**, con `size="touch"` en cada botón del pie, porque `DialogFooter` es un `div` y no los renderiza — **si añades un `Dialog`, acuérdate**. La «X» de la esquina y la de la hoja de «Filtros» miden **44 px** en el teléfono y **16** desde `sm`, y se anuncian **«Cerrar»**. Lo vigila `dialogos-diana-tactil.spec.ts`. **Para medir geometría de un diálogo: `getComputedStyle().height` y espera a que termine `zoom-in-95`; `boundingBox()` miente mientras se abre.** **Sin desplegar** |
| **El diálogo de éxito vive en el LAYOUT** | Desde el 2026-09-08 (D-179, `I-105`). `ClientCreatedProvider` lo monta en el layout del portal del vendedor y las pantallas solo **avisan** con `useClientCreated()`. **No lo pongas dentro de la pantalla que lo dispara:** vivía en `AssignTicketDialog`, y al venderse la boleta `canAssign` pasaba a `false` y se lo llevaba por delante. La regla general: **un diálogo de éxito no puede colgar de ninguna condición que la propia operación vuelva falsa.** La configuración de WhatsApp **viaja con el aviso**, no se guarda en el proveedor, para que no quede rancia. **Sin desplegar** |
| **Invitar al grupo de WhatsApp** | Desde el 2026-09-08 (D-176, BR-W01..BR-W08) cada vendedor guarda **su** grupo de WhatsApp en **«Configuración»** (`/seller/settings`, en el menú del avatar y **solo para vendedores**), y al registrar un cliente nuevo un diálogo le ofrece **invitarlo** con el mensaje ya escrito. **El enlace del grupo NUNCA va dentro del texto**: el vendedor escribe prosa y el sistema lo añade al final, así que no hay marcador que se pueda romper (BR-W04) — **no reintroduzcas `{{whatsapp_group_link}}`**. El diálogo **no se cierra** con `Escape`, pulsando fuera ni con una «X», y WhatsApp se abre **solo con un clic**. Migración **`0050`**: tres columnas en `memberships` y la RPC `set_seller_whatsapp_settings`, que **no recibe identificador de vendedor** — `memberships_update_staff` **no se amplía** (BR-W07). **NO hay integración con WhatsApp**: es un enlace `wa.me` y lo envía la persona. Migración **APLICADA al proyecto real el 2026-09-08** con respaldo previo y sonda antes/después —**las 30 cifras de negocio salieron idénticas**— y **DESPLEGADA** el mismo día |
| **`cn` y los roles tipográficos** | Desde el 2026-09-08 (D-172, `I-099` cerrada) `cn` distingue un **rol tipográfico** de un **color**. Antes no: `tailwind-merge` tomaba `text-heading-*`, `text-metric-*`, `text-label-*`… por clases de color y **descartaba una de las dos en silencio**. En producción eso significa hoy que **los errores de formulario no salen en rojo**, los **botones miden 16 px en vez de 14**, las **insignias 14 en vez de 12**, el texto secundario de siete componentes **no está atenuado** y **`/seller/team` se desborda 14 px a 320 px**. El arreglo es una línea de configuración en `src/lib/utils.ts`; **hay un solo ayudante de composición de clases** y una prueba lee `globals.css` para que la lista de roles no se separe de la hoja de estilos. **Sin desplegar** |
| **«Estado de cobro» del vendedor** | Desde el 2026-09-08 (D-171, afinado el mismo día por D-173) «Resumen financiero» y «Cobranza» son **una sola sección** a lo ancho del panel: el inventario **operativo** en el encabezado —**«N boletas activas»**, que es exactamente `disponibles + vendidas`—, cuatro cifras de dinero —**Total vendido · Ya cobraste · Falta cobrar · Avance del cobro**— con su barra, y debajo el reparto por estado de pago en dos grupos, **Falta cobrar** («Sin pagos» y «Con abonos») y **Pagadas**, con la igualdad `$44.760.000 + $8.700.000 = $53.460.000` **escrita a la vista**. Ese reparto es una **derivación exacta** garantizada por `payment_status` y los CHECK de `tickets`; si los datos no la sostienen, **no se pinta ninguna cifra por estado**. **Ninguna consulta, migración ni regla cambia.** El valor de venta de las boletas con abonos —la cifra que se leía como dinero abonado y no lo era— **ya no se escribe en ningún sitio**. El indicador **«Recaudado»**, que sí depende del selector de fechas, sigue fuera — y desde D-175 vive **dentro de la tarjeta de tendencia**, con el selector de período al lado. **Sin desplegar** |
| **Panel del vendedor, recompuesto** | Desde el 2026-09-08 (D-175) el panel se lee en **tres niveles**: «Estado de cobro» a ancho completo y **lo primero**; debajo, «Mis boletas» con los accesos rápidos, el catálogo con la ganancia y el recuadro de loterías; al final, lo recaudado del período con su tendencia, los últimos abonos y el ofrecimiento de instalar. **Se retiran las tarjetas «Recaudado», «Por cobrar» y «Cobranza»** —las dos últimas repetían cifras de «Estado de cobro»— y el **selector de período** se muda dentro de «Recaudado», que es la única región que gobierna. Rejilla de **12 columnas** con anchos medidos (7/5 y 12), y **parejas propias en tableta**. **Ninguna consulta, cálculo, regla, migración, token ni componente del sistema de diseño cambia.** **Sin desplegar** |
| **Paz y salvo de una boleta** | Desde el 2026-09-05 (D-170, BR-I15) cada boleta vendida registra si su **desprendible** ya se entregó al cliente: interruptor en el detalle del **vendedor**, indicador en las dos listas, **modo lectura** para el personal. Es un control de **organización**: no toca pago, saldo, precio, ganancia ni rifa, y **no** es un estado nuevo. Lo marca **solo el vendedor dueño**; la fecha la pone PostgreSQL; la base lo devuelve a pendiente al cambiar de cliente o al liberar. Migración **`0049`** **aplicada al proyecto real y `a337d6e` desplegado el 2026-09-05**, con `verify:remote` **17/17**, el identificador de versión `c5d816926fd6` servido por el dominio y una sonda de comportamiento **18/18** que no escribió ni una fila. Su **carga inicial única** marcó **750** boletas —todas las vendidas—, como heredadas y **sin enseñar su fecha técnica**; **ni un peso se movió** |
| **Liberar una boleta** | Desde el 2026-09-05 (D-169, BR-I14) una boleta que el cliente ya no quiere se **libera** desde su detalle, en los dos portales: «Liberar boleta» junto a «Cambiar cliente», con motivo, y solo si la **rifa está activa** y la boleta no tiene **ninguna** fila en `payment_allocations` —anulados y $0 incluidos— ni en `lottery_ticket_matches`. Vuelve a `available` **con sus mismos números** y borra cliente, precio, precio base, fecha de venta y `assigned_at`. **No es anular** (que reserva la combinación, BR-N08) **ni eliminar** (BR-B05). No crea aviso ni mueve comisión. Migración **`0048`** **aplicada al proyecto real y `c1f2dfc` desplegado el 2026-09-05**, con `verify:remote` **17/17**, el identificador de versión `9d334dfd377f` servido por el dominio y una sonda de comportamiento sobre el esquema real que no escribió ni una fila |
| **Cambiar el cliente de una boleta** | Desde el 2026-09-03 (D-168, BR-I13) una boleta vendida a la persona equivocada se corrige desde su detalle, en los dos portales: «Cambiar cliente» con motivo, dentro de la cartera del **mismo vendedor**, y solo si no tiene **ninguna** fila en `payment_allocations` —anulados y $0 incluidos— ni en `lottery_ticket_matches`. Escribe **solo** `client_id` y no repite el aviso de venta. Cambiar de **vendedor** una boleta vendida sigue siendo imposible: es otra cosa (BR-G07). Migración **`0047`** **aplicada al proyecto real y `43a1695` desplegado el 2026-09-03**, con `verify:remote` 17/17 y comprobación por comportamiento sobre el esquema real |
| **Catálogo público** | **Desplegado el 2026-09-02** (D-159, D-160, D-161): `0043` y `0044` aplicadas al proyecto real, `b39200c` servido por Vercel y verificado en vivo. **NADIE tiene catálogo publicado todavía**: las cuatro columnas siguen nulas en las 7 membresías, y publicar es un acto explícito del Dueño desde `/owner/sellers/<id>` (BR-K12). **La rifa real se llamaba «SORTEO CAMIONETA KIA 2026»** —el 2026-09-16 se llama **«SORTEO CAMIONETA KIA 2027»**—, así que el título derivado incluye el año; ajustarlo es renombrar la rifa, no tocar código (D-159). **Desde el 2026-09-13** (D-196, I-114, **desplegado**) un corte pasajero de Supabase se reintenta una vez y, si sigue, sale la **página de error del catálogo**, con un «Reintentar» que vuelve a pedir los datos |
| **Recuadro de loterías del Panel** | Desde el 2026-09-03 (D-167) el recuadro son **dos tarjetas**: azul lo que va a jugarse —con la hora como dato grande— y verde lo ya jugado —con el número mayor y las coincidencias—. Dos columnas desde `lg`, una debajo de otra en el teléfono. Título **«Resultados y próxima lotería»**. El reparto de sorteos, el matching y la sincronización **no se tocaron**. Sin migración. **Ya en producción** (`b91b00b`, 2026-09-03): CI 2/2, 7/7 cabeceras, 0 secretos e identificador `0d58123185c7` servido |
| Siguiente fase | Ninguna. El encargo de loterías terminó sus **seis etapas**: la 6/6 es la observación del ciclo real (D-157) y se repite después de cada ventana de publicación. Todo está desplegado sobre `f9c6e49`, con `0041` aplicada y los diez cron activos. Lo último promovido es **D-158** (corregir un abono a $0), con la migración **`0042`** aplicada, el 2026-09-01 |
| **Reportes** | Desde el 2026-08-31 (D-151, BR-T05..BR-T07) `/seller/reports` abre **«Ventas por fecha»** con las ventas de hoy, sin redirección. Una venta es una boleta `assigned` fechada por **`sale_date`**; «Abonado» es lo que llevan pagado **hoy**, no el dinero recibido esos días —eso lo sigue respondiendo «Pagos por fecha», intacto—. El predeterminado es **por portal**: `/owner/reports` conserva «Por vendedor» y **no** ofrece el nuevo. Migración **`0040`**: `report_sales_totals` y `tickets_sale_date_idx`, **aplicada al proyecto real el 2026-08-31**. **Ya en producción** |
| **Resultados de loterías** | Etapa 6 (2026-08-30, D-149): `0036`–`0039` en el proyecto real, `vercel.json` con los 10 jobs Hobby. Recuadro del Panel, sync, matching y avisos de las etapas 1–5. **Cron activado.** **`CRON_SECRET` NO la inyecta Vercel** —la crea una persona, D-152—: del 2026-08-30 al 2026-09-01 los diez jobs corrieron contra un **401** y ningún tick entró (I-083). El dueño la creó y redesplegó el 2026-09-01 |
| **Sincronizador acotado** | Desde el 2026-09-01 (D-152, BR-L22) un tick consulta resultados solo de los sorteos jugados en los **últimos 10 días**, con orden determinista, **6 descargas** como máximo y **60 candidatos**; los reintentos se cuentan **por sorteo** (`0041`). El cronograma anual se sigue guardando entero. **Ya en producción** (`145feab`, 2026-09-01; `0041` aplicada y los diez cron activos). Verificado en el primer tick real: 312 programaciones guardadas y **solo 6 descargas** |
| **Loterías en producción** | Desde el 2026-09-01 (D-156) el programador **funciona**: `0041` aplicada, `145feab` desplegado, los 10 cron activos y el primer tick real con **312 programaciones** y **3 resultados** (Boyacá 7660 · Medellín 2608 · Cruz Roja 4939). **Tres loterías se confirman solas y tres van a mano**: Cundinamarca (I-086), Bogotá (I-087) y ahora el **Meta (I-091)**, que responde a Colombia pero bloquea a Vercel. **Cundinamarca 4818 queda pendiente**: acta publicada, pero escaneada |
| **Fuentes alternativas** | Desde el 2026-09-02 (D-162, BR-L26) un sorteo que la fuente oficial no puede entregar se confirma con **dos dominios distintos** que digan el mismo número. Cubre las seis loterías: Cruz Roja 7132, Cundinamarca 3478, Bogotá 7280, Meta 8134, y coincide con la oficial donde la hay. **Paga Todo está bloqueada** (403, I-093) y no se elude. El Panel dice **«Verificado por 2 fuentes»**. Migración **`0045`**. **Ya en producción y funcionando** (`759d541` + `6770883`, 2026-09-02): cuatro sorteos confirmados por consenso en dos ticks reales: `0045` aplicada tras respaldo verificado, `verify:remote` 17/17, 6/6 cabeceras, 0 secretos y el identificador `34de5cc2b071` en el JavaScript servido |
| **Observación del ciclo** | Del 2026-09-01 (D-157, etapa 6/6): auditoría de **solo lectura**. Los tres números guardados coinciden **dígito a dígito** con lo que publican hoy sus fuentes; las tres bloqueadas fallan por su causa documentada; el cronograma sigue siendo el mismo documento de CNJSA; el Panel enseña lo correcto a dueño y vendedor y **no consulta internet** (0 módulos con `fetch` en su grafo). **Pero ningún cron ha disparado todavía**: las 7 corridas de `lottery_sync_runs` son las del tick manual. **Repetir la observación tras las ventanas nocturnas.** Nuevo: **I-092** |
| **El Panel y las loterías** | Desde el 2026-09-01 (D-155, BR-L25) el recuadro de resultados oficiales vive en **su propio límite de Suspense** (`LotteryResultsSection`): ninguna de las dos páginas del Panel lo espera. Con la consulta local retrasada 1,5 s, el primer byte pasa de **1.628 a 131 ms** (dueño) y de **1.634 a 138 ms** (vendedor). Las dos consultas comparten un **plazo de 3 s**. Sin migración, sin índice nuevo y sin ruta nueva. **Ya en producción** (`145feab`, 2026-09-01). Comprobado en la etapa 6/6: ninguna de las dos páginas alcanza un módulo que llame a `fetch()` |
| **Las otras cinco loterías** | Desde el 2026-09-01 (D-154, BR-L24) un campo se lee **anclado a un encabezado con sorteo y fecha**, dentro de la ventana que le sigue, y la tirada de dígitos tiene que medir exactamente lo esperado. La validación en vivo encontró tres defectos: el **Meta publicaba `6262`** —leído de los nombres de clase de una hoja de estilos— cuando el oficial era **`8134`** (**I-088**, el más grave del módulo; no llegó a producción); **Cruz Roja estaba marcada como bloqueada sin estarlo**, por un enlace-señuelo de Imunify (**I-089**); y su serie era la de un seco. **Cuatro loterías quedan confirmadas** contra la fuente y contra el cronograma CNJSA: Cruz Roja 3168, Meta 3313, Medellín 4850, Boyacá 4639. **Bogotá no tiene ningún canal oficial automatizable** (**I-087**). **Ya en producción** (`145feab`). Revalidadas en vivo el 2026-09-01 (etapa 6/6): Cruz Roja 4939, Medellín 2608 y Boyacá 7660 **iguales a lo guardado**; el Meta se lee desde Colombia (8134) pero **no desde Vercel** (I-091) |
| **Cundinamarca** | Desde el 2026-09-01 (D-153, BR-L23) su resultado se lee del **acta oficial en PDF** (`/files/results-records/{año}/{sorteo}.pdf`), con el host autorizado **solo en esa ruta**. El verificador de billetes `/api/v1/result/public` queda **retirado**: no descubre ningún número y su certificado está vencido (I-085). **Pero las actas son escaneos sin texto (I-086), así que Cundinamarca todavía no se confirma sola:** el tick registra `scanned_document` y no inventa nada. **Ya en producción** (`145feab`). Revalidado el 2026-09-01 con el sorteo **4818**: el acta está publicada y sigue siendo un escaneo |
| **Precio de la boleta** | **$120.000** desde el 2026-08-15 (D-098, BR-P01). Era `$100.000` y **esa cifra nunca fue la correcta**. La fuente sigue siendo `raffles.ticket_price`; no escribas cifras de precio en el código |
| **Rebaja del vendedor** | Desde el 2026-08-17 (D-099) una boleta puede venderse **por debajo** del precio de la rifa. `sale_price` es lo que debe el cliente y `base_price` el precio oficial congelado; la rebaja es la resta y **no se guarda**. La asume entera la ganancia del vendedor. **Ya en producción** (`0028`, 2026-08-17) |
| **Buscar en «Boletas»** | Desde el 2026-08-21 (D-100, BR-N13) el **único** campo de búsqueda encuentra por los números de la boleta **y** por el nombre del cliente que la tiene, devolviendo siempre boletas. Migración **`0029`**. **Ya en producción** (`e1b2fe1`, 2026-08-21) |
| **Navegación en el teléfono** | Desde el 2026-08-23 (D-106) el móvil **no tiene cajón lateral**: tiene una **barra inferior fija** con Panel · Boletas · Clientes · Pagos, y el resto del menú se lee desde el **menú de usuario**. Escritorio sigue igual. Ninguna ruta ni permiso cambió. **Ya en producción** (`79e107b`, 2026-08-23) |
| **«Boletas» en el teléfono** | Desde el 2026-08-23 (D-107) la lista de boletas del móvil son **tarjetas**, no una tabla con Cliente, Pago y Precio ocultos. Los filtros van detrás de «Filtros (n)», en una hoja inferior; el buscador sigue siempre visible. **Escritorio no cambió.** Misma consulta, mismos permisos, sin migración. **Ya en producción** (`d3ee139`, 2026-08-23) |
| **Cabecera de «Boletas»** | Desde el 2026-08-24 (D-108) el título y **«Crear boletas»** comparten fila, el recuadro de filtros es **solo de escritorio**, el buscador mide **44 px** en el móvil y **«Filtros»** y **«Seleccionar varias»** son **una sola fila** de 44 px. La primera boleta sube de y = 448 a **y = 322**. Sin migración, sin consultas nuevas. **Ya en producción** (`4381f2b`, 2026-08-24) |
| **Cabecera del portal administrativo** | Desde el 2026-08-24 (D-109) `/owner/tickets` tiene el mismo bloque, con **una diferencia obligada**: sus **dos** acciones no caben junto al título —363 px sobre 288 a 320 px— y bajan juntas a una **fila propia de 44 px** de lado a lado. Las dos pantallas de boletas tienen encabezados distintos a propósito (`ARCHITECTURE` §8.11). **Ya en producción** (`f9d5b20`, 2026-08-24) |
| **Barra de selección en el teléfono** | Desde el 2026-08-24 (D-110) el hueco de esa barra lo reserva `--selection-bar-space` al **fondo** del contenido, no un div vacío en medio de la lista, y la barra va envuelta en `display: contents` para que el margen del `space-y-6` no la levante sobre la navegación. Se acabaron los 80 px en blanco al marcar y la paginación tapada. **Escritorio no cambia.** **Ya en producción** (`ef6bcb2`, 2026-08-24; `ARCHITECTURE` §8.8) |
| **Panel del vendedor** | Desde el 2026-08-25 (D-112) el panel son **siete piezas** con selector de período, anillo de reparto del dinero y gráfico de recaudo diario. Desaparecen «Tu ganancia», «Resumen de cobranza», las cinco tarjetas de inventario y dos de las tres listas. **Sin migración, sin cambios de reglas ni de rutas.** **Ya en producción** (`96827dc`, 2026-08-25; `ARCHITECTURE` §8.13; I-068 espera decisión) |
| **Ficha del cliente** | Desde el 2026-08-25 (D-113) el detalle del cliente tiene el estado **junto al nombre**, **«Registrar abono»** en el encabezado, la información general en una **cuadrícula** —2 × 2 en el teléfono, una fila en escritorio— y los dos listados en **tarjetas con título**. Se retira la columna «Cliente» de las dos tablas y «Rifa» en el portal del vendedor. **Mismo aspecto en los dos portales.** Sin migración, sin consultas nuevas, sin cambios de reglas ni de rutas. **Ya en producción** (`18ad9bd` y `9e72fca`, 2026-08-25; `ARCHITECTURE` §8.14) |
| **El dinero de cada boleta, en la lista** | Desde el 2026-08-27 (D-130) las dos pantallas que listan boletas dicen, **sin abrirlas**, cuánto se abonó, cuánto falta y qué parte del precio es eso. «Mis boletas» gana tres columnas (Abonado · Falta · Progreso) y un **pie financiero** en la tarjeta del teléfono; «Boletas de este cliente» tiene ahora **su propia lista** (`ClientTicketsList`), con más aire. Los dos números diario y semanal se funden en **una** columna, «Boleta». Las cuentas salen de **`ticketFinancials()`**, que usan también el detalle: hay una sola resta. **Sin migración, sin consultas nuevas, sin cambios de reglas ni de rutas.** **Ya en producción** (`6ff1a8f` y `599a3b6`, 2026-08-27) |
| **«Clientes» en el teléfono** | Desde el 2026-08-29 (D-136) la lista de clientes del móvil son **tarjetas**, no una tabla con scroll horizontal. Nombre a la izquierda, celular a la derecha, Boletas y Saldo en el pie. **«Nuevo cliente»** comparte fila con el título. Escritorio no cambia. Misma consulta, mismos permisos, sin migración. **Ya en producción** (`dc97949`, 2026-08-29) |
| **Editar el precio de una boleta asignada** | Desde el 2026-08-29 (D-137, BR-P13) el detalle de una boleta asignada tiene un icono junto al **precio de venta**. Es el mismo campo y las mismas validaciones de la asignación; no puede bajar de lo abonado ni recargar sobre el oficial congelado. Migración **`0035`**. Recálculo de saldo, estado y ganancia por los disparadores de siempre. **Ya en producción** (`0d6d7ea`, 2026-08-29) |
| **«Registrar abono» en el teléfono** | Desde el 2026-08-29 (D-138) el formulario de abono en el móvil son **tarjetas**, no una tabla de cuatro columnas. El título es solo «Registrar abono»; el cliente vive debajo, con **Cambiar**. Resumen y botones van al fondo con flex, no fijos. Escritorio conserva la tabla. Misma RPC, mismos permisos, sin migración. **Ya en producción** (`1d3fa54`, 2026-08-29). **Fecha ya no tapa Método** (D-139, I-079): el `input type=date` nativo de iPhone/Android/PWA se montaba encima del desplegable; el navegador de escritorio, al estrechar la ventana, no lo reproducía. **Ya en producción** (`a0bbc97`, 2026-08-29) |
| **Abono desde una boleta** | Desde el 2026-08-28 (D-133) registrar un abono **desde el detalle de una boleta** vuelve a **esa misma boleta**. **D-135** (2026-08-29) extiende lo mismo a la ficha del cliente, «Mis pagos» y el panel: una sola pantalla, el origen viaja en `?from=`. Sin migración, sin RPC nueva. **Ya en producción** (`f05c397`, 2026-08-29) |
| **Editar un abono vigente** | Desde el 2026-08-28 (D-134, BR-F16) el historial de una boleta —y el detalle de un pago— permiten **corregir el valor** de un abono activo. Es el mismo registro, no uno nuevo. Saldo, estado y ganancia los recalcula la base. Un anulado no se toca. Migración **`0034`**. **Ya en producción** (`0b05fd9`, 2026-08-29). **Desde el 2026-09-01 (D-158, BR-F17) ese valor puede ser $0**: así se deshace un abono aplicado a la boleta equivocada, sin borrar la fila ni anular el pago. **Crear** un abono de $0 sigue prohibido (BR-F03). Migración **`0042`**. **Ya en producción** (`ef7bf62`, 2026-09-01) |
| **Menú lateral de escritorio** | Desde el 2026-08-28 (D-131) la barra lateral mide **232 px** en una ventana amplia, **de 208 a 232** entre 1.360 y 1.600 px, y **56 px —solo iconos—** por debajo de 1.360, sea porque la persona la cerró con el botón nuevo o porque no cabe. La preferencia viaja en la cookie `rifas.sidebar` y la lee el servidor, así que no hay parpadeo. **El teléfono no cambia**: sigue la barra inferior de D-106. **Ya en producción** (`322d80a`) |
| **…y donde no cabe, se abre flotando** | El mismo día (**D-132**, revoca D-131 §5): por debajo de 1.360 px el botón abre la barra **encima** del contenido en vez de quedarse inerte, sin moverlo ni un píxel, y se cierra sola al elegir una opción, al pulsar fuera, con `Escape`, al salir el foco o al volver a haber sitio. **No toca la preferencia guardada.** Sin migración. **Ya en producción** (`1d12081`, 2026-08-28) |
| **Paginación en el teléfono** | Desde el 2026-08-24 (D-111) el recuento dice **qué** cuenta —«1–25 de 118 boletas», de `LIST_ITEM_LABELS`—, los botones miden **44 px** y van a los márgenes, y el indicador dice «1 de 5» centrado entre ellos. Mismo componente para los **ocho** listados y **mismo paginado**. Escritorio solo cambia dos textos. **Ya en producción** (`7d7cf18`, 2026-08-24; `ARCHITECTURE` §8.12) |
| **Aplicación instalable (PWA)** | Desde el 2026-08-26 (D-115 a D-119) la aplicación se **instala** en Android, iPhone y escritorio: manifiesto, iconos, service worker propio, pantalla sin conexión y aviso de versión nueva. **No cambia nada de la aplicación web**: mismas rutas, misma sesión, misma lógica. El worker **no guarda ni una respuesta autenticada** —ni HTML, ni RSC, ni API, ni nada que no sea `GET`—, solo archivos con huella de contenido. **Ya en producción** (`cc64a99`, 2026-08-26), con el worker activo en el alcance raíz y **0 entradas ajenas** en sus cachés |
| **«Recuperar contraseña», corregida** | El 2026-08-26 (D-121) se corrigió **I-070**: esa pantalla estaba **prerenderizada**, la CSP por nonce le bloqueaba todos los scripts y llevaba **sin JavaScript en producción desde la Fase 7** — el formulario caía a su envío nativo por GET y **no enviaba ningún correo**. Una línea: `force-dynamic`. Lo que sigue abierto es **I-074**: la suite E2E corre en modo desarrollo y **no puede ver** esta familia de fallos. **Ya en producción y comprobado en vivo** (`cc64a99`): consola limpia, React hidrata, y un correo inválido muestra «Ingresa un correo válido.» sin que la dirección cambie |
| **Ofrecer la instalación** | Desde el 2026-08-26 (D-123) la tarjeta va **arriba** del panel, no al final: estaba en `y = 2.646` de una página de 2.936 y el dueño instaló la aplicación a mano sin verla nunca. Se añade **«Instalar aplicación»** al menú de usuario, y el **iPhone fuera de Safari** —que antes recibía silencio— ahora recibe la única indicación útil: ábrela en Safari. **Ya en producción** (`f597905`, 2026-08-26); la tarjeta en sí se verificó con sesión contra la base local, porque en producción vive tras el inicio de sesión |
| **Logo e iconos** | Desde el 2026-08-26 (D-122) el logo real está puesto y, sobre todo, **se cambia solo**: los SVG viven en `public/icons/source/`, `npm run icons` genera las seis salidas y ningún nombre cambia, así que el manifiesto nunca se toca. `sharp` pasa a `devDependency` explícita. **Ya en producción** (`f597905`, 2026-08-26), con los **6** archivos servidos coincidiendo byte a byte con los generados en local |
| **Rendimiento — navegador** | 2026-08-26 (D-118, D-120): fuera `Geist_Mono`, que se precargaba en las 37 pantallas sin que la usara nadie (11 → **5** `.woff2`; 51,2 → **29,3 KB** en la ruta crítica); fuera `date-fns` y `@date-fns/tz`, sin una sola aparición en el repositorio; y el recorrido guiado (**8,4 KB**, estaba en todas las pantallas) y los cinco diálogos de acción masiva (**7–10 KB** cada uno, en la pantalla que más se abre) pasan a `next/dynamic`. **Ya en producción** (`cc64a99`, 2026-08-26) |
| **Anillos y dinero** | Desde el 2026-08-26 (D-124) **dentro de un anillo va solo un porcentaje**; el dinero se escribe fuera, al lado. Cambia el «Resumen de pago» de una boleta y el «Resumen financiero» del panel, y el centro del anillo pasa de «Total a cobrar $6.960.000» a «26 % recaudado» con **«Total vendido»** al lado —el término que ya usaban las otras diez pantallas—. De paso se corrigió el globo del recorrido guiado, que con un elemento alto se salía de la pantalla. Sin migración, sin consultas nuevas, sin cambios de reglas ni de rutas. **Ya en producción** (`a031ae1`, 2026-08-26) |
| **320 px es un ancho soportado** | Desde el 2026-08-26 (D-125, I-076) el detalle de una boleta ya no se desplaza de lado con un cliente de nombre largo, en **los dos** portales. La regla general que deja: **una rejilla que declara columnas solo desde `sm:` está declarando `auto` en el teléfono**, y una columna `auto` no baja del mínimo de su contenido — con `truncate` (`nowrap`) ese mínimo es la frase entera. Declara siempre la columna base. Una clase por pantalla; cubierto por `boleta-estrecha-movil.spec.ts`. **Ya en producción** (`a031ae1`, 2026-08-26) |
| **El negocio se llama «Rifas»** | Desde el 2026-08-27 (D-126). **No fue un cambio de código:** «Rifas Demo» era el nombre de la **organización** en la base de datos —`AppShell` pinta `organizations.name` en la barra lateral y en el encabezado del móvil—, y en `src/` la palabra «Demo» no aparecía ni una vez. Renombrado con `UPDATE` sobre el proyecto real, con autorización expresa. **Ya en producción**, sin desplegar nada (el código de las otras dos filas se desplegó aparte, en `c9dc8b7`). ⚠️ Lo que **no** arregla: producción sigue siendo el **seed entero**, con cuatro cuentas `@demo.test` que pueden entrar (**I-077**) |
| **Boleta 7616 / 1891** | Corrección operativa el **2026-08-29**, con autorización expresa: estaba en **Marcos Muñoz mto** (1111111438) y pasó a **Marcos Muñoz biarticulado** (3208468676), misma cartera de Armando Gordillo. **Sin pagos**, precio y fecha intactos. Sin despliegue ni migración. Detalle en `TEST_RESULTS` |
| **Flecha de volver, a plomo con su título** | Desde el 2026-08-27 (D-126) el icono ya no cae **6 px** por debajo del título en las **once** pantallas con flecha. La causa era aritmética —línea de 32 px contra un botón de 44 alineados por arriba— y el arreglo vive **una sola vez** en `PageHeader`: `-my-1.5` saca del flujo los 6 px sobrantes de cada lado **sin encoger la diana**, que sigue midiendo 44 × 44. De paso, `-ms-3` deja la flecha a plomo con las tarjetas de abajo. **Ya en producción** (`c9dc8b7`, 2026-08-27) |
| **Encabezado del detalle de una boleta** | Desde el 2026-08-27 (D-126) dice **«Detalle boleta»** y nada más: los dos números y la rifa estaban repetidos a un dedo de distancia. La **rifa baja al contenido** —«Detalles de la boleta» en el portal del vendedor, junto a «Vendedor» y enlazada en el administrativo—, porque el encabezado era el único sitio donde aparecía. **No contradice BR-N11**: la boleta se sigue nombrando por sus números donde hace falta nombrarla. **Ya en producción** (`c9dc8b7`, 2026-08-27) |
| Cambio funcional anterior | `7b26d99` — **corregir a un integrante pendiente** (D-097), 2026-08-14; migración `0026` aplicada al proyecto real, CI 2/2 y despliegue verificado por SHA |
| Último cambio promovido | **`ef7bf62`** — **un abono vigente se corrige a $0** (D-158), 2026-09-01; migración `0042` aplicada al proyecto real tras respaldo, CI 2/2, despliegue verificado por el identificador `a0c4bc43dcf3` y por tres sondas contra el esquema real |
| Cambio promovido anterior | **`d102108`** — **cabecera contextual al hacer scroll** (D-150), 2026-08-30; sin migración, CI 2/2, despliegue verificado por el identificador `6ca114ab2ccd` y por `--app-header-height` |
| Cambio promovido anterior | **`325398c`** — **resultados oficiales de loterías en producción** (D-149, Etapa 6), 2026-08-30; migraciones `0036`–`0039`, cron Hobby, CI 2/2, despliegue verificado por el identificador `eeb9d8e64d57` y por `/api/lottery/sync` en 401 |
| Cambio promovido anterior | **`1d3fa54`** — **rediseño de «Registrar abono» en el teléfono** (D-138), 2026-08-29; sin migración, CI 2/2, despliegue verificado por el identificador `d2cb88d2614e` y por `.min-\[360px\]\:grid-cols-2` / `.h-\[52px\]` |
| Cambio promovido anterior | **`0d6d7ea`** — **editar el precio de venta de una boleta asignada** (D-137), 2026-08-29; migración `0035` aplicada al proyecto real, CI 2/2, despliegue verificado por el identificador `2ac42dbe11ea` |
| Cambio promovido anterior | **`dc97949`** — **clientes en tarjetas en el teléfono** (D-136), 2026-08-29; sin migración, CI 2/2, despliegue verificado por el identificador `13654f6048d5` y por `.max-w-\[45\%\]` |
| Cambio promovido anterior | **`f05c397`** — **volver al origen tras registrar un abono** (D-135), 2026-08-29; sin migración, CI 2/2, despliegue verificado por el identificador `2276f1864055` |
| Cambio promovido anterior | **`0b05fd9`** — **editar el valor de un abono vigente** (D-134), 2026-08-29; migración `0034` aplicada al proyecto real, CI 2/2, despliegue verificado por el identificador `dddfeddf377c` |
| Cambio promovido anterior | **`4480a3a`** — **volver al detalle de la boleta tras registrar un abono** (D-133), 2026-08-28; sin migración, CI 2/2, despliegue verificado por el identificador `0929554862d1` |
| Cambio promovido anterior | **`e2b604a`** — **la deuda real de formato, saldada** (16 archivos), 2026-08-28; sin migración, CI 2/2, despliegue verificado por el identificador `ad94db8e07ba` |
| Cambio promovido anterior | **`1d12081`** — **el menú se abre flotando donde no cabe** (D-132), 2026-08-28; sin migración, CI 2/2, y despliegue verificado por el identificador `e25b8f1dda89` **y** por las tres huellas CSS que solo genera este cambio |
| Cambio promovido anterior | **`322d80a`** — **el menú lateral se estrecha y se cierra solo** (D-131), 2026-08-28; sin migración, CI 2/2, y despliegue verificado por el identificador de versión `12633e1a9961` **y** por las cinco huellas CSS que solo genera este cambio (`--sidebar-width`, `clamp(13rem`, la consulta de medios de 85rem, `[data-sidebar=collapsed]` y `sidebar-label`) |
| Cambio promovido anterior | **`599a3b6`** — **el dinero de cada boleta en la lista, con sus dos ajustes** (D-130), 2026-08-27; sin migración, CI 2/2 y despliegue verificado por el identificador de versión |
| Cambio promovido anterior | **`c9dc8b7`** — **«Demo» fuera del nombre visible, la flecha de volver a plomo con su título y «Detalle boleta»** (D-126), 2026-08-27; sin migración, CI 2/2, y despliegue verificado por el identificador de versión **y** por las dos clases (`.-my-1\.5`, `.-ms-3`) que solo genera este cambio. El renombrado de la organización fue un `UPDATE`, no parte del despliegue |
| Cambio promovido anterior | **`a031ae1`** — **el dinero fuera de los anillos y el desbordamiento a 320 px** (D-124, D-125), 2026-08-26; sin migración, CI 2/2, y despliegue verificado por el identificador de versión **y** por las cuatro reglas `cqw` que solo genera este cambio |
| Cambio promovido anterior | **`f597905`** — **el logo real con su tubería y el ofrecimiento de instalar corregido** (D-122, D-123), 2026-08-26; sin migración, CI 2/2, los 6 iconos verificados byte a byte y el **ciclo de actualización del service worker observado en vivo** sobre el dominio real |
| Cambio promovido anterior | **`cc64a99`** — **la aplicación instalable, el arreglo de «Recuperar contraseña» y el registro de pruebas** (D-115 a D-121), 2026-08-26; sin migración, CI 2/2 y despliegue verificado por el **identificador de versión servido**, que es método nuevo (I-069 cerrado) |
| Cambio promovido anterior | **`9e72fca`** — **la cuadrícula 2 × 2 de «Información general»** (D-113.c), 2026-08-25; sin migración, CI 2/2 y despliegue verificado por SHA. Se comprobó además que las huellas CSS del build anterior **desaparecieron** |
| Cambio promovido anterior | **`18ad9bd`** — **el rediseño de la ficha del cliente** (D-113), 2026-08-25; sin migración, CI 2/2 y despliegue verificado por SHA |
| Cambio promovido anterior | **`96827dc`** — **el rediseño del panel del vendedor** (D-112), 2026-08-25; sin migración, CI 2/2 y despliegue verificado por SHA |
| Cambio promovido anterior | **`7d7cf18`** — **la paginación en el teléfono** (D-111), 2026-08-24; sin migración, CI 2/2 y despliegue verificado por SHA |
| Cambio promovido anterior | **`ef6bcb2`** — **el hueco de la barra de selección múltiple** (D-110), 2026-08-24; sin migración, CI 2/2 y despliegue verificado por SHA |
| Cambio promovido anterior | **`f9d5b20`** — **la misma cabecera en el portal administrativo** (D-109), 2026-08-24; sin migración, CI 2/2 y despliegue verificado por SHA |
| Cambio promovido anterior | **`4381f2b`** — **la cabecera de «Boletas» deja de ser cuatro bloques sueltos** (D-108), 2026-08-24; sin migración, CI 2/2 y despliegue verificado por SHA |
| Cambio promovido anterior | **`d3ee139`** — **las boletas del teléfono pasan a tarjetas** (D-107), 2026-08-23; sin migración, CI 2/2 y despliegue verificado por SHA |
| Cambio promovido anterior | **`ded4181`** — **Fluid Compute declarado en `vercel.json`**, 2026-08-23. Era un requisito duro de `DEPLOYMENT.md` §3.1.b que vivía solo en el panel y no dejaba rastro en Git. Se declara **solo** `fluid`: las cabeceras siguen en `next.config.ts` y `src/proxy.ts`, y se comprobó que las 6 siguen llegando |
| Cambio promovido anterior | **`79e107b`** — **la navegación del teléfono baja a una barra inferior** (D-106), 2026-08-23; sin migración, CI 2/2 y despliegue verificado por SHA |
| Último cambio funcional promovido | **`e1b2fe1`** — **buscar boletas por el cliente** (D-100, D-101), 2026-08-21; migración `0029` aplicada al proyecto real, despliegue verificado por SHA. La migración no escribe ni una fila |
| Punto de partida del último mantenimiento | `main` en `3f82c42`, con árbol limpio antes de implementar (2026-08-21) |
| Etiquetas | La última es `fase-9`, que apunta a `0becc47`. Solo `fase-0`, `fase-1` y `fase-2` están en el remoto; `fase-3` a `fase-9` siguen solo en local. No mover ni empujar etiquetas sin autorización |
| Remoto | `github.com/jimmyriveros/GestionRifas`. `main` local y `origin/main` coincidían en **`18ad9bd`** el 2026-08-25, tras el push de D-113; a partir de ahí vuelve a comprobarse con Git, no se asume por este texto |
| **Producción** | **`https://gestion-rifas.vercel.app`** — proyecto Vercel `gestion-rifas`, desplegado y verificado (cabeceras, aislamiento de rutas, los 3 roles probados por el usuario) |
| App | Next.js 16: autenticación, portal administrativo, portal del vendedor, pagos/abonos y **reportes con exportación CSV**, todo funcionando **en producción** |
| **Rendimiento — datos** | Auditado con volumen real el **2026-08-22** (D-102, D-103): 100.005 clientes, 300.033 boletas y 1.000.006 pagos en base local. Las consultas de las cinco pantallas más usadas pasaron de **0,6–1,4 s** a **0,1–0,3 s**. Migración **`0030`** y código en producción. Con el volumen real de hoy —46 clientes, 121 boletas— **no se nota**: es preventiva. Techos pendientes: I-062 e I-063 |
| **Rendimiento — navegación** | Medida la cadena completa desde el clic (D-104, 2026-08-22): local **826 → 124 ms**; en Vercel, encadenada **~840 → ~350 ms** y **tras 60 s de lectura 2.900–5.900 → 847 ms** de mediana, ninguna por encima de 2 s. Tres causas: los `loading.tsx` (~300 ms de espera por el fallback), la precarga de las filas de tabla, y el **arranque en frío de Vercel**, que no era código y se resolvió activando **Fluid Compute** (I-067, resuelto). ⚠️ **Fluid Compute es ahora un requisito de despliegue** (`DEPLOYMENT.md` §3.1.b): si alguien lo desactiva, los tres segundos vuelven y ningún cambio de código los quitará |
| Base de datos | **77 en local Y en el proyecto real desde el 2026-09-26** (`0075`–`0077`, aplicadas de 01:34:40 a 01:34:57 UTC con respaldo previo en `Rifas-backups/2026-09-26-antes-0075-0077/`, validado restaurándolo en local; D-229). Lo que sigue es la historia anterior: **77 en local; 74 documentadas en el proyecto real** (2026-09-23). `0075`, `0076` y `0077` existen solo en la rama y se esperan pendientes —expectativa documental, **no comprobada contra producción**; ver `DEPLOYMENT` §2 y §3.3.a—. Lo que sigue es la historia anterior: **74 migraciones en local Y en el proyecto real desde el 2026-09-19** (`0073` y `0074`, D-209, aplicadas a las 17:53 UTC con respaldo previo en `Rifas-backups/2026-09-19-antes-0073-0074/`, validado restaurándolo en local). Antes, **72** desde el 2026-09-18 (`0067`–`0072`) y **66** desde el 2026-09-17 (`0058`–`0066`). Lo que sigue es la historia anterior: **57 migraciones en local Y en el proyecto real: los dos entornos están a la par.** **`0057` se promovió el 2026-09-15** (D-198) con respaldo previo en `Rifas-backups/2026-09-15-antes-0057/`, `verify:remote` **27/27**, una sonda de negocio antes/después cuya única diferencia fue un abono real de un vendedor entre las dos pasadas, y una sonda de comportamiento con los ojos del Dueño, del Administrador y de un vendedor. Antes: **56 en los dos**. **`0056` se promovió el 2026-09-13** (D-197) con respaldo previo en `Rifas-backups/2026-09-13-antes-0056/`, `verify:remote` 24/24 y una sonda antes/después con la parte de negocio **idéntica** y la huella de `memberships` sin cambios. Antes: **55 en las dos.** `0051`–`0055` son del encargo de cobro y **se promovieron el 2026-09-12** (D-193, Etapa 7) con respaldo previo en `Rifas-backups/2026-09-12-antes-0051-0055/`, `verify:remote` 24/24 y una sonda de negocio antes/después que salió **idéntica**. La `0055` la escribió esa misma etapa: `pg_net` **no estaba instalada en el proyecto real** y ninguna migración la creaba (**I-112**). Antes de esas: **49 en las dos.** **`0049` se promovió el 2026-09-05** (D-170) con respaldo previo en `Rifas-backups/2026-09-05-pre-0049/`; es la primera desde `0027` que **escribe datos** —la carga inicial del paz y salvo, 750 boletas— y su efecto quedó comprobado bloque a bloque contra una sonda previa. **`0048` se promovió el 2026-09-05** (D-169) con respaldo previo en `Rifas-backups/2026-09-05-pre-0048/`. **`0047` se promovió el 2026-09-03** (D-168). **`0042` se promovió el 2026-09-01** (D-158) con respaldo previo en `Rifas-backups/2026-09-01-pre-0042/`. **`0041` se promovió el 2026-09-01** (D-156). Lo anterior: **`0036`–`0039` se promovieron el 2026-08-30** con respaldo previo en `Rifas-backups/2026-08-30-pre-0036/`. **`0035` se promovió el 2026-08-29** con respaldo previo en `Rifas-backups/2026-08-29-pre-0035/`. **`0034` se promovió el 2026-08-29** con respaldo previo en `Rifas-backups/2026-08-28-pre-0034/`. **`0033` se promovió el 2026-08-27**. **`0030` se promovió el 2026-08-22** con respaldo previo en `Rifas-backups/2026-08-22-pre-0030/`. **`0029` se promovió el 2026-08-21** con respaldo previo en `Rifas-backups/2026-08-21-pre-0029/`. `0028` se promovió el **2026-08-17** con respaldo previo en `Rifas-backups/2026-08-17-pre-0028/`. `0027` se promovió el **2026-08-15** con respaldo previo en `Rifas-backups/2026-08-15-pre-0027/`. `0022`–`0025` se promovieron el 2026-08-13 y **`0026` el 2026-08-14**, con respaldo previo en `Rifas-backups/`. **Plan Free: sin backups automáticos** (I-024), respaldo lógico manual en §3.b |
| Pruebas | **Cifras vigentes (2026-09-19, D-209 en producción): 1.522 unitarias en 80 archivos, 1.402 de base y 1 omitida en 57 —también en dos pasadas seguidas sobre la misma base— y la E2E completa en 778/779 (la fallida, I-090)**; el CI, **2/2** en el PR y en `main`, y en producción `verify:remote` **46/46**. Antes, **cifras del 2026-09-17, cierre de la Entrega 5: 1.375 unitarias en 75 archivos y 1.270 de base en 52**; la E2E completa no se repitió —el cierre no toca código— y en producción manda `verify:remote` **41/41**. Antes (2026-09-16, cierre visual de la Entrega 2, entonces solo en local): 1.286 unitarias; la base y la E2E completa no se repitieron —no cambian base, seguridad ni reglas—, y la E2E dirigida dio 36/36 con las 6 nuevas de `premios-loteria-fija`**. Antes, ese mismo día (corrección de la Entrega 2): **1.285 unitarias, 1.141 de base de datos y la suite E2E en 732/734**: los dos fallos son **I-090** e **I-106**, conocidos y ajenos, y sus archivos pasan solos. Antes (2026-09-15, Entrega 2): 1.243, 1.140 y 724/725. Antes (2026-09-15, D-198, desplegado): **1.155 unitarias, 1.048 de base de datos y la suite E2E en 706/710**: dos de **I-090** y uno de **I-106**, conocidos y ajenos, que pasan solos, y `boleta-cliente.spec.ts:395`, de D-198, corregida después (3/3). Antes (2026-09-13, D-197): 1.141, 1.016 y 681/683. Antes (2026-09-12, D-191): 1.004 unitarias, 981 de base de datos y 642/644, los 2 fallos de **I-090**. Antes (2026-09-01, D-158): 648 unitarias y 676 de base de datos, y de E2E se corrieron las de pagos: `payments.spec.ts` **36/36** y `abono-desde-boleta-movil.spec.ts` **4/4**. ⚠️ **I-093 depende de lo que haya en `build/`**, que no está en Git: `tsconfig.json` compila también esa carpeta, así que `verify` falla o pasa según si alguien dejó ahí un guion de sonda. **Hoy pasa** —`build/` solo tiene `perf/`— con los 2 avisos de lint preexistentes. Fotografía anterior, del 2026-08-26: **374 unitarias**, **518 de base de datos** y **294 E2E**, las tres **revalidadas en verde el 2026-08-26** con Docker levantado y sembrando limpio antes de cada pasada. ⚠️ La primera pasada E2E dio 1 fallo que **no era del código**: con `.next/dev` frío, la primera prueba agota su tiempo pagando la compilación de cuatro rutas (**I-075**, reproducido igual sobre el commit anterior a este trabajo). La suite de base de datos aguanta pasadas seguidas sobre la misma base (I-057 e I-059); la de E2E **no**, y hay que sembrarla limpia antes de una pasada completa. CI en GitHub Actions desde la Fase 8 |

**Lo que existe hoy:** el producto completo del MVP **en producción real** — crear rifas y boletas,
repartirlas entre vendedores, venderlas a clientes, cobrarlas con abonos, y consultar y exportar todo
eso en reportes. Los saldos y los estados de pago los calcula la base de datos. Endurecido en la
Fase 7 (CSP por nonce, limitación de intentos, RLS ~1.400× más rápida), desplegado en la Fase 8 y
auditado en la Fase 9 con **47 intentos deliberados de romperlo**, ninguno de los cuales consiguió
leer ni escribir un dato ajeno. Informe: `docs/AUDIT_REPORT.md`.
Desde el 2026-08-08 la lista de boletas admite **selección múltiple y acciones masivas** (BR-B01..
BR-B08), ya **en producción**.
El importador CSV/JSON admite además filas opcionales con cliente + celular obligatorio (D-087) y una
columna **«Abono»** con lo ya cobrado de esa boleta, que se registra por `create_payment` (BR-N14,
D-129; migración `0033`).
La base real ya tiene `0021`; el push coordinado de `main` activa el frontend correspondiente.
**Lo que NO existe:** backups automáticos de Supabase (plan Free — I-024, prerrequisito antes de datos
reales).

---

## 1.a Último relevo significativo — rama candidata `release/rifas-2026-next` desde `69cef75`, PUBLICADA EN GITHUB SIN DESPLIEGUE para la auditoría independiente (2026-12-09; D-302, I-252; sin código funcional, migraciones ni cambios en las bases)

| Campo | Entrega |
|---|---|
| Resultado | Dos encargos del dueño del mismo día. (1) «Publicación controlada y preparación de la próxima versión»: inventario de ramas, etiquetas, stashes y worktrees; `git fetch origin --no-tags` (sin poda); `69cef75` elegido por ascendencia —contiene todas las ramas salvo una obsoleta—; rama creada; revisión de secretos y privacidad del historial y de las automatizaciones; bases leídas sin tocarlas; push detenido (§1.d.8). (2) «Publicar la rama para la auditoría de ChatGPT»: el dueño decidió mantener el repositorio público y dejar I-251 abierta y prioritaria; se revisaron una por una las 128 imágenes nuevas y el texto añadido (ningún dato personal real nuevo), `vercel.json` dejó de desplegar `release/*` y se empujó **solo** esta rama. Nada funcional cambió |
| En GitHub | Rama: <https://github.com/jimmyriveros/GestionRifas/tree/release/rifas-2026-next>. Diferencia con `main`: <https://github.com/jimmyriveros/GestionRifas/compare/main...release/rifas-2026-next>. Este relevo: <https://github.com/jimmyriveros/GestionRifas/blob/release/rifas-2026-next/docs/HANDOFF.md> (empieza por §1.d) |
| Archivos | `vercel.json` (`git.deploymentEnabled`, commit `b3398bb`) y documentación: este archivo (§1, §1.a y §1.d), `history/HANDOFF_RELEVOS.md`, `DECISIONS` (D-302), `KNOWN_ISSUES` (I-251, I-252), `TEST_RESULTS`, `PHASE_STATUS` y `purchase-sales-v2/NOTION_SYNC.md` §2.ah |
| Reutilización | Ninguna pieza de código. El escáner de secretos y la extracción de imágenes fueron scripts de un solo uso, fuera del repositorio |
| Decisiones | D-302: el modelo de ramas, mantener el repositorio público, dejar I-251 abierta y publicar la rama son del dueño; el punto de partida, la primera detención y la forma de resolver I-252 (`git.deploymentEnabled` con el patrón y el nombre exacto) son del agente, con la evidencia de §1.d |
| Verificación | §1.d.5 a §1.d.8 y `TEST_RESULTS`, «Rama candidata» y «Publicación de la rama». Tras el push: SHA remoto igual al local, `main` en `1c7cfc4`, etiquetas iguales, **0 despliegues** en Vercel, 0 estados ni ejecuciones de Actions en el commit, producción en `dpl_J7bcAc1…` y `/login` 200. Sin suites de regresión, por instrucción del encargo: `lottery-cron` y `gate-tools` (40/40) cubren lo que la aplicación lee de `vercel.json` |
| Pendiente del dueño | (1) **I-251, prioritaria**: decidir entre redactar hacia adelante, poner el repositorio en privado o reescribir el historial (esto último solo con autorización expresa); (2) confirmar si el cliente de `tests/unit/ticket-import-abono.test.ts` es una persona real (I-251); (3) confirmar en el panel de Vercel que Preview no tiene variables de Supabase, para las ramas que no son `release/*` |
| Advertencias | Un PR hacia `main` dispara el CI, y empujar una rama que no sea `release/*` sigue creando un Preview. Las ramas de trabajo nuevas salen de la candidata y no se empujan sin autorización. `obsoleta/publicar-inventario-comun-d260` no se integra. La `0100` de la base habitual es evidencia heredada: su pila estaba detenida |
| Git | `release/rifas-2026-next` = `69cef75` + relevo (`1a12613`) + `vercel.json` (`b3398bb`) + este relevo, preparados en un worktree temporal que se retira al terminar; empujada con `git push --no-follow-tags origin refs/heads/release/rifas-2026-next:refs/heads/release/rifas-2026-next`. `feature/b05-6-design-system-conformance` sigue en `69cef75`, con `next.config.ts` y los archivos sueltos del dueño sin confirmar e intactos. Sin merge, PR ni despliegue |

## 1.a.000 Relevo anterior — B05.6, I-247: la venta y el pago se adaptan al texto agrandado y al reflujo a 320 px, CON EL MOTOR Y SIN ÉL, y el foco ya no queda bajo la barra inferior (2026-12-08; D-301, punto 16; sin migraciones)

| Campo | Entrega |
|---|---|
| Resultado | Encargo «B05.6 — I-247: Accesibilidad y composición adaptable», tras `a0dbda0`, con autorización del dueño para corregirlo **también con el motor apagado**, limitada a la accesibilidad. B05.6 **sigue en `READY_FOR_REVIEW`**. Con el texto al 150 y al 200 % (y el reflujo a 320 px), la venta, sus opciones, la revisión, el éxito y el abono ya no se salen de la pantalla: las filas pasan a dos líneas (`flex-wrap`, el segundo elemento `ms-auto`), los botones crecen en alto (`h-auto min-h-11 whitespace-normal`), las dos cifras del éxito se apilan, y la cabecera de la boleta deja el precio debajo de los números (consulta de contenedor). **Nada se achica**: B05.6-X.4 sin cambio. Además, sin el motor y al 100 %: el foco con Tab no queda bajo la barra inferior ni la navegación (WCAG 2.4.11), y la tarjeta de la boleta ya no se corre 7 px (`overflow-clip`). Antes, hasta 196 px fuera; después, 0 |
| Archivos | `TransactionSummary` (filas, barra inferior, `SummaryActionButton` y la reserva del foco: `--mobile-review-bar-height` y una regla `:has()` con `<style href precedence>`), `TicketCard` (`@container/ticket-head` y `overflow-clip`), `TaskSuccess`, `TaskLayout`, `ReviewDialog`, `TicketAllocationCard`, `TicketOptionsMenu`, `SaleSuccess`, `InstallmentEditor`, `SalePaymentEditor`, `ReservationCountdown`, `CustomerContext`. Pruebas: `brand-components.spec.ts` («texto agrandado y reflujo…», nueva; la de tipografía, con el 200 % en los cinco anchos) y `brand-components.test.ts`. Docs: B05.6 §15 (y nota en §14.7), D-301 punto 16, `KNOWN_ISSUES` (I-247 corregida, I-248 nueva), la guía, `TEST_RESULTS`, `PHASE_STATUS`, `NOTION_SYNC` §2.ag |
| Reutilización | Las piezas compartidas del pago (`TransactionSummary`, `TicketCard`, `TaskLayout`, `TaskSuccess`), corregidas en su fuente; la medida de `--bottom-nav-space` que ya reservaba la navegación; en la E2E, `prepararPago`, `crearCuentas`, `crearSolicitud`, `createAssignedTicket`, `createPaymentWithAllocation`, `setLabCookie`, `saveEvidence`, `overflow` |
| Decisiones | D-301, punto 16 (16 a–f): lo pedido y la autorización son del dueño; la forma (el patrón de filas, la consulta de contenedor, la reserva en CSS y `overflow-clip`) la eligió el agente con su medida. La reserva del foco es CSS porque el navegador desplaza antes de `focusin` |
| Verificación | Sonda antes y después (320/375/390 × 100/150/200 %, apagado y laboratorio). E2E nueva: apagado 4/4, laboratorio 6/6 (con la sonda), `on` 4/4; **reversos** ❌: el arreglo completo quitado (apagado 3, laboratorio 3) y solo la reserva del foco (2/2). WebKit apagado 2/2 y laboratorio 2/2, con I-248 anotada. `qa:affected -- --run --files` (14 archivos, motor apagado): unitarias ✅ 874 y **suite completa** de navegador **1.219 ✅, 1 ❌**, 100 omitidas: el fallo era de la propia E2E nueva (medía el éxito antes de que su botón principal quedara listo); corregida la prueba, aislada ×3 **6/6** y en laboratorio **2/2**. `verify` ✅ **2.794/2.794**. Sin pruebas de base (ninguna afectada). Tiempos en `TEST_RESULTS` |
| Pendiente del dueño | La revisión manual consolidada con la guía (no ejecutada ni aprobada), con el texto grande del sistema en un iPhone y un Android de verdad; **I-248** (WebKit: un campo de monto enfocado bajo la navegación, propuesta aparte); Firefox; publicar y encender el motor fuera de local |
| Advertencias | **La reserva del foco vive en CSS** y se apaga con un campo de texto enfocado (si no, el campo sube bajo la cabecera fija); no se mueve a un `focusin`. **`overflow-clip`, no `overflow-hidden`,** en la tarjeta de la boleta. Para medir texto agrandado se sube la letra de la raíz (`rem`); el zoom de la página no sirve. Un archivo `.ts` en `build/` rompe `next build`: las configuraciones de prueba ajenas van fuera del repositorio. I-243 e I-148 siguen abiertas |
| Git | `feature/b05-6-design-system-conformance`, commit local sobre `a0dbda0`. Sin push, merge ni despliegue. `next.config.ts` y los archivos sueltos del dueño (`DesignFix.txt`, `PublicarProduccion.txt`, `designs/`, `prueba-abono.csv`), **sin confirmar**. La base habitual sigue en la `0100`, sin tocar |

## 1.b Regla de verificación para infraestructura de interfaz compartida (D-172, 2026-09-08)

**Es una regla de trabajo hacia adelante. No obliga a reabrir ninguna ola anterior ni a repetir una
migración ya cerrada.**

Un cambio en **infraestructura de interfaz compartida** con alcance visual o de interacción se
verifica con **`npm run verify` MÁS las pruebas E2E que le correspondan**. `verify` solo no basta.

| Entra en la regla | Ejemplos reales |
|---|---|
| Composición de clases | `cn`, `src/lib/utils.ts`, la configuración de `tailwind-merge` |
| Variantes `cva` compartidas | `button.tsx`, `badge.tsx`, `input.tsx`, `select.tsx` |
| Primitivas interactivas compartidas | `OptionList`, `DataTable`, `Tabs`, `DropdownMenu`, `Switch` |
| Ayudantes de interacción responsive | anclajes del recorrido, `AppSidebar`, `BottomNav`, `SearchInput` |

**Por qué existe la regla, con dos casos medidos.** `I-099` vivió en el producto sin que nadie lo
viera porque una prueba unitaria y un banco de presentación construido con cadenas de clases **no
pueden ver** que un botón salga a 16 px en vez de 14, que un error de formulario deje de ser rojo o
que una página se desborde 14 px a 320. Y **una búsqueda de texto sobre el código tampoco**: cuando el
rol y el color se encuentran solo después de componer `cva` y `cn`, no aparecen juntos en ningún
archivo. Hizo falta abrir la aplicación y leer estilos calculados.

**En corto:** un defecto de clases compuestas exige evidencia de ejecución. `grep` no alcanza.

---

## 1.c Qué queda abierto

**Hay un encargo abierto: cuentas para recibir pagos y recordatorios de pago** (D-185). Sus **etapas 0
—documentación—, 1 —base de datos, `0051`— y 2 —configuración y formularios, D-188— están terminadas,
todas en local**, y **la Etapa 3 —el motor— espera autorización explícita del usuario**; ninguna de
las cuatro etapas restantes puede empezarse por parecer conveniente, y la **7 —producción— se autoriza
aparte**. El plan de las nueve fases sigue terminado y esto **no** es una fase nueva.

Además quedan decisiones del dueño, deuda aceptada y límites verificados; no deben describirse como
si no existieran:

> **Nota del 2026-10-04:** varias filas de esta tabla son anteriores a publicaciones posteriores —la de D-237 y
> D-238, e I-155 a I-170, ya están en producción—. El estado vigente de cada incidencia está en `KNOWN_ISSUES`; aquí
> se actualizaron solo las tres que tocó el mantenimiento de ese día: I-200, I-202 e I-203.

| Asunto | Qué hace falta |
|---|---|
| **La publicación de D-237 y D-238** (`RUNBOOK` §10) | **Preparada y ensayada en local** (D-238, D-239). Espera la autorización del dueño, puerta por puerta: el puente (`fix/puente-pausa-publicacion`) primero, después la ventana con la pausa. Nada de la `0078` ni de la `0079` existe en producción |
| **I-155** — ordenar desde el teléfono | **Cerrada en local en los dos portales** (vendedor en D-215 y D-216; personal en D-217, con su lista blanca de D-198; estados del vendedor al buscar, D-218). **Nada de esto está en producción.** Lo único pendiente es la **revisión del usuario en un teléfono real**, que nunca se ha hecho |
| **I-156** — historial de abonos de la ficha | **Cerrada en local** (D-219). Queda **I-159**: «Boletas de este cliente», en la misma ficha, se corta igual en 100 |
| **I-157** — códigos de rifa a partir de 1.000 | **Cerrada en local** (D-220, `0077`). Queda **I-160**: a partir de R1000 las listas ordenan mal por código; hace falta decidir cómo ordenar |
| **I-167** — sin `sharp` que cargar, D-223 dejaba en 500 todas las rutas | **Resuelta en local** (D-224, decisión del dueño): `sharp` se carga al generar la imagen. En Vercel, tras publicar, comprobar que ninguna ruta registra «loading instrumentation hook» |
| **I-166** — qué `sharp` carga un artefacto empaquetado | **Acotada**: en Linux, el artefacto lleva libvips y renderiza con librsvg, PNG idéntico (D-224); el hueco es solo de Windows. **En Vercel, sin comprobar** para el código del lote: con el puente la imagen sale en ~1 s, pero el puente no lleva el gancho ni la carga diferida de `sharp`; se mira en P9 |
| **I-168** — `/_next/image`: una imagen cuya primera petición se corta deja de responder | **Delimitada** (D-225): anterior a todo el lote y **también en `next start`**, no solo en desarrollo. Defecto de Next ya reportado y corregido solo en *canary*; **16.3.6 no lo trae**; **en producción no aplica, comprobado el 2026-09-26** (D-228 §4): `/_next/image` lo sirve Vercel, no `next-server`. **La prueba que lo disparaba ya espera `load`** (D-226): es sincronización, no un arreglo. Queda actualizar Next cuando una estable traiga vercel/next.js#98168. Si `catalogo-publico` de escritorio vuelve a fallar entero por `page.goto`, reiniciar el servidor |
| **I-169** — `list-order.test.ts` deja dos rifas y rompe H12 según el orden | **Resuelta en local** (D-225). Queda, sin abrir como pendiente, lo que deja `prize-award-history` por su cuenta en cada pasada (`KNOWN_ISSUES`, I-169) |
| **I-170** — producción en Next 16.3.0, dentro del rango de GHSA-vcvr-r3jv-pc5j, GHSA-2xp9-vwfh-vxw4 y GHSA-p293-qw3h-jr36 | **Corregido en local con Next 16.3.6** (D-226). Evaluado: **sin explotabilidad demostrada** en la configuración de producción, y por eso sin corrección urgente independiente. **Decide el dueño**: publicar 16.3.6 con el lote, sin retrasarlo, o la salida independiente de D-226 §4. Un *Instant Rollback* a `9acbfa8` devuelve 16.3.0 —**confirmado en producción** el 2026-09-25 que hoy sirve 16.3.0 (D-227)—; para volver sin perder el parche, el puente de D-227 §7: **aprobado por el dueño y EN PRODUCCIÓN desde el 2026-09-26** (D-228, `e6c2c5f`): **I-170 resuelta en producción**. Tras el lote, la reversión volverá al puente |
| **A6** — ¿la imagen de «Resultados de la semana» debe exigir que la semana caiga dentro de las fechas de la rifa del catálogo? | Hoy **no** lo exige (D-194, Decisión 3): en la primera semana de una rifa nueva sale la semana anterior con el nombre de la nueva. Si el dueño lo quiere, es una condición más en `features/weekly-results/` y un estado propio, **sin migración** |
| **I-059** — limpiar pagos por PostgREST falla en silencio; dos suites de comisiones dejan basura | Llevar su `afterAll` a **una** transacción por `pg`, como hace `price-migration.test.ts`, y comprobar el resultado. Es lo que degrada `test:db` al repetirlo |
| **I-060** — `ticket-search` elige la rifa con un `limit 1` sin orden | Elegir la rifa por nombre y usar el mismo id en las dos consultas. Falla a partir de la tercera pasada seguida |
| **I-024** — plan Free sin backups automáticos ni PITR | Subir a Supabase Pro o automatizar el respaldo externo. **Prerrequisito antes de operar con dinero o clientes reales** (`RUNBOOK.md` §5.3). **Desde D-186 hay un segundo motivo**: un proyecto Free se pausa a los 7 días sin tráfico y **un proyecto pausado no corre `pg_cron`**, así que los recordatorios de pago de esos días no se dispararían |
| **I-021** — cuentas de demostración en producción con contraseña compartida | Desactivarlas o rotarles la contraseña (`OPERATIONS.md` §5) |
| **I-023** — la URL permitida de Auth debe coincidir con la canónica de Vercel | Confirmar `https://gestion-rifas.vercel.app/**` en Vercel y Supabase antes de enviar invitaciones (`DEPLOYMENT.md` §2.1) |
| **I-030** — persisten mensajes de base de datos sin tildes | Autorizar una migración nueva que reescriba las definiciones vigentes y aplicarla al proyecto real (D-073) |
| **I-037** — filtro fijo de clientes topado en 200 | Priorizar un selector con búsqueda cuando el volumen lo justifique |
| **I-046 a I-053** — límites y derivas encontrados por esta auditoría | Revisar `KNOWN_ISSUES.md`: no se modificó código para corregirlos porque esta tarea es solo documental |
| **I-198** — «Revisar cuenta» dejó la lista quieta en producción | La respuesta visual está **EN PRODUCCIÓN** desde el 2026-10-01 (D-244). La causa sigue **sin demostrar**: si se repite, la hora exacta, si se vio «Abriendo cuenta…» y cuánto duró, y la pestaña Red del navegador. *(I-199, la carrera del buscador, quedó resuelta y publicada con D-245)* |
| **I-201** — un aviso de Node en `next dev`, «11 drain listeners added to [Gzip]», una vez en la E2E completa | **Registrado sin causa demostrada** por decisión del dueño: no hizo fallar ninguna prueba y no se reprodujo con trazas. Si vuelve: `NODE_OPTIONS=--trace-warnings` y anotar qué suite corría. No se sube el límite de listeners |
| **I-202** — `PGRST303 «JWT issued at future»` en `/seller/tickets`, de tarde en tarde en producción | **Causa demostrada** (D-246): PostgREST 14.5 en el proyecto alojado; la corrección es de 14.18. **4** apariciones en 7 días el 2026-10-02; **7, de 4 usuarios, el 2026-10-04**, dos de ellas ya con D-248 publicado y una en `/owner/tickets` —también la ve el personal—. D-251 **no** la registra (es un 401 rápido): se sigue con `get_runtime_errors` y los registros de Supabase, y su base de antes caduca a los 7 días (`RUNBOOK` §12.6). Corregir = **actualizar el proyecto** (`RUNBOOK` §12), **preparada y sin autorizar**: las dos imágenes publicadas esos días traen PostgREST 14.18 y entre 14.5 y 14.18 solo hay correcciones; el inventario de producción no tiene ninguno de los bloqueos que lista Supabase; **el respaldo de §5.1 no recupera el proyecto entero** —deja fuera las 7 cuentas, Vault, el historial de migraciones y la configuración de Auth— y cómo se protegen las cuentas lo decide el dueño (A, B o C, §12.2.b). **Falta del dueño:** qué versión ofrece el dashboard a este proyecto y la opción de respaldo. **Se cierra con tres pruebas juntas** —la versión corregida, el caso reproducido con ella y el uso real a 7 y 14 días—, no con una semana sin errores (§12.6). **2026-10-02, más tarde:** PostgREST 14.18 probado en local, **no concluyente** —el fallo natural es demasiado raro en esta máquina; hace falta otro método para la prueba 2—, y la **opción A** del respaldo, preparada y ensayada en local (§12.2.c). Sigue faltando del dueño la versión que ofrece el dashboard y su decisión sobre el respaldo |
| **I-115** — un fallo al leer la membresía cierra la sesión y dice «Tu cuenta está inactiva» | **Resuelta, EN PRODUCCIÓN desde el 2026-10-02, 17:31 UTC** (D-248, `0490d69`; `DEPLOYMENT` §3.2.x): el disparador real era el de I-202, y su señal en los registros es ahora un `MembershipCheckError`. Lo que queda: si no responde Auth, `/login` sin cerrar nada; el alcance global del cierre legítimo, del dueño (D-246) |
| **I-203** — Rifas tarda en abrir de forma intermitente | Lo medido: algunas conexiones **nuevas** hacia Vercel tardan ≈1–15 s en abrirse desde la red del equipo del dueño, y las reutilizadas no. Que sean paquetes perdidos es una **hipótesis**, no está demostrado (`KNOWN_ISSUES`, I-203). Falta la prueba de redes, **coordinada con el dueño** —`prueba-redes.ps1`, con la red de casa y, después de cambiar él de red, con los datos del teléfono; como máximo 4 minutos cada una—, y se lee como hipótesis con su siguiente comprobación (`OPERATIONS` §6.a) |
| **I-204** — «Ingresar» antes de hidratar pone la contraseña en la URL | **Resuelta, EN PRODUCCIÓN desde el 2026-10-02, 17:31 UTC** (D-247, `0490d69`): los cuatro formularios de acceso y de contraseña, comprobados en vivo sin escribir nada. Siguen sin `method` 5 formularios de página que no son de autenticación (cliente, rifa, boleta, asignar boletas, lista general de tramos), fuera de este encargo |
| **I-200** — un orden, un filtro o una página elegidos con la búsqueda ya en camino la sustituyen | **Resuelta en local, sin publicar** (D-252, 2026-10-04): lo elegido se construye sobre la última dirección pedida (`searchParamsToBuildOn`). Va en el lote de `DEPLOYMENT` §3.3.g |

## 1.c Contexto histórico preservado

Las siguientes notas explican decisiones recientes de producción que siguen siendo trampas útiles;
no sustituyen el relevo vigente de §1.a ni el historial propietario de Git/`TEST_RESULTS`.

La última acción de ingeniería **sobre producción** fue aplicar la migración **`0021`** al proyecto
real (2026-08-09, autorizada explícitamente) y activar desde `main` el despliegue de los **clientes
con celular obligatorio en la importación CSV/JSON** (BR-N12, D-087). La selección múltiple y las
acciones masivas de boletas (BR-B01..BR-B08, D-082 a D-085) siguen disponibles: se marcan varias
boletas de la lista y se actúa sobre todas: el
vendedor las vende a un cliente de una vez; el Dueño y el Administrador aprueban, anulan, cambian de
vendedor y **eliminan** las que se cargaron por error. Lo que conviene saber antes de tocarlo:

* **No hay reglas de boletas nuevas.** El cuerpo de `assign_ticket` y `cancel_ticket` se extrajo a
  `assign_ticket_row` y `cancel_ticket_row`, que ahora usan tanto la acción individual como la
  masiva. Si cambias una regla de asignación o anulación, cámbiala **ahí** y afecta a las dos.
* **Eliminar sí es nuevo** y es borrado físico, acotado a boletas sin cliente, sin venta y sin
  abonos, y **nunca a una anulada** (su combinación queda reservada, BR-N08). Sigue sin haber
  privilegio de `DELETE` para nadie: ocurre dentro de una función `SECURITY DEFINER` (D-084).
* **La selección vive fuera de React**, en `sessionStorage` leído con `useSyncExternalStore`. Es lo
  que la hace sobrevivir a buscar, filtrar y recargar (D-082).
* **Al escribir pruebas E2E que pulsan lo primero al entrar a una pantalla**, usa `toggleCheckbox`
  de `fixtures.ts` o el mismo patrón: sin reintentar, el clic cae antes de la hidratación y la
  prueba culpa al producto (`TESTING.md` §5.3).

Antes de eso, la última acción sobre producción fue aplicar la migración **`0019`** (2026-08-08,
autorizada explícitamente): añade `taken_ticket_combinations` y `log_ticket_import`, las dos piezas
del importador de archivos (BR-N12, D-081). Respaldo previo en
`Rifas-backups/2026-08-08-antes-0019/`, comprobado sin `auth.users`. Verificada por catálogo
(`verify:remote` 13/13 + privilegios de las dos funciones) y **por comportamiento**, simulando una
sesión real con `request.jwt.claims` dentro de una transacción revertida: la combinación existente
se devuelve, la inexistente no, la respuesta trae **solo los dos números**, y la bitácora recibe una
fila con origen y recuentos. La transacción se revirtió: producción quedó con **0** filas
`ticket.import` de prueba. Por PostgREST, `anon` recibe `42501` en las dos —lo que además
demuestra que la caché de esquema se recargó—.

El mismo día se aplicó la **`0018`** (2026-08-08,
autorizada explícitamente): añade `search_tickets` y los dos índices de trigramas sobre los números
de la boleta (BR-N11, D-080). Respaldo previo en `Rifas-backups/2026-08-08-antes-0018/`, comprobado
sin `auth.users`. Verificada allí por catálogo (`verify:remote` 13/13) **y por comportamiento**
contra los datos reales: el número diario y el semanal encuentran la boleta enteros y en parte; el
código interno, entero o en prefijo, no encuentra nada; las coincidencias del diario salen primero; y
`anon` recibe `42501` al invocar la función por PostgREST, que además demuestra que la caché de
esquema se recargó.

Antes de esa se aplicó la **`0017`** (2026-08-07,
autorizada explícitamente): añade la normalización de acentos y teléfonos y los dos índices de
trigramas de la búsqueda (D-079). Respaldo previo en `Rifas-backups/2026-08-07-antes-0017/`.
Verificada allí por catálogo (13 comprobaciones) **y por comportamiento**: se insertó «Jesús Peña
Ñuñez» dentro de una transacción, se comprobó que aparece buscando «jesus», «pena», «nunez», el alias
sin tilde y el teléfono en dos formatos, y se revirtió — 6 clientes antes y 6 después.

Verificar después la búsqueda **desde el camino de datos de la aplicación** (no con SQL a mano) sacó a
la luz I-039: un teléfono guardado sin indicativo no se encontraba escribiéndolo con «+57». Corregido
sin migración nueva. Merece la pena repetir esa comprobación tras cualquier cambio de esquema: es
además la que demuestra que PostgREST recargó su caché y expone las columnas nuevas.

**Lo que falta y no puede hacer un agente:** entrar a producción por el navegador con los tres roles y
escribir en los buscadores. `login está prohibido para un agente` (Fase 8), así que esa pasada la hace
el usuario.

Antes de esa se aplicó la `0016` (2026-08-05): cierra I-025 —un Owner podía dejar su organización sin
propietario, de forma irrecuperable desde la aplicación— con un constraint trigger diferido (D-071).
Verificada también por catálogo y por comportamiento: degradar al Owner en producción es rechazado.

---

## 1.d Rama candidata `release/rifas-2026-next`: qué contiene y cómo auditarla (2026-12-09, D-302)

Fotografía para una auditoría independiente (ChatGPT u otro agente) que no dependa de las conversaciones.
**Notion es la fuente oficial de las decisiones funcionales; este repositorio, de la evidencia técnica.** Esta
sección no cambia ninguna decisión ni ningún estado de aprobación: los resume y enlaza a su documento propietario.

### 1.d.1 Referencias

| | |
|---|---|
| Rama candidata | `release/rifas-2026-next`, **publicada en GitHub sin despliegue** (§1.d.8). Parte de `69cef7511616752b2d00daa0dbc4d2c01819e1f0` —U00.1, 2026-12-08— y lleva encima tres commits: el relevo (`1a12613`), `vercel.json` sin despliegue para `release/*` (`b3398bb`) y la publicación |
| En GitHub | <https://github.com/jimmyriveros/GestionRifas/tree/release/rifas-2026-next> · diferencia con `main`: <https://github.com/jimmyriveros/GestionRifas/compare/main...release/rifas-2026-next> · este documento: <https://github.com/jimmyriveros/GestionRifas/blob/release/rifas-2026-next/docs/HANDOFF.md> |
| Base estable | `origin/main` = `1c7cfc4268decd84f982b1f65cdc41138b82c099`: D-257 a D-262, en producción desde el 2026-10-21 (`dpl_J7bcAc1…`, READY; sigue siendo el último despliegue del proyecto el 2026-12-09) |
| Distancia | Hasta `69cef75`: **84 commits por delante de `origin/main` y 0 por detrás**; 708 archivos, +147.661 / −35.705 líneas; una sola fusión (`28955dd`, que integra `1c7cfc4` antes del portal del comprador) y ninguna reescritura |
| `main` local | `b1f8dc1`, un commit por detrás de `origin/main`; no se tocó |
| Remoto | `github.com/jimmyriveros/GestionRifas`: **público** el 2026-12-09, sin forks y sin la rama candidata |

### 1.d.2 Ramas y su relación

Comprobado con `git merge-base --is-ancestor` contra cada rama local y remota, después de un `git fetch origin
--no-tags` (sin poda ni etiquetas; el remoto no había cambiado).

| Rama | Relación con `69cef75` |
|---|---|
| `feature/b05-6-design-system-conformance` | Es `69cef75`: la cabeza del desarrollo |
| `feature/b05-5-…`, `b05-4-…`, `b05-3-…`, `b05-2-…`, `b05-1-…`, `b04-2-…` y `b04-1-…` | Ancestros, en cadena: cada entrega de UX Evolution partió de la anterior |
| `feature/portal-comprador` (`29ff7b8`) | Ancestro: portal del comprador, Purchase & Sales V2 hasta la conciliación de P04 (`c935179`), U00 y U01.1 |
| `design-system/migration`, las demás `feature/*` y `fix/*`, `publicar/inventario-comun-d261`, `main`, `claude/*` y todas las de `origin` | Ancestros: nada suyo falta |
| `obsoleta/publicar-inventario-comun-d260` (`4d8d3e9`) | **Fuera, a propósito**: un commit del 2026-10-19 que sustituyó `1c7cfc4` (D-261 y D-262); su nombre ya la marca obsoleta |

Etiquetas locales: `fase-0`…`fase-9` y `b05.6-i247` (`5cbf21c`), todas ancestras; en el remoto solo hay `fase-0`…`fase-2`,
y ninguna se empuja con la rama. Sin stashes. Tres worktrees en `.claude/worktrees/` (limpios y ancestros) y tres en
carpetas temporales, marcados `prunable`: no se tocaron.

### 1.d.3 Qué trae respecto de `main` y en qué estado está

**Nada de esto está en producción.** Implementado no quiere decir aprobado: el estado de cada bloque es el de su documento.

| Bloque | Estado | Documento propietario |
|---|---|---|
| Portal del comprador (D-263, D-264; `0085`–`0087`) y las entregas de «Cómo pagar», boleta promocional y compartir (D-267 a D-269; `0088`–`0090`) | Implementado en local y **apagado por omisión**; I-219 impide habilitarlo en producción | `BUYER_CHECKOUT_DELIVERIES.md`, BR-Y01..BR-Y30 |
| Purchase & Sales V2: P00, P01, P02 y P02.1 (`0091`–`0093`; la desactivación segura del vendedor es la `0092`) | `VERIFIED` por el dueño | `purchase-sales-v2/PHASE_STATUS.md`, `SAFE_DEACTIVATION.md` |
| P03: Realtime Sync, Notification Engine, Help Engine, ciclos de revisión, abono idempotente, resolver sin venta y push del comprador (`0094`–`0100`) | `READY_FOR_REVIEW` (motores y bloques A–D aprobados por el dueño) | `purchase-sales-v2/ARCHITECTURE.md` §13, `CLAUDE.md` §34.6 |
| V2-P-15: traspaso de clientes y boletas de un vendedor sin acceso (`0101`, D-292); P04: correcciones finales, seguridad y estabilización (`0102`–`0104`, D-293) | Hechos **solo en QA**; P04 en `READY_FOR_REVIEW`, sin la revisión del dueño | `purchase-sales-v2/V2-P-15_SPEC.md`, `purchase-sales-v2/PHASE_STATUS.md` |
| Motor del Design System: cuatro identidades con claro y oscuro (B04.1) y efectos de marca (B04.2) | `READY_FOR_REVIEW`; **motor apagado por omisión** | `ux-evolution/B04.1_BRAND_THEME_ENGINE.md`, `B04.2_BRAND_EFFECTS_ENGINE.md`, `design-system/RIFAS_DESIGN_SYSTEM_HANDOFF.md` |
| Adopción del sistema: componentes compartidos, vendedor, catálogo, comprador, dueño y administrador (B05.1 a B05.5) | `READY_FOR_REVIEW`; solo con el motor | `ux-evolution/B05.1_…` a `B05.5_…` |
| B05.6: conformidad, accesibilidad (I-244 a I-247, también sin el motor), tipografía `type-*` y decisiones A–E | `READY_FOR_REVIEW`; la revisión manual consolidada, **no ejecutada** | `ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`, `B05.6_GUIA_REVISION_MANUAL.md` |
| U00 (auditoría) y U00.1 (I-249 corregida y revisión focalizada de usabilidad) | Documentos; I-249 corregida en local | `ux-evolution/U00_AUDIT.md`, `U00.1_REVISION_FOCALIZADA.md` |
| **No implementado** | U01.1 (solo su brief), los generadores promocionales, los activos definitivos de marca y los Quick Wins V2 (no aparecen en el repositorio) | `ux-evolution/U01.1_DESIGN_BRIEF.md`; Notion |

**Pendiente de la revisión manual del dueño:** P03, P04 y V2-P-15 (en QA), B04.1 a B05.6 con la guía de B05.6, el
texto grande del sistema en un iPhone y un Android de verdad, Safari y Firefox; la validación de la reserva y del
registro del comprador (I-219).

### 1.d.4 Interruptores y valores por omisión

| Interruptor | Por omisión | Qué controla |
|---|---|---|
| `RIFAS_BUYER_PORTAL` | Apagado: solo `on` lo enciende | El portal del comprador, los carritos y lo demás de V2; además exige la bandera `buyer_portal` de la base (`src/lib/buyer-portal.ts`, `src/lib/buyer-portal-flag.ts`) |
| `RIFAS_REALTIME_SYNC` | Sigue al portal; `off` lo apaga aunque el portal esté encendido | Realtime Sync (`src/features/realtime/enabled.ts`) |
| `RIFAS_BRAND_ENGINE` | `off`; `on` lo enciende; `lab` (el laboratorio) se trata como `on` en la producción de Vercel | El motor visual (`src/features/brand-theme/resolve.ts`, `themes.ts`) |
| `RIFAS_BRAND_THEME` | Sin valor | La identidad cuando el motor está encendido |

Las variables de la aplicación están en `.env.example` (solo marcadores) y §3; las del proyecto de Vercel **no se
pueden listar** con el conector (403, I-252).

### 1.d.5 Migraciones

| Destino | Última | Cómo se sabe |
|---|---|---|
| Repositorio (`69cef75`) | `0104`: 104 archivos; las 20 nuevas (`0085`–`0104`) llevan su «Nota de reversión» | Leído en esta sesión |
| Pila de QA (`RifasQA`) | `0104` (104 filas en `supabase_migrations.schema_migrations`) | **Leído en esta sesión**, en una transacción de solo lectura |
| Base habitual (`Rifas`) | `0100` | **Heredado** (D-290; respaldo en `build/purchase-sales-v2/habitual-0100/`): su pila estaba detenida y no se arrancó |
| Producción | `0084` | **Heredado** (publicación del 2026-10-21); no se leyó en esta sesión |

### 1.d.6 Pruebas: la última evidencia

| Qué | Resultado | Sobre | Origen |
|---|---|---|---|
| `verify:fast` | ✅ 2.794/2.794 | `69cef75` (U00.1), con el `next.config.ts` del dueño sin confirmar en el árbol | Heredada (`TEST_RESULTS`, «U00.1») |
| `verify` completo | ✅ 2.794/2.794 | `5cbf21c` (I-247) | Heredada |
| Suite completa de navegador por `qa:affected`, motor apagado | 1.219 ✅, 1 ❌ —de la propia prueba nueva, corregida y aislada 6/6—, 100 omitidas | `5cbf21c` | Heredada |
| `test:db` completa | ✅ 1.876 y 1 omitida, 75 archivos, QA en la `0104` | `ca6008f` (B05.6, 2026-12-07) | Heredada |
| CI de GitHub | ✅ 2/2 | `1c7cfc4` (`main`) | Heredada. **La candidata nunca pasó por el CI**: solo corre en `push` a `main` y en un PR hacia `main` |
| Integridad (`git fsck --connectivity-only`), ascendencia, secretos, automatizaciones y bases en solo lectura | Ver §1.d.7 y §1.d.8 | `69cef75` | **Medida en esta sesión** (`TEST_RESULTS`, «Rama candidata») |

En esta sesión no corrió ninguna suite: el código es el de `69cef75` y crear una rama no la pide (D-291). Pruebas
inestables abiertas: I-075, I-090, I-148, I-243 e I-250.

### 1.d.7 Secretos y privacidad (2026-12-09)

Se escanearon **todos** los blobs alcanzables desde `69cef75` (7.040 de texto; 148 binarios aparte) y los mensajes de
commit, con un script de un solo uso fuera del repositorio.

| Revisado | Resultado |
|---|---|
| Archivos `.env` reales, claves privadas, certificados, respaldos o volcados | **Ninguno** en ningún punto del historial. `.env*`, `build/` y `supabase/.temp` están ignorados; `.env.example` solo tiene marcadores |
| Tokens y claves (JWT, `sb_secret_`, GitHub, AWS, Stripe, Google, Vercel, VAPID privada) | Solo los dos JWT **públicos de demostración** de la Supabase local (`iss: supabase-demo`), en `ci.yml`, `scripts/supabase-target.ts` y las pruebas. Nada de producción |
| Contraseñas | Solo las de la siembra local, el CI y las pruebas; ya estaban en `main`. **No se comprobó** si alguna coincide con la de las cuentas «demo» de producción (I-021): exigiría intentar un ingreso, y no se intentó |
| Cadenas de conexión con contraseña | Solo `postgres:postgres@127.0.0.1` y cadenas ficticias de las pruebas |
| Identificadores de producción | La referencia del proyecto de Supabase y las URL de Vercel están en `RUNBOOK`, `KNOWN_ISSUES` y el historial. No son secretos (el navegador recibe la URL de Supabase) y ya estaban en `main` |
| Imágenes nuevas (128 versiones en `docs/ux-evolution/*_evidencias/` y una maqueta en `docs/design/`) | **Revisadas una por una** antes del push: ni barra de direcciones, ni hosts de producción, ni tokens, ni elementos del sistema. Personas, teléfonos y cuentas de pago salen de `scripts/seed.ts`, `scripts/seed-buyer-demo.ts`, la siembra de revisión `build/revision-b056/sembrar-revision.mjs` («Valentina Ríos», `integrante@demo.test`) o de las pruebas (nombres con «E2E», «Barra laboratorio …», «Tipografía del abono …»). El logotipo de una marca de autos aparece en las imágenes del premio: marca, no dato personal |
| Texto nuevo | Teléfonos y correos que la rama añade y no estaban en `main`: 7 teléfonos con patrón ficticio y 3 de clientes inventados de `tests/db/seller-handover.test.ts`; ningún correo real nuevo. Los nombres reales de I-251 aparecen las mismas veces en `main` y en la rama |
| **Datos personales reales** | ⚠️ **I-251, abierta y prioritaria**: nombres de cuatro vendedores reales de producción, el correo de uno y cifras de su actividad y sus ganancias, en documentos y en 9 mensajes de commit. **Ya son públicos en `main`** desde agosto; los commits nuevos no añaden personas: mueven ese texto a `docs/history/`. A confirmar por el dueño: el cliente de `tests/unit/ticket-import-abono.test.ts` (en `main` desde el 2026-08-27) coincide con un archivo suelto suyo |
| Archivos del dueño | `next.config.ts` (un cambio local: `RIFAS_DEV_LAN_HOSTS`, para probar desde el teléfono), `DesignFix.txt`, `PublicarProduccion.txt`, `prueba-abono.csv` y `designs/` (prototipos, ~1 MB): **sin confirmar, nunca en el historial y fuera de la rama**. No hacen falta para reproducir el producto; quien audite sin ellos se guía por los documentos que los describen (P00, B05) |

### 1.d.8 Automatizaciones, y cómo se publicó la rama sin desplegarla

| Pieza | Leído, en solo lectura | Consecuencia |
|---|---|---|
| GitHub Actions | Un flujo, `CI`, en `push` a `main` y en `pull_request` hacia `main`; sin secretos de repositorio; ambientes `Preview` y `Production` (los crea Vercel); sin webhooks; `main` sin protección de rama | Empujar la rama no dispara el CI (comprobado: 0 ejecuciones); **abrir un PR hacia `main` sí** |
| Vercel (`gestion-rifas`) | Conectado al repositorio. Su historial muestra que **empujar una rama crea un despliegue Preview** (`dpl_HiAtn4…`, de `publicar/inventario-comun-d261`, en ERROR a propósito por `check:env`, D-066); las variables no se pueden leer (403). Desde `b3398bb`, `vercel.json` lleva `git.deploymentEnabled` con `"release/*": false` y el nombre exacto de esta rama | **I-252 resuelta para `release/*`**: el push del 2026-12-09 no creó ningún despliegue. Las demás ramas siguen creando un Preview |
| Supabase | Un solo proyecto, el de producción (D-066), sin integración con Git; las migraciones remotas solo se aplican a mano (`DEPLOYMENT`) | Empujar no migra nada |
| Las condiciones del primer encargo | Repositorio **público**; datos personales en el historial (I-251); despliegue Preview inevitable (I-252) | Push detenido el 2026-12-09 por la mañana |
| La decisión del dueño, el mismo día | Mantener el repositorio público por ahora, dejar I-251 abierta y prioritaria, y publicar solo esta rama sin despliegue | Push hecho tras revisar lo nuevo (§1.d.7) y cambiar `vercel.json` |

Cómo se hizo: `git push --no-follow-tags origin refs/heads/release/rifas-2026-next:refs/heads/release/rifas-2026-next`,
sin `--tags` ni `--force`. Antes y después se comprobaron el SHA remoto (igual al local), `main` (todavía en `1c7cfc4`),
las etiquetas remotas (las mismas), la lista de despliegues de Vercel (ninguno nuevo), el alias de producción
(`dpl_J7bcAc1…`) y `/login` (200, con la CSP del Supabase alojado). **Para cada push siguiente de esta rama**, lo mismo:
una referencia explícita, y después la lista de despliegues.

### 1.d.9 Riesgos para la próxima rifa

| Riesgo | Por qué importa |
|---|---|
| 20 migraciones nuevas (`0085`–`0104`) nunca ensayadas sobre una copia de producción | Producción está en la `0084`; la `0101`–`0104` solo existen en QA; tocan pagos, boletas y permisos: piden el ensayo completo de `CLAUDE.md` §38 |
| P03, P04, V2-P-15 y B04–B05 sin aprobación final | `READY_FOR_REVIEW` o solo en QA; la revisión manual consolidada no se ejecutó |
| El portal del comprador, detenido por I-219 | Reserva y registro sin validar; requisitos legales en `BUYER_LEGAL_REVIEW.md` |
| I-024 (plan Free: sin respaldos automáticos ni PITR) e I-021 (cuentas «demo» que usan vendedores reales) | Siguen abiertos, y pesan más con más dinero real en juego |
| La candidata no pasó por el CI ni por una E2E completa con `qa:e2e` sobre su cabeza | La última regresión completa de base es de `ca6008f`, y la de navegador, de `5cbf21c` |
| Pruebas inestables (I-075, I-090, I-148, I-243, I-250); I-248 en WebKit; Safari, Firefox y teléfonos reales sin probar | Ruido y huecos en la regresión de cierre |

### 1.d.10 Por dónde empezar a leer

1. `AGENTS.md` (o `CLAUDE.md`): reglas, invariantes y modalidades (§37).
2. Esta sección, §1 y §1.a de este archivo.
3. `PHASE_STATUS.md` (su cabecera) y `KNOWN_ISSUES.md`: I-219, I-021, I-024 e I-243 a I-252.
4. `purchase-sales-v2/`: `MASTER_PLAN.md`, `PHASE_STATUS.md`, `ARCHITECTURE.md` §13 y `PRE_PRODUCTION_PROPOSALS.md`.
5. `ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`, `B05.6_GUIA_REVISION_MANUAL.md` y
   `design-system/RIFAS_DESIGN_SYSTEM_HANDOFF.md`.
6. `BUSINESS_RULES.md` y `DECISIONS.md` por identificador (`grep -n "^## D-" docs/DECISIONS.md`), `SECURITY.md` y
   `DATA_MODEL.md`.
7. `TESTING.md` §2.a (las pilas habitual y de QA) y `TEST_RESULTS.md`.

| Módulo | Ruta |
|---|---|
| Portales | `src/app/(protected)/owner`, `src/app/(protected)/seller`, `src/app/(comprador)`, `src/app/(catalogo)`, `src/app/(public)` |
| Comprador, solicitudes y catálogo | `src/features/buyers`, `src/features/buyer-requests`, `src/features/catalog` |
| Ventas, boletas, abonos y saldos | `src/features/payments`, `src/features/tickets`, `src/features/inventory`, `src/features/clients` |
| Vendedores, equipo, ganancias y cierre | `src/features/sellers`, `team`, `commissions` y `settlements` |
| Motores de P03 | `src/features/realtime`, `notifications`, `help` y `push` |
| Design System | `src/features/brand-theme` (`registry.json`, `registry-extensions.json`, `generate-css.ts`, `brand-themes.css`) y `src/components` |
| Base | `supabase/migrations` (`0001`–`0104`), `supabase/recovery`, `supabase/maintenance` |
| Pruebas y QA | `tests/unit`, `tests/db`, `tests/e2e`, `scripts/qa/`, `scripts/qa-stack.ts` |

### 1.d.11 Modelo de ramas desde este punto (D-302)

`main` es la versión estable; `release/rifas-2026-next`, la candidata de integración para la próxima rifa; cada
función o corrección va en su rama `feature/*` o `fix/*` desde la candidata y se integra en ella, ya verificada, sin
squash. Integrar la candidata en `main` necesita una autorización aparte.

**Protocolo de trabajo sobre la candidata (decisión del dueño, 2026-12-09; D-302, punto 9).** La candidata es la
referencia compartida de integración: ChatGPT la lee directamente en GitHub y audita el código por su cuenta.

| Momento | Qué se hace |
|---|---|
| Al empezar una tarea | Verificar la candidata: SHA local igual al remoto (`git ls-remote origin refs/heads/release/rifas-2026-next`) y `vercel.json` todavía con `git.deploymentEnabled` para `release/*` |
| Al desarrollar | En una rama local `feature/*` o `fix/*` desde la candidata, cuando corresponda; metodología D-291 y pruebas proporcionales al riesgo, aprovechando la evidencia previa en vez de repetir auditorías generales |
| Al integrar | En la candidata, **solo** los bloques autorizados y verificados según su alcance |
| Al publicar | Al terminar cada bloque autorizado, implementado y verificado según D-291, con la **autorización permanente** de abajo y sin pedir otra para cada push ordinario; **solo** con `git push --no-follow-tags origin refs/heads/release/rifas-2026-next:refs/heads/release/rifas-2026-next`. **Nunca** se empuja una rama `feature/*` o `fix/*`: todavía crea un Preview (I-252) |
| Al entregar | El commit exacto, los archivos cambiados, las pruebas con sus resultados y los enlaces de GitHub (el commit, la diferencia con el checkpoint anterior y los documentos), además del relevo actualizado aquí |
| Siempre | Sin datos personales reales, credenciales ni archivos privados; I-251 abierta y prioritaria; `main`, producción y el Supabase alojado no se tocan sin una autorización aparte |

Sincronizar con GitHub **no es** una aprobación funcional, ni una aprobación de producción, ni una autorización para
desplegar.

**Autorización permanente de sincronización con GitHub (del dueño, 2026-12-09; D-302, punto 11).** Es la solicitud
expresa de push que piden `CLAUDE.md` §1 y §34.2, **solo** para la candidata y solo con estas condiciones:

| Paso | Condición |
|---|---|
| Cuándo | Al terminar cada bloque de trabajo **autorizado, implementado y verificado** según D-291; un push ordinario que cumple todo lo de esta tabla no pide otra autorización |
| Antes del push | (1) El SHA remoto de la candidata es ancestro del local: sin divergencia; (2) lo que sale (`git diff <remoto>..HEAD` y sus mensajes de commit) no lleva datos personales reales, secretos ni archivos privados, incluidas las imágenes nuevas; (3) `vercel.json` sigue con `git.deploymentEnabled` para `release/*` y el nombre de la candidata; (4) una marca de tiempo para la lista de despliegues |
| El push | Solo `release/rifas-2026-next`, con la referencia explícita y `--no-follow-tags`; nunca `--force`, `--tags` ni otra rama |
| Después del push | SHA remoto igual al local; `main` todavía en el mismo commit; etiquetas remotas iguales; **ningún despliegue** en Vercel desde la marca; producción en el mismo despliegue |
| En el informe final | El commit publicado (SHA completo) y los enlaces de GitHub: el commit, la diferencia con el checkpoint anterior y los documentos que cambiaron |

**No incluye:** implementar funciones no autorizadas; publicar otras ramas; `--force` o reescribir el historial; merge
o push a `main`; despliegues; migraciones o cambios en bases remotas; cambios de configuración de GitHub, Vercel o
Supabase; ni el saneamiento del historial de I-251. **Ante cualquier anomalía, divergencia o riesgo de exposición, la
publicación se detiene y se informa al dueño.**

---

## 2. Arranque en 4 comandos

```bash
npm install
```

```bash
npx supabase start
```

```bash
npm run db:reset && npm run seed:local
```

```bash
npm run dev:local
```

Requisitos: Node ≥ 20.19, Docker Desktop, y un `.env.local` (ver §3).

**Desde D-291**, la comprobación de una sesión depende de su modalidad (`CLAUDE.md` §37): `npm run verify:fast` y
`npm run qa:affected` para FAST y STANDARD; la batería completa (`qa:start`, `qa:reset`, `test:db`, `verify`) al
empezar una tarea CRITICAL; y las pruebas de navegador, siempre con `npm run qa:e2e` (`TESTING.md` §2.b). Los
cuatro comandos de arriba siguen siendo el arranque de un equipo nuevo, **contra la pila de QA**: la habitual no se
reinicia (D-271).

⚠️ **`npm run dev` apunta a donde diga `.env.local`, que hoy es el proyecto REAL** (I-013). Para
desarrollar y para las pruebas end-to-end usa **`npm run dev:local`** (D-047): inyecta las
credenciales de la instancia local y no toca producción.

---

## 3. Variables de entorno

`.env.local` **no está versionado**. Copiar de `.env.example` y completar.

| Variable | Obligatoria | Para qué |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | URL del proyecto |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sí | Clave pública (sujeta a RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Sí | **Secreta.** Solo servidor y scripts; omite RLS |
| `SEED_DEFAULT_PASSWORD` | Sí (para el seed) | Contraseña de las cuentas de desarrollo |
| `SUPABASE_DB_URL` | Solo para migraciones al remoto | **Session pooler**, no conexión directa (I-005) |
| `NEXT_PUBLIC_SITE_URL` | Sí | Enlaces de recuperación de contraseña |
| `TZ` | Sí (`UTC`) | La conversión a `America/Bogota` es explícita (D-022) |
| `RIFAS_BRAND_ENGINE`, `RIFAS_BRAND_THEME` | No | Brand Theme Engine (D-294): sin definir, el aspecto de siempre (producción); `on` + `03C`/`02A`/`02B`/`03A` fija una identidad; `lab` añade el selector de prueba y la galería de efectos (`/laboratorio/efectos`, D-295), nunca en producción. Ver `ux-evolution/B04.1_BRAND_THEME_ENGINE.md` §6 |

⚠️ **Trampa ya sufrida (I-010):** no generes valores de `.env` con redirecciones de shell en Windows.
Un `\r` invisible dentro del valor rompe el login de forma desconcertante (funciona por API, falla en
el navegador). Verificación rápida:

```bash
node -e "const b=require('fs').readFileSync('.env.local');console.log('CR:',[...b].filter(x=>x===13).length)"
```

Debe imprimir `CR: 0`.

✅ **Las 21 migraciones están aplicadas también en el proyecto real** y verificadas el 2026-08-09
(`npm run verify:remote`, 13/13, más sonda específica de `0021` con rollback y 0 residuos).

Al aplicar migraciones al proyecto real, primero exige autorización explícita y genera el respaldo
de §3.b. Después, la promoción de base de datos tiene **tres** pasos, no dos:

```bash
npx supabase db push --dry-run --db-url "$SUPABASE_DB_URL"
```

```bash
npx supabase db push --yes --db-url "$SUPABASE_DB_URL"
```

```bash
npm run verify:remote
```

⚠️ **El tercero no es opcional.** Comprueba las invariantes de catálogo contra el proyecto real, y es
lo único que detecta que local y remoto han dejado de ser equivalentes. Ha hecho falta **dos veces**:
`authenticated` conservaba `DELETE` en el remoto (D-038) y `anon` podía ejecutar todas las funciones
(I-020). En ambos casos las pruebas locales pasaban.

---

## 3.b Copias de seguridad — el proyecto real está en plan Free (I-024)

**Sin scheduled backups, sin Point-in-Time Recovery, sin restore-to-new-project.** Confirmado en el
dashboard (Database → Backups) en la Fase 8. La única red de seguridad es un respaldo lógico manual:

```bash
npx supabase db dump -f "<fuera-del-repo>/roles.sql" --role-only --db-url "$SUPABASE_DB_URL"
npx supabase db dump -f "<fuera-del-repo>/schema.sql" --db-url "$SUPABASE_DB_URL"
npx supabase db dump -f "<fuera-del-repo>/data.sql" --schema public --data-only --db-url "$SUPABASE_DB_URL"
```

⚠️ El `--schema public` de la **tercera** línea es obligatorio (sin él, el volcado trae `auth.users`
completo — contraseñas cifradas y tokens). La **segunda** va **sin** restringir esquema a propósito
(restringirla rompe la extensión `pg_trgm`). Procedimiento completo, sus dos advertencias reales y
cómo restaurar (**solo en local**, nunca en el remoto sin mostrar el procedimiento exacto y recibir
autorización explícita) en `docs/RUNBOOK.md` §5.

**Desde el 2026-10-04 (D-250) el respaldo es una orden** —`npx tsx scripts/take-backup.ts <carpeta-nueva-fuera-del-repo> --production --project-ref <REF>`—, que hace las tres de arriba, las comprueba y deja un manifiesto con la huella de cada archivo; `restore-backup.ts` lo lee. Qué cubre y qué no: `RUNBOOK` §5.0.

**Generar un respaldo antes de cualquier migración o acción destructiva sobre el proyecto real.**
Antes de operar con dinero o clientes reales: actualizar a Pro o automatizar este procedimiento desde
fuera de Supabase (`docs/RUNBOOK.md` §5.3).

---

## 4. Cuentas de desarrollo

Creadas por `npm run seed` (remoto) o `npm run seed:local`. Contraseña: `SEED_DEFAULT_PASSWORD`
(en local es `DesarrolloLocal2026`).

| Correo | Rol | Organización |
|---|---|---|
| `owner@demo.test` | owner | Rifas Demo |
| `admin@demo.test` | admin | Rifas Demo |
| `vendedor1@demo.test` | seller | Rifas Demo |
| `vendedor2@demo.test` | seller | Rifas Demo |
| `owner@control.test` | owner | Rifas Control |
| `vendedor@control.test` | seller | Rifas Control |

«Rifas Control» existe **solo para probar aislamiento**: su rifa reutiliza a propósito las mismas
combinaciones de números que la de «Rifas Demo».

---

## 5. Qué documento leer y cuándo

Qué se lee lo decide la modalidad de la tarea (`CLAUDE.md` §37.3, D-291). Los documentos acumulativos se
consultan por sus secciones actuales y por los identificadores relacionados (`grep -n "^## D-" docs/DECISIONS.md`
es el índice de las decisiones); no hace falta releer cada snapshot histórico en una tarea sin relación.

**El historial vive aparte (D-291), sin un cambio:** los relevos anteriores en
[`history/HANDOFF_RELEVOS.md`](history/HANDOFF_RELEVOS.md); el registro de actualizaciones, las Fases 0–9 y el
mantenimiento posterior en [`history/PHASE_STATUS_REGISTRO.md`](history/PHASE_STATUS_REGISTRO.md); las ejecuciones
de pruebas hasta el 2026-12-02 en
[`history/TEST_RESULTS_2026-08_a_2026-12-02.md`](history/TEST_RESULTS_2026-08_a_2026-12-02.md). La especificación
original de `CLAUDE.md` §4–§25, en [`ORIGINAL_SPEC.md`](ORIGINAL_SPEC.md).

**Purchase & Sales Experience V2 (D-270):** quien trabaje una fase P00–P04 lee además
[`purchase-sales-v2/MASTER_PLAN.md`](purchase-sales-v2/MASTER_PLAN.md) y, en esa carpeta, `PHASE_STATUS.md` y
`HANDOFF.md`. Esa carpeta tiene el plan, las propuestas y lo pendiente; las reglas y decisiones aceptadas siguen
en sus documentos de siempre.

### 5.1 Núcleo común

| Orden | Documento | Responsabilidad única |
|---|---|---|
| 1 | `AGENTS.md` **o** `CLAUDE.md` | Instrucciones del agente que trabaja |
| 2 | Este archivo | Relevo y contexto operativo actual |
| 3 | `PHASE_STATUS.md` | Estado del producto y de las fases |
| 4 | `MASTER_SPEC.md` | Alcance funcional consolidado |
| 5 | `ARCHITECTURE.md` | Diseño técnico y patrones vigentes |
| 6 | `BUSINESS_RULES.md` | Reglas normativas `BR-*` |
| 7 | `DECISIONS.md` | Decisiones `D-*`; lee las entradas relacionadas y sus notas de vigencia |

### 5.2 Según el cambio

| Vas a... | Lee además |
|---|---|
| Tocar esquema, consulta, índice o migración | `DATA_MODEL.md`, migraciones y `database.types.ts` |
| Escribir auth, RLS, permisos, RPC, Server Action o Route Handler | `SECURITY.md` y pruebas de aislamiento |
| Crear o modificar UI responsive | `ARCHITECTURE.md` §8 y `UX_COPY_GUIDELINES.md` §1–§14 y Anexo A |
| Escribir o cambiar cualquier texto visible | `UX_COPY_GUIDELINES.md` (§1–§14, Anexo A y la regla del módulo) y `src/lib/constants.ts` |
| Escribir pruebas | `TESTING.md` (§2.b: qué corre según la modalidad); `TEST_RESULTS.md` y su historial si buscas una regresión o trampa conocida |
| Añadir una prueba que depende de algo que no se importa | `scripts/qa/test-map.ts`, para que `qa:affected` la elija |
| Aplicar una migración | `CLAUDE.md` §38: QA, base habitual y producción tienen pasos distintos |
| Ejecutar una fase formal | `IMPLEMENTATION_PLAN.md`, solo la sección autorizada |
| Desplegar o tocar producción | `DEPLOYMENT.md`, `OPERATIONS.md`, `RUNBOOK.md` y `KNOWN_ISSUES.md` |
| Operar el negocio | `OPERATIONS.md` |
| Diagnosticar un incidente | `KNOWN_ISSUES.md`, `RUNBOOK.md` y, si aplica, el snapshot de `AUDIT_REPORT.md` |

### 5.3 Propiedad de la información

| Hecho | Documento propietario |
|---|---|
| Estado operativo y próximo relevo | `HANDOFF.md` |
| Estado de fase/producto | `PHASE_STATUS.md` |
| Problema, riesgo o deuda | `KNOWN_ISSUES.md` |
| Evidencia de pruebas | `TEST_RESULTS.md` |
| Procedimiento de producción | `DEPLOYMENT.md` / `RUNBOOK.md` |
| Razón estable | `DECISIONS.md` |
| Regla funcional | `BUSINESS_RULES.md` |
| Patrón técnico | `ARCHITECTURE.md` |

El código cita las decisiones (`D-0xx`) y reglas (`BR-xxx`) que aplica: si un comentario dice
`(D-039)`, busca solo esa entrada, no el documento entero.

---

## 6. Esquema, en una pantalla

Evita leer `DATA_MODEL.md` (~5k tokens) solo para recordar nombres.

```
organizations ─┬─ memberships (profile_id, organization_id, role, is_active,
               │                parent_seller_id → equipos, 0022;
               │                commission_model, fixed_commission_amount → 0031;
               │                public_slug, public_catalog_enabled,
               │                public_whatsapp_number, public_raffle_id → 0043;
               │                whatsapp_group_url, whatsapp_use_custom_message,
               │                whatsapp_custom_message → 0050;
               │                weekly_results_use_custom_message,
               │                weekly_results_custom_message → 0056)
               ├─ notifications (recipient_profile_id, kind, data, read_at; 0023)
               ├─ commission_tiers    (min_tickets, rate; 0024)
               ├─ seller_commissions  (raffle_id, seller_id, tickets_paid, rate, earned,
               │                       team_tickets_paid, team_earned → 0031)
               └─ commission_ledger   (movement, amount, tickets_paid, rate,
                                       team_movement, from_seller_id → 0031; solo anexado)
               ├─ seller_payment_accounts  (seller_id, kind, holder_name, phone |
               │                            bank_name/account_type/account_number |
               │                            identifier -> breb y other, 0073/0074, SOLO LOCAL,
               │                            sort_order 1..5 unico, archived_at; 0051)
               ├─ seller_payment_reminders (seller_id, weekday 1..7 ISO, time_of_day,
               │                            status, custom_message, next_run_at; 0051)
               ├─ raffles     (short_code, name, ticket_price, status, allow_seller_ticket_creation,
               │               prize_mode legacy|configurable -> 0058)
               │    └─ raffle_prizes (position, status, current_version_id -> 0058)
               │         └─ raffle_prize_versions (version_number, status, title, category,
               │              reward_mode fixed|winner_choice -> 0059, number_field, digits,
               │              conditions, published_at/by; INMUTABLES)
               │              ├─ raffle_prize_schedule_rules (start/end_date, weekdays[], lottery_mode,
               │              │    lottery_code)
               │              └─ raffle_prize_reward_options (position 1..6, description, amount;
               │                   al menos un componente -> 0059)
               ├─ clients     (seller_id, name, phone, archived_at)
               ├─ tickets     (raffle_id, seller_id, client_id, internal_code,
               │               daily_number, weekly_number, sale_price, base_price,
               │               paid_amount, inventory_status, payment_status,
               │               clearance_receipt_delivered_at,
               │               clearance_receipt_assumed_delivered -> 0049)
               ├─ payments    (seller_id, client_id, total_amount, payment_date, voided_at)
               └─ audit_logs  (actor_profile_id, action, entity_type, entity_id, old/new_values)

lottery_draw_schedules (nacional: lottery_code, draw_number, reference_date,
                        original/official_scheduled_at, schedule_status)
  └─ lottery_results (winning_number texto 4 dígitos, series, validation_status)
       └─ lottery_ticket_matches (org, rifa, vendedor, fotografía inmutable)
            └─ lottery_ticket_match_prizes (premio y VERSIÓN aplicada; solo rifas
                 configurables; inmutable; lee quien lee la fotografía -> 0061, D-203)

declared_prize_awards (premio que RECONOCE el negocio sobre una coincidencia que el motor
                 no puede premiar: solo sorteos del sistema de siempre; sin version, con
                 titulo declarado, respaldo y actor tecnico; inmutable salvo anulacion,
                 y UNO SOLO vigente por coincidencia y premio: el indice unico es
                 parcial, asi que anular y volver a registrar si se puede
                 -> 0067 y 0068, D-208, BR-J19. SOLO EN LOCAL)

settlement_transfers · settlement_prize_payments · settlement_closings (cierre de cuentas:
                 entregas y devoluciones, quien pago un premio y la foto de una cuenta
                 saldada; RLS forzada SIN politicas, solo por 14 RPC; inmutables salvo la
                 anulacion. La CUENTA no se guarda: la calcula settlement_account_rows
                 desde seller_commissions -> 0080, D-241. SOLO EN LOCAL)

lottery_sync_runs (proceso interno; sin SELECT para authenticated)

payments 1─N payment_allocations N─1 tickets   (amount; SUM = payments.total_amount)
profiles 1─1 auth.users
```

**Enums:** `app_role` owner|admin|seller · `raffle_status` draft|active|closed|cancelled ·
`ticket_inventory_status` draft|pending_approval|available|assigned|cancelled ·
`ticket_payment_status` unpaid|partial|paid · `payment_method` cash|transfer|other ·
`lottery_code` cundinamarca|cruz_roja|meta|bogota|medellin|boyaca (`0036`)

**Invariantes que la BD ya garantiza — no las reimplementes en la aplicación:**
- Combinación `(org, rifa, daily, weekly)` única, incluso entre vendedores y con boletas anuladas.
- Números como texto, 1–4 dígitos, ceros iniciales conservados. El número mayor de lotería son
  **cuatro** dígitos y se compara igual: `0046` ≠ `46` (BR-L06).
- Dinero en `bigint`; `paid_amount` derivado por trigger; `payment_status` columna generada.
- Sobrepago imposible; pago y asignaciones cuadran exactamente; todo o nada. El límite es
  **siempre** `sale_price`, que puede venir rebajado (BR-P09): una boleta vendida en $100.000 queda
  **Pagada** con $100.000, y el peso 100.001 se rechaza.
- `sale_price <= base_price`: se puede rebajar, nunca recargar.
- Ningún `DELETE` en ninguna tabla (ni política ni privilegio). La **única** excepción controlada es
  `bulk_delete_tickets` (`0020`), que borra boletas cargadas por error desde dentro de una función
  `SECURITY DEFINER`; nadie gana el privilegio (D-084).
- Aislamiento por organización y por vendedor vía RLS forzada.
- Una organización nunca se queda sin Owner activo (`0016`, aplicada en local y en producción).

**Funciones a usar en vez de DML directo:**
`assign_ticket` · `create_payment` · `void_payment` · `update_payment_allocation` · `update_ticket_sale_price` · `reassign_ticket_client` · `release_ticket_client` · `set_ticket_clearance_delivery` · `set_seller_whatsapp_settings` · `set_seller_weekly_results_message` · `create_seller_payment_account` · `update_seller_payment_account` · `archive_seller_payment_account` · `restore_seller_payment_account` · `reorder_seller_payment_accounts` · `create_payment_reminder` · `update_payment_reminder` · `set_payment_reminder_status` · `match_lottery_result` (solo `service_role`) · `bulk_create_tickets` · `approve_tickets` ·
`cancel_ticket` · `bulk_assign_tickets` · `bulk_cancel_tickets` · `bulk_change_ticket_seller` ·
`bulk_delete_tickets`. Todas validan permisos internamente y auditan. Son `SECURITY DEFINER`: existen
precisamente para hacer cosas que la RLS del usuario prohíbe.

**El acceso activo del vendedor (`0102`, P04, D-293; solo en QA):** una función nueva que escriba sobre las boletas
o los abonos de un vendedor llama a `require_seller_access(org, 'acción')` justo después de comprobar de quién es la
fila (BR-A04, I-239). No escribas otra comprobación del acceso: esa ya admite al Dueño en el paso 1 del traspaso
(`acting_seller_role`, 0101) y da el mensaje de siempre.

**Importación con cliente (`0021`, local y producción):** `match_ticket_import_clients` acota la
vista previa a una cartera e `import_tickets_with_clients` crea/reutiliza clientes y llama a
`assign_ticket_row` en una sola transacción (D-087).

⚠️ **`assign_ticket` y `cancel_ticket` ya no llevan las reglas dentro**: delegan en
`assign_ticket_row` y `cancel_ticket_row`, que comparten con las masivas. Si cambias una regla,
cámbiala ahí (D-083).

**Cobro del vendedor (`0051`, D-185, solo en LOCAL):** las ocho RPC de arriba son la **única** forma
de escribir en `seller_payment_accounts` y `seller_payment_reminders` — esas dos tablas conceden
**solo `SELECT`** a `authenticated` y tienen **una sola política**, también de `SELECT`. Ninguna RPC
recibe identificador de vendedor. El tope de cinco cuentas es estructural (`sort_order` 1..5 único,
`DEFERRABLE`); el de catorce recordatorios, un trigger con cerrojo de aviso. **No las veas como
configuración del catálogo: aquí el personal y el vendedor padre NO ven nada.**

**Bre-B y «Otros» (`0073` y `0074`, D-209, solo en LOCAL):** la llave o el identificador van en
`identifier` y los decide `payment_account_identifier_trim`/`_problem`, que usan los CHECK y las RPC —solo
las ejecuta `service_role`—. `create_…` y `update_…` reciben **`p_identifier`**, opcional y al final;
**omítelo** en Nequi, Daviplata y banco. El índice de duplicados tiene una rama por forma: **no lo vuelvas a
comparar por dígitos en las formas nuevas** —«@maria123» y «@pedro123» chocarían—.

**Catálogo público (`0043`, D-159):** `public_catalog_seller` y `public_catalog_tickets`, solo para
`service_role` y llamadas desde el servidor; `public_catalog_membership` no la ejecuta nadie. `anon` no
gana ningún privilegio y `tickets_select` no se amplía.

**Premios configurables (`0058`, D-199, solo en LOCAL):** `create_raffle_prize` ·
`publish_raffle_prize_version` · `archive_raffle_prize` · `restore_raffle_prize` ·
`reorder_raffle_prizes` · `raffle_prize_history`. Son la **única** forma de escribir en las tres
tablas, que solo conceden `SELECT`. Autorizan por **capacidad** (`has_org_capability`), no por rol, y
no reciben organización ni actor. **Las rifas que ya existían siguen en modo `legacy`**: solo nace
`configurable` una rifa **nueva** creada con la capacidad (D-202), y ninguna sesión cambia el modo de
una existente.

> **Desde la `0061` (D-203, solo en LOCAL)** `match_lottery_result` tiene **dos ramas**: la de siempre
> para las rifas `legacy` y los **premios configurables** —versión del corte, cuatro cifras mandan
> sobre tres **por cliente**— para las `configurable`, que escribe fotografías **y**
> `lottery_ticket_match_prizes` en la misma sentencia. **Desde la `0062`** (D-203, Decisión 9) el corte
> es `least(original, oficial)` y lo calcula **solo** `raffle_prize_draw_cutoff`, que usan también la
> defensa de los enlaces y la validación de publicaciones. **Las rifas que ya existían siguen en
> `legacy`**. **Desde la `0063`** (D-204) existe su transición —`transition_raffle_prize_mode`, solo
> para la service role, entera o nada y con vista previa—, que **no se ha ejecutado sobre ninguna rifa
> real**: eso es la Entrega 5 (`RUNBOOK` §8).

**Cierre de cuentas (`0080`, D-241, solo en LOCAL):** las tres tablas **no se leen ni se escriben** desde una
sesión: todo pasa por las 14 RPC de `scripts/settlement-function-grants.ts`, que deciden quién recibe con la estructura
de equipos de **hoy**. La cuenta y su estado los calcula **solo** `settlement_account_rows`; no escribas otro cálculo
en TypeScript. Una escritura manda el saldo que la persona tenía a la vista y un identificador de solicitud: si el saldo
cambió, responde `balance_changed` sin guardar nada.

**Vistas de solo lectura:** `v_ticket_balances` · `v_client_balances` · `v_seller_summary` ·
`v_raffle_summary` · `v_payment_history`.

**Funciones de reporte** (`0013`, solo lectura): `report_payment_totals` y
`report_payments_by_day`. Al revés que las anteriores son **`SECURITY INVOKER`**, para heredar la
RLS de quien consulta (D-057). Úsalas para cualquier agregado de pagos que necesite parámetros.

---

## 6.b REUSE → EXTEND → CREATE: qué reutilizar antes de escribir nada nuevo

```
components/data/    DataTable · DataTablePagination · EmptyState
                    UrlSelectFilters (D-263): desplegables de filtro que viven en la URL,
                    con «Limpiar»; lo usan «Mis boletas» del comprador y «Carritos».
                    `allPosition: 'last'` pone «Todos» al final (D-265)
                    StatusBadge: badges de boleta, rifa y AccountStatusBadge, que es
                    el estado de una PERSONA (pendiente/activa/inactivo, BR-E14);
                    SettlementStatusBadge, el de una CUENTA del cierre (D-241)
                    PageHeader (backHref = flecha de volver, D-089; compactAction = CTA
                    de la cabecera contextual, D-150) · BackButton · MetricCard
                    RowLink (prefetch={false}, D-104) y, DENTRO de el, RowLinkPending
                    (D-244): el aviso de «se esta abriendo» con useLinkStatus.
                    RowLinkPendingLabel para un enlace con forma de boton (los dos
                    textos comparten celda: no mueve la tabla); RowLinkPendingChevron
                    para una tarjeta (la flecha gira; el enlace cambia de fondo con
                    has-[[data-link-pending=true]]). Traen su role="status": no
                    copies el useLinkStatus en otra lista, usa estas
lib/supabase/timing.ts  timedFetch: el fetch de los clientes de Supabase DEL SERVIDOR
                    (server.ts y proxy.ts). Escribe una línea solo si una llamada es
                    de 1 s o más, 5xx o sin respuesta —ningún 4xx—, sin host, consulta,
                    cabeceras ni cuerpo (D-251). Un
                    cliente de servidor nuevo lo recibe en global.fetch
components/form/HydratedSubmitButton.tsx  el botón de ENVIAR de un formulario que
                    llega en el HTML del servidor: desactivado hasta hidratar, con
                    «Preparando el formulario…», y FormNoScriptNotice, el aviso sin
                    JavaScript (D-247, D-249). Todo formulario de PÁGINA nuevo lo usa,
                    con method="post": sin eso, un envío antes de hidratar lleva sus
                    campos a la URL (I-204). Los de diálogo no lo necesitan
components/layout/FocusReveal.tsx  (D-301, I-246) montado UNA vez en el layout raíz:
                    lo enfocado con el TECLADO dentro de algo que se desplaza se
                    trae entero con su indicador (de lado y de arriba abajo; otra
                    vez cuando el indicador termina de crecer). La cuenta, pura, en
                    lib/focus-reveal.ts. Una pieza nueva NO añade scrollIntoView;
                    solo un control pegado al borde de una fila sin relleno lleva
                    su foco por dentro (.ui-focus-inset / -outline-offset)
lib/navigation-history.ts  detecta si hay historial real en esta pestaña, para
                    BackButton. Contador de modulo, no sessionStorage (D-089)
lib/navigation-start.ts  el aviso de que el router EMPIEZA a navegar (D-245): lo
                    alimenta onRouterTransitionStart de src/instrumentation-client.ts,
                    sincrono y antes de pedir el destino. leavesPage dice si sale de la
                    pantalla. Si algo tiene que actuar ANTES de que llegue la pantalla
                    nueva, se suscribe aqui: usePathname y el desmontaje llegan tarde.
                    instrumentation-client corre en TODAS las paginas: no le añadas nada.
                    searchParamsToBuildOn (D-252): los parámetros sobre los que se arma
                    un orden, un filtro o una página AL PULSAR. Nunca
                    new URLSearchParams(searchParams.toString()): con una búsqueda en
                    camino, eso la pisa (I-200). Un enlace que se pinta, como la
                    paginación del catálogo, lo hace con onNavigate (CatalogPageLink)
components/layout/  AppShell · CompactHeader (cabecera contextual, D-150): el cruce
                    lo decide IntersectionObserver; el CTA se marca con
                    CompactActionSlot y se mueve con un portal. NavLinks (lateral,
                    escritorio) · BottomNav (barra
                    inferior del telefono, D-106) · UserMenu. UNA sola lista de rutas
                    por portal: los navItems del layout, con `primary` en las cuatro
                    que bajan. Antes de anadir un menu, mira si te basta esa marca.
                    nav-active.ts dice que entrada se enciende, y lo comparten las dos
                    barras. El hueco de la barra inferior lo reserva AppShell con
                    --bottom-nav-space (globals.css): NO pongas margenes abajo
                    pantalla por pantalla
components/ui/form.tsx  FormItem: `grid content-start gap-2` (D-210, §8.2.c). No crees otra
                    envoltura de campo. Los interruptores le pasan `flex` y `cn` gana.
components/form/    MoneyInput · TicketNumberInput · PhoneInput · PasswordInput
                    PasswordInput es el UNICO campo de contraseña (D-255, D-256):
                    el ojo, el cursor devuelto a su sitio, corrector apagado y el
                    ojo de Edge quitado. Va dentro de FormControl como un Input.
                    Con dos en una pantalla, `subject` nombra cada ojo. Su nombre
                    va en sr-only: un aria-label con «Contraseña» rompe loginAs
                    PhoneInput es el UNICO campo de telefono (D-184): lo usan
                    ClientFormFields, UserDialog y CatalogSettingsDialog, o sea
                    las ocho pantallas donde se escribe uno. Las reglas viven en
                    lib/phone.ts, que es PURO: formatPhone, applyPhoneEdit y
                    phoneDeletionRange, mas los dos textos de ejemplo. NO valida
                    (eso es PHONE_REGEX y el CHECK), NO normaliza para buscar
                    (searchNeedle) y NO canoniza para WhatsApp
                    (normalizeWhatsappNumber): la mascara no toca los digitos,
                    asi que las tres siguen recibiendo lo mismo.
                    MOSTRAR NO ES GUARDAR: formatear ocurre al pintar y no
                    dispara onChange, asi que abrir el formulario de un cliente
                    guardado como «+57 (300) 123-4567» NO lo reescribe. Si tocas
                    esto, las dos pruebas que lo defienden estan en
                    telefono-mascara.spec.ts y leen la fila DESPUES de guardar.
                    Y NO agrupes desde el cuarto digito: PHONE_REGEX cuenta
                    caracteres, no digitos (I-108), y un separador de mas
                    aceptaria telefonos de seis cifras
components/feedback/ ConfirmDialog · PageSkeleton · TableSkeleton · ReportSkeleton · RetryButton
                    ConfirmDialog: sus dos botones YA traen el suelo tactil de 44 px
                    en el telefono (36 desde sm). Lo pone el primitivo
                    AlertDialogAction/Cancel, no la pantalla: NO les pases size
                    (D-177). La familia Dialog es OTRA cosa: ahi el pie es un
                    div y los botones los pasa cada pantalla, asi que a ESOS si
                    hay que ponerles size="touch" a mano (D-178). La «X» de la
                    esquina ya la traen dialog.tsx y sheet.tsx, y dice «Cerrar»
                    RetryButton: el «Reintentar» de un error.tsx (D-196). Llama a
                    retry(), NO a reset(), que repinta sin volver a pedir nada, y
                    dice «Reintentando…» mientras tanto. Si creas un error.tsx,
                    usalo. OfflineRetry es otra cosa: recarga y funciona sin JS
features/tickets/import/  importador de archivos CSV/JSON: UN componente para los tres
                    roles, parametrizado por contexto (D-081/D-087). Antes de escribir otro
                    lector o resolver clientes, míralo: columnas/csv/json/clients/rows/review
features/tickets/components/EditSalePriceDialog  corregir el precio de una boleta
                    asignada (D-137). Un dialogo, dos portales. TicketSalePrice pinta el
                    valor y el icono. La RPC es `update_ticket_sale_price`; el recálculo
                    no se reimplementa
features/tickets/components/ReassignTicketClientDialog  corregir el CLIENTE de una
                    boleta vendida (D-168). Un dialogo, dos portales. La RPC es
                    `reassign_ticket_client` y decide sola: no repliques sus reglas.
                    Quien decide si se ofrece es features/tickets/reassign-client.ts, puro
features/tickets/components/ReleaseTicketDialog  LIBERAR una boleta vendida que nadie
                    ha abonado (D-169): vuelve a `available` con sus mismos numeros. Un
                    dialogo, dos portales, montado sobre ConfirmDialog —que gano un
                    `pendingLabel` opcional— y NO destructivo. La RPC es
                    `release_ticket_client`. Liberar NO es anular ni eliminar: mira el
                    glosario antes de escribir un texto
features/tickets/components/TicketClientActions  lo que LLENA la ranura `action` de
                    ClientLinkCard en los dos portales (D-169): los dos botones, o el
                    aviso. Si anades una tercera accion sobre el cliente de una boleta,
                    va aqui, no en las page.tsx. La UNICA explicacion que se pinta la
                    elige features/tickets/release-ticket.ts (`ticketClientNotice`), que
                    reutiliza reassignBlockedReason: una frase por CAUSA, no por accion
features/clients/components/ClientOptionsPicker  buscar y elegir UN cliente: campo,
                    estado de error con reintento, estado vacio y OptionList (D-168).
                    Lo usan AssignTicketsForm y el dialogo de cambiar cliente. El
                    `RemoteSearch` lo monta quien llama, porque la consulta cambia:
                    la venta busca en toda la cartera visible; la correccion, solo en
                    la del vendedor de esa boleta. Antes de escribir otro «buscador de
                    clientes en un dialogo», mira este
features/tickets/clearance-receipt.ts  el PAZ Y SALVO de una boleta (D-170): que estado
                    tiene, si se puede cambiar, y TODOS sus textos juntos. Es puro.
                    Lo pintan tres componentes y ninguno decide nada por su
                    cuenta: ClearanceReceiptField (el interruptor, solo el
                    vendedor y solo sobre una boleta vendida),
                    ClearanceReceiptReadOnly (el personal, y una boleta anulada)
                    y ClearanceReceiptIndicator (las dos listas). El Field
                    NECESITA un `key` con el valor del servidor: el dato cambia
                    tambien sin tocarlo. La RPC es `set_ticket_clearance_delivery`
                    y NO consulta dinero: si escribes un paid_amount aqui, para
features/tickets/financials.ts  ticketFinancials(): abonado, falta y porcentaje de UNA
                    boleta (D-130). Es la fuente de las CUATRO pantallas que enseñan
                    dinero de una boleta. Reutiliza calculateCollectionSummary. Si vas
                    a restar sale_price - paid_amount en algun sitio, para: ya esta hecho
components/data/PaymentProgressBar  la barra lineal de 4 px, hermana de ProgressRing
                    (que es para donde hay alto). Publica role="progressbar" y va
                    SIEMPRE con su porcentaje escrito y su insignia (D-130)
features/tickets/admin-queries.ts  la lectura del PERSONAL (D-198): listAdminTickets,
                    listAdminTicketIds, listAdminTicketsByIds, getAdminTicketDetail,
                    listAdminTicketEligibility y readAdminTicketInventory (cache por
                    peticion). Sus tipos NO declaran cliente, precio, abonado ni saldo:
                    no selecciones un campo para esconderlo en JSX. Panel, vendedores,
                    rifas y reportes del personal cuentan con readAdminTicketInventory;
                    no les vuelvas a dar una vista de dinero
features/tickets/components/TicketsList  la lista LARGA de boletas: UNA consulta, DOS
                    presentaciones (D-107). Escritorio -> TicketsTable; telefono ->
                    TicketCardList. Lo elige Tailwind, no JavaScript, y las dos reciben
                    el mismo TicketListItem[]. TicketsTable ya no se llama desde ninguna
                    pantalla. La densidad es su razon de ser: no la engordes. Desde
                    D-198 recibe `audience`: con 'staff' toma AdminTicketListItem[] y
                    las dos presentaciones pintan la variante sin cartera (lo mismo
                    TicketFilters: busqueda solo por numero y pago en dos estados)
features/clients/components/ClientsList  la lista de clientes: UNA consulta, DOS
                    presentaciones (D-136). Escritorio -> ClientsTable; telefono ->
                    ClientCardList. Lo elige Tailwind, no JavaScript. ClientsTable ya
                    no se llama desde ninguna pantalla. Cada cliente es una tarjeta
                    suelta, no una fila de una lista continua: no las fusiones con
                    TicketCardList
features/payments/components/PaymentForm  el formulario de abono. En el telefono las
                    boletas son PaymentAllocationCards; en escritorio, la tabla.
                    Lo elige Tailwind (D-138). El cliente vive en PaymentClientBanner,
                    no en el titulo. Los botones van al fondo con flex/min-h, no
                    `fixed`: un bloque fijo tapaba Fecha en pantallas bajas
features/tickets/components/ClientTicketsList  la OTRA lista de boletas, la de la ficha
                    de un cliente (D-130). Mismo dato y mismas piezas pequeñas, otra
                    disposicion: alli se miran tres boletas, no trescientas. No las
                    fusiones
features/tickets/components/TicketFilters  el buscador SIEMPRE visible y, en el
                    telefono, los desplegables detras de «Filtros (n)» en una hoja
                    inferior (ui/sheet.tsx). Se escriben UNA vez y se pintan en los
                    dos sitios con idPrefix distinto (D-107)
features/tickets/selection/  selección múltiple y acciones masivas (D-082..D-085):
                    contexto + almacén fuera de React + elegibilidad + diálogos
features/inventory/  el INVENTARIO COMUN (D-257): boletas sin vendedor, el generador
                    por rangos, los lotes y los apartados. La base decide TODO
                    —disponibilidad, hora, cupo, quien puede—: rules.ts es su espejo
                    para PINTAR (el orden y el ancho de las combinaciones, la muestra)
                    y copy.ts tiene TODOS los textos. Vender desde un apartado es
                    AssignTicketsForm con holdId: no escribas otra venta. use-now es
                    el UNICO reloj de las cuentas atras, ajustado a server_now. Un
                    carrito publico futuro usa ticket_holds: no inventes otra
                    disponibilidad (BR-I30)
components/data/RecordLinkCard  la fila que lleva a un registro desde un detalle.
                    Sin `href` se pinta QUIETA, sin flecha ni enlace: una boleta del
                    inventario comun no tiene vendedor al que ir (D-257)
features/catalog/components/CatalogRefreshOnFocus  vuelve a pedir la pantalla al
                    volver a la pestaña. Con `intervalMs`, cada tanto mientras se ve;
                    con `refreshAt`, en horas conocidas (un vencimiento). Solo es
                    vista: la base valida en cada operacion (D-257)
components/form/    SelectionCheckbox (20 px a la vista, 44 px de diana)
lib/use-media-query.ts  consulta de medios sin romper la hidratación. Solo para
                    COMPORTAMIENTO; lo que se ve lo decide Tailwind
features/team/      equipos de vendedores (D-091): queries.ts, actions.ts y las
                    tarjetas de «Mi equipo». El ALTA no vive aqui: es la misma de
                    features/users/invite.ts, compartida con el portal administrativo.
                    Las ventas del equipo NO salen de listTickets ni de
                    v_seller_summary: van por team_sales_summary / team_member_sales,
                    porque `tickets_select` NO se amplio (D-092)
features/users/invite.ts  invitacion por correo + membresia bajo RLS. UN solo camino
                    para crear un vendedor, lo cree el personal o su vendedor padre.
                    sendInvitation() es ademas lo que INVALIDA una invitacion
                    anterior al corregir un correo: reinvitar rota el token (D-097)
features/users/components/UserDialog  UN formulario para el alta Y la edicion, en los
                    dos portales. Se parametriza con `create` o `edit` (que decide si
                    el correo se puede corregir), no se bifurca
features/commissions/  comision (D-094/D-095): TODO sale de commission_summary,
                    ninguna pantalla suma ni decide tramos. getCurrentCommissionRaffle()
                    elige de que rifa se habla, y la pantalla lo dice.
                    Desde D-237: tiers.ts (PURO: validar una lista con las frases
                    de la base, el «hasta» derivado), agreement.ts (PURO: los dos
                    acuerdos y el que rige), getSellerAgreement /
                    listSellerAgreements (los acuerdos con sus listas EMBEBIDAS,
                    una peticion), TierListEditor (el UNICO editor de tramos,
                    controlado), TierTable (leerlos) y copy.ts con TODOS sus
                    textos. CommissionModelField (features/team) es el UNICO
                    campo «Cómo le vas a pagar» de las dos altas y los dos
                    cambios: se le pasan contenido, nota, tope y el motivo de un
                    bloqueo; no escribe textos propios
components/data/SettingsCard  la tarjeta-enlace de un resumen de «Configuración»,
                    en los dos portales (D-237)
features/lottery/  constantes (BR-L01) + adaptadores (Etapa 2) + sync.ts /
                    publication.ts (Etapa 3) + dashboard.ts/queries.ts y
                    LotteryResultsCard (Etapa 4) + auth/job/cron-plan (Etapa 5).
                    El matching vive en PostgreSQL.
                    El Panel NO importa fetch/sync/adapters/job (D-147, BR-L20).
                    vercel.json SI declara los crons Hobby desde D-149.
                    Los TOPES de un tick —horizonte de 10 dias, 6 descargas,
                    60 candidatos— viven en LOTTERY_RESULT_SYNC (constants.ts) y
                    la ventana en resultSyncHorizon (publication.ts): no los
                    subas para «ponerse al dia» (D-152, BR-L22, I-081).
                    Cundinamarca sale del ACTA en PDF (D-153): parse/pdf.ts y
                    parse/acta-cundinamarca.ts. NO devuelvas el verificador
                    /api/v1/result/public ni su host (I-085), NO autorices
                    blob.core.windows.net entero —va con su ruta— y NO metas
                    OCR sin autorizacion (I-086).
                    No anadas exceljs, cheerio ni una libreria de PDF (D-144, D-153).
                    tickets_select no se toca (D-092, D-141)
features/notifications/  avisos (D-093): campanita en el armazon, tabla escrita
                    por triggers o por las RPC internas de loteria, y el TEXTO
                    en text.ts —nunca en la base de datos, para no repetir I-030—
features/search/    busqueda hibrida (D-078/D-079): useUrlSearch (listas paginadas en
                    servidor) · useRemoteSearch (dialogos) · SearchInput · hints.ts,
                    donde viven TODAS las pistas de los buscadores. El termino se
                    normaliza en lib/search.ts, que tiene que seguir coincidiendo con
                    search_normalize() de la migracion 0017. Desde D-245 useUrlSearch
                    descarta la busqueda pendiente si la persona SALE de la pantalla, y
                    dentro de ella la construye sobre la direccion a la que se va: no
                    arregles una carrera de busqueda en una lista, arreglala aqui
features/clients/components/ClientLinkCard  el cliente como fila pulsable entera, con
                    su avatar, su telefono y su flecha, hacia la ficha de cliente QUE YA
                    EXISTE (D-101). Un solo componente para los dos portales; el href es
                    lo unico que cambia. ClientEmptyCard es el mismo hueco sin enlace.
                    NO es la lista de «Mis clientes» (D-136): esa es `ClientsList`.
                    Desde D-168 admite una ranura `action`, que se pinta DEBAJO y FUERA
                    del enlace: un boton dentro de un <a> es HTML invalido. Sin ella el
                    HTML no cambia ni un nodo. Desde D-169 esa ranura la llena siempre
                    TicketClientActions, no un dialogo suelto. Desde D-234 la fila la
                    pinta RecordLinkCard, con el mismo HTML
components/data/RecordLinkCard  la fila pulsable hacia la ficha de OTRO registro (D-234):
                    icono, rotulo, nombre, linea opcional, flecha y `action` fuera del
                    enlace. La usan ClientLinkCard y el detalle administrativo (vendedor
                    y rifa). `wrap` parte el nombre en vez de recortarlo. Vive fuera de
                    features/clients para que el portal del personal pueda importarla
features/tickets/components/TicketDetailParts  las piezas de los DOS detalles de boleta
                    (D-234): TICKET_DETAIL_CARD, TicketDetailCard (tarjeta con su h2),
                    TicketNumbersCard (los dos tonos de D-233), DetailLine (`long` para un
                    texto de varias frases), DateTime e InternalCodeNote. Un cambio aqui se
                    ve en los dos portales. NO leen datos: admin-privacy.test.ts lo vigila
components/data/PageHeader  `stackActions` (D-234): acciones en su propia fila bajo el
                    titulo hasta `lg`, y la fila vacia no deja hueco. Para una pantalla con
                    muchas acciones; sin el, las clases de siempre
components/data/ProgressRing  anillo de progreso accesible, sin librerias (D-105).
                    Antes de dibujar otro porcentaje, mira este y la barra de
                    CollectionSummaryCard: el porcentaje SIEMPRE va escrito, no solo
                    en el color. DENTRO DEL ANILLO SOLO VA EL PORCENTAJE: el dinero
                    se escribe fuera, al lado (D-124). Igual en DonutChart
features/tickets/components/TicketPaymentSummary  estado, estado de pago, anillo,
                    abonado y pendiente de UNA boleta (D-105). No calcula: pide el
                    porcentaje a calculateCollectionSummary, la cuenta del panel
features/payments/components/TicketPaymentsCard  los abonos de UNA boleta, en los dos
                    portales: apilados en el telefono, en columnas desde lg. Un solo
                    arbol de HTML, no una tabla escondida y otra visible. Desde D-134
                    cada abono vigente lleva «Editar»
features/payments/components/EditPaymentDialog  corregir el valor de UN abono (D-134).
                    Lo montan el historial de la boleta y el detalle de un pago.
                    No calcula saldo: llama a `updatePaymentAllocation`. Desde
                    D-158 admite $0, y lo avisa bajo el campo
features/payments/return-to.ts  destino de «Registrar abono» (D-133, D-135). Pura:
                    `from` es allowlist (`ticket` · `client` · `payments` ·
                    `dashboard`); `ticketId` solo cuenta si esta entre las
                    boletas pagables. Un valor ajeno cae en «Mis pagos».
                    `paymentNewHref` arma el enlace; no interpoles la URL a mano
features/payments/components/PaymentForm  UN formulario para todos los origenes.
                    `returnTo` y `originTicketId` los calcula la pagina, no el
                    formulario. Despues de guardar siempre `replace`. No le
                    anadas un almacén global ni un `returnTo` arbitrario
features/catalog/     catalogo publico de un vendedor (D-159, D-161). share.ts arma el
                    mensaje que se reparte y use-clipboard.ts copia —y contempla
                    el fallo— para las DOS tarjetas. isCatalogLive() dice si el
                    enlace ABRE de verdad: no es lo mismo que `enabled`, porque
                    cerrar la rifa no apaga el catalogo. NO es una segunda entidad
                    de vendedor: son cuatro columnas `public_*` en `memberships`.
                    slug.ts y whatsapp.ts son PUROS y estan probados; queries.ts
                    es la UNICA lectura del proyecto que usa createAdminClient
                    para servir a alguien sin sesion, y lo que la acota es el
                    tipo de retorno de las funciones `public_catalog_*` (0043),
                    no una politica. Si vas a tocarla, lee SECURITY 4.10 antes.
                    La tarjeta publica NO reutiliza TicketCardList a proposito
features/payment-accounts/ y features/payment-reminders/  la «Configuración» del
                    vendedor (D-185, D-188). accounts.ts y reminders.ts son PUROS
                    y llevan TODOS sus textos. reminders.ts importa de
                    accounts.ts y NO al reves: el mensaje necesita las cuentas,
                    las cuentas no saben de recordatorios. buildReminderMessage()
                    compone el mensaje AL ABRIRLO, nunca al guardar (BR-S08): la
                    Etapa 3 lo reutiliza tal cual, no lo dupliques en el motor.
                    NO existe ningun marcador tipo {{cuentas}} y hay dos pruebas
                    que fallan si alguien lo reintroduce. Las escrituras van por
                    RPC porque las dos tablas conceden SOLO SELECT.
                    Que campo lleva una forma lo dice accountShape(kind)
                    —phone, bank o identifier— (D-209): es un switch SIN
                    default, asi que una forma nueva sin rama no compila. La
                    regla de la llave es identifierProblem, con las MISMAS
                    frases que la 0074; no la reescribas en una pantalla
                    CreatePaymentReminderButton es la accion de crear del
                    ENCABEZADO de /seller/settings/reminders, con su propio
                    dialogo (patron CreateUserButton); editar sigue en
                    PaymentRemindersSection. Va en `actions` y NO en
                    compactAction: con el tope, la cabecera compacta dejaria un
                    «+» desactivado sin la frase que explica por que
features/raffle-prizes/  premios configurables (D-199, D-201, D-202, D-204). transition.ts
                    es PURO y tiene los SEIS premios confirmados (confirmedRafflePrizes),
                    el primer sorteo pendiente (confirmedPrizeStarts) y la vista previa
                    (transitionPreviewLines): no los escribas otra vez. schedule.ts,
                    matching.ts, copy.ts y schemas.ts son PUROS: el calendario, las
                    cifras, TODOS los textos y el contrato con las RPC. queries.ts
                    lee el panel; actions.ts escribe y lee el historial, siempre
                    por authorizeCapability. review.ts dice que impide activar
                    (raffleReviewProblems) y COMO se ofrece activar un borrador
                    desde el detalle (draftActivation: directo si es heredada,
                    «Revisar y activar» si es configurable). schedule.ts reutiliza addIsoDays e
                    isoWeekday de loterias: no escribas una segunda aritmetica
                    de fechas. toRulePayload() y toRewardPayload() son lo que viaja
                    a la RPC. La RECOMPENSA son alternativas: rewardOptionText()
                    compone su frase, nunca se guarda escrita. prizeConflict() y
                    validityRange() (schedule.ts) son el espejo puro de lo que
                    comprueba la 0059: usalos antes de escribir una tercera version
lib/auth/capabilities.ts  el catalogo de capacidades y la politica PREDETERMINADA
                    por rol (D-200). Es el ESPEJO de app_capability_catalog() y
                    app_role_default_capabilities() en PostgreSQL, y hay una
                    prueba de base de datos que compara las dos rol a rol. SOLO
                    lo lee el resolvedor: no lo importes desde una pantalla
lib/auth/capability-resolver.ts  hasCapability(membership, capability): el
                    UNICO sitio que decide una capacidad (D-202, correccion).
                    Recibe la membresia completa y es asincrono. Las paginas lo
                    llaman; las Server Actions entran por authorizeCapability
                    (guards.ts), que admite `roles` y la frase de rechazo. Antes
                    de escribir `role === 'admin'`, mira si es una capacidad. El
                    modulo de permisos reemplazara SOLO su cuerpo
features/auth/safe-next-path.ts  safeNextPath(next): el UNICO validador del destino
                    tras ingresar (D-253). Lo usan login, su pagina y
                    /auth/callback. Resuelve con new URL contra un origen propio y
                    exige el mismo origen: no escribas otro startsWith('/') a mano
app/auth/confirm/route.ts  el enlace de los correos de Auth (D-254): verifyOtp con
                    token_hash, solo invite y recovery, a /reset-password. Las
                    plantillas viven en supabase/templates/ y, en produccion, en el
                    panel. No vuelvas a {{ .ConfirmationURL }}
lib/site-url.ts     siteUrl() y passwordLinkRedirectTo(): la UNICA lectura de
                    NEXT_PUBLIC_SITE_URL; siteUrlProblem() la valida en check:env
tests/e2e/mailpit.ts  mailIds() y waitForMail(): leer un correo local en una E2E
features/prize-awards/declared.ts  los DOS premios que el negocio reconoce (D-208,
                    con su correccion de 0068:
                    respuesta H1): numeros, sorteo, premio, importe y el respaldo con
                    el ROL que lo confirmo. UNA sola vez, como confirmedRafflePrizes.
                    Lo lee scripts/record-prize-awards.ts, que se NIEGA sin --local.
                    La autoridad es record_declared_prize_awards (0067), que vuelve
                    a comprobarlo todo. Si el dueno aporta el tramo 09/08-24/08,
                    NO basta con anadirlos aqui: el cargador exige una
                    FOTOGRAFIA existente y en ese tramo no hay resultados, asi
                    que hace falta una ampliacion autorizada aparte.
features/prize-awards/  «Premios ganados» (D-208, Etapa 2). queries.ts es la UNICA
                    lectura: readSellerPrizeAwards / readAdminPrizeAwards (filas +
                    indicadores en paralelo), readClientPrizeTotals,
                    readAdminSellerPrizeTotals y readPrizeAwardCoverage. Todas
                    devuelven { kind: 'error' } en vez de ceros. NO consultes las
                    tablas a mano ni sumes filas: los totales son de la base.
                    AdminPrizeAward NO declara cliente y su mapeo copia columna a
                    columna: no le anadas un `...row`. schemas.ts (puro) decide
                    que acepta la URL de cada portal —el personal NUNCA cliente—
                    y arma los enlaces (prizeAwardsHref). copy.ts (puro) tiene
                    TODOS los textos y el valor de cada premio (prizeAwardValue).
                    PrizeAwardsView es la pantalla de los dos portales; las
                    paginas le pasan lo leido. Filtra con ReportFilters (fields,
                    dateLabels, extraKeys): no escribas otra barra
features/raffles/edit-origin.ts  a donde vuelve «Editar rifa»: detalle o premios
                    del proceso, con `?from=` contra una lista cerrada (D-202).
                    Mismo patron que payments/return-to.ts: nunca una URL libre
features/weekly-results/  «Resultados de la semana» (D-194, D-195). week.ts,
                    results.ts, copy.ts y share.ts son PUROS: la semana, el
                    todo o nada, TODOS los textos y el mensaje. La imagen vive
                    en image/: WeeklyResultsImage.tsx es PURO (el arbol que
                    dibuja Satori), assets.ts lee fondo y fuentes del disco y
                    render.ts llama a ImageResponse. En la imagen NO hay
                    espacios normales (constante NBSP, escrita como escape),
                    ni WebP, ni `grid`, ni componentes de lucide: se usan sus
                    __iconNode (icons.ts). La rifa sale de getCatalogSettings
                    (raffleStatus), nunca de «la activa». La ruta es
                    /api/weekly-results/image y se protege A MANO (D-060). La
                    pantalla pide el PNG UNA vez y comparte y descarga ese
                    mismo Blob: no anadas un enlace `download` a la ruta.
                    I-163 (D-223): next/og recibe su sharp de lib/og-renderer
                    (gancho registrado en src/instrumentation.ts); si el
                    optimizador bloqueo el SVG, rasteriza en un proceso hijo.
                    MENSAJE PROPIO (D-197): message.ts es PURO y SIN
                    importaciones —no le importes copy.ts, arrastraria las
                    loterias al navegador— y activeWeeklyResultsMessage elige
                    el mensaje. El TEXTO vive en WeeklyResultsShare, no en
                    WeeklyResultsMessageEditor: la vista previa, copiar y
                    compartir leen UNA cadena. La escritura es
                    saveWeeklyResultsMessage -> set_seller_weekly_results_message
                    (0056), que no recibe vendedor; NO la mezcles con
                    set_seller_whatsapp_settings. Con la lectura en `error` no
                    hay editor: guardaria encima de lo que no se ha visto
features/promo-posters/  la boleta promocional (D-268). rules.ts, copy.ts, schemas.ts
                    y payload.ts son PUROS: las reglas, TODOS los textos, el
                    contrato de las acciones y la lectura del jsonb de la base.
                    La composicion (image/PromoPosterImage.tsx) es PURA y usa el
                    motor semanal: loadImageFonts, readFontMetrics, textWidth,
                    raffleNameForImage, fitRaffleName (con FitTextOptions),
                    svgIcon y gradientText. NO le pases dinero ni datos del
                    cliente: su entrada no los tiene y una prueba lo vigila. El
                    CONJUNTO y su ORDEN los decide la base (promo_client_tickets,
                    0089); no los recalcules en TypeScript ni aceptes un total
                    del navegador. usePosterImage pide el PNG una vez y ese
                    Blob se ve, se descarga y se comparte (D-269): lo usan
                    PromoPosterPreview y PromoShareView, la UNICA vista para
                    compartir —ficha del cliente y detalle de la solicitud—.
                    El mensaje y el enlace, solo en share.ts (puro). En la
                    solicitud, RequestShareCoordinator vive en la PAGINA:
                    RequestLinesProcessor le cuenta lo guardado con
                    useReportRequestOperation(); no guardes el resultado en el
                    formulario, que se desmonta con la ultima boleta. Ninguna
                    accion de compartir llama a processBuyerRequest.
                    La imagen REAL la genera el vendedor del cliente
                    (/api/promo-poster/client); el personal solo ve DATOS DE
                    EJEMPLO (D-198). Las imagenes subidas se re-codifican en
                    upload.ts antes de guardarse, y versiones e imagenes son
                    inmutables: limpiar en pruebas exige session_replication_role
                    = replica. Un icono no se le pasa a un componente cliente
                    desde un Server Component: CreatePromoVersionButton recibe
                    su nombre ('template' | 'duplicate')
features/pwa/components/OfflineRetry  «Reintentar» como enlace de verdad, que
                    sirve sin JavaScript. `href` (por defecto «/») y
                    `className` (D-194): size="touch" baja a 36 px desde sm,
                    asi que quien necesite 44 tambien ahi le pasa `sm:h-11`
features/whatsapp/  invitar a un cliente nuevo al grupo del vendedor (D-176).
                    ClientCreatedProvider lo monta el LAYOUT del portal del
                    vendedor y las pantallas solo avisan con useClientCreated()
                    (D-179). NO lo montes dentro de la pantalla que lo dispara:
                    vivia en AssignTicketDialog y al venderse la boleta
                    canAssign pasaba a false y se lo llevaba. Un dialogo de
                    exito no puede colgar de una condicion que la propia
                    operacion vuelve falsa. Los settings VIAJAN con el aviso. invite.ts
                    es PURO y tiene TODO: el mensaje predeterminado, como se arma el
                    mensaje final, que enlace vale, por que no se puede invitar y
                    TODOS los textos. EL ENLACE DEL GRUPO NUNCA VA DENTRO DEL TEXTO:
                    se anade al final, asi que no hay marcador que se pueda romper
                    —no reintroduzcas {{whatsapp_group_link}}—.
                    ClientCreatedDialog lo montan los TRES sitios donde nace un
                    cliente (AssignTicketDialog, BulkAssignDialog, ClientForm) y
                    SIEMPRE fuera del dialogo de venta: dentro se desmontaria con el.
                    La escritura es `set_seller_whatsapp_settings`, que no recibe
                    vendedor. NO hay integracion con WhatsApp y no la habra aqui
lib/whatsapp.ts     normalizar un telefono y armar un `wa.me`. Lo comparten el catalogo
                    publico (BR-K09) y la invitacion (BR-W04). features/catalog/
                    whatsapp.ts lo REEXPORTA, asi que los dos nombres funcionan
features/tour/      recorrido guiado: pasos y textos en tours.ts, nada disperso (D-074)
features/reports/   ReportsView (los dos portales) · ReportTable · ReportNav · ReportFilters
                    ExportCsvButton
features/brand-theme/  motor de marca (D-294): roles, no colores; un armazón declara su
                    data-context y una parte de pago usa SurfaceContext. Efectos (effects/,
                    D-295): BrandScene, de servidor (band para una cabecera, backdrop
                    para un fondo; null con el motor apagado), y las piezas
                    BrandFxLayer · AmbientLight · NeonCurve · OrganicPattern ·
                    OrganicSurface · GlowProgress. Sin un color propio y nunca detrás
                    de dinero, estados ni errores; un uso nuevo va a la lista de
                    tests/unit/brand-effects.test.tsx
lib/                action-result.ts · auth/guards.ts (authorizeAction, requireStaff)
                    csv.ts (toCsv, escapeCsvCell) · supabase/paginate.ts (fetchAllRows)
                    tickets.ts (ticketLabel: «1234 / 5678», BR-N11)
```

**Una boleta se nombra con `ticketLabel`, nunca escribiendo `${daily} / ${weekly}` a mano.** Es lo que
evita acabar con cinco formatos para lo mismo, y lo que hace que el código interno no se vuelva a
colar en una lista (BR-N11, D-080).

**`DataTable` o `ReportTable`.** `DataTable` ordena en el navegador: úsalo en los listados
operativos. En una tabla paginada en servidor esa ordenación afectaría **solo a la página visible**,
así que los reportes usan `ReportTable`, que es un Server Component sin ordenación y con el orden
puesto por SQL (D-058).

Convención de cada módulo de `features/`: `schemas.ts` (Zod, cliente **y** servidor) ·
`queries.ts` (`server-only`, lectura para RSC) · `actions.ts` (`use server`) · `components/`.

Toda Server Action parametrizada de negocio debe seguir el mismo orden: `authorizeAction` → Zod →
RPC o DML sujeto a RLS → `mapPgError` → `revalidatePath` → `{ ok } | { error }`. Autenticación y
`logout` tienen guardas propias. I-051 registra una excepción preexistente; no debe copiarse y queda
pendiente de endurecimiento.

Los filtros y la paginación viven en la **URL**, no en estado de React: la página es compartible y el
RSC vuelve a consultar filtrando en SQL.

Las tablas y los filtros **sirven a los dos portales** y se parametrizan, no se duplican (D-051):
`TicketsList` y `ClientsList` reciben `basePath` / `showSeller` (y, las boletas, `showRaffle`) y se
los pasan a su tabla y a su lista de tarjetas. `TicketsTable` y `ClientsTable` ya no se llaman desde
ninguna pantalla: solo desde esos envoltorios (D-107, D-136). `PaymentsTable` recibe
`clientBasePath` / `showSeller` / `canVoid`; `TicketFilters`, `ClientFilters` y `PaymentFilters`
ocultan los selectores que no se les pasan.

En `/seller/tickets` no hay filtro ni columna «Rifa»: el negocio opera una sola (D-088). Se consigue
**no pasando** `raffles` a `TicketFilters` y pasando `showRaffle={false}` a la tabla y a
`TicketListSlot` —«Ver seleccionadas» es la misma pantalla y debe enseñar las mismas columnas—. El
portal administrativo los conserva, y la consulta sigue aceptando `raffleId` por la URL.

**El dinero se calcula en SQL, siempre.** `paid_amount` lo mantiene un trigger, `payment_status` es
una columna generada, los saldos salen de las vistas y los totales de cobranza por fechas, de las
funciones `report_*`. Lo único que vive en la aplicación es el reparto de un abono entre boletas
(`features/payments/allocation.ts`, funciones puras), y aun así `create_payment` lo revalida antes
de escribir. Donde los reportes suman en TypeScript, lo hacen sobre filas **ya agregadas** por la
base de datos —una por rifa y vendedor, decenas—, nunca sobre boletas o pagos sueltos.

Para contar, usa `count: 'exact', head: true`; para recorrer todo, `fetchAllRows`
(`lib/supabase/paginate.ts`), que pide bloques con un orden estable hasta que uno viene incompleto.
No supongas que todos los caminos actuales ya cumplen esta regla: la auditoría de continuidad encontró
lecturas auxiliares e historiales todavía acotados o sujetos al límite de PostgREST (I-046).

**Publicar un cambio incompatible con lo servido (D-239).** No se inventa otra ventana: `scripts/maintenance-pause.ts`
(con `supabase/maintenance/`) cierra la API, drena y solo abre con código y base emparejados; en la aplicación, la
pausa es `MaintenancePauseError` y la resuelven `getActiveMembershipOrMaintenance` en las pantallas y `authorizeAction`
en las acciones. El estado de una publicación de varios archivos lo lee una herramienta del historial **y** del esquema,
como `scripts/earning-recovery-check.ts`; y las reglas de un script de recuperación se ejecutan desde el propio script
—entre marcas—, nunca copiadas en otro sitio.

**Una migración que mueve datos, en una puerta (D-240).** No se relaja `gate-compare`: se añade una entrada a
`DATA_MIGRATIONS` (`scripts/gate-data-effects.ts`), por la lista **exacta** de migraciones, con un comprobador puro que
deriva lo esperado de los hechos de la foto de antes; si hacen falta más hechos, se amplía `hechos` en `gate-snapshot`.
Un SQL de recuperación o de restauración se lanza con su ejecutable —`scripts/earning-recovery.ts`,
`scripts/restore-backup.ts`—, que comprueba el destino, se detiene ante el primer fallo y deja informe; no con `psql`,
que aquí no está instalado. Y los permisos que una recuperación tenga que devolver salen de una **foto validada**, con
`aclStatements`, nunca de una lista escrita.

---

## 7. Verificar el estado real sin leer documentación

Si dudas de si la documentación está al día, pregúntale a la base de datos:

```bash
npm run test:db
```

889 pruebas que fallan si alguien rompió una invariante. Incluyen comprobaciones de catálogo que
detectan una tabla sin RLS, una función sin `search_path` o una vista sin `security_invoker`,
**aunque nadie escriba una prueba nueva**.

⚠️ Esta suite crea 5.000 boletas en una rifa **en borrador** llamada «Rifa Volumen Fase 6», para la
prueba de volumen. Es idempotente (las reutiliza en ejecuciones posteriores), pero deja la base
distinta de como la dejó el seed: **`db:reset` + `seed:local` antes de `test:e2e`**.

```bash
npm run verify
```

typecheck + lint + unitarias + build.

```bash
npm run test:e2e
```

Recorren los dos portales con sesiones reales, en escritorio y en móvil (Pixel 7). Levanta solo el
servidor con `npm run dev:local`; **exigen la base local recién sembrada**
(`npm run db:reset && npm run seed:local`). Fueron las que destaparon I-011.

⚠️ **En frío, la primera prueba del proyecto `escritorio` falla siempre** —`back-navigation`, I-075—
porque un solo presupuesto de 60 s paga la compilación bajo demanda de cuatro rutas. No es un fallo
del código: repite con `.next/dev` ya poblado antes de culpar a un cambio.

---

## 8. Reglas de trabajo que no se negocian

1. **Una fase a la vez, solo con autorización explícita.** No adelantar trabajo de fases siguientes.
2. **Migraciones inmutables** una vez aplicadas al proyecto real: los cambios van en una migración
   nueva (así nacieron `0009` y `0010`).
3. **El acto cuya RLS se prueba nunca usa `service_role`** — omitiría RLS y pasaría aunque no
   existiera ninguna política. La clave de servicio puede preparar/comprobar/limpiar el escenario
   fuera de ese acto (D-043).
4. **El dinero se calcula en SQL**, nunca en el frontend.
5. **`SUPABASE_SERVICE_ROLE_KEY` jamás llega al navegador** (`import 'server-only'`).
6. Al cerrar la fase: actualizar documentación, ejecutar `npm run verify` y `npm run test:db`,
   commit local + etiqueta `fase-N`. Detalle en las instrucciones del agente.
7. **Revisar Git antes de implementar.** Todo cambio sin commit se presume del usuario u otro agente;
   no se resetea, descarta, sobrescribe ni reformatea sin necesidad.
8. **REUSE → EXTEND → CREATE.** Buscar primero las piezas de §6.b y los patrones del código real. No
   crear capas `services`, stores globales, wrappers o componentes paralelos por preferencia.
9. **Política de cambio mínimo.** Sin refactors, renombramientos, movimientos, dependencias ni limpieza
   fuera del alcance autorizado.
10. **Continuar el trabajo del otro agente.** Leer `HANDOFF`, `PHASE_STATUS`, diff, commits y archivos
    tocados; no reimplementar ni sustituir silenciosamente una decisión arquitectónica.
11. **Documentar por propiedad.** Actualizar solo el documento cuyo tema cambió; los snapshots
    históricos se conservan. D-086 fija la jerarquía y el protocolo común.
12. **Mantenimiento no es una fase.** Después de la Fase 9 se usan pruebas proporcionales, commit local
    y relevo; no se crea una etiqueta `fase-*` nueva sin autorización.

---

## 9. Trampas conocidas (te ahorran horas)

| Síntoma | Causa | Ver |
|---|---|---|
| Una migración que acabas de escribir falla con **`08P01 invalid message format`**, o un archivo sale «binario» en `grep` | Las herramientas de edición del agente **convierten un escape de barra, «u» y cuatro cifras hexadecimales en el carácter real** —también el NUL—. En SQL escribe los puntos de código con **`\x`** (en una expresión regular de PostgreSQL son lo mismo) y en TypeScript constrúyelos con `String.fromCodePoint`. `payment-accounts.test.ts` falla si la `0074` tiene un solo carácter invisible | D-209 · `TEST_RESULTS` 2026-09-19 |
| Usas un valor nuevo de un enumerado en la migración que lo añade y falla con **`55P04 unsafe use of new value`** | PostgreSQL no deja usarlo en la transacción que lo añade, y el CLI aplica **cada archivo en una transacción**: el valor, en una migración sola; lo que lo usa, en la siguiente (`0073` y `0074`) | D-209 · BR-M03 |
| Un texto largo sin espacios dentro de un **diálogo** ensancha el diálogo entero en el teléfono | `DialogContent` es una rejilla y `break-words` no reduce el ancho mínimo. Usa **`[overflow-wrap:anywhere]`** | I-146 |
| `npm run verify` falla en **`tsc`** con errores de sintaxis en **`.next/dev/types/routes.d.ts`**, sin haber tocado rutas | Lo genera `next dev` —la E2E lo arranca— y a veces queda con la cola de una escritura anterior, más larga: 132 líneas en vez de 123. **No lo edites ni lo borres a mano**: arranca `dev:local`, pide una página para que lo reescriba y repite `verify` | I-149 |
| Vas a volver al despliegue anterior (`318357c`) con *Instant Rollback* y todo parece ir bien | Si ya existe una cuenta Bre-B u «Otros», ese código la enseña como «· Titular», **también en el mensaje que lee el cliente**, sin fallar ni dar un error. Antes de volver, `select count(*) from seller_payment_accounts where kind in ('breb', 'other')`; con alguna, se corrige hacia delante | `DEPLOYMENT` §2.2, D-209 §7 |
| Validas un respaldo restaurándolo en local, las filas cuadran y das la restauración por completa | La restauración **no recrea los dos disparadores de `auth.users`** (`0001`): `DROP SCHEMA public CASCADE` se los lleva y `schema.sql` no trae `auth`. Solo lo delata comparar la **estructura** (`gate-compare.ts --structure-only`). Desde D-239 los recrea `supabase/recovery/restauracion_despues.sql`, el paso 4 del procedimiento | `RUNBOOK` §5.2 |
| Una prueba de «Premios ganados» falla y la anterior ejecución pasó | `:443` falla con el servidor ya caliente **también en `735eb67`**, antes de D-209 (4 de 5); `:383` lee el desplegable antes de que se hidrate. Repite el archivo solo antes de sacar conclusiones | I-148 |
| Comparas la estructura de la base local con la de producción y 29 funciones «cambian» sin que nadie las tocara | Siete migraciones tienen **CRLF en la copia de trabajo** (`0020` y `0050`–`0055`; en el índice de Git son LF): la base local guarda sus cuerpos con `\r` y producción no —y a la inversa, 4 funciones de producción sí lo tienen—. Mismo código. `gate-snapshot.ts` ya hace la huella del cuerpo sin `\r`; una herramienta nueva, también | I-132, `TEST_RESULTS` (Etapa 4) |
| Un `node -e "…"` en bash deja un documento con huecos | Las **comillas invertidas** dentro de comillas dobles son sustitución de órdenes: bash las ejecuta y se comen el texto. Para editar Markdown, un script en archivo o el editor | `TEST_RESULTS` (Etapa 4) |
| `git log main..` dice que producción no tiene 23 commits que sí tiene | La rama local `main` quedó en `c48437a`; lo desplegado es `origin/main` (`6da9bcb`). Compara con `origin/main` después de `git fetch` | `RUNBOOK` §9.8 |
| `gate-compare.ts` termina en **1** con «No hay veredicto» | Las fotos no sirven para esa comparación: de un formato anterior —**todas las de la Etapa 4**—, de otro destino o proyecto, la misma captura, al revés, con otra base, o no se pudo comprobar la conexión con el proyecto. **No es DETENER ni CONTINUAR** y no deja seguir: se vuelven a tomar las fotos o se corrige la orden | `RUNBOOK` §9.0, I-145 |
| Quieres comparar producción con la base local del ensayo y el comparador se niega | Con destino (`--local` o `--production`) es una comparación **con veredicto** y exige dos fotos del mismo proyecto. Para ensayar, `--structure-only`, sin destino, operación ni informe: dice SIN VEREDICTO | `RUNBOOK` §9.0 |
| El CI de `main` falla en `admin-privacy.test.ts` con «to include 'raffle_prize'» | **I-140**: en el runner corren antes las suites que crean premios, y la lista blanca de la prueba no admite las entradas `raffle_prize` de la bitácora del personal (desde la `0058`). No es el despliegue | `KNOWN_ISSUES` I-140 |
| `vercel api /v2/…` responde «Invalid arguments. Use an API path starting with /» | Git Bash convierte los argumentos que empiezan por `/` en rutas de Windows. Con `export MSYS_NO_PATHCONV=1` funciona; y la salida trae una línea `<claude-code-hint …/>` antes del JSON: se lee desde la primera llave | Este relevo |
| Una sonda con `pg` devuelve fechas como objetos y `bigint` como texto | Es `node-postgres`: `date` pasa a `Date` a medianoche local y `bigint` queda en texto. En una sonda, `::text` en el SQL | `TEST_RESULTS` (Etapa 4) |
| Buscas `roleHasCapability` para decidir si una pantalla pinta algo y no existe | Se retiró: la capacidad la decide **solo** `hasCapability(membership, …)` (`lib/auth/capability-resolver.ts`), y las acciones entran por `authorizeCapability`. Una prueba estructural falla si alguien vuelve a leer `ROLE_DEFAULT_CAPABILITIES` fuera de `lib/auth` | D-202, Decisión 10 · `capabilities.test.ts` |
| Un diálogo nuevo se ve recortado a 320 px pero `document.scrollWidth` da cero | El diálogo es `fixed` y tiene su propio `overflow`: se desplaza **por dentro**. Mide el `scrollWidth` del diálogo. Si la causa es un `Select` con un valor largo metido en cajas con relleno, el valor no se parte y la columna `auto` del teléfono crece hasta él: mira `PERIOD_SELECT_CLASS` | I-122 · TESTING §4.11 |
| Una prueba de navegador busca en `page.content()` un valor de `?from=` para probar que no se usa, y falla | Next guarda la URL de la propia página en el estado del enrutador: el texto **está** en el HTML. Comprueba los destinos —enlaces y a dónde lleva cancelar— | TESTING §4.11 |
| Creas dos premios parecidos en una prueba y el segundo se rechaza diciendo que «juegan el …» | Es el producto acertando: dos premios vigentes que comparten un día con el mismo número, las mismas cifras y la misma lotería son un **conflicto**, y desde la `0059` **la recompensa ya no los distingue** (BR-J08). Dales **días distintos**, o el mismo si lo que quieres es el choque | D-201 · `TESTING` §4.11 |
| Creas una rifa en una prueba y «Activar rifa» falla con «necesita al menos un premio» | Desde D-202 una rifa nueva nace `configurable` y no se activa sin premios (BR-J16). Usa `createRaffleWithPrize` | D-202 · `tests/e2e/fixtures.ts` |
| Una aserción de navegador ve el texto pero dice que está oculto | El listado de premios tiene **dos caras** y las dos están en el DOM: en escritorio manda la tabla y la tarjeta está oculta. Usa `getByRole('table')` o `getByRole('article')` | D-202 · `TESTING` §4.11 |
| Añades una Server Action con `authorizeCapability` y la prueba estructural la da por no autorizada | Ya no: `server-actions-guard.test.ts` acepta **las dos** guardas desde D-202. Si vuelve a pasar, es que la acción no llama a ninguna | D-200, D-202 |
| Una prueba de premios falla por un sorteo «cancelado» que no sembró ella | `lottery_draw_schedules` es **nacional**: un sorteo cancelado afecta a **todas** las rifas. Siémbralo lejos de la ventana común y bórralo en cuanto compruebes | D-199 · BR-J05 |
| No puedes borrar premios, versiones, períodos o **recompensas** para limpiar una prueba | Son **inmutables**, también con la service role, y no hay privilegio de `DELETE`. La limpieza va por PostgreSQL con `set local session_replication_role = replica` dentro de una transacción, y **las recompensas se borran antes que las versiones** | D-199, D-201 · `tests/db/raffle-prizes.test.ts` |
| Insertas una alternativa de más con la service role y la inserción **pasa** | El disparador que cuadra la recompensa es **diferido**: no salta hasta el `commit`. Una prueba que haga `rollback` no comprueba nada | D-201 · J12-07 |
| Buscas `reward_type`, `reward_amount` o `reward_description` y no están | Los **retiró la `0059`**: la recompensa vive en `raffle_prize_reward_options` y el modo, en `raffle_prize_versions.reward_mode`. Lo que encuentres escrito así es documentación histórica | D-201 |
| Insertas a mano una fotografía de una rifa configurable y falla con «se guarda junto con el premio» | Es la defensa de la `0061`: una fotografía configurable **y su enlace** van en la **misma sentencia** (un CTE); los disparadores de comprobación son de sentencia. Las de una rifa heredada no llevan enlace | D-203 · `DATA_MODEL` §4.21 |
| Confirmar un resultado falla con «no se puede decidir cuál aplica» o «hora original anunciada» | El motor **no elige** entre dos premios con la misma firma ni supone un corte: falla entero, **también lo heredado y el propio resultado**. Mira el `detail` —rifa, premios, sorteo— y corrige los datos; desde las RPC no se puede llegar ahí | D-203, Decisión 6 |
| Una prueba del motor ve coincidencias de otra rifa | El motor mira **todas** las rifas que participan en la fecha. Dale a cada escenario **sus fechas** —la suite del motor usa 2082 y 2083— | D-203 · `TESTING` §4.11 |
| Una boleta de tres cifras de un cliente no aparece como coincidencia | Es la regla del dueño: si ese cliente acertó cuatro cifras en el mismo resultado y la misma rifa, **pierde** las de tres, y la descartada **no se fotografía** (ni bloquea cambiarle el cliente) | D-203, Decisión 1 · BR-J07 |
| Publicas un cambio en una rifa activa y recibe «Todavía no conocemos la hora oficial del sorteo del …» | Es el fallo seguro de BR-J09: una ocurrencia de una semana **ya empezada** cuyo corte no se conoce —desde la `0062`, si le falta la hora original **o la oficial**—. Con la programación oficial cargada, el mismo cambio entra | D-199, Decisión 5 · D-203, Decisión 9 |
| Necesitas el corte de un sorteo en una función nueva y escribes `least(original_scheduled_at, official_scheduled_at)` | **No lo escribas**: llama a `raffle_prize_draw_cutoff(programación)`, la única definición (`0062`). El `least` de PostgreSQL **ignora los NULL** y devolvería la hora que sí existe, reintroduciendo en silencio la regla de antes; la función lo trata y devuelve NULL. Su espejo en TypeScript es `prizeDrawCutoff` | D-203, Decisión 9 · I-125 |
| Quieres poner una rifa en modo `configurable` desde la aplicación y no te deja | **Ninguna sesión puede**, da igual el rol (BR-J13). Una rifa que ya existía pasa **solo** por `transition_raffle_prize_mode` con la service role —`scripts/raffle-prize-transition.ts`, que exige `--local` o `--production` y, para aplicar en producción, la huella de una vista previa anterior y el identificador de la rifa escrito dos veces—, y un `UPDATE` suelto sobre una rifa activa lo rechaza el disparador. La rifa real es la Entrega 5 (`RUNBOOK` §8), detenida por I-127 e I-129 | D-199, Decisión 8; D-204; D-205 |
| El script de transición rechaza tu orden con «No reconozco…», «… está repetido» o «Para aplicar en producción hace falta una vista previa anterior…» | Es la puerta de D-205: una errata no se convierte en otra orden y aplicar en producción exige `--preview-hash` con la huella que imprimió la vista previa y `--confirm-raffle` con el mismo identificador. **No la esquives**: corrige la orden | D-205 · `RUNBOOK` §8.4 |
| Una transición en 2065 o 2066 aplicada en una prueba y el motor resuelve con premios un sorteo que debería ser «de siempre» | Con el reloj real **todo** sorteo de esos años cae **después** del instante efectivo. Para ver el motor a los dos lados, traslada `effective_at` como superusuario (`trasladarInstante`), como T2 y T6. **Nunca** en el proyecto real | D-206 · TESTING §4.11 |
| M10-01 falla con más de cien llamadas a una función tras tocar un disparador de sentencia | Una CTE que llama a una función, sin `materialized`, PostgreSQL la integra y la evalúa **por fila**. Materialízala para evaluarla una vez por par | D-206 · TESTING §4.11 |
| Confirmar un resultado viejo falla con «Este resultado ya tiene coincidencias de una rifa guardadas con el otro sistema de premios» | Alguien cambió a mano la programación de un sorteo ya resuelto y su corte cruzó el instante efectivo. El motor no mezcla: devuelve la programación a la oficial | I-131 · RUNBOOK §8.6 |
| Una E2E escribe en un campo justo después de `goto` y la aserción ve el valor viejo | La hidratación de React repone el valor del servidor. Espera a que el campo esté hidratado —su nodo tiene la fibra de React— antes de escribir | TESTING §5.3 · `rifa-fechas-aviso.spec.ts` |
| Picos de ~3,4 s midiendo producción con `curl`, que parecen arranque en frío | `time_starttransfer` **no** es tiempo de servidor: incluye DNS, TCP y TLS. Desglósalo, y compara contra `/denied`, que es CDN. Un pico clavado en ~3,1 s en `time_connect` es el reintento del SYN de TCP de tu propia red | D-106, D-104 |
| Login falla en navegador pero funciona por API | `\r` dentro de un valor de `.env.local` | I-010 |
| `invalid_credentials` tras crear un usuario | `createUser` no deja la contraseña usable; hace falta `updateUserById` después | I-007 |
| `invalid_credentials` con la contraseña correcta | Límite de intentos de Supabase Auth tras varios fallos | I-008 |
| `permission denied for table X` | Falta un `GRANT`: no confíes en los que Supabase pone por defecto | D-037 |
| DNS no resuelve `db.<ref>.supabase.co` | Usa el **session pooler** (`aws-0-<región>.pooler.supabase.com`) | I-005 |
| Un `sum()` de dinero llega como string | `sum(bigint)` devuelve `numeric`: castea a `bigint` | D-040 |
| Error de tipos al insertar en `tickets`/`raffles` | `internal_code`/`short_code` los pone un trigger | D-039 |
| `Could not embed … more than one relationship` | Hay 2 FK de `tickets` a `clients`: usa la pista `clients!tickets_client_org_fk` | §6 |
| Una consulta devuelve como mucho 1.000 filas | Límite `max_rows` de PostgREST. Para contar usa `count: 'exact', head: true`, nunca `data.length` | I-011 |
| Un `UPDATE` bloqueado por RLS **no** da error | Afecta cero filas en silencio: hay que comprobar `data.length === 0` (así se detecta que un Admin no pudo tocar al Owner) | BD `F3-03` |
| El desarrollo escribe en el proyecto real | `npm run dev` usa `.env.local`. Usa `npm run dev:local` | I-013 · D-047 |
| Un usuario desactivado desaparece del listado | Falta la migración `0011` en ese entorno | I-011 |
| Una fecha de pago, venta o rifa aparece **un día antes** | `new Date('2026-08-04')` es medianoche **UTC**, que en Bogotá aún es el día 3. Usa `formatDateEs`/`formatDateCsv`, que ya lo tratan | I-017 |
| El reporte «Pagos por fecha» falla en producción | Falta la migración `0013` en ese entorno | §3 |
| Una prueba E2E lee 0 filas de una tabla que sí está | `count()` y `allInnerTexts()` **no auto-esperan** y corren contra el `loading.tsx`. Ancla antes con `expect(...).toBeVisible()` | TESTING §3.1 |
| `loginAs` falla al cambiar de usuario en una prueba | Con sesión abierta, `/login` redirige al panel. Usa `logout(page)` | TESTING §3.1 |
| Un Route Handler dentro de `(protected)` es público | Los layouts no protegen `route.ts`. Comprobar sesión y rol dentro | D-060 |
| Una consulta con RLS tarda segundos | Una política llama a una función pasándole una **columna** → una llamada por fila. Usar `columna in (select current_staff_org_ids())` | I-019 · D-063 |
| Vitest no puede importar un módulo con `server-only` | Está aliasado a un stub en `vitest.config.mts`; si aparece el error, falta el alias | D-064 |
| Una prueba E2E deja el seed corrupto | Restituir por base de datos en un `afterEach` (`setMembershipActive`), no por la interfaz dentro de la prueba: si agota el tiempo, el `finally` no llega a ejecutarse | TESTING §3.1 |
| Una ruta inexistente devuelve 200 en vez de 404 | El segmento tiene `loading.tsx`: la respuesta ya iba en streaming. No filtra datos | I-014 |
| Una vista `security_invoker` pierde filas enteras | Un `JOIN` interno contra una tabla que quien consulta no ve borra la fila. **Usa LEFT JOIN** para los nombres | I-015 |
| Un pago registrado por un admin no aparece en el historial del vendedor | Falta la migración `0012` en ese entorno | I-015 |
| Aplicar migraciones al remoto sin ver la contraseña | `npx supabase db push --dry-run` primero, y `--yes` para no quedarse esperando la confirmación | §3 |
| Un despliegue de Vercel falla con `Faltan variables de entorno obligatorias` | Revisa el **nombre exacto** de cada variable (un solo carácter de más o de menos rompe `check:env`) y que el scope **Production** esté marcado | I-021·§3.b |
| Un volcado de `supabase db dump` sale con `LegacyDbConfigParseUrlError` | `require('dotenv').config()` imprime un aviso por `stdout` que se cuela en `$(...)` y corrompe la URL capturada. Lee el `.env.local` con `fs.readFileSync` en vez de `dotenv` | §3.b |
| Un volcado de datos (`db dump --data-only`) incluye contraseñas cifradas | Sin `--schema public`, arrastra `auth.users` completo. Con `--schema public` en el volcado de **esquema** en cambio, se rompe `pg_trgm` al restaurar — restríngelo solo en el de datos | §3.b · I-024 |
| Un enlace de invitación real cae en la portada al hacer clic, con `otp_expired` | La URL de destino no está en Authentication → URL Configuration del proyecto Supabase (local o real) | I-023 |
| El seed falla con `AuthRetryableFetchError` (502) justo después de `db:reset` | GoTrue tarda más que Postgres en arrancar tras reiniciar los contenedores. Espera a que `curl http://127.0.0.1:54321/auth/v1/health` dé 200, o reintenta: el seed es idempotente | I-028 |
| Una Server Action nueva en un módulo anidado parece no tener red de pruebas | Ya la tiene: desde la Fase 9 el recorrido de `server-actions-guard.test.ts` es recursivo | I-026 |
| `F6-04` empieza a fallar después de tocar el seed o las pruebas de pagos | Depende de que `vendedor2` **no** tenga ningún pago. `F9-02` le crea uno y lo **borra** al terminar | TESTING §6.1 |
| Cambias un texto de la interfaz y las E2E fallan pese a haber actualizado las cadenas | Las pruebas también lo buscan dentro de **expresiones regulares** (`/menú de usuario/i`, `/de más/`), que ningún reemplazo de cadenas encuentra. Búscalas aparte con `grep -oE "/[^/]*palabra[^/]*/i?"` | D-073 |
| Un reemplazo masivo de textos rompe el `typecheck` con `Cannot find name` | El script confundió una línea de código con prosa y renombró un **identificador** (`numeros` → `números`). Pasó dos veces. Por eso el orden es corregir → `typecheck` → `lint` → unitarias → BD → E2E | D-073 · I-029 |
| Muchas pruebas E2E fallan de golpe con la pantalla tapada | El **recorrido guiado** se abre solo la primera vez y su capa bloquea los clics. `loginAs` lo desactiva por `localStorage`; si escribes una prueba que no lo use, pásale `{ withTour: true }` a propósito | D-074 · `tests/e2e/fixtures.ts` |
| Al añadir un paso al recorrido, el contador no cuadra o el paso no aparece | Un paso cuyo `data-tour` no exista **o no esté visible** se descarta al arrancar. Comprueba que el atributo esté en el DOM en esa ruta y ese rol | `ARCHITECTURE.md` §8.4 |
| Una prueba espera a `aria-busy="false"` y sigue antes de tiempo | Durante la pausa del debounce **todavía no se está buscando**, así que vale `false` sin que haya terminado nada. Espera al resultado real: que la lista se estreche | D-078 |
| Una función nueva resulta ejecutable por `anon` pese a las default privileges de `0015` | PostgreSQL concede EXECUTE a PUBLIC por defecto y aquella regla no lo alcanza. Añade `revoke execute … from anon, public` explícito en tu migración | I-020 · `0017` |
| Cambias `foldForSearch()` y la búsqueda de clientes deja de encontrar | Hay una copia de esa misma regla en SQL (`search_normalize`, `0017`). Las dos tienen que coincidir; lo comprueba `tests/db/search.test.ts` | D-079 |
| Buscas una boleta por su código interno y no aparece nada | Es lo esperado desde BR-N11: se busca por número diario o semanal, nunca por el código. La pantalla lo explica; el código sigue estando en el detalle de la boleta | D-080 |
| Una búsqueda de boletas devuelve las filas en un orden que parece aleatorio | Dentro del mismo escalón de relevancia el orden es **por número**, no por fecha. Si vuelve a verse desordenado, alguien tocó el `order by` de `search_tickets` | D-080 |
| Un CSV exportado de Excel «no funciona» y el encabezado parece correcto | La marca **BOM** va pegada al primer encabezado y es invisible. `parseCsv` ya la quita; si escribes otro lector, quítala tú | `import/csv.ts` |
| La comprobación previa del importador falla entera por una fila mala | La Server Action valida lo que recibe: mandarle un «12345» tumba la llamada completa. Manda solo las filas con formato válido — las demás no pueden existir en la base de datos igualmente | D-081 |
| Una prueba nueva sobre boletas del seed falla solo al correr la suite entera | Otras suites de `tests/db` dejan boletas creadas —la de volumen, 5.000—. Afirma sobre boletas que cree la propia prueba, o acota por `p_raffle_id`, en vez de contar filas del seed | I-035 · `ticket-search.test.ts` |
| Una prueba E2E falla con `page.goto: net::ERR_ABORTED at /login` y en la captura el login SÍ aparece | Otra navegación ganó la carrera: tras `clearCookies()` las peticiones RSC pendientes redirigen solas. `loginAs` ya lo reintenta; si aparece en otro `goto`, haz lo mismo | I-038 · `fixtures.ts` |
| Una prueba mide un contraste de **1,00** en un texto que se lee perfectamente | Con Tailwind 4 el navegador devuelve el color en `lab()`/`oklab()`, no en `rgb()`: leer sus números como canales de 0 a 255 da basura. Píntalo en un `canvas` y lee los píxeles | I-034 · `tests/e2e/contrast.ts` (`textContrast`, desde D-231) |
| Un estado visual «se pierde» al pasar el cursor: texto claro sobre fondo claro | `hover:*` añade una pseudoclase y gana al fondo del estado elegido, pero el color del texto se queda. Escribe los estados como **ramas excluyentes**, cada una con su propio hover | D-077 · I-033 |
| Un clic en un menú de Radix dispara además la acción de la fila que lo contiene | El menú vive en un portal, pero React propaga el evento por el **árbol de componentes**. Comprueba `fila.contains(objetivo)` antes de mirar si el objetivo es interactivo | D-076 · `row-activation.ts` |
| Fecha de «Registrar abono» se monta encima de Método en el teléfono, y al estrechar el navegador de escritorio no se ve | El `input type=date` nativo de iOS/Android es un `menulist-button` cuyo ancho mínimo ignora `width: 100 %`. Chromium de escritorio y el Pixel 7 de Playwright sí lo respetan. No apiles los campos ni subas el corte: el arreglo es `appearance: none` en `globals.css` | D-139 · I-079 |
| Una medida de color o de tamaño sale distinta cada vez que se ejecuta la prueba | `transition-colors` y la animación de entrada del diálogo: estás midiendo un fotograma intermedio. Espera a que el valor deje de cambiar | I-034 |
| `seller-tickets.spec.ts` (BR-I08) empieza a fallar tras correr la suite varias veces sin `db:reset` | El selector de cliente del diálogo muestra los **primeros 50** cuando no se ha escrito nada en el buscador, y esa prueba no escribe. Cada ejecución que deja clientes nuevos acerca el límite. Una prueba que cree clientes debe borrarlos al terminar | I-035 |
| Una prueba E2E pulsa un botón y **no pasa nada**, pero a mano funciona | El clic cayó entre que el HTML del servidor está pintado —Playwright ya lo cree pulsable— y que React lo hidrató. Reintenta el gesto con `toggleCheckbox` (`fixtures.ts`) o el mismo patrón | `TESTING.md` §5.3 |
| En el teléfono, un toque se pierde en silencio al aparecer una barra o un aviso | `page.touchscreen.tap(x, y)` toca coordenadas de pantalla y no desplaza nada. Usa `locator.tap()`, que lleva el elemento a la vista y espera | `TESTING.md` §5.3 |
| Cambias una regla de asignación o anulación de boletas y la versión masiva no se entera | Desde `0020` la regla vive en `assign_ticket_row` / `cancel_ticket_row`; `assign_ticket` y `cancel_ticket` delegan. Cámbiala ahí, no en las funciones públicas | D-083 |
| Un `setState` dentro de un `useEffect` rompe el lint con «cascading renders» | El compilador de React lo rechaza. Deduce el estado en vez de sincronizarlo, o mueve el `setState` al `.then()` de una promesa | D-085 · `TicketSelectionContext.tsx` |
| Una prueba de boletas falla sola de vez en cuando, con un estado que no pusiste tú | Buscar una boleta por **el número diario solo** no la identifica: puede repetirse en otra combinación (BR-N07), así que `find()` acaba en la boleta de otra prueba. Acota siempre por el **par completo**, que es lo único único en la rifa (BR-N04). Le pasó a `importar-boletas.spec.ts`, cuyos ayudantes contaban —y apuntaban para borrar— por el número diario suelto | I-055 · I-035 |
| Escribes una prueba que afirma un importe o un recuento de una cuenta del seed | No lo fijes a mano. Otras suites venden y cobran boletas de esas cuentas, así que un `$40.000` escrito en la prueba aguanta hasta que alguien reordena los archivos. Lee el valor de la base y compruébalo contra la pantalla: eso comprueba lo que importa —que la pantalla dice lo que el motor calculó— y no depende del orden | `equipo.spec.ts` |
| Encadenas `test:db` y luego `test:e2e` y la segunda se cae a pedazos (decenas de timeouts) | No es un fallo del producto: `test:db` deja la base con las **5.000 boletas** de la prueba de volumen y con usuarios que otras suites desactivan. **Cada** ejecución E2E empieza por `db:reset && seed:local`, también —y sobre todo— si acabas de correr las de base de datos | §7 |
| Ejecutas **una sola** suite E2E y falla con datos que no reconoces | Las E2E crean rifas y las dejan **activas**; el selector de rifa del importador toma la primera activa, que ya no es la del seed. Cualquier ejecución E2E parte de `db:reset && seed:local`, también las de un solo archivo | §7 |
| Una pasada E2E completa falla en **una** prueba tuya, y esa prueba pasa en aislamiento, repetida dos veces y con los archivos que corren antes | **¿Editaste algo mientras corría?** Una pasada dura ~33 min y el servidor de desarrollo recompila al vuelo: tocar un archivo de prueba o de producción a mitad produce un fallo que no se distingue de uno real. Relanza **sin tocar nada** antes de buscar la causa en el producto | D-188 · `TEST_RESULTS` §d.ter |
| El `seed:local` posterior a un `db:reset` deja la base a medias —1 organización, 0 rifas, 0 perfiles— y la suite entera falla | **GoTrue tarda más que Postgres** en arrancar tras reiniciar los contenedores. El síntoma es un error con `code: undefined` al final del seed. Espera a que `curl http://127.0.0.1:54321/auth/v1/health` dé 200 y **vuelve a sembrar**: el seed es idempotente. Cuenta filas antes de creerte un resultado | I-028 |
| Cancelas una pasada E2E, lanzas otra, y la nueva falla desde la **primera** prueba con «element(s) not found» y timeouts de 60 s | **Comprueba que la anterior murió de verdad.** Matar el shell que lanzó `npx playwright test` deja vivo el árbol de procesos: `npx-cli.js` → `@playwright/test/cli.js` → `npm run dev:local` → `next dev`. Con dos pasadas vivas hay **dos suites escribiendo en la misma base y pegándole al mismo servidor**, y los fallos parecen del producto sin serlo. En Windows: `Get-CimInstance Win32_Process -Filter "Name='node.exe'"`, filtra por la ruta del proyecto, `Stop-Process -Force`, comprueba que el **puerto 3000 queda libre** y vuelve a `db:reset && seed:local` | D-169 · I-075 |
| Añades una función nueva —**incluida una de disparador**— y `catalog.test.ts` o `verify:remote` dicen que es ejecutable por `anon` o `authenticated` | PostgreSQL concede `EXECUTE` a PUBLIC en **cada** función nueva, y las *default privileges* de `0015` y `0032` no alcanzan a lo que se cree después. Una función de disparador **no necesita** `EXECUTE`: el permiso se comprueba sobre la TABLA. Revócalo explícitamente en tu migración | I-020 · I-078 · D-170 |
| Una pantalla sigue diciendo el valor viejo después de que otra acción lo cambiara en la base | Un componente cliente que **siembra estado de sus props** no se entera de que la prop cambió. Dale un `key` que contenga el valor del servidor —es lo que documenta React para reiniciar estado— en vez de sincronizar con un efecto | D-170 · D-085 |
| Una prueba lee la base justo después de tocar un control optimista y la encuentra sin escribir | La interfaz pinta la suposición al instante; la escritura llega después. Espera a un texto que **solo** pueda venir del servidor —una fecha, un identificador— antes de mirar la base | D-170 |
| Escribes una URL de prueba con `?search=` y el listado sale entero | El parámetro de búsqueda de las listas paginadas es **`q`**, no `search`. Sin filtrar, una prueba que cuenta filas cuenta media tabla | D-170 |
| Quieres saber si una boleta «tiene pagos» y miras `paid_amount` o `payment_status` | Esas dos dicen el **saldo vigente**, y vuelven a cero al anular un pago (BR-F09) o al corregir un abono a $0 (BR-F17). Si lo que necesitas es el **historial** —como BR-I13, que impide cambiar de cliente una boleta por la que alguien pagó alguna vez—, cuenta filas de `payment_allocations` | D-168 |
| Cambias una regla de «cambiar el cliente de una boleta» y solo tocas el disparador | Hay **dos** puertas y no dicen lo mismo: `tickets_protect_client_change` (BR-I12, pagos **activos**, sobre cualquier UPDATE) y `reassign_ticket_client` (BR-I13, **cero** filas en `payment_allocations` y en `lottery_ticket_matches`). La segunda no esquiva a la primera: es más estricta | D-168 |
| Escribes «anular» en un texto que habla de **liberar** una boleta, o al revés | Son tres verbos distintos y el glosario los separa: **liberar** devuelve la boleta al inventario **con sus mismos números**; **anular** la retira para siempre y **reserva** esa combinación en la rifa (BR-N08); **eliminar** borra una boleta que nunca se vendió. Confundirlos en un texto manda a alguien a hacer lo irreversible | D-169 · BR-I14 · BR-B05 |
| Añades una tercera acción sobre el cliente de una boleta y la metes en las dos `page.tsx` | Va en `TicketClientActions`, que es lo que llena la ranura `action` de `ClientLinkCard` en los dos portales. Y el aviso de por qué NO se puede se escribe **una vez por causa**, no una por acción: lo compone `ticketClientNotice` | D-169 |
| Liberar una boleta te parece «lo mismo que corregir el cliente» y copias sus condiciones | Coinciden en todo menos en una: liberar exige **rifa activa** y corregir el cliente **no**. Liberar devuelve la boleta al inventario para volver a venderla —acto comercial, BR-R08—; corregir repara una identidad ya escrita | D-169 · D-168 |
| Vas a dar visibilidad nueva a un rol y piensas ampliar una política de `SELECT` | Mira antes **quién depende de que esa política signifique lo que significa**. Media docena de consultas del portal del vendedor no filtran por vendedor a propósito, porque `tickets_select` ya lo hacía; ampliarla las habría cambiado todas en silencio. La vía segura es una función `SECURITY DEFINER` que se autorice sola | D-092 |
| Necesitas los números del equipo de un vendedor | `team_sales_summary()` (una fila por integrante, sin N+1) y `team_member_sales(id)`. **No** existen en `v_seller_summary` ni en `listTickets` para un vendedor | D-092 |
| Vas a tocar algo de comisiones | El importe **no se acumula sumando eventos**: es `n × tarifa(n)` recalculado. Si añades un camino que cambie el estado de pago de una boleta, no escribas ledger a mano — deja que el trigger `tickets_sync_commission` recuente | D-094 |
| Una prueba de comisiones falla con un total que no cuadra | Comprueba primero la invariante, que desde `0031` va **por partes**: `SUM(amount WHERE NOT team_movement) = earned` y `SUM(amount WHERE team_movement) = team_earned`. Si las dos cuadran, el error está en la expectativa de la prueba, no en el motor | BR-G10, BR-G22 |
| Una cifra de comisión sube cuando esperabas que bajara (o al revés) en un equipo | Recuerda que los tramos son **retroactivos** y que el vendedor padre recibe `mitad − tarifa` **por cada** boleta: cuando su integrante sube de tramo, el padre cobra MENOS aunque el equipo haya vendido más. No es un error, es BR-G20 + BR-G02 (lo comprueba `E10-07`) | BR-G20 |
| Una prueba tuya le monta equipo a `vendedor1` o `vendedor2` | No lo hagas: son cuentas compartidas y `phase3-admin` comprueba a quién ve un vendedor. Crea tu propio vendedor padre en la suite, o el resultado dependerá del orden de ejecución | I-035 |
| Quieres saber si alguien «ya activó su cuenta» y miras `auth.users` | No hay forma de deducirlo ahí. GoTrue **escribe un hash aleatorio** en `encrypted_password` al verificar el enlace de la invitación, así que esa columna dice «abrió el correo», no «configuró su cuenta». El dato vive en `profiles.activated_at` y lo marca la aplicación | D-097 · BD `E2-02` |
| Cambias el correo de una cuenta invitada y crees que el enlace anterior murió | No murió. Cambiar el correo **no toca** `confirmation_token`: el enlace viejo sigue dando sesión, ya con el correo nuevo. Lo que sí lo invalida es **volver a invitar** —Auth reescribe el token en la misma ranura—, y por eso el cambio de correo pasa siempre por `sendInvitation` | D-097 · BD `E2-10` |
| Vas a dejar que un rol escriba en `profiles` con una política | `authenticated` tiene `UPDATE` sobre **todas** sus columnas (`0009`/`0010`): la política le daría de paso `is_active` y `email`. Usa una función `SECURITY DEFINER` que escriba solo lo que toca | D-097 · BD `E2-08` |
| `test:db` falla en archivos que no tocaste, o un archivo entero sale «skipped» | Busca `tickets_combo_unique` en el log. Un número de boleta sorteado a ciegas choca con los que ya hay, revienta el `beforeAll` y arrastra su archivo; si muere entre el cambio y la restauración del precio de una rifa compartida, la **ejecución siguiente** falla con importes que no cuadran y apunta al sitio equivocado. Los números se buscan libres, no se sortean | I-057 · I-055 |
| Tu `afterAll` borra pagos con el cliente de Supabase y la base se queda llena | `payments_balanced` es un constraint trigger **diferido** y PostgREST manda cada `delete` en su propia transacción: borrar las asignaciones a solas revienta con «El pago no cuadra». El cliente **devuelve** el error en vez de lanzarlo, así que no te enteras. Limpia por `pg` en UNA transacción y comprueba que no quedó nada | I-059 |
| Escribes una cifra de precio («$100.000», `100_000`) en una prueba o en un componente | No lo hagas. Al corregir el precio a $120.000 se cayeron **once** pruebas que no tenían nada roto: comparaban contra un número escrito a mano en vez de contra `raffles.ticket_price` o `sale_price`. Léelo de la base (`raffleTicketPrice(refs)` en E2E) o exprésalo relativo al precio | D-098 |
| Una boleta con $100.000 abonados aparece como «Pagada» | Es una regresión de verdad: con el precio vigente le faltan $20.000. Alguien comparó contra una cifra fija en vez de contra `sale_price`. Lo vigilan la unitaria «CASO CRITICO», BD `E7-07` y una E2E del mismo nombre | D-098 · BR-P07 |
| Cambias el precio de una rifa y alguien cobra distinto de un día para otro | Es lo previsto (BR-G15): quien no está en un equipo cobra **la mitad del precio vigente**, y el trigger `raffles_sync_commission` reajusta también las boletas ya cobradas. Además, una boleta que deja de estar Pagada deja de contar para la comisión | D-096 · D-098 |
| Necesitas saber cuánto rebajó un vendedor y calculas `raffles.ticket_price − sale_price` | Da una cifra falsa en cuanto la rifa cambie de precio, y ya cambió una vez (`0027`): convertiría en «rebaja» ventas hechas al precio correcto y hundiría la comisión de todos a la vez. La rebaja es `base_price − sale_price`, **siempre** | D-099 · BR-P10 |
| Vas a permitir una rebaja mayor y piensas usar la tarifa que cobra hoy el vendedor | La tarifa por tramos **baja sola** al anularse un pago (BR-G06). Con la tarifa alta como límite, esa venta pasada se quedaría en comisión negativa sin que nadie la tocara. El tope es la tarifa **mínima garantizada** | D-099 · BR-G18 |
| Añades un valor a un `enum` en una migración y revienta al usarlo | `alter type … add value` deja el valor inutilizable **hasta que la transacción confirma**. Por eso `0028` no lleva bucle de recálculo: si hace falta uno, va en una migración posterior | D-099 |
| Tocas el motor de comisión y la invariante del ledger deja de cuadrar | La línea de la rebaja se calcula **por resto** (lo que falte para cuadrar), no como «diferencia de rebajas». Es lo que hace que `sum(ledger) = earned` se mantenga por construcción y no dependa de que tres fórmulas sigan siendo consistentes | D-099 · BR-G10 |
| Añades un campo a un diálogo y una prueba reintenta el clic decenas de veces contra un botón «visible y habilitado» | El botón se salía de la pantalla porque `DialogContent` no acotaba su alto. **Resuelto en el componente compartido** (`max-h-[calc(100dvh-2rem)] overflow-y-auto`), así que ya no puede repetirse en ningún diálogo. Lo vigila `tests/e2e/dialogos-alcanzables.spec.ts`, que corre los mismos escenarios en dos tamaños de ventana | D-099 |
| Necesitas que un diálogo concreto sea más bajo o más alto | Pásale su propia clase `max-h-*`: `cn` usa `tailwind-merge`, así que la de quien llama gana sobre la del componente. No hace falta —ni conviene— volver a declarar `overflow-y-auto` | D-099 |
| Cambias una clase de Tailwind **con valor entre corchetes** y en `npm run dev` no pasa nada | La caché de Turbopack se queda con la clase **anterior** y no genera la nueva: la rejilla se ve de una sola columna y parece un error de maquetación. Compruébalo en el CSS generado (`.next/dev/static/chunks/src_app_globals_css_*.css`); si la clase vieja sigue ahí, `rm -rf .next/dev` y reinicia. El `build` de producción sí la genera | D-105 |
| El servidor de desarrollo empieza a devolver **500 en todas las rutas** sin haber tocado nada | Ocurre después de un `Finished filesystem cache database compaction` en el log de Turbopack. Reiniciar `npm run dev:local` lo arregla; no es la aplicación | D-105 |
| Una pantalla de detalle revienta con **«Jest worker encountered 2 child process exceptions, exceeding retry limit»** | **Es el servidor de desarrollo, no la aplicación.** Mira `.next/dev/logs/next-development.log`: la línea anterior dice `⨯ Failed to generate static paths for /seller/tickets/[ticketId]` —y también `for /seller/clients/[clientId]`, o cualquier otra—, que es el **grupo de procesos de desarrollo** de Next. Cae por rutas distintas a la vez, así que no es de la pantalla que estabas mirando. **Reiniciar `npm run dev:local` lo arregla.** No puede pasar en producción: `next start` corre en **un solo proceso**, `jest-worker` no aparece en `.next/server/`, y esta aplicación **no tiene ni un `generateStaticParams`** —el build marca todas las rutas `ƒ Dynamic`— | I-098 |
| Corres las E2E contra `next start` en local y **todas** fallan en el login | No es del código: la aplicación servida en modo producción sobre `http://localhost` no completa el inicio de sesión del arnés. Se comprobó con una suite **ajena** (`navegacion.spec.ts`), que falla igual. Las E2E se corren contra `npm run dev:local`, como dice `playwright.config.ts` | I-098 |
| Un texto de una imagen de `ImageResponse` sale con un hueco de más detrás de una palabra («RESULTADOS␣␣DE») | Satori mide cada tramo entre puntos de corte **sin** interletraje y lo dibuja **con** él. Los espacios van como U+00A0 —la constante `NBSP` de `WeeklyResultsImage.tsx`— y las líneas las parte el código, midiendo con la fuente | D-195 · `ARCHITECTURE` §8.25 |
| `ImageResponse` falla con `u2 is not iterable` o con `Unsupported image type: image/webp` | Satori no decodifica WebP: solo PNG, APNG, JPEG, GIF y SVG. El fondo va en JPEG | D-195 |
| Una imagen de `ImageResponse` tarda de más, o falla sin red, cuando el texto trae un emoji o un símbolo raro | `@vercel/og` descarga de Google Fonts o de Twemoji el glifo que la fuente no tiene. Quita antes los caracteres sin glifo, como `raffleNameForImage` | D-195 |
| Un icono de `lucide-react` no aparece dentro de una imagen de `ImageResponse` | Sus componentes son `forwardRef` y leen un contexto: Satori no los pinta. Usa su `__iconNode` (`weekly-results/image/icons.ts`) | D-195 |
| `ImageResponse` contesta 200 con un PNG cortado cuando falla el render | Responde en cuanto se crea y dibuja mientras envía. Lee el PNG entero con `arrayBuffer()` antes de contestar, como `render.ts` | D-194 |
| Una E2E que relee una imagen `blob:` con `fetch` falla con `Failed to fetch` | La CSP no admite `blob:` en `connect-src`, y no debe. Compara contra el cuerpo de la respuesta, con `page.waitForResponse` | `TESTING` §4.9 |
| `tsc --noEmit` falla con `Expression expected` o `Unterminated template literal` en `.next/dev/types/routes.d.ts` o `validator.ts` | Son tipos que genera `next dev`, y pueden quedar escritos a medias durante una pasada E2E. `tsconfig.json` los incluye, pero **no son código del proyecto**: borra `.next/dev/types` y `next dev` los vuelve a generar | `TEST_RESULTS` 2026-09-13 |
| Una página que lee con `rpc()` responde 500 por un `504 Gateway Timeout` o un `502` pasajero de Supabase | `postgrest-js` solo reintenta **GET, HEAD y OPTIONS** ante **503 y 520**, y `rpc()` va por POST. Si la lectura es de solo lectura, envuélvela en `retryTransientReadOnce` (`features/catalog/read-retry.ts`); nunca reintentes una escritura | D-196 · I-114 |
| Creas un `error.tsx` y su «Reintentar» no recupera nada tras un fallo del servidor | En Next 16, `reset()` limpia el error y repinta **sin volver a pedir la pantalla**. Usa `RetryButton` (`components/feedback/`), que llama a `retry()` | D-196 |
| Quieres ver la página de error general **en local** y `docker stop supabase_rest_Rifas` te manda al login con «Tu cuenta está inactiva» | Es **I-115**: la guarda cierra la sesión si no puede leer la membresía. Rompe solo la lectura de la pantalla: `ALTER VIEW public.v_client_balances RENAME TO v_client_balances_verif; NOTIFY pgrst, 'reload schema';` y abre `/seller/clients` con la sesión de un vendedor —`/owner/clients` ya no existe (D-198)—. **Devuélvela** con el `RENAME` inverso y otro `NOTIFY` | D-196 · I-115 |
| Una E2E cuenta las peticiones del PNG de «Resultados de la semana» y en `next dev` salen **dos** | El modo estricto de React (`reactStrictMode: true`, `next.config.ts`) ejecuta el efecto dos veces al montar: la primera sale **abortada** y la segunda responde 200, 1 ms después. En producción es una. No compares con 1: mide antes y después de la acción que no debe pedirla | D-197 · `TESTING` §4.9 |
| `getByLabel('Mensaje para tu grupo')` falla por modo estricto en «Resultados de la semana» | La sección y el área de texto **comparten nombre accesible**: el área se nombra con el título de la sección por `aria-labelledby`, así que resuelve a **dos** elementos (medido). Usa `getByRole('textbox', { name })` | D-197 |
| Regeneras `database.types.ts` y el `diff` marca el archivo **entero**, o aparecen `\| null` perdidos | Son dos cosas. El árbol de trabajo tiene CRLF (`core.autocrlf`) y la CLI escribe LF: compara con `diff --strip-trailing-cr`. Y la CLI 2.111.0 **quita `\| null`** en retornos `TABLE` de tres funciones que ya existían y reformatea un `Args`: **eso no se aplica nunca** | D-197, Decisión 8 · `TEST_RESULTS` 2026-09-11 |
| Una migración **retira** columnas o cambia la firma de una RPC, y «aplica solo los bloques nuevos» deja el archivo mal | Esa receta vale cuando la migración **solo añade**. Con borrados y cambios reales hay que aceptarlos y **devolver a mano** lo que estropea la CLI: se filtra por lo que habla de tu materia y **se revisa lo que quedó fuera**, porque un campo nuevo con un nombre neutro —`starts_on`— no lo reconoce ningún filtro | D-201 · `TEST_RESULTS` 2026-09-15 |
| El personal lee `tickets`, `clients` o `payments` y recibe **cero filas** | Desde D-198 (`0057`) las políticas de la cartera son **solo del vendedor**. El personal lee por las siete funciones `admin_*`; en la aplicación, por `features/tickets/admin-queries.ts`. **No amplíes `tickets_select`**: es justo la puerta que se cerró | D-198 · `SECURITY` §4.19 |
| Una prueba llama a `void_payment`, `match_ticket_import_clients` o `import_tickets_with_clients` con una sesión y recibe `42501` | Están **dormidas**: sin `EXECUTE` para `authenticated`. Para ejecutar su cuerpo con la identidad de alguien usa `asProfile` (`tests/db/helpers.ts`) o `voidPaymentAsStaff` (`tests/e2e/db-setup.ts`): prueban la regla, **no la RLS**. Y la importación con clientes se detiene igual en la primera fila con cliente, porque vende por `assign_ticket_row`, que ya es solo del vendedor | D-198 · I-119 |
| `verify:remote` falla en «RPC de cartera del personal», «Proyecciones administrativas» o «Políticas sobre `audit_logs`» | Espera `0057` aplicada, que el proyecto real tiene desde el 2026-09-15: si vuelve a fallar, alguien la revirtió o el proyecto es otro. **No despliegues el código sin la migración ni la migración sin el código**: el portal administrativo llama a funciones que sin ella no existen | D-198 · I-118 |
| Una E2E busca un valor de la cartera en lo que recibe el navegador y falla con una cifra que «no está» | Una cifra sin límites aparece dentro de un uuid o del nombre de un fragmento. Usa `secretosEn` de `tests/e2e/privacidad-escenario.ts`, que pone límites a los dos lados, y excluye lo que la propia prueba escribió: el término de búsqueda, el id de la URL | D-198 · `TESTING` §4.10 |
| `/owner/clients` o `/owner/payments` responde 307 al login en vez de 404 | Es sin sesión: el proxy exige sesión antes de resolver la ruta. Con sesión, de cualquier rol, responde 404 | D-198 |
| Una E2E no puede pulsar un control porque `<nextjs-portal>` «intercepta los clics» | Casi siempre es el **indicador de `next dev`**, la «N» de la esquina superior izquierda (D-106), encima del control. Con la barra lateral cerrada tapa el centro de «Abrir el menú» —`[22, 22, 32, 32]` sobre `[10, 10, 36, 36]`—, y solo pasa el clic que llega antes de que Next la dibuje: la prueba pasa o falla según lo que tarde la pantalla. En producción no existe. **Usa `hideNextDevUi` o `activate` de `tests/e2e/cabecera-helpers.ts`** —la primera no ocultaba nada hasta el 2026-09-15, porque ponía el `display: none` en línea; ahora es una regla de hoja de estilos—; no la muevas de esquina: abajo tapa la barra del teléfono y arriba a la derecha, la campana y el menú de usuario. Aparte, no toques `src/` con una E2E corriendo: un recompilado a medias saca el panel de errores | D-106 · D-198 · `TEST_RESULTS` 2026-09-14 |
| Añades al proxy otra respuesta —una redirección, un `rewrite`, un 401— y a alguien «se le cierra la sesión» o `/login` repite `Invalid Refresh Token` | Toda respuesta NUEVA nace sin lo que Supabase escribió en `setAll`. Aplícale `applySessionWrites(respuesta, sessionWrites)`: cookies con sus opciones —borrados y fragmentos incluidos— y `Cache-Control`, `Expires` y `Pragma` | D-236 · I-174 |
| Una prueba unitaria que crea un cliente de Supabase falla con «Node.js 20 detected without native WebSocket support» | `supabase-js` exige `WebSocket` al crearse; el servidor de Next lo define en Node 20 y Vitest no. En el entorno `node`, defínelo con `ws` | `tests/unit/session-proxy.test.ts` |
| Toda la API local responde **423 `RIFAS_PAUSA`** y la aplicación manda a `/mantenimiento` | Quedó una pausa cerrada: una pasada de `maintenance-pause.test.ts` o de `pausa-publicacion.spec.ts` cortada a la fuerza. `npx tsx scripts/maintenance-pause.ts estado --local`; para quitarla, abrirla y `retirar`, o `db:reset` | D-239 · `TESTING` §4.13.b |
| `db push` de dos migraciones termina en error y das por hecho que no cambió nada | La CLI confirma **cada archivo**: la primera puede quedar aplicada (I-186). `scripts/earning-recovery-check.ts` dice el estado leyendo historial y esquema; `--dry-run` enseña qué falta | D-239 · `RUNBOOK` §10.4 |
| Restauras un respaldo con `DROP SCHEMA public CASCADE` y las filas cuadran | Se llevó el dueño y el USAGE de PUBLIC del esquema, los privilegios por defecto de `supabase_admin` y las concesiones de `pg_trgm`; y vaciar sin apartar los de `postgres` **ensancha** privilegios (I-188). El procedimiento es el de `RUNBOOK` §5.2 | D-239 · I-183 |
| `abrir` se niega con «no son pareja» | El commit que dices servir trae otra última migración que la que tiene la base: el puente no abre sobre la `0079`. Es la protección, no un fallo | D-239 · `RUNBOOK` §10.2 |
| En el árbol de trabajo del puente, `admin-privacy.test.ts:283` falla con dos textos que se ven iguales | I-171: `eligibility.ts` sale con CRLF en un árbol de trabajo nuevo. Bórralo y `git -c core.autocrlf=false checkout HEAD -- <ese archivo>` (sin borrarlo, Git no lo reescribe) | I-171 · D-239 |
| Una migración «solo aditiva» deja a los vendedores sin poder guardar unos segundos | La CLI aplica el archivo **sentencia a sentencia** dentro de una transacción, y una llave foránea hacia una tabla viva bloquea sus **escrituras** hasta confirmar (leer, no). Medido en la `0080`: con las llaves dentro de cada `create table`, una escritura de boletas esperó **5,9 s** —`authenticated` corta a los 8 s—; con ellas **al final** del archivo, **288 ms**. Mídelo con un bucle que escriba en la tabla durante el `db push` | D-241 · `RUNBOOK` §11.0 |
| `pausa-publicacion.spec.ts:185` («al abrir… cada quien sigue donde estaba») falla en la batería completa y pasa sola | Se hizo un **commit durante la corrida**. `next.config.ts` inyecta el identificador de `HEAD` al arrancar el servidor, y la prueba pide a `abrir` que compruebe que el sitio sirve el build de `HEAD` **de ahora**: con otro commit ya no es el mismo. No es un fallo del producto. Durante la E2E completa no se edita `src/` **ni se hace commit** | D-241 · `TEST_RESULTS`, D-241 |
| Al registrar la historia del cierre, una entrega real se rechaza con «No puedes confirmar más de $…: es lo que falta por recibir.» | La cuenta solo suma boletas **pagadas por completo**: esa entrega incluía abonos de boletas sin terminar, o era el dinero bruto con la ganancia devuelta después (I-197). **No se recorta ni se registra el neto**: se para y lo decide el dueño | D-242 · `RUNBOOK` §11.2 |
| Reorganizas el equipo de un vendedor a cargo desactivado y después su integrante «entrega» al nuevo | Con hechos sin registrar, reorganizar atribuye la entrega al vendedor a cargo **nuevo**, que no la recibió, y deja al anterior con saldo a su favor teniendo el dinero (Z12-01); y un premio de su integrante que pagó él ya no se le puede atribuir (Z12-03). Se registra **antes**: si ya está desactivado, se le reactiva un momento para que registre lo que recibió, y el personal registra lo que él pagó (BR-Z21, Z12-02). El personal no puede hacerlo por él, a propósito | I-196 · D-242 |
