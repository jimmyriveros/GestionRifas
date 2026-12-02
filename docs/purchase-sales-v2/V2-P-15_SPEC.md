# V2-P-15 — Compras protegidas de un vendedor suspendido: contrato simplificado

**Estado: PROPUESTA SIMPLIFICADA, sin implementar** (encargo «P03: Última revisión local y simplificación de V2-P-15»,
2026-12-02). Sustituye a la propuesta del 2026-12-01 (expediente, tipos de evidencia, referencia única), que queda en
el historial de Git (`2ab371b`) y se resume en §9. **No se implementa ningún permiso financiero excepcional ni ningún
cambio de atribución de pagos hasta que el dueño revise este contrato.** Sigue siendo **gate obligatorio de
producción** (`PRE_PRODUCTION_PROPOSALS.md` §0).

**Principio:** Rifas no verifica dinero ni lleva expedientes. Registra **lo que una persona autorizada decide** sobre
**una compra concreta**, a nombre de **quien de verdad recibió el dinero**, con las piezas que ya existen.

---

## 1. Lo que ya funciona hoy (0092, sin cambios)

| Escenario | Qué pasa | Dónde |
|---|---|---|
| **A. Sin compras pendientes** | La desactivación normal; si hace falta, la suspensión inmediata | «Desactivar» de siempre, con la guarda `memberships_guard_safe_exit`; `suspend_member` (0092) |
| **B. Con compras pendientes** | El diálogo cuenta lo pendiente —«N compras con un pago por verificar y M abonos avisados sin registrar»—, sin nombres ni importes | `member_deactivation_blockers` (0092), `DeactivateMemberDialog` |
| | La desactivación normal **sigue bloqueada** mientras haya dinero por verificar | `memberships_guard_safe_exit` (0092) |
| | Quien tiene `members.suspend` —**solo el Dueño**— puede **suspender de inmediato**, con motivo | `suspend_member` |
| | Las compras protegidas **siguen protegidas**: nada se libera solo, nadie más ve la cartera | BR-Y49, BR-Y61 |
| | El vendedor **no** se reactiva para resolverlas | Encargo, §3 |
| **Después** | La ficha del vendedor suspendido dice «Suspendido · N operaciones por resolver» | `DEACTIVATION_COPY.pendingBadge` |
| | El escalamiento por recuento sigue llegando al Dueño y a los Administradores (0095, y desde el tercer ciclo enseguida, 0097) | `process_purchase_followups` |

**Quién hace qué:**

| Rol | Puede | No puede |
|---|---|---|
| Administrador | Ver los recuentos, desactivar a quien no tenga pendientes, **escalar** al Dueño: el diálogo ya le dice «el Dueño puede suspender el acceso de inmediato» | Suspender (no tiene `members.suspend`), resolver compras, ver la cartera. **Sus permisos financieros no se amplían** |
| Dueño | Suspender; y, **con esta propuesta**, resolver **una** compra protegida de un vendedor suspendido | Ver la cartera general del vendedor, reactivarlo para resolver, registrar como suyo un dinero que recibió el vendedor |

## 2. La resolución excepcional del Dueño (lo único nuevo)

**Entrada.** En la ficha del vendedor suspendido, junto a «Suspendido · N operaciones por resolver», un enlace
**«Revisar operaciones»** lista **solo sus compras protegidas** —referencia, rifa, boletas pendientes y la fecha del
aviso de pago— y abre **una** en una pantalla de tarea (`TaskLayout`). No es un módulo nuevo: es la ficha que ya
existe, con una lista y una tarea.

**Qué ve de esa compra** (lo que la compra misma trae, nada de la cartera):

| Ve | No ve |
|---|---|
| Referencia, rifa, números y valor de las boletas pendientes, fecha del aviso y ciclos de revisión | Teléfono, correo ni otras compras del comprador |
| El nombre del comprador **tal como lo escribió en la compra** | Los clientes, saldos, ganancias ni el cierre del vendedor |
| Las resoluciones que la compra ya tenga (V2-P-18) | El motivo que escribió el vendedor, comprobantes (Rifas no los guarda) |

