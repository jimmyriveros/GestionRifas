# Purchase & Sales Experience V2 — Plan maestro

Documento de entrada de la evolución **«Unified Purchase & Sales Experience V2»**. Quien continúe una fase
empieza aquí, sigue con [`PHASE_STATUS.md`](PHASE_STATUS.md) y [`HANDOFF.md`](HANDOFF.md), y no depende de
ninguna conversación anterior.

- **Creado:** 2026-11-29 (P00). **Rama:** `feature/portal-comprador`. **Base:** `4c04e80`, migración `0090`.
- **Alcance de publicación:** todo V2 es **solo local** y vive detrás del doble interruptor del portal del comprador
  (BR-Y30). Nada de este plan autoriza push, despliegue, migraciones remotas ni cerrar I-219.
- **Encargo original:** el prompt maestro del dueño del 2026-11-29 («Unified Purchase & Sales Experience V2»). Este
  documento lo resume; si hay duda, manda el encargo y, después, lo que el dueño decida en
  [`DECISIONS.md`](DECISIONS.md) §2.

## 1. Objetivo y principio rector

Simplificar la compra (comprador) y la venta (vendedor) de boletas del catálogo, con componentes y motores
reutilizables.

> **Si el sistema puede resolver una tarea automáticamente, de forma correcta y segura, no le traslada esa
> complejidad al usuario.**

No es un proyecto nuevo: se reutiliza lo que D-263 a D-269 ya construyeron (migraciones `0085`–`0090`).

## 2. Fuentes y su jerarquía para V2

| # | Fuente | Dónde | Estado en P00 |
|---|---|---|---|
| 1 | Encargo del dueño y sus decisiones posteriores | Prompt maestro; [`DECISIONS.md`](DECISIONS.md) §2 | Leído |
| 2 | Código, migraciones y pruebas reales | `src/`, `supabase/migrations/`, `tests/` | Inventariado ([`CURRENT_STATE_AUDIT.md`](CURRENT_STATE_AUDIT.md)) |
| 3 | Reglas y decisiones vigentes | `docs/BUSINESS_RULES.md` (BR-Y01..45), `docs/DECISIONS.md` (D-263..269) | Leídas |
| 4 | Especificación funcional V2 (Notion) | <https://app.notion.com/p/4276251dfeb7814c8295e2e77e56455f> | Leída completa (15 secciones) |
| 5 | Prototipos HTML (14 escenarios) | `designs/index-mobile.html`, `designs/index-tablet-pc.html` | Recorridos en el navegador |
| 6 | Sistema de diseño | Notion <https://app.notion.com/p/4276251dfeb7813aa7f8e1166c068816>, Figma `7KIwO0iiGpksLSNjMeSa4X`, `src/app/globals.css`, `docs/design-system/RIFAS_DESIGN_SYSTEM_HANDOFF.md` | Leído; Figma accesible (8 páginas, sin frames de V2) |
| 7 | Guía de textos | `docs/UX_COPY_GUIDELINES.md` | Vigente; choca con textos del prototipo (ver [`DECISIONS.md`](DECISIONS.md) V2-P-05) |

Los HTML son **referencia de experiencia**, no de arquitectura: su lógica simulada, sus datos y sus restricciones de
demostración no se copian (lista en [`CURRENT_STATE_AUDIT.md`](CURRENT_STATE_AUDIT.md) §6).

**La especificación de Notion numera las fases 00–06; el encargo, P00–P04. Manda el encargo:**

| Encargo | Notion | Contenido |
|---|---|---|
| P00 | 00 (y 01, ya entregada: los HTML) | Auditoría y preparación |
| P01 | 02 (parte) + 03 | Experiencia unificada del comprador |
| P02 | 04 | Experiencia unificada del vendedor |
| P02.1 | 16 | Seller Experience Refinement: refinamiento visual del vendedor y primeros patrones reutilizables (encargo «RIFAS — P02.1») |
| P03 | 02 (Help Engine) + 05 | Motores transversales y automatización |
| P04 | 06 | QA integral y estabilización |

## 3. Reglas de trabajo de todas las fases

