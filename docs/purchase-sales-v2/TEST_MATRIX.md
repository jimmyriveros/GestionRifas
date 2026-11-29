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
