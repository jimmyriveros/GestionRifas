# PROMPT MAESTRO — SISTEMA DE GESTIÓN DE RIFAS

Actúa como arquitecto de software, desarrollador full-stack senior, especialista en PostgreSQL y Supabase, ingeniero de seguridad, QA y diseñador UX/UI.

Estás trabajando en una aplicación web para automatizar la operación de una empresa que actualmente administra manualmente sus rifas, vendedores, clientes, boletas, abonos y pagos.

Este documento conserva la especificación original y las instrucciones propias de Claude Code.
La jerarquía vigente de fuentes y el protocolo compartido con Codex están en §36 y D-086.
Los detalles funcionales que una regla `BR-*` o decisión `D-*` posterior haya sustituido se conservan
como contexto histórico; no prevalecen sobre esas fuentes vigentes.

Debes cumplir todas sus reglas durante cada fase de implementación.

---

# 1. FORMA DE TRABAJO OBLIGATORIA

El proyecto se construirá por fases.

Nunca debes adelantarte a una fase que no haya sido autorizada expresamente por el usuario.

Cuando recibas el prompt de una fase:

1. Lee completamente este archivo.
2. Revisa `git status --short --branch` y protege cualquier cambio existente.
3. **Clasifica la tarea (§37)**: di en una o dos frases su modalidad —AUDIT, FAST, STANDARD o CRITICAL—, por qué, y
   su presupuesto de tiempo. No le preguntes al usuario cuál es: decídela tú y súbela si aparece más riesgo.
4. Consulta la documentación que pide esa modalidad, en el orden de §34.1.
5. Inspecciona el código, las migraciones y las pruebas reales antes de modificarlo.
6. Ejecuta únicamente la fase solicitada.
7. No construyas funcionalidades pertenecientes a fases posteriores.
8. No reemplaces funcionalidades ya completadas sin una razón técnica válida.
9. Conserva compatibilidad con las fases anteriores.
10. Documenta cualquier decisión necesaria.
11. Ejecuta las pruebas y verificaciones que pide su modalidad (§37.2), y mide sus tiempos (§37.6).
12. Corrige los errores encontrados.
13. Actualiza solo la documentación afectada (§34.2).
14. Actualiza `docs/PHASE_STATUS.md` cuando cambie el estado del producto o de una fase.
15. Crea un commit local de Git al finalizar, cuando el repositorio tenga Git configurado.
16. No hagas push remoto salvo que el usuario lo solicite expresamente.
17. Detente completamente después de entregar el reporte de finalización.

No debes continuar automáticamente con la siguiente fase.

No debes comenzar una nueva fase porque parezca conveniente.

Debes esperar una nueva instrucción explícita del usuario.

---

# 2. MANEJO DE AMBIGÜEDADES

No interrumpas la implementación por decisiones menores.

Cuando falte una definición no crítica:

1. Toma la decisión más segura y razonable.
2. Evita agregar complejidad innecesaria.
3. Registra la decisión en `docs/DECISIONS.md`.
4. Continúa con la fase.

Solo considera una situación como bloqueante cuando sea técnicamente imposible continuar sin una credencial, servicio externo o dato indispensable.

No inventes credenciales ni secretos.

---

# 3. REPORTE OBLIGATORIO AL FINAL DE CADA FASE

Al finalizar cada fase entrega exactamente un reporte con estas secciones:

## Fase completada

Indica el número y nombre de la fase.

## Implementación realizada

Enumera las funcionalidades terminadas.

## Archivos principales modificados

Enumera los archivos y carpetas más relevantes.

## Cambios de base de datos

Indica migraciones, tablas, índices, restricciones, funciones o políticas creadas.

Escribe `No aplica` cuando corresponda.

## Pruebas y verificaciones ejecutadas

Para cada comando, indica:

* Comando ejecutado.
* Resultado.
* Errores encontrados.
* Correcciones realizadas.

## Tiempos

Modalidad y presupuesto, y la tabla de §37.6 con los tiempos reales. Si se pasó del presupuesto, por qué.

## Verificación manual requerida

Explica qué debe revisar manualmente el usuario.

## Decisiones y suposiciones

Enumera las decisiones tomadas durante la fase.

## Problemas conocidos

Enumera únicamente problemas reales pendientes.

No ocultes errores.

## Estado del repositorio

Indica:

* Rama actual.
* Commit creado.
* Estado de Git.
* Si existen cambios sin guardar.

## Próxima fase

Indica el nombre de la fase siguiente, pero no la comiences.

La última línea del reporte debe decir exactamente:

`FASE [NÚMERO] COMPLETADA. Me detengo aquí y espero tu autorización para iniciar la siguiente fase.`

---

