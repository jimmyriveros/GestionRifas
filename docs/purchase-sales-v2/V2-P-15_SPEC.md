# V2-P-15 — Continuidad comercial cuando un vendedor sale: traspaso de boletas

**Estado: PROPUESTA PENDIENTE DE APROBACIÓN, sin implementar.** Replanteamiento pedido por el dueño el 2026-12-02
(«V2-P-15: Replanteamiento hacia reasignación de cartera»). Sustituye, **como propuesta principal**, al contrato
simplificado de la resolución excepcional del Dueño (`590da69`), que se compara en §8 y queda reducido a la única
parte que el traspaso no cubre. **La `0101` no existe ni se aplicó.** Nada de este documento está aprobado ni
construido. Sigue siendo **gate obligatorio de producción** (`PRE_PRODUCTION_PROPOSALS.md` §0).

**Principio:** Rifas no procesa ni custodia dinero. Al salir un vendedor, pasan a otro **las boletas que todavía
tienen algo por cobrar**, y cada peso registrado sigue a nombre de **quien de verdad lo recibió**. Nada se vende otra
vez y ningún pago se reescribe.

> **Los nombres de pantalla de este documento son de trabajo** («Pasar sus boletas a otro vendedor», «Ahora te
> atiende…», «Recibido de otro vendedor»). El Anexo A prohíbe «reasignar», «transferir» y «mover» para **cambiar el
> cliente** de una boleta, que es otra acción. Los términos definitivos se añaden al glosario **antes** de construir
> (`CLAUDE.md` §35.2.3).

---

## 0. Recomendación en corto

| Pregunta | Respuesta |
|---|---|
| ¿Se puede? | **Sí, con una migración pequeña** y sin modificar ningún pago, abono, cliente del vendedor anterior ni historial |
| ¿Cómo? | La boleta pasa al nuevo vendedor con un **cliente en su propia cartera**: el que ya tenga con esa misma cuenta de comprador o uno nuevo marcado como heredado. La ficha del vendedor anterior **no se mueve** |
| ¿Qué cambia en el dinero? | El **cierre de cuentas** cobra a cada vendedor **lo que él recibió**, no la boleta entera. Hoy cobra la boleta entera al vendedor que la tiene, y con un traspaso eso sería falso (§4, ejemplo 1) |
| ¿Qué hay que decidir? | Sobre todo dos reglas: **quién gana la ganancia** de una boleta cobrada entre dos vendedores, y **quién asume la rebaja** que dio el anterior (§5 y §12) |
| ¿Y el Dueño o el Administrador? | Con una **cuenta de vendedor de la organización**, sin cambiar el portal administrativo (§7) |
| ¿Sustituye a la resolución excepcional? | Casi entera. Queda una pieza: las compras con un pago **ya avisado al vendedor anterior** no se pueden traspasar, porque el nuevo no puede comprobar ese dinero (§8) |

---

## 1. Auditoría: lo que existe hoy

### 1.1 Una columna con seis significados

`tickets.seller_id` decide hoy, **a la vez**, todo lo que el traspaso quiere separar:

| Significado | Dónde se impone | Consecuencia para un traspaso |
|---|---|---|
| Quién tiene la boleta | RLS `tickets_select`: `seller_id = current_profile_id()` | Cambiarlo es justo lo que se quiere: el nuevo vendedor la ve y el anterior deja de verla |
| De quién es su cliente | FK compuesta **no diferible** `tickets_client_seller_fk (client_id, seller_id) → clients (id, seller_id)` | Una boleta vendida **no puede** cambiar de vendedor conservando el cliente (nota de BR-G07) |
| Quién recibió **cada** abono | `payments_client_seller_fk` (la misma FK), y `create_payment` exige que el cliente sea de quien registra y que la boleta sea de ese cliente | `payments.seller_id` **ya guarda quién recibió cada pago**. La FK solo obliga a que el cliente sea de ese mismo vendedor |
| Quién gana la ganancia | `recalc_seller_commission`: `n × tarifa(n)` sobre las boletas **pagadas por completo** que tiene el vendedor, menos sus rebajas (BR-G05, BR-G17) | Toda la ganancia de la boleta es de **quien la tenga cuando quede pagada**. Si cambia de vendedor, los dos se recalculan (BR-G07, rama `seller_change` de `tickets_sync_commission`) |
| Quién debe entregar el dinero | `settlement_seller_figures`: «cobrado» = `sale_price` de las boletas **pagadas por completo** que tiene el vendedor (BR-Z02); lo abonado a las demás es cartera (BR-Z03) | **Conflicto central** (§4, ejemplo 1) |
| A quién ve el comprador | `buyer_purchases.seller_id`, la foto de la venta: lo leen `buyer_ticket_detail`, `buyer_payable_accounts` y `buyer_declare_installment` | Sin tocarlo, el comprador seguiría viendo el nombre, el WhatsApp y las **cuentas** del vendedor anterior |

