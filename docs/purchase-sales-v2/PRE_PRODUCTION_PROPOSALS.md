# V2 — Propuestas técnicas pendientes de autorización (antes de producción)

Encargo «RIFAS — P03 Preparación de revisión, decisiones y estabilización» (2026-12-01), §4 a §7 y §11: las
propuestas de `V2-P-15`, `V2-P-17`, `V2-P-18` y `V2-P-19` en **una sola entrega**, con dependencias y prioridades, y la
corrección de I-234 encontrada al aplicar la `0095` a la base habitual.

**Nada de este documento está implementado ni aprobado.** No hay migraciones nuevas en `supabase/migrations/`; los
números de migración se asignan al autorizar (la siguiente libre hoy es la `0096`). Las reglas aprobadas siguen en
`BUSINESS_RULES`; las decisiones aceptadas, en `DECISIONS`.

## 0. Resumen, dependencias y orden recomendado

| # | Id | Problema | Riesgo si no se hace | Migración | Depende de | Prioridad |
|---|---|---|---|---|---|---|
| 1 | ~~**I-234**~~ **HECHA el 2026-12-01** (D-284, migración `0096`) | Se perdían avisos y se marcaban compras sin su aviso | — | `0096`, en QA y en la base habitual | — | — |
| 2 | **V2-P-17** | Un abono puede registrarse dos veces (I-229) | **Dinero duplicado** en saldos | Sí: una tabla y una función | — | **Crítica** (requisito de producción) |
| 3 | **V2-P-18** | Devolver al catálogo una boleta con un pago declarado es una acción ordinaria (I-232) | Una boleta pagada se vende a otro | Pantalla sin migración + base con migración | — | **Crítica** (requisito de producción) |
| 4 | **V2-P-15** | Las compras protegidas de un vendedor que debe seguir suspendido no tienen quién las resuelva (I-228) | Boletas bloqueadas indefinidamente | Sí | **V2-P-18** (reutiliza su procedimiento) | Alta (requisito de producción) |
| 5 | **V2-P-19** | El comprador no recibe avisos en el teléfono | Solo de experiencia: la bandeja y Realtime ya le avisan dentro | Sí: dos tablas del motor push | **I-234** (el push repetiría lo que la bandeja pierde) | Media |

**Orden propuesto:** 1 → 2 → 3 → 4 → 5. 2 y 3 son independientes entre sí y pueden ir en la misma entrega; 4 se
construye encima de 3; 5 puede ir al final o en P04.

---

## 1. I-234 — avisos que se pierden (hallado el 2026-12-01; **corregido el mismo día, D-284**)

> **Hecho el 2026-12-01**, autorizado por el dueño: migración `0096_notification_event_dedupe.sql` y su reverso
> `supabase/recovery/0096_a_0095.sql`. Respecto a la propuesta de abajo: (1) el aviso del día del escalamiento se
> busca y se **actualiza** dentro de la misma subtransacción que marca las compras; (2) la auditoría encontró la misma
> causa en el **primer recordatorio** al vendedor, que era único por compra para siempre: ahora es uno por compra y
> **ciclo** de revisión; (3) los tres trabajos —compras vencidas, recordatorios y escalamiento— solo ponen una marca
> con el aviso de ese acontecimiento guardado, cada compra o vendedor en su propia subtransacción. Pruebas y
> resultados: `docs/TEST_RESULTS.md`, «I-234». Lo que sigue abierto se decide en
> [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md), Parte 2, decisiones 1 y 2.
>
> Lo de abajo se conserva como la propuesta con la que se autorizó.

