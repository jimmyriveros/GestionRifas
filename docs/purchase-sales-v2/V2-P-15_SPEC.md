# V2-P-15 — Resolución excepcional del Dueño para compras protegidas de un vendedor suspendido

**Estado: PROPUESTA DEFINITIVA, sin implementar.** Encargo «RIFAS — P03 Final Closure», §7 (2026-12-01). El dueño la
aprobó **conceptualmente**, limitada al Dueño autorizado y sin acceso general a la cartera. **No se implementa ningún
cambio de permisos financieros hasta que el dueño apruebe este contrato.** Sigue siendo **gate obligatorio de
producción** (`PRE_PRODUCTION_PROPOSALS.md` §0). Depende de V2-P-18 (`0099`, D-287), que ya existe en local.

---

## 0. El problema, en una frase

Un vendedor suspendido (0092) no puede entrar a confirmar ni a resolver las compras que tenía con el pago avisado; sus
boletas siguen protegidas (BR-Y49) y nadie más puede tocarlas, a propósito. Hace falta una salida que **no** reactive al
vendedor, **no** traslade sus boletas a otro, **no** abra su cartera al personal y **no** registre como recibido por el
Dueño un dinero que recibió el vendedor.

## 1. Los tres desenlaces aprobados

| | Situación | Qué pasa con las boletas | Qué pasa con el dinero |
|---|---|---|---|
| **A** | No hay evidencia de nada | Siguen **protegidas**. Nada cambia | Nada se registra |
| **B** | Hay evidencia **verificable** de que el dinero llegó al vendedor suspendido | **Venta excepcional**: quedan asignadas al comprador | El abono se registra **a nombre del vendedor suspendido** (`payments.seller_id`), registrado por el Dueño (`created_by`) |
| **C** | El dinero se devolvió por fuera y la devolución está **probada** | Vuelven al catálogo (el `refund_done` de V2-P-18) | Nada se registra: ni pago ni saldo (BR-Y22 intacto) |

**Un pantallazo o un mensaje de WhatsApp, solos, no son prueba concluyente** (§3).

## 2. Cómo entra el Dueño, y solo a esa compra

| Regla | Detalle |
|---|---|
| Quién | **Solo** quien tiene el rol `owner` en la organización. El Administrador **no** (ni siquiera con `members.suspend`) |
| A qué | Solo a compras de un vendedor con la membresía **suspendida** (`memberships.suspended_at`, 0092), con el pago **avisado** y boletas pendientes. Un vendedor activo las resuelve él; uno desactivado normalmente no puede tenerlas (0092 lo impide) |
| Cuándo | Desde la suspensión. No hace falta esperar el escalamiento: el vendedor ya no puede actuar |
| Por dónde | Una acción en la ficha del vendedor suspendido —«Operaciones protegidas»— que lista las compras **por recuento** (como hoy). Abrir **una** compra crea un **expediente** (`protected_purchase_cases`) con el motivo de apertura; sin expediente abierto no se lee nada de ella |
| Cómo | RPC por expediente, nunca por vendedor: `owner_open_protected_case(request_id, reason)`, `owner_protected_case(case_id)` y `owner_resolve_protected_case(case_id, outcome, evidence…)`. Ninguna devuelve la lista de clientes ni otras compras |
| Vida | El expediente se cierra al resolverse (B o C) o queda abierto en A. Cada lectura se audita |

## 3. Qué ve el Dueño

El **mínimo** para verificar un pago, y nada más de la cartera:

| Ve | No ve |
|---|---|
| Referencia de la compra, rifa, números de las boletas pendientes y **su valor pendiente** (para cotejar el importe) | Teléfono, correo ni dirección del comprador |
| **Primer nombre** del comprador (para hablar con él del caso) | Otros clientes, otras compras ni el historial del vendedor |
| Fecha y hora en que el comprador avisó el pago, y si reenvió el comprobante (ciclos, 0097) | Los comprobantes (Rifas no los guarda: viajan por WhatsApp) |
| Las **cuentas del vendedor** donde el comprador debía pagar: tipo, nombre para reconocerla y **los 4 últimos dígitos** | Saldos, ganancias ni el resto del cierre de cuentas del vendedor |
| Las resoluciones V2-P-18 que ya tenga la compra | El motivo escrito por el vendedor (es de su cartera) |