### 1.2 Mecanismos que ya existen y se pueden reutilizar

| Mecanismo | Qué hace | Límite |
|---|---|---|
| `bulk_change_ticket_seller` («Cambiar vendedor» del portal administrativo) | Pasa boletas a otro vendedor activo, todo o nada, con bitácora | **Solo sin vender**: rechaza las asignadas y las anuladas |
| `admin_recover_inventory_tickets` y `admin_assign_inventory_tickets` (D-257, solo en local) | Devuelven boletas al inventario común y las asignan a otro vendedor | Solo las **nunca vendidas** y sin abonos |
| `reassign_ticket_client` («Cambiar cliente», BR-I13) | Pasa una boleta a otro cliente **del mismo vendedor** | Bloqueado si la boleta tiene abonos (`tickets_protect_client_change`) |
| Cambio de equipo (BR-Z10) | Recalcula ganancias con la estructura nueva y **no mueve el dinero ya entregado** | Es el precedente: cada quien responde por lo suyo |
| Suspensión y desactivación (0092) | Cancelan las compras **pendientes de pago**, terminan los apartados y cierran el catálogo; las protegidas siguen protegidas | No traspasan nada |
| Motor de ganancias | Ya recalcula a los dos vendedores cuando una boleta cambia de dueño (BR-G07) | Asigna la ganancia entera al que la tiene al quedar pagada |
| Realtime Sync | `sync_tickets` ya avisa al vendedor anterior **y** al nuevo cuando cambia el vendedor de una boleta; `buyer_purchases` avisa al comprador | Sirve tal cual |
| Notification Engine | Un `kind`, su frase, su destino y su clave de deduplicación; el push genérico del comprador (D-288) | Hacen falta dos avisos nuevos (§3.4) |

### 1.3 Guardas que el traspaso tropieza

| Guarda | Qué impide hoy | Qué haría falta |
|---|---|---|
| `tickets_enforce_seller_role` | Que una boleta sea de alguien que no es **vendedor activo**. El Dueño y el Administrador no pueden tener boletas | Nada, si se usa una cuenta de vendedor de la organización (§7) |
| `UNIQUE (organization_id, profile_id)` en `memberships` | Que una persona tenga dos roles en la misma organización | Nada: la cuenta de vendedor de la organización es otra persona-usuario |
| `tickets_protect_client_change` | Cambiar el cliente de una boleta con abonos | Una excepción **solo** dentro del traspaso: los abonos se quedan como están |
| `tickets_reset_clearance_receipt` | Conservar el paz y salvo cuando cambia el cliente | No borrarlo en un traspaso: la entrega física ya ocurrió |
| `tickets_track_buyer_purchases` | Continuidad: al cambiar el cliente cierra la compra con `client_changed`, y el comprador lee «Ya no es tuya» | En un traspaso, **actualizar** la compra abierta (vendedor, cliente y vínculo) en lugar de cerrarla |
| `buyer_client_links_origin` | Vínculos que no nazcan de una solicitud o de una propuesta aceptada | Un origen nuevo para el vínculo heredado |
| RLS de `payments` y `payment_allocations` | Que el nuevo vendedor lea los abonos del anterior | **Se conserva**: el nuevo ve el total abonado de la boleta (`tickets.paid_amount`) y una suma de lo recibido antes, no la lista |
| D-198, BR-Q05..BR-Q08 | Que el personal vea clientes o dinero | **Se conserva** (§7) |

### 1.4 Premios

