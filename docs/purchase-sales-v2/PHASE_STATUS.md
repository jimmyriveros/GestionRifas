# V2 — Estado de las fases

Estados posibles: `NOT_STARTED` · `IN_PROGRESS` · `BLOCKED` · `READY_FOR_REVIEW` · `VERIFIED`.
`VERIFIED` solo cuando no quedan pruebas críticas pendientes ni discrepancias importantes sin resolver, **y el dueño
revisó la fase**.

| Fase | Nombre | Estado | Fecha | Bloqueos |
|---|---|---|---|---|
| P00 | Auditoría y preparación | **VERIFIED** | 2026-11-29 | — |
| P01 | Experiencia unificada del comprador | **VERIFIED** | 2026-11-29 | — (aprobada por el dueño tras su prueba manual; pruebas físicas pendientes, abajo) |
| P02 | Experiencia unificada del vendedor | **VERIFIED** | 2026-12-01 | — (**aprobación funcional formal del dueño**, D-283; sus problemas conocidos, riesgos financieros y pruebas físicas siguen abiertos) |
| P02.1 | Seller Experience Refinement + **Final Refinement V2.2** (Checkout & Seller Experience) | **VERIFIED** | 2026-11-30 | — (**aprobada por el dueño** tras sus pruebas funcionales y visuales, y confirmado el 2026-12-01 —V2.1 y V2.2—; sus observaciones técnicas, pruebas físicas y problemas conocidos **siguen abiertos**, abajo) |
| P03 | Motores transversales y automatización | **READY_FOR_REVIEW** (motores y bloques A–D del cierre **aprobados** por el dueño) | 2026-12-02 | — (`0094`–**`0100`** en QA y en la base habitual; **a la espera de la última revisión local del dueño** y de autorizar la **`0101`**–**`0104`** de V2-P-15 y P04, **solo en QA**, D-292 y D-293) |
| P04 | QA integral y estabilización — **correcciones finales, seguridad y estabilización** (encargo del 2026-12-03) | **READY_FOR_REVIEW**, solo en QA | 2026-12-03 | — (`0102`–`0104` solo en QA, D-293; la revisión manual del dueño, **sin preparar** por encargo; producción no autorizada) |

---

## P00 — Auditoría y preparación

