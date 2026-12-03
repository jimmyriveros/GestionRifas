# V2 — Decisiones, pendientes y riesgos

Registro propio de V2. **No sustituye** a `docs/DECISIONS.md` ni a `docs/BUSINESS_RULES.md`: cuando algo de aquí se
implementa, se registra allí (`D-271`+, `BR-Y46`+) y aquí queda el enlace.

Tres clases, que no se mezclan:

| Clase | Qué es | Quién decide |
|---|---|---|
| **Aprobado** | Lo que el dueño ya pidió o confirmó | El dueño |
| `V2-D-xx` | Decisión técnica menor, reversible y coherente con las reglas | El agente; se puede objetar |
| `V2-P-xx` | **Pendiente**: cambio comercial, de privacidad, de glosario o de datos | **El dueño.** Una propuesta nunca se lee como aprobada |

## 0. Aprobado por el encargo (2026-11-29)

| Tema | Lo aprobado |
|---|---|
| Dirección | Experiencia unificada: «Mis boletas» para el comprador, «Ventas pendientes» para el vendedor, con los HTML como referencia de estructura, jerarquía, textos e interacción |
| Estados visibles | Pendiente de pago · Por confirmar · Compra confirmada · Requiere atención · Cancelada · Vencida |
| WhatsApp | Abrirlo **no** es comprobante recibido, mensaje enviado, transferencia verificada ni pago registrado |
| Venta sin abono | **No se bloquea** porque el prototipo lo haga (coincide con BR-Y22) |
| Compartir | Sigue siendo opcional y reutiliza la Entrega 3 (D-269) |
| Alcance | Solo local; sin push, merge, despliegue ni migraciones remotas sin autorización |
| Diseño | Tema Catalog para el comprador, Light y Dark para el vendedor; tokens y `StatusBadge` existentes |

## 0.b Resuelto por el dueño el 2026-11-29 («Resolución de decisiones P00 y autorización de P01»)

Las cinco decisiones que bloqueaban P01. **Son reglas aprobadas**; su redacción normativa está en
`docs/BUSINESS_RULES.md` (BR-Y46..BR-Y58) y su implementación en `docs/DECISIONS.md` (D-271, D-272).

| Era | Lo que el dueño aprobó |
|---|---|
| V2-P-01 — reserva con pago declarado | **Plazo de revisión de 24 horas, configurable**, distinto del plazo de reserva sin pago (15 min configurables, que no cambia). Agregar al carrito sigue sin reservar. La **primera** declaración válida pasa la compra a «Por confirmar», protege las boletas y abre el plazo; volver a abrir WhatsApp no lo reinicia ni avisa otra vez. La transición es atómica y exige que la reserva siga vigente y sea del comprador. **A las 24 horas sin resolver:** «Requiere atención», recordatorio al vendedor, **ninguna liberación automática**, y el vendedor resuelve justificadamente. Controles contra declaraciones abusivas, reservas indefinidas y solicitudes repetidas. Un pago hecho **después** de vencer la reserva no recupera ni reasigna una boleta que ya es de otro. El escalamiento de incidencias queda documentado como pendiente (V2-P-13) |
| V2-P-02 — compras vencidas sin pago | Pasan solas a **Vencida**, liberan sus boletas por el mecanismo existente, **salen de inmediato** de Ventas pendientes, conservan su historial y el comprador puede **volver a intentarlo** con la disponibilidad revalidada. Sin esperar 24 horas. En el vendedor, una sección secundaria plegada, **«Compras recientes cerradas»**, solo si hubo vencidas o canceladas en las últimas 24 horas; no es un tab ni un módulo |
| V2-P-03 — cancelación del comprador | Aprobada **solo en «Pendiente de pago»**, sin dinero registrado ni declaración pendiente. Libera las boletas de forma segura y deja traza. En «Por confirmar», «Requiere atención» o «Compra confirmada» no se cancela: se ofrece contacto. El estado real se valida en el servidor, protegido frente a la concurrencia con declarar, vencer y confirmar |
| V2-P-05 — glosario | Aprobado: **Carrito** (solo durante la selección y revisión previa) · **Mis boletas** · **Compras en proceso** · **Boletas confirmadas** · **Ventas pendientes** · Pendiente de pago · Por confirmar · Compra confirmada · Requiere atención · Vencida · Cancelada · Pagada · Abonada · Sin pagar. Se actualiza `UX_COPY_GUIDELINES.md`. Una sola capa de presentación de estados. **No se renombran entidades, tablas, endpoints ni enums internos** |
| V2-P-08 — entorno de pruebas | Aprobada una **segunda base local exclusiva para QA automatizado**: reutilizar lo que exista, respaldo verificado de la base habitual recuperado en un entorno desechable, datos sintéticos, protecciones para que los scripts de QA no corran contra producción, Supabase remoto ni la base habitual, y documentación de comandos. Hecho: D-271 |

## 0.c Resuelto por el dueño el 2026-11-29 («P01: preparación de revisión local y decisiones pendientes»)

P01 sigue en `READY_FOR_REVIEW`: **no** está `VERIFIED` ni se autoriza P02.

| Tema | Lo que el dueño resolvió |
|---|---|
| Base local habitual | Autorizado aplicar la `0091` **solo** a ella, con respaldo completo y verificable —Auth incluida—, recuperación probada en un entorno aislado, estado previo registrado y comprobación de que nada más cambia. Sin suites destructivas ni siembras de QA sobre ella. Hecho: D-273, `docs/TEST_RESULTS.md` |
| V2-P-14 — desactivación de vendedores | **No se aprueba** que desactivar a un vendedor cierre y libere reservas de compras con pago declarado o dinero por verificar. **Dirección aprobada** (BR-Y59 a BR-Y62): impide compras nuevas; las pendientes de pago, sin declaración ni dinero, pueden cancelarse y liberar; las de pago declarado o en Requiere atención conservan sus boletas; lo confirmado, los pagos y los historiales no se tocan; con compras financieras sin resolver se impide la desactivación normal; el administrador ve una explicación y solo la cantidad; hay además una suspensión inmediata por seguridad que quita el acceso sin liberar; y nada de esto abre clientes, comprobantes, abonos ni saldos al personal |
| Implementación de V2-P-14 | **Sin autorizar todavía.** Pidió auditar el encaje con la desactivación actual y las invariantes, y proponer la implementación mínima y reutilizable: [`SAFE_DEACTIVATION.md`](SAFE_DEACTIVATION.md), **pendiente de su revisión**, con seis preguntas abiertas (§8) |
| Las demás pendientes | Pidió verlas explicadas: [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md). Siguen pendientes |

## 0.d Resuelto por el dueño el 2026-11-29 («Cierre de P01 y autorización de P02»)

**P01 aprobada funcionalmente tras su prueba manual** en la base local habitual. P02 queda autorizada una vez
verificadas la mejora de P01 y la desactivación segura; P03 no.

| Era | Lo que el dueño aprobó | Dónde se hace |
|---|---|---|
| Mejora de P01 | Tras avisar del pago se llega al detalle de la compra; «¿Qué sucede ahora?»; «Pago reportado»; tres acciones (BR-Y67) | Hecha, D-274 |
| V2-P-04 | El vendedor puede indicar que **no encuentra el pago**: la compra pasa a Requiere atención, conserva las boletas y le dice al comprador que revise o reenvíe el comprobante. Sin registrar pagos ni liberar nada solo. La transición se reutiliza para otras incidencias | P02 |
| V2-P-06 | **Ventas pendientes** entra en la barra inferior del teléfono en lugar de Pagos, que queda en el menú general. Contador de compras que **requieren acción**, sin contar cerradas. Se respeta `AppShell` | P02 |
| V2-P-07 | **No** se crea «Mis ventas». Tras confirmar, accesos al cliente y a sus boletas | P02 |
| V2-P-09 | Avisos del comprador con la infraestructura existente: bandeja interna siempre; push opcional y sin datos privados | P03 |
| V2-P-10 | Los HTML se quedan donde están; sus rutas quedan registradas como referencia visual. `designs/` no entra en Git sin autorización | — |
| V2-P-11 | El comprador consulta las cuentas del vendedor para **abonar boletas ya adquiridas aunque el catálogo no esté publicado**. Se valida el estado del vendedor y de la rifa; que la rifa no venda no impide un abono legítimo; con una restricción real, explicación y contacto | P02 |
| V2-P-12 | Los límites se conservan, **centralizados** en la política existente, con su justificación, y se revisan antes de producción. Nunca liberan reservas de pagos declarados | P02 (centralizar); P04 (revisar) |
| V2-P-13 | Segundo recordatorio y escalamiento por **recuentos**, visibles al vendedor a cargo o al dueño solo si sus permisos lo permiten, sin nombres, comprobantes, saldos ni abonos. Sin sistema de avisos paralelo | P02 (resolución); P03 (motor) |
| V2-P-14 | Implementar la desactivación segura antes de P02, con las once precisiones de BR-Y59 a BR-Y66 | Hecha, D-274, `0092` |

**Quedaba pendiente del dueño:** `V2-P-15` (§2); resuelta de forma provisional en §0.e.

## 0.e Resuelto por el dueño el 2026-11-29 («P02: Preparación de revisión manual»)

P02 sigue en `READY_FOR_REVIEW`; P03 no está autorizada.

| Tema | Lo que el dueño resolvió |
|---|---|
| Base local habitual | Autorizado aplicar la `0092` y la `0093` **solo** a ella, con un respaldo nuevo y completo —que incluya lo registrado en su revisión de P01—, recuperación probada en un entorno aislado y comprobación de integridad. Hecho: D-276, `docs/TEST_RESULTS.md` |
| V2-P-15, **por ahora** | Se mantiene la protección de las compras con un pago por verificar cuando el vendedor está suspendido. **No** se permite: liberación automática de boletas protegidas; reactivación automática o temporal; acceso financiero adicional del dueño, del administrador o del vendedor a cargo; confirmación de pagos por quien no está autorizado |
| V2-P-15, escalamiento | En **P03**: escalamiento y recordatorios con información agregada, respetando la privacidad (V2-P-13) |
| V2-P-15, lo que sigue pendiente | El procedimiento excepcional para las compras de un vendedor cuya suspensión deba mantenerse para siempre. **Se resuelve antes de aprobar el despliegue a producción.** No se construye ahora un módulo administrativo |

## 0.f Encargado por el dueño el 2026-11-29 («RIFAS — P02.1»)

P02 funciona; su experiencia visual no alcanza el nivel esperado. P02.1 queda autorizada **antes de P03**, sobre lo que
ya funciona y **sin migraciones**. Implementada en D-277; en `READY_FOR_REVIEW` hasta su aprobación visual y funcional.