| Defecto | Dónde | Efecto | Prueba |
|---|---|---|---|
| **(a)** La clave de deduplicación de «Tu compra venció» es fija (`'expired'`) y la restricción única es `(buyer_account_id, kind, dedupe_key)`: **solo se guarda el primero de cada cuenta**. Igual con la cancelación por la salida del vendedor (`'cancelled'`); y `'flag:' + segundo` choca si dos compras del mismo comprador se marcan en el mismo segundo | `buyer_notify_request_changes` (`0095` §2.3) | En la base habitual, al activarse: 3 compras vencidas del mismo comprador, **1 aviso** | `NE-12` (fija el defecto) |
| **(b)** El escalamiento sale como mucho una vez al día por vendedor y destinatario (V2-D-58), **pero marca como escaladas todas las compras que cruzan**: una que cruza las 48 h después del aviso de ese día queda marcada sin que nadie reciba un aviso que la cuente, y ya no vuelve a escalar | `process_purchase_followups` (`0095` §5.2) | El recuento del aviso de la mañana se queda corto | `NE-10` lo documenta como «no repite» |

**Corrección propuesta (una migración, sin datos que migrar):**

```sql
-- (a) La compra en la clave: un aviso por compra, como los demás.
--     'expired'   → 'expired:'   || new.id
--     'cancelled' → 'cancelled:' || new.id
--     'flag:' || segundo → 'flag:' || new.id || ':' || segundo
create or replace function buyer_notify_request_changes() … ;

-- (b) El aviso del día se ACTUALIZA en vez de descartarse: nuevo recuento y otra vez sin leer.
insert into notifications (…) values (…)
on conflict (recipient_profile_id, entity_id, (data ->> 'day'))
  where kind = 'sales.attention_escalation'
  do update set data = excluded.data, read_at = null, created_at = now()
returning id into v_notification;
```

| Tema | Detalle |
|---|---|
| Avisos ya guardados | No cambian: las claves viejas siguen siendo únicas y una compra ya avisada no vuelve a avisarse (su marca ya está puesta) |
| Dejar de avisar «de más» | (b) no crea filas nuevas: sigue siendo un aviso por día y destinatario, ahora al día |
| Push del escalamiento | Al actualizar, `push_outbox` recibe un envío solo si el aviso estaba leído (la persona ya lo vio y cambió); si sigue sin leer, no se repite |
| Reverso | Las dos funciones como en la `0095` |
| Pruebas | `NE-12` pasa a esperar las dos compras; `NE-10` pasa a esperar el recuento actualizado y sin leer; una nueva con dos compras del mismo comprador marcadas en el mismo segundo |

**Lo que no se corrige aquí, a propósito (V2-P-20).** El segundo recordatorio y el escalamiento son **uno por compra**:
si el vendedor marca «No encuentro el pago» y el comprador reenvía el comprobante, el ciclo nuevo vuelve a dar el
**primer** recordatorio al vencer, pero no un segundo recordatorio ni otro escalamiento. Cambiarlo es una regla nueva:
si la quieres, se añade a esta migración.

---

> **Estado al 2026-12-01, por la noche (cierre de P03, D-285..D-289).** Aprobadas por el dueño e **implementadas solo
> en QA**: la secuencia por ciclo (D-285, `0097`), V2-P-17 (D-286, `0098`), V2-P-18 (D-287, `0099`) y V2-P-19 (D-288,
> `0100`). V2-P-15: especificación definitiva en [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md), **sin implementar**: sigue como
> gate de producción. Las secciones de abajo son la propuesta que se aprobó y se conservan como historia; donde la
> implementación se apartó de ella, lo dicen `DECISIONS.md` V2-D-79 a V2-D-91 (por ejemplo, `create_payment` sí dejó
> de ser ejecutable desde la API, y una persona que vende y compra tiene las dos identidades en la misma fila de push).

## 2. V2-P-17 / I-229 — idempotencia del registro de abonos (requisito de producción)

### 2.1 Por qué no basta lo que hay

| Mecanismo actual | Por qué no protege |
|---|---|
| Botón desactivado mientras guarda | Un doble clic antes de pintar, un reintento tras un corte o dos pestañas lo saltan |
| Realtime | Avisa **después** de guardar; no impide guardar dos veces |
| Comparar importe y fecha | Rechazaría un segundo abono legítimo del mismo importe el mismo día |
| `create_payment` | No tiene identificador de operación: cada llamada es un pago nuevo |

