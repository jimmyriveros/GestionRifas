# V2 — Relevo operativo

Lo que necesita saber quien abra la siguiente sesión de V2. El relevo general del proyecto sigue en
`docs/HANDOFF.md`; aquí solo va lo de V2.

## 1. Última sesión — P04: correcciones finales, seguridad y estabilización, SOLO EN QA, 2026-12-03 (D-293, `0102`–`0104`)

| Campo | Contenido |
|---|---|
| Resultado | Lo pendiente de V2-P-15, corregido **solo en QA**, sin funciones ni reglas nuevas: I-239 (`0102`), I-240 (`0103`), I-241 (`0104`, nueva, hallada por la E2E del traspaso), textos e I-238 (de la prueba). **La base habitual sigue en la `0100`** |
| Pruebas | Regresión única: `test:db` **1.873 ✅ y 3 ❌, de las pruebas y corregidas; repetida sobre QA reiniciada, 1.876 ✅ y 1 omitida en 75 archivos**; `verify` en verde: tipos, lint 0 errores y 2 advertencias (las de siempre), 2.658/2.658 unitarias en 139 archivos y compilación; E2E completa **1.169 ✅, 7 ❌ y 8 sin correr en 45 min 11 s; los 7 eran de las pruebas: corregidos, los 8 archivos afectados repetidos sobre QA reiniciada (61/61) y la prueba del teclado tres veces seguidas (51/51)**. E2E nueva `tests/e2e/traspaso.spec.ts`: el Dueño, quien sale, quien recibe y la compradora, cada uno con su sesión |
| Evidencias | `build/purchase-sales-v2/p04/`: cada arreglo con su prueba antes, después, tras el reverso y reaplicada; la bisección de I-238; la regresión en `regresion/` |
| Pendiente | La revisión del dueño —**no preparada**, por encargo— y la autorización de la `0101`–`0104` en la base habitual; **I-228**, **I-229** (1), **I-232**, **I-233** (push en un teléfono real), **I-240** (1)–(3). Producción no autorizada |

**Trampas nuevas.**

| Trampa | Qué hacer |
|---|---|
| Las cifras propias del vendedor (`collected_before_handover`) dependen de `auth.uid()` | Para leer la de un vendedor en la base, consulta con su sesión; como `postgres` o como personal vale 0, a propósito |
| `report_payment_totals` cuenta también los pagos anulados | Una prueba que necesite «un vendedor sin pagos» borra los suyos al terminar, no los anula (I-238) |
| Una suite E2E nueva que crea compradores con `crearComprador` | Pásale **su propio dominio** (tercer parámetro): `limpiarPago` borra todas las cuentas de `@comprador-pago-e2e.test`, y si alguna tiene compras que no se pueden borrar —un traspaso—, la limpieza se corta y arrastra a otras suites |
| Una pagada pasada a un contacto con acceso ya no aparece «por pasar» | Para verla otra vez, quítale el acceso también al contacto (HO-55) |
| Un vendedor suspendido con la pantalla abierta sale solo | Es lo esperado: la señal `access` lo lleva a `/login?error=inactive`. Para probar la guarda de la base, usa el token de antes de suspenderlo (TR-E01): la API responde «Ya no tienes acceso como vendedor…» |

## 1.000000000 Sesión anterior — V2-P-15 implementada: traspaso de clientes y boletas, SOLO EN QA, 2026-12-02 por la noche (D-292, `0101`)

| Campo | Contenido |
|---|---|
| Resultado | El dueño respondió las cuatro preguntas (§0.o de [`DECISIONS.md`](DECISIONS.md)) y el contrato quedó construido **solo en QA**: [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md) §10. **La base habitual sigue en la `0100`** |
| Recorrido | Dueño: ficha del vendedor sin acceso → «Pasar sus boletas a otro vendedor». Quien recibe: campana, panel, «Mis clientes», la ficha y la boleta. Comprador: su portal |
| Piezas reutilizadas | `TaskLayout`, `TransactionSummary`, `ReviewDialog`, `TaskSuccess`, `SyncScope`, `HelpButton`, el Notification Engine; la venta, «Resolver sin venta» y `register_payment` con `acting_seller()` (V2-D-101) |
| Evidencias | `build/purchase-sales-v2/v2p15/` (reverso ensayado en `ensayo/`, capturas en `capturas/`, registros de pruebas) |
| Pendiente | La revisión del dueño y la autorización de la `0101` en la base habitual; **I-228**, **I-239**, **I-240**. **P04 no autorizada** |

**Trampas nuevas.**

| Trampa | Qué hacer |
|---|---|
| El traspaso exige un vendedor **sin acceso** | Suspéndelo antes desde su ficha; con acceso, la ficha no ofrece el traspaso y la pantalla lo explica |
| La vista previa cuenta, pero no dice quiénes (D-198) | Para comprobar clientes concretos, lee la base de QA; la pantalla no los enseña a propósito |
| `alloc_ticket_client_fk` ya no existe desde la `0101` | Sus dos disparadores (V2-D-102) hacen la misma comprobación: si un script o una prueba la nombra, busca los disparadores |

## 1.00000000 Sesión anterior — Última revisión local de P03: `0097`–`0100` en la base habitual, «Resolver sin venta» compacto y V2-P-15 simplificada, 2026-12-02 (D-290)