| Tema | Lo que el dueño pidió |
|---|---|
| Referencia visual | `designs/Rifas_Seller_Experience_V2_1/` (15 escenarios, 7 anchos, Light y Dark) **prevalece** sobre los HTML de P02 en estas pantallas. Sus controles de laboratorio, datos, imágenes y lógica no se copian |
| Precio de venta | **Siempre visible** en la boleta operativa, en todos sus estados; el de la rifa tachado si difiere. Decisión **permanente** del patrón de boleta (BR-P14) |
| Editor de montos | Los montos por boleta son la única fuente; total derivado; «Repartir un pago» temporal y exacto (BR-Y79, BR-Y80) |
| Revisión, éxito y compartir | «Revisa la venta» con cada boleta; «Venta confirmada» desde el servidor con «Compartir boletas con el cliente»; el Share Composer con la imagen real (BR-Y81..BR-Y83) |
| Abono posterior | El mismo editor con su transacción; desde una boleta, solo esa; agregar otras, explícito; sin monto global obligatorio (BR-Y84, BR-Y85) |
| Patrones | Task Layout, Ticket Card, Customer Context, Payment Allocation Editor, Transaction Summary, Review Dialog, Task Success, Share Composer, Contextual Help: conceptuales, reutilizando antes de crear |
| Fuera | P03, el Help Engine completo, rediseños de otras áreas y la navegación global. `V2-P-15` sigue pendiente antes de producción |

## 0.g Resuelto por el dueño el 2026-11-30 («P02.1: Preparación de revisión manual»)

El resultado de P02.1 es favorable para empezar su revisión visual y funcional. **P03 no está autorizada.**

| Tema | Decisión del dueño |
|---|---|
| `V2-P-16` | **Se conserva BR-X09**: la flecha junto al título en «Confirmar venta», «Registrar abono» y «Compartir boletas», sin otro enlace de regreso encima, con 44 px, nombre accesible y globo; vuelve al contexto de origen (Ventas pendientes, la boleta, el cliente, «Mis pagos», el resultado de la venta) sin depender solo del historial; no se pierde lo escrito sin avisar. Implementado en D-278 |
| I-229 | Analizarlo antes de avanzar a P03, reutilizando la idempotencia existente. Sin migración, se puede implementar en QA; si hace falta migración o cambiar `create_payment`, **primero la propuesta**. Sigue siendo **requisito antes de producción** |
| Entorno | Revisar con `npm run dev:local` sobre la base habitual en la `0093`, sin cambiar su esquema ni sus datos |

## 0.h Encargado por el dueño el 2026-11-30 («RIFAS — P02.1 FINAL REFINEMENT · Checkout & Seller Experience V2.2»)

El dueño probó P02.1 a mano y todo el checklist funcionó. Autoriza **P02.1 Final Refinement V2.2** sobre lo que ya
funciona, **sin migraciones** y sin reconstruir nada. Implementada en D-279; queda en `READY_FOR_REVIEW`.

| Tema | Lo que el dueño pidió |
|---|---|
| Referencia visual | `designs/Rifas_Experience_V2_2/` (12 escenarios, 7 anchos; comprador en Catalog, vendedor en Light y Dark) **prevalece** en las pantallas intervenidas; V2.1 sigue mandando en revisión, éxito y compartir. Sin controles de laboratorio, datos ficticios ni «Simular cuenta activada» |
| Checkout | Un **Checkout Layout** común: Selección · Tu cuenta · Pago, con sesión y sin ella; login, registro, recuperación y activación dentro del paso 2; sin reservar hasta «Continuar al pago»; revalidar disponibilidad y precio; «Realiza tu pago» en el mismo layout; reportar el pago lleva a «Por confirmar» (BR-Y87..BR-Y89) |
| Vendedor | Resumen proporcional (`clamp(320px, 30%, 400px)` en PC, 300 en tablet horizontal, apilado en estrecho); Ticket Card en tres zonas; menú contextual anclado / hoja inferior; encabezado con la fecha de la compra y su plazo (BR-Y90, BR-Y91) |
| Reglas que no cambian | Reserva, duración por rifa, protección de pagos declarados, venta sin abono, rebajas, transacciones, abonos, permisos y RLS, desactivación segura, historial, comisiones y cierres |
| Fuera | P03, la evolución global del dueño y del vendedor, push, merge, despliegue y Supabase remoto. I-229 (`V2-P-17`) y `V2-P-15` siguen siendo requisitos antes de producción |

## 0.i Aprobado y encargado por el dueño el 2026-11-30 («RIFAS — P03 · Realtime Synchronization, Notification Engine & Help Engine»)

**Aprobación de P02.1.** El dueño hizo personalmente las pruebas funcionales y visuales de P02.1 Final Refinement
—Checkout & Seller Experience V2.2—: **todas satisfactorias. Aprueba la experiencia funcional y visual de P02.1.**
Pidió conservar las observaciones técnicas, las pruebas físicas pendientes y los problemas conocidos sin resolver:
**su aprobación visual no los cierra.**

| Tema | Lo que el dueño dijo |
|---|---|
| P02.1 | **Aprobada** por el dueño, en lo funcional y en lo visual (con V2.2). Su mensaje nombra P02.1; **P02 no la nombra**: sus pantallas son las mismas que P02.1 refinó, pero su estado no se cambia por inferencia (se le pregunta en el reporte de P03) |
| Lo que NO se cierra con su aprobación | I-229 / `V2-P-17`, `V2-P-15` (I-228), I-230, I-231, I-232 (`V2-P-18`), I-148, I-219 y las pruebas en dispositivo físico |
| Autorización | **P03 — Motores transversales y automatización**, con libertad para organizar los bloques sin pedir permiso por cada cambio dentro del alcance |
| Prioridad nueva | Tras confirmar el vendedor, el comprador seguía en «Por confirmar» hasta volver a consultar. Los dos portales deben sincronizarse **de inmediato, sin recargar**, como capacidad transversal y reutilizable: no arreglar solo esa pantalla |
| Realtime Sync | Originado en operaciones confirmadas por el servidor; el cliente no es autoridad; un evento no confirma ventas ni mueve dinero o inventario; sin datos personales o financieros cuando basta avisar y releer; recuperación de conexiones; permisos reales; sin duplicados ni desorden |
| Resultado esperado del comprador | Sin tocar nada: «Compra confirmada», etapas, primera boleta Pagada, segunda Abonada, saldo de $70.000 y la acción de ver sus boletas. Sin popup obligatorio. Sin rediseñar |
| Notification Engine | Extender el existente, no uno paralelo; bandeja del comprador; avisos del vendedor y del comprador con sus textos; enlaces profundos; deduplicación; la bandeja no depende del push |
| Recordatorios | Implementar `V2-P-13`: segundo recordatorio y escalamiento por información agregada, con frecuencia y límites centralizados. Sin plazo aprobado: proponer uno razonable y reversible, **pendiente de revisión** |
| Privacidad administrativa | Solo información agregada; `V2-P-15` sigue pendiente antes de producción; no reactivar vendedores ni liberar boletas |
| Help Engine | Registro extensible sobre `ContextualHelpToggle`; cinco niveles; sin CMS; las ayudas iniciales del comprador y del vendedor |
| I-229, devoluciones | Si hace falta una migración o tocar `create_payment`, **presentar y pedir autorización**. No cambiar las reglas de devolución sin decisión |
| Entorno | Pila de QA; no tocar la base habitual; migraciones nuevas documentadas con rollback y **no aplicadas a la habitual sin autorización**; sin push, merge ni despliegue |
| Fuera | P04; rediseños globales; nuevos módulos financieros; motores que dupliquen lo existente |
| Cierre | P03 en `READY_FOR_REVIEW` y detenerse antes de P04 |

## 0.j Resuelto por el dueño el 2026-12-01 («RIFAS — P03 Preparación de revisión, decisiones y estabilización»)

El resultado de P03 es **favorable para continuar con su revisión manual**. **P04 no está autorizada.** P03 sigue en
`READY_FOR_REVIEW`.

| Tema | Lo que el dueño resolvió |
|---|---|
| Arquitectura de P03 | **Aprueba** la sincronización con Supabase Realtime, señales privadas e invalidación selectiva de consultas, la reutilización de la infraestructura de avisos existente y el Help Engine como capacidad transversal |
| **P02 y P02.1** | **Aprobación funcional formal de P02** —todas sus pruebas manuales funcionaron— y de P02.1 (V2.1 y V2.2) en lo funcional y lo visual: las dos pasan a **`VERIFIED`**. La aprobación **no** cierra problemas conocidos, riesgos financieros, pruebas pendientes ni requisitos de producción |
| Migraciones en la habitual | Autoriza aplicar **solo** la `0094` y la `0095` a su base local habitual, con verificación del entorno, respaldo nuevo probado en un entorno aislado, recuentos antes y después, revisión de las compras antiguas pendientes —sin avisos históricos masivos o duplicados ni liberar reservas protegidas— y las consecuencias documentadas **antes** de activar los trabajos. Hecho: D-283, `build/purchase-sales-v2/habitual-0095/` |
| **V2-P-20** | **Aprobado:** segundo recordatorio **24 h** y escalamiento **48 h** después del **vencimiento del plazo de revisión de cada compra**, calculados con el plazo persistido de cada una, nunca como horas absolutas desde la declaración. Se detienen al resolverse, no se duplican al repetir el trabajo, una reapertura de WhatsApp no reinicia los plazos, no tocan saldos ni boletas, el escalamiento respeta la jerarquía real y nadie recibe información financiera privada. Completar la prueba del escalamiento al vendedor a cargo. **La implementación ya coincidía** (V2-D-70) |
| **V2-P-19** | **Aprobado funcionalmente** el aviso en el teléfono del comprador, complementario a Realtime y a la bandeja; sin datos financieros en la pantalla bloqueada; sin volver a pedir permiso si se rechazó. **Antes de aplicar nada:** una propuesta técnica concreta sobre el motor push existente, sin infraestructura paralela. Hecha: [`PRE_PRODUCTION_PROPOSALS.md`](PRE_PRODUCTION_PROPOSALS.md) §5. **Sin migración hasta que la autorice** |
| **V2-P-17** (I-229) | **Obligatorio antes de producción.** Propuesta concreta de idempotencia de `create_payment` en servidor y base, con los ocho casos del encargo, sin confiar en Realtime, en el botón ni en comparar importes. Hecha: §2 del mismo documento. **Sin cambios financieros ni migraciones hasta que la autorice** |
| **V2-P-18** (I-232) | Sigue siendo **requisito antes de producción**. Distinguir compra sin pago declarado (reglas de siempre) y con pago declarado (procedimiento excepcional, auditable, sin motor de reembolsos y sin registrar devoluciones que no ocurrieron). Propuesta: §3. **Sin cambiar reglas comerciales sin su aprobación** |
| **V2-P-15** | Se mantienen las protecciones de §0.e. Propuesta mínima para resolver excepcionalmente las operaciones protegidas de un suspendido permanente, con autorización, privacidad, responsabilidad y trazabilidad, sin módulo administrativo. Propuesta: §4. **La decisión definitiva, antes de producción** |
| Verificaciones técnicas | Realtime (ocho casos), los dos fallos de `configuracion-cobro`, I-227 en modo desarrollo sin refactor amplio, y las cinco pruebas de I-231 |
| Restricciones | Sin P04, push, merge, despliegues, Supabase remoto ni migraciones distintas de la `0094` y la `0095`; sin tocar los archivos del dueño; sin cerrar problemas sin evidencia |

## 0.k Resuelto por el dueño el 2026-12-01, por la tarde («Rifas — P03: Corrección I-234 y decisiones pendientes»)