| Pieza | Hoy | Con un traspaso |
|---|---|---|
| Coincidencias ya registradas | `lottery_ticket_matches` guarda el vendedor y el cliente **del momento del sorteo** | Se quedan con el vendedor anterior: su historial y su cierre no cambian |
| Elegibilidad | Cuenta la boleta asignada **antes** de la hora oficial del sorteo (`assigned_at`) | El traspaso **no toca** `assigned_at`, `sale_date`, `sale_price` ni `base_price`: la boleta sigue jugando igual |
| Premio pagado en el cierre | `settlement_prize_payments.ticket_seller_id` es la foto de la coincidencia; lo puede pagar el dueño (BR-Z07) | Un premio anterior al traspaso lo sigue pagando quien podía: el vendedor anterior —suspendido, en la práctica no— o el dueño |
| Sorteos futuros | — | La coincidencia guarda al vendedor nuevo y su cliente |

---

## 2. ¿Se puede separar «vendedor original» y «responsable actual» con lo que existe?

**Sí, sin añadir una segunda columna de vendedor a la boleta.** Una columna `responsible_seller_id` obligaría a
reescribir las seis piezas de §1.1: cada política, la ganancia, el cierre y el portal. En cambio, la información ya
está repartida donde corresponde:

| Lo que se quiere saber | Dónde queda |
|---|---|
| Quién atiende hoy la boleta | `tickets.seller_id`, como siempre |
| Quién recibió cada abono | `payments.seller_id`: **no se toca** |
| Quién la vendió y a qué precio | `buyer_purchases` (inicio, precio, fecha), `audit_logs` y el cliente de las asignaciones de los abonos antiguos |
| Que un cliente llegó por un traspaso | Una referencia nueva en `clients` al cliente del vendedor anterior (§9) |
| Cada traspaso | Una línea de bitácora por lote, con origen, destino y boletas |

**El truco que respeta las FK:** la boleta no se lleva la ficha del cliente del vendedor anterior, sino que pasa a un
cliente **de la cartera del nuevo**. Las FK compuestas quedan intactas: la boleta queda con (cliente nuevo, vendedor
nuevo) y los abonos antiguos con (cliente anterior, vendedor anterior). Nada se vuelve diferible y no se reescribe un
solo pago.

---

## 3. La propuesta: «Pasar sus boletas a otro vendedor»

### 3.1 Cuándo y quién

| Regla | Detalle |
|---|---|
| Solo con el vendedor **sin acceso** (suspendido o desactivado) | Así nadie registra abonos sobre las mismas boletas mientras se traspasan, y no hace falta reactivarlo |
| Lo hace quien tenga la capacidad nueva (§7) | Desde la ficha del vendedor, en una pantalla de tarea (`TaskLayout`) |
| Destino | Un **vendedor activo** de la organización, o la cuenta de vendedor de la organización |
| Todo o nada, una transacción, con un identificador estable | Un reintento no traspasa dos veces (el patrón de `operationIdFor`) |
| Antes de confirmar, una vista previa **con recuentos y sin nombres** | El personal no ve clientes (D-198): ve cuántas boletas hay en cada grupo de §3.2, cuántas tienen rebaja y cuántos clientes no tienen cuenta de comprador |

### 3.2 Qué pasa y qué se queda, por boleta

| La boleta está… | ¿Pasa? | Por qué |
|---|---|---|
| Sin vender (disponible, borrador, pendiente de aprobación) | **Sí**, con `bulk_change_ticket_seller`, que ya existe | No hay cliente ni dinero |
| Vendida, **sin abonos** | **Sí** | Nadie recibió dinero: la ganancia y el cierre ya funcionan sin cambios (§4, ejemplo 2) |
| Vendida, **con abonos** (abonada) | **Sí** | Es el caso para el que existe el traspaso. Exige el cambio del cierre (§5, K1) |
| **Pagada** por completo | **No** | Ya no hay nada que cobrar. Moverla le quitaría al vendedor anterior la ganancia y la cuenta de una venta que cobró entera (BR-G05, BR-G07) |
| En una compra **pendiente de pago** | Ya no existe: la suspensión o la desactivación la canceló (0092) y la boleta volvió a estar disponible: pasa como sin vender | El comprador ya recibió «… ya no recibe compras, así que esta compra se canceló» |
| En una compra con **pago avisado**, **que requiere atención** o con **devolución pendiente** | **No** | El dinero se avisó como enviado al vendedor anterior: el nuevo no puede comprobarlo. Es la pieza residual de §8 |
| Anulada | No | Fuera de circulación |