| Regla | Detalle |
|---|---|
| Una fase por autorización | Se ejecuta solo la fase pedida y se **detiene** al cerrarla (`CLAUDE.md` §1). Estas fases no usan etiqueta `fase-N` ni reabren el plan original de nueve fases (§34.2: mantenimiento posterior) |
| REUSE → EXTEND → REFACTOR → NEW → DEFER | Antes de crear, se consulta la matriz de [`ARCHITECTURE.md`](ARCHITECTURE.md) §2 y se busca en el código |
| La base manda | Estados financieros, disponibilidad y permisos se deciden en PostgreSQL; la interfaz solo presenta |
| Migraciones | Solo **nuevas** (`0091`+), incrementales y aditivas; nunca se editan `0085`–`0090`; solo contra Supabase **local** |
| Datos locales del dueño | La base local tiene datos de revisión. **No se reinicia** sin decisión expresa (V2-P-08) |
| Textos | `docs/UX_COPY_GUIDELINES.md` manda; un término nuevo entra primero al glosario (Anexo A) |
| Fidelidad visual | Protocolo de [`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md): aplicación local real, 7 anchos, comparación con los HTML |
| Sin optimismo financiero | Una venta no se muestra confirmada hasta que responde el servidor |
| Git | Commit local por fase; sin push, merge ni despliegue sin autorización; se conservan los cambios sin commit del dueño |
| Punto de control | Se detiene y se pregunta ante: contradicción entre especificación y reglas reales, cambio comercial no aprobado, riesgo de datos, privacidad o permisos, migración destructiva, riesgo de seguridad |

## 4. Fases

Estado vivo en [`PHASE_STATUS.md`](PHASE_STATUS.md). Aquí, el alcance y el criterio de cierre.

### P00 — Auditoría y preparación

Sin funcionalidad ni migraciones. Entrega: auditoría, matriz de reutilización, arquitectura objetivo, mapeo de
estados, plan, matriz de pruebas y registro de riesgos y decisiones. **Hecha el 2026-11-29.**

### P01 — Experiencia unificada del comprador

| Bloque | Qué se construye | Depende de |
|---|---|---|
| 1. Navegación | «Mis boletas» como centro; «Carritos» y «Mis solicitudes» salen del menú, sus rutas siguen abriendo | V2-P-05 |
| 2. «Mis boletas» | Resumen (boletas confirmadas, saldo pendiente), compras en proceso, boletas confirmadas agrupadas por vendedor y compra | — |
| 3. Smart Ticket Card | `BuyerTicketCard` extendida: pagada sin barra ni saldo cero; abonada con valor, abonado, falta y barra; sin pagar con saldo | — |
| 4. Checkout | Seleccionar → «Continuar al pago» (envía y reserva) → cuentas y copiar → comprobante por WhatsApp → espera | V2-P-01 |
| 5. Declaración de pago | Registro idempotente «el comprador indicó que pagó», separado del contacto informativo | V2-P-01, V2-P-04 |
| 6. Purchase Status | Capa única de estado visible (comprador y vendedor) + indicador de etapas + ayuda en línea | V2-P-02, V2-P-05 |
| 7. Abono posterior (lado comprador) | Cuentas del vendedor desde una boleta con saldo, y su declaración | V2-P-11 |
| 8. Contratos de eventos | Filas persistentes y deduplicadas que P02 y P03 consumen ([`ARCHITECTURE.md`](ARCHITECTURE.md) §6) | — |

**No cambia** el flujo vigente del vendedor: «Carritos» sigue atendiendo con `seller_process_buyer_request`.
**Cierre:** validación visual y funcional del comprador en móvil, tablet y PC; pruebas de seguridad, estados, reservas,
WhatsApp y compatibilidad; documentación; detenerse.

### P02 — Experiencia unificada del vendedor

| Bloque | Qué se construye |
|---|---|
| 1. Ventas pendientes | La lista de trabajo que sustituye a la vista de «Carritos»: por confirmar primero, luego pendientes de pago; lo confirmado sale solo |
| 2. Customer Resolution | Cliente resuelto sin elegir: vinculado → «Ya forma parte de tus clientes»; si no → «Se agregará al confirmar»; lo ambiguo, por la vía segura que ya existe |
| 3. Smart Payment Editor | Marcar todas pagadas, monto global repartido, monto por boleta, estado derivado, un solo «Confirmar venta» |
| 4. Confirmación | La transacción de siempre (`seller_process_buyer_request`), con sus excepciones (devolver, dejar pendiente, «No encuentro el pago») en un menú contextual |
| 5. Sincronización | Ventas pendientes, «Mis boletas» del comprador, clientes, pagos y saldos al día sin recargar a mano |
| 6. Abonos posteriores | El motor de pagos de siempre, con protección de reintento |
| 7. Compartir | D-269 tal cual, opcional |

**Cierre:** recorrido completo comprador–vendedor; todos los escenarios financieros, cliente nuevo y existente,
concurrencia, errores de guardado y regresiones; documentación; detenerse.

### P02.1 — Seller Experience Refinement

Encargo del dueño posterior a su prueba de P02 (DECISIONS V2 §0.f). **Sin migraciones**, solo presentación e
interacción sobre lo que ya funciona. Referencia visual: `designs/Rifas_Seller_Experience_V2_1/` (prevalece sobre los
HTML de P02 en estas pantallas). Notion: sección 16 de la especificación V2.

| Bloque | Qué se construye |
|---|---|
| 1. Confirmar venta | Task Layout: cabecera con volver y etapa; el cliente una vez (Customer Context); «Boletas de la compra» con sus acciones encima; resumen lateral fijo; barra inferior compacta en el teléfono |
| 2. Ticket Card | La boleta con su icono, sus números, su **precio de venta siempre visible** (BR-P14), su estado, la línea perforada y su dinero |
| 3. Payment Allocation Editor | Montos por boleta como única fuente; «Pago total»; «Marcar todas como pagadas»; «Repartir un pago» temporal y exacto; errores sin perder datos (BR-Y79, BR-Y80) |
| 4. Revisión y éxito | «Revisa la venta» con cada boleta; «¡Venta confirmada!» o «Venta parcialmente confirmada» desde el servidor (BR-Y81, BR-Y82) |
| 5. Compartir | Share Composer en dos columnas con la imagen real, el mensaje y las opciones del dispositivo (BR-Y83) |
| 6. Registrar abono | El mismo editor con `create_payment`: desde una boleta, desde el cliente y desde «Mis pagos» (BR-Y84, BR-Y85) |
| 7. Ayuda contextual | «Ayuda» junto al título de la sección, abierta en el sitio; base para el Help Engine de P03 |

**Cierre:** las acciones de P02 siguen funcionando; validación visual contra los HTML en los siete anchos y los dos
temas; pruebas financieras y de seguridad; patrones documentados (`ARCHITECTURE.md` §11); detenerse **antes de P03**.

### P02.1 — Final Refinement V2.2 (Checkout & Seller Experience)

Encargo del dueño tras probar P02.1 (DECISIONS V2 §0.h, D-279). **Sin migraciones.** Contrato visual:
`designs/Rifas_Experience_V2_2/` (12 escenarios); V2.1 sigue mandando en revisión, éxito y compartir. Notion:
sección 17 de la especificación V2.

| Bloque | Qué se construye |
|---|---|
| A. Checkout unificado | Checkout Layout: Selección · Tu cuenta · Pago, iguales con sesión y sin ella; login, registro, recuperación y activación dentro de «Tu cuenta»; «Continuar al pago» es lo único que reserva; revalidar disponibilidad y precio; «Realiza tu pago» en el mismo layout (BR-Y87..BR-Y89) |
| B. Vendedor | Resumen proporcional por contenedor; Ticket Card en tres zonas; menú contextual anclado / hoja inferior; encabezado con la fecha de la compra y su plazo (BR-Y90, BR-Y91) |
| C. Design System | Tokens existentes; `--catalog-link` para los enlaces del checkout; Popover nuevo sobre Radix |
| D/E. Pruebas y validación 1:1 | Unitarias, base, E2E de comprador y vendedor; capturas del prototipo y de la app con el mismo ancho en `build/purchase-sales-v2/p02.1/v2.2/` |

**Cierre:** `READY_FOR_REVIEW` hasta la aprobación del dueño; detenerse **antes de P03**.

### P03 — Motores transversales y automatización

| Bloque | Qué se construye |
|---|---|
| Realtime Sync | Señales sin datos publicadas por la base tras cada operación confirmada, por canal privado autorizado en la base; `SyncScope`, `RealtimeSyncProvider`, `SyncDraftNotice` (D-280, `0094`) |
| Notification Engine | La bandeja del comprador sobre la misma campana; avisos del comprador y del vendedor; enlaces profundos; deduplicación (D-281, `0095`) |
| Recordatorios | Segundo recordatorio y escalamiento por recuentos (V2-P-13); la compra vencida se marca y avisa |
| Help Engine | Registro tipado y cinco niveles: integrada, bajo demanda, tip, guía y centro de ayuda (D-282, sin migración) |

Encargo «RIFAS — P03» (DECISIONS V2 §0.i), que amplió el plan original: la sincronización en tiempo real pasó de
«solo si se justifica» a **prioridad**, tras la prueba del dueño. Tal como quedó: [`ARCHITECTURE.md`](ARCHITECTURE.md)
§13. **Hecha el 2026-11-30; `READY_FOR_REVIEW`.** No se construyó el aviso en el teléfono del comprador (`V2-P-19`).

### P04 — QA integral y estabilización

Los 14 escenarios de los dos HTML más los reales de [`TEST_MATRIX.md`](TEST_MATRIX.md); seguridad, integridad
financiera, concurrencia, regresiones, validación visual en los siete anchos, comparación de rendimiento y
entregables del encargo §P04.7. Resultado: **candidato a producción, no un despliegue**.

## 5. Orden de implementación recomendado

1. **Antes de P01:** el dueño resuelve las decisiones marcadas «bloquea P01» en [`DECISIONS.md`](DECISIONS.md) §2
   (V2-P-01, 02, 03, 05, 08).
2. P01 en este orden: línea base de pruebas y rendimiento → migración `0091` (lecturas y declaración) → capa de
   estado → «Mis boletas» → checkout → abono posterior → pruebas y validación visual.
3. P02: migración `0092` → Ventas pendientes → editor → excepciones → abonos con reintento seguro.
4. P03: migraciones `0094` y `0095` → Realtime Sync → avisos del comprador y recordatorios → Help Engine.
5. P04: QA completa y evidencias.

## 6. Cómo continuar desde una sesión nueva

Ante «Continúa con P0X de Purchase & Sales Experience V2»:

1. Leer `CLAUDE.md` (o `AGENTS.md`) y `git status --short --branch`.
2. Leer este archivo, [`PHASE_STATUS.md`](PHASE_STATUS.md) y [`HANDOFF.md`](HANDOFF.md).
3. Verificar el entorno: Docker y Supabase local arriba, última migración aplicada, **qué datos hay en la base local**
   antes de cualquier reinicio (V2-P-08).
4. Identificar la última fase `VERIFIED` y comprobar que las decisiones que bloquean la fase pedida están resueltas.
5. Ejecutar solo esa fase, con [`ARCHITECTURE.md`](ARCHITECTURE.md) y [`TEST_MATRIX.md`](TEST_MATRIX.md) como guía.
6. Al cerrar: actualizar `PHASE_STATUS.md` y `HANDOFF.md` de esta carpeta, los documentos globales que cambien
   (`BUSINESS_RULES`, `DECISIONS`, `DATA_MODEL`, `SECURITY`, `TEST_RESULTS`, `KNOWN_ISSUES`, `UX_COPY_GUIDELINES`),
   `docs/HANDOFF.md` §1.a y Notion; commit local; detenerse.

## 7. Mapa de esta carpeta

| Documento | Responde |
|---|---|
| `MASTER_PLAN.md` | Qué es V2, sus fases y cómo se continúa |
| [`CURRENT_STATE_AUDIT.md`](CURRENT_STATE_AUDIT.md) | Qué existe hoy (código, base, motores) y qué proponen los prototipos |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Matriz de reutilización, arquitectura objetivo, mapeo de estados, eventos, migraciones y rollback |
| [`DECISIONS.md`](DECISIONS.md) | Decisiones técnicas de V2 y **decisiones pendientes del dueño**; riesgos |
| [`PHASE_STATUS.md`](PHASE_STATUS.md) | Estado de cada fase con su registro |
| [`TEST_MATRIX.md`](TEST_MATRIX.md) | Escenarios × capas de prueba |
| [`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md) | Protocolo visual, referencias y evidencias |
| [`HANDOFF.md`](HANDOFF.md) | Relevo operativo de V2: última sesión y siguiente acción |
| [`NOTION_SYNC.md`](NOTION_SYNC.md) | Lo que falta llevar a Notion, mientras no haya acceso de escritura |
| [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md) | Las decisiones pendientes del dueño, explicadas sin código: problema, hoy, propuesta, alternativas, recomendación, impacto y qué fase bloquean |
| [`SAFE_DEACTIVATION.md`](SAFE_DEACTIVATION.md) | Desactivación segura de vendedores (V2-P-14): lo aprobado, la auditoría de hoy y la propuesta de implementación, **sin revisar** |

**Una sola fuente por tema.** Las reglas de negocio aprobadas viven en `docs/BUSINESS_RULES.md` y las decisiones
aceptadas en `docs/DECISIONS.md`; esta carpeta guarda el plan, las **propuestas** y lo **pendiente**. Cuando una
propuesta se implementa, se registra allí (`BR-Y46`+, `D-271`+) y aquí queda solo el enlace.