| Tema | Lo que el dueño resolvió |
|---|---|
| Preparación de P03 | **Aprueba** sus resultados, la aplicación de la `0094` y la `0095` y las verificaciones de integridad. P03 sigue `READY_FOR_REVIEW`; **P04 no autorizada** |
| **I-234** | **Autoriza la corrección**, con el motor existente: distinguir acontecimientos legítimos distintos de intentos repetidos del mismo; ninguna compra marcada como escalada sin estar representada en un aviso persistente; aviso y marca con consistencia transaccional; revisar el mismo defecto en los demás tipos y documentar cómo construir las claves. Migración primero en QA y, si pasa las pruebas sin cambios comerciales, financieros ni reparación histórica ambigua, en la base habitual con respaldo nuevo y restauración comprobada. **Hecho: D-284, `0096`** |
| Reparación histórica | No borrar marcas, no reenviar avisos históricos, no modificar registros indiscriminadamente; si hiciera falta una reparación con consecuencias, **presentarla antes**. Resultado: dos compras afectadas, presentadas como decisión (`PENDING_DECISIONS.md`, Parte 2, n.º 1) |
| V2-P-15, V2-P-17, V2-P-18, V2-P-19 | **No autoriza todavía implementarlas.** Pide cada decisión explicada en lenguaje sencillo, con un ejemplo con personas, alternativas, ventajas y riesgos, recomendación, la pregunta concreta y su alcance técnico. Hecho: `PENDING_DECISIONS.md`, Parte 2 |
| Entorno | Dejar `npm run dev:local` arriba con sus datos al terminar; sin operaciones innecesarias en la base habitual; sin push, merge, despliegue ni Supabase remoto |

## 0.l Aprobado y resuelto por el dueño el 2026-12-01, por la noche («RIFAS — P03 Final Closure»)

| Tema | Lo que el dueño resolvió |
|---|---|
| **Revisión manual de P03** | **Aprobada**: actualizaciones y avisos de los dos portales funcionan, y el Help Engine es fácil de usar. Aprueba también la corrección de I-234 (`0096`). Quedan explícitos: seguridad, push, dispositivos físicos y estabilización. **Producción no autorizada** |
| Decisión 1 — S6JQ7CF y SZX2U9T | **Dejarlas como están**, sin generar los avisos históricos y conservando la evidencia del incidente |
| Decisión 2 — ciclos de revisión | **Repetir la secuencia completa** (primer recordatorio, +24 h, +48 h desde el plazo persistido) en cada ciclo legítimo; reabrir WhatsApp o reintentar no abre ciclo; trabajos repetidos sin duplicados; los reenvíos abusivos no aplazan el escalamiento para siempre; no se borran escalamientos; nada se libera ni cambia saldos. **Hecho: D-285, `0097`** |
| Decisión 3 — V2-P-17 | **Aprobada** con sus doce escenarios y el aviso de 10 minutos «¿Es un nuevo abono?» (solo aviso, no la vida de la clave), integrado en la revisión y conservando el borrador. **Hecho: D-286, `0098`** |
| Decisión 4 — V2-P-18 | Resolución explícita con el pago avisado, **nunca** devolver al catálogo con dinero por devolver; los casos A–H. **Hecho: D-287, `0099`** |
| Decisión 5 — V2-P-15 | **Aprobada conceptualmente**, solo el Dueño, sin acceso general a la cartera; A, B y C. Pide una especificación enfocada y **no implementar** cambios de permisos financieros hasta aprobar su contrato. Sigue como gate de producción. **Hecho: [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md), sin implementar** |
| Decisión 6 — V2-P-19 | **Aprobada**, cambios aditivos en `push_subscriptions` y `push_outbox`, conservando las suscripciones; la propiedad se valida al entregar y una cuenta anterior nunca recibe en el mismo endpoint. **Hecho: D-288, `0100`** |
| Base de datos | Las migraciones nuevas, **solo en QA**: no aplicarlas a la base habitual; agrupar los resultados para **una sola** autorización local |
| Entorno | Sin Supabase remoto, push, merge ni despliegue; preservar sus archivos y datos de revisión; **no iniciar P04** |

## 0.m Aprobado y encargado por el dueño el 2026-12-02 («Rifas — P03: Última revisión local y simplificación de V2-P-15»)

| Tema | Lo que el dueño resolvió |
|---|---|
| **Bloques A–D del cierre** | **Aprobados** los resultados informados |
| Base habitual | **Autoriza** aplicar `0097`–`0100` con el procedimiento seguro (respaldo nuevo, restauración comprobada, ensayo sobre una copia, conservación de datos, trabajos, Realtime y campanas) y dejar `npm run dev:local` arriba. **Hecho el 2026-12-02** (V2-D-92) |
| Escalamiento desde el tercer ciclo | **Aprobado** tal como está en la `0097` (BR-Y111): se conservan los plazos de los ciclos anteriores, reabrir WhatsApp o reintentar no crea ciclos, sin avisos duplicados, sin borrar escalamientos y sin recordatorios tras resolver la compra |
| **V2-P-15** | **Simplificar drásticamente**: sin disputas, motor de devoluciones, gestor de comprobantes, verificación bancaria, expediente, módulos ni estados nuevos. Escenarios A y B con lo que ya existe (0092); el Administrador gestiona según sus permisos y escala; la resolución excepcional, solo del Dueño y solo sobre la compra concreta, con tres salidas —**Mantener pendiente**, **Cerrar sin venta** y **Confirmar compra**— y el dinero siempre a nombre de quien lo recibió. **No implementar** permisos financieros ni atribución hasta revisar el contrato. **Hecho: [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md) reescrita, sin implementar** (V2-D-94) |
| «Resolver sin venta» | La dirección visual, favorable; **ajustar** el diálogo: menos altura, sin explicaciones repetidas ni avisos cortados, solo los campos de la decisión elegida, acciones accesibles en teléfono, tableta y computador. **Hecho** (V2-D-93) |
| Entorno | Sin resets, semillas ni pruebas destructivas sobre la base habitual; sin Supabase remoto, push, merge ni despliegue; **no iniciar P04** |

## 0.n Resuelto por el dueño el 2026-12-02, por la tarde («Rifas — V2-P-15: Decisiones finales de reasignación de cartera»)

| Tema | Decisión |
|---|---|
| Concepto | **Seguir con el traspaso** de clientes y boletas. La `0101` **no** está autorizada todavía |
| Ganancia | **Proporcional al dinero que cobró cada vendedor, solo en boletas heredadas**. Las que nunca cambiaron de vendedor, sin cambios. Sin modificar cierres confirmados ni ajustes ficticios |
| Rebaja | **Se conserva el precio acordado**; su costo **no** pasa al nuevo vendedor |
| Tramos | Las heredadas **no cuentan como ventas nuevas** del que las recibe; recibir una cartera no recalcula otras boletas |
| Clientes | Reutilizar uno existente **solo** cuando corresponde inequívocamente a la misma cuenta de comprador. Sin cuenta: nombre y teléfono **cuando sea necesario y autorizado**; nunca correo, notas ni historial financiero ajeno; la ficha original se conserva; marca de heredado; sin duplicados ni fusiones incorrectas |
| Permisos | **Solo el Dueño** en la primera versión, como capacidad delegable después. El acceso financiero del Administrador no cambia. **Cuenta de vendedor de la organización** con los roles y portales de siempre; sin cuentas compartidas |
| Pagadas | Conservan su atribución comercial y financiera; actualizar **solo el contacto**, sin otro motor |
| Protegidas | Las reglas vigentes. **Primero el procedimiento excepcional mínimo** con el vendedor anterior, **después el traspaso**; nunca cobrar dos veces |
| Portal | Conservar boletas, precio, cuenta, pagos, saldo e historial; mostrar al nuevo vendedor y sus cuentas; avisar; Realtime; ninguna instrucción vieja como vigente; sin cuentas, explicar y permitir el contacto |
| Hecho | [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md) reescrita como contrato definitivo (V2-D-95 a V2-D-100). Pendientes, sus §9.1 a §9.4 |

## 0.o Resuelto por el dueño el 2026-12-02, por la noche («RIFAS — V2-P-15: Implementación definitiva de reasignación de cartera»)

| Tema | Decisión |
|---|---|
| Tarifa (§9.1) | **A**: cada vendedor gana en proporción a lo que cobró, **con su tarifa**. Se conservan equipos, rebaja, tope y redondeo; no se tocan cierres confirmados ni boletas que nunca cambiaron de vendedor |
| Cuándo (§9.2) | **A**: la ganancia se reconoce cuando la boleta queda **pagada**; el dinero recibido antes sigue a nombre de quien lo recibió |
| Pago a la organización (§9.3) | **Sin excepción financiera.** Ni confirmar sin abono para trasladar después lo que recibió otra persona, ni una ganancia artificial de $1, ni motores nuevos de contabilidad, devoluciones o transferencias. «Oficina principal» es una cuenta de vendedor común |
| Sorteo (§9.4) | **A**: las reglas de premios no cambian —sin confirmaciones retroactivas, fechas alteradas, resultados modificados ni premios fuera de las reglas—; se informa a quien resuelve con las capacidades de siempre |
| Experiencia | Desde la ficha del vendedor: recuentos, quién recibe, grupos permitidos, autorización explícita del nombre y el teléfono de los clientes sin cuenta con cuántos son, revisión de consecuencias, confirmar y resultado. Con las piezas de siempre; sin módulo administrativo nuevo ni información financiera privada innecesaria para el Dueño; en teléfono, tableta y computador |
| Restricciones | La `0101` **no** se aplica todavía a la base habitual; sin push, merge ni despliegue; sin tocar Supabase remoto; P04 sin iniciar. Es la última implementación funcional del cierre de P03 |
| Hecho | Implementada **solo en QA** (D-292, V2-D-101 a V2-D-108): [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md) §10 |

## 1. Decisiones técnicas mías (`V2-D`)