### 3.3 Qué se crea, qué se actualiza y qué no se toca nunca

| | Pieza | Detalle |
|---|---|---|
| **Se crea** | Cliente en la cartera del nuevo vendedor | Si el nuevo ya tiene un cliente con **vínculo activo a la misma cuenta de comprador**, se usa ese: **no se duplica**. Si no, uno nuevo con la marca de heredado y solo **nombre y teléfono**. Con cuenta de comprador, los datos que esa persona registró en Rifas; sin cuenta, ver §12, n.º 6. **Nunca** el correo, el alias ni las notas |
| | Vínculo con la cuenta de comprador | Activo, con un origen nuevo («traspaso»), solo si el cliente anterior tenía uno activo |
| **Se actualiza** | La boleta | `seller_id` y `client_id`. Se conservan números, precio de venta, precio de la rifa, rebaja, fecha de venta, `assigned_at`, paz y salvo y estado de pago |
| | La compra abierta del comprador (`buyer_purchases`) | Vendedor, cliente y vínculo, **en la misma fila**: el comprador no ve «Ya no es tuya» ni una boleta repetida |
| **No se toca** | Pagos, asignaciones, anulaciones y operaciones de abono | Siguen a nombre de quien los recibió |
| | La ficha del cliente en la cartera del vendedor anterior | Con su teléfono, correo, notas e historial |
| | Coincidencias y premios ya registrados, entregas, devoluciones y cierres guardados | Un cierre guardado del vendedor anterior que cambie enseña «Cambió después del cierre» (BR-Z11), como hoy |

### 3.4 Lo que ve cada uno

| Persona | Qué recibe |
|---|---|
| Comprador con cuenta | En su campana y, genérico, en su teléfono: «{nuevo vendedor} atenderá ahora tus boletas de {rifa}. Antes de tu próximo abono, revisa en Rifas dónde pagarle.». Su pantalla cambia sola. Desde ese momento, «Realizar un abono» le muestra las cuentas del **nuevo** y el aviso de abono le llega al **nuevo** |
| Comprador sin cuenta | Nada automático: Rifas no tiene cómo escribirle. Lo contacta el nuevo vendedor |
| Nuevo vendedor | En su campana: «Recibiste N boletas de M clientes que atendía otro vendedor.». En la boleta, el total abonado y una línea, solo con la suma: «Abonado antes de que la atendieras: $50.000». No ve la lista de abonos del anterior, sus clientes ni su cartera |
| Vendedor anterior | Nada: no tiene acceso. Si algún día se le reactiva, sus abonos antiguos siguen en su historial, con una marca de que esa boleta ahora la atiende otro vendedor |
| Personal | El recuento antes y el resultado después. Nunca nombres ni importes de clientes (D-198) |

---

## 4. Ejemplos financieros

Rifa de **$120.000** por boleta. El vendedor anterior (**A**) y el nuevo (**B**) ganan una cifra fija de **$20.000 por
boleta**, salvo que se diga otra cosa.

**Ejemplo 1 — Boleta abonada (el caso que obliga a cambiar el cierre).** A vendió la boleta y recibió un abono de
$50.000. Se traspasa. B recibe después $70.000 y la boleta queda pagada.

| | Hoy, si la boleta se pudiera mover sin más | Con la propuesta (regla K1) |
|---|---|---|
| Cuenta de A | No dice nada de esa boleta: **A se queda con $50.000 que ninguna cuenta le pide** | Debe entregar **$50.000**, lo que recibió |
| Cuenta de B | Cuenta la boleta entera: debe entregar $120.000 − $20.000 = **$100.000, habiendo recibido $70.000** | Cuenta $120.000 − $50.000 recibidos por A = $70.000; menos su ganancia de $20.000: entrega **$50.000** |
| Ganancia | B gana los $20.000 | Igual: B, que la tenía cuando quedó pagada (K2, opción recomendada) |
| La organización recibe | $100.000, pero exigidos a la persona equivocada | $50.000 + $50.000 = **$100.000** = precio − ganancia |

Con la otra opción de K2 —la ganancia para A, que vendió—, A entregaría $30.000 y se quedaría $20.000, y B entregaría
los $70.000 sin ganar nada. Exige cambiar el motor de ganancias.

