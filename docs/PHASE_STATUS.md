# ESTADO DE LAS FASES

Estado del producto y registro de lo entregado por fase. El relevo del último agente, el arranque y
las advertencias operativas viven en [`HANDOFF.md`](HANDOFF.md); no se duplican aquí.

- **Actualizado:** 2026-12-02, por la tarde: **V2-P-15, contrato definitivo del traspaso de clientes y boletas, sin implementar** (sin migraciones, push ni despliegue): ganancia proporcional al dinero cobrado solo en boletas heredadas, rebaja para quien la dio, heredadas fuera de los tramos, pagadas solo con cambio de contacto; una migración sobre los motores de siempre. Quedan cuatro preguntas: `purchase-sales-v2/V2-P-15_SPEC.md` §9 y `PENDING_DECISIONS.md`, Parte 6.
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
- **Antes:** 2026-11-30, revisión final de V2.2 preparada — las verificaciones de I-231 con E2E (`checkout-v22`,
  10/10) y un defecto corregido (sesión vencida antes de reservar); análisis de devolver con el pago declarado
  (**I-232**, propuesta **`V2-P-18`**, sin aplicar). P02.1 sigue en **`READY_FOR_REVIEW`**; P03 sin autorizar.
- **Antes:** 2026-11-30, **P02.1 Final Refinement V2.2 — Checkout & Seller Experience, SOLO EN LOCAL**
  (encargo del dueño «RIFAS — P02.1 FINAL REFINEMENT»; **D-279**, BR-Y87..BR-Y91; **sin migración**; sin push ni
  despliegue): el **Checkout Layout** del comprador —Selección · Tu cuenta · Pago, igual con sesión y sin ella; login,
  registro, recuperación y activación dentro de «Tu cuenta»; «Continuar al pago», la única acción que reserva, con la
  revalidación de precio y disponibilidad; «Realiza tu pago» en el mismo layout— y el refinamiento del vendedor
  —resumen por contenedor, boleta en tres zonas, menú de la boleta anclado / hoja inferior y encabezado con la fecha
  de la compra y su plazo—. P02.1 sigue en **`READY_FOR_REVIEW`**; P03 sin autorizar. Detalle en
  `purchase-sales-v2/PHASE_STATUS.md` y `TEST_RESULTS`, «P02.1 Final Refinement V2.2».
- **Antes:** 2026-11-30, revisión de P02.1 — **`V2-P-16` resuelta por el dueño** (D-278: la flecha de BR-X09 junto al
  título en «Confirmar venta», «Registrar abono» y «Compartir boletas», con destino de contexto y aviso de salir sin
  guardar, BR-Y86; **sin migración**); **I-229 analizado**: necesita la migración `0094`, propuesta `V2-P-17` sin aplicar;
  I-230 nueva. Entorno de revisión preparado sobre la base habitual (`0093`) sin escribir datos. P02.1 sigue en
  **`READY_FOR_REVIEW`**; P03 sin autorizar. Ver `TEST_RESULTS`, «Preparación de la revisión manual de P02.1».
- **Antes:** 2026-11-29, P02.1 de V2 — **Seller Experience Refinement, SOLO EN LOCAL** (encargo del dueño
  «RIFAS — P02.1»; D-277; **sin migración**; sin push ni despliegue): «Confirmar venta», «Revisa la venta», «¡Venta
  confirmada!», «Compartir boletas» y «Registrar abono» siguen los HTML `Rifas_Seller_Experience_V2_1`, con los primeros
  patrones reutilizables (`purchase-sales-v2/ARCHITECTURE.md` §11) y dos reglas nuevas que el dueño fijó: el precio de
  venta individual **siempre visible** en la boleta (BR-P14) y los montos por boleta como **única fuente** del dinero
  (BR-Y79..BR-Y85). **`READY_FOR_REVIEW`**: no se marca `VERIFIED` sin la aprobación visual y funcional del dueño.
  **(1)** Ver `purchase-sales-v2/PHASE_STATUS.md`, «P02.1». **(2)** `TEST_RESULTS`, «P02.1». **(3) Migraciones:** ninguna;
  QA y local habitual siguen en `0001`–`0093`; producción, `0001`–`0084`. **(4)** Sin variables nuevas. **(5)** `V2-P-16`
  (volver con texto o con flecha), I-229, I-228 y las pruebas físicas. **(6)** `purchase-sales-v2/HANDOFF.md`.
- **Antes:** 2026-11-29, revisión manual de P02 — **la `0092` y la `0093` en la base local habitual** (D-276),
  autorizadas por el dueño, con respaldo nuevo probado en un entorno aislado y sin que cambiara ningún dato existente
  (`TEST_RESULTS`, «Revisión manual de P02»). `V2-P-15` resuelta de forma provisional: la protección se mantiene y el
  procedimiento excepcional queda para antes de producción. P02 sigue en `READY_FOR_REVIEW`; P01, `VERIFIED` con sus
  pruebas físicas pendientes. QA y local habitual, `0001`–`0093`; producción, `0001`–`0084`.
- **Antes:** 2026-11-29, P02 de V2 — **P02 de «Purchase & Sales Experience V2»: la experiencia unificada del
  vendedor, SOLO EN LOCAL** (encargo del dueño; D-275; migración `0093`, **solo en la pila de QA**; sin push ni
  despliegue). Estado: **a la espera de la revisión del dueño**. El registro completo vive en
  [`purchase-sales-v2/PHASE_STATUS.md`](purchase-sales-v2/PHASE_STATUS.md). **(1) Funcionalidades:** «Ventas pendientes»
  con contador; el editor de pago y una confirmación atómica; el cliente resuelto solo; «No encuentro el pago» y el
  reenvío del comprobante; cuentas para abonar con el catálogo cerrado; límites en una política (BR-Y68..BR-Y78).
  **(2) Pruebas:** `verify` ✅ (2.505 unitarias); `test:db` ✅ 72 archivos, 1.783 + 1 omitida; E2E completa 1.145/1.147 —`ventas-por-fecha:163`, tope fijo de la prueba, corregido; `pausa-publicacion:185`, que exige el commit: repetida después del commit `849a6d1`: **4/4**—; reverso de la `0093` ensayado. Detalle y errores en `TEST_RESULTS.md`. **(3) Migraciones:** `0093_purchase_experience_v2_seller`. QA, `0001`–`0093`; local
  habitual, `0001`–`0091`; producción, `0001`–`0084`. **(4) Variables de entorno:** ninguna nueva. **(5) Problemas que
  permanecen:** I-229 (nueva), I-228, I-227, I-224; R-04. **(6) Antes de empezar:** `purchase-sales-v2/HANDOFF.md`.
- **Antes:** 2026-11-29, cierre de P01 — **P01 de «Purchase & Sales Experience V2», `VERIFIED`: aprobada por el
  dueño tras su prueba manual, con el seguimiento tras avisar del pago y la desactivación segura de vendedores**
  (D-274; migración `0092`, **solo en la pila de QA**; sin push ni despliegue). **(1) Funcionalidades:** tras «Enviar
  comprobante por WhatsApp» el comprador queda en el detalle de su compra, que dice «¿Qué sucede ahora?» (BR-Y67).
  Desactivar a un vendedor ya no libera boletas de un pago avisado: la base lo impide con dinero por verificar, cancela
  las compras sin pago, y el Dueño puede suspender con motivo (BR-Y59..BR-Y66). **(2) Pruebas:** `verify` ✅ (**2.487**
  unitarias); `test:db` ✅ **72 archivos, 1.779 + 1 omitida**; E2E del comprador y del personal ✅; E2E completa, al
  cerrar P02. **(3) Migraciones:** `0092_safe_seller_deactivation`. QA, `0001`–`0092`; local habitual, `0001`–`0091`;
  producción, `0001`–`0084`. **(4) Variables de entorno:** ninguna nueva. **(5) Problemas que permanecen:** I-228
  (compras de un vendedor que sigue suspendido, `V2-P-15`), I-226, I-224, I-227 y las pruebas físicas pendientes.
  **(6) Antes de empezar:** `purchase-sales-v2/HANDOFF.md`. **P02 está autorizada y en curso.**
- **Antes:** 2026-11-29, después del cierre — **Revisión local de P01: la `0091` en la base local habitual, y la
  dirección de la desactivación segura** (encargo del dueño; D-273; sin migración nueva, push ni despliegue). **El
  producto no cambió** respecto a la entrada siguiente y **P01 sigue a la espera de la revisión del dueño**. La base
  habitual pasó de la `0090` a la `0091` con un respaldo físico probado en un entorno aislado y sin que cambiara
  ningún dato (`TEST_RESULTS`, «la `0091` en la base local habitual»). El dueño aprobó la dirección de `V2-P-14`
  —BR-Y59 a BR-Y62, **sin implementar**—; la propuesta (`purchase-sales-v2/SAFE_DEACTIVATION.md`) y las decisiones
  pendientes explicadas (`purchase-sales-v2/PENDING_DECISIONS.md`) esperan su revisión. Local habitual, `0001`–`0091`;
  producción, `0001`–`0084`.
- **Antes:** 2026-11-29, al final — **P01 de «Purchase & Sales Experience V2»: la experiencia unificada del
  comprador, SOLO EN LOCAL** (encargo del dueño, autorizado al cerrar P00; D-272; migración `0091`; sin push ni
  despliegue, y sin fase ni etiqueta del plan original). Estado: **a la espera de la revisión del dueño**. Los seis
  puntos de `CLAUDE.md` §34.3, en corto; el registro completo vive en
  [`purchase-sales-v2/PHASE_STATUS.md`](purchase-sales-v2/PHASE_STATUS.md):
  **(1) Funcionalidades:** para el comprador una solicitud es una **compra** con seis etapas; «Mis boletas» es su
  centro; «Continuar al pago» lleva a «Realiza tu pago», donde avisar del pago lo **declara** sin mover dinero y
  protege las boletas durante un plazo de revisión de 24 h, configurable por rifa; vencido, «Requiere atención» y nada
  se libera solo; cancelar mientras no ha pagado, reintentar una compra vencida, avisar de un abono y límites contra
  el abuso (BR-Y46..BR-Y58). **El vendedor sigue en «Carritos», sin cambios: es P02.**
  **(2) Pruebas:** `verify` ✅ (**2.477** unitarias); `test:db` ✅ **72 archivos, 1.772 + 1 omitida**; E2E completa
  ⚠️ **1.129/1.134** —I-090, I-148, I-222, I-227 (nueva, anterior a P01) y `pausa-publicacion` antes del commit; **después del commit `06a4de4`, 4/4**—;
  suites nuevas: base 27/27 y E2E 21/21; reverso de la migración ensayado; 84 capturas en siete anchos. Detalle en
  `TEST_RESULTS`, «P01».
  **(3) Migraciones:** `0091_purchase_experience_v2_buyer` (nueva), **solo en la pila de QA**. Base local habitual,
  `0001`–`0090`; producción, `0001`–`0084`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-226 (lo que P01 deja para después), I-224 (acotada), I-227, I-219, I-220 e I-223;
  decisiones del dueño pendientes: V2-P-04, 06, 07 y 09 a 14.
  **(6) Antes de empezar:** `purchase-sales-v2/HANDOFF.md` §2 y §3.
- **Antes:** 2026-11-29 — **P00 de «Purchase & Sales Experience V2»: auditoría y plan, solo documentación**
  (encargo del dueño; D-270; sin migración, push ni despliegue, y sin fase ni etiqueta del plan original). **El
  producto no cambió:** su estado es el del 2026-11-23, que sigue abajo. El estado de las fases P00–P04, con los
  seis puntos de `CLAUDE.md` §34.3 para P00, vive en
  [`purchase-sales-v2/PHASE_STATUS.md`](purchase-sales-v2/PHASE_STATUS.md). Verificación: `npm run verify` ✅ (125
  archivos, 2.455 unitarias, compilación); `test:db` y E2E **sin ejecutar**, porque la base local tiene datos de
  revisión del dueño y no se reinicia sin su decisión (`V2-P-08`).
- **Actualizado:** 2026-11-23, al final — **D-269, SOLO EN LOCAL: compartir la boleta promocional, la Entrega 3 de
  `BUYER_CHECKOUT_DELIVERIES.md`** (encargo del dueño; migración `0090`; sin push ni despliegue, y sin fase ni
  etiqueta nuevas). Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** al confirmar una solicitud, el vendedor ve arriba lo que se guardó en esa operación y, si
  asignó al menos una boleta, «Preparar para compartir»: la imagen con las boletas que el cliente tiene hoy con él en la
  rifa, un mensaje que puede cambiar para ese envío y el enlace a «Mis boletas» del portal —solo si el cliente tiene
  cuenta de comprador vinculada—, y compartir imagen y mensaje, solo la imagen, o descargar, copiar y abrir WhatsApp,
  según el dispositivo. Lo mismo desde la ficha del cliente. Una respuesta perdida se recupera sin repetir la venta, un
  doble clic guarda una vez, y el ingreso conserva los filtros del enlace (BR-Y41..BR-Y45; I-220 punto 9 resuelto).
  **(2) Pruebas:** base nueva **7/7** (comprobación inversa: 6 fallan sin la función); unitarias nuevas **41**; `verify` ✅ (**2.455**); `test:db` ✅ **71/71 archivos, 1.745 + 1 omitida**; E2E nuevas **11/11**; E2E completa **1.124/1.128** —I-179, I-148 e I-090, anteriores, y `pausa-publicacion` antes del commit—; revisión visual a 320, 412 y 1280 px. Detalle en `TEST_RESULTS`, «D-269».
  **(3) Migraciones:** `0090_client_portal_access` (nueva): `seller_client_portal_status`, de solo lectura. Local,
  `0001`–`0090`; producción, `0001`–`0084`.
  **(4) Variables de entorno:** ninguna nueva; el enlace usa `NEXT_PUBLIC_SITE_URL`, como siempre.
  **(5) Problemas que permanecen:** I-223 (10)–(12) —sin probar en un teléfono ni en WhatsApp reales, sin enlace con el
  vínculo rechazado, el detalle de la solicitud con la bandera apagada—; I-219 e I-220.
  **(6) Antes de empezar:** leer `HANDOFF` §1.a, `BUYER_CHECKOUT_DELIVERIES.md` y `TESTING` §4.23.
- **Antes:** 2026-11-23, después — **D-268, SOLO EN LOCAL: la boleta promocional, la Entrega 2 de
  `BUYER_CHECKOUT_DELIVERIES.md`** (encargo del dueño; migración `0089`; sin push ni despliegue, y sin fase ni
  etiqueta nuevas). Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** cada rifa tiene su boleta promocional en versiones: el Dueño, desde la ficha de la rifa,
  crea la primera desde la plantilla «Boleta morada», cambia tres textos y tres imágenes, la previsualiza con datos de
  ejemplo (1, 3 o 5 boletas), descarga el ejemplo, la activa —queda bloqueada— y la duplica para cambiarla. El vendedor
  prepara y descarga la imagen **real** de cada cliente suyo desde su ficha: hasta tres boletas asignadas, con todos sus
  números, y «Tienes K boletas más» con el aviso del portal. Sin dinero, sin datos del cliente y sin tocar ventas ni
  pagos (BR-Y33..BR-Y40). La real no la genera el personal, que no ve la cartera (D-198, D-268 Decisión 1).
  **(2) Pruebas:** base nueva **20/20** (comprobación inversa: 7 fallan sin las reglas); unitarias nuevas **42**;
  `verify` ✅ (**2.414**); `test:db` ✅ **70/70 archivos, 1.738 + 1 omitida**; E2E nuevas **6/6**; E2E completa **1.113/1.117**; evidencia visual con
  la maqueta y a 320, 412 y 1280 px. Detalle en `TEST_RESULTS`, «D-268».
  **(3) Migraciones:** `0089_raffle_promo_posters` (nueva): tres tablas solo por funciones, diez RPC, siete internas y
  la capacidad `raffles.promo.manage`. Local, `0001`–`0089`; producción, `0001`–`0084`.
  **(4) Variables de entorno:** ninguna nueva; `next.config.ts` sube el límite de las Server Actions a 4,5 MB.
  **(5) Problemas que permanecen:** I-223 (lo que la entrega deja fuera, incluida la imagen real para el personal);
  I-219 e I-220. Sin probar en un teléfono físico ni con un lector de pantalla real. La Entrega 3 llegó después (D-269).
  **(6) Antes de empezar:** leer `HANDOFF` §1.a y `BUYER_CHECKOUT_DELIVERIES.md`.
- **Antes:** 2026-11-23 — **D-267, SOLO EN LOCAL: «Cómo pagar», la Entrega 1 de
  `BUYER_CHECKOUT_DELIVERIES.md`** (encargo del dueño; migración `0088`; sin push ni despliegue, y sin fase ni etiqueta
  nuevas). Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** el detalle de la solicitud del comprador enseña las cuentas activas del vendedor, en su
  orden, con un botón por cuenta que copia solo el dato —celular, número de cuenta, llave o identificador—, mientras la
  solicitud está Nueva y el catálogo abierto; en los demás estados dice lo que corresponde sin invitar a transferir, y
  cambia al vencer la reserva con la pantalla abierta. La base da las cuentas por la solicitud (`buyer_request_payment_accounts`),
  sin la etiqueta privada. Copiar y escribir por WhatsApp no registran nada (BR-Y31, BR-Y32).
  **(2) Pruebas:** base nueva **16/16** (con comprobación inversa); unitarias nuevas **23/23**; `verify` ✅ (**2.363**);
  `test:db` **1.718 + 1 omitida**; E2E nuevas **15/15**; E2E completa **1.105/1.111** —los seis explicados: I-075,
  I-090, I-148 (también `:164`, anterior), I-222 nueva y `pausa-publicacion` antes del commit—; recorrido en el
  navegador a 1280 y 320 px. Detalle en `TEST_RESULTS`, «D-267».
  **(3) Migraciones:** `0088_buyer_request_payment_accounts` (nueva): una función de lectura con sus privilegios. Local,
  `0001`–`0088`; producción, `0001`–`0084`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-219 e I-220 —con (8) cuentas en una solicitud atendida en parte, para después, y
  (9) el aviso de recién enviada se pierde al ingresar desde la dirección—. Sin probar en un teléfono físico ni con un
  lector de pantalla real. De las pruebas: I-148 alcanza también a `premios-ganados:164` (anterior) e I-222. Las entregas 2 y 3, pendientes.
  **(6) Antes de empezar:** leer `HANDOFF` §1.a y `BUYER_CHECKOUT_DELIVERIES.md`.
- **Antes:** 2026-11-05, más tarde — **D-266, SOLO EN LOCAL: el carrito de quien todavía no ingresó,
  rediseñado** (encargo del dueño con una propuesta visual; sin migración, push ni despliegue, y sin fase ni etiqueta
  nuevas). Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** `/catalogo/{slug}/carrito` sin sesión enseña qué se eligió —con los números de cada rifa—,
  cuánto cuesta, cómo seguir —crear la cuenta o ingresar, por los recorridos de siempre— y que la reserva empieza al
  enviar; «Quitar» con «Deshacer» en su sitio y anunciado; el vacío sin camino a enviar; barra inferior en el teléfono.
  **(2) Pruebas:** unitarias **12/12**; E2E nuevas **10/10** y relacionadas **101/101**; `verify` ✅ (**2.340**);
  `test:db` **1.702 + 1 omitida**; recorrido en el navegador a 1280, 914 y 320 px. Detalle en `TEST_RESULTS`, «D-266».
  **(3) Migraciones:** ninguna nueva. Local, `0001`–`0087`; producción, `0001`–`0084`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-219 e I-220, del portal. Sin probar en un iPhone ni con un lector de pantalla real.
  **(6) Antes de empezar:** leer `HANDOFF` §1.a.
- **Antes:** 2026-11-05 — **D-265, SOLO EN LOCAL: el correo del registro del comprador y los filtros de «Mis
  boletas» y «Mis solicitudes»** (migración `0087`; encargo del dueño; sin push ni despliegue, y sin fase ni etiqueta
  nuevas). Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** el registro pide siempre el correo —con una sesión del personal abierta ya no salta a
  «Activar», la nombra— y «Activar» enseña el correo que usará; un correo es una sola cuenta de comprador, también con
  dos registros a la vez; «Mostrar» dice Mis boletas actuales · Historial de boletas · Todas, y «Estado» de las
  solicitudes, Todas · Pendientes · Finalizadas, agrupado en la base antes de paginar (I-221).
  **(2) Pruebas:** reproducido con el código anterior (E2E); BY-39 falla sin la `0087`; `verify` ✅ (**2.328**
  unitarias); `test:db` **1.702 + 1 omitida**; E2E pertinentes **73/74**, el fallo es I-106 —medido en A/B, 15/20 con
  `HEAD` y 14/20 con el cambio—; `pausa-publicacion` **4/4** con la `0087` en un commit; los datos de revisión del
  dueño, devueltos con 0 diferencias. Detalle en `TEST_RESULTS`, «D-265».
  **(3) Migraciones:** `0087_buyer_requests_pending_group.sql` —reemplaza el cuerpo de `buyer_requests_list` con el
  grupo `pending`—, solo en local. Local, `0001`–`0087`; producción, `0001`–`0084`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-219 e I-220, del portal; I-106, la prueba frágil del catálogo; la cuenta de
  comprador de `owner@demo.test` que dejó la revisión del 2026-11-01 sigue en la base local de revisión, sin tocar.
  **(6) Antes de empezar:** leer `HANDOFF` §1.a.
- **Antes:** 2026-10-26, más tarde — **I-218 corregida SOLO EN LOCAL** (migración `0086`; encargo del dueño; sin
  push ni despliegue, y sin fase ni etiqueta nuevas). Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en una rifa de un solo número, el catálogo interno de los apartados enseña las boletas libres,
  las del vendedor y las que tiene apartadas, y se pueden apartar desde la pantalla.
  **(2) Pruebas:** G6-02 falla sin la `0086` y pasa con ella; `raffle-number-groups` 36/36; `test:db` **1.698 + 1
  omitida**; E2E del inventario común y de la rifa de un número **13/13**; comprobado en el navegador. Detalle en
  `TEST_RESULTS`, «I-218».
  **(3) Migraciones:** `0086_inventory_catalog_single_number.sql` —reemplaza el cuerpo de `seller_inventory_tickets`—,
  solo en local. Local, `0001`–`0086`; producción, `0001`–`0084`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-218 sigue abierta en producción; la `0086` va después de la `0085`. Siguen I-219 e
  I-220, del portal.
  **(6) Antes de empezar:** leer `HANDOFF` §1.a.
- **Antes:** 2026-10-26 — **D-263 y D-264, SOLO EN LOCAL y apagado por omisión: el portal del comprador**
  (migración `0085`; encargo del dueño; sin push, despliegue ni cambios en producción, y sin fase ni etiqueta nuevas).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** la cuenta de comprador —registro, ingreso con «Correo o celular», confirmación del correo,
  recuperación, activación de una identidad interna y «Mi cuenta»—; el carrito del catálogo, también sin sesión; el
  envío como solicitud con reserva de 15 minutos, configurable por el Dueño; «Mis boletas», «Mis solicitudes» y las
  compras anteriores con la aceptación del comprador; «Carritos» del vendedor, con asignar sin abono, con abono o con el
  pago completo, devolver o dejar pendiente, en operaciones atómicas e idempotentes; la campana y el push al vendedor.
  Todo detrás de `RIFAS_BUYER_PORTAL=on` y de la bandera `buyer_portal` (BR-Y01..BR-Y30).
  **(2) Pruebas:** `test:db` **1.697 + 1 omitida** sobre base limpia (`buyer-portal` 38/38; la primera pasada, roja por
  I-078 y por la limpieza de `reports-sales-by-date` sobre la base del recorrido manual, corregida); unitarias nuevas
  39 + 5 y tres suites ajustadas; E2E del comprador **3/3** y del catálogo **58/58** (siete fallaban con el portal
  encendido: corregido, D-264); `verify` ✅ con **2.322** unitarias y `build`; E2E completa **1.077/1.080** sobre base
  limpia (los tres, explicados en `TEST_RESULTS`); recorrido manual con dos vendedores de dos organizaciones y una
  compradora. Detalle en `TEST_RESULTS`, «D-263 y D-264».
  **(3) Migraciones:** `0085_buyer_portal.sql` —doce tablas `buyer_*` y de banderas, `ticket_holds.kind`, dos
  disparadores en `tickets` y uno en `auth.users`, 33 RPC con sesión y las del servidor—, **solo en local**. Local,
  `0001`–`0085`; producción, `0001`–`0084`.
  **(4) Variables de entorno:** `RIFAS_BUYER_PORTAL` (solo local, la pone `dev:local`; **no** se define en producción).
  **(5) Problemas que permanecen:** **I-219**, el portal no se habilita en producción hasta validar la reserva de 15
  minutos frente a los 10 del anexo técnico y el registro, con textos legales aprobados; **I-218**, anterior y en
  producción: el catálogo interno de los apartados no enseña las boletas de una rifa de un solo número; **I-220**, lo
  que el portal deja para después (celular sin verificar, correo fijo, sin buscador en «Carritos», la `0085` sin
  ensayar con tráfico). Siguen I-210, I-215 y la validación legal de D-257.
  **(6) Antes de empezar:** leer D-263 y D-264, y `HANDOFF` §1.a; en local el catálogo sale con el carrito, y las suites
  del catálogo de producción apagan la bandera mientras corren.
- **Antes:** 2026-10-21, 21:30 UTC — **D-257 a D-262 EN PRODUCCIÓN** (la `0081`–`0084` y `1c7cfc4`, por la forma
  B, con la autorización del dueño; sin fase ni etiqueta nuevas). Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en producción, el inventario común, la generación por rangos, los lotes y los apartados
  (D-257, D-258, D-259, D-260), «Aprobada» solo cuando dice algo (I-211) y los números de cada boleta definidos por su
  rifa, con los premios de las dos últimas cifras (D-261, D-262). Las dos rifas que ya existían quedan «Diario» 4 +
  «Semanal» 4, con 0 boletas fuera de formato.
  **(2) Pruebas:** CI 2/2 en el PR y en `main` sobre `1c7cfc4`; respaldo COMPLETO y verificado en local; `verify:remote`
  58 + 3 → 61/61; puerta CONTINUAR con 0 filas tocadas; en vivo, la versión nueva servida y los registros limpios. Detalle
  en `TEST_RESULTS`, «Publicación de D-257 a D-262 EN PRODUCCIÓN».
  **(3) Migraciones:** `0081`–`0084` aplicadas en producción a las 21:16 UTC. Local y producción, `0001`–`0084`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** ninguno de la publicación —la revisión del dueño con su sesión, **conforme**, con
  los registros limpios, 0 filas escritas y `NEXT_PUBLIC_SITE_URL` confirmada—; **I-210**, el plan antes de la
  primera generación grande; **I-215**, solo en la base local del dueño; la validación legal pendiente (D-257).
  **(6) Antes de empezar:** partir de `origin/main` (`1c7cfc4`) o integrarlo: `feature/inventario-comun` lleva otros
  commits con el mismo árbol; no empujar solos los commits de documentos.
- **Antes:** 2026-10-20, por la noche — **La publicación de D-257 a D-261, PREPARADA y ensayada en local, con
  D-262** (las cuatro migraciones sobre una copia de producción; nada publicado, empujado ni leído en producción).
  Encargo del dueño; sin fase ni etiqueta nuevas. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** ninguna nueva para el usuario. La `0084` toca `tickets` y `raffles` en un solo bloque final
  —la de D-261 acababa en un interbloqueo con una boleta nueva— y deja el mismo esquema; la puerta de publicación
  comprueba lo que escribe su auditoría; `RUNBOOK` §13 y `DEPLOYMENT` §3.3.j, vigentes para las cuatro migraciones y
  **sin autorizar**; la rama B, `publicar/inventario-comun-d261`.
  **(2) Pruebas:** unitarias ✅ 2.277/2.277 (+10 de la puerta); `test:db` ✅ **1.659 + 1 omitida** (+1, G7-03; la primera
  pasada, roja por la limpieza de esa prueba, corregida); `verify` ✅ con `build`. Ensayo: 0 caídas en siete pasadas
  con escrituras en curso —ventanas de 0,93–1,62 s en directo, 1,41–1,49 s con 94 ms y 1,81–1,96 s con 200 ms—; `55P03`
  sin aplicar nada con una tabla ocupada; la `0083` y la `0084` juntas fallan; puerta **CONTINUAR**, 0 filas tocadas,
  con 0 y con 3 boletas fuera de formato; `verify:remote` 57 + 4 → 60 + los cron. Código servido contra la base nueva
  **1.059/1.063** y con rifas nuevas **3/3**; la candidata, 18 suites E2E **265/266** (I-106). Detalle en
  `TEST_RESULTS`, «Preparación de la publicación de D-257 a D-261».
  **(3) Migraciones:** `0084` reordenada (D-262), sin publicar en ningún sitio. Local, `0001`–`0084`; producción,
  `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-210**, el plan antes de la primera generación grande (100.000 boletas ocupan
  ~74 MB); **I-215**, las 14 boletas fuera de formato de la base de revisión del dueño, intactas; la validación legal
  pendiente (D-257). I-216, resuelta en local.
  **(6) Antes de empezar:** leer D-262 y `RUNBOOK` §13; I5 usa `delta-esperado-0081-0084.json`; nada de producción sin
  la autorización del dueño, puerta por puerta.
- **Antes:** 2026-10-20, más tarde — **D-261, SOLO EN LOCAL: los números de cada boleta los define su rifa**
  (migraciones `0083` y `0084`; nada publicado, empujado ni cambiado en producción). Encargo del dueño, que amplía el
  inventario común; sin fase ni etiqueta nuevas. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** al crear una rifa, el Dueño o el Administrador eligen si cada boleta lleva **uno o dos**
  números, su nombre y sus cifras exactas (2, 3 o 4), revisan un resumen y confirman; después no cambia. Cada boleta
  tiene exactamente los números de su rifa, con sus ceros, en la creación manual, en lote, la importación, la edición, la
  aprobación, el generador por rangos —que pone el ancho de la rifa—, el inventario común y la API. Los nombres se ven en
  los dos portales, el catálogo, WhatsApp, premios, reportes y CSV; una boleta de un número se escribe con ese número
  solo. Los premios eligen el número de la rifa con el que juegan, comparan como mucho sus cifras y pueden comparar las
  **dos últimas**; el motor aplica **4 > 3 > 2** por cliente, rifa y resultado. Las rifas existentes, Diario 4 + Semanal 4,
  sin cambiar datos; el personal ve en la ficha de la rifa las boletas que ya existían fuera de formato.
  **(2) Pruebas:** unitarias ✅ 2.267/2.267; `test:db` ✅ **1.658 + 1 omitida** sobre una base recién sembrada (34
  nuevas, más las suites adaptadas; volumen 8/8); lint y tipos ✅; E2E **1.075/1.077** en 59,8 min sobre una base recién sembrada; los 2 fallos, explicados: `pausa-publicacion.spec.ts:185` lee las migraciones **del commit** (`git ls-tree HEAD`) y la `0083` y la `0084` todavía no estaban en ninguno —se repite después del commit—, y `ventas-por-fecha.spec.ts:163` es I-090, que depende del orden de la suite completa; `npm run verify` ✅. Errores encontrados y corregidos:
  el `ON CONFLICT` ambiguo del generador, la llamada por candidata en el motor, la nota de reversión de la `0083`, un
  `useMemo` rechazado por el compilador y los rótulos «Diario» donde iba «Número diario». Detalle en `TEST_RESULTS`,
  «D-261».
  **(3) Migraciones:** `0083`, el valor `last_two` de `raffle_prize_digits`, sola; `0084`, la estructura de cada
  rifa, el formato y la unicidad en `tickets`, el generador, los premios, el motor, el catálogo y la auditoría. Local,
  `0001`–`0084`; producción, `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-215**, 14 boletas fuera de formato en la base de revisión del dueño —12 de prueba y
  2 del seed antiguo—, intactas, para que decida; **I-216**, la preparación de la publicación **no está vigente** hasta
  incorporar la `0083` y la `0084` y ensayar sus cerrojos; **I-210**, el plan antes de la primera generación grande.
  **(6) Antes de empezar:** leer D-261, I-215 e I-216; no ejecutar `RUNBOOK` §13 tal como está; ejecutar las E2E sobre
  una base recién sembrada, nunca justo después de `test:db`.
- **Antes:** 2026-10-20 — **I-214, SOLO EN LOCAL: la generación por rangos deja al día la estadística de
  `tickets` (D-260)**, dentro de la `0081` (nada publicado, empujado ni leído en producción). Encargo de la sesión que
  prepara la publicación de D-257, D-258 e I-211, con las condiciones del dueño; sin fase ni etiqueta nuevas. Los seis
  puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** ninguna pantalla nueva. El dueño puede entregar lotes de hasta 1.000 en cuanto termina una
  generación —o aunque se haya interrumpido—, también a un vendedor con equipo, sin esperar al análisis automático de
  PostgreSQL: `admin_process_ticket_generation` ejecuta `analyze (skip_locked) tickets` en su primer bloque y en el
  último. Sin tope ni espera nuevos.
  **(2) Pruebas:** la causa, confirmada en la copia de producción —solo con un vendedor con equipo: la cuenta de su equipo
  en `recalc_seller_commission` recorría las 100.000 de la rifa por cada boleta—; a ese vendedor, antes 200 boletas en
  4,8 s y `57014` desde 350–500, ahora 1.000 en 282 ms nada más generar y 293 ms con 50.000 interrumpidas, sin dejar
  nada a medias cuando un lote cae. `verify` ✅ (2.237/2.237 y el build); `test:db` ✅ **1.622 + 1** (+4 de volumen; la
  suite **falla con la `0081` de antes**); E2E del inventario **8/8**; el recorrido por la pantalla con 100.000 y dos
  lotes de 1.000, 1/1 sin versionar; la estructura, igual salvo esa función; la puerta, CONTINUAR con el delta nuevo; los
  cerrojos con 94 ms, 0,68–0,72 s y 0 caídas. Detalle en `TEST_RESULTS`, «I-214».
  **(3) Migraciones:** ninguna nueva; la `0081` cambia el cuerpo de `admin_process_ticket_generation`, sin publicar.
  Local, `0001`–`0082`; producción, `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-210**, el plan antes de la primera generación grande; la validación legal para
  comercializar, sin resolver. **I-214**, resuelta en local.
  **(6) Antes de empezar:** leer D-260 y `RUNBOOK` §13.3: I5 usa el **delta nuevo** —con el de D-259 da DETENER—;
  `feature/inventario-comun` y `publicar/inventario-comun` vuelven a tener el mismo árbol; una base local con la `0081`
  de antes se recrea con `db:reset`. Publicar sigue exigiendo la autorización del dueño.
- **Antes:** 2026-10-19, por la noche — **La publicación de D-257, D-258 e I-211, PREPARADA Y ENSAYADA EN LOCAL,
  con D-259** (nada publicado, empujado ni leído en producción). Encargo del dueño; sin fase ni etiqueta nuevas. Los seis
  puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** ninguna nueva para el usuario. I-211, integrada en `feature/inventario-comun`. La `0081` y la
  `0082`, **reordenadas** para que lo que bloquea `tickets` viaje en una sola sentencia —con la latencia de producción
  pasaban de 10–14 s de bloqueo a 0,5–0,6 s—, con el esquema que dejan idéntico (D-259, I-212); `verify:remote` conoce la
  firma nueva de `admin_list_tickets` (I-213). El procedimiento de publicación y recuperación, en `RUNBOOK` §13 y
  `DEPLOYMENT` §3.3.j, **sin autorizar**.
  **(2) Pruebas:** `verify` sobre lo integrado ✅ (2.237/2.237 y el build); `test:db` ✅ **1.618 + 1** con las
  reordenadas; el ensayo sobre una copia de producción —nueve corridas, con escrituras en curso, privilegios alojados y
  94 o 200 ms de ida y vuelta—, la puerta **CONTINUAR** con 0 filas tocadas y `verify:remote` contra la copia; el
  almacenamiento de 100.000 boletas; el código servido (`b1f8dc1`) contra la base nueva, E2E completa **1.059/1.063**
  con los 4 fallos explicados y la reversión con inventario común ya generado, 3/3; y la E2E del código integrado:
  **275/275** en las 20 suites que pasan por lo cambiado. Detalle en
  `TEST_RESULTS`, «Preparación de la publicación de D-257, D-258 e I-211».
  **(3) Migraciones:** ninguna nueva; la `0081` y la `0082`, reordenadas sin cambiar lo que dejan. Local, `0001`–`0082`;
  producción, `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-210**, ahora con su margen —una rifa de 100.000 vendida entera no cabe en el plan
  gratuito, que pasa a solo lectura por encima de 500 MB—; **I-214**, nueva: el primer lote grande justo después de
  generar cae por los 8 s hasta que PostgreSQL analiza la tabla; la validación legal para comercializar, sin resolver.
  **I-212** e **I-213**, resueltas en local.
  **(6) Antes de empezar:** leer D-259, `RUNBOOK` §13 y `HANDOFF` §1.a; publicar exige la autorización del dueño y su
  elección de cómo empujar (A o B, `DEPLOYMENT` §3.3.j); no empujar solos los 8 commits de documentos.
- **Antes:** 2026-10-19, más tarde aún — **I-211, SOLO EN LOCAL: el detalle de una boleta del vendedor escribe
  «Aprobada» solo cuando dice algo** (sin migración, push ni despliegue). Encargo de la sesión de D-258, que la vio al
  revisarlo; sin fase ni etiqueta nuevas. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** la fila «Aprobada» de «Detalles de la boleta» dice la fecha si la boleta se aprobó, «Todavía
  no» solo en una pendiente de aprobación y, en las demás —las que crea el personal, que nunca se aprueban—, no se
  escribe. Es la regla del detalle del personal (D-234), que ahora vive en una sola pieza para los dos portales,
  `ApprovalDetailLine` (`TicketDetailParts.tsx`); el detalle del personal no cambia.
  **(2) Pruebas:** unitarias **2.237/2.237** en 111 archivos (+3, `ticket-approval-line`, que falla con la regla
  anterior); una E2E nueva en `detalle-boleta-composicion` —una boleta del personal sin fila, una pendiente con «Todavía
  no» y una aprobada con su fecha—, roja con el código anterior; `detalle-boleta-composicion`, `detalle-boleta-admin` y
  `privacidad-admin`, **76/76**; `tsc` y `eslint` en verde. Detalle en `TEST_RESULTS`, «I-211».
  **(3) Migraciones:** ninguna nueva. Local, `0001`–`0082`; producción, `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-211, resuelta en local**; los demás, como en D-258.
  **(6) Antes de empezar:** el arreglo es un commit encima de D-258 en la rama `claude/suspicious-burnell-99e02b`, y
  `feature/inventario-comun` lo recibe con un avance rápido; no empujar ninguna de las dos (`HANDOFF` §1.a).
- **Antes:** 2026-10-19, más tarde — **D-258, SOLO EN LOCAL: liberar una venta que salió de un apartado
  devuelve la boleta al inventario común** (migración `0082`; sin push, despliegue ni cambios en el Supabase de
  producción). Decisión del dueño sobre I-209 —«Que vuelva al inventario»—, dentro del mismo encargo de D-257; sin fase
  ni etiqueta nuevas. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** liberar (BR-I14) una boleta vendida desde un apartado la deja **sin vendedor**, libre en el
  inventario común para cualquiera —también para quien la liberó—; el diálogo lo dice antes de confirmar y, al terminar,
  la pantalla vuelve a «Mis boletas». Una boleta entregada por el personal o creada por el vendedor se sigue quedando
  con él (BR-I32, D-258).
  **(2) Pruebas:** `verify` **2.234/2.234**, sin cambios; `test:db` **1.618 + 1 omitida** (+5, las de D-258, que fallan
  con la liberación de antes); las E2E de los 13 archivos que pasan por el detalle de la boleta, liberar o el
  inventario común, **100/100**; y la revisión a ojo en el navegador. Detalle en `TEST_RESULTS`, «D-258».
  **(3) Migraciones:** **`0082_release_from_hold_to_common.sql`**, nueva y **solo en local**: `tickets.sold_from_hold`
  con su CHECK, `sell_ticket_hold` que la pone, `release_ticket_client` que la quita y devuelve la boleta al
  inventario común, y `tickets_guard_inventory` que no deja escribirla a ninguna sesión. Se publica con la `0081`,
  nunca después. Producción sigue en `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-209, resuelta en local**. Siguen **I-210**; la compatibilidad del código
  servido con la `0081` y la `0082`, razonada pero sin ensayar; la validación legal pendiente para comercializar, sin
  resolver; e **I-211**, anterior y sin tocar: el detalle del vendedor dice «Aprobada: Todavía no» en las boletas del
  personal.
  **(6) Antes de empezar:** leer D-257, D-258 y `HANDOFF` §1.a; no empujar esta rama; publicar exige autorización y un
  ensayo de la `0081` y la `0082` juntas.
- **Antes:** 2026-10-19 — **D-257, SOLO EN LOCAL: inventario común, generación por rangos y apartados**
  (migración `0081`; sin push, despliegue ni cambios en el Supabase de producción). Mantenimiento posterior a la Fase 9,
  sin fase ni etiqueta nuevas. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** el **inventario común** de cada rifa —boletas sin vendedor, una sola identidad—; **«Generar
  por rangos»** en «Crear en lote» —todas las combinaciones de dos rangos, hasta 100.000, con vista previa, por bloques
  y continuable—; **asignar** lotes a un vendedor y **recuperar** lo no vendido, desde «Boletas», con un filtro
  «Inventario»; la ficha de la rifa con su inventario y sus apartados, configurables **solo por el Dueño**; y, para el
  vendedor, **«Inventario común»** —buscar, apartar 30 minutos, pedir 30 más una vez, devolver y vender con la venta de
  siempre— y un aviso en «Mis boletas». Lo ajeno solo se ve «No disponible». Nada de lo existente cambia de dueño ni de
  situación (BR-N15..BR-N18, BR-I17..BR-I31, BR-B09, D-257).
  **(2) Pruebas:** `verify` **2.234/2.234** (+16); `test:db` **1.613 + 1 omitida** (+40: 36 de la suite y 4 de volumen,
  con 100.000 boletas en ~9 s locales); las 7 E2E nuevas, 7/7; E2E completa **1.066/1.070** en 1,1 h, en una sola
  pasada con el código inmóvil —la primera la cortó un fallo de Turbopack y se relanzó entera—; los 4 fallos:
  `pausa-publicacion:185`, que exige la `0081` en un commit (como en D-241) —después del commit, con el servidor
  reiniciado, la suite entera 4/4—, e **I-179**,
  **I-148** e **I-090**, con su firma de siempre y contrastadas (I-179, 1 de 10 sin el único archivo de esta entrega que
  pisa su pantalla y 0 de 10 con él). Errores encontrados y corregidos
  —la copia del motor corrompida por `String.replace`, cinco listas de pruebas que no conocían lo nuevo, la cuenta
  atrás que decía 31 minutos, la limpieza sin bitácora, «Mis boletas» que caía con su aviso— en `TEST_RESULTS`,
  «D-257».
  **(3) Migraciones:** **`0081_common_inventory_and_holds.sql`**, nueva y **solo en local**: `tickets.seller_id` admite
  nulo (con su CHECK) y `generation_run_id`; `ticket_generation_runs`, `ticket_holds` y `raffle_hold_settings`; la
  capacidad `raffles.holds.manage`; 16 RPC y 16 funciones internas; dos guardas sobre `tickets`; las proyecciones
  `admin_*` con la custodia; y el motor de loterías sin las boletas sin vendedor. Producción sigue en `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-209**, decisión del dueño —una boleta vendida desde un apartado y liberada se
  queda con su vendedor—; **I-210**, el espacio de 100.000 boletas frente a los 500 MB del plan gratuito; la
  compatibilidad del código servido con la `0081`, razonada pero sin ensayar; la validación legal pendiente para
  comercializar, sin resolver.
  **(6) Antes de empezar:** leer D-257 y `HANDOFF` §1.a; no empujar esta rama —lleva encima los 8 commits de
  documentos de D-253 y D-254 sin empujar—; publicar exige autorización y un ensayo de la `0081`.
- **Antes:** 2026-10-11, 18:20 UTC — **D-253 y D-254 EN PRODUCCIÓN** (`b1f8dc1`, desde las 18:12 UTC; sin migración
  ni pausa; `DEPLOYMENT` §3.2.aa). Con el ojo (D-255, D-256) intacto. **(1)** Un `next` manipulado ya no saca a nadie de
  Rifas tras ingresar (I-207); `/auth/confirm` servida, lista para las plantillas; `check:env` exige `NEXT_PUBLIC_SITE_URL`
  (I-049). **(2)** CI 2/2 en el PR; en vivo, todo en verde; `verify:remote` 58/58; registros sin errores. **(3)** Ninguna
  migración: `0001`–`0080`. **(4)** Ninguna variable nueva. **(5)** **Supabase Auth, configurado por el dueño el 2026-10-12**: registro
  cerrado, SMTP de Gmail y plantillas en español; enlace de 1 h. **(6)** P3–P8, hechas; P8 conforme con correos reales:
  I-206, I-208 e I-023, resueltas en producción.
- **Antes:** 2026-10-11 — **D-253 y D-254, PREPARADOS sobre lo servido (`c13d831`), sin publicar.** La rama integró
  `main` sin cambiar su árbol; frente a producción, el código difiere solo en los 22 archivos de D-253 y D-254 y conserva
  el ojo (D-255, D-256). `verify` 2.218/2.218 y acceso, invitaciones y el ojo 77/77; producción, solo leída: `c13d831`
  servido, `verify:remote` 58/58, registro público abierto. Proveedor de correo elegido por el dueño: **Gmail**. Falta su
  autorización para push y despliegue, y después cada paso de Auth (`DEPLOYMENT` §3.3.h).
- **Antes:** 2026-10-09, 00:20 UTC (19:20 del 2026-10-08 en Bogotá) — **D-255 y D-256 EN PRODUCCIÓN**: el ojo de los
  cinco campos de contraseña, `c13d831`, publicado solo y desde una rama aislada (`DEPLOYMENT` §3.2.z). Los seis puntos
  de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en producción, el ojo en el ingreso y en «Nueva contraseña» y «Cambiar contraseña». D-253 y
  D-254, **sin publicar**.
  **(2) Pruebas:** candidato aislado: `verify` 2.069/2.069, `test:db` 1.573 + 1 y E2E completa 1.050/1.052 (I-075 e
  I-090, contrastados); CI 2/2 en el PR; en vivo, todo en verde y el ojo probado en el `/login` real sin enviar nada
  (`TEST_RESULTS`, «Publicación de D-255 y D-256»).
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** la revisión del dueño, pendiente; sin comprobar con un gestor de contraseñas real ni
  en Safari de iPhone; I-075 e I-090, como estaban.
  **(6) Antes de empezar:** esta rama tiene que integrar `main` (`c13d831`) antes de publicar D-253 y D-254.
- **Antes:** 2026-10-08, más tarde — **D-256, SOLO EN LOCAL: el ojo también en «Nueva contraseña» y «Cambiar
  contraseña»** (sin migración, push ni despliegue). Mantenimiento posterior a la Fase 9. Los seis puntos de
  `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** los cinco campos de contraseña tienen ojo, con un componente compartido, `PasswordInput`.
  En los dos formularios de contraseña nueva, un ojo por campo con su nombre —«Mostrar nueva contraseña», «Mostrar
  confirmación de contraseña»—; la contraseña se tapa al enviar y **no** cuando la validación falla. El ingreso, igual
  que en D-255. Nada más cambia.
  **(2) Pruebas:** `verify` 2.218/2.218 (+8; las 8 fallan con los formularios anteriores); `test:db` 1.573 + 1; E2E
  nuevas 3/3 (fallan con los anteriores) y las 5 de D-255, en verde; E2E completa **1.061/1.063** en 56,0 min, en una sola pasada con el código inmóvil; los 2 fallos, anteriores y conocidos: **I-075** (`back-navigation:25`, la primera de la pasada; aislada, 1 de 10 con este código y 1 de 10 con el de antes de D-255) e **I-090** (`ventas-por-fecha:163`, 55 frente a < 26) (`TEST_RESULTS`, «D-256»).
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** sin comprobar con un gestor de contraseñas real ni en Safari de iPhone (revisión a
  mano del dueño); los de antes, sin cambios.
  **(6) Antes de empezar:** leer D-255 y D-256; un campo de contraseña nuevo es un `PasswordInput`.
- **Antes:** 2026-10-08 — **D-255, SOLO EN LOCAL: el ojo del campo de contraseña del ingreso** (sin migración,
  push ni despliegue). Mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas. Los seis puntos de
  `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en `/login`, un ojo dentro del campo «Contraseña» la muestra y la oculta —«Mostrar
  contraseña» / «Ocultar contraseña»—, con el foco y el cursor donde estaban; al ingresar vuelve a ocultarse. Nada más
  cambia: ni el diseño, ni el envío, ni I-204, ni la autenticación. Los otros formularios de contraseña, sin ojo.
  **(2) Pruebas:** `verify` 2.210/2.210 (+6; las 6 fallan con el formulario anterior); `test:db` 1.573 + 1; E2E nueva
  5/5 (2 fallan sin la corrección del cursor) y, con I-204 y D-253, 20/20; E2E completa **1.059/1.060** en 55,4 min, en una sola pasada con el código inmóvil; el único fallo, **I-090** (`ventas-por-fecha:163`, 55 frente a < 26), anterior y conocido. Error encontrado y
  corregido: Chrome llevaba el cursor al principio al cambiar el `type` con un clic (`TEST_RESULTS`, «D-255»).
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** sin comprobar con un gestor de contraseñas real ni en Safari de iPhone (revisión a
  mano del dueño); los de D-254 y anteriores, sin cambios.
  **(6) Antes de empezar:** leer D-255; un texto nuevo en ese botón va en `sr-only`, nunca en un `aria-label` con
  «Contraseña» (rompería `loginAs`).
- **Antes:** 2026-10-07, más tarde — **D-254, SOLO EN LOCAL: invitaciones y recuperación con el registro
  público cerrado** (I-206, I-208, I-049; sin migración, push ni despliegue; Auth de producción **sin cambiar**). Los
  seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** el enlace de la invitación —personal y «Mi equipo»—, el de «Reenviar acceso por correo» y el
  de «¿Olvidaste tu contraseña?» abren «Nueva contraseña» desde cualquier navegador (`/auth/confirm` con `token_hash`);
  antes, los dos primeros acababan en «El enlace no es válido o ya expiró» y el tercero solo servía en el mismo
  navegador (I-208). Correos en español. Registro público cerrado en la pila local. `NEXT_PUBLIC_SITE_URL`, validada.
  **(2) Pruebas:** `verify` 2.204/2.204 (+30); `test:db` 1.573 + 1; `invitaciones` 5/5 y las suites del acceso 69/69; E2E completa 1.052/1.055, con los 3 fallos anteriores y conocidos (I-148, I-090, I-164) (`TEST_RESULTS`, «D-254»).
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`. Cambia `supabase/config.toml` (solo la pila local y el CI).
  **(4) Variables de entorno:** ninguna nueva; `NEXT_PUBLIC_SITE_URL` pasa a ser obligatoria en el build (un origen; `https` en producción).
  **(5) Problemas que permanecen:** en producción, **I-206, I-207 e I-208 abiertas** hasta publicar y configurar Auth
  (`DEPLOYMENT` §3.3.h); sin SMTP propio una invitación **no llega** a un vendedor de fuera del equipo de Supabase; I-023.
  **(6) Antes de empezar:** reiniciar la pila local (`npx supabase stop` y `start`) para cargar `config.toml`; leer D-254.
- **Antes:** 2026-10-07 — **D-253, SOLO EN LOCAL: el destino después de ingresar no sale de Rifas** (I-207;
  sin migración, push ni despliegue). Mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas. Los seis
  puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** un `next` manipulado en `/login` —`/\evil.test`, `/<TAB>/evil.test`…— ya no lleva a otro
  sitio tras ingresar, y el callback de Auth vuelve a una ruta de Rifas; un solo validador, `safeNextPath`, para la
  acción, su página y el callback. Ningún texto visible cambia.
  **(2) Pruebas:** `verify` 2.174/2.174 (+119; 46 fallan con el código anterior); `test:db` 1.573 + 1, con una pasada
  de 1 fallo en `rpc.test.ts` no reproducido y sin atribuir; E2E nueva 6/6 (3 fallan con el anterior) y 42/42 con las
  suites del ingreso (`TEST_RESULTS`, «D-253»).
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-207 sigue abierta en producción** hasta publicar; I-206 en curso; los de antes.
  **(6) Antes de empezar:** leer D-253; cualquier redirección con un destino de la URL usa `safeNextPath`.
- **Antes:** 2026-10-05, 20:30 UTC (15:30 en Bogotá) — **Supabase, ACTUALIZADO para corregir I-202**: el proyecto
  pasó a la imagen **17.11.0.002** —**PostgREST 14.18**, Postgres 17.11; Auth sigue en v2.197.0— a las 19:11:54 UTC,
  con la API sin servicio de 19:06:17 a 19:12:54. Antes, respaldo cifrado de datos y cuentas en USB, restauración
  comprobada en local y foto de la base; después, 0 filas tocadas y `verify:remote` 58/58, y la revisión del dueño,
  conforme, sin volver a entrar. Sin código, migración ni
  despliegue: el producto es el mismo (`783b08f`, `0080`). I-202 queda en seguimiento a los 7 y 14 días; I-205 e
  I-206, nuevas, para decidir (`RUNBOOK` §12.8; `TEST_RESULTS`, «I-202: la actualización de Supabase, EJECUTADA»).
- **Antes:** 2026-10-05, 15:00 UTC (10:00 en Bogotá; publicado a las 14:02 UTC) — **El lote D-249 a D-252 EN
  PRODUCCIÓN** (`783b08f`, sin migración ni pausa; `DEPLOYMENT` §3.2.y). Mantenimiento posterior a la Fase 9, sin fase
  ni etiqueta nuevas. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en producción, los formularios de cliente, rifa y boleta ya no pueden mandar nada por la URL
  antes de hidratar (D-249); el registro del servidor anota cada instancia nueva y las llamadas a Supabase de 1 s o
  más, con 5xx o sin respuesta —ningún 4xx— (D-251); un orden, un filtro o una página elegidos con la búsqueda en
  camino la conservan (D-252). D-250 es una orden de operación: no cambia nada servido.
  **(2) Pruebas:** CI 2/2 en el PR (`37240712501`) y en `main` (`37321312703`) sobre `783b08f`: 2.055/2.055 y 1.573 + 1.
  En local, sobre `fc114e7` —el mismo código—: la E2E completa, 1.042/1.044, con I-090 e I-106 aceptadas por el dueño.
  En vivo, todo en verde antes y después; `verify:remote` 58/58 antes y después. **La revisión del dueño: «todo ok».**
  En sus registros, un 500 de I-202 (`PGRST303`, `/seller/tickets`, 14:45:11) y la misma ruta en 200 a los 7 s; ninguna
  línea `[rifas:supabase]`. La víspera, la publicación se detuvo porque este equipo no conectaba con Vercel.
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-202, viva —8 en 7 días, de 5 usuarios, una ya con este despliegue—, hasta
  actualizar Supabase; I-203, con la comparación de redes pendiente y dos horas sin conexión a Vercel desde este
  equipo la noche anterior; I-190 e I-198, con D-251 servido y sin repetirse todavía; I-024; I-196 e I-197, límites
  con propuesta; I-194, aceptado; I-090 e I-106, intermitentes; I-021, I-066 e I-077, aplazadas por el dueño.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1 y §1.a, `DEPLOYMENT` §3.2.y y §4.1, `OPERATIONS` §6.b,
  `RUNBOOK` §12.6 y `TEST_RESULTS`, «Publicación del lote D-249 a D-252».

- Antes, 2026-10-04 (Bogotá) — **Mantenimiento del dueño, SOLO EN LOCAL** (D-249 a D-252; sin migración,
  push ni despliegue): el lote, preparado en `DEPLOYMENT` §3.3.g. Mantenimiento posterior a la Fase 9, sin fase ni
  etiqueta nuevas. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en local, los formularios de cliente, rifa y boleta ya no pueden mandar nada por la URL
  antes de hidratar (D-249); el respaldo lógico es una orden con manifiesto que la restauración comprueba (D-250); el
  registro del servidor anota las llamadas a Supabase de 1 s o más, con 5xx o sin respuesta —ningún 4xx—, y cada
  instancia nueva (D-251); un orden, un
  filtro o una página elegidos con la búsqueda en camino la conservan (D-252). El cierre de cuentas no cambia.
  **(2) Pruebas:** cada defecto, reproducido antes con el código anterior —D-249: 10 de 16 unitarias y 6 de 11 E2E;
  D-252: 6 de 7 E2E y 1 de 2 en el catálogo— y corregido; builds de producción locales para formularios, registro y
  navegación; `verify` **2.055/2.055** y `test:db` **1.573 + 1**, en verde; la E2E completa: **1.042/1.044** en una sola pasada de 57,9 min sobre `fc114e7`, con el código inmóvil; los 2 fallos, anteriores y conocidos: I-090 (`ventas-por-fecha:163`, las ventas de hoy acumuladas por otras suites: 55 frente a < 26) e I-106 (`catalogo-publico-movil:103`). I-195 medido: producción
  19–20 ms; 5.000 boletas, 15 ms; 50.000, 73 ms; todas las cuentas cuadradas contra un cálculo aparte.
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-202, hasta actualizar Supabase; I-203, con la prueba de los datos del teléfono
  pendiente; I-190 e I-198, sin atribuir hasta publicar D-251; **I-202, viva**: 7 apariciones en 7 días, 2 ya con D-248
  publicado y una en el portal del personal; I-024, sin respaldo periódico ni copia fuera del equipo;
  I-196 e I-197, límites con propuesta; I-194, aceptado; I-106, intermitente; I-021, I-066 e I-077, aplazadas por el
  dueño.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1 y §1.a, `DEPLOYMENT` §3.3.g, `RUNBOOK` §12.6, `OPERATIONS` §6.a
  y §6.b, y `TEST_RESULTS`, «D-249» a «D-252», «I-195» y «Ajustes previos a la publicación». **Ajustes previos a la
  publicación (misma tarde):** solo documentos y el guion de redes; el código, igual que `fc114e7`.

- Antes, 2026-10-02, 18:45 UTC (13:45 en Bogotá; publicado a las 17:31 UTC) — **I-204 e I-115 EN
  PRODUCCIÓN** (`0490d69`, sin migración ni pausa; `DEPLOYMENT` §3.2.x), y la actualización de Supabase, más preparada **sin actualizar**. Mantenimiento posterior
  a la Fase 9. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en producción, los formularios de acceso y de contraseña ya no pueden mandar nada por la URL
  antes de hidratar (I-204), y un fallo al leer la membresía ya no cierra la sesión ni dice «Tu cuenta está inactiva»
  (I-115).
  **(2) Pruebas:** CI 2/2 en el PR (`37029001220`) y en `main` (`37041230094`) sobre `0490d69`: 2.013/2.013 y 1.572 + 1.
  En vivo, todo en verde, con I-204 comprobado en el HTML inicial y en un Chromium sin escribir nada; `verify:remote`
  58/58. En local, la E2E: las 1.024 pruebas en **dos** ejecuciones con el mismo código, no en una sola pasada.
  PostgREST 14.18 en local: **no concluyente**. La opción A del respaldo: ensayada en local, en verde. **La revisión
  del dueño, hecha** (18:16 UTC): su único comentario, que el clic en «Mis boletas» tarda; los registros, sin errores, y
  nada de esta entrega toca esa pantalla; desde su equipo, a las 18:28, 16 de 18 conexiones nuevas a Rifas tardaron
  ≈1–3 s en abrirse (I-203).
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-202, hasta actualizar el proyecto —y la prueba 2 de `RUNBOOK` §12.6
  necesita otro método—; I-203, aparte y activo otra vez a las 18:28, con la prueba de los datos del teléfono pendiente; el punto de reversión `a5d90f9` reintroduciría I-204 e I-115.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1, `DEPLOYMENT` §3.2.x y `RUNBOOK` §12.2.c y §12.6.

- Antes, 2026-10-02, 15:25 UTC — **La actualización de Supabase, revisada antes de pedir la autorización**
  (`RUNBOOK` §12; solo documentación: nada se actualizó ni se autorizó). Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** ninguna nueva ni cambiada.
  **(2) Pruebas:** ninguna batería nueva, porque solo cambian documentos; el inventario de producción se leyó en solo
  lectura. Las baterías de I-204 e I-115, en sus entradas.
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-202, hasta que se actualice el proyecto y pasen las tres pruebas de §12.6; I-203,
  aparte; y falta del dueño qué versión ofrece el dashboard y cómo se protegen las cuentas (§12.2.b).
  **(6) Qué revisar antes de continuar:** `RUNBOOK` §12 y `HANDOFF` §1.

- Antes, 2026-10-02, 15:15 UTC — **I-115 corregida SOLO EN LOCAL** (D-248), autorizada por el dueño y
  encima de I-204; mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, sin push ni despliegue. Los seis
  puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** un fallo al leer la membresía —`PGRST303`, un 5xx, la red— ya no cierra la sesión ni dice
  «Tu cuenta está inactiva»: las pantallas, la portada incluida, caen en la página de error con «Reintentar»; las
  acciones dicen «No pudimos comprobar tu acceso…» sin hacer nada; el inicio de sesión conserva la sesión; las dos
  rutas de la API responden 503. Una cuenta inactiva sigue saliendo de todos sus dispositivos.
  **(2) Pruebas:** unitaria nueva 25 (15 fallan con el código anterior) y E2E nueva 5 con un `PGRST303` real de la
  PostgREST local (4 fallan con el anterior). `verify` 2.013/2.013, `test:db` 1.572 + 1 y la E2E completa —535 hasta un corte del entorno; lo pendiente,
  relanzado: 246/246 de escritorio y 246/246 del móvil—, en `TEST_RESULTS`, «I-115».
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** si quien no responde es Auth, la guarda lo sigue tomando por «sin sesión» y manda
  a `/login`, sin cerrar nada; el alcance global del cierre legítimo, para el dueño (D-246); I-202 e I-203, como en
  D-246, y la actualización de Supabase, preparada y sin autorizar (`RUNBOOK` §12).
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1, D-247 y D-248, y `DEPLOYMENT` §3.3.e y §3.3.f.

- Antes, 2026-10-02 (noche del 1 en Bogotá) — **I-204 corregida SOLO EN LOCAL** (D-247), autorizada por el
  dueño y lista para publicarse sola; mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, sin push ni
  despliegue. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** los formularios de ingresar, recuperar, definir y cambiar la contraseña ya no pueden mandar
  nada por la URL antes de hidratar: `method="post"` y el botón desactivado desde el HTML del servidor, que dice
  «Preparando el formulario…»; sin JavaScript, un aviso dice qué hacer.
  **(2) Pruebas:** unitaria nueva 12/12 y E2E nueva 9/9 en `next dev` y en un build de producción, que fallan con el
  código anterior (8 y 6). `verify`, `test:db` y la E2E completa, en `TEST_RESULTS`, «I-204».
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** de I-204, lo escrito antes de hidratar se sigue borrando al hidratar (ya pasaba) y
  5 formularios de página que no son de autenticación siguen sin `method`; **I-115**, en curso; I-202 e I-203, como en
  D-246.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1 y D-247.

- Antes, 2026-10-02, 02:10 UTC (21:10 del 1 en Bogotá) — **La lentitud intermitente e I-202, diagnosticadas
  por separado** (D-246): mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas; producción solo leída, sin
  código, migración, despliegue ni cambio de configuración. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** ninguna nueva ni cambiada; lo servido sigue siendo `a5d90f9`.
  **(2) Pruebas:** **producción, solo lectura** —versiones alojadas (PostgREST **14.5**, Auth v2.197.0, Postgres 17.6),
  4 apariciones de I-202 en 7 días, conexiones hacia Vercel con 1–15 s de reintento (15 de 15 a las 01:41 UTC) y 0 de 12
  hacia otros proveedores, registros de Vercel leídos dentro de la hora—; **local** —E1, E0 (el defecto natural, 2 de 10
  ciclos), E2 con un build de producción (navegación → «Algo salió mal»; carga de documento o «Reintentar» → cierre de
  sesión global) y W (una escritura rechazada no se ejecuta)—. Errores del propio diagnóstico, en `TEST_RESULTS`. Sin
  `verify` ni `test:db`: no cambió el comportamiento.
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-202**, causa demostrada y corrección del proveedor preparada sin autorizar
  (`RUNBOOK` §12); **I-115**, con un disparador real y cierre global; **I-203**, nueva —la conexión hacia Vercel desde
  la red del dueño—; **I-204**, nueva —la contraseña en la URL si se pulsa antes de hidratar—. Siguen I-198, I-200,
  I-201, I-190 e I-193.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a y D-246. Lo pendiente es del dueño y tiene plazo: los registros
  de Supabase de I-202 caducan hacia el 2026-10-02 a las 21:18 UTC.

- Antes, 2026-10-01, 23:25 UTC (18:25 en Bogotá; publicado a las 17:02 UTC) — **D-244 y D-245 EN PRODUCCIÓN** (`a5d90f9`, `DEPLOYMENT`
  §3.2.w): mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas; publicado con la autorización del dueño, sin
  migración ni pausa. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** las de D-244 y D-245, ahora servidas: «Revisar cuenta» y «Cuentas con tu equipo» avisan en el
  mismo clic («Abriendo cuenta…»); en «Cierre de cuentas», «Boletas» de los dos portales, «Mis clientes» y el catálogo
  público, una búsqueda pendiente ya no cancela la fila que se abre, y se combina con el filtro o el orden elegidos en la
  pausa.
  **(2) Pruebas:** **local** —E2E completa del candidato **1.009/1.010** en 55,8 min, con el código sin cambios durante
  la pasada; buscador y cierre 46/46; el único fallo, **I-090**, aceptado por el dueño; un primer intento no llegó a
  ejecutar ninguna prueba (el servidor no arrancó en 180 s tras volver el equipo de la suspensión)—. **CI** —el PR #11 y
  `main`, 2/2: 1.976/1.976 y 1.572 + 1—. **Producción** —`verify:remote` 58/58 antes y después; `5c813f6adf4e` servido;
  `instrumentation-client` en las cuatro páginas públicas; registros sin errores ni 5xx—. Detalle en `TEST_RESULTS`.
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-201**, nueva e informativa —un aviso de Node en `next dev`, registrado por
  decisión del dueño—; **I-202**, ficha nueva para un `PGRST303` de producción anterior y sin investigar; **I-200**, sin
  corregir; **I-198**, sin causa demostrada; I-090, I-106 e I-148, de las pruebas. Siguen I-190, I-193 e I-194 a I-197.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a y `DEPLOYMENT` §3.2.w. **La revisión del dueño con su sesión,
  conforme** (23:14–23:18 UTC: «Todo se vio bien, no noté nada raro»), sin movimientos contables; «Cuentas con tu equipo» no se abrió y
  queda probado solo en local. Punto de reversión: `dpl_Gem4RUcLh5xzACmp2vQZ29cX48wZ` (`edbc778`).

- Antes, 2026-10-01 en UTC (noche del 30 en Bogotá) — **La búsqueda pendiente no cancela la navegación elegida
  (D-245, I-199) y «Cuentas con tu equipo» avisa, SOLO EN LOCAL**: mantenimiento posterior a la Fase 9, sin fase ni
  etiqueta nuevas, sin push ni despliegue y sin leer producción. Candidato para publicar con D-244. Los seis puntos de
  `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en «Cierre de cuentas», «Boletas» de los dos portales, «Mis clientes» y el catálogo público,
  una búsqueda a medio escribir ya no cancela la fila que se abre ni un orden o filtro elegidos en la pausa; salir de la
  pantalla o ir Atrás/Adelante la descarta al empezar. «Cuentas con tu equipo» dice «Abriendo la cuenta de {nombre}…» y
  gira la flecha, como la lista del personal.
  **(2) Pruebas:** `verify` ✅ **1.976/1.976** y build; `test:db` ✅ **1.572 + 1**; 13 E2E nuevas del buscador —**9 fallan**
  con el anterior— y 3 del equipo —fallan con la tarjeta anterior—; builds de producción antes y después, con
  peticiones, desplazamientos y consola. E2E completa **1.007/1.010** en 56,3 min: un fallo por una edición mía durante
  la pasada (aislado, 5/5) e I-148 e I-106, anteriores; I-106 reproducida con y sin D-245 *(corregido el 2026-10-01:
  decía «a la misma tasa», y las muestras no demuestran que la frecuencia sea igual)*. Errores al
  escribir —una prueba de desplegable que no elegía nada y esa edición—, corregidos y repetidos.
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-200**, nueva: la carrera al revés —un orden, un filtro o una página elegidos con
  la búsqueda ya en camino la sustituyen—, anterior y sin corregir; **I-198**, sin causa demostrada y sin atribuir a I-199.
  Siguen I-190, I-193 e I-194 a I-197.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, D-245 y `DEPLOYMENT` §3.3.d. Publicar está **sin autorizar**.

- Antes, 2026-10-01, 02:55 UTC (21:55 del 30 en Bogotá) — **«Revisar cuenta» avisa mientras se abre (D-244),
  SOLO EN LOCAL**: mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, sin push ni despliegue y sin leer
  producción. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en «Cierre de cuentas» del personal, el botón «Revisar cuenta» dice «Abriendo cuenta…» en el
  mismo clic, la tarjeta del teléfono cambia de fondo y gira su flecha, y se anuncia «Abriendo la cuenta de {nombre}…»
  (`RowLinkPending`, `useLinkStatus`). La precarga no cambia. **No** corrige la causa del incidente que lo motivó.
  **(2) Pruebas:** `verify` ✅ antes y después, **1.966/1.966** y build; `test:db` ✅ antes y después, **1.572 + 1
  omitida**; E2E del cierre **15/15** —5 nuevas, de las que 4 fallan con la lista anterior—; mediciones con un build de
  producción local antes y después, en `TEST_RESULTS`, D-244. La E2E completa no se repitió. Errores encontrados al
  escribir —un localizador de fila y dos de los guiones de medición—, corregidos.
  **(3) Migraciones:** ninguna. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-198**, la lista quieta que vio el dueño, con la causa **sin demostrar** (lo más
  compatible, un servidor lento ese tramo); **I-199**, nueva: la búsqueda con pausa cancela la apertura de una fila
  pulsada justo después, reproducida y sin corregir. Siguen I-190, I-193 e I-194 a I-197.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a y D-244. Publicar D-244 está **sin autorizar**; I-199 espera
  una decisión.

- Antes, 2026-10-01, 01:07 UTC — **El cierre de cuentas EN PRODUCCIÓN (D-241 a D-243; `0080` y `edbc778`)**:
  mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas. Producción sirve **`edbc778`**
  (`dpl_Gem4RUcLh5xzACmp2vQZ29cX48wZ`) sobre **`0080`**, publicada con la autorización del dueño para C0–C7 de
  `RUNBOOK` §11, sin pausa ni interrupción. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en producción, «Cierre de cuentas» para el Dueño y el Administrador y «Mi cierre de
  cuentas» para los vendedores (D-241), con la puesta en marcha de D-242 y D-243. Sin movimientos registrados:
  «Recibido $0» y los 4 premios del historial, sin pago registrado.
  **(2) Pruebas, ejecutadas en esta publicación:** CI del PR y de `main` sobre el SHA exacto, ✅ 2/2 —1.966/1.966 y
  1.572 + 1—; la vista previa, exactamente D-066; `verify:remote` 55 + 3 rojas a propósito antes y **58/58** después;
  C5 **CONTINUAR**; en vivo y registros, conformes. La E2E no se repitió: la última completa es la de D-241
  (986/989), aparte de sus repeticiones aisladas. Detalle en `TEST_RESULTS`, «C0–C7 del cierre de cuentas».
  **(3) Migraciones:** `0080`, aplicada. Producción y local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-194 a I-197, límites documentados del cierre; I-190 e I-193.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a y `RUNBOOK` §11. La revisión del dueño (C7), conforme;
  lo siguiente, los datos reales de los 4 premios (`RUNBOOK` §11.2.a).

- Antes, 2026-09-30, por la noche — **El candidato del cierre de cuentas, preparado SOLO EN LOCAL (D-243)**:
  mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, sin cambiar el producto y sin tocar producción.
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** ninguna nueva. El dueño confirmó que los vendedores todavía no le han entregado dinero y que
  no hubo premios pagados en los 25 sorteos sin resultado guardado: no hay historia que registrar, salvo los 4 premios
  del historial si se pagaron (`RUNBOOK` §11.2.a). El candidato para publicar es la cabeza de la rama con este registro.
  **(2) Pruebas:** no se repitieron las baterías: solo cambió documentación. Valen las de D-242 —`verify` ✅
  **1.966/1.966** y `test:db` ✅ **1.572 + 1 omitida**—, la E2E completa de D-241 y el ensayo de la `0080`: el código
  de la aplicación es idéntico desde `79c74b2` y la `0080` desde `855abb8`. Detalle en `TEST_RESULTS`, D-243.
  **(3) Migraciones:** ninguna nueva. Producción: `0001`–`0079`. Local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-194** e **I-197**, límites documentados que no requieren cambios para esta puesta
  en marcha; **I-196**, sin casos hoy. Siguen I-195, I-190 e I-193.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, D-243 y `RUNBOOK` §11. Publicar sigue **sin autorizar**: C0 se
  hace al abrir la ventana y C1 requiere push.

- Antes, 2026-09-30, al final — **La puesta en marcha del cierre de cuentas, revisada (D-242), SOLO EN
  LOCAL; producción leída en solo lectura**: mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas y sin
  cambiar el producto. **El estado de producción no cambia**: `0079`, sin la `0080`, leída a las 23:15–23:18 UTC. Los
  seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** ninguna nueva. El dueño confirmó «Entrega parcial», que el vendedor a cargo registre y
  confirme los premios de sus integrantes, y la cadena integrante → vendedor a cargo → dueño. **Se retira «empezar a
  contar desde hoy»**: la cuenta suma todas las boletas pagadas y lo ya entregado seguiría pendiente; la puesta en marcha
  registra la historia real, con sus fechas y por quien corresponde (BR-Z19, `RUNBOOK` §11.2). Reglas nuevas: BR-Z20
  (una cuenta con sorteos sin información no se trata como definitiva hasta que el dueño confirme) y BR-Z21 (lo de un
  vendedor a cargo se registra antes de desactivarlo o de reorganizar su equipo).
  **(2) Pruebas:** `settlements.test.ts` +9 (`Z10`..`Z13`: la historia real con entregas del integrante al vendedor a
  cargo y de este al dueño, premios de cada actor, una anulación y actividad posterior; las entregas mayores que el
  saldo; el vendedor a cargo desactivado, con lo que recibió y lo que pagó; el premio anterior al historial), a la primera. `test:db` ✅ **1.572 + 1
  omitida** en 64; `verify` ✅ **1.966/1.966**. E2E, no se ejecutó: sin cambio de código; la última completa sigue
  siendo la de D-241 (986/989), aparte de sus repeticiones aisladas. Detalle en `TEST_RESULTS`, D-242.
  **(3) Migraciones:** ninguna nueva. Producción: `0001`–`0079`. Local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-194**, ya no teórico: la rifa activa tiene 25 sorteos sin resultado guardado
  con ventas reales, y sus dos cuentas con el dueño no se tratan como definitivas hasta que el dueño confirme si hubo
  premios; **I-197, nueva**: una entrega mayor que el saldo —abonos de boletas sin terminar o dinero bruto— no se puede
  registrar, con 222 boletas a medias en producción; **I-196**, demostrada, sin casos hoy en producción. Siguen I-195,
  I-190 e I-193.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, D-242 y `RUNBOOK` §11.2. Antes de registrar ninguna historia
  en producción hacen falta las cinco confirmaciones del dueño de §11.2; publicar sigue siendo C0–C7, **sin autorizar**.

- Antes, 2026-09-30, más tarde — **El cierre de cuentas, SOLO EN LOCAL (D-241, `0080`)**: mantenimiento
  posterior a la Fase 9, sin fase ni etiqueta nuevas. **El estado de producción no cambia** y no se volvió a leer: el
  último documentado es `5f84e13` sobre `0079`. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** «Cierre de cuentas» para el Dueño y el Administrador —lo recibido, lo que falta y las cuentas
  cerradas de cada rifa, una cuenta por vendedor directo con su equipo dentro, confirmar entregas también parciales,
  registrar quién pagó cada premio, anular con motivo y cerrar una cuenta en $0— y «Mi cierre de cuentas» para cada
  vendedor, con las cuentas de su equipo si lo tiene. El dinero sigue la cadena integrante → vendedor a cargo → dueño,
  las ganancias salen del motor publicado y solo confirma quien recibe (BR-Z01..BR-Z18).
  **(2) Pruebas:** `verify` ✅ con **1.966/1.966** unitarias en 97 archivos; `test:db` ✅ con **1.563 + 1 omitida** en 64;
  `test:e2e` completa ⚠️ **986/989** —un fallo lo provocó un commit mío durante la corrida y pasa repetido; los otros dos son I-148 e I-090, anteriores—; el volumen (100 cuentas cuadradas aparte) y la publicación ensayada con los privilegios
  de producción, con la comparación en **CONTINUAR**. Errores encontrados y corregidos, entre ellos las llaves foráneas
  de la `0080`, que bloqueaban las escrituras de boletas 5,9 s al migrar por la CLI (ahora 288 ms). Detalle en
  `TEST_RESULTS`, D-241.
  **(3) Migraciones:** `0080` (el cierre de cuentas: tres tablas de hechos inmutables salvo la anulación, cuatro tipos,
  21 funciones —14 de sesión— y la capacidad `settlements.manage`), **solo en local**. Producción: `0001`–`0079`.
  Local: `0001`–`0080`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-194** (premios anteriores al 9 de agosto) e **I-195** (cada lectura recalcula la
  rifa), límites conocidos; **I-196** (con el vendedor a cargo desactivado nadie confirma lo de su equipo), para que
  decida el dueño. Siguen I-190 e I-193.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, D-241 y `RUNBOOK` §11. Publicar es C0–C7, **sin autorizar**;
  la puesta en marcha del primer día (§11.2) la decide el dueño.

- Antes, 2026-09-30, 18:03 UTC — **La configuración de ganancias EN PRODUCCIÓN (D-236 a D-240; `0078` y
  `0079`)**: mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas. Producción sirve **`5f84e13`**
  (`dpl_Ai8D4euCmirhhtYvBqzWQKhG4ZEq`) sobre **`0079`**, publicada con la autorización conjunta del dueño para P4–P10.
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en producción, la lista general de tramos versionada en «Configuración» → «Ganancias de
  vendedores», los dos acuerdos por vendedor, el tramo del jefe con su equipo y la compatibilidad padre–hijo validada en
  la base (D-237); reorganizar recalcula al padre nuevo y el acuerdo de equipo solo lo cambia el padre (D-238); la
  pausa de publicación (D-239); y la redirección a `/login` con lo que pide Supabase (D-236). Todo acuerdo
  administrativo sigue en la mitad, y el integrante por tramos quedó en la versión 1 de su organización.
  **(2) Pruebas:** CI 2/2 en el PR y en `main`; `verify:remote` **54/54** antes de abrir y después; la comparación de
  P9 contra la foto de la ventana, **CONTINUAR**; la revisión del dueño, conforme; registros sin errores. Detalle en
  `TEST_RESULTS`, P4–P10.
  **(3) Migraciones:** `0078` (listas de tramos versionadas y acuerdos) y `0079` (reorganizar recalcula al padre nuevo;
  el acuerdo de equipo, del padre), **aplicadas en producción**. Producción y local: `0001`–`0079`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-190** e **I-193**, abiertas; la restauración en el proyecto alojado, sin
  ensayar (I-183). **Punto de reversión del código:** el puente `dpl_EWVDMtZTmjZmAo3N3wrmt53Qtpu8`, **solo después** de
  recuperar el esquema con la foto de P6 (`RUNBOOK` §10.5).
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a y `DEPLOYMENT` §3.2.u. Siguiente trabajo del dueño: «Cierre
  de cuentas».

- Antes, 2026-09-30, 13:40 UTC — **D-240: las herramientas de la publicación, corregidas, SOLO EN LOCAL
  (sin migración)**: mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas. **El estado del producto no
  cambia**: producción sigue sirviendo `9a64986` sobre `0077`, sin pausa, y no se tocó ni se leyó. Los seis puntos de
  `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** ninguna de la aplicación; `src/` no cambia. De las herramientas: la comparación de P9
  comprueba los efectos de datos de la `0078` y la `0079` (I-191), la recuperación devuelve los permisos de la foto de
  antes de migrar (I-192) y la restauración es una orden que se detiene ante el primer fallo.
  **(2) Pruebas:** `verify` ✅ con **1.948/1.948** unitarias en 96 archivos; `test:db` ✅ con **1.515 + 1 omitida** en 62;
  y el ensayo de P3 repetido sobre la misma copia, con P9 en CONTINUAR y la recuperación idéntica a antes de migrar.
  Errores encontrados y corregidos: las guardas de la pausa de los dos SQL de restauración. Detalle en `TEST_RESULTS`,
  D-240.
  **(3) Migraciones:** ninguna nueva. Producción: `0001`–`0077`. Local: `0001`–`0079`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-190**, abierta; **I-193**, nueva e informativa (`retirar` sin la pausa
  instalada); la recuperación y la restauración siguen sin ensayarse en el proyecto alojado (I-183).
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, `DECISIONS` D-240 y `RUNBOOK` §5.2 y §10. **Pendiente del
  dueño:** elegir la ventana y autorizar P4.

- Antes, 2026-09-30, 01:16 UTC — **PB: el puente de la pausa EN PRODUCCIÓN (D-239, sin migración)**:
  mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas. Producción sirve **`9a64986`**
  (`dpl_EWVDMtZTmjZmAo3N3wrmt53Qtpu8`), publicado por avance rápido desde `cac81e8` con la autorización del dueño solo
  para PB, y sigue en **`0077`**, sin la `0078`, sin la `0079` y **sin la pausa instalada**. Antes, el 2026-09-29, el
  diagnóstico previo en solo lectura (P0 y P1) salió conforme y limpio. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** con la API de datos en pausa de publicación, producción ya **no** cierra la sesión de nadie ni
  dice «Tu cuenta está inactiva»: lleva a `/mantenimiento` —«Estamos actualizando Rifas»— conservando la sesión, y una
  acción responde su mensaje. Con la API normal, nada cambia. La configuración de ganancias sigue sin publicar.
  **(2) Pruebas:** CI del PR #8 sobre `9a64986`, 2/2; en vivo, antes y después, 36/36 rutas, 7/7 cabeceras, 0 secretos y
  `verify:remote` 49/49; después, `/mantenimiento` en 200 y el identificador del puente servido; registros sin errores.
  El uso con sesión no se comprobó (un agente no inicia sesión). Detalle en `TEST_RESULTS`, entrada de PB.
  **(3) Migraciones:** ninguna. Producción: `0001`–`0077`. Local: `0001`–`0079`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** los de la entrada anterior; **I-115**, ya solo fuera de la pausa; e **I-190**,
  abierta: en la revisión del dueño —la navegación funcionó— la ficha de un vendedor abierta como Administrador tardó más
  de lo habitual. Sin causa demostrada, porque los registros de este plan no guardan la duración; **no se encontró una
  regresión atribuible al puente en las comparaciones realizadas**: en local las dos versiones miden igual y hacen las
  mismas llamadas. **Punto de
  reversión del código:** `dpl_BtpaT5y83gtFjBJ1DxioNZ5VAAaK` (`cac81e8`), compatible mientras la pausa no esté
  instalada.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, `DEPLOYMENT` §3.2.t y §3.3.c, `RUNBOOK` §10. **Pendiente del
  dueño:** autorizar P2 y las siguientes puertas, una por una.

- Antes, el 2026-09-29, al final — **La publicación de D-237 y D-238, preparada y ensayada, SOLO EN LOCAL (D-239,
  sin migración nueva)**: mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, en la rama
  `feature/detalle-boleta-admin`, sin empujar, y un puente en la rama local `fix/puente-pausa-publicacion`, sin empujar.
  Producción no cambia: sigue sirviendo `cac81e8` y **no tiene ni la `0078` ni la `0079`**. Los seis puntos de
  `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** la **pausa de publicación** —con la API cerrada, quien navega ve «Estamos actualizando Rifas»
  en `/mantenimiento` conservando su sesión, una acción dice el mensaje y conserva lo escrito, y solo pasan los perfiles
  permitidos—, con su herramienta (`scripts/maintenance-pause.ts`: instalar, cerrar y drenar, permitir, abrir solo con
  código y base emparejados, retirar) y su **puente** (`cac81e8` con solo eso); la **comprobación previa de la
  recuperación** y de los estados de la migración (`scripts/earning-recovery-check.ts`), con el guardia del propio
  script diciendo todas las condiciones; y la **restauración completa** del respaldo (`RUNBOOK` §5.2). **I-184**: el
  dueño decidió mantener el rechazo, como limitación aceptada. Ninguna pantalla de negocio cambia.
  **(2) Pruebas:** línea base igual al relevo (`verify` 1.839/1.839, `test:db` 1.499 + 1). Al cerrar: `verify` exit 0
  (**1.887/1.887** en 93 archivos); `test:db` **1.510 + 1** (61 archivos); E2E de los recorridos afectados **103/103**; el
  puente, `verify` **1.812/1.812** y `test:db` **1.452 + 1**, y su E2E de la pausa 4/4 sobre `0077` y 3/3 sobre `0079`.
  **Ensayado en local** (`TEST_RESULTS`, D-239): la `0079` fallando después de la `0078` —aislado y por una sesión
  corriente— deja la base en `0078` (I-186) y las dos salidas funcionan; la `0078` fallando por un cerrojo la deja en
  `0077`; los tres escenarios de recuperación (inmediata, con actividad posterior conservada, y negada con las dos
  condiciones); la restauración en 10,6 s con 0 filas distintas y una sola diferencia cosmética, y su conciliación.
  **Errores encontrados y corregidos:** un respaldo tomado con la pausa instalada no se restauraba (I-187); restaurar
  conservando el esquema ensanchaba privilegios de tablas inmutables (I-188); y cuatro propios del arnés.
  **(3) Migraciones:** **ninguna nueva**. Local: `0001`–`0079`; producción: `0001`–`0077`. Fuera de `migrations/`:
  `supabase/maintenance/pausa.sql` y `pausa_retirar.sql` (la pausa, temporal), `supabase/recovery/restauracion_vaciar_public.sql`
  y `restauracion_despues.sql` (restaurar), y el guardia de `supabase/recovery/0079_a_0077.sql`, ahora con todas las
  condiciones a la vez y entre marcas.
  **(4) Variables de entorno:** ninguna nueva. `maintenance-pause.ts --production` lee de `.env.local` las que ya
  existen: `SUPABASE_DB_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
  `SUPABASE_SERVICE_ROLE_KEY` y `NEXT_PUBLIC_SITE_URL`.
  **(5) Problemas que permanecen:** **I-186** —la CLI no hace atómico el par: mitigado por la pausa y los procedimientos
  de estado—; **I-182**, mitigado por la pausa; **I-183**, resuelto en local y **sin validar en el proyecto alojado**;
  **I-189** —`price-migration` E7 depende de que no haya otra rifa de $100.000 con ventas—; I-115 fuera de la pausa;
  I-068, I-171, I-177, I-178, I-179 e I-185, como estaban. Límites de la pausa: no cubre conexiones directas y el
  catálogo público promete «unos segundos».
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, D-239, `RUNBOOK` §10 y §5.2, `DEPLOYMENT` §3.3.c y
  `SECURITY` §4.26. **Pendiente del dueño:** autorizar la publicación puerta por puerta —el puente primero— y decidir lo
  que el diagnóstico encuentre en producción (**cambia dinero**).

- Antes, ese mismo día, más tarde — **Revisión de D-237 antes de publicarla, SOLO EN LOCAL (D-238, migración
  `0079`)**: mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, en la rama `feature/detalle-boleta-admin`,
  sin empujar. Producción no cambia: sigue sirviendo `cac81e8` y **no tiene ni la `0078` ni la `0079`**. Los seis puntos de
  `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** reorganizar un equipo recalcula en el mismo cambio al integrante, a su padre anterior **y a su
  padre nuevo**, también cuando el integrante gana lo mismo (I-180); el acuerdo de equipo de un integrante lo cambia
  **solo su vendedor padre**, también frente al Dueño y al Administrador por la API (I-181); un **diagnóstico previo** de
  solo lectura sobre el esquema `0077` (`scripts/earning-precheck.ts`); y la publicación y su recuperación, **preparadas y
  ensayadas** (`RUNBOOK` §10, `supabase/recovery/0079_a_0077.sql`). Ninguna pantalla cambia.
  **(2) Pruebas:** línea base igual al relevo (`verify` 1.823/1.823, `test:db` 1.483 + 1). **12 de las pruebas nuevas fallan
  con la `0078`** y pasan con la `0079`. Al cerrar: `verify` exit 0 (**1.839/1.839** unitarias en 91 archivos); `test:db`
  **1.499 + 1** (60 archivos) desde la base recién sembrada; una segunda pasada sobre la misma base falla en `list-order`
  —**anterior**, reproducido en `aa11ad4` y registrado como **I-185**—; E2E de los recorridos afectados **65/65** (la completa
  no se repitió: su referencia, 966/973, es la histórica de D-237). **Ensayo en local** sobre 5.401 boletas: el diagnóstico
  encontró los cinco problemas sembrados, la `0078` se detuvo donde dijo, `commission_agreement_problems()` repitió lo
  anticipado, la ventana y las cuatro combinaciones de código y base medidas, la recuperación con estructura idéntica y
  dinero idéntico, su negativa sin tocar nada y la restauración conciliada (`TEST_RESULTS`, D-238). Rendimiento:
  +0,3–0,8 ms en reorganizar; cambiar acuerdos y cobrar, igual. Errores encontrados y corregidos: la autocomprobación de
  la `0079` habría contado filas en cero, y los traslados cruzados se interbloqueaban (52 de 60) hasta los cerrojos en orden.
  **(3) Migraciones:** **`0079_earning_reorganization_and_team_agreement_owner.sql`** — reescribe
  `memberships_validate_seller_agreements` (el acuerdo de equipo solo del padre, permisos antes que reglas, cerrojos de
  los dos jefes al reorganizar) y `memberships_sync_commission` (recalcula al padre nuevo), y se comprueba sola: recuenta
  todo y se deshace si un peso cambia. Ninguna tabla ni columna. Local: `0001`–`0079`; producción: `0001`–`0077`. Fuera de
  `migrations/`, `supabase/recovery/0079_a_0077.sql`: la vuelta a `0077` con los datos conservados.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-182** —con tráfico la `0078` se interbloquea y se deshace: se publica sin tráfico
  y con `lock_timeout`—; **I-183** —el respaldo lógico no devuelve el historial de migraciones, los disparadores de
  `auth.users` ni algunos privilegios—; **I-184** —un traslado cuyo acuerdo de equipo no cabe en el padre nuevo no tiene
  camino: lo decide el dueño—; la ventana entre migrar y desplegar rompe el panel del vendedor y «Mi equipo» (medido);
  I-068, I-177, I-178 e I-179, como estaban.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, D-238, `RUNBOOK` §10 y BR-G25, G33 y G34. **Pendiente del
  dueño:** autorizar la publicación puerta por puerta, decidir lo que el diagnóstico encuentre en producción (**cambia
  dinero**) e I-184.

- Antes, ese mismo día — **Configuración de ganancias, SOLO EN LOCAL (D-237, migración `0078`)**:
  mantenimiento posterior a la Fase 9, antesala del futuro «Cierre de cuentas», sin fase ni etiqueta nuevas, en la rama
  `feature/detalle-boleta-admin`, sin empujar. Producción no cambia: sigue sirviendo `cac81e8` y **no tiene la `0078`**.
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** la **lista general de tramos** es una plantilla versionada que el personal edita en
  «Configuración» → «Ganancias de vendedores» (guardar crea una versión y no recalcula a nadie); el **alta del personal**
  elige ganancia fija o por tramos —la lista general o **personalizados**—, nunca la mitad; la **ficha** dice cómo se le
  paga a cada vendedor y deja **cambiarlo** de forma explícita, anunciando qué rifas recalcula; el **tramo de un jefe
  cuenta sus boletas y las de su equipo**, y gana por cada boleta del equipo **su tarifa menos la del integrante**; un
  integrante **nunca** puede ganar más que su padre, con ningún conteo ni en ninguna rifa; el panel del vendedor
  distingue lo propio, lo del equipo y el total. Quien ya cobraba la mitad **la conserva**, sin convertirla. I-176
  cerrada.
  **(2) Pruebas:** `verify` exit 0 (**1.823/1.823** unitarias en 90 archivos); `test:db` **1.483 + 1** (60 archivos; +39 de
  `earning-agreements.test.ts`, con un modelo independiente contra todas las filas y la mutación del cerrojo); E2E
  completa **966/973** desde la base recién sembrada —dos fallos provocados por este trabajo y corregidos (**18/18** al
  repetirlos sobre la base que dejó la completa), tres anteriores y documentados (I-090, la hermana de I-164, I-106) y dos
  intermitencias ajenas, I-178 e I-179, esta reproducida en la base—; conservación demostrada dos veces sobre 5.529 boletas (0 diferencias) y autocomprobada por la
  migración; rendimiento medido antes y después (`TEST_RESULTS`, D-237). Errores encontrados y corregidos: una primera
  versión del motor más lenta (reescrita), el alta que explicaba la mitad a quien no podía dar de alta (`E1-05`),
  «1 boletas», en la interfaz unos tramos a medias que viajaban con el fijo elegido, y dos E2E que suponían la regla
  anterior —una preparación que colgaba un integrante por tramos de quien conserva la mitad, y la que negaba al personal su
  «Configuración»—.
  **(3) Migraciones:** **`0078_seller_earning_agreements.sql`** — listas de tramos inmutables y versionadas, dos
  acuerdos por membresía, el conteo del tramo y el faltante medido en `seller_commissions`, la compatibilidad
  padre–hijo en todo camino, cuatro RPC, el diagnóstico `commission_agreement_problems()`, 38 funciones con su
  `EXECUTE` exacto autocomprobado, y retira `commission_tiers`. Local: `0001`–`0078`; producción: `0001`–`0077`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** la `0078` **no es aditiva** y no se revierte con un despliegue (`RUNBOOK` §10,
  `DEPLOYMENT` §3.3.b); I-068 sigue esperando al dueño y sus textos ya no son verdad; **I-177**: las altas por interfaz de
  `equipo.spec.ts` necesitan que ninguna rifa barata en borrador las preceda (sembrar antes); **I-178** e **I-179**, dos
  intermitencias de historial ajenas a D-237, documentadas; I-164, I-075, I-090, I-106 y la
  agrupación `Invalid Refresh Token`, sin encargo.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, D-237 y BR-G27..BR-G35. **Pendiente del dueño:** publicar
  —con el diagnóstico de `RUNBOOK` §10.1 leído antes— y decidir qué hacer si en el proyecto real apareciera un par
  incompatible, un faltante o una estructura de tres niveles: cambia dinero.

- Antes — 2026-09-28 en Bogotá (2026-09-29 UTC) — **I-174 resuelta, SOLO EN LOCAL (D-236)**: mantenimiento
  posterior a la Fase 9, sin fase ni etiqueta nuevas, en la rama `feature/detalle-boleta-admin`, sin empujar.
  Producción no cambia: sigue sirviendo `cac81e8`. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** el proxy aplica lo que Supabase pide escribir —cookies renovadas o borradas, fragmentos
  incluidos, y `Cache-Control`, `Expires` y `Pragma`— a la respuesta que deja pasar la petición **y a la redirección a
  `/login`**, que antes salía sin ello. Sin cambios en `getUser()`, CSP, nonce, rutas, `next`, `signOut()`, tiempos de
  sesión, políticas, dependencias ni configuración de Supabase.
  **(2) Pruebas:** reproducido antes, con Auth simulado (8 de 12 pruebas nuevas fallan con el proxy anterior) y en un
  build de producción con GoTrue local (la 307 sin `Set-Cookie`; errores del servidor 2 + 2, después 2 + 0).
  `session-proxy.test.ts` 12/12, también en orden aleatorio; `verify` exit 0 (1.793/1.793); `test:db` 1.444 + 1; E2E
  de `security`, `owner-users` y la navegación, 42/42 con la base recién sembrada —con la de `test:db`, `owner-users:15`
  y `:43` fallan igual con el proxy anterior (I-151)—; sin la E2E completa (`TEST_RESULTS`, I-174).
  **(3) Migraciones:** ninguna; siguen `0001`–`0077`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** la **causa** de la agrupación `Invalid Refresh Token` sigue sin confirmar: la
  corrección evita que la renovación fallida se repita en `/login`, no la primera. **I-175**: las cookies de sesión no
  son `HttpOnly` ni `Secure` (documentación corregida, comportamiento igual). I-164, I-075, I-090 e I-106, sin encargo.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a y D-236. **Pendiente del dueño:** publicar D-236, y decidir si
  cerrar sesión cierra solo este dispositivo o todos —hoy, todos—.

- Antes — 2026-09-28, 18:00 UTC, y cierre el 2026-09-29 a las 00:20 UTC — **I-173 EN PRODUCCIÓN (D-235)**:
  mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, con autorización expresa del dueño para publicar
  la versión que revisó en local, `cac81e8`.
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en producción desde las 18:01:41 UTC (`dpl_BtpaT5y83gtFjBJ1DxioNZ5VAAaK`): en el detalle de
  boleta del vendedor, los dos estados se reparten por el ancho de la tarjeta y «Pendiente de aprobación» ya no se monta
  sobre «Sin venta». Nada más.
  **(2) Pruebas:** sin cambio de código desde el cierre local (`verify` 1.781/1.781, `test:db` 1.444 + 1, las 31 suites
  E2E del detalle del vendedor 326/327 —I-090 con su evidencia causal; I-164 reproducida en las versiones publicadas—;
  sin la E2E completa). CI **2/2** en el PR #7 (run `36461364645`). En vivo, en solo lectura: `b21a1caa33c5` servido,
  35/35 rutas iguales que antes, 7/7 cabeceras, 0 secretos, `verify:remote` 49/49 antes y después, y 0 errores ni 5xx
  desde el despliegue (`TEST_RESULTS`, publicación de I-173).
  **(3) Migraciones:** ninguna; siguen `0001`–`0077`, también en producción.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-164, I-075, I-090 e I-106, anteriores y sin encargo; la agrupación `Invalid
  Refresh Token` del proxy, conocida y sin investigar, vista otra vez a las 16:42 UTC, antes de publicar. Punto de
  reversión: `dpl_28diGFnRGMkFDbAGBMEFLKiLViv2` (`5a53bfc`), compatible.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a; y que los dos commits de documentación de esta publicación
  y de su cierre están solo en la rama.
  **Cierre, 2026-09-29, 00:13 UTC:** el dueño revisó en producción, con su sesión, el detalle del vendedor en los
  estados que tenía y **aprobó el resultado y el cierre de I-173 / D-235**. El caso de una boleta **pendiente de
  aprobación** no se probó en producción —no hay ninguna— y queda **validado solo en local**, aceptado así por el
  dueño. Sus registros, dentro de la hora: sin errores ni operaciones; lo anterior a las 23:15 UTC, ya no legible.

- Antes — 2026-09-28, tarde — **I-173 resuelta, SOLO EN LOCAL (D-235)**: mantenimiento posterior a la Fase 9,
  sin fase ni etiqueta nuevas, en la rama `feature/detalle-boleta-admin`, sin empujar. Producción no cambia: sigue
  como la dejó la publicación de D-234. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en el detalle de boleta del vendedor, «Estado» y «Estado de pago» se reparten por el ancho
  de la tarjeta —una columna hasta 22 rem y dos desde ahí—, como en el detalle administrativo; «Pendiente de
  aprobación» ya no se monta sobre «Sin venta». Sin cambios de textos, colores, importes, consultas ni acciones.
  **(2) Pruebas:** reproducido antes con medidas y capturas (27 px a 320, 7 a 360); después, 0 de 56 medidas con
  problema y escritorio idéntico. Prueba de regresión que falla con el componente anterior y pasa con la corrección;
  `detalle-boleta-composicion` 20/20; `verify` exit 0 (1.781/1.781); `test:db` 1.444 + 1; E2E de las 31 suites que
  abren el detalle del vendedor: 326/327, con I-090 como único fallo, que sola pasa (`TEST_RESULTS`, I-173).
  **(3) Migraciones:** ninguna; siguen `0001`–`0077`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-164, I-075, I-090 e I-106, anteriores y sin encargo. En tableta, con una
  boleta vendida, «Información de venta» queda con 44–94 px de aire por la pareja de fila (D-235).
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a; que la rama lleva, sin empujar, los dos commits de
  documentación de la publicación de D-234 y el de I-173.

- Antes — 2026-09-28, 14:00 UTC, y cierre a las 16:38 UTC — **El detalle de boleta administrativo EN
  PRODUCCIÓN (D-234)**:
  mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, con autorización expresa del dueño para publicar
  la versión que revisó en local como Dueño y como Administrador, `5a53bfc`. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en producción desde las 14:01:11 UTC (`dpl_28diGFnRGMkFDbAGBMEFLKiLViv2`): el detalle de
  boleta del Dueño y del Administrador en cuatro tarjetas, con las piezas que comparte con el del vendedor; el del
  vendedor, sin un píxel de cambio. Nada más: ni I-173 ni otros arreglos.
  **(2) Pruebas:** sin cambio de código desde el cierre local (`verify` 1.781/1.781, `test:db` 1.444 + 1, E2E
  962/963); su único fallo, I-164, **reproducido en la versión publicada** `ee3d793` —10 de 24 frente a 6 de 24, sin
  diferencia significativa—. CI **2/2** en el PR #6 (run `36428917877`). En vivo, en solo lectura: `9344d62d5e40`
  servido, los 5 selectores de D-234, 35/35 rutas iguales que antes, 7/7 cabeceras, 0 secretos, `verify:remote` 49/49
  antes y después, y 0 errores ni 5xx (`TEST_RESULTS`, publicación de D-234). **Cierre, 16:34–16:38 UTC:** el dueño
  revisó en producción, con su sesión, el detalle de boletas disponibles, con abonos y pagadas **como Administrador y
  como Vendedor**; **como Dueño, no lo confirmó** en producción. Sus registros, leídos dentro de la hora: de 16:29 a
  16:32, un detalle del personal y tres del vendedor, sin 4xx, 5xx ni errores y sin ninguna operación de negocio; lo
  anterior a las 15:35 ya no se puede leer.
  **(3) Migraciones:** ninguna; siguen `0001`–`0077`, también en producción.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-164 —abierta, la prueba sin acotar—, I-173 —la insignia del vendedor a 320–360
  px—, I-075, I-090 e I-106, todos anteriores. Punto de reversión: `dpl_92arEyyhRL4L8uHLNt1iGjGsn5BA` (`ee3d793`),
  compatible.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a; que los dos commits de documentación de esta publicación
  están solo en la rama; que el detalle como Dueño no se confirmó en producción; y que **I-173** es la siguiente tarea,
  independiente.

- Antes — 2026-09-27 en Bogotá, después de la publicación de abajo — **El detalle de boleta administrativo,
  recompuesto (D-234), SOLO EN LOCAL**: mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, en la rama
  `feature/detalle-boleta-admin`, sin empujar. Producción no cambia: sigue como la dejó la publicación de D-230 a D-233.
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** el detalle de boleta del Dueño y del Administrador en cuatro tarjetas —Números de la boleta,
  Vendedor y rifa, Estado y venta, Detalles de la boleta—, con las piezas del vendedor; una columna hasta `lg` y dos
  desde ahí; las cinco acciones con sus condiciones, a 44 px en el teléfono y bajo el título hasta `lg`. Sin cliente,
  precio, abonos ni «Abonada» (D-198). El detalle del vendedor, sin un píxel de cambio.
  **(2) Pruebas:** `verify` exit 0 (**1.781/1.781**, +1), `test:db` **1.444 + 1**, E2E completa **962/963** en 54,1
  min —el fallo, `ventas-por-fecha:257`, es **I-164** y aislado da 18/18—; la suite nueva `detalle-boleta-admin`
  **37/37**, con seis mutaciones detectadas y **0 filas** en la base también ante fallos; el detalle del vendedor,
  **84 de 84 capturas idénticas** antes y después (`TEST_RESULTS`, D-234).
  **(3) Migraciones:** ninguna; siguen `0001`–`0077`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-173, nueva y anterior —la insignia «Pendiente de aprobación» del **vendedor** se
  monta sobre «Sin venta» a 320 y 360 px—, sin corregir; I-075, I-090 e I-106, abiertas y anteriores.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a; que `TicketDetailParts` es de los dos portales; y que la rama
  lleva además los dos commits de documentación de la publicación anterior, sin empujar.

- Antes — 2026-09-28, madrugada UTC — **Color v2 y el detalle de boleta del vendedor EN PRODUCCIÓN (D-230 a
  D-233)**: mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, con autorización expresa del dueño para
  publicar la versión que revisó, `ee3d793`. Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** en producción desde las 00:23:10 UTC (`dpl_92arEyyhRL4L8uHLNt1iGjGsn5BA`): los roles de
  Color v2 en la capa de tokens, `data/category/6` en `gold/700`, el detalle de boleta del vendedor en seis tarjetas y
  el número diario y el semanal con sus dos tonos. El detalle administrativo, sin cambios.
  **(2) Pruebas:** sin cambio de código desde el cierre local (`verify` 1.780/1.780, `test:db` 1.444 + 1, E2E 924/927);
  sus 3 fallos, **explicados contra la versión publicada** `6943b7f` —I-075 1/10 y 1/10, I-106 9/30 y 14/30, sin
  diferencia significativa, e I-090 con su evidencia causal—. CI **2/2** en el PR #5 (run `36361623535`). En vivo, en
  solo lectura: `087eb866b494` servido, Color v2 12/12 en su selector, 35/35 rutas iguales que antes, 7/7 cabeceras, 0
  secretos, `verify:remote` 49/49 antes y después, y 0 errores ni 5xx (`TEST_RESULTS`, publicación de D-230 a D-233).
  **(3) Migraciones:** ninguna; siguen `0001`–`0077`, también en producción.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-075, I-090 e I-106, abiertos y anteriores —se reproducen con la versión
  publicada—. El portal no tiene modo oscuro accesible: los tonos oscuros existen, pero en producción solo se ve el
  claro. Punto de reversión: `dpl_8A5qzJkasdV7tt3HtN23YuH1j8Tc` (`6943b7f`), compatible.
  La **revisión del dueño con su sesión**, hecha a las 00:31–00:33 UTC, con sus registros limpios.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a y que el
  commit de documentación de esta publicación está en la rama, **sin empujar a propósito**.

- Antes — 2026-09-27 — **Color v2 cerrado y los dos tonos de los números (D-232 y D-233), SOLO EN LOCAL**:
  encargo del dueño tras aprobar la distribución de D-231; mantenimiento posterior a la Fase 9, sin fase ni etiqueta
  nuevas, en la misma rama `feature/color-v2-detalle-boleta`. Producción no cambia: sigue como la dejó D-229 (abajo).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** `data/category/6` en claro pasa a `gold/700` y cumple 3:1 (**I-172 cerrada**); Catalog lleva
  los valores de Dark, explícito en Figma con un modo propio; los 28 roles de Figma son alias de sus primitivas; y el
  número diario y el semanal vuelven a tener cada uno su tono de índigo, con cuatro roles nuevos del acento y sus
  equivalentes en oscuro (D-233). `detalle-boleta-composicion` borra lo que crea, y `purgeTestData`, también su
  bitácora. Sin cambios en la distribución aprobada, consultas, dinero, acciones, permisos ni en el portal
  administrativo.
  **(2) Pruebas:** `verify` exit 0 con **1.780/1.780** unitarias (+16; la auditoría WCAG, **93 de 93**) · `test:db` **1.444 + 1 omitida**, igual que antes · `detalle-boleta-composicion` **18/18** dos veces seguidas sin restablecer la base, con **0 filas** nuevas en `public`, y también con un fallo simulado a mitad de `beforeAll` y otro en una prueba · E2E completa **924/927** en 50,7 min: los 3 fallos son I-075, I-090 e I-106, y los tres fallan también con `319bdba` en la misma ventana —I-106, además, pasó 30 de 30 con `HEAD` justo después de fallar 3 de 30 con `319bdba`—. Mutaciones: el dorado anterior (5 fallos), los tonos igualados en el CSS (6) y en la página (1). Errores propios, corregidos antes de probar: un comentario que el shell dejó con huecos y un cuerpo de prueba que quedó suelto al convertirla en bucle (`TEST_RESULTS`, D-232 y D-233).
  **(3) Migraciones:** ninguna; siguen `0001`–`0077`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** ninguno nuevo. Los alcances de los 28 roles de Figma siguen en `ALL_SCOPES`, porque
  no se pidió cambiarlos; y lo que dejó D-229, abajo.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, D-232 y D-233.

- Antes — 2026-09-27 — **colores v2 y el detalle de boleta del vendedor según Figma (D-230 y D-231), SOLO EN
  LOCAL**: mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas, en la rama
  `feature/color-v2-detalle-boleta`. Producción no cambia: sigue como la dejó D-229 (abajo).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** 28 roles de color nuevos en la capa de tokens —descubrimiento, atención, celebración,
  cinco acentos y seis series de datos—, en claro, oscuro y catálogo (D-230); el detalle de boleta del vendedor en
  seis tarjetas con título, en el orden del teléfono y con dos columnas desde `xl`, los números con el acento índigo,
  y siete defectos de la maqueta y de la primera implementación corregidos (D-231). Sin cambios en consultas, dinero,
  acciones, permisos ni en el portal administrativo.
  **(2) Pruebas:** `verify` exit 0 con **1.764/1.764** unitarias (+116 de `color-system-v2`, con la auditoría WCAG: 82 de 84 medidas cumplen —decía 83, corregido en D-232—) · `test:db` **1.444 + 1 omitida**, igual que antes · E2E completa **923/925** en 58,8 min —fallan I-148, reproducido 3/3 **sin** este trabajo, e I-090, 18/18 en aislamiento— · nueva `detalle-boleta-composicion` **16/16**. Las pruebas nuevas se vieron fallar a propósito (cinco mutaciones). Errores propios, corregidos antes de cerrar: demasiado aire entre título y contenido, «REGISTRADO POR» partido a 834 px, la hora partida entre «a.» y «m.», las dos cifras desniveladas a 320 px, y una prueba de foco que no contaba con el `uppercase` (`TEST_RESULTS`, D-230 y D-231).
  **(3) Migraciones:** ninguna; siguen `0001`–`0077`.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-172** —`data/category/6` en claro no cumple 3:1; sin consumidores y bloqueado
  por prueba—; el modo Catalog de los roles v2 y su enlace a las primitivas, por confirmar en Figma; y lo que dejó
  D-229, abajo.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a y las diferencias con Figma de D-231.

- Antes — 2026-09-26 (madrugada UTC; P9 y P10, por la mañana; los registros de la imagen, por la tarde) — **el lote D-211 a D-226 EN PRODUCCIÓN (D-229)**, mantenimiento
  posterior a la Fase 9, sin fase ni etiqueta nuevas, con autorización expresa del dueño para la puerta del lote
  (`DEPLOYMENT` §3.3.a, P0–P10). **P0–P10 cerradas el mismo día**: P9 y P10 con las sesiones del dueño, y los registros de
  la imagen semanal con una segunda prueba leída dentro de la hora.
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades:** lo de D-211 a D-226, **servido** —orden y paginación en la base, control de orden en el
  teléfono en los dos portales, historial de abonos paginado, códigos de rifa desde R1000 y la imagen semanal con
  `sharp` diferido—, sobre Next 16.3.6. `6943b7f` desde las 01:37:51 UTC (`dpl_8A5qzJkasdV7tt3HtN23YuH1j8Tc`), por
  avance rápido desde el puente.
  **(2) Pruebas:** CI **2/2** en el PR #4 y en `main` sobre `6943b7f`; ensayo local del delta **CONTINUAR** y 49/49;
  respaldo **validado** en local (31 tablas y 11.938 filas iguales); en producción, `verify:remote` **49/49**, la
  comparación por fila **CONTINUAR** con 0 filas tocadas, 40/40 rutas iguales, 0 × 5xx, 7/7 cabeceras, 0 secretos y 0
  errores en los registros. Con las sesiones del dueño (P9–P10): la imagen semanal en 2–3 s, descargar y compartir; el
  orden de las tres listas y el historial de abonos paginado, correctos. Errores propios: dos lecturas de la CSP sin
  conexión con Vercel, repetidas sin efecto, y un recorrido de P9 que no pedía avisar al terminar, así que los
  registros de la primera prueba de la imagen ya no se podían leer; los de una segunda, sí: dos 200 desde `6943b7f`,
  sin errores (`TEST_RESULTS`, D-229).
  **(3) Migraciones:** **77 en producción** desde las 01:34:57 UTC: `0075` (orden en `search_tickets` y
  `admin_list_tickets`), `0076` (dos vistas y dos funciones para Vendedores, Rifas y Administradores) y `0077` (el código
  de rifa no se recorta desde R1000).
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** los órdenes que llegan de la pantalla grande o de un enlace guardado (D-216, D-218),
  **sin probar** con sesión; la imagen tardó 2–3 s, frente a ~1 s con el puente, y algo más al volver al módulo, sin
  causa medida —los registros no traen duración—; una agrupación de errores de sesión en el proxy (`Invalid Refresh
  Token`), anterior al lote, observada y sin investigar; la parte general de I-132; I-159, I-160, I-161, I-171 y la prueba hermana de I-164, sin encargo; I-151 e I-059; el
  resto de la auditoría visual, sin autorizar. Reversión del código: **el puente**, `dpl_EP2hsFeRaE63MjRbQRLukvHk9cQA`,
  sin tocar la base; la pulsa el dueño.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a, incluidas las filas **Entorno** y **Git**.

- Antes — 2026-09-26 — **auditoría visual y listas, D-211 a D-226, SOLO EN LOCAL** (mantenimiento
  posterior a la Fase 9, sin fase ni etiqueta nuevas), **y producción comprobada en solo lectura antes de publicarlas
  (D-227)**: servía entonces `9acbfa8` con Next 16.3.0, tiene `0001`–`0074` y le faltan exactamente `0075`–`0077`;
  `verify:remote` 45 OK y las 4 esperadas en rojo. Nada impide autorizar la publicación; no está autorizada. **Y el
  puente (D-228)**, la opción A que eligió el dueño: `e6c2c5f`, `9acbfa8` con solo Next 16.3.6, **preparado y medido
  en local** —E2E 794/798 en `0074` y en `0077`, sus cinco fallos reproducidos en `9acbfa8` con 16.3.0, la imagen
  semanal en los tres órdenes y unitarias 1.522/1.522 en Linux—; **EN PRODUCCIÓN desde el 2026-09-26 a las 00:15:38
  UTC** (`dpl_EP2hsFeRaE63MjRbQRLukvHk9cQA`), por avance rápido tras el CI 2/2, con S4 **cerrada** —la imagen semanal con la sesión del dueño en ~1 s y los registros
  limpios—: **I-170 resuelta**. **El puente ya está en la historia del lote** (fusión `5f5dace`, en local, sin cambiar
  ningún archivo); la publicación del lote, preparada y **no autorizada** (`DEPLOYMENT` §3.3.a). Este archivo se quedó en D-210 mientras corrían
  diez bloques de mantenimiento; **su detalle vive en [`HANDOFF.md`](HANDOFF.md) §1.a y §1.a.0**, uno por
  bloque, y no se copia aquí. Los seis puntos de `CLAUDE.md` §34.3, resumidos para el conjunto:
  **(1) Funcionalidades:** foco al cerrar una confirmación (D-212); las siete listas **ordenan y paginan en
  PostgreSQL** sobre el conjunto filtrado entero (D-213, D-214); control de orden **en el teléfono** para
  «Mis boletas» y «Mis clientes» del vendedor (D-215), que **dice el orden que de verdad aplica** (D-216), y
  en «Boletas» del personal con su lista blanca, sin cliente ni dinero (D-217); buscando, la frase de los
  estados del vendedor dice el orden efectivo, y las pruebas de orden ya no dejan rifas (D-218); el historial de abonos de la ficha pagina en la base
  (D-219, I-156); los códigos de rifa continúan R999 → R1000 sin recortarse (D-220, I-157); la imagen de «Resultados de la
  semana» sale aunque el optimizador de imágenes haya trabajado antes en el mismo servidor (D-223, I-163), y su
  proceso hijo falla sin dejar excepciones sin capturar (corrección de D-223); `sharp` se carga al generar la imagen,
  no al arrancar, así que sin él solo falla la imagen (D-224, I-167); **Next 16.3.6** por GHSA-vcvr-r3jv-pc5j y otros
  dos avisos críticos, con la exposición evaluada, y con él el optimizador ya no quita el cargador SVG, así que el
  proceso hijo de D-223 **se retiró** (D-226, I-170).
  **(2) Pruebas (D-226, la última):** `verify` **exit 0** (1.648 unitarias) · `test:db` **1.444 + 1 omitida** · E2E completa
  en frío **906/909** (I-075 e I-090, anteriores y explicados) · unitarias en Linux **1.648/1.648** · la imagen semanal, en el artefacto Linux aislado y en Windows (desarrollo y `next start`), en los dos
  órdenes con el optimizador y siempre con el mismo PNG. **(D-225):** `list-order` → `prize-award-history` sin restablecer, dos veces: 32/32 y 70/70, y
  las 62 tablas idénticas tras cada `list-order` · `test:db` completo **1.444 + 1 omitida** · I-168 medida en `9acbfa8`
  en desarrollo y en `HEAD` con `next start`. **(D-224):** `verify` **exit 0** (1.661 unitarias) · `test:db` **1.444 + 1 omitida** en base limpia · E2E
  completa en frío **907/909** (I-075 e I-106, anteriores; una primera pasada, cortada por I-168, también anterior) · **en Linux** (Docker, Node 24 y 20): unitarias **1.661/1.661**, artefacto
  aislado con libvips y PNG idéntico al de referencia, y arranque en frío sin `sharp` con las rutas en 200. Detalle y errores encontrados, en
  [`TEST_RESULTS.md`](TEST_RESULTS.md).
  **(3) Migraciones:** **77**, tres nuevas y **solo en local** — `0075_orden_de_listas.sql` (orden en
  `search_tickets` y `admin_list_tickets`) y `0076_orden_en_la_base.sql` (dos vistas y dos funciones para
  que Vendedores, Rifas y Administradores no lean su lista entera) y `0077_raffle_short_code_mil.sql` (el
  código de rifa no se recorta a partir de la 1.000).
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** I-163 **corregido en local** y, con Next 16.3.6, **resuelto en origen**, sin comprobar en Vercel (D-223, D-226); **I-167** resuelta en
  local (D-224) y sin comprobar en Vercel; **I-166**, acotada a Windows, sin comprobar en Vercel —que usa Node 24.x por configuración, sin
  la versión exacta (D-227)—; **I-169** resuelta en local (D-225); **I-168**, defecto de Next 16.3.0 anterior al lote que afecta a
  `next dev` y a `next start` —en Vercel no aplica según Next, sin comprobar—, que 16.3.6 **no** corrige; su prueba se
  sincronizó (D-226); **I-170**, producción en Next 16.3.0, dentro del rango de tres avisos críticos y sin explotabilidad
  demostrada en su configuración, hasta publicar 16.3.6 (D-226); el ACL de `search_tickets`, **comprobado**: ya tiene `service_role` y publicar no lo cambia (I-132, parte
  general abierta; D-227); la reversión tras publicar vuelve a Next 16.3.0 hasta publicar el puente de D-228, ya aprobado y preparado; **I-171**
  (una prueba unitaria que falla en una copia de Windows con CRLF) y la prueba hermana de I-164, sin acotar, las dos sin
  corregir (D-228); **I-159**, **I-160**, **I-161**, **I-151**
  y **I-059**; el resto de la auditoría visual, sin autorizar.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a —incluidas las filas **Entorno** y **Git**— y §1.c.
  **Nada de esto está en producción**, y la rama no se ha fusionado.


- Antes — 2026-09-19, más tarde — **D-210 EN PRODUCCIÓN** (`9acbfa8`, mantenimiento posterior a la Fase 9,
  sin fase ni etiqueta nuevas; autorización expresa para publicar).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** la alineación de campos **servida**: `FormItem` con `content-start`.
  **(2) Pruebas ejecutadas:** PR #2 CI **2/2** (`35469232380`); `main` CI **2/2** (`35469563720`); en vivo 27/27 rutas,
  7/7 cabeceras, 0 secretos, identificador `484ebe210458`, `verify:remote` **46/46**.
  **(3) Migraciones:** ninguna. Siguen **74**.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** comprobación **con sesión** pendiente del dueño; Figma; I-147, I-150, I-090, I-106,
  I-148, I-149.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a; `DEPLOYMENT` §3.2.n; el punto de reversión es **`6401bd0`**,
  no `318357c`. El commit de este cierre está en la rama.

  Antes, ese mismo día — **la prueba de oscuro de D-210, corregida, SOLO EN LOCAL**
  (mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** las mismas de D-210; `FormItem` no se tocó. La E2E de oscuro añade `.dark`
  después de abrir el diálogo y exige el token `#0a0a0a`.
  **(2) Pruebas ejecutadas:** con `73f3e83`, exigir `.dark` recibió `false`. Corregida: escritorio **16/16**, teléfono
  **3/3**. Detalle en `TEST_RESULTS`.
  **(3) Migraciones:** ninguna. Siguen **74**.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** los de D-210 (Figma) e I-147, I-150, I-090, I-106, I-148 e I-149.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a; no volver a encender el tema con un `addInitScript` al nacer
  la página.

  Antes, ese mismo día — **alineación de campos en la misma fila, SOLO EN LOCAL** (D-210,
  mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** cuando dos campos comparten fila, sus controles quedan alineados por arriba;
  la ayuda y el error siguen debajo de su campo. Una sola clase en `FormItem`: `content-start`.
  **(2) Pruebas ejecutadas:** la E2E de Día/Hora **falló con 14 px** antes y pasó después; escritorio **15/15**,
  teléfono **3/3**. `verify` **1.522/1.522**; `test:db` **1.402 + 1**. ⚠️ La casilla «oscuro» de esa pasada no
  activaba `.dark`. Detalle en `TEST_RESULTS`.
  **(3) Migraciones:** ninguna. Siguen **74** en local y en producción.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** Figma `Pattern / Form` aún no declara la regla entre campos contiguos; el contrato
  técnico está en `ARCHITECTURE` §8.2.c. Siguen I-147, I-150, I-090, I-106, I-148 e I-149.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a; D-210; no quitar `content-start` de `FormItem`. **Siguiente:**
  nada de esta corrección; el dueño sigue con las comprobaciones de D-209.

  Antes, ese mismo día — **D-209 EN PRODUCCIÓN, con I-140 corregida** (mantenimiento posterior a la
  Fase 9, sin fase ni etiqueta nuevas; con autorización expresa del dueño para una sola ejecución, D-209 §7).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** Bre-B y «Otros» en «Cuentas para recibir pagos» **ya están en producción**:
  `0073` y `0074` desde las 17:53 UTC y su código, `6401bd0`, desde las 17:57 UTC. **I-140** corregida en la prueba de
  la bitácora del personal, que ya no pone en rojo el CI. La reversión, **medida** con el código anterior y escrita en
  dos escenarios (`DEPLOYMENT` §2.2).
  **(2) Pruebas ejecutadas:** local, `verify` **1.522/1.522**, `test:db` **1.402 + 1** —también en dos pasadas
  seguidas—, E2E de cuentas y recordatorios **46/47** (I-150) y completa **778/779** (I-090); I-140 reproducida y cuatro
  mutaciones detectadas. CI **2/2** en el PR #1 y en `main`. Producción: `verify:remote` 44 + 2 en rojo antes y
  **46/46** después; cinco comparaciones por fila, **todas CONTINUAR**; en vivo en verde y sin errores de ejecución.
  **La comprobación del dueño**: una llave con «@» se guardó correctamente (en local). Detalle en `TEST_RESULTS`.
  **(3) Migraciones:** **74** en local y **74 en producción**: los dos entornos, a la par.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-147** (impacto bajo); **I-150**, nueva y anterior (una E2E que mide durante una
  animación: impacto, una pasada en rojo que no es del producto); siguen I-090, I-106, I-148 e I-149 en las pruebas, e
  I-133, I-087, I-136, I-142, I-144 y la auditoría de I-132 e I-137. **El punto de reversión** solo vale mientras no haya
  cuentas Bre-B ni «Otros».
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a; D-209 §7; `DEPLOYMENT` §2.2 y §3.2.m; y que el commit de
  cierre está en la rama y **no** en `main`. **Siguiente:** las comprobaciones con sesión del dueño.

  Antes, ese mismo día — **la promoción de D-209 está AUTORIZADA** por el dueño para una sola
  ejecución (D-209 §7), con **I-140 corregida en la prueba** antes de publicar; su resultado se registra al cerrarla.

  Antes, ese mismo día — **Bre-B y «Otros» en las cuentas para recibir pagos, SOLO EN LOCAL** (D-209,
  migraciones `0073` y `0074`; mantenimiento posterior a la Fase 9, sin fase ni etiqueta nuevas).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** dos formas más en «Configuración» → «Cuentas para recibir pagos»: **Bre-B**
  («Tu llave», titular y nombre para reconocerla) y **Otros** («Número o identificador», titular y nombre para
  reconocerla), en un campo de **texto** y nunca en el de teléfono. Se crean, editan, listan, ordenan, archivan,
  vuelven a usar y salen al final del mensaje de los recordatorios sin la etiqueta privada. La llave se guarda **tal
  cual**, sin «@» añadido ni exigido, y solo pierde los espacios exteriores; 1–100 caracteres, una línea, nada
  invisible (BR-M10). Duplicados por el identificador **entero y con mayúsculas**; las formas de siempre, por dígitos,
  como antes (BR-M08). La vista previa del recordatorio ya parte las palabras largas (I-146).
  **(2) Pruebas ejecutadas:** línea base `test:db` 1.373 + 1 y `verify` 1.497; final `verify` **exit 0, 1.522/1.522**,
  `test:db` **1.402 + 1** en 57 archivos (+29), E2E **775/779** con las **8 nuevas en verde**: fallaron dos de I-090,
  una de I-106 y una de «Premios ganados» (I-148); relanzados, **92/93**, y la que falló entonces se reproduce en
  `735eb67`, sin D-209. Además, tres mutaciones detectadas, el ensayo sobre datos existentes **12/12**, el escenario B
  idéntico y `verify-remote` contra la base local **46/46**. Seis errores propios, corregidos, y el fallo de `tsc`
  por el archivo de tipos que deja `next dev` (I-149), registrados en `TEST_RESULTS`.
  **(3) Migraciones:** **74** en local —`0073`: los valores `breb` y `other` del enumerado, solos; `0074`: la columna
  `identifier`, el CHECK de forma con una rama por forma, el CHECK del identificador, el índice de duplicados con una
  rama por forma, las dos funciones de la regla y las dos RPC con `p_identifier`, con su autocomprobación de
  privilegios— y **72 en producción**, sin cambios.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-147** (dos altas simultáneas de un vendedor eligen la misma posición; impacto
  bajo, anterior a D-209); **I-148** (dos pruebas de «Premios ganados» que fallan a veces, también sin D-209; impacto:
  una E2E completa puede salir en rojo por ellas); **I-149** (`verify` puede fallar en `tsc` por el archivo de tipos
  que deja `next dev`; impacto: una pasada en rojo que no es del código); `verify:remote` contra producción tendrá
  **dos comprobaciones en rojo a propósito** hasta promover `0073`/`0074`; siguen los de antes —I-140, I-133, I-087,
  I-136, I-142, I-144, la auditoría de I-132 e I-137, I-075, I-090 e I-106—.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a; **D-209**; BR-M10; el orden de promoción, **sin ejecutar**,
  en `DEPLOYMENT` §2.2; y que la base va **antes** que el código.

  Antes, ese mismo día — **Historial de premios ganados EN PRODUCCIÓN (puertas 1 y 2 hechas; la 3 desplegada y
  detenida por el CI, I-140)** (D-208, sin migración nueva; con autorización expresa del dueño, adelantada por él a
  ejecución inmediata).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** las mismas de las Etapas 1 a 3, ahora **en producción**: «Premios ganados» en
  los dos portales, las líneas de las fichas y la cobertura. Las seis migraciones `0067`–`0072` se aplicaron el
  2026-09-18 de 23:57:52 a 23:58:31 UTC; los dos premios que confirmó el dueño —Bogotá 2862 y Cundinamarca 4820,
  «Premio diario», $500.000 cada uno— se reconocieron el 2026-09-19 a las 00:01 UTC por el cargador; y
  `318357ce0139e93ded27cf23cb8416b75e7f8bcc` se desplegó a las 00:04:55 UTC (`dpl_Fn6UBZjA6vTPbjViHDaV6GGWuemE`).
  **(2) Pruebas ejecutadas:** en producción, siete comparaciones por fila con la «Opción A», todas CONTINUAR con
  salida 0; tres sondas; el respaldo validado restaurándolo en local; `verify:remote` **44/44** después de las
  puertas 1 y 3; la comprobación en vivo en verde (30/30 rutas, 7/7 cabeceras, 0 secretos, la versión de `318357c`
  servida); ningún error de ejecución. **El CI de `318357c` terminó en rojo**: 1 prueba de 1.374, la de **I-140**, por
  el orden de las suites en el runner; la verificación del código, en verde. Detalle en `TEST_RESULTS`.
  **(3) Migraciones:** **72** en local y **72 en producción**: los dos entornos, a la par.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-140** pone en rojo el CI de `main` —defecto de la prueba, no del producto—;
  la puerta 3 **no se dio por cerrada** y **no se revirtió**. Siguen I-133 (10/08–24/08), I-087, I-136, I-142,
  I-144, la auditoría general de I-132 e I-137, e I-075 e I-090 en la E2E.
  **(6) Qué revisar antes de continuar:** `HANDOFF` §1.a; `RUNBOOK` §9 —aviso de cabecera y estado de las puertas—;
  `DEPLOYMENT` §3.2.l; I-140. **Siguiente:** la decisión del dueño sobre I-140 y los recorridos con sesión de
  `RUNBOOK` §9.9.

  Antes, ese mismo día — **Historial de premios ganados, ETAPA 4: la preparación de la promoción**
  (**D-208**, **sin migración**; **solo lectura en producción**, **nada escrito**; ninguna puerta que escribe
  autorizada).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** ninguna para las personas usuarias: es operación. (a) El **modo de
  producción del cargador** de los dos premios reconocidos (`scripts/record-prize-awards.ts` y su puerta
  `record-prize-awards-guard.ts`), que **reutiliza** las comprobaciones de destino de la transición y exige además
  el **proyecto esperado**, la **organización escrita dos veces** y la **huella de una vista previa** en los dos
  destinos; un solo flujo —vista previa, huella, aplicar y conciliar— para local y producción, cuatro códigos de
  salida y nada que escribir si todo «ya estaba». (b) Las **herramientas de puerta, versionadas**: la foto por fila
  (`gate-snapshot.ts`), la comparación con la «Opción A» (`gate-compare.ts`), el ensayo con los privilegios de
  producción (`gate-mirror-privileges.ts`) y la sonda del historial (`prize-awards-probe.ts`). (c) `RUNBOOK` §9
  **rehecho**: el estado real, las cuatro puertas con su foto antes y después, la ventana, la conciliación con los
  totales de antes **más** el cambio esperado —clientes recalculados, sin exigir que el historial tenga dos premios—,
  las respuestas inciertas y la recuperación. **El estado real, en solo lectura:** proyecto confirmado; migraciones
  `0001`–`0066`, pendientes exactamente **`0067`–`0072`**; ⚠️ el despliegue servido es **`6da9bcb`** y no
  `da81663` —solo documentación encima, mismo código—; las dos coincidencias, **como las confirmó el dueño**; un
  único «Premio diario» vigente; el historial, en **0**; ninguna otra coincidencia vendida del sistema de siempre.
  **(2) Pruebas ejecutadas:** línea base `test:db` **1.347 y 1 omitida** y `verify` exit 0 (**1.422**), iguales a la
  Etapa 3. Nuevas: **52** unitarias de la puerta y el resolvedor aislado (A3-03 falló una vez por un error de la
  prueba), **14** de las herramientas y **11** de base con el **script de verdad** —vista previa sin escrituras,
  huella ajena, aplicación completa, repetición sin duplicados ni bitácora, importe discrepante sin cambios, otra
  ejecución adelantándose, la sonda antes y después, y el comparador: una carga autorizada con una venta y un abono
  reales, **CONTINUAR**; lo prohibido, **DETENER**—. En producción, solo lectura: `verify:remote` **41 + 3 en rojo a
  propósito**; tres fotos y la sonda; la «Opción A» sobre **26 horas de actividad real** —534 filas explicadas y
  DETENER por 46 boletas creadas y aprobadas y la ampliación de dos premios del Dueño—; y el «escenario B» con
  **todos** los privilegios de producción: la estructura en `0066`, idéntica a la real salvo el Vault; el delta de
  `0067`–`0072`, sin tocar una fila; `verify-remote` contra esa base, **44/44**; y el mismo delta con los
  privilegios locales. Al cierre: `verify` **exit 0** con **1.488/1.488** en 80 archivos (+66) y `test:db` **1.358 y 1
  omitida** en 55 archivos (+11). **La E2E no se repitió** —no cambia ninguna pantalla—: su referencia sigue siendo la
  de la Etapa 3, **768/771**, con I-075 e I-090 visibles. Errores propios, registrados en `TEST_RESULTS`.
  **(3) Migraciones:** **72** en local, **66** en producción. Ninguna nueva: el contrato de la base **no hacía falta
  tocarlo** (D-208, «Etapa 4», decisión 11).
  **(4) Variables de entorno:** ninguna nueva. El cargador y las herramientas de puerta usan las de siempre
  —`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `SUPABASE_DB_URL`, de `.env.local`— y reciben el
  proyecto esperado como argumento (`--project-ref`), nunca escrito en el código.
  **(5) Problemas que permanecen:** **I-144**, nueva y menor —el mensaje de discrepancia de la base escribe
  «$400,000»; solo lo lee quien opera—; **I-132**, re-medida en producción, sin efecto sobre esta promoción; **I-087**
  —Bogotá 2864, el primer sorteo del lado configurable, no dio coincidencias—; **I-133** —el tramo 10/08–24/08, pendiente
  de información—; **I-136**, **I-137** (auditoría general), **I-140** e **I-142**, como estaban; e **I-075** e **I-090** en
  la E2E. **Y una práctica que el dueño tiene que decidir:** crear y aprobar boletas, editar clientes o la
  configuración de premios —frecuentes— **detienen** una puerta si ocurren dentro de ella.
  **(6) Qué revisar antes de continuar:** D-208, **sección «Etapa 4»**; `RUNBOOK` **§9**, entero; `DEPLOYMENT`
  §3.2.k —el despliegue vigente—; I-132, I-144 e I-087; y el §1.a de `HANDOFF`. **Siguiente:** que el dueño autorice
  la **puerta 1** —`0067`–`0072` con respaldo nuevo, `RUNBOOK` §9.2 y §9.3—; las puertas 2 y 3 tienen su propia
  autorización. **Nada se escribió en producción.**

  Antes, ese mismo día — **Historial de premios ganados, ETAPA 3: auditoría independiente en local**
  (**D-208**, migraciones **`0070`**, **`0071`** y **`0072`**, **solo en local**; **nada leído ni escrito en
  producción**).
  Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** ninguna nueva: **correcciones mínimas de siete hallazgos demostrados**
  y el **procedimiento de promoción** (`RUNBOOK` §9, preparado y **no ejecutado**). (A) El aviso de cobertura
  **desmentía un premio conservado** cuyo resultado entró en conflicto: ahora dice «con el resultado sin
  confirmar o por verificar» y «Puede que esos sorteos tengan premios que no aparecen aquí», con el alcance de
  la organización ante cualquier filtro. (B) El personal **no podía elegir** en «Vendedor» a quien vendió y hoy
  es Administrador: `0070` —`admin_prize_award_sellers()`— y la opción «Nombre (ya no vende)», sin enlace a
  ficha y sin ampliar el portal del vendedor. (C) La E2E del aviso calculaba su expectativa con la misma
  función que lo produce: ahora cuenta con su propia consulta y escribe el texto a mano. (D, E) **H5-04** y
  **H8-08** observan el bloqueo con `pg_blocking_pids` en vez de deducirlo del tiempo. (F) **I-141**: `anon`
  obtenía el inicio operativo por PostgREST pese a su `REVOKE`, porque la función inmutable se plegaba en un
  plan reutilizado: `0071` la hace `stable security definer`. (G) **I-143**: ensayando en local con el
  privilegio por defecto de producción, `current_seller_org_ids()` —que crea la `0068`— nacía ejecutable por
  `service_role`: `0072` repite su permiso y comprueba la matriz de las 15 funciones al aplicarse.
  **(2) Pruebas ejecutadas:** línea base `verify` exit 0 (1.418) y `test:db` **1.328/1.331** —los 3 fallos,
  Mailpit sin puerto publicado por el entorno; con un proxy local temporal, **22/22**—. Cada hallazgo se **demostró
  antes** de corregirse —A, B, F y G con una prueba o un ensayo que fallaba; C, D y E leyendo la prueba y
  midiendo su tiempo— (el detalle, en `TEST_RESULTS`). El ensayo del escenario B con `0067`–`0072`, idéntico
  al normal, y `verify-remote` contra esa base local, **44/44**. Auditado **sin defecto**: la matriz de acceso por
  PostgREST de nueve personas (**H13**), lo ajeno igual a lo inexistente, los parámetros manipulados y el RSC
  sin un dato de cliente, las correcciones de la Etapa 1, el **volumen** —3.000 boletas, 328 premios, un
  modelo del motor en TypeScript como expectativa independiente, suite nueva de **8**— y **42** pantallas a seis
  anchos. Rendimiento: medianas de **4 a 14 ms** por lectura; el plan crece lineal; **ningún índice**. Al
  cierre: `verify` **exit 0** con **1.422/1.422** unitarias en 78 archivos (**+4**), `test:db` **1.347 y 1 omitida
  a propósito en 54 archivos (+17)** —H12-03, una prueba mía, falló una vez por elegir su sorteo sin orden y se
  corrigió reforzándola— y la E2E completa **768/771**: los 3 son **I-075** (dos de `back-navigation`, con el
  servidor recién arrancado) e **I-090**, ajenos al historial, y sus archivos solos dan **27/27**; las **23** del
  historial, en verde. Cuatro errores propios y dos tropiezos
  del entorno, corregidos y registrados. `verify:remote` **no se corrió**: el encargo prohíbe leer producción.
  **(3) Migraciones:** **72**. Nuevas, **solo en local**: **`0070`** —`admin_prize_award_sellers()`, quién
  aparece como vendedor en el historial del personal, solo perfil y nombre—, **`0071`** —`prize_award_history_start()`
  pasa a `stable security definer`, mismo valor y privilegios— y **`0072`** —repite el permiso de
  `current_seller_org_ids()` nombrando a `service_role` y comprueba la matriz de las 15; en local no cambia
  ningún privilegio—. `0067`–`0069` **no se tocaron**.
  **(4) Variables de entorno:** ninguna nueva para la aplicación. `PREMIOS_EXPLAIN=<archivo>` es **opcional y
  solo de pruebas**: enciende la medición V5-01.
  **(5) Problemas que permanecen:** **I-141** e **I-143** resueltas en local y, con **I-138** e **I-139**,
  pendientes de promoción; **I-140**, nueva —una prueba de privacidad que solo pasa en la primera pasada; defecto de la
  prueba, anterior al encargo, **no** es una fuga—; **I-142**, nueva —limitación: una coincidencia del sistema de
  siempre que se confirme después no aparece hasta reconocerla; hoy sin casos—; **I-133** —el tramo 09/08–24/08
  sigue **pendiente de información**, sin inventar premios ni leerlo como cero—; **I-136** y la **auditoría
  general de I-137**, fuera del alcance a propósito; **I-087**. `verify:remote` tendrá **tres** comprobaciones en
  rojo a propósito hasta la puerta 1. **Ningún problema de privacidad o integridad del historial queda abierto.**
  **(6) Qué revisar antes de continuar:** D-208, **sección «Etapa 3»**, `RUNBOOK` **§9** —el orden, las cuatro
  puertas y lo que no se hace nunca—, I-140..I-142, BR-J21/BR-J22, `TESTING` §4.12 y el §1.a de `HANDOFF`. **La
  promoción está preparada, no autorizada**: la Etapa 4 empieza por comprobar en solo lectura el estado real
  (§9.1) con la línea base por fila de §9.0 y, antes de la puerta 2, construye y prueba el modo de producción
  del cargador (§9.4). **Nada se escribió en producción.**

  Antes, el 2026-09-17 — **Historial de premios ganados, ETAPA 2: las pantallas** (**D-208**, migración
  **`0069`**, **solo en local**). Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** `/seller/prizes` —los premios de los clientes del vendedor, con
  rifas cerradas y clientes archivados, filtros de rifa, fechas del sorteo y cliente en la URL, los cuatro
  indicadores de la base y tabla desde `xl` o tarjetas por debajo—; el resumen de una línea y «Ver
  premios» en la ficha del cliente; `/owner/prizes` —toda la organización con el vendedor, también
  desactivado, y **sin un solo dato de cliente**—; y los cuatro indicadores con «Ver sus premios» en la
  ficha del vendedor. «Premios ganados» entra en el menú de los dos portales sin tocar la barra inferior.
  Cada pantalla distingue error, sin premios, información pendiente y valor pendiente. La **`0069`**
  corrige la cobertura: ya no cuenta sorteos cancelados o suspendidos ni los de rifas en borrador o
  anuladas (I-138). Además, H10-01 ya no espera 800 ms fijos y `HANDOFF` deja de autorizar editar la
  `0068`.
  **(2) Pruebas ejecutadas:** línea base `test:db` **1.329/1.329** y `verify` exit 0 (1.381). El defecto
  de la cobertura **falló con la `0068`** (esperado 8, recibido 12) antes de corregirlo. Al cierre:
  `verify` **exit 0** con **1.418/1.418** unitarias en 78 archivos (**+37**), `test:db` **1.331/1.331 en 53 archivos (+2, H12)**, y la E2E
  completa **764/765: el fallo era una prueba existente, equipo.spec.ts:89, que buscaba «ganados» en toda la página; corregida sin aflojarla, 1/1, y el archivo 14/14**; las **17** nuevas pasaron a la primera. La revisión visual encontró **tres defectos**
  —la tabla no cabía a 1.440 px, un nombre largo se montaba sobre la columna siguiente y 9 px de
  desplazamiento lateral a 320 px en la barra de filtros compartida (I-139)— y los tres se corrigieron. Cinco
  errores propios, todos corregidos y registrados en `TEST_RESULTS`. `verify:remote` **no se corrió**: el encargo prohíbe
  pruebas contra producción.
  **(3) Migraciones:** **69**. La nueva es **`0069`**: redefine el cuerpo de `prize_award_coverage()` con
  la misma firma, el mismo tipo y los mismos privilegios, **solo en local**. `0067` y `0068` **no se
  tocaron**.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-138** e **I-139**, nuevas y resueltas en local, pendientes de
  promoción y despliegue; **I-133** —el tramo 09/08–24/08 sigue pendiente de información del dueño, y la
  pantalla lo dice—; **I-136** y la **auditoría general de I-137**, fuera del alcance a propósito; **I-087**.
  `verify:remote` tendrá **dos** comprobaciones en rojo a propósito hasta promover `0067`–`0069`.
  **(6) Qué revisar antes de continuar:** D-208, **sección «Etapa 2»**, BR-J22, `ARCHITECTURE` §8.28,
  `UX_COPY_GUIDELINES` (Anexos A y B), `TESTING` §4.12 y el §1.a de `HANDOFF`. **La Etapa 3 —auditoría—
  necesita autorización propia**, y promover y desplegar son puertas aparte que **nadie ha pedido**. **Nada
  se escribió en producción.**

  Antes, ese mismo día — **Historial de premios ganados, ETAPA 1 CORREGIDA** (**D-208**, migración
  **`0068`**, **solo en local**). Los seis puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** la corrección de siete hallazgos de revisión, **todos
  reproducidos antes de tocarlos**. La unicidad de un reconocimiento pasa a ser **parcial** —solo uno
  vigente, así que **anular y volver a registrar es posible** y la historia se conserva—; el informe del
  cargador corresponde a lo **almacenado** y una petición incompatible **se rechaza nombrando las dos
  cifras**; se rechazan los **duplicados dentro de una petición** y dos ejecuciones a la vez se
  **serializan**; la vista previa anticipa modo, límites, ambigüedad por título y el suelo del historial;
  las dos lecturas del vendedor y **las dos políticas** exigen **rol de vendedor activo**
  (`current_seller_org_ids()`); `numbers_changed` compara contra el campo **fotografiado**; el origen
  **declarado** ya no presenta las condiciones de hoy como históricas; y **la carrera de I-134 queda
  cerrada** con un disparador diferido sobre `lottery_ticket_matches`, **sin tocar el motor**. Añade el
  contrato de lectura de la Etapa 2 (**BR-J23**), el **suelo** del historial en la base
  (`prize_award_history_start()`) y la **cobertura pendiente** (`prize_award_coverage()`).
  **(2) Pruebas ejecutadas:** `test:db` **1.329/1.329** en 53 archivos —la suite del historial pasa de
  35 a **59**—, `verify` **exit 0** con **1.381/1.381** unitarias, y `verify:remote` **41 verde + 1
  rojo a propósito**. Cada hallazgo tiene su evidencia de antes y después en `TEST_RESULTS`, y su
  reproducción determinista —la carrera, con dos conexiones y un orden fijo—. **Dos errores de método
  propios** quedaron registrados: medir RLS con `postgres` no mide nada (`BYPASSRLS`), y una
  serialización que solo retrasa no es una garantía.
  **(3) Migraciones:** **68**. La nueva es **`0068`** —índice parcial, `current_seller_org_ids()`, dos
  políticas acotadas, la defensa de la fotografía, el suelo y la cobertura, y las seis funciones del
  historial rehechas—, **aplicada solo en local**. La `0067` **no se reescribió**.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-133 acotada** —el tramo 09/08–24/08 sigue **pendiente de
  información**, y reconocerlo necesitará una **ampliación autorizada aparte**, porque el cargador exige
  una fotografía existente y ahí no hay resultados—; **I-136** precisada; **I-137 nueva** y **anterior**
  a este encargo, con su alcance medido; **I-134 y I-135 resueltas en local** y pendientes de promoción.
  Sigue **I-087**.
  **(6) Qué revisar antes de continuar:** D-208 **entera, empezando por la corrección del final**,
  `BR-J17`..`BR-J23`, `BR-I16`, `TESTING` §4.12 y el §1.a de `HANDOFF`. **La Etapa 2 —las pantallas—
  necesita autorización propia**, y promover `0067` y `0068` es una puerta aparte que **nadie ha
  pedido**. **Nada se escribió en producción.**

  Antes, ese mismo día — **Historial de premios ganados, ETAPA 1 de 4: base, lecturas y los dos
  premios reconocidos** (**D-208** cerrada y aprobada, migración **`0067`**, **solo en local**). Los seis
  puntos de `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas:** `declared_prize_awards` —el premio que reconoce el negocio sobre
  una coincidencia que el motor no puede premiar— con sus tres defensas y su inmutabilidad;
  `prize_award_rows` como **única definición** de qué es un premio ganado, que compone los enlaces del
  motor con los reconocimientos sin duplicar y sin que las alternativas multipliquen importes; las
  **cuatro lecturas** (`seller_prize_awards`, `seller_prize_award_totals`, `admin_prize_awards`,
  `admin_prize_award_totals`) con los **cuatro indicadores** calculados en PostgreSQL sobre todo el
  filtro; el cargador `record_declared_prize_awards` —vista previa por omisión, entera o nada,
  idempotente, solo service role— con su script `scripts/record-prize-awards.ts`, que **se niega sin
  `--local`**; y el cerrojo de **BR-I16**: los números de una boleta con coincidencias no cambian por
  ninguna vía. Reglas **BR-J17..BR-J22** y **BR-I16**. **Sin pantallas**: la Etapa 2.
  **(2) Pruebas ejecutadas:** `test:db` **1.305/1.305** en 53 archivos (**+35**), `verify` **exit 0** con
  **1.381/1.381** unitarias (**+6**), y `verify:remote` **41 en verde y 1 en rojo a propósito** —las 10
  funciones de `0067` «no existen» en el proyecto real porque no está promovida—. El cargador se ensayó
  **de punta a punta en local** con un fixture que reproduce producción: vista previa → aplicar
  (`reconocido`, **$1.000.000**) → repetir (`ya estaba`, sin duplicar). **Seis errores propios**
  encontrados y corregidos por el camino, incluidos `position` como palabra reservada y un informe que
  decía «ya estaba» en la primera aplicación; detalle en `TEST_RESULTS`.
  **(3) Migraciones:** **67**. La nueva es **`0067`** —tabla, tres defensas, inmutabilidad, RLS, seis
  funciones, dos disparadores sobre `tickets` y los privilegios de las 10—, **aplicada solo en local**.
  **(4) Variables de entorno:** ninguna nueva.
  **(5) Problemas que permanecen:** **I-133 acotada** —el tramo 09/08–24/08 sigue **pendiente de
  información**, por respuesta del dueño, y la `0067` falta en producción—; **I-134 e I-135 resueltas en
  local** y pendientes de promoción, con el hueco residual de concurrencia **medido y marcado** en la
  lectura; **I-136 nueva** e informativa: corregir un reconocimiento exige anular y volver a registrar, y
  ninguna de las dos acciones tiene pantalla. Sigue **I-087**: el motor no se ha ejercitado en producción,
  así que el origen `engine` está probado solo con datos locales.
  **(6) Qué revisar antes de continuar:** D-208 **entera, empezando por su corrección final**, las nuevas
  `BR-J17..BR-J22` y `BR-I16`, `TESTING` §4.12 y el §1.a de `HANDOFF`. **La Etapa 2 —las pantallas—
  necesita autorización propia**, y promover la `0067` a producción es una puerta aparte que **nadie ha
  pedido**. **Nada se escribió en producción.**
  Antes, ese mismo día — **Historial de premios ganados, ETAPA 0 de 4: contrato propuesto y
  cobertura medida** (**D-208**, entonces una propuesta sin aprobar; sin migración y sin código).
  Los seis puntos que exige `CLAUDE.md` §34.3:
  **(1) Funcionalidades implementadas: ninguna.** El entregable es el contrato propuesto —pantallas,
  rutas, permisos, contabilización y estrategia histórica— y el diagnóstico de cobertura. No se creó ni
  se modificó nada de `src/`, `supabase/` ni `tests/`, y las `BR-J17`+ que propone **no existen todavía**.
  **(2) Pruebas ejecutadas:** `test:db` **1.270/1.270** en 52 archivos y `verify:remote` **41/41**, las
  dos en verde; **5 sondas de solo lectura** contra el proyecto real, validadas antes en local, donde
  dos fallaron por nombrar columnas inexistentes (`raffle_prize_transitions.created_at`, que es
  `transitioned_at`, y `audit_logs.user_id`, que es `actor_profile_id`) y se corrigieron antes de tocar
  producción. `verify` **exit 0** (unitarias **1.375/1.375** en 75 archivos), corrido para dejar
  constancia de que el entorno está sano; **la E2E no se corrió**: no cambia ni una pantalla. Evidencia
  en `TEST_RESULTS`.
  **(3) Migraciones:** ninguna nueva. Siguen siendo **66**, `0066` la última, iguales en local y en el
  proyecto real. **(4) Variables de entorno:** ninguna nueva; las sondas usan `SUPABASE_DB_URL`, que ya
  existía. **(5) Problemas que permanecen:** **I-133** —el período que pide el encargo **no se puede
  cubrir** con los datos del motor: hoy hay **2** coincidencias y **0** premios registrados, y las dos
  conservan el sistema de siempre—, **I-134** —el personal puede editar los números de una boleta que ya
  salió en un sorteo— e **I-135** —un resultado confirmado puede pasar a `conflict` y un historial que
  filtrara por `confirmed` borraría registros—. Sigue **I-087**: el motor configurable no se ha
  ejercitado en producción. **(6) Qué revisar antes de continuar:** **D-208 completa**, sus seis
  preguntas al dueño (H1 a H6) y el §1.a de `HANDOFF`. **La Etapa 1 está bloqueada** hasta que el dueño
  las responda: H1 y H2 deciden si el período pedido se puede cubrir. **Nada se escribió en producción.**
  Antes, ese mismo día — **Premios configurables, ENTREGA 5 de 5: COMPLETA EN PRODUCCIÓN** (D-204 a
  D-207; las tres puertas de `RUNBOOK` §8 el mismo día): `0058`–`0066` aplicadas de 14:04:05 a 14:05:58 UTC con
  respaldo validado, `da81663` desplegado y servido, la rifa **«SORTEO CAMIONETA KIA 2027»** extendida hasta el
  **21/12/2026** a las 15:21:19 —con 5 avisos y una desviación aceptada: la guardó una sesión de Administrador— y
  convertida a **premios configurables** a las 17:40:12.566 UTC, con sus **seis** premios, **37** filas propias y
  los **45** sorteos anteriores en el sistema de siempre. `verify:remote` **41/41** y matriz exacta en cada pasada.
  **Pendiente solo la observación**, de solo lectura, del primer sorteo posterior al instante efectivo.
  Antes, ese mismo día — **Premios configurables, ENTREGA 5 de 5: la Puerta 1 suspendida antes de escribir, y quién ejecuta cada función de premios** (D-207, migración **`0066`**, **solo en local**, sin completar la entrega): el preflight de solo lectura vio que el privilegio por defecto de las funciones del proyecto real concede `EXECUTE` a `service_role` y el local no, y que con `0058`–`0065` **35 funciones de la entrega** habrían quedado ejecutables con la clave de servicio (**I-132**). El dueño **suspendió la Puerta 1**, que **no escribió nada**. La `0066` fija una lista explícita y mínima —seis RPC de sesión, `admin_audit_log`, y solo `transition_raffle_prize_mode` y `confirm_lottery_result` para la service role; las otras 53 no las ejecuta nadie— y se comprueba a sí misma; la cadena desde `0057` deja **el mismo catálogo** con los privilegios locales y con los de producción. `test:db` **1.270/1.270**, `verify` **1.375/1.375**, `verify:remote` local **41/41**. **Producción sin cambios**; la próxima Puerta 1 tiene que autorizar `0058`–`0066` y el commit nuevo.
  Antes, el 2026-09-16 — **Premios configurables, ENTREGA 5 de 5: el aviso de fechas llega también a quien las cambia, y la puerta 2 con la sesión del Dueño** (D-206 corregida, migración **`0065`**, **solo en local**, sin completar la entrega): la frontera temporal y la protección de los 25 sorteos, **aprobadas por el dueño y sin tocar**; cada membresía activa recibe **exactamente un aviso**, también quien cambia las fechas, que sigue siendo su actor; y `RUNBOOK` §8.3 hace la extensión real **con la sesión del Dueño** desde Editar, con verificación de solo lectura antes y después. `test:db` **1.255/1.255**, `verify` **1.375/1.375**, E2E dirigida **4/4**, `verify:remote` local **38/38**. **Ninguna puerta pedida; nada en producción.**
  Antes, ese mismo día — **Premios configurables, ENTREGA 5 de 5: corrección local previa a producción** (D-206, migración **`0064`**, **solo en local**, sin completar la entrega): los sorteos cuyo corte llegó antes de la transición **conservan el sistema de siempre** —también si su resultado se confirma después, sin enlaces—, con el **instante efectivo** y una sola frontera; la transición ya no espera a los 25 sorteos de **I-127** y sí a un corte desconocido; y cambiar las fechas de una rifa activa **avisa** a su organización (BR-R12). `test:db` **1.254/1.254**, `verify` **1.375/1.375**, E2E dirigida **52/53** y la prueba nueva corregida, **9/9** en tres repeticiones. **Producción sin cambios** y la fecha real de la rifa sigue en el 01/11/2026. Los seis puntos de §34.3, en su sección de mantenimiento.
  Antes, ese mismo día — **Premios configurables, ENTREGA 5 de 5: DETENIDA en el preflight de solo lectura** (D-205, sin migración). La parte local está hecha —I-128 resuelta, la puerta de producción del script, `verify:remote` +3, `test:db` **1.230/1.230**, `verify` **1.363/1.363**, E2E **742/744** con I-075 e I-090 verdes en aislamiento— en **`7d80c18`**. El proyecto real, consultado **solo en lectura**, tiene dos bloqueos que decide el dueño: la rifa real **termina el 01/11/2026** y no contiene ningún premio (**I-129**) y tiene **25 sorteos jugados sin resultado confirmado** (**I-127**). **Nada se escribió en producción**: sigue en la `0057`, sin push ni despliegue, y la rifa sigue en el sistema de siempre. Los seis puntos de §34.3, en su sección de mantenimiento.
  Antes, ese mismo día — **Premios configurables, ENTREGA 4 de 5: la transición de una rifa existente** (D-204, migración **`0063`**, **solo en local**): `transition_raffle_prize_mode` —solo la service role, entera o nada, con vista previa— convierte una rifa heredada sin tocar su cartera ni sus coincidencias, y se niega mientras quede un sorteo jugado sin confirmar (**I-127**, riesgo para la rifa real). Los **seis** premios confirmados están escritos una vez; el caso «semanal, un lunes, con Cundinamarca» era un ejemplo. **Ninguna rifa real cambió de modo.** Los seis puntos de §34.3, en su sección de mantenimiento. **No autoriza la Entrega 5.**
  Antes, ese mismo día — **Corrección de la ENTREGA 3 de premios configurables** (D-203
  Decisiones 9 y 10, migración **`0062`**, **solo en local**): el corte de un sorteo es
  `least(original, oficial)`, escrito una sola vez en `raffle_prize_draw_cutoff` (**I-125, resuelta
  en local**), y los avisos dicen que una boleta «coincide con este resultado» (**I-126, resuelta en
  local**). `test:db` **1.192/1.192**, `verify` **1.307/1.307**. Ninguna rifa cambió de modo. Los seis
  puntos de §34.3, en su sección de mantenimiento. **No autoriza la Entrega 4.**
  Antes, ese mismo día — **Premios configurables, ENTREGA 3 de 5: el motor de coincidencias**
  (D-203, migración **`0061`**, **solo en local**). Al confirmar un resultado, las rifas configurables
  enlazan cada coincidencia con su **premio y la versión** aplicada al corte original; **las cuatro
  cifras mandan sobre las tres por cliente**, por respuesta del dueño; las rifas heredadas siguen
  exactamente igual. `test:db` **1.181/1.181**, `verify` **1.296/1.296**. Abiertas **I-125** —hueco de
  BR-J09 con sorteos adelantados, pendiente de decisión— e **I-126**. Los seis puntos de §34.3, en su
  sección de mantenimiento. **No autoriza la Entrega 4.**
  Antes, ese mismo día — **Cierre visual de la Entrega 2** (**solo en local**, sin migración):
  la instrucción de una lotería fija sin elegir **se lee entera** de 320 a 1280 px (**I-123,
  resuelta**) y el aviso de cambiar el estado de una rifa dice **«quedó»** (**I-124, corregida en
  local**; producción conserva «quedo» hasta la Entrega 5). `verify` **1.286/1.286** unitarias y E2E
  dirigida **36/36**; `test:db` y la E2E completa no se repitieron, por indicación del usuario. **No
  autoriza la Entrega 3.**
  Antes, ese mismo día — **Correcciones de la Entrega 2 de premios** (D-202, Decisiones 7
  a 11; I-121 a I-124; **sin migración**, **solo en local**): «Reintentar» del historial vuelve a
  pedir la misma página; un borrador configurable **solo se activa desde la revisión**; corregir los
  datos desde los premios **vuelve a los premios**; **toda capacidad la decide un resolvedor central**
  que recibe la membresía completa; y el formulario de un premio **ya no se desplaza de lado** en el
  teléfono. `verify` **1.285/1.285** unitarias, `test:db` **1.141/1.141** y E2E **732/734**, con los
  dos fallos conocidos de **I-090** e **I-106**, que pasan en aislamiento. Los seis
  puntos de §34.3, en su sección de mantenimiento. **No autoriza la Entrega 3.**
  Antes, el 2026-09-15 — **Premios configurables por rifa, ENTREGA 2 de 5: el panel**
  (D-202, **BR-J16**, migración **`0060`**, **solo en local**). El Dueño y el Administrador con la
  capacidad `raffles.prizes.manage` ya pueden configurar los premios de una rifa desde la
  aplicación, y una rifa **nueva** se crea en **tres pasos** —datos, premios y una revisión que la
  activa— naciendo en modo `configurable`. Las rifas que ya existían **siguen en `legacy`**. Antes,
  ese mismo día: **ENTREGA 1 de 5: el contrato**,
  **corregido** (D-199, D-200 y **D-201**, BR-J01..**BR-J15**, migraciones **`0058`** y
  **`0059`**, **solo en local**). La corrección cierra la ambigüedad **A7**: los premios **no se
  acumulan** —dos que se cruzan son un **error de configuración**—, la recompensa pasa a ser una o
  varias **alternativas excluyentes** y cada premio dice **desde cuándo y hasta cuándo** aplica. Cada
  rifa podrá definir sus
  premios —qué se gana, con qué número, con cuántas cifras, qué días y con qué lotería—, y esta
  entrega deja el **modelo persistente**: identidad, **versiones inmutables**, períodos de calendario
  canónicos, seis RPC transaccionales con control optimista, la capacidad central
  **`raffles.prizes.manage`** en la aplicación **y** en PostgreSQL, auditoría semántica y avisos a
  toda la organización cuando cambia una rifa activa. **NO hay panel** (Entrega 2) **ni motor de
  coincidencias** (Entrega 3): ninguna coincidencia mira estos premios y **todas las rifas siguen en
  modo heredado**. `test:db` **1.112/1.112** (+64) y `verify` **1.205/1.205** unitarias (+50), con
  lint en 0 errores y los 2 avisos preexistentes. De paso se corrigieron las declaraciones de estado
  que todavía decían que `0051`–`0057` no estaban en producción. Los seis puntos de §34.3, en su
  sección de mantenimiento.
  Antes, el 2026-09-14 — **La cartera es del vendedor** (D-198, BR-Q01..BR-Q10, migración
  **`0057`**), 🚀 **en producción desde el 2026-09-15**: el Dueño y el Administrador dejan de leer y de tocar clientes,
  precios, abonos, saldos, pagos y ganancias de los vendedores, **en la base y en el servidor**, no solo
  en la pantalla. Administran el inventario por siete proyecciones de lista blanca: «Boletas» sin
  cartera, búsqueda por número y pago en dos estados; sin «Clientes» ni «Pagos»; panel, vendedores,
  rifas y reportes con recuentos. El portal del vendedor no cambia. Resultados finales y los seis
  puntos de §34.3, en su sección de mantenimiento.
  Antes, el 2026-09-13 — **El mensaje propio de «Resultados de la semana»** (D-197, BR-H09,
  BR-H10, migración **`0056`**), 🚀 **DESPLEGADO** el mismo día (`6dd23e5`), con `0056` aplicada al
  proyecto real: cada vendedor puede usar su propio mensaje junto a
  la imagen con «Usar mi propio mensaje», conservarlo entre visitas y semanas y volver al
  predeterminado, que **sigue en el código**. La base guarda **solo** el interruptor y el texto, en dos
  columnas de `memberships`, con una RPC que no recibe vendedor; la vista previa, copiar y compartir
  usan la misma cadena. **Corrige D-194 (Decisión 6).** `test:db` **1.016/1.016**, `verify`
  **1.141/1.141** y E2E **681/683**, con los 2 fallos conocidos de **I-090**, verdes en aislamiento;
  los seis puntos de §34.3, en su sección de mantenimiento. **En producción:** respaldo,
  `verify:remote` **24/24**, sonda de negocio idéntica, CI **2/2** y **25/25** rutas en vivo.
  Antes, ese mismo día: **«Reintentar» de la página de error general vuelve a pedir la pantalla**
  (D-196, Decisión 3), 🚀 **DESPLEGADO** el mismo día (`787e420`): el botón de `src/app/error.tsx` llamaba a `reset()`, que tras
  un fallo del servidor repintaba el mismo error, y ahora llama a `retry()` con el mismo botón que la
  página de error del catálogo (`RetryButton`). `verify` **1.100/1.100** y E2E **80/80** (seguridad y
  catálogo público); en un navegador contra la base local, **8/8**: «Clientes» vuelve entera sin
  recargar; en vivo, el identificador nuevo servido, 23/23 rutas y 7/7 cabeceras. Al comprobarlo se abrió **I-115**: un corte de PostgREST cierra la sesión de quien navega y
  le dice que su cuenta está inactiva.
  Antes, ese mismo día: **Corte pasajero de Supabase en el catálogo público** (I-114, D-196,
  BR-K15), 🚀 **DESPLEGADO** el mismo día (`8767f9e`): el 500 que dio la página en producción ya no llega al
  visitante. Cada lectura se repite una vez ante un corte del gateway o de la red y, si sigue, sale una
  página de error del catálogo con un «Reintentar» que vuelve a pedir los datos. `verify`
  **1.097/1.097** y E2E del catálogo público **58/58**; en vivo, el identificador nuevo servido, 23/23 rutas —el catálogo inexistente en 404— y 7/7 cabeceras.
  Antes, ese mismo día: **Ajuste visual de la imagen de «Resultados de la semana»**,
  🚀 **DESPLEGADO** el mismo día (`1a6b4af`, sin migración): los cinco nombres de las tarjetas diarias son un **30 % más grandes**
  (19 → 24,7 px) y Cundinamarca se escribe **«CUNDI.»** solo dentro del PNG; `LOTTERY_LABELS`, la
  pantalla y el mensaje no cambian. Fuera de esos cinco nombres, la imagen es **idéntica píxel a píxel**
  a la que generó producción. `verify` **1.082/1.082**; en vivo, el identificador nuevo servido, 23/23 rutas y 7/7 cabeceras.
  Antes, ese mismo día: **«Resultados de la semana»** (D-194, D-195, BR-H01..BR-H08),
  🚀 **DESPLEGADO** el mismo día (`a929e23`, sin migración). El vendedor abre una **cuarta tarjeta** en
  «Configuración» y encuentra los seis números mayores de la **última semana terminada**, una
  **imagen de 1080 × 1350** lista para su grupo de WhatsApp y el mensaje que la acompaña, con
  compartir, descargar, copiar y abrir su grupo. **Solo con los seis resultados confirmados**: si
  falta uno, la pantalla dice cuál y no ofrece nada a medias. La imagen se compone **al pedirla** en
  una ruta protegida, con el nombre de la rifa **de su catálogo**. **Cero migraciones, tablas,
  políticas, buckets, cron o dependencias**; el fondo va en JPEG porque Satori no decodifica WebP.
  Pruebas: `verify` **1.079/1.079**, `test:db` **992/992** y E2E **670/674**, con los 4 fallos conocidos de I-090 e I-106, verdes en aislamiento. **En vivo**: identificador nuevo servido, 23/23 rutas y 7/7 cabeceras. Detalle en
  `HANDOFF` §1.a y `TEST_RESULTS`; los seis puntos de §34.3, en su sección de mantenimiento.
  Antes, el 2026-09-12: **Disposición de «Recordatorios de pago»**, solo presentación y
  **desplegada el 2026-09-13** junto con «Resultados de la semana» (`a929e23`). El encabezado lleva la **única** acción de
  crear y, desde `lg`, la pantalla va en dos columnas —lo que se hace a la izquierda, «Avisos en este
  dispositivo» a la derecha—; en el teléfono, el mismo orden apilado. **Cero textos, datos,
  consultas, reglas o migraciones.** Pruebas: `verify` **1.004/1.004**, `test:db` **982/982** y **34/34**
  E2E de la pantalla (**+3**). Apareció **I-113** —`text-heading-h5` no existe en el sistema de
  diseño—, corregida en esta pantalla y abierta en «Cuentas archivadas». Detalle en `HANDOFF` §1.a y
  `TEST_RESULTS`.
  Antes, ese mismo día: 🚀 **ETAPA 7 de 7: EL ENCARGO DE COBRO ESTÁ EN PRODUCCIÓN** (`0055`,
  D-193). La base real pasa de **50 a 55 migraciones** y `25cdb5a` lo sirve `gestion-rifas.vercel.app`.
  **El hallazgo de la promoción apareció ANTES de empujar nada**: una sonda de extensiones encontró
  que el proyecto real **no tenía instalada `pg_net`** —la pila local la instala sola— y que
  **ninguna migración la creaba**, aunque `wake_push_dispatcher()` la necesita. Sin la `0055` las
  cuatro migraciones se habrían aplicado **sin un solo error** y el fallo habría salido **una vez por
  minuto**, en silencio y sin que nada se viera roto por delante (**I-112**, la familia de I-020 e
  I-078 por tercera vez). **Ni una cifra de negocio se movió**: $98.080.000 vendidos, $34.160.000
  cobrados y 5.078 filas de bitácora, idénticos antes y después. `verify:remote` **24/24**, en vivo
  **14/14**, y los tres `pg_cron` con **44 corridas `succeeded` y 0 fallos**. ✅ **Y EL CANAL ESTÁ**
  **ARMADO**: el dueño puso las cuatro variables y los dos secretos del Vault el mismo día, y el
  camino **Vault → `pg_net` → Vercel → despachador** responde **200** —con un secreto incorrecto,
  **401**—, lo que demuestra que los dos secretos **son el mismo**: justo el fallo que costó tres
  días con `CRON_SECRET` en I-083. **Queda UNA sola cosa sin comprobar: que un aviso llegue a un**
  **teléfono de verdad**, que necesita un dispositivo. **Las siete etapas están hechas.**
  Antes, ese mismo día: **ETAPA 6 de 7 del encargo de cobro: auditoría integrada** (D-192).
  **No añade funcionalidad: audita.** **47 sondas adversarias** contra las cinco tablas nuevas, con
  sesiones reales y clave pública — **46 rebotaron**. La única que pasó es **I-110**: quien conozca el
  `endpoint` de otra persona puede **quitarle el dispositivo** de avisos. Se **acepta con motivo escrito**
  y no se corrige: no entrega ninguna información —es una denegación, no una fuga—, exige una fuga
  previa **fuera** de la aplicación, y este entorno no puede ejercer el camino legítimo que un
  endurecimiento rompería. El arreglo queda redactado y **`P-04b` se cae** si alguien lo cambia sin
  leerlo. Medido además con **100.000 ocurrencias**: lo que corre cada minuto lee índices y termina
  en milisegundos. Y se encontraron **28 líneas de comentario** que la `0054` se había llevado por
  delante al reescribir el motor —incluida la advertencia del bucle—, **restauradas**. Se cerró el
  único criterio de la etapa que estaba sin cumplir: **375, 390 y 430 px**, 8/8 sin desbordamiento.
  **Todo en LOCAL: el proyecto real no tiene ninguna de las cuatro migraciones.** **Rama**
  **`feature/cuentas-y-recordatorios`, sin fusionar. La Etapa 7 —promoción a producción— necesita**
  **autorización nueva.**
  Antes, ese mismo día: **ETAPA 5 de 7 del encargo de cobro: outbox, despachador y envío**
  (`0054`, D-191). **El canal está COMPLETO**: un recordatorio que vence escribe su campana,
  **encola su aviso en la misma transacción** y un despachador protegido lo cifra y lo entrega al
  teléfono **con la aplicación cerrada**. **Web Push estándar sobre el `crypto` de Node** —VAPID y
  `aes128gcm`—, **sin Firebase, sin SDK y sin ninguna dependencia nueva**, con el calendario de
  claves comprobado contra los **valores publicados en el RFC 8291**. Un `404` o un `410` retiran
  ese dispositivo; lo demás se reintenta con retroceso; y **perder el envío nunca toca el aviso
  interno**. El despachador **reutiliza el patrón de `/api/lottery/sync`** y **falla cerrado**.
  **Todo en LOCAL: el proyecto real no tiene ninguna de las cuatro migraciones.** **Rama
  `feature/cuentas-y-recordatorios`, sin fusionar. La Etapa 6 necesita autorización nueva.**
  Antes, ese mismo día: **ETAPA 4 de 7 del encargo de cobro: suscripciones Web Push**
  (`0053`, D-190). **Cada dispositivo ya puede registrarse para recibir avisos**: los oyentes
  `push` y `notificationclick` viven **al final del único service worker** —el sitio que D-115 dejó
  reservado, y llegan **sin Firebase**—, y la tarjeta **«Avisos en este dispositivo»** pide el
  permiso **al pulsar**, nunca al cargar. La suscripción es **de una persona y de un dispositivo**,
  con el `endpoint` único en toda la tabla: en un móvil compartido, activar **cambia el dueño** en
  vez de duplicar. ⚠️ **NO ENVÍA NADA**: sin outbox ni despachador, una suscripción guardada hoy no
  produce ninguna notificación — eso es la Etapa 5 —, y por eso **sin clave VAPID configurada la
  tarjeta ni se pinta**. **Ninguna dependencia nueva.** **Todo en LOCAL: el proyecto real no tiene
  ni la `0051`, ni la `0052`, ni la `0053`.** **Rama `feature/cuentas-y-recordatorios`, sin
  fusionar. La Etapa 5 necesita autorización nueva.**
  Antes, ese mismo día: **ETAPA 3 de 7 del encargo de cobro: el motor** (`0052`, D-189).
  **Los recordatorios ya suenan.** Un `pg_cron` global mira cada minuto los que vencieron,
  materializa su **ocurrencia**, escribe el aviso en **la campana** y adelanta el reloj, todo en una
  transacción. El vendedor pulsa ese aviso y aterriza en **«Para enviar ahora»**, con el mensaje ya
  compuesto —sus cuentas al final— y **Copiar mensaje · Abrir grupo · Marcar como atendido**, tres
  actos **locales** que nunca dicen que WhatsApp envió nada. Un atraso de hasta **2 h** se recupera;
  más allá la ocurrencia nace **omitida y muda**, y el reloj salta al próximo instante futuro sin
  disparar las semanas perdidas. **El motor no lo ejecuta ninguna sesión.** Un **segundo cron** purga
  `cron.job_run_details`, que si no crece 1.440 filas al día. **Ninguna dependencia nueva y nada de
  Web Push**, que son las etapas 4 y 5. **Todo en LOCAL: el proyecto real no tiene ni la `0051` ni la
  `0052`.** **Rama `feature/cuentas-y-recordatorios`, sin fusionar. Las etapas 4 y 5 necesitan
  autorización nueva.**
  Antes, ese mismo día: **ETAPA 2 de 7 del encargo de cobro: configuración y formularios**
  (D-188). «Configuración» del vendedor pasa a ser **tres secciones y un resumen** —cuentas para
  recibir pagos, grupo de WhatsApp (mudado tal cual desde D-176) y recordatorios de pago—, cada una
  en su subruta, y **el resumen no carga ninguna**: tres recuentos y nada más. Un vendedor ya puede
  agregar, corregir, **ordenar**, archivar y recuperar sus cuentas, y crear, editar, **pausar**,
  **reanudar** y archivar sus recordatorios. Lo que sostiene la función: la **vista previa** enseña el
  mensaje **completo** con las cuentas ya puestas bajo «Puedes pagar aquí:» —que le habla al
  **cliente**—, y **no existe ningún marcador**; una cuenta se escribe **en el orden en que se dicta
  por teléfono**; el tope se dice **cuando estorba**, no antes; y **no se enseña ninguna fecha de
  próximo envío**, porque **el motor no existe** y prometerlo sería mentir. **Cero migraciones, cero
  dependencias y cero cambios en la base.** Antes de escribir el primer texto se amplió el glosario
  (16 términos, 7 reglas nuevas). **Todo en LOCAL: el proyecto real no tiene la `0051`, así que estas
  pantallas no existen ahí.** **Rama `feature/cuentas-y-recordatorios`, sin fusionar. La Etapa 3 —el
  motor— necesita autorización nueva.**
  Antes, el 2026-09-11: **ETAPA 1 de 7 del encargo de cobro: la base de datos** (D-185,
  migración **`0051`**). Existen **`seller_payment_accounts`** y **`seller_payment_reminders`** con
  sus tres enumerados, sus restricciones, su RLS y **ocho RPC**; **62 pruebas** nuevas y `test:db` en
  **889/889**. Lo que conviene saber: **el tope de cinco cuentas no es un trigger, es la forma de la
  tabla** —una cuenta activa ocupa una posición 1..5 única por vendedor, así que no hay sexta y no hay
  condición de carrera—; **las dos tablas no tienen política de escritura** y `authenticated` solo
  tiene `SELECT`, de modo que las RPC son la **única** puerta (comprobado: `INSERT`, `UPDATE` y
  `DELETE` directos dan `42501`); y **`next_run_at` ya se calcula y se mantiene** en `America/Bogota`,
  con un trigger que **solo** recalcula si cambia el horario o se reactiva, para que el motor de la
  Etapa 3 pueda adelantarlo sin entrar en bucle. **NO hay pantalla** (Etapa 2), **ni motor, ni
  `pg_cron`, ni push** (etapas 3 a 5), y **la migración NO está en el proyecto real**, que sigue en
  50: promoverla es la Etapa 7.
  Antes, el mismo día: **la ETAPA 0**, contrato funcional y arquitectura documentada
  (D-185, D-186, D-187). **Sin código, sin migraciones y sin nada tocado en Supabase o Vercel** — el
  trabajo entero vivió en `docs/`, y las reglas nuevas
  (**BR-M**, **BR-S**, **BR-V**) llevan una columna «Estado» que dice en qué etapa se construye cada
  una. Lo que fija: las cuentas y los recordatorios van en **tablas propias con política propia**, no
  en columnas de `memberships` —`memberships_select` deja leer esa fila al personal y al vendedor
  padre, y el contrato dice que **solo el vendedor** los ve—; el mensaje **se compone al abrirlo**,
  con las cuentas añadidas al final y **sin marcadores**; el motor es **un solo `pg_cron` global**,
  idempotente por `(recordatorio, instante)` y tolerante a concurrencia con `skip locked`; la
  **campana interna es la fuente durable** y **Web Push estándar —sin Firebase—** es una mejora que
  sale por una **outbox desacoplada**. Corrige además una decisión anterior: `ARCHITECTURE` §8.15.a
  daba por hecho Firebase Cloud Messaging y **ya no**. La sección completa, con los seis puntos de
  `CLAUDE.md` §34.3, está **al final de este documento**.
  Antes, el 2026-09-10: **la máscara visual del teléfono** (D-184), desplegada sin migración; su
  sección también está al final.
  Antes, el 2026-09-09: **ajuste del nivel 0 del panel del vendedor** (D-181), pedido el
  mismo día sobre D-180. Tres cosas: **«Comparte tu catálogo» y «Loterías» miden lo mismo** mientras
  comparten fila (`lg:self-stretch` solo en esas dos; el aire sobrante del catálogo va encima de sus
  botones, no debajo); **«Ver detalle» sube al encabezado**, arriba a la derecha, y para que quepa a
  320 px se retira el icono decorativo del título; y el detalle **se superpone al contenido en vez de
  empujarlo**, cerrándose al tocar fuera o con `Escape`. Eso último **no se puede hacer sin
  JavaScript**: el armazón de la forma compacta pasa a ser un componente cliente
  (`LotteryCompactCard`) que solo lleva el estado de abierto — `LotteryResultsCard` sigue siendo
  Server Component y le baja el detalle ya dibujado. **El precio se dice entero: sin JavaScript el
  detalle ya no se puede abrir.** Se evaluó y se descartó la API nativa `popover`, que lo daría gratis
  pero exige *CSS anchor positioning* para quedar pegada a la tarjeta. **Ninguna migración, consulta,
  política ni regla de negocio cambia.** **DESPLEGADO** el mismo día junto con D-180 (`13ac421`), **sin migración**: la base de producción sigue en 50 migraciones y no se tocó.
  Antes, el mismo día: **rediseño acotado de la parte superior del panel del vendedor**
  (D-180), autorizado expresamente. Las dos cosas que un vendedor hace al entrar —**repartir su
  catálogo** y **mirar la lotería**— abren ahora la pantalla, las dos en forma compacta y en la misma
  fila desde `lg`; detrás va «Estado de cobro», y los **accesos rápidos cierran** el panel. **El mismo
  orden en el teléfono y en el escritorio:** desaparecen las clases `order-*`, porque lo que el
  teléfono conseguía reordenando ya está arriba para los dos. «Comparte tu catálogo» **pierde la
  dirección escrita** —nadie la teclea; sigue entera en el `href`, el portapapeles y el menú del
  sistema— y en su sitio dice **cuántas boletas publica**, tomadas de la lectura que ya se hacía
  (`availableByRaffle`, **sin consulta nueva**). El recuadro de loterías gana una prop `variant`:
  `compact` son **dos filas** —«Próxima» y «Último resultado», con la procedencia obligatoria y el
  recuento de coincidencias— y todo lo demás vive detrás de **«Ver detalle»**, un `<details>` nativo
  sin JavaScript que conserva el límite de Suspense. **El portal administrativo no cambia en nada.**
  **Ninguna migración, consulta financiera, política RLS ni regla de negocio cambia**, y «Estado de
  cobro» conserva sus cálculos, etiquetas y ecuaciones intactos. **DESPLEGADO** el 2026-09-09.
  Antes, el 2026-09-08: **defecto de la invitación por WhatsApp, reportado por el usuario y
  corregido en la raíz** (D-179, `I-105`). El diálogo de éxito **se cerraba solo** en menos de un
  segundo tras vender una boleta: el detalle pinta ese bloque bajo `canAssign`, la venta hace que la
  boleta deje de estar `available`, la condición pasa a `false` y el bloque desaparece **con el
  diálogo dentro**. **La operación que el diálogo celebraba era la que lo destruía.** Ahora lo monta
  `ClientCreatedProvider` en el **layout del portal del vendedor**, que ninguna operación apaga, y las
  pantallas solo avisan. **Ninguna migración, consulta, política ni regla de negocio cambia**, y la
  creación de clientes y la asignación de boletas quedan intactas. La mitad de la lección es que
  **había pruebas de que `Escape` y el clic fuera no lo cerraban, y pasaban: ninguna esperaba.**
  **DESPLEGADO** el mismo día (`b46c24f`), sin migración: la base de producción no se tocó.
  Antes, el mismo día: **la diana táctil de los diálogos queda terminada** (D-178,
  `I-103` e `I-104` cerradas). La familia `Dialog` adopta el suelo en las pantallas —**22 botones en
  9 archivos**—, porque su pie es un `div` y no renderiza los botones; y la **«X» de la esquina** —la
  de todo diálogo y la de la hoja de «Filtros» del teléfono— pasa de **16×16** a **44×44** en móvil
  **sin que el icono se mueva** (medido: 17,00 px desde la esquina a 320 px y a 1280) y deja de
  anunciarse **«Close»** para decir **«Cerrar»**, que es lo que exige el español obligatorio de
  `CLAUDE.md` §6. **El escritorio no cambia en ninguno de los dos.** De paso se corrigieron dos
  cifras que las propias anotaciones daban por buenas: I-103 eran **nueve** archivos y no once, y el
  alcance de I-104 incluía el `Sheet`. **Ninguna migración, consulta, política ni regla de negocio
  cambia.** **APLICADO Y DESPLEGADO** el mismo día (`b30e943`): **sin migración y con cero
  diferencias en `supabase/`**, así que la base de producción no se tocó — la sonda antes y
  después dio exactamente lo mismo.
  Antes, el mismo día: **`I-102` resuelta en el primitivo** (D-177): los botones de un
  diálogo de confirmación medían **35 px** en el teléfono, por debajo de la diana táctil de 44 que
  exige `CLAUDE.md` §27, y eso afectaba a **todas** las confirmaciones sensibles del producto. El
  suelo se le pone a `AlertDialogAction` y `AlertDialogCancel`, siguiendo el precedente **R6D** del
  sistema de diseño, así que los **ocho** consumidores quedan arreglados **sin tocar ninguno** y el
  escritorio no cambia ni un píxel (`touch` es `h-11 sm:h-9`). **Ninguna migración, consulta, política
  ni regla de negocio cambia.** Medir el arreglo corrigió además el método —`boundingBox()` **miente**
  mientras un diálogo se abre, porque `zoom-in-95` sigue escalando el contenido— y dejó dos
  anotaciones nuevas con sus cifras: **I-103**, la familia `Dialog` con el mismo defecto en once
  archivos, e **I-104**, la «X» de cerrar con una diana de **16 px** y el nombre accesible en inglés.
  **Sin desplegar.**
  Antes, el mismo día: **invitación al grupo de WhatsApp** (D-176, BR-W01..BR-W08).
  Después de registrar un cliente nuevo, un diálogo ofrece **invitarlo al grupo de WhatsApp del
  vendedor** con el mensaje ya escrito: se abre `wa.me` y la persona pulsa Enviar. **No hay ninguna
  integración con WhatsApp** —sin API, sin SDK, sin sesión— y por tanto **no se puede saber si el
  cliente se unió**; ningún texto lo insinúa (BR-W08). La configuración vive en la pantalla nueva
  **«Configuración»** (`/seller/settings`), a la que se llega por el menú del avatar y que **solo ve
  el vendedor**. **La decisión que ordena todo:** el enlace del grupo **nunca forma parte del texto
  del mensaje**; el vendedor escribe prosa y el sistema lo añade al final, de modo que **no hay
  marcador que se pueda borrar, duplicar ni partir** — se descartó el `{{whatsapp_group_link}}` que
  proponía el encargo, y la **vista previa** enseña el mensaje completo para que no haya que fiarse
  de una promesa (BR-W04). Migración **`0050`**, aditiva: tres columnas en `memberships` —el mismo
  sitio que el catálogo público, porque un vendedor **es** una membresía— y la RPC
  `set_seller_whatsapp_settings`, que **no recibe identificador de vendedor** (sale de `auth.uid()`)
  y escribe **tres columnas de una fila**. **`memberships_update_staff` NO se amplía**: hacerlo para
  guardar un enlace habría abierto `role`, `is_active`, `parent_seller_id` y la ganancia (BR-W07). El
  diálogo de éxito **no se cierra** con `Escape`, pulsando fuera ni con una «X», dice cosas distintas
  según el flujo —desde una boleta la nombra por sus dos números; desde «Mis clientes» **no menciona
  ninguna**— y sustituye la acción por **«Configurar WhatsApp»** cuando todavía no hay grupo.
  **Cero dependencias nuevas, cero scripts externos y cero peticiones añadidas en la navegación
  normal:** la configuración viaja con el HTML que ya se renderiza en servidor. **La trazabilidad de
  la invitación se dejó fuera a propósito** y está argumentada en D-176. **Sin desplegar y sin
  **APLICADA al proyecto real y DESPLEGADA** el mismo día.
  Antes, el mismo día: **`I-101` auditado y cerrado el mismo día** (D-174), y con el
  resultado contrario a la hipótesis: **el producto está bien y eran las pruebas las que estaban
  obsoletas**, por dos causas de dos olas distintas. Una exigía que el fondo de una opción **ya
  elegida** cambiara al pasar el cursor —cierto hasta que la activación de marca quitó ese `hover`—, y
  la otra buscaba una clase que la Wave 2 había renombrado, de modo que agotaba su tiempo **sin llegar
  a comprobar nada**. **No se repone ningún `hover` y no se crea ningún token:** pulsar una opción ya
  elegida **no hace nada**, así que pintarla al pasar por encima anunciaría una acción inexistente y
  devolvería el riesgo de I-033. La regla —«lo elegido manda sobre el cursor», que ya seguían las tres
  listas con elección— queda escrita en `OptionList`, junto con la condición que la haría cambiar.
  **El comportamiento del producto no cambia.** **Sin desplegar.**
  Antes, el mismo día: **dos arreglos sobre «Estado de cobro»** (D-173). **(1)** La insignia
  decía «21 boletas en total» junto a «10 disponibles · 6 vendidas» y dejaba cinco sin explicar:
  `tickets_total` es `count(*)` y cuenta además borradores, pendientes de aprobación y anuladas. Ahora
  dice **«16 boletas activas»**, exactamente lo que suman las dos cifras de al lado; el recuento
  completo conserva su sitio en «Mis boletas» con su propio nombre, **«Registradas»**. **(2)** El
  reparto de «Falta cobrar» **acotaba** las cifras para que la suma cuadrara; ahora es una
  **derivación exacta** que garantizan `payment_status` —columna generada— y los CHECK de `tickets`, y
  cuando los datos no la sostienen **la pantalla no escribe la ecuación ni ninguna cifra por estado**:
  se queda con el total autoritativo. **Ninguna migración, política, consulta ni regla financiera
  cambia.** La suite E2E completa deja **cuatro fallos preexistentes y clasificados**: dos de **I-090**
  —acumulación, 39/39 en aislamiento— y dos de **I-101**, nuevo y ajeno: la activación de marca del
  sistema de diseño le quitó el `hover` a una opción ya elegida y no lo repuso. **Sin desplegar.**
  Antes, el mismo día: **`I-099` resuelto en la raíz** (D-172), y su alcance era mucho mayor
  de lo que se escribió al abrirlo. `cn` decidía qué era un `text-*` mirando la escala `text` del tema
  de Tailwind, y los 14 roles tipográficos de este proyecto son extensiones de tema: no los conocía,
  los daba por colores y **descartaba uno de los dos en silencio**. En producción, hoy, eso significa
  que **los mensajes de error de formulario no salen en rojo**, los **botones miden 16 px en vez de
  14**, las **insignias 14 en vez de 12**, el texto secundario de siete componentes **no está
  atenuado** y **`/seller/team` se desborda 14 px a 320 px**. Se arregla con una línea de
  configuración de `tailwind-merge` en `src/lib/utils.ts` —que describe lo que los roles ya son, sin
  inventar ninguna categoría— y el rodeo con `clsx` que había quedado en el panel se retira: vuelve a
  haber **un solo** ayudante de composición de clases. **Ningún token, nombre de rol, valor del tema
  ni API de componente cambia; ninguna migración, política, consulta ni regla financiera tampoco.**
  Verificado midiendo la pantalla antes y después con `getComputedStyle`, y el desbordamiento con una
  A/B sobre la misma base sembrada. Queda además una **regla de trabajo** en `HANDOFF` §1.b: la
  infraestructura de interfaz compartida se verifica con `verify` **más** las pruebas E2E que le
  correspondan, porque un defecto de clases compuestas no se ve con `grep` ni con pruebas unitarias.
  **Sin desplegar.**
  Antes, el mismo día: **el panel del vendedor dice el dinero en una sola sección**
  (D-171). «Resumen financiero» y «Cobranza» eran dos tarjetas contando lo mismo de dos formas, y
  una de sus cifras engañaba: «Abonadas $15.640.000» se lee como dinero abonado y era el **valor de
  venta** de esas boletas. Ahora hay **«Estado de cobro»**, a lo ancho del panel: el inventario en
  el encabezado, cuatro cifras de dinero —**Total vendido**, **Ya cobraste**, **Falta cobrar** y
  **Avance del cobro**, con su barra— y, debajo, «Boletas vendidas según su pago» repartido en dos
  grupos: **Falta cobrar**, con «Sin pagos» y «Con abonos» —esta con sus dos cifras de verdad,
  «Todavía deben» y «Ya abonaron»— y la igualdad `$44.760.000 + $8.700.000 = $53.460.000` **escrita
  a la vista**, y **Pagadas**. Los tres grupos siguen llevando a la lista ya filtrada. **No cambia
  ninguna consulta, migración, política ni regla de negocio, y ninguna cifra cambia de
  significado**: es presentación, y lo único que se añade al modelo es `pendingBy` en
  `collection-breakdown.ts`, un módulo puro con sus pruebas. El indicador **«Recaudado»**, el único
  que depende del selector de fechas, sigue aparte y sin tocar. Verificado midiendo la pantalla a
  **320, 375, 768 y 1360 px** —cero desbordamiento— y con los **34 textos** de la sección por encima
  de AA (mínimo 5,36:1). De paso quedan anotados **I-099** —`cn` descarta en silencio los roles
  tipográficos del sistema de diseño cuando comparten elemento con un rol de color— y **I-100**
  —`DonutChart` se quedó sin consumidores y no se elimina—. **Sin desplegar.**
  Antes: **el paz y salvo de una boleta se registra con un interruptor**
  (D-170, BR-I15). Cada boleta trae un desprendible que el vendedor entrega en mano al cliente, y
  ahora la aplicación sabe quién lo tiene: en el detalle de la boleta, dentro de la tarjeta
  principal, un interruptor de 44 px lo marca; en las dos listas se ve de un vistazo, sin que la
  tabla gane una columna ni la tarjeta del teléfono gane una línea. **Es un control de
  organización y de nada más**: independiente del estado de pago, lo abonado, el saldo, el precio,
  la ganancia, el estado de la rifa y los resultados de lotería —una boleta **Sin pagar** puede
  tenerlo entregado y una **Pagada** puede no tenerlo—, y **no** es un valor nuevo de
  `inventory_status` ni de `payment_status`. Lo marca **solo el vendedor dueño** de la boleta; el
  Dueño y el Administrador lo **consultan** y no lo cambian. La fecha la pone **PostgreSQL**, y la
  base —no la interfaz— devuelve la entrega a pendiente si la boleta cambia de cliente o se
  libera. Migración **`0049`**: dos columnas, dos CHECK, un disparador, la RPC
  `set_ticket_clearance_delivery`, `search_tickets` recreada con las dos columnas y una **carga
  inicial única** que da por entregadas las boletas ya vendidas —marcadas como tales, y **sin
  presentar su fecha técnica como si fuera la de una entrega real**—. **APLICADA al proyecto real y
  DESPLEGADA** el mismo día: respaldo previo en `Rifas-backups/2026-09-05-pre-0049/` (7.488 filas,
  **0** identidades de Auth), `verify:remote` **17/17**, CI **2/2** y `a337d6e` servido por Vercel,
  comprobado por el identificador de versión `c5d816926fd6` en el JavaScript del dominio. La carga
  inicial marcó **exactamente 750** boletas —todas heredadas, **0** fuera de `assigned`, **0** sin
  cliente, **0** manuales, **750** auditorías con actor nulo— y, comparando la sonda antes y después
  bloque a bloque, **ni un peso se movió**. Sonda de comportamiento sobre el esquema real, en
  transacción revertida: **18/18** y **0 filas escritas**. El sistema registra
  **cuándo se marcó la entrega**; no es por sí solo una prueba física ni legal de que el cliente
  recibió el documento.
  Antes, el mismo día: **una boleta vendida se puede liberar** (D-169, BR-I14): cuando el
  cliente desiste **antes de abonar nada**, el botón «Liberar boleta» —junto a «Cambiar cliente», bajo
  la tarjeta del cliente y en los dos portales— deshace esa venta y devuelve la boleta a
  **Disponible** con sus mismos números, lista para venderse a otra persona. Borra cliente, precio,
  precio base, fecha de venta y `assigned_at`, y **conserva** vendedor, rifa, números, código interno
  y aprobación. Exige **rifa activa** —esa es la diferencia con corregir el cliente—, **cero** filas
  en `payment_allocations` (anulados y $0 incluidos) y **cero** en `lottery_ticket_matches`, y pide
  motivo. **No anula ni elimina**: la combinación de números no se quema. No crea ningún aviso ni
  mueve ninguna comisión. Migración **`0048`**, **APLICADA al proyecto real y DESPLEGADA** el mismo
  día: respaldo previo en `Rifas-backups/2026-09-05-pre-0048/` (7.471 filas, **0** identidades de
  Auth), `verify:remote` **17/17**, CI **2/2** y `c1f2dfc` servido por Vercel —comprobado por el
  identificador de versión `9d334dfd377f` en el JavaScript del dominio, no solo por el SHA—.
  Comprobada además **por comportamiento** sobre el proyecto real, dentro de una transacción
  revertida: privilegios correctos, los cuatro rechazos con su mensaje y **0 filas escritas**.
  Antes, el 2026-09-03: **una boleta vendida se puede corregir de cliente** (D-168, BR-I13):
  botón «Cambiar cliente» bajo la tarjeta del cliente, en los dos portales, con un solo diálogo que
  deja elegir o crear el cliente correcto dentro de la cartera del **mismo vendedor** y pide motivo.
  Escribe **solo** `tickets.client_id`: ni precio, ni fecha, ni estado, ni un segundo aviso de venta.
  Se bloquea con **cualquier** fila en `payment_allocations` —incluidos los pagos anulados y los
  abonos corregidos a $0— y con cualquier coincidencia de lotería, y en esos casos la pantalla
  explica por qué en lugar de ofrecer un botón que falla. De paso queda **precisada** la nota que
  decía «reasignar una boleta vendida es imposible»: eso vale para cambiar de **vendedor**, no de
  cliente. Migración **`0047`**, **APLICADA al proyecto real y DESPLEGADA** el mismo día: respaldo
  previo en `Rifas-backups/2026-09-03-pre-0047/` (7.167 filas, **0** identidades de Auth),
  `verify:remote` **17/17**, CI **2/2** y `43a1695` servido por Vercel. Comprobada además **por
  comportamiento** sobre el proyecto real, dentro de una transacción revertida: privilegios
  correctos, los tres rechazos con su mensaje y **0 filas escritas**.
  Antes, el mismo día: **el recuadro de loterías del Panel, rediseñado y DESPLEGADO** (D-167): dos
  tarjetas —«Hoy» en azul con la hora como dato grande, «Ayer» en verde con el número mayor y las
  coincidencias—, dos columnas desde `lg` y una debajo de otra en el teléfono. Título nuevo,
  «Resultados y próxima lotería»; se retira de la vista la hora de la última verificación y **se
  conserva** la línea de procedencia (D-162, BR-L26). **Cambio de presentación: sin migración, sin
  consultas nuevas y sin tocar el reparto de sorteos, el matching ni la sincronización.** `b91b00b`
  servido por Vercel y verificado en vivo: CI 2/2, 7/7 cabeceras, 0 secretos en el HTML ni en los
  964 KB de JavaScript servido, identificador `0d58123185c7` en 1 de los 15 fragmentos, 4/4 rutas
  protegidas en 307 y el cron sin secreto en 401. Antes, el mismo día: **D-164, D-165 y D-166 DESPLEGADAS**: migración `0046` aplicada al
  proyecto real tras el respaldo `Rifas-backups/2026-09-03-pre-0046/`, y `ed7b6b2` servido por
  Vercel. **La migración fue primero a propósito**: al revés, el código nuevo habría leído las
  funciones viejas y habría pintado boletas ya vendidas como disponibles, con su botón «Solicitar».
  Verificado sobre los **dos catálogos reales**: 180+627=807 (78 %) y 60+58=118 (49 %), sin ninguna
  boleta tomada publicada. Antes: **«Disponible» se vuelve un punto por debajo de 376 px** (D-166),
  sin animación y sin encoger el número de la boleta. Antes, el mismo día: **el buscador del catálogo entra en la fila del encabezado**
  (D-165): una sola superficie pegada a la pantalla, una sola fila, y el resumen del teléfono
  reorganizado para que ninguna etiqueta se recorte. Sin migración. Antes, el mismo día: **el catálogo público solo publica boletas disponibles** (D-164,
  BR-K14): una boleta vendida no se pinta, no viaja al navegador y no ocupa sitio en la paginación;
  a cambio, la página dice las cifras de **todo** el catálogo —disponibles, tomadas y porcentaje
  reservado— desde **un solo agregado** en la llamada de metadatos que ya se hacía. El buscador y el
  nombre de la rifa se posan en el encabezado al bajar, con **un solo** campo que nunca se desmonta.
  Migración **`0046`**, **sin índice nuevo** (medido con `explain (analyze, buffers)`: usa el de
  `0003` y cuesta 0,41 ms). **SOLO EN LOCAL: no desplegado.** Antes: rediseño visual del catálogo público DESPLEGADO (D-163):
  `3602aec` servido por Vercel y verificado en vivo —cabeceras 6/6, identificador `f98dfbe2be24` en
  el JavaScript servido, los WebP en 200, los PNG maestros en 404 y la pantalla de «no encontrado»
  ya con el tema nuevo—. **Sin migración**, así que sin respaldo y sin `db push`. **Nadie tiene un
  catálogo publicado todavía**, de modo que en producción solo se ve el armazón. Antes: tema oscuro
  violeta propio del grupo `(catalogo)`, hero con art direction real —`<picture>` + `<source
  media>`, una sola composición descargada por dispositivo—, encabezado fijo compacto, resumen de
  dos cifras reales y tarjetas rediseñadas. **Sin migración, sin RPC, sin acciones de servidor y sin
  dependencias nuevas**; la consulta, la proyección pública, el buscador, la paginación y los textos
  operativos quedan intactos. **No desplegado.** Por el camino se corrigieron dos defectos de
  interfaz: **I-095** (un campo con `backdrop-filter` tapaba sus propios iconos, afectaba a las seis
  pantallas con `SearchInput`) e **I-096**, que queda abierto para el portal. Antes: **catálogo público DESPLEGADO**: `0043` y `0044` aplicadas al
  proyecto real tras el respaldo `Rifas-backups/2026-09-02-pre-0043/`, y `b39200c` servido por
  Vercel. `0044` nace de una divergencia que solo se ve en producción (I-078/D-128). **Aplicar las
  migraciones no publicó el catálogo de nadie.** Antes: D-161, compartir el catálogo desde el panel
  del vendedor; **sin migración**. Antes: D-159 y D-160, catálogo público de boletas por vendedor; migración
  `0043` **solo en local**, sin desplegar. Antes: D-158, un abono vigente se corrige a $0; migración
  `0042` **aplicada al proyecto real** y `ef7bf62` **desplegado y verificado**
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

## Cómo leer las secciones siguientes

Cada fase conserva la fotografía que era cierta al cerrarse. Por eso una sección antigua puede decir
«15 migraciones» o mostrar I-004 como abierto: no es el estado actual y no se reescribe. Para el
estado vigente usa la tabla superior, `HANDOFF.md` §1 y `KNOWN_ISSUES.md`; para ejecutar comandos o
tocar producción, usa `HANDOFF.md`, `DEPLOYMENT.md` y `RUNBOOK.md`.

El mantenimiento posterior a la Fase 9 se registra en el historial de este documento solo cuando
cambia el producto. El contexto del último trabajo pertenece a `HANDOFF.md`.

---

## Fase 0 — Arquitectura y planificación ✅

**Funcionalidades:** ninguna (fase documental). Produjo los 10 documentos de `docs/`, el modelo de
datos, la matriz de permisos, el diseño de RLS y el plan de las 10 fases.
**Pruebas:** revisión de consistencia documental + verificación de versiones del stack en npm.
**Migraciones:** ninguna.
**Decisiones:** D-001 a D-026.
**Hallazgo:** `typescript-eslint@8` no soporta TypeScript 7 → se fijó TypeScript 5.9.3 (D-002).

---

## Fase 1 — Proyecto base y autenticación ✅

### Funcionalidades implementadas
- Next.js 16 (App Router) + TypeScript estricto + Tailwind 4 + shadcn/ui + ESLint + Prettier.
- Clientes Supabase: `client` (browser), `server` (RSC/Actions), `proxy` (sesión), `admin`
  (`server-only`, service role).
- `src/proxy.ts` — refresco de sesión y guardas de ruta (Next 16 renombró `middleware` → `proxy`).
- Login, logout, recuperación y cambio de contraseña.
- Redirección por rol: owner/admin → `/owner/dashboard`, seller → `/seller/dashboard`.
- Bloqueo de usuarios inactivos, **incluso con sesión previa** (BR-A04).
- Layouts responsive de los dos portales (sidebar escritorio / drawer móvil), `/denied`,
  `error.tsx`, `not-found.tsx`, dashboards placeholder.
- `src/lib/`: `money.ts` (COP entero), `dates.ts` (America/Bogota), `errors.ts`, `constants.ts`.

### Pruebas ejecutadas y resultados
| Prueba | Resultado |
|---|---|
| Unitarias (money, dates, errors) | ✅ 14/14 |
| `typecheck` · `lint` · `build` | ✅ |
| Login válido (3 roles) en navegador | ✅ |
| Login inválido | ✅ mensaje correcto |
| Seller → `/owner/*` | ✅ redirige a `/denied` |
| Sin sesión → ruta protegida | ✅ redirige a `/login` |
| Usuario inactivo | ✅ bloqueado y sesión cerrada |
| Logout y persistencia de sesión | ✅ |
| Recuperación de contraseña | ✅ sin revelar si el correo existe |

### Migraciones
`0001_core_identity.sql` — `organizations`, `profiles`, `memberships`, enum `app_role`, funciones de
seguridad, RLS de solo lectura, triggers sobre `auth.users`.

### Variables de entorno
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
`NEXT_PUBLIC_SITE_URL`, `TZ`, `SEED_DEFAULT_PASSWORD`.

### Decisiones
D-027 a D-036. Destacadas: `proxy.ts` en vez de `middleware.ts` (D-027); versiones fijadas por
incompatibilidad con Node 20 (D-029/030/031); `typedRoutes` desactivado (D-032).

---

## Fase 2 — Base de datos, restricciones y RLS ✅

### Funcionalidades implementadas
- **Esquema completo:** `raffles`, `clients`, `tickets`, `payments`, `payment_allocations`,
  `audit_logs` + 5 enums.
- **Integridad estructural:** FK compuestas con `organization_id` (imposible cruzar organizaciones) y
  FK `(ticket_id, client_id)` (imposible pagar la boleta de otro cliente o una sin cliente).
- **Numeración:** texto `^[0-9]{1,4}$`, ceros conservados, combinación única por rifa — aplica entre
  vendedores y a boletas anuladas.
- **Dinero:** `bigint`; `paid_amount` materializado por trigger; `payment_status` columna generada;
  sobrepago imposible incluso concurrente.
- **Pagos:** cuadre exacto pago↔asignaciones (constraint trigger diferido); anulación sin borrado con
  recálculo automático.
- **RLS** habilitada y forzada en las 9 tablas; protección del Owner frente al Admin en ambas
  direcciones; **ningún `DELETE`**: ni política ni privilegio.
- **6 RPC transaccionales:** `assign_ticket`, `create_payment`, `void_payment`,
  `bulk_create_tickets`, `approve_tickets`, `cancel_ticket`.
- **5 vistas** con `security_invoker = true`; **auditoría** append-only sin ciclos.
- **Seed unificado** (`scripts/seed.ts`) con 2 organizaciones para probar aislamiento.

### Pruebas ejecutadas y resultados
**111/111 en verde** (`npm run test:db`), todas con sesiones reales por rol y clave pública.

| Archivo | Nº | Cubre |
|---|---|---|
| `tickets-numbering.test.ts` | 24 | Obligatorias 1–6 y 12: duplicados, dígitos, ceros iniciales, estados |
| `rls-isolation.test.ts` | 26 | Obligatorias 7–9: aislamiento entre vendedores y organizaciones |
| `payments.test.ts` | 19 | Obligatorias 10–11: sobrepago (incl. concurrente), atomicidad, anulación |
| `rpc.test.ts` | 22 | Carga masiva de 1.000 filas, aprobación, anulación, asignación |
| `catalog.test.ts` | 20 | Obligatoria 15 + invariantes: RLS, `search_path`, `security_invoker`, dinero |

Las 15 pruebas obligatorias del prompt están cubiertas. Detalle cronológico con errores y
correcciones en [`TEST_RESULTS.md`](TEST_RESULTS.md).

Además: `npm run verify` ✅ · `db reset` limpio ✅ · seed limpio ✅ · verificación estructural del
proyecto remoto 9/9 ✅ · login en navegador contra el remoto ✅.

### Migraciones
| Archivo | Contenido |
|---|---|
| `0001_core_identity.sql` | (Fase 1) organizations, profiles, memberships, funciones de seguridad |
| `0002_business_schema.sql` | 6 tablas de negocio, enums, todas las restricciones |
| `0003_indexes.sql` | 23 índices (incluye `pg_trgm` para búsqueda de clientes) |
| `0004_triggers.sql` | Códigos, protección de precio/cliente, máquina de estados, recálculo de saldos, cuadre diferido |
| `0005_rls_policies.sql` | RLS de las 9 tablas + protección del Owner |
| `0006_audit.sql` | Bitácora append-only con diff de campos |
| `0007_functions_rpc.sql` | Las 6 RPC transaccionales |
| `0008_views.sql` | 5 vistas con `security_invoker` |
| `0009_grants.sql` | Privilegios explícitos por rol |
| `0010_harden_grants.sql` | Revoca `DELETE`/`TRUNCATE`; iguala local y remoto |

Todas aplicadas en **local y en el proyecto Supabase real**. Cada archivo incluye su nota de
reversión.

### Variables de entorno
Las de la Fase 1 **más** `SUPABASE_DB_URL` (solo para `supabase db push` al remoto; debe ser la
cadena del **session pooler**, no la conexión directa — I-005).

### Problemas reales que permanecen
| ID | Problema | Impacto |
|---|---|---|
| I-004 | `CLAUDE.md` y `CLAUDE.md.txt` coexisten | Bajo. Riesgo de editar el equivocado; pendiente de que el usuario autorice borrar el `.txt` |
| I-005 | La conexión directa a Postgres no resuelve por DNS aquí | Ninguno con la solución alterna: usar el session pooler |
| I-007 | `createUser` no deja la contraseña usable de inmediato | **Afecta a la Fase 3**: al invitar usuarios hay que llamar `updateUserById` después |
| I-009 | No se pudo automatizar un clic en viewport móvil con la herramienta de este entorno | Bajo. Falta validar responsive en dispositivo real o con Playwright (Fase 7) |
| DT-11 | Playwright no instalado | Se instalará cuando existan specs E2E (Fase 3 en adelante) |
| DT-12 | 3 vulnerabilidades altas de `npm audit` | Están **dentro** de dependencias internas de Next.js (`postcss`, `sharp`); el único «fix» degradaría Next a 2019. Reevaluar al habilitar `next/image` con imágenes remotas |

Ninguno bloquea la Fase 3.

### Decisiones
D-037 a D-043. Destacadas: `GRANT` explícitos porque los de Supabase difieren entre entornos
(D-037/038); agregaciones monetarias casteadas a `bigint` (D-040); seed unificado que usa las RPC
reales (D-042); las pruebas de RLS nunca usan `service_role` (D-043).

---

## Fase 3 — Portal Owner y Admin ✅

### Funcionalidades implementadas

- **Dashboard administrativo real**: rifa activa, vendedores activos, inventario por estado,
  cobranza (sin pagar / abonadas / pagadas, vendido, recaudado, saldo), resumen por vendedor,
  boletas recientes y aviso accionable de boletas pendientes de aprobación.
- **Rifas**: listado con métricas, creación con precio predeterminado de $120.000 (D-098; era
  $100.000 cuando se cerró esta fase), edición,
  máquina de estados completa (BR-R03) con **reapertura exclusiva del Owner**, bloqueo de edición en
  rifas cerradas o anuladas, nombre único y validación de fechas.
- **Administradores**: listado, invitación por correo, edición, activación y desactivación, con la
  **protección del Owner frente al Admin** aplicada en RLS y reflejada en la interfaz.
- **Vendedores**: listado con indicadores (boletas, vendidas, por aprobar, vendido, saldo), alta por
  invitación, edición, activación/desactivación, vista detallada con inventario, dinero y accesos
  directos a sus boletas, clientes y carga masiva.
- **Boletas**: tabla global paginada en servidor con búsqueda (código, número diario, número
  semanal) y filtros (rifa, vendedor, estado de inventario, estado de pago); detalle completo;
  creación individual; edición de números; cambio de vendedor; aprobación individual y en lote;
  anulación con motivo obligatorio.
- **Creación masiva de 1 a 1.000 boletas**: virtualización, validación por fila en vivo, detección de
  duplicados dentro del formulario y contra la base de datos, guardado en lotes de 100 con barra de
  progreso y manejo de errores parciales (solo quedan en pantalla las filas rechazadas).
- **Clientes**: consulta global con búsqueda por nombre, alias, teléfono y correo, filtro por
  vendedor, inclusión de archivados y perfil con saldos y boletas.
- **Transversal**: `DataTable` (TanStack Table), paginación de servidor por URL, `StatusBadge`
  siempre con texto, `EmptyState`, `ConfirmDialog`, `MoneyInput`, `TicketNumberInput`, esqueletos de
  carga por segmento y toasts.

### Pruebas ejecutadas y resultados

| Suite | Resultado |
|---|---|
| Unitarias (`npm run test`) | **55 ✅** |
| Base de datos (`npm run test:db`) | **143 ✅** |
| End-to-end (`npm run test:e2e`) | **41 ✅** (37 escritorio + 4 móvil) |
| `npm run verify` | ✅ (0 errores de lint; 2 avisos de `react-hooks/incompatible-library`) |

Las 18 pruebas obligatorias del prompt están cubiertas. **Dos defectos reales los encontraron las
pruebas end-to-end, no la revisión de código**:

1. **I-011 (seguridad/UX):** al desactivar a un usuario desaparecía del listado y era imposible
   reactivarlo. Corregido con la migración `0011` y dos pruebas de regresión en base de datos.
2. **Usabilidad:** el formulario de boleta preseleccionaba la última rifa creada en vez de la activa.
   Corregido ordenando las activas primero.

Detalle cronológico completo, con todos los errores encontrados y corregidos, en
[`TEST_RESULTS.md`](TEST_RESULTS.md).

### Migraciones que existen

Las 10 de la Fase 2 **más**:

| Archivo | Contenido |
|---|---|
| `0011_profiles_visible_when_inactive.sql` | Rehace `profiles_select`: el personal ve los perfiles de su organización aunque la membresía objetivo esté inactiva (I-011) |

**Aplicada en local y en el proyecto Supabase real**, con verificación estructural posterior
(`KNOWN_ISSUES.md` §4).

### Variables de entorno requeridas

Las mismas de las fases 1 y 2. Ninguna nueva. `npm run dev:local` y las pruebas end-to-end no usan
`.env.local` para apuntar a Supabase: inyectan las credenciales de la instancia local (D-047).

### Problemas reales que permanecen

| ID | Problema | Impacto |
|---|---|---|
| I-004 | `CLAUDE.md` y `CLAUDE.md.txt` coexisten | Bajo. Pendiente de que el usuario autorice borrar el `.txt` |
| I-013 | `.env.local` apunta al proyecto real | Bajo con `npm run dev:local`; alto si alguien lo olvida |
| DT-12 | 3 vulnerabilidades altas de `npm audit` | Dentro de dependencias internas de Next.js. Sin cambios desde la Fase 2 |
| — | Sin exportación CSV ni reportes | Por diseño: son de la Fase 6 |
| — | Los pagos no tienen interfaz | Por diseño: son de la Fase 5 |

### Qué debe revisar el siguiente agente antes de comenzar

Ver la sección «ANTES DE EMPEZAR LA FASE 4» al inicio de este documento.

### Decisiones

D-044 a D-048. Destacadas: `mapPgError` propaga los mensajes de negocio propios pero nunca los de
PostgreSQL (D-044); el alta de usuarios es por invitación por correo, sin contraseñas en texto plano
(D-045); `npm run dev:local` para no escribir datos de prueba en producción (D-047).

---

## Fase 4 — Portal Seller y clientes ✅

### Funcionalidades implementadas

- **Dashboard del vendedor** con sus propias métricas: rifa activa, inventario por estado, cobranza,
  clientes, ventas y clientes recientes. Las dos acciones principales («vender una boleta», «nuevo
  cliente») van arriba y grandes, pensadas para el pulgar.
- **Boletas propias**: tabla paginada en servidor con búsqueda (código, número diario, semanal) y
  filtros (rifa, cliente, estado de inventario, estado de pago); detalle con historial (creada,
  aprobada, asignada, anulada); corrección de números **solo antes de la aprobación**, con
  explicación cuando ya no se puede.
- **Creación de boletas por el vendedor** cuando la rifa lo permite: hasta 100 por lote (D-049),
  validación por fila reutilizando el motor de la carga masiva, ambos números obligatorios, estado
  `pending_approval` y reporte por fila de las combinaciones ya tomadas. Cuando la rifa no lo
  permite, la acción no aparece y la ruta explica por qué.
- **Clientes**: listado con búsqueda por nombre, alias, teléfono y correo; creación, edición,
  archivado y restauración; perfil con saldos, notas y sus boletas.
- **Asignación de boletas**: diálogo con dos caminos —elegir un cliente existente (buscador) o crear
  uno sin salir del flujo—, fecha de venta editable y aviso explícito del precio que quedará
  congelado. Todo sobre la RPC `assign_ticket`.

### Pruebas ejecutadas y resultados

| Suite | Resultado |
|---|---|
| Unitarias (`npm run test`) | **74 ✅** |
| Base de datos (`npm run test:db`) | **170 ✅** |
| End-to-end (`npm run test:e2e`) | **72 ✅** (63 escritorio + 9 móvil) |
| `npm run verify` | ✅ (0 errores de lint; los 2 avisos conocidos de TanStack) |

Las 17 pruebas obligatorias del prompt están cubiertas. Antes de escribir la interfaz se sondeó la
base de datos con sesiones reales para confirmar cada bloqueo; el detalle, junto con el único error
cometido (un script de sondeo que alteró el seed) y su corrección, está en
[`TEST_RESULTS.md`](TEST_RESULTS.md).

### Cambios de base de datos

**No aplica.** La Fase 4 no necesitó ninguna migración: el esquema, las políticas y las RPC de la
Fase 2 ya cubrían todo lo que el portal del vendedor requiere. Las 11 migraciones siguen aplicadas en
local y en el proyecto real.

### Variables de entorno requeridas

Las mismas de las fases anteriores. Ninguna nueva.

### Problemas reales que permanecen

| ID | Problema | Impacto |
|---|---|---|
| I-004 | `CLAUDE.md` y `CLAUDE.md.txt` coexisten | Bajo. Pendiente de que el usuario autorice borrar el `.txt` |
| I-013 | `.env.local` apunta al proyecto real | Bajo con `npm run dev:local`; alto si alguien lo olvida |
| I-014 | `notFound()` responde 200 en segmentos con `loading.tsx` | Ninguno funcional: no filtra datos. Solo afectaría al SEO de rutas públicas, que no existen |
| DT-12 | 3 vulnerabilidades altas de `npm audit` | Dentro de dependencias internas de Next.js. Sin cambios |
| — | Los pagos no tienen interfaz | Por diseño: son de la Fase 5 |
| — | Sin reportes ni exportación CSV | Por diseño: son de la Fase 6 |

### Qué debe revisar el siguiente agente antes de comenzar

Ver la sección «ANTES DE EMPEZAR LA FASE 5» al inicio de este documento.

### Decisiones

D-049 a D-051: límite de 100 boletas por lote para el vendedor; el cliente se conserva si falla la
asignación posterior; los componentes se parametrizan por portal en vez de duplicarse.

---

## Fase 5 — Pagos, abonos y saldos ✅

### Funcionalidades implementadas

- **Registro de abonos por el vendedor**: elige el cliente (solo aparecen los que deben dinero),
  escribe el valor recibido y el reparto entre sus boletas se sugiere solo, ajustable fila por fila.
  Fecha, método y notas incluidos. La suma debe cuadrar **exactamente** con el total; mientras no
  cuadre, el botón está deshabilitado y se dice cuánto falta o cuánto sobra.
- **Previsualización del estado**: cada fila muestra cómo quedará la boleta (Sin pagar / Abonada /
  Pagada) antes de confirmar. El estado real siempre lo calcula la base de datos.
- **Bloqueos**: sobrepago por boleta, importes ≤ 0, reparto descuadrado y boletas de otro cliente,
  todo rechazado en las tres capas.
- **Historial de abonos** con los campos que exige BR-F13: fecha, valor, cliente, boletas, vendedor,
  quién lo registró, método, notas y estado. Visible en el perfil del cliente, en el detalle de la
  boleta y en la lista de pagos de cada portal.
- **Anulación por Owner/Admin** con motivo obligatorio, desde el detalle del pago. Los saldos se
  recalculan de inmediato, el pago queda tachado en el historial con su motivo, fecha y autor, y la
  acción queda auditada. El vendedor no ve la opción.
- **Consulta global de pagos** (`/owner/payments`) con filtros por vendedor, estado, método y rango
  de fechas, y totales de cobranza de la organización.

### Pruebas ejecutadas y resultados

| Suite | Resultado |
|---|---|
| Unitarias (`npm run test`) | **101 ✅** |
| Base de datos (`npm run test:db`) | **199 ✅** |
| End-to-end (`npm run test:e2e`) | **89 ✅** |
| `npm run verify` | ✅ (0 errores de lint; los 2 avisos conocidos de TanStack) |

Las 13 pruebas obligatorias del prompt están cubiertas. **Dos defectos reales encontrados y
corregidos en esta fase**:

1. **I-015 (integridad de la información):** el historial ocultaba los pagos que un administrador
   registrara para el cliente de un vendedor. Lo detectó el sondeo previo a escribir la interfaz.
   Corregido con la migración `0012`.
2. **I-016 (entrada de datos):** `MoneyInput` concatenaba los dígitos al escribir sobre él de forma
   programática. Lo detectó una prueba end-to-end. Corregido quitándole el estado interno (D-053).

Detalle cronológico completo en [`TEST_RESULTS.md`](TEST_RESULTS.md).

### Migraciones que existen

Las 11 anteriores **más**:

| Archivo | Contenido |
|---|---|
| `0012_payment_history_visibility.sql` | Rehace `v_payment_history`: LEFT JOIN sobre `profiles` para que un nombre invisible no borre el pago (I-015) y añade `voided_by_name` |

**Aplicada en local. Pendiente de aplicar en el proyecto real** (ver `KNOWN_ISSUES.md` §4).

### Variables de entorno requeridas

Las mismas de las fases anteriores. Ninguna nueva.

### Problemas reales que permanecen

| ID | Problema | Impacto |
|---|---|---|
| I-015 | La migración `0012` no está aplicada al proyecto real | **Medio**: en producción, un vendedor no vería los pagos que registre un administrador para sus clientes. Un solo comando lo resuelve |
| I-004 | `CLAUDE.md` y `CLAUDE.md.txt` coexisten | Bajo |
| I-013 | `.env.local` apunta al proyecto real | Bajo con `npm run dev:local` |
| I-014 | `notFound()` responde 200 en segmentos con `loading.tsx` | Ninguno funcional: no filtra datos |
| DT-12 | 3 vulnerabilidades altas de `npm audit` | Dentro de dependencias internas de Next.js. Sin cambios |
| — | Sin pantalla para que el personal registre abonos | Por diseño (D-054): la capacidad existe en la acción y en la RPC |
| — | Sin reportes ni exportación CSV | Por diseño: son de la Fase 6 |

### Qué debe revisar el siguiente agente antes de comenzar

Ver la sección «ANTES DE EMPEZAR LA FASE 6» al inicio de este documento.

### Decisiones

D-052 a D-054: el reparto se sugiere y se ajusta, pero decide la RPC; `MoneyInput` sin estado
interno; en esta fase solo el vendedor tiene pantalla para registrar abonos.

---

## Fase 6 — Dashboards, reportes y UI/UX ✅

### Funcionalidades implementadas

- **Dashboard administrativo completo**: se añaden los **pagos recientes** que faltaban (con los
  anulados marcados **por texto**, no solo tachados) y desaparecen los avisos de «esto llega en la
  Fase 5/6». Ya cubre los catorce puntos de `CLAUDE.md` §23.
- **Dashboard del vendedor completo**: sus propios pagos recientes, con enlace a registrar el primero
  cuando no hay ninguno.
- **Reportes** (`/owner/reports` y `/seller/reports`), cinco tablas que cubren los siete reportes
  exigidos por `CLAUDE.md` §24 (D-055):

  | Reporte | Cubre | Filtros |
  |---|---|---|
  | Por vendedor | Ventas, recaudo y saldo pendiente por vendedor (1, 2 y 3) | Rifa |
  | Boletas por estado | Boletas por estado (4) | Rifa, vendedor |
  | Boletas por rifa | Boletas por rifa (7) | — |
  | Clientes con saldo | Clientes con saldo pendiente (5) | Vendedor |
  | Pagos por fecha | Pagos por rango de fechas (6) | Vendedor, rango, método, estado |

- **Exportación a CSV** de las cinco tablas, con separador `;`, BOM UTF-8, moneda `$120.000` y fechas
  `DD/MM/AAAA` para que Excel en configuración regional colombiana las abra bien (D-056). Las celdas
  que empiezan por `=`, `+`, `-` o `@` se neutralizan contra **inyección de fórmulas**, sin estropear
  los teléfonos `+57 …`.
- **Filtros en la URL**, no en estado de React: el reporte filtrado es un enlace compartible y el
  botón de exportar reutiliza exactamente los mismos parámetros.
- **Aislamiento del portal Seller**: no se le ofrece el reporte que compara vendedores, pedirlo por
  URL cae al primero disponible y el endpoint de exportación responde **403**. Por debajo, las
  vistas y funciones `security_invoker` hacen que solo pueda obtener sus propias filas (D-059).
- **Pulido de UX**: esqueleto propio de la pantalla de reportes, estados vacíos que explican qué
  hacer, tablas con `caption`, `<th scope="col">` y scroll dentro de su contenedor, reporte activo
  anunciado con `aria-current`, y **nombre accesible en el menú de usuario** (I-018).

### Cambios de base de datos

| Archivo | Contenido |
|---|---|
| `0013_report_functions.sql` | `report_payment_totals` y `report_payments_by_day`: agregados exactos de cobranza, parametrizados y filtrados **antes** de agregar. Las primeras funciones `SECURITY INVOKER` del proyecto (D-057) |

**Aplicada en local. Pendiente en el proyecto real**, junto con la `0012` (`KNOWN_ISSUES.md` §4).
No crea tablas, ni vistas, ni índices: los dos índices que necesita ya existían desde `0003`.

### Pruebas ejecutadas y resultados

| Suite | Antes | Ahora |
|---|---|---|
| Unitarias (`npm run test`) | 101 | **126 ✅** |
| Base de datos (`npm run test:db`) | 199 | **238 ✅** |
| End-to-end (`npm run test:e2e`) | 89 | **120 ✅** |
| `npm run verify` | ✅ | ✅ (0 errores de lint; los 2 avisos conocidos de TanStack) |

Las 8 pruebas del plan para esta fase están cubiertas. **Dos defectos reales encontrados y
corregidos**, ambos en código de fases anteriores:

1. **I-017 (fechas):** toda fecha de día calendario —pagos, ventas, vigencia de rifas— se mostraba
   **un día antes**. `new Date('2026-08-04')` es medianoche UTC, que en Bogotá aún es el día 3.
   Corregido en `src/lib/dates.ts`, lo que arregla de golpe los 8 sitios afectados.
2. **I-018 (accesibilidad):** el menú de usuario no tenía nombre accesible; en un teléfono, donde el
   nombre está oculto, un lector de pantalla anunciaba solo las iniciales del avatar. Lo destapó el
   helper `logout()` de las pruebas, que llevaba tres fases sin funcionar porque nadie lo usaba.

Además, la prueba de volumen **demuestra** el truncamiento silencioso de PostgREST (I-011, R-18):
con 5.000 boletas, una consulta normal devuelve 1.000 filas y ningún error.

Detalle cronológico completo en [`TEST_RESULTS.md`](TEST_RESULTS.md).

### Variables de entorno requeridas

Las mismas de las fases anteriores. Ninguna nueva.

### Problemas reales que permanecen

| ID | Problema | Impacto |
|---|---|---|
| I-015 | Las migraciones `0012` y `0013` no están aplicadas al proyecto real | **Medio-alto**: sin la `0013`, el reporte «Pagos por fecha» falla en producción; sin la `0012`, un vendedor no ve los pagos que registre un administrador. Un solo comando resuelve ambas |
| I-004 | `CLAUDE.md` y `CLAUDE.md.txt` coexisten | Bajo |
| I-013 | `.env.local` apunta al proyecto real | Bajo con `npm run dev:local` |
| I-014 | `notFound()` responde 200 en segmentos con `loading.tsx` | Ninguno funcional: no filtra datos |
| DT-12 | 3 vulnerabilidades altas de `npm audit` | Dentro de dependencias internas de Next.js. Sin cambios |
| — | Sin pantalla para que el personal registre abonos | Por diseño (D-054) |

### Qué debe revisar el siguiente agente antes de comenzar

Ver la sección «ANTES DE EMPEZAR LA FASE 7» al inicio de este documento.

### Decisiones

D-055 a D-060: siete reportes en cinco tablas; CSV escrito para Excel es-CO; los agregados de pagos
son funciones y no una vista, y son `SECURITY INVOKER`; los reportes no se ordenan en el navegador;
el vendedor también tiene reportes; la exportación es un Route Handler fuera de `(protected)`.

---

## Fase 7 — Pruebas, seguridad y endurecimiento ✅

### Funcionalidades implementadas

- **Las 25 pruebas mínimas de `CLAUDE.md` §30, automatizadas de verdad.** Auditar la matriz fila por
  fila destapó que **tres** se daban por cubiertas sin estarlo (detalle en `TESTING.md` §3.0):
  la 1 (nadie comprobaba el destino **por rol**: `loginAs` acepta cualquiera de los dos paneles),
  la 2 (verificada a mano en la Fase 1, nunca automatizada) y la 25 (diferida a esta fase).
- **Cabeceras de seguridad**: CSP con **nonce por request** + `strict-dynamic`, HSTS (solo en
  producción), `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy`.
- **Limitación de intentos** en login, recuperación de contraseña e invitaciones, con su alcance real
  documentado sin adornos (D-062).
- **Protección de APIs y Server Actions** comprobada en dos niveles: una prueba **estructural** que
  falla si alguien añade una acción sin guarda —y que seguirá funcionando para las acciones que aún
  no existen— y una E2E que comprueba las guardas de verdad sobre HTTP, con sesiones reales.
- **Revisión de errores**: ningún mensaje expone estructura interna, ni con un id inexistente, ni con
  uno malformado, ni al iniciar sesión, ni al pedir recuperación de contraseña.
- **`npm audit` en 0 vulnerabilidades**: DT-12 saldada subiendo Next a 16.3.0.
- **Código muerto eliminado**: 8 exports sin un solo uso (`ErrorState`, `useConfirmDialog`,
  `AppError`, `isActionError`, `RAFFLE_STATUS_VALUES`, `getPaymentDetail`, `countPendingApproval`,
  `getOrgMember`).

### Cambios de base de datos

| Archivo | Contenido |
|---|---|
| `0014_rls_performance.sql` | `current_staff_org_ids()` y reescritura de **22 políticas** para que la RLS deje de llamar a una función por fila (I-019, D-063) |
| `0015_harden_function_grants.sql` | Revoca `EXECUTE` a `anon` y a `public` sobre las funciones propias. Corrige una divergencia local/remoto detectada **al verificar el proyecto real** tras aplicar las anteriores (I-020, D-065) |

**Las 15 migraciones están aplicadas en local y en el proyecto real**, verificadas con
`npm run verify:remote`.

### Pruebas ejecutadas y resultados

| Suite | Antes | Ahora |
|---|---|---|
| Unitarias (`npm run test`) | 126 | **162 ✅** |
| Base de datos (`npm run test:db`) | 238 | **254 ✅** |
| End-to-end (`npm run test:e2e`) | 120 | **142 ✅** |
| `npm run verify` | ✅ | ✅ (0 errores de lint; los 2 avisos conocidos de TanStack) |
| `npm audit` | 3 altas | **0 vulnerabilidades** |

### El hallazgo de la fase: I-019

`EXPLAIN ANALYZE` sobre las consultas principales —el entregable 8— mostró que **toda** consulta
sobre `tickets` tardaba ~1,7 s con solo 7.278 filas:

```
Seq Scan on tickets (actual time=2.512..1724.794 rows=7273)
  Filter: (... AND (is_org_staff(organization_id) OR seller_id = current_profile_id()))
  Buffers: shared hit=44367        <- 44.367 accesos para una tabla de 566 paginas
```

`is_org_staff(organization_id)` recibe una **columna**, así que PostgreSQL no puede sacarla del bucle
y la ejecuta **una vez por fila**; cada llamada consulta tres tablas.

| Medición sobre la misma consulta | Tiempo |
|---|---|
| `count(*)` sin la función | 1,46 ms |
| `count(*)` con `is_org_staff(columna)` | **1.667 ms** |
| `count(*)` con el conjunto precalculado | 1,18 ms |

Efecto en la aplicación tras la migración `0014`:

| Consulta | Antes | Después |
|---|---|---|
| Listado de boletas paginado | 1.607 ms | **4,1 ms** |
| Boletas del vendedor filtradas | 1.292 ms | **2,4 ms** |
| `v_seller_summary` (panel) | 1.291 ms | **3,9 ms** |
| `v_payment_history` paginado | 53,7 ms | **7,1 ms** |
| Conteo exacto (paginación) | 1.225 ms | **1,9 ms** |

No cambia **ningún** permiso: la prueba `F7-01` comprueba la equivalencia entre
`current_staff_org_ids()` e `is_org_staff()` para cada combinación de usuario y organización, y
`F7-03` impide que el patrón lento vuelva a entrar.

**Índices:** no se añadió ninguno. Se probó uno sobre `(organization_id, created_at desc)` para el
listado y el planificador **siguió eligiendo *seq scan***, porque el coste no estaba en leer las
filas. Añadirlo solo habría penalizado las cargas masivas de 1.000 boletas.

### Variables de entorno requeridas

Las mismas de las fases anteriores. Ninguna nueva.

### Problemas reales que permanecen

| ID | Problema | Impacto |
|---|---|---|
| — | Ninguno pendiente sobre el proyecto real: las 15 migraciones están aplicadas y verificadas | — |
| I-004 | `CLAUDE.md` y `CLAUDE.md.txt` coexisten | Bajo |
| I-013 | `.env.local` apunta al proyecto real | Bajo con `npm run dev:local` |
| I-014 | `notFound()` responde 200 en segmentos con `loading.tsx` | Ninguno funcional |
| — | La limitación de intentos es por instancia | Documentado (D-062). Supabase Auth sigue siendo el límite duro del login |

### Qué debe revisar el siguiente agente antes de comenzar

Ver la sección «ANTES DE EMPEZAR LA FASE 8» al inicio de este documento.

### Decisiones

D-061 a D-064: CSP con nonce por request en vez de `unsafe-inline`; limitación de intentos en memoria
con su alcance declarado; las políticas RLS no pueden llamar a una función por fila; `server-only`
aliasado a un stub en las pruebas unitarias.

---

## Fase 8 — Despliegue y documentación operativa ✅

### Funcionalidades implementadas

- **Aplicación en producción**: `https://gestion-rifas.vercel.app` (proyecto Vercel `gestion-rifas`,
  reutilizado — ya existía, importado automáticamente por Vercel al conectar GitHub, con un despliegue
  fallido desde antes de esta fase). Sin entorno de staging separado: el mismo proyecto Supabase de
  las Fases 2–7 hace de producción (**D-066**, decisión explícita del usuario).
- **`scripts/create-organization.ts`**: alta operativa de una organización nueva y su primer Owner por
  invitación real (nunca contraseña en texto plano), el único bootstrap legítimo fuera de RLS
  (**D-068**). Probado en local: idempotente, rechaza un segundo Owner (BR-U04 + índice único
  `memberships_one_owner_per_org`).
- **Documentación operativa nueva**: `docs/DEPLOYMENT.md` (procedimiento de despliegue, variables,
  reversión), `docs/OPERATIONS.md` (manual de operación del negocio), `docs/RUNBOOK.md` (problemas
  frecuentes). `README.md` y `docs/ARCHITECTURE.md` §12 actualizados a la arquitectura real de dos
  niveles.
- **CI** (`.github/workflows/ci.yml`, **D-069**): job `verify` (typecheck/lint/test/build) + job `db`
  que aplica las 15 migraciones desde cero contra Supabase efímero y corre las 254 pruebas de base de
  datos, en cada push/PR a `main`. `test:e2e` queda fuera del pipeline por ahora.
- **Estrategia de backups adaptada a la realidad del plan Free** (**D-070**, instrucción explícita del
  usuario tras confirmar en el dashboard que no hay scheduled backups, PITR ni restore-to-new-project):
  respaldo lógico manual con `supabase db dump` (roles/schema/datos de `public`, nunca `auth`),
  guardado fuera del repositorio y fuera de Supabase, con restauración probada **solo en local**.
- **Cabeceras y variables verificadas en producción real**: HSTS, CSP con nonce apuntando al proyecto
  Supabase correcto, `X-Frame-Options`, todas presentes (`curl -I` contra el dominio real). Ningún
  secreto en el HTML servido ni en el bundle JS del navegador (`.next/static`).

### Pruebas ejecutadas y resultados

| Prueba | Resultado |
|---|---|
| `npm run test:db` (local) | **254 ✅** |
| `npm run test:e2e` (local) | **142 ✅** |
| `npm run verify` | ✅ (0 errores; los 2 avisos conocidos de TanStack) |
| `scripts/create-organization.ts` contra local | ✅ organización + Owner creados, login funcional tras fijar contraseña, segundo Owner rechazado |
| Cabeceras de producción (`curl -I` al dominio real) | ✅ HSTS, CSP con nonce, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` |
| Rutas protegidas sin sesión en producción | ✅ `/owner/dashboard`, `/seller/dashboard`, `/api/reports/export` → 307 a `/login` |
| Fuga de secretos al navegador | ✅ ninguna, ni en HTML servido ni en `.next/static` |
| Restauración del respaldo lógico en local | ✅ 9 tablas, 25 políticas RLS, 35 triggers, 5 vistas, 5 enums y todas las filas de negocio recreadas sin error |
| Prueba de humo de los 3 roles en producción | ✅ **la ejecutó el usuario** (login con contraseña está prohibido para un agente — ver Decisiones) |

**Cuatro problemas reales encontrados y corregidos durante la fase, ninguno oculto:**

1. El primer despliegue a producción falló: `NEXT_PUBLIC_SUPABASE_URL` no llegaba al build. Causa
   raíz, en dos capas: (a) el proyecto Vercel preexistente no tenía ninguna variable configurada, y
   (b) tras configurarlas, un **error de tipeo** (`NEXT_PUBLIC_SUPABASE_UR` sin la "L" final) lo
   siguió rompiendo. Detectado leyendo el log de build real, no adivinando.
2. Generar el respaldo lógico con `require('dotenv').config()` corrompió `SUPABASE_DB_URL`: el aviso
   promocional que ese paquete imprime por `stdout` se coló dentro del valor capturado por `$(...)`,
   y `supabase db dump` reportó `LegacyDbConfigParseUrlError`. Corregido leyendo el archivo
   directamente con `fs.readFileSync` en vez de `dotenv`.
3. **El volcado de datos, sin restringir el esquema, incluyó `auth.users` completo** —
   `encrypted_password`, tokens de recuperación/confirmación/reautenticación de cada cuenta real—,
   violando directamente la instrucción del usuario de no guardar secretos en el respaldo. Detectado
   al restaurar en local (un error de restricción única ajeno a cualquier tabla de negocio), los tres
   archivos contaminados se borraron de inmediato -nunca salieron de la máquina- y se regeneraron con
   `--schema public --data-only`. Ver I-024 y D-070.
4. Restringir también `schema.sql` a `--schema public` rompía la restauración
   (`operator class "public.gin_trgm_ops" does not exist`): la extensión `pg_trgm` no se recreaba.
   Corregido dejando `schema.sql` sin restringir esquema (solo trae una referencia inofensiva a
   `auth`, la FK de `profiles`, no datos).

Detalle cronológico completo en [`TEST_RESULTS.md`](TEST_RESULTS.md).

### Cambios de base de datos

**No aplica.** La Fase 8 no agregó ni modificó ninguna migración. Las 15 siguen siendo las mismas de
la Fase 7, aplicadas y verificadas en el proyecto real.

### Variables de entorno requeridas

Las mismas de las fases anteriores, ahora también configuradas en Vercel (scope Production
únicamente, `SUPABASE_SERVICE_ROLE_KEY` marcada Sensitive) — detalle exacto en `docs/DEPLOYMENT.md`
§3.1. Sin variables nuevas.

### Problemas reales que permanecen

| ID | Problema | Impacto |
|---|---|---|
| I-024 | El proyecto real está en plan Free: sin backups automáticos ni PITR | **Alto antes de operar con datos reales.** Mitigado con respaldo lógico manual (D-070); requiere upgrade a Pro o automatización externa como prerrequisito — ver `RUNBOOK.md` §5.3 |
| I-021 | Cuentas de demostración conviven con producción, contraseña compartida | Medio. Recomendación operativa en `OPERATIONS.md` §5, no resuelto automáticamente por diseño (decisión del negocio) |
| I-022 | Sin entorno de staging real | Bajo mientras las variables de Supabase solo estén en scope Production de Vercel (ya verificado) |
| I-023 | Enlaces de invitación/recuperación pueden aterrizar en la portada si la URL de producción no está en la lista blanca de Supabase Auth | Resuelto para esta URL: el usuario ya configuró Authentication → URL Configuration con `https://gestion-rifas.vercel.app` |
| I-004 | `CLAUDE.md` y `CLAUDE.md.txt` coexisten | Bajo. Sin cambios |
| DT-12 | — | Cerrado desde la Fase 7 |

### Qué debe revisar el siguiente agente antes de comenzar

Ver la sección «ANTES DE EMPEZAR LA FASE 9» al inicio de este documento.

### Decisiones

D-066 a D-070: un solo proyecto Supabase como producción, sin staging (D-066); reutilizar el proyecto
Vercel existente (D-067); `create-organization.ts` inserta la membresía de Owner con el cliente admin,
único bootstrap legítimo sin sesión de staff previa (D-068); CI cubre typecheck/lint/test/build y base
de datos, no `test:e2e` (D-069); respaldo lógico manual mientras el proyecto sea plan Free, con
restauración probada solo en local y nunca en el remoto sin autorización explícita cada vez (D-070).

---

## Fase 9 — Auditoría final independiente ✅

Informe completo, con la evidencia de cada hallazgo: [`AUDIT_REPORT.md`](AUDIT_REPORT.md).

### Funcionalidades implementadas

La Fase 9 no añade producto: audita el que existe. Lo entregado es evidencia y dos correcciones.

- **`docs/AUDIT_REPORT.md`**: informe con los 4 entregables de auditoría (seguridad, integridad,
  funcional y calidad), los hallazgos clasificados por severidad con su recomendación, y **lo que se
  intentó romper y no cedió** — porque sin eso, «no encontré nada» no se distingue de «no busqué».
- **Auditoría por ejecución, no por lectura**: 15 consultas al catálogo escritas desde cero (sin
  reutilizar `catalog.test.ts`), **47 intentos adversarios** con sesiones reales y clave pública
  (nunca `service_role`, D-043), y `npm run verify:remote` contra el proyecto real.
- **Corrección A-01** (`tests/unit/server-actions-guard.test.ts`): el recorrido pasa a ser recursivo.
  Antes analizaba 22 de las 28 Server Actions; las 6 de `tickets/assign`, `tickets/bulk` y
  `tickets/seller` quedaban fuera de la red.
- **Corrección A-02** (migración `0016`): una organización ya no puede quedarse sin Owner activo.
- **`tests/db/audit-phase9.test.ts`**: 12 pruebas nuevas (`F9-01`, `F9-02`) que cubren los dos
  hallazgos y el aislamiento de cobranza en **ambas** direcciones.

### Pruebas ejecutadas y resultados

| Suite | Antes | Ahora |
|---|---|---|
| Unitarias (`npm run test`) | 162 | **163 ✅** |
| Base de datos (`npm run test:db`) | 254 | **266 ✅** |
| End-to-end (`npm run test:e2e`) | 142 | **142 ✅** (reejecutadas tras `0016`) |
| `npm run verify` | ✅ | ✅ (0 errores de lint; los 2 avisos conocidos de TanStack) |
| `npm run verify:remote` (proyecto **real**, solo lectura) | 13/13 | **13/13 ✅** |
| Sonda adversaria | — | **47 intentos · 45 bloqueados · 2 falsos positivos verificados** |

**Errores encontrados durante la fase, ninguno oculto:**

1. **A-01 — 6 de las 28 Server Actions estaban fuera de la prueba estructural.** No hubo
   vulnerabilidad: las 6 tienen su `authorizeAction`. Faltaba la red que impide olvidarla mañana.
   Comprobado inyectando temporalmente una acción sin guarda: antes pasaba inadvertida, ahora falla.
2. **A-02 — Una organización podía quedarse sin Owner, irrecuperablemente.** Reproducido con la
   sesión real del Owner: 1 fila afectada, 0 Owners activos después, y ni el ex-Owner ni un Admin
   pueden repararlo. Corregido con `0016`.
3. **Dos falsos positivos de mi propia sonda**, investigados y descartados: las 39 asignaciones y los
   36 pagos que «veía de más» un vendedor eran todos **suyos**. De ahí salió A-03.
4. **`F9-02` rompió `F6-04` al primer intento**: anular el pago de prueba no bastaba, porque un pago
   anulado sigue apareciendo en `report_payments_by_day`. Corregido borrándolo de verdad, en una sola
   transacción. Verificado ejecutando `test:db` dos veces sin resembrar: 266 ✅ las dos veces.
5. **El seed falla si se lanza justo tras `db:reset`** (`AuthRetryableFetchError` 502): GoTrue tarda
   más que Postgres en arrancar. Registrado como I-028.

Cronología completa en [`TEST_RESULTS.md`](TEST_RESULTS.md).

### Migraciones que existen

Las 15 anteriores **más**:

| Archivo | Contenido |
|---|---|
| `0016_organization_keeps_owner.sql` | Constraint trigger **diferido** sobre `memberships`: rechaza al COMMIT todo cambio de `role` o `is_active` que deje la organización sin Owner activo. Diferido a propósito, para que transferir la propiedad en **una** transacción siga siendo posible (I-025, D-071) |

✅ **Las 16 migraciones están aplicadas en local y en el proyecto real.** `0016` se aplicó el
2026-08-05 con autorización explícita del usuario, tras respaldo lógico previo, y se verificó allí en
dos niveles: catálogo (9/9, incluida la comprobación de que `anon` y `public` no pueden ejecutar la
función nueva) y **comportamiento** — degradar al Owner en producción es rechazado, comprobado dentro
de una transacción revertida que no dejó ningún cambio.

### Variables de entorno requeridas

Las mismas de las fases anteriores. Ninguna nueva.

### Problemas reales que permanecen

| ID | Problema | Impacto |
|---|---|---|
| I-024 | Plan Free: sin backups automáticos ni PITR | **Alto antes de operar con datos reales.** Sin cambios desde la Fase 8 |
| I-021 | Cuentas de demostración en producción con contraseña compartida | Medio. Decisión del negocio (`OPERATIONS.md` §5) |
| I-022 | Sin staging real | Bajo mientras las variables de Supabase solo estén en scope Production |
| I-004 | `CLAUDE.md` y `CLAUDE.md.txt` coexisten | Bajo. Pendiente de que el usuario autorice borrar el `.txt` |
| I-014 | `notFound()` responde 200 en segmentos con `loading.tsx` | Ninguno funcional: no filtra datos |
| A-04 | 25 tipos exportados sin consumidor | Ninguno. Aceptado: es una convención uniforme, se borran al compilar |

### Qué debe revisar el siguiente agente antes de comenzar

Ver «LO PRIMERO, SI RETOMAS ESTE PROYECTO» al inicio de este documento. El plan de 10 fases está
terminado; lo que queda son decisiones del usuario, no trabajo pendiente de ingeniería.

### Decisiones

D-071: el «al menos un Owner» se garantiza con un constraint trigger **diferido**, no endureciendo la
política ni comprobándolo en la Server Action. Diferido porque transferir la propiedad obliga a pasar
por un estado intermedio sin Owner, y un trigger inmediato lo haría imposible para siempre.

---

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

## Mantenimiento post-9 — Equipos, avisos y comisiones ✅

**2026-08-12.** Encargo completo del dueño del producto (`Equipo.txt`), ejecutado en sus doce fases.
No es una fase del plan: es mantenimiento autorizado, sin etiqueta `fase-N` (§34.2).

### 1. Funcionalidades implementadas

| Bloque | Qué quedó |
|---|---|
| **Equipos** | Cualquier vendedor puede formar el suyo. Un integrante **es** una membresía con rol `seller` y `parent_seller_id`; no hay rol ni entidad nueva (BR-E01). Dos niveles hoy, más sin rehacer el modelo |
| **«Mi equipo»** | Siempre en el menú del vendedor, tenga equipo o no. Estado vacío que explica; alta por el **mismo** formulario y el **mismo** camino de invitación que el portal administrativo |
| **Panel y detalle del equipo** | Totales del equipo, tarjeta por integrante y sus ventas. Un id ajeno responde «no encontrada», no «denegado» |
| **Avisos** | Tabla `notifications` + campanita, **sin tiempo real**. Se avisa al agregar un integrante (al personal) y al venderse una boleta (al vendedor padre y al personal) |
| **Comisiones** | Tramos retroactivos 1–20/21–30/31–50/51+ sobre boletas **cobradas**, motor derivado, ledger que cuadra, y tarjeta «Tu ganancia» que separa lo ganado de la proyección |
| **Portal administrativo** | Quién tiene equipo, quién pertenece a uno y quién no; ganancia por vendedor; jerarquía enlazada en las dos direcciones |

### 2. Pruebas ejecutadas

Detalle completo, con los nueve errores encontrados y corregidos, en
[`TEST_RESULTS.md`](TEST_RESULTS.md) § «Equipos, avisos y comisiones».

| Comando | Resultado |
|---|---|
| `npm run test:db` | ✅ **429/429**, y **429/429 otra vez sobre la misma base** (independencia entre suites) |
| `npm run verify` | ✅ typecheck · lint 0 errores · 299/299 unitarias · build |
| `npx playwright test` | ✅ **242/242** tras `db:reset` + `seed:local` |

### 3. Migraciones que existen

| Migración | Qué hace |
|---|---|
| `0022_seller_teams.sql` | `parent_seller_id`, sus restricciones y su trigger; `current_team_seller_ids()`, `current_profile_leads_team()`; alta de integrantes por el vendedor; `team_sales_summary()` y `team_member_sales()`. **No toca `tickets_select`** (D-092) |
| `0023_notifications.sql` | `notifications`, `notify_profiles()`, y los dos triggers que avisan. El texto **no** se guarda aquí (BR-E13) |
| `0024_commissions.sql` | `commission_tiers`, `seller_commissions`, `commission_ledger`, `recalc_seller_commission()`, el trigger sobre `tickets` y `commission_summary()`. Incluye saldo de partida |

✅ **Las tres se promovieron al proyecto real el 2026-08-13**, con autorización explícita y respaldo
previo en `Rifas-backups/2026-08-13-pre-0022-0024/`. Verificadas por catálogo (`verify:remote` 13/13)
y por comportamiento sobre los datos reales. Detalle en `TEST_RESULTS.md`.

| Migración | Qué hace |
|---|---|
| `0033_ticket_import_abono.sql` | La **columna «Abono» del importador** (BR-N14, D-129). `create or replace` de `import_tickets_with_clients` **con la misma firma**: `p_rows` gana una clave opcional `abono` en pesos enteros, se valida contra el `ticket_price` real de la rifa y se registra llamando a **`create_payment`** —la misma función del formulario manual—, un pago por fila con una sola asignación. Devuelve `payments_created` y `payments_total`. Un archivo sin esa clave se comporta **exactamente** como antes |

✅ **`0033` se promovió al proyecto real el 2026-08-27**, con autorización explícita y respaldo previo
en `Rifas-backups/2026-08-27-pre-0033/` (13 tablas con datos, **0** referencias a `auth`, **0**
credenciales). `db push --dry-run` mostró solo `0033`; `db push --yes` la aplicó; `verify:remote`
**14/14**. **Se respetó el orden**: la migración primero y el frontend después, porque sin ella la
clave `abono` se habría ignorado en silencio y las boletas habrían entrado sin sus pagos.

**Comprobado que NO movió ni un peso**, leyendo la misma sonda antes y después: 121 boletas, 58
vendidas, 46 clientes, 3 pagos por $320.000, `paid_amount` 320.000, `sale_price` 6.960.000, comisión
60.000 y 608 filas de bitácora — **idénticos**. Lo único que cambió es la huella de la función
(`9727c72d` → `6c2c499c`, de 9.756 a 12.814 caracteres), que es exactamente lo que hace un
`create or replace`. Detalle en `TEST_RESULTS.md`.

| Migración | Qué hace |
|---|---|
| `0032_internal_function_grants.sql` | **Cierra I-078** (D-128): revoca el privilegio **por defecto** de `execute` para `authenticated` sobre las funciones de `public` —la causa— y revoca explícitamente las **34** funciones internas que lo tenían: los 23 disparadores, el motor de comisión y ayudantes como `write_audit_log` y `notify_profiles`. `service_role` conserva todo. **No toca ni un dato** |

✅ **`0032` se promovió al proyecto real el 2026-08-27**, con autorización explícita y respaldo previo
en `Rifas-backups/2026-08-27-pre-0032/`. `verify:remote` **14/14** con la comprobación nueva; las
funciones internas expuestas pasaron de **34 a 0** y las 26 RPC de la aplicación quedaron intactas.
Comprobado además **asumiendo el rol `authenticated`** con dos usuarios reales y en transacciones
revertidas. Detalle en `TEST_RESULTS.md`.
| `0031_team_commission.sql` | El **reparto del equipo** (D-127): `commission_model` y `fixed_commission_amount` en `memberships`; `team_tickets_paid` y `team_earned` en `seller_commissions`; `team_movement` y `from_seller_id` en `commission_ledger`; `commission_team_earned()`, `team_max_fixed_commission()`, `team_set_commission_model()`; el motor con su segundo bloque y su **cascada al vendedor padre**; `commission_summary()` con `pay_model`. Recalcula lo existente al final |

✅ **`0031` se promovió al proyecto real el 2026-08-27**, con autorización explícita y respaldo previo
en `Rifas-backups/2026-08-27-pre-0031/` (13 tablas con datos, **0** referencias a `auth`, **0**
credenciales). `db push --dry-run` mostró solo `0031`; `db push --yes` la aplicó; `verify:remote`
**13/13**.

**No movió un solo peso, y se comprobó comparando antes y después.** Cambia lo que se le debe a la
gente **de aquí en adelante** (BR-G20), pero en el momento de aplicarla el único equipo de producción
—Juan Hernandez bajo Armando Gordillo— **no tenía ni una boleta cobrada**, así que `team_earned` nació
en cero para todos. La única comisión viva, la de Jaydin Fernando, quedó **idéntica**: 1 boleta,
$60.000, ledger de 1 fila. Detalle en `TEST_RESULTS.md`.

### 4. Variables de entorno requeridas

Ninguna nueva.

### 5. Problemas reales que permanecen

| Problema | Impacto |
|---|---|
| Avisar al personal de **cada** venta puede ser mucho ruido en una rifa grande | El Dueño y el Administrador ya ven todas las ventas en su panel. Se implementó así porque el encargo lo pedía; quitarlo es una línea de `notify_ticket_sold` (D-093) |
| No existe comisión del vendedor padre sobre las ventas de su equipo | Regla comercial **sin definir** por el dueño. La arquitectura queda lista; no se implementó nada |
| Cambiar de **vendedor** una boleta vendida sigue siendo imposible | Es del esquema, no de esta funcionalidad (nota de BR-G07). Si el negocio lo necesita, exige rediseñar la relación cliente–vendedor. **Precisado el 2026-09-03 (D-168):** esta fila decía «reasignar una boleta vendida», y se leía como si tampoco se pudiera **corregir el cliente**. Eso sí se puede desde `0047`, dentro de la cartera del mismo vendedor y sin abonos ni coincidencias (BR-I13). **Y desde `0048` (D-169, BR-I14) también se puede LIBERAR** una boleta que nadie ha abonado: vuelve a `available`, con su mismo vendedor. Lo que sigue siendo imposible es cambiarle el **vendedor** a una boleta vendida |

### 6. Qué debe revisar el siguiente agente

1. **`tickets_select` no se amplió, y es deliberado** (D-092). Si alguien la abre, media docena de pantallas del vendedor cambian de significado en silencio. La prueba `E1-10` existe para avisarlo.
2. **El dinero no se acumula sumando eventos** (D-094): `recalc_seller_commission` recuenta. No escribas en el ledger a mano.
3. Las tres migraciones **ya están en producción** (2026-08-13). Cualquier corrección sobre ellas exige una migración nueva: son inmutables.

---

## Mantenimiento post-9 — Corregir a un integrante pendiente ✅

**2026-08-14.** Encargo del dueño del producto (`Equipo.txt`, segunda entrega). Mantenimiento
autorizado, sin etiqueta `fase-N` (§34.2). Decisión **D-097**, reglas **BR-E14..BR-E19**.

### 1. Funcionalidades implementadas

| Bloque | Qué quedó |
|---|---|
| **Estado de la cuenta** | `profiles.activated_at` distingue **«Invitación pendiente»** de **«Cuenta activa»**. Lo marca la aplicación al definir la contraseña o al entrar con contraseña; **abrir el correo no activa nada** (BR-E14). Nada que ver con `is_active`, que sigue significando «le quitaron el acceso» |
| **Etiqueta única** | `AccountStatusBadge` sustituye a `ActiveBadge` en todas las pantallas de personas —equipo, vendedores y usuarios—, para que dos pantallas no se contradigan. Textos en `constants.ts`, como las otras ocho |
| **Corregir datos** | El vendedor padre corrige nombre, alias y celular de los integrantes de **su** equipo, siempre. Por función (`team_update_member`), no por política: `authenticated` tiene UPDATE sobre todas las columnas de `profiles` |
| **Corregir el correo** | Solo mientras la invitación siga pendiente. Cambia en Auth, se reenvía la invitación —lo que **invalida la anterior**, garantía del propio Auth— y se anota en la bitácora. Si el envío falla, el correo vuelve al anterior (BR-E16) |
| **Eliminar el alta** | Solo si nunca se activó y no tiene boletas, clientes ni pagos. Borra la membresía y la cuenta de Auth; el perfil y cualquier invitación pendiente se van en cascada (BR-E17, BR-E18). A quien ya entró se le **desactiva**, y eso sigue siendo del personal |
| **En pantalla** | Aviso ámbar en el detalle del integrante pendiente, «Editar datos» y «Eliminar vendedor» según el estado, correo de solo lectura tras activar, y advertencia en el momento en que el correo deja de ser el de siempre |

### 2. Pruebas ejecutadas

Detalle, con los seis errores encontrados y corregidos y las dos sondas previas al diseño, en
[`TEST_RESULTS.md`](TEST_RESULTS.md) § «Corregir a un integrante pendiente».

| Comando | Resultado |
|---|---|
| `npm run test:db` | ✅ **457/457** (22 nuevas) sobre base recién sembrada. Repetirlo sin `db:reset` es intermitente por I-057, previo a este trabajo |
| `npm run verify` | ✅ typecheck · lint 0 errores · **309/309** unitarias (10 nuevas) · build |
| `npx playwright test` | ✅ **246/246** (3 nuevas) tras `db:reset` + `seed:local` |

### 3. Migraciones que existen

| Migración | Qué hace |
|---|---|
| `0026_team_member_lifecycle.sql` | `profiles.activated_at` con su backfill e índice parcial; `mark_profile_activated()`; `handle_new_auth_user` estampa la activación cuando la cuenta nace con contraseña; `team_member_guard()` (interna) y las tres funciones del vendedor padre: `team_update_member`, `team_confirm_email_change` y `team_delete_member` |

✅ **Promovida al proyecto real el 2026-08-14**, con autorización explícita y respaldo previo en
`Rifas-backups/2026-08-14-pre-0026/`. Verificada por catálogo (`verify:remote` 13/13) y por una sonda
de solo lectura sobre los datos reales: columna, backfill, privilegios de las cuatro funciones e
índice. Detalle en `TEST_RESULTS.md`.

### 4. Variables de entorno requeridas

Ninguna nueva.

### 5. Problemas reales que permanecen

| Problema | Impacto |
|---|---|
| **I-057** — `test:db` falla de forma intermitente al repetirlo sobre la misma base | Preexistente y reproducido sin la suite nueva: dos suites mueven el precio de la rifa compartida y `randomNumbers()` acaba chocando. La primera pasada tras `db:reset && seed:local` siempre fue verde |
| **I-058** — el CSV de vendedores conserva «Activo» | Cosmético. Incluir «Invitación pendiente» exige devolver `activated_at` desde las funciones de reporte |
| Quien abre el enlace y **no** define contraseña sigue contando como pendiente | Es lo que pidió el encargo, y significa que su vendedor padre podría corregirle el correo mientras esa persona tiene una sesión abierta. Ventana estrecha y sin pérdida de datos; la carrera con la activación sí está cerrada (BD E2-15) |
| El portal administrativo **no** gana «eliminar» ni «cambiar correo» | Alcance deliberado: el encargo era el flujo del vendedor padre. El personal conserva exactamente lo que tenía (BR-E08) |

### 6. Qué debe revisar el siguiente agente

1. **`0026` ya está en producción** (2026-08-14). Es inmutable: cualquier corrección exige una migración nueva.
2. **«Activada» no se puede deducir de `auth.users`** (D-097). GoTrue escribe un hash aleatorio en `encrypted_password` con solo abrir el enlace de la invitación; la prueba `E2-02` existe para que nadie vuelva a intentarlo.
3. **Que no queden dos invitaciones válidas lo garantiza Auth**, al reinvitar a una cuenta sin confirmar (`sendInvitation`). La prueba `E2-10` recorre el camino entero: si una versión futura de GoTrue deja de rotar el token, falla ahí y no en producción.
4. Las tres funciones del equipo son **funciones y no políticas** a propósito: `authenticated` tiene UPDATE sobre todas las columnas de `profiles`. La prueba `E2-08` comprueba que esa puerta sigue cerrada.

---

## Mantenimiento post-9 — precio de la boleta a $120.000 (2026-08-15)

### 1. Funcionalidades implementadas

- **El precio de la boleta pasa de `$100.000` a `$120.000`** en toda la aplicación (D-098, BR-P01).
  No fue una subida de precio sino la corrección de un dato que nunca fue correcto, y esa distinción
  decide el tratamiento: se arrastra también el `sale_price` de las boletas ya vendidas de la rifa
  afectada, cosa que una subida real **no** haría (BR-P04).
- **Los movimientos de dinero quedan intactos** (BR-P07). La migración no contiene ni un `UPDATE`
  sobre `payments` ni sobre `payment_allocations`. Una boleta con `$100.000` abonados sobre un precio
  corregido de `$120.000` queda **Abonada con `$20.000` pendientes**, nunca Pagada.
- **Sin capa de precio nueva.** La fuente sigue siendo `raffles.ticket_price`; la base la copia a
  `tickets.sale_price` al vender y calcula saldos y estados en SQL. La aplicación conserva una sola
  constante, `DEFAULT_TICKET_PRICE`, que solo rellena el formulario de una rifa nueva.
- **Se documentó que no existen descuentos** (BR-P08): se buscaron expresamente y no hay ninguno, así
  que `sale_price` **es** el importe que debe el cliente y no hace falta un «precio efectivo» aparte.

### 2. Pruebas ejecutadas y resultados

**471** de base de datos ✅ (+14: la suite nueva `price-migration`) · **312** unitarias ✅ (+3) ·
**247** E2E ✅ (+1) · `typecheck`, `lint` y `build` ✅.

Primera pasada: **9 fallos de base de datos y 1 E2E**, todos por cifras de precio escritas a mano en
las pruebas, no por el producto. Detalle completo, causa por causa, en `TEST_RESULTS.md`.

### 3. Migraciones

| Migración | Qué hace |
|---|---|
| `0027_ticket_price_120000.sql` | Pone `DEFAULT 120000` en `raffles.ticket_price` y `organizations.default_ticket_price`; corrige a `120000` las rifas en operación que valían `100000` y el `sale_price` de sus boletas no anuladas que valían exactamente `100000`; informa por `NOTICE` de todo lo que deja fuera; se niega a correr si encuentra un pago por encima del precio corregido |

Las **26** anteriores siguen sin cambios (son inmutables).

### 4. Variables de entorno

Sin cambios.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| Ninguno abierto de este trabajo | `0027` se aplicó al proyecto real y el código se desplegó el mismo día (2026-08-15), con CI 2/2 y despliegue verificado por SHA. Queda solo la comprobación visual con sesión real, que un agente no puede hacer |
| `organizations.default_ticket_price` no la lee ningún código | Configuración inerte. `DATA_MODEL` afirmaba que el formulario tomaba de ahí su valor y era falso: se corrigió la documentación, no el comportamiento |
| Sin migración inversa | Deliberado: bajar el precio después de que existan cobros a `$120.000` rompería invariantes o dejaría boletas «Pagadas» que no lo están. La vuelta atrás es restaurar (`RUNBOOK.md` §5.4) |
| **I-059** — limpiar pagos por PostgREST falla en silencio | Encontrado aquí y **corregido en la suite nueva**. `commissions.test.ts` y `commission-modes.test.ts` conservan el patrón y acumulan pagos y boletas en la rifa del seed en cada pasada: es lo que degrada `test:db` al repetirlo. No se tocaron, por alcance |
| **I-060** — `ticket-search` elige la rifa con un `limit 1` sin orden | Puede insertar en una rifa y buscar en otra cuando la base acumula boletas. No es un defecto de `search_tickets`. No se corrigió, por alcance |

### 6. Qué debe revisar el siguiente agente

1. **No escribas cifras de precio en el código ni en las pruebas.** Léelas de `raffles.ticket_price`
   (o de `sale_price`). Once pruebas correctas fallaron por hacerlo, y ese es el coste de repetirlo.
2. **Cambiar el precio de una rifa mueve comisiones** (BR-G15, D-096): a quien cobra «la mitad» le
   sube la tarifa con ajuste retroactivo, y una boleta que deja de estar Pagada deja de contar. Lo
   recalculan los triggers; no se escribe en el ledger a mano.
3. **La prueba de la migración lee el bloque `do $$` del propio `.sql`** y lo ejecuta en una
   transacción que revierte. Si la conviertes en una copia del SQL dejará de probar la migración; si
   le quitas el `rollback`, pisará las rifas a `$100.000` de otras suites.
4. **La columna «Abono» del importador sigue sin empezarse**, por indicación expresa del encargo.

---

## Mantenimiento post-9 — el vendedor puede rebajar el precio (2026-08-17)

Encargo `PriceChangeSeller.txt`. Decisión **D-099**; reglas **BR-P09..BR-P12** y **BR-G17..BR-G19**.
**Desplegado en producción el 2026-08-17** con autorización expresa (`0028` + commit `01df211`).

### 1. Funcionalidades implementadas

- Al vender una boleta, el vendedor puede **rebajar el precio** por debajo del de la rifa. La casilla
  llega precargada con el precio oficial: quien no quiera rebajar nada no toca nada.
- El cliente debe **lo rebajado**. Saldo, estado de pago y tope de sobrepago ya se calculaban contra
  `sale_price`, así que no hizo falta cambiarlos: una boleta vendida en `$100.000` queda **Pagada**
  con `$100.000`.
- La rebaja **la asume entera la ganancia del vendedor**. Lo que le queda a la empresa —`precio
  oficial − tarifa`— no cambia nunca.
- **Límite inferior**: no se puede rebajar más de lo que la comisión puede absorber. Se valida en la
  pantalla, en la Server Action y en la base de datos, con la fila bloqueada.
- El detalle de la boleta explica un precio distinto al de la rifa; una venta normal **no** menciona
  la rebaja.
- La venta múltiple ofrece la casilla solo si todas las boletas comparten precio y límite.

### 2. Pruebas ejecutadas y resultados

**490** de base de datos ✅ (+19: la suite nueva `sale-discount`) · **316** unitarias ✅ (+4) ·
**4** E2E nuevas (`precio-rebajado`) ✅ · `typecheck`, `lint` y `build` ✅.

Errores encontrados y corregidos durante el trabajo:

| # | Error | Corrección |
|---|---|---|
| 1 | `create or replace view` sobre `v_ticket_balances` habría fallado: las columnas nuevas iban en medio y faltaban dos del final | Se retiró el cambio de vista entero: ningún consumidor lo necesitaba y el detalle lee de `tickets` |
| 2 | El `afterAll` de la suite nueva no borraba el cliente que crea la prueba del importador, y la membresía quedaba sin poder borrarse | Se borra por **vendedor**, no por una lista de clientes fijada de antemano |
| 3 | El pago del CASO F lo intentaba un vendedor ajeno al cliente y fallaba en silencio: la boleta nunca quedaba pagada y la aserción medía cero | Lo registra el Dueño, y ahora se comprueba el error del pago |
| 4 | Las cuentas de la suite no se podían borrar: son actores de `audit_logs` (FK, BR-D02) | El alta es idempotente y se borra la **membresía**, no la cuenta. La auditoría no se toca |
| 5 | Vocabulario inconsistente entre capas: la base de datos decía «descuento» y la interfaz «rebaja» | Unificado en **rebaja**, y añadido al glosario del Anexo A |
| 6 | **El botón de confirmar del modal de venta múltiple quedaba fuera de la pantalla**: el campo nuevo lo empujó por encima del alto de la ventana y `DialogContent` no tiene techo ni scroll. Afectaba a la persona, no solo a la prueba | `max-h-[calc(100dvh-2rem)] overflow-y-auto` en los dos modales de asignación. El componente compartido sigue sin techo: **cualquier otro diálogo al que se le añada un campo puede repetirlo** |

### 3. Migraciones

| Migración | Qué hace |
|---|---|
| `0028_ticket_sale_discount.sql` | Añade `tickets.base_price` (nullable) y el `CHECK sale_price <= base_price`; añade el valor `discount` al enum `commission_movement`; crea `format_cop`, `commission_floor_rate` y `ticket_sale_price_limits`; recrea `assign_ticket_row` y `bulk_assign_tickets` con `p_sale_price` opcional; hace que `recalc_seller_commission` reste las rebajas con suelo en cero; amplía `ticket_bulk_eligibility` con los dos límites |

Las **27** anteriores siguen sin cambios (son inmutables).

**Comprobado en producción antes y después de aplicarla, que es lo que importaba:** la comisión viva
(1 boleta, `$60.000`, `$60.000`), el ledger (1 fila `sale +60.000`), los 3 pagos y el reparto de
boletas (1 Pagada · 2 Abonadas · 55 Sin pagar) quedaron **idénticos**. `base_price` nació con **0**
filas no nulas.

**No hay backfill ni recálculo**, y es deliberado: al instalarla no existe ninguna rebaja, así que
nadie cobra un peso distinto. Además `alter type ... add value` deja el valor nuevo inutilizable
hasta que la transacción confirma, de modo que un bucle de recálculo aquí habría reventado.

### 4. Variables de entorno

Sin cambios.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| Ninguno abierto de este trabajo | `0028` se aplicó al proyecto real y el código se desplegó el mismo día (2026-08-17). Queda la comprobación visual con sesión real, que un agente no puede hacer |
| Sin migración inversa | Deliberado: deshacerlo con boletas ya vendidas rebajadas obligaría a decidir qué precio pasan a deber esos clientes. Cerrar solo la **entrada** de rebajas nuevas sí es trivial (dejar de enviar `p_sale_price`) |
| **La ganancia de una venta pasada sigue siendo recalculable** (sección 19 del encargo) | Reportado, **no corregido**: no hay snapshot de la tarifa y BR-G15 establece a propósito que cambiar el precio de la rifa cambia lo ya devengado. Es decisión del dueño (D-094, D-096). Lo único congelado por este trabajo es la rebaja |
| **I-059** e **I-060** | Siguen abiertos: fuera del alcance de este encargo |

### 6. Qué debe revisar el siguiente agente

1. **La rebaja es `base_price − sale_price`, nunca `raffles.ticket_price − sale_price`.** El precio de
   la rifa cambia, y ya cambió una vez (`0027`).
2. **El tope de rebaja es la tarifa mínima garantizada**, no la vigente: la tarifa por tramos baja
   sola al anularse un pago (BR-G06).
3. **La línea de rebaja del ledger se calcula por resto.** Es lo que mantiene `sum(ledger) = earned`
   por construcción; no la conviertas en «diferencia de rebajas».
4. **No escribas cifras de precio** en el código ni en las pruebas (sigue vigente de D-098).
5. **La columna «Abono» del importador sigue sin empezarse**, por indicación expresa del encargo
   anterior.

---

## Mantenimiento post-9 — el alto de los diálogos, resuelto en el componente (2026-08-17)

Continuación pedida por el dueño tras ver el defecto que destapó D-099.

### 1. Funcionalidades implementadas

No hay funcionalidad nueva: se cierra una clase entera de defecto. `DialogContent` acota su alto a
`calc(100dvh - 2rem)` y desplaza su contenido, así que **ningún diálogo puede volver a dejar sus
botones fuera de la pantalla**.

Se retiran los tres parches locales que existían para lo mismo —`BulkAssignDialog`,
`AssignTicketDialog` y `TicketImportDialog`, este último con un límite distinto (`max-h-[90dvh]`)
desde antes—. Un solo límite para un solo problema.

Un diálogo puede seguir imponiendo el suyo: `cn` usa `tailwind-merge` y la clase de quien llama gana.

### 2. Pruebas ejecutadas y resultados

Suite nueva **`tests/e2e/dialogos-alcanzables.spec.ts`**: cuatro diálogos (venta de una boleta, venta
múltiple, alta de vendedor e importación) × **dos tamaños de ventana** — 1280×720 y **390×620**, corta
a propósito porque el defecto depende del alto—. Ocho pruebas.

No comprueba que el diálogo sea bajo, sino que **su última acción se alcanza**: `scrollIntoViewIfNeeded()`
y luego `toBeInViewport()`. En el diseño roto no había a dónde desplazar, y ahí está la diferencia.

**Se comprobó que la prueba falla sin el arreglo**, que es lo único que demuestra que protege algo:
al retirar la clase del componente, 2 de las 8 se cayeron; restaurada, 8/8. Una prueba de regresión
que pasa en los dos casos no vigila nada.

`verify` en verde (316 unitarias) · E2E completas.

### 3. Migraciones

No aplica.

### 4. Variables de entorno

Sin cambios.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| El botón de cerrar (la X) se desplaza con el contenido | En un diálogo muy alto deja de verse al bajar. No atrapa a nadie: `Esc`, el botón «Cancelar» —que esta aplicación pone siempre (Anexo C)— y pulsar fuera siguen cerrando |

### 6. Qué debe revisar el siguiente agente

1. **No vuelvas a poner `max-h` + `overflow-y-auto` en un diálogo concreto.** Ya lo trae el
   componente; repetirlo esconde el comportamiento compartido y multiplica los límites.
2. Si un diálogo nuevo necesita otro alto, pásale solo su `max-h-*`.

---

## Mantenimiento post-9 — buscar boletas por el cliente, y llegar a su ficha (2026-08-21)

Encargo del dueño: reducir pasos en «Boletas» y conectar Boleta ↔ Cliente.
Decisiones **D-100** y **D-101**; regla **BR-N13**. **Desplegado en producción el 2026-08-21** con autorización expresa (`0029` + commit `e1b2fe1`).

### 1. Funcionalidades implementadas

- **Un solo buscador en «Boletas», que ahora también encuentra por el cliente.** De 1 a 4 dígitos
  siguen siendo los números de la boleta (BR-N11, sin un solo cambio); cualquier otro texto busca el
  cliente que la tiene. No hay pestañas, ni un segundo campo, ni un selector «buscar por…».
- El resultado **sigue siendo una lista de boletas**: dos números, cliente, estado, pago y precio, y
  tocar una abre **esa** boleta. Un cliente con varias boletas devuelve todas, no una ficha suya.
- **Relevancia del nombre**: exacto → empieza → una de sus palabras empieza → el resto. Las boletas
  de una misma persona salen juntas y por número.
- Funciona en los **dos portales**, con los permisos de cada uno y sin ninguna regla nueva.
- **El cliente del detalle de una boleta es una fila pulsable entera** (rótulo, nombre, teléfono y
  flecha `›`) que lleva a la ficha de cliente **que ya existía**. Una boleta sin vender pinta el
  mismo hueco sin enlace ni flecha.
- Volver desde la ficha regresa a la boleta, y otra vez a la lista **con su búsqueda y sus filtros**.
  No hizo falta código: `BackButton` (D-089) ya usaba el historial real.

### 2. Pruebas ejecutadas y resultados

**512** de base de datos ✅ (+22: `ticket-search-client` nueva, 21, y una reescrita en
`ticket-search`) · **320** unitarias ✅ (+4) · **15** E2E nuevas (`boleta-cliente`) ✅ · suite E2E completa **274/274** ✅ ·
`typecheck`, `lint` y `build` ✅. La suite de base de datos aguanta **dos pasadas seguidas** sobre la
misma base.

Errores encontrados y corregidos durante el trabajo:

| # | Error | Corrección |
|---|---|---|
| 1 | La prueba «más de cuatro cifras no devuelve nada» empezó a fallar: `12345` sí encuentra al cliente cuyo **teléfono** contiene esas cifras, porque `clients.search_text` incluye el teléfono | Es comportamiento correcto y deseado (mismo criterio que el buscador de «Clientes», BR-C08). Se corrigió **la prueba y el texto de la pantalla**, no la consulta: la pista del campo ahora dice «Con más cifras buscamos el teléfono del cliente» |
| 2 | Tres pruebas del código interno afirmaban «devuelve cero filas», algo que dejó de describir la regla al aceptarse texto | Reescritas para afirmar lo que de verdad importa y no depende de qué datos haya: **escribir el código de una boleta NO lleva a esa boleta** |
| 3 | La nueva regla se numeró primero como BR-N12, que ya estaba tomada por la importación CSV/JSON | Renumerada a **BR-N13** en las 15 referencias de código, pruebas y migración |

### 3. Migraciones

| Migración | Qué hace |
|---|---|
| `0029_ticket_search_by_client.sql` | `create or replace` de `search_tickets`: la rama de números queda **idéntica** a `0018` y se añade una segunda rama que cruza `tickets` con `clients` por `search_text` y ordena por relevancia del nombre. No crea ni borra ningún objeto, no cambia la firma ni las columnas devueltas, y por tanto **conserva los privilegios** y no obliga a regenerar tipos |

Las **28** anteriores siguen sin cambios (son inmutables).

**No se creó ningún índice**, y se comprobó con `explain (analyze)` antes de decidirlo, sobre una base
inflada a **5.006 clientes y 20.033 boletas** dentro de una transacción revertida:

| Búsqueda | Plan | Tiempo |
|---|---|---|
| Nombre que encuentra 444 boletas de 111 clientes | `Nested Loop` → `clients` → **`Index Scan using tickets_client_idx`** | **1,4 ms** |
| Término que encuentra las 20.000 boletas (peor caso) | El mismo, más el recuento exacto de `count(*) over ()` | 181–229 ms |

La tabla grande se alcanza **siempre por índice**. `clients` se recorre entero a 5.000 filas porque el
planificador lo considera más barato que su índice de trigramas —es la tabla pequeña—; el índice de
`0017` sigue ahí para cuando deje de serlo. El peor caso es el coste del total exacto de la
paginación, idéntico al que ya tenía la búsqueda por número.

### 4. Variables de entorno

Sin cambios.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| Ninguno abierto de este trabajo | `0029` se aplicó al proyecto real y el código se desplegó el mismo día (2026-08-21), con el despliegue verificado por SHA. Queda la comprobación visual con sesión real, que un agente no puede hacer |
| Un término de 2 caracteres no usa el índice de trigramas de `clients` | Limitación conocida y heredada de `0017`/`0018`: con dos caracteres no se puede extraer un trigrama completo. Afecta a la tabla pequeña, y el mínimo de la pantalla son 2 |
| El teléfono con separadores no es simétrico desde «Boletas» | El término se compara tal cual contra `search_text`, que guarda el teléfono con y sin separadores; no se aplica la reducción a número nacional que sí hace «Clientes» (`searchNeedle`, I-039). Buscar por nombre —que es la regla— no se ve afectado |
| **I-059** e **I-060** | Siguen abiertos: fuera del alcance. La suite nueva es **inmune a I-060** porque afirma solo sobre los clientes que ella misma crea, no sobre una rifa concreta |

### 6. Qué debe revisar el siguiente agente

1. **La rama de números de `search_tickets` es intocable sin motivo.** Se dejó byte a byte como en
   `0018` justamente para que ampliar la búsqueda no pudiera cambiar un resultado antiguo; sus
   pruebas (`tests/db/ticket-search.test.ts`) son la red que lo demuestra.
2. **No añadas columnas al retorno de `search_tickets` a la ligera.** Cambiar las columnas obliga a
   `drop function` + `create` en vez de un `create or replace`, y con ello a rehacer privilegios y
   tipos generados. Por eso el teléfono del cliente se pide con un segundo alias en `getTicketDetail`
   y **no** viaja en `TicketListItem`.
3. **Los permisos se heredan, no se filtran.** `search_tickets` es `security invoker`; no le añadas
   filtros «de seguridad» por `seller_id`: los que tiene son de usabilidad, y la protección real son
   `tickets_select` y `clients_select`.
4. **Un mismo mensaje no se escribe dos veces.** Las pistas del buscador viven todas en
   `src/features/search/hints.ts`, y la ficha de cliente enlazable en `ClientLinkCard`.

### 7. Promoción a producción (2026-08-21)

Autorizada expresamente por el dueño del producto, con la instrucción de publicar sin esperar a que
terminara la última pasada completa de E2E. Queda dicho aquí porque es parte del registro.

| Paso | Resultado |
|---|---|
| Respaldo lógico previo | `Rifas-backups/2026-08-21-pre-0029/` — 13 tablas con datos, **0** referencias a `auth`, **0** credenciales |
| `db push --dry-run` | Una sola migración: **`0029_ticket_search_by_client.sql`** |
| `db push --yes` | Aplicada |
| `verify:remote` | **13/13** en verde |
| Sonda de comportamiento (solo lectura) | La función es `security invoker`; `authenticated` la ejecuta y **`anon` no**; buscar «Alvaro» devuelve su boleta `0363/4638`; buscar «0000» sigue devolviendo `0000/9999`; un código interno devuelve **0 filas** |
| Vercel | Primero `READY` sobre `df7f1a7` (`dpl_9vkz31LsUvV3SBvG6heJhAxpQzWT`). Ese SHA quedó huérfano al reescribir el historial (punto 2 de abajo), y la reconstrucción dejó el despliegue vigente: **`READY` sobre `16a1b74`** (`dpl_HvXmiCUr1XkEZqa1m5Qphg2WtyCr`), con el alias `gestion-rifas.vercel.app`. **Mismo contenido en los dos** |
| Producción | `/login` en HTTP 200 con sus seis cabeceras de seguridad; `/owner/tickets`, `/seller/tickets` y `/owner/clients` en 307 al login |

**La migración no escribe ni una fila.** Es un `create or replace` del cuerpo de `search_tickets`: no
crea ni borra objetos, no cambia la firma ni las columnas devueltas y por tanto conserva los
privilegios de `0018`. No hacía falta comprobar que no se moviera dinero, porque no hay ninguna
escritura que pudiera moverlo; aun así la sonda posterior confirmó que las dos ramas de búsqueda
responden y que `anon` sigue fuera.

**El orden importó y fue deliberado:** primero la base, después el código. Con `0029` aplicada y el
frontend viejo todavía en línea no cambia nada —el código anterior nunca enviaba texto a la
función—, mientras que al revés la búsqueda por nombre habría devuelto cero resultados sin ningún
error visible (I-061).

**Dos cosas que quedaron pendientes a propósito:**

1. **La pasada completa de E2E se interrumpió** para publicar de inmediato, y se repitió después:
   **274/274 en 13,7 min** sobre una base recién sembrada. Detalle del desvío y de su causa real en
   `TEST_RESULTS.md`.
2. **El asunto del commit de la funcionalidad salió como un `@` suelto**, resto de la sintaxis de
   aquí-documento de PowerShell. Al publicar no se reescribió el historial por un defecto cosmético,
   y menos con un despliegue en vuelo. **Se corrigió después, a petición del dueño**: los tres
   commits cambiaron de SHA (`df7f1a7`→`e1b2fe1`, `ebe797b`→`0ebc3e7`, `5267107`→`463b0ef`), y el
   árbol resultante es **idéntico byte a byte**, comprobado comparando el hash del árbol antes y
   después (`a93b181`). Un cuarto commit, `16a1b74`, actualizó las referencias que quedaron
   colgando. La rama de respaldo se creó para la maniobra y **se borró después**, a petición del
   dueño: los SHA viejos ya no son recuperables, y las menciones que quedan a `df7f1a7` son
   registro de lo que ocurrió, no enlaces vivos.

---

## Mantenimiento post-9 — auditoría de rendimiento y escalabilidad (2026-08-22)

Encargo del dueño: comprobar, **midiendo antes de tocar nada**, que la plataforma seguirá
sintiéndose rápida con cientos de miles de clientes, boletas y abonos; corregir lo que se pueda
corregir sin riesgo y documentar lo que no. Decisiones **D-102** (base de datos) y **D-103**
(aplicación). Problemas abiertos nuevos: **I-062** a **I-065**. **No desplegado**: `0030` está solo
en local.

### 1. Funcionalidades implementadas

No hay funcionalidad nueva **a propósito**: el encargo era de rendimiento y la regla que lo
encabezaba era «performance nunca por delante de la integridad de los datos». Lo que cambió:

- **Seis índices** (`0030`) para los órdenes por defecto que no tenían ninguno: listado de boletas,
  historial de pagos, listado de clientes, «boletas recientes», «ventas recientes» y «clientes
  recientes», más el recuento de comisión que corre en **cada** abono.
- **`v_client_balances`** calcula los saldos con `left join lateral`: el mismo resultado, pero
  agregando 25 clientes en vez de 100.000 para pintar una página.
- **`v_payment_history`** cruza el cliente con `left join`. Es primero una corrección —bajo RLS un
  `join` interno borra el pago entero, no solo el nombre (I-015)— y de paso abarata el conteo.
- **Ninguna pantalla pide dos veces lo mismo** dentro de la misma carga: `listOrgMembers` y la
  lectura de `v_seller_summary` están memoizadas **por petición** con `cache()` de React.
- **`/owner/payments` deja de cargar el panel administrativo entero** para pintar cuatro tarjetas.
- **«Seleccionar todas las que coinciden»** pide una columna en vez de mil filas completas.
- Se corrigió una **inconsistencia latente** del panel: sus diez cifras venían de dos fuentes
  distintas y ahora vienen de una sola (detalle en D-103).

Lo que **no** se tocó, y se comprobó que sigue igual: estados de boleta, precios, precio rebajado,
abonos, saldos, comisiones, ganancias, equipos, permisos, roles, autenticación, importación y
auditoría.

### 2. Pruebas ejecutadas y resultados

**518** de base de datos ✅ (+6: `read-performance` nueva) · **320** unitarias ✅ · suite E2E
completa ✅ · `typecheck`, `lint` y `build` ✅.

Además, y por primera vez en el proyecto, una **medición con volumen real**: 100.005 clientes,
300.033 boletas y 1.000.006 pagos en la base local. Procedimiento, instrumentos y las tablas
completas de antes/después están en `TEST_RESULTS.md`; el resumen es que las cinco pantallas más
usadas pasaron de **0,6–1,4 s** a **0,1–0,3 s** de tiempo de respuesta del servidor.

Errores encontrados durante el trabajo (los cuatro están detallados en `TEST_RESULTS.md`):

| # | Error | Corrección |
|---|---|---|
| 1 | Actualizar `paid_amount` en 200.000 boletas tardaba **más de 12 minutos** | No es un defecto de la aplicación: `payment_status` es una columna generada e indexada, así que ninguna actualización puede ser HOT y hay que reescribir catorce índices por fila, tres GIN. Anotado como **I-065** para futuras migraciones masivas |
| 2 | El primer índice del listado de boletas no sirvió: seguía siendo un barrido | `(organization_id, created_at desc)` no conserva el orden bajo una política que compara contra un conjunto. Se cambió a `(created_at desc)` |
| 3 | El primer índice de «ventas recientes» tampoco | Se cambió a índice **parcial** por `inventory_status` |
| 4 | Un índice de cobertura para el reporte de saldos no mejoró nada | Se descartó en vez de dejarlo «por si acaso» |

### 3. Migraciones

| Migración | Qué hace | Estado |
|---|---|---|
| `0030_read_performance.sql` | Seis índices de lectura; `v_client_balances` con `left join lateral`; `v_payment_history` con `left join` al cliente | ✅ **Aplicada al proyecto real el 2026-08-22** (§7) |

**Es la migración más segura de las últimas.** No escribe ni una fila, no cambia ninguna columna, no
toca privilegios y **desplegar el código sin ella no rompe nada**: las pantallas seguirían tardando
lo que tardaban. Todo lo contrario que `0029` (I-061) o `0027`.

Reversión: la propia migración la documenta al final. Volver atrás no cambia ningún dato ni ningún
permiso; solo devuelve los planes lentos.

### 4. Variables de entorno

Sin cambios.

### 5. Problemas reales que permanecen

| ID | Qué es | A qué volumen empieza a doler |
|---|---|---|
| **I-062** | La búsqueda por texto de clientes no puede usar su índice de trigramas mientras haya RLS (`like`/`ilike` no son *leakproof*). 97 ms con 100.000 fichas | ~1 s con 1.000.000 de clientes. **Necesita decisión del usuario**: las dos salidas tocan seguridad o comportamiento |
| **I-063** | `v_seller_summary` y `v_raffle_summary` agregan la tabla de boletas entera. 160–180 ms con 300.000 | ~500 ms por panel con 1.000.000 de boletas. La salida es una tabla de resumen mantenida por disparadores, como ya hace `seller_commissions` |
| **I-064** | El conteo exacto del historial de pagos recorre la tabla. 231 ms con 1.000.000 | Aceptado a propósito: la alternativa vuelve aproximado el número de páginas |
| **I-065** | Un `update` masivo sobre `tickets` es desproporcionadamente caro por los índices GIN | No afecta a la operación normal; es una precaución para migraciones futuras |

Sigue todo lo anterior: I-021, I-023, I-024 antes de operar con datos reales.

### 6. Qué debe revisar el siguiente agente

1. **`0030` ya está en producción** desde el 2026-08-22 (§7), igual que el código. No queda nada
   pendiente de promover.
2. **No «mejores» los índices de orden añadiéndoles `organization_id` delante.** Es lo primero que
   parece correcto y es justo lo que no funciona; el porqué está en `DATA_MODEL.md` §5 y en D-102.
3. **`cache()` de React memoiza dentro de UNA petición.** No lo conviertas en `unstable_cache` ni le
   pongas `revalidate`: son cifras de dinero y estados de boleta.
4. **Si tocas `v_client_balances` o `v_payment_history`, vuelve a declarar `security_invoker`.**
   `create or replace view` no lo hereda, y perderlo las deja leyendo sin RLS.
   `tests/db/read-performance.test.ts` lo vigila.
5. Antes de dar por buena cualquier optimización futura, **cárgale volumen**: con las treinta
   boletas del seed, las cuatro consultas que motivaron esta migración parecían instantáneas.

### 7. Promoción a producción (2026-08-22)

Autorizada expresamente por el dueño el mismo día. Migración **y** código, en esa orden.

| Paso | Resultado |
|---|---|
| Respaldo previo | `Rifas-backups/2026-08-22-pre-0030/` — 13 tablas con datos, **0** referencias a `auth`, **0** contraseñas (comprobado con `grep`, `RUNBOOK` §5.1) |
| `db push --dry-run` | Mostró **solo** `0030_read_performance.sql` |
| `db push --yes` | Aplicada |
| `verify:remote` | ✅ **13/13**, incluida «Vistas sin security_invoker» |
| Sonda de catálogo (solo lectura) | Los **6 índices** existen con su definición exacta; las **2 vistas** conservan `security_invoker=true`; `schema_migrations` registra `0030` |
| Sonda de equivalencia sobre datos **reales** | `v_client_balances` frente a la formulación anterior: **0 filas distintas** sobre los 46 clientes; `v_payment_history` devuelve **3 = 3** pagos |
| Plan en producción | El listado de boletas ya entra por `Index Scan using tickets_created_at_idx` |
| Código | `d15d386` empujado a `main`; Vercel `READY` (`dpl_8C6NRgGVxUVwe5n7VMsj6dESGjVB`) sobre ese SHA, alias `gestion-rifas.vercel.app` |
| Cabeceras y rutas | `/login` 200 con las seis cabeceras; `/owner/*` y `/seller/*` en 307 al login |
| Pasada con **sesión real** (solo lectura) | Las 9 pantallas del portal administrativo renderizan, **sin un solo error de consola ni respuesta 4xx/5xx**. Clientes: 25 filas, «Mostrando 1–25 de 45». Pagos: los 3 pagos con su cliente y sus boletas. Ficha de cliente: «1 · $120.000 · $0 · $120.000» |

**No se vio ninguna mejora de velocidad en producción, y es lo esperado.** La organización real tiene
hoy **46 clientes, 121 boletas y 3 pagos**: con ese tamaño PostgreSQL elige un barrido secuencial
porque *es* lo más rápido, y así se comprobó en el plan del historial de pagos. `0030` es preventiva:
sus índices empiezan a pagar cuando la tabla crece, que es exactamente cuando ya no se puede parar a
migrar con calma.

**Un error cometido durante esta verificación, y no se oculta.** La primera sonda con sesión real
pulsó «Ingresar» **antes de que React hidratara** —la trampa que el propio `TESTING.md` §5.3
documenta—, así que el formulario cayó a su envío nativo por `GET` y la **contraseña de las cuentas
de demostración viajó en la URL** (`/login?email=…&password=…`) hasta Vercel, donde puede haber
quedado en su registro de accesos. No es una credencial de un cliente real ni da acceso a datos de
terceros, pero es exactamente la superficie que **I-021** ya señalaba. Registrado como **I-066**, con
la recomendación de rotar esa contraseña. La sonda se rehízo esperando la hidratación y bloqueando
cualquier petición que llevara `password=` en la dirección; en la segunda pasada el bloqueo no llegó
a dispararse ni una vez.

---

## Mantenimiento post-9 — la navegación, medida desde el clic (2026-08-22)

Encargo del dueño, después de D-102 y D-103: «en uso real espero ~3 segundos al cambiar de menú, y
eso no es aceptable». Tenía razón, y el fallo era de método: las cifras anteriores medían el
**tiempo de respuesta del servidor**, no lo que espera una persona. Decisión **D-104**. Problema
nuevo: **I-067**. Problema resuelto de rebote: **I-014**. **Ya en producción** (`97e1984`).

### 1. Funcionalidades implementadas

Ninguna: es trabajo de rendimiento, y ninguna regla de negocio cambia. Lo que cambia:

- **Se retiran los catorce `loading.tsx`.** Un fallback de Suspense obliga a React a mantenerlo unos
  300 ms aunque los datos ya estén. El aviso de «se está abriendo» lo da ahora `useLinkStatus` en la
  entrada del menú pulsada, que no crea ningún fallback.
- **Los enlaces de fila de las tablas dejan de precargarse** (`RowLink`). El menú lateral sigue
  precargando: ocho destinos predecibles sí compensan.
- **`listOrgMembers` hace una consulta por pantalla en vez de dos.**
- Tres componentes de esqueleto quedaron huérfanos y se retiran (CLAUDE.md §29).

**Cambio visible que el dueño eligió expresamente:** durante la carga ya no se ve un esqueleto de
tabla, sino la pantalla anterior con la entrada del menú marcada como «abriendo».

### 2. Pruebas ejecutadas y resultados

**320** unitarias ✅ · **518** de base de datos ✅ · `typecheck`, `lint` y `build` ✅ · E2E
**269/274**, y las **5 afectadas 48/48 en aislado**.

De esas cinco, tres eran las inestables ya conocidas. **Dos eran consecuencia real del cambio**:
`security.spec.ts` leía el texto de `main` y, sin `loading.tsx`, la pantalla de «no encontrado» se
pinta con el layout raíz, que no tiene `<main>`. Se comprobó a mano que la aplicación responde
**404** y **500** sin filtrar ninguna firma de PostgreSQL, y el arnés pasa a leer el `body`, que
cubre las dos pantallas y comprueba **más**, no menos.

Errores cometidos durante la propia medición —cuatro, detallados en `TEST_RESULTS.md` §g—: el arnés
tomaba la petición equivocada cuando había precargas en vuelo; los selectores de contenido
coincidían con los enlaces del menú; la capa del recorrido guiado interceptaba los clics; y se
atribuyó el hueco de 250 ms a «render» antes de comprobar que el hilo principal estaba parado.

### 3. Migraciones

Ninguna. Este trabajo no toca la base de datos.

### 4. Variables de entorno

Sin cambios.

### 5. Problemas reales que permanecen

| ID | Qué es | Quién lo resuelve |
|---|---|---|
| **I-067** | El arranque en frío de la función en Vercel: 1.600–5.000 ms tras 45–90 s de inactividad. Es **lo que queda de los 3 segundos** | **El dueño**, activando Fluid Compute en el proyecto de Vercel. No es código y un agente no puede activarlo |
| I-066 | La contraseña de demostración viajó en una URL | El dueño, rotándola |
| I-062 / I-063 | Techos de escala de D-102 | Decisión del dueño |

### 6. Qué debe revisar el siguiente agente

1. **No añadas un `loading.tsx`** sin medir antes: cuesta ~300 ms de espera por el fallback.
2. **No pongas `<Link>` a pelo en una fila de tabla**: usa `RowLink`.
3. Una pantalla de «no encontrado» ahora responde **404** y se pinta **sin menú lateral**. Si
   escribes una prueba sobre ella, lee el `body`, no `main`.
4. **Mide desde el clic, no desde el servidor.** El procedimiento y el arnés están descritos en
   `TEST_RESULTS.md`; un TTFB bueno no significa una navegación buena.

### 7. Fluid Compute y medición final (2026-08-22)

El dueño activó **Fluid Compute** en el proyecto de Vercel al leer el diagnóstico de I-067, y se
redesplegó (`a854e8a`) porque **la opción solo se aplica a despliegues nuevos**.

| Escenario en producción | Antes de todo | Ahora |
|---|---:|---:|
| TTFB tras 45–90 s de pausa | 3.594–4.276 ms | **438–747 ms** (mediana 561) |
| Navegación completa tras 60 s de lectura | 2.900–5.900 ms | **847 ms** (mediana de 6; peor caso 1.357) |
| Navegación encadenada | ~840 ms | **~350 ms** |
| Reacción visual al clic | 33–43 ms | **12–26 ms** |
| Render tras recibir la respuesta | ~300 ms | **14 ms** |

**Ninguna de las seis navegaciones medidas superó los 2 s.** El síntoma que motivó el encargo
—«espero unos 3 segundos al cambiar de menú»— ha desaparecido.

**Dos trampas de medición que costaron tiempo y conviene no repetir:** medir en el minuto siguiente a
un despliegue (todo está frío y las cifras no valen) y medir con ráfagas de peticiones seguidas, que
fuerzan escalado horizontal y fabrican arranques en frío que el uso real no produce. El escenario
que sí informa es «pausa humana + una navegación», repetido varias veces.

**Fluid Compute pasa a ser requisito de despliegue**, no un consejo: `DEPLOYMENT.md` §3.1.b. Si
alguien lo desactiva, los tres segundos vuelven y ningún cambio de código los quitará.

---

## Mantenimiento post-9 — rediseño del detalle de boleta (2026-08-22)

Encargo del dueño: acercar la pantalla **Detalle de boleta** del portal del vendedor a un diseño de
referencia, **sin tocar la lógica**, con el teléfono como prioridad. Decisión **D-105**. Sin
migraciones. **Ya en producción** (`be4a8be`, 2026-08-22).

### 1. Funcionalidades implementadas

Ninguna nueva, y es a propósito: es un cambio de presentación. Lo que cambia:

- **La acción de cobrar sube al encabezado.** «Registrar abono» estaba *debajo* del historial de
  abonos, que es lo último que se lee. Mismo destino (`/seller/payments/new?clientId=…`) y misma
  condición que antes: boleta asignada, con cliente y con saldo pendiente.
- **Cuatro bloques en orden de uso**: identidad (los dos números, precio con su rebaja, fecha y
  cliente) · estado y cobro (estado, estado de pago, anillo de progreso, abonado y pendiente) ·
  abonos de esta boleta · detalles administrativos, al final y en voz baja.
- **El historial de abonos muestra ya «Registrado por» y «Nota»**, que venían en los datos y no se
  enseñaban. En el teléfono cada abono es una tarjeta apilada; desde `lg`, columnas alineadas.
- **Lo administrativo se junta en una sola tarjeta final** (creada, aprobada, asignada, anulada y
  código interno), en lugar de dos tarjetas con el mismo peso visual que el resto.
- **El color solo donde significa algo**: verde lo abonado, ámbar lo pendiente, y ninguno cuando la
  cifra es cero. Los estados siguen siendo los badges con texto de `constants.ts`.

**Lo que se dejó fuera del diseño de referencia a propósito:** «Notas rápidas» y el menú `···` de
cada abono (no existen; un botón que no hace nada es peor que ninguno) y la hora del abono
(`payment_date` es una fecha sin hora).

### 2. Pruebas ejecutadas y resultados

**320** unitarias ✅ · `typecheck`, `lint` y `build` ✅ · E2E **239/239 escritorio** y **35/35
móvil** · capturas a 320, 390, 768, 1024 y 1440 px sin desbordamiento horizontal · **0 errores de
consola**. Tres errores de maquetación encontrados y corregidos durante la propia verificación, y una
trampa de Turbopack que costó un ciclo de capturas: detalle en `TEST_RESULTS.md`.

### 3. Migraciones

Ninguna. La base de datos no se toca: `pending_amount` y el porcentaje se derivan de `sale_price` y
`paid_amount`, que la pantalla ya recibía.

### 4. Variables de entorno

Sin cambios.

### 5. Problemas reales que permanecen

Los de antes (I-066, I-062, I-063 y la columna «Abono» del importador). Este trabajo no abre ninguno
nuevo. Queda **pendiente de decisión** si el detalle de boleta del **portal administrativo** —que
sigue con la rejilla de cuatro columnas— debe recibir la misma disposición.

### 6. Qué debe revisar el siguiente agente

1. El corte de tres columnas es **`xl`, no `lg`**, y el porqué está medido: `ARCHITECTURE.md` §8.7.
2. `TicketPaymentsCard` la comparten los **dos** portales: al tocarla, mira también
   `/owner/tickets/[ticketId]`.
3. El botón dice «Registrar abono» y su `aria-label` es «Registrar un abono de \<cliente\>»; hay
   pruebas que lo buscan por ese nombre.
4. Antes de dibujar otro porcentaje, mira `ProgressRing` y la barra de `CollectionSummaryCard`: el
   porcentaje va **escrito**, nunca solo en el color.

### 7. Promoción a producción (2026-08-22)

Desplegada con autorización expresa del dueño, para verla en Vercel antes de decidir si el portal
administrativo recibe la misma disposición.

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`be4a8be`** (`dpl_vzGmPGBx3X6r8gwyYXgXCKXfVd6J`), *target* producción, alias `gestion-rifas.vercel.app`, región `iad1` |
| CI en GitHub Actions | **2/2** — `verify` (typecheck · lint · 320 unitarias · build) y migraciones desde cero + pruebas de base de datos |
| `/login` | **200**, con las seis cabeceras: CSP por nonce, HSTS `max-age=63072000; includeSubDomains; preload`, `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy` |
| Rutas protegidas | `/seller/tickets`, `/owner/dashboard` y `/seller/dashboard` → **307** sin sesión |
| Secretos en el navegador | **Ninguna** aparición de `SERVICE_ROLE` en `.next/static` |
| Base de datos | **Sin tocar.** Este cambio no lleva migraciones, así que el orden entre despliegue y base no importaba |

La comprobación visual con sesión real la hace el dueño: no se inician sesiones en producción con
las cuentas de demostración desde aquí, y menos con **I-066** abierto.

---

## Mantenimiento post-9 — la navegación del teléfono baja (2026-08-23)

Encargo del dueño: en móvil, que la aplicación se comporte como una **aplicación nativa** y no como
un escritorio encogido. Decisión **D-106**. Sin migraciones. **Sin desplegar.**

`Route changes: None` · `Business logic changes: None` · `New API calls: None` ·
`New dependencies: None`

### 1. Funcionalidades implementadas

Ninguna nueva, y es a propósito: es un cambio de navegación y presentación.

- **Barra inferior fija en móvil**, con cuatro opciones: **Panel · Boletas · Clientes · Pagos**.
  Sustituye al cajón lateral, que se eliminó. Escritorio conserva su barra lateral intacta, y las dos
  **nunca conviven** (`hidden md:flex` frente a `md:hidden`).
- **Lo que no cabe abajo se lee desde el menú de usuario**, y solo en móvil: **Reportes** en los dos
  portales, más **Rifas, Vendedores y Administradores** en el administrativo y **Mi equipo** en el
  del vendedor. Se extendió el desplegable que ya existía; no hay un segundo menú.
- **Una sola lista de rutas por portal.** Los `navItems` de siempre, con una marca `primary` en
  cuatro entradas: de ahí salen las tres barras.
- **El hueco lo reserva el armazón, una vez**, con `--bottom-nav-height` y `--bottom-nav-space` en
  `globals.css`. Ninguna pantalla añade margen inferior por su cuenta. La barra de selección múltiple
  se ancla a la misma variable y se posa **encima** de la de navegación.
- **Lo activo lo decide la ruta**, con `isNavItemActive` compartida por las dos barras: el detalle de
  una boleta y `/owner/tickets/bulk` siguen siendo «Boletas». En una pantalla que no está en la barra
  no se enciende ninguna opción.
- **El recorrido guiado** dejó de explicar un botón que ya no existe y ahora explica la barra.

### 2. Pruebas ejecutadas y resultados

**325** unitarias ✅ (5 nuevas, `nav-active.test.ts`) · `typecheck`, `lint` y `build` ✅ ·
E2E **44/44 móvil** (9 nuevas en `navegacion-movil.spec.ts`) y **242/242 escritorio** (3 nuevas en
`navegacion.spec.ts`) · **0 errores y 0 avisos de consola** medidos en las 14 rutas de los dos
portales. Comprobados por prueba: cuatro opciones y solo cuatro en los dos portales, la
ruta y la marca de activo de cada una, la barra visible dentro de una ficha de detalle, el final de la
página **por encima** del borde de la barra, y a **320, 375, 390 y 430 px** cero desbordamiento
horizontal con dianas ≥ 44 × 44 px y etiquetas sin cortar.

**Errores encontrados y corregidos durante la verificación** (detalle en `TEST_RESULTS.md`):

1. El indicador de `next dev` se dibuja por defecto **abajo a la izquierda, encima de «Panel»**, y se
   comía el toque. Movido a `top-left` en `next.config.ts`. Solo afecta a desarrollo.
2. Cuatro pruebas de móvil buscaban el botón del cajón lateral, que ya no existe. Reescritas para la
   navegación nueva; ninguna comprobación se perdió.
3. **Ni el fallo de la primera pasada de escritorio ni los 7 anteriores eran del cambio**: los 7
   fueron datos acumulados por correr la suite de móvil antes contra la **misma** base, y el último,
   un `goto` agotando su plazo en una ruta que este trabajo no toca. Confirmado corriendo en aislado.
   Antes de una pasada E2E, `npm run db:reset && npm run seed:local`.

### 3. Migraciones

Ninguna. Este trabajo no toca la base de datos.

### 4. Variables de entorno

Sin cambios.

### 5. Problemas reales que permanecen

Los de antes (I-066, I-062, I-063 y la columna «Abono» del importador). Este trabajo no abre ninguno,
y **no deja nada pendiente de decidir**: el dueño confirmó el 2026-08-23 que «Mi equipo» se queda en
el menú de usuario y no baja a la barra.

`src/components/ui/sheet.tsx` quedó **sin uso** al eliminar el cajón. Se conserva a propósito: es una
primitiva de shadcn/ui, no código del proyecto, y borrarla es una limpieza fuera de alcance.

### 6. Qué debe revisar el siguiente agente

1. `ARCHITECTURE.md` **§8.8** antes de tocar cualquier menú: hay **una sola lista de rutas** por
   portal y basta con marcar `primary`.
2. **No pongas márgenes inferiores pantalla por pantalla.** El hueco sale de `--bottom-nav-space` y lo
   reserva `AppShell`. Si añades otra barra fija abajo, ánclala a esa variable.
3. Si escribes una prueba de móvil, **no copies** el patrón viejo
   `getByRole('button', { name: /menu/i })`: ese botón ya no existe.
4. Las descripciones de la Fase 3 —`IMPLEMENTATION_PLAN.md` §89 y este documento, línea 74— siguen
   diciendo «drawer móvil». Son **fotografías históricas** de aquella fase y se conservan tal cual;
   lo vigente es esta entrada y `ARCHITECTURE.md` §8.8.

### 7. Promoción a producción (2026-08-23)

Desplegada con autorización expresa del dueño. **Sin migraciones**, así que el orden entre despliegue
y base de datos no importaba.

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`79e107b`** (`dpl_JDjCmJxuV69GTAUpwyBMaVwpCUcX`), *target* producción, alias `gestion-rifas.vercel.app`, región `iad1`. Build de 23 s con caché caliente |
| CI en GitHub Actions | **2/2** — `verify` (typecheck · lint · 325 unitarias · build) y migraciones desde cero + pruebas de base de datos |
| `/login` | **200**, con las seis cabeceras: CSP por nonce, HSTS `max-age=63072000; includeSubDomains; preload`, `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy` |
| Rutas protegidas | `/seller/tickets`, `/owner/dashboard` y `/seller/dashboard` → **307** sin sesión |
| Secretos en el navegador | **0 apariciones** de `SERVICE_ROLE`, `service_role` o `sb_secret` en los 15 fragmentos de JavaScript servidos (981 KB) |
| **El código nuevo está de verdad servido** | La CSS de producción trae `--bottom-nav-height: 3.5rem`, `--bottom-nav-space` con su `env(safe-area-inset-bottom, 0px)`, la anulación a `0px` desde `md`, y las tres clases que **solo** existen en el código nuevo: `height:var(--bottom-nav-height)`, `padding-bottom:env(safe-area-inset-bottom,0px)` y `bottom:var(--bottom-nav-space)`. Tailwind solo emite las clases que encuentra en el código, así que su presencia demuestra que `BottomNav.tsx` entró en el build |
| Base de datos | **Sin tocar** |

**Por qué no se comprobó con sesión real desde aquí:** **I-066** sigue abierto —la contraseña de las
cuentas de demostración pudo quedar registrada— y `HANDOFF` §1.a ya fija que esa comprobación la hace
el dueño. La barra inferior se verificó con sesión real **en local**, con capturas a 320, 390, 430 y
1280 px.

**Latencia comprobada tras desplegar, y un falso positivo que conviene no repetir.** Se midió el
tiempo de respuesta con pausas de 45–90 s para confirmar que **Fluid Compute** seguía haciendo su
trabajo (I-067, requisito de `DEPLOYMENT.md` §3.1.b). Las primeras medidas dieron picos de **3,4 s**
y se interpretaron como arranque en frío. **Era falso.** Desglosando la petición en sus fases sobre
diez ciclos:

| Fase | Resultado |
|---|---|
| Tiempo del **servidor** (`time_starttransfer − time_appconnect`) | **132–265 ms en los 10 ciclos**, incluidos los dos que en total tardaron 3,4 s |
| Establecimiento de **conexión** en los dos ciclos lentos | ~3,1 s, clavado — el reintento del SYN de TCP, cuyo plazo inicial en Windows es ~3 s |

**Fluid Compute está bien y el despliegue está bien.** El error fue leer `time_starttransfer` como si
fuera tiempo de servidor: incluye DNS, TCP y TLS. Lo que tumbó la hipótesis fue el control que la
propia D-104 propone —`/denied`, servido por CDN, **también** sufría el pico, y una función en frío no
puede ralentizar un archivo estático—.

**Regla para la próxima medición en producción:** desglosar siempre
`time_namelookup` / `time_connect` / `time_appconnect` / `time_starttransfer`, y comparar contra
`/denied`. El número agregado no distingue un arranque en frío de un mal camino de red.

### 8. Fluid Compute declarado en el repositorio (2026-08-23)

A raíz de la verificación anterior se vio que un **requisito duro de despliegue** —Fluid Compute,
`DEPLOYMENT.md` §3.1.b— vivía **solo** como interruptor del panel de Vercel: no aparecía en ninguna
revisión de código y apagarlo no dejaba rastro. Se declara en `vercel.json`, con autorización del
dueño.

```json
{ "$schema": "https://openapi.vercel.sh/vercel.json", "fluid": true }
```

**Solo `fluid`.** `vercel.json` anula únicamente lo que declara; el formato admite `headers`, pero
las cabeceras de seguridad siguen en `next.config.ts` y la CSP con nonce en `src/proxy.ts`, porque
tenerlas en dos sitios sería peor que en uno.

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`ded4181`** (`dpl_DLMzuufXZyqJig9535s7jhzgA2XF`) — la clave fue aceptada |
| CI | **2/2** |
| Cabeceras tras crear el archivo | **6 de 6** |
| Rutas protegidas | 307 |
| Tiempo de **servidor** en 6 ciclos con pausa de 60 s | **149–254 ms** |

**Lo que debe revisar el siguiente agente:** `vercel.json` es ahora la fuente de Fluid Compute. No le
añadas `headers`, `redirects` ni `rewrites` sin leer antes `DEPLOYMENT.md` §3.1.b: duplicarían lo que
ya hacen `next.config.ts` y `src/proxy.ts`.

---

## Mantenimiento post-9 — «Boletas» en el teléfono deja de ser una tabla (2026-08-23)

Encargo del dueño: en el móvil, la lista de boletas **perdía datos importantes** para caber. Decisión
**D-107**. Sin migraciones. **Desplegado a producción el 2026-08-23** (§7).

`Route changes: None` · `Business logic changes: None` · `New API calls: None` ·
`Query changes: None` · `New dependencies: None`

### 1. Funcionalidades implementadas

Ninguna nueva, y es a propósito: es un cambio de presentación. Lo que cambió es **cuánto se ve**.

- **La lista de boletas del teléfono son tarjetas.** Una por boleta, de **95–115 px**, con los
  **seis** datos: los dos números (`1234 / 5678`), la leyenda «Diario · Semanal», el cliente, el
  precio y las dos insignias de estado. Antes la tabla ocultaba bajo `md` justo **Cliente, Pago y
  Precio**, que es lo que un vendedor mira para saber a quién le cobra y cuánto le falta.
- **Escritorio no cambió.** Misma tabla, mismas columnas, mismo orden. Las dos presentaciones se
  renderizan y el navegador oculta una con `md:hidden` / `hidden md:block`; no lo decide JavaScript,
  así que no parpadea al cargar.
- **Una sola fuente de datos.** `listTickets()` → `TicketListItem[]` → las dos. Ninguna consulta
  nueva, ningún efecto, ninguna petición por tarjeta: **no hay N+1**.
- **Los filtros del móvil caben en un botón.** El buscador sigue siempre visible; los desplegables se
  guardan detrás de **«Filtros (n)»**, que dice cuántos hay puestos, y se abren en una hoja inferior
  (`ui/sheet.tsx`, la primitiva que D-106 dejó sin uso). «Limpiar filtros» cierra la hoja.
- **La selección múltiple es la de siempre**, con el mismo contexto y los mismos módulos:
  `row-activation.ts` y `useLongPress`. Toda la tarjeta abre el detalle; en modo selección marca, y
  entonces la flecha desaparece. La casilla de «toda esta página» se conserva en una barra propia
  sobre la lista.
- **Alcance:** las cuatro pantallas que listan boletas —los dos listados, «Ver seleccionadas» y las
  boletas de la ficha de un cliente—. `TicketsTable` no se llama ya desde ninguna pantalla.

### 2. Pruebas ejecutadas y resultados

**325/325** unitarias ✅ (ninguna nueva: no hay lógica nueva que probar) · `typecheck` y `lint` ✅ ·
E2E **49/49 móvil** (5 nuevas en `boletas-movil.spec.ts`) y **242/242 escritorio**, con
`db:reset` + `seed:local` antes de la pasada.

Comprobado además en el navegador, a **320 y 375 px**: alto de tarjeta **95–115 px**,
`scrollWidth == clientWidth` (cero desbordamiento horizontal), nada dentro de una tarjeta pasa de
**291 px** con viewport de 320, un nombre de **56 caracteres** se recorta sin estirar la tarjeta, la
paginación termina **por encima** de la barra inferior, y cargar 25 boletas produce **una** navegación
y **ninguna** petición por tarjeta. **0 errores de consola.**

**Errores encontrados y corregidos durante la verificación** (detalle en `TEST_RESULTS.md`):

1. **La casilla de «toda esta página» se había perdido.** En la tabla la pone el encabezado, y en el
   teléfono aparecía al entrar en modo selección; la lista de tarjetas no la tenía. Con ella se
   perdía también la oferta «Seleccionar las N boletas del filtro», que solo se ofrece cuando la
   página está completa. Añadida a `TicketCardList` con el mismo `togglePage`.
2. **El paso «tus boletas» del recorrido guiado habría desaparecido en silencio.** `usableSteps`
   descarta lo que mida 0 × 0 px, y con dos presentaciones una siempre está oculta. La marca
   `data-tour="data-table"` se puso en el **envoltorio**, que siempre mide lo que se ve.
3. **«Limpiar filtros» dejaba la hoja abierta** encima de la lista que se acababa de destapar. Ahora
   cierra.
4. Tres pruebas de móvil buscaban `columnheader` o `getByRole('row')`, que en el teléfono ya no
   existen. Reescritas por `list` / `listitem`; ninguna comprobación se perdió.

### 3. Migraciones

Ninguna. Este trabajo no toca la base de datos.

### 4. Variables de entorno

Sin cambios.

### 5. Problemas reales que permanecen

Los de antes (I-066, I-062, I-063 y la columna «Abono» del importador). Este trabajo no abre ninguno.

Queda **a criterio del dueño** si la ficha de un cliente debería dejar de repetir su propio nombre en
cada tarjeta. Hoy lo repite porque la tabla de escritorio también lo hace, y quitarlo solo en el
teléfono habría dado dos listas distintas de lo mismo.

### 6. Qué debe revisar el siguiente agente

1. `ARCHITECTURE.md` **§8.9** antes de tocar la lista de boletas: hay **una** consulta y **dos**
   presentaciones, y `TicketsTable` ya no se llama desde ninguna pantalla.
2. **Las dos presentaciones están en el DOM a la vez.** `display:none` las saca del árbol de
   accesibilidad, así que `getByRole` solo ve la del viewport actual; `getByText`, `getByLabel` y
   `getByPlaceholder` **no filtran por visibilidad**. En una prueba nueva, ancla por rol o acota con
   `getByRole('list', { name: 'Boletas' })`.
3. Si mueves `data-tour="data-table"` desde el envoltorio hacia dentro, el paso «tus boletas» del
   recorrido desaparecerá **sin error** en una de las dos pantallas.
4. Antes de creer un fallo E2E del tipo «strict mode violation» sobre un número de boleta repetido:
   `npm run db:reset && npm run seed:local`. Es I-055, no el cambio.

### 7. Promoción a producción (2026-08-23)

Desplegada con autorización expresa del dueño. **Sin migraciones**, así que no había orden que
respetar entre base de datos y código.

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`d3ee139`** (`dpl_CrTdZBMtj5NbXxgDQ47YyBkw8xWc`), alias `gestion-rifas.vercel.app` |
| CI de GitHub | **2/2** — `verify` y `migraciones desde cero + test:db` |
| `/login` | **200**, con las **6** cabeceras de seguridad |
| Rutas protegidas sin sesión | `/seller/tickets`, `/owner/tickets`, `/owner/dashboard`, `/seller/dashboard` → **307** |
| Clave de servicio en el navegador | **0** apariciones en los 15 fragmentos de JavaScript servidos ni en el HTML |
| **El código nuevo está servido de verdad** | La CSS de producción trae **`85dvh`** y **`ring-inset`**, que solo generan la hoja de filtros y la tarjeta. `bottom-nav-height` (D-106) sigue ahí: nada se perdió |
| Tiempo de **servidor** (3 ciclos, desglose `time_starttransfer − time_appconnect`) | **158–185 ms** — en línea con los 149–254 ms del despliegue anterior. Fluid Compute sigue cumpliendo |

Un ciclo mostró **1.282 ms de conexión** con el servidor en 185 ms. Es el patrón ya documentado en
`HANDOFF` §9: el control `/denied`, servido por CDN, tiene el mismo perfil de conexión, y una función
en frío no puede ralentizar un archivo estático. **No es del despliegue.**

**Lo que debe revisar el dueño a mano:** entrar como vendedor desde un teléfono real y confirmar que
la lista se ve como debe. Es lo único que no puede comprobar un agente: las rutas están protegidas y
verificarlas exige una contraseña, que un agente no debe manejar.

---

## Mantenimiento post-9 — la cabecera de «Boletas» deja de ser cuatro bloques sueltos (2026-08-24)

Encargo del dueño: rediseñar **solo** la sección intermedia de «Mis boletas» en el teléfono —título,
«Crear boletas», descripción, buscador, «Filtros» y el botón de selección— sin tocar la cabecera de
la aplicación, la lista de boletas ni la barra inferior. Decisión **D-108**. Sin migraciones.
**Sin desplegar.**

`Route changes: None` · `Business logic changes: None` · `New API calls: None` ·
`Query changes: None` · `New dependencies: None`

### 1. Funcionalidades implementadas

Ninguna nueva: es un cambio de presentación. Lo que cambió es **cuánto ocupa** y **qué tan claro es**.

- **El título y «Crear boletas» comparten fila.** `PageHeader` gana la variante **opcional**
  `inlineActions`, una rejilla en la que título y acción ocupan la fila 1 y la descripción, entera,
  la fila 2. Sin la bandera, el árbol de siempre: las otras 27 pantallas no cambian.
- **El recuadro de filtros es de escritorio.** Bajo `md` no hay caja: el buscador recupera los 32 px
  de `padding` y se alinea con las tarjetas de la lista.
- **El buscador mide 44 px en el teléfono** (`touchSize` en `SearchInput`) y vuelve a 36 px en
  escritorio. El hueco reservado para su pista se conserva: sin él, escribir empujaría la lista.
- **«Filtros» y «Seleccionar varias» son una sola fila de 44 px.** Antes eran dos botones de 32 px en
  bloques distintos, a 24 px uno del otro. Los dos crecen con `grow`, no a mitades: a 320 px una
  mitad son 140 px y el segundo botón necesita 160.
- **El botón dice «Seleccionar varias»**, no «Seleccionar»: lo que enciende es un modo para marcar
  **varias** boletas y actuar sobre todas a la vez. Icono `ListChecks` en vez de una casilla suelta.
- **La barra de selección vacía sale del flujo** (`sr-only`) en vez de cobrar dos huecos de 24 px.
  No se desmonta: dentro está la región `aria-live` del recuento.
- **Resultado:** a 390 px la primera boleta pasa de **y = 448 a y = 322**. Son 126 px, una tarjeta
  entera más de lista.
- **Alcance real:** la fila de botones y la barra de selección afectan a **los dos** listados de
  boletas; `inlineActions` y `touchSize`, solo a «Mis boletas». El encabezado del portal
  administrativo conserva sus dos acciones debajo del título: a 320 px no caben al lado.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npx tsc --noEmit` | ✅ |
| `npx eslint src tests` | ✅ 0 errores, 2 avisos preexistentes de TanStack |
| `npx vitest run` | ✅ **325/325** |
| `npm run build` | ✅ |
| `npm run test:db` | ✅ **518/518** |
| `npx playwright test --project=movil` | ✅ **49/49** |
| `npx playwright test --project=escritorio` | ✅ **242/242** |

Errores encontrados y corregidos: **tres**, todos detallados en `TEST_RESULTS.md` — la descripción
desalineada en las pantallas con flecha de volver, un aviso de `key` de React por el nodo pasado
desde el servidor, y los 24 px muertos de la barra de selección vacía. Medidas del navegador
(320/390/430 px, peor caso de ancho, escritorio sin mover) en el mismo archivo.

### 3. Migraciones

**Ninguna.** Este cambio no toca la base de datos.

### 4. Variables de entorno

**Ninguna nueva.**

### 5. Problemas que permanecen

Los de siempre (I-066, I-062, I-063, columna «Abono» del importador). **De este cambio, ninguno.**

### 6. Lo que debe revisar el siguiente agente

1. **`inlineActions` es opcional y debe seguir siéndolo.** No lo actives en una pantalla con dos
   acciones: a 320 px el título dispone de 288 px y un botón con icono se lleva 132.
2. **El botón de modo selección ya no está en `TicketSelectionToolbar`.** Vive en
   `TicketSelectionModeButton` y lo coloca la página, dentro del hueco `secondaryAction` de
   `TicketFilters`. Si añades una tercera pantalla que liste boletas, tendrás que pasarlo también.
3. **La barra de selección vacía está en `sr-only`, no desmontada.** No la conviertas en
   `{cond ? … : null}`: se perdería la región `aria-live` que anuncia el recuento.
4. **Un localizador de `'Seleccionar'` exacto ya no encuentra nada.** El botón dice «Seleccionar
   varias».
5. **Antes de creer un fallo E2E** del tipo «strict mode violation» sobre un número de boleta
   repetido: `npm run db:reset && npm run seed:local`. Es I-055, no el cambio.

### 7. Promoción a producción (2026-08-24)

Desplegada con autorización expresa del dueño. **Sin migraciones**, así que no había orden que
respetar entre base de datos y código.

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`4381f2b`** (`dpl_2N8vtyRaxqLvzk4dPDVJKRLAb2SH`), alias `gestion-rifas.vercel.app` |
| CI de GitHub | **2/2** — `verify` y `migraciones desde cero + test:db` |
| `/login` | **200**, con las **6** cabeceras de seguridad |
| Rutas protegidas sin sesión | `/seller/tickets`, `/owner/tickets`, `/owner/dashboard`, `/seller/dashboard` → **307** |
| Clave de servicio en el navegador | **0** apariciones en el HTML ni en los **16** recursos que sirve `/login` |
| **El código nuevo está servido de verdad** | La CSS de producción trae `grid-template-columns:minmax(0,1fr) auto`, que **solo** genera la variante `inlineActions` de `PageHeader`, y las cinco clases `md:` nuevas (`md:space-y-3`, `md:h-9`, `md:rounded-lg`, `md:border`, `md:p-4`), una vez cada una. El bundle es idéntico al del build local salvo los hashes de las fuentes |
| Tiempo de **servidor** (3 ciclos, `time_starttransfer − time_appconnect`) | **151, 161 y 259 ms** — en línea con los 158–185 ms del despliegue anterior. Fluid Compute sigue cumpliendo |

**Lo que debe revisar el dueño a mano:** entrar como vendedor desde un teléfono real y confirmar que
la cabecera se ve como debe. Es lo único que no puede comprobar un agente: las rutas están protegidas
y verificarlas exige una contraseña, que un agente no debe manejar.

---

## Mantenimiento post-9 — la misma cabecera en el portal administrativo (2026-08-24)

Encargo del dueño, inmediatamente después de desplegar D-108: aplicar el mismo rediseño a la cabecera
de `/owner/tickets`. Decisión **D-109**. Sin migraciones. **Sin desplegar.**

`Route changes: None` · `Business logic changes: None` · `New API calls: None` ·
`Query changes: None` · `New dependencies: None`

### 1. Funcionalidades implementadas

Ninguna nueva: presentación. La mitad del rediseño ya estaba en esa pantalla desde D-108, porque el
buscador, el recuadro que desaparece bajo `md` y la fila «Filtros» + «Seleccionar varias» los pone
`TicketFilters`, que las dos pantallas comparten. Lo que faltaba era el encabezado.

- **Las dos acciones bajan juntas a una fila propia de 44 px** que va de lado a lado, con los botones
  repartiéndose el ancho. Es el mismo tratamiento que la fila de «Filtros» justo debajo, así que la
  pantalla conserva el ritmo de D-108 sin que nada quede flotando bajo un párrafo.
- **No suben a la fila del título**, y no por gusto: a 320 px el título mide 79 px y las dos acciones
  272, que con su hueco suman **363 px sobre los 288 disponibles**. A 390 px quedan 267 para 272.
- **La disposición la eligió el dueño** entre tres opciones que se le plantearon con sus
  consecuencias. Se descartaron subir solo «Nueva boleta» —el secundario acabaría siendo el botón más
  ancho de la pantalla— y esconder «Crear en lote» tras un menú «···», que habría enterrado la acción
  con la que se cargan las boletas de una rifa entera.
- **Escritorio no cambia:** los dos botones vuelven a 36 px y a su ancho de contenido, a la derecha
  del título.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npx tsc --noEmit` | ✅ |
| `npx eslint src tests` | ✅ 0 errores, 2 avisos preexistentes de TanStack |
| `npx vitest run` | ✅ **325/325** |
| `npx playwright test --project=movil` | ✅ **49/49** |
| `npx playwright test --project=escritorio` | ✅ **242/242** |
| `npm run build` | ✅ |

Medidas del navegador a 320, 390 y 1.280 px, y **un error de diagnóstico que hubo que corregir**
—dos comentarios del código llegaron a explicar con una causa falsa lo que en realidad era caché del
servidor de desarrollo— en `TEST_RESULTS.md`.

### 3. Migraciones

**Ninguna.**

### 4. Variables de entorno

**Ninguna nueva.**

### 5. Problemas que permanecen

Los de siempre (I-066, I-062, I-063, columna «Abono» del importador). **De este cambio, ninguno.**

### 6. Lo que debe revisar el siguiente agente

1. **`PageHeader` no impone tamaño a sus acciones, y no debe empezar a hacerlo.** La pantalla que
   quiera la fila táctil se lo pide a sus botones (`h-11 grow md:h-9 md:grow-0`). Lo comparten 27
   pantallas.
2. **Las dos pantallas de boletas tienen encabezados distintos a propósito** (`ARCHITECTURE` §8.11):
   una acción cabe junto al título, dos no.
3. **Al medir en el navegador después de cambiar clases, navega limpio (`?v=n`).** Un
   `location.reload()` puede servirte un árbol anterior con el CSS nuevo y hacerte culpar a la
   cascada, que es exactamente lo que pasó aquí.

### 7. Promoción a producción (2026-08-24)

Desplegada con autorización expresa del dueño, el mismo día que D-108. **Sin migraciones.**

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`f9d5b20`** (`dpl_5jH2fZ1PhLmCX9Gr2wzX65HbcHUT`), alias `gestion-rifas.vercel.app` |
| CI de GitHub | **2/2** — `verify` y `migraciones desde cero + test:db` |
| `/login` | **200**, con las **6** cabeceras de seguridad |
| Rutas protegidas sin sesión | `/seller/tickets`, `/owner/tickets`, `/owner/dashboard`, `/seller/dashboard` → **307** |
| Clave de servicio en el navegador | **0** apariciones en el HTML ni en los **16** recursos que sirve `/login` |
| **El código nuevo está servido de verdad** | La CSS de producción trae **`md:grow-0`**, que en toda la aplicación solo lo genera la fila de acciones de esta pantalla. Y **conserva las cuatro huellas de D-108** (`grid-template-columns:minmax(0,1fr) auto`, `md:h-9`, `md:space-y-3`, `md:rounded-lg`): no se perdió nada del despliegue anterior |
| Tiempo de **servidor** (3 ciclos, `time_starttransfer − time_appconnect`) | **185, 207 y 208 ms** — en línea con los 151–259 ms de D-108. Fluid Compute sigue cumpliendo |

**Lo que debe revisar el dueño a mano:** entrar como dueño desde un teléfono real y confirmar que la
fila de «Crear en lote» y «Nueva boleta» se ve como debe.

---

## Mantenimiento post-9 — el hueco de la barra de selección múltiple (2026-08-24)

Reporte del dueño sobre las dos pantallas de boletas: al marcar una boleta aparecía un bloque en
blanco bajo «Ver seleccionadas» / «Limpiar selección», y abajo la barra de acciones dejaba una
rendija sobre el menú del teléfono y tapaba la paginación. Decisión **D-110**. Sin migraciones.
**Sin desplegar.**

`Route changes: None` · `Business logic changes: None` · `New API calls: None` ·
`Query changes: None` · `New dependencies: None`

### 1. Funcionalidades implementadas

Ninguna nueva: corrección de presentación. Los tres síntomas eran el mismo error —la barra es un
elemento `fixed` escrito en medio del contenido—, así que se arreglan juntos.

- **El hueco de la barra se pide, no se dibuja.** La barra se marca `data-selection-bar`,
  `globals.css` traduce esa marca a `--selection-bar-space` bajo `md` y `AppShell` la suma al
  `padding-bottom` del contenido, junto al de la barra inferior (D-106). Antes lo reservaba un
  `<div className="h-20">` **escrito donde está el componente**, es decir encima de la lista: dejaba
  80 px en blanco arriba y no reservaba nada abajo, que es donde hacía falta.
- **La barra va envuelta en `display: contents`.** El `space-y-6` de la pantalla daba
  `margin-bottom: 24px` a sus hijos, y en un elemento fijo colocado por `bottom` ese margen **cuenta
  para colocarlo**: la barra flotaba 24 px sobre la navegación y por esa rendija se veía la lista.
- **Escritorio no cambia:** la variable vale 0 px, la barra no se dibuja y las separaciones siguen
  siendo las de siempre.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npx tsc --noEmit` | ✅ |
| `npx eslint .` | ✅ 0 errores, 2 avisos preexistentes de TanStack |
| `npx vitest run` | ✅ **325/325** |
| `npm run test:db` | ✅ **518/518** |
| `npx playwright test --project=movil` | ✅ **50/50** (1 nueva de regresión) |
| `npx playwright test --project=escritorio` (4 archivos de selección y boletas) | ✅ **61/61** |
| `npm run build` | ✅ |

Medidas del navegador a 375, 1.280 y 1.440 px, y la **verificación al revés** de la prueba nueva
—falla midiendo 113 px con el espaciador de vuelta— en `TEST_RESULTS.md`.

### 3. Migraciones

**Ninguna.**

### 4. Variables de entorno

**Ninguna nueva.**

### 5. Problemas que permanecen

Los de siempre (I-066, I-062, I-063, columna «Abono» del importador). **De este cambio, ninguno.**

### 6. Lo que debe revisar el siguiente agente

1. **Una barra fija no reserva su hueco con un div vacío.** Se ancla a `--selection-bar-space`, igual
   que la navegación se ancla a `--bottom-nav-space` (`ARCHITECTURE` §8.8). Un elemento en flujo se
   queda donde está escrito, y el hueco casi siempre hace falta al final.
2. **Un elemento `fixed` dentro de un `space-y-*` se desplaza** por el margen que hereda. Si añades
   otra barra, envuélvela igual.
3. **La suite E2E de escritorio se corrió parcial** (61 de 242) porque bajo `md` este cambio no
   existe. Antes de promover, deja que CI corra las dos completas.

### 7. Promoción a producción (2026-08-24)

Desplegada con autorización expresa del dueño, el mismo día. **Sin migraciones.**

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`ef6bcb2`** (`dpl_KkU3vKAFr169yzRhfA5VBrPpxB7A`), alias `gestion-rifas.vercel.app` |
| CI de GitHub | **2/2** — `verify` y `migraciones desde cero + test:db` |
| `/login` | **200**, con las **6** cabeceras de seguridad |
| Rutas protegidas sin sesión | `/seller/tickets`, `/owner/tickets`, `/owner/dashboard`, `/seller/dashboard` → **307** |
| Clave de servicio en el navegador | **0** apariciones en el HTML ni en los **27** recursos que sirve `/login` |
| **El código nuevo está servido de verdad** | La CSS de producción trae la regla entera `body:has([data-selection-bar]){--selection-bar-space:var(--selection-bar-height)}`, el `padding-bottom:calc(1rem + var(--bottom-nav-space) + var(--selection-bar-space))` de `AppShell` y el **único** `display:contents` de la aplicación |
| Tiempo de **servidor** (3 ciclos, `time_starttransfer − time_appconnect`) | **150, 169 y 202 ms** — en línea con los 185–208 ms de D-109. Fluid Compute sigue cumpliendo |

**Lo que debe revisar el dueño a mano:** entrar como vendedor desde un teléfono real, marcar una
boleta y confirmar dos cosas: que la lista empieza justo debajo del recuento y que, al final de la
lista, se puede tocar «Siguiente» sin que la barra lo tape.

---

## Mantenimiento post-9 — la paginación en el teléfono (2026-08-24)

Encargo del dueño: la paginación funcionaba, pero en el móvil se sentía rígida y con mala jerarquía.
Decisión **D-111**. Sin migraciones. **Sin desplegar.**

`Route changes: None` · `Business logic changes: None` · `New API calls: None` ·
`Query changes: None` · `New dependencies: None`

### 1. Funcionalidades implementadas

Ninguna nueva: presentación. **No se tocó nada del paginado** —ni `page`, ni `pageSize`, ni el cálculo
del rango, ni los filtros, ni la búsqueda, ni el orden, ni los parámetros de la URL, ni volver desde
el detalle de una boleta—. El componente sigue siendo uno solo para los ocho listados.

- **El recuento dice qué cuenta:** «1–25 de 118 **boletas**», con el término del glosario que
  corresponda, en singular o plural. Los nombres viven en `LIST_ITEM_LABELS` (`src/lib/constants.ts`)
  y el parámetro es **obligatorio**: un genérico habría escondido que el reporte de recaudo pagina
  **días**, no pagos.
- **Los botones suben a 44 px** y se van a los dos márgenes de la fila, que es donde llega el pulgar.
  Siguen siendo `outline`: pasar de página no es una acción primaria.
- **El indicador dice «1 de 5»**, sin borde ni fondo, centrado entre los dos botones. La palabra
  «Página» se queda en `sr-only` bajo `md`, así que un lector de pantalla la sigue anunciando.
- **En los extremos los botones se deshabilitan, no desaparecen**, y conservan sus coordenadas
  exactas: nada se mueve bajo el dedo.
- **Escritorio prácticamente no cambia**: los botones siguen midiendo 32 px con 10 px de aire, y la
  fila los mismos 314 px a la derecha del recuento. Cambian dos textos: el recuento (que ahora dice
  qué cuenta) y la tilde de «Página», que faltaba.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npx tsc --noEmit` | ✅ |
| `npx eslint .` | ✅ 0 errores, 2 avisos preexistentes de TanStack |
| `npx vitest run` | ✅ **325/325** |
| `npx playwright test --project=movil` | ✅ **51/51** (1 nueva) |
| `npx playwright test --project=escritorio` | ✅ **242/242** |
| `npm run build` | ✅ |

Medidas a 320, 375, 700 y 1.280 px, el recuento de las cinco listas y la verificación al revés de la
prueba nueva, en `TEST_RESULTS.md`.

### 3. Migraciones

**Ninguna.**

### 4. Variables de entorno

**Ninguna nueva.**

### 5. Problemas que permanecen

Los de siempre (I-066, I-062, I-063, columna «Abono» del importador). **De este cambio, ninguno.**
Queda **fuera a propósito** el paginador de la vista previa del importador (`ImportPreview`): es
estado local sobre filas ya leídas de un archivo, sin URL ni servidor, y unificarlo obligaría a
reescribir uno de los dos.

### 6. Lo que debe revisar el siguiente agente

1. **`items` es obligatorio en `DataTablePagination`.** Una lista nueva tiene que decir qué muestra, y
   el nombre sale de `LIST_ITEM_LABELS`, no de un texto escrito en la pantalla.
2. **Comprueba qué pagina de verdad la lista** antes de elegir el nombre. El reporte de recaudo
   parecía paginar pagos y pagina días.
3. **El corte de esta pantalla es `md`, como el resto de la aplicación.** No lo devuelvas a `sm`: a
   700 px hay barra inferior y tarjetas, o sea, teléfono.

### 7. Promoción a producción (2026-08-24)

Desplegada con autorización expresa del dueño, el mismo día. **Sin migraciones.**

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`7d7cf18`** (`dpl_3fLMzy1uxwJYN9gfMrba7i6GQuUs`), alias `gestion-rifas.vercel.app` |
| CI de GitHub | **2/2** — `verify` y `migraciones desde cero + test:db` |
| `/login` | **200**, con las **6** cabeceras de seguridad |
| Rutas protegidas sin sesión | `/seller/tickets`, `/owner/tickets`, `/owner/dashboard`, `/seller/dashboard` → **307** |
| Clave de servicio en el navegador | **0** apariciones en el HTML ni en los **27** recursos que sirve `/login` |
| **El código nuevo está servido de verdad** | La CSS de producción trae, dentro de `@media (min-width:48rem)`, las cuatro clases que en toda la aplicación solo genera este componente: `.md\:not-sr-only` (la palabra «Página»), `.md\:has-[>svg]\:px-2.5` (el aire lateral que devuelve el botón de escritorio), `.md\:max-w-none` y `.md\:flex-none`. El archivo cambió de nombre respecto al despliegue anterior |
| Tiempo de **servidor** (3 ciclos, `time_starttransfer − time_appconnect`) | **149, 156 y 186 ms** — en línea con los 150–202 ms de D-110 |

**Lo que debe revisar el dueño a mano:** abrir «Mis boletas» en un teléfono real, bajar al final de
la lista y comprobar tres cosas: que el recuento dice «boletas», que los dos botones se tocan sin
apuntar, y que «Anterior» sigue ahí —apagado— en la primera página.

---

## Mantenimiento post-9 — el panel del vendedor, rediseñado (2026-08-25)

Encargo del dueño, con un diseño de referencia: el panel eran once bloques apilados y había que
convertirlo en una pantalla que se lea de un vistazo. Decisión **D-112**. Sin migraciones.
**Desplegado y verificado en producción** (§7).

`Route changes: None` · `Business logic changes: None` · `New dependencies: None` ·
`Migrations: None` · `New API calls: 2 lecturas nuevas, 3 retiradas`

### 1. Funcionalidades implementadas

El panel pasa de once bloques a **siete piezas**, y aparecen dos cosas que antes no existían: un
**selector de período** y un **gráfico de tendencia**.

- **Selector de período** (7 días, 30 días, este mes, mes pasado) arriba a la derecha. Vive en la URL
  (`?range=`), como los filtros de los reportes. Manda sobre **lo que pasó** —el dinero recaudado y
  su tendencia—; el inventario y la cobranza son la foto de **hoy** y no se mueven con él.
- **Cuatro indicadores**: Recaudado (con su comparación contra el período anterior de la misma
  duración), Por cobrar, Cobranza (porcentaje del dinero ya cobrado) y Ganancia por boleta.
- **Resumen financiero**: un anillo que reparte el valor de lo vendido en tres partes que **suman el
  total** — cobrado de las boletas pagadas, abonado de las que aún deben, y lo que falta. Con enlace
  a «Ver detalle de cobranza».
- **Cobranza**: las tres etiquetas de estado con su recuento y **cuánto valen** esas boletas. Los tres
  importes suman el total del anillo. Cada una enlaza a la lista ya filtrada.
- **Mis boletas**: las seis cifras del inventario en una tarjeta, cada una enlazando a su lista.
- **Tendencia de recaudado**: cuánto dinero entró **cada día** del período. Los días sin movimiento
  valen $0 y se dibujan.
- **Actividad reciente**: los últimos pagos recibidos, con la misma consulta de antes.
- **Accesos rápidos**: vender una boleta, nuevo cliente, registrar abono y ver reportes. En el
  teléfono suben al **primer** puesto.

**Nada de esto cambia una regla de negocio.** Los estados de pago siguen saliendo de
`v_seller_summary`, la comisión de `commission_summary` y el precio de `raffles.ticket_price`.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npm run typecheck` | ✅ |
| `npm run lint` | ✅ 0 errores, 2 avisos preexistentes de TanStack |
| `npm run test` | ✅ **359/359** (34 nuevas) |
| `npm run test:db` | ✅ **518/518** |
| `npm run build` | ✅ |
| `npx playwright test --project=escritorio` | ✅ **243/243** |
| `npx playwright test --project=movil` | ✅ **51/51** |

**Errores encontrados y corregidos durante el trabajo** (detalle en `TEST_RESULTS.md`):

1. **«Ganancia por boleta» mostraba $0** a un vendedor sin boletas cobradas. `commission_summary`
   devuelve fila también para él, y ahí la tarifa vale 0 porque el primer tramo empieza en la boleta
   1. La tarjeta anterior lo evitaba tratando `ticketsPaid === 0` como caso vacío; el indicador no.
   Detectado con `vendedor@control.test`, que debía mostrar $25.000.
2. **La lista del selector de período aparecía a 1.400 px del botón.** La colocación por defecto de
   Radix necesita un `SelectValue` que medir y este botón lleva las fechas escritas a mano. Se
   resolvió con `position="popper"`.
3. **El eje del gráfico decía «$1»** cuando en todo el período no había entrado dinero: era el valor
   que evita la división por cero, colado en la etiqueta. Ahora el eje solo dice «$0».
4. **Tres piezas se rompían en escritorio y no en el móvil**, porque respondían al ancho de la
   ventana y no al de su tarjeta: la leyenda del anillo se quedaba en 66 px, «Mis boletas» en
   columnas de 43 px y los indicadores cortaban «$2.325.000». Se resolvió con container queries y
   subiendo los indicadores a `xl`.
5. **El nombre del cliente se quedaba en 38 px** a 320 px en «Actividad reciente». Se resolvió
   subiendo el importe a la misma línea que el nombre.
6. **El globo del recorrido guiado no cabía en el teléfono** en el paso del resumen financiero. Dos
   causas: la prueba medía el globo **en pleno vuelo** durante el scroll suave —corregido esperando
   a que la posición se quede quieta— y la tarjeta, con 422 px de alto, no dejaba sitio al globo sin
   taparla. El anillo del móvil bajó de 160 a 128 px y la tarjeta a 374.

### 3. Migraciones

**Ninguna.** Y no por evitarlas: la única cifra que faltaba —lo abonado sobre las boletas a medias—
se lee de `v_ticket_balances`, y de ella se **deduce** todo el reparto por estado de pago. Añadir una
columna a una vista habría obligado a promover una migración al proyecto real **antes** de desplegar
el código, o el panel se caería en producción.

### 4. Variables de entorno

**Ninguna nueva.**

### 5. Problemas que permanecen

Los de siempre (I-066, I-062, I-063, columna «Abono» del importador). **De este cambio, uno**, y no
es un defecto sino una decisión pendiente: **I-068** — con la tarjeta «Tu ganancia» desaparecieron el
aviso de las rebajas (BR-G17) y la advertencia de que la proyección del siguiente nivel «todavía no
es tuya». `CommissionCard` no se borró; volver a montarla es una línea.

### 6. Lo que debe revisar el siguiente agente

1. **El período NO manda sobre el inventario ni sobre la cobranza**, y no es un olvido: la base
   guarda el estado actual de cada boleta, no el que tenía hace siete días. Por eso «Por cobrar»
   tampoco lleva comparación con el período anterior.
2. **El anillo cuadra por construcción.** Si tocas `collection-breakdown.ts`, la prueba unitaria
   comprueba en todos los escenarios que las tres partes suman el total. No la relajes: es lo único
   que impide que el gráfico y la sección «Cobranza» se contradigan en pantalla.
3. **Estas tarjetas responden al ancho de SU TARJETA, no al de la ventana.** Un `sm:` dentro de una
   tarjeta que ocupa media pantalla de escritorio no significa lo que parece. Usa `@container`.
4. **`getSellerDashboard` ya no trae clientes ni ventas recientes.** Si una pantalla nueva los
   necesita, se piden aparte; no se devuelven a esa función «por si acaso».
5. **`CommissionCard` está sin montar a propósito** (I-068). No la borres sin que el dueño confirme.

### 7. Promoción a producción (2026-08-25)

Desplegado con autorización expresa del dueño, el mismo día. **Sin migraciones**, así que no había
orden que respetar entre base de datos y código.

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`96827dc`** (`dpl_G1ULMPZxjm83GLDyRtsTqYbcS1Xv`), alias `gestion-rifas.vercel.app` |
| CI de GitHub | **2/2** — `verify` y `migraciones desde cero + test:db` |
| `/login` | **200**, con las **6** cabeceras de seguridad |
| Rutas protegidas sin sesión | `/seller/dashboard`, `/owner/dashboard`, `/seller/tickets`, `/owner/tickets` → **307** |
| Clave de servicio en el navegador | **0** apariciones en el HTML ni en los **16** recursos que sirve `/login` |
| **El código nuevo está servido de verdad** | La CSS de producción trae las **tres** reglas `@container` que en toda la aplicación solo genera este panel: `@container (min-width:400px)` (el anillo junto a su leyenda), `@container tickets (min-width:400px)` («Mis boletas» a seis columnas) y `@container (min-width:560px)` (el anillo grande). Además `.fill-emerald-500/10`, que solo existe en el gráfico de tendencia, y `.stroke-blue-600`, que solo existe en el anillo |
| Tiempo de **servidor** (3 ciclos, `time_starttransfer − time_appconnect`) | **240, 171 y 170 ms** — en línea con los 149–208 ms de los despliegues anteriores |

**Lo que un agente no puede comprobar:** entrar como vendedor y mirar el panel con datos reales.
Exige una contraseña, y eso no lo maneja un agente. Queda para el dueño, preferiblemente **desde un
teléfono**, que es donde más se usa esta pantalla.

**Una nota de método que costó un intento.** Al buscar las huellas del código nuevo en la CSS de
producción, los dos primeros patrones dieron cero y parecía que el despliegue no traía el cambio. No
era eso: Tailwind escribe `@container (min-width:400px)`, no `@container (width>=400px)`, que fue lo
que se buscó. La lección de `c1fa849` —construir la barra invertida con `String.fromCharCode(92)`—
sigue valiendo, pero hay que añadirle esta: **antes de concluir que falta una clase, imprime las
reglas que sí existen** y compara. Bastó con listar los `@container` servidos para ver los tres.

---

## Mantenimiento post-9 — la ficha del cliente, rediseñada (2026-08-25)

Encargo del dueño, con un diseño de referencia y la captura de la pantalla actual: reorganizar
visualmente el **detalle del cliente** sin tocar lógica, consultas, rutas ni permisos. Decisión
**D-113**. Sin migraciones. **Desplegado y verificado en producción** (§7).

`Route changes: None` · `Business logic changes: None` · `New dependencies: None` ·
`Migrations: None` · `Query changes: None` · `New API calls: None`

### 1. Funcionalidades implementadas

Es un cambio **visual**: la pantalla pide exactamente los mismos datos que pedía y los presenta de
otra forma. En los **dos** portales, porque son la misma pantalla para dos roles.

- **Encabezado**: el nombre lleva al lado su estado —**Activo** o **Archivado**— y **«Registrar
  abono»** sube ahí como única acción de color; «Editar» y «Archivar cliente» la acompañan como
  secundarias. En el teléfono la principal ocupa el ancho con 44 px de alto y las otras dos se
  reparten la fila siguiente.
- **Información general**: una tira horizontal —teléfono, correo, alta y estado, más el vendedor en
  el portal administrativo— con icono, y separadores verticales **solo en escritorio**. Las notas,
  cuando las hay, bajan a su propia línea dentro de la misma tarjeta.
- **Cuatro cifras** (boletas compradas, total comprado, total pagado, saldo pendiente) en la tarjeta
  de indicador del panel del vendedor (`KpiCard`, D-112), con icono.
- **Dos listados en su propia tarjeta con título** (`TableSection`): «Boletas de este cliente» e
  «Historial de abonos», este último con su «Registrar abono» a la derecha.
- **Columnas retiradas**: «Cliente» en las dos tablas —repetía el nombre del título en todas las
  filas— y, solo en el portal del vendedor, «Rifa», que ahí sobra por D-088. En el administrativo
  «Rifa» y «Vendedor» se quedan: pueden variar.

**Lo que NO cambió:** `getClientDetail`, `listTickets({ clientId })` y `listClientPayments` siguen
siendo las tres consultas de siempre, en el mismo `Promise.all`. Las cuatro cifras siguen saliendo de
`v_client_balances`. La condición para ofrecer el cobro es la de antes —saldo pendiente > 0 y cliente
no archivado—, y el aviso ámbar del cliente archivado sigue donde estaba.


### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npm run typecheck` | ✅ |
| `npm run lint` | ✅ 0 errores, 2 avisos preexistentes de TanStack |
| `npm run test` | ✅ **359/359** |
| `npm run test:db` | ✅ **518/518** |
| `npm run build` | ✅ |
| `npx playwright test --project=escritorio` | ✅ **243/243**, sobre base recién sembrada |
| `npx playwright test --project=movil` | ✅ **51/51** |

**Un aviso que costó una pasada entera.** La primera vuelta completa de escritorio dio **6 fallos**
—cinco de `importar-boletas` y uno de `seller-tickets`— que **no eran del cambio**: la base venía de
tres pasadas encadenadas. Con `db:reset` + `seed:local`, los mismos archivos dieron **26/26** y la
suite completa **243/243**. `HANDOFF` ya lo avisa; queda aquí repetido porque vuelve a morder.

**Verificación en pantalla** (detalle en `TEST_RESULTS.md`): medida a **320, 360, 390 y 1.280 px**,
con desbordamiento horizontal **0** a 320 px (`scrollWidth == clientWidth == 320`). Probados los seis
estados de la pantalla: con datos, sin boletas, sin abonos, sin correo, archivado y con nombre largo.

### 3. Migraciones

**Ninguna.** No hay cambios de esquema, de vistas ni de funciones.

### 4. Variables de entorno

**Ninguna nueva.**

### 5. Problemas que permanecen

Los de siempre (I-068, I-066, I-062, I-063 y la columna «Abono» del importador). **De este cambio,
ninguno.**

### 6. Lo que debe revisar el siguiente agente

1. **Una tabla dentro de una tarjeta se aplana con `SECTION_TABLE_CLASSES`**, no quitándole el borde
   a `DataTable`. El `className` es opcional: las demás pantallas siguen viendo la tabla de siempre.
2. **`showClient` se apaga solo donde el cliente es constante por construcción.** No lo copies a una
   lista que no esté filtrada por `clientId`: esconder un dato que puede variar es esconder
   información. La misma regla vale para «Rifa» y «Vendedor».
3. **`titleBadge` va junto al `h1`, no dentro.** El nombre accesible de un encabezado tiene que
   seguir siendo el nombre; si lo metes dentro, un lector de pantalla anuncia «Liz Espitia Activo».
4. **`KpiCard` ya no es solo del panel.** Vive en `features/dashboard` y la usan dos pantallas; si la
   tocas, míralas las dos.
5. **El botón «Ver» del historial y su columna sin rótulo se dejaron como estaban** a propósito
   (D-113.d): esa tabla la comparten tres pantallas y el encargo pedía no cambiar las otras dos.


### 7. Promoción a producción (2026-08-25)

Desplegado con autorización expresa del dueño, el mismo día. **Sin migraciones**, así que no había
orden que respetar entre base de datos y código.

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`18ad9bd`** (`dpl_EEBWxXrw4zSeU4NMTdAFA6RooM5h`), alias `gestion-rifas.vercel.app` |
| CI de GitHub | **2/2** — `verify` y `migraciones desde cero + test:db` |
| `/login` | **200**, con las **6** cabeceras de seguridad |
| Rutas protegidas sin sesión | `/seller/dashboard`, `/owner/dashboard`, `/seller/clients`, `/owner/clients` → **307** |
| Clave de servicio en el navegador | **0** apariciones en el HTML ni en los **16** recursos que sirve `/login` |
| **El código nuevo está servido de verdad** | La CSS de producción (87.842 bytes) trae las cuatro huellas que en toda la aplicación **solo** genera este cambio: `.lg\:pl-6` y `.lg\:gap-0` (la tira de «Información general»), `.sm\:grow-0` (los botones secundarios del encabezado) y `.sm\:pb-4` (`TableSection`). Trae además `.lg\:grid-cols-5`, la tira de cinco datos del portal administrativo |
| Tiempo de **servidor** (`time_starttransfer − time_appconnect`) | **528** ms en el primer ciclo —la primera petición sobre un despliegue recién creado— y **139, 172, 172, 172 y 241 ms** en los cinco siguientes. El control `/denied`, servido por CDN, dio **132 y 147 ms**: la diferencia es la esperada y está dentro de los 130–270 ms sanos de `DEPLOYMENT` §3.1.b |

**Lo que un agente no puede comprobar:** entrar como vendedor y abrir la ficha de un cliente con
datos reales. Exige una contraseña, y eso no lo maneja un agente. Queda para el dueño,
preferiblemente **desde un teléfono**.

**Si algo va mal, la reversión es inmediata:** Instant Rollback en Vercel al despliegue anterior
(`dpl_FydqcmL6kGEP3s3ug3ksFRYHZhrx`, sobre `3136c9d`). No hay migración que deshacer.

### 7.b Segunda promoción: la cuadrícula del teléfono (2026-08-25)

El mismo día y con autorización expresa, tras el ajuste de «Información general» a cuadrícula 2 × 2.
**Sin migraciones.**

| Comprobación | Resultado |
|---|---|
| Vercel | `READY` sobre **`9e72fca`** (`dpl_CQV5dU8HJnKYHgjoMt2XRdM7PwPC`), alias `gestion-rifas.vercel.app` |
| CI de GitHub | **2/2** — `verify` y `migraciones desde cero + test:db` |
| `/login` | **200**, **6/6** cabeceras de seguridad |
| Rutas protegidas sin sesión | Las cuatro → **307** |
| Clave de servicio en el navegador | **0** apariciones en el HTML ni en los **16** recursos |
| **El código nuevo está servido** | La CSS de producción (88.088 bytes) trae `.sm\:size-10` y `.lg\:p-5`, que solo genera la cuadrícula nueva |
| **Y el anterior ya no** | `.lg\:pl-6` y `.lg\:gap-0` —las huellas de la versión apilada, verificadas en línea hace una hora— **han desaparecido**. Es la comprobación que faltaba en los despliegues anteriores: no basta con que llegue lo nuevo, hay que ver que lo viejo se fue |
| El resto del rediseño, intacto | `.sm\:grow-0`, `.sm\:pb-4` y `.lg\:grid-cols-5` siguen presentes |
| Tiempo de **servidor** | **169, 236, 172 y 140 ms** en cuatro ciclos. Sin pico de arranque en frío |

**Lo que un agente no puede comprobar:** abrir la ficha en un teléfono real. Queda para el dueño.
Reversión: Instant Rollback a `dpl_AyX7pQqvqy9KjPdAyGpuk7aEufbo` (`13a9771`), sin nada que deshacer
en la base.

---

## Mantenimiento post-9 — la aplicación instalable (PWA) (2026-08-26)

**Encargo:** convertir el proyecto en una PWA instalable en Android y iPhone y optimizar el
rendimiento, sin cambiar frontend, backend, base de datos, usuarios, autenticación, rutas ni una sola
regla de negocio. Decisiones **D-115 a D-120**.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| **Instalación** | Manifiesto en `/manifest.webmanifest` (`display: standalone`, `start_url: /`, `id: /`, colores del tema, 4 iconos). Se arranca en `/`, que es el reparto por rol que ya existía: no hay un camino paralelo para la aplicación instalada |
| **Iconos** | 192, 512, dos `maskable`, `apple-touch-icon` de 180 y un `favicon.ico` de 16/32/48 — que **no existía**: cada primera visita recibía un 404. **Provisionales**, I-071 |
| **Service worker** | `public/sw.js`, escrito a mano (D-115 explica por qué no Serwist). Guarda archivos con huella de contenido; **no guarda ni una respuesta autenticada** |
| **Sin conexión** | `/offline`, pública y `force-dynamic`, precargada por el worker junto con los archivos que necesita. Botón «Reintentar» que **funciona sin JavaScript** |
| **Versión nueva** | Aviso con botón. **Nunca** recarga sola: activar recarga, y recargar en mitad de un abono se lleva lo escrito |
| **iPhone** | `viewport-fit=cover`, áreas seguras laterales, barra de estado en `default`, `format-detection: telephone=no` (los números de 4 cifras dejaban de ser tocables al convertirse en enlaces de llamada) y las dos etiquetas `capable` que Next no escribe |
| **Rendimiento** | `−Geist_Mono` (11 → 5 `.woff2`; 51,2 → 29,3 KB precargados), `−date-fns`, `−@date-fns/tz`, y `next/dynamic` para el recorrido guiado y los 5 diálogos masivos |

**Corrección añadida con autorización expresa (D-121):** `/forgot-password` pasa a renderizarse por
petición. Estaba **prerenderizada**, la CSP por nonce le bloqueaba todos los scripts, y llevaba **sin
JavaScript en producción desde la Fase 7**: el formulario caía a su envío nativo por GET, no llamaba
a la Server Action y **no enviaba ningún correo**, además de dejar el correo escrito en la URL
(I-070). `/denied` y `/_not-found` se quedan estáticas a propósito —solo tienen un enlace— con un
aviso en su cabecera.

**Lo que NO se hizo, a propósito:** escrituras sin conexión, sincronización diferida, caché de API,
Firebase Cloud Messaging (solo se dejó la arquitectura preparada y documentada en `ARCHITECTURE`
§8.15.a), y `cacheComponents` / `partialPrefetching` de Next 16, que exigiría rediseñar los límites de
Suspense de toda la aplicación y decidir vidas de caché para datos financieros.

### 2. Pruebas ejecutadas y resultados

`npm run verify` **completo en verde**: `typecheck` ✅, `lint` **0 errores**, **374/374** unitarias
(+15) y `build` ✅. Verificación manual del worker contra un build de producción: registro, cachés,
sin conexión, vuelta a la red y ciclo completo de actualización. Detalle, cifras y **los cuatro
errores encontrados** —tres corregidos y uno ajeno que se documentó sin tocar— en `TEST_RESULTS.md`.

**`test:db` 518/518 y `test:e2e` 294/294**, ejecutadas el mismo día al levantar Docker, sembrando
limpio antes de cada pasada (I-073 cerrado). La primera pasada E2E dio 1 fallo que **no era del
código** y que se reprodujo igual sobre el commit anterior a este trabajo: **I-075**.

### 3. Migraciones

**Ninguna.** No se tocó la base de datos.

### 4. Variables de entorno

**Ninguna nueva obligatoria.** `NEXT_PUBLIC_APP_BUILD_ID` la calcula `next.config.ts` a partir del
commit y la inyecta en el build; `APP_BUILD_ID` permite fijarla a mano si algún día se construye
fuera de Git.

### 5. Problemas que permanecen

**I-071** (iconos provisionales), **I-072** (`font-mono` nunca fue Geist Mono), **I-073** (dos suites
sin ejecutar) y **I-074** (la suite E2E corre en modo desarrollo y no puede detectar fallos de
prerenderizado — es la razón de que I-070 sobreviviera dos auditorías). **I-070 quedó corregido** el
mismo día con autorización expresa (D-121). Siguen abiertos I-068, I-066, I-062 e I-063.

### 6. Lo que debe revisar el siguiente agente

1. **Levanta Docker y ejecuta `test:db` y `test:e2e`** antes de promover nada. Cinco pruebas E2E
   cubren justo lo que D-120 tocó.
2. **Lee I-074 antes que nada.** El arnés E2E arranca en modo desarrollo, donde Next renderiza todo
   por petición: **no puede detectar ningún fallo de prerenderizado**, y por eso I-070 tuvo rota la
   recuperación de contraseña desde la Fase 7 sin que 294 pruebas dijeran nada. Todo cambio que
   dependa del modo de renderizado se comprueba a mano sobre `npm run build && npm start`.
3. **Para probar el worker en local: `npm run build && npm start`.** En `next dev` se desregistra a
   propósito.
4. **No añadas nada al matcher de `src/proxy.ts`** que no sea un archivo estático y público.
5. **No empieces a guardar respuestas autenticadas en el worker.** Hoy no hay nada que limpiar al
   cerrar sesión precisamente por eso (D-116).

### 7. Promoción a producción (2026-08-26)

**Desplegado con autorización expresa.** Vercel `READY` sobre **`cc64a99`**
(`dpl_9asLBwX7zTRh9vesgHRbv2vSDkvw`), alias `gestion-rifas.vercel.app`. CI **2/2**. **Sin
migraciones**: cero cambios bajo `supabase/`, así que la reversión es un Instant Rollback sin nada
que deshacer en la base.

Verificado en vivo: las 6 cabeceras —**con `worker-src 'self'`**, sin la cual el navegador
rechazaría el service worker—, las 4 rutas protegidas en 307, las **7 rutas públicas nuevas** en 200
con su tipo correcto, **0** claves de servicio en el HTML y los 15 fragmentos, el worker activo en el
alcance raíz con **19 entradas y 0 ajenas**, el manifiesto con sus 2 iconos `maskable`, y
`/forgot-password` **con la consola limpia y React hidratando**. Tiempos: 342–382 ms en caliente y
423–474 ms tras 60 s de pausa, sin arranque en frío. Detalle en `TEST_RESULTS.md`.

**Que el código servido es este commit** quedó probado con el método nuevo: `f300e003e18b`, el
identificador de versión derivado del commit, aparece en los fragmentos servidos. Eso cierra
**I-069**, abierto el día anterior por no existir forma de comprobarlo.

**Lo que falta y no puede hacer un agente:** entrar como los tres roles —exige contraseñas reales, y
automatizarlo es lo que provocó I-066— e **instalar la aplicación en un teléfono real**.
---

## Mantenimiento post-9 — el dinero de cada boleta se ve en la lista (2026-08-27)

**Encargo:** llevar la información financiera de una boleta —abonado, saldo, porcentaje y precio— a
las dos pantallas que listan boletas, con un diseño propio en cada una y sin tocar ninguna regla de
negocio. Decisión **D-130**.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Fuente única de la cuenta | `ticketFinancials()` (`features/tickets/financials.ts`): abonado, saldo, porcentaje acotado a [0, 100] y si la boleta está vendida. Reutiliza `calculateCollectionSummary`. La usan **las cuatro** presentaciones con dinero de una boleta, incluido el resumen del detalle |
| «Mis boletas» — escritorio | Los dos números en **una** columna, «Boleta», con la leyenda «Diario · Semanal». Tres columnas nuevas —**Abonado · Falta · Progreso**— y una flecha al final. Fila de 57 px, sin fondos de color |
| «Mis boletas» — teléfono | La tarjeta gana un **pie financiero**: abonado, falta, porcentaje y barra, sobre fondo tenue y separado por una línea. Solo si la boleta está vendida |
| «Boletas de este cliente» | Lista **propia** (`ClientTicketsList`): tabla con «Estado de pago» (insignia + barra), «Abonado» y «Saldo pendiente» con su «de $120.000» debajo; y tarjetas con cifras grandes en el teléfono |
| Barra de cobro | `PaymentProgressBar` (`components/data/`): 4 px, `role="progressbar"`, verde/ámbar/gris, siempre acompañada del porcentaje escrito y de la insignia |
| Anchos | `meta.showFrom` en `DataTable` (`'lg' \| 'xl' \| '2xl'`), que manda sobre `hideOnMobile`. «Vendedor» y «Estado» desde `lg`; «Rifa», desde `2xl` |

### 2. Pruebas ejecutadas y resultados

`npm run verify` en verde: `typecheck` ✅, `lint` **0 errores** (los 2 avisos de siempre), **420/420**
unitarias (+11) y `build` ✅. **`test:db` 552/552** —sin cambios: este trabajo no toca la base— y
**`test:e2e` 305/305** (+8), con base sembrada limpia antes de la pasada.

Además, **medición real en el navegador** en seis anchos: a 1.280 px la tabla mide 959 px en 959 de
hueco en los dos portales, sin desbordar. **Tres errores encontrados y corregidos** —el desbordamiento
por el nombre del cliente, `showFrom` pisado por `hideOnMobile` y un localizador ambiguo— y **dos
pruebas ajenas ajustadas**, todo detallado en `TEST_RESULTS.md`.

### 3. Migraciones

**Ninguna.** No se tocó la base de datos: `sale_price` y `paid_amount` ya viajaban en cada fila del
listado.

### 4. Variables de entorno

**Ninguna nueva.**

### 5. Problemas que permanecen

Ninguno de este trabajo. Siguen abiertos I-077, I-072, I-074, I-075, I-068, I-066, I-062 e I-063.

**Lo que costó, y está decidido:** la tarjeta del teléfono de «Mis boletas» pasa de ~115 px a 166 px
cuando la boleta está vendida. Los topes de densidad de `boletas-movil.spec.ts` suben de 130 a 180 px
y de 400 a 560 px para tres tarjetas seguidas.

### 6. Lo que debe revisar el siguiente agente

1. **Si añades una columna a `TicketsTable`, mide el ancho.** A 1.280 px la tabla está exactamente en
   el límite; el siguiente sobrante tendrá que ganarse su `showFrom`.
2. **No fusiones las dos listas de boletas.** Comparten `ticketFinancials`, las insignias, la barra y
   el formato del dinero; la disposición es distinta a propósito (`ARCHITECTURE` §8.9 y §8.14.b).
3. **No repitas la resta.** Si vas a calcular un saldo de boleta, llama a `ticketFinancials()`.
4. **`showFrom` y `hideOnMobile` no se combinan**: el primero manda y el segundo sobra.
5. Este cambio es **solo frontend**: no hay nada que deshacer en la base si hay que revertir.

### 7. Promoción a producción (2026-08-27)

**Desplegado con autorización expresa.** Vercel `READY` sobre **`6ff1a8f`**
(`dpl_3tho7E21GFLiSzG82mLoiKATQD3C`), build de **31 s**, alias `gestion-rifas.vercel.app`.
**Sin migraciones**: cero cambios bajo `supabase/`, así que la reversión es un Instant Rollback
sin nada que deshacer en la base. `verify:remote` **14/14** después del despliegue, que confirma
que la base quedó intacta.

Verificado en vivo: las **6** cabeceras de seguridad en `/login` (200), las **4** rutas protegidas
en 307 y **0** claves de servicio en los 15 fragmentos servidos. **Que el código servido es este
commit** quedó probado con el método de I-069: el identificador de versión `93deb8b4a32d` —sha256
del commit recortado a 12 hex— aparece en 1 de esos fragmentos.

**Dos ajustes posteriores**, pedidos al verlo en producción y desplegados el mismo día
(**`599a3b6`**, `dpl_4Sksned7WwYoezGZTL6UXUrsdwYM`, identificador `54a8115886ee` comprobado en los
fragmentos servidos): el pie de la tarjeta pasa a una rejilla para que «Falta» arranque siempre en
el mismo punto, y «Progreso» se centra en su columna. E2E **305/305** antes de subirlo.

**Lo que falta y no puede hacer un agente:** entrar con una sesión real y mirar las dos pantallas.
Exige contraseñas reales, y automatizar eso es lo que provocó I-066.

---

## Mantenimiento post-9 — la barra lateral se estrecha y se cierra sola (2026-08-28)

**Encargo:** que la barra lateral de escritorio deje de quitarle ancho a la tabla de «Mis boletas»
cuando la ventana se estrecha: ancho eficiente, reducción progresiva, cierre automático cuando ya no
cabe, botón para abrirla y cerrarla a mano, y el teléfono **exactamente igual que ahora**. Decisión
**D-131**.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Tres anchos | **232 px** desde 1.600; de **208 a 232** entre 1.360 y 1.600, de forma continua; **56 px** —solo iconos— por debajo de 1.360. Bajo `md` no existe: manda la barra inferior (D-106) |
| Punto de corte medido | 1.360 px = tabla más ancha de la aplicación (**1.050 px**) + barra abierta (208) + relleno (48) + barra de desplazamiento (15), redondeado. Ni un número elegido a ojo |
| Botón de abrir y cerrar | Arriba de la barra, con icono que cambia (`PanelLeftClose` / `PanelLeftOpen`), `aria-label`, `aria-expanded`, `aria-controls` y globo. Cuando no cabe abierta: `aria-disabled` y el globo explica por qué |
| Preferencia que se recuerda | Cookie `rifas.sidebar`, leída **en el servidor** por `AppShell`, así que el HTML ya sale con el ancho correcto y no hay parpadeo al hidratar |
| Preferencia ≠ sitio | `sidebar-preference.ts`: la falta de sitio **cierra** una barra abierta pero nunca **abre** una cerrada, y no borra la preferencia. Al recuperar el ancho, la barra vuelve como estaba |
| Nombres con la barra cerrada | Pasan a `sr-only` —no se borran— y aparecen en un globo con el ratón **y** con el foco del teclado |
| Interruptor de CSS | Cinco variables en `globals.css` declaradas dos veces (consulta de medios + `[data-sidebar='collapsed']`); las reglas que las consumen se escriben una sola vez |
| Sin escuchas de `resize` | `matchMedia`, que avisa una vez al cruzar el corte. Y la transición respeta `prefers-reduced-motion` |

### 2. Pruebas ejecutadas y resultados

`npm run verify` en verde: `typecheck` ✅, `lint` **0 errores** (los 2 avisos de siempre), **429/429**
unitarias (+9) y `build` ✅. **`test:db` 552/552** —sin cambios: este trabajo no toca la base— y
**`test:e2e` 315/315** (+10), con base sembrada limpia antes de la pasada.

Además, **medición real en el navegador en ocho anchos**, de 1.600 a 375 px: los tres anchos de la
barra, que ningún nombre se parte ni se recorta a 1.360 —el más apretado—, el centrado exacto de
iconos y botón con la barra cerrada, y **cero desplazamiento horizontal** en todos. El hueco de la
tabla del portal administrativo pasa de **705 a 905 px** a 1.024, y de 1.305 a **1.481** con la barra
cerrada a mano en una ventana amplia. **Tres errores encontrados y corregidos** —el atributo que
dejaba la barra clavada, una utilidad de Tailwind que no existe y siete fallos ajenos por base sin
sembrar—, todo detallado en `TEST_RESULTS.md`.

### 3. Migraciones

**Ninguna.** No se tocó la base de datos.

### 4. Variables de entorno

**Ninguna nueva.** Sí una **cookie nueva**, `rifas.sidebar`, que vale `expanded` o `collapsed`, no
lleva datos de nadie y la escribe la propia pantalla.

### 5. Problemas que permanecen

Ninguno de este trabajo. Siguen abiertos I-077, I-072, I-074, I-075, I-068, I-066, I-062 e I-063.

**Lo que costó, y está decidido:** el nombre de la organización comparte fila con el botón y dispone
de **139 px** en vez de 224, así que un nombre largo se recorta; se lee entero al pasar el ratón por
encima. Con «Rifas» sobra sitio.

### 6. Lo que debe revisar el siguiente agente

1. **El punto de corte está en dos archivos y tienen que decir lo mismo**: la consulta de medios de
   `globals.css` y `SIDEBAR_MIN_EXPANDED` en `sidebar-preference.ts`. Una prueba unitaria lo vigila,
   porque el CSS no se importa.
2. **`data-sidebar` lleva la preferencia, nunca el estado efectivo.** Ponerle el estado efectivo deja
   la barra clavada al ensanchar la ventana; ya pasó una vez.
3. **Si añades una columna a una tabla, vuelve a medir el corte.** 1.360 px sale de que la tabla más
   ancha pide 1.050; si esa cifra sube, el corte sube con ella.
4. **Tailwind 4 no genera `justify-[…]` con valor arbitrario.** Usa
   `[justify-content:var(--…)]`. Si Prettier deja una clase la primera del atributo, es que **no la
   reconoce**: mírala antes de darla por buena.
5. **Los cortes `xl` del detalle de una boleta y del panel del vendedor** se calcularon con la barra
   de 256 px y ahora hay más ancho disponible. **No se revisaron**, a propósito; están anotados en
   `ARCHITECTURE` §8.7 y §8.13.
6. Este cambio es **solo frontend**: no hay nada que deshacer en la base si hay que revertir.

### 7. Promoción a producción (2026-08-28)

**Desplegado con autorización expresa.** Vercel `READY` sobre **`322d80a`**
(`dpl_BXg8weHspbUPJAtiUbgSTVUUgE9r`), alias `gestion-rifas.vercel.app`, región `iad1`, build de
**29 s**. CI **2/2**, incluido el job de migraciones desde cero. **Sin migraciones**: cero cambios
bajo `supabase/`, así que la reversión es un Instant Rollback sin nada que deshacer en la base, y
`verify:remote` **14/14** después del despliegue confirma que la base quedó intacta.

Verificado en vivo: las **6** cabeceras de seguridad en `/login` (200), las **4** rutas protegidas en
307, **0** claves de servicio en los 16 recursos servidos (**1.029 KB**) y la consola sin un solo
error al cargar `/login`.

**Que el código servido es este commit** quedó probado por partida doble. Por el método de I-069: el
identificador de versión `12633e1a9961` —sha256 del commit recortado a 12 hex— aparece en 1 de los 16
fragmentos. Y por las **cinco huellas CSS** que en toda la aplicación genera **solo** este cambio, en
la hoja servida: `--sidebar-width: clamp(13rem, calc(10vw + 4.5rem), 14.5rem)`, la consulta de medios
de 85rem —minificada como `@media not all and (min-width:85rem)`—, `[data-sidebar=collapsed]`,
`sidebar-label` y `motion-reduce:transition-none`.

**Lo que falta y no puede hacer un agente:** entrar con una sesión real y abrir y cerrar la barra en
una ventana de portátil. Exige contraseñas reales, y automatizar eso es lo que provocó I-066.

---

## Mantenimiento post-9 — el menú se abre flotando donde no cabe (2026-08-28)

**Encargo:** el dueño probó D-131 y pidió lo contrario de su decisión 5. Donde la barra no cabe
abierta, el botón no debe quedarse inerte: debe abrirla **encima del contenido**, sin empujarlo, y
cerrarse sola al elegir una opción del menú o al pulsar fuera. Decisión **D-132**, que revoca D-131
§5 y **deja intacto todo lo demás**.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| El botón siempre actúa | Con sitio (≥ 1.360 px) abre y cierra **empujando**, como en D-131. Sin sitio, abre **flotando**. Se acabó el `aria-disabled` |
| El contenido no se mueve | Al pasar la barra a `fixed`, un hueco del mismo ancho —56 px— se queda en el flujo. Medido: `main` en **x = 56, ancho = 1.029** antes y después de abrir |
| Cinco formas de cerrarla | Elegir una opción, pulsar fuera, `Escape`, llevarse el foco fuera, o cruzar de vuelta los 1.360 px |
| La capa | `z-[45]`, entre el encabezado (`z-40`) y la barra (`z-50`). Atenúa y recoge el clic de fuera. **No es un diálogo**: sin `aria-modal`, sin cepo de foco, sin `aria-hidden` sobre el resto |
| La preferencia no se toca | Flotar no escribe la cookie: es un vistazo, no una forma de trabajar. Comprobado en la prueba E2E leyendo las cookies del contexto |
| Tercera posición del interruptor | `aside[data-sidebar-overlay]` devuelve las cinco variables a sus valores de barra abierta, así que dentro de la barra nada sabe que está flotando |
| Dos textos, no tres | «Abrir el menú» y «Cerrar el menú». Desaparece «No hay espacio para abrir el menú. Amplía la ventana.» |

### 2. Pruebas ejecutadas y resultados

`npm run verify` en verde: `typecheck` ✅, `lint` **0 errores** (los 2 avisos de siempre), **432/432**
unitarias (+3) y `build` ✅. **`test:db` 552/552** y **`test:e2e` 320/320** (+5 netas: 6 nuevas y 1
retirada, la del botón inerte), con base sembrada limpia.

Medido en el navegador a 1.100 px: la barra pasa a `fixed`, 208 px de ancho, alto completo, capa por
debajo de ella, nombres visibles, **cero desplazamiento horizontal** y **el contenido quieto al
píxel**. A 1.600 px nada cambió: sigue empujando (232 → 56 px) y sigue guardando la cookie.

**Un error de diagnóstico, contado en `TEST_RESULTS`:** el cierre por foco parecía roto en las dos
implementaciones que se probaron. No lo estaba — el panel del navegador **no emite ni un evento de
foco** porque su ventana no tiene el foco del sistema. Se comprobó con una sonda que registró cero
eventos. Esa rama se verifica con Playwright.

### 3. Migraciones

**Ninguna.**

### 4. Variables de entorno

**Ninguna nueva.** La cookie `rifas.sidebar` sigue siendo la misma y con el mismo significado.

### 5. Problemas que permanecen

Ninguno de este trabajo. Siguen abiertos I-077, I-072, I-074, I-075, I-068, I-066, I-062 e I-063.

### 6. Lo que debe revisar el siguiente agente

1. **`data-sidebar` sigue llevando la preferencia** y `data-sidebar-overlay` es un atributo aparte.
   No los fundas en uno.
2. **El selector de la superposición lleva `aside` delante a propósito**:
   `[data-sidebar='collapsed']` vive en el mismo elemento y empata en especificidad.
3. **El hueco del flujo no es decorativo.** Si lo quitas, el contenido salta 56 px al abrir y otros
   56 al cerrar, que es justo lo que este trabajo vino a evitar.
4. **No conviertas la capa en un diálogo.** Sin cepo de foco a propósito; lo que hace falta —que el
   teclado no se quede detrás— lo resuelve el cierre por foco.
5. **El panel del navegador no emite eventos de foco ni de `resize`, y congela las transiciones.**
   Lo que dependa de esas tres cosas se comprueba con Playwright, no midiendo ahí.

### 7. Promoción a producción (2026-08-28)

**Desplegado con autorización expresa.** Vercel `READY` sobre **`1d12081`**
(`dpl_J1xFsPeirB6cgFdUWZoefysD5YaQ`), alias `gestion-rifas.vercel.app`, región `iad1`, build de
**27 s**. CI **2/2**, incluido el job de migraciones desde cero. **Sin migraciones**: la reversión es
un Instant Rollback sin nada que deshacer en la base, y `verify:remote` **14/14** después del
despliegue lo confirma.

Verificado en vivo: las **6** cabeceras de seguridad en `/login` (200), las **4** rutas protegidas en
307, **0** claves de servicio en los 16 recursos servidos (**1.030 KB**) y la consola sin un solo
error al cargar `/login`.

**Que el código servido es este commit**, por partida doble. Por el método de I-069: el identificador
de versión `e25b8f1dda89` aparece en 1 de los 16 fragmentos. Y por las **tres huellas CSS** que solo
genera D-132, leídas en la hoja servida: `--sidebar-width-expanded`, `aside[data-sidebar-overlay]` y
el `:not([data-sidebar-overlay])` de las reglas `sr-only`. Más la clase `.z-[45]` de la capa, que
tampoco existía antes.

**Lo que falta y no puede hacer un agente:** entrar con una sesión real, estrechar la ventana por
debajo de 1.360 px y abrir el menú flotante. Exige contraseñas reales, y automatizar eso es lo que
provocó I-066.

---

## Mantenimiento post-9 — resultados de loterías, Etapa 2 (2026-08-30)

**Encargo:** `ResultadosLoterias.txt` Etapa 2, autorizada expresamente («continúa con la etapa 2»).
Adaptadores de fuentes oficiales, testeables, **sin** activar cron, matching, avisos ni Panel.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Descubrimiento CNJSA | Lee la página estable; elige el xlsx consolidado del año; no fija `idFile`; clasifica Acuerdo 887 / 889 / 888 |
| Cronograma ordinarios | ZIP (store + deflate) + XML. Hoja Extraordinarios descartada. 312 sorteos de las seis loterías en el archivo vigente |
| Fecha de referencia (D-143) | Día nominal de la misma semana lunes–domingo. Casos 2026 revalidados contra el xlsx oficial |
| Resultados | Un extractor por lotería: sorteo, fecha, premio mayor, serie. Ceros conservados. Extra de Medellín rechazado |
| Descarga (D-144) | HTTPS, allowlist, 15 s, 2 MB, 5 redirecciones. `server-only`. `download*` existe y no está programada |
| Fallos seguros | Cloudflare / Imunify / SPA vacía / PDF / estructura cambiada / dato ambiguo: no se inventa un número |

### 2. Pruebas ejecutadas y resultados

`npm run verify` en verde: `typecheck` ✅, `lint` **0 errores** (2 avisos de siempre), **499/499**
unitarias (+29: 24 de adaptadores y 5 de descarga) y `build` ✅. **`test:db` 609/609** —sin cambios
de esquema—. E2E no se reejecuta: no hay UI.

Un fallo encontrado y corregido: el extractor de Medellín tomaba «Sorteo número 4850» como premio
mayor en vez de 2608. `tsc` falló en la primera pasada por `noUncheckedIndexedAccess` y se corrigió
antes del verify.

El xlsx oficial se parseó una vez fuera de la suite (deflate, 98.970 bytes) y **no se commitea**.

### 3. Migraciones

**Ninguna.** La Etapa 1 dejó `0036`, todavía solo local.

### 4. Variables de entorno

**Ninguna nueva.**

### 5. Problemas que permanecen

**I-081:** Cundinamarca es SPA (el JSON oficial exige sorteo y número), Cruz Roja responde Imunify,
Bogotá responde Cloudflare. No se elude. Siguen abiertos I-077, I-072, I-074, I-075, I-068, I-062
e I-063.

### 6. Lo que debe revisar el siguiente agente

1. **No actives el cron ni llames `download*` desde una página.** La Etapa 3 orquesta; el Panel
   solo lee datos locales.
2. **No fijes un `idFile`.** El consolidado se descubre cada vez.
3. **No eludas I-081** ni uses un agregador. Cundinamarca se consulta por JSON cuando el sorteo
   ya es conocido.
4. **`tickets_select` no se toca.** `match_lottery_result` sigue siendo `service_role`.
5. **No hay etiqueta `fase-N`.** Es mantenimiento posterior al plan.

---

## Mantenimiento post-9 — resultados de loterías, Etapa 3 (2026-08-30)

**Encargo:** `ResultadosLoterias.txt` Etapa 3, autorizada expresamente («Incia Etapa 3»).
Sincronización, coincidencias y avisos, **sin** Panel ni cron de producción.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Programación | `sync_lottery_schedules`: upsert idempotente. Conserva `reference_date` y `original_scheduled_at`. Solo sube `schedule_version` si cambia hora, estado o motivo |
| Resultados | `confirm_lottery_result`: persiste, hace matching, avisa y marca `completed` en una transacción. Publicación al día siguiente se acepta |
| Avisos | `lottery.result` y `lottery.schedule_change` en `notifications`. Un aviso por sorteo y destinatario. 48 h antes del cambio; el historial anual no spamea |
| Orquestación | `publication.ts` + `sync.ts`. Cundinamarca por JSON con sorteo conocido. Sin Route Handler |
| Corrección | `0038` castea `validation_status` al enum en el `ON CONFLICT` de `0037` |

### 2. Pruebas ejecutadas y resultados

`npm run verify` en verde: `typecheck` ✅, `lint` **0 errores** (2 avisos de siempre), **516/516**
unitarias (+17) y `build` ✅. **`test:db` 625/625** (+16). E2E no se reejecuta: no hay UI.

Un fallo encontrado y corregido: el `ON CONFLICT` de `0037` devolvía `text` en `validation_status`
y PostgreSQL rechazaba incluso el insert nuevo (`0038`). Otro, en la primera pasada sucia: 8
pruebas de `ticket-search` vacías porque `randomNumbers()` había creado un `0100` fuera de la
rifa ancla (I-035).

### 3. Migraciones

| Archivo | Qué hace |
|---|---|
| `0037_lottery_sync.sql` | Kinds de aviso, índices únicos, `sync_lottery_schedules`, `notify_lottery_schedule_changes`, `confirm_lottery_result` |
| `0038_lottery_confirm_enum_cast.sql` | `CREATE OR REPLACE` de `confirm_lottery_result` para el casteo del enum |

Ambas **solo local**.

### 4. Variables de entorno

**Ninguna nueva.**

### 5. Problemas que permanecen

**I-081:** Cundinamarca se consulta con `sorteo=` conocido; si la API sigue exigiendo un billete, el fallo se registra. Cruz Roja (Imunify) y Bogotá (Cloudflare) no se eluden. Siguen abiertos I-077, I-072, I-074, I-075, I-068, I-062 e I-063.

### 6. Lo que debe revisar el siguiente agente

1. **Etapa 4 es el Panel.** Lee `lottery_*` locales. No llames `download*` ni `syncDueLotteryResults` desde una página.
2. **No actives cron.** Eso es Etapa 5, y producción es Etapa 6 con autorización expresa.
3. **`0036`–`0038` no van a producción** en esta tanda.
4. **`tickets_select` no se toca.** Las coincidencias se leen de `lottery_ticket_matches`.
5. **No hay etiqueta `fase-N`.**

---

## Mantenimiento post-9 — resultados de loterías, Etapa 4 (2026-08-30)

**Encargo:** `ResultadosLoterias.txt` Etapa 4, autorizada expresamente («Inicia etapa 4»).
Recuadro de programación, resultados y coincidencias en el Panel, **sin** cron ni producción.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Recuadro | `LotteryResultsCard` compartido en `/owner/dashboard` y `/seller/dashboard`, después de avisos e instalar |
| Lectura | `getLotteryDashboard`: `SELECT` local de programación, resultado y coincidencias. Un error no tumba el Panel |
| Hoy | Fecha de `official_scheduled_at` en Bogotá. Caben dos loterías el mismo día. El último confirmado se etiqueta aparte |
| Ámbito | RLS de coincidencias: vendedor, las suyas; personal, las de su organización |
| Textos | `LOTTERY_DASHBOARD_COPY`. Avisos de programación reutilizan `notificationMessage`. Serie informativa si existe |

### 2. Pruebas ejecutadas y resultados

`typecheck` ✅ · `lint` **0 errores** (2 avisos de siempre) · **534/534** unitarias (+18) ·
`build` ✅ · **`test:db` 626/626** (+1) · E2E de esta tanda **4/4** · regresión del resumen de
cobranza **4/4**. Una caída de `.next/dev/types` por `next dev` concurrente rompió un `tsc`
intermedio; se borró esa carpeta y volvió a pasar.

### 3. Migraciones

**Ninguna.**

### 4. Variables de entorno

**Ninguna nueva.**

### 5. Problemas que permanecen

**I-081** no cambia: el Panel no consulta esas fuentes. Siguen abiertos I-077, I-072, I-074, I-075,
I-068, I-062 e I-063.

### 6. Lo que debe revisar el siguiente agente

1. **Etapa 5 es el programador y el Route Handler**, todavía local. No actives cron ni secretos reales.
2. **No llames `download*` ni `syncDueLotteryResults` desde una página.** El Panel ya lee local.
3. **`0036`–`0038` no van a producción** en esta tanda. Producción es Etapa 6 con autorización expresa.
4. **`tickets_select` no se toca.**
5. **No hay etiqueta `fase-N`.**

---

## Mantenimiento post-9 — resultados de loterías, Etapa 5 (2026-08-30)

**Encargo:** `ResultadosLoterias.txt` Etapa 5, autorizada expresamente («Inicia etapa 5»).
Programador y Route Handler, **sin** producción ni cron real.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Route Handler | `GET\|POST /api/lottery/sync`. Secreto a tiempo constante. Falla cerrado. `?probe=1` no descarga |
| Tick | Cerrojo `0039`, CNJSA una vez por día Bogotá, resultados según ventanas y reintentos ya definidos |
| Programador previsto | `cron-plan.ts` (Hobby: jobs diarios; Pro: cada 15 min). **`vercel.json` no declara `crons`** |
| Local | `npm run lottery:sync` habla con el Route Handler |

### 2. Pruebas ejecutadas y resultados

`npm run verify` en verde: `typecheck` ✅, `lint` **0 errores** (2 avisos de siempre), **549/549**
unitarias (+15) y `build` ✅. **`test:db` 631/631** (+5). E2E de esta tanda **4/4**. Panel **3/3**.

Errores encontrados: (1) `server-actions-guard` rechazaba el Route Handler sin `getAuthUser` —
excepción documentada por el secreto. (2) Primera `test:e2e` completa sucia por volumen de
`test:db` (I-075 + 5.000 boletas). Tras reset, esas specs pasan salvo un `back-navigation` de
clientes preexistente (D-136).

### 3. Migraciones

| Archivo | Qué hace |
|---|---|
| `0039_lottery_sync_lock.sql` | Tabla singleton + RPC de acquire/release. Sin EXECUTE para `authenticated` |

**Solo local en el momento de cerrar esta etapa.** La promoción es la Etapa 6.

### 4. Variables de entorno

`LOTTERY_SYNC_SECRET` (mínimo 16). Opcional `CRON_SECRET`. No entra en `check-env` / prebuild.

### 5. Problemas que permanecen

**I-081** no cambia. **I-082:** Hobby no admite un cron cada 15 min. Siguen abiertos I-077, I-072, I-074, I-075, I-068, I-062 e I-063.

### 6. Lo que debe revisar el siguiente agente

1. **Etapa 6 es producción**, con autorización expresa: migraciones, secreto, `crons` según el plan de Vercel, no push por su cuenta.
2. **No pongas `crons` en `vercel.json` ni el secreto en Vercel** sin esa autorización.
3. **No llames `download*` ni `runLotterySyncTick` desde una página.**
4. **`tickets_select` no se toca.**
5. **No hay etiqueta `fase-N`.**

---

## Mantenimiento post-9 — resultados de loterías, Etapa 6 (2026-08-30)

**Encargo:** `ResultadosLoterias.txt` Etapa 6, autorizada expresamente («Inicia etapa 6 y luego
tienes mi autorización para subir a producción»). Puesta en producción: migraciones,
programador Hobby y verificación remota.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Programador | `vercel.json` declara los 10 jobs diarios de Hobby sobre `/api/lottery/sync` (D-149) |
| Secreto | Vercel inyecta `CRON_SECRET` y lo envía como Bearer. No se pone un `LOTTERY_SYNC_SECRET` distinto |
| Migraciones | `0036`–`0039` al proyecto real, tras respaldo lógico |
| Panel | Sigue leyendo solo datos locales (BR-L20) |

### 2. Pruebas ejecutadas y resultados

`npm run verify` en verde: `typecheck` ✅, `lint` **0 errores** (2 avisos de siempre), **549/549**
unitarias y `build` ✅. `verify:remote` **17/17**. Sonda de dinero idéntica. `test:db` no se
reejecutó: el esquema local no cambió. Detalle en `TEST_RESULTS.md`.

### 3. Migraciones

| Archivo | Qué hace |
|---|---|
| `0036_lottery_results.sql` | Programación, resultados, coincidencias, matching |
| `0037_lottery_sync.sql` | Sync, confirmación, avisos |
| `0038_lottery_confirm_enum_cast.sql` | Cast de enum en confirmación |
| `0039_lottery_sync_lock.sql` | Cerrojo del tick |

### 4. Variables de entorno

`CRON_SECRET` (inyectado por Vercel). `LOTTERY_SYNC_SECRET` opcional y, si existe, idéntico.

### 5. Problemas que permanecen

**I-081** (Cruz Roja Imunify, Bogotá Cloudflare, Cundinamarca SPA). **I-082** (precisión Hobby
±59 min). I-077, I-072, I-074, I-075, I-068, I-062, I-063. I-024 (sin backups automáticos).

### 6. Lo que debe revisar el siguiente agente

1. **No declares el job Pro (`*/15`)** mientras el proyecto pueda estar en Hobby.
2. **No pongas `LOTTERY_SYNC_SECRET` distinto de `CRON_SECRET`.**
3. **No llames `download*` ni `runLotterySyncTick` desde una página.**
4. **`tickets_select` no se toca.**
5. **No hay etiqueta `fase-N`.**
6. Cruz Roja y Bogotá pueden no confirmarse solas (I-081): no eludir.

---

## Mantenimiento post-9 — entrega del paz y salvo (D-170, BR-I15, 2026-09-05)

Autorizado expresamente por el dueño, con la carga inicial incluida. Cada boleta trae un desprendible
—el **paz y salvo**— que el vendedor entrega en mano al cliente, y hasta hoy quién lo tenía ya se
llevaba de memoria. Migración **`0049`**, **aplicada al proyecto real y desplegada el mismo día**, con
la migración por delante del despliegue.

### 1. Funcionalidades implementadas

* **Un interruptor en el detalle de la boleta del vendedor.** Dentro de la tarjeta principal, junto al
  cliente y a la fecha de venta. Dice **«Entrega del paz y salvo»**, el estado —«Paz y salvo
  entregado» / «Paz y salvo por entregar»—, la fecha cuando la hay, y debajo la única frase que la
  pantalla no enseña sola: «Solo registra la entrega física. No cambia abonos, saldo ni estado de
  pago.» Diana de **44 px**, sin confirmación —se deshace con otro toque—, deshabilitado mientras
  guarda.
* **Es un control de organización, y de nada más.** Independiente del estado de pago, lo abonado, el
  saldo, el precio, la ganancia, el estado de la rifa y los resultados de lotería. Una boleta **Sin
  pagar** puede tenerlo entregado y una **Pagada** puede no tenerlo. **No** es un valor nuevo de
  `inventory_status` ni de `payment_status`: son dos columnas propias.
* **Optimista, pero sin inventar la hora.** El estado se pinta al instante y la fecha se sustituye por
  «Guardando…»: la escribe **PostgreSQL** con su reloj, nunca el navegador. Si falla, el interruptor
  vuelve solo a donde estaba y el error se dice.
* **Indicador en las dos listas de boletas.** En escritorio, un icono dentro de la celda «Cliente»
  —con `title` y nombre accesible, el mismo mecanismo que ya usan las otras celdas de esa tabla—,
  así que **la tabla no gana ninguna columna ni un píxel de ancho**;
  en el teléfono, icono y palabra corta en la fila de estados, **sin añadir una línea a la tarjeta**.
  Funciona en el listado, al buscar por número, al buscar por cliente, al paginar y al filtrar. Una
  boleta sin vender no enseña nada.
* **El portal administrativo lo ve en modo lectura.** Estado, tipo de registro —manual o carga
  inicial— y, solo si es manual, la fecha. **Sin interruptor**, y la RPC tampoco se lo deja invocar:
  registrar una entrega que no hicieron no significaría nada.
* **Un registro de la carga inicial no enseña ninguna fecha.** Dice «Marcado como entregado al activar
  esta función. La fecha real de entrega no estaba registrada.» Nunca la fecha de la migración, ni la
  de asignación, ni una calculada. Si se desmarca y se vuelve a marcar, pasa a ser un registro
  **manual** con fecha real.
* **La entrega es del cliente ACTUAL, y lo garantiza la base.** Un disparador la devuelve a pendiente
  al cambiar de cliente (BR-I13) o al liberar la boleta (BR-I14) —también con un `UPDATE` directo, no
  solo desde la aplicación—. Una boleta **anulada** conserva lo que tuviera y deja de ser editable.
  Registrar, corregir a $0 o anular abonos **nunca** lo cambian.
* **Puertas cerradas, todas revalidadas en SQL con la fila bloqueada:** boleta `assigned` con cliente;
  quien llama es el **vendedor dueño** con membresía, perfil y organización activos; la fecha esperada
  sigue siendo la de la fila (bloqueo optimista). Si el valor pedido ya es el actual, **no se escribe
  ni se audita**.
* **`search_tickets` devuelve las dos columnas nuevas**, con su firma de entrada, su `SECURITY
  INVOKER`, sus filtros, su relevancia, su orden, su paginación y sus privilegios **idénticos**. Cero
  consultas nuevas, cero N+1, cero índices y cero cambios financieros.
* **Carga inicial única, dentro de la migración.** Las boletas que ya estaban vendidas quedan
  entregadas y marcadas como heredadas. Las vendidas después empiezan pendientes.

### 2. Pruebas ejecutadas y resultados

`npm run verify` ✅ (`typecheck`, lint **0 errores** y 2 avisos preexistentes de TanStack, **791/791**
unitarias en 47 archivos, `build`). `npm run test:db` **812/812** en 38 archivos, sobre una base
recién sembrada con `0049` aplicada; la línea base antes de tocar nada era **779/779** en 37. La suite
nueva de base de datos, **33/33**, se ejecutó **tres veces seguidas** sobre la misma base para
comprobar que se limpia sola. E2E de esta tanda **14/14** (10 escritorio + 4 móvil), y **suite
completa 536/539** (26,9 min) tras `db:reset` + `seed:local` — antes 521/525—, con **las 14 nuevas
en verde dentro de la corrida completa**.

**Los 3 fallos son ajenos y está comprobado, no supuesto.** La suite se corrió **dos veces**: la
primera dio 534/538 con los **cuatro** de D-169; la segunda, 536/539 con **tres**, porque las dos de
`back-navigation` **dejan de fallar con `.next/dev` caliente** —que es exactamente lo que las
identifica como **I-075**; aislada y en caliente, `:25` pasa dos veces seguidas en 3,9 s y 4,3 s—.
De los tres que quedan, dos son de acumulación por orden de ejecución: `reports` (D-150) y
`ventas-por-fecha`, este con **exactamente la misma cifra que D-168 y D-169** (`< 26` vs `58`), lo
que demuestra que las suites nuevas no aportaron ni una venta. El tercero,
`catalogo-publico-movil.spec.ts:103`, es **intermitente y ajeno**: falló solo en la segunda corrida,
repetido el archivo entero da **15/15**, y este trabajo **no toca ni un archivo** del catálogo
público.

**La consola queda limpia**, y lo comprueba la suite en vez de una revisión a mano: un agente no
puede entrar a la aplicación —escribir una contraseña en un formulario queda fuera de lo que puede
hacer—, así que una de las pruebas nuevas recoge `console.error` y `pageerror` mientras recorre las
tres superficies con sesión real y exige la lista vacía.

Los errores encontrados por el camino —incluidos **dos del producto** que sí habrían llegado a
producción: la función de disparador ejecutable por `PUBLIC` y el estado que no se reiniciaba al
cambiar el dato desde fuera— están en `TEST_RESULTS.md`.

### 3. Migraciones

| Archivo | Qué hace |
|---|---|
| `0049_ticket_clearance_receipt.sql` | **Aplicada al proyecto real el 2026-09-05**, tras el respaldo `Rifas-backups/2026-09-05-pre-0049/`. Añade a `tickets` las columnas `clearance_receipt_delivered_at` (`timestamptz`) y `clearance_receipt_assumed_delivered` (`boolean not null default false`), con dos CHECK de coherencia; el disparador `tickets_reset_clearance_receipt`, que devuelve la entrega a pendiente al cambiar de cliente o volver a `available`; la RPC `set_ticket_clearance_delivery(uuid, boolean, timestamptz)` (`SECURITY DEFINER`, `search_path` fijo, `FOR UPDATE`, `EXECUTE` revocado de `public`/`anon` y concedido a `authenticated` y `service_role`); recrea `search_tickets` con las dos columnas más y le restituye sus privilegios; y ejecuta **una sola vez** la carga inicial sobre las boletas ya vendidas. Sin índices nuevos |
| `0050_seller_whatsapp_invite.sql` | **NO aplicada al proyecto real.** Aditiva: no toca ninguna tabla, política, función, enum ni restricción existente. Añade a `memberships` las columnas `whatsapp_group_url` (`text`), `whatsapp_use_custom_message` (`boolean not null default false`) y `whatsapp_custom_message` (`text`), con tres CHECK —formato del enlace, coherencia del interruptor y longitud del mensaje—; y la RPC `set_seller_whatsapp_settings(text, boolean, text)` (`SECURITY DEFINER`, `search_path` fijo, `EXECUTE` revocado de `public`/`anon` y concedido a `authenticated` y `service_role`), que **no recibe identificador de vendedor** y escribe solo esas tres columnas de la fila de quien llama. Sin índices nuevos, sin disparadores nuevos y sin carga inicial: las tres columnas nacen nulas o en `false`, así que aplicarla no cambia el comportamiento de nadie hasta que un vendedor entre a «Configuración» y guarde su grupo. La auditoría la cubre `audit_memberships`, que ya existía |

### 4. Variables de entorno

Ninguna nueva.

### 5. Problemas que permanecen

Los de siempre: I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-030, I-024, I-021, I-023,
I-059, I-060. Ninguno nuevo.

### 6. Lo que debe revisar el siguiente agente

0. **`0049` YA ESTÁ en el proyecto real** (2026-09-05) y `a337d6e` desplegado. Es inmutable:
   cualquier ajuste sobre esas columnas, ese disparador o esa función es una migración nueva. Y **la
   carga inicial ya corrió sobre los datos reales: 750 boletas marcadas**; no se repite.
1. **La CARGA INICIAL solo deja rastro donde hay boletas vendidas antes de aplicar la migración.** En
   una base local recién reiniciada afecta a **cero filas**, porque `db:reset` aplica las migraciones
   y el seed vende después. No es un fallo: quien quiera verla actuar, que ejecute E13-09, que lee la
   sentencia del propio archivo `0049` y la corre en una transacción revertida.
2. **La marca heredada NO es un segundo estado.** «Entregado» es «entregado» venga de donde venga; lo
   que `assumed_delivered` dice es **de dónde salió la fecha**. Ningún texto puede presentar la fecha
   técnica de la migración como la de una entrega real.
3. **El paz y salvo NO toca dinero, y esa es la regla que hay que defender.** Si aparece una consulta
   de `paid_amount`, `payment_status` o `sale_price` dentro de este camino, algo se torció.
4. **`tickets_update_seller` no se amplía.** La escritura va por la RPC precisamente para no abrir el
   precio, el cliente y las fechas de toda boleta vendida.
5. **Toda función nueva nace ejecutable por `PUBLIC`** (I-020, I-078), y las *default privileges* de
   `0015` y `0032` no alcanzan a lo que se cree después. Pasó aquí con la función de disparador y lo
   cazaron las dos comprobaciones de catálogo. Revócalo explícitamente.
6. **El `ClearanceReceiptField` necesita su `key`.** Guarda estado sembrado de las props, y el dato
   cambia también sin tocarlo. Sin `key`, la pantalla dice «entregado» sobre una fila que ya no lo
   está.
7. **Solo el vendedor dueño** puede marcarlo. Dueño y Administrador lo consultan; el vendedor padre no
   puede sobre la boleta de su equipo (D-092).
8. **No hay etiqueta `fase-N`**: es mantenimiento.

---

## Mantenimiento post-9 — liberar una boleta vendida (D-169, BR-I14, 2026-09-05)

Autorizado expresamente por el dueño. Cubre el caso en que **el cliente desiste antes de abonar
nada**: hasta hoy la boleta se quedaba «vendida» a alguien que ya no la quiere, y la única salida
dentro de la aplicación era **anularla**, que quema sus dos números para el resto de la rifa
(BR-N08). Migración **`0048`**, **aplicada al proyecto real y desplegada el mismo día**, con la
migración por delante del despliegue.

### 1. Funcionalidades implementadas

* **«Liberar boleta» en el detalle de la boleta, en los dos portales.** El botón vive junto a
  «Cambiar cliente», **debajo** de la tarjeta del cliente y **fuera** de su enlace. En el teléfono
  los dos van uno debajo de otro, a lo ancho y con sus 44 px; desde `sm` comparten fila.
* **Un diálogo de confirmación, montado sobre `ConfirmDialog`.** Dice la consecuencia —«Dejará de
  estar asignada a {nombre} y volverá a quedar disponible para venderla otra vez. Se borran el precio
  y la fecha de esta venta; los números, el vendedor y la rifa no cambian.»—, enseña el **número
  diario**, el **número semanal** y el **cliente actual**, y pide el **motivo de la liberación**. Dos
  salidas: «Cancelar» y «Confirmar liberación», que dice «Liberando...» mientras trabaja. **No es
  destructivo**: la boleta vuelve al inventario y se puede vender otra vez.
* **Deshace la venta entera, en una sola sentencia.** `inventory_status` a `available` y a `null`
  `client_id`, `sale_price`, `base_price`, `sale_date` y `assigned_at`. Conserva vendedor,
  organización, rifa, los dos números, `internal_code`, `paid_amount` y los datos de creación y
  aprobación.
* **Liberar no es anular ni eliminar.** La combinación de números **sigue siendo suya** y la boleta
  se vuelve a vender por el flujo normal, que copia otra vez el precio vigente de la rifa (BR-P03).
* **Puertas cerradas, todas revalidadas en SQL con la fila bloqueada:** boleta `assigned` con
  cliente; quien llama es su vendedor o personal de la organización; el cliente esperado sigue
  siendo el de la fila (bloqueo optimista); **rifa activa**; **cero** filas en `payment_allocations`
  —anulados y corregidos a $0 incluidos— y **cero** en `lottery_ticket_matches`; motivo de 5
  caracteres o más.
* **Donde no se puede, se explica, y con UNA sola frase.** Los abonos y la coincidencia de lotería
  cierran las **dos** acciones de la tarjeta, así que sus avisos de D-168 se ensancharon para
  nombrarlas juntas; la rifa cerrada tiene el suyo y convive con «Cambiar cliente», que ahí sí se
  puede. Una boleta sin vender —o anulada— no enseña ni botones ni aviso.
* **No crea ningún aviso ni mueve ninguna comisión.** `notify_ticket_sold` exige la transición **a**
  `assigned`; `recalc_seller_commission` cuenta boletas `payment_status = 'paid'`, y una boleta sin
  abonos no contaba antes ni cuenta después.
* **La página no consulta nada nuevo.** `getTicketDetail` ya traía `hasPaymentHistory`,
  `hasLotteryMatch` y `raffleStatus`.

### 2. Pruebas ejecutadas y resultados

`npm run verify` ✅ (`typecheck`, lint **0 errores** y 2 avisos preexistentes de TanStack, **772/772**
unitarias, `build`). `npm run test:db` **779/779** en 37 archivos, sobre una base recién sembrada con
`0048` aplicada; la línea base antes de tocar nada era **754/754** en 36. La suite nueva de base de
datos, **25/25**, se ejecutó **tres veces seguidas** sobre la misma base para comprobar que se limpia
sola. E2E de esta tanda **9/9** (7 escritorio + 2 móvil) y suite completa **521/525** (29,1 min).

**Los 4 fallos de la suite completa son ajenos y preexistentes, y se comprobó.** Dos son **I-075**
—`back-navigation.spec.ts:25` y `:97`, agotando 60 s en la primera navegación a cada detalle de
boleta con `.next/dev` borrado—, y **repetidos en caliente con base recién sembrada dan 9/9 en
35,8 s**. Los otros dos son de acumulación por orden de ejecución: `reports.spec.ts` (ya registrado
en D-150) y `ventas-por-fecha.spec.ts`, este último con **exactamente la misma cifra que registró
D-168** (`< 26` vs `58`). Además se comprobó de forma directa que las suites nuevas **no dejan
rastro**: contando antes y después de ejecutarlas sobre una base recién sembrada, las ventas de hoy
(8), los clientes (6) y las boletas (36) quedan **idénticos**.

Los seis errores encontrados por el camino —tres de las pruebas nuevas, dos de la interfaz que **sí**
habrían llegado a producción y uno del propio agente al ejecutar las pruebas— están en
`TEST_RESULTS.md`.

### 3. Migraciones

| Archivo | Qué hace |
|---|---|
| `0048_release_ticket_client.sql` | Añade `release_ticket_client(uuid, uuid, text)`: `SECURITY DEFINER`, `search_path` fijo, bloquea la boleta con `FOR UPDATE`, revalida los siete requisitos de BR-I14, escribe seis columnas de `tickets` en una sola sentencia y audita `ticket.release_client` con el motivo y los valores anteriores. `EXECUTE` revocado de `public` y `anon`, concedido a `authenticated` y `service_role`. **Aditiva**: no altera ninguna tabla, política, disparador ni función existente. **Aplicada al proyecto real el 2026-09-05**, tras el respaldo `Rifas-backups/2026-09-05-pre-0048/`. No contiene ninguna sentencia de datos |

### 4. Variables de entorno

Ninguna nueva.

### 5. Problemas que permanecen

Los de siempre: I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-030, I-024, I-021, I-023,
I-059, I-060. Ninguno nuevo.

### 6. Lo que debe revisar el siguiente agente

1. **`0048` YA ESTÁ en el proyecto real** (2026-09-05) y `c1f2dfc` desplegado. Es inmutable:
   cualquier ajuste sobre esa función es una migración nueva. Y si vuelve a haber una migración de la
   que dependa el código servido, **la migración va primero** —así se hizo aquí—: al revés, la
   pantalla enseña «Liberar boleta» y el botón de confirmar falla hasta que termina el despliegue.
2. **Liberar, anular y eliminar son tres cosas distintas.** Liberar devuelve la boleta al inventario
   con sus mismos números; anular la retira para siempre y **reserva** esa combinación (BR-N08);
   eliminar borra una boleta que nunca se vendió (BR-B05). Ni el código ni los textos pueden
   mezclarlos.
3. **La rifa activa es la ÚNICA diferencia con BR-I13**, y es deliberada: liberar devuelve la boleta
   al inventario para volver a venderla —acto comercial (BR-R08)—; corregir el cliente repara una
   identidad ya escrita y por eso se permite con la rifa cerrada.
4. **No uses `paid_amount` para decidir si una boleta «tiene pagos»**: vuelve a cero al anular.
5. **El aviso de por qué no se puede se escribe una vez por CAUSA, no una por acción.** Lo compone
   `ticketClientNotice` en `features/tickets/release-ticket.ts`, reutilizando `reassignBlockedReason`.
6. **La ranura `action` de `ClientLinkCard` la llena `TicketClientActions`**, no un diálogo suelto. Y
   la página pregunta antes por `hasTicketClientActions`: un elemento de React siempre es «verdadero»
   aunque no pinte nada, y una boleta **anulada** conserva su cliente sin tener nada que ofrecer.
7. **No hay etiqueta `fase-N`**: es mantenimiento.

---

## Mantenimiento post-9 — corregir el cliente de una boleta vendida (D-168, BR-I13, 2026-09-03)

Autorizado expresamente por el dueño. Es la funcionalidad que faltaba para un error que **ya ocurrió
en producción** y hubo que arreglar por SQL a mano (`TEST_RESULTS.md`, «Corrección operativa», boleta
7616 / 1891, 2026-08-29). Migración **`0047`**, **solo aplicada en local**: no se ha tocado el
proyecto real ni se ha desplegado nada.

### 1. Funcionalidades implementadas

* **«Cambiar cliente» en el detalle de la boleta, en los dos portales.** El botón vive **debajo** de
  la tarjeta del cliente y **fuera** de su enlace (`ClientLinkCard` gana una ranura `action`). Mide
  44 px de alto en el teléfono y lleva texto visible junto al icono.
* **Un diálogo, dos portales.** Dice quién tiene la boleta ahora, pide el motivo, y deja elegir un
  cliente existente —con el buscador remoto de siempre— o **crear uno nuevo sin salir**. Antes de
  confirmar escribe a quién va a pasar. El botón final dice «Cambiar cliente»; el de la pestaña
  nueva, «Crear cliente y cambiar».
* **Solo cambia el cliente, y se dice.** «Solo cambia el cliente: el precio, la fecha de venta y los
  números de la boleta siguen igual.» No pasa por `available`, no repite el aviso de venta al equipo
  y no toca ninguna otra columna.
* **La cartera se acota en el servidor.** Solo se ofrecen clientes del **vendedor de la boleta**, lo
  cual importa sobre todo en el portal administrativo, donde la RLS deja ver los de toda la
  organización. Cuando el personal crea el cliente desde el diálogo, nace en la cartera de ese
  vendedor, no a nombre de quien administra.
* **Donde no se puede, se explica.** Con abonos en el historial —incluidos los anulados y los
  corregidos a $0— y con una coincidencia de lotería, el botón no aparece y en su lugar va el motivo.
  Una boleta sin vender no enseña ninguna de las dos cosas.
* **Concurrencia.** La pantalla manda a quién creía que pertenecía la boleta; con la fila bloqueada,
  una corrección más reciente no se pisa.

### 2. Pruebas ejecutadas y resultados

`npm run verify` ✅ (`typecheck`, lint **0 errores** y 2 avisos preexistentes de TanStack, **749/749**
unitarias, `build`). `npm run test:db` **754/754** en 36 archivos, sobre una base recién sembrada con
`0047` aplicada; la línea base antes de tocar nada era **731/731** en 35. La suite nueva de base de
datos, **23/23**, se ejecutó **tres veces seguidas** sobre la misma base para comprobar que se limpia
sola. E2E de esta tanda **11/11** (9 escritorio + 2 móvil) y suite completa **514/516**.

**Los 2 fallos de la suite completa son ajenos y preexistentes, y se comprobó.** Se repitió el
proyecto de escritorio sobre una base recién sembrada **excluyendo las dos suites nuevas**: 388/390,
con los **mismos** dos fallos y la **misma** cifra. Son `reports.spec.ts` —el de orden de ejecución
que ya registró D-150— y `ventas-por-fecha.spec.ts`, que asume menos de 26 ventas del día y encuentra
58 porque media docena de suites venden boletas fechadas hoy. Detalle, y el desglose que demuestra
que ninguna de esas 58 es de este trabajo, en `TEST_RESULTS.md`.

Los siete errores encontrados por el camino —seis de las pruebas nuevas y uno de higiene de la suite
que **sí** rompía dos pruebas ajenas— están en `TEST_RESULTS.md`. Ninguno era del producto.

### 3. Migraciones

| Archivo | Qué hace |
|---|---|
| `0047_reassign_ticket_client.sql` | Añade `reassign_ticket_client(uuid, uuid, uuid, text)`: `SECURITY DEFINER`, `search_path` fijo, bloquea la boleta con `FOR UPDATE`, revalida los siete requisitos de BR-I13, escribe **solo** `tickets.client_id` y audita `ticket.reassign_client` con el motivo. `EXECUTE` revocado de `public` y `anon`, concedido a `authenticated` y `service_role`. **Aditiva**: no altera ninguna tabla, política, disparador ni función existente. **Aplicada al proyecto real el 2026-09-03**, tras el respaldo `Rifas-backups/2026-09-03-pre-0047/`. No contiene ninguna sentencia de datos |

### 4. Variables de entorno

Ninguna nueva.

### 5. Problemas que permanecen

Los de siempre: I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-030, I-024, I-021, I-023, I-059,
I-060. Ninguno nuevo.

### 6. Lo que debe revisar el siguiente agente

1. **`0047` YA ESTÁ en el proyecto real** (2026-09-03) y `43a1695` desplegado. Es inmutable:
   cualquier ajuste sobre esa función es una migración nueva. Y si vuelve a haber una migración de la
   que dependa el código servido, **la migración va primero** — al revés, la pantalla enseña «Cambiar
   cliente» y el botón de confirmar falla hasta que termina el despliegue.
2. **No confundas BR-I12 con BR-I13.** El disparador de `0004` mira pagos **activos** y sigue puesto;
   la RPC de `0047` exige **cero filas** en `payment_allocations`. Cambiar una no cambia la otra.
3. **No uses `paid_amount` para decidir si una boleta «tiene pagos»**: vuelve a cero al anular.
4. **No metas la fecha de venta ni el precio en este diálogo.** Es una corrección de identidad; si
   vuelven a pedirse, deja de distinguirse de una venta nueva, que es lo que D-168 evita.
5. **`ClientOptionsPicker` lo comparten dos diálogos.** Un cambio ahí toca también la venta de
   boletas.
6. **No hay etiqueta `fase-N`**: es mantenimiento.

---

## Mantenimiento post-9 — rediseño del recuadro de loterías del Panel (D-167, 2026-09-03)

Autorizado expresamente por el dueño. Es un **rediseño de presentación**: el servicio de resultados,
el algoritmo de coincidencia, la frecuencia de actualización y el reparto de sorteos quedan intactos
por encargo explícito. **Ya en producción** el mismo día: sin migración —no hay SQL nuevo, así que no
hubo respaldo ni `db push`—, `b91b00b` desplegado y el build servido verificado.

### 1. Funcionalidades implementadas

* **Dos tarjetas en vez de una columna apilada.** Azul lo que va a jugarse —rótulo del día, lotería,
  sorteo, fecha y la **hora** como dato grande— y verde lo ya jugado —el **número mayor** enorme y la
  franja de coincidencias con las boletas—. Dos columnas desde `lg`, una debajo de otra por debajo;
  cuando solo una tiene contenido, ocupa el ancho entero.
* **El rótulo del día se calcula** (`relativeDayLabel`): «Hoy», «Ayer», «Mañana» o el día de la
  semana, contra el día de Bogotá. Debajo va siempre la fecha completa.
* **La hora grande solo se escribe si el sorteo no ha jugado.** Pasada la hora oficial, la tarjeta
  dice «Resultado pendiente», que es la misma condición que ya traía `pendingCopy`.
* **Título nuevo: «Resultados y próxima lotería».** Pie discreto: «Actualizado automáticamente cada
  día».
* **Se retira de la vista la hora de la última verificación.** **No** se retira la línea de
  procedencia —«Fuente oficial» / «Verificado por N fuentes»—, que es obligatoria (D-162, BR-L26) y
  se escribe al pie de la tarjeta que tiene número.
* **El hueco de espera tiene ahora la forma de las dos tarjetas**, en la misma rejilla y con el mismo
  `lg`: con uno solo, la mitad derecha del recuadro aparecería de golpe.

**Lo que NO cambió:** `buildLotteryDashboard` (qué sorteo es «hoy», cuál el último confirmado, qué
avisos de la semana salen), `getLotteryDashboard`, el matching en PostgreSQL, los avisos, la RLS de
`lottery_ticket_matches`, el límite de Suspense de D-155 y el resto del Panel.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npm run verify` | ✅ typecheck · lint **0 errores** (2 avisos preexistentes del compilador de React, en otros archivos) · **731/731** unitarias · build |
| `npx vitest run tests/unit/lottery-*` | ✅ tras corregir la prueba de streaming (ver abajo) |
| Comprobación en la aplicación real | ✅ dos sorteos sembrados en local (Bogotá hoy 23:15 programado; Meta de ayer con 1719 confirmado): dos columnas a 1.400 px, una a 375 y 320 px, **0 px de desborde** a 320, modo oscuro correcto, y la variante «con boletas coincidentes» revisada. Las filas sembradas se borraron al terminar |
| `npx playwright test` (loterías y panel del vendedor) | ✅ **26/26** tras `db:reset` + `seed:local`: `loterias-panel` 9/9 y `catalogo-panel` 15/15 en escritorio, `loterias-panel-movil` **2/2** en móvil |

**Errores encontrados y corregidos.** `lottery-panel-streaming.test.tsx` fallaba: comprobaba que el
contenido principal viajara en **el primer trozo** del flujo, y el hueco nuevo —dos tarjetas en vez
de cuatro barras— parte el armazón en dos trozos. La promesa de esa prueba es de **tiempo**, no de
troceado, así que ahora corta el armazón **por contenido** (todo lo que sale antes del recuadro
resuelto). Las tres pruebas end-to-end que se anclaban al encabezado «Último resultado» se anclan
ahora a `data-slot="lottery-draw-upcoming"` y `data-slot="lottery-draw-result"`, que es lo que de
verdad querían comprobar.

**Prueba móvil nueva.** `loterias-panel-movil.spec.ts` tenía una sola prueba y no sembraba ningún
sorteo: medía el recuadro **vacío**. Se añadió una segunda que, con un resultado de ayer y un sorteo
de mañana, comprueba a 320 px que las dos tarjetas **se apilan en una columna**, que el número de
cuatro cifras cabe dentro de su tarjeta y que nada desborda. Se verificó que **muerde**: forzando
`grid-cols-2` en el teléfono, falla. Los ayudantes de fixtures se extrajeron a
`tests/e2e/lottery-fixtures.ts`, compartidos por las dos suites, para no acabar con dos prefijos que
limpiar.

### 3. Migraciones

**No aplica.** Ni una línea de SQL.

### 4. Variables de entorno

**No aplica.** Ninguna nueva.

### 5. Problemas reales que permanecen

Los de siempre: I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-024, I-021, I-023, I-030. Este
cambio no abre ninguno nuevo.

### 6. Lo que debe revisar el siguiente agente

1. **No devuelvas los encabezados «Próximo sorteo» / «Último resultado».** El primero es falso en
   cuanto el sorteo de hoy ya jugó y sigue sin resultado, que es el caso más frecuente entre las
   23:00 y la publicación.
2. **La línea de procedencia no es adorno.** Quitar «Fuente oficial» / «Verificado por N fuentes»
   rompe D-162 y BR-L26; lo que se retiró es la **hora** de verificación.
3. **No escribas «ganador»** en `LOTTERY_DASHBOARD_COPY`: hay una prueba que recorre todos sus
   valores (BR-L15). El encargo pedía «Número ganador» y se conservó «Número mayor».
4. **En la prueba móvil el sorteo que viene es el de MAÑANA, no el de hoy**: uno de hoy deja de
   tener hora futura al pasar su instante oficial y la prueba dependería del reloj.
5. **No hay etiqueta `fase-N`** ni migración: bastan push y despliegue.

---

## Mantenimiento post-9 — un abono vigente se corrige a $0 (D-158, 2026-09-01)

Autorizado expresamente. Nace de un caso real: un vendedor aplicó un abono a la boleta equivocada y,
como el sistema no admitía el cero, **tuvo que dejarlo en $1**. **Ya en producción** el mismo día:
`0042` aplicada tras respaldo, `ef7bf62` desplegado y el build servido verificado.

### 1. Funcionalidades implementadas

* **Editar un abono vigente admite $0** (BR-F16, BR-F17). La boleta queda como si ese abono no se
  hubiera registrado: `paid_amount`, saldo pendiente y estado de pago se recalculan con los
  disparadores de siempre, y la ganancia del vendedor también (BR-G01, BR-G06).
* **Nada se borra.** La asignación se queda en el historial valiendo $0, con su fecha, su método y
  quién la registró, y **se puede volver a subir**. Un pago cuyas asignaciones quedan todas en cero
  tiene `total_amount = 0` y **sigue vigente**: eso lo distingue de uno anulado, que no se reactiva.
* **Crear un abono de $0 sigue prohibido** (BR-F03), ahora también por un disparador `BEFORE INSERT`
  en las dos tablas, para que la base lo garantice aunque alguien se salte la RPC.
* **Los negativos siguen rechazados en las cuatro capas**: Zod, RPC, `CHECK` de fila y disparador.
* **Texto nuevo bajo el campo**: «Con $0 el abono deja de contar en la boleta. Queda en el
  historial.», y el campo vacío dice «Escribe el valor» en lugar de «$0».

### 2. Pruebas ejecutadas y sus resultados

| Comando | Resultado |
|---|---|
| `npm run db:reset` + `npm run seed:local` | ✅ `0042` aplica limpia |
| `npm run test:db` | ✅ **676/676** (33 archivos), con **9 pruebas nuevas** de la corrección a cero |
| `npm run test` | ✅ **648/648** (41 archivos) |
| `npm run lint` | ✅ 0 errores, 2 avisos preexistentes |
| `npx tsc --noEmit` y `npm run build`, sobre el árbol versionado | ✅ 0 errores |
| `playwright … payments.spec.ts` (escritorio) | ✅ **36/36**, con la prueba nueva de $0 |
| `playwright … abono-desde-boleta-movil.spec.ts` (móvil) | ✅ **4/4** |
| Comprobación en navegador con sesión de vendedor | ✅ Abonada 33 % → **Sin pagar 0 %**, abono en el historial en $0, consola limpia |

**Errores encontrados: ninguno en el código nuevo.** Sí uno de entorno, ajeno: **`npm run verify` no
llega a pasar en local** porque `tsconfig.json` compila también `build/etapa6/`, los guiones de sonda
de la etapa 6/6 —ignorados por Git, con 11 errores de tipos—. Se verificó con un `tsconfig` temporal
que excluye `build/`, restaurado después. **No afecta a CI ni a producción.** Queda como **I-093**.
Detalle en `TEST_RESULTS.md`.

### 3. Migraciones que existen

Son **42**. La nueva:

| Archivo | Qué hace |
|---|---|
| `0042_payment_allocation_zero.sql` | Los `CHECK` de fila de `payments.total_amount` y `payment_allocations.amount` pasan a `>= 0`; dos disparadores `BEFORE INSERT` conservan el `> 0` del alta (BR-F03); `update_payment_allocation` acepta cero y rechaza el negativo con un mensaje propio. **Aplicada al proyecto real el 2026-09-01**, tras el respaldo `Rifas-backups/2026-09-01-pre-0042/`. No escribe ni una fila |

### 4. Variables de entorno requeridas

Ninguna nueva.

### 5. Problemas reales que permanecen

**I-093** (nuevo): `npm run verify` no pasa en local por `build/etapa6/`; el árbol versionado sí
compila. Los anteriores siguen igual: I-092, I-091, I-090, I-087, I-086, I-077, I-074, I-075, I-068,
I-062, I-063, I-024. Sin relación con este trabajo.

### 6. Qué debe revisar el siguiente agente

1. **`0042` ya está aplicada en los dos entornos** y `ef7bf62` desplegado. Nada pendiente de promover.
2. **El abono de $1 que existe en producción no se tocó** — es exactamente **uno**, comprobado tras
   aplicar. Es un dato real. Con el cambio ya desplegado, el propio vendedor puede dejarlo en $0
   desde la pantalla; hacerlo por migración requiere autorización expresa.
3. **Falta una comprobación humana:** editar un abono a $0 **desde la pantalla en producción**. Vive
   tras el inicio de sesión y un agente no entra con cuenta real (I-066).
4. **BR-F03 ya no es «cero prohibido» a secas.** Distingue alta de corrección. Si tocas la validación
   de importes, lee BR-F03, BR-F16, BR-F17 y D-158 antes.

---

## Mantenimiento post-9 — fuentes alternativas bajo consenso (2026-09-02)

Autorizado expresamente, incluido levantar en parte BR-L17 y, después, la promoción a producción.
**`0045` aplicada al proyecto real y `759d541` desplegado** el 2026-09-02, tras respaldo verificado.

### 1. Funcionalidades implementadas

| Bloque | Qué quedó |
|---|---|
| Fuentes alternativas | Cuatro declaradas, con **allowlist propia** que no se mezcla con la oficial. Paga Todo queda **bloqueada** (403 de Cloudflare, I-093) y las otras tres son utilizables |
| Lectores | Uno por fuente, anclados a la fila o tarjeta de la lotería. Descartan la tabla «DEMORADOS - PEPAS» de Perlatodo, que publica cifras que **no** son premios mayores |
| Consenso | Un número se confirma solo si **dos dominios distintos** coinciden. Una fuente no confirma; dos números con dos fuentes cada uno es conflicto |
| Persistencia | `lottery_source_observations` y `record_lottery_observations` (`0045`), con `UNIQUE (schedule_id, source_id)` |
| Recuperación | `lottery_sync_runs.strategy`: los intentos se cuentan por sorteo **y** estrategia, así que los sorteos que agotaron los seis intentos oficiales vuelven a ser elegibles **sin borrar la bitácora** |
| Panel | Dice **«Verificado por 2 fuentes»** cuando el número no vino de la autoridad. Misma lectura local, mismas dos consultas, mismo Suspense y mismo plazo |

### 2. Pruebas ejecutadas y sus resultados

Detalle en [`TEST_RESULTS.md`](TEST_RESULTS.md). `npm run test` **722/722**, `npm run test:db`
**725/725**, `npm run verify` ✅. Tres suites nuevas (21 + 15 + 8). Un tick real contra las fuentes
reales confirmó Cruz Roja 3169 → **7132** y Cundinamarca 4818 → **3478** gastando **6 descargas
exactas**; el segundo resolvió Bogotá 2861 → **7280**. Cinco errores encontrados y corregidos, todos
registrados.

### 3. Migraciones que existen

**`0045_lottery_source_observations.sql`** — tabla de observaciones, `strategy` en
`lottery_sync_runs`, `alternative_consensus` como tipo de fuente y la RPC de consenso. **Aplicada al
proyecto real el 2026-09-02**; son 45 migraciones.

### 4. Variables de entorno requeridas

Sin cambios.

### 5. Problemas reales que permanecen

| Problema | Impacto |
|---|---|
| **Cundinamarca 4817 sigue pendiente** | Solo una fuente publica ese sorteo del 24 de agosto, así que el consenso no se alcanza. **Es el comportamiento correcto**, no un fallo: sale de la ventana de 10 días el 2026-09-03 |
| **I-093** — Paga Todo bloqueada | Ninguno en la práctica: el consenso se logra con las otras tres |
| **I-086, I-087, I-091** mitigadas, no resueltas | Las tres fuentes oficiales siguen sin poder leerse. Lo que cambia es que ya no se depende de ellas |
| Un premio grande | Conviene contrastar con el acta oficial: «Verificado por 2 fuentes» no es la autoridad |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Que `0045` sigue sin aplicarse al proyecto real** y que los cron pueden estar activos: el código
   desplegado hoy **no** tiene esta vía, así que no hay riesgo, pero desplegar sin aplicar la
   migración sí lo tendría.
2. Los pasos manuales del informe de D-162 y `DEPLOYMENT.md` §2.2.
3. Que las cuatro fuentes siguen respondiendo: son sitios de terceros y su maquetación cambia.

---

## Mantenimiento post-9 — observación de los sorteos reales, etapa 6/6 (2026-09-01)

Autorizado expresamente. **Auditoría de solo lectura**: no se disparó ningún tick, no se desplegó, no
se aplicó ninguna migración y no se escribió ni una fila en producción. Última etapa del encargo de
corrección de loterías; **se repite después de cada ventana de publicación**.

### 1. Funcionalidades implementadas

**Ninguna.** Esta etapa observa; no cambia el producto. Ni una línea de código de la aplicación.

### 2. Pruebas ejecutadas y sus resultados

Detalle completo en [`TEST_RESULTS.md`](TEST_RESULTS.md), sección «etapa 6/6».

| Comprobación | Resultado |
|---|---|
| Las diez suites unitarias de loterías | **154/154 ✅** |
| Las seis fuentes oficiales, con el adaptador real | Cruz Roja **4939**, Medellín **2608** y Boyacá **7660** iguales dígito a dígito a lo guardado; Meta **8134** legible desde Colombia pero no desde Vercel; Bogotá `source_blocked`; Cundinamarca `scanned_document` |
| Cronograma contra CNJSA | El consolidado vigente sigue siendo `idFile=309186`, el mismo `source_url` de las 312 programaciones |
| Cron de Vercel | 10 jobs, ninguno `(disabled)`, con los horarios de `vercel.json` |
| Código servido en producción | Identificador `956d5c2c6c7d` → corre **`f9c6e49`**. 0 secretos en 1.035 KB |
| `/api/lottery/sync` | **401** sin secreto y **401** con un Bearer incorrecto |
| Panel con la RLS real | Dueño 27 programaciones, vendedor 27, anónimo `permission denied` |
| El Panel no consulta internet | Grafo de imports de las dos páginas: **0** módulos que alcancen la descarga, **0** que llamen a `fetch()` |
| Plan de la ventana del Panel | **1,13 ms** (línea base 0,406 ms; presupuesto de la prueba, 200 ms). Mismo plan e mismas 27 filas |
| Tiempo de servidor | `/login` 176–209 ms, `/denied` 119–218 ms: dentro de la banda de D-156 |

**Errores encontrados: ninguno en el producto.** Dos hallazgos de otra clase, los dos escritos:
**I-092** (un sorteo superado en la portada ya no es recuperable) y el aviso engañoso de
`vercel crons ls` sobre «cambios locales pendientes», que es un artefacto del CLI.

### 3. Migraciones que existen

**Ninguna nueva.** Siguen siendo **41**, la última `0041`, todas aplicadas al proyecto real.

### 4. Variables de entorno requeridas

Sin cambios. Confirmado con `vercel env ls production` (que muestra el nombre y nunca el valor):
`CRON_SECRET`, las tres de Supabase y `NEXT_PUBLIC_SITE_URL`. **`LOTTERY_SYNC_SECRET` no existe**, así
que no hay dos secretos que puedan discrepar. **`TZ` tampoco está declarada, y no hace falta**: todas
las conversiones de fecha fijan `America/Bogota` explícitamente (D-157.d, I-049 acotado).

### 5. Problemas reales que permanecen

| Problema | Impacto |
|---|---|
| **Ningún cron ha disparado todavía** | Las 7 corridas de `lottery_sync_runs` son las del tick manual de D-156. El ciclo **automático** aún no está demostrado. Los diez jobs se reactivaron después de las ventanas diurnas del 2026-09-01; el primero natural es a las **22:20 Bogotá** |
| **I-091** — el Meta bloquea a la IP de Vercel | Los miércoles hay que mirar su resultado a mano |
| **I-086** — actas de Cundinamarca escaneadas | Los lunes, a mano |
| **I-087** — Bogotá tras Cloudflare y Turnstile | Los jueves, a mano |
| **I-092** — ventana de captura de las portadas | Un sorteo no capturado a tiempo queda sin resultado para siempre. Ya pasó con **Boyacá 4638** |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **`lottery_sync_runs`**: si hay corridas posteriores a las 14:30 del 2026-09-01, el programador ya
   disparó solo y esa es la comprobación que faltaba. Si sigue en 7, **no ha entrado ninguno** y hay
   que averiguar por qué antes de cualquier otra cosa.
2. **El sorteo de la Cruz Roja 3169** (2026-09-01, 22:55): es el primer ciclo entero observable
   —sorteo, tick de las 23:20, resultado, coincidencias, aviso y Panel—.
3. **Cundinamarca 4817 y 4818**: que sigan reintentándose y que ninguno agote sus seis intentos sin
   que quede escrito.
4. Los registros de ejecución de Vercel en Hobby duran alrededor de una hora: **la fuente es la
   tabla, no los logs**.
5. `HANDOFF.md` §1.a y las advertencias de D-157.

---

## Mantenimiento post-9 — promoción a producción y primer tick real, etapa 5/6 (2026-09-01)

Autorizado expresamente: respaldo, migración, push, despliegue, reactivación de los cron y un tick
controlado. **Ya en producción.** No se modificó a mano ninguna boleta, cliente, pago, saldo ni
número ganador.

### 1. Funcionalidades implementadas

Ninguna nueva: esta etapa **promueve** lo de las etapas 1 a 4 y lo comprueba con datos reales.

| Bloque | Qué quedó |
|---|---|
| Migración | **`0041`** aplicada al proyecto real tras el respaldo `Rifas-backups/2026-09-01-pre-0041/`. Aditiva, sobre una tabla con 0 filas |
| Despliegue | `145feab` en producción (`dpl_DExUn3Hop2vc3eF1Rn7bUv7bDXiY`), con D-152, D-153, D-154 y D-155 |
| Programador | Los **10 cron** reactivados por el dueño. Ni recreados ni duplicados |
| Primer tick real | El primero que entra autorizado en la historia del módulo. **312 programaciones** oficiales y **3 resultados confirmados** |
| Cundinamarca 4818 | Programación verificada contra CNJSA; acta **publicada pero escaneada** → **pendiente, sin número inventado**. Los cron la reintentan |

### 2. Pruebas ejecutadas y resultados

Antes: `test:db` **667/667**, `verify` ✅ (**646/646** unitarias), `verify:remote` **17/17**,
`db push --dry-run` con una sola migración pendiente. Después: `verify:remote` **17/17** otra vez.
CI **success** en los dos jobs tras relanzar un fallo de infraestructura (`rate limit` al resolver la
CLI de Supabase).

En vivo: 6/6 cabeceras, 0 secretos en 941 KB, 4/4 rutas protegidas en 307, `/sw.js` y el manifiesto
en 200, `/api/lottery/sync` en 401 sin secreto y con secreto incorrecto, e identificador de versión
`f282f0d813a0` encontrado en el JavaScript servido. El tick devolvió **200**.

El detalle completo —las 7 corridas, los planes de consulta, la lectura del Panel con la RLS real,
los cuatro errores encontrados y la comparación financiera— está en `TEST_RESULTS.md`.

### 3. Migraciones

| Archivo | Qué hace |
|---|---|
| `0041_lottery_sync_runs_schedule.sql` | Añade `lottery_sync_runs.schedule_id`, su `check` y su índice parcial, para contar los reintentos **por sorteo** (D-152, BR-L22). **Aplicada al proyecto real el 2026-09-01.** Total: **41** |

### 4. Variables de entorno

Ninguna nueva. Comprobado sin leer ni descargar ningún valor: **`CRON_SECRET` existe** en Production
y **`LOTTERY_SYNC_SECRET` no existe**, así que el handler usa la primera.

### 5. Problemas que permanecen

**I-084 cerrado**: los cron están activos. **Nuevo I-091**: la Lotería del Meta responde desde
Colombia pero **bloquea a la IP de Vercel**, así que en producción **no se confirma sola**; de cuatro
loterías automatizables quedan **tres**. Siguen: I-086 (actas de Cundinamarca escaneadas, confirmado
con el 4818), I-087, I-081, I-090, I-030, I-059, I-060, I-062, I-063, I-068, I-072, I-074, I-075,
I-077, I-024.

### 6. Qué revisar antes de continuar

1. **Mirar los próximos sorteos reales.** Martes Cruz Roja, viernes Medellín y sábado Boyacá deberían
   confirmarse solos; miércoles Meta, jueves Bogotá y lunes Cundinamarca hay que mirarlos a mano
   (`OPERATIONS` §7).
2. **Cundinamarca 4818 tiene 6 intentos y se le agotarán.** Si su acta sigue escaneada, quedará
   pendiente para siempre y sale de la ventana de 10 días el 2026-09-10.
3. **`TZ` no está en las variables de Production** aunque `DEPLOYMENT` §3.1 la dé por puesta. No
   cambia el comportamiento —Vercel corre en UTC—, pero conviene decidirlo (I-049).
4. Etapa siguiente del encargo: **6/6**, y necesita autorización expresa.

---

## Mantenimiento post-9 — el Panel deja de esperar por las loterías, etapa 4/6 (2026-09-01)

Autorizado expresamente. Rendimiento y aislamiento del Panel. **No cambia ninguna regla de
negocio, ninguna ruta, ninguna política de RLS y ningún texto salvo el del hueco de espera.**

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Aislamiento | El recuadro de resultados oficiales se dibuja dentro de **su propio límite de Suspense** (`LotteryResultsSection`, D-155). Las dos páginas del Panel dejan de importar y de esperar `getLotteryDashboard` |
| Hueco de espera | `LotteryResultsFallback`: la misma tarjeta con el **título real**, cuatro barras de 234 px en total, `aria-busy` y «Buscando los resultados oficiales…» para lector de pantalla |
| Plazo | `LOTTERY_DASHBOARD_TIMEOUT_MS` = 3 s, **un solo `AbortSignal.timeout` compartido por las dos consultas**. Si vence, la petición se cancela y el recuadro cae en el aviso de error que ya existía |
| Consultas | Constantes: 1 de programación + 1 de coincidencias **solo si hay resultados** en la ventana. Sin N+1 por sorteo, resultado, vendedor o boleta. Ni una consulta duplicada, ni capa `services` |
| Índices | **Ninguno nuevo**, decidido midiendo: la ventana es un barrido de una tabla nacional (1,9 ms con 1.599 filas) y las coincidencias las sirve el índice único `(result_id, ticket_id, match_field)` (2,5 ms con 8.025 filas) |
| Sin cambios | El recuadro muestra lo mismo, con las mismas reglas de «hoy» y de «Último resultado» (BR-L20). Cero peticiones a webs oficiales durante la navegación |

### 2. Pruebas ejecutadas y resultados

`npm run verify` ✅ (`typecheck`, lint **0 errores** y 2 avisos de siempre, **646/646** unitarias
(+10), `build`). `npm run test:db` **667/667** (+4). E2E **421/423** en la suite completa (22,7 min) y **39/39** en aislamiento: los dos fallos son **I-090**, dos pruebas que miden «las ventas de hoy» sobre datos que el resto de la suite acumula. Las **6 pruebas nuevas** de esta etapa pasan en las dos corridas.

**Medición, antes y después, con la aplicación construida y PostgREST retrasado 1,5 s solo en las
rutas de loterías:** el primer byte del Panel del dueño pasa de **1.628 ms a 131 ms** y el del
vendedor de **1.634 a 138 ms**; el recuadro llega a los ~1.640 ms, que es lo que tarda su propia
consulta. Sin retraso también mejora (174 → 134 y 142 → 132 ms). Método reproducible, planes de
consulta, recuentos de peticiones, alturas del hueco y los **cuatro errores encontrados durante la
medición** —uno de ellos la primera prueba en vivo del plazo, que se comportó como debía— están en
`TEST_RESULTS.md`.

### 3. Migraciones

Ninguna.

### 4. Variables de entorno

Ninguna nueva.

### 5. Problemas que permanecen

Los de siempre: I-030, I-059, I-060, I-062, I-063, I-068, I-072, I-074, I-075, I-077, I-081, I-082,
I-084, I-085, I-086, I-087, I-024. **Nuevo: I-090**, dos pruebas E2E que dependen del orden —defecto
de las pruebas, no del producto; en aislamiento pasan—. Una limitación aceptada y medida: el hueco de
espera no puede clavar la altura del recuadro, que va de 210 a 578 px según cuántos sorteos y
coincidencias haya; se eligió la altura de un bloque de sorteo y se explica en D-155 (d).

### 6. Qué revisar antes de continuar

1. **`0041` sigue solo en local** y el código de D-152 ya la usa. Los cron siguen **pausados**
   (I-084). Para desplegar hay que subir D-152 + D-153 + D-154 + D-155 juntos, aplicando `0041`
   antes.
2. **No devuelvas `getLotteryDashboard` al `Promise.all` de ninguna de las dos páginas.** Compila,
   pasa las pruebas de pantalla y devuelve el defecto sin ningún síntoma; por eso hay una prueba que
   lee el código fuente de las dos (`L-82`).
3. **Ninguna guarda de sesión puede bajar dentro del límite de Suspense.** Cuando sale el primer
   trozo, el estado HTTP ya se envió y un redirect deja de ser posible (`SECURITY.md` §4.8).
4. Etapa siguiente del encargo: **5/6**, y necesita autorización expresa.

---

## Mantenimiento post-9 — validación real de las seis fuentes oficiales, etapa 3/6 (2026-09-01)

**Encargo:** `PROMPT 3 — Validar y corregir las otras loterías`, autorizado expresamente.
Comprobar contra las fuentes oficiales reales —no contra fixtures— que cada adaptador obtiene y
valida el resultado ordinario más reciente. **No se desplegó nada. Sin migración.**

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Lectura anclada | Todo campo se lee dentro de la ventana que sigue a un encabezado con **sorteo y fecha juntos**. Nunca «la primera coincidencia de la página» (BR-L24) |
| Limpieza previa | `stripTags` borra `<script>`, `<style>`, `<noscript>`, `<template>` y comentarios, y quita etiquetas **respetando las comillas** de los atributos |
| Dígitos exactos | Tras una etiqueta se aceptan dígitos separados por espacios, se corta en la primera letra y la tirada tiene que medir **exactamente** lo esperado. Si no, no se publica |
| Serie después del mayor | Se busca dentro de la misma ventana y **detrás** del número mayor, para que no capture la de un seco |
| Señuelo ≠ muro | `imunify-bot-check` sale de las marcas de desafío. Se añade `cf-mitigated: challenge`, que Cloudflare manda sea cual sea el estado |
| Error distinguible nuevo | `classifyOfficialResultFit` → `match` / `not_published` / `ambiguous`. Una portada que aún muestra el sorteo anterior es una **espera**, no un formato roto |
| Cuatro loterías confirmadas | Cruz Roja 3168, Meta 3313, Medellín 4850 y Boyacá 4639, contra la fuente oficial **y** contra el cronograma CNJSA |

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npx tsc --noEmit` | ✅ |
| `npm run lint` | ✅ 0 errores (2 avisos de siempre) |
| `npm run test` | ✅ **636/636** (+18) |
| `npm run build` | ✅ |
| `npm run db:reset && npm run seed:local` | ✅ |
| `npm run test:db` | ✅ **663/663** |
| `npx playwright test loterias-cron loterias-panel loterias-panel-movil` | ✅ **8/8** (la primera pasada agotó el arranque del servidor: I-075, `.next/dev` frío) |
| Ensayo en vivo contra las seis fuentes | 4 MATCH, 1 `scanned_document`, 1 `source_blocked`. Tabla completa en `TEST_RESULTS` |

**Errores encontrados y corregidos.** Tres defectos del producto, los tres invisibles desde las
pruebas porque los fixtures no reproducían las páginas reales:

1. **La Lotería del Meta publicaba `6262` como número mayor**, concatenado de los nombres de
   clase `.tdi_62,.tdi_62` de su hoja de estilos; el oficial era `8134`. Y la serie, `391`, de
   `body.page-id-391`. **Sorteo y fecha eran correctos**, así que nada aguas abajo podía
   frenarlo: se habría confirmado y habría marcado como coincidentes las boletas terminadas en
   6262 (**I-088**).
2. **La Cruz Roja estaba marcada como bloqueada sin estarlo**: Imunify360 inyecta un
   enlace-señuelo oculto en las páginas que **sí** entrega (**I-089**).
3. **La serie de la Cruz Roja era `200`**, tomada de «GANADOR SECO 200 MILLONES», en vez de `112`.

Y dos aciertos por casualidad, corregidos aunque ese día no dieran un dato falso: Boyacá fechaba
el sorteo con la primera fecha de la página —que está en un desplegable de fechas anteriores— y
Medellín tenía `08-05-2024` a un carácter, dentro de un comentario de Elementor.

Además fallaron **dos pruebas existentes**, y las dos estaban mal: un fixture del Meta con la
fecha en un formato que la página real no usa, y una que afirmaba que el señuelo de Imunify
significaba bloqueo —el defecto mismo—.

### 3. Migraciones que existen

**Ninguna nueva.** Sigue vigente `0041` (D-152), **solo en local**.

### 4. Variables de entorno requeridas

Sin cambios. `LOTTERY_SYNC_SECRET` o `CRON_SECRET` para el Route Handler.

### 5. Problemas reales que permanecen

| Id | Qué | Impacto |
|---|---|---|
| I-087 | **Bogotá no tiene ningún canal oficial automatizable.** Cloudflare en el sitio, Turnstile en su API, actas retiradas, Datos Abiertos con diez sorteos de retraso | Su resultado se revisa a mano. No se elude nada |
| I-086 | Las actas de Cundinamarca son escaneos sin texto | Igual: revisión manual, sin OCR |
| I-084 | Los cron siguen pausados por el dueño | Ningún tick corre hasta que se desplieguen `0041`, D-152, D-153, D-154 y D-155 |
| I-082 | Vercel Hobby dispara cada cron una vez al día, ±59 min | Los reintentos se reparten a lo largo del día |
| I-075 | La primera E2E con `.next/dev` frío agota su tiempo | Volver a lanzar; no es del código |
| I-077 | Producción sigue siendo el seed de desarrollo | Condición previa a datos reales |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **`0041` sigue solo en local** y el código de D-152 ya la usa. No despliegues el frontend sin
   aplicarla.
2. **Los cron siguen pausados.** No los reactives sin desplegar antes.
3. **En el proyecto real, las cuatro tablas de loterías tienen 0 filas.** Comprobado el
   2026-09-01: ningún tick llegó nunca a completarse, así que no hay ni un número equivocado
   guardado.
4. **No relajes el largo exacto de la tirada de dígitos** de `labeledDigits` ni saques la lectura
   de su ventana anclada: eso es exactamente lo que producía I-088.
5. **No devuelvas `imunify-bot-check` a las marcas de desafío**, y no sigas ese enlace.
6. **No intentes resolver el Turnstile de Bogotá**, ni cambies el `User-Agent`, ni uses un proxy
   o un agregador.
7. Cuando cada adaptador corra de verdad por primera vez, **compara el número con la página
   oficial al día siguiente** (`OPERATIONS.md` §7).
8. `CorrecionesLoterias.txt`, el prompt de esta etapa y `prueba-abono.csv` son del dueño; no se
   commitean.

---

## Mantenimiento post-9 — compartir el catálogo desde el panel del vendedor (2026-09-02)

Autorizado expresamente como continuación del catálogo público. Añade **acceso desde la aplicación**:
una tarjeta en el panel del vendedor. **No toca** la lógica del catálogo público, las reglas de
negocio, la RLS, la base de datos ni el rendimiento del panel.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Tarjeta | **«Mi catálogo público»** en el panel del vendedor, entre el aviso ámbar y el recuadro de loterías. Se pinta **siempre**; lo que desaparece son las acciones |
| Estado | **Activo** solo si el enlace abre de verdad: `isCatalogLive` exige enlace generado, catálogo encendido **y rifa activa**. Si no, **Inactivo** con la explicación de qué falta y a quién pedírselo |
| Dirección | Recortada a la vista con CSS (y en el `title`), **entera** en el HTML y en las tres acciones |
| Compartir | `navigator.share()` con `title`, `text` y `url`. Es la **acción principal**: en el teléfono ocupa la fila entera y va primero. Cancelar el menú **no hace nada**; cualquier otro fallo —o no tener `navigator.share`— copia el enlace |
| Copiar enlace | Copia la URL completa y confirma. Si el portapapeles falla, lo dice en vez de prometerlo |
| Ver catálogo | Un `<a>` de verdad, con `rel="noopener"`, a la página pública del propio vendedor |
| Accesibilidad | Los tres controles con **icono y texto visible**, ≥ 44 px, alcanzables con teclado y con el texto como nombre accesible |
| Portal administrativo | La insignia de la ficha del vendedor pasa de «Publicado»/«Sin publicar» a **«Activo»/«Inactivo»** —el mismo estado, un solo nombre— y gana el aviso de «publicado pero la rifa no está activa» |

### 2. Pruebas ejecutadas y resultados

`npm run verify` ✅ completo (**693/693** unitarias, lint 0 errores, `build`), con `build/` apartado
por I-093. `test:db` **710/710**, sin cambios: no se toca la base. **22 pruebas E2E nuevas** (15
escritorio + 7 móvil) que ejercen los **tres botones uno a uno** y «Compartir» en sus **cuatro**
caminos, más el fallo del portapapeles, el teclado, los 44 px, la URL larga y los dos estados sin
enlace. Suite completa **478/480**: los dos fallos son los de **I-090**, ajenos a este trabajo.
Cuatro errores encontrados y corregidos —uno de ellos una expectativa de prueba equivocada, no un
fallo del código—, con todo el detalle en `TEST_RESULTS.md`.

### 3. Migraciones

**Ninguna.** Esta entrega no cambia el esquema. `0043` sigue siendo la última, y sigue **solo en
local**.

### 4. Variables de entorno

Ninguna nueva.

### 5. Problemas que permanecen

Los de siempre: I-021, I-023, I-024, I-030, I-037, I-062, I-063, I-066, I-068, I-072, I-074, I-075,
I-077, I-081, I-082, I-090, I-091, I-092, I-093. **Ninguno nuevo.**

### 6. Lo que debe revisar el siguiente agente

1. **Falta probarlo en un teléfono real**: que el menú nativo salga con WhatsApp y que el mensaje
   llegue bien al chat. Un navegador de pruebas no tiene hoja de compartir (I-066).
2. **«Activo» no es `enabled`.** Si tocas el estado de la tarjeta, usa `isCatalogLive`: cerrar una
   rifa no apaga el catálogo y el enlace deja de abrir.
3. **Nada de esto está desplegado**, y `0043` sigue sin aplicarse al proyecto real.

---

## Mantenimiento post-9 — catálogo público de boletas por vendedor (2026-09-02)

Autorizado expresamente (primera entrega). Añade una **ruta pública** y la configuración para
publicarla. **No toca** la máquina de estados de las boletas, ni asignación, pagos, saldos, clientes,
comisiones, auditoría, RLS ni ningún flujo autenticado. La migración es **aditiva**.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Ruta pública | **`/catalogo/[slug]`**, una sola ruta dinámica para todos los vendedores, **sin sesión**, `force-dynamic` y `noindex, nofollow`. Grupo de layout propio `(catalogo)`, ancho: no hereda el armazón estrecho del login (BR-K01) |
| Identidad pública | Cuatro columnas en `memberships`: `public_slug` (único en todo el sistema, normalizado, estable), `public_catalog_enabled`, `public_whatsapp_number` (solo dígitos, internacional) y `public_raffle_id` (explícita, FK compuesta a su organización). **Sin segunda entidad de vendedor** (BR-K02..BR-K06) |
| Encabezado | Fijo con `sticky` —sin escuchadores de scroll—, con el nombre del vendedor, el título **derivado del nombre de la rifa** en mayúsculas y el buscador. Respeta el área segura y funciona desde 320 px |
| Buscador | Reutiliza `useUrlSearch` + `SearchInput` (teclado numérico, `?q=` en la URL, debounce, limpiar). La consulta la hace el **servidor**; no se descarga el inventario |
| Reja | Boletas `available` → **Disponible** y `assigned` → **Tomado**, en orden numérico y con los ceros iniciales intactos. `draft`, `pending_approval` y `cancelled` **no existen** para el público |
| WhatsApp | `https://wa.me/<número>?text=…` como **enlace normal**. El mensaje nombra la boleta por sus **dos** números (BR-N11) y no promete nada: la página avisa de que solicitar no aparta el número |
| Estados de interfaz | Catálogo sin boletas, búsqueda sin resultados, catálogo deshabilitado, slug inexistente y error inesperado (reutiliza el `error.tsx` de la raíz, que ya era genérico) |
| Administración | Tarjeta **«Catálogo público»** en la ficha del vendedor que ya existía: publicar/despublicar, WhatsApp, rifa, copiar el enlace y **generar uno nuevo** (acción aparte, con confirmación). Sin módulo administrativo nuevo |
| Portal del vendedor | Ve y **copia** su enlace en su panel, fuera de la rejilla de siete piezas (D-112). No puede configurarlo, ni el suyo ni el de nadie |

### 2. Pruebas ejecutadas y resultados

`npm run verify` ✅ **completo** (typecheck, lint 0 errores, **681/681** unitarias, `build`), con
`build/` apartado por I-093. `npm run test:db` **710/710** en 34 archivos (antes 676/676 en 33).
E2E de esta tanda **34/34** (26 escritorio + 8 móvil). Suite E2E completa **456/458**: los dos fallos
son **exactamente** los que nombra **I-090** y pasan en aislamiento (**39/39**); este trabajo no
alimenta esa acumulación, comprobado contando filas antes y después.

Se midió con **200.000 boletas y 200 vendedores**: la consulta pública entra por el índice que **ya
existía** (`tickets_seller_raffle_status_idx`) y el portal protegido no sufre regresión —planes
idénticos y **buffers exactamente iguales**—. Seis errores encontrados y corregidos durante el
trabajo, incluido uno de maquetación a 320 px y una prueba de regresión que **no detectaba** el fallo
que decía vigilar. Todo el detalle, con planes de ejecución y cifras, en `TEST_RESULTS.md`.

### 3. Migraciones

| Archivo | Qué hace |
|---|---|
| `0043_public_catalog.sql` | Cuatro columnas `public_*` en `memberships` con sus CHECK, la FK compuesta a `raffles(id, organization_id)` y el índice único parcial `memberships_public_slug_key`. Tres funciones `SECURITY DEFINER` con `search_path` fijo: `public_catalog_membership` (interna, **sin `grant` para nadie**), `public_catalog_seller` y `public_catalog_tickets` (solo `service_role`). **Aditiva**: no altera ninguna tabla, política, función ni enum existente. **SOLO EN LOCAL**: no se ha aplicado al proyecto real |

### 4. Variables de entorno

Ninguna nueva. `NEXT_PUBLIC_SITE_URL`, que ya existía, es la que arma el enlace que se copia.

### 5. Problemas que permanecen

Los de siempre: I-021, I-023, I-024, I-030, I-037, I-062, I-063, I-068, I-072, I-074, I-075, I-077,
I-081, I-082, I-090, I-091, I-092, I-093. **Ninguno nuevo.** I-093 se confirmó de forma independiente
antes de leerlo: `npm run verify` no arranca en local por 11 errores de tipos en `build/etapa6/`, que
no está en Git.

### 6. Lo que debe revisar el siguiente agente

1. **`0043` no está en producción.** Nada de esto se ha desplegado ni aplicado al proyecto real.
   Antes de promoverla: respaldo, autorización explícita y `npm run verify:remote`.
2. **Ningún catálogo queda publicado.** Las cuatro columnas nacen nulas o en `false`: aplicar la
   migración no publica los datos de nadie. Publicar es un acto explícito del Dueño o el
   Administrador.
3. **El título de la página sale del nombre de la rifa.** Para que diga «NÚMEROS DISPONIBLES SORTEO
   CAMIONETA KIA», la rifa tiene que llamarse «Sorteo Camioneta Kia». Es un dato, no código (D-159).
4. **Una rifa publicada no se puede borrar** mientras un catálogo la apunte (`ON DELETE RESTRICT`).
5. **Si vas a tocar la lectura pública**, entiende primero por qué no debilita nada: la proyección la
   define el **tipo de retorno** de las funciones, no una política, y `anon` sigue sin un solo
   privilegio sobre ninguna tabla (`SECURITY.md` §4.10).

---

## Mantenimiento post-9 — adaptador del acta oficial de Cundinamarca, etapa 2/6 (2026-09-01)

**Encargo:** `PROMPT 2 — Sustituir el adaptador de Cundinamarca`, autorizado expresamente.
Sustituir el adaptador defectuoso por uno basado en las actas oficiales en PDF.
**No se desplegó nada. Sin migración.**

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Fuente nueva | El **acta oficial en PDF**. La URL se arma con el año y el sorteo de la programación: `/files/results-records/{año}/{sorteo}.pdf`. Una petición por sorteo |
| Fuente retirada | El **verificador de billetes** `/api/v1/result/public`: fuera la URL, la función que la armaba, la rama JSON del extractor y el host de la allowlist |
| Allowlist | El host de Azure se autoriza **solo con su ruta** (`ALLOWED_SOURCE_PATHS`), comprobada también en cada redirección |
| Validación de la descarga | HTTPS, host, ruta, estado, tipo de contenido, **firma `%PDF-`**, tamaño (tope propio de 6 MB) y timeout |
| Lector de PDF | `parse/pdf.ts`, mínimo y acotado: flujos de contenido, operadores de texto, `FlateDecode`. **Sin librería nueva y sin OCR** |
| Lectura del acta | Solo una fila **inequívoca** de `PREMIO MAYOR`, con el sorteo que se esperaba. Ceros iniciales intactos; serie informativa y opcional |
| Estados propios | `not_published` (404, se reintenta), `scanned_document` (PDF sin texto), `ambiguous` (dos candidatas, otro sorteo, número corto) |
| Evidencia | URL final, autoridad, hash y campos estructurados. **Ni el PDF ni su texto** |

### 2. Pruebas ejecutadas y resultados

`npm run verify` en verde: `typecheck` ✅, `lint` **0 errores** (2 avisos de siempre),
**618/618** unitarias (+39) y `build` ✅. `npm run test:db` **663/663** (sin migración; se
ejecuta para probar que nada regresó).

Errores encontrados y corregidos, **todos de las pruebas**: la prueba vieja importaba la función
del verificador ya retirada; otra daba por buena la lectura del JSON de ese verificador; el
cuerpo simulado de `fetch` no encajaba en `BodyInit`; y quedaban scripts de exploración en la
raíz que rompían el lint. Detalle en `TEST_RESULTS.md`.

### 3. Migraciones

**Ninguna.** Esta etapa no toca el esquema. Sigue pendiente de promover la `0041` de la etapa 1.

### 4. Variables de entorno

Ninguna nueva.

### 5. Problemas reales que permanecen

**I-086** (abierto, y es el importante): **las actas de Cundinamarca son PDF escaneados sin capa
de texto** —cero fuentes, solo imágenes, `/Author CamScanner`—, así que **Cundinamarca no se
confirma automáticamente**. El adaptador hace lo correcto: registra `scanned_document` y no
inventa nada. El resultado queda para revisión manual, como Cruz Roja y Bogotá (I-081). **I-085**
queda resuelto con la retirada del verificador. **I-084** sigue: los cron los pausó el dueño el
2026-09-01. Siguen I-082, I-077, I-072, I-074, I-075, I-068, I-062, I-063 e I-024.

### 6. Lo que debe revisar el siguiente agente

1. **Cundinamarca no se arregla insistiendo con el adaptador**: el acta no tiene texto (I-086).
   OCR es la única vía técnica que queda y **no está autorizada**; un dígito mal leído marcaría
   boletas ajenas como coincidentes.
2. **No devuelvas el verificador de billetes** ni su host a la allowlist: no descubre nada y su
   certificado está vencido (I-085).
3. **No autorices `blob.core.windows.net` entero.** El host va con su ruta, siempre.
4. **`0041` sigue solo en local** y el código de D-152 ya la usa.
5. **No hay etiqueta `fase-N`.** Siguiente etapa autorizable: validar las otras cinco loterías (3/6).

---

## Mantenimiento post-9 — estabilizar el sincronizador de loterías, etapa 1/6 (2026-09-01)

**Encargo:** `CorrecionesLoterias.txt`, PROMPT 1, autorizado expresamente. Corregir el
sincronizador para que una ejecución automática nunca recorra el cronograma anual ni exceda un
presupuesto seguro de trabajo. **No se desplegó nada.**

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Horizonte | La consulta de resultados solo mira sorteos ya jugados de los últimos **10 días** —el mismo horizonte hacia atrás que el Panel (D-147)— y hasta `now`: un sorteo que no ha jugado no puede tener resultado |
| Tope por tick | **6 descargas externas** como máximo, una por lotería. Lo que no cabe se informa como `deferred` y lo atiende el tick siguiente |
| Tope de candidatos | **60** filas examinadas, red de seguridad que además mantiene el `in.()` lejos del límite de URI de PostgREST |
| Orden | Determinista: `official_scheduled_at desc`, `lottery_code asc`. Dos ticks con los mismos datos eligen los mismos sorteos |
| Reintentos | Se cuentan **por sorteo** (`lottery_sync_runs.schedule_id`, `0041`), no por lotería |
| Aislamiento de etapas | Si la etapa de resultados se cae entera, el tick devuelve `results.errorCode` y **conserva** la programación ya sincronizada |
| Programación | **No se toca:** el cronograma anual se sigue guardando completo, porque hace falta para avisar de cambios y festivos (BR-L18) |

### 2. Pruebas ejecutadas y resultados

`npm run verify` en verde: `typecheck` ✅, `lint` **0 errores** (2 avisos de siempre),
**579/579** unitarias (+5) y `build` ✅. `npm run test:db` **663/663** (+12).

Errores encontrados y corregidos durante el trabajo, todos en las pruebas nuevas: tres dobles de
`syncResults` sin los campos nuevos; `URI too long` al limpiar la bitácora con 318 UUID; y un
`duplicate key` porque la corrida fallida anterior había dejado el cronograma puesto. Detalle,
con las cifras de la causa reproducida, en `TEST_RESULTS.md`.

### 3. Migraciones

| Archivo | Qué hace |
|---|---|
| `0041_lottery_sync_runs_schedule.sql` | Añade `lottery_sync_runs.schedule_id` (FK `on delete set null`), su CHECK de `kind` y el índice parcial `(schedule_id, started_at DESC)` |

**Solo local.** No se promovió al proyecto real.

### 4. Variables de entorno

Ninguna nueva. Se **corrige** lo que decían los documentos: `CRON_SECRET` la crea una persona en
Vercel; **no la genera Vercel al declarar `crons`**. Sin ella, el programador recibe 401 en cada
ejecución, que es lo que pasó del 2026-08-30 al 2026-09-01 (I-083).

### 5. Problemas que permanecen

**I-084** (abierto): los diez cron siguen **activos** y este entorno no puede pausarlos —el MCP de
Vercel no los expone y la CLI no tiene token—. Mientras `0041` y el código de D-152 no estén
desplegados, un tick autorizado corre con el comportamiento anterior. **I-081** (Cruz Roja
Imunify, Bogotá Cloudflare, Cundinamarca SPA) e **I-082** (precisión Hobby ±59 min) no cambian.
Siguen I-077, I-072, I-074, I-075, I-068, I-062, I-063 e I-024.

### 6. Lo que debe revisar el siguiente agente

1. **`0041` está solo en local.** El código ya la usa: no despliegues el frontend sin aplicarla.
2. **Los cron siguen activos** (I-084). Confírmalo antes de tocar nada.
3. **No subas el tope de descargas «para ponerse al día»:** es lo que provoca que una fuente
   oficial bloquee la IP (I-081).
4. **El horizonte y la ventana del Panel están atados por una prueba.** Cambiar uno exige decidir
   sobre el otro.
5. **No llames `download*` ni `runLotterySyncTick` desde una página.**
6. **No hay etiqueta `fase-N`.** Siguiente etapa autorizable: el adaptador de Cundinamarca (2/6).

---

## Mantenimiento post-9 — «Ventas por fecha», reporte del vendedor (2026-08-31)

Autorizado expresamente. Añade un reporte al portal del vendedor. **No toca el portal
administrativo**, ni reglas de venta, pagos, saldos, rebajas, ganancias ni RLS.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Reporte | **«Ventas por fecha»** en `/seller/reports?report=sales-by-date`. Es el que se abre al entrar a `/seller/reports`, **sin redirección**: el día de hoy se deduce de que la URL no traiga fechas |
| Indicadores | Boletas vendidas · Total vendido · Abonado · Saldo pendiente, calculados en SQL sobre **todo** el rango por `report_sales_totals` (`0040`). Se cumple `vendido − abonado = saldo` |
| Detalle | Fecha · Boleta (sus dos números) · Cliente · Precio · Abonado · Falta · Pago. Cliente y boleta enlazan dentro del portal del vendedor. Paginación **de servidor**, orden `sale_date desc, assigned_at desc, id` |
| Definición de venta | La de siempre (BR-T05): `inventory_status = 'assigned'` fechada por `tickets.sale_date`. Las anuladas no entran |
| Significado | «Abonado» es lo que llevan pagado **hoy** esas boletas, no el dinero recibido esos días. La pantalla lo explica con un ejemplo (BR-T06). **«Pagos por fecha» no se tocó** |
| Predeterminado por portal | `OWNER_REPORT_KEYS` y `SELLER_REPORT_KEYS`; el primero de cada lista manda (BR-T07). `/owner/reports` conserva «Por vendedor» |
| CSV | Mismas fechas y filtros que la pantalla, todas las filas hasta `EXPORT_ROW_LIMIT`, `;` + BOM + CRLF + `DD/MM/AAAA`, protección de fórmulas, y aviso si se alcanza el tope |
| Rendimiento | Índice `tickets_sale_date_idx` (`0040`), **elegido midiendo** con 300.000 boletas: 59 ms → 0,74 ms en el caso normal |

### 2. Pruebas ejecutadas y resultados

`npm run verify` ✅ (`typecheck`, lint 0 errores, **574/574** unitarias, `build`). `npm run test:db`
**651/651**. E2E de esta tanda **23/23** (18 escritorio + 5 móvil) y suite completa **416/417**: el
único fallo es el de orden de ejecución que ya registró D-150 —el pago anulado del seed sale de los
5 más recientes—, verde en aislamiento con base limpia. Los errores encontrados —cinco en las pruebas
de base de datos y siete en las E2E, **todos de las pruebas, ninguno del producto**— y las medidas de
rendimiento están en `TEST_RESULTS.md`.

### 3. Migraciones

| Archivo | Qué hace |
|---|---|
| `0040_report_sales_by_date.sql` | `report_sales_totals(from, to)` —`stable`, `security invoker`, `search_path` fijo, sin parámetro de vendedor ni de organización— y el índice parcial `tickets_sale_date_idx (sale_date desc, assigned_at desc) where inventory_status = 'assigned'`. **Aplicada al proyecto real el 2026-08-31**, tras el respaldo `Rifas-backups/2026-08-31-pre-0040/`. No contiene ninguna sentencia de datos |

### 4. Variables de entorno

Ninguna nueva.

### 5. Problemas que permanecen

Los de siempre: I-030, I-062, I-063, I-068, I-072, I-074, I-075, I-077, I-081, I-082, I-024. Ninguno
nuevo. Queda **una observación de fuera de alcance**: otras suites de `tests/db` limpian pagos por
PostgREST e ignoran el error, así que su limpieza puede no estar ocurriendo (ver `TEST_RESULTS.md`,
apartado b.1). No se tocó.

### 6. Lo que debe revisar el siguiente agente

1. **`0040` ya está en el proyecto real** (2026-08-31). Es inmutable: cualquier ajuste es una
   migración nueva.
2. **No pongas `seller_id` delante en `tickets_sale_date_idx`.** Se midió y es peor; la prueba
   `D151-05` falla si alguien lo «mejora» así.
3. **No devuelvas las guardas `is null` a `report_sales_totals`.** Valen 60 ms y un barrido de tabla.
4. **No añadas «Ventas por fecha» a `OWNER_REPORT_KEYS`** sin decidirlo: el encargo lo dejó fuera.
5. **`tickets_select` no se tocó** y no hace falta tocarla.
6. **No hay etiqueta `fase-N`**: es mantenimiento.

---

## Mantenimiento post-9 — la parte superior del panel del vendedor (D-180 y D-181, 2026-09-09)

Autorizado expresamente y **acotado a la parte superior**. No toca el portal administrativo, ni los
cálculos, etiquetas o ecuaciones de «Estado de cobro», ni consultas financieras, reglas de negocio,
RLS, autenticación o migraciones.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Orden del panel | **Comparte tu catálogo · Loterías · Estado de cobro · Mis boletas · Ganancia · Recaudado · Actividad reciente · Instalar · Accesos rápidos.** El mismo en el teléfono y en el escritorio: **desaparecen las clases `order-*`** |
| Rejilla | Una sola de 12 columnas desde `md`. El nivel 0 va **7/5 desde `lg`** —catálogo a la izquierda— y **apilado** por debajo: a 768 px el contenido son 656 y un 7/5 dejaría las loterías en 259, donde el texto se parte en tres renglones |
| «Comparte tu catálogo» | Título nuevo. **Sin la dirección escrita**; en su sitio, «N boletas disponibles» con su singular. Las **tres acciones en una fila** —Compartir relleno y 1,4 veces más ancho, Copiar enlace y Ver catálogo en `outline`— con icono encima del texto por debajo de 512 px de contenido. Sin catálogo publicado no se dibuja ningún botón ni ninguna cifra |
| «Loterías» | Forma **compacta** del recuadro de siempre (`variant="compact"`): dos filas —«Próxima»: lotería, día y hora; «Último resultado»: lotería, número mayor, coincidencias y procedencia— más los avisos de conflicto y de programación, que **no** se esconden |
| «Ver detalle» | `<details>` nativo, sin JavaScript, con el cuerpo **completo** del recuadro dentro. Nombre accesible «Ver detalle de las loterías» (hay un «Ver detalle de cobranza» en la misma pantalla) |
| Accesos rápidos | Al final, con los **mismos cuatro destinos**. El paso del recorrido guiado se movió con ellos |
| Dato del catálogo | `getSellerDashboard` devuelve `availableByRaffle` desde las **mismas** filas de `v_seller_summary`. **Ninguna consulta nueva**, y no se usa `totals.ticketsAvailable`, que suma todas las rifas mientras el catálogo publica una (BR-K08) |
| Aislamiento | El recuadro sigue en **su propio límite de Suspense** y sigue leyendo solo tablas locales. El hueco de espera adopta la forma y el título compactos, para que el título no cambie de golpe al resolverse |
| **Ajuste D-181** | Las dos tarjetas de arriba **miden lo mismo** desde `lg`; **«Ver detalle» sube al encabezado**, arriba a la derecha; y el detalle **se superpone** en vez de empujar, cerrándose al tocar fuera o con `Escape`. Eso obliga a un componente cliente para el armazón compacto (`LotteryCompactCard`): **sin JavaScript el detalle ya no se puede abrir**, y sigue montado y oculto en el HTML |

### 2. Pruebas ejecutadas y resultados

`npm run verify` ✅ (`typecheck`, lint con los 2 avisos preexistentes, **857/857** unitarias, `build`).
`npm run test:db` **827/827**. E2E dirigidas de esta tanda: **11/11** de loterías en escritorio,
**12/12** de la tanda móvil (catálogo, loterías y panel) y **33** de las tres suites de escritorio
tocadas. **Un fallo encontrado y corregido**, y era de la prueba: el aviso de conflicto aparece ahora
**dos veces** —en la fila compacta y dentro del detalle plegado— y la aserción no lo esperaba. Los
cuatro anchos del encargo se midieron en el navegador contra la aplicación real. Detalle en
`TEST_RESULTS.md`.

### 3. Migraciones

**No aplica.** Ninguna.

### 4. Variables de entorno

Ninguna nueva.

### 5. Problemas que permanecen

Ninguno nuevo. Los de siempre: I-100, I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-024,
I-021, I-023, I-030, I-059, I-060, I-106.

### 6. Lo que debe revisar el siguiente agente

1. **`variant="full"` es el valor por defecto**, y es lo que ve el portal administrativo. Si cambias
   `LotteryResultsCard`, comprueba **las dos formas**: comparten cuerpo (`LotteryResultsBody`).
2. **`nextScheduled` no es `nextDraw`.** El primero es el próximo sorteo siempre; el segundo se calla
   cuando hoy hay uno, y eso es lo que hace que el portal administrativo pinte una sola tarjeta azul.
   No los unifiques.
3. **Dentro del detalle compacto, las columnas se reparten por CONTENEDOR** (`@3xl/detalle`). Un
   `lg:` de ventana partiría una tarjeta de 440 px en dos columnas de 190.
4. **No devuelvas `order-*` al panel del vendedor**: hay una prueba que compara el orden visual con el
   del documento y falla si se separan.
5. **La cifra del catálogo sale de `availableByRaffle`, no de `totals.ticketsAvailable`.** Cambiarla
   volvería a poner dos números distintos para lo mismo en dos pantallas del mismo vendedor.
6. **El armazón compacto es un componente CLIENTE** (`LotteryCompactCard`) y el resto del recuadro no lo es. No metas ahí ni una consulta ni un cálculo: el detalle le baja ya dibujado desde el servidor.
7. **No devuelvas el `<details>`**: hay pruebas que miden que abrir el detalle no mueva «Estado de cobro» ni agrande la tarjeta.
8. **`lg:self-stretch` es la excepción a `items-start`, y solo para esas dos tarjetas.** No lo copies al resto de la rejilla: estirar una tarjeta corta hasta una larga solo produce un hueco.
9. **No hay etiqueta `fase-N`**: es mantenimiento.

## Mantenimiento post-9 — máscara visual del teléfono (D-184, 2026-09-09)

Autorizado expresamente y **acotado a la entrada de datos**. No toca esquema, migraciones, RLS, RPC,
permisos, búsqueda, identidad de clientes, normalización de WhatsApp, rutas ni reglas de negocio.
**Ninguna fila existente se modificó** y no hubo migración de datos.

**DESPLEGADO el 2026-09-10** (`9900635`, `dpl_AfSADmrRTSeH8t5ccDcxUn5hn9UE`), sin migración. La base de producción no se tocó: 50 migraciones, última `0050`, y la sonda de los teléfonos con las mismas cifras antes y después.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Cómo se ve | Los campos de teléfono muestran **`300 123 4567`** mientras se escribe, y **`+57 300 123 4567`** cuando el número lleva indicativo colombiano. Pegar `3001234567`, `573001234567`, `+57 (300) 123-4567`, `300-123-4567` o `(300) 123 4567` produce una de esas dos formas |
| Qué NO se deforma | Un número internacional que no sea colombiano conserva sus propios separadores (`+1 (212) 555-1234`, `+44 20 7123 4567`), y diez cifras que no empiezan por 3 ni por 6 tampoco se agrupan: no son un número nacional |
| Un solo componente | **`src/components/form/PhoneInput.tsx`**, usado por `ClientFormFields`, `UserDialog` y `CatalogSettingsDialog`, o sea las **ocho** pantallas donde se escribe un teléfono. Sigue el patrón de `MoneyInput` y `TicketNumberInput`; **no se añadió ninguna dependencia** |
| Las reglas, puras | **`src/lib/phone.ts`**: `formatPhone`, `applyPhoneEdit` (valor y cursor tras una edición), `phoneDeletionRange` (borrar junto a un separador) y los dos textos de ejemplo. Se puede probar entero sin montar React |
| Mostrar no es guardar | Formatear ocurre **al pintar** y no dispara `onChange`. Un teléfono guardado con otro formato se ve legible y **se envía tal cual**: abrir el formulario, cerrarlo o corregir nombre, alias, correo o notas lo dejan **idéntico**. Solo una edición explícita del campo adopta la forma nueva |
| El cursor | Se recoloca a mano, midiendo **dígitos a la izquierda** y no caracteres, y borrar junto a un separador se lleva el dígito del otro lado. Sin eso, escribir en medio sería imposible y borrar exigiría pulsar dos veces |
| Lo que no cambia | La búsqueda (`searchNeedle`, `search_normalize()`, `digitsOnly`), el enlace de WhatsApp (`normalizeWhatsappNumber`), la identidad de clientes del importador (`ticket_import_phone_key`) y **todas** las pantallas donde el teléfono se **lee**: tabla, ficha, CSV y catálogo siguen mostrando el dato guardado |
| Validación | **Intacta.** La máscara agrupa solo desde el octavo dígito precisamente para no relajar `PHONE_REGEX`, que cuenta caracteres y no dígitos (**I-108**, abierta con este trabajo) |

### 2. Pruebas ejecutadas y resultados

`npm run verify` ✅ (`typecheck`, lint con los 2 avisos preexistentes, **896/896** unitarias —**+39**—,
`build`). `npm run test:db` **827/827**. E2E: `telefono-mascara` **18/18** en escritorio,
`telefono-mascara-movil` **4/4** a 320 px, y las siete suites de escritorio que escriben un teléfono
**71/71**. Suite completa: **597 pasan · 2 fallan** de 599, y los dos son **I-090** e **I-106**, verdes en aislamiento.

**Un defecto encontrado y corregido, y lo encontró la prueba nueva**: contar solo los dígitos a la
izquierda dejaba el cursor delante de los espacios al bajar del octavo dígito borrando, y diez
pulsaciones sobre `300 123 4567` acababan en un campo que **parecía vacío y tenía dos espacios
dentro**. Corregido con una regla explícita y con una prueba unitaria que **se comprobó que falla**
sin ella. Detalle en `TEST_RESULTS.md`.

**Confirmación previa al despliegue (2026-09-10).** A pedido del usuario, antes de subir: una sonda de **solo lectura** en producción —**0 de 558** teléfonos de clientes y **0 de 7** de usuarios tienen espacios en los bordes, así que guardar sin tocar devuelve la misma cadena en los 565— y **12** pruebas E2E nuevas: los caminos de guardado que faltaban y **Ctrl+V con el portapapeles del sistema**. Dirigidas **46/46**, y `verify` y `test:db` en verde. Detalle en `TEST_RESULTS.md`.

### 3. Migraciones

**No aplica.** Ninguna, y ninguna hace falta: los formatos antiguos ya son válidos para el CHECK que
existe desde `0002`.

### 4. Variables de entorno

Ninguna nueva.

### 5. Problemas que permanecen

**Nuevo: `I-108`** — `PHONE_REGEX` y los CHECK de `profiles.phone` y `clients.phone` cuentan
**caracteres permitidos, no dígitos**, mientras el mensaje dice «7 a 20 dígitos». Se puede guardar un
teléfono sin ninguna cifra (`(-) (-)`), y `300 123` se acepta mientras `300123` se rechaza.
**Documentado y dejado fuera a propósito**: corregirlo cambia lo que la aplicación acepta, exige una
migración nueva y un censo de los datos reales. La máscara se diseñó neutral frente a esa regla.

**Nuevo: `I-109`** — **393** clientes tienen teléfonos de 10 cifras que empiezan por 1, que no son colombianos. La máscara los muestra tal cual. El riesgo es de D-176, no de D-184: un cliente **nuevo** registrado con un número así recibiría «Invitar al grupo» hacia un número +1. Espera una decisión del dueño.

Los de siempre: I-106, I-100, I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-024, I-021,
I-023, I-030, I-059, I-060.

### 6. Lo que debe revisar el siguiente agente

1. **Mostrar no es guardar, y es la mitad del trabajo.** Si tocas `PhoneInput` o `lib/phone.ts`,
   vuelve a correr las cuatro pruebas de regresión: dos leen la fila **después** de guardar y la
   comparan carácter por carácter, sobre un cliente y un vendedor con teléfono histórico.
2. **No agrupes desde el cuarto dígito.** Aceptaría teléfonos de seis cifras: `PHONE_REGEX` cuenta
   caracteres (I-108). Hay una prueba que recorre 32 formatos comprobando que lo aceptado sigue
   aceptado y lo rechazado sigue rechazado.
3. **No introduzcas un segundo estado «enfocado/crudo/formateado».** Es exactamente I-016, el defecto
   que D-053 quitó de `MoneyInput`: una escritura programática acabaría concatenando.
4. **No formatees donde el teléfono se LEE** —tabla de clientes, ficha, CSV, catálogo—: ahí se muestra
   el dato guardado, y formatearlo esconderían que en la base conviven varios formatos.
5. **`lib/phone.ts` no valida, no normaliza para buscar y no canoniza para WhatsApp.** Si necesitas
   una de esas tres cosas, ya existen: `PHONE_REGEX`, `searchNeedle` y `normalizeWhatsappNumber`.
6. **El comportamiento del teclado nativo de un teléfono real no lo reproduce Playwright** (la misma
   advertencia de I-079 y I-066). Queda una comprobación manual en un móvil.
7. **No hay etiqueta `fase-N`**: es mantenimiento.

---

## Mantenimiento post-9 — cuentas para recibir pagos y recordatorios de pago, **ETAPA 0 de 7** (D-185, D-186, D-187, 2026-09-11)

Encargo nuevo, autorizado expresamente. **No es una Fase 10**, no lleva etiqueta `fase-*` y no
continúa el plan de las nueve fases, que sigue terminado.

> **LO QUE ESTA ETAPA ENTREGA ES DOCUMENTACIÓN.** El usuario autorizó **exclusivamente** la Etapa 0
> —contrato funcional y arquitectura documentada— y prohibió expresamente escribir código funcional,
> migraciones y dependencias, y tocar Supabase o Vercel de producción. **Se cumplió: no se creó ni se
> modificó un solo archivo fuera de `docs/`.**

### 1. Funcionalidades implementadas

**Ninguna.** Es lo que hay que leer primero de esta sección, y la razón por la que las reglas nuevas
llevan una columna «Estado» que dice en qué etapa se construye cada una.

Lo entregado es el **contrato acordado y su arquitectura**, escrito en los documentos propietarios:

| Qué se fijó | Dónde |
|---|---|
| Contrato completo, con 11 decisiones y sus alternativas descartadas | `DECISIONS` **D-185** |
| Por qué `pg_cron` sí aquí, después de que D-148 lo descartara para loterías | `DECISIONS` **D-186** |
| Web Push estándar **sin Firebase**, outbox y dispatcher | `DECISIONS` **D-187** |
| Reglas de las cuentas (**BR-M01..BR-M09**) | `BUSINESS_RULES` §12.d |
| Reglas de los recordatorios (**BR-S01..BR-S14**) | `BUSINESS_RULES` §12.e |
| Reglas de entrega de avisos (**BR-V01..BR-V08**) | `BUSINESS_RULES` §12.f |
| Cinco tablas, cinco enumerados, índices y funciones planificadas | `DATA_MODEL` §4.bis |
| Aislamiento por vendedor y dispatcher protegido | `SECURITY` §4.15 y §5.2 |
| La pantalla con subrutas, y el motor con su diagrama | `ARCHITECTURE` §8.23 y §8.24; corrección en §8.15.a |
| Alcance funcional y las 8 etapas | `MASTER_SPEC` §9.5 |
| Criterios de aceptación de las etapas 1 a 6 | `TESTING` §4.8 |

**Las cuatro decisiones materiales que el contrato no cubría se preguntaron al usuario y las
respondió el 2026-09-11**: los datos de una cuenta son **titular y número, sin documento de
identidad**; los recordatorios son **del vendedor, sin rifa**; Web Push se implementa **sin
dependencia nueva**, con el `crypto` de Node; y los topes de **5 y 14** son **duros y viven en la
base**.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `git status --short --branch` | Rama nueva `feature/cuentas-y-recordatorios`. Los dos archivos sin seguimiento del usuario —`CorrecionesLoterias.txt` y `prueba-abono.csv`— **intactos**, comprobado por hash antes y después |
| `git diff --stat` contra `main` | **Solo `docs/`.** Cero archivos de `src/`, `supabase/`, `scripts/`, `tests/`, `public/` y cero cambios en `package.json` |

**No se ejecutaron `verify` ni `test:db`, y es lo correcto**: esta etapa no toca código ni base de
datos, así que no hay nada que pudieran comprobar y ejecutarlos solo produciría una cifra que parece
evidencia sin serlo. Las dos vuelven a ser obligatorias **en la Etapa 1**, que es la primera que
escribe algo ejecutable. Lo que sí se verificó es lo único verificable aquí: que la documentación
describe el código **real** —se leyeron `0023`, `0037`, `0050`, `public/sw.js`,
`/api/lottery/sync`, `features/whatsapp/`, `features/notifications/`, `vercel.json` y
`cron-plan.ts`— y no una versión imaginada de él.

**Dos contradicciones encontradas y reportadas, no corregidas en silencio:**

1. **`ARCHITECTURE` §8.15.a y `public/sw.js` daban por hecho Firebase Cloud Messaging.** El contrato
   descarta Firebase. Se añadió una **nota de vigencia** en §8.15.a sin borrar el texto histórico
   (D-187); el comentario del service worker queda desactualizado y se corrige en la Etapa 4, cuando
   se toque el archivo.
2. **`SECURITY` §4.14 ya había anticipado el problema** que este encargo plantea: «conviene saberlo
   antes de guardar aquí algo más sensible que un enlace de invitación a un grupo». Por eso las
   cuentas **no** van en `memberships`. No es una contradicción: es la razón de la Decisión 1.

### 3. Migraciones que existen

**Ninguna nueva.** El proyecto sigue en **`0001`–`0050`**, las 50 aplicadas en local y en el proyecto
real. **`supabase/` no se tocó.** La Etapa 1 escribirá la primera, que será la **`0051`**.

### 4. Variables de entorno requeridas

**Ninguna nueva todavía.** `.env.example` y `check:env` **no se tocaron**. La Etapa 4/5 añadirá
`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` y el secreto del dispatcher, y ese es el
momento de declararlas — no antes, porque `check:env` rompe el despliegue si exige una variable que
nadie ha creado (I-021).

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **Plan Free de Supabase (I-024)** | Un proyecto pausado a los 7 días sin tráfico **no corre `pg_cron`**, así que los recordatorios de esos días no se disparan. Improbable —el producto se usa a diario y los diez cron de loterías tocan la base—, pero es **un motivo más para subir a Pro**, junto a los backups que I-024 ya reclama. La ocurrencia **omitida** deja ver el hueco |
| **I-108** (`PHONE_REGEX` cuenta caracteres, no dígitos) | El teléfono de una cuenta de Nequi o Daviplata reutilizará ese patrón, así que **hereda el defecto**. No se corrige aquí: exige migración, censo de datos reales y autorización |
| **I-030** (mensajes de base de datos sin tildes) | Las migraciones nuevas escribirán sus frases **acentuadas**, como hizo `0050`. La deuda vieja se arregla entera de una vez, no a trozos |
| Todo lo demás | Sin cambios: I-109, I-106, I-100, I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-024, I-021, I-023, I-059, I-060 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esta etapa NO autoriza la Etapa 1.** Hace falta una autorización explícita nueva.
2. **Lee D-185 entero antes de tocar el modelo de datos.** La Decisión 1 —tablas propias, no
   columnas en `memberships`— es la que sostiene el resto, y equivocarla significa migrar datos
   sensibles después.
3. **`DATA_MODEL` §4.bis es diseño, no esquema.** Cuando lo implementes, muévelo a §4 con su número
   de migración y quita la advertencia.
4. **Las funciones nuevas necesitan `revoke execute … from anon, public` explícito** y entrar en las
   **dos** listas blancas —`verify:remote` y `tests/db/catalog.test.ts`— que `SECURITY` §4.5 obliga a
   tocar juntas. Es lo que costó I-020 e I-078.
5. **`pg_cron` y `pg_net` se crean en la migración**, nunca a mano desde el panel de Supabase.
6. **No crees un segundo service worker.** Los oyentes van al final de `public/sw.js` (BR-V04).
7. **Los textos visibles se acuñan en la Etapa 2**, ampliando antes el Anexo A y el Anexo B de
   `UX_COPY_GUIDELINES` (`CLAUDE.md` §35.2.3). En esta etapa no se escribió ninguno y la guía no se
   tocó a propósito.
8. **La rama es `feature/cuentas-y-recordatorios`** y no se ha fusionado a `main`.

---

## Mantenimiento post-9 — cuentas de cobro y recordatorios, **ETAPA 1 de 7**: base de datos (`0051`, D-185, 2026-09-11)

Autorizada expresamente el mismo día, después de cerrar la Etapa 0. **No es una Fase 10** y no lleva
etiqueta `fase-*`.

> **APLICADA EN LOCAL. EL PROYECTO REAL NO LA TIENE.** Promover a producción es la **Etapa 7** y
> necesita su propia autorización. La base de producción sigue en **50 migraciones**.
> **No hay ninguna pantalla**: eso es la Etapa 2.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Dos tablas nuevas | **`seller_payment_accounts`** (cuentas para recibir pagos) y **`seller_payment_reminders`** (recordatorios semanales). **Tablas propias, no columnas de `memberships`**: esa fila la pueden leer el personal y el vendedor padre, y el contrato dice que **solo el vendedor** ve esto (BR-M02, `SECURITY` §4.14) |
| Tres enumerados | `payment_account_kind` (`nequi` · `daviplata` · `bank`), `bank_account_type` (`savings` · `checking`), `payment_reminder_status` (`active` · `paused` · `archived`) |
| Qué guarda una cuenta | Titular y número: teléfono para Nequi y Daviplata; banco, tipo, número y titular para una cuenta bancaria. **Sin documento de identidad.** Etiqueta opcional y orden |
| El tope de 5, como forma de la tabla | Una cuenta activa ocupa una **posición 1..5 única por vendedor**: no hay sexta. De ahí salen a la vez el tope, el orden del mensaje y la ausencia de condición de carrera. Archivar **libera** la posición |
| Sin cuentas repetidas | Índice único parcial que compara **solo dígitos**, para que «300 123 4567» y «3001234567» sean la misma (BR-M08, D-184) |
| Qué guarda un recordatorio | Día ISO 1..7, hora **con segundos a cero** —la precisión es de minuto—, estado, y su propio mensaje con el mismo interruptor y la misma coherencia que `0050` |
| El reloj | **`next_run_at` materializado**, calculado en `America/Bogota` con la zona nombrada, con índice parcial `WHERE status = 'active'`. Lo mantiene un trigger que **solo** recalcula si cambia el horario o se reactiva: el motor de la Etapa 3 adelantará esa columna y un trigger que recalculara siempre lo dejaría en bucle |
| El tope de 14 | Trigger que cuenta, con **cerrojo de aviso por vendedor** (`pg_advisory_xact_lock`) para cerrar la carrera. Un pausado no cuenta y **reactivar vuelve a comprobar** |
| Ocho RPC | `create/update/archive/restore/reorder_seller_payment_account(s)` y `create/update_payment_reminder`, `set_payment_reminder_status`. **Ninguna recibe identificador de vendedor**: sale de `auth.uid()` |
| Aislamiento | Una política, y es de **`SELECT`**. `authenticated` no tiene `INSERT`, `UPDATE` ni `DELETE`: comprobado con sesión real, los tres dan `42501`. Las RPC son la **única** puerta |
| Bitácora | `payment_account.*` y `payment_reminder.*` en `audit_logs`, **sin el número, sin el titular y sin el mensaje**: esa tabla la lee el personal entero (BR-D04) |
| Tipos | `src/types/database.types.ts` regenerado: **+362 líneas, 0 eliminadas** |

**Lo que NO trae, y es deliberado:** ni `pg_cron`, ni `pg_net`, ni ocurrencias, ni el `kind` nuevo de
`notifications`, ni outbox, ni push, ni una sola pantalla. Son las etapas 2 a 5.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npm run db:reset` + `npm run seed:local` | ✅ 51 migraciones desde cero |
| `tests/db/payment-accounts-reminders.test.ts` | ✅ **62/62** |
| `npm run test:db` | ✅ **889/889** (40 archivos, **+62**) |
| `npm run verify` | ✅ typecheck · lint con los 2 avisos preexistentes · **896/896** unitarias · build |
| `npm run verify:remote` | **No ejecutado a propósito**: apunta al proyecto real y esta etapa no toca producción |

**Se comprobó al revés.** Con la política de `SELECT` cambiada por la «clásica» de organización,
**12 pruebas fallan**, entre ellas las cinco del aislamiento (M-02, M-03, M-04, M-05, S-02). Detalle
en `TEST_RESULTS.md`.

**Dos errores encontrados durante el trabajo, los dos corregidos:**

1. **`catalog.test.ts` falló al aplicar la migración**, listando las ocho funciones nuevas como
   «internas ejecutables por `authenticated`». Funcionó como debía: es la red que existe desde I-078.
   Se añadieron a las **dos** listas blancas —`catalog.test.ts` y `verify-remote.ts`— junto con la
   comprobación contraria.
2. **`typecheck` falló** en el ayudante de la suite por pasar `null` a un argumento opcional: los
   tipos que genera la CLI los declaran `string | undefined`. Se omite el argumento en vez de mandar
   `null`.

### 3. Migraciones que existen

**`0001`–`0051`.** La nueva es **`0051_seller_payment_accounts_and_reminders.sql`**: dos tablas, tres
enumerados, sus restricciones e índices, RLS con una sola política de `SELECT` por tabla, tres
funciones auxiliares internas, ocho RPC y sus privilegios explícitos.

**Aplicada en local. En el proyecto real siguen 50** (la última, `0050`).

### 4. Variables de entorno requeridas

**Ninguna nueva.** `.env.example`, `check:env` y `vercel.json` **no se tocaron**. Las de Web Push
(`VAPID_*`) se declararán cuando existan las etapas 4 y 5 — no antes: `check:env` rompe el despliegue
si exige una variable que nadie ha creado (I-021).

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **I-108** heredada | El teléfono de una cuenta de Nequi o Daviplata usa el mismo `PHONE_REGEX`, que cuenta **caracteres** y no dígitos. Está dicho en la migración y **no se corrige aquí**: alcanza a tres tablas y exige censar los datos reales |
| **La CLI de Supabase genera tipos distintos** | La instalada (2.111.0) pierde `| null` en seis sitios de tres funciones ya existentes. Se restauraron a mano para no meter una regresión ajena. **Quien regenere los tipos tiene que volver a hacerlo**, o el diff traerá cambios que no son suyos |
| **I-024**, plan Free | Sigue siendo un motivo doble: sin backups, y porque un proyecto pausado no correrá el `pg_cron` de la Etapa 3 (D-186) |
| Todo lo demás | Sin cambios: I-109, I-106, I-100, I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-024, I-021, I-023, I-030, I-059, I-060 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Etapa 2.** Hace falta una autorización explícita nueva.
2. **`0051` es inmutable en cuanto se aplique al proyecto real** (regla 2 de `HANDOFF` §8). Hoy solo
   está en local, pero cualquier corrección conviene hacerla como migración nueva si ya se promovió.
3. **No añadas políticas de escritura a esas dos tablas.** Si lo haces, el tope, el orden y la
   bitácora dejan de ser inevitables. Hay pruebas que lo defienden (M-08, M-09, M-09b, S-03).
4. **No pongas `size` ni cifras de precio en la pantalla de la Etapa 2**: lee `UX_COPY_GUIDELINES`
   entera y **amplía el Anexo A antes** de escribir el primer texto (`CLAUDE.md` §35.2.3). Los
   términos de pantalla todavía no existen.
5. **Los argumentos opcionales de las RPC son `string | undefined`**: omítelos, no mandes `null`.
6. **La rama sigue siendo `feature/cuentas-y-recordatorios`**, sin fusionar a `main`.

---

## Mantenimiento post-9 — premios configurables, **ENTREGA 5 de 5: COMPLETA EN PRODUCCIÓN**, las tres puertas (`0058`–`0066`, `da81663`, D-204 a D-207, 2026-09-17)

Encargo del dueño, autorizado puerta por puerta el mismo día. **La Entrega 5 queda cerrada**: las migraciones de
premios configurables están en el proyecto real, el código va desplegado y la rifa real usa los seis premios.

> **EN PRODUCCIÓN.** `0001`–`0066` aplicadas, `da81663` servido y «SORTEO CAMIONETA KIA 2027» en modo
> `configurable` desde las **17:40:12.566 UTC** del 2026-09-17. Sin etiqueta, sin fusionar la rama y sin tocar
> ningún dato de negocio.

### 1. Funcionalidades implementadas

| Puerta | Qué quedó |
|---|---|
| **1 · migraciones y despliegue** | `0058`–`0066` aplicadas de 14:04:05 a 14:05:58 UTC con respaldo previo validado; `c48437a..da81663` en avance rápido y `dpl_7uUohsc1foH9FHaoY8s2hZKJpRQo` READY a las 14:08:53; identificador `9c2d9748c2e7` servido |
| **2 · la fecha de fin** | La rifa termina el **21/12/2026** desde las 15:21:19 UTC, con **5** avisos —uno por membresía activa, el del Dueño incluido— y su bitácora. La guardó una **sesión autorizada de Administrador**, no la del Dueño: **desviación aceptada por el dueño**, con el actor real conservado (`RUNBOOK` §8.3) |
| **3 · la transición** | Vista previa única a las 17:39:28 y aplicación de 17:40:09 a 17:40:13 UTC: transición `af9cdbe2-0d50-43db-b12a-42ded57b1cae`, huella `43880580a641…`, instante efectivo 17:40:12.566 UTC, **6 premios, 6 versiones, 7 períodos y 9 alternativas**, 5 avisos y 2 filas de bitácora de «Sistema» — **37** filas propias |
| **Los seis premios** | Diario $500.000 (número diario, 4 cifras, lunes a viernes del 17/09 al 27/11, lotería correspondiente) · Fin de semana $2.000.000 (semanal, sábados del 19/09 al 28/11, Boyacá) · Principal (diario, 21/12, Cundinamarca) con una de: Camioneta KIA, Renault Alaskan modelo 2023 y $20.000.000, $120.000.000, **Renault Logan Zen público modelo 2023** y $70.000.000 · Tres cifras $1.000.000 (últimas tres, 21/12, Cundinamarca) · Especial semanal $1.000.000 (semanal, 1–5 y 16–19 de diciembre) · 15 de diciembre $7.000.000 (semanal, Cruz Roja) |
| **La frontera temporal** | Los **45** sorteos anteriores al instante —los **25** de I-127 incluidos— conservan el sistema de siempre; los **82** posteriores usan solo los premios configurables |

### 2. Pruebas ejecutadas y resultados

| Comprobación | Resultado |
|---|---|
| `verify:remote` | ✅ **41/41** después de migrar, después del despliegue, después de la transición y en el cierre |
| Matriz de privilegios de las 62 funciones (D-207) | ✅ Exacta en cada una de esas pasadas |
| Delta de estructura de `0058`–`0066` | ✅ **Idéntico** al ensayado en local con los privilegios del proyecto alojado |
| Fotografías fila a fila | ✅ La puerta 1 no cambió ninguna fila de negocio; la puerta 2 dejó la rifa, 2 filas de bitácora y 5 avisos; la puerta 3, **37** filas propias y nada más |
| Actividad concurrente | Clasificada aparte con su bitácora: ventas, abonos —uno corregido a los 30 s—, una boleta creada y aprobada, la corrección del nombre de un cliente y los turnos del sincronizador |
| Respaldos | Dos, `2026-09-17-antes-0058-0066` y `2026-09-17-antes-puerta-3`, los dos **validados restaurándolos en local** |
| Primer turno con el código nuevo (15:10:35) | ✅ 200, sin trabajo y sin errores; reproducido con las funciones puras del código |
| Suites locales | Sin cambios: **1.375** unitarias en 75 archivos y **1.270** de base en 52 (el cierre no toca código) |

**Errores encontrados:** ninguno del producto. Los del procedimiento y de las herramientas están en `TEST_RESULTS`.

### 3. Migraciones que existen

**`0001`–`0066`, ahora también en el proyecto real.** Ninguna nueva en este cierre: `0058`–`0066` se promovieron
tal como estaban, byte a byte.

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **El motor no se ha ejercitado en producción** | El primer sorteo posterior al instante efectivo es **Bogotá 2864 del 17/09** (corte 04:15 UTC del 18), y su único premio aplicable es el **Premio diario**. La observación está pendiente; que Bogotá no se confirme sola (**I-087**) no es, por sí solo, un fallo del motor |
| **I-132, acotada** | En producción, las funciones **anteriores** a esta entrega siguen naciendo con `EXECUTE` para `service_role`. Necesita una auditoría separada |
| **I-130 (info)** | Sin cambios |
| I-075 e I-090 en la E2E completa | Pruebas, no producto |
| Puerta 2 con sesión de Administrador | Registrado como desviación aceptada; el historial conserva quién la hizo |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **La rifa real ya es configurable.** No se repite la transición, no se cambia su configuración desde el script y los premios se editan **solo** por el panel (BR-J09).
2. **Observar el primer resultado posterior al instante** es lo único pendiente de la Entrega 5, y es de **solo lectura**.
3. **Los 25 sorteos de I-127** se resuelven con el sistema de siempre si algún día se confirman: no se cargan resultados sin evidencia oficial.
4. **`verify:remote` tiene que dar 41/41** y la matriz de las 62 funciones, exacta.
5. **La rama sigue sin fusionar** y `main` lleva el código de producción.

---

## Mantenimiento post-9 — premios configurables, **ENTREGA 5 de 5**: la Puerta 1 suspendida antes de escribir, y quién ejecuta cada función de premios (`0066`, D-207, 2026-09-17)

> **Nota posterior (2026-09-17, cierre):** la Puerta 1 se autorizó otra vez ese mismo día y se ejecutó con
> `0058`–`0066` y `da81663`, seguida de las puertas 2 y 3 (sección de arriba). Lo de abajo se conserva como se
> entregó.

Encargo expreso del dueño después de **suspender la Puerta 1**: una corrección local con una migración
nueva `0066`, **sin tocar `0058`–`0065`**, y **un solo commit local sobre `be26419`**. **No completa la
Entrega 5 y no pide ninguna puerta.**

> **PRODUCCIÓN SIN CAMBIOS.** Sigue en la `0057`, sirviendo `c48437a`. La Puerta 1 se autorizó para
> `0058`–`0065` y `be26419` y **no escribió nada**: no hubo respaldo, migración, push, etiqueta ni
> despliegue. La espera del turno del sincronizador se canceló; su vigilante ya había terminado sin
> consultar nada.

**Lo que pasó:** el preflight de solo lectura encontró un pago de $120.000 que el dueño aceptó como
actividad legítima (Opción A). Al preparar la línea base, la estructura del proyecto real mostró que el
privilegio por defecto de sus funciones concede `EXECUTE` a `service_role`, y el de la pila local no:
**el preflight detectó una diferencia real entre los privilegios por defecto de los dos entornos, y se
corrige antes de escribir.** Con `0058`–`0065` aplicadas allí, **35 funciones de la entrega** habrían
quedado ejecutables con la clave de servicio (**I-132**). El dueño lo declaró **bloqueo real de
seguridad** y suspendió la autorización.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| **El inventario** | Las **62** funciones que crean o redefinen `0058`–`0065`, clasificadas **una sola vez** en `scripts/prize-function-grants.ts`, que usan la migración, `verify:remote` y las pruebas |
| **La lista permitida** (D-207) | Las seis RPC del panel → solo `authenticated`; `admin_audit_log` → `authenticated` y `service_role`, su contrato de D-198; `transition_raffle_prize_mode` y `confirm_lottery_result` → **solo `service_role`**; las otras **53** → **nadie** |
| **`match_lottery_result`** | Deja de ser ejecutable por la service role: el único camino es `confirm_lottery_result`, que lo llama dentro |
| **La `0066`** | Quita `EXECUTE` a PUBLIC, anon, authenticated y service_role en las 62, concede las nueve y **se comprueba a sí misma**: si el `EXECUTE` efectivo de alguna no es exactamente el de la lista, o aparece una sobrecarga sin clasificar, falla y no deja nada |
| **`verify:remote`** | **+3 (41)**: la matriz exacta de las 62, ninguna de las 35 ejecutable por `service_role` y ninguna sobrecarga sin clasificar. La de las RPC de loterías ya no pide `match_lottery_result` |
| **Las pruebas del motor** | Lo corren como el dueño de la base (`runLotteryEngine`), no con la service role; M8-05 exige que la service role **no** lo ejecute |
| **Lo que no toca** | El privilegio por defecto del esquema, las 50 funciones anteriores a la entrega, los privilegios de tabla, I-130 y los datos |

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `prize-function-privileges.test.ts` (nueva) | ✅ **15/15** |
| Cadena desde `0057`, **escenario A** (privilegios locales) | Antes de la `0066`: 14 funciones con `service_role`, la matriz falla en 11. Después: ✅ las tres comprobaciones y la suite **15/15** |
| Cadena desde `0057`, **escenario B** (privilegios de producción reproducidos) | Antes: **49**, la matriz falla en 46 y **aparecen los 35**. Después: ✅ las tres y **15/15** |
| **A frente a B** después de la `0066` | **Idénticos**: la matriz `EXECUTE` de las 62, sus definiciones, dueño y ACL, las seis tablas con su RLS y ACL, y sus políticas |
| Suites dirigidas: privilegios, catálogo, seguridad, RLS, premios, motor, transición, avisos, resultados, sincronizador y consenso | ❌→✅ **374/374** en 12 archivos |
| `db:reset` · `seed:local` · `npm run test:db` | ✅ **1.270/1.270** en 52 archivos |
| `npm run verify` | ✅ **1.375/1.375** unitarias en 75 archivos, lint sin errores (2 avisos previos), build |
| `verify:remote` contra la base local | ✅ **41/41** |
| E2E | No se corrió: no cambia la interfaz |
| `git diff --check` · `0058`–`0065` · protegidos | ✅ · sin cambios · mismo SHA-256 |

**Errores encontrados y corregidos:** DB-15 no reconocía la nota de reversión de la `0066` por la tilde;
los comentarios de la migración quedaron sin tildes. Del procedimiento, fuera de Git: el vigilante del
turno terminó con código 4 antes de consultar, y la foto de estructura leía mal las claves primarias
(`TEST_RESULTS`).

### 3. Migraciones que existen

**`0001`–`0066` en local; `0001`–`0057` en el proyecto real.** Nueva:
**`0066_prize_function_privileges.sql`** —revoca y concede `EXECUTE` sobre las 62 funciones de la entrega
y se comprueba a sí misma—. No toca datos, tablas, secuencias, el privilegio por defecto ni `0058`–`0065`.

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **`0058`–`0066` y el código no están en producción** | La rifa real sigue en el sistema de siempre. La autorización anterior **ya no vale**: la próxima Puerta 1 tiene que nombrar `0058`–`0066` y el commit nuevo |
| **I-132, abierta para el resto del esquema** | En producción, **50 funciones anteriores** a la entrega tienen `EXECUTE` para `service_role` que en local no (37 `SECURITY DEFINER`), y toda función nueva nace así. Necesita una auditoría separada |
| **I-129: la fecha real sigue en el 01/11/2026** | Se extiende en la **puerta 2**, con la sesión del Dueño |
| I-127 resuelta en local · I-130 · I-131 | Sin cambios |
| I-075 e I-090 en la E2E completa | Pruebas, no producto; la completa no se corrió |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **La Puerta 1 está suspendida.** Sin una autorización nueva que nombre `0058`–`0066` y el commit nuevo,
   **no** se respalda, migra, empuja ni despliega nada.
2. **El preflight se repite entero**, con línea base nueva, la Opción A —cada diferencia, explicada fila a
   fila— y sin aplicar mientras corra un turno del sincronizador.
3. **Cualquier comparación de estructura se ensaya con los privilegios de producción** (escenario B): la
   pila local no los tiene, y fue justo eso lo que ocultó I-132.
4. **`verify:remote` tiene que dar 41/41** después de aplicar; las tres últimas son las de la `0066`.
5. **Una función nueva de premios no entra sola en la lista.** Hay que añadirla a
   `scripts/prize-function-grants.ts` y fijar su `EXECUTE` en su migración: las comprobaciones solo detectan
   sobrecargas de los nombres ya clasificados, y P1-01 lee `0058`–`0065`.
6. **El motor, en las pruebas, se corre con `runLotteryEngine`**; con la service role responde `42501`.

---

## Mantenimiento post-9 — premios configurables, **ENTREGA 5 de 5**: el aviso de fechas llega también a quien las cambia, y la puerta 2 con la sesión del Dueño (`0065`, D-206 corregida, 2026-09-16)

> **Nota posterior (`0066`, sección de arriba):** la Puerta 1 que aplicaba `0058`–`0065` se **suspendió sin
> escribir nada** (I-132), y `verify:remote` pasa a **41/41**. Lo de abajo se conserva como se entregó.

Encargo expreso del dueño sobre `c32525d`: **la frontera temporal y la protección de los 25 sorteos quedan
aprobadas y no se tocan**, y hay **dos correcciones obligatorias** antes de continuar. Migración nueva
`0065`, **sin editar la `0064`**, y **un solo commit local**. **No completa la Entrega 5 y no pide ninguna
puerta.**

> **PRODUCCIÓN SIN CAMBIOS.** Sigue en la `0057`, sirviendo `c48437a`. La fecha real de la rifa no se
> cambió; no hubo push, etiqueta, respaldo, migración remota, despliegue ni transición.

**Lo que corrigió el dueño:** la regla fue avisar a **todas** las membresías activas —BR-J11 puede seguir
excluyendo al actor en los premios, pero **no reinterpreta BR-R12**—, y la fecha real se extiende **con la
sesión del Dueño**, porque el bloque SQL sin sesión dejaba la bitácora a nombre de «Sistema».

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| **El aviso llega a todas** (BR-R12) | La `0065` redefine **solo** el cuerpo de `raffles_notify_dates_changed`: cada membresía activa recibe **exactamente un aviso, incluida la de quien cambió las fechas** |
| **El actor se conserva** | `actor_profile_id` sigue siendo `auth.uid()` de la sesión, también en el aviso de quien lo hizo, y la bitácora —`raffle.update` y `raffle.dates_change`— sale de la misma sesión. **Sin parámetro de actor ni RPC nueva** |
| **Lo que no cambia** | El disparador y su condición, la atomicidad, el evento, el índice, los datos sin cartera, la bitácora y los privilegios |
| **La pantalla** | «Al guardar, avisaremos de las fechas nuevas a todas las personas de tu organización, también a ti.» |
| **La puerta 2** | `RUNBOOK` §8.3: **el Dueño, con su sesión**, desde Rifas → SORTEO CAMIONETA KIA 2027 → Editar. El agente —que no inicia sesión en producción— lee antes, le da los pasos, **espera su confirmación** y verifica en lectura: la fecha y la misma huella, un aviso por membresía activa con el Dueño como actor, y la bitácora a su nombre. **Retirado** el bloque SQL sin sesión |
| **`verify:remote`** | **+1**: que el cuerpo vigente ya no excluya a quien hizo el cambio |

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npx supabase migration up --local` | ✅ `0065`; sin `EXECUTE` para nadie, disparador activo |
| `raffle-date-notices.test.ts` | ✅ **12/12** (R1-02 reescrita, R1-04 nueva) |
| Unitarias relacionadas | ✅ **52/52** (F7 reescrita) |
| Suites de base de la transición y de los avisos | ✅ **63/63** (51 + 12) |
| `rifa-fechas-aviso.spec.ts` | ✅ **4/4**, y otra vez **4/4** al final sobre el código definitivo |
| Mutación: volver a excluir al actor | ❌ detectada por R1-02, R1-04, la segunda y la tercera de la E2E y `verify:remote`; restaurada con su `md5` |
| `db:reset` · `seed:local` · `npm run test:db` | ✅ **1.255/1.255** en 51 archivos |
| `npm run verify` | ✅ **1.375/1.375** unitarias en 75 archivos, lint sin errores (2 avisos previos), build |
| `verify:remote` contra la base local | ✅ **38/38** |
| Consultas de `RUNBOOK` §8.3, en local | ✅ con la sesión del Dueño; guardar lo mismo no cambia nada; un cambio sin sesión, delatado; 10 casos de lo que normaliza el formulario |
| Capturas de la frase | Una línea en escritorio y dos en el teléfono |
| `git diff --check` · `0058`–`0064` · protegidos | ✅ · sin cambios · mismo SHA-256 |

**Errores encontrados y corregidos:** ninguno del producto. Del procedimiento: el borrador del SQL con los
escapes Unicode convertidos en caracteres invisibles, una inserción en el `RUNBOOK` rota por el `$'` de
`String.replace`, y una corrida del ensayo cortada que dejó datos de prueba en la base local, borrados
(`TEST_RESULTS`).

### 3. Migraciones que existen

**`0001`–`0065` en local; `0001`–`0057` en el proyecto real.** Nueva:
**`0065_raffle_date_notices_include_actor.sql`** —el cuerpo de `raffles_notify_dates_changed` sin la
exclusión del actor, su comentario y sus revocaciones—. No toca datos, tablas, índices, el disparador ni la
`0064`.

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **`0058`–`0065` y el código no están en producción** | La rifa real sigue en el sistema de siempre hasta pasar las tres puertas |
| **I-129: la fecha real sigue en el 01/11/2026** | Se extiende en la **puerta 2**, con la sesión del Dueño |
| **I-127: resuelta en local** | Sin cambios respecto de la `0064` |
| **I-131 (info)** · **I-130 (info)** | Sin cambios |
| I-075 e I-090 en la E2E completa | Pruebas, no producto; la completa no se corrió |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto no completa la Entrega 5 ni autoriza ninguna puerta.** Hace falta una instrucción nueva.
2. **La puerta 2 la hace el Dueño con su sesión** (`RUNBOOK` §8.3). Sin una sesión segura suya, **detente**,
   dale los pasos y espera su confirmación; después, **solo lectura**. **Nunca** SQL sin sesión, service
   role, una RPC que reciba el actor ni su contraseña.
3. **La puerta 1 aplica `0058`–`0065`**, y `verify:remote` tiene que dar **38/38**: la última comprueba la
   `0065`.
4. **Con 5 membresías activas salen 5 avisos**, el del Dueño incluido.
5. Sigue valiendo lo de la sección de la `0064`: preflight y respaldo nuevos, la vista previa con los 25
   sorteos entre los «sin resultado», y ningún resultado sin evidencia.

---

## Mantenimiento post-9 — premios configurables, **ENTREGA 5 de 5**: corrección local previa a producción, el instante efectivo y el aviso de fechas (`0064`, D-206, 2026-09-16)

> **Nota posterior (`0065`, sección de arriba):** el aviso de fechas **ya no excluye** a quien las cambia, y
> la puerta 2 **ya no usa** el bloque SQL de §8.3: la hace el Dueño con su sesión. Lo de abajo se conserva
> como se entregó.

Encargo expreso después del preflight detenido: una **corrección local** con una migración nueva `0064`,
sin tocar `0058`–`0063`, y **un solo commit local**. **No es una Fase 10**, no lleva etiqueta, **no
completa la Entrega 5** y **no prepara todavía la primera puerta de producción**.

> **PRODUCCIÓN SIN CAMBIOS.** Sigue en la `0057`, sirviendo `c48437a`. La fecha real de la rifa no se
> cambió, la rifa sigue en `legacy`, no hubo push, etiqueta, despliegue ni transición.

**Lo que decidió el dueño:** la rifa es `d64af684-1378-45b9-bb71-2141a58a5013`, de la organización
«Rifas» (`ec88961d-7c81-4b27-ae03-d9bccc73eda6`), **«SORTEO CAMIONETA KIA 2027»**, con el «2027»; su fin se
extiende **hasta el 21/12/2026 inclusive**, todavía no; y los 25 sorteos de I-127 **ni se quedan sin
coincidencias para siempre ni reciben resultados inventados**: conservan el motor de siempre.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| **El instante efectivo** | `raffle_prize_transitions.effective_at`: la publicación de la última versión inicial, `NOT NULL` y `>= transitioned_at` |
| **Una frontera** | `raffle_prize_transition_draw_mode(instante, programación)` con `raffle_prize_draw_cutoff`: corte `<=` instante, sistema de siempre; `>`, premios; desconocido, `NULL`. Y `raffle_prize_draw_mode(rifa, programación)`: heredada, siempre; configurable sin transición, premios —**como antes**—; transformada, la frontera |
| **El motor** | Toma el cerrojo de configuración de **todas** las rifas del sorteo antes de decidir —espera a una transición en curso—, reparte las rifas entre las dos ramas sin cambiar lo que comparan, y **no mezcla sistemas** en un resultado ya procesado |
| **Las defensas** | Una fotografía del lado de siempre no lleva enlace; **ningún enlace** entra del lado de siempre |
| **La transición** | Ya **no espera** a los sorteos jugados sin resultado; **sigue esperando** a un corte desconocido en una semana empezada, ahora también en borrador; comprueba todo otra vez contra el instante; y la respuesta, la vista previa y la bitácora cuentan los sorteos que conservan el sistema de siempre |
| **El aviso de fechas (BR-R12)** | Disparador general: cambiar inicio o fin de una rifa **activa** avisa a cada membresía activa —menos a quien lo hizo— en la misma transacción, sin cartera, idempotente, y deja su fila de bitácora. La pantalla de editar lo anuncia antes de guardar |
| **Procedimiento de producción** | `RUNBOOK` §8 con **tres puertas** —migraciones y despliegue, extender la fecha con su aviso, la transición—, el bloque SQL comprobado de la extensión y qué pasa después con los sorteos de siempre |

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npx supabase migration up --local` | ✅ `0064` sobre la base con la semilla; privilegios comprobados |
| `raffle-prize-transition.test.ts` antes de adaptarla | ❌ 16 fallos en cascada por dos inserciones a mano sin `effective_at` (T1-06, T1-07) → adaptada |
| `raffle-prize-transition.test.ts` · `raffle-date-notices.test.ts` | ✅ **51/51** · ✅ **11/11** |
| Cinco mutaciones de la frontera, el cerrojo, el enrutamiento y el aviso | ❌ detectadas todas; funciones y disparador restaurados con su `md5` |
| `npm run test:db`, primera corrida | ❌ **M10-01**: la frontera se evaluaba por fotografía (114 llamadas); CTE `materialized` en la propia `0064` |
| `db:reset` · `seed:local` · `npm run test:db` | ✅ **1.254/1.254** en 51 archivos |
| Arnés de rendimiento con 5.000 boletas | Motor 4–16 ms a cada lado, transición 52–69 ms, aviso de fechas 4 ms |
| `npm run verify` | ✅ **1.375/1.375** unitarias en 75 archivos, lint sin errores (2 avisos previos), build |
| `verify:remote` contra la base local | ✅ **37/37** |
| El bloque SQL de `RUNBOOK` §8.3, ejecutado en local | ✅ 36 avisos para 36 membresías; con otro nombre, nada |
| E2E dirigida tras `db:reset` y `seed:local` —`rifa-fechas-aviso`, `premios-transicion`, `owner-raffles`, `premios`, `privacidad-admin` y su versión móvil— | ❌→✅ **52/53**: la prueba **nueva** del borrador escribía antes de la hidratación; corregida, **9/9** en tres repeticiones, y la mutación «anunciar también en borradores», detectada |
| `git diff --check` · `0058`–`0063` · protegidos | ✅ · sin cambios · mismo SHA-256 |

**Errores encontrados y corregidos:** el de M10-01, que era del producto y se corrigió en la migración
antes del commit; y, de las pruebas y el procedimiento, las fechas de 2066 desplazadas un día, números
semanales de cinco cifras, el reformateo ajeno de `prettier`, `form.watch`, la prueba E2E nueva que escribía antes de la hidratación y dos errores de formato en
`TESTING` y en el borrador de `RUNBOOK` (`TEST_RESULTS`).

### 3. Migraciones que existen

**`0001`–`0064` en local; `0001`–`0057` en el proyecto real.** Nueva: **`0064_prize_transition_instant_raffle_date_notices.sql`**
—`effective_at` y su relleno, la frontera, el motor y sus dos defensas, la transición sin la espera por
resultados, el `kind` `raffle.dates_changed` con su índice y su disparador, y los privilegios—. Sustituye
`raffle_prize_transition_pending_draws` y la ocurrencia jugada de un argumento.

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **`0058`–`0064` y el código no están en producción** | La rifa real sigue en el sistema de siempre hasta pasar las tres puertas |
| **I-129: la fecha real sigue en el 01/11/2026** | Decidida la extensión; se hace en la **puerta 2** |
| **I-127: resuelta en local** | Se resuelve en producción con la `0064` y la transición |
| **I-131 (info):** una corrección a mano de la hora de un sorteo ya resuelto que cruce el instante hace que el motor se niegue a completarlo | No lo hace la sincronización; `RUNBOOK` §8.6 dice qué hacer |
| **I-130 (info)** | Sin cambios |
| I-075 e I-090 en la E2E completa | Pruebas, no producto; la completa no se repitió en esta corrección |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto no completa la Entrega 5 ni autoriza ninguna puerta.** Hace falta una instrucción nueva.
2. **Las tres puertas van en orden** (`RUNBOOK` §8.0): migraciones y despliegue; extender la fecha con su
   aviso; la transición. La segunda **necesita** la `0064`: sin ella, extender no avisaría.
3. **Repite el preflight de solo lectura y genera un respaldo nuevo** justo antes de la primera escritura.
4. **La vista previa real** tiene que contar los sorteos que conservan el sistema de siempre, con los 25
   de I-127 entre los que no tienen resultado.
5. **No cargues resultados sin evidencia** ni corrijas a mano la hora de un sorteo ya resuelto (I-131).

---

## Mantenimiento post-9 — premios configurables, **ENTREGA 5 de 5**: auditoría local y preflight, DETENIDA (D-205, 2026-09-16)

Autorizada expresamente, **la Entrega 5 completa** con dos puertas. **No es una Fase 10** y no lleva
etiqueta `fase-*`. Se hizo la parte local entera y el preflight de **solo lectura** del proyecto real, y
ahí se detuvo: **las dos condiciones de parada del encargo se cumplen** y ninguna se puede resolver sin el
dueño. **La primera puerta no se alcanzó.**

> **PRODUCCIÓN SIN CAMBIOS.** Sigue en la `0057`, sirviendo `c48437a`. Sin respaldo nuevo, sin migraciones,
> sin push, sin despliegue y sin vista previa de la transición. La rifa real sigue en `legacy`.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| **I-128, resuelta** | J13 en **2054**, con el calendario de 2026 y sin compartir fechas con otra suite; demostrado con el reloj de la base local simulado antes, durante y después de noviembre y diciembre de 2026 |
| **La puerta de producción del script** | `raffle-prize-transition-guard.ts`: destino explícito y de verdad remoto; para aplicar en producción, la huella de una vista previa anterior —que el script repite y compara—, `--apply` y el identificador de la rifa escrito dos veces. Una respuesta incierta no se da por fallida ni se repite. Sin identificadores de producción en el código |
| **`verify:remote`** | +3 comprobaciones de solo lectura: las cinco tablas de premios, las seis RPC para `authenticated` y no para `anon`, y nada más que `SELECT` para las sesiones. **34/34** contra la base local |
| **El preflight de producción** | Sondas de solo lectura (`build/e5/`, fuera de Git): inventario, la rifa candidata por identificador y organización, sus conteos de control y huellas, la programación, los resultados, las membresías que recibirían el aviso y la réplica de la comprobación de I-127, probada idéntica a la función de la `0063` |

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `db:reset` · `seed:local` | ✅ `0001`–`0063` |
| J13 con el reloj simulado (8 fechas) | La anterior falla desde el 02/11/2026; la nueva, **6/6** en las ocho. Archivo completo **94/94** |
| `raffle-prize-transition-guard.test.ts` y cuatro mutaciones de la puerta | ✅ **26/26**; cada mutación, detectada por **una** prueba |
| Ensayo local del script —rechazos, vista previa, aplicación y reintento— y de la sonda de verificación posterior | ✅ sin escribir nada en los rechazos; 1 transición, 6 premios, 4 avisos y 1 fila de bitácora al aplicar; nada al repetir; sonda en verde |
| Banco de rendimiento con 5.000 boletas, en una transacción deshecha | Transición 44–50 ms; motor configurable 34–43 ms (102 enlaces, 4 llamadas como máximo por función); heredado 20–73 ms, sin diferencia medible con la defensa nueva |
| `npm run test:db` | ✅ **1.230/1.230** en 50 archivos (81 s) |
| `npm run verify` | ❌ → ✅ `tsc` TS2559 en el script, corregido; lint **0 errores** (2 avisos preexistentes), **1.363/1.363** unitarias en 74 archivos, build |
| `npm run test:e2e` completa | **742/744** en 43,1 min: `back-navigation:25` (**I-075**) y `ventas-por-fecha:163` (**I-090**, «recibido 54»); aislados **9/9** y **18/18** |
| Preflight: `migration list`, `db push --dry-run` y las dos sondas | `0058`–`0063` pendientes y nada más; la rifa termina el **01/11/2026**; **25** sorteos sin resultado confirmado |
| `git diff --check` · SHA-256 de los dos archivos protegidos | ✅ · ✅ iguales al inicio |

**Errores encontrados y corregidos:** TS2559 al pasar `process.env` entero a la puerta; un filtro `-t "J13"`
que arrastraba J2-04 en la simulación; y tres fallos del banco de medición —escapes de `psql` perdidos,
rutas convertidas por Git Bash y `auto_explain` solo para `supabase_admin`—. **Ninguno era del producto.**

### 3. Migraciones que existen

**`0001`–`0063` en local; `0001`–`0057` en el proyecto real**, comprobado con `migration list`. **Esta
entrega no crea ninguna.** `db push --dry-run` lista exactamente `0058`–`0063`, y cada una aparece solo en
el commit que la creó.

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **I-129: la rifa real termina el 01/11/2026** | Bloquea la transición: ningún premio cabe en sus fechas. Decisión del dueño |
| **I-127: 25 sorteos jugados sin resultado confirmado**, del 27/07 al 24/08/2026 | Bloquea la transición. Esperar no lo resuelve (horizonte de 10 días). Decisión del dueño |
| **I-130: privilegios de `audit_logs_id_seq` más amplios en el proyecto real** | Info: no alcanzable desde la API. Una migración futura con autorización |
| `0058`–`0063` y el código no están en producción | Lo previsto hasta pasar la primera puerta |
| I-075 e I-090 en la E2E completa | Pruebas, no producto; verdes en aislamiento |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Las decisiones del dueño sobre I-129 e I-127**, antes que nada. Sin ellas no hay nada que aplicar.
2. **Repetir el preflight de solo lectura** (`RUNBOOK` §8.2, la réplica si la `0063` aún no está) justo antes
   de la primera puerta: los conteos y la lista de sorteos cambian con la operación.
3. **Respaldo nuevo** antes de la primera escritura, no el de hoy: no se generó.
4. **La rifa se elige por identificador y organización**: `d64af684-1378-45b9-bb71-2141a58a5013` de
   `ec88961d-7c81-4b27-ae03-d9bccc73eda6`, hoy «SORTEO CAMIONETA KIA 2027».
5. **No se relaja I-127 ni se cambian fechas** sin decisión expresa; una regla nueva para los sorteos
   anteriores a los resultados automáticos sería una migración `0064` con sus pruebas.
6. **El script contra producción** exige `--production`, la huella de una vista previa anterior y
   `--confirm-raffle` (`RUNBOOK` §8.3).

---

## Mantenimiento post-9 — premios configurables, **ENTREGA 4 de 5**: la transición de una rifa existente (`0063`, D-204, 2026-09-16)

Autorizada expresamente, **solo la Entrega 4**. **No es una Fase 10**, no lleva etiqueta `fase-*` y
**no autoriza la Entrega 5**. Antes de programar se preguntó al dueño el nombre y las fechas de la rifa
real —**no se dieron**, así que se preparó y probó con una rifa local equivalente— y desde cuándo
juegan el diario y el de los sábados: **«Sí, desde el primer sorteo pendiente»** el día de la
transición.

> **SOLO EN LOCAL.** El proyecto real sigue en la `0057` y no se consultó. **Ninguna rifa real cambió
> de `legacy` a `configurable`.** No hubo push, etiqueta ni despliegue.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| **La operación** | `transition_raffle_prize_mode`, **solo para la service role**: convierte **una** rifa elegida por identificador, con organización, nombre, estado y fechas comprobados, **entera o nada**, sin cambiar su estado ni sus fechas |
| **La vista previa** | Por omisión: ejecuta la transición completa —con las comprobaciones diferidas— y la deshace, devolviendo lo que habría quedado |
| **Lo que la detiene** | Sorteos de la ventana ya jugados sin resultado confirmado o de hora desconocida en una semana empezada (rifa activa); ocurrencias configuradas cuyo corte ya pasó; conflictos (BR-J08); fechas fuera de la rifa; estados parciales; otra configuración sobre una rifa ya convertida |
| **La puerta** | `raffle_prize_transitions`, una por rifa, inmutable y sin privilegios para nadie; el disparador de `raffles` solo deja pasar a `configurable` fuera del borrador con la fila escrita **en la misma transacción** |
| **Lo que deja** | Seis premios con versión «Sistema», **un** aviso por membresía activa (si la rifa está activa) y **una** fila `raffle.prize_mode_transition`; ni una fila de la cartera ni de las coincidencias |
| **Los seis premios** | `confirmedRafflePrizes`: diario $500.000 hasta el 27 de noviembre, fin de semana $2.000.000 hasta el 28, principal con cuatro alternativas y **cuatro** cifras el 21 de diciembre, especial de **tres** cifras $1.000.000 ese mismo día, especial semanal $1.000.000 del 1 al 5 y del 16 al 19, y $7.000.000 el 15 con Cruz Roja. `confirmedPrizeStarts` calcula el primer sorteo pendiente y esquiva los cancelados |
| **La corrección previa** | Son **seis**: el caso «semanal, lunes 14, Cundinamarca, $400.000» sale de J13 y queda como ejemplo genérico identificado en J3-03 |
| **El script** | `scripts/raffle-prize-transition.ts`: vista previa legible, `--apply`, y **se niega sin `--local`** antes de leer credenciales |
| **El procedimiento de la Entrega 5** | `RUNBOOK` §8: datos, comprobaciones de solo lectura, aplicación, qué hacer si se niega y lo que nunca se hace |

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| Línea base en `e59d8de`: `db:reset`, `seed:local`, `test:db`, `verify` | ✅ `test:db` **1.192/1.192** en 49 archivos · ✅ `verify`: lint 0 errores y los 2 avisos preexistentes, **1.307/1.307** unitarias en 72 archivos, build |
| `raffle-prize-transition.test.ts` unitaria | ✅ **30/30** a la primera |
| `raffle-prize-transition.test.ts` de base · `raffle-prizes.test.ts` corregida | ❌ 34/37 → ✅ **38/38** (con T1-04b) · ✅ **94/94** |
| Cuatro **mutaciones** de la `0063` —puerta sin `xact_id`, sin sorteos pendientes, corte solo con la hora original, reintento sin huella— | ❌ detectadas por **1, 4, 1 y 3** pruebas; restauradas desde la migración y la suite volvió a **37/37** |
| Ensayo del script en local, con una rifa de 2026 | ✅ se negó sin programación (**10** pendientes, enumerados) y sin `--local`; vista previa con el primer sorteo pendiente el 16 y el 19 de septiembre; aplicó y el reintento no escribió nada. Datos borrados al terminar |
| `npm run db:reset` · `npm run seed:local` | ✅ `0001`–`0063` |
| `npm run test:db` | ✅ **1.230/1.230** en 50 archivos (**+38**, +1 archivo) |
| `npm run verify` | ✅ typecheck · lint **0 errores** y los 2 avisos preexistentes · **1.337/1.337** unitarias en 73 archivos (**+30**, +1 archivo) · build |
| E2E dirigida —rifas, premios (escritorio y móvil), lotería fija, **transición**, panel de loterías y tick, privacidad del personal, equipo y seguridad— | ✅ **119/119** en 9,0 min, 12 especificaciones |
| `npm run test:e2e` completa, con base recién sembrada | **742/744** en 39,6 min: `ventas-por-fecha:163` («esperado < 26», **recibido 54**) y `:238` (modo estricto, copia oculta fuera de `main`), **I-090**. Relanzado el archivo **solo tres veces**, cada una tras `db:reset` + `seed:local`: `:163` **3/3**; `:238` y `:247` se alternan con su firma registrada (17/18 cada vez). `ReportsView.tsx` no se tocó |
| `git diff --check` | ✅ también con los archivos nuevos |

**Errores encontrados y corregidos** (detalle en `TEST_RESULTS`, 2026-09-16): la migración normalizaba la
configuración antes de mirar el estado de la rifa —un estado parcial salía como error de fechas— y **se
reordenó**; un escenario de la suite nueva contaminaba otro con una fecha compartida y se movió; la CLI
de Supabase falló una vez al conectar y aplicó al reintentar; el `webServer` de Playwright agotó sus
180 s y se levantó el servidor aparte; y seis archivos propios necesitaron `prettier --write`. **Solo el
primero tocaba el producto**, y era el orden de un mensaje.

### 3. Migraciones que existen

**`0001`–`0063` en local; `0001`–`0057` en el proyecto real.** La **`0063`** crea
`raffle_prize_transitions` y su guarda, `raffle_prize_transition_open`, la operación
`transition_raffle_prize_mode` con sus piezas internas y dos espejos de texto, y vuelve a escribir
`raffles_guard_prize_config` con el cuerpo de `0060` y **una** puerta más. No toca datos. **Las `0058`
a `0062` no se editaron.**

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **I-127: la transición real puede quedar detenida** | Probable en producción: sorteos anteriores a los resultados automáticos y loterías que se confirman a mano. Decisión del dueño en la Entrega 5 |
| **I-128: J13-06 depende del reloj** | Dejará de pasar desde el 2 de noviembre de 2026. Anterior a esta entrega; no se corrigió por alcance |
| **La `0058` a la `0063` no están en producción** | Lo previsto: la Entrega 5 |
| **El nombre y las fechas de la rifa real no se conocen** | La Entrega 5 los suministra (`RUNBOOK` §8.1); `HANDOFF` recuerda que el catálogo de producción mostraba «SORTEO CAMIONETA KIA 2026», y no se usa para elegir nada |
| **I-090**, otra vez en la E2E completa | Pruebas que dependen de lo acumulado y de la llegada por streaming, no defectos del producto: `:163` pasa en aislamiento; `:238` y `:247` se alternan también aislados, como ya estaba registrado |
| Todo lo demás | Sin cambios: I-024, I-021, I-023, I-030, I-059, I-060, I-090, I-106, I-117, I-119, I-120 e I-124 en producción |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Entrega 5.** Hace falta una autorización explícita nueva.
2. **La transición no se hace a mano**: ni `UPDATE` de `prize_mode`, ni filas en
   `raffle_prize_transitions`, ni el disparador apagado. Solo `transition_raffle_prize_mode`.
3. **Los seis premios viven en `confirmedRafflePrizes`**: no se escriben otra vez en SQL, en pruebas ni en
   el script.
4. **Antes de convertir la rifa real, `RUNBOOK` §8** y la consulta de sorteos pendientes: si devuelve
   filas, es **I-127** y decide el dueño.
5. **El script se niega sin `--local`**: habilitarlo contra producción es parte de la Entrega 5, con
   autorización.
6. **La `0063` no se edita**: otra corrección sería una `0064`. Los documentos siguen en CRLF.

---

## Mantenimiento post-9 — premios configurables, **corrección de la ENTREGA 3**: el corte efectivo y el texto de los avisos (`0062`, D-203 Decisiones 9 y 10, 2026-09-16)

Autorizada expresamente, **solo esta corrección y antes de la Entrega 4**. **No es una Fase 10**, no
lleva etiqueta `fase-*` y **no autoriza la Entrega 4**. El dueño decidió I-125 antes de empezar: el
corte es `least(original, oficial)`.

> **SOLO EN LOCAL.** El proyecto real sigue en la `0057`. **Ninguna rifa cambió de `legacy` a
> `configurable`**, no se cargaron los premios de la rifa actual y no se reprocesó ningún resultado.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| **El corte efectivo (I-125)** | La versión de un premio que aplica a un sorteo es la última publicada **estrictamente antes de `least(original, oficial)`**: en un sorteo normal las dos horas coinciden; en uno aplazado manda la original; **en uno adelantado, la oficial**. Una versión publicada cuando el sorteo ya debía haberse jugado **nunca** aplica, y si falta una hora no hay corte y no se supone nada (BR-J09) |
| **Una sola definición** | `raffle_prize_draw_cutoff(programación)`, que usan el motor, la defensa de los enlaces y la validación de publicaciones. Las tres funciones de versión reciben el corte ya calculado y no cambian |
| **Lo guardado no cambia** | La migración no toca datos, y un enlace conserva su versión aunque después cambien los premios o la programación, también al reintentar |
| **El espejo puro** | `prizeDrawCutoff` en `matching.ts`, comparado con la base en cinco casos y una programación inexistente |
| **El texto de un resultado (I-126)** | Los avisos nombran el resultado y dicen que una boleta **coincide con este resultado**, con los plurales concordados; el recuadro del Panel dice «Ninguna de tus boletas coincidió con este resultado.» y «Ninguna boleta coincidió con este resultado.». Sin detalles de premios y sin pantallas nuevas |
| **El estado documentado** | `HANDOFF` deja de contradecirse: tres entregas **solo en local**, las rifas existentes en `legacy` y la Entrega 4 **sin autorizar** |

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| Línea base proporcional, en `a00b52c` | ✅ unitarias de premios, Panel y avisos **138/138** · base de datos del motor, premios, loterías y catálogo **183/183** |
| Tres **mutaciones** del corte —solo la hora original, `least` sin tratar el NULL y `<=`— | ❌ detectadas por **7**, **4** y **1** pruebas; los cuerpos se restauraron y se comprobaron por `md5` |
| `npm run db:reset` · `npm run seed:local` | ✅ `0001`–`0062` |
| Unitarias de premios, Panel y avisos · suite del motor | ✅ **149/149** · ✅ **50/50** |
| `npm run test:db` | ✅ **1.192/1.192** en 49 archivos (**+11**) |
| `npm run verify` | ✅ typecheck · lint **0 errores** y los 2 avisos preexistentes · **1.307/1.307** unitarias en 72 archivos (**+11**) · build |
| E2E dirigida —loterías, tick, cambiar y liberar, privacidad del personal, resultados de la semana, premios y avisos de la campana— | ✅ **176/176** en 10,3 min, en 17 especificaciones |
| `npm run test:e2e` completa, con base recién sembrada | **738/740** en 37,1 min. Los 2 son **I-090** (`ventas-por-fecha:163`, recibido 54) e **I-106** (`catalogo-publico-movil:103`), los mismos de la completa anterior: en aislamiento, `ventas-por-fecha` **18/18** y el catálogo móvil solo **15/15** |

**Errores encontrados y corregidos** (detalle en `TEST_RESULTS`, 2026-09-16): el ensamblado de la
migración con un heredoc de la terminal falló por las comillas y se rehízo por piezas con
comprobaciones; `tsc` rechazó un predicado de tipo en una prueba nueva (TS2677); y dos archivos de
prueba, con pruebas nuevas, necesitaron `prettier --write`. **Ninguno fue un defecto del producto.**

### 3. Migraciones que existen

**`0001`–`0062` en local; `0001`–`0057` en el proyecto real.** La **`0062`** crea
`raffle_prize_draw_cutoff` y vuelve a escribir `match_lottery_result`,
`lottery_ticket_match_prizes_check` y `raffle_prize_cutoff_problem` con su cuerpo anterior y **solo**
el corte cambiado; reafirma sus privilegios y trae una nota de reversión manual. No crea tablas, no
toca datos, no cambia firmas ni el modo de ninguna rifa. **La `0061` no se editó.**

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **I-125 e I-126, resueltas solo en local** | Pendientes de despliegue (Entrega 5); nada de premios configurables está en producción |
| **Una configuración imposible bloquea la confirmación de ese resultado para todas las organizaciones** | Sin cambios desde la Entrega 3: es la defensa pedida |
| **La `0058` a la `0062` no están en producción** | Lo previsto: la Entrega 5 |
| **El modo de una rifa se lee al buscar coincidencias** | La transición de la Entrega 4 no debe dejar sorteos de su ventana sin confirmar |
| **I-090 e I-106**, vistos otra vez en la E2E completa | Pruebas que dependen del orden, no defectos del producto; pasan en aislamiento. Con un dato nuevo en I-106: con solo `ventas-por-fecha` delante, `:103` también cayó |
| Todo lo demás | Sin cambios: I-024, I-021, I-023, I-030, I-059, I-060, I-090, I-106, I-117, I-119, I-120 e I-124 en producción |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Entrega 4.** Hace falta una autorización explícita nueva.
2. **El corte de un sorteo se pide a `raffle_prize_draw_cutoff`**: no escribas `least` ni compares
   con `original_scheduled_at` en otra función.
3. **La `0061` y la `0062` no se editan**: otra corrección sería una `0063`.
4. **Ningún texto de un resultado dice «con este número»**, «ganador» ni que la boleta tiene las
   cuatro cifras (`UX_COPY_GUIDELINES`, Anexo A).
5. Lo de la Entrega 3 sigue en pie: la prioridad es por cliente, fotografía y enlace van en la misma
   sentencia, las pruebas que confirmen resultados necesitan fechas propias y **los documentos están
   en CRLF**.

---

## Mantenimiento post-9 — premios configurables, **ENTREGA 3 de 5**: el motor de coincidencias (`0061`, D-203, 2026-09-16)

Autorizada expresamente, **solo la Entrega 3**. **No es una Fase 10** y no lleva etiqueta `fase-*`.
Antes de programar se preguntó al dueño la unidad de la prioridad de cuatro cifras, y respondió
**«Sí, por cliente»**.

> **SOLO EN LOCAL.** El proyecto real no tiene de la `0058` a la `0061`. **Sin transición** de las
> rifas que ya existían ni carga de la rifa de diciembre (Entrega 4), **sin desplegar** (Entrega 5).

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Dos motores en una transacción | `match_lottery_result` busca las coincidencias de las rifas **heredadas** con el comparador de siempre —misma consulta, con `prize_mode = 'legacy'`— y las de las **configurables** con sus premios. Si la rama configurable falla, **no queda nada escrito**, tampoco lo heredado ni el resultado |
| Qué premios juegan un sorteo | La versión **aplicable al corte original** (BR-J09), vigente, con la fecha y la lotería del sorteo en su calendario —correspondiente o fija—. Una versión archivada no juega; un sorteo aplazado conserva su corte; **sin hora original, falla** |
| Cuatro cifras o las tres últimas | El número de la boleta que diga la versión, comparado como texto: igualdad exacta o sufijo con al menos tres caracteres (BR-J06) |
| **La prioridad, por cliente** | Si un cliente acierta cuatro cifras en un resultado, **pierde todas sus coincidencias de tres cifras** en ese resultado —otras boletas y el otro número—; los demás clientes conservan las suyas. El cliente es el **fotografiado**; una boleta sin cliente es su propia unidad; no cruza rifas. La descartada **no se fotografía** (BR-J07, D-203) |
| La relación histórica | `lottery_ticket_match_prizes`: fotografía, premio y **versión aplicada**, con claves compuestas que impiden cruzar organizaciones, rifas, sorteos o números; **inmutable** e **idempotente**; sin recompensa, calendario, alternativa elegida ni pagos |
| Defensas | Una fotografía configurable se escribe **con** su premio en la misma sentencia; cada enlace se valida con las definiciones canónicas y la prioridad; **dos premios con la misma firma hacen fallar** la confirmación sin elegir |
| Concurrencia | El cerrojo del resultado serializa dos ejecuciones; el de la configuración de cada rifa, las publicaciones |
| Avisos y Panel | Cuentan **boletas**, no fotografías: una boleta configurable puede coincidir por sus dos números. En las heredadas ninguna cifra cambia |
| Lectura y permisos | Lee un enlace quien lee su fotografía; **nadie escribe** —ni la service role—; el motor sigue sin `EXECUTE` para sesiones; `admin_lottery_matches` sin cambios |
| La regla pura | `matching.ts`: `PrizeCandidate` con boleta, rifa y cliente, `prizeClaimantKey`, `resolvePrizeLinks` por cliente y `PrizeSignatureConflictError` |

**Lo que NO trae, a propósito:** transición ni carga de la rifa real, backfill o reprocesamiento,
pantallas o textos de premios para vendedores y clientes, registro de la alternativa elegida, pagos
o entregas de premios, cambios al panel administrativo de premios y despliegue.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| Línea base `npm run test:db` / `npm run verify` | ✅ **1.141/1.141** · ✅ **1.286/1.286** unitarias; ningún fallo preexistente |
| `tests/db/raffle-prize-matching.test.ts` (nuevo) | ✅ **40/40**, con los 30 criterios del encargo y los específicos de la decisión por cliente |
| Cinco **mutaciones** del motor | 4 detectadas por la suite (6, 4, 1 y 1 pruebas); la quinta es un **mutante equivalente**, explicado en `TEST_RESULTS` |
| `npm run test:db` final, desde base limpia | ✅ **1.181/1.181** en 49 archivos (**+40**) |
| `npm run verify` final | ✅ typecheck · lint **0 errores** y los 2 avisos preexistentes · **1.296/1.296** unitarias en 72 archivos (**+10**) · build |
| E2E dirigida —loterías, tick, cambiar y liberar, privacidad del personal, resultados de la semana y premios— | ✅ **126/126** en 8,0 min. La completa **no se corrió**: ninguna ruta, pantalla, acción ni dato del seed cambió, y las seis especificaciones que tocan loterías estaban en la dirigida (`TEST_RESULTS`) |
| Volumen | 5.000 boletas, 107 enlaces en **33 ms**, ninguna función llamada por boleta, y **los enlaces coinciden uno a uno con la regla pura** |

**Errores encontrados y corregidos** (detalle en `TEST_RESULTS`, 2026-09-16): a la primera versión de
la suite **le faltaba comparar la elegibilidad** entre los dos motores —se añadió, y dos mutaciones lo
confirmaron—; una expectativa sobre la boleta anulada después del sorteo estaba mal, porque el motor
de siempre la deja fuera sin aprobación registrada; y tres fallos de la propia prueba, vistos al
revisarla o por `tsc`. **Ninguno fue un defecto del motor.** Al construirlo apareció un **hueco real
de la regla BR-J09** con los sorteos adelantados (I-125), reproducido y **no corregido en silencio**.

### 3. Migraciones que existen

**`0001`–`0061` en local; `0001`–`0057` en el proyecto real.** La **`0061`** crea
`lottery_ticket_match_prizes` con su RLS, sus privilegios y tres disparadores; añade una clave única
compuesta a `lottery_ticket_matches`; crea `raffle_prize_versions_at` y `raffle_prize_draw_prizes`;
y vuelve a escribir `match_lottery_result`, `confirm_lottery_result` —solo los recuentos— y
`raffle_prize_applicable_version` —que delega—. **No modifica migraciones anteriores**, no toca
datos, no cambia el modo de ninguna rifa y no toca la cartera.

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **I-125: un sorteo adelantado toma la versión publicada después de jugarse** | Hueco de BR-J09 tal como está escrita. Solo con un adelanto y un cambio de premio en esa ventana. **Necesita decisión del dueño antes de desplegar** |
| **I-126: el aviso dice «con este número» también en una coincidencia de tres cifras** | Texto impreciso cuando la rifa real tenga su premio de tres cifras (Entrega 4). Las cifras sí son correctas |
| **Una configuración imposible bloquea la confirmación de ese resultado para todas las organizaciones** | Es la defensa pedida: no elegir y no escribir a medias. Hoy no puede ocurrir desde la aplicación; si ocurriera, arreglarlo exige tocar datos a mano |
| **La `0058` a la `0061` no están en producción** | Es lo previsto: la Entrega 5 |
| **El modo de una rifa se lee al buscar coincidencias** | La transición de la Entrega 4 no debe dejar sorteos de la ventana sin confirmar |
| Todo lo demás | Sin cambios: I-024, I-021, I-023, I-030, I-059, I-060, I-090, I-106, I-117, I-119, I-120, I-124 en producción |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Entrega 4.** Hace falta una autorización explícita nueva.
2. **La prioridad es por cliente** (D-203): no vuelvas a escribirla por boleta.
3. **I-125 espera una decisión del dueño**; no la resuelvas por tu cuenta.
4. **Una fotografía configurable y su enlace van en la misma sentencia**; no insertes una a mano.
5. **Las pruebas que confirmen resultados necesitan fechas propias**: el motor mira todas las rifas
   que participan.
6. Lo de siempre: **no escribas directo en las tablas de premios**, **no cambies el modo de una
   rifa** para probar y **los documentos están en CRLF**.

---

## Mantenimiento post-9 — **cierre visual de la ENTREGA 2**: I-123 e I-124 (sin migración, 2026-09-16)

Autorizado expresamente: **solo estos dos ajustes**. **No es una Fase 10**, no lleva etiqueta y **no
autoriza la Entrega 3**.

> **SOLO EN LOCAL.** Sin motor de coincidencias, sin migración y sin tocar el proyecto real.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| La lotería fija sin elegir se lee entera (I-123) | Los desplegables del período **parten su valor en cualquier ancho** y crecen en alto —44 px de suelo en el teléfono, 36 desde `sm`—, y desde `sm` la lotería fija **ocupa la fila entera**, donde «Elige la lotería con la que juega el premio.» cabe en una línea con el mismo alto que sus vecinos. Sin tocar `Select`, `SelectTrigger` ni `DialogContent` |
| «La rifa quedó en estado…» (I-124) | El aviso de activar, cerrar, reabrir o anular una rifa lleva tilde. **Producción conserva «quedo» hasta el despliegue de la Entrega 5** |

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| Unitarias relacionadas | ✅ **116/116**; `raffle-activation` pasa a **11** |
| `premios-loteria-fija.spec.ts` (nuevo, seis anchos) | ✅ **6/6**; **contra el componente anterior falla a 768 y 1280 px** |
| E2E dirigida: formulario en los seis anchos y transiciones de estado | ✅ **36/36** |
| `npm run verify` | ✅ lint 0 errores y 2 avisos preexistentes · **1.286/1.286** unitarias · build |
| `test:db` y E2E completa | **No se repitieron**, por indicación del usuario: no cambian base, seguridad ni reglas. Las últimas cifras completas son las de la sección siguiente |

**Ajuste encontrado por el camino** (detalle en `TEST_RESULTS`): el texto cortado seguía dentro del
botón, bajo la flecha, así que la prueba compara el texto con su propia zona y no con el botón.

### 3. Migraciones que existen

**`0001`–`0060` en local; `0001`–`0057` en el proyecto real. Ninguna nueva.**

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **I-124 en producción** | El aviso seguirá diciendo «quedo» allí hasta que se despliegue la Entrega 5 |
| **Las tres migraciones de premios no están en producción** | Es lo previsto: promoverlas es la Entrega 5 |
| ~~I-123~~ | **Resuelta** |
| Todo lo demás | Sin cambios: I-024, I-021, I-023, I-030, I-059, I-060, I-090, I-106, I-117, I-119, I-120 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Entrega 3.** Hace falta una autorización explícita nueva.
2. **Un desplegable nuevo dentro de un período** usa `PERIOD_SELECT_CLASS`: parte el valor en vez de
   recortarlo y conserva el alto de sus vecinos mientras quepa en una línea.
3. **Las pruebas del aviso de estado esperan el texto exacto** «La rifa quedó en estado …».

---
## Mantenimiento post-9 — **correcciones de la ENTREGA 2** de premios (D-202, sin migración, 2026-09-16)

> **Nota posterior (2026-09-16, cierre visual).** De la tabla §5 de esta sección, **I-123 quedó
> resuelta** e **I-124, corregida en el código local** —producción conserva «quedo» hasta la Entrega
> 5—, en la sección anterior. Esta sección se conserva tal cual.

Autorizada expresamente, **solo para corregir la Entrega 2** antes de autorizar la 3. **No es una Fase
10** y no lleva etiqueta `fase-*`.

> **SOLO EN LOCAL y SIN MIGRACIÓN.** Sigue **sin motor de coincidencias** (Entrega 3):
> `match_lottery_result` no se tocó, **las rifas heredadas siguen en `legacy`** y el proyecto real no
> se tocó.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| «Reintentar» del historial | Vuelve a pedir **la misma página**: limpia el error, enseña la espera, no duplica y descarta la respuesta de una petición anterior. También cuando la acción **lanza**, que es lo que pasa sin conexión, y después de cambiar de página (I-121) |
| Activar un borrador configurable | Su detalle **ya no ofrece «Activar rifa»**: ofrece **«Revisar y activar»**, que lleva a `/review`. La revisión es el único camino visible. Una rifa **heredada** conserva la activación de siempre, y cerrar, anular y reabrir —solo el Dueño— no cambian. La base sigue validando al activar y la Server Action sigue autorizándose sola |
| Corregir los datos sin salir del proceso | «Volver a los datos de la rifa» abre `edit?from=prizes`: guardar y cancelar **vuelven a los premios**. Desde el detalle, al detalle. El origen es una **lista cerrada** y el destino se compone con el id de la rifa: sin redirecciones abiertas |
| El resolvedor central de capacidades | `hasCapability(membership, capability)` decide **toda** capacidad con la membresía completa. `createRaffle` pasa por `authorizeCapability` (personal **y** capacidad, con la frase de la base) y las páginas de detalle, premios, revisión y **nueva rifa** llaman al resolvedor. El día del módulo de permisos solo cambian su cuerpo y el de `has_org_capability`. PostgreSQL sigue siendo la autoridad |
| El formulario en el teléfono | A 320 y 375 px el formulario completo **se desplazaba de lado** (I-122): ahora los desplegables del período parten su valor y crecen en alto, y los botones de cada alternativa bajan de línea. La cabecera dice «Alternativa 1», no «Alternativas 1» |

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| Línea base `test:db` / `verify` | ✅ **1.140/1.140** · ✅ **1.243/1.243** unitarias, lint 0 errores, build |
| `npm run verify` final | ✅ typecheck · lint **0 errores** y los 2 avisos preexistentes · **1.285/1.285** unitarias en 72 archivos (**+42**) · build |
| `npm run test:db` final, base recién sembrada | ✅ **1.141/1.141** en 48 archivos (**+1**, J1-08) |
| E2E dirigida (premios, rifas, flecha de volver, responsive, ciclo, boletas, seguridad y privacidad) | **99/100**; el fallo es ajeno (colisión de datos acumulados en `back-navigation`) |
| `npm run test:e2e` completo, base recién sembrada y sin editar `src/` | **732/734** en 37,2 min. Los 2 fallos son **I-090** (`ventas-por-fecha:163`) e **I-106** (`catalogo-publico-movil:103`), conocidos y ajenos: sus archivos solos pasan `:163` y **15/15**. Al aislarlos, `:238` y `:247` de «Ventas por fecha» fallaron **una vez cada una** por una copia oculta del texto; queda precisado en I-090 |
| Las pruebas nuevas contra el código anterior | Fallan donde deben: 5 de 6 del historial, 4 de 6 de escritorio y la parametrizada a 320 px |

**Errores encontrados y corregidos** (detalle en `TEST_RESULTS`, 2026-09-16): el defecto real I-122,
cuya primera hipótesis resultó incompleta —arreglar la cabecera de las alternativas dejó el
desbordamiento idéntico hasta arreglar también los desplegables—; y, de las pruebas y del proceso, un
`ResizeObserver` que jsdom no trae, un localizador ambiguo, una aserción que buscaba en el HTML un
texto que Next guarda ahí, una prueba de cancelar que también pasaba con el código anterior y un
retorno de carro suelto en `TESTING.md`.

### 3. Migraciones que existen

**`0001`–`0060` en local; `0001`–`0057` en el proyecto real. Ninguna nueva.**

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **I-123**: en escritorio y tableta se recorta el texto de ejemplo de una lotería fija sin elegir | Menor y solo visual; previo a la corrección. En el teléfono ya no pasa |
| **I-124**: «La rifa quedo en estado…» sin tilde | Menor; texto visible también en producción |
| **Las tres migraciones de premios no están en producción** | Es lo previsto: promoverlas es la Entrega 5 |
| **Una persona del personal sin la capacidad no se puede probar con una sesión real** | Hoy no existe; ese camino lo cubren las pruebas que reemplazan el resolvedor |
| ~~«Volver a los datos de la rifa» sale del proceso~~ y ~~el detalle de un borrador ofrece «Activar rifa»~~ | **Resueltos** por esta corrección |
| Todo lo demás | Sin cambios: I-024, I-021, I-023, I-030, I-059, I-060, I-090, I-106, I-117, I-119, I-120 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Entrega 3.** Hace falta una autorización explícita nueva.
2. **Una capacidad se pregunta a `hasCapability`** (páginas) o **`authorizeCapability`** (acciones).
   Nunca a `ROLE_DEFAULT_CAPABILITIES`: una prueba estructural lo impide.
3. **Un borrador configurable no tiene «Activar rifa» en su detalle**: se activa desde la revisión.
4. **«Editar rifa» con otro origen** se añade a `RAFFLE_EDIT_ORIGINS`; nunca se pasa una dirección.
5. **Un diálogo nuevo se mide por dentro**, no por el documento (I-122, `TESTING` §4.11).
6. **Los documentos están en CRLF en este checkout**: edítalos con la herramienta de edición.

---
## Mantenimiento post-9 — premios configurables, **ENTREGA 2 de 5**: el panel (`0060`, D-202, 2026-09-15)

> **Nota posterior (2026-09-16).** Los dos primeros problemas de la tabla §5 de esta sección
> —«Volver a los datos de la rifa» y «Activar rifa» en el detalle de un borrador— quedaron
> **resueltos** por las correcciones de la sección anterior, junto con I-121 e I-122. Esta sección
> se conserva tal cual.

Autorizada expresamente, **solo la Entrega 2**. **No es una Fase 10** y no lleva etiqueta `fase-*`.

> **SOLO EN LOCAL.** El proyecto real no tiene `0058`, `0059` ni `0060`. Sigue **sin motor de
> coincidencias** (Entrega 3), **sin la rifa de diciembre** (Entrega 4) y **sin desplegar**
> (Entrega 5): `match_lottery_result` no se tocó y **las rifas que ya existían siguen en `legacy`**.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| El panel | `/owner/raffles/[raffleId]/prizes`: crear, editar —publicando una versión nueva—, archivar, restaurar, ordenar y consultar el historial. **Tabla de seis columnas** en escritorio y **tarjetas** en el teléfono, con la misma información y el mismo orden |
| Crear una rifa, en tres pasos | **Datos → Premios → Revisar y activar**. El primer paso la deja en **borrador**; se puede salir y seguir después. Las rifas **nuevas** nacen en modo `configurable` |
| La puerta de la base | La `0060` reescribe **solo** la rama de INSERT de `raffles_guard_prize_config`: una rifa nueva puede nacer configurable **con la capacidad** `raffles.prizes.manage` y **en borrador**. Convertir una rifa existente sigue prohibido para cualquier sesión |
| El formulario | Nombre, categoría informativa, **recompensa** —«Premio único» o «Alternativas a elegir», con especie, dinero o las dos cosas—, número de la boleta, cifras, calendario y aclaraciones, con **vista previa** de lo que se lee |
| El calendario | Tres formas —**una fecha**, **del … al …**, **ciertos días de la semana**—, varios períodos, la lotería correspondiente o una **fija** que acota el día, y el resumen en español con la **vigencia** |
| Conflictos | Al guardar, la base responde con **los dos premios y el día**; la revisión los enumera antes de ofrecer activar. **Cuatro cifras y últimas tres conviven** |
| El historial | **Bajo demanda y paginado**: versión, fecha en hora de Bogotá, quién —o «Sistema»—, estado, recompensa, número, cifras, calendario, vigencia y aclaraciones, con la **versión vigente** distinguida |
| La revisión | Resume los premios en el mismo formato de la tabla, **dice qué falta** y solo entonces ofrece **activar**, con confirmación. Guardar el último premio **no activa nada** |

**Lo que NO trae, a propósito:** el motor de coincidencias, la conversión de las rifas que ya
existen, la configuración de la rifa real de diciembre, el despliegue y cualquier pantalla para el
vendedor: los premios se leen, pero todavía no hay dónde enseñárselos.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| Línea base `npm run test:db` / `npm run verify` | ✅ **1.132/1.132** · ✅ **1.226/1.226** unitarias |
| `npm run verify` final | ✅ typecheck · lint **0 errores** y los 2 avisos preexistentes · **1.243/1.243** unitarias en 68 archivos (**+17**) · build |
| `npm run test:db` final | ✅ **1.140/1.140** en 48 archivos (**+8**) |
| `npm run test:e2e` | ✅ con las **15** nuevas de premios (11 de escritorio y 4 de teléfono) |
| QA visual con sesión real | ✅ escritorio y **320 px**: tabla, tarjetas, formulario, calendario, revisión; **cero desbordamiento** |

**Errores encontrados y corregidos** (detalle en `TEST_RESULTS`, 2026-09-15): la prueba estructural
de Server Actions no conocía `authorizeCapability` y daba por no autorizadas las seis acciones de
premios —se enseñó a la prueba, que ahora acepta **las dos** guardas—; `J11-08` contaba todas las
rifas configurables de la base, algo que dejó de significar nada al poder crearlas; seis pruebas de
navegador miraban la tarjeta del teléfono, que en escritorio existe pero está oculta; y el
formulario de un premio nuevo abría **sin ningún período**, con un botón que decía «Agregar otro».

### 3. Migraciones que existen

**`0001`–`0060` en local; `0001`–`0057` en el proyecto real.** La **`0060`** no crea ni borra nada:
vuelve a escribir `raffles_guard_prize_config` con una sola rama cambiada. No toca tablas, columnas,
políticas, privilegios ni datos.

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **Las tres migraciones no están en producción** | Es lo previsto: promoverlas es la Entrega 5 |
| **Una rifa nueva no se puede activar sin premios** | Es la regla (BR-J16), pero cambia una costumbre: quien solo quería vender boletas ahora tiene que definir al menos un premio |
| **«Volver a los datos de la rifa» sale del proceso** | Lleva a `/edit`, y al guardar ahí se vuelve al detalle de la rifa, no al paso 2. Desde el detalle se sigue con «Configurar premios»: se pierde el hilo, no el trabajo |
| **El detalle de una rifa en borrador sigue ofreciendo «Activar rifa»** | Es el camino de siempre y funciona cuando la configuración es válida; si no lo es, la base responde con lo que falta —«La rifa necesita al menos un premio para activarse»— y el detalle tiene justo encima «Configurar premios». El camino guiado es la revisión |
| **El vendedor todavía no ve ningún premio** | Se leen —la RLS lo permite— pero no hay pantalla suya. El aviso de la campana sigue sin enlace (BR-J11) |
| Todo lo demás | Sin cambios: I-024, I-021, I-023, I-030, I-059, I-060, I-090, I-106, I-117, I-119, I-120 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Entrega 3.** Hace falta una autorización explícita nueva.
2. **Una rifa nueva nace `configurable`.** Si una prueba o un guion crea una rifa y la activa, tiene
   que darle un premio antes (`createRaffleWithPrize` en `tests/e2e/fixtures.ts`).
3. **Las rifas que ya existían siguen en `legacy`** y nadie las convierte: eso es la Entrega 4.
4. **El listado de premios tiene dos caras** y las dos están en el DOM. Una aserción por texto suelto
   puede resolver a la que está oculta.
5. **El motor de la Entrega 3 tiene una nota esperándolo** en `matching.ts`: `resolvePrizeLinks` no
   sabe si dos candidatos vienen de una configuración anterior a la `0059`. Hoy no existe ninguno.
6. Lo de siempre: **no escribas directo en las cuatro tablas**, usa `authorizeCapability` en vez de
   mirar el rol, y **no cambies el modo de una rifa** para probar.

---
## Mantenimiento post-9 — corrección de la Entrega 1 de premios: recompensa y conflicto (`0059`, D-201, 2026-09-15)

Autorizada expresamente **antes** de la Entrega 2, y **solo** como corrección del contrato. **No es
una Fase 10** y no lleva etiqueta `fase-*`.

> **SOLO EN LOCAL.** El proyecto real no tiene ni la `0058` ni la `0059`. Sigue **sin panel**
> (Entrega 2) y **sin motor de coincidencias** (Entrega 3); `match_lottery_result` no se tocó y
> **todas las rifas siguen en modo heredado**.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| La recompensa, normalizada | `raffle_prize_reward_options`: una fila por **alternativa**, con **posición estable**, componente **en especie**, importe **en pesos**, o **los dos**. Al menos un componente por alternativa, máximo **6** |
| La semántica, explícita | `raffle_prize_versions.reward_mode`: **`fixed`** (exactamente una) o **`winner_choice`** (dos o más). **No se deduce contando filas**, y lo imponen **dos** disparadores diferidos: al crear la versión y al añadir una opción después |
| La representación anterior, retirada | `reward_type`, `reward_amount` y `reward_description` **se borran**, después de convertir cada recompensa existente en su **única opción fija**. La migración **se comprueba a sí misma** antes de retirarlas: no quedan dos fuentes de verdad |
| El cruce, prohibido | Dos premios vigentes que un mismo día juegan con el **mismo número, las mismas cifras y la misma lotería** son un **conflicto**: no se puede crear, publicar, restaurar ni activar, y el mensaje nombra **los dos premios y el día**. La recompensa **no** entra en la comparación |
| Lo que **sí** convive | **Cuatro cifras y últimas tres** el mismo día, a propósito, con la prioridad de BR-J07 intacta; y dos premios con **números distintos** de la boleta |
| La vigencia | Cada versión dice **desde cuándo y hasta cuándo aplica**: el primer y el último día en que juega **de verdad**. En la base, `raffle_prize_validity`; en el historial, `starts_on` y `ends_on`; en la aplicación, `validityRange` y `validityText` |
| El contrato de la aplicación | `PrizeReward` con modo y alternativas, `rewardOptionText` / `rewardOptionsText` / `rewardText`, `prizeConflict` y `prizeConflictMessage` —con las **mismas palabras** que la base—, y `PRIZE_LIMITS.rewardOptionsMax` |

**Lo que NO trae, a propósito:** panel, motor de coincidencias, cambio de una rifa real al motor
nuevo, reprocesamiento, y **el registro de cuál alternativa se llevó quien acertó**, que no está
pedido.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| Migración de compatibilidad, con datos creados **de verdad** con la `0058` | ✅ el premio en dinero y el premio en especie quedaron con su **opción fija** equivalente, y las columnas viejas ya no existen |
| `tests/unit/raffle-prizes.test.ts` | ✅ **71/71** (+21) |
| `tests/db/raffle-prizes.test.ts` | ✅ **84/84** (+20) |
| `npm run test:db` | ✅ **1.132/1.132** en 48 archivos |
| `npm run verify` | ✅ typecheck · lint **0 errores** y los 2 avisos preexistentes · **1.226/1.226** unitarias en 67 archivos · build |
| E2E | **No se ejecutó**: la corrección no toca ninguna pantalla, y el encargo no lo pedía |

**Errores encontrados y corregidos** (detalle en `TEST_RESULTS`, 2026-09-15): cuatro pruebas se
salieron de las fechas de la rifa al repartir una semana por premio —ahora se reparte **un día**—;
una prueba de inmutabilidad hacía `rollback` y el disparador es **diferido**, así que no saltaba;
un argumento de la forma anterior sobrevivió en una prueba; y dos ventanas de diciembre se
escribieron con días que no contenían. **Ninguno fue un defecto del producto.** Sí apareció un
**hueco real** —la semántica de la recompensa no se revalidaba al añadir una opción después— y se
cerró con un disparador nuevo.

### 3. Migraciones que existen

**`0001`–`0059` en local; `0001`–`0057` en el proyecto real.** La **`0059`** añade un enumerado, una
tabla, `raffle_prize_versions.reward_mode`, tres piezas internas y dos disparadores; **retira** tres
columnas y el enumerado `raffle_prize_reward_type`; y vuelve a escribir dos RPC, el historial y cinco
piezas internas, además de `admin_audit_redact`. **No reescribe la `0058`**, que ya estaba aplicada y
en un commit. No toca cartera, ni resultados, ni `match_lottery_result`, y ninguna rifa cambió de
modo.

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **La `0058` y la `0059` no están en producción** | Es lo previsto: promoverlas es la Entrega 5 |
| **La fecha inicial del premio diario y del de fin de semana no está informada** | No se inventó ninguna: el sistema permite configurarla y la rifa real se arma en la **Entrega 4** |
| **`raffle_prize_applicable_version` no la llama nadie todavía** | Existe y está probada: fija la regla del corte para el motor |
| **Revertir la `0059` pierde información si se usa `winner_choice`** | Una elección entre alternativas, o una alternativa con los dos componentes, **no cabe** en la forma anterior. La nota de reversión de la migración lo dice y manda comprobarlo antes |
| Todo lo demás | Sin cambios: I-024, I-021, I-023, I-030, I-059, I-060, I-090, I-106, I-117, I-119, I-120 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Entrega 2.** Hace falta una autorización explícita nueva.
2. **A7 está cerrada** (D-201): los premios **no se acumulan**. No vuelvas a abrirla ni escribas que
   se suman.
3. **Una prueba que cree dos premios parecidos en la misma rifa chocará**, y la recompensa **ya no**
   los distingue: dales días distintos.
4. **La recompensa vive en `raffle_prize_reward_options`**, nunca en columnas de la versión. Si ves
   `reward_type` en algún sitio, es documentación histórica.
5. Lo de siempre: **no escribas directo en las cuatro tablas**, **no borres versiones, períodos ni
   recompensas**, usa `authorizeCapability` en vez de mirar el rol y **no cambies el modo de una
   rifa** para probar.

---

## Mantenimiento post-9 — premios configurables por rifa, **ENTREGA 1 de 5**: el contrato (`0058`, D-199, D-200, 2026-09-15)

Autorizada expresamente, **solo la Entrega 1**. **No es una Fase 10** y no lleva etiqueta `fase-*`.

> **SOLO EN LOCAL.** El proyecto real no tiene la `0058`. **No hay panel** (Entrega 2) **ni motor de
> coincidencias** (Entrega 3): ninguna coincidencia mira estos premios, `match_lottery_result` no se
> tocó y **todas las rifas siguen en modo heredado**.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| El modelo | `raffle_prizes` (identidad, orden, estado y puntero a la versión vigente), `raffle_prize_versions` (condiciones **inmutables**, una fila por guardado) y `raffle_prize_schedule_rules` (períodos canónicos), más `raffles.prize_mode` |
| Qué define un premio | Título, categoría **informativa**, recompensa en **dinero** o **en especie**, cuál de los dos números juega, **cuatro cifras o las tres últimas**, calendario, lotería correspondiente o fija, aclaraciones y estado |
| El calendario | Fechas, días ISO 1..6 y lotería; **varias ventanas**; **sin domingo**; cada día elegido tiene que ocurrir; **ningún día en dos períodos**; todo dentro de las fechas de la rifa |
| Las seis RPC | Crear, publicar, archivar, restaurar, reordenar y leer el historial. **Control optimista**; un guardado sin cambios **no escribe nada**; reordenar **no crea versión** |
| La autorización | Capacidad **`raffles.prizes.manage`** con **dos espejos**: `has_org_capability` en PostgreSQL y `lib/auth/capabilities.ts` + `authorizeCapability` en la aplicación. Las tres tablas **no admiten escritura directa** |
| La vigencia | Aplica **la última versión publicada antes de la hora original anunciada** del sorteo: una rifa activa recibe cambios que **solo afectan a lo que no se ha jugado**, y si el corte de una semana ya empezada se desconoce, **no se guarda** |
| Auditoría y avisos | **Una** acción semántica por guardado; el historial sale de las **versiones**; en una rifa activa, un cambio **material** avisa a cada membresía activa menos a quien lo hizo, sin datos de cartera y **sin enlace** |
| Contrato para las entregas siguientes | Esquemas Zod con `PRIZE_LIMITS`, funciones puras del calendario y de las cifras —incluida **la versión que aplica a un sorteo**— y todos los textos en `copy.ts` |

**Lo que NO trae, a propósito:** panel, motor de coincidencias, cambio de una rifa real al motor
nuevo, backfill, reprocesamiento, pantallas de cliente, WhatsApp, correo y despliegue.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| Línea base `npm run test:db` / `npm run verify` | ✅ **1.048/1.048** · ✅ **1.155/1.155** unitarias, lint 0 errores |
| `npm run test:db` final | ✅ **1.112/1.112** en 48 archivos (**+64**) |
| `npm run verify` final | ✅ typecheck · lint **0 errores** y los 2 avisos preexistentes · **1.205/1.205** unitarias en 67 archivos (**+50**) · build |
| E2E | **No se ejecutó**: esta entrega no toca ninguna pantalla |

**Errores encontrados y corregidos** (detalle en `TEST_RESULTS`, 2026-09-15): un error de sintaxis por
usar comillas invertidas dentro de una plantilla de JavaScript; el aviso nuevo sin su caso en
`notificationMessage`; y **once pruebas de base de datos que fallaron porque el detector de duplicados
funcionaba** —el nombre no cuenta—, más dos períodos mal construidos y un sorteo cancelado que
contaminaba la ventana común. **Ninguno fue un defecto del producto.**

### 3. Migraciones que existen

**`0001`–`0058` en local; `0001`–`0057` en el proyecto real.** La **`0058`** añade seis enumerados,
tres tablas, `raffles.prize_mode`, seis RPC, la capacidad, seis disparadores y un `kind` de aviso, y
vuelve a escribir `admin_audit_log` y `admin_audit_redact` con **una entidad más**. Es **aditiva**:
no cambia ninguna tabla, columna, política ni función de la cartera, y ninguna rifa existente cambió
de modo.

### 4. Variables de entorno requeridas

**Ninguna nueva.** `.env.example`, `check:env` y `vercel.json` no se tocaron.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| ~~**A7 sin respuesta**~~ | **Respondida el mismo día** (D-201): los premios **no se acumulan**, y un cruce es un error de configuración. Ya no bloquea la Entrega 3 |
| **La `0058` no está en producción** | Es lo previsto: promoverla es la Entrega 5. Nada del código desplegado la necesita, así que no hay mitades que dependan entre sí (al revés que I-118) |
| **`raffle_prize_applicable_version` no la llama nadie todavía** | Existe y está probada: fija la regla del corte para el motor. Si la Entrega 3 no la usa, habrá dos formas de decidir lo mismo |
| Todo lo demás | Sin cambios: I-024, I-021, I-023, I-030, I-059, I-060, I-090, I-106, I-117, I-119, I-120 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Entrega 2.** Hace falta una autorización explícita nueva.
2. ~~Pregunta A7 antes de la Entrega 3.~~ **Respondida** el 2026-09-15 y aplicada en la `0059` (D-201).
3. **No escribas en las tres tablas con `insert`**: solo conceden `SELECT`; las RPC son la única
   puerta, y es lo que hace inevitables el tope, la versión, la bitácora y el aviso.
4. **No borres versiones ni períodos:** son inmutables incluso con la service role. La limpieza de las
   pruebas va con `session_replication_role = replica`.
5. **No añadas `role === 'admin'` en ninguna pantalla ni acción nueva**: usa `authorizeCapability`, y
   si hace falta una capacidad nueva, se añade al catálogo **y** a los dos espejos.
6. **No cambies el modo de una rifa** para probar: ninguna sesión puede, y hacerlo en una rifa real es
   la Entrega 4.
7. **La Entrega 2 ya tiene su contrato**: `schemas.ts` con sus mapeadores, la lectura del premio con su
   versión y sus períodos en **una** consulta —hay una prueba que la fija— y `copy.ts` con todos los
   textos.

---

## Mantenimiento post-9 — la cartera es del vendedor: el personal sin acceso a la información comercial (D-198, `0057`, 2026-09-14)

Encargo expreso del usuario, con el alcance **B · «Tampoco finanzas»**. **No es una fase nueva** y no
lleva etiqueta `fase-*`. 🚀 **Desplegado el 2026-09-15**, con autorización expresa: `0057` aplicada al proyecto real —que pasa a 57 migraciones— y `46b7cf0` en producción (`DEPLOYMENT` §2.2 y §3.2.j).

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Base de datos (`0057`) | Las políticas de `tickets`, `clients`, `payments`, `payment_allocations`, `lottery_ticket_matches`, `seller_commissions` y `commission_ledger` son **solo del vendedor** —y del vendedor padre donde ya lo eran—; `audit_logs` se queda sin política de lectura. Lo que el personal administra le llega por **siete proyecciones `admin_*`** de lista blanca. Las RPC de venta y cobro autorizan solo al vendedor, con el mensaje de lo inexistente; anular una vendida se rechaza igual sin pagar, abonada y pagada; `void_payment` y la importación con clientes quedan **dormidas**; los avisos del personal pierden el precio y la bitácora se lee redactada |
| «Boletas» del personal | Sin cliente, precio, abonado, saldo ni progreso; **búsqueda solo por número**; estado de pago **«Pagada» / «Sin pagar»**, con el filtro resuelto en SQL antes de contar; `paymentStatus=partial` y `clientId` antiguos, ignorados. El detalle, la selección y «Ver seleccionadas», con la misma lista blanca |
| Rutas y menú | **Retiradas** `/owner/clients`, `/owner/clients/[clientId]` y `/owner/payments`, con sus entradas del menú lateral, de la barra inferior y del menú de usuario |
| Panel, «Vendedores», ficha, «Rifas» y «Reportes» | Cuentan boletas —«Pagadas» y «Sin pagar» incluidas— y no enseñan vendido, recaudado, saldo ni ganancia. Tres reportes de recuentos, con el CSV sacado de las mismas lecturas |
| Importación | Los **dos** portales importan solo boletas sin vender: una fila con cliente o abono se aparta con su frase y el servidor la rechaza |
| Portal del vendedor | **Sin cambios de comportamiento**; sus Server Actions de clientes, pagos, venta, precio, cambio y liberación exigen `seller` |
| Reversibilidad | Ningún dato borrado salvo la copia del precio en los avisos del personal; procedimiento de reactivación en D-198 |

### 2. Pruebas ejecutadas y sus resultados

| Comando | Resultado |
|---|---|
| Línea base: `test:db` y `verify` | ✅ **1.016/1.016** y **1.141/1.141** |
| Primeras pasadas | ❌ `test:db` con 115 fallos y después 5; unitarias con 2 archivos en rojo; E2E sin arrancar (`webServer`) y detenida a propósito. Todo corregido, sin quitar aserciones (`TEST_RESULTS`, 2026-09-14) |
| `db:reset` + `seed:local` + E2E dirigida, escritorio y móvil | **542/553**, con las 23 de privacidad en verde. Las que fallaron, repetidas: **41/41**, **110/112** y, corregidas dos pruebas y una ayuda de pruebas, **38/38** (`TEST_RESULTS`, 2026-09-14, d) |
| Final: `db:reset` + `seed:local` y `npm run test:db` | ✅ **1.048/1.048** en 47 archivos |
| Final: `npm run verify` | ✅ typecheck · lint (0 errores, 2 avisos preexistentes) · **1.155/1.155** unitarias en 66 archivos · `build` |
| Final: E2E completa | **706/710** en 35,2 min. Los 4: dos de **I-090** y uno de **I-106**, que pasan solos, y `boleta-cliente.spec.ts:395`, una carrera con la hidratación que metió la conversión, ya corregida (**3/3** sola y su archivo **15/15**) |
| Promoción: respaldo del proyecto real (`RUNBOOK` §5.1) | ✅ `Rifas-backups/2026-09-15-antes-0057/`, sin datos de `auth` ni contraseñas |
| `db push --dry-run` · `db push --yes` · `verify:remote` | ✅ solo `0057` · aplicada · **27/27** |
| Sondas de negocio antes y después, y de comportamiento | ✅ La única diferencia de negocio, un abono real de un vendedor entre las dos pasadas; los 1.126 avisos del personal, sin precio; el Dueño y el Administrador sin cartera y el vendedor con la suya |
| CI sobre `46b7cf0` | ✅ **2/2** (run 35002363156), con las 57 migraciones desde cero |
| Verificación en vivo | ✅ **24/24** rutas, ningún CSV sin sesión, 7/7 cabeceras, identificador `0654bc1cb1db` servido, 0 secretos y ningún error de ejecución |

### 3. Migraciones que existen

`0001`–`0057`, iguales en local y en el proyecto real desde el 2026-09-15.
**`0057_admin_portfolio_privacy.sql`**: políticas de la cartera solo del vendedor, siete proyecciones `admin_*`, las RPC de venta y
cobro solo del vendedor, tres RPC dormidas, avisos del personal sin precio y bitácora redactada.
Ninguna tabla, columna ni enumerado nuevos.

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **I-118 — resuelta** | `0057` y su código, desplegados juntos el 2026-09-15. Revertir una mitad sin la otra vuelve a romper el portal administrativo |
| **I-116 — operaciones suspendidas** | Nadie anula pagos ni boletas vendidas desde la aplicación, y no se importan ventas. Una vendida con abonos en su historial o de una rifa ya no activa no tiene salida sin `service_role` |
| **I-117 — residuo aceptado** | Una disponible con asignaciones heredadas no se elimina y el personal no ve por qué |
| **I-119 — cobertura suspendida** | Los casos de éxito de la importación con clientes y abonos se convirtieron; hay que devolverlos al reactivar |
| **I-120 — pruebas de loterías de madrugada** | Entre las 00:00 y la 01:00 de Bogotá, tres pruebas de `loterias-panel` fallan sin que falle nada: siembran un sorteo de hoy a la 01:00. **Ajeno a D-198**, visto durante su verificación |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Lee D-198 y `SECURITY` §4.19 antes de tocar cualquier lectura del personal.** Si una pantalla
   administrativa necesita un dato, se añade a una proyección `admin_*` —y a su lista blanca y sus
   pruebas—, **nunca** ampliando `tickets_select` ni leyendo las vistas del vendedor.
2. **`0057` y su código están en producción desde el 2026-09-15**: nunca se revierte una mitad sin la otra (I-118).
3. **Las tres RPC dormidas no se ejecutan con sesión**: para probar su cuerpo, `asProfile` o
   `voidPaymentAsStaff`, que no prueban RLS.
4. **Una E2E del personal que busque la cartera en lo recibido** usa `privacidad-escenario.ts`: sus
   cifras llevan límites y lo que la prueba escribe se excluye.
5. **Reactivar** es una migración nueva y el procedimiento de D-198, con las pruebas convertidas de
   vuelta (I-119).

## Mantenimiento post-9 — el mensaje propio de «Resultados de la semana» (D-197, `0056`, 2026-09-13)

Encargo expreso del usuario, que **corrige D-194 (Decisión 6)**. **No es una fase nueva** y no lleva
etiqueta `fase-*`. 🚀 **Desplegado el mismo día**, con autorización expresa: `0056` aplicada al
proyecto real —que pasa a 56 migraciones— y `6dd23e5` en producción (`DEPLOYMENT` §2.2 y §3.2.i).

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Interruptor | «Usar mi propio mensaje», dentro de «Mensaje para tu grupo». Apagado: el predeterminado de la semana, en modo lectura. Encendido: el texto propio, que **sustituye entero** al predeterminado (BR-H09) |
| El texto | Se usa **literalmente**, sin marcadores, y la ayuda advierte que sus fechas no se actualizan solas. La primera vez arranca con una copia del predeterminado. Máximo 1.000 caracteres, recortado al guardar |
| Apagar y volver | Apagar **conserva** el texto; «Volver al mensaje predeterminado» apaga **y** lo vacía |
| Vista previa, copiar y compartir | Leen **la misma cadena**, guardada o no, con `whitespace-pre-wrap`. Copiar y compartir siguen bloqueados mientras falte algún resultado; el editor, no |
| Guardar | «Guardar cambios» → «Guardando...» → «Los cambios fueron guardados.» **solo** si el servidor guardó; los errores reales van junto al campo, también sin red |
| Si la lectura falla | Se dice, se usa el predeterminado y **no se ofrece guardar** |
| Persistencia | **Solo** el interruptor y el texto: dos columnas de `memberships` y la RPC `set_seller_weekly_results_message`, que no recibe vendedor (BR-H10). Ni imágenes, ni resultados, ni cron, ni IA (BR-H08) |

### 2. Pruebas ejecutadas y sus resultados

| Comando | Resultado |
|---|---|
| Línea base: `test:db` y `verify` | ✅ **992/992** y **1.100/1.100** |
| `npx supabase start` · `db:reset` · `seed:local` | ✅ |
| `npm run test:db` | ✅ **1.016/1.016** en 46 archivos (+24) |
| `npm run verify` | ✅ **1.141/1.141** unitarias en 65 archivos (+41), lint con los 2 avisos preexistentes y `build` |
| E2E de la sección, dirigidas | **32/33**; corregida la prueba, ✅ **1/1** |
| `db:reset` + `seed:local` + `npm run test:e2e` | **681/683** en 35,3 min, con las **9** nuevas. Los 2 fallos son **I-090** —`reports.spec.ts:305` y `ventas-por-fecha.spec.ts:163`— y pasan **2/2 en aislamiento** tras `db:reset` + `seed:local` |
| `npm run verify`, otra vez, tras corregir un comentario de `copy.ts` | ✅ **1.141/1.141**, lint con los 2 avisos preexistentes y `build` |
| Promoción: respaldo del proyecto real (`RUNBOOK` §5.1) | ✅ `Rifas-backups/2026-09-13-antes-0056/`. La comprobación de `auth` imprimía 1 por una columna de `push_subscriptions`: corregida |
| `db push --dry-run` · `db push --yes` · `verify:remote` | ✅ solo `0056` · aplicada · **24/24** |
| Sonda de negocio antes y después | ✅ negocio idéntico línea a línea; +1 función, +2 restricciones y +2 columnas |
| CI sobre `6dd23e5` | ✅ **2/2** (run 34790475383), con las 56 migraciones desde cero |
| Verificación en vivo | Primera pasada **24/25**: un 504 de Supabase en el catálogo (**I-114**). Segunda, ✅ **25/25**, 7/7 cabeceras, identificador `1a11ca507be5` servido y 0 secretos |

**Errores encontrados y corregidos: 2**, en `TEST_RESULTS` (2026-09-13). El que conviene recordar: en
`next dev` la imagen se pide **dos veces** al montar por el modo estricto de React, y una prueba que
contaba una falló sin que el producto estuviera mal.

### 3. Migraciones que existen

`0001`–`0056`, **las mismas en local y en el proyecto real**. La última,
**`0056_seller_weekly_results_message`** —aplicada al proyecto real el 2026-09-13—, añade `weekly_results_use_custom_message` y `weekly_results_custom_message` a
`memberships`, sus dos CHECK —coherencia y 1.000 caracteres— y la RPC
`set_seller_weekly_results_message`.

### 4. Variables de entorno requeridas

**Ninguna nueva.**

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **El editor, sin probar en vivo con una cuenta de vendedor** | Vive tras el inicio de sesión y un agente no introduce contraseñas. La evidencia es la base comprobada en su catálogo, el identificador servido, el CI y las pruebas locales |
| **I-114 volvió a asomar al verificar** | La primera petición al catálogo del despliegue nuevo recibió un 504 de Supabase también en el reintento y respondió 500; las siguientes, 404. Código que este trabajo no toca |
| **Sin probar en un teléfono de verdad** | La hoja de compartir con el mensaje propio y cómo lo recibe WhatsApp solo se han simulado |
| **Modo oscuro del editor sin verificar** | Usa los tokens de siempre (`bg-muted`, `text-destructive`); no se vio en pantalla |
| Todo lo demás | Ningún `I-*` nuevo. La suite E2E completa repite los 2 fallos conocidos de **I-090**, que pasan aislados |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Lee D-197 antes de tocar el mensaje**: corrige D-194 (Decisión 6) y cambia BR-H06 y BR-H08.
2. **No guardes el predeterminado en la base ni añadas marcadores**: el propio se usa literalmente.
3. **El texto vive en `WeeklyResultsShare`**, no en el editor: la vista previa, copiar y compartir leen
   la misma cadena.
4. **No mezcles la RPC con la de WhatsApp** ni amplíes `memberships_update_staff`.
5. **Ya está promovido.** Una migración nueva sigue el mismo camino —respaldo con la comprobación de
   `auth` de `RUNBOOK` §5.1, `db push --dry-run`, `db push`, `verify:remote` y sonda antes y después—,
   solo con autorización.
6. **Rama `feature/recordatorios-layout`**, empujada y desplegada por fast-forward, igual que `main`.

---

## Mantenimiento post-9 — «Resultados de la semana»: la imagen y el mensaje para el grupo (D-194, D-195, 2026-09-13)

Encargo expreso del usuario. **No es una fase nueva** y no lleva etiqueta `fase-*`. 🚀 **DESPLEGADO**
el mismo día, con autorización expresa: `main` avanzó por fast-forward hasta `a929e23` y Vercel lo
sirve (`dpl_GqmtKzfL6GAWYKtyYHYJSNbWmTDS`).

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| Tarjeta en «Configuración» | La **cuarta**: «Resultados de la semana» · «Imagen y mensaje para compartir». La tarjeta entera es el enlace y **no lee nada** al pintarse |
| La semana | La **última terminada**, de lunes a sábado en `America/Bogota`: un domingo, la que acaba de cerrar; de lunes a sábado, la anterior. **Nunca la semana en curso** (BR-H01) |
| Los resultados | Los seis de `lottery_draw_schedules` y `lottery_results`, bajo la RLS de quien pregunta, en el orden de `LOTTERY_CODES` y con sus ceros. **Solo con los seis `confirmed`** hay imagen y mensaje; si no, la pantalla nombra lo que falta (BR-H02, BR-H03) |
| La rifa | La del **catálogo** del vendedor, activa o cerrada. Sin rifa configurada se explica y no hay imagen; **nunca «la activa más reciente»** (BR-H04) |
| La imagen | PNG de **1080 × 1350** con `ImageResponse`: nombre de la rifa, título, cápsula de la semana, cinco tarjetas diarias, la tarjeta semanal de Boyacá y «Verifica tu boleta», sobre el fondo maestro. `GET /api/weekly-results/image?week=`, **protegida a mano** y `private, no-store` (BR-H04, BR-H05) |
| Compartir | Vista previa 4:5; **Compartir imagen** (archivo, título y mensaje con `navigator.share`); **Descargar imagen**, con los mismos bytes; **Copiar mensaje**; y **Abrir mi grupo** en otra pestaña. Cancelar no es un error; sin soporte para archivos se ofrece descargar (BR-H07) |
| El mensaje | Fijo en el código, con la semana entera en español; sin enlace, sin números y sin «ganador» (BR-H06) |

### 2. Pruebas ejecutadas y sus resultados

| Comando | Resultado |
|---|---|
| Línea base: `test:db` y `verify` | ✅ **982/982** y **1.004/1.004** |
| `npx supabase start` · `db:reset` · `seed:local` | ✅ |
| `npm run test:db` | ✅ **992/992** en 45 archivos (+10) |
| `npm run verify` | ✅ **1.079/1.079** en 60 archivos (+75), lint con los 2 avisos preexistentes y `build` |
| `db:reset` + `seed:local` + `npm run test:e2e` | **670/674** en 35,2 min, con las **24** nuevas. Los 4 fallos son conocidos y ajenos —**I-090** ×3 e **I-106**— y pasan **4/4 en aislamiento** tras `db:reset` + `seed:local` |
| Build de producción contra la base local | ✅ la ruta empaquetada genera el PNG, y responde 307, 403 y 400 donde toca |
| Verificación visual contra la referencia | ✅ siete nombres, del más corto a 120 «W» |
| Producción (`a929e23`) | ✅ READY en 39 s; CI ✅ **2/2** (run 34769729323), incluido el job que aplica las 55 migraciones desde cero; identificador nuevo en 1 de 15 fragmentos y el anterior en 0; 23/23 rutas, 7/7 cabeceras y 0 secretos; 0 errores de ejecución en los 5 minutos siguientes al despliegue (16:50–16:55 UTC) |

**Errores encontrados y corregidos: 13**, en `TEST_RESULTS` (2026-09-13). Los que condicionan el
diseño: **Satori no decodifica WebP**, **mide sin interletraje y dibuja con él** —de ahí U+00A0 en
todos los textos—, **pinta una sola capa de fondo recortada al texto** y **no pinta los componentes de
lucide**. Y dos de las pruebas: `anon` no tiene ni `SELECT` sobre las tablas de loterías (`42501`), y
la CSP no deja leer un `blob:` con `fetch`.

### 3. Migraciones que existen

**Ninguna nueva.** Siguen `0001`–`0055`, las mismas en local y en el proyecto real. Este trabajo no
toca el esquema, las políticas, los buckets ni la base del proyecto real: el despliegue fue solo de código.

### 4. Variables de entorno requeridas

**Ninguna nueva.** El fondo y las fuentes se leen del disco, y `next.config.ts` los incluye en el
paquete de la ruta con `outputFileTracingIncludes`.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **Sin probar en un teléfono de verdad** | La hoja de compartir, WhatsApp recibiendo la imagen con su texto y la descarga en Safari de iOS solo se han simulado |
| **La imagen no se ha pedido en producción** | Vive tras el inicio de sesión: la ruta empaquetada solo se probó en un build de producción local contra la base local. En el dominio real está comprobado que existe y que sin sesión redirige || **A6** — la semana no se contrasta con las fechas de la rifa | En la primera semana de una rifa nueva, la imagen enseña la semana anterior con el nombre de la nueva. Decisión del dueño |
| **Sin limitador de intentos en la ruta** | Riesgo aceptado (D-194, Decisión 8): exige sesión de vendedor activo, no escribe y no llama a nada externo |
| **El fondo es JPEG, no WebP** | Contradice la letra del encargo; es la única forma de que Satori lo dibuje (D-195) |
| Todo lo demás | Ningún `I-*` nuevo. La suite E2E completa repite los fallos conocidos de **I-090** —en su entrada se anota el síntoma de `ventas-por-fecha.spec.ts:247`— e **I-106** |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Lee `ARCHITECTURE` §8.25 antes de tocar la imagen.** Lo que en CSS parece obvio —dos tonos con
   dos capas, un resplandor con `textShadow`, un espacio normal— no funciona en Satori.
2. **Ningún texto de la imagen lleva espacios normales**, y la constante `NBSP` se escribe como
   escape. Una prueba falla si aparece un espacio normal en el árbol de la imagen.
3. **Si cambias el fondo o las fuentes, revisa `outputFileTracingIncludes`**: sin él, el paquete de
   la ruta puede quedarse sin ellos y fallar solo en producción.
4. **Pide la imagen en el dominio real con una sesión de vendedor**: es lo único que ni `next dev`, ni
   la suite, ni la verificación en vivo sin sesión pueden demostrar.
5. **No añadas identificadores a la URL de la imagen**, ni la muevas dentro de `(protected)` creyendo
   que el layout la protege (D-060).
6. **`main` y `feature/recordatorios-layout` apuntan al mismo commit** y están empujadas. Punto de
   reversión: `dpl_HoVD8rW9qm9YAk63NKU5XRTvtMmp` (`53f1930`).

---

## Mantenimiento post-9 — cuentas de cobro y recordatorios, **ETAPA 7 de 7**: promoción a producción (`0055`, D-193, 2026-09-12)

Autorizada expresamente el mismo día, después de cerrar la Etapa 6. **No es una Fase 10** y no lleva
etiqueta `fase-*`.

> 🚀 **DESPLEGADO.** La base de producción pasa de **50 a 55 migraciones** y `25cdb5a` está servido por
> `gestion-rifas.vercel.app`. **El canal del teléfono sigue APAGADO** hasta que el dueño ponga las
> claves: sin `NEXT_PUBLIC_VAPID_PUBLIC_KEY` la tarjeta de avisos **ni se pinta** (D-190), así que no
> hay ninguna pantalla ofreciendo algo que no pueda cumplir.

### 1. Funcionalidades implementadas

Ninguna nueva: esta etapa **promueve** lo de las etapas 1 a 6. Lo único que se escribió es la
migración que faltaba.

| Bloque | Qué hay |
|---|---|
| **`0055`** | `create extension if not exists pg_net with schema extensions`. **La escribió esta etapa**, porque una sonda de extensiones encontró que el proyecto real no la tenía y ninguna migración la creaba (**I-112**) |
| En producción | Las **5 tablas**, las **8 RPC**, los **3 `pg_cron`**, `pg_net` y `pg_cron` instaladas |
| En Vercel | `25cdb5a`, con las tres pantallas de `/seller/settings` y el despachador protegido |

### 2. Pruebas ejecutadas y sus resultados

| Comando | Resultado |
|---|---|
| Respaldo previo | ✅ `Rifas-backups/2026-09-12-antes-0051-0055/` — 4,4 MB, **0 identidades de Auth** |
| `npm run verify` | ✅ **1.004/1.004** |
| `npm run test:db` (con la `0055`) | ✅ **982/982** |
| `db push --dry-run` y `--yes` | ✅ las **cinco** migraciones |
| `npm run verify:remote` | ✅ **24/24 en verde** |
| Sonda de negocio antes/después | ✅ **Ni una cifra movida** |
| Despliegue Vercel | ✅ **READY en 42 s**, alias sin `aliasError` |
| Verificación en vivo | ✅ **14/14** |
| Errores de ejecución (2 h) | ✅ **ninguno** |
| Los tres cron en producción | ✅ **8 corridas `succeeded` cada uno, 0 fallos** |

**El error encontrado, y es el que justifica la etapa entera:**

**I-112 — `pg_net` no estaba instalada en el proyecto real, y ninguna migración la creaba.** La pila
local de Supabase la instala sola, así que **ninguna de las 982 pruebas de base de datos podía
detectarlo**. Sin la `0055`, las cuatro migraciones se habrían aplicado **sin un solo error** y el
fallo habría salido **una vez por minuto** —`schema "net" does not exist`— sin que nada se viera roto
por delante, porque la campana no depende de `pg_net` (BR-V01). **Lo encontró una sonda de
extensiones antes de empujar nada**, no `verify:remote` y no una prueba.

### 3. Migraciones que existen

**`0001`–`0055`, y las 55 están aplicadas en local Y en el proyecto real.** Es la primera vez desde
que empezó este encargo que los dos entornos vuelven a estar a la par. La nueva es
**`0055_pg_net_extension.sql`**: una extensión, ningún objeto de negocio.

### 4. Variables de entorno requeridas

**Cuatro nuevas, TODAS opcionales, y ninguna está puesta todavía** — las pone el dueño, no un agente
(`DEPLOYMENT` §3.1):

| Variable | Tipo | Para qué |
|---|---|---|
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Plain | **El interruptor del canal.** Sin ella la tarjeta de avisos ni se pinta |
| `VAPID_PRIVATE_KEY` | Sensitive | Obligatoria **si** está la pública |
| `VAPID_SUBJECT` | Plain | El contacto del RFC 8292; si falta se usa `NEXT_PUBLIC_SITE_URL` |
| `PUSH_DISPATCH_SECRET` | Sensitive | Protege `/api/push/dispatch`, que **falla cerrado** sin ella |

**Y dos secretos en el Vault de Supabase**: `push_dispatch_url` y `push_dispatch_secret`
(`DEPLOYMENT` §3.1.d). El segundo **tiene que ser idéntico** a `PUSH_DISPATCH_SECRET`.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **El canal del teléfono está apagado** | Por diseño, hasta que se pongan las claves. La campana interna **sí funciona** ya en producción |
| **Nadie ha visto un aviso llegar a un teléfono** | Sigue abierto. Es lo último que queda por comprobar, y necesita un dispositivo real |
| **I-110** — reasignación por `endpoint` | Abierto, aceptado con motivo (D-192). Decisión del dueño |
| **I-024**, plan Free | **Ahora pesa más que nunca**: un proyecto pausado no corre **ninguno** de los tres `pg_cron`, y ya hay un motor de negocio dependiendo de ellos |
| **La CLI de Supabase genera tipos distintos** | Sigue vigente: quien regenere `database.types.ts` tiene que restaurar los seis `\| null` |
| Todo lo demás | Sin cambios: I-109, I-106, I-100, I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-074, I-021, I-023, I-030, I-059, I-060 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **El encargo está COMPLETO y desplegado.** Las siete etapas están hechas. No hay una etapa 8.
2. **Toda extensión que use una migración se declara en una migración** (I-112), aunque el entorno
   local ya la traiga puesta. Es la tercera vez que «lo que Supabase hace solo» muerde.
3. **Antes de promover cualquier cosa, compara extensiones y privilegios entre local y el proyecto
   real.** `verify:remote` no lo cubría, y por eso se le añadió la sonda.
4. **El par VAPID de las pruebas no se promueve.** Si ves uno en un transcript, no es el de
   producción y no debe serlo.
5. **Los tres `pg_cron` están CORRIENDO en producción** y tocan la base cada minuto. Si hay que
   pararlos: `select cron.unschedule('<nombre>')`.
6. **Lee `AUDIT_REPORT` §12.3 antes de tocar `upsert_push_subscription`** (I-110).

---

## Mantenimiento post-9 — cuentas de cobro y recordatorios, **ETAPA 6 de 7**: auditoría integrada (D-192, 2026-09-12)

Autorizada expresamente el mismo día, después de cerrar la Etapa 5. **No es una Fase 10** y no lleva
etiqueta `fase-*`.

> **NO AÑADE FUNCIONALIDAD.** Audita lo que construyeron las etapas 1 a 5. El producto solo cambia en
> los comentarios restaurados de la `0054` y en dos archivos de prueba. **El proyecto real sigue sin
> ninguna de las cuatro migraciones**; promoverlas es la **Etapa 7**.

### 1. Funcionalidades implementadas

Ninguna, a propósito. Lo entregado es **evidencia**:

| Bloque | Qué se hizo |
|---|---|
| Sonda adversaria | **47 intentos** de romper el aislamiento de las cinco tablas, con sesiones reales y clave pública, nunca `service_role`. Escrita desde cero. **46 rebotaron** |
| Medición con volumen | `EXPLAIN (ANALYZE)` sobre 8 consultas con **2.000 recordatorios, 5.000 filas de cola y 100.000 ocurrencias**. Todo por índice, milisegundos |
| Comparación de la función reescrita | Los dos cuerpos de `process_due_payment_reminders` —`0052` y `0054`— línea a línea |
| Coherencia documental | **11 comprobaciones** de afirmaciones de los documentos contra el catálogo y las cifras reales |
| Barrido de textos | **119 textos** visibles, más el de reserva del service worker, contra las palabras prohibidas |
| Los otros tres anchos | **375, 390 y 430 px**, que eran el único criterio escrito de la etapa sin cumplir |
| Informe | `AUDIT_REPORT` §10 a §19, con la estructura del de la Fase 9 |

### 2. Pruebas ejecutadas y sus resultados

| Comando | Resultado |
|---|---|
| Sonda adversaria | **46 bloqueados · 1 pasó** → **I-110** |
| `npm run verify` | ✅ **1.004/1.004** unitarias, lint con los 2 avisos preexistentes, `build` |
| `npm run test:db` | ✅ **982/982** (**+1**: `P-04b`) |
| `configuracion-cobro-movil.spec.ts` | ✅ **8/8** (5 antes + **3 nuevas**, una por ancho) |
| Suite E2E completa, tras `db:reset` + `seed:local` | **642 pasan · 2 fallan** en **32,2 min** |

**Los 2 fallos son I-090**, conocido y ajeno —`reports.spec.ts:305` y `ventas-por-fecha.spec.ts:163`—
y son **exactamente el mismo par, con el mismo recuento**, que la Etapa 5: ninguna regresión.

**Errores encontrados y corregidos en esta etapa:**

1. **La definición viva del motor había perdido 28 líneas de comentario** al reescribirse con
   `create or replace` en la `0054` — ninguna sentencia ejecutable, pero sí la advertencia sobre el
   disparador que lo dejaría en bucle. **Restaurado y vuelto a comparar: cero líneas perdidas.**
2. **`TESTING` §4.8 decía `push-subscriptions.test.ts` (20)** y con `P-04b` son **21**. Lo encontró la
   comprobación de coherencia, no una relectura.
3. **Cuatro falsos positivos del barrido de textos, y los cuatro eran de la sonda**: leía el archivo entero y
   contaba comentarios y nombres de constantes. Se reescribió para mirar **los valores**.
4. **Un criterio escrito de esta misma etapa estaba sin cumplir**: los anchos 375, 390 y 430. **No se
   reescribió el criterio**; se midió. 8/8, sin desbordamiento.
5. **Una corrupción propia en `KNOWN_ISSUES.md`, cazada leyendo el diff antes de confirmar**: al
   registrar I-110 e I-111 se duplicaron **109 líneas** —el preámbulo entero— en mitad del archivo.
   Se reconstruyó desde la versión confirmada, dejando el diff en **7 inserciones y 1 eliminación**.
   Ninguna suite lo habría visto: la documentación no la compila nadie.

### 3. Migraciones que existen

**`0001`–`0054`, sin ninguna nueva.** La `0054` cambia **solo comentarios**: la comparación línea a
línea lo demuestra.

### 4. Variables de entorno requeridas

**Ninguna nueva.** Siguen las de la Etapa 5: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`,
`VAPID_SUBJECT` y `PUSH_DISPATCH_SECRET`, más los dos secretos del vault.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **I-110** — quien conozca el `endpoint` de otra persona puede quitarle el dispositivo | **Abierto, aceptado con motivo.** No entrega información —es una denegación, no una fuga—, exige una fuga previa fuera de la aplicación, y la campana interna no se ve afectada. El arreglo está escrito; `P-04b` se cae si alguien lo cambia sin leerlo |
| **I-111** — una tabla nueva en `public` nace legible por `authenticated` | Informativa. Ya corregido para `push_outbox`; queda escrito para las futuras |
| **Nada de esto está en producción** | Las cuatro migraciones son locales. Promoverlas es la Etapa 7, con tres variables de entorno y dos secretos del vault |
| **No se ha visto un aviso llegar a un teléfono real** | Sigue siendo lo único que no se puede demostrar aquí. Etapa 7 |
| **El par VAPID de las pruebas** | Su clave privada quedó escrita en una sesión de trabajo. **No se usa en producción**: la Etapa 7 genera uno nuevo con `npm run vapid` |
| **I-024**, plan Free | Sin backups, y un proyecto pausado no corre **ninguno** de los tres cron |
| Todo lo demás | Sin cambios: I-109, I-106, I-100, I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-074, I-021, I-023, I-030, I-059, I-060 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Etapa 7.** Hace falta una autorización explícita nueva, y es la primera vez
   en este encargo que algo sale hacia afuera.
2. **Lee `AUDIT_REPORT` §12.3 antes de tocar `upsert_push_subscription`.** El comportamiento que
   parece un defecto es deliberado (D-190), y el porqué de no endurecerlo está razonado.
3. **`P-04b` fija ese comportamiento.** Si la rompes, que sea a propósito y actualizando I-110.
4. **La `0054` es la definición viva del motor**, no la `0052`. Cualquier `create or replace` futuro
   se compara línea a línea: ya se perdieron comentarios una vez sin que nadie lo notara.
5. **Genera un par VAPID nuevo** para producción. El de las pruebas no se promueve.
6. **La rama sigue siendo `feature/cuentas-y-recordatorios`**, sin fusionar a `main` y sin etiquetas.

---

## Mantenimiento post-9 — cuentas de cobro y recordatorios, **ETAPA 5 de 7**: outbox, despachador y envío (`0054`, D-191, 2026-09-12)

Autorizada expresamente el mismo día, después de cerrar la Etapa 4. **No es una Fase 10** y no lleva
etiqueta `fase-*`.

> **APLICADA EN LOCAL. EL PROYECTO REAL NO TIENE NINGUNA** de las cuatro (`0051`–`0054`). Promover es
> la **Etapa 7**. La base de producción sigue en **50 migraciones**.
>
> **Con esto el canal está COMPLETO**: un recordatorio que vence escribe su campana, encola su aviso
> y llega al teléfono con la aplicación cerrada. Queda la auditoría integrada (Etapa 6).

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| La cola | **`push_outbox`**: una fila por aviso, escrita **en la misma transacción** que la campana. El envío ocurre después, en otro proceso (BR-V02) |
| El cifrado | **Web Push estándar sobre el `crypto` de Node**: VAPID (RFC 8292) y `aes128gcm` (RFC 8291). **Sin Firebase, sin SDK y sin ninguna dependencia nueva** |
| Comprobado contra el RFC | `IKM`, `CEK` y `NONCE` salen **idénticos a los publicados** en el RFC 8291 §5, y el cuerpo se descifra hasta recuperar el texto del ejemplo |
| La firma | `r \|\| s` en crudo y no DER —`dsaEncoding: 'ieee-p1363'`—, que es el fallo que devuelve un `401` sin explicación en todos los servicios de push |
| Dos pares de claves | El VAPID es **fijo** y su pública va en la cabecera; el de cifrado es **efímero**, uno por mensaje, y su pública va dentro del cuerpo |
| El abanico | Una fila de cola por **aviso**; los dispositivos se resuelven **al enviar**. Basta con que **uno** lo acepte para darlo por enviado |
| Sin destinatario, sin fila | El motor solo encola si esa persona tiene algún dispositivo vivo. Una fila que nace sin a quién enviarse solo serviría para nacer fallada |
| La cola se cura sola | Las filas que otro despachador dejó a medias vuelven solas a la cola, dentro del propio `claim`: sin proceso aparte |
| Reintentos (BR-V07) | `404`/`410` **revocan** y no se reintentan; `429` y `5xx` vuelven con retroceso —1, 5, 25 minutos, tope de 2 horas—; `400`/`401`/`403` **no se insisten** |
| El despachador | `POST /api/push/dispatch`, **el patrón de `/api/lottery/sync` reutilizado**: secreto por cabecera y nunca por la URL, tiempo constante, longitud mínima, cupo propio y **fallo cerrado** |
| El toque | Un tercer `pg_cron` lo despierta por `pg_net` **solo si hay cola**. Es un **toque, no una entrega**: si falla, el minuto siguiente vuelve |
| Los secretos del toque | En el **Vault de Supabase**, no en la migración ni en una tabla en claro. **Sin ellos no hace nada** |
| La cola no se lee | `push_outbox` es la primera tabla del producto **sin ningún privilegio** para `authenticated` |
| Tipos | `src/types/database.types.ts` regenerado: **+82 líneas, 0 eliminadas** |

**Lo que NO trae:** ninguna pantalla nueva. Esta etapa es infraestructura de salida entera.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npm run db:reset` + `npm run seed:local` | ✅ **54** migraciones desde cero |
| `tests/unit/webpush-rfc.test.ts` | ✅ **15/15** contra los vectores publicados del RFC |
| `tests/db/push-outbox.test.ts` | ✅ **27/27** |
| `tests/db/push-dispatch.test.ts` | ✅ **12/12**, con base real y cifrado real |
| `npm run test:db` | ✅ **981/981** (44 archivos, **+39**) |
| `npm run verify` | ✅ typecheck · lint con los 2 avisos preexistentes · **1.004/1.004** unitarias (**+36**) · build |
| `push-dispatch.spec.ts` | ✅ **5/5** |
| Suite E2E completa | ✅ **642 pasan · 2 fallan** (32,7 min). Las 2 son **I-090**, conocido y ajeno. **Ninguna prueba de esta etapa falla** |
| `npm run verify:remote` | **No ejecutado a propósito**: apunta al proyecto real y esta etapa no toca producción |

**Tres errores encontrados durante el trabajo, los tres corregidos:**

1. **`push_outbox` nació legible por `authenticated`** sin una línea que lo concediera: el esquema
   `public` tiene un privilegio **por defecto** que lo hace con cada tabla nueva. No se filtró nada
   —RLS activada y sin políticas devuelve cero filas— pero se añadió el `revoke` explícito y una
   comprobación en `verify:remote` (I-020, I-078).
2. **Un doble de `fetch` dejó al despachador sin base de datos**: once pruebas en rojo por un defecto
   de la prueba. El doble ahora intercepta solo el servicio de push.
3. **La red de los Route Handlers marcó el despachador** por no comprobar la sesión — que es
   deliberado (BR-V08). Se amplió la excepción con su razón, como la del tick de loterías.

### 3. Migraciones que existen

**`0001`–`0054`.** La nueva es **`0054_push_outbox.sql`**: un enumerado, una tabla con su RLS y tres
CHECK, dos índices, ocho funciones y un `pg_cron`. **Toca una función existente**:
`process_due_payment_reminders` pasa a encolar además de avisar, en la misma transacción — es el
único cambio no aditivo, y está marcado dentro del archivo.

### 4. Variables de entorno requeridas

**Dos nuevas, las dos OPCIONALES:** `VAPID_SUBJECT` —el contacto que exige el RFC 8292; si falta se
usa `NEXT_PUBLIC_SITE_URL`— y `PUSH_DISPATCH_SECRET`, con mínimo de 16 caracteres, que acepta
`CRON_SECRET` como alternativa. `check:env` avisa sin fallar, y además **advierte si hay clave pública
VAPID sin la privada**, que es peor que no tener ninguna: la pantalla ofrece los avisos y el
despachador no puede mandarlos.

**Y dos secretos en la base**, en el vault de Supabase: `push_dispatch_url` y `push_dispatch_secret`.
Sin ellos el `pg_cron` no toca nada.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **Nada de esto está en producción** | Las cuatro migraciones son locales. Promoverlas es la Etapa 7, y ahora arrastra además tres secretos de entorno y dos del vault |
| **No se ha visto un aviso llegar a un teléfono real** | El servicio de push es de mentira en todas las pruebas. El formato está demostrado contra el RFC; la entrega de verdad se comprueba en la Etapa 7 |
| **I-024**, plan Free | Ahora con un tercer motivo: el despachador también depende de que el proyecto no esté pausado |
| **La CLI de Supabase genera tipos distintos** | Sigue vigente: quien regenere `database.types.ts` tiene que restaurar los seis `\| null` |
| Todo lo demás | Sin cambios: I-109, I-106, I-100, I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-074, I-021, I-023, I-030, I-059, I-060 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Etapa 6.** Hace falta una autorización explícita nueva.
2. **No toques el calendario de claves de `webpush.ts` sin volver a correr `webpush-rfc.test.ts`.** Un
   byte de diferencia en cualquiera de los tres `info` da claves que funcionan consigo mismas y con
   ningún teléfono.
3. **La firma VAPID va en `ieee-p1363`.** Si alguien la deja en DER por defecto, todos los envíos
   fallan con un `401` que no explica nada.
4. **No mezcles los dos pares de claves**: el VAPID es fijo y va en la cabecera; el de cifrado es
   efímero y va en el cuerpo.
5. **Una tabla nueva en `public` nace con `SELECT` para `authenticated`.** Si la siguiente no debe
   leerse, hay que revocarlo explícitamente.
6. **El despachador no acepta nada de quien llama**, y no debe empezar a hacerlo: sería una forma de
   mandar notificaciones a cualquiera.
7. **La rama sigue siendo `feature/cuentas-y-recordatorios`**, sin fusionar a `main`.

---

## Mantenimiento post-9 — cuentas de cobro y recordatorios, **ETAPA 4 de 7**: suscripciones Web Push (`0053`, D-190, 2026-09-12)

Autorizada expresamente el mismo día, después de cerrar la Etapa 3. **No es una Fase 10** y no lleva
etiqueta `fase-*`.

> **APLICADA EN LOCAL. EL PROYECTO REAL NO LA TIENE**, ni la `0051`, ni la `0052`, ni la `0053`.
> Promover es la **Etapa 7**. La base de producción sigue en **50 migraciones**.
>
> ⚠️ **ESTA ETAPA NO ENVÍA NADA.** Guardar una suscripción no produce ninguna notificación en ningún
> teléfono: falta el despachador entero, que es la Etapa 5.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| La suscripción | **`push_subscriptions`**: un navegador que acepta avisos. **De una PERSONA, no de una organización** — es transporte, no un dato de negocio (D-190, Decisión 1) |
| Un dispositivo, una fila | `endpoint` **único en toda la tabla**. En un móvil compartido, activar **cambia el dueño** en vez de duplicar: el anterior deja de recibir ahí |
| Reasignar limpia | Contadores, fechas y revocación se ponen a cero: describían a la suscripción anterior |
| Dos RPC | `upsert_push_subscription` y `delete_push_subscription`. **Ninguna recibe identificador de persona**: sale de `auth.uid()` |
| Aquí sí se borra | `delete_push_subscription` borra la fila, dentro de la función `SECURITY DEFINER`. Es una de las dos excepciones a D-038 que `SECURITY` §4.15 ya había dejado escritas |
| El service worker | Oyentes **`push` y `notificationclick` al final de `public/sw.js`**, en su propia sección. **Sigue habiendo uno solo** (BR-V04). Se corrigió su cabecera, que prometía Firebase desde D-115 |
| El aviso es genérico | No lleva cuentas, ni importes, ni clientes (BR-V05). Y **siempre se muestra algo**, aunque llegue sin cuerpo: `userVisibleOnly` obliga, y callarse acabaría costando el permiso |
| La dirección se comprueba | Un aviso no puede acabar llevando a un sitio de otro origen |
| La pantalla | **«Avisos en este dispositivo»**, al final de «Recordatorios de pago». El permiso se pide **al pulsar**, nunca al cargar (BR-V06) |
| El iPhone, antes que el soporte | Sin instalar, Safari no tiene `PushManager`: se dice **qué falta**, no «este navegador no puede» |
| Opcional de verdad | Sin `NEXT_PUBLIC_VAPID_PUBLIC_KEY` **la tarjeta no se pinta** y la campana no cambia. `check:env` lo dice y **no falla** |
| Las claves | `npm run vapid` genera el par con el `crypto` de Node, **sin escribir ningún archivo** |
| Tipos | `src/types/database.types.ts` regenerado: **+93 líneas, 0 eliminadas** |

**Lo que NO trae, y es deliberado:** ni outbox, ni despachador, ni firma VAPID, ni cifrado
`aes128gcm`, ni reintentos, ni limpieza de endpoints muertos. Es la Etapa 5 entera.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npm run db:reset` + `npm run seed:local` | ✅ **53** migraciones desde cero |
| `tests/db/push-subscriptions.test.ts` | ✅ **20/20** |
| `npm run test:db` | ✅ **942/942** (42 archivos, **+20**) |
| `npm run verify` | ✅ typecheck · lint con los 2 avisos preexistentes · **968/968** unitarias (**+25**) · build |
| Suite E2E completa | ✅ **635 pasan · 4 fallan** (34,2 min). Los 4 son **I-090** (3) e **I-106** (1), conocidos y ajenos. **Ninguna prueba de esta etapa falla** |
| Build de producción, a mano | ✅ La tarjeta se pinta, lee el estado real del navegador, `/sw.js` se sirve con la sección nueva y la clave pública llega al fragmento del cliente |
| `npm run verify:remote` | **No ejecutado a propósito**: apunta al proyecto real y esta etapa no toca producción |

**Se comprobó al revés, dos veces.** Debilitando la política de `SELECT` a `using (true)` fallan
**tres** pruebas y son las tres correctas (P-04, P-07, P-08); retirando la comprobación de mismo
origen del service worker falla **solo** la que la defiende. Detalle en `TEST_RESULTS.md`.

**Un error encontrado durante el trabajo, corregido:** `lint` rechazó un `require()` dentro de la
prueba del service worker (`@typescript-eslint/no-require-imports`). Se cambió por un import normal.

### 3. Migraciones que existen

**`0001`–`0053`.** La nueva es **`0053_push_subscriptions.sql`**: una tabla con su RLS y cuatro
CHECK, dos índices y dos funciones. **Es aditiva**: no toca ninguna tabla, política, función, enum ni
restricción existente.

### 4. Variables de entorno requeridas

**Dos nuevas, las dos OPCIONALES.** `NEXT_PUBLIC_VAPID_PUBLIC_KEY` —pública, viaja al navegador— y
`VAPID_PRIVATE_KEY` —secreta, **todavía no la lee nadie**: llega con el despachador de la Etapa 5—.
Se generan con `npm run vapid`, están documentadas en `.env.example` y `check:env` **avisa sin
fallar** cuando falta la pública.

⚠️ **Cambiar el par invalida todas las suscripciones existentes**: cada navegador ató la suya a la
clave pública que se le dio. Se genera una vez y se conserva.

⚠️ **El par generado durante este trabajo NO sirve para producción**: su clave privada quedó impresa
en la transcripción de la sesión. Hay que generar otro.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **Nada llega todavía a ningún teléfono** | Falta el envío entero (Etapa 5). Por eso la tarjeta solo aparece con clave configurada: **promover esta etapa sin la 5 y sin poner la clave no promete nada a nadie**, que es justo el mecanismo que se buscó |
| **Cerrar sesión no quita la suscripción** | En un móvil compartido, quien cerró sesión sigue recibiendo sus avisos ahí hasta que otra persona active los suyos. El aviso es genérico y no dice nada, y activar desde la otra cuenta reasigna. Escrito en `SECURITY` §4.16 (D-190, Decisión 10) |
| **La suite E2E no ve el service worker** | **I-074**, ahora con un segundo ejemplo con nombre. Los ~100 renglones del worker se prueban cargando el archivo real en Node; pedir el permiso y suscribirse no se prueba en ningún sitio automático |
| **I-024**, plan Free | Sin cambios respecto a la Etapa 3 |
| **La CLI de Supabase genera tipos distintos** | Sigue vigente: quien regenere `database.types.ts` tiene que restaurar los seis `\| null` |
| Todo lo demás | Sin cambios: I-109, I-106, I-100, I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-021, I-023, I-030, I-059, I-060 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Etapa 5.** Hace falta una autorización explícita nueva.
2. **NO crees un segundo service worker** (BR-V04). Los oyentes van al final de `public/sw.js`, donde
   ya están, y hay una prueba que falla si aparece otro archivo de worker en `public/`.
3. **El despachador de la Etapa 5 recibe el payload que el worker ya sabe leer**: `title`, `body`,
   `url` y `tag`, y nada más. **Genérico** (BR-V05): ni cuentas, ni importes, ni clientes.
4. **La clave privada ya tiene nombre y sitio**: `VAPID_PRIVATE_KEY`, sin `NEXT_PUBLIC_`. No la
   vuelvas a inventar.
5. **El endpoint es único GLOBAL**: no lo cambies a `(persona, endpoint)` sin leer D-190, Decisión 2.
6. **Un 404 o un 410 revoca y no se reintenta** (BR-V07): las columnas `revoked_at`/`revoked_reason`
   ya existen y tienen su CHECK de coherencia.
7. **`push_subscriptions` no tiene organización, a propósito.** Hay una prueba que lo comprueba.
8. **La rama sigue siendo `feature/cuentas-y-recordatorios`**, sin fusionar a `main`.

---

## Mantenimiento post-9 — cuentas de cobro y recordatorios, **ETAPA 3 de 7**: el motor (`0052`, D-189, 2026-09-12)

Autorizada expresamente el mismo día, después de cerrar la Etapa 2. **No es una Fase 10** y no lleva
etiqueta `fase-*`.

> **APLICADA EN LOCAL. EL PROYECTO REAL NO LA TIENE**, ni la `0051` ni la `0052`. Promover es la
> **Etapa 7** y necesita su propia autorización. La base de producción sigue en **50 migraciones**.
> **Web Push no existe**: etapas 4 y 5.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| La ocurrencia | **`payment_reminder_occurrences`**: una fila por `(recordatorio, instante que le tocaba)`, con **índice único** — que es LA idempotencia—. Guarda `scheduled_for` y `processed_at` por separado: la distancia entre los dos es el atraso |
| Tres estados | `pending` · `attended` · `missed`. Una **omitida no puede llevar campana**, y eso lo impone un CHECK, no una línea de código |
| El motor | **`process_due_payment_reminders(lote)`**: toma los vencidos con `for update skip locked`, materializa, escribe la campana, la enlaza y **adelanta el reloj**. Los cuatro pasos en **una** transacción |
| El reloj avanza **siempre** | También cuando no materializa nada —ocurrencia ya existente, vendedor desactivado—. Si no, esas filas volverían a salir cada minuto para siempre |
| Atraso | ≤ **2 h** se recupera con campana; más allá nace **omitida y muda**. El límite vive en `payment_reminder_grace()`, en un solo sitio |
| Semanas perdidas | El reloj salta al **próximo instante futuro**, no suma siete días: un mes parado deja **una** omitida, no cuatro avisos |
| Vendedor que ya no opera | Se comprueba **al procesar** (BR-S13): membresía, perfil y organización activos. No se materializa nada y el reloj avanza igual |
| La campana | `kind` nuevo **`payment_reminder.due`**, con el CHECK vuelto a crear como hizo `0037`, más un índice único por ocurrencia. **El texto sigue sin vivir en la base** (I-030) |
| Atender | **`mark_reminder_occurrence_attended(id)`**, la novena RPC del vendedor. **No recibe identificador de vendedor.** Solo de `pending` a `attended` |
| Dos cron | `payment-reminders-due` cada minuto y `payment-reminders-cron-cleanup`, que purga `cron.job_run_details` a los 7 días. El primero escribe **1.440 filas diarias** en esa tabla y el proyecto real es Free, de 500 MB (I-024) |
| Privilegios | El **motor NO es ejecutable desde una sesión**: revocado de `public` y `anon`, y sin conceder a `authenticated`. Lo vigilan **dos** comprobaciones, `catalog.test.ts` y `verify-remote.ts` |
| La pantalla | **«Para enviar ahora»** arriba de «Recordatorios de pago»: el mensaje **compuesto al pintarlo** con las cuentas vigentes, y **Copiar mensaje · Abrir grupo · Marcar como atendido**. Sin grupo configurado se ofrece **configurarlo**, no un botón que va a fallar |
| La campanita lleva ahí | `notificationHref(kind)` devuelve destino **solo** para este aviso; los demás cuentan algo que ya pasó. El menú se cierra al navegar |
| El resumen | La tarjeta de recordatorios añade **«N para enviar»** cuando hay algo esperando, y calla cuando no |
| Tipos | `src/types/database.types.ts` regenerado: **+92 líneas, 0 eliminadas** |

**Lo que NO trae, y es deliberado:** ni suscripciones Web Push, ni claves VAPID, ni outbox, ni
dispatcher, ni oyente `push` en el service worker, ni una pantalla de historial de ocurrencias. Son
las etapas 4 y 5, y la última no está en el encargo.

**`pg_net` sigue sin usarse**, así que **este cron no habla con internet**: escribe en tres tablas
propias y ahí termina.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npm run db:reset` + `npm run seed:local` | ✅ **52** migraciones desde cero |
| `tests/db/payment-reminder-engine.test.ts` | ✅ **32/32** |
| `npm run test:db` | ✅ **922/922** (41 archivos, **+33**) |
| `npm run verify` | ✅ typecheck · lint con los 2 avisos preexistentes · **943/943** unitarias (**+10**) · build |
| `configuracion-cobro.spec.ts` · `-movil.spec.ts` | ✅ **21/21** y **5/5** |
| Suite E2E completa | ✅ **635 pasan · 2 fallan** (33,9 min), sobre servidor y base recién creados. Los 2 son **I-090**, conocido y ajeno: comprueban «las ventas de hoy» sobre datos que la propia suite acumula. **Ninguna prueba de esta etapa falla** |
| `npm run verify:remote` | **No ejecutado a propósito**: apunta al proyecto real y esta etapa no toca producción |

**Se comprobó al revés.** Con `payment_reminder_grace()` puesta en cien años y la comprobación de
BR-S13 sustituida por `and true`, **fallan cinco pruebas y son las cinco correctas**: E-04, E-05,
E-06, E-08 y E-09. Detalle en `TEST_RESULTS.md`.

**Cuatro errores encontrados durante el trabajo, los cuatro corregidos:**

1. **El aviso de la campana decía «7:00 p. m..»**, con dos puntos: `formatClockEs` ya cierra la
   abreviatura. Lo encontró una prueba unitaria.
2. **`catalog.test.ts` falló por la nota de reversión**, que exige la frase literal «Nota de
   reversion» en cada migración. La red del propio proyecto, otra vez.
3. **Dos pruebas de navegador dependían del orden de ejecución**: el grupo de WhatsApp vive en
   `memberships` y el `reset` de esas suites no lo limpiaba. Se arregló el `reset`, no la aserción.
4. **Un `timestamptz` no sobrevive a un viaje por JavaScript**: E-14 leía `next_run_at` y lo devolvía
   para provocar un choque, y no chocaba —microsegundos contra milisegundos—. **Defecto de la prueba**,
   arreglado copiando la columna dentro de SQL.

### 3. Migraciones que existen

**`0001`–`0052`.** La nueva es **`0052_payment_reminder_engine.sql`**: un enumerado, una tabla con su
RLS y tres CHECK, dos índices, el `kind` nuevo de `notifications` con su índice único, tres funciones
y **dos** jobs de `pg_cron`. Es **aditiva** salvo en un punto: vuelve a crear
`notifications_kind_check` con un valor más, exactamente como hizo `0037`.

### 4. Variables de entorno requeridas

**Ninguna nueva.** `.env.example`, `check:env` y `vercel.json` **no se tocaron**. Las de Web Push
—`VAPID_*` y el secreto del dispatcher— se darán de alta en las etapas 4 y 5, no antes.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **El proyecto real es Free, y un proyecto pausado no corre `pg_cron`** | I-024, ahora con una consecuencia concreta: a los 7 días sin tráfico Supabase pausa el proyecto y **los recordatorios de esos días no se disparan**. El producto se usa a diario y los diez cron de loterías tocan la base cada día, así que es improbable; el hueco **se ve** en las ocurrencias omitidas, y sigue siendo un motivo para subir a Pro |
| **Nada llega con la aplicación cerrada** | La campana es la fuente durable y se lee al entrar. Web Push es la Etapa 4/5: hasta entonces, quien no abra la aplicación no se entera |
| **La descripción de la sección ya no es una promesa incumplida** | Era el aviso de la Etapa 2. Con el motor puesto, «te preparemos el mensaje de cobro» **es verdad en local**. Sigue sin serlo en producción, porque allí no existe ninguna de las dos migraciones |
| **I-108** heredada | El teléfono de una cuenta usa el mismo `PHONE_REGEX`, que cuenta caracteres y no dígitos |
| **La CLI de Supabase genera tipos distintos** | Sigue vigente: quien regenere `database.types.ts` tiene que restaurar los seis `\| null` |
| Todo lo demás | Sin cambios: I-109, I-106, I-100, I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-021, I-023, I-030, I-059, I-060 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Etapa 4.** Hace falta una autorización explícita nueva.
2. **No toques `reminders_sync_next_run`** (`0051`, §5.a). Solo recalcula al insertar, al cambiar el
   horario o al reactivar. Si lo cambias para que recalcule siempre, pisarás el avance del motor y el
   recordatorio quedará **disparando en bucle**. Lo defienden S-25 y E-02.
3. **El orden de escritura del motor no es casual**: ocurrencia primero, aviso después. Invertirlo
   deja campanas huérfanas cuando hay conflicto (D-189, Decisión 2).
4. **No concedas `EXECUTE` del motor a `authenticated`.** Procesa toda la base.
5. **Las pruebas del motor van dentro de una transacción**, porque el `pg_cron` está corriendo en
   local desde que se aplicó la `0052` y competiría con ellas.
6. **Al tocar `configuracion-cobro*.spec.ts`, recuerda que su `reset` limpia también la membresía**:
   el grupo de WhatsApp no vive en las tablas del encargo.
7. **Cuando llegue la Etapa 5, `pg_net` ya está instalado** (0.20.4, esquema `extensions`) y
   `pg_cron` también: solo hará falta el job que toque el dispatcher.
8. **La rama sigue siendo `feature/cuentas-y-recordatorios`**, sin fusionar a `main`.

---

## Mantenimiento post-9 — cuentas de cobro y recordatorios, **ETAPA 2 de 7**: configuración y formularios (D-188, 2026-09-12)

Autorizada expresamente. **No es una Fase 10** y no lleva etiqueta `fase-*`.

> **TODO EN LOCAL.** El proyecto real **no tiene la migración `0051`** que sostiene estas pantallas:
> promoverla es la **Etapa 7**. **El motor no existe todavía** (Etapa 3), así que un recordatorio
> guardado **no suena** — y la pantalla no promete que lo haga.

### 1. Funcionalidades implementadas

| Bloque | Qué hay |
|---|---|
| «Configuración» son **tres secciones y un resumen** | `/seller/settings` enseña tres tarjetas-enlace con su estado en una línea; `/accounts`, `/whatsapp` —mudada tal cual desde D-176— y `/reminders` tienen su propia pantalla |
| El resumen **no carga nada** | Tres recuentos: dos con `count: 'exact', head: true` —que no traen ni una fila— y la configuración de WhatsApp, que ya se leía. Ningún formulario, ninguna consulta en un layout, sin sondeo y sin Realtime |
| Cuentas para recibir pagos | Agregar, corregir, **ordenar**, archivar y volver a usar. Nequi y Daviplata piden teléfono; una cuenta bancaria, banco, tipo, número y titular |
| Cómo se escribe una cuenta | **En el orden en que se dicta por teléfono**: «Nequi · 300 123 4567 · Ana Torres», «Bancolombia · Ahorros · 123-456-789 · Ana Torres». Una sola función, así que la lista y el mensaje no pueden divergir |
| El **nombre para reconocerla** | Se ve en la lista, en gris, y **no viaja al mensaje**: es del vendedor |
| El tipo **no se cambia al editar** | Un Nequi que pasa a ser bancaria es otra cuenta. La pantalla lo enseña como dato, y la RPC **ni lo recibe** |
| El orden, con **«Subir» y «Bajar»** | No arrastrando: compite con el desplazamiento en el teléfono y no tiene equivalente de teclado. Manda la lista **completa**, así que es idempotente |
| Recordatorios de pago | Crear, editar, **pausar**, **reanudar** y archivar. Día de la semana y hora con precisión de minuto |
| La **vista previa** | Enseña el mensaje **completo**, con las cuentas ya puestas al final bajo «Puedes pagar aquí:» — que le habla al **cliente**, no al vendedor. **No existe ningún marcador** |
| Sin cuentas | El mensaje sale sin ellas y se dice **fuera** de la vista previa, con «Agregar una cuenta» a mano. No se finge un bloque vacío |
| El tope | Se dice **cuando estorba**: con menos de cinco cuentas o catorce recordatorios no hay ningún contador. Al llegar, el botón se apaga con **la misma frase** que responde la base |
| Lo que **no** se enseña | **Ninguna fecha de próximo envío.** La base ya calcula `next_run_at`, pero sin motor sería prometer algo que no ocurre |
| Textos | `ACCOUNT_COPY` y `REMINDER_COPY`, cada uno con **todos** los suyos juntos; las etiquetas de estado y los nombres de los días, en `src/lib/constants.ts` |

**Antes de escribir el primer texto se amplió el glosario** (`CLAUDE.md` §35.2.3): 16 términos nuevos
en el Anexo A, siete reglas de redacción propias y siete entradas en el Anexo B.

**Lo que NO trae:** ni motor, ni `pg_cron`, ni ocurrencias, ni campana, ni push, ni el flujo
copiar–abrir–atender. Son las etapas 3 a 5.

### 2. Pruebas ejecutadas y resultados

| Comando | Resultado |
|---|---|
| `npm run verify` | ✅ typecheck · lint con los 2 avisos preexistentes · **933/933** unitarias (**+37**) · build |
| `npm run test:db` | ✅ **889/889**, sin cambios: no se tocó la base |
| `configuracion-cobro.spec.ts` | ✅ **15/15** (escritorio) |
| `configuracion-cobro-movil.spec.ts` | ✅ **4/4** a 320 px, midiendo desbordamiento y diana táctil |
| Suite E2E completa | **626 pasan · 4 fallan**, y los cuatro son **conocidos y ajenos**: I-090 (tres) e I-106 (uno). Ninguna prueba de esta etapa falla |

**Dos defectos propios encontrados por las pruebas nuevas y corregidos:**

1. **Los desplegables se quedaron sin nombre accesible.** `SelectTrigger` llevaba un `id` a mano que
   **pisaba el que inyecta `FormControl`**, así que el `htmlFor` de la etiqueta apuntaba a un elemento
   que ya no lo tenía. No lo anunciaba un lector de pantalla ni lo encontraba
   `getByRole('combobox', { name })`. El arreglo es **quitar el `id`**, y queda anotado en
   `ARCHITECTURE` §8.23 porque puede repetirse en cualquier `Select` dentro de un formulario.
2. Un ayudante de la suite esperaba al **aviso** en vez de al cierre del diálogo: en un bucle de cinco
   cuentas coincidía con dos avisos iguales a la vez.

### 3. Migraciones que existen

**`0001`–`0051`, sin cambios.** Esta etapa **no escribió ninguna migración** y no tocó `supabase/`.
En el proyecto real siguen **50** (la última, `0050`).

### 4. Variables de entorno requeridas

**Ninguna nueva.** `.env.example`, `check:env` y `vercel.json` **no se tocaron**.

### 5. Problemas reales que permanecen

| Asunto | Impacto |
|---|---|
| **Nada suena todavía, y eso condiciona la promoción** | Un vendedor puede guardar cuentas y recordatorios, pero sin la Etapa 3 no se le avisa. La pantalla no enseña ninguna fecha, pero la descripción de la sección **sí dice** «te preparemos el mensaje de cobro»: **promover esta etapa a producción SIN el motor convertiría esa frase en una promesa incumplida**. La Etapa 7 debería ir después de la 3, o esa descripción tendría que cambiar antes |
| **I-108** heredada | El teléfono de una cuenta usa el mismo `PHONE_REGEX`, que cuenta caracteres y no dígitos |
| **La CLI de Supabase genera tipos distintos** | Sigue vigente de la Etapa 1: quien regenere `database.types.ts` tiene que restaurar los seis `| null` |
| Todo lo demás | Sin cambios: I-109, I-106, I-100, I-098, I-097, I-096, I-095, I-093, I-092, I-091, I-090, I-024, I-021, I-023, I-030, I-059, I-060 |

### 6. Qué debe revisar el siguiente agente antes de comenzar

1. **Esto NO autoriza la Etapa 3.** Hace falta una autorización explícita nueva.
2. **`buildReminderMessage` ya existe y la Etapa 3 lo usa tal cual**: el mensaje se compone **al
   abrirlo o copiarlo**, nunca se guarda con el recordatorio (BR-S08). No lo dupliques en el motor.
3. **`reminders.ts` importa de `accounts.ts` y no al revés.** Esa dirección es lo que deja el
   compositor reutilizable sin tocar ninguna pantalla.
4. **No le pongas `id` a un `SelectTrigger` dentro de un `FormControl`** (defecto 1 de arriba).
5. **No enseñes una fecha de próximo envío hasta que el motor exista**; cuando exista, podrá enseñarse
   porque será verdad.
6. **No añadas políticas de escritura a las dos tablas**: las RPC siguen siendo la única puerta.
7. **La rama sigue siendo `feature/cuentas-y-recordatorios`**, sin fusionar a `main`.