Para hablar con el comprador sin ver su teléfono: la acción **«Pedir el comprobante»** le manda un aviso a su bandeja
(Notification Engine) —«La organización está revisando tu pago de la compra SXXXX. Envía tu comprobante a …»— con el
canal que el Dueño configure. El comprador lee «Tu pago está en revisión por la organización» en su compra.

## 4. Cómo se verifica el pago (B)

La evidencia tiene que **demostrar que el dinero llegó a una cuenta del vendedor suspendido**. Una sola de estas,
registrada con todos sus campos:

| Evidencia aceptada | Qué se registra |
|---|---|
| Extracto o movimiento **de la cuenta receptora** (Nequi, banco…) obtenido del vendedor o de la entidad | Cuenta (de las del vendedor), fecha, importe, **referencia de la transacción** |
| Certificación de la entidad | Lo mismo, con la entidad emisora |
| Confirmación **escrita** del vendedor suspendido **más** la referencia de la transacción | Lo mismo, y quién la dio |

| Regla | Por qué |
|---|---|
| El importe tiene que ser **exactamente** el valor pendiente de las boletas que se asignan (o de las que se eligen, por boleta, como en V2-P-18 H) | Sin repartos ambiguos ni sobrantes |
| La **referencia** no puede usarse en otro expediente de la organización (índice único por cuenta y referencia) | Un mismo pago no confirma dos compras |
| Un pantallazo enviado por el comprador **no** basta solo; puede acompañar a una de las tres | Es lo que el comprador ya mandó y no demuestra que el dinero llegó |
| La fecha de la transacción no puede ser anterior al inicio de la compra | Un pago viejo no es de esta compra |

## 5. Efectos de la venta excepcional (B)

| Sobre | Efecto |
|---|---|
| Boletas | Asignadas al comprador, en un cliente de la **cartera del vendedor suspendido** (el de su vínculo, o uno nuevo como en una venta normal). `sale_price`: el de la línea |
| Pago | Un abono normal (`create_payment` por dentro): `seller_id` = vendedor suspendido, `created_by` = Dueño, método `transfer`, nota con el expediente. Ninguna excepción a BR-F (sin sobrepago, atómico) |
| Saldos | Los de siempre: el abono cuenta en el saldo de cada boleta |
| Ganancias del vendedor | Se causan como en cualquier venta suya: el dinero está en su cuenta |
| Cierre de cuentas | El cobro entra en **su** cuenta del cierre: aumenta lo que **él** debe entregar (menos su ganancia). La organización no lo da por recibido (`Recibido` no cambia) |
| Atribución | Siempre al vendedor suspendido. **Nunca** al Dueño ni a otro vendedor (BR-G07). El Dueño solo figura como quien registró |
| Avisos | Al comprador, «Tu compra fue confirmada» (los de siempre). Al vendedor, si algún día se le reactiva, un aviso con el expediente |

**Si el dinero llegó a una cuenta de la organización** y no del vendedor, B no aplica: es otro caso (un pago recibido
por la organización por una venta de un vendedor), sin regla hoy. Queda como pregunta (§9).

## 6. Cuando nadie autorizado puede verificar

| Caso | Qué pasa |
|---|---|
| Sin evidencia (A) | Las boletas **siguen protegidas** sin fecha de fin. El Dueño recibe un recordatorio semanal del expediente abierto; el comprador lee que su pago está en revisión por la organización |
| La rifa va a jugar con boletas protegidas | **Antes del sorteo** el Dueño debe resolver o dejar constancia. Si la boleta coincide con un resultado estando protegida, la coincidencia queda **en espera de la resolución** (no se paga a nadie hasta resolver) |
| El vendedor no colabora y la entidad no entrega nada | Sigue A. Ninguna salida libera la boleta sin una de las pruebas de §4 o §7 |