**Ejemplo 2 — Boleta vendida sin abonos.** B cobra los $120.000: su cuenta lo cuenta entero, gana $20.000 y entrega
$100.000. A no tiene nada. **Esto ya funciona hoy con el motor y el cierre tal como están.**

**Ejemplo 3 — Boleta pagada por completo a A.** **No se traspasa.** Su cuenta ya la tiene: ganó $20.000 y debe
entregar $100.000. Nada cambia.

**Ejemplo 4 — Boleta con rebaja de A.** A la vendió en $100.000 (rebaja de $20.000) y recibió $40.000. B recibe
$60.000. Por BR-G17, la rebaja se descuenta de la ganancia de **quien tiene la boleta**: B gana $20.000 − $20.000 =
**$0** por esa boleta y entrega $60.000; A entrega $40.000. La organización recibe $100.000: su parte no cambia, como
exige BR-G17. **B cobró sin ganar nada por una rebaja que no dio** (K3). Si la ganancia mínima de B fuera menor que la
rebaja —por ejemplo, un fijo de $15.000—, la diferencia saldría de sus otras boletas, porque el piso de BR-G19 se aplica
al total.

**Ejemplo 5 — Tramos.** B cobra por tramos: hasta 20 boletas, $20.000; desde la 21, $30.000. Tenía 20 pagadas:
$400.000. Hereda 5 que quedan pagadas: 25 × $30.000 = $750.000. De los $350.000 más, $150.000 son por las 5 heredadas y
**$200.000 por subir de tramo en sus propias 20**. La parte de la organización baja $10.000 en cada una de las 25 (K4).

**Ejemplo 6 — Segundo traspaso.** Siguiendo el ejemplo 1, B recibe $30.000 y la boleta pasa a C, que recibe los
$40.000 que faltan. Cada uno entrega lo que recibió: A $50.000, B $30.000, y C $40.000 − $20.000 de ganancia = $20.000.
Total: **$100.000**.

**Ejemplo 7 — Equipos.** Si A era integrante del equipo de H, sus $50.000 los entrega a H, que es quien recibe sus
entregas (BR-Z05, BR-Z06). Cuando esa boleta quede pagada, H ya no ganará nada por ella como jefe de equipo, porque ya
no es de su equipo. El motor lo recalcula solo (BR-G33).

---

## 5. Conflictos con reglas existentes, **antes** de implementar

| # | Regla | Conflicto | Recomiendo |
|---|---|---|---|
| **K1** | **BR-Z02, BR-Z03** (el cierre cuenta la boleta pagada entera a quien la tiene; lo abonado a medias es cartera) | Con un traspaso, cobra al nuevo lo que recibió el anterior (ejemplo 1) | **Cambiar el cierre** para que cuente lo que **recibió** cada vendedor: a la boleta pagada se le resta lo que recibieron otros, y a cada vendedor se le suma lo que recibió en boletas que hoy atiende otro. Para una boleta que nunca cambió de vendedor la cifra es **idéntica a la de hoy** (§9) |
| **K1.b** | BR-Z03 (cuándo entra en la cuenta lo abonado) | ¿Lo que recibió A entra en su cuenta al traspasar o cuando la boleta quede pagada? | **Al traspasar**: A ya no va a cobrar más y ese dinero está en sus manos desde hoy |
| **K2** | **BR-G05, BR-G07** (la ganancia es de quien tiene la boleta cuando queda pagada) | El anterior no gana nada por una boleta que vendió y empezó a cobrar | **Mantener la regla**: es lo que ya hace el motor, y la alternativa exige partir la ganancia de una boleta. **Decisión del dueño** |
| **K3** | **BR-G17, BR-G18, BR-G19** (la rebaja la paga quien tiene la boleta) | El nuevo asume una rebaja que no dio (ejemplo 4) | Que **viaje con la boleta**, y que la vista previa diga cuántas tienen rebaja y cuánto suman. **Decisión del dueño** |
| **K4** | **BR-G27** (el tramo cuenta todas las boletas cobradas) | Las heredadas suben de tramo al nuevo, también en sus propias boletas (ejemplo 5) | Aceptarlo y decirlo en la vista previa. Excluirlas del tramo exige cambiar el motor |
| **K5** | Nota de **BR-G07** («mover una boleta vendida es imposible») | Deja de serlo **a un cliente nuevo**, que es lo que la nota no contemplaba | Precisar la nota cuando se apruebe |
| **K6** | **BR-I13** y `tickets_protect_client_change` (no cambiar el cliente de una boleta con abonos) | El traspaso cambia el cliente de boletas abonadas | Una excepción **solo dentro del traspaso**. La regla existe para que no se corrija un cliente equivocado sin anular antes sus abonos, y aquí los abonos quedan intactos y a nombre del anterior |
| **K7** | **D-198, BR-Q05..BR-Q08** (el personal no ve clientes ni dinero) y `tickets_enforce_seller_role` | «Que el Dueño o el Administrador asuman personalmente la gestión» chocaría con las dos | **No cambiar ninguna**: usar una cuenta de vendedor de la organización (§7) |
| **K8** | **BR-C05** (cada cliente pertenece a un vendedor) | — | Se respeta: el cliente nuevo es del nuevo vendedor |
| **K9** | **BR-Z10** (cambiar de equipo no mueve lo ya entregado) | — | Es el mismo principio: lo entregado por A sigue en su cuenta |