| Id | Decisión | Por qué | Alternativa descartada |
|---|---|---|---|
| V2-D-01 | La documentación de V2 vive en `docs/purchase-sales-v2/`; las fases se llaman P00–P04, sin etiqueta `fase-N` | Lo pide el encargo y no duplica: aquí van plan, propuestas y pendientes; reglas y decisiones aceptadas siguen en sus documentos (D-270) | Meterlo todo en `HANDOFF` y `PHASE_STATUS`, que ya pasan de 4.000 y 8.000 líneas |
| V2-D-02 | El editor reparte un monto global **por igual, con topes y residuo en el orden de las boletas**; `distributeAmount` (secuencial) no cambia | Es lo que enseña el prototipo y lo que pide «distribución exacta y determinista»; el formulario de abonos conserva D-052 | Cambiar `distributeAmount`: movería el comportamiento del abono tradicional |
| V2-D-03 | La ruta `/seller/carritos` se conserva; cambia el nombre visible | Avisos y push ya entregados llevan esa dirección | Renombrar la ruta con redirección: riesgo sin beneficio para el usuario |
| V2-D-04 | Método, fecha y nota quedan plegados, con transferencia y hoy por omisión, y solo si se recibe dinero | El modelo los exige (`create_payment`); el prototipo no los enseña | Quitarlos (no se puede) o inventar la forma de pago |
| V2-D-05 | Los avisos del comprador van en una tabla propia (`buyer_notifications`), con el mismo módulo de textos | Un comprador está fuera de toda organización (BR-Y01); relajar las FK de `notifications` debilita el aislamiento del personal | Abrir `notifications` a destinatarios sin membresía |
| V2-D-06 | Sin tiempo real en P01–P02: refresco al volver, al recuperar conexión y al vencer un plazo conocido. En P03 se evalúa una señal sin datos | No hay infraestructura hoy; las tablas no tienen políticas y `postgres_changes` las necesitaría | Suscribirse a cambios de tablas |
| V2-D-07 | «Comprar» lleva al último catálogo usado; con varios vendedores, a la lista de sus catálogos publicados; sin ninguno, explica que el enlace lo comparte su vendedor | No existe un catálogo general y no se inventa uno | Un catálogo de toda la organización: rompe BR-K (cada catálogo es de un vendedor) |
| V2-D-08 | V2 no añade bandera: vive bajo el doble interruptor del portal (BR-Y30) | Todo es local; otra bandera duplica caminos y pruebas | Bandera `purchase_v2` para alternar vistas |
| V2-D-09 | La memoria de ayudas vive en el navegador, por persona y **versión** | Es el patrón de `tour`, y no guarda nada sensible en la base | Tabla de descartes por usuario (se reconsidera en P03 si hace falta entre dispositivos) |
| V2-D-10 | La etapa visible es una función **nueva** (`buyer_request_stage`); `buyer_request_state` no se toca | «Carritos», sus filtros y 42 pruebas dependen de los cuatro estados de hoy | Añadir valores al estado existente |
| V2-D-11 | La numeración de fases es la del encargo (P00–P04), no la de Notion (00–06) | El encargo es la instrucción vigente y más reciente | — |
| V2-D-13 | La pila de QA usa **los mismos puertos** que la habitual y otro `project_id`: no corren a la vez | Ninguna de las pruebas y scripts que escriben los puertos cambia; lo que aísla son los contenedores y el volumen (D-271) | Puertos distintos: dos pilas a la vez, a cambio de parametrizar todas las pruebas. Se puede hacer después si hace falta revisar a mano mientras corre QA |
| V2-D-14 | Las boletas de un pago declarado se protegen poniendo su apartado **sin vencimiento** (`expires_at = 'infinity'`); la solicitud guarda el fin del plazo de revisión | «Vigente» se decide en una veintena de funciones con la misma condición; así ninguna se reescribe y nada las da por vencidas (D-272) | Cambiar la definición de «vigente» en todas, o un cron que renueve apartados |
| V2-D-15 | La etapa visible sale de columnas de la solicitud (`payment_declared_at`, `review_due_at`, `cancelled_at`); `buyer_payment_reports` guarda el historial de declaraciones | La etapa se calcula sin uniones y con la hora de la base | Derivarla de la tabla de declaraciones en cada lectura |
| V2-D-16 | Los límites contra el abuso son constantes técnicas: 10 compras en proceso, 3 en revisión y 20 vencidas en 24 horas por comprador y vendedor; 5 abonos declarados abiertos | El dueño pidió controles y reutilizar lo existente; no hay tope **comercial** de boletas (BR-Y07), que sigue siendo V2-P-12 | Un tope de boletas reservadas: es una regla comercial |
| V2-D-17 | En P01 el comprador ve cerradas —Vencida o Cancelada— las compras de los últimos 7 días | Necesita saber qué pasó y poder volver a intentarlo; el vendedor las verá 24 horas (decisión del dueño, P02) | No mostrarlas: una compra que desaparece sin explicación |
| V2-D-18 | Las cuentas para un abono posterior se enseñan con la misma regla de «Cómo pagar»: catálogo abierto | V2-P-11 sigue sin resolver; se elige lo que menos abre | Enseñarlas siempre que el vendedor esté activo |
| V2-D-12 | «Mi cuenta» sigue en la cabecera del comprador aunque el prototipo no la dibuje | Es funcionalidad existente (perfil, contraseña, autorización comercial) | Quitarla por fidelidad al prototipo |
| V2-D-19 | «Enviar comprobante por WhatsApp» es un enlace real que **además** declara: no espera la respuesta del servidor para abrir WhatsApp | En el teléfono, abrir una ventana después de una espera lo bloquea el navegador (R-21). La declaración es idempotente y la pantalla se actualiza al volver | Un botón que primero guarda y después abre |
| V2-D-20 | El plazo de revisión se escribe **en horas** en el diálogo de la reserva de la rifa, y se guarda con una orden aparte de la reserva | Es como lo dijo el dueño («24 horas»); el diálogo ya existe y lo usa quien tiene que usarlo | Un diálogo propio; guardar en minutos |
| V2-D-21 | Los textos de la compra no copian los del prototipo donde la guía manda otra cosa: nombre del vendedor, «Falta tu pago», «Escribirle a {nombre}», «todavía no ha confirmado tu pago» | D04 aprobó el glosario, no cada frase; §35.2.4 de `CLAUDE.md` | Copiar «tu vendedora» y «No se encontró el pago» |
| V2-D-22 | Composición de tablet y PC: dos columnas desde 768 px en pago, abono, compra y detalle de boleta; contenido centrado a 1152 px | Es lo que mide el prototipo de tablet y PC; el ancho máximo evita líneas de 1500 px a 1600 | Dos columnas solo desde 1024 (así estaba hasta la comparación) |
| V2-D-23 | Las etiquetas del vendedor para las seis etapas no entran en `constants.ts` hasta P02 | Son una propuesta (`ARCHITECTURE.md` §4.2): una constante sin pantalla se lee como aprobada | Dejarlas preparadas |
| V2-D-24 | El rendimiento de P01 se mide en modo desarrollo, antes y después, con las mismas pantallas y datos | Sirve para comparar; la medición con compilación de producción contra Supabase local queda para P04 | No medir hasta P04 |
| V2-D-25 | El respaldo de la base habitual es la **copia física de su volumen**, probada arrancándola en un contenedor aislado y sin red, más un volcado lógico; el antes y el después de una migración se comparan con una huella por tabla | Recupera todo de una vez y la prueba no toca la habitual ni necesita la pila de QA. Un recuento igual no demuestra que los datos sean los mismos | El volcado lógico solo, restaurado sobre un esquema reconstruido (el camino de D-263): depende de rehacer el esquema exacto |
| V2-D-26 | El vendedor lee la etapa con las etiquetas del comprador y una frase propia (`SELLER_SALES_COPY.hint`) | Una sola capa de presentación (D04); las etiquetas del prototipo no estaban aprobadas | Tres estados propios del vendedor en `constants.ts` |
| V2-D-27 | «No encuentro el pago» cumple el plazo de revisión y guarda marca y motivo en `buyer_requests` | `buyer_request_stage` y su espejo no cambian de firma | Una tabla de incidencias: de más para un motivo |
| V2-D-28 | El contador del menú suma pagos avisados y abonos avisados | Los dos piden una acción; nada más | Contar también las que esperan al comprador |
| V2-D-29 | El editor reemplaza al procesador de solicitudes; `ClientChooser` queda en su archivo | REFACTOR sin segunda capa; la acción y la transacción no cambian | Mantener los dos formularios |
| V2-D-30 | La clave de la operación sale de una huella de lo que se va a guardar (`operationFingerprint`) | Cualquier cambio es otra operación; un reintento idéntico no duplica (R-08) | Renovar la clave a mano en cada `setState` |
| V2-D-31 | Las lecturas que usan columnas nuevas son `plpgsql` | Un cuerpo SQL se valida al crearse y las columnas se añaden al final de la migración | Añadir las columnas al principio, alargando el bloqueo de la tabla |
| V2-D-32 | La protección de reintento de `create_payment` (R-04) no se hace en P02 | Toca el registro de abonos de toda la aplicación | Hacerla aquí, fuera del alcance del vendedor del catálogo |
| V2-D-33 | Los patrones de P02.1 viven en `features/payments/editor/`, `tickets/components/TicketCard.tsx` y `clients/components/CustomerContext.tsx`; `buyer-requests/payment-editor.ts` se mueve a `payments/editor/rules.ts` | La venta y el abono comparten la lógica y la cara; el dinero es de `payments` (ARCHITECTURE §3) | Nueve componentes con los nombres conceptuales; dejar la lógica en `buyer-requests` |
| V2-D-34 | El campo de dinero del editor guarda lo escrito y lo lee `parseAmountInput` | §8.5: negativos y decimales se dicen, no se convierten | `MoneyInput`, que se queda con los dígitos |
| V2-D-35 | Venta, éxito y compartir son tres vistas de `/seller/carritos/{id}` | Conserva la ruta, los avisos y el coordinador de D-269 | Rutas nuevas para el éxito y compartir |
| V2-D-36 | «Cliente nuevo» en el éxito se deduce de la compra sin cliente al cargar, el modo «nuevo» y un cliente devuelto que no es de los vinculados | La RPC no lo devuelve; su semántica lo garantiza; sin migración | Cambiar la firma de `seller_process_buyer_request` |
| V2-D-37 | `createPayment` devuelve los saldos leídos de la base tras guardar | La confirmación dice el saldo real | Calcularlo en el navegador |
| V2-D-38 | En la venta, forma de pago y fecha solo con dinero recibido (V2-D-04 sigue); en el abono, siempre | Con $0 no hay pago que describir | Enseñarlas siempre, como el prototipo |
| V2-D-39 | Los botones de opciones de la boleta miden 44 px también en el teléfono | CLAUDE.md §27, D-085 | Los 36 px del prototipo |
| V2-D-41 | La flecha de las tareas es la `BackButton` extendida (`mode="context"`, `onNavigate`) dentro de `TaskBackButton`; se retira `TaskBackLink` | Un solo botón de volver en la aplicación (§36.2) | Un componente nuevo |
| V2-D-42 | En modo contextual, si la pantalla anterior no es el destino, se va con `replace` | Con `push`, la flecha del destino devolvería a la tarea | `push` o el historial siempre |
| V2-D-43 | El rastreador apunta la dirección anterior completa y la olvida tras atrás/adelante del navegador | Elegir un cliente añade una entrada que solo cambia parámetros | Comparar solo la ruta |
| V2-D-44 | Las confirmaciones de venta y de abono no llevan volver arriba; el aviso de salir no cubre el mensaje de compartir ni el «atrás» del navegador | Su botón «Volver a…» es la salida; el mensaje no se guarda; Next no deja detener el «atrás» | Flecha también en el éxito; bloquear la navegación |
| V2-D-40 | Se retiran `PaymentForm`, `PaymentAllocationCards`, `PaymentClientBanner`, `listPayableTickets`, `distributeAmount` y `validateAllocations` | Sin uso tras P02.1 (CLAUDE.md §29); `create_payment` sigue validando el cuadre | Conservarlos sin uso |
| V2-D-45 | «Tu cuenta» sin sesión es una ruta nueva bajo el catálogo (`/catalogo/{slug}/carrito/cuenta`); con sesión, la selección guardada (`/comprador/carritos/{id}?cuenta=…`) pinta el mismo paso satisfecho | La selección sin sesión vive en el navegador y la de la cuenta en la base: cada ruta lee la suya, sin un segundo carrito | Una sola ruta con dos fuentes de datos; un popup de login |
| V2-D-46 | Los formularios de autenticación se reutilizan con dos ganchos (`onForgotPassword`, `onRegistered`) y un texto de botón; dentro del checkout los campos y el botón miden 44 px por CSS del contenedor | REUSE → EXTEND; el formulario no cambia de comportamiento | Formularios nuevos para el checkout |
| V2-D-47 | El cambio de precio se detecta en `submitCart` leyendo el carrito antes de la RPC (`expectedPrice`) | Sin migración; la RPC sigue siendo la autoridad. La ventana entre la lectura y la reserva es de milisegundos y una compra reservada conserva su precio | Cambiar `buyer_submit_cart` |
| V2-D-48 | Activación en otra pestaña: una lectura (`buyerCheckoutSessionReady`) al volver a la pestaña y con «Ya activé mi cuenta» | Sin polling; la cookie es del mismo navegador | Consultar cada pocos segundos; Realtime |
| V2-D-49 | Activación en otro dispositivo: la bienvenida sin vuelta guardada va a `/comprador/carritos?cuenta=activada`, que abre la única selección o deja elegir | Lo elegido ya está en la cuenta desde el registro | Pasar el catálogo por el enlace del correo |
| V2-D-50 | `TaskLayout` y el encabezado de la compra usan consultas de **contenedor** (784 y 980 px de contenido) | Las medidas del HTML se tomaron con un menú de 72 px; aquí el menú puede estar abierto o cerrado | Puntos de corte de la ventana |
| V2-D-51 | El menú de la boleta es un `Popover` de Radix (nuevo `components/ui/popover.tsx`, del paquete `radix-ui` que ya estaba) desde 768 px y la `Sheet` inferior en el teléfono; abre siempre debajo de los tres puntos | Foco, Escape y vuelta del foco sin escribirlos; no estira la boleta | Un panel dentro de la boleta (P02.1); un `DropdownMenu`, que no admite avisos ni descripciones largas |
| V2-D-52 | Devolver una boleta con un pago avisado **no se bloquea** en la pantalla: se avisa en la propia opción | La base lo permite al vendedor; el prototipo lo bloqueaba como simulación | Inventar una regla nueva desde el HTML |
| V2-D-53 | La confirmación y la cancelación se fechan con la última boleta resuelta; el vencimiento con `expires_at` | La RPC del vendedor no expone `cancelled_at` y no se añade una migración | Una migración para exponerlo |
| V2-D-54 | El subtítulo de «Realiza tu pago» sigue nombrando al vendedor («…cuentas de Laura») en vez de «tu vendedor» | Regla de D-272: se nombra al vendedor | El texto del HTML |
| V2-D-55 | El enlace «Olvidé mi contraseña» se queda junto a la etiqueta de la contraseña, como en el formulario de siempre | Se reutiliza el formulario sin rehacer su composición | Moverlo debajo, como el HTML |
| V2-D-56 | **Realtime Sync usa Supabase Realtime (Broadcast, canal privado) publicado por disparadores de la base**, con una señal sin datos. Ni Postgres Changes, ni broadcast desde el navegador, ni un servidor WebSocket propio | Ya estaba en la plataforma y sin usar; publicar desde la base cubre todas las rutas de escritura y llega solo si la transacción confirma; la señal sin datos no puede filtrar nada y hace irrelevantes los duplicados y el orden. Detalle y alternativas: `ARCHITECTURE.md` §13.2 |
| V2-D-57 | «Compra confirmada» añade a cada boleta su estado de pago, lo que falta y el saldo pendiente de la compra | El encargo lo pide como resultado del comprador (§6) y la pantalla aprobada decía solo «Confirmada». Es una extensión con piezas existentes (`PaymentStatusBadge`), no un rediseño; en una compra todavía abierta la boleta sigue diciendo «Confirmada» |
| V2-D-58 | **Plazos del seguimiento, pendientes de revisión del dueño:** segundo recordatorio 24 h después de vencer el plazo de revisión; escalamiento a las 48 h; un segundo recordatorio y un escalamiento por compra; el aviso agregado, como mucho una vez al día por vendedor y destinatario; la compra vencida se mira hasta 24 h atrás | No había un plazo aprobado (V2-P-13 aprobó la dirección). Cifras prudentes y reversibles: viven en `purchase_followup_policy()` y cambiar una es reemplazar esa función |
| V2-D-59 | El escalamiento **nombra al vendedor** y dice cuántas compras; lo recibe su vendedor a cargo o, si no tiene, el Dueño y los Administradores | El ejemplo del encargo dice «Un vendedor tiene 3…»; sin el nombre el aviso no deja hacer nada. El nombre de un vendedor no está entre lo que el encargo prohíbe abrir, y la ficha ya enseña «N operaciones por resolver» (D-274) |
| V2-D-60 | El navegador obtiene el token de su canal de `GET /api/realtime/token`; **no** se añade un cliente de Supabase con sesión en el navegador | La sesión la refresca el proxy; un segundo refresco en el navegador competiría con él y detectaría códigos en la URL. El token es el mismo que ya viaja en sus cookies |
| V2-D-61 | Realtime Sync vive detrás de `RIFAS_BUYER_PORTAL`, con `RIFAS_REALTIME_SYNC=off` como apagado propio. Tras tres rechazos de un canal, se deja de insistir | V2 es solo local (V2-D-08). Con el interruptor apagado o una base sin la `0094`, la aplicación se comporta como antes |
| V2-D-62 | El catálogo publicado tiene su canal de disponibilidad, también para quien no ingresó, solo con el carrito encendido | La señal no dice qué boleta cambió y el enlace ya es público. Lo elegido no se toca |
| V2-D-63 | Una compra vencida sin pago se **marca** con un trabajo cada minuto; vencer se sigue decidiendo en cada lectura | Hacía falta un hecho que avisara y publicara. La marca no cierra apartados ni libera nada |
| V2-D-64 | Los avisos del vendedor se redactaron de nuevo con los textos del encargo: «inició una compra», «Verifica el dinero recibido…», «reportó un nuevo abono», y el motivo real en la compra pendiente de revisar | «Te envió una solicitud» contradecía D-275; «más de un día» era falso con otro plazo; «devuélvelas» invitaba a devolver con un pago avisado (I-232) |
| V2-D-65 | Centro de ayuda mínimo: `/seller/ayuda` (menú de usuario) y `/comprador/ayuda` (desde «Mi cuenta» y desde cualquier panel de ayuda). El personal no tiene | Coherente con la navegación actual, sin módulo nuevo. Hoy no hay ayudas registradas para el personal |
| V2-D-66 | La ayuda de «rebajar el precio» no dice «descuento» | Glosario (D-099). El encargo dice «aplicar un descuento»; manda la guía de textos |
| V2-D-67 | Un aviso nuevo con la pantalla abierta se anuncia con un aviso discreto, salvo que la persona ya esté en la pantalla a la que lleva | «No intrusivo» y «un solo aviso por acontecimiento»: esa pantalla acaba de cambiar delante de ella |
| V2-D-68 | Las migraciones de P03 son la `0094` y la `0095`. La propuesta de `V2-P-17` (I-229), que hablaba de la `0094`, usaría el siguiente número libre | La numeración se comprueba al empezar cada fase |
| V2-D-69 | **El aviso en el teléfono del comprador no se construyó en P03.** Su bandeja interna sí | Exige alterar dos tablas vivas del motor de avisos (`push_subscriptions`, `push_outbox`) y tres de sus funciones probadas. Se propone como entrega propia (`V2-P-19`, I-233) |
| V2-D-70 | **V2-P-20 no necesitó cambios:** `process_purchase_followups` ya calcula desde `review_due_at` —el plazo persistido de cada compra— + 24 h y + 48 h; reabrir WhatsApp no toca `review_due_at` (`already_declared`); la condición `assigned + returned < line_count` detiene todo al resolverse; las marcas y los índices únicos evitan duplicados al repetir el trabajo; solo escribe marcas y avisos. Se añadió la prueba del vendedor a cargo (`NE-11`) | El encargo pide no cambiar lo que ya coincide. Matices que **sí** van al dueño: «No encuentro el pago» da el plazo por cumplido al marcar, así que las 24/48 h cuentan desde la marca; tras un reenvío del comprobante el primer recordatorio vuelve, pero el segundo y el escalamiento son uno por compra; y el aviso del mismo día (I-234 b). [`PRE_PRODUCTION_PROPOSALS.md`](PRE_PRODUCTION_PROPOSALS.md) §1 |
| V2-D-71 | **La `0094` y la `0095` se aplicaron a la base habitual tal cual**, con las consecuencias escritas antes (`build/purchase-sales-v2/habitual-0095/CONSECUENCIAS.md`): un aviso de compra vencida, un segundo recordatorio y un escalamiento esa tarde | Ninguna consecuencia rompe una condición del encargo: no hay avisos masivos ni duplicados, nada protegido se libera y ningún saldo cambia. Marcar a mano las compras antiguas para callarlas habría sido cambiar datos del dueño sin autorización |
| V2-D-72 | **Lo confirmado entre la lectura de la pantalla y la unión al canal llega por *replay*** (RT25): el servidor pasa la hora en que empezó a leer (`syncReadAt()`, en el layout, antes de cualquier lectura) y el canal pide al unirse las señales publicadas desde entonces (Broadcast replay de Supabase Realtime, canales privados y `realtime.send`). Si no hubo ninguna, no se relee nada | Reproducido: la pantalla se quedaba en «Por confirmar». **Primero se probó releer la pantalla en cada primera unión y se descartó**: la E2E completa dio 10 fallos de `busqueda-en-camino` y `busqueda-navegacion`, que vigilan justamente las consultas redundantes (I-199, I-200), y el encargo pide su ausencia. El replay solo relee cuando hubo algo. La hora es la del servidor, no la del teléfono |
| V2-D-73 | **Sin conexión, Realtime Sync no pide la pantalla**: lo pendiente se guarda y se pide al volver la conexión | Next convierte un `router.refresh()` fallido en una recarga completa, que sin conexión deja la página en blanco (RT12 lo reprodujo 4 de 4 con la primera versión de V2-D-72; con el código de P03 podía pasar con la revalidación de cada 30 s con el canal caído o al volver a la pestaña sin conexión) |
| V2-D-75 | **La clave de deduplicación identifica el acontecimiento** (regla en `ARCHITECTURE.md` §13.3.1). La compra va en las claves de «vencida», «cancelada por la salida del vendedor» y «no encuentra tu pago»; el primer recordatorio es uno por compra y **ciclo** de revisión | Causa común de I-234. La auditoría de todos los tipos encontró el mismo defecto en el primer recordatorio: tras «No encuentro el pago» y un reenvío, el plazo nuevo marcaba la compra sin aviso |
| V2-D-76 | **Los trabajos ponen una marca solo con el aviso de ese acontecimiento guardado**, cada compra (o vendedor) en su propia subtransacción | Consistencia transaccional pedida por el dueño: si el aviso falla, la marca no se pone y la siguiente ejecución lo recupera. Los disparadores siguen sin revertir la operación de negocio que los origina |
| V2-D-77 | **El escalamiento del mismo día actualiza su aviso** —recuento nuevo, otra vez sin leer— en vez de descartarse; al teléfono solo si ya se había leído | Conserva la política de un aviso al día por vendedor y destinatario sin dejar compras escaladas fuera del recuento |
| V2-D-78 | **No se reparó lo histórico.** Las dos compras marcadas sin aviso (S6JQ7CF, SZX2U9T) quedan como estaban y se presentan como decisión | Reparar sería generar avisos antiguos, que el dueño pidió presentar antes |
| V2-D-74 | Los dos fallos de `configuracion-cobro` se corrigieron **en las pruebas**: `getByText` exacto para la insignia, y la geometría medida sin animaciones | Causa reproducida: la subcadena coincidía con el aviso, y la medida caía dentro de los 200 ms de la animación del menú (608 y 591 px, las cifras del fallo). Ningún trabajo programado ni señal de Realtime intervino |