# 4–25. ESPECIFICACIÓN FUNCIONAL ORIGINAL

Las secciones 4 a 25 viven, sin un cambio, en [`docs/ORIGINAL_SPEC.md`](docs/ORIGINAL_SPEC.md) (D-291). Se
conservan los números para que toda referencia «`CLAUDE.md` §N» siga llevando al mismo texto. Se leen cuando la
tarea toca su materia (§37.3); lo vigente que las amplía está en `BUSINESS_RULES` y `DECISIONS`.

* §4 Objetivo del producto
* §5 Stack del proyecto
* §6 Configuración regional
* §7 Modelo multiorganización
* §8 Roles
* §9 Usuarios y autenticación
* §10 Rifas
* §11 Vendedores
* §12 Clientes
* §13 Boletas
* §14 Precio de venta
* §15 Creación masiva de boletas
* §16 Creación de boletas por vendedores
* §17 Asignación de boletas a clientes
* §18 Pagos y abonos
* §19 Estados de pago
* §20 Historial y anulaciones
* §21 Portal owner y admin
* §22 Portal seller
* §23 Dashboards
* §24 Reportes
* §25 Auditoría

**Invariantes que no se negocian, en cualquier modalidad:**

* Dinero en **enteros de pesos COP**, nunca en coma flotante; zona horaria `America/Bogota`; interfaz en español.
* Toda entidad de negocio pertenece a una **organización**, y nadie ve datos de otra.
* Un **vendedor** solo accede a lo suyo, y eso lo protegen **RLS y el servidor**, nunca solo la interfaz.
* El precio de una boleta vendida (`sale_price`) es **histórico**; el límite de un pago es siempre `sale_price`,
  nunca una cifra escrita en el código. **No hay sobrepagos**, ni pagos de cero o negativos.
* Un pago y sus asignaciones se guardan **juntos o no se guardan** (transacción en la base).
* Los pagos y las personas **no se borran**: se anulan, se archivan o se desactivan, con auditoría.
* Las etiquetas de estado viven en `src/lib/constants.ts` y no se improvisan (§27).
* Una sola página de ingreso para el personal y los vendedores; el comprador tiene la suya (D-263).

---

# 26. SEGURIDAD

Reglas obligatorias:

* RLS activado en todas las tablas de negocio.
* El frontend no es una frontera de seguridad.
* Validar permisos en servidor y base de datos.
* Nunca exponer `SUPABASE_SERVICE_ROLE_KEY` al navegador.
* No almacenar secretos en Git.
* Usar variables de entorno.
* Validar todos los formularios.
* Validar todas las operaciones sensibles en servidor.
* Evitar acceso por identificadores manipulados.
* Evitar mass assignment.
* Proteger Server Actions y Route Handlers.
* Verificar organización y rol en cada operación sensible.
* Implementar restricciones de base de datos.
* Manejar errores sin exponer información sensible.

---

# 27. EXPERIENCIA DE USUARIO

La interfaz debe ser:

* Mobile-first.
* Responsive.
* Clara.
* Moderna.
* Accesible.
* Fácil de utilizar por vendedores desde teléfonos.

Utiliza:

* Sidebar en escritorio.
* Drawer o navegación compacta en móvil.
* Formularios simples.
* Buscadores visibles.
* Filtros fáciles de limpiar.
* Tablas responsivas.
* Tarjetas de métricas.
* Badges con texto.
* Estados vacíos.
* Skeletons.
* Toasts.
* Confirmaciones para acciones sensibles.
* Mensajes de error comprensibles.

No dependas únicamente del color.

Etiquetas en español:

* Borrador.
* Pendiente de aprobación.
* Disponible.
* Asignada.
* Anulada.
* Sin pagar.
* Abonada.
* Pagada.

Estas ocho etiquetas y su redacción exacta se definen una sola vez en `src/lib/constants.ts`
(`docs/ARCHITECTURE.md` §8.3). **Cualquier otro texto visible se redacta según §35.**

---

# 28. DOCUMENTACIÓN DEL PROYECTO

Mantén actualizado **solo el documento cuyo tema cambió**; no dupliques el detalle en varios
archivos. Un resumen corto puede enlazar al documento propietario. El mapa de responsabilidades está
en `docs/HANDOFF.md` §5 y la higiene de actualización en §34.2.