### 2.2 Diseño — el patrón de `seller_process_buyer_request` (`0085`), sin tocar `create_payment`

| Pieza | Qué es |
|---|---|
| **Tabla `payment_operations`** | `id uuid` = identificador de la operación (clave primaria), `organization_id`, `seller_id`, `client_id`, `payment_id` (FK a `payments`), `fingerprint` (md5 de cliente + total + reparto ordenado + fecha + método + notas), `created_by`, `created_at`. RLS forzado, **sin acceso directo** desde el navegador |
| **Función `register_payment(p_operation_id, …los mismos parámetros que `create_payment`…, p_confirm_similar boolean default false)`** | Devuelve `(outcome, payment_id)` con `outcome` ∈ `registered` · `already_registered` · `similar_recent` |
| Paso 1 | Inserta la fila de la operación con `payment_id` nulo, `on conflict (id) do nothing`. **Una segunda llamada con el mismo identificador espera en ese INSERT** hasta que la primera confirme o se deshaga |
| Paso 2a — no la insertó | Lee la fila: mismo vendedor y misma huella → `already_registered` con el `payment_id` **original**; otra huella → «Este abono ya se registró con otros datos. Revisa los pagos del cliente.» |
| Paso 2b — la insertó | (Opcional, ver 2.3) busca un abono igual reciente; si no hay o `p_confirm_similar`, llama a **`create_payment` tal cual** y guarda su `payment_id` en la fila. Todo en la misma transacción: si `create_payment` falla (sobrepago, boleta ajena…), **no queda ni la fila**, y el mismo identificador sirve para reintentar |
| Navegador | El identificador se crea al abrir el formulario (`crypto.randomUUID()`), **se conserva en cada reintento** y se renueva solo con «Registrar otro abono». Tras una respuesta perdida, «Reintentar» es seguro y el resultado se lee de la base |

### 2.3 Los casos del encargo

| Caso | Resultado |
|---|---|
| Doble clic | La segunda llamada espera a la primera y devuelve `already_registered`: un pago |
| Solicitudes concurrentes (dos pestañas con el mismo formulario) | Igual: la clave primaria las serializa |
| Timeout / respuesta perdida después de guardar | «Reintentar» con el mismo identificador → `already_registered` con el pago original; la pantalla enseña «¡Abono registrado!» con el saldo leído de la base |
| Reintento desde **otro dispositivo** con la misma operación | (a) Si el abono responde a un **abono avisado por el comprador**, el identificador se deriva del aviso (`uuid` v5 del `buyer_payment_reports.id`): cualquier dispositivo que lo registre comparte la clave. (b) Si es un abono manual, el otro dispositivo no puede conocer la clave: lo cubre la comprobación de **abono igual reciente** — mismo vendedor, cliente, reparto e importe en los últimos 10 minutos → `similar_recent` y la pantalla pregunta «Ya registraste un abono igual a las 3:40 p. m. ¿Es otro abono?». Solo con «Sí, es otro abono» se registra |
| Recuperación del resultado original | `already_registered` devuelve el `payment_id` original; las cifras se leen de la base |
| Reintento con parámetros diferentes | Mismo identificador, otra huella → se rechaza con un mensaje que manda revisar los pagos del cliente |
| Otro abono legítimo por el mismo importe | Identificador nuevo («Registrar otro abono»): se registra. Si es en los 10 minutos siguientes, se confirma una vez |

**Lo que el encargo descarta y aquí no se usa como protección:** Realtime, el bloqueo del botón y la comparación de
importes y fechas. La comprobación de «abono igual reciente» es solo una **pregunta** para el caso que la clave no puede
cubrir (otro dispositivo sin aviso del comprador); nunca rechaza por sí sola.

### 2.4 Contrato, histórico, reverso y pruebas