| V2-D-79 | **Un ciclo de revisión es un reenvío del comprobante después de «No encuentro el pago»** (`buyer_requests.review_cycle`, 0097). Reenviar abre el ciclo con su secuencia entera; reabrir WhatsApp o reintentar sigue en `already_declared`. Las compras de antes empiezan en 1 + los reenvíos que dejó la bitácora | Es el único hecho que reinicia el plazo (0093). Contar lo que ya existe en vez de inventar ciclos |
| V2-D-80 | **Desde el tercer ciclo, el escalamiento sale en la siguiente pasada** (`purchase_review_cycle_policy`) | No había tope de reenvíos que reutilizar; cada reenvío exige antes «No encuentro el pago», así que tres ciclos son tres desacuerdos sobre el mismo dinero: justo lo que el vendedor a cargo o el personal deben saber. Un tope de reenvíos dejaría al comprador sin forma de corregir su comprobante |
| V2-D-81 | **`register_payment` envuelve a `create_payment` y devuelve lo mismo (el id del pago)**; `create_payment` deja de ser ejecutable por `authenticated` | Una sola puerta para el abono manual. Mantener el retorno evita reescribir 92 llamadas de pruebas y la semilla: se convirtieron con un script (`p_confirm_new: true`, un id nuevo por llamada) |
| V2-D-82 | **El aviso de 10 minutos lo exige la base** (`RFDUP`), con un candado por cliente: mismo vendedor, cliente y valor, alguna boleta en común, sin anular, en los últimos 10 minutos. La pantalla lo convierte en la pregunta | Un aviso solo en la pantalla se saltaría desde otro teléfono o con dos envíos a la vez |
| V2-D-83 | **La clave del abono se guarda en el navegador sin datos**: el id y una huella FNV de 32 bits, 24 h; se borra al guardar | Sobrevive a cerrar y volver a abrir la pantalla sin dejar importes ni boletas escritos. La de la base no caduca |
| V2-D-84 | **La garantía de V2-P-18 es un disparador en `buyer_request_lines`**, no una comprobación en una RPC: cualquier camino que devuelva una boleta con el pago avisado necesita una resolución sin usar. La RPC nueva registra la resolución y **reutiliza** `seller_process_buyer_request` para devolver | Ningún camino viejo ni futuro la salta; la devolución, su operación idempotente, su aviso y sus señales son los de siempre |
| V2-D-85 | **Una compra que solo espera devoluciones de dinero no recibe recordatorios de revisar, pero sí escala** | La revisión ya se hizo; el dinero por devolver sigue siendo algo que el vendedor a cargo o el personal deben ver |
| V2-D-86 | Llaves foráneas: las resoluciones a sus líneas, **`restrict`** (las limpiezas de pruebas las borran antes, 7 rutinas); la operación de abono a su pago **y a su vendedor** y la entrega de push a su aviso, **en cascada** | La resolución es evidencia financiera; las otras dos son transporte sin sentido sin su fila, y la aplicación nunca borra pagos, perfiles ni avisos. La del vendedor se pasó a cascada al ver en la E2E completa que una limpieza que borra pagos sin disparadores dejaba la operación y bloqueaba borrar al usuario de prueba |
| V2-D-87 | **Con el pago avisado, el menú de la boleta cambia «Devolver al catálogo» por «Resolver sin venta»**, que se guarda aparte y por boleta, con solo las opciones que caben en ese estado | Encargo: formularios cortos y solo las acciones autorizadas. Devolver dentro de «Confirmar venta» ya no es posible para esas boletas |
| V2-D-88 | **Una fila de push por navegador, con las DOS identidades solo si son la misma persona**; `owner_epoch` sube con cada cambio de persona; el despachador comprueba la propiedad al tomar y otra vez justo antes de mandar | El vendedor que también compra recibe los dos tipos en su teléfono; un cambio de cuenta nunca hereda lo pendiente. Lo que queda: los milisegundos entre la comprobación y el envío |
| V2-D-89 | Al **cerrar sesión** y al **entrar** a un portal, el navegador libera o comprueba su suscripción; si falla, la base sigue protegiendo | El encargo pide no depender del borrado al salir |
| V2-D-90 | Al teléfono del comprador van **solo** los seis acontecimientos del encargo; «devueltas al catálogo» y «devolución pendiente», solo a la campana | Lo pedido, y ninguno lleva valores |
| V2-D-91 | **V2-P-15 queda en especificación** ([`V2-P-15_SPEC.md`](V2-P-15_SPEC.md)), sin migración ni permisos nuevos | Lo exige el encargo hasta aprobar el contrato |
| V2-D-92 | **La base habitual se migró a la `0100` con el procedimiento de la `0096`**, ensayando sobre una copia restaurada **del respaldo de ese mismo día**, no sobre la de ayer. La foto de comparación quita las columnas nuevas (`review_cycle`, `buyer_account_id`, `owner_epoch`, `buyer_notification_id`), y los reversos se ensayan **sin retornos de carro** (`tr -d '\r'`) | La copia tiene que llevar los datos que la migración va a encontrar. En un clon de Windows los archivos de `supabase/recovery/` llegan con CRLF y el texto de las funciones guardaría ese \r: el comportamiento es el mismo, pero la comparación de esquemas dejaría de ser exacta |
| V2-D-93 | **«Resolver sin venta», compacto**: cada decisión pide solo sus campos y **una** confirmación —la que la base exige para ese caso—; la consecuencia y el error, fuera de la zona que se desplaza, junto a los botones; «Ayuda» en la línea de la boleta. Con la devolución pendiente el diálogo se llama como la opción que lo abre y pide **solo** cómo se devolvió: ese texto es también la nota de la resolución | Lo pidió el dueño. Las dos confirmaciones de «No encontré el pago» decían lo mismo; «Qué pasó» y «Cómo devolviste el dinero» pedían dos veces lo mismo. La base no cambia: las marcas que exige se derivan de la única casilla |
| V2-D-94 | **V2-P-15, contrato simplificado** ([`V2-P-15_SPEC.md`](V2-P-15_SPEC.md)): una capacidad nueva solo del Dueño, tres RPC por compra que reutilizan la venta y la resolución de siempre con el suspendido como vendedor y el Dueño como actor, y una línea de bitácora. Una migración pequeña cuando se apruebe; **nada implementado** | Lo encargado: reutilizar, no construir una plataforma financiera. La atribución al vendedor que recibió el dinero sale sola de usar la venta de siempre |
| V2-D-95 | **El reparto proporcional vive en el motor de ganancias de siempre** (`recalc_seller_commission`): las heredadas salen del recuento propio; cada vendedor suma su tarifa × lo que cobró ÷ el precio de venta; pesos enteros por mayor residuo; un tipo de movimiento nuevo en el historial de ganancias; y un cambio en una heredada recalcula a todos los que la cobraron | El motor ya calcula la ganancia como estado de hoy (BR-G05), y la parte de cada uno también lo es, porque sale de los abonos vigentes. Así, una boleta no heredada se calcula literalmente igual |
| V2-D-96 | **Una heredada no cuenta en el tramo de nadie**: ni del que la recibe ni del que la vendió | Lo pidió el dueño para el que recibe. En el que vendió, contarla subiría la tarifa de todas sus boletas por un cobro ajeno, que es lo mismo que se quería evitar |
| V2-D-97 | **La rebaja se resta entera de quien vendió la boleta**, el día que queda pagada, y **el precio de una heredada no se edita** | Lo pidió el dueño: conservar el precio sin trasladar el costo. Congelar el precio hace que «quien dio la rebaja» sea siempre quien vendió |
| V2-D-98 | **El contacto de las pagadas es una columna de la boleta** (vacía = su vendedor), que leen el portal, la ficha del cliente heredado en solo lectura y el registro del paz y salvo | Lo mínimo que cambia la atención sin tocar la venta, la ganancia ni el cierre. Una columna en la compra del comprador no serviría para los clientes sin cuenta |
| V2-D-99 | **Una sola capacidad para los dos pasos**, y el abono avisado sin registrar entra en el paso 1 con sus mismas tres salidas | Los dos pasos son la salida de un vendedor. El abono avisado es dinero sin verificar, igual que un pago avisado, y la desactivación ya lo cuenta como tal |
| V2-D-100 | **Los clientes manuales pasan con una autorización por traspaso**, que dice cuántos son; **la reutilización solo se hace por cuenta de comprador**; la cuenta de la organización es **de una persona** | El personal no ve nombres (D-198), así que no puede elegir cliente por cliente. Un nombre o un teléfono iguales no prueban que sea la misma persona. Y el dueño no quiere cuentas compartidas |
| V2-D-101 | **El paso 1 reutiliza la venta, «Resolver sin venta» y el abono de siempre, con el Dueño actuando como el vendedor** (`acting_seller()`): `seller_handover_resolve` fija `rifas.acting_seller` solo dentro de su transacción, y vale únicamente con la capacidad `sellers.handover` y un vendedor sin acceso. El dinero queda a nombre del vendedor (`payments.seller_id`) y el Dueño, como autor (`created_by`) | Una sola lógica de venta y de abono; ningún camino nuevo que se pueda desviar. Fuera de esa transacción la variable no existe | Copias de las tres funciones para el Dueño |
| V2-D-102 | **`alloc_ticket_client_fk` se sustituye por dos disparadores** que exigen lo mismo, con una sola excepción: el cambio de cliente que registró un traspaso (`clients.handover_id` y su línea en `seller_handover_items`) | Sin ella, una abonada no pasa a la cartera de quien recibe sin reescribir sus abonos, y reescribirlos es lo que el contrato prohíbe | Reescribir los abonos al cliente nuevo; dejar las abonadas con quien sale |
| V2-D-103 | **BR-A04 se corrige en `create_payment`** (y llega a `register_payment`, que lo llama): exige membresía y perfil activos con `acting_seller_role()`, también con una sesión abierta antes de la suspensión | Encontrado al construir el paso 1: la función solo comprobaba que el cliente fuera del vendedor; la base no exigía que siguiera activo. Las demás funciones de escritura del vendedor no se midieron (I-239) | Dejarlo para otra entrega: el traspaso supone que quien salió ya no cobra |
| V2-D-104 | **Quien recibe ve la suma abonada antes como una nota**, en «Abonos de esta boleta» y bajo «Ya cobraste» del panel; la cifra de «Ya cobraste» **no cambia** de definición | Sin la nota, el abonado de la boleta no coincidía con la lista de abonos y el panel contaba como suyo dinero de otro. La nota da la suma, nunca los abonos uno por uno (BR-TP12) | Cambiar la cifra del panel, que también leen los reportes |
| V2-D-105 | **La vista previa cuenta, por grupo, las boletas de clientes sin cuenta** (`manual_by_group`), y el resumen y la revisión restan las que se quedan sin autorización | Sin ese dato, la pantalla decía que pasaban boletas que la base deja con quien sale. Solo recuentos (D-198) | Calcularlo en el navegador con los recuentos totales |
| V2-D-106 | **El aviso del sorteo es una línea en el paso 1** con la fecha del próximo sorteo de las compras protegidas; el escalamiento de siempre (`process_purchase_followups`) sigue avisando de las que nadie resuelve | El dueño pidió informar con las capacidades existentes, sin confirmaciones retroactivas ni cambio de la regla de premios | Un aviso nuevo por sorteo cercano |
| V2-D-107 | **Sin autorización, todas las boletas de un cliente sin cuenta se quedan con quien sale**, también las pagadas, que solo cambiarían de contacto | La autorización es de los datos del cliente; sin ella, quien recibe no puede atenderlo ni entregarle el paz y salvo | Pasar solo las pagadas, sin nombre ni teléfono |
| V2-D-108 | **Las reglas del traspaso usan el prefijo `BR-TP`** | Las 26 letras ya tienen dueño y `BR-T` es «Reportes» | `BR-T` (chocaba con BR-T01..BR-T07 de Reportes) |