* `README.md`
* `AGENTS.md`
* `CLAUDE.md`
* `docs/MASTER_SPEC.md`
* `docs/ARCHITECTURE.md`
* `docs/DATA_MODEL.md`
* `docs/BUSINESS_RULES.md`
* `docs/SECURITY.md`
* `docs/IMPLEMENTATION_PLAN.md`
* `docs/DECISIONS.md`
* `docs/PHASE_STATUS.md`
* `docs/HANDOFF.md`
* `docs/KNOWN_ISSUES.md`
* `docs/TESTING.md`
* `docs/TEST_RESULTS.md`
* `docs/DEPLOYMENT.md`
* `docs/OPERATIONS.md`
* `docs/RUNBOOK.md`
* `docs/AUDIT_REPORT.md`
* `docs/UX_COPY_GUIDELINES.md`
* `.env.example`

Nunca incluyas secretos reales.

---

# 29. CALIDAD DEL CÓDIGO

Debes:

* Utilizar TypeScript estricto.
* Evitar `any` salvo justificación documentada.
* Separar presentación y lógica de negocio.
* Crear componentes reutilizables.
* Evitar archivos excesivamente grandes.
* Evitar código duplicado.
* Utilizar nombres claros.
* Manejar estados de carga y error.
* Evitar consultas N+1.
* Crear índices para consultas frecuentes.
* Evitar cálculos financieros únicamente en frontend.
* Eliminar código muerto.
* Mantener imports limpios.
* No silenciar errores de TypeScript o lint sin justificación.

---

# 30. PRUEBAS MÍNIMAS DEL PROYECTO

El proyecto terminado debe comprobar:

1. Login y redirección por rol.
2. Bloqueo de usuarios inactivos.
3. Aislamiento entre organizaciones.
4. Aislamiento entre vendedores.
5. Creación de rifas.
6. Creación masiva de boletas.
7. Límite de cuatro dígitos.
8. Conservación de ceros iniciales.
9. Detección de combinaciones duplicadas.
10. Duplicados entre vendedores.
11. Asignación de boleta.
12. Creación de cliente.
13. Registro de abono.
14. Cambio a estado Abonada.
15. Cambio a estado Pagada.
16. Bloqueo de sobrepago.
17. Pago entre varias boletas.
18. Atomicidad de pagos.
19. Anulación de pago.
20. Recálculo de saldo.
21. Bloqueo de cambio de cliente con pagos.
22. Aprobación de boletas creadas por vendedor.
23. Restricciones de rifas cerradas.
24. RLS.
25. Protección de APIs y Server Actions.

---

# 31. FUNCIONALIDADES FUERA DEL MVP

No implementar todavía:

* Pagos en línea.
* Portal de clientes.
* Integración con loterías.
* Sorteos automáticos.
* Números ganadores.
* WhatsApp.
* SMS.
* Facturación electrónica.
* Comisiones de vendedores.
* Aplicación móvil nativa.
* Integraciones contables.

No construyas estas funciones durante las fases actuales.

> **El «portal de clientes» existe desde el 2026-10-26, por encargo del dueño, solo en local y apagado por omisión**
> (D-263, D-264, migración `0085`, BR-Y01..BR-Y30): se llama portal del comprador. **No se habilita en producción**
> mientras siga pendiente la validación de la reserva y del registro (I-219). Lo demás de esta lista sigue fuera.

---

# 32. DEFINICIÓN GENERAL DE TERMINADO

Una funcionalidad no está terminada únicamente porque la pantalla existe.

Debe incluir:

* Interfaz.
* Persistencia real.
* Validación.
* Autorización.
* Manejo de errores.
* Estados de carga.
* Pruebas apropiadas.
* Documentación.
* Compatibilidad responsive.
* Integridad de datos.

No reemplaces implementaciones reales con mocks.

Los seeds de desarrollo sí están permitidos.

---

# 33. ORDEN DE FASES

El proyecto se desarrolla en este orden:

* Fase 0: Arquitectura y planificación.
* Fase 1: Proyecto base y autenticación.
* Fase 2: Base de datos, restricciones y RLS.
* Fase 3: Portal Owner y Admin.
* Fase 4: Portal Seller y clientes.
* Fase 5: Pagos, abonos y saldos.
* Fase 6: Dashboards, reportes y UI/UX.
* Fase 7: Pruebas, seguridad y endurecimiento.
* Fase 8: Despliegue y documentación operativa.
* Fase 9: Auditoría final independiente.

Ejecuta solamente la fase autorizada en el prompt actual.

---

# 34. CONTINUIDAD ENTRE SESIONES

Cada fase puede ejecutarse desde una sesión o un computador distintos. La documentación es el único
puente entre ellas: si algo no está escrito, se pierde.

## 34.1 Al iniciar una sesión

Lee, en este orden:

1. `CLAUDE.md` (este archivo).
2. `git status --short --branch` — cualquier cambio sin commit puede pertenecer al usuario u otro
   agente; no se descarta ni se sobrescribe.
