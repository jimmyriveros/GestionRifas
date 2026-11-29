# V2 — Relevo operativo

Lo que necesita saber quien abra la siguiente sesión de V2. El relevo general del proyecto sigue en
`docs/HANDOFF.md`; aquí solo va lo de V2.

## 1. Última sesión — P00, 2026-11-29

| Campo | Contenido |
|---|---|
| Resultado | **P00 terminada, a la espera de revisión.** Auditoría, matriz de reutilización, arquitectura objetivo, mapeo de estados, plan P01–P04, matriz de pruebas y registro de riesgos y decisiones. **Deliberadamente fuera:** cualquier funcionalidad de V2, cualquier migración y cualquier escritura en la base local |
| Archivos | `docs/purchase-sales-v2/*` (nuevos); referencias en `CLAUDE.md`, `AGENTS.md`, `docs/HANDOFF.md`, `docs/PHASE_STATUS.md`, `docs/DECISIONS.md` (D-270), `docs/KNOWN_ISSUES.md` (I-224), `docs/TEST_RESULTS.md` |
| Reutilización | No se tocó código. La matriz clasifica 37 capacidades: la mayor parte es `REUSE` o `EXTEND`; lo `NEW` es poco y concreto: declaración de pago, cancelación del comprador, cuentas por compra, marca de atención, avisos del comprador y registro de ayudas |
| Decisiones | D-270; V2-D-01..12 (mías); **V2-P-01..12 pendientes del dueño** |
| Verificación | `npm run verify` ✅ (125 archivos, 2.455 unitarias, compilación). `test:db` y E2E **no ejecutadas** (V2-P-08) |
| Advertencias | Ver §2 |
| Pendiente | Revisión del dueño y respuesta a V2-P-01, 02, 03, 05 y 08. Sincronizar Notion (§4) |
| Git | `feature/portal-comprador`, base `4c04e80`; el hash del commit de P00 va en el informe de entrega. Sin push |

## 2. Trampas y precondiciones

| Trampa | Qué hacer |
|---|---|
| **Hay dos pilas locales de Supabase** (D-271): la **habitual** (`Rifas`), con los datos de revisión del dueño, y la de **QA** (`RifasQA`), desechable. Mismos puertos: nunca a la vez | `npm run qa:status` dice cuál corre. Todo lo que reinicia, siembra o prueba va contra QA: `qa:start` → `qa:reset` → pruebas → `qa:stop`. Contra la habitual esas órdenes **se niegan**. `dev:local` sirve contra la que esté arriba |
| Cambios sin commit del dueño: `next.config.ts`, `DesignFix.txt`, `PublicarProduccion.txt`, `prueba-abono.csv`, `designs/` | No tocarlos, no añadirlos a un commit de V2. `designs/` contiene los prototipos y **no está en Git** (V2-P-10) |
| `.next` después de `npm run verify` | Lleva la dirección de **producción** (`.env.local`). Para servir en local, compilar con `build/i204-i115/lanzar-prod.ts build` o usar `npm run dev:local` |
| El portal del comprador | Solo existe con `RIFAS_BUYER_PORTAL=on` **y** la bandera `buyer_portal`. `npm run dev` (sin `:local`) apunta a producción: no usarlo para V2 |
| Glosario | Aprobado por el dueño el 2026-11-29 (§0.b de `DECISIONS.md`): «Compras en proceso», «Boletas confirmadas», «Ventas pendientes» y las seis etapas. Los nombres internos —`buyer_requests`, `/comprador/solicitudes/…`— **no** se renombran |
| Enlaces vivos | `/comprador/boletas?vendedor=&rifa=&vigencia=current`, `/comprador/solicitudes/{id}?enviada=1`, `/comprador/carritos?catalogo=`, `/seller/carritos/{id}`: se conservan |
| `buyer_request_state` | No se modifica: «Carritos» y sus pruebas dependen de sus cuatro valores (V2-D-10) |
| Venta sin abono | Está permitida y debe seguir estándolo; el prototipo la bloquea |
| Coincidencia por teléfono | El celular no está verificado: nunca se usa para unir un comprador con un cliente sin que el comprador acepte |
| Migraciones | Nuevas desde `0091`; nunca editar `0085`–`0090`; nunca contra Supabase remoto |
| Producción | V2 no se publica: I-219 sigue abierta |

## 3. Antes de empezar P01

1. `git status --short --branch` y `git log --oneline -3`: confirmar que la base sigue siendo el commit de P00.
2. Leer [`MASTER_PLAN.md`](MASTER_PLAN.md), [`PHASE_STATUS.md`](PHASE_STATUS.md) y este archivo.
3. Las cinco decisiones que bloqueaban P01 están resueltas ([`DECISIONS.md`](DECISIONS.md) §0.b). Las que siguen
   abiertas (V2-P-04, 06, 07, 09 a 13) se preguntan al llegar a lo que depende de ellas.
4. Docker arriba y `npm run qa:start`: la pila de QA. Nunca reiniciar la habitual.
5. `npm run qa:reset` y, si hace falta, la línea base: `test:db`, E2E relacionada y tiempos de referencia
   ([`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md) §5).
6. Abrir los dos HTML en el navegador y tenerlos a la vista mientras se construye.
7. Leer en el código, antes de escribir: `src/features/buyers/{queries,actions,rules,copy,request-payment}.ts`,
   `components/{BuyerHeader,BuyerTicketCard,RequestPaymentPanel,CartSubmitPanel,PaymentAccountCard}.tsx`, y de
   `0085` las funciones `buyer_submit_cart`, `buyer_request_state`, `buyer_tickets` y `buyer_requests_list`.

## 4. Notion

**Sin sincronizar.** Las páginas de la raíz «Rifas» se leyeron completas —abren por enlace, sin sesión—, pero el
navegador de la sesión no tenía una cuenta de Notion iniciada y no se pudo escribir. El texto listo para llevar a la
página de la especificación V2 está en [`NOTION_SYNC.md`](NOTION_SYNC.md). Quien tenga acceso de escritura lo copia,
comprueba el resultado y anota la fecha allí.

## 5. Siguiente acción exacta

Esperar la revisión de P00. Con autorización para P01 y las decisiones resueltas: empezar por la línea base (§3,
paso 5) y la migración `0091`.