| Tema | Detalle |
|---|---|
| Cambios de contrato | La acción `createPayment` recibe `operationId` y llama a `register_payment`; responde también `already_registered` y `similar_recent`. `create_payment` **no cambia** y conserva sus permisos durante la transición |
| Pagos históricos | Intactos. No se rellena nada: un pago sin fila en `payment_operations` es anterior a la migración |
| Reglas financieras | Ninguna cambia: el reparto, el tope por `sale_price`, la atomicidad y la anulación siguen en `create_payment` |
| Reverso | Quitar la función y la tabla. Ningún pago cambia; la aplicación vuelve a `create_payment` |
| Base | Mismo identificador dos veces (1 pago); **dos conexiones a la vez** con el mismo identificador (1 pago, la segunda recibe el original); huella distinta (rechazo); fallo de `create_payment` y reintento con el mismo identificador (1 pago); otro vendedor con el identificador ajeno (rechazo sin revelar nada); abono igual reciente con y sin confirmación; dos abonos legítimos iguales con identificadores distintos (2 pagos) |
| Navegador | Doble clic real; dos pestañas; **respuesta cortada después del guardado** (`page.route` que deja pasar la petición y aborta la respuesta) y «Reintentar» → un pago y «¡Abono registrado!»; otro dispositivo con un abono avisado; «Registrar otro abono» por el mismo importe |
| Integridad | Antes y después: suma de asignaciones = total de cada pago; `paid_amount` = suma de asignaciones vigentes |

---

## 3. V2-P-18 / I-232 — devolver boletas protegidas por un pago declarado (requisito de producción)

Análisis del estado actual: `DECISIONS.md` §2.b. Aquí, la solución mínima que pide el encargo.

### 3.1 Las dos situaciones

| Situación | Regla propuesta |
|---|---|
| **A. Sin pago declarado** | Sin cambios: el vendedor asigna, deja pendiente o devuelve al catálogo como hoy |
| **B. Con pago declarado** | Devolver deja de ser una acción ordinaria: pasa por **«Resolver sin venta»**, con un motivo obligatorio de una lista corta, una confirmación sobre el dinero y un aviso honesto al comprador. La base lo exige; la pantalla lo guía |

### 3.2 «Resolver sin venta»: los motivos

| Motivo (código) | Cuándo | Qué pide | Dinero |
|---|---|---|---|
| Pago no encontrado (`not_found`) | Ya se marcó «No encuentro el pago» y el comprador no respondió | Que la compra esté marcada | «No recibí el dinero» |
| Comprobante incorrecto (`wrong_receipt`) | El comprobante no corresponde | Marca previa | «No recibí el dinero» |
| El cliente reconoce que no pagó (`buyer_not_paid`) | El comprador lo dijo | Motivo escrito | «No recibí el dinero» |
| Cancelación acordada (`agreed_cancellation`) | Acordaron cancelar antes de pagar | Motivo escrito | «No recibí el dinero» |
| Dinero recibido que hay que devolver (`refund_due`) | El cliente pagó y acordaron cancelar | Motivo escrito | Queda **«Devolución pendiente por fuera de Rifas»**: un recordatorio para el vendedor hasta que diga «Ya le devolví el dinero». **Rifas no registra ninguna devolución**: guarda solo la fecha en que el vendedor lo dijo |

Siempre: casilla «Revisé mi cuenta» con el nombre del cliente, motivo libre de hasta 300 caracteres, auditoría
(`buyer_request.resolve_without_sale`, quién, cuándo, motivo, líneas) y el aviso al comprador:
«{vendedor} devolvió estas boletas al catálogo. Si ya le transferiste, escríbele para resolverlo.» Nunca «no tienes
que pagar».