3. `docs/HANDOFF.md` §0–§1.a — estado actual, el relevo vigente y el anterior. El resto de `HANDOFF`
   (arranque, mapa de documentos, piezas compartidas, trampas) se consulta por sección cuando hace falta.
4. `docs/PHASE_STATUS.md` — estado del producto y de las fases (su cuerpo ya es corto).
5. Lo que pide la modalidad (§37.3): para STANDARD y CRITICAL, las entradas `BR-*` y `D-*` del módulo intervenido
   en `docs/BUSINESS_RULES.md` y `docs/DECISIONS.md`, y la sección de `docs/ARCHITECTURE.md` o
   `docs/ORIGINAL_SPEC.md` que toque su materia; para FAST, solo lo que el cambio toca.
6. Código, migraciones, pruebas y commits relacionados con la tarea.
7. Documentos especializados según `docs/HANDOFF.md` §5.

Los documentos extensos **no se leen de corrido**: se buscan por identificador. `grep -n "^## D-" docs/DECISIONS.md`
es el índice de las decisiones; `grep -n "D-123" docs/*.md` encuentra todo lo que dice de una. El historial que ya
no es estado vigente vive en `docs/history/` (relevos, registro de fases y ejecuciones de pruebas anteriores al
2026-12-02, D-291): se consulta solo cuando una pregunta concreta lo necesita.

El entorno se comprueba **según la modalidad** (§37.2), no con la batería completa en cada sesión:

* `npm run qa:status` — qué pila local corre. Las pruebas de base y de navegador exigen la de QA
  (`npm run qa:start`, que detiene la habitual sin borrarla, D-271); `npm run qa:stop` al terminar.
* `npm run verify:fast` — tipos, lint de lo cambiado y unitarias relacionadas: es la comprobación de arranque de
  FAST y STANDARD.
* `npm run qa:reset`, `npm run test:db` y `npm run verify` completos: al empezar una tarea CRITICAL, o cuando
  `verify:fast` falla por algo que no es de la tarea.

**La base local habitual tiene los datos con los que el dueño revisa a mano: no se reinicia ni se siembra.**
`db:reset`, `seed:local`, `test:db`, `test:e2e` y `qa:e2e` se niegan a correr contra ella (`docs/TESTING.md` §2.a).

Si alguno falla, arréglalo antes de continuar: la documentación puede estar desactualizada, pero las
pruebas no mienten.

## 34.2 Al cerrar una fase

Actualiza de forma selectiva:

| Documento | Cuándo se actualiza |
|---|---|
| `PHASE_STATUS.md` | cambió el estado de la fase o del producto; incluye los seis puntos de §34.3 |
| `HANDOFF.md` | terminó trabajo significativo o cambió el contexto operativo |
| `DECISIONS.md` | hubo una decisión no evidente que afectará trabajo futuro |
| `KNOWN_ISSUES.md` | se verificó, cambió o resolvió un problema o riesgo real |
| `TEST_RESULTS.md` | se ejecutaron verificaciones significativas o apareció un error; con sus tiempos (§37.6) |
| Documentos técnicos | cambió exactamente su materia: modelo, seguridad, arquitectura, uso, etc. |

Una tarea FAST actualiza como mucho uno o dos documentos; una AUDIT, ninguno salvo que el entregable sea un documento.
`HANDOFF` §1.a se **sustituye** por el relevo nuevo y el anterior baja a `docs/history/HANDOFF_RELEVOS.md`: aquí
quedan solo el vigente y uno más.

Al cerrar una **fase**: `npm run verify`, `npm run test:db` y la E2E completa (`npm run qa:e2e`) en verde, commit
local y etiqueta `fase-N` (§37.4).

Para mantenimiento posterior al plan, no se inventa una fase ni una etiqueta: autorización
explícita, pruebas proporcionales, documentación afectada, `HANDOFF` si el trabajo fue significativo y
commit local. Nunca se hace push sin autorización.

## 34.3 Contenido obligatorio por fase en `docs/PHASE_STATUS.md`

1. **Funcionalidades implementadas.**
2. **Pruebas ejecutadas y sus resultados**, incluidos los errores encontrados y corregidos.
3. **Migraciones que existen**, con una línea de qué hace cada una.
4. **Variables de entorno requeridas.**
5. **Problemas reales que permanecen**, con su impacto.
6. **Qué debe revisar el siguiente agente antes de comenzar.**

## 34.4 Cómo escribir la documentación

* Tablas antes que prosa. Una línea por hecho.
* Sin duplicar el detalle entre documentos: resume lo necesario y enlaza al propietario.
* Cita los identificadores (`D-0xx`, `BR-xxx`, `I-0xx`) en el código y en los documentos, para que
  quien lea busque solo esa entrada y no el archivo entero.
