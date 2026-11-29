# V2 — Relevo operativo

Lo que necesita saber quien abra la siguiente sesión de V2. El relevo general del proyecto sigue en
`docs/HANDOFF.md`; aquí solo va lo de V2.

## 1. Última sesión — P01, 2026-11-29

| Campo | Contenido |
|---|---|
| Resultado | **P01 terminada, a la espera de revisión** (`READY_FOR_REVIEW`). La experiencia unificada del comprador: compra con seis etapas, «Mis boletas» como centro, «Realiza tu pago», declaración de pago con plazo de revisión, cancelación, reintento, abono posterior, límites y navegación de tres secciones. **Deliberadamente fuera:** todo lo del vendedor salvo cuatro avisos nuevos, la ayuda y los avisos del comprador, producción |
| Archivos | [`ARCHITECTURE.md`](ARCHITECTURE.md) §9.1; `git show --stat` del commit de P01 |
| Reutilización | La de §9.1. Lo nuevo: la migración `0091`, cuatro componentes y tres módulos en `features/buyers/` |
| Decisiones | Del dueño: D01 a D05 (§0.b de [`DECISIONS.md`](DECISIONS.md)). D-272. Mías: V2-D-12 y V2-D-14 a V2-D-24 |
| Verificación | `npm run verify` ✅ (127 archivos, **2.477** unitarias; lint 0 errores; compilación). `npm run test:db` ✅ **72 archivos, 1.772 + 1 omitida**, sobre `qa:reset` —la primera pasada dio 1.771: faltaba declarar las once RPC nuevas en la lista de `catalog.test.ts`—. E2E completa ⚠️ **1.129/1.134** en 1,1 h: los cinco fallos son de pantallas que P01 no tocó —I-090, I-148, I-222, **I-227** (nueva: `back-navigation:127` pierde el clic; con el código de `c07e66a` falla 6 de 16 y con P01, 4 de 16) y `pausa-publicacion:185`, que exige la migración en un commit: **después del commit `06a4de4`, con el servidor reiniciado, 4/4**—. Suites nuevas: base **27/27**, `compra-v2` **15/15**, `compra-v2-movil` **4/4**, `plazo-revision-pago` **2/2**. Reverso de la `0091` ensayado en QA. 84 capturas en siete anchos, sin desbordes. Detalle: `TEST_RESULTS`, «P01» |
| Advertencias | Ver §2 |
| Pendiente | Revisión del dueño; V2-P-04, 06, 07, 09 a 14; Notion (§4); prueba en dispositivo físico |
| Git | `feature/portal-comprador`, sobre `c07e66a` (cierre de P00). El commit de P01 es **`06a4de4`**. Sin push |
| Cierre de P01 (D-274) | El dueño aprobó P01 tras probarla. Hechos: el seguimiento tras avisar del pago (BR-Y67) y la **desactivación segura** (`0092`, BR-Y59..BR-Y66). **La `0092` solo está en QA.** P02, en curso |

**P00** —auditoría y plan— quedó `VERIFIED` el 2026-11-29 (`90e0b6e` y `c07e66a`); su registro está en
[`PHASE_STATUS.md`](PHASE_STATUS.md).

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

## 3. Antes de empezar P02

1. `git status --short --branch` y `git log --oneline -4`: confirmar que la base es el commit de P01 (`06a4de4`) o el de su nota de cierre.
2. Leer [`MASTER_PLAN.md`](MASTER_PLAN.md) §4 P02, [`PHASE_STATUS.md`](PHASE_STATUS.md), [`ARCHITECTURE.md`](ARCHITECTURE.md)
   §2.2, §5.2, §5.3 y §9.3, y este archivo.
3. Preguntar al dueño lo que P02 necesita decidido: **V2-P-04** («No encuentro el pago»), **V2-P-06** (dónde va
   «Ventas pendientes» en el teléfono), **V2-P-07** («Mis ventas»), **V2-P-14** (compras de un vendedor desactivado)
   y las etiquetas del vendedor para las etapas.
4. Docker arriba, `npm run qa:start` y `npm run qa:reset`. Nunca reiniciar la habitual.
5. Línea base de P02: `npm run test:db` y la E2E de `carritos`, `compartir-afiche`, `payments` y `abono`.
6. Abrir los dos HTML y recorrer los escenarios 04, 05, 06, 08, 10 y 12 en la vista «Vendedor».
7. Leer en el código, antes de escribir: `src/features/buyer-requests/` entero, `payments/allocation.ts`
   (su comentario de cabecera no describe lo que hace: R-22), `create_payment` y, de la `0085`,
   `seller_process_buyer_request` y `seller_buyer_requests`.

## 4. Notion

**Sin sincronizar.** Las páginas de la raíz «Rifas» abren por enlace, sin sesión, y no se pudo escribir. Los textos
listos para llevar a la página de la especificación V2 —la sección 16, de P00, y la 17, de P01— están en
[`NOTION_SYNC.md`](NOTION_SYNC.md). Quien tenga acceso de escritura los copia, comprueba el resultado y anota la fecha
allí.

## 5. Siguiente acción exacta

Esperar la revisión manual de P01 y las decisiones del dueño ([`PENDING_DECISIONS.md`](PENDING_DECISIONS.md) y
[`SAFE_DEACTIVATION.md`](SAFE_DEACTIVATION.md) §8). Si aprueba la desactivación segura, es lo primero, con la
migración `0092`. Con autorización para P02 y sus decisiones resueltas: empezar por la línea base (§3, paso 5) y por
«Ventas pendientes» sobre `buyer_request_stage`.