| Campo | Contenido |
|---|---|
| Resultado | El dueño aprobó los bloques A–D y el escalamiento desde el tercer ciclo. **La base habitual está en la `0100`**, sin ningún dato cambiado (respaldo, restauración y ensayo: `build/purchase-sales-v2/habitual-0100/LEEME.md`). El diálogo «Resolver sin venta» pide solo lo de cada decisión (V2-D-93). V2-P-15, reescrita como contrato mínimo **sin implementar** ([`V2-P-15_SPEC.md`](V2-P-15_SPEC.md), V2-D-94). P03 sigue `READY_FOR_REVIEW`; P04 no autorizada |
| Después, el mismo día | V2-P-15 **replanteada como traspaso de boletas** (encargo «V2-P-15: Replanteamiento hacia reasignación de cartera»): propuesta **pendiente de aprobación, sin implementar**, en [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md). Las boletas abonadas o vendidas sin abono pasan a un cliente de la cartera del nuevo vendedor; los pagos no se tocan; el cierre cuenta lo que recibió cada uno. Conflictos con BR-Z02/BR-Z03 (cierre), BR-G05/BR-G07 (ganancia), BR-G17 (rebaja), BR-G27 (tramo) y D-198, en §5. Ninguna migración escrita ni aplicada. Las preguntas, en [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md), Parte 5. **Trampa para quien siga:** una boleta vendida no puede cambiar de vendedor conservando su cliente (FK compuestas no diferibles), y el cierre cuenta la boleta pagada entera a quien la tiene: no se traspasa nada vendido sin resolver antes K1 |
| Y por la tarde | V2-P-15 cerrada como **contrato definitivo, sin implementar** ([`V2-P-15_SPEC.md`](V2-P-15_SPEC.md)), con las decisiones del dueño (§0.n de [`DECISIONS.md`](DECISIONS.md)): primero el procedimiento excepcional para lo protegido, después el traspaso de las boletas abonadas y vendidas sin abono; ganancia **proporcional al dinero cobrado** solo en heredadas, la rebaja para quien la dio y las heredadas fuera de los tramos; las pagadas solo cambian de contacto. **Una migración**, sobre los motores de siempre. Quedan **cuatro preguntas** (§9). Decisiones del dueño: [`DECISIONS.md`](DECISIONS.md) §0.n; mías: V2-D-95 a V2-D-100. **Para quien implemente:** la prueba que manda es que la ganancia y el cierre de las boletas **no heredadas** den lo mismo antes y después de la migración |
| Piezas reutilizadas | `ResolveWithoutSaleDialog` (el mismo, compacto), `Notice`, `HelpButton`; la venta y la resolución de siempre como base de V2-P-15 |
| Evidencias | `build/purchase-sales-v2/habitual-0100/` (respaldo, ensayo, reversos, integridad) y las capturas de `build/purchase-sales-v2/p03-cierre/capturas-e2e/` en tres tamaños |

**Trampas nuevas.**

| Trampa | Qué hacer |
|---|---|
| Los archivos de `supabase/recovery/` llegan con CRLF en este clon | Ejecuta un reverso con `tr -d '\r' < archivo \| psql …`: el comportamiento es el mismo, pero sin eso el texto de las funciones lleva \r y la comparación de esquemas no es exacta (V2-D-92) |
| La primera compilación de `next dev` tras arrancar Docker pasa de los 180 s de Playwright | Levanta antes `dev:local` y espera a que `/login` responda; después lanza Playwright (reutiliza el servidor) |
| «Qué pasó» ya no existe en «Confirmar que devolviste el dinero» | La nota de la resolución es el texto de «Cómo devolviste el dinero» |

## 1.0000000 Sesión anterior — Cierre de P03: ciclos, V2-P-17, V2-P-18, V2-P-19 y V2-P-15, 2026-12-01 por la noche (D-285..D-289)

| Campo | Contenido |
|---|---|
| Resultado | Registrada la aprobación manual de P03 y las seis decisiones del dueño. Cuatro migraciones nuevas, `0097_review_cycles.sql` (ciclos), `0098_payment_operations.sql` (V2-P-17), `0099_resolve_without_sale.sql` (V2-P-18) y `0100_buyer_push.sql` (V2-P-19), **solo en QA**; V2-P-15 en especificación. P03 sigue `READY_FOR_REVIEW`; P04 no autorizada |
| Piezas nuevas reutilizables | `register_payment` + `operation-key.ts` (abono idempotente); la pregunta de `ReviewDialog`; `ResolveWithoutSaleDialog` + el disparador de la `0099`; `device-owner.ts` + `PushOwnerGuard` + `push_delivery_check` (push sin cruzar cuentas). [`ARCHITECTURE.md`](ARCHITECTURE.md) §13.7 |
| Evidencias | `build/purchase-sales-v2/p03-cierre/` (generador de reversos, codemod, registros de pruebas, capturas) |

**Trampas nuevas.**

| Trampa | Qué hacer |
|---|---|
| `create_payment` ya **no** se llama desde la API | Usa `register_payment` con un `p_operation_id` nuevo; en pruebas, `p_confirm_new: true` si registras dos abonos iguales seguidos |
| Devolver una boleta de una compra con el pago avisado | Ya no se puede con `seller_process_buyer_request`: usa `seller_resolve_without_sale` (en pruebas, `resolverSinVenta` con «cancelación acordada») |
| Borrar líneas de compra en una limpieza | Antes, `delete from buyer_line_resolutions where request_id = any(…)` (la llave es `restrict`) |
| `String.replace` con `$$` en el texto de reemplazo | Escribe `$`: usa una función como reemplazo (pasó con la `0100`) |
| La base habitual sigue en la `0096` | Las `0097`–`0100` esperan **una** autorización; con la app nueva y la base vieja, registrar un abono falla (`register_payment` no existe) |

## 1.000000 Sesión anterior — Corrección de I-234 y decisiones pendientes, 2026-12-01 por la tarde (D-284)