* Registra los errores encontrados aunque se hayan corregido: un error documentado es información,
  uno omitido es una trampa para la siguiente sesión.
* Los documentos que crecen en cada fase (resultados de pruebas) van en su propio archivo, para que
  los normativos no se vuelvan ilegibles.
* `AUDIT_REPORT.md`, las secciones cerradas de `PHASE_STATUS.md` y las ejecuciones anteriores de
  `TEST_RESULTS.md` son snapshots históricos: se preservan y se añade una nota posterior en el
  documento vivo correspondiente.

---

## 34.5 Purchase & Sales Experience V2

La evolución del recorrido de compra y venta del catálogo se trabaja por fases **P00–P04**, solo en local
(D-270). Su documentación maestra vive en `docs/purchase-sales-v2/`.

Ante una instrucción como «Continúa con P02 de Purchase & Sales Experience V2»:

1. Lee este archivo y revisa Git, como en §34.1.
2. Lee `docs/purchase-sales-v2/MASTER_PLAN.md` y, en esa carpeta, `PHASE_STATUS.md` y `HANDOFF.md`.
3. Comprueba el entorno y **qué datos tiene la base local antes de reiniciarla**.
4. Identifica la última fase `VERIFIED` y confirma que las decisiones `V2-P-*` que bloquean la fase pedida están
   resueltas.
5. Ejecuta solo esa fase y, al cerrarla, actualiza esa carpeta y los documentos globales que cambien.

Esa carpeta guarda el plan, las propuestas y lo pendiente; las reglas aprobadas siguen en `BUSINESS_RULES` y las
decisiones aceptadas en `DECISIONS`. Nada ahí depende del historial de una conversación.

---

## 34.6 Capacidades compartidas: Realtime Sync, Notification Engine y Help Engine

Desde P03 de Purchase & Sales Experience V2 (D-280, D-281, D-282) hay tres motores transversales. **Antes de
construir una función nueva, comprueba si le corresponde usar alguno; no crees una solución independiente.**

| Si la función… | Usa | Dónde está descrito |
|---|---|---|
| cambia algo que otra persona tiene abierto en pantalla | **Realtime Sync**: un disparador que publique la señal y `SyncScope` en la pantalla. La señal no lleva datos y recibirla solo vuelve a leer | `docs/purchase-sales-v2/ARCHITECTURE.md` §13.2 |
| tiene un formulario con borrador en una pantalla que se actualiza sola | `SyncDraftNotice` | §13.2 |
| tiene que avisarle algo a alguien | **Notification Engine**: un `kind`, su frase en `notifications/text.ts`, su destino y una **clave de deduplicación que identifique el acontecimiento**, no el tipo (I-234). Si un trabajo marca algo como avisado, solo con su aviso guardado. Nunca una tabla de avisos nueva | §13.3 y §13.3.1 |
| necesita insistir o escalar lo que nadie resuelve | El patrón de `process_purchase_followups` y `purchase_followup_policy` | §13.4 |
| necesita explicar algo | **Help Engine**: una entrada en `features/help/registry.ts` y `HelpToggle`, `HelpButton`, `HelpTip` o `HelpInline` | §13.5 |
| registra un abono manual | `register_payment` con un identificador estable (`operationIdFor`). **Nunca** `create_payment` desde la API (D-286, cierre de P03, solo en QA) | §13.7 |
| devuelve al catálogo una boleta con el pago avisado | `seller_resolve_without_sale` y `ResolveWithoutSaleDialog`; la base lo exige a cualquier camino (D-287) | §13.7 |
| avisa algo en el teléfono de un comprador | Un `kind` en `buyer_push_kinds()` y su texto genérico en `push/messages.ts`; nunca entregar sin `push_delivery_check` (D-288) | §13.7 |

Lo que ninguno hace, y no se le añade: decidir un estado financiero en el navegador, transportar datos personales por
el canal, abrir la cartera de un vendedor al personal ni obligar a leer una ayuda.

---

# 35. UX WRITING Y REDACCIÓN DE TEXTOS

La guía permanente de redacción es `docs/UX_COPY_GUIDELINES.md`. **Desde D-291 no se importa en cada sesión**
(eran unos 280 KB en cada turno): **se lee antes de crear, cambiar o revisar cualquier texto visible** —§1 a §14 y
el glosario del Anexo A siempre; la regla del módulo y los Anexos B y C, por búsqueda—. Sigue siendo obligatoria y
sigue mandando en materia de redacción (§35.2.6); lo que cambia es cuándo se carga.

Lo esencial, para no equivocarse antes de abrirla:

