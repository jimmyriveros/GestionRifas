# V2 — Relevo operativo

Lo que necesita saber quien abra la siguiente sesión de V2. El relevo general del proyecto sigue en
`docs/HANDOFF.md`; aquí solo va lo de V2.

## 1. Última sesión — cierre de P01 y P02, 2026-11-29

| Campo | Contenido |
|---|---|
| Resultado | **P01 `VERIFIED`** (aprobada por el dueño tras su prueba manual), con el seguimiento tras avisar del pago y la **desactivación segura** (`0092`). **P02 terminada, a la espera de revisión** (`READY_FOR_REVIEW`): «Ventas pendientes», el editor de pago, «No encuentro el pago», el cliente resuelto solo y el contador (`0093`) |
| Archivos | [`ARCHITECTURE.md`](ARCHITECTURE.md) §10.1; `git show --stat` de los commits de la sesión |
| Reutilización | La de §10.1: la transacción de confirmar, la acción, el coordinador de compartir, el selector de cliente, las etiquetas de etapa y el refresco al volver no cambiaron |
| Decisiones | Del dueño: [`DECISIONS.md`](DECISIONS.md) §0.c y §0.d. D-273, D-274, D-275. Mías: V2-D-25 a V2-D-32 |
| Verificación | Todo en la pila de QA. `npm run verify` ✅ (2.505 unitarias, `next build`); `npm run test:db` ✅ 1.783 + 1 omitida; E2E completa 1.145/1.147, con las dos explicadas en `TEST_RESULTS.md` (un tope fijo de `ventas-por-fecha`, corregido, y la pausa, que exige el commit: repetida después del commit `849a6d1`: **4/4**). **No verificado:** dispositivo físico; rendimiento de las pantallas del vendedor (R-04, diferido); la comparación con los prototipos es estructural, no píxel a píxel; la `0092` y la `0093` sobre la base habitual |
| Advertencias | Ver §2 |
| Pendiente | Revisión del dueño de P02; `V2-P-15`; R-04; Notion (§4); pruebas en dispositivo físico |
| Git | `feature/portal-comprador`. Commits: `6a1ba3f` (cierre de P01 y `0092`) y `849a6d1` (P02 y `0093`). Sin push |

**P00** quedó `VERIFIED` el 2026-11-29 (`90e0b6e`, `c07e66a`) y **P01**, el mismo día (`06a4de4`, `6a1ba3f`); sus
registros están en [`PHASE_STATUS.md`](PHASE_STATUS.md).

## 2. Trampas y precondiciones

| Trampa | Qué hacer |
|---|---|
| **Hay dos pilas locales de Supabase** (D-271): la **habitual** (`Rifas`), con los datos de revisión del dueño, y la de **QA** (`RifasQA`), desechable. Mismos puertos: nunca a la vez | `npm run qa:status` dice cuál corre. Todo lo que reinicia, siembra o prueba va contra QA: `qa:start` → `qa:reset` → pruebas → `qa:stop` |
| **La habitual está en la `0091` desde el 2026-11-29** (D-273) | Se aplicó con autorización del dueño y un respaldo probado: `build/purchase-sales-v2/habitual-0091/`, con `LEEME.md`. **Una migración nueva tampoco llega sola a ella:** se aplica con el mismo procedimiento —identificar el contenedor, respaldar, probar la recuperación, comparar la huella antes y después— y solo con su autorización. Nunca se reinicia ni se siembra |
| **La `0092` (desactivación segura) solo está en QA** | La base habitual sigue en la `0091`: con este código, el diálogo de «Desactivar» del personal falla allí hasta que el dueño autorice aplicarla, con el procedimiento de D-273. `buyer_declare_payment` y `buyer_declare_installment` son ahora envolturas de `…_unlocked`: una migración que las toque debe tocar el interior. Si una prueba deja a un vendedor inactivo, las suites siguientes fallan con «catalog_closed»: se reactiva en un `finally` |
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

## 3. Antes de empezar P03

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

## 5. Siguiente acción exacta

Esperar la revisión de P02. Para revisarla a mano con los datos del dueño hay que aplicar la `0092` y la `0093` a la
base habitual, con su autorización y el procedimiento de D-273. Con autorización para P03 y `V2-P-15` resuelta:
empezar por la línea base (§3, paso 5) y por los avisos del comprador sobre `notifications`.