| Campo | Contenido |
|---|---|
| Resultado | **I-234 resuelta en local** con la `0096` (QA y base habitual): claves por acontecimiento, el primer recordatorio por ciclo de revisión, ninguna marca sin su aviso y el escalamiento del mismo día actualizado. P03 sigue `READY_FOR_REVIEW`; P04 no autorizada |
| Decisiones pendientes | Explicadas en [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md), Parte 2: dos compras históricas sin aviso, la secuencia de recordatorios por ciclo, V2-P-17, V2-P-18, V2-P-15 y V2-P-19. **Ninguna implementada** |
| Evidencias | `build/purchase-sales-v2/habitual-0096/` (respaldo, ensayo, reverso, marcas históricas) y `build/purchase-sales-v2/p03-revision/` |

**Trampas nuevas.**

| Trampa | Qué hacer |
|---|---|
| La base habitual está en la **`0096`** | El respaldo para volver atrás es `build/purchase-sales-v2/habitual-0096/` |
| Una prueba que provoca un fallo con un disparador y una tarea programada de QA que corre cada minuto | Instala el fallo **antes** de vencer la compra: si no, la tarea puede procesarla primero (I234-04, -05, -07) |
| `data ->> 'day' day` en SQL | `day` necesita `as` como alias |
| Las pruebas I-234 con el reverso aplicado | Fallan 8 de 9 a propósito; después, `npm run qa:migrate` |

## 1.00000 Sesión anterior — Preparación de la revisión de P03, decisiones y estabilización, 2026-12-01 (D-283)

| Campo | Contenido |
|---|---|
| Resultado | **P02 y P02.1 `VERIFIED`** (aprobación del dueño). Arquitectura de P03 **aprobada**; P03 sigue **`READY_FOR_REVIEW`**; **P04 no autorizada**. La `0094` y la `0095` están en la **base habitual** (respaldo probado, ensayo previo, consecuencias escritas antes: `build/purchase-sales-v2/habitual-0095/LEEME.md` y `CONSECUENCIAS.md`). **V2-P-20 aprobado** sin cambios de código (V2-D-70) y con la prueba del vendedor a cargo (`NE-11`) |
| Correcciones | `RealtimeSyncProvider` se une con **replay** desde `readAt` —la hora del servidor tomada con `syncReadAt()` al principio del layout— (RT25, V2-D-72); `SyncCoordinator` no pide nada **sin conexión** (`canRefresh`, RT12, V2-D-73). Pruebas: `configuracion-cobro:470` (`exact`) y `:744` (sin animaciones) —V2-D-74— |
| Hallazgo | **I-234**: la clave del aviso de compra vencida no lleva la compra (un comprador recibe solo el primero) y el escalamiento del mismo día marca compras sin contarlas. Fijado en `NE-12`. Propuesta, sin aplicar |
| Propuestas | [`PRE_PRODUCTION_PROPOSALS.md`](PRE_PRODUCTION_PROPOSALS.md): I-234, `V2-P-17`, `V2-P-18`, `V2-P-15`, `V2-P-19`, con orden y dependencias, y las preguntas al dueño (§6). **Ninguna migración nueva** |
| Verificación | Unitarias **2.601**; `verify` ✅; base `purchase-v2` 58/58; E2E completa **1.173/1.176** (I-227, I-148, I-164, conocidos); producción **72/72** de las suites afectadas e I-227 0/32; `checkout-v22` 10/10. Detalle: `docs/TEST_RESULTS.md` |
| Evidencias | `build/purchase-sales-v2/habitual-0095/` (respaldo, estados, ensayo, integridad) y `build/purchase-sales-v2/p03-revision/` (registros de las pruebas) |
| Pendiente | La revisión manual del dueño; sus respuestas a las propuestas; dispositivo físico; Notion (§2.j de `NOTION_SYNC`) |

**Trampas nuevas.**

| Trampa | Qué hacer |
|---|---|
| La base habitual **ya tiene la `0095`**: sus trabajos programados corren cada minuto y cada cinco | Nada que ver una vez y desaparecer: la compra S24SK9C escala sola hacia las 18:26 del 01-12 si no se resuelve. Para probar plazos, usa QA y mueve el reloj **allí** (`HANDOFF` global §1.a) |
| Un `RealtimeSyncProvider` sin `readAt` se une sin replay | Quien monte uno nuevo le pasa `readAt={syncReadAt()}` tomado **antes** de leer nada en su layout o página. No relees la pantalla al unirte: rompe las pruebas que cuentan consultas (I-199, I-200) |
| `getByText('Pausado')` encuentra también «…quedó pausado.» | Para una insignia, `{ exact: true }` |
| Medir geometría justo después de `setViewportSize` cae dentro de la animación del menú (200 ms) | `page.emulateMedia({ reducedMotion: 'reduce' })` |
| `docker exec` contra la habitual | Solo lectura y dentro de transacciones que terminan en `ROLLBACK`; lo que escribe, en la copia aislada o en QA |

## 1.0000 Sesión anterior — P03: Realtime Sync, Notification Engine y Help Engine, 2026-11-30 (D-280, D-281, D-282)