**Las tres decisiones**, con las piezas de siempre:

| | Decisión | Cuándo | Qué registra | Reutiliza |
|---|---|---|---|---|
| **A** | **Mantener pendiente** | No hay información confiable | **Nada** cambia: sigue «Requiere atención» y protegida. Solo una línea de bitácora con la nota | — |
| **B** | **Cerrar sin venta** | Se resolvió por fuera: **cancelación acordada** o **dinero ya devuelto** | Una nota breve y la confirmación expresa **«No queda dinero pendiente de devolver»**. Las boletas vuelven al catálogo **solo si todas las protecciones se cumplen**. Ni pago ni devolución ficticios | La resolución de la `0099` (`agreed_cancellation` / `refund_done`), su diálogo y su disparador |
| **C** | **Confirmar compra** | Hay información confiable de que el vendedor **recibió** el dinero | La confirmación normal: boletas asignadas y el abono que se indique, **a nombre del vendedor suspendido**. Sin comprobante ni extracto obligatorios | La venta de siempre (`seller_process_buyer_request` por dentro), el editor, `ReviewDialog`, `TaskSuccess` |

**C, en detalle — la atribución no se toca:**

| Sobre | Efecto |
|---|---|
| Cliente | El del vínculo del comprador en la cartera **del vendedor suspendido**; si no hay, uno nuevo **en esa cartera**, como en una venta normal. Sin selector de clientes: no se abre la cartera |
| Pago | `payments.seller_id` = **vendedor suspendido**; `created_by` = Dueño. Las reglas de siempre: sin sobrepago, atómico, idempotente |
| Saldos y estados | Los de siempre (Pagada, Abonada, Sin pagar) |
| Ganancias | Las del vendedor suspendido, como en cualquier venta suya |
| Cierre de cuentas | Entra en **su** cuenta: aumenta lo que **él** debe entregar. «Recibido» no cambia: la organización no recibió ese dinero |
| Inventario | Las boletas que no se confirmen quedan **pendientes** y protegidas; C no devuelve nada (eso es B) |

**Si la información no alcanza para C, es A.** Rifas no pide pruebas: confía en la decisión de quien tiene el permiso,
y la deja escrita.

## 3. Lo que recibe el comprador

Lo de siempre, solo y al momento: el aviso de la operación (`buyer_notify_operation`: «Tu compra fue confirmada», «…
confirmó 2 de 3», o la de una compra cancelada) en su campana y en su teléfono (`buyer_push_kinds`), y su pantalla se
actualiza por Realtime Sync. En A no recibe nada nuevo: sigue leyendo que su pago está en revisión.

## 4. Trazabilidad mínima

Una línea en `audit_logs` por decisión, con el escritor de siempre (`write_audit_log`):

| Campo | Valor |
|---|---|
| Acción | `buyer_request.owner_resolution` |
| Entidad | La compra; en `new_values`, las boletas, la decisión (A, B o C) y la nota breve |
| Quién y cuándo | `user_id` del Dueño y `created_at` |
| Lo que **no** lleva | Datos bancarios, referencias de transacción, comprobantes, teléfonos |

## 5. Permisos indispensables

| Pieza | Por qué |
|---|---|
| **Una capacidad nueva**, `purchases.resolve_protected`, **solo del Dueño** (D-200: se autoriza por capacidad, no por rol) | Es la única puerta. El Administrador **no** la recibe; dársela sería otra decisión del dueño |
| Las tres RPC del Dueño, `SECURITY DEFINER`, **por compra**: listar las protegidas de un vendedor **suspendido**, leer **una** y resolverla | Comprueban la capacidad, que la membresía está inactiva por suspensión (`user.suspend` en la bitácora, 0092) y que la compra tiene el pago avisado y boletas pendientes. Un vendedor activo o reactivado vuelve a ser el único que la resuelve |
| Ningún permiso sobre tablas | Todo pasa por las RPC; la cartera sigue cerrada por RLS |

## 6. Migración

**Sí, una pequeña (sería la `0101`)**, sin cambios de datos:

