# V2 — Matriz de pruebas

Qué hay que demostrar y en qué capa. Se llena con resultados reales en cada fase; el detalle de cada ejecución va en
`docs/TEST_RESULTS.md`.

**Capas:** `U` unitaria (Vitest) · `DB` base (`npm run test:db`) · `E2E` navegador (Playwright) · `V` visual en los
siete anchos ([`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md)) · `M` manual en dispositivo real.
**Estado:** ⬜ sin hacer · 🟡 en curso · ✅ pasó · ❌ falló · ⏸ no se pudo ejecutar (se dice por qué).

## 1. Línea base (antes de tocar el producto)

| Verificación | Resultado en P00 (2026-11-29, `4c04e80` + cambios sin commit del dueño) |
|---|---|
| `npm run verify` | ✅ `tsc` sin errores; lint 0 errores y las 2 advertencias de siempre; **125 archivos, 2.455 pruebas unitarias**; `next build` correcto |
| `npm run test:db` | ✅ **71 archivos, 1.745 pruebas + 1 omitida** (245 s), sobre la pila de QA recién sembrada (cierre de P00, 2026-11-29) |
| E2E del recorrido de compra y venta (11 grupos de suites) | ⚠️ **233/234** (12,6 min). El fallo, `busqueda-navegacion.spec.ts:91`, es de la primera compilación de la ruta (I-075): aislado pasa 3/3. La E2E completa se ejecuta al cerrar P01 |
| Rendimiento | ⏸ Tiempos sin medir; lecturas por pantalla contadas ([`CURRENT_STATE_AUDIT.md`](CURRENT_STATE_AUDIT.md) §7) |

Todas las pruebas de base y de navegador corren contra **la pila de QA** (`npm run qa:start`, D-271;
`docs/TESTING.md` §2.a). **La primera tarea de P01** es tomar los tiempos de referencia.

### Resultado al cerrar P01 (2026-11-29, sobre `c07e66a` + P01)

| Verificación | Resultado |
|---|---|
| `npm run verify` | ✅ **127 archivos, 2.477 pruebas unitarias**; lint 0 errores y las 2 advertencias de siempre; `next build` correcto |
| `npm run test:db` | ✅ **72 archivos, 1.772 pruebas + 1 omitida** (250 s), sobre `qa:reset`. Primera pasada, 1.771: `catalog.test.ts` no conocía las once funciones nuevas |
| E2E completa (1.134 pruebas, 1,1 h) | ⚠️ **1.129/1.134**. Los cinco fallos, de pantallas que P01 no tocó: I-090, I-148, I-222, I-227 y `pausa-publicacion:185` antes del commit |
| Rendimiento | 🟡 Medido antes y después **en modo desarrollo** (`docs/TEST_RESULTS.md`, «P01», §d); con compilación de producción, en P04 |

**Aviso sobre la línea base de arriba:** la E2E de referencia y los tiempos «antes» se tomaron con la `0091` ya
aplicada en QA, porque `qa:reset` copia las migraciones del árbol de trabajo. Son código anterior a P01 sobre la base
nueva.

## 2. Los 14 escenarios de los HTML

| # | Escenario | U | DB | E2E | V | M | Fase |
|---|---|---|---|---|---|---|---|
| 01 | Recorrido completo: elegir → continuar al pago → cuentas → comprobante → confirmar → Mis boletas | ✅ | ✅ | ✅ | ✅ | ⬜ WhatsApp real | P01–P02 |
| 02 | Compra pendiente de pago («Esperando al cliente») | ✅ | ✅ | ✅ | ✅ | — | P01 |
| 03 | Pago reportado: una sola declaración, un solo aviso, ningún saldo cambia | ✅ | ✅ | ✅ | ✅ | — | P01 |
| 04 | Pago completo: marcar todas → confirmar | ✅ | ✅ | ✅ | ✅ | — | P02 |
| 05 | Abono global repartido, residuo determinista | ✅ | ✅ | ✅ | ✅ | — | P02 |
| 06 | Pagos individuales, estado y saldo en vivo | ✅ | ✅ | ✅ | ✅ | — | P02 |
| 07 | Boletas confirmadas (pagada, abonada, sin pagar) y abono posterior | ✅ | ✅ | ✅ | ✅ | — | P01–P02 |
| 08 | Cliente existente, sin elegir | ✅ | ✅ | ✅ | ✅ | — | P02 |
| 09 | Vendedor sin cuentas: contacto, sin inducir transferencia | ✅ | ✅ | ✅ | ✅ | — | P01 |
| 10 | Requiere atención («No encuentro el pago») | ✅ | ✅ | ✅ | ✅ | — | P02 |
| 11 | Vencida o cancelada | ✅ | ✅ | ✅ | ✅ | — | P01 |
| 12 | Fallo al guardar: datos conservados, reintento sin duplicar | ✅ | ✅ | ✅ | ✅ | ⬜ sin red real | P02 |
| 13 | Help Engine: elegibilidad, descarte, volver a consultar | ⬜ | — | ⬜ | ⬜ | ⬜ lector de pantalla | P03 |
| 14 | Varias compras: agrupación por vendedor y compra | ✅ | ✅ | ✅ | ✅ | — | P01 |

**P01 (2026-11-29), lado del comprador.** ✅ = demostrado; 🟡 = demostrada la mitad del comprador y pendiente la del
vendedor (P02). `DB` = `tests/db/purchase-v2.test.ts` (PV-01 a PV-27); `U` = `tests/unit/purchase-v2.test.ts`;
`E2E` = `compra-v2.spec.ts`, `compra-v2-movil.spec.ts` y `portal-comprador-movil.spec.ts`; `V` = las 84 capturas en
los siete anchos. 01: de elegir a «Por confirmar». 07: las tres tarjetas y la declaración del abono; registrarlo es
del vendedor. 10: la etapa por el plazo vencido (D01); «No encuentro el pago» sigue sin decidir (V2-P-04).

**P02 (2026-11-29), lado del vendedor.** `DB` = bloque SV de `tests/db/purchase-v2.test.ts`; `U` = `tests/unit/payment-editor.test.ts`; `E2E` = `ventas-pendientes.spec.ts`, su gemela móvil y `compartir-afiche.spec.ts`; `V` = las 28 capturas del vendedor. 12: la respuesta perdida y el doble clic se demuestran en `compartir-afiche` y `ventas-pendientes`; un corte de red real sigue sin probar.

## 3. Escenarios reales que los prototipos no tienen

| Id | Escenario | Capas | Fase |
|---|---|---|---|
| E01 | Atención en parte: unas asignadas, otras devueltas, otras pendientes; qué ve cada lado | DB, E2E, V | P01–P02 · **P01:** ✅ comprador (PV-09, PV-15, E2E «atendida en parte») |
| E02 | **Venta sin abono** (todo en $0): se confirma y queda Sin pagar | U, DB, E2E | P02 |
| E03 | Rebaja: precio de venta menor que el de la rifa; el tope del abono es el precio rebajado | U, DB, E2E | P02 |
| E04 | Rifa de **un** número y de cifras distintas de 4 (D-261); ceros de delante | U, E2E, V | P01–P02 · **P01:** 🟡 se reutiliza `ticketLabel` con los números de la rifa; sin prueba propia de V2 |
| E05 | Precios distintos en una misma compra y reparto con topes | U | P02 |
| E06 | Más de 50 y más de 100 boletas en una compra; carrito de más de 1.000 | DB, E2E | P01–P02 · **P01:** ⬜ sin probar con más de 50 boletas en una compra |
| E07 | Reserva vencida y la boleta sigue libre: el vendedor asigna (BR-Y21, según V2-P-02) | DB, E2E | P02 |
| E08 | Reserva vencida y otro comprador ya la tiene | DB, E2E | P01–P02 · **P01:** ✅ (PV-07: la boleta pasa a otro comprador y la primera compra no la recupera) |
| E09 | Pago declarado cerca del vencimiento (V2-P-01) | DB | P01 · **P01:** ✅ (PV-04 a PV-08: declara con la reserva viva, no con ella vencida) |
| E10 | Vendedor desactivado, rifa cerrada o catálogo apagado con una compra en proceso | DB, E2E | P01 · **P01:** ✅ catálogo cerrado (PV-26, E2E) y vendedor desactivado (PV-27); la decisión es V2-P-14. ⬜ rifa cerrada |
| E11 | Cliente con vínculo propuesto, aceptado y rechazado; compras anteriores | DB, E2E | P02 |
| E12 | Comprador con acceso interno (dueño que también compra) | E2E | P01 · **P01:** ⬜ sin prueba nueva; las de D-265 siguen pasando |
| E13 | Boleta liberada, cambiada de cliente o anulada después de confirmar: «Ya no es tuya» | DB, E2E | P01 · **P01:** 🟡 «Ya no es tuya» es de D-263 y sus pruebas siguen pasando; la declaración de un abono se cierra sola (PV-16) |
| E14 | Abono corregido a $0 o anulado después: el comprador ve el saldo real | DB, E2E | P02 |
| E15 | Enlaces anteriores: `/comprador/solicitudes/…`, `/comprador/carritos…`, `/comprador/boletas?vendedor=&rifa=&vigencia=current`, `/seller/carritos/…` | E2E | P01–P02 · **P01:** ✅ las del comprador (E2E «los enlaces de antes siguen abriendo»); `/seller/carritos/…` no cambió |
| E16 | Portal apagado: ninguna ruta ni función nueva responde (BR-Y30) | DB, E2E | P01 · **P01:** ✅ (PV-22, E2E «con el portal apagado no hay pantalla») |
| E17 | Compra anterior a V2 (sin declaración ni marca): su etapa es coherente | DB | P01 |
| E18 | Contacto informativo («Tengo una pregunta») no crea declaración | U, DB, E2E | P01 |

## 4. Seguridad (positivas y negativas)

| Id | Comprobación | Capas | Fase |
|---|---|---|---|
| S01 | Un comprador no lee compras, declaraciones, cuentas ni avisos de otro, ni por dirección ni por la API | DB, E2E | P01, P03 · **P01:** ✅ compras, declaraciones y cuentas (PV-20, PV-21, E2E «lo ajeno no existe»); avisos, P03 |
| S02 | Un vendedor no ve ni atiende ventas de otro; ni de otra organización | DB | P02 |
| S03 | Montos, precios y estados manipulados en la petición se rechazan en la base | DB | P02 |
| S04 | No se asigna una boleta de otro inventario | DB | P02 |
| S05 | Dueño y Administrador siguen sin ver clientes, abonos, compras ni declaraciones | DB | P01–P03 · **P01:** ✅ declaraciones y lecturas del comprador (PV-24) |
| S06 | Toda función nueva: `grant` exacto, `search_path` fijo, sin `anon` | DB | Cada migración · **P01:** ✅ `0091` (PV-23) |
| S07 | Toda acción de servidor nueva pasa por su guarda | U (`server-actions-guard`) | Cada fase · **P01:** ✅ `purchase-actions.ts` añadido a la red (`server-actions-guard.test.ts`) |
| S08 | Los enlaces profundos piden sesión y no conceden acceso por conocerlos | E2E | P01–P03 · **P01:** ✅ las del comprador (E2E: pide ingresar y conserva la ruta) |
| S09 | El push y el aviso no llevan nombres, números ni importes en pantalla bloqueada | U, DB | P03 · **P01:** ✅ los tres avisos de teléfono nuevos, sin nombres ni importes (unitaria) |
| S10 | Si llega una señal en tiempo real, no revela nada de terceros | DB, E2E | P03 |

## 5. Integridad financiera

| Id | Comprobación | Capas | Fase |
|---|---|---|---|
| F01 | Total de la venta, recibido, reparto y saldo coinciden con `tickets` y `payment_allocations` | DB | P02 |
| F02 | Un solo pago por operación; la suma de asignaciones es exacta | DB | P02 |
| F03 | Abonos anteriores se respetan al registrar otro; sin sobrepago | DB | P02 |
| F04 | Declarar un pago no mueve ni un peso | DB | P01 · **P01:** ✅ (PV-04; E2E: la huella de pagos, asignaciones y saldos no cambia) |
| F05 | Comisiones y cierre de cuentas dan lo mismo que con la venta manual equivalente | DB | P04 |
| F06 | Historial: cada operación deja su auditoría una sola vez | DB | P01–P02 · **P01:** 🟡 declarar y cancelar dejan su traza en la compra (`buyer_payment_reports`, `cancelled_at`) y un aviso único, no en `audit_logs`: el comprador no es una persona interna. El cambio del plazo sí queda en la bitácora |

## 6. Concurrencia

| Id | Comprobación | Capas | Fase |
|---|---|---|---|
| K01 | Dos compradores por la misma boleta | DB (existe BY-20) | P01 · **P01:** ✅ sigue pasando (BY-20); PV-07 añade la boleta que vence y pasa a otro |
| K02 | El mismo `request_key` dos veces **a la vez** | DB (hueco actual) | P01 · **P01:** ⬜ sin prueba nueva |
| K03 | La misma operación dos veces **a la vez**; doble clic | DB (hueco actual), E2E | P02 |
| K04 | Dos declaraciones a la vez: una sola abierta, un solo aviso | DB | P01 · **P01:** ✅ (PV-06) |
| K05 | Vencimiento **real** durante el envío y durante la confirmación | DB (hoy se simula) | P01–P02 · **P01:** ⬜ el vencimiento se sigue simulando moviendo la hora; E2E lo prueba con la pantalla abierta |
| K06 | Envío de la solicitud contra venta manual o acción en lote del personal sobre la misma boleta | DB (hueco actual) | P01 · **P01:** ⬜ sin prueba nueva |
| K07 | Cancelar el comprador mientras el vendedor confirma | DB | P01–P02 · **P01:** ✅ (PV-13; y cancelar contra declarar, PV-14) |
| K08 | Reintento tras respuesta perdida; corte de red al guardar | U, E2E | P02 |
| K09 | Dos abonos iguales seguidos sobre la misma boleta | DB | P02 |

## 7. Regresiones (P04)

Venta manual del vendedor · registro tradicional de abonos · clientes · inventario propio y común · catálogo público
con el portal apagado · ingreso del personal · reportes · comisiones · cierre de cuentas · permisos administrativos ·
boleta promocional y compartir · avisos existentes (equipo, loterías, recordatorios, premios, fechas) · push.

## 8. Accesibilidad y forma

| Comprobación | Capas |
|---|---|
| Foco visible y retorno del foco al cerrar un diálogo u hoja | E2E, M |
| Navegación completa con teclado; nombres accesibles en botones de solo icono | E2E |
| Contraste AA en Catalog, Light y Dark | E2E (`contrast.ts`) |
| Objetivos táctiles de 44 px; teclado numérico en los montos | E2E, M |
| Textos largos (nombres, rifas), 1, 3, 20 y 100 boletas, sin desbordes a 320 px | V |
| Ningún significado solo por color | V |
| Lector de pantalla real | M — **pendiente siempre que no se haga de verdad** |

## 9. Pendiente de prueba física (se marca, no se simula)

WhatsApp real (abrir chat, adjuntar comprobante) · push real en Android y en iPhone con la aplicación instalada ·
teléfonos físicos (área segura, teclado, portapapeles) · lector de pantalla.

## 10. P02.1 — los 15 escenarios del HTML y los adicionales (D-277)

Capas: **U** unitaria (`payment-editor.test.ts`, `request-share-coordinator.test.tsx`, `promo-share-view.test.tsx`),
**E** navegador, **V** validación visual contra el HTML (`VISUAL_VALIDATION` §8), **D** base (sin cambios: las RPC
son las de siempre y su suite completa se vuelve a correr).

| # | Escenario | Dónde se prueba |
|---|---|---|
| 01 | Confirmar una boleta: protagonista, precio visible, «Recibido hoy» y «Pago total»; sin acciones para todas | E `ventas-pendientes` («venta sin abono»), V |
| 02 | Varias boletas: identidad, precios distintos, acciones masivas y resumen dinámico | E `ventas-pendientes` («pago completo»), V en siete anchos y dos temas; U precios distintos |
| 03 | Pago completo con el precio real de cada boleta ($345.000 y no $360.000 con una rebajada) | U §8.1; E «pago completo» |
| 04 | Repartir un pago: panel, vista previa, aplicación exacta y cierre | U §8.3; E «repartir un pago: $340.000 exactos…» |
| 05 | Abonos individuales y combinados: edición libre después del reparto, total derivado | U §8.4; E (mismo) |
| 06 | Venta sin abono permitida, sin registrar dinero | E «venta sin abono»: ningún pago nuevo en la base |
| 07 | Revisión: cada boleta, precio, pago, estado y saldo; pendientes y devueltas diferenciadas | E «repartir…» y «resolución parcial»; E móvil (botones a la vista) |
| 08 | Venta confirmada con cliente existente y «Compartir boletas con el cliente» | U coordinador; E «repartir…», `compartir-afiche` |
| 09 | Venta confirmada con cliente nuevo: «Agregamos a … a tus clientes» | U coordinador; E «pago completo», `portal-comprador-movil` |
| 10 | Compartir: imagen real, mensaje editable, opciones por dispositivo | U `promo-share-view`; E `compartir-afiche` (escritorio sin compartir archivos) y `compartir-afiche-movil` (archivos con y sin texto) |
| 11 | Compartir sin plantilla: mensaje y enlace sin imagen ficticia | U `promo-share-view`; V |
| 12 | Abono desde una boleta: solo esa boleta y «Agregar otras boletas» | E `payments` («con varias boletas…», «al guardar vuelve a ESA boleta…»); V |
| 13 | Abono desde el cliente: todas con saldo, edición directa y reparto | E `payments` («repartir un pago entre varias…», «el total se deriva…»), `abono-registrar-movil`; V |
| 14 | Abono desde «Mis pagos»: elegir el cliente y el mismo editor | E `payments` («desde Mis pagos…»); V |
| 15 | Excepciones: resolución parcial, pago no encontrado, errores, datos conservados, reintentos | E «resolución parcial», «No encuentro el pago», «repartir…» (errores), `payments` («un error del servidor no saca del editor…», doble clic), `compartir-afiche` (respuesta perdida de la venta) |

| Adicional (encargo §14) | Dónde |
|---|---|
| Rebaja autorizada y fuera de rango; precio por debajo de lo recibido | U (estado con precio rebajado); E «precio acordado: la rebaja se ve con el de la rifa tachado, y por debajo de lo recibido no deja confirmar», con el `min_sale_price` real: corrió y pasó en la E2E completa de P02.1. Si la siembra deja al vendedor sin margen de rebaja, **se omite sola** y lo dice |
| Compra vencida o cancelada; reserva protegida por pago declarado; vendedor suspendido | Sin cambios de base: `purchase-v2.test.ts` y `safe-deactivation` (suite de base completa) |
| Boleta que dejó de estar disponible | La opción «Asignar» se desactiva y se explica (misma regla de P02) |
| Reparto cancelado, que sustituye importes, superior al saldo | E «repartir…» |
| Líneas pendientes y devueltas; una sola elegible | E «resolución parcial», «venta sin abono» |
| Cliente sin boletas con saldo; boleta completamente pagada | E `payments` («un cliente sin deuda…», «el valor restante deja la boleta Pagada…») |
| Fallo de red antes y después de confirmar; doble clic | E `compartir-afiche` (respuesta perdida: «ya estaba guardada», sin repetir), doble clic en venta y abono |
| Error de la imagen; cancelar el menú de compartir | U `promo-share-view`; E `compartir-afiche*` |
| Enlaces anteriores (`/seller/carritos/{id}`, `/seller/payments/new?clientId=&ticketId=&from=`) | E `payments` (los orígenes de D-133/D-135) y `ventas-pendientes` |
| La flecha junto al título (V2-P-16, D-278): posición, 44 px, nombre y globo; destino de contexto con y sin historial; aviso de salir sin guardar | U `task-back-navigation` (historial, modo contextual, aviso, borrador con cambios, nombres); E `flecha-tarea` (Ventas pendientes desde la lista y por dirección, con lo escrito conservado y sin guardar nada; «Mis pagos»), `flecha-tarea-movil` (390 y 320 px), `payments` (boleta, cliente, «Mis pagos», con y sin algo escrito), `compartir-afiche` (vuelve a la venta confirmada sin navegar) y las de siempre de la flecha (`back-navigation*`, `cabecera-contextual*`) |
| Autorización y aislamiento | Sin lecturas ni acciones nuevas para otros roles; `createPayment` sigue exigiendo vendedor; la lectura de saldos tras guardar va por RLS |

## 11. P02.1 Final Refinement V2.2 — los 12 escenarios y sus variantes (D-279)

Capas: **U** unitaria (`checkout-stage.test.ts`, `purchase-time-panel.test.ts`, `anonymous-cart.test.ts`,
`server-actions-guard.test.ts`), **E** navegador (specs indicadas), **R** recorrido real con capturas en QA
(`build/purchase-sales-v2/p02.1/v2.2/tools/capture.mts`, siete anchos), **D** base (sin cambios de esquema: la suite
completa se vuelve a correr). **F** = pendiente de dispositivo físico (no se simula).

| # | Escenario | Dónde se verificó |
|---|---|---|
| 01 | Carrito sin sesión: Selección editable, quitar/deshacer, vacío, «Elegir más boletas», «Continuar» a Tu cuenta sin reserva | E `carrito-anonimo`, `carrito-anonimo-movil`; R b01 (7 anchos); U pasos |
| 02 | Iniciar sesión dentro de Tu cuenta: formulario en el paso 2, error en contexto, confirmación integrada, selección conservada | E `carrito-anonimo` («Iniciar sesión dentro de Tu cuenta…»: localStorage vacío, 0 compras y 0 reservas); R b02-elegir, b02-login, b02-error, b02-lista |
| 03 | Registro y activación: formulario en el paso 2, «Revisa tu correo», enlace real de Mailpit → «¡Cuenta activada!» → Continuar al pago | E `carrito-anonimo` («Crear una cuenta…»: 0 compras y 0 reservas tras registrar y tras activar), `portal-comprador-movil` (registro → activación → pago → venta); R b03-registro, b03-correo, b03-activada |
| 04 | Comprador con sesión: misma visual, «Tu cuenta» satisfecho, «Comprando como …», «Continuar al pago» | R b04 (7 anchos); E `portal-comprador-movil`, `compra-v2` (continuar al pago desde la selección de la cuenta) |
| 05 | Pago y seguimiento: reserva real, cuentas, reporte → «Por confirmar» | E `compra-v2`, `compra-v2-movil` (declarar, reabrir WhatsApp sin duplicar, sin cuentas); R b05 (7 anchos) |
| 06 | Confirmar una boleta: identidad, precio, «Dinero recibido por esta boleta», resultado agrupado; $40.000 → Abonada, $80.000; Pago total → Pago completo | R s06 (7 anchos); E `ventas-pendientes` («venta sin abono») |
| 07 | Varias boletas: reparto 340.000 = 113.334 + 113.333 + 113.333; edición 100.000 / 0 / 110.000 → 210.000 y 150.000 | R s07; E `ventas-pendientes` («repartir un pago…»); U P02.1 |
| 08 | Precios distintos: precio de venta con el de la rifa tachado; «Editar precio» desde el menú; precio por debajo de lo recibido → error sin truncar | E `ventas-pendientes` («precio acordado…», desde el menú nuevo); R s08 |
| 09 | Abono de una boleta: «Abonado hasta hoy» $70.000 y «Saldo actual» $50.000 agrupados; $0 sin repetir el saldo; $20.000 → «Saldo después del abono» $30.000; Pagar saldo → «Quedará pagada»; sobrepago → error | R s09, s09-cero; E `payments`, `abono-desde-boleta-movil`, `abono-registrar-movil` |
| 10 | Abonos de varias boletas desde el cliente, sin monto global | R s10; E `payments`, `abono-registrar-movil` |
| 11 | Menú contextual: popover anclado (≥ 768) / hoja inferior (teléfono); asignar, dejar pendiente, devolver, editar precio; aviso con dinero escrito y con pago avisado | E `ventas-pendientes` (devolver, dejar pendiente, editar precio), `ventas-pendientes-movil` (hoja inferior con el dedo; 44 px), `compartir-afiche`, `portal-comprador-movil` (devolver); R s11 (7 anchos) |
| 12 | Encabezados y plazos: pendiente (reserva), por confirmar (revisión), plazo vencido, pago no encontrado, confirmada, vencida, cancelada | R s12-* (7 estados × 7 anchos); U `purchase-time-panel` |

**Variantes del comprador.**

| Variante | Verificación |
|---|---|
| Cuenta existente / usuario nuevo | E `carrito-anonimo` (los dos); R b02-lista, b03-* |
| Registro con activación | E `carrito-anonimo`, `portal-comprador-movil`; R b03-activada |
| Registro sin activación adicional (Escenario F) | **No alcanzable con la configuración real**: `registerBuyer` crea la cuenta sin confirmar y Auth exige el correo. Documentado; no se inventa una activación ni un atajo |
| Activación en otra pestaña | E `checkout-v22` (2026-11-30): el enlace en otra pestaña y la primera sigue sola al volver —se dispara el evento de visibilidad—; 0 compras |
| Activación en otro navegador | E `checkout-v22`: el enlace real en otro contexto recupera la selección de la cuenta; otra cuenta recibe «Página no encontrada» |
| Reenvío del correo / enlace inválido | Reenvío: misma acción de siempre, con límite; enlace inválido: `/auth/confirm` → «El enlace no es válido…» (E `portal-comprador-registro`, de antes) |
| Login incorrecto | R b02-error (el error se ve dentro del paso, sin perder la selección) |
| Recuperación de acceso | Inline en el paso 2 con el formulario de siempre; la vuelta se guarda. **Sin E2E nueva** (la recuperación de siempre sigue en `portal-comprador-registro`) |
| Sesión vencida antes de reservar | E `checkout-v22`: «Tu cuenta» con el aviso, ingresar y volver; 0 compras. **Encontró un defecto, corregido** (`TEST_RESULTS`, «Preparación de la revisión final de V2.2») |
| Sesión vencida después de reservar | E `checkout-v22`: ingresar vuelve a la misma compra; 1 compra y el mismo `expires_at` |
| Carrito vacío | E `carrito-anonimo` (vacío y deshacer desde el vacío) |
| Boleta no disponible | E `compra-v2` (la de siempre: no se crea nada); la pantalla la marca junto a la boleta y bloquea continuar (revisión de código y captura) |
| Precio actualizado | E `checkout-v22`: no reserva, avisa, enseña el total nuevo y reserva al pulsar otra vez |
| Rifa cerrada / vendedor desactivado / sin cuentas | E `compra-v2` (sin cuentas: «No hay cuentas disponibles.»), `desactivacion-segura` (de antes); catálogo cerrado → aviso en el resumen |
| Doble clic / respuesta perdida | La clave por intento de siempre (BR-Y13) y el bloqueo del segundo toque; base: `purchase-v2.test.ts` (D) |
| Recarga y atrás | Las etapas salen del servidor; volver a la selección no reserva (revisión de código) |
| Cancelación permitida / no permitida | E `compra-v2` (de antes); el enlace «Cancelar compra» solo sin pago declarado |
| Reporte correcto / fallo / WhatsApp / regreso | E `compra-v2` (de antes); **F**: WhatsApp real |

**Variantes del vendedor:** pago completo, parcial, sin abono, rebaja, importes distintos, reparto exacto, cancelado y
modificado, sobrepago, importe inválido, abono histórico, nuevo, último saldo, agregar otras, dejar pendiente, devolver y
resolución parcial siguen cubiertos por las E2E de P02/P02.1 (§10) con los selectores nuevos. Los estados de la compra
se verificaron con capturas reales (R s12-*). **Devolución bloqueada por protección financiera:** la base no la
bloquea para el vendedor (V2-D-52); la pantalla avisa.

## 12. P03 — Realtime Sync, Notification Engine y Help Engine (D-280, D-281, D-282)

Capas: **U** unitaria (`tests/unit/realtime-sync`, `notification-engine`, `help-engine`) · **B** base
(`tests/db/purchase-v2.test.ts`, bloque «P03») · **E** navegador (`tests/e2e/realtime-sync.spec.ts`) · **R**
captura real · **F** falta dispositivo físico. En **E**, «2N» son dos contextos de navegador con sesiones reales;
«N+S» es un navegador observado y la otra parte actuando con **su sesión real** por las mismas RPC de la aplicación.
Ninguna prueba recarga la página que observa.

### 12.1 Sincronización

| ID | Escenario | Cobertura | Resultado |
|---|---|---|---|
| RT01 | Nueva compra visible de inmediato en el vendedor | B RS-04 · E N+S | ✅ |
| RT02 | Pago declarado actualiza estado y contador | B RS-06 · E N+S (contador y campana) | ✅ |
| RT03 | Venta confirmada actualiza al comprador ($120.000 + $50.000, saldo $70.000) | E **2N**, con el vendedor en su pantalla | ✅ |
| RT04 | Confirmación parcial | B NE-02 · E N+S | ✅ |
| RT05 | Venta sin abono, saldo correcto | E N+S | ✅ |
| RT06 | Nuevo abono actualiza saldo e histórico | B NE-03 · E N+S | ✅ |
| RT07 | Último abono → Pagada | B NE-03 · E N+S | ✅ |
| RT08 | Pago no encontrado | B NE-04 · E N+S | ✅ |
| RT09 | Reserva vencida sin pago, los dos portales | B NE-05 · E 2N+S (la marca del cron, llamada a mano) | ✅ |
| RT10 | Plazo de revisión vencido conserva la protección | B (PV de P01) · E N+S (el motor del cron, llamado a mano) | ✅ |
| RT11 | Compra cancelada | E N+S | ✅ |
| RT12 | Comprador sin conexión durante la confirmación | E (`setOffline`) | ✅ |
| RT13 | Vendedor sin canal cuando se reporta un pago | E (el WebSocket se cierra con `routeWebSocket`) | ✅ |
| RT14 | Recuperación de conexión | E (con RT12) · U | ✅ |
| RT15 | Regreso desde WhatsApp | E: el evento de visibilidad, con el canal caído. **F**: WhatsApp real | ✅ / F |
| RT16 | Varias pestañas con la misma cuenta | E | ✅ |
| RT17 | Dos dispositivos con la misma cuenta | E: dos contextos de navegador. **F**: dos dispositivos físicos | ✅ / F |
| RT18 | Eventos duplicados | U · B RS-05 (una señal por transacción) | ✅ |
| RT19 | Eventos fuera de orden | U (la señal no lleva estado) | ✅ |
| RT20 | Cierre de sesión y cambio de cuenta | E (el WebSocket se cierra; el token es el de la cuenta nueva) | ✅ |
| RT21 | Suscribirse a una compra o un canal ajeno | B RS-01, RS-02 (cliente real de Realtime) · E (sin sesión no hay token) | ✅ |
| RT22 | Revocación de acceso durante una suscripción | B RS-07 | ✅ |
| RT23 | Cambio concurrente con un borrador del vendedor | U · E N+S | ✅ |
| RT24 | Fallo de notificación tras una operación guardada | B NE-07 | ✅ |
| RT25 | **Evento entre la lectura inicial y la unión al canal** (D-283) | E RT25: el token se retiene, el vendedor confirma en ese hueco; al unirse, el replay trae la señal y la pantalla pasa a «Compra confirmada» sin recargar. **Falla sin la corrección** (1/1) y pasa con ella (4/4) · U (`syncChannelConfig`) · sonda contra Realtime de QA | ✅ |
| RT26 | **Publicar la señal falla dentro de la transacción** (D-283) | B RS-09: disparador que rechaza todo INSERT en `realtime.messages`; la venta, su pago y el aviso del comprador quedan guardados | ✅ |
| RT27 | **Refresco sin conexión** (D-283) | E RT12 (antes de la corrección, la página quedaba en blanco 4/4) · U (tres casos de `canRefresh`) | ✅ |
| — | Una operación no provoca una ráfaga de solicitudes | E (≤ 2 solicitudes por una venta de tres boletas) · U | ✅ |
| — | Latencia | E, 20 muestras | `docs/TEST_RESULTS.md` |

### 12.2 Notificaciones

| Escenario | Cobertura | Resultado |
|---|---|---|
| Notificación interna sin permiso push | E «avisos» (el permiso del navegador no está concedido) | ✅ |
| Push permitido / rechazado / sin soporte | Vendedor: suites de antes (`push-*`), sin cambios. **Comprador: no construido** (`V2-P-19`) | — |
| Notificación duplicada | B RS-06, NE-02, NE-03, NE-05 · E | ✅ |
| Leída desde otro dispositivo | B NE-06 (la señal al marcar) | ✅ |
| Contador actualizado | E «avisos», RT02 | ✅ |
| Enlace profundo correcto | E «avisos» · U | ✅ |
| Enlace profundo sin sesión | E «avisos» (ingresa y vuelve a la compra) | ✅ |
| Enlace profundo sin permisos | E «avisos» («Página no encontrada») | ✅ |
| Fallo de entrega | B NE-07 (el aviso). El push: suites de antes | ✅ |
| Recuperación | E RT12, RT13 | ✅ |
| Recordatorio adicional | B NE-10 | ✅ |
| Escalamiento agregado | B NE-10 (Dueño y Administrador) y **NE-11 (vendedor a cargo, D-283)**: solo él recibe, con recuentos y sin acceso a la compra ni a los pagos del integrante; inactivo, el Dueño y el Administrador | ✅ |
| Aviso de una segunda compra vencida del mismo comprador | B I234-01 (antes NE-12, que fijaba el defecto) | ✅ desde la `0096` |
| Operación resuelta antes del recordatorio | B NE-10 | ✅ |
| Recordatorio que no debe repetirse | B NE-10 | ✅ |

### 12.3 Help Engine

| Escenario | Cobertura | Resultado |
|---|---|---|
| Ayuda integrada | E «ayuda» vendedor · U | ✅ |
| Ayuda contextual (en el sitio y en panel) | E «ayuda» vendedor y comprador | ✅ |
| Tip por condición / descartado / no vuelve | E «ayuda» vendedor · U | ✅ |
| Disponible de nuevo bajo demanda | E (centro de ayuda) · U | ✅ |
| Cambio de rol | U · E (cada centro enseña solo lo suyo) | ✅ |
| Cambio de pantalla | U (`helpForScreen`) | ✅ |
| Varias ayudas elegibles | U (`pickTip`, `createTipTurn`). Hoy solo hay un tip registrado | ✅ |
| Navegación por teclado | E (Enter abre, Escape cierra). **F**: lector de pantalla | ✅ / F |
| Mobile, tablet, desktop | R (siete anchos) | ✅ |
| Light, Dark y Catalog | R | ✅ |

### 12.4 Revisión de P03 (2026-12-01, D-283)

| Verificación pedida | Cómo se cubrió | Resultado |
|---|---|---|
| Evento entre la lectura inicial y la suscripción | RT25 (nuevo), con replay desde la hora de lectura del servidor | ✅ tras corregir (V2-D-72) |
| Reconexión después de perder eventos | RT13, RT14; el proveedor revalida al reunirse | ✅ |
| Actualizaciones concurrentes y respuestas fuera de orden | RT18, RT19 (la señal no trae estado); el router de Next descarta un refresco pendiente cuando llega una navegación | ✅ |
| Cierre de sesión y cambio de cuenta | RT20 | ✅ |
| Renovación y revocación de tokens | La librería pide el token en cada latido; `accessToken` lo renueva 60 s antes de vencer; sin sesión → 401 y se deja el canal (RT20, RT21) | ✅ por código y E2E; renovación real de una hora no ejecutada |
| Revocación de acceso con un canal conectado | RS-07: se deja de publicar al instante; la unión ya hecha puede durar hasta el siguiente token (I-233 3) | ✅ con su límite |
| Aislamiento comprador / vendedor | RS-01, RS-02; en la base habitual, 15 personas con su sesión simulada, 0 diferencias | ✅ |
| Conservación del borrador | RT23 | ✅ |
| Revalidación del servidor antes de guardar | La huella de `seller_process_buyer_request` y su comprobación de líneas pendientes; «Esta compra cambió» antes de confirmar | ✅ (P02/P02.1) |
| Sin suscripciones ni consultas redundantes | «ráfaga» (1 solicitud por una venta de tres boletas); un proveedor por portal; `busqueda-en-camino` y `busqueda-navegacion` (cuentan las solicitudes de la lista): el replay no añade ninguna si no hubo señales. **Una primera versión que releía en cada unión rompió 10 de esas pruebas y se descartó** | ✅ |
| La señal no puede perder una operación válida | RS-09, NE-07 y `ARCHITECTURE` §13.2, «Lo que la señal no puede hacer con el dinero» | ✅ |
| `configuracion-cobro:470` y `:744` | Causas reproducidas en las pruebas; 31/31 y 12/12 tras corregir, también en producción | ✅ |
| I-227 | Desarrollo: `:25` 0/8, `:127` 1/8; producción: 0/32 | ℹ️ del modo desarrollo |
| I-231 (las cinco) | `checkout-v22` 10/10 en desarrollo y 5/5 en producción | ✅ |

### 12.5 I-234 — un aviso por acontecimiento (2026-12-01, D-284, `0096`)

Todas en `tests/db/purchase-v2.test.ts`, bloque «I-234». **Sin la `0096` fallan 8 de 9** (la I234-09 es una guarda de
regresión que ya pasaba); con ella, 9/9.

| ID | Escenario pedido | Resultado |
|---|---|---|
| I234-01 | Primera compra que vence y, después, la segunda del mismo comprador; ejecución repetida | ✅ dos avisos, uno por compra |
| I234-02 | Varias compras del mismo comprador que vencen a la vez, con vendedores y rifas distintos; un aviso por compra, no por boleta; sin importes | ✅ |
| I234-03 | Dos ejecuciones concurrentes (dos conexiones) | ✅ cada compra marcada y avisada una vez |
| I234-04 | Fallo al guardar el aviso; recuperación en la ejecución siguiente | ✅ sin marca ni aviso; después, los dos |
| I234-05 | Primer recordatorio por ciclo tras «No encuentro el pago» y el reenvío; fallo al guardar; repetición | ✅ dos recordatorios con ciclos distintos |
| I234-06 | Primer escalamiento; otra compra que cruza el plazo el mismo día; compra resuelta antes; repetición; ninguna compra escalada sin aviso que la cuente | ✅ el mismo aviso, recuento nuevo y sin leer |
| I234-07 | Fallo de persistencia del aviso del escalamiento (el del Administrador) y recuperación | ✅ ni el del Dueño ni la marca; después, todo |
| I234-08 | Dos ejecuciones concurrentes del escalamiento | ✅ un aviso por destinatario, cada compra una vez |
| I234-09 | Vendedores distintos, cada uno a su personal, sin datos del cliente | ✅ |
| NE-11 | Escalamiento al vendedor a cargo, según sus permisos | ✅ (sin cambios) |
| — | Reverso `0096_a_0095.sql` sobre la copia de la base habitual: definiciones, índice y privilegios idénticos a la `0095`; reaplicación idéntica; datos sin cambios | ✅ |

### 12.6 Cierre de P03 (2026-12-01, D-285..D-288; solo en QA)

| Id | Escenario | Estado |
|---|---|---|
| CY-01 | El reenvío abre un ciclo con su primer y segundo recordatorio y su escalamiento; el anterior intacto; nada se libera ni cambia dinero | ✅ |
| CY-02 | Reabrir WhatsApp o reintentar no abre ciclo; el reenvío doble abre uno | ✅ |
| CY-03 | Trabajos repetidos y concurrentes sin duplicados | ✅ |
| CY-04 | Desde el tercer ciclo escala sin esperar; no se repite en el mismo ciclo | ✅ |
| CY-05 | El escalamiento de un día anterior no se borra ni se reescribe | ✅ |
| CY-06 | Un fallo al guardar el segundo recordatorio del ciclo nuevo no deja marca; se recupera | ✅ |
| PI-01 | Doble toque: un abono | ✅ |
| PI-02 | Dos solicitudes a la vez con el mismo identificador | ✅ |
| PI-03 | Tiempo de espera antes de guardar: nada queda; el reintento lo registra una vez | ✅ |
| PI-04 | Respuesta perdida después de guardar: el reintento devuelve el original | ✅ |
| PI-05 | Cerrar y volver a abrir: con la clave, el original aunque pasen horas; sin ella, la pregunta | ✅ (base y unitarias) |
| PI-06 | Mismo identificador con otros datos: rechazado, nada registrado | ✅ |
| PI-07 | Abono avisado por el comprador, atendido a la vez desde dos teléfonos | ✅ |
| PI-08 | Abono manual desde otro teléfono: pregunta; confirmado, se registra | ✅ |
| PI-09 | Segundo abono legítimo del mismo valor: aviso solo con boleta en común y dentro de 10 minutos; uno anulado no cuenta | ✅ |
| PI-10 | Otro vendedor no lee, no reutiliza ni salta la operación; `create_payment` cerrado | ✅ |
| PI-11 | Fallo dentro de `create_payment`: ni abono ni operación | ✅ |
| PI-12 | Fallo al guardar la operación: se deshace el abono | ✅ |
| RV-01 | Ningún camino devuelve sin resolución (ni la venta ni una escritura directa); sin pago avisado, lo de siempre | ✅ |
| RV-02..RV-04 | B, C y D con sus protecciones; idempotente; aviso con la resolución; bitácora sin el motivo | ✅ |
| RV-05 | E: protegida, sin pago, un aviso; nada la libera; sin recordatorios de revisar | ✅ |
| RV-06 | F: exige la pendiente y la evidencia; cierra y libera; el comprador no ve motivo ni evidencia | ✅ |
| RV-07 | H: por boleta; vendida al final, la pendiente se cierra como vendida | ✅ |
| RV-08 | G: el pago aparece después; la boleta se compra por el camino de siempre | ✅ |
| RV-09 | Nadie más resuelve ni lee | ✅ |
| RV-10 | Realtime actualiza las dos pantallas, sin datos | ✅ |
| PU-01..PU-06 | Push del comprador: uno por aviso del encargo; dueño de hoy; cambio de cuenta (época y comprobación al entregar); liberar al entrar; personal; RLS; vendedor que también compra | ✅ |
| E2E | «Resolver sin venta» de punta a punta y «¿Es un nuevo abono?» (`cierre-p03.spec.ts`) | ✅ 2/2, y 3/3 repetidas sobre compilación de producción |
| Físico | Push en Android e iPhone instalado, pantalla bloqueada y cambio de cuenta en el mismo teléfono | **Pendiente** (§9) |