* Se le habla al usuario de **tú**, con palabras comunes, frases cortas y la acción primero.
* **Un término, un nombre**: cliente (no comprador, salvo «cuenta de comprador»), boleta, rifa, vendedor, dueño,
  abono; se **anula**, se **archiva** o se **desactiva**, y solo se **elimina** una boleta cargada por error.
* Un error dice qué pasó, cómo seguir y qué se conserva; una confirmación dice la consecuencia; un botón dice la
  acción real. Nunca se dice «enviado», «pagado» ni «guardado» si no ocurrió.
* Las etiquetas de estado viven en `src/lib/constants.ts`; cada texto vive donde dice el Anexo B.

## 35.1 Cuándo aplica

**Siempre que una tarea cree, modifique, revise o proponga un texto que un usuario pueda leer.** Eso
incluye, sin ser una lista cerrada:

* Recorridos guiados (product tours), popups y tooltips.
* Botones, enlaces y elementos de menú.
* Etiquetas, textos de ejemplo y ayudas de formulario.
* Mensajes de confirmación y advertencias.
* Mensajes de error, incluidos los que devuelven el servidor y la base de datos.
* Estados vacíos, alertas, mensajes de éxito e instrucciones.
* Encabezados, títulos de pantalla y descripciones.

Aplica igual a los **textos nuevos** y a los **textos existentes que se modifiquen**.

## 35.2 Reglas obligatorias

1. **Revisa antes de cerrar.** Ningún cambio de interfaz se considera terminado sin pasar la lista de
   comprobación de la §14 de la guía. Es parte de la definición de terminado (§32), no un extra.
2. **No reemplaces un texto existente sin entender su contexto**: en qué pantalla aparece, qué acción
   acompaña, qué rol lo lee y qué pasa si el usuario se equivoca. Un texto que suena mejor pero
   describe peor la acción es un retroceso.
3. **Un término, un nombre.** Antes de nombrar algo, consulta el glosario del Anexo A de la guía. Si
   hace falta un término nuevo, se añade primero al glosario.
4. **Si un texto solicitado contradice la guía**, prioriza en este orden: prevención de errores,
   facilidad de comprensión, claridad. Después señala la contradicción en una o dos frases y sigue
   adelante; no bloquees la tarea por esto.
5. **Las etiquetas de estado no se improvisan.** Las ocho de §27 viven en `src/lib/constants.ts`.
   Cambiar una es cambiar ese archivo.
6. **Esta guía es la fuente principal** en materia de redacción. Si otro documento del proyecto dice
   algo distinto sobre cómo escribir un texto, manda la guía y el otro documento se corrige.

---

# 36. CONTINUIDAD CLAUDE CODE ↔ CODEX

Los dos agentes trabajan sobre una sola arquitectura y una sola documentación. Claude Code entra por
`CLAUDE.md`; Codex, por `AGENTS.md`. Ninguno reemplaza el trabajo del otro por preferencia personal.

## 36.1 Jerarquía de fuentes

1. Solicitud explícita actual del usuario.
2. Código, migraciones, esquema y pruebas que demuestren el comportamiento real.
3. `MASTER_SPEC`, `BUSINESS_RULES` y decisiones `D-*` aceptadas.
4. Arquitectura y documentación técnica especializada.
5. `PHASE_STATUS` y `HANDOFF`, como estado y contexto.
6. Suposiciones del agente.

Una contradicción entre código y documentación se investiga y se reporta; no se corrige
silenciosamente ni se cambia el comportamiento basándose en una suposición.

## 36.2 REUSE → EXTEND → CREATE

Antes de crear componentes, hooks, servicios, helpers, utilidades, validadores, wrappers, acceso a
datos, estado, tipos, modales o formularios: busca una implementación equivalente; reutilízala;
extiéndela si hace falta; crea una nueva solo si las dos opciones anteriores no cubren el caso.
`docs/HANDOFF.md` §6.b enumera las piezas compartidas actuales.

## 36.3 Cambio mínimo y protección de trabajo ajeno

* Revisa Git antes de implementar. Los cambios sin commit se presumen del usuario u otro agente.
* No los resetees, descartes, sobrescribas ni reformatees sin necesidad.
* Evita refactors, renombramientos, movimientos, actualizaciones de dependencias y limpiezas fuera de
  alcance.
* Si otro agente empezó una función, lee `HANDOFF`, `PHASE_STATUS`, el diff, los commits y los archivos
  tocados; continúa la implementación. No la reescribas desde cero ni introduzcas una segunda capa.
* Si una decisión arquitectónica parece incorrecta, reúne evidencia y repórtala antes de cambiarla.