| Caso del encargo | Cómo queda |
|---|---|
| Pago real descubierto después | Si la boleta sigue libre: el vendedor la vende al mismo cliente con la venta de siempre y registra el abono. Si otro ya la tomó: Rifas no puede deshacerlo; el motivo y la auditoría dicen qué pasó y el vendedor resuelve por fuera (devolver el dinero u otra boleta) |
| Resolución parcial | Por boleta, como hoy: unas se asignan con su dinero y otras pasan por «Resolver sin venta» en la misma operación |

### 3.3 Capas y migración

| Capa | Cambio | Migración |
|---|---|---|
| Pantalla | Con pago declarado, «Devolver al catálogo» se convierte en «Resolver sin venta», con los motivos, la casilla y el resumen; antes de marcar, la opción explica por qué no | No |
| Base | `seller_process_buyer_request` (o una función nueva que la envuelva, como en V2-P-17) **rechaza** una línea `return` de una compra con pago declarado sin `reason_code` válido, sin la confirmación sobre el dinero, o con `not_found`/`wrong_receipt` sin la marca previa. `buyer_request_operations` gana `reason_code`, `reason_note`, `money_status` (`not_received` · `refund_due` · `refund_done`) y `refund_done_at` | Sí |
| Avisos | `purchase.tickets_returned` y `purchase.cancelled` ya existen (P03): cambia su texto cuando hubo pago declarado; y un aviso al vendedor mientras haya una devolución pendiente | En la misma |
| Reverso | Quitar las columnas y la comprobación; las operaciones ya hechas conservan su motivo en la auditoría | — |
| Pruebas | Devolver con pago declarado sin motivo (rechazo por API, no solo en la pantalla); cada motivo; parcial; `refund_due` y su recordatorio hasta «Ya le devolví el dinero»; que nada registre un pago negativo; que la boleta vuelva al catálogo solo después; aviso al comprador sin «no tienes que pagar» |

**Reglas comerciales que cambian y necesitan tu aprobación:** que con pago declarado no se pueda devolver sin motivo;
la lista de motivos; y la «devolución pendiente por fuera de Rifas».

---

## 4. V2-P-15 / I-228 — compras protegidas de un vendedor que debe seguir suspendido

Se mantienen las decisiones de `DECISIONS.md` §0.e: **no** se liberan boletas protegidas solas, **no** se reactiva a
nadie solo, **no** se da acceso financiero nuevo a otros roles. Las opciones R1 a R4 de `SAFE_DEACTIVATION.md` §4
quedan así: R1 (reactivar un momento) y R2 (el vendedor a cargo resuelve) **las descartan** esas decisiones; R4
(traspasar la cartera) choca con BR-G07 y es un módulo.

### 4.1 Propuesta mínima: el procedimiento de V2-P-18, en manos del Dueño, con solo recuentos

| Pieza | Detalle |
|---|---|
| Quién | **Solo el Dueño** (no el Administrador), con la capacidad que ya tiene suspender (`members.suspend`) |
| Cuándo | Solo para compras de un vendedor **suspendido** (0092), con el pago declarado, sin resolver y **ya escaladas** (48 h tras vencer la revisión, V2-P-20) |
| Qué ve | Lo mismo que hoy en la ficha del vendedor y en el escalamiento: referencia, rifa, cuántas boletas, fecha de la declaración y etapa. **Ni cliente, ni teléfono, ni importes, ni comprobantes** |
| Qué puede hacer | (a) **Mantener protegidas** (lo que pasa si no hace nada). (b) **Resolver sin venta** con los motivos de V2-P-18 que no exigen ver dinero —`buyer_not_paid`, `agreed_cancellation`, `refund_due`— más **quién lo verificó**: el vendedor suspendido por escrito, el comprador, o el Dueño en la cuenta de la organización. Motivo y confirmación obligatorios |
| Lo que **no** puede | Confirmar una venta ni registrar dinero en la cartera del suspendido. Si el pago es real y la boleta debe ser del comprador, la compra **sigue protegida** y queda marcada «Pago confirmado fuera de Rifas: pendiente de decisión»; el comprador lee «Tu pago está en revisión por la organización». Cómo se completa —traspaso a otro vendedor o una reactivación supervisada— **es la decisión definitiva que queda para ti antes de producción** |
| Trazabilidad | Auditoría `buyer_request.owner_resolution` con el Dueño, el vendedor, la compra, el motivo, quién verificó y las líneas; aviso al comprador; el recuento de la ficha del vendedor baja |
| Interfaz | Una acción en la ficha del vendedor suspendido —«Resolver operaciones protegidas»— que lista las compras por recuento. **No** es un módulo administrativo |