| Pieza | Detalle |
|---|---|
| Catálogo | `members.suspend` sigue igual; se añade `purchases.resolve_protected` al Dueño |
| Venta | `seller_process_buyer_request` se separa en una interna que recibe **el vendedor de la compra** (dueño del cliente y del pago) y **el actor** (quien registra). La de siempre la llama con los dos iguales; la del Dueño, con el suspendido como vendedor |
| Resolución | `seller_resolve_without_sale` igual: la interna acepta al Dueño como actor (`buyer_line_resolutions` gana una columna `actor_id`). En B, «dinero ya devuelto» es un `refund_done` **sin** devolución pendiente previa solo cuando el actor es el Dueño |
| RPC nuevas | `owner_protected_purchases(seller)`, `owner_protected_purchase(request)` y `owner_resolve_protected_purchase(request, operation_id, decision, note, lines, no_money_pending)` |
| Bitácora | La línea de §4 |

## 7. Qué NO se construye

Ningún sistema de disputas, motor de devoluciones, gestor de comprobantes, verificación bancaria, expediente, módulo
administrativo nuevo ni estado comercial nuevo. Las únicas marcas internas son datos de apoyo (`actor_id`, la línea de
bitácora).

## 8. Pruebas, cuando se apruebe

| Prueba | Qué demuestra |
|---|---|
| Administrador y vendedor rechazados en las tres RPC | La capacidad es la única puerta |
| Vendedor activo o reactivado: rechazado | Solo compras de un suspendido |
| Lo que lee el Dueño no trae teléfono, correo, otras compras ni clientes | Sin cartera general |
| A no cambia nada salvo la bitácora | Mantener pendiente |
| B sin la confirmación «no queda dinero pendiente»: rechazado; con ella, la boleta vuelve solo si todas las protecciones se cumplen; ningún pago | Cerrar sin venta |
| C atribuye el pago al suspendido; su ganancia y su cierre lo reflejan; «Recibido» no cambia; reintentar no duplica | Confirmar compra |
| El comprador recibe su aviso y su pantalla cambia sola | Notification Engine y Realtime Sync |
| El flujo del Dueño en teléfono, tableta y computador | Navegador |

## 9. Las cinco preguntas de la propuesta anterior

| # | Pregunta (2026-12-01) | Estado | Por qué |
|---|---|---|---|
| 1 | ¿Tres evidencias aceptadas y un pantallazo solo no basta? | **Retirada** | No hay sistema de evidencias: el Dueño decide con la información que tenga; sin información confiable, A |
| 2 | ¿El Dueño ve el primer nombre y pide el comprobante por la bandeja? | **Resuelta** | Ve la compra concreta, con el nombre que escribió el comprador; no ve teléfono ni correo. No hay «Pedir el comprobante»: el contacto ocurre por fuera de Rifas |
| 3 | ¿«La organización asume la devolución» crea una deuda del vendedor? | **Retirada** | Sin motor de devoluciones: B solo deja escrito que se resolvió por fuera |
| 4 | ¿Regla aparte para el dinero que llegó a una cuenta de la organización? | **Sigue abierta** (§10, n.º 2) | Las instrucciones no la cubren, y C no aplica: atribuiría al vendedor un dinero que no recibió |
| 5 | ¿Una boleta protegida que coincide en un sorteo queda en espera? | **Sigue abierta** (§10, n.º 3) | Afecta a los premios, que las instrucciones no tocan |

**También resuelto por estas instrucciones:** el escalamiento desde el **tercer** ciclo legítimo de revisión (BR-Y111,
`0097`): aprobado tal como está implementado.

## 10. Decisiones materiales que quedan

| # | Decisión | Recomiendo |
|---|---|---|
| 1 | Aprobar este contrato: capacidad solo del Dueño, las tres decisiones y la `0101` | Sí |
| 2 | El comprador pagó a una cuenta **de la organización**, no del vendedor | Fuera de V2-P-15: esa compra se queda en A hasta que haya una regla propia |
| 3 | Una boleta protegida juega un sorteo antes de resolverse | No cambiar la regla de premios (cuentan las boletas asignadas antes del sorteo); la lista del Dueño avisa cuando el próximo sorteo de la rifa está cerca |
