# V2 — Estado de las fases

Estados posibles: `NOT_STARTED` · `IN_PROGRESS` · `BLOCKED` · `READY_FOR_REVIEW` · `VERIFIED`.
`VERIFIED` solo cuando no quedan pruebas críticas pendientes ni discrepancias importantes sin resolver, **y el dueño
revisó la fase**.

| Fase | Nombre | Estado | Fecha | Bloqueos |
|---|---|---|---|---|
| P00 | Auditoría y preparación | **READY_FOR_REVIEW** | 2026-11-29 | Ninguno para cerrar; deja decisiones para P01 |
| P01 | Experiencia unificada del comprador | NOT_STARTED | — | V2-P-01, 02, 03, 05 y 08 |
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
| Estado | `READY_FOR_REVIEW` — pasa a `VERIFIED` cuando el dueño la revise. Resultado: **apto con observaciones** |
| Cambios realizados | Solo documentación |
| Archivos modificados | Nuevos: `docs/purchase-sales-v2/` (nueve documentos, con `NOTION_SYNC.md`). Ajustados: `CLAUDE.md`, `AGENTS.md`, `docs/HANDOFF.md`, `docs/PHASE_STATUS.md`, `docs/DECISIONS.md` (D-270), `docs/KNOWN_ISSUES.md` (I-224), `docs/TEST_RESULTS.md` |
| Componentes reutilizados | No aplica. La matriz está en [`ARCHITECTURE.md`](ARCHITECTURE.md) §2: 19 capacidades del comprador, 10 del vendedor y 8 transversales clasificadas |
| Componentes nuevos | Ninguno |
| Migraciones | Ninguna. Última existente: `0090`; siguiente libre: `0091` |
| Decisiones | D-270 (dónde vive V2); V2-D-01 a V2-D-12 (mías); V2-P-01 a V2-P-12 (pendientes del dueño) en [`DECISIONS.md`](DECISIONS.md) |
| Pruebas ejecutadas | `npm run verify` |
| Resultados | ✅ `tsc`; lint 0 errores, 2 advertencias (las de siempre: «Compilation Skipped: Use of incompatible library»); **125 archivos y 2.455 pruebas unitarias**; `next build` correcto. ⏸ `test:db` y E2E **no ejecutadas**: exigen reiniciar la base local, que tiene datos de revisión del dueño (V2-P-08); el último resultado registrado sobre este mismo commit es el de D-269 en `docs/TEST_RESULTS.md` |
| Evidencias | Recorrido de los dos prototipos ([`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md) §7); lectura completa de la especificación de Notion; tres inventarios de solo lectura (comprador, vendedor, base) contrastados con el código en sus hallazgos críticos; estado de la base local consultado en solo lectura |
| Bloqueos | Ninguno para P00 |
| Próxima acción | El dueño revisa P00 y responde las decisiones que bloquean P01. Después, y solo con su autorización, P01 |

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

### Lo que P00 no hizo, y por qué

| No hecho | Razón |
|---|---|
| `test:db` y E2E de referencia | No se reinicia una base con datos del dueño sin su decisión (V2-P-08) |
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