| Campo | Registro |
|---|---|
| Objetivo | Entender la situación real antes de implementar V2 |
| Alcance | Auditoría y planificación. **Sin funcionalidad, sin migraciones, sin tocar la base local** |
| Fecha | 2026-11-29 |
| Estado | **`VERIFIED`** (2026-11-29): el dueño aprobó la dirección de la auditoría, resolvió las cinco decisiones que bloqueaban P01 y pidió, antes de cerrarla, la pila de QA y las pruebas de referencia; las dos están hechas. Resultado: **apto** |
| Cambios realizados | Solo documentación |
| Archivos modificados | Nuevos: `docs/purchase-sales-v2/` (nueve documentos, con `NOTION_SYNC.md`). Ajustados: `CLAUDE.md`, `AGENTS.md`, `docs/HANDOFF.md`, `docs/PHASE_STATUS.md`, `docs/DECISIONS.md` (D-270), `docs/KNOWN_ISSUES.md` (I-224), `docs/TEST_RESULTS.md` |
| Componentes reutilizados | No aplica. La matriz está en [`ARCHITECTURE.md`](ARCHITECTURE.md) §2: 19 capacidades del comprador, 10 del vendedor y 8 transversales clasificadas |
| Componentes nuevos | Ninguno |
| Migraciones | Ninguna. Última existente: `0090`; siguiente libre: `0091` |
| Decisiones | D-270 (dónde vive V2); **D-271 (la pila de QA)**; V2-D-01 a V2-D-18 (mías); **las cinco decisiones del dueño del 2026-11-29** ([`DECISIONS.md`](DECISIONS.md) §0.b); siguen pendientes V2-P-04, 06, 07, 09 a 13 |
| Pruebas ejecutadas | `npm run verify`; y, al cerrar, sobre la pila de QA: `npm run test:db` y la E2E del recorrido de compra y venta |
| Resultados | ✅ `verify`: `tsc`, lint 0 errores y 2 advertencias (las de siempre), **125 archivos y 2.455 unitarias**, `next build`. ✅ `test:db`: **71 archivos, 1.745 pruebas + 1 omitida**. ⚠️ E2E del recorrido: **233/234**; el fallo es `busqueda-navegacion.spec.ts:91`, de la primera compilación (I-075), y aislado pasa 3/3: **anterior a V2 y de la prueba, no del producto**. Detalle: `docs/TEST_RESULTS.md`, «P00 … cierre» |
| Evidencias | Recorrido de los dos prototipos ([`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md) §7); lectura completa de la especificación de Notion; tres inventarios de solo lectura (comprador, vendedor, base) contrastados con el código en sus hallazgos críticos; estado de la base local consultado en solo lectura |
| Bloqueos | Ninguno |
| Próxima acción | P01, autorizada por el dueño en la misma resolución |

### Los seis puntos de `CLAUDE.md` §34.3

1. **Funcionalidades implementadas:** ninguna (fase de auditoría).
2. **Pruebas y resultados:** los de la tabla. Sin errores encontrados ni corregidos en el código.
3. **Migraciones:** ninguna nueva. Existentes del recorrido: `0085` (portal del comprador), `0086` (catálogo interno
   de un número), `0087` (filtro de solicitudes pendientes), `0088` (cuentas de pago por solicitud), `0089` (boleta
   promocional), `0090` (estado del portal de un cliente).
4. **Variables de entorno:** sin cambios. V2 depende de las del portal: `RIFAS_BUYER_PORTAL=on` (la pone
   `dev:local`) y la bandera `buyer_portal` de la base (la enciende `seed:local`).
5. **Problemas reales que permanecen:** los riesgos R-01 a R-22 de [`DECISIONS.md`](DECISIONS.md) §4; I-219, I-220
   e I-223 siguen abiertas; I-224 nueva (sin tope de reservas por comprador).
6. **Qué revisar antes de empezar P01:** [`HANDOFF.md`](HANDOFF.md) §3.

### Cierre de P00 (2026-11-29, después de la resolución del dueño)

| Requisito del dueño | Hecho |
|---|---|
| Registrar las cinco decisiones | [`DECISIONS.md`](DECISIONS.md) §0.b; reglas en `docs/BUSINESS_RULES.md` al implementar P01 |
| Respaldo verificado de la base habitual, recuperable en un entorno desechable | `build/purchase-sales-v2/respaldo-base-habitual/`: 77 tablas, **0 diferencias** al recuperarlo en QA |
| Entorno de QA aislado, reutilizando lo que existe | D-271: segunda pila con su volumen; mismas pruebas y scripts, sin tocar ninguno de sus puertos |
| Protecciones contra producción, remoto y la base habitual | `local-stack-guard.ts`; probadas contra la habitual: las cuatro órdenes se niegan y la base queda intacta |
| Pruebas de base pendientes | 71 archivos, 1.745 + 1 omitida |
| Pruebas de navegador de referencia | 233/234 del recorrido; el fallo, anterior y de la prueba |
| Documentar comandos y procedimientos | `docs/TESTING.md` §2.a; `CLAUDE.md` §34.1 |
| Notion | Sin acceso de escritura: [`NOTION_SYNC.md`](NOTION_SYNC.md) |

### Lo que P00 no hizo, y por qué

| No hecho | Razón |
|---|---|
| ~~`test:db` y E2E de referencia~~ | **Hechas al cerrar**, sobre la pila de QA |
| Medir tiempos de respuesta | Necesita una base sembrada con un comprador de contraseña conocida |
| Recorrer la aplicación actual en el navegador | La auditoría salió del código; entrar habría escrito sesiones en la base de revisión |
| Consultar producción | Fuera del alcance |
| Frames de V2 en Figma | No existen; la referencia visual son los HTML |

---

## P01 — Experiencia unificada del comprador

| Campo | Registro |
|---|---|
| Objetivo | La nueva experiencia del comprador, sin romper la operación vigente del vendedor |
| Alcance | [`MASTER_PLAN.md`](MASTER_PLAN.md) §4 P01, sus ocho bloques. **Fuera:** «Ventas pendientes» y el editor de pago del vendedor (P02), ayuda y avisos del comprador (P03), producción |
| Fecha | 2026-11-29 |
| Estado | **`READY_FOR_REVIEW`**: implementada y probada en local; pasa a `VERIFIED` cuando el dueño la revise. Resultado propuesto: **apto con observaciones** (abajo) |
| Cambios realizados | Para el comprador, una solicitud es una **compra** con seis etapas derivadas (BR-Y46). «Mis boletas» es su centro: resumen, compras en proceso, cerradas hace poco y boletas confirmadas por vendedor y compra (BR-Y56), con una tarjeta de boleta que dice solo lo que su estado necesita (BR-Y57). «Continuar al pago» lleva a «Realiza tu pago» (BR-Y53): total, cuentas del vendedor (BR-Y54) y «Enviar comprobante por WhatsApp», que **declara** el pago sin mover dinero (BR-Y47) y protege las boletas durante el plazo de revisión —24 h, configurable por rifa— (BR-Y48); vencido, «Requiere atención», un recordatorio y nada se libera solo (BR-Y49). Una compra sin pago vence sola y se puede reintentar (BR-Y50); el comprador cancela solo en «Pendiente de pago» (BR-Y51); hay límites contra el abuso (BR-Y52); una boleta con saldo ofrece «Realizar un abono» (BR-Y55). Navegación de tres secciones (BR-Y58). El Dueño fija el plazo de revisión en la ficha de la rifa |
| Archivos modificados | `supabase/migrations/0091_…`, `supabase/recovery/0091_a_0090.sql`; `src/features/buyers/*` (cuatro componentes y tres módulos nuevos; `BuyerHeader`, `BuyerTicketCard`, `copy`, `rules`, `queries` ampliados; tres componentes retirados); las rutas de `src/app/(comprador)/comprador/(portal)/`; `src/features/buyer-requests/` (plazo de revisión); `lib/constants.ts`, `notifications/text.ts`, `push/messages.ts`, `types/database.types.ts`; pruebas en `tests/{db,unit,e2e}`; `eslint.config.mjs`, `.prettierignore`. Lista completa: `git show --stat` del commit de P01 |
| Componentes reutilizados | [`ARCHITECTURE.md`](ARCHITECTURE.md) §9.1: `buyer_submit_cart`, apartados públicos, `seller_process_buyer_request`, `buyer_cart_merge`, `PaymentAccountCard`, `useClipboard`, `PaymentProgressBar`, `PaymentStatusBadge`, `TicketNumbers`, `ReservationCountdown`, `CatalogRefreshOnFocus`, `ConfirmDialog`, `Notice`, `BuyerFilters`, `BuyerLinkProposals`, el diálogo de la reserva, `notifications` y `push_outbox` |
| Componentes nuevos | `PurchaseStatus` (insignia, héroe, etapas, ayuda), `PurchaseControls` (declarar, cancelar, reintentar), `PurchaseHome` (resumen, tarjeta de compra, grupos), `PayableAccounts`; `purchase-status.ts`, `purchase-queries.ts`, `purchase-actions.ts`; `buyer_payment_reports` y las funciones de `DATA_MODEL` §4.32 |
| Migraciones | **`0091_purchase_experience_v2_buyer.sql`**, en la pila de QA y, desde el 2026-11-29 con autorización del dueño, en la base local habitual (D-273). Reverso ensayado: `supabase/recovery/0091_a_0090.sql` |
| Decisiones | Del dueño: D01 a D05 ([`DECISIONS.md`](DECISIONS.md) §0.b). **D-272**. Mías: V2-D-12 y V2-D-14 a V2-D-24. Pendientes: V2-P-04, 06, 07, 09 a 13 y **V2-P-14** (nueva) |
| Pruebas ejecutadas | `npm run verify`; `npm run test:db`; E2E completa; las suites nuevas; el reverso de la migración; rendimiento antes y después; comparación con los dos prototipos |
| Resultados | `verify` ✅ (127 archivos, **2.477** unitarias; lint 0 errores; compilación). `test:db` ✅ **72 archivos, 1.772 + 1 omitida** (primera pasada, 1.771: una lista de la prueba sin actualizar). E2E completa ⚠️ **1.129/1.134**: cinco fallos de pantallas que P01 no tocó —I-090, I-148, I-222, **I-227** (nueva; con el código anterior falla más) y `pausa-publicacion:185`, que exige la migración en un commit: después del commit `06a4de4`, **4/4**—. Suites nuevas: base **27/27**, E2E **21/21**. Reverso de la `0091`: ensayado. Detalle en `docs/TEST_RESULTS.md`, «P01» |
| Evidencias | 84 capturas en `build/purchase-sales-v2/p01/capturas/` (doce pantallas, siete anchos); [`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md) §6 y §7; registros en `build/purchase-sales-v2/` (fuera de Git) |
| Bloqueos | Ninguno |
| Próxima acción | Revisión del dueño. **P02 no se empieza sin su autorización**; conviene resolver antes V2-P-04, 06, 07 y 14 |

### Observaciones de P01

| # | Observación | Dónde |
|---|---|---|
| 1 | El vendedor todavía ve la compra en «Carritos», con sus cuatro estados; una con el pago declarado le aparece como «Nueva» con la reserva hasta el fin de la revisión | I-226 (1); P02 |
| 2 | Nada se probó en un teléfono físico: WhatsApp real, teclado en pantalla, lector de pantalla | `TESTING.md` §4.24 |
| 3 | El rendimiento se midió en modo desarrollo. «Mis boletas» hace tres lecturas donde hacía una | `TEST_RESULTS.md` |
| 4 | Las compras en proceso de un vendedor que se desactiva se quedan sin quien las resuelva | V2-P-14, I-226 (12) |
| 5 | «Requiere atención» no escala si el vendedor no la resuelve | V2-P-13 |
| 6 | Los límites contra el abuso son fijos y por comprador y vendedor | I-224, V2-P-12 |
| 7 | Los textos legales provisionales siguen diciendo «solicitudes» | I-226 (7) |
| 8 | Notion sin sincronizar | [`NOTION_SYNC.md`](NOTION_SYNC.md) §2.b |

### Los seis puntos de `CLAUDE.md` §34.3

1. **Funcionalidades implementadas:** las de «Cambios realizados», reglas BR-Y46 a BR-Y58.
2. **Pruebas y resultados:** los de la tabla. Errores encontrados y corregidos durante la fase: catorce, enumerados en `docs/TEST_RESULTS.md`, «P01», §e. Los que más importan: tres diferencias de composición con el prototipo de tablet y PC; un texto que prometía protección cuando el vendedor ya no está (V2-P-14); y `catalog.test.ts`, que no conocía las once funciones nuevas y solo se vio al correr la suite de base completa.
3. **Migraciones:** `0091` (nueva): la declaración de pago y su plazo de revisión, la cancelación del comprador, la
   etapa visible, las lecturas de «Mis boletas», las cuentas para pagar o abonar, la declaración de un abono, los
   límites contra el abuso y cuatro avisos del vendedor. Anteriores del recorrido: `0085` a `0090`, sin tocar.
4. **Variables de entorno:** sin cambios. Sigue haciendo falta `RIFAS_BUYER_PORTAL=on` (la pone `dev:local`) y la
   bandera `buyer_portal` (la enciende `seed:local`).
5. **Problemas reales que permanecen:** I-226 (nueva), I-224 (acotada), I-227 (nueva: una prueba de navegador que
   pierde el clic, anterior a P01), I-219, I-220 e I-223; los riesgos abiertos de
   [`DECISIONS.md`](DECISIONS.md) §4.
6. **Qué revisar antes de empezar P02:** [`HANDOFF.md`](HANDOFF.md) §3.

### Revisión local de P01 (2026-11-29, D-273)

P01 **sigue en `READY_FOR_REVIEW`**. Para que el dueño la revise con sus datos:

| Campo | Registro |
|---|---|
| Qué se hizo | La `0091` se aplicó a la **base local habitual**, autorizada por el dueño, con un respaldo físico probado en un entorno aislado. La aplicación local quedó arriba contra esa base |
| Resultado | Respaldo restaurado: **0 diferencias** en 145 líneas de estado. Migración: solo las cinco diferencias previstas; ninguna tabla de datos cambió. Esquema idéntico al de una base recién migrada. Dinero, boletas, clientes, compradores y Auth, iguales. Detalle en `docs/TEST_RESULTS.md` |
| Respaldo | `build/purchase-sales-v2/habitual-0091/` (fuera de Git): volumen de la base, volcado lógico, roles, sumas y `LEEME.md` con la recuperación |
| No se hizo | Ninguna suite de base ni de navegador, ninguna siembra y ninguna operación comercial sobre la habitual |
| Decisiones | `V2-P-14`: dirección aprobada, implementación propuesta ([`SAFE_DEACTIVATION.md`](SAFE_DEACTIVATION.md)). Las nueve pendientes, explicadas en [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md) |
| Próxima acción | La revisión manual del dueño y sus decisiones. **P02 no se empieza sin su autorización** |

### Cierre de P01 (2026-11-29, D-274)

| Campo | Registro |
|---|---|
| Aprobación | **El dueño probó P01 a mano en su base local habitual y aprobó funcionalmente la experiencia del comprador**, con una mejora de usabilidad |
| Mejora | Tras «Enviar comprobante por WhatsApp» la pestaña queda en el detalle de la compra, solo si la declaración se registró; «Por confirmar» dice «¿Qué sucede ahora?», su primera etapa es «Pago reportado» y sus acciones son Volver a Mis boletas, Escribirle al vendedor y Ver instrucciones de pago (BR-Y67) |
| Desactivación segura | Implementada antes de P02, como autorizó: migración **`0092`**, BR-Y59 a BR-Y66. Detalle en `docs/DATA_MODEL.md` §4.33 y `docs/SECURITY.md` §4.34 |
| Pruebas | `verify` ✅ (2.487 unitarias); `test:db` ✅ 72 archivos, 1.779 + 1; E2E del comprador y del personal ✅; reverso de la `0092` ensayado. Detalle en `docs/TEST_RESULTS.md`, «Cierre de P01» |
| Fidelidad visual | 84 capturas regeneradas en los siete anchos; «Por confirmar» revisada en teléfono y PC |
| **Pendiente, sin ocultar** | Pruebas físicas: WhatsApp real en iPhone y Android —también que al volver la pestaña esté en el detalle—, teclado en pantalla y lector de pantalla. Rendimiento con compilación de producción (P04). La `0092` no está en la base habitual. `V2-P-15` |
| Migraciones | `0091` (QA y habitual) y `0092` (**solo QA**) |

## P02 — Experiencia unificada del vendedor

| Campo | Registro |
|---|---|
| Objetivo | La experiencia del vendedor sobre la compra del catálogo, conservando la transacción y la integridad financiera |
| Alcance | [`MASTER_PLAN.md`](MASTER_PLAN.md) §4 P02. **Fuera:** ayuda, avisos del comprador, segundo recordatorio y escalamiento (P03); protección de reintento de los abonos (R-04, P04); producción |
| Fecha | 2026-11-29 |
| Estado | **`VERIFIED`** (2026-12-01, D-283): el dueño aprobó formalmente P02 en lo funcional —todas sus pruebas manuales funcionaron—. Antes, `READY_FOR_REVIEW`. Sus observaciones (abajo) **siguen abiertas** |
| Cambios realizados | «Ventas pendientes» con su contador (BR-Y68, BR-Y69); el editor de pago —todas pagadas, monto global repartido por igual, monto por boleta, estado derivado— (BR-Y71, BR-Y72); una confirmación atómica con resumen y venta sin abono (BR-Y73); el cliente resuelto solo (BR-Y74); excepciones por boleta y «No encuentro el pago» con reenvío del comprador (BR-Y70, BR-Y75); refresco al volver en las dos partes (BR-Y76); sin «Mis ventas» (BR-Y77); cuentas para abonar con el catálogo cerrado y límites en una política (BR-Y78) |
| Archivos modificados | `supabase/migrations/0093_…`, `supabase/recovery/0093_a_0092.sql`; `src/features/buyer-requests/` (`payment-editor.ts`, `sales-copy.ts`, `SalePaymentEditor.tsx`, `ClientChooser.tsx`, consultas y acción); `src/app/(protected)/seller/carritos/` y `seller/layout.tsx`; `src/components/layout/` (`NavBadge`, las tres barras); lado del comprador para la marca de atención; avisos; tipos; pruebas |
| Componentes reutilizados | [`ARCHITECTURE.md`](ARCHITECTURE.md) §10.1 |
| Componentes nuevos | `SalePaymentEditor`, `NavBadge`, `payment-editor.ts`, `sales-copy.ts`; seis funciones de base |
| Migraciones | **`0093_purchase_experience_v2_seller.sql`**, solo en QA. Reverso ensayado |
| Decisiones | Del dueño: [`DECISIONS.md`](DECISIONS.md) §0.d. **D-275**. Mías: V2-D-26 a V2-D-32. Pendiente: `V2-P-15` |
| Pruebas ejecutadas | `npm run verify`; `npm run test:db`; E2E completa; las suites nuevas; el reverso de la migración; comparación con los dos prototipos |
| Resultados | `verify` ✅ (`tsc`; lint 0 errores y las 2 advertencias de siempre; **2.505** unitarias en 129 archivos; `next build`). `test:db` ✅ **72 archivos, 1.783 + 1 omitida**, sobre `qa:reset`. E2E completa ❌ **1.145/1.147** → las dos explicadas: `ventas-por-fecha:163`, un tope fijo de la prueba (corregido, 18/18), y `pausa-publicacion:185`, que exige la migración en un commit (repetida después del commit `849a6d1`: **4/4**). I-090, I-148, I-222 e I-227 pasaron esta vez. Suites nuevas: `purchase-v2` 38/38, `payment-editor` 18, `ventas-pendientes` 6/6 y `ventas-pendientes-movil` 2/2. Reverso `0093_a_0092.sql` ✅ 0 diferencias |
| Evidencias | 28 capturas en `build/purchase-sales-v2/p02/capturas/`; [`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md) |
| Bloqueos | Ninguno |
| Próxima acción | Revisión del dueño. **P03 no se empieza sin su autorización** |

### Observaciones de P02

| # | Observación | Dónde |
|---|---|---|
| 1 | El registro de abonos de siempre sigue sin protección de reintento | I-229 (1), R-04 |
| 2 | Sin segundo recordatorio ni escalamiento; sin avisos al comprador | P03 |
| 3 | Las compras de un vendedor que sigue suspendido no tienen quién las resuelva | I-228, `V2-P-15` |
| 4 | Nada probado en un dispositivo físico | `TESTING.md` §4.26 |
| 5 | Ni la `0092` ni la `0093` están en la base habitual del dueño: para revisar P02 a mano hay que aplicarlas, con su autorización | D-273 |
| 6 | El rendimiento de las pantallas del vendedor no se midió | P04 |
| 7 | Notion sin sincronizar | [`NOTION_SYNC.md`](NOTION_SYNC.md) |

### Los seis puntos de `CLAUDE.md` §34.3

1. **Funcionalidades implementadas:** las de «Cambios realizados», BR-Y68 a BR-Y78.
2. **Pruebas y resultados:** los de la tabla. Errores encontrados y corregidos: los de `docs/TEST_RESULTS.md`, «P02», §b.
3. **Migraciones:** `0093` (nueva). Anteriores de V2: `0091` y `0092`.
4. **Variables de entorno:** sin cambios.
5. **Problemas reales que permanecen:** I-229 (nueva), I-228, I-227, I-224, I-219, I-220 e I-223.
6. **Qué revisar antes de empezar P03:** [`HANDOFF.md`](HANDOFF.md) §3.

### Revisión manual de P02 (2026-11-29, D-276)

| Campo | Valor |
|---|---|
| Estado de P02 | **READY_FOR_REVIEW**: sin cambios. P01 sigue `VERIFIED`, con sus pruebas físicas pendientes a la vista |
| Qué se hizo | La `0092` y la `0093` se aplicaron a la **base local habitual**, autorizadas por el dueño, con un respaldo nuevo probado en un entorno aislado. La aplicación local quedó arriba contra esa base |
| Respaldo | `build/purchase-sales-v2/habitual-0093/` (fuera de Git), con `LEEME.md` |
| Integridad | Ninguna tabla de negocio cambió salvo las tres columnas vacías de `buyer_requests`; dinero, referencias, permisos y lecturas por persona, sin diferencias. `docs/TEST_RESULTS.md` |
| Decisión del dueño | `V2-P-15`, provisional: [`DECISIONS.md`](DECISIONS.md) §0.e |
| Cambio de código | «Ventas pendientes» no pinta la paginación cuando no hay compras |
| Sin comprobar a la vista en la habitual | «Realiza tu pago», el seguimiento y el editor de pago: necesitan una compra en curso, que no se creó en los datos del dueño |
| Próxima acción | Revisión manual del dueño. **P03 no se empieza sin su autorización** |

## P02.1 — Seller Experience Refinement

| Campo | Registro |
|---|---|
| Objetivo | Llevar «Confirmar venta», la revisión, el éxito, compartir y «Registrar abono» al nivel visual de los HTML `Rifas_Seller_Experience_V2_1`, y dejar los primeros patrones reutilizables |
| Alcance | [`MASTER_PLAN.md`](MASTER_PLAN.md) §4 P02.1. **Sin migraciones.** **Fuera:** P03, el Help Engine completo, otras áreas del vendedor y del dueño, la navegación global, producción |
| Fecha | 2026-11-29 |
| Estado | **`READY_FOR_REVIEW`**: implementada y probada en local; pasa a `VERIFIED` solo con la aprobación visual y funcional del dueño. Resultado propuesto: **apto con observaciones** |
| Cambios realizados | Ticket Card con el **precio de venta siempre visible** (BR-P14); el editor de montos con los montos por boleta como única fuente, «Pago total», «Marcar todas como pagadas», «Repartir un pago» temporal y exacto, y errores que no pierden lo escrito (BR-Y79, BR-Y80); «Revisa la venta» con cada boleta y sus recuentos (BR-Y81); «¡Venta confirmada!» y «Venta parcialmente confirmada» desde el servidor, con «Compartir boletas con el cliente» (BR-Y82); el Share Composer en dos columnas con la imagen real (BR-Y83); «Registrar abono» con el mismo editor y `create_payment`, desde una boleta (solo esa), desde el cliente y desde «Mis pagos» (BR-Y84, BR-Y85); ayuda junto al título; una compra cerrada sin «Por confirmar» |
| Archivos | `src/features/payments/editor/` (nueva), `tickets/components/TicketCard.tsx`, `clients/components/CustomerContext.tsx`, `buyer-requests/components/` (`SalePaymentEditor`, `RequestShareCoordinator`, `SaleSuccess`, `SaleShareView`), `buyer-requests/sales-copy.ts`, `payments/components/InstallmentEditor.tsx`, `payments/installment-copy.ts`, `payments/actions.ts`, `payments/queries.ts`, `promo-posters/components/PromoShareView.tsx`, las dos páginas; retirados `PaymentForm`, `PaymentAllocationCards`, `PaymentClientBanner`; pruebas en `tests/unit` y `tests/e2e` |
| Componentes | [`ARCHITECTURE.md`](ARCHITECTURE.md) §11: reutilizados, extendidos, refactorizados y nuevos |
| Migraciones | **Ninguna** |
| Decisiones | Del dueño: [`DECISIONS.md`](DECISIONS.md) §0.f y §0.g. **D-277** y **D-278** (la flecha de BR-X09, `V2-P-16`). Mías: V2-D-33 a V2-D-44. Pendiente: **`V2-P-17`** (I-229, migración `0094`, antes de producción) |
| Pruebas | Unitarias **2.493/2.493** (129 archivos); base **1.783 + 1 omitida** (72 archivos, sin cambio de esquema); `verify` ✅; E2E completa **1.142/1.147**: un fallo lo provocó P02.1 en una prueba —la línea de recuentos de la revisión—, corregido y repetido **3/3**; los otros tres son anteriores (I-179, I-148, I-164) y se repitieron. Detalle en `TEST_RESULTS`, «P02.1» |
| Evidencias | 74 capturas de la aplicación con el código final (0 desbordes, 0 errores de consola), 14 del prototipo y 28 de las pruebas de navegador, en `build/purchase-sales-v2/p02.1/` (sin versionar); registro en `VISUAL_VALIDATION.md` §8.4 y matriz de los 15 escenarios en `TEST_MATRIX.md` §10 |
| Revisión preparada (2026-11-30) | La flecha de BR-X09 en las tres tareas (D-278): unitarias **2.506/2.506**, `verify` ✅, las 17 suites afectadas en verde tras repetir 4 (`TEST_RESULTS`, «Preparación de la revisión manual de P02.1»). El entorno, en la base habitual (`0093`) con `dev:local`, comprobado sin escribir datos: 0 diferencias en 14 tablas |
| Bloqueos | Ninguno |
| Próxima acción | Revisión del dueño. **P03 no se empieza sin su autorización** |

### Observaciones de P02.1

| # | Observación | Dónde |
|---|---|---|
| 1 | ~~Volver con texto, como el HTML, contradice BR-X09~~ **Resuelta el 2026-11-30:** la flecha de BR-X09 (D-278) | `V2-P-16` |
| 2 | El registro de abonos sigue sin reintento seguro: ante una respuesta perdida se pide revisar los pagos antes de repetir. **Analizado:** necesita una migración; propuesta sin aplicar | I-229 (1), R-04, R-23, `V2-P-17` |
| 7 | La paginación de «Ventas pendientes» dice «solicitud» y la pestaña de una compra cerrada, «Confirmar venta»: anteriores, de P02 | I-230 |
| 3 | La comparación con los HTML es de composición y medidas, no de píxeles | R-24, `VISUAL_VALIDATION` §8 |
| 4 | Nada probado en un dispositivo físico: teclado en pantalla con la barra inferior, WhatsApp real, lector de pantalla | `TESTING.md` §4.27 |
| 5 | La prueba de navegador de la rebaja depende de que el vendedor de la suite tenga margen en la rifa sembrada: hoy lo tiene y pasa; si no, se omite sola | `TEST_MATRIX` §10 |
| 6 | Notion sin sincronizar | [`NOTION_SYNC.md`](NOTION_SYNC.md) §2.g |

### Los seis puntos de `CLAUDE.md` §34.3

1. **Funcionalidades implementadas:** las de «Cambios realizados», reglas BR-P14 y BR-Y79 a BR-Y86, y BR-X09 en las tareas (D-278).
2. **Pruebas y resultados:** los de la tabla; los errores encontrados y corregidos están en `docs/TEST_RESULTS.md`, «P02.1».
3. **Migraciones:** ninguna. Las de V2 siguen siendo `0091`, `0092` y `0093`.
4. **Variables de entorno:** sin cambios.
5. **Problemas reales que permanecen:** I-229 (con su propuesta, `V2-P-17`), I-230, I-228, I-227, I-224, I-219, I-220 e I-223; `V2-P-15` antes de producción.
6. **Qué revisar antes de empezar P03:** [`HANDOFF.md`](HANDOFF.md) §3.

## P02.1 Final Refinement V2.2 — Checkout & Seller Experience

| Campo | Registro |
|---|---|
| Objetivo | Un checkout continuo para quien compra —con sesión y sin ella— y el refinamiento del vendedor que pidió el dueño tras probar P02.1 (resumen, boleta, menú, encabezado) |
| Alcance | [`MASTER_PLAN.md`](MASTER_PLAN.md) §4 «P02.1 — Final Refinement V2.2». **Sin migraciones.** **Fuera:** P03, la evolución global del dueño y del vendedor, producción |
| Fecha | 2026-11-30 |
| Estado | **`READY_FOR_REVIEW`** dentro de P02.1: implementado y probado en local; queda a la espera de la aprobación final del dueño |
| Cambios realizados | **Comprador:** `CheckoutLayout` con los tres pasos en `/catalogo/{slug}/carrito`, la nueva `/catalogo/{slug}/carrito/cuenta`, `/comprador/carritos/{id}` (y `?cuenta=lista|activada`), `/comprador/ingresar` con la sesión vencida y `/comprador/solicitudes/{id}/pago`; «Tu cuenta» con los formularios de siempre dentro del paso; «Revisa tu correo» y la comprobación al volver a la pestaña; activación en otro dispositivo; «Continuar al pago» con el cambio de precio y las boletas no disponibles (BR-Y87..BR-Y89). **Vendedor:** `TaskLayout` por contenedor; `TicketAllocationCard` en tres zonas; `TicketOptionsMenu` (Popover / Sheet); `PurchaseTimePanel` y la fecha de la compra (BR-Y90, BR-Y91) |
| Componentes | [`ARCHITECTURE.md`](ARCHITECTURE.md) §12 |
| Migraciones | **Ninguna** |
| Decisiones | Del dueño: [`DECISIONS.md`](DECISIONS.md) §0.h. **D-279**. Mías: V2-D-45 a V2-D-55 |
| Pruebas | Unitarias **2.527/2.527** (132 archivos; +21 nuevas); base **1.783 + 1 omitida** (72 archivos, sin cambio de esquema); `verify` ✅; las 15 suites E2E afectadas en verde tras ajustar selectores (8 + 3 + 1 fallos, todos de las pruebas, ninguno del producto); E2E completa **1.151/1.152** —el fallo es I-148, repetido 2/3 con su firma de siempre—. Detalle en `docs/TEST_RESULTS.md`, «P02.1 Final Refinement V2.2» |
| Evidencias | 144 capturas de la app (17 escenarios × 7 anchos y estados extra) y 24 en tema oscuro (0 desbordes, 0 errores de consola) y las del prototipo con el mismo ancho, en `build/purchase-sales-v2/p02.1/v2.2/`; [`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md) §9; [`TEST_MATRIX.md`](TEST_MATRIX.md) §11 |
| Bloqueos | Ninguno |
| Próxima acción | Revisión del dueño. **P03 no se empieza sin su autorización** |

### Observaciones de V2.2

| # | Observación | Dónde |
|---|---|---|
| 1 | Registro sin activación (Escenario F) no es alcanzable con la configuración real | I-231 (1) |
| 2 | El cambio de precio se detecta con una lectura antes de reservar | I-231 (2), V2-D-47 |
| 3 | ~~Sin E2E dedicadas para activación en otra pestaña u otro navegador, precio cambiado y sesión vencida~~ **Cubiertas el 2026-11-30** (`checkout-v22`, 10/10); al probarlo se corrigió un defecto de la sesión vencida antes de reservar | I-231, `TEST_MATRIX` §11 |
| 6 | Devolver al catálogo con el pago declarado no está protegido (anterior a V2.2): análisis y propuesta, sin aplicar | I-232, `V2-P-18`, `DECISIONS` §2.b |
| 4 | Notion abre por enlace pero sus apartados de §17 están plegados: la fuente funcional fue el encargo y el `LEEME.md` | `NOTION_SYNC` §3 |
| 5 | Nada probado en dispositivo físico | I-231 (6) |

### Los seis puntos de `CLAUDE.md` §34.3

1. **Funcionalidades implementadas:** las de «Cambios realizados»; BR-Y87 a BR-Y91.
2. **Pruebas y resultados:** `docs/TEST_RESULTS.md`, «P02.1 Final Refinement V2.2».
3. **Migraciones:** ninguna. Las de V2 siguen siendo `0091`, `0092` y `0093`.
4. **Variables de entorno:** sin cambios.
5. **Problemas reales que permanecen:** I-231, I-232 (`V2-P-18`), I-229 (`V2-P-17`), I-230, I-228, I-227, I-224, I-219, I-220 e I-223; `V2-P-15` antes de producción.
6. **Qué revisar antes de empezar P03:** [`HANDOFF.md`](HANDOFF.md) §3.

### Aprobación de P02.1 (2026-11-30, encargo «RIFAS — P03»)

| Campo | Registro |
|---|---|
| Aprobación | **El dueño hizo personalmente las pruebas funcionales y visuales de P02.1 Final Refinement —Checkout & Seller Experience V2.2—, todas satisfactorias, y aprobó la experiencia funcional y visual.** P02.1 pasa a **`VERIFIED`** |
| Lo que su aprobación NO cierra | Lo dijo expresamente: no considerar resuelto ningún problema solo por su aprobación visual |
| Observaciones técnicas que siguen abiertas | I-229 (1) / `V2-P-17` (reintento seguro de abonos; necesita migración y autorización); I-232 / `V2-P-18` (devolver con el pago declarado); I-228 / `V2-P-15` (compras de un vendedor que deba seguir suspendido); I-230 (dos textos); I-231 (lo que V2.2 dejó); R-24 (la comparación con los HTML fue de composición y medidas, no de píxeles) |
| Pruebas físicas pendientes | WhatsApp real en iPhone y Android; teclado en pantalla con la barra inferior; lector de pantalla; el menú de compartir del teléfono (`docs/TESTING.md` §4.24 a §4.27) |
| Otros pendientes | Rendimiento con compilación de producción de las pantallas del vendedor (P04); Notion sin sincronizar; `designs/` fuera de Git (V2-P-10) |
| Pruebas de autenticación posteriores a V2.2 | Las registradas: `checkout-v22.spec.ts`, 10/10 (activación en otra pestaña y en otro navegador, precio cambiado, sesión vencida antes y después de reservar). **No hay registro de otras**: el registro sin activación (Escenario F) sigue sin poder probarse con la configuración real |

## P03 — Motores transversales y automatización

| Campo | Registro |
|---|---|
| Objetivo | Tres capacidades compartidas: Rifas Realtime Sync, Rifas Notification Engine y Rifas Help Engine, más los recordatorios y el escalamiento de V2-P-13 |
| Alcance | Encargo «RIFAS — P03» ([`DECISIONS.md`](DECISIONS.md) §0.i). **Fuera:** P04, rediseños globales, módulos financieros, producción, `V2-P-17` y `V2-P-18` (necesitan autorización) |
| Fecha | 2026-11-30 |
| Estado | **`READY_FOR_REVIEW`**: implementada y probada en local; pasa a `VERIFIED` cuando el dueño la revise. Resultado propuesto: **apto con observaciones** |
| Cambios realizados | **Realtime Sync:** señal sin datos publicada por la base tras cada operación confirmada; canal privado por persona autorizado en la base; `SyncScope`, `RealtimeSyncProvider`, `SyncCoordinator`; borradores protegidos (BR-Y92..BR-Y97). **Avisos:** bandeja del comprador sobre la misma campana; ocho avisos del comprador, dos del personal y del vendedor; enlaces profundos; «Compra confirmada» con el pago de cada boleta (BR-Y98, BR-Y99, BR-Y104, BR-Y109). **Recordatorios:** segundo recordatorio, escalamiento por recuentos y marca de la compra vencida (BR-Y100..BR-Y103). **Ayuda:** registro tipado, cinco niveles, 18 ayudas iniciales y dos centros de ayuda (BR-Y105..BR-Y108) |
| Archivos | `supabase/migrations/0094_realtime_sync.sql`, `0095_notification_engine_v2.sql` y sus reversos; `src/features/realtime/` (nueva), `src/features/help/` (nueva), `src/app/api/realtime/token/`; `src/features/notifications/` (bandeja compartida, textos, bandeja del comprador); `src/features/push/messages.ts`; `AppShell`, `UserMenu`, `BuyerHeader`, `CheckoutLayout`, `TaskLayout`, `SalePaymentEditor`, `InstallmentEditor`, `PurchaseStatus`; las pantallas que declaran su alcance; `globals.css` (una regla); pruebas en `tests/{unit,db,e2e}`. Retirado: `CatalogRefreshOnFocus` (ahora `SyncScope`) |
| Componentes | [`ARCHITECTURE.md`](ARCHITECTURE.md) §13 |
| Migraciones | **`0094`** y **`0095`**, **solo en la pila de QA**. Reversos ensayados: `supabase/recovery/0095_a_0094.sql` y `0094_a_0093.sql`. **No aplicadas a la base habitual** (necesitan la autorización del dueño y el procedimiento de D-273) |
| Decisiones | Del dueño: [`DECISIONS.md`](DECISIONS.md) §0.i. **D-280, D-281, D-282.** Mías: V2-D-56 a V2-D-69. Pendientes nuevas: **`V2-P-19`** (push del comprador) y **`V2-P-20`** (plazos del seguimiento). Siguen: `V2-P-15`, `V2-P-17`, `V2-P-18` |
| Pruebas | Unitarias **2.591/2.591** (135 archivos; 64 nuevas); `verify` ✅ (`tsc`, lint 0 errores, `next build`); base **1.799 de 1.800 + 1 omitida** (72 archivos) —el fallo, una colisión de números al azar en `seller-isolation`, ajena a P03 y repetida 3 de 3—, con el bloque de P03 **17/17**; E2E nueva `realtime-sync` **18/18**, también contra una compilación de producción; E2E completa **1.169 de 1.175**: cuatro fallos conocidos —I-227, I-148 (dos) y `pausa-publicacion:185`, que exige el commit (después del commit `fc6f16f`: **4/4**)— y **dos de `configuracion-cobro` que no se reprodujeron** en cinco repeticiones (I-233). 98 capturas, 0 desbordes, 0 errores de consola. |
| Latencia | Del servidor confirmado al cambio visible, 20 abonos seguidos, en local: **mediana 357 ms, p95 376 ms** en modo desarrollo; **mediana 268 ms, p95 287 ms** con compilación de producción. Detalle y condiciones en `docs/TEST_RESULTS.md` |
| Evidencias | 98 capturas (7 anchos; Catalog, Light y Dark; 0 desbordes, 0 errores de consola) en `build/purchase-sales-v2/p03/capturas/`; 9 de las pruebas de navegador en `capturas-e2e/`; latencias en `latencia-e2e-*.json`; registros de cada corrida en la misma carpeta (sin versionar). [`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md) §10; [`TEST_MATRIX.md`](TEST_MATRIX.md) §12 |
| Bloqueos | Ninguno |
| Próxima acción | Revisión del dueño. **P04 no se empieza sin su autorización** |

### Observaciones de P03

| # | Observación | Dónde |
|---|---|---|
| 1 | **El comprador no recibe avisos en el teléfono**; su bandeja interna sí | I-233 (1), `V2-P-19` |
| 2 | Los plazos del segundo recordatorio y del escalamiento (24 h y 48 h) son una propuesta | `V2-P-20`, V2-D-58 |
| 3 | El escalamiento al **vendedor a cargo** no tiene prueba propia: se probó el caso del Dueño y el Administrador | `TEST_MATRIX` §12.2 |
| 4 | Realtime evalúa la autorización al unirse; el corte de un acceso revocado se hace en la publicación | I-233 (3), `SECURITY` §4.36 |
| 5 | Sin probar contra el Realtime del proyecto remoto, con carga ni en dispositivos físicos | I-233 (4) |
| 6 | En la prueba simultánea, solo RT03 mueve **las dos** partes por su pantalla; en las demás, una parte actúa con su sesión real por la API | `TEST_MATRIX` §12 |
| 7 | El reintento seguro de abonos sigue sin resolver y necesita una migración autorizada | I-229 (1), `V2-P-17` |
| 8 | Devolver con el pago declarado sigue igual; ahora se comunica | I-232, `V2-P-18` |
| 9 | En modo desarrollo, un clic inmediato en una fila se pierde a veces (I-227); con P03 también en la lista del personal. Con compilación de producción: 0 de 32 | I-227, `TEST_RESULTS` |
| 10 | Notion abrió por enlace pero no cargó su contenido en esta sesión: se trabajó con la documentación local | [`NOTION_SYNC.md`](NOTION_SYNC.md) §3 |

### Los seis puntos de `CLAUDE.md` §34.3

1. **Funcionalidades implementadas:** las de «Cambios realizados»; BR-Y92 a BR-Y109.
2. **Pruebas y resultados:** `docs/TEST_RESULTS.md`, «P03»; los errores encontrados y corregidos están ahí.
3. **Migraciones:** `0094` (Realtime Sync: publicación de señales, autorización de canales, diez disparadores) y `0095` (bandeja del comprador, avisos, recordatorios, escalamiento, dos trabajos programados). Anteriores de V2: `0091`, `0092`, `0093`.
4. **Variables de entorno:** ninguna obligatoria. Opcional: `RIFAS_REALTIME_SYNC=off` apaga el canal de tiempo real. Sigue haciendo falta `RIFAS_BUYER_PORTAL=on` (la pone `dev:local`).
5. **Problemas reales que permanecen:** I-233 (nueva), I-229 (1), I-232, I-228, I-231, I-230, I-227, I-224, I-219, I-220, I-223 e I-148.
6. **Qué revisar antes de empezar P04:** [`HANDOFF.md`](HANDOFF.md) §3.

### Preparación de la revisión de P03 (2026-12-01, D-283)

| Campo | Registro |
|---|---|
| Encargo | «RIFAS — P03 Preparación de revisión, decisiones y estabilización». Arquitectura aprobada; **P04 no autorizada**; P03 sigue `READY_FOR_REVIEW` |
| Base habitual | La `0094` y la `0095` **aplicadas**, autorizadas por el dueño: respaldo nuevo (`build/purchase-sales-v2/habitual-0095/`) restaurado en un contenedor aislado —1 diferencia, dos ejecuciones de cron posteriores al estado previo— y su volcado lógico —0 fuera de `cron`—; ensayo de las dos migraciones y de los trabajos sobre esa copia; consecuencias escritas antes de migrar; **lo ocurrido fue idéntico al ensayo**. Ninguna tabla de datos cambió al migrar; dinero, referencias, permisos, Realtime (15 personas) y campanas, sin diferencias; esquema idéntico al de una base migrada desde cero |
| Consecuencias en sus datos | 1 aviso «Tu compra venció» (un comprador con 3 compras vencidas hace menos de 24 h: I-234), 1 segundo recordatorio a Julian Vargas (S24SK9C) y **un escalamiento al Dueño y al Administrador de «Rifas Demo» hacia las 18:26 del 01-12** si nadie la resuelve antes. Nada protegido se liberó |
| V2-P-20 | Aprobado; la implementación ya coincidía (V2-D-70). Prueba nueva del vendedor a cargo (`NE-11`) |
| Correcciones | Realtime: al unirse, el canal pide por **replay** lo publicado desde que el servidor leyó la pantalla (RT25), y sin conexión no se pide nada (RT12) —V2-D-72, V2-D-73—. Pruebas: `configuracion-cobro:470` y `:744` (V2-D-74) |
| Hallazgo | **I-234**: avisos que se pierden. Propuesta sin aplicar |
| Propuestas | [`PRE_PRODUCTION_PROPOSALS.md`](PRE_PRODUCTION_PROPOSALS.md): I-234, `V2-P-17`, `V2-P-18`, `V2-P-15`, `V2-P-19`, con dependencias y prioridades. **Nada aplicado** |
| Pruebas | Unitarias **2.601/2.601**; `verify` ✅; base `purchase-v2` **58/58** dos veces (3 nuevas); E2E completa **1.173/1.176** —tres fallos conocidos y anteriores: I-227, I-148, I-164—; en producción, **72/72** de las suites afectadas e I-227 **0/32**; `checkout-v22` (I-231) 10/10. Una primera corrección de RT25 se retiró porque rompía 10 pruebas de consultas redundantes. Detalle: `docs/TEST_RESULTS.md`, «Preparación de la revisión de P03» |
| Próxima acción | La revisión manual del dueño (`HANDOFF.md` §1) y sus respuestas a `PRE_PRODUCTION_PROPOSALS.md` §6. **P04 no se empieza sin su autorización** |

### Corrección de I-234 (2026-12-01, por la tarde, D-284)

| Campo | Registro |
|---|---|
| Encargo | «Rifas — P03: Corrección I-234 y decisiones pendientes». El dueño aprobó la preparación de P03 y autorizó **solo** I-234 |
| Hecho | Migración **`0096_notification_event_dedupe.sql`**: claves por acontecimiento (incluido el primer recordatorio por ciclo, hallado en la auditoría) y ninguna marca sin su aviso; el escalamiento del mismo día actualiza su aviso. Reverso `0096_a_0095.sql`. Regla para claves futuras: [`ARCHITECTURE.md`](ARCHITECTURE.md) §13.3.1 |
| Pruebas | 9 nuevas (sin la `0096` fallan 8); `test:db` **1.811 + 1**; E2E relacionadas **43/43**; `verify` ✅; ensayo y reverso sobre una copia de la base habitual |
| Base habitual | En la `0096` con respaldo nuevo (`build/purchase-sales-v2/habitual-0096/`); sin avisos nuevos ni cambios de datos; dos compras históricas sin aviso, **no reparadas** |
| Decisiones | Explicadas para el dueño en [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md), Parte 2: las dos compras históricas, la secuencia por ciclo, V2-P-17, V2-P-18, V2-P-15 y V2-P-19 |
| Próxima acción | Revisión manual del dueño de P03 y sus respuestas. **P04 no autorizada** |

### Cierre de P03 (2026-12-01, por la noche, D-285 a D-289)

| Campo | Registro |
|---|---|
| Encargo | «RIFAS — P03 Final Closure — Notification Engine, Financial Safety & Pre-production Decisions» |
| Aprobación | **El dueño aprobó la revisión manual, funcional y visual de P03** (Realtime en los dos portales, avisos en los dos portales, Help Engine) y la corrección de I-234. Quedan explícitos: seguridad, push, dispositivos físicos y estabilización. **Producción no autorizada** |
| Decisiones | Las seis de `PENDING_DECISIONS.md`, Parte 2, resueltas ([`DECISIONS.md`](DECISIONS.md) §0.l). La 1 (dos compras históricas) **sin cambios**, como pidió |
| Bloque A | Secuencia completa por ciclo y tope contra el aplazamiento (D-285, `0097`) |
| Bloque B | V2-P-17: abono idempotente y «¿Es un nuevo abono?» (D-286, `0098`) |
| Bloque C | V2-P-18: «Resolver sin venta», casos A–H, garantía en la base (D-287, `0099`) |
| Bloque D | V2-P-19: push del comprador sin cruzar cuentas (D-288, `0100`) |
| Bloque E | V2-P-15: [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md), **sin implementar** (gate de producción) |
| Migraciones | `0097_review_cycles.sql` (ciclos), `0098_payment_operations.sql` (V2-P-17), `0099_resolve_without_sale.sql` (V2-P-18) y `0100_buyer_push.sql` (V2-P-19), con sus reversos en `supabase/recovery/`. **Solo en QA**: la base habitual sigue en la `0096` |
| Pruebas | `test:db` **73 archivos, 1.845 + 1 omitida** sobre `qa:reset`; unitarias **136 archivos, 2.617**; `verify` ✅ (lint 0 errores y las 2 advertencias de siempre; `next build`); E2E completa **1.165 ✅ / 7 ❌ / 6 sin correr** (1 h 18 min); los 7, explicados: 2 conocidos (I-227 solo en desarrollo, **33/33** sobre compilación de producción; I-148, pasa aislada), 2 pruebas que devolvían por el camino ahora cerrado (adaptadas), 1 limpieza que dejaba una operación de abono (corregida: cascada al vendedor) y su consecuencia, y la pausa (exige las migraciones en un commit); repetidos los archivos afectados sobre QA limpio, **29/29**; ensayo sobre una copia de la base habitual: las cuatro migraciones sin cambiar ningún dato ni escribir avisos, y los reversos devuelven el esquema de la `0096` |
| Estado | `READY_FOR_REVIEW`: los motores, aprobados; el cierre, a la espera de **una** autorización para la base habitual y de la última revisión local. **P04 no autorizada** |

### Última revisión local de P03 (2026-12-02, D-290)

| Campo | Registro |
|---|---|
| Encargo | «Rifas — P03: Última revisión local y simplificación de V2-P-15» |
| Aprobación | El dueño **aprobó** los resultados de los bloques A–D y el escalamiento desde el tercer ciclo (BR-Y111, `0097`) |
| Base habitual | **`0097`–`0100` aplicadas** con respaldo nuevo, restauración comprobada y ensayo sobre una copia de ese respaldo ([`DECISIONS.md`](DECISIONS.md) V2-D-92; `build/purchase-sales-v2/habitual-0100/LEEME.md`) |
| «Resolver sin venta» | Compacto: solo los campos de la decisión, una confirmación, la consecuencia junto a los botones (V2-D-93) |
| V2-P-15 | **Contrato simplificado, sin implementar** ([`V2-P-15_SPEC.md`](V2-P-15_SPEC.md), V2-D-94): una capacidad solo del Dueño, tres decisiones con la venta y la resolución de siempre, una migración pequeña cuando se apruebe |
| Migraciones | Ninguna nueva. Última: `0100`; siguiente libre: `0101` |
| Pruebas | Base habitual: respaldo restaurado **igual** salvo 3 filas del registro de pg_cron; la `0097`–`0100` sobre la copia y sobre la habitual sin cambiar **ningún** dato (dinero, boletas, compras, marcas de I-234), Realtime 15 personas y campanas sin diferencias, trabajos **0** avisos, **181/181** funciones de la aplicación presentes, esquema de la habitual **idéntico** al ensayado, reversos sin error y —sin retornos de carro— el esquema de la `0096` salvo el orden de un `GRANT`; tras aplicar, **17** ejecuciones de pg_cron sin fallos y los recuentos de avisos sin cambio. `cierre-p03` en QA **2/2**, con la consecuencia y los botones dentro de la pantalla en 375×667, 768×1024 y 1280×720; `verify` ✅ (lint 0 errores y las 2 advertencias de siempre; unitarias **136 archivos, 2.617**; `next build`). `test:db` y la E2E completa, **sin repetir**: no cambió nada de la base ni de los flujos, solo el diálogo |
| Push | **Ningún aviso real enviado a un teléfono**: faltan claves VAPID, el secreto del despachador y sus secretos en el vault, HTTPS para un teléfono en la red y un dispositivo compatible |
| Estado | `READY_FOR_REVIEW`: a la espera de la **última revisión local** del dueño (las siete rutas de [`HANDOFF.md`](HANDOFF.md) §5) y de su respuesta a V2-P-15. **P04 no autorizada** |

### V2-P-15 replanteada (2026-12-02, por la tarde)

| Campo | Registro |
|---|---|
| Encargo | «V2-P-15: Replanteamiento hacia reasignación de cartera» |
| Resultado | V2-P-15 **replanteada como traspaso de boletas** (encargo «V2-P-15: Replanteamiento hacia reasignación de cartera»): propuesta **pendiente de aprobación, sin implementar**, en [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md). Las boletas abonadas o vendidas sin abono pasan a un cliente de la cartera del nuevo vendedor; los pagos no se tocan; el cierre cuenta lo que recibió cada uno. Conflictos con BR-Z02/BR-Z03 (cierre), BR-G05/BR-G07 (ganancia), BR-G17 (rebaja), BR-G27 (tramo) y D-198, en §5. Ninguna migración escrita ni aplicada |
| Base de datos | Sin cambios. Solo lecturas sobre la base habitual para la auditoría |
| Estado | Pendiente de las once respuestas de [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md), Parte 5. **P04 no autorizada** |

### V2-P-15: contrato definitivo (2026-12-02, por la tarde)

| Campo | Registro |
|---|---|
| Encargo | «Rifas — V2-P-15: Decisiones finales de reasignación de cartera» |
| Resultado | V2-P-15 cerrada como **contrato definitivo, sin implementar** ([`V2-P-15_SPEC.md`](V2-P-15_SPEC.md)), con las decisiones del dueño (§0.n de [`DECISIONS.md`](DECISIONS.md)): primero el procedimiento excepcional para lo protegido, después el traspaso de las boletas abonadas y vendidas sin abono; ganancia **proporcional al dinero cobrado** solo en heredadas, la rebaja para quien la dio y las heredadas fuera de los tramos; las pagadas solo cambian de contacto. **Una migración**, sobre los motores de siempre. Quedan **cuatro preguntas** (§9) |
| Base de datos | Sin cambios; solo lecturas para revisar el motor de ganancias |
| Estado | A la espera de [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md), Parte 6, y de la autorización de la migración. **P04 no autorizada** |

### V2-P-15: implementada, solo en QA (2026-12-02, por la noche)

| Campo | Registro |
|---|---|
| Encargo | «RIFAS — V2-P-15: Implementación definitiva de reasignación de cartera» |
| Resultado | Las cuatro respuestas del dueño (§0.o de [`DECISIONS.md`](DECISIONS.md)) y el contrato **construido solo en QA**: [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md) §10. D-292, BR-TP01..BR-TP16, V2-D-101 a V2-D-108 |
| Base de datos | Migración **`0101`**, en QA, con su reverso ensayado. **No aplicada a la base habitual**, como pidió el dueño |
| Pruebas | `test:db` **1.862 ✅ + 1 omitida** (74/74; I-238 no se repitió), unitarias **2.654/2.654**, `verify` en verde y E2E completa **1.177/1.178 en 46 min 39 s**: el fallo, de la prueba (`orden-movil` :389, el foco de Radix), corregido y repetido aislado **111/111** |
| Estado | La última implementación funcional del cierre de P03. P03 sigue en **`READY_FOR_REVIEW`**, ahora a la espera de la revisión del dueño y de autorizar la `0101` en la base habitual. **P04 no autorizada** |

## P04 — QA integral y estabilización: correcciones finales, seguridad y estabilización (2026-12-03, D-293)

| Campo | Registro |
|---|---|
| Encargo | «RIFAS — P04 Correcciones finales, seguridad y estabilización». Manda el encargo ([`MASTER_PLAN.md`](MASTER_PLAN.md) §2): corregir lo pendiente de V2-P-15 y estabilizar **solo en QA**, sin funciones nuevas ni reglas comerciales nuevas, sin la base habitual, Supabase remoto ni producción |
| Requisitos previos | Del plan: P03 `VERIFIED`. El dueño autorizó P04 con P03 en `READY_FOR_REVIEW` |
| Resultado | **I-239** (`0102`): un vendedor sin acceso no escribe con la sesión que tenía. **I-240** (`0103`): lo propio y lo de antes, aparte, en el panel, «Mis pagos», reportes y CSV, «Mi equipo», ganancias y cierre; sin cuentas, el comprador no lee «Transfiere a…»; la marca de la heredada cabe a 320 px. **I-241** (`0104`, nueva): una pagada ya atendida no vuelve a pasar. **I-238**: corregida en la prueba. Textos de la suspensión y del traspaso. E2E `traspaso` (seis pruebas, cuatro sesiones) |
| Base de datos | `0102`, `0103` y `0104` en QA, con sus reversos ensayados. **No aplicadas a la base habitual** (sigue en la `0100`) |
| Pruebas | Regresión única al final: `test:db` **1.873 ✅ y 3 ❌, de las pruebas y corregidas; repetida sobre QA reiniciada, 1.876 ✅ y 1 omitida en 75 archivos**; `verify` en verde: tipos, lint 0 errores y 2 advertencias (las de siempre), 2.658/2.658 unitarias en 139 archivos y compilación; E2E completa **1.169 ✅, 7 ❌ y 8 sin correr en 45 min 11 s; los 7 eran de las pruebas: corregidos, los 8 archivos afectados repetidos sobre QA reiniciada (61/61) y la prueba del teclado tres veces seguidas (51/51)**. Detalle en `docs/TEST_RESULTS.md`, «P04» |
| Estado | **`READY_FOR_REVIEW`**, solo en QA. La revisión manual del dueño **no se ha preparado** —así lo pidió— y **no** está dada por hecha; producción, sin autorizar |
| Lo del plan que el encargo no pidió | La validación visual en los siete anchos, la comparación de rendimiento con compilación de producción y los 14 escenarios de los HTML (`MASTER_PLAN` §4 P04): no se hicieron en esta entrega |

### Los seis puntos de `CLAUDE.md` §34.3

1. **Funcionalidades implementadas:** ninguna nueva. Correcciones: la guarda de acceso en las escrituras del vendedor y en las columnas del perfil (I-239); las cifras propias de las heredadas (I-240); las pagadas ya atendidas (I-241); textos; aclaraciones en BR-TP03, BR-TP08, BR-TP12 y BR-TP15.
2. **Pruebas y resultados:** `docs/TEST_RESULTS.md`, «P04», con los errores encontrados —I-241, hallado por la E2E; la carrera de lectura en TR-E04; la causa de I-238— y cómo se corrigieron.
3. **Migraciones:** `0102` (guarda `require_seller_access` en cinco funciones de escritura del vendedor y `profiles_guard_api_columns`), `0103` (`collected_before_handover` en `v_seller_summary` y `v_raffle_summary`, `ticket_paid_before_handover`, `team_sales_summary` y `inherited_ticket_shares`), `0104` (`seller_handover_tickets`: qué pagada queda por pasar). Anteriores de V2: `0091`–`0101`.
4. **Variables de entorno:** ninguna nueva. Siguen `RIFAS_BUYER_PORTAL=on` (la pone `dev:local`) y, para el push real, lo que falta en local: claves VAPID, `PUSH_DISPATCH_SECRET` y los dos secretos del vault.
5. **Problemas reales que permanecen:** ninguno de I-228, I-229, I-232, I-233, I-239, I-240 e I-241 es un defecto sin resolver; lo que les falta está en «Conciliación», abajo. Siguen abiertas, sin cambios: I-235, I-236, I-237, I-231, I-230, I-227, I-224, I-219, I-220, I-223 e I-148.
6. **Qué revisar antes de seguir:** [`HANDOFF.md`](HANDOFF.md) §1, §3 y §5.

### Conciliación de pendientes (2026-12-03, por la tarde)

El reporte de P04 repitió las descripciones antiguas de `KNOWN_ISSUES` para I-228, I-229, I-232 e I-233. Se contrastaron
con el código, las funciones vigentes de la base de QA (en la `0104`) y las pruebas: **eran documentación
desactualizada, no regresiones**. Sin migraciones ni cambios de código. Pruebas enfocadas: 9 archivos de base de datos, **275/275** sobre QA recién reiniciada.

| Problema | Implementado y probado en QA | En la base habitual (`0100`) | Revisión manual del dueño | Dispositivo físico | Defecto real sin resolver |
|---|---|---|---|---|---|
| I-229 (1): el abono con clave de reintento | Sí: `0098`, `register_payment`; `create_payment` cerrada a la API (PI-01..PI-12, TR-E04) | **Sí** | Pendiente (rutas 1 a 3) | (6): teclado numérico, WhatsApp real, lector de pantalla | Ninguno. (3), (4), (5) y (7) son límites conocidos |
| I-232: devolver una boleta con el pago avisado | Sí: `0099`, `seller_resolve_without_sale` y el disparador `buyer_request_lines_guard_declared_return` (RV-01..RV-10) | **Sí** | Pendiente (rutas 4 a 6) | — | Ninguno |
| I-233 (1): el push del comprador | Sí: `0100`, `push_delivery_check`, `owner_epoch` y `buyer_push_kinds()` (P-, O-, D-, PU-01..PU-06) | **Sí** | Pendiente | **Pendiente: ninguna entrega real** (faltan VAPID, el secreto del despachador, el vault, HTTPS y el teléfono) | Ninguno conocido. (3)–(7), (9) y (10) son límites conocidos |
| I-228: compras protegidas de un vendedor sin acceso | Sí: `0101` con la `0102`–`0104` (HO-20, HO-40, HO-41, SA-06, E2E `traspaso`) | **No** | Pendiente | — | Ninguno. La cuenta de la organización, sin salida por decisión (I-240 (1)) |
| I-239: escrituras de un vendedor sin acceso | Sí: `0102` y las guardas anteriores; auditoría de todos los caminos y sonda de 15 (SA-01..SA-07) | **No** | Pendiente | — | Ninguno |
| I-241: una pagada atendida volvía a pasar | Sí: `0104` (HO-54, HO-55, TR-E02) | **No** | Pendiente | — | Ninguno |
| I-240 (1)–(3): lo que V2-P-15 deja fuera | (1) decisión del dueño; (2) el aviso, encolado y probado en la base (HO-56); (3) fuera de Rifas | — | — | (2): el aviso del traspaso en un teléfono | Ninguno: son límites decididos |

P04 sigue en **`READY_FOR_REVIEW`**. La base habitual no se tocó; la revisión manual, sin preparar, como pidió el dueño.