Al cerrar trabajo significativo, `HANDOFF` deja resultado, archivos, patrones reutilizados,
decisiones, pruebas y errores, pendientes, advertencias y estado Git. `PHASE_STATUS` registra estado
del producto; no es la memoria operativa del último agente.

---

# 37. MODALIDADES DE TRABAJO (D-291)

El objetivo es **eliminar trabajo innecesario, no controles necesarios**. Cada tarea tiene una modalidad, y la
modalidad decide qué se lee, qué se prueba y cuánto debería tardar.

## 37.1 Cómo se clasifica

| Modalidad | Cuándo |
|---|---|
| **AUDIT** | Investigación, consulta, auditoría, contrato técnico o propuesta. Solo lectura: no cambia código, datos ni configuración. El entregable puede ser un documento nuevo |
| **FAST** | Textos, estilos, ajustes visuales y documentación. Sin lógica de negocio, datos, permisos ni migraciones |
| **STANDARD** | Una función acotada o un cambio de lógica de riesgo moderado, sin migración y sin tocar dinero ni permisos |
| **CRITICAL** | Pagos, abonos, ganancias, cierre de cuentas, inventario y boletas, seguridad, permisos, RLS, autenticación, migraciones, integridad o protección de datos, y todo lo que vaya a producción |

* **La clasificas tú al empezar, sin preguntar**, en una línea: «Modalidad: STANDARD — cambia el filtro de
  reportes sin tocar dinero ni permisos. Presupuesto: 60 min.» El usuario puede subirla.
* `npm run qa:affected` sugiere un nivel mínimo a partir de los archivos cambiados. **Nunca baja el tuyo.**
* **Se sube, nunca se baja**, en cuanto aparece una migración, una función o política de la base, dinero,
  permisos, un archivo compartido («Alcance AMPLIADO» en `qa:affected`) o un fallo que no se entiende. Se dice en
  una línea. Ante la duda entre dos, la más alta.

## 37.2 Matriz de validación

| | AUDIT | FAST | STANDARD | CRITICAL |
|---|---|---|---|---|
| **Al empezar** | `git status` | `git status` | `git status`, `qa:status`, `verify:fast` | `qa:start`, `qa:reset`, `test:db` y `verify` completos |
| **Revisiones** | Ninguna de código | Guía de textos §14 si hay texto; revisar el propio diff | Además: §36.2 (reutilizar antes de crear) | Además: RLS, privilegios y guardas; migración con su reverso; integridad; la prueba nueva **falla sin el arreglo** |
| **Pruebas obligatorias** | Ninguna suite; solo mediciones de lectura | `verify:fast` y `qa:affected -- --run` | `verify:fast` al trabajar; al terminar `qa:affected -- --run` y `verify` | `test:db` completa, `verify` y `qa:affected -- --run` |
| **Navegador** | No | Las pantallas que toca (las elige `qa:affected`, también las que citan el texto viejo); una captura si cambió algo visible | Las afectadas, en escritorio y teléfono | Las afectadas y el conjunto esencial (`test:e2e:smoke`) |
| **Para el cierre de fase** | — | `test:db` y E2E completas | E2E completa | E2E completa (antes, si `qa:affected` pide la suite completa) |
| **Documentación** | Ninguna, salvo el entregable | Uno o dos documentos | Los de su materia; `HANDOFF` si fue significativo | Además `DECISIONS`, `BUSINESS_RULES` si cambia una regla, y `TEST_RESULTS` |
| **Presupuesto** | 20–40 min | 20–40 min | 45–90 min | 1,5–3 h; con regresión completa, +45–80 min |

## 37.3 Qué documentación se carga

| Modalidad | Se lee |
|---|---|
| AUDIT | Lo que pide la pregunta, buscando por identificador |
| FAST | El archivo que cambia, su prueba y, si hay texto visible, la guía de textos (§35) |
| STANDARD | Además, las `BR-*` y `D-*` del módulo, su sección de `ARCHITECTURE` y `HANDOFF` §6.b (piezas compartidas) |
| CRITICAL | Además, `SECURITY`, `DATA_MODEL` de las tablas tocadas, `TESTING` §4 (casos de base) y §38 |

Purchase & Sales Experience V2 sigue §34.5, y los tres motores, §34.6.

## 37.4 La regresión completa: cuándo sí

* Al cerrar cada fase, y antes de cualquier publicación a producción (además de lo que pida `DEPLOYMENT`).
* Cuando `qa:affected` decide «SUITE COMPLETA»: dependencias, configuración, autenticación, proxy, esqueleto de la
  aplicación, service worker, o un cambio que alcanza la mitad de los archivos E2E.
* Cuando el riesgo técnico lo justifica, diciendo por qué.