| Campo | Contenido |
|---|---|
| Resultado | **P02.1 aprobada por el dueño (`VERIFIED`)**, con sus observaciones técnicas abiertas. **P03 implementada en local, `READY_FOR_REVIEW`.** Lo que confirma una persona se ve de inmediato en la pantalla de la otra, sin recargar; el comprador tiene bandeja de avisos; hay segundo recordatorio y escalamiento por recuentos; y un Help Engine con registro y cinco niveles |
| Dónde está descrito | [`ARCHITECTURE.md`](ARCHITECTURE.md) §13: auditoría, elección técnica, contrato de la señal, matriz de eventos y de avisos, y **cómo integrar un módulo nuevo** en cada motor. `CLAUDE.md` §34.6 manda comprobar estos motores antes de crear nada |
| Decisiones | Del dueño: [`DECISIONS.md`](DECISIONS.md) §0.i. **D-280, D-281, D-282**; BR-Y92..BR-Y109. Mías: V2-D-56 a V2-D-69. Pendientes del dueño: `V2-P-15`, `V2-P-17`, `V2-P-18`, **`V2-P-19`** y **`V2-P-20`** |
| Migraciones | `0094` y `0095`, **solo en QA**. La base habitual sigue en la `0093`: con el código de P03 funciona, sin sincronización automática ni avisos del comprador (los canales se rechazan y se deja de insistir; la bandeja no aparece) |
| Verificación | Unitarias **2.591/2.591** (135 archivos; 64 nuevas); `verify` ✅ (`tsc`, lint 0 errores, `next build`); base **1.799 de 1.800 + 1 omitida** (72 archivos) —el fallo, una colisión de números al azar en `seller-isolation`, ajena a P03 y repetida 3 de 3—, con el bloque de P03 **17/17**; E2E nueva `realtime-sync` **18/18**, también contra una compilación de producción; E2E completa **1.169 de 1.175**: cuatro fallos conocidos —I-227, I-148 (dos) y `pausa-publicacion:185`, que exige el commit (después del commit `fc6f16f`: **4/4**)— y **dos de `configuracion-cobro` que no se reprodujeron** en cinco repeticiones (I-233). 98 capturas, 0 desbordes, 0 errores de consola. |
| Evidencias | `build/purchase-sales-v2/p03/` (sin versionar): `capturas/`, `capturas-e2e/`, `latencia-e2e-dev.json`, `latencia-e2e-prod.json`, los registros de cada corrida y `tools/` |
| Pendiente | La revisión del dueño; aplicar la `0094` y la `0095` a la base habitual **con su autorización**; `V2-P-19` y `V2-P-20`; dispositivo físico; Notion |

**Trampas nuevas de P03.**

| Trampa | Qué hacer |
|---|---|
| Una señal de Realtime **no lleva datos** y no se le añaden | Si una pantalla necesita un dato, lo lee al refrescarse. Añadir un campo a la señal es saltarse la RLS |
| `role="status"` ya lo usan la barra de selección múltiple y el panel de plazos | Una región viva nueva va con `aria-live`, **sin** `role="status"`: dos en la misma pantalla rompieron 20 pruebas |
| Ninguna función propia se abre a `anon` (I-020) | Por eso quien mira un catálogo sin sesión no tiene canal |
| Cada migración termina con su «Nota de reversion» | `catalog.test.ts` lo exige; y cada función que la aplicación llama se declara en su lista |
| Los bloques `.catalog-theme {` de `globals.css` los lee una prueba de color | No cambies su selector. Un panel portalizado lleva él mismo `.catalog-theme.catalog-panel` (`useCatalogSurfaceClass`) |
| La librería de Realtime se carga con `import()` dentro del efecto | No la importes arriba: entra en el JavaScript inicial de todas las pantallas |
| Los avisos del comprador salen de **disparadores diferidos** | En una prueba de base que hace `begin … rollback` no aparecen: se evalúan al confirmar |
| En una compilación de producción Next precarga enlaces | Una prueba que cuente solicitudes RSC debe ignorar las que llevan `next-router-prefetch` |
| `npm run verify` deja `.next` con la dirección de producción | Para servir producción en local contra QA: `node build/purchase-sales-v2/p03/tools/prod-local.mjs build` y `… start` |
| Las capturas de `tools/visual.spec.ts` crean compras en QA | `qa:reset` antes de una suite de navegador |

## 1.00 Sesión anterior — P02.1 Final Refinement V2.2, Checkout & Seller Experience, 2026-11-30 (D-279)