## 2. Decisiones pendientes del dueño (`V2-P`)

**Ninguna bloquea P01**: las cinco que lo hacían se resolvieron el 2026-11-29 (§0.b). Las que siguen abiertas se resuelven al abrir su fase.

| Id | Pregunta | Por qué no la decido yo | Propuesta (no aprobada) | Bloquea |
|---|---|---|---|---|
| ~~V2-P-01~~ | **Resuelta por el dueño el 2026-11-29**: §0.b | — | — | — |
| ~~V2-P-02~~ | **Resuelta por el dueño el 2026-11-29**: §0.b | — | — | — |
| ~~V2-P-03~~ | **Resuelta por el dueño el 2026-11-29**: §0.b | — | — | — |
| V2-P-04 | «No encuentro el pago»: ¿mantiene la reserva?, ¿cuánto?, ¿qué pasa si nadie responde? | Regla comercial nueva | Mantiene el plazo de revisión vigente; el comprador puede volver a declarar (vuelve a «Por confirmar»); vencido el plazo sin respuesta, el vendedor decide devolver. Sin liberación automática con dinero en disputa | **Resuelta por el dueño el 2026-11-29** (§0.d) |
| ~~V2-P-05~~ | **Resuelta por el dueño el 2026-11-29**: §0.b | — | — | — |
| V2-P-06 | ¿Dónde va «Ventas pendientes» en el teléfono del vendedor? | La barra inferior tiene cuatro sitios (Panel, Boletas, Clientes, Pagos) y el prototipo dibuja otra navegación | Conservar `AppShell`. «Ventas pendientes» sube a la barra inferior **con contador**, en el lugar de «Pagos», que pasa al menú; alternativa: dejarla en el menú con contador y una tarjeta en el Panel | **Resuelta por el dueño el 2026-11-29** (§0.d) |
| V2-P-07 | El prototipo tiene «Mis ventas». ¿Se crea? | Sería una cuarta fuente junto a Mis boletas, Mis clientes y Mis pagos | **No crearla.** Lo confirmado sale de la lista y se consulta donde ya está; desde la confirmación, enlaces directos al cliente y a sus boletas | **Resuelta por el dueño el 2026-11-29** (§0.d) |
| ~~V2-P-08~~ | **Resuelta por el dueño el 2026-11-29**: §0.b | — | — | — |
| V2-P-09 | ¿El comprador recibe push, o solo bandeja dentro del portal? | Alcance y privacidad en pantalla bloqueada; en iPhone exige instalar la aplicación | Bandeja interna siempre; push opcional, pedido en contexto, con texto genérico (BR-V05) | **Resuelta por el dueño el 2026-11-29** (§0.d) |
| V2-P-10 | `designs/` no está en Git | Son tus archivos | Versionarlos (son la referencia visual de V2); mientras tanto no se tocan | **Resuelta por el dueño el 2026-11-29** (§0.d) |
| V2-P-11 | ¿Se enseñan las cuentas para un abono posterior con el catálogo cerrado? | Hoy «Cómo pagar» se apaga con el catálogo cerrado | Sí, mientras el vendedor esté activo y la rifa activa: la boleta ya es suya y debe poder pagarla | **Resuelta por el dueño el 2026-11-29** (§0.d) |
| V2-P-13 | Escalamiento de una compra en «Requiere atención»: si el vendedor no la resuelve, ¿quién y cuándo? | El dueño pidió documentarlo como pendiente y no liberar nada solo | Recordatorio único al vencer el plazo (hecho); un segundo aviso y la visibilidad para el vendedor a cargo —sin datos del cliente— quedan por decidir | **Resuelta por el dueño el 2026-11-29** (§0.d) |
| V2-P-12 | ¿Tope de compras en proceso por comprador? | Regla comercial; hoy no hay ninguno (R-01) | Tope configurable por rifa de boletas reservadas a la vez por comprador y vendedor | **Resuelta por el dueño el 2026-11-29** (§0.d) |
| V2-P-14 | Desactivación segura de vendedores | Al desactivarlo se cierran **todas** sus reservas, también la de un pago declarado (BR-I26); la compra queda sin nadie que pueda confirmarla y la boleta, libre. Puede haber dinero real | **Dirección aprobada por el dueño el 2026-11-29** (§0.c; BR-Y59 a BR-Y62). La implementación mínima está propuesta en [`SAFE_DEACTIVATION.md`](SAFE_DEACTIVATION.md): una función que cuenta, una guarda, el cierre de reservas que distingue y una suspensión con motivo | **Resuelta por el dueño el 2026-11-29** (§0.d) |
| V2-P-15 | Procedimiento excepcional para resolver las compras de un vendedor que **debe seguir suspendido**. **Propuesta consolidada el 2026-12-01: [`PRE_PRODUCTION_PROPOSALS.md`](PRE_PRODUCTION_PROPOSALS.md) §4, pendiente de decisión** | **Resuelta de forma provisional (§0.e, D-276):** se mantiene la protección; sin liberación ni reactivación automáticas, sin permisos financieros nuevos y sin que confirme quien no está autorizado. **Sigue pendiente** el procedimiento para una suspensión permanente | Opciones en [`SAFE_DEACTIVATION.md`](SAFE_DEACTIVATION.md) §4. Sin recomendación nueva: es una decisión de negocio | P03 (escalamiento por recuentos); **antes de producción** (procedimiento excepcional) |
| ~~V2-P-16~~ | **Resuelta por el dueño el 2026-11-30**: §0.g. La flecha de BR-X09, implementada en D-278 | — | — | — |
| V2-P-17 | **I-229: reintento seguro del registro de abonos.** **Obligatorio antes de producción (§0.j). Propuesta consolidada el 2026-12-01, con los ocho casos del encargo: [`PRE_PRODUCTION_PROPOSALS.md`](PRE_PRODUCTION_PROPOSALS.md) §2, pendiente de autorización.** (Abajo, la versión del 2026-11-30, que hablaba de la `0094`: ese número ya es de P03) | Necesita una migración y una RPC nueva: el encargo pide proponer antes de aplicar | **Propuesta (no aplicada, pendiente de autorización: `V2-P-17`).** Reutiliza el patrón de las solicitudes del catálogo (`buyer_request_operations`, `0085`: identificador de la operación + huella + «ya registrada») y el del cierre de cuentas (`request_id` único, `0080`), **sin tocar `create_payment`**: (1) migración `0094` con la tabla `payment_requests` —`request_id` como clave, organización, vendedor, cliente, `payment_id` y huella de lo pedido—, RLS activado y sin acceso directo; (2) RPC nueva `create_payment_once(p_request_id, …los mismos parámetros…)` que inserta la fila de la petición con `on conflict do nothing` —una segunda llamada con el mismo identificador **espera** a que la primera termine—, y solo si la insertó llama a `create_payment` tal cual, en la misma transacción: si falla, no queda nada y el mismo identificador sirve para reintentar; si ya existía con la misma huella devuelve el pago original como «ya registrado»; con otra huella, lo rechaza; (3) en la pantalla, un identificador estable por abono (se conserva en los reintentos y se renueva con «Registrar otro abono»), «Reintentar» seguro tras una respuesta perdida y la confirmación de siempre con el saldo leído de la base. Reglas financieras, `create_payment` y `seller_process_buyer_request` no cambian; la aplicación anterior sigue funcionando; revertir es quitar la función y la tabla, sin tocar ningún pago. Pruebas: mismo identificador dos veces, dos sesiones a la vez, datos distintos, fallo y reintento, otro vendedor, y la respuesta cortada en el navegador. **Sigue siendo requisito antes de producción** | Producción (no bloquea la revisión de P02.1 ni P03) |
| V2-P-18 | **Devolver al catálogo una boleta con el pago declarado** (I-232). **Propuesta consolidada el 2026-12-01: [`PRE_PRODUCTION_PROPOSALS.md`](PRE_PRODUCTION_PROPOSALS.md) §3, pendiente de aprobación.** ¿Se exige marcar antes «No encuentro el pago», confirmar que no llegó el dinero y escribir un motivo? | Hoy el servidor lo permite sin ninguna de las tres cosas y el comprador lee «no tienes que pagar»; cambiarlo en la base es una regla nueva | **Recomendación (sin aplicar):** ver §2.b. En la pantalla, sin migración: devolver solo después de «No encuentro el pago», con una casilla «Revisé mi cuenta y no recibí el dinero» y un texto honesto para el comprador. En la base, con una migración autorizada: rechazar la devolución de una compra con pago declarado sin marca ni motivo, guardar el motivo y avisar al comprador | **Antes de producción** (no bloquea la revisión de P02.1)
| V2-P-19 | **Aviso en el teléfono para el comprador.** **Aprobado funcionalmente el 2026-12-01 (§0.j); la propuesta técnica, en [`PRE_PRODUCTION_PROPOSALS.md`](PRE_PRODUCTION_PROPOSALS.md) §5, espera su autorización** | V2-P-09 lo aprobó como opcional; P03 entregó la bandeja interna y dejó esto fuera (V2-D-69) | Una migración que añada la cuenta de comprador a `push_subscriptions` y el aviso del comprador a `push_outbox`, sus tres funciones, la petición del permiso en contexto y las pruebas, incluido un dispositivo físico | P04 o antes de producción (no bloquea la revisión de P03) |
| ~~V2-P-20~~ | **Resuelta por el dueño el 2026-12-01** (§0.j): 24 h y 48 h desde el vencimiento del plazo de revisión de cada compra. La implementación ya coincidía (V2-D-70). Matices para decidir: [`PRE_PRODUCTION_PROPOSALS.md`](PRE_PRODUCTION_PROPOSALS.md) §1 | — | — | — |