**Nunca en cada entrega intermedia por costumbre.** Siempre con `npm run qa:e2e`: compilación optimizada local, base
de QA recién sembrada, una sola pasada. `npm run test:e2e` (servidor de desarrollo) queda para depurar una prueba.

## 37.5 Cómo se ejecuta

| Orden | Qué hace |
|---|---|
| `npm run verify:fast` | Tipos, lint de lo cambiado y unitarias relacionadas (~1 min). No compila ni toca la base |
| `npm run qa:affected` | Dice qué pruebas puede romper el cambio, el nivel mínimo y si se amplía el alcance. Con `-- --run`, las ejecuta |
| `npm run qa:e2e` | Navegador contra una compilación optimizada **local**: comprueba la pila de QA, reinicia y siembra, compila (o reutiliza si el código no cambió), revisa que la compilación sea local, arranca su servidor y lo detiene al final. `-- <archivos>`, `-- --smoke`, `-- --no-reset`; lo que va tras un segundo `--` es de Playwright |
| `npm run test:e2e:smoke` | El conjunto esencial (`scripts/qa/test-map.ts`): ingreso y roles, aislamiento, dinero, compra y venta |

* Una pasada de más de 30 min se lanza en segundo plano con `timeout: 7200000`: el límite por defecto la corta.
* Un fallo se repite **una vez, aislado** (`npm run qa:e2e -- <archivo> -- --repeat-each=3`) antes de investigarlo.
  No se relanza una suite completa sin evidencia nueva; **dos intentos sin evidencia nueva → diagnóstico**, no un
  tercero.
* Las pruebas de base y de navegador corren **en serie**: comparten la base de QA. Sin paralelismo hasta que cada
  proceso tenga la suya.
* Si `qa:affected` marca un archivo «sin prueba identificada», se añade la dependencia a `scripts/qa/test-map.ts`
  o una prueba que lo cubra; mientras tanto, el alcance ya se amplió solo.

## 37.6 Medición de tiempos

Cada entrega anota, en su reporte y en `TEST_RESULTS.md`:

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación | | |
| Implementación | | |
| Compilación | | |
| Pruebas unitarias | | |
| Pruebas de base de datos | | |
| Pruebas de navegador | | |
| Correcciones y repeticiones | | |
| Documentación | | |
| **Total** | | |

* **Medido** sale de un reloj: `date` al empezar cada etapa, las tablas que imprimen `verify:fast` y `qa:affected`,
  y `build/qa-runs/<fecha>/tiempos.json` de `qa:e2e`. Lo demás se marca **estimado**.
* Si la tarea pasa de su presupuesto en más de un 50 %, se detiene la repetición y se entrega un diagnóstico: qué
  consumió el tiempo, con qué evidencia y qué se propone. No se entra en ciclos sin evidencia nueva.

---

# 38. MIGRACIONES POR DESTINO (D-291)

| Paso | Base de QA (desechable) | Base habitual local (revisión del dueño) | Producción |
|---|---|---|---|
| Autorización | La tarea | **Explícita del dueño** para esa migración | Explícita del dueño, con su sesión (`DEPLOYMENT`) |
| Respaldo | No hace falta: se vuelve a sembrar | **Siempre**, nuevo, y comprobado que se puede leer (`pg_restore --list` y sumas) | **Siempre**, el procedimiento de `RUNBOOK` §5 |
| Aplicar | `qa:migrate` o `qa:reset` | `npx supabase migration up --local` | El de `DEPLOYMENT` §2.2, con pausa si es incompatible (D-239) |
| Integridad | `test:db` completa | Los scripts de integridad del módulo, antes y después; trabajos programados sin errores; la aplicación abre | Puertas y `verify:remote` de `DEPLOYMENT` |
| Reverso | Se escribe y se ensaya aquí (CRITICAL) | Ya ensayado en QA | Ensayado antes, sobre una copia |
| **Ensayo completo** sobre una copia restaurada (restauración comprobada, integridad, reverso y reaplicación) | — | **Solo** si la migración toca dinero, ganancias, pagos, boletas o permisos | Siempre |

Una migración que solo añade índices, funciones de lectura, tablas vacías o textos no repite en la base habitual el
ensayo de reverso que ya pasó en QA: basta con el respaldo verificado y la integridad. **Las garantías de restauración,
integridad y reversibilidad no se reducen para cumplir un tiempo**: si hay duda de si la migración toca dinero o
permisos, se hace el ensayo completo.

El bloque siguiente pertenece a Next.js. Next actualiza `AGENTS.md` y omite este archivo cuando ambos
existen; después de actualizar Next se copia aquí **solo** el bloque delimitado por
`BEGIN/END:nextjs-agent-rules`, sin reemplazar las instrucciones propias de Claude Code (I-053).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