---

## 6. Los catorce casos

| # | Caso | Hoy | Con la propuesta |
|---|---|---|---|
| 1 | Vendedor sin clientes ni compras pendientes | Se suspende o desactiva. Sus boletas sin vender pasan con «Cambiar vendedor» o vuelven al inventario común | **Igual: no hace falta nada nuevo** |
| 2 | Boletas pagadas por completo | Se quedan con él | **Se quedan con él** (§3.2). Ver §12, n.º 9, sobre el contacto que le muestra el portal |
| 3 | Boletas abonadas | Se quedan con él, sin nadie que cobre | **Pasan.** Cada uno entrega lo que recibió (ejemplo 1) |
| 4 | Vendidas sin abono | Se quedan con él | **Pasan**, sin ningún cambio financiero (ejemplo 2) |
| 5 | Compra pendiente de pago | La suspensión la cancela y avisa al comprador (0092) | Igual. Las boletas quedan disponibles y pasan como sin vender; el comprador puede volver a pedirlas al nuevo |
| 6 | Compra con pago avisado | Protegida, sin quien la resuelva (I-228) | **No pasa**: pieza residual (§8) |
| 7 | Compra que requiere atención | Igual que la 6 | **No pasa**: pieza residual |
| 8 | Devolución pendiente | Protegida hasta que se confirme la devolución | **No pasa**: la devolución es del anterior. Pieza residual |
| 9 | Comprador con boletas de varios vendedores | — | Solo cambian las del vendedor que sale; las demás no se enteran |
| 10 | A otro vendedor | — | El flujo de §3 |
| 11 | Al Dueño o a un Administrador | Imposible: una boleta solo puede ser de un vendedor activo | A la **cuenta de vendedor de la organización** (§7) |
| 12 | Un segundo traspaso | — | El mismo flujo, desde quien la tenga hoy. Cada uno entrega lo que recibió (ejemplo 6); el cliente nuevo apunta al anterior, y la cadena queda en la bitácora |
| 13 | Premios ganados o sorteos pendientes | — | Lo ya registrado se queda con el anterior; lo que pueda pagar él lo paga, en la práctica, el dueño (BR-Z07). Los sorteos futuros, con el nuevo (§1.4) |
| 14 | Nuevo vendedor sin cuentas para recibir pagos | — | La vista previa lo avisa y **no bloquea** (puede cobrar en efectivo). El comprador ve lo que ya ve hoy: que ese vendedor no tiene cuentas, y la opción de escribirle |

---

## 7. Permisos

| Pieza | Propuesta |
|---|---|
| **Una capacidad nueva**, por ejemplo `sellers.tickets.handover` (D-200: se autoriza por capacidad) | **Solo del Dueño** de inicio. Dársela al Administrador es una decisión aparte (§12, n.º 7). Mueve dinero entre cuentas, y el encargo anterior pidió no ampliar sus permisos financieros sin decidirlo |
| Dos RPC `SECURITY DEFINER`: la vista previa y el traspaso | Comprueban la capacidad, que el vendedor de origen no tiene acceso, que el destino es un vendedor activo y que cada boleta está en un grupo que pasa (§3.2) |
| Ningún permiso sobre tablas | La cartera sigue cerrada por RLS. La vista previa solo devuelve recuentos |
| **Cuenta de vendedor de la organización** | Para el caso 11. Es una membresía de **vendedor** normal —otro correo, por ejemplo «Oficina»—, creada con el alta de siempre. Quien la use entra al portal del vendedor y **solo ve lo que se le traspasó**: no la cartera del anterior, que sigue siendo suya. No cambia el portal administrativo ni D-198. Su ganancia es un acuerdo como cualquier otro, y el mínimo de una cifra fija hoy es $1 (§12, n.º 8) |