## 2.b Análisis: devolver al catálogo una boleta con el pago declarado (2026-11-30, `V2-P-18`)

Pedido por el dueño al preparar la revisión de V2.2. **Solo análisis: no cambia ninguna regla ni hay migración.**
Fuentes: `seller_process_buyer_request` (`0085` §11, sin cambios en `0091`–`0093`), `buyer_request_stage` y
`buyer_request_lines_resolve_report` (`0091`), `purchase-status.ts` y las pantallas del vendedor.

| Pregunta | Lo que hace hoy Rifas |
|---|---|
| ¿En qué estados deja el servidor devolver una boleta? | En **cualquiera** mientras la línea esté pendiente: Pendiente de pago, Por confirmar, Requiere atención (plazo vencido o pago no encontrado) y con la reserva vencida. Solo exige que la compra sea del vendedor, que la línea siga pendiente y que una boleta devuelta no lleve importe. **No mira `payment_declared_at` ni `attention_flagged_at`** |
| ¿Qué pasa con una boleta protegida por una declaración de pago? | Su apartado (`expires_at = 'infinity'`) se cierra con `end_reason = 'returned'` y la línea pasa a `returned`. La protección de `0092` impide la liberación **automática** (vencimiento, desactivación), no la decisión del vendedor |
| ¿Puede el vendedor liberarla sin verificar el dinero? | **Sí.** No hace falta marcar antes «No encuentro el pago» ni confirmar nada sobre el dinero |
| ¿Qué advertencias y confirmaciones hay? | Dos pasos deliberados: elegir «Devolver al catálogo» (en la boleta o «Devolver todas» en «Opciones de la compra») y confirmar en «Revisa la venta» con «Devolver boletas». Avisos: el de la etapa —«Compruébalo en tu cuenta antes de confirmar: el aviso no es un pago»—, el de la opción desde V2.2 —«Tu cliente avisó de un pago: devuélvela solo si comprobaste que no recibiste su dinero»— y, en la revisión, «No se asignan boletas ni se registra dinero». **No se pide motivo ni una confirmación explícita sobre el dinero** |
| ¿Qué pasa con la compra del comprador? | Si se devuelven todas, la etapa pasa a **Cancelada** y lee «{vendedor} no te asignó las boletas de esta compra, así que **no tienes que pagar por ellas**» —falso si ya pagó—. Su aviso de pago se cierra como `attended`. **No recibe ninguna notificación.** Se le ofrece «Volver a intentarlo», que puede llevarlo a reservar y pagar otra vez. Si se devuelve solo una parte, la compra queda Confirmada y esa boleta dice «No asignada» |
| ¿Y si después aparece el dinero? | **No hay cómo reabrir la compra.** Si la boleta sigue libre, el vendedor puede venderla a mano al mismo cliente y registrar el abono (venta manual de siempre), pero la compra del comprador sigue «Cancelada». Si otro comprador ya la tomó, Rifas no ofrece ninguna salida: hay que devolver el dinero o acordar otra boleta por fuera |
| ¿Qué trazabilidad queda? | `audit_logs` `buyer_request.process` (quién, cuándo, la operación, cuántas devueltas y qué líneas), `buyer_request_operations` (huella, líneas), `buyer_request_lines.resolved_by/resolved_at`, `ticket_holds.end_reason = 'returned'` y `buyer_requests.payment_declared_at`, que se conserva. **Falta el motivo**, y nada distingue una devolución con el pago declarado de una normal |
| ¿Puede otro comprador adquirirla mientras hay un pago real por resolver? | **Sí, de inmediato:** al cerrarse el apartado vuelve al catálogo público y se puede agregar y reservar en segundos |