### 4.2 Dependencias, migración y pruebas

| Tema | Detalle |
|---|---|
| Depende de | V2-P-18: misma función, mismas columnas y mismos motivos. Sin V2-P-18 habría dos procedimientos |
| Migración | Una función `owner_resolve_protected_purchase(p_request_id, p_reason_code, p_verified_by, p_note)` y el valor `owner` en quién resolvió |
| Pruebas | Administrador rechazado; vendedor activo rechazado (lo resuelve él); compra sin escalar rechazada; lo que el Dueño lee no incluye datos del cliente; cada motivo; la boleta vuelve al catálogo solo con motivo; «Pago confirmado fuera de Rifas» mantiene la protección |

---

## 5. V2-P-19 — avisos en el teléfono del comprador

Aprobado funcionalmente por el dueño (encargo §4). Esta es la propuesta técnica que pidió **antes** de aplicar nada.

| Pregunta del encargo | Respuesta |
|---|---|
| **Qué tablas se modifican** | `push_subscriptions` (`0053`) y `push_outbox` (`0054`) |
| **Qué modificaciones** | `push_subscriptions`: `profile_id` pasa a admitir nulo y se añade `buyer_account_id` (FK a `buyer_accounts`, `on delete cascade`), con un `check` de **exactamente uno de los dos**, y su índice parcial de vigentes. `push_outbox`: `notification_id` pasa a admitir nulo y se añade `buyer_notification_id` (FK a `buyer_notifications`), con un `check` de exactamente uno, y un **índice único parcial** sobre `buyer_notification_id`. Funciones: `upsert_push_subscription` y `delete_push_subscription` deciden el dueño de la fila por la sesión (`require_buyer()` en el portal del comprador); `claim_push_outbox` une también por `buyer_notifications`; `buyer_notify` encola el envío **solo si** insertó el aviso y el comprador tiene un dispositivo vigente |
| **Por qué no basta lo que hay** | `push_subscriptions.profile_id` es FK a `profiles`, y **un comprador no tiene perfil** (BR-Y01: `handle_new_auth_user` no se lo crea; comprobado en QA). `push_outbox.notification_id` es FK a `notifications`, que exige perfil y membresía; los avisos del comprador viven en `buyer_notifications` (D-281). Sin estos cambios no hay dónde guardar su dispositivo ni su envío |
| **Cómo se conservan las suscripciones existentes** | Las filas actuales cumplen el `check` tal cual (tienen `profile_id`): no se reescribe ninguna; los vendedores siguen recibiendo igual. Cambios solo aditivos |
| **Cómo se distinguen compradores, vendedores y demás** | Por la columna que tiene valor: `profile_id` (personal y vendedores, como hoy) o `buyer_account_id` (comprador). El despachador compone el texto por el `kind` y el tipo de dueño; ningún aviso del comprador sale por `notifications` ni al revés |
| **Cambio de cuenta en un dispositivo** | El `endpoint` sigue siendo **único en toda la tabla**: activar con otra cuenta **reasigna** la fila (D-190), nunca la duplica. Además: al **cerrar sesión** en cualquiera de los dos portales, el navegador borra su suscripción de ese dispositivo antes de salir (hoy no lo hace: el aviso sigue llegando, genérico, a quien salió). Y una persona que es vendedor **y** comprador con el mismo correo (D-265) tiene una fila por dispositivo: el portal donde la activó por última vez decide a qué bandeja pertenece |
| **Suscripciones vencidas o inválidas** | Las de siempre (BR-V07): un 404/410 del servicio de push revoca la fila y no se reintenta; los demás fallos, con los reintentos y el tope de `push_outbox` |
| **Deduplicación** | Un hecho, un aviso: `buyer_notifications_once` ya impide el segundo aviso, y el envío se encola solo cuando el aviso se insertó. El índice único sobre `buyer_notification_id` impide dos envíos del mismo aviso. **Requiere I-234 antes**: si no, el push heredaría los avisos perdidos |
| **Pantalla bloqueada** | Texto genérico, como el del vendedor (BR-V05): «Rifas · Hay novedades en tu compra.» Sin nombres, importes, referencias ni boletas; el detalle se lee al abrir, con sesión |
| **Permiso, iOS y rechazo** | Se pide **en contexto y una sola vez**: tras «Enviar comprobante por WhatsApp» y en «Mi cuenta», nunca al cargar. Si el navegador dice «Bloqueado», no se vuelve a preguntar: «Mi cuenta» explica cómo activarlo en el navegador. En iPhone solo con la aplicación instalada (iOS 16.4+): sin instalar, se explica cómo instalarla, como ya hace el vendedor |
| **Qué avisos** | Compra confirmada · confirmada en parte · el vendedor registró un abono · boleta pagada · requiere atención · cancelada o vencida —**uno por hecho**: el abono que salda dice «pagada» y no también «abono»— |
| **Rollback** | Borrar las filas de comprador de las dos tablas, devolver las columnas `not null` y las funciones como en la `0054`. Las suscripciones y envíos de vendedores no se tocan |
| **Pruebas** | Base: el `check` de exactamente uno; un comprador no puede escribir una fila de perfil ni al revés; reasignar un `endpoint` entre un vendedor y un comprador; un aviso → un envío, también con el trabajo repetido; el despachador no mezcla bandejas. Unitarias: textos genéricos por `kind`. Navegador: permiso concedido, rechazado y sin soporte; cerrar sesión borra la suscripción. **Dispositivo físico**: Android (Chrome) e iPhone con la aplicación instalada, pantalla bloqueada, cambio de cuenta en el mismo teléfono |