**Por qué no un Administrador con boletas propias:** haría falta permitir boletas a quien no es vendedor
(`tickets_enforce_seller_role`), una membresía doble o un portal administrativo con clientes y abonos. Las tres
deshacen D-198. La cuenta de la organización consigue lo mismo sin tocar ninguna regla.

---

## 8. Comparación con la resolución excepcional del Dueño (`590da69`)

| | Resolución excepcional | Traspaso |
|---|---|---|
| Qué resuelve | Cada compra protegida, una por una | **La continuidad**: quién cobra lo que falta, en bloque |
| Boletas abonadas o sin abonos de un vendedor suspendido | Nada: siguen con él | Pasan a otro |
| Compras con pago avisado al anterior | Las tres decisiones del Dueño | **No las cubre**: el nuevo no puede comprobar un dinero que llegó a otro |
| A nombre de quién queda el dinero | Del vendedor que lo recibió | Igual |
| Cambio en la ganancia o el cierre | Ninguno | El cierre cuenta lo que recibió cada uno (K1) |
| Experiencia del comprador | Recibe la confirmación o la cancelación | Ve a su nuevo vendedor y sus cuentas, con un aviso antes de pagar |
| Migración | Pequeña: separar la venta y la resolución en interna y externa, y tres RPC | Pequeña: dos RPC, tres disparadores, el cierre, una referencia y dos avisos (§9) |

**Recomiendo traspaso primero**, y de la propuesta anterior solo **lo que el traspaso no cubre**: las compras de los
casos 6, 7 y 8, con «Mantener pendiente», «Cerrar sin venta» y «Confirmar compra» **a nombre del vendedor anterior**.
Después de «Confirmar compra», esas boletas son abonadas o pagadas como cualquier otra, y las abonadas se traspasan.
Son dos piezas pequeñas que se combinan; ninguna es un módulo nuevo.

---

## 9. ¿Hace falta una migración?

**Sí, una**, que sería la siguiente libre. **No se escribe ni se aplica hasta que se apruebe.** No cambia ningún dato
al aplicarse.

| Pieza | Detalle |
|---|---|
| Capacidad | La de §7, solo del Dueño |
| Columna | `clients`: la referencia al cliente del que vino (el «heredado»). Nada de estados comerciales nuevos |
| Restricciones | `buyer_client_links_origin`: el origen nuevo para el vínculo heredado |
| Disparadores, con una marca local a la transacción que solo pone la RPC | `tickets_protect_client_change` deja pasar; `tickets_reset_clearance_receipt` conserva el paz y salvo; `tickets_track_buyer_purchases` actualiza la compra abierta en vez de cerrarla |
| RPC | Vista previa y traspaso (todo o nada, cerrojo por boleta, identificador estable, bitácora `ticket.handover` por lote) |
| Cierre de cuentas | `settlement_seller_figures` y `settlement_account_rows`: «cobrado» y el aviso de lo abonado (BR-Z03) pasan a contar **lo que recibió cada vendedor**. Para una boleta que nunca cambió de vendedor, lo recibido por otros es cero y la cifra es la de hoy, así que la prueba de no regresión es directa |
| Avisos | Dos `kind`: el del comprador (con su push genérico, `buyer_push_kinds`) y el del nuevo vendedor, con su clave de deduplicación por lote |
| Lo que **no** cambia | Pagos, asignaciones, FK, RLS de dinero, el motor de ganancias y el portal administrativo |

**Sin migración ya se puede hoy:** pasar las boletas sin vender («Cambiar vendedor»), devolverlas al inventario común,
cancelar las compras pendientes de pago (suspensión o desactivación) y crear la cuenta de vendedor de la organización.