**El ejemplo del dueño.** Marta transfiere $120.000 y declara su pago; Julián devuelve la boleta por error (elige
«Devolver al catálogo» y confirma «Devolver boletas» en la revisión); la boleta vuelve al catálogo y otro comprador la
reserva; Julián encuentra después el dinero. Hoy Rifas **no lo impide**: solo lo frenan los dos pasos y los avisos;
Marta lee que no tiene que pagar, nadie le avisa y la compra no se puede reabrir. La única salida es por fuera de la
aplicación.

**Recomendación (para decidir: `V2-P-18`).** Prevenir el error sin cerrar las salidas legítimas —el comprador pidió
cancelar, declaró por error o nunca transfirió—:

| # | Medida | Capa | Migración |
|---|---|---|---|
| 1 | Con el pago declarado, «Devolver al catálogo» y «Devolver todas» se ofrecen **después** de «No encuentro el pago» (que ya avisa al comprador y le deja reenviar el comprobante); antes, la opción explica por qué no | Pantalla | No |
| 2 | En «Revisa la venta», devolver con el pago declarado exige una casilla: «Revisé mi cuenta y no recibí el dinero de {cliente}» | Pantalla | No |
| 3 | El comprador lee la verdad: «{vendedor} devolvió estas boletas al catálogo. Si ya le transferiste, escríbele para resolverlo», sin «no tienes que pagar» ni invitar a pagar otra vez | Textos | No |
| 4 | La base rechaza devolver una línea de una compra con el pago declarado si no está marcada como «pago no encontrado» **o** si no trae un motivo; el motivo se guarda en la operación y en la auditoría | Base | Sí |
| 5 | Una salida excepcional para el dueño o el vendedor —«El cliente pidió cancelar»— con motivo obligatorio, auditada | Base | Sí |
| 6 | Avisar al comprador cuando sus boletas vuelven al catálogo (campana del comprador, o el aviso de P03) | Base/P03 | Sí |

Las medidas 1 a 3 se pueden aplicar en la pantalla sin tocar reglas financieras; la 4 a la 6 necesitan una migración
y la autorización del dueño. **Nada de esto se implementó.**


## 3. Discrepancias entre fuentes

| Tema | Fuente A | Fuente B | Cómo se trata |
|---|---|---|---|
| Fases | Encargo: P00–P04 | Notion §12: 00–06 | Manda el encargo (V2-D-11) |
| Venta sin abono | Prototipo: bloqueada | BR-Y22 y encargo: permitida | Permitida |
| Textos | Encargo §4: conservar los textos de los HTML | `UX_COPY_GUIDELINES` y Anexo A | V2-P-05; mientras tanto, §35.2.4: prevención de errores, comprensión, claridad |
| Paleta | Notion §11: paleta provisional (`#15803D`…); verde `#176b45` del prototipo | Tokens de `globals.css`; los HTML ya usan los valores del sistema | Mandan los tokens existentes (encargo §5) |
| Precio de ejemplo | $100.000 | `raffles.ticket_price`; por omisión $120.000 (D-098) | El de la rifa |
| Abrir WhatsApp | Prototipo: cambia el estado | Encargo: no es un pago | Se registra una **declaración** con su propia acción; el dinero no cambia |
| «Mis ventas» y navegación del vendedor | Prototipo | `AppShell` real | V2-P-06 y V2-P-07 |
| `0090` | El nombre del archivo (`0090_client_portal_access`) sugiere una tabla de accesos | No crea ninguna: solo la lectura `seller_client_portal_status` | Manda el código |

## 4. Registro de riesgos

| Id | Riesgo | Origen | Impacto | Tratamiento |
|---|---|---|---|---|
| R-01 | Una cuenta confirmada puede reservar todo un catálogo cada 15 minutos; no hay tope | Existente | Bloqueo del inventario de un vendedor | V2-P-12; I-224. **P01:** acotado por comprador y vendedor (BR-Y52); sin tope entre vendedores |
| R-02 | Con pago declarado y vencimiento perezoso, la boleta vuelve al catálogo y otro la compra | V2 | Dinero real por una boleta perdida | **Tratado en P01** (D01, BR-Y47 a BR-Y49): el pago declarado protege las boletas y nada se libera solo |
| R-03 | El comprador no puede recibir avisos (FK a perfil y membresía) | Existente | Sin «compra confirmada» ni «abono registrado» | V2-D-05, P03 |
| R-04 | `create_payment` no tiene protección de reintento; el formulario solo desactiva el botón | Existente | Abono duplicado ante doble envío | P02 (S7) |
| R-05 | `team.sale` se emite una vez por boleta | Existente | 100 avisos por operación | P03 |
| R-06 | El modo `new` no busca parecidos; tras un vínculo rechazado, crea otro cliente | Existente | Clientes duplicados en la cartera | §5.3 de `ARCHITECTURE.md`, P02 |
| R-07 | `buyer_request_lines.received_amount` es una foto: no cambia al corregir el abono | Existente | «Asignada con $X» desfasado | P02: leer lo abonado en vivo |
| R-08 | Tras una respuesta perdida, cambiar método, fecha o nota y reconfirmar da «ya se registró con otros datos» | Existente | Error confuso | P02: clave nueva ante cualquier cambio |
| R-09 | Las acciones en lote solo cubren la página visible (50) | Existente | «Marcar todas» no sería todas | P02 |
| R-10 | Las pruebas de navegador navegan por «Mis solicitudes» y «Carritos» | V2 | Hay que reescribirlas, no solo ajustarlas | Presupuestado en P01 y P02. **P01:** las suites del comprador se reescribieron (`compra-v2*.spec.ts`) y las demás se ajustaron |
| R-11 | Enlaces ya enviados por WhatsApp y avisos ya entregados | V2 | Enlaces rotos | Rutas y parámetros conservados (C2, V2-D-03). **P01:** comprobado en el navegador para las del comprador |
| R-12 | El portal no tiene `loading.tsx` ni `error.tsx`; una lectura fallida tumba la pantalla | Existente | Más fuentes en una pantalla = más frágil | C17. **Tratado en P01:** `loading.tsx` y `error.tsx` propios; las cuentas fallan sin tumbar la pantalla. Efecto lateral: I-226 (9) |
| R-13 | El celular no está verificado (BR-Y02) | Existente | Unir por teléfono asignaría compras a quien no es | Nunca se une solo |
| R-14 | Reiniciar la base local borraría los datos de revisión | Operativo | Pérdida de trabajo del dueño | V2-P-08 |
| R-15 | Push web en iPhone exige la aplicación instalada | Plataforma | El comprador puede no recibir nada | Bandeja interna como canal base (V2-P-09) |
| R-16 | El disparador de la reserva dice «Atiéndela en «Carritos»» | Existente | Texto viejo tras renombrar | Migración en P02 |
| R-17 | La fecha de pago no se valida en la base | Existente | Fechas futuras por la API | P02 |
| R-18 | `designs/` sin seguimiento en Git | Operativo | Se pierde la referencia visual | V2-P-10 |
| R-19 | Desactivar a un vendedor cierra sus reservas públicas (`seller_inactive`) sin avisar al comprador | Existente | Compra en proceso que se queda sin explicación | **P01 lo deja a la vista sin resolverlo:** la compra no se pierde ni cambia de etapa, y la pantalla dice que el catálogo ya no recibe compras (PV-27). La decisión es V2-P-14 |
| R-20 | I-219 sigue abierta: textos legales en borrador, reserva sin validar, portal apagado en producción | Existente | V2 no puede publicarse aunque esté terminada | Fuera de V2; se recuerda en P04 |
| R-21 | Abrir WhatsApp después de una acción de servidor puede bloquearse como ventana emergente en el teléfono | V2 | El botón principal «no hace nada» | **Tratado en P01** (V2-D-19): enlace real + registro que no bloquea. Falta probarlo en un teléfono físico |
| R-22 | El comentario de cabecera de `payments/allocation.ts` describe un reparto por igual que la función no hace | Existente | Lleva a error al reutilizar | Corregir al tocar el archivo (P02) |
| R-23 | El registro de abonos sigue sin reintento seguro, y ahora la pantalla dice que hay que revisar antes de repetir. **Analizado el 2026-11-30:** sin migración no hay solución respaldada por el servidor; propuesta en `V2-P-17` | Existente (I-229) | Un abono duplicado si alguien insiste sin revisar | Sigue para P04 (R-04); P02.1 no añade migraciones |
| R-24 | La comparación con los HTML de P02.1 es de composición y medidas, no de píxeles: los datos, la fuente del laboratorio y la imagen promocional no pueden coincidir | P02.1 | Una diferencia de un par de píxeles puede pasar | Capturas lado a lado en `build/purchase-sales-v2/p02.1/` y medidas en `VISUAL_VALIDATION` §8 |