| Campo | Contenido |
|---|---|
| Resultado | **Implementada en local, `READY_FOR_REVIEW`** (sin migración). Comprador: el **Checkout Layout** —Selección · Tu cuenta · Pago— igual con sesión y sin ella; login, registro, recuperación y activación dentro de «Tu cuenta»; «Continuar al pago», única acción que reserva, con la revalidación de precio y disponibilidad; «Realiza tu pago» en el mismo layout. Vendedor: resumen por contenedor, Ticket Card en tres zonas, menú de la boleta anclado / hoja inferior, encabezado con la fecha y el plazo |
| Referencia visual | `designs/Rifas_Experience_V2_2/` (fuera de Git) para lo intervenido; V2.1 para revisión, éxito y compartir |
| Patrones | [`ARCHITECTURE.md`](ARCHITECTURE.md) §12 (cómo reutilizar el Checkout Layout, etapas y transiciones, el momento de la reserva) |
| Decisiones | Del dueño: [`DECISIONS.md`](DECISIONS.md) §0.h. **D-279**, BR-Y87..BR-Y91. Mías: V2-D-45 a V2-D-55. Pendientes sin cambios: `V2-P-17` (I-229) y `V2-P-15`, antes de producción |
| Verificación | Unitarias **2.527/2.527**; base **1.783 + 1 omitida**; `verify` ✅; E2E completa **1.151/1.152** (el fallo, I-148, anterior). Detalle: [`PHASE_STATUS.md`](PHASE_STATUS.md) y `docs/TEST_RESULTS.md`, «P02.1 Final Refinement V2.2» |
| Evidencias | `build/purchase-sales-v2/p02.1/v2.2/` (sin versionar): prototipo y app con el mismo ancho, en siete anchos; `tools/datos.mts` y `tools/capture.mts`; [`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md) §9; matriz en [`TEST_MATRIX.md`](TEST_MATRIX.md) §11 |
| Revisión final preparada (2026-11-30) | Las cinco verificaciones de I-231 con E2E (`checkout-v22`, 10/10) y un defecto corregido: con la sesión vencida, reservar llevaba a «Algo no salió bien…»; ahora lleva a «Tu cuenta». Análisis de devolver con el pago declarado: I-232, `V2-P-18` (`DECISIONS` §2.b), sin aplicar. Entorno: base habitual en la `0093` con `dev:local` |
| Pendiente | La revisión del dueño; `V2-P-18` (I-232); I-231 (lo que queda); dispositivo físico; Notion (§2.h de `NOTION_SYNC`) |

**Trampas nuevas de V2.2.**

| Trampa | Qué hacer |
|---|---|
| «Tu cuenta» sin sesión vive en `/catalogo/{slug}/carrito/cuenta`; con sesión, en `/comprador/carritos/{id}?cuenta=lista|activada` | `checkoutPaths` (`buyers/checkout/stage.ts`) es la única fuente de esas direcciones |
| La etapa la decide la sesión que lee el servidor | `?listo=` y `?cuenta=` solo eligen el título; no los uses para autorizar nada |
| `CartSteps` y `CartSubmitPanel` ya no existen | `CheckoutSteps` y `CheckoutPayButton` |
| Las capturas usan los datos de `tools/datos.mts` y crean cuentas y compras en QA | `qa:reset` antes de cualquier suite de navegador |
| El menú de la boleta es un Popover (≥ 768) o una Sheet (teléfono), portalizados | En una prueba, búscalo con `getByRole('dialog', { name: 'Opciones de la boleta' })`, no dentro de la boleta |

## 1.0 Sesión anterior — P02.1, Seller Experience Refinement, 2026-11-29; revisión preparada el 2026-11-30

**2026-11-30 (D-278):** el dueño resolvió `V2-P-16` (§0.g): la flecha de BR-X09 sustituye al enlace de texto en las
tres tareas, con destino de contexto y aviso de salir sin guardar (`TaskBackButton`, `BackButton` en `mode="context"`,
`leave-guard.ts`; ARCHITECTURE §11.1.b). I-229 se analizó: necesita la migración `0094` (`V2-P-17`, sin aplicar). El
entorno de revisión está en la base habitual con `dev:local`; cómo revisarlo, en §1.a del `HANDOFF` global.

| Campo | Contenido |
|---|---|
| Resultado | **P02.1 implementada en local, `READY_FOR_REVIEW`** (D-277, **sin migración**): «Confirmar venta», «Revisa la venta», «¡Venta confirmada!», «Compartir boletas» y «Registrar abono» con los patrones nuevos, sobre la misma transacción de siempre. P02 sigue en `READY_FOR_REVIEW` y P01 en `VERIFIED` |
| Referencia visual | `designs/Rifas_Seller_Experience_V2_1/` (fuera de Git, V2-P-10); prevalece sobre los HTML de P02 en estas pantallas |
| Patrones | [`ARCHITECTURE.md`](ARCHITECTURE.md) §11: qué se reutilizó, extendió, refactorizó y creó, dónde se usa y cómo reutilizarlo |
| Decisiones | Del dueño: [`DECISIONS.md`](DECISIONS.md) §0.f y §0.g. D-277 y D-278. Mías: V2-D-33 a V2-D-44. **Pendiente: `V2-P-17`** (I-229, antes de producción) |
| Verificación | Unitarias **2.493/2.493** (129 archivos); base **1.783 + 1 omitida** (72 archivos, sin cambio de esquema); `verify` ✅; E2E completa **1.142/1.147**: un fallo lo provocó P02.1 en una prueba —la línea de recuentos de la revisión—, corregido y repetido **3/3**; los otros tres son anteriores (I-179, I-148, I-164) y se repitieron. Detalle en `TEST_RESULTS`, «P02.1» |
| Evidencias | 74 capturas de la aplicación con el código final (0 desbordes, 0 errores de consola), 14 del prototipo y 28 de las pruebas de navegador, en `build/purchase-sales-v2/p02.1/` (sin versionar); registro en `VISUAL_VALIDATION.md` §8.4 y matriz de los 15 escenarios en `TEST_MATRIX.md` §10 |
| Pendiente | Aprobación visual y funcional del dueño; `V2-P-17` (I-229, reintento del abono); I-230; pruebas en dispositivo físico; Notion (§4) |
| Git | `feature/portal-comprador`. Un commit local, «feat(v2): P02.1 — Seller Experience Refinement…»; su hash está en el reporte de la fase. Sin push |

**Antes:** P00 `VERIFIED` (`90e0b6e`, `c07e66a`); P01 `VERIFIED` (`06a4de4`, `6a1ba3f`); P02 en revisión (`849a6d1`,
`a4d72ec`; la `0092` y la `0093` en la base habitual desde D-276, `ce7987d`).

## 2. Trampas y precondiciones

| Trampa | Qué hacer |
|---|---|
| **Hay dos pilas locales de Supabase** (D-271): la **habitual** (`Rifas`), con los datos de revisión del dueño, y la de **QA** (`RifasQA`), desechable. Mismos puertos: nunca a la vez | `npm run qa:status` dice cuál corre. Todo lo que reinicia, siembra o prueba va contra QA: `qa:start` → `qa:reset` → pruebas → `qa:stop` |
| **La habitual está en la `0096` desde el 2026-12-01** (D-284; la `0094` y la `0095` con D-283; antes, `0093` con D-276 y `0091` con D-273) | Se aplicaron con autorización del dueño y un respaldo nuevo probado: `build/purchase-sales-v2/habitual-0096/` (y, para la `0094`/`0095`, `habitual-0095/` con `CONSECUENCIAS.md`). **Una migración nueva tampoco llega sola**: cada una necesita su autorización y el mismo procedimiento. No se reinicia ni se siembra |
| De la `0091` a la `0096`, en QA **y en la habitual** | La `0094` y la `0095` desde D-283; la `0096` desde D-284. Producción sigue en la `0084` |
| `qa:reset` y `qa:migrate` copian `supabase/migrations/` **del árbol de trabajo** | Una migración a medio escribir se aplica. La línea base de navegador y de rendimiento de P00 se tomó, sin querer, con la `0091` ya aplicada (`docs/TEST_RESULTS.md`, P01) |
| No editar `src/` con una E2E en curso | `next dev` recarga en caliente dentro de la suite |
| Cambios sin commit del dueño: `next.config.ts`, `DesignFix.txt`, `PublicarProduccion.txt`, `prueba-abono.csv`, `designs/` | No tocarlos, no añadirlos a un commit de V2. `designs/` contiene los prototipos y **no está en Git** (V2-P-10) |
| `.next` después de `npm run verify` | Lleva la dirección de **producción** (`.env.local`). Para servir en local, `npm run dev:local` |
| El portal del comprador | Solo existe con `RIFAS_BUYER_PORTAL=on` **y** la bandera `buyer_portal`. `npm run dev` (sin `:local`) apunta a producción: no usarlo para V2 |
| Glosario | Para el comprador, **compra**; para el vendedor sigue siendo **solicitud** hasta P02. Los nombres internos —`buyer_requests`, `/comprador/solicitudes/…`— **no** se renombran |
| Las etiquetas del vendedor para las seis etapas | Son una propuesta ([`ARCHITECTURE.md`](ARCHITECTURE.md) §4.2). **No** están en `constants.ts`: se aprueban antes de escribirlas |
| `buyer_request_state` | Sigue intacta: «Carritos» y sus pruebas dependen de sus cuatro valores. La etapa nueva es `buyer_request_stage` |
| Un pago declarado | Su apartado tiene `expires_at = 'infinity'`. Toda lectura nueva que enseñe un vencimiento debe usar el de la compra (`buyer_requests.expires_at`), como `seller_ticket_reservations` |
| Pruebas de base de la compra | `purchase-v2.test.ts` apaga al terminar el catálogo de vendedor1 y borra sus cuentas de prueba. Para revisar a mano después: `npx tsx scripts/seed-buyer-demo.ts --local` |
| Enlaces vivos | `/comprador/boletas?vendedor=&rifa=&vigencia=current`, `/comprador/solicitudes/{id}`, `/comprador/carritos?catalogo=`, `/seller/carritos/{id}`: se conservan. `/comprador/solicitudes` redirige a «Mis boletas» |
| Venta sin abono | Está permitida y debe seguir estándolo; el prototipo la bloquea |
| Coincidencia por teléfono | El celular no está verificado: nunca se usa para unir un comprador con un cliente sin que el comprador acepte |
| Una función nueva que la aplicación llama | Hay que declararla en la lista de `tests/db/catalog.test.ts` (I-078), con su motivo. En P01 se olvidó y solo lo vio la suite de base **completa**: `npm run test:db` entera se corre antes de cerrar, no solo el archivo nuevo |
| `back-navigation.spec.ts:127` | Pierde el clic una de cada tres o cuatro veces, también con el código anterior a P01 (I-227). No es una regresión de V2; si cae en la completa, se repite aislada y se anota la tasa |
| Migraciones | Nuevas desde `0092`; nunca editar `0085`–`0091` una vez en un commit; nunca contra Supabase remoto |
| Producción | V2 no se publica: I-219 sigue abierta |
| Las pantallas de P02.1 tienen **tres vistas en una dirección** (`/seller/carritos/{id}`): la tarea, el éxito y compartir | Las cambia `RequestShareCoordinator` (`useSaleTask().setView`). El éxito vive en el cliente y sobrevive a `router.refresh()`; no lo saques del árbol |
| «Registrar abono» pinta **siempre** `InstallmentTask` cuando hay cliente | Si el abono paga el último saldo, la página recargada no tiene boletas con saldo: un componente distinto en su lugar borraría la confirmación (se vio y se corrigió en P02.1) |
| Los campos de dinero del editor guardan **lo escrito** y lo reformatean al salir («120000» → «120.000») | En una prueba, compara con la cifra con punto si el campo ya perdió el foco |
| Datos visuales de P02.1 | `build/purchase-sales-v2/p02.1/tools/datos.mts` (compras sintéticas en QA) y `app-capture.mts` / `app-flows.mts` (capturas); el prototipo, `ref-capture.mjs`. Solo contra la pila de QA. Después, `qa:reset` antes de la E2E: las suites exigen una base recién sembrada |

## 3. Antes de seguir después de P04

1. `git status --short --branch` y `git log --oneline -5`: la base es el commit de P04.
2. Leer este archivo, [`PHASE_STATUS.md`](PHASE_STATUS.md) (P04) y, en `docs/`, D-293 y I-239..I-241.
3. Nada se aplica a la base habitual sin la autorización del dueño; con ella, la `0101`–`0104` llevan respaldo, restauración comprobada y ensayo completo (`CLAUDE.md` §38: tocan dinero y permisos).
4. Docker arriba, `npm run qa:start` y `npm run qa:reset` para cualquier prueba. Nunca reiniciar la habitual.

## 3.00 Lo que se pidió antes de empezar P04 (histórico)

1. `git status --short --branch` y `git log --oneline -5`: la base es el commit de P03.
2. Leer [`MASTER_PLAN.md`](MASTER_PLAN.md) §4 P04, [`ARCHITECTURE.md`](ARCHITECTURE.md) §13, [`TEST_MATRIX.md`](TEST_MATRIX.md) y este archivo.
3. Confirmar con el dueño lo pendiente: `V2-P-15`, `V2-P-17`, `V2-P-18`, `V2-P-19`, `V2-P-20` y el estado de P02.
4. Docker arriba, `npm run qa:start` y `npm run qa:reset`. Nunca reiniciar la habitual.
5. Línea base: `npm run verify`, `npm run test:db` y la E2E completa; las intermitentes conocidas están en I-148 e I-227.

## 3.0 Lo que se pidió antes de empezar P03 (histórico)

1. `git status --short --branch` y `git log --oneline -5`: confirmar que la base es el commit de P02.
2. Leer [`MASTER_PLAN.md`](MASTER_PLAN.md) §4 P03, [`ARCHITECTURE.md`](ARCHITECTURE.md) §2.3, §5.4, §6 y §10.3, y este archivo.
3. Preguntar al dueño lo que P03 necesita: **`V2-P-15`** (compras de un vendedor suspendido) y los plazos del segundo recordatorio y del escalamiento (V2-P-13 quedó aprobado en su dirección, sin cifras).
4. Docker arriba, `npm run qa:start` y `npm run qa:reset`. Nunca reiniciar la habitual.
5. Línea base de P03: `npm run test:db` y la E2E de `notifications`, `push`, `compra-v2` y `ventas-pendientes`.
6. Leer en el código, antes de escribir: `src/features/notifications/`, `src/features/push/`, `buyer_notify_payment_report` (0091), `process_due_payment_reviews` (0091) y el motor de recordatorios de pago (0052), que es el patrón a reutilizar.

## 4. Notion

**Sin sincronizar.** Las páginas de la raíz «Rifas» abren por enlace, sin sesión, y no se pudo escribir. Los textos
listos para llevar a la página de la especificación V2 —la sección 16, de P00, y la 17, de P01— están en
[`NOTION_SYNC.md`](NOTION_SYNC.md). Quien tenga acceso de escritura los copia, comprueba el resultado y anota la fecha
allí.

## 5. Siguiente acción exacta (2026-12-03, después de P04)

1. **El dueño decide** cuándo revisar a mano. Por su encargo, **esa revisión no se preparó**: no hay recorrido escrito
   para ella todavía, y nada de P04 se da por verificado ni autoriza producción hasta que él lo confirme.
2. Para revisar con sus datos hace falta su autorización para aplicar la `0101`–`0104` a la base habitual (§3,
   punto 3). Sin ella, lo de V2-P-15 y P04 solo existe en QA.
3. Lo que sigue antes de producción (conciliación del 2026-12-03, [`PHASE_STATUS.md`](PHASE_STATUS.md), «Conciliación»):
   I-228, I-229 (1), I-232 e I-233 (1) **ya están implementados y probados en QA** —la `0098`–`0100`, también en la base
   habitual—; les falta la revisión del dueño y, al push del comprador, una entrega real en un teléfono (§5.0000, «Avisos
   en el teléfono»). Ninguno es un defecto sin resolver. **UX Evolution no se empieza** sin su autorización.
4. **Trampa:** la primera frase de una fila de `KNOWN_ISSUES` puede ser historia. Desde la conciliación, las filas
   de I-228, I-229, I-232 e I-233 empiezan por «Estado vigente»; antes de repetir un pendiente, contrástalo con las
   migraciones y las pruebas.

## 5.0000 Siguiente acción (anterior, 2026-12-02)

1. **Última revisión local del dueño**, con sus datos, en la base habitual ya en la `0100` (`npm run dev:local`):

| # | Qué probar | Dónde | Qué debe pasar |
|---|---|---|---|
| 1 | **Un abono y el reintento de la misma operación** | Vendedor → un cliente con saldo → «Registrar abono» → «Revisar y confirmar» → «Registrar abono» y, **enseguida, F5**. Después, vuelve a abrir el abono de ese cliente, escribe exactamente lo mismo y confirma | En «Mis pagos» hay **un solo** abono: si el primero ya se había guardado, el reintento devuelve ese mismo y no registra otro |
| 2 | **El aviso de duplicado** | Registra un abono y, antes de 10 minutos, otro con el mismo valor, cliente y boleta | «¿Es un nuevo abono?», con el anterior y su hora; «Volver a editar» no guarda nada; «Ver abono anterior» lleva a la ficha del cliente |
| 3 | **Un segundo abono legítimo del mismo valor** | En esa misma pregunta, «Registrar otro abono» | Se registra el segundo; la boleta suma los dos y su saldo baja |
| 4 | **Una compra resuelta sin venta** | Comprador: comprar y «Enviar comprobante por WhatsApp». Vendedor: «Ventas pendientes» → la compra → «Opciones de la boleta» | No aparece «Devolver al catálogo»; «Resolver sin venta» → «Acordamos cancelarla» pide **solo** el motivo y «No recibí dinero por esta boleta»; la consecuencia se ve junto a los botones; la boleta vuelve al catálogo y el comprador lee su compra cancelada |
| 5 | **La boleta protegida mientras hay dinero por devolver** | Otra compra con el pago avisado → «Resolver sin venta» → «Recibí dinero y lo voy a devolver» | Pide el motivo y «Revisé mis cuentas y el dinero sí llegó»; la boleta queda con «Devolución de dinero pendiente», **no** vuelve al catálogo, no hay ningún pago nuevo y el comprador lo lee en su compra y en su campana |
| 6 | **La liberación tras la resolución externa** | El menú de esa boleta → «Confirmar que devolviste el dinero» | El diálogo se llama así y pide **solo** «Cómo devolviste el dinero»; al confirmar, la boleta vuelve al catálogo y el comprador lee que se le devolvió |
| 7 | **Avisos y sincronización** | Comprador y vendedor en dos ventanas a la vez durante 4–6 | Cada cambio aparece en la otra pantalla **sin recargar**, y la campana de cada uno suma su aviso una sola vez |

**Los diálogos, en tres tamaños**: en 4–6, prueba el teléfono, la tableta y el computador (en el navegador, las
herramientas de desarrollo → modo dispositivo). La consecuencia y los dos botones tienen que verse siempre enteros.

**Avisos en el teléfono (push): no se pueden probar con esta configuración.** Rifas no envía nada a un teléfono sin:

| Falta | Dónde |
|---|---|
| Las claves VAPID (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`; `VAPID_SUBJECT` opcional) | `.env.local` (hoy no están: la sección «Avisos en este dispositivo» del comprador no aparece) |
| El secreto del despachador (`PUSH_DISPATCH_SECRET`) y, en el vault de la base, `push_dispatch_url` y `push_dispatch_secret` | `.env.local` y la base habitual (`.env.example` dice cómo) |
| Un contexto seguro | El computador, en `http://localhost:3000`; un teléfono en la red local, solo por **HTTPS** (`build/https-iphone/`) |
| Un dispositivo compatible | Android con Chrome; iPhone con iOS 16.4 o posterior y Rifas **instalada** en la pantalla de inicio |