---

## 6. Lo que necesito de ti

Las preguntas, explicadas en lenguaje sencillo, con un ejemplo con personas, sus alternativas, ventajas y riesgos, mi
recomendación y el alcance técnico de cada una, están en [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md), **Parte 2**.
Resumen:

| # | Pregunta | Recomiendo |
|---|---|---|
| 1 | ¿Dejo como están las dos compras antiguas marcadas como avisadas sin su aviso (S6JQ7CF, SZX2U9T) o creo sus avisos? | Dejarlas |
| 2 | ¿Cada plazo de revisión nuevo —tras un reenvío del comprobante— repite el segundo recordatorio y el escalamiento? | Sí |
| 3 | ¿Autorizas V2-P-17? ¿Ventana de «abono igual reciente»: 10 minutos, 30 minutos o todo el día? | Sí, 10 minutos |
| 4 | V2-P-18: ¿sin motivo no se devuelve una compra con pago avisado? ¿La lista de motivos? ¿La «devolución pendiente por fuera de Rifas»? ¿Exigir antes «No encuentro el pago»? | Sí a las cuatro |
| 5 | V2-P-15: ¿qué salidas para un vendedor suspendido para siempre (devolver el dinero, venta excepcional de la Dueña)? ¿Qué prueba del pago? ¿Solo la Dueña? | Las dos salidas; el comprobante y, si se puede, la confirmación del vendedor; solo la Dueña |
| 6 | ¿Autorizas V2-P-19 con esta propuesta técnica, incluida la limpieza al cerrar sesión y al entrar otra persona? | Sí |

**La versión de esta sección del 2026-12-01 por la mañana** preguntaba también si se autorizaba I-234: se autorizó y
se hizo (arriba).