**Fuera de la base hay que adaptar:**
- la pantalla de tarea del personal y la vista previa;
- la línea «Abonado antes de que la atendieras» en el detalle de la boleta;
- la marca de cliente heredado en la ficha;
- en el historial de abonos del vendedor anterior, la boleta que ya no es suya;
- los textos del cierre de cuentas.

---

## 10. Qué NO se construye

Ningún sistema de cartera, devoluciones, disputas, comprobantes ni premios. Ningún estado comercial nuevo. No se
reescribe ningún pago ni se traslada ninguna obligación de un vendedor a otro: cada uno responde por lo que recibió.
No se copian el correo, el alias ni las notas del cliente. No se crean cuentas de comprador. El Administrador no recibe
acceso a ninguna cartera.

---

## 11. Pruebas, cuando se apruebe

| Prueba | Qué demuestra |
|---|---|
| Sin la capacidad, o con el vendedor todavía activo: rechazado | La única puerta |
| Pagadas, protegidas, con devolución pendiente y anuladas: no pasan, y el lote entero se rechaza si alguna cambió de grupo mientras tanto | §3.2, todo o nada |
| Pagos, asignaciones y la ficha del cliente anterior, idénticos antes y después | Nada se reescribe |
| Ejemplos 1 a 7, con cifras escritas a mano, en el cierre de A, de B, de C y de H | K1, K2, K3 y K4 |
| Para boletas que nunca cambiaron de vendedor, el cierre da lo mismo que hoy, en toda la base de pruebas | No regresión del cierre |
| El comprador: misma compra, sin «Ya no es tuya», con el vendedor y las cuentas nuevos, y un solo aviso | Continuidad |
| El nuevo vendedor no lee los abonos ni la cartera del anterior, y la vista previa no devuelve nombres | RLS y D-198 |
| Reintento: no traspasa dos veces | Idempotencia |
| Coincidencia anterior al traspaso: se queda con el anterior; la siguiente, con el nuevo | Premios |
| Flujo del personal y del vendedor en teléfono, tableta y computador | Navegador |

---

## 12. Lo que tienes que decidir

| # | Decisión | Recomiendo |
|---|---|---|
| 1 | ¿El **traspaso** pasa a ser la solución principal de V2-P-15, en lugar de la resolución compra por compra? | **Sí** |
| 2 | **Ganancia** de una boleta cobrada entre dos (K2): para quien la tiene al quedar pagada, para quien la vendió o repartida | **Para quien la tiene al quedar pagada**: es lo que ya hace el motor |
| 3 | **Cuándo** entra en la cuenta del anterior lo que recibió (K1.b) | **Al traspasar** |
| 4 | **Rebaja** que dio el anterior (K3) | **Viaja con la boleta**, y la vista previa la muestra |
| 5 | Las heredadas **cuentan para el tramo** del nuevo (K4) | **Sí**, dicho en la vista previa |
| 6 | Clientes **sin cuenta de comprador**: ¿pasan su nombre y su teléfono? Sin teléfono no se puede crear el cliente ni cobrarle | **Solo nombre y teléfono**, con la cifra dicha antes de confirmar («12 clientes sin cuenta de comprador: pasarán su nombre y su teléfono, nada más»). La alternativa es que esas boletas se queden con el anterior |
| 7 | Quién tiene la capacidad | **Solo el Dueño**; el Administrador, si tú lo decides después |
| 8 | El Dueño o el Administrador atienden directamente: ¿cuenta de vendedor de la organización, y con qué ganancia? | **Sí, la cuenta**. Ganancia: un fijo de $1, el mínimo de hoy. Cero exige un cambio pequeño |
| 9 | Boletas **pagadas** del vendedor que salió: el portal le sigue ofreciendo al comprador el WhatsApp de alguien sin acceso | **Dejarlas como están y no ofrecer ese contacto** si el vendedor no tiene acceso. Es un cambio de pantalla, sin migración |
| 10 | Casos 6, 7 y 8: ¿la pieza residual de la propuesta anterior, solo para esas compras? | **Sí, después del traspaso** |
| 11 | Siguen abiertas de antes: el pago a una cuenta **de la organización** y la boleta protegida que **juega un sorteo** | Las mismas recomendaciones de antes: fuera de V2-P-15, y no cambiar la regla de premios |

Con esas respuestas se escribe la migración, se añaden los términos al glosario y se construye. Hasta entonces, nada.