Hasta entonces, lo comprobado son la cola, la propiedad de cada suscripción y la entrega con un envío simulado, en las
pruebas automáticas (`tests/db/push-*.test.ts`, `tests/unit/push-*.test.ts`): **ningún aviso real ha llegado a un
teléfono.**

**El reloj de los ciclos (escalar desde el tercero) se prueba solo en QA**, con el procedimiento de mover plazos del
relevo de D-283: en tu base habitual no se mueven fechas.

2. **Su respuesta al contrato simplificado de V2-P-15** ([`PENDING_DECISIONS.md`](PENDING_DECISIONS.md), Parte 4). Con su
   aprobación, se implementa con la migración pequeña de la especificación (§6), primero en QA.
3. **P04 no se empieza sin su autorización.**

## 5.000 Siguiente acción (anterior, 2026-12-01, por la noche)

1. **Esperar UNA autorización del dueño** para aplicar `0097`..`0100` a la base habitual ([`PENDING_DECISIONS.md`](PENDING_DECISIONS.md), Parte 3, n.º 1).
2. Con ella, como en la `0096`: respaldo nuevo de la habitual (volumen, volcado lógico, sumas), restauración comprobada en
   una copia, las cuatro migraciones primero sobre la copia (ya ensayadas sobre la copia de `habitual-0096`: sin cambio
   de datos ni avisos; `build/purchase-sales-v2/p03-cierre/ensayo/`), después sobre la habitual, y `npm run dev:local`.
