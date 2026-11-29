# V2 — Estado de las fases

Estados posibles: `NOT_STARTED` · `IN_PROGRESS` · `BLOCKED` · `READY_FOR_REVIEW` · `VERIFIED`.
`VERIFIED` solo cuando no quedan pruebas críticas pendientes ni discrepancias importantes sin resolver, **y el dueño
revisó la fase**.

| Fase | Nombre | Estado | Fecha | Bloqueos |
|---|---|---|---|---|
| P00 | Auditoría y preparación | **VERIFIED** | 2026-11-29 | — |
| P01 | Experiencia unificada del comprador | IN_PROGRESS | 2026-11-29 | — (autorizada por el dueño al cerrar P00) |
| P02 | Experiencia unificada del vendedor | NOT_STARTED | — | P01; V2-P-04, 06, 07 |
| P03 | Motores transversales y automatización | NOT_STARTED | — | P02; V2-P-09 |
| P04 | QA integral y estabilización | NOT_STARTED | — | P03 |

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
| Alcance | [`MASTER_PLAN.md`](MASTER_PLAN.md) §4 P01 |
| Estado | `NOT_STARTED` |
| Requisitos previos | P00 revisada; V2-P-01, 02, 03, 05 y 08 resueltas |
| Primera tarea | Línea base: `test:db`, E2E relacionada y tiempos de referencia, con el protocolo elegido en V2-P-08 |
| Migración prevista | `0091` ([`ARCHITECTURE.md`](ARCHITECTURE.md) §7.1) |

## P02 — Experiencia unificada del vendedor

| Campo | Registro |
|---|---|
| Estado | `NOT_STARTED` |
| Requisitos previos | P01 `VERIFIED`; V2-P-04, 06 y 07 |
| Migración prevista | `0092` |

## P03 — Motores transversales y automatización

| Campo | Registro |
|---|---|
| Estado | `NOT_STARTED` |
| Requisitos previos | P02 `VERIFIED`; V2-P-09 |
| Migración prevista | `0093` |

## P04 — QA integral y estabilización

| Campo | Registro |
|---|---|
| Estado | `NOT_STARTED` |
| Requisitos previos | P03 `VERIFIED` |
| Entregables | Los doce del encargo §P04.7 (resultados por capa, evidencia visual, comparación de rendimiento, migraciones, riesgos residuales, pendientes de prueba física, rollback, estado de la rama, instrucciones) |