## 7. Cuando el Dueño no puede hacer una devolución externa

El dinero está en la cuenta del vendedor suspendido y la organización no puede sacarlo de ahí. Salidas:

| Salida | Efecto |
|---|---|
| El vendedor devuelve el dinero al comprador | C, con la evidencia de la devolución (referencia, fecha, importe, quién) |
| **La organización asume la devolución** con su propio dinero | C, con la evidencia de esa devolución. El importe queda como **deuda del vendedor** en su cierre de cuentas («Movimientos por cambios de equipo» no sirve: haría falta un movimiento nuevo, «Devolución asumida por la organización») |
| **La organización honra la compra** sin devolver | Solo con la evidencia de B. Sin evidencia de que el dinero llegó al vendedor, no |
| Nadie devuelve y no hay evidencia | Sigue A, protegida |

## 8. Auditoría y prevención de abusos

| Pieza | Detalle |
|---|---|
| Bitácora | `protected_case.open`, `.read`, `.request_receipt`, `.resolve` con el Dueño, el vendedor, la compra, el desenlace, el tipo de evidencia y **un hash** de la referencia (la referencia completa vive en el expediente, no en `audit_logs`, que lee el personal) |
| Expediente inmutable | Una vez resuelto no se edita: un error se corrige con los mecanismos de siempre (anular el pago, `service_role`) y queda escrito |
| Solo el Dueño | Un Administrador recibe un rechazo idéntico a «no existe» |
| Solo suspendidos | Un vendedor activo o reactivado recupera su compra: el expediente se cierra solo, sin resolución |
| Referencia única | Un pago no confirma dos compras (§4) |
| Importe exacto | Ni más ni menos que el valor pendiente elegido |
| Sin traslados | Ninguna salida mueve boletas, clientes ni dinero a otro vendedor |
| Aviso a los demás Dueños | Si la organización tiene más de uno, cada resolución les llega a la campana (Notification Engine) |

## 9. Preguntas que siguen abiertas para el dueño

| # | Pregunta | Recomiendo |
|---|---|---|
| 1 | ¿Aceptas las tres evidencias de §4 y que un pantallazo solo no baste? | Sí |
| 2 | ¿El Dueño puede ver el **primer nombre** del comprador y pedirle el comprobante por la bandeja? | Sí |
| 3 | ¿«La organización asume la devolución» crea una deuda del vendedor en su cierre de cuentas? | Sí, con un movimiento nuevo y visible |
| 4 | Dinero que llegó a una cuenta **de la organización**: ¿regla aparte? | Sí, aparte; fuera de V2-P-15 |
| 5 | Una boleta protegida que coincide en un sorteo: ¿coincidencia en espera hasta resolver? | Sí |

## 10. Alcance técnico cuando se apruebe

| Pieza | Detalle |
|---|---|
| Migración | Tabla `protected_purchase_cases` (expediente, evidencia, desenlace, índice único de referencia); las tres RPC del Dueño; una variante interna de la venta de `seller_process_buyer_request` que recibe el vendedor de la compra como dueño del cliente y del pago y al Dueño como actor (hoy la venta exige que quien llama sea el vendedor) |
| Reutiliza | V2-P-18 (`seller_resolve_without_sale` para C, con el Dueño como resolutor), `create_payment`, el Notification Engine, Realtime Sync y el Help Engine; el diálogo de resolución de la `0099` |
| Pruebas | Administrador rechazado; vendedor activo rechazado; compra no protegida rechazada; lo que lee el Dueño no trae teléfono, correo ni otros clientes; cada evidencia y cada campo obligatorio; referencia repetida rechazada; importe distinto rechazado; B atribuye el pago al suspendido y su ganancia y su cierre lo reflejan; C libera sin tocar dinero; A no cambia nada; cada lectura auditada; reactivar al vendedor cierra el expediente |
| Navegador | El flujo completo del Dueño en el teléfono y en el computador; el comprador ve «en revisión por la organización» y después la confirmación o la devolución |
