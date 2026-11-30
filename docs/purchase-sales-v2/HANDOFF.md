# V2 — Relevo operativo

Lo que necesita saber quien abra la siguiente sesión de V2. El relevo general del proyecto sigue en
`docs/HANDOFF.md`; aquí solo va lo de V2.

## 1. Última sesión — P02.1 Final Refinement V2.2, Checkout & Seller Experience, 2026-11-30 (D-279)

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
| **La habitual está en la `0093` desde el 2026-11-29** (D-276; antes, `0091`, D-273) | Se aplicaron con autorización del dueño y un respaldo nuevo probado: `build/purchase-sales-v2/habitual-0093/`, con `LEEME.md`. **Una migración nueva tampoco llega sola**: cada una necesita su autorización y el mismo procedimiento. No se reinicia ni se siembra |
| La `0092` y la `0093` están en QA **y en la habitual** | Desde D-276. Producción sigue en la `0084` |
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

Esperar la aprobación final del dueño de P02.1 con el refinamiento V2.2 (D-279) y su respuesta a `V2-P-17` (I-229). Para
revisarla a mano: §1.a de [`HANDOFF.md`](../HANDOFF.md) global, «Revisión manual de V2.2». P03 no se empieza sin su
autorización.
