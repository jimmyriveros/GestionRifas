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
| **La base local tiene datos de revisión del dueño** (rifas «Revisión Comprador A/B (ficticia)», 6 cuentas de comprador, 7 solicitudes) | **No** ejecutar `npm run db:reset`, `seed:local`, `test:db` ni E2E hasta que el dueño elija el protocolo (V2-P-08). `seed-buyer-demo.ts` también escribe sobre esos datos |
| Cambios sin commit del dueño: `next.config.ts`, `DesignFix.txt`, `PublicarProduccion.txt`, `prueba-abono.csv`, `designs/` | No tocarlos, no añadirlos a un commit de V2. `designs/` contiene los prototipos y **no está en Git** (V2-P-10) |
| `.next` después de `npm run verify` | Lleva la dirección de **producción** (`.env.local`). Para servir en local, compilar con `build/i204-i115/lanzar-prod.ts build` o usar `npm run dev:local` |
| El portal del comprador | Solo existe con `RIFAS_BUYER_PORTAL=on` **y** la bandera `buyer_portal`. `npm run dev` (sin `:local`) apunta a producción: no usarlo para V2 |
| Glosario | «Compra», «Ventas pendientes», «Pendiente de pago» y «Cancelada» chocan con el Anexo A. No se escriben en pantalla hasta resolver V2-P-05 |
| Enlaces vivos | `/comprador/boletas?vendedor=&rifa=&vigencia=current`, `/comprador/solicitudes/{id}?enviada=1`, `/comprador/carritos?catalogo=`, `/seller/carritos/{id}`: se conservan |
| `buyer_request_state` | No se modifica: «Carritos» y sus pruebas dependen de sus cuatro valores (V2-D-10) |
| Venta sin abono | Está permitida y debe seguir estándolo; el prototipo la bloquea |
| Coincidencia por teléfono | El celular no está verificado: nunca se usa para unir un comprador con un cliente sin que el comprador acepte |
| Migraciones | Nuevas desde `0091`; nunca editar `0085`–`0090`; nunca contra Supabase remoto |
| Producción | V2 no se publica: I-219 sigue abierta |

## 3. Antes de empezar P01

1. `git status --short --branch` y `git log --oneline -3`: confirmar que la base sigue siendo el commit de P00.
2. Leer [`MASTER_PLAN.md`](MASTER_PLAN.md), [`PHASE_STATUS.md`](PHASE_STATUS.md) y este archivo.
3. Comprobar que el dueño respondió V2-P-01, 02, 03, 05 y 08. **Si falta alguna, preguntar antes de construir lo que
   depende de ella** y avanzar solo con lo que no depende (lecturas unificadas, tarjeta de boleta, estados de carga y
   error).
4. Docker y Supabase local arriba; consultar en solo lectura qué hay en la base antes de cualquier reinicio.
5. Línea base con el protocolo elegido: `test:db`, E2E relacionada, y tiempos de referencia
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