3. **Última revisión local del dueño** (con sus datos, tras el paso 2):

| # | Qué probar | Dónde | Qué debe pasar |
|---|---|---|---|
| 1 | Registrar un abono y, enseguida, el mismo otra vez | Vendedor → un cliente con saldo → «Registrar abono» | La segunda vez, «¿Es un nuevo abono?» con el anterior; «Registrar otro abono» lo registra; «Volver a editar» no guarda nada |
| 2 | Una compra con el pago avisado → «Opciones de la boleta» | Comprador: comprar y «Enviar comprobante por WhatsApp»; vendedor: «Ventas pendientes» → la compra | No aparece «Devolver al catálogo»; aparece «Resolver sin venta», con «Acordamos cancelarla» y «Recibí dinero y lo voy a devolver» |
| 3 | «Recibí dinero y lo voy a devolver» | El diálogo | La boleta queda con «Devolución de dinero pendiente»; el comprador lo lee en su compra y en su campana; ningún pago nuevo |
| 4 | «Confirmar que devolviste el dinero» | El menú de esa boleta | Pide qué pasó y la referencia; la boleta vuelve al catálogo; el comprador lee que se le devolvió el dinero |
| 5 | «No encuentro el pago» y después «Resolver sin venta» | La compra | Aparecen también «No encontré el pago» y «El comprobante no es válido», cada uno con sus confirmaciones |
| 6 | Avisos en el teléfono del comprador | Comprador → «Mi cuenta» → «Avisos en este dispositivo» | Solo con claves VAPID configuradas en local y la app instalada en iPhone; sin claves la sección no aparece |
| 7 | Ciclos de revisión (reloj) | **Solo en QA**: el procedimiento de mover plazos del relevo de D-283 | Tras un reenvío, el ciclo nuevo repite primer y segundo recordatorio y escalamiento; desde el tercer ciclo escala enseguida |

**Ninguna migración más sin su autorización. P04 no se empieza sin su autorización.** V2-P-15 espera su contrato.

## 5.00 Siguiente acción (anterior, 2026-12-01, por la tarde)

Esperar la revisión manual del dueño de P03 y sus respuestas a las seis decisiones de la Parte 2 (hecho: aprobada y
resueltas, D-289).

## 5.0 Siguiente acción (anterior, 2026-11-30)

Esperar la revisión del dueño de P03 y sus respuestas: si autoriza aplicar la `0094` y la `0095` a la base habitual
para revisarla a mano, `V2-P-17` (I-229), `V2-P-18` (I-232), `V2-P-19` (push del comprador), `V2-P-20` (plazos) y si
P02 pasa a `VERIFIED`. Cómo revisarla: §1.a de [`HANDOFF.md`](../HANDOFF.md) global, «Revisión manual de P03».
**P04 no se empieza sin su autorización.**
