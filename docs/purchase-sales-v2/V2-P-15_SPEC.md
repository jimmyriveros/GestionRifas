# V2-P-15 — Salida de un vendedor: traspaso de clientes y boletas

**Estado: IMPLEMENTADO SOLO EN QA** (2026-12-02, por la noche, **D-292**; migración `0101` y su reverso
`supabase/recovery/0101_a_0100.sql`). Las cuatro preguntas de §9 están respondidas ([`DECISIONS.md`](DECISIONS.md)
§0.o) y lo construido está en §10. **La `0101` no está en la base habitual** ni en producción. Sigue siendo **gate
obligatorio de producción** (`PRE_PRODUCTION_PROPOSALS.md` §0). Reglas: BR-TP01..BR-TP16 (`BUSINESS_RULES` §12.l). La
auditoría que lo sostiene está en la versión `098188d` de este archivo (§1 y §2) y no se repite aquí.

> Los nombres de pantalla definitivos están en el glosario (`UX_COPY_GUIDELINES`, Anexo A) y en §10.2: «Pasar sus
> boletas a otro vendedor», «Viene de otro vendedor», «Recibida de otro vendedor». «Reasignar», «transferir» y «mover»
> siguen prohibidos para **cambiar el cliente** de una boleta, que es otra acción.

---

## 0. El contrato en una página

| | Regla |
|---|---|
| **Quién** | Solo el **Dueño**, con una capacidad que después se podrá delegar. El acceso financiero del Administrador no cambia |
| **Cuándo** | Con el vendedor ya **sin acceso** (suspendido o desactivado). Nunca se le reactiva para resolver nada |
| **Paso 1** | Las compras con dinero sin verificar —pago avisado, que requiere atención, devolución pendiente o abono avisado— se resuelven primero con el **procedimiento excepcional mínimo** (§1). Mientras no se resuelvan, siguen protegidas y **no se traspasan** |
| **Paso 2** | Se traspasan a otro vendedor —o a la cuenta de vendedor de la organización— las boletas **abonadas** y las **vendidas sin abono**, con sus clientes (§2) |
| **Pagadas** | Se quedan con quien las vendió: venta, ganancia y cierre intactos. **Solo cambia quién atiende al comprador** (§2.3) |
| **Dinero ya recibido** | No se toca. Cada abono sigue a nombre de quien lo recibió |
| **Ganancia de una boleta heredada** | **Se reparte en proporción a lo que cobró cada vendedor**, cada uno con su acuerdo (§3). Las boletas que nunca cambiaron de vendedor siguen con la regla de hoy |
| **Rebaja** | Se conserva el precio acordado. Su costo lo sigue asumiendo **quien la dio**, nunca el que la recibe |
| **Tramos** | Una boleta heredada **no cuenta como venta nueva** de nadie: recibir una cartera no sube de tramo |
| **Cierre de cuentas** | Cada vendedor entrega **lo que cobró menos su parte de la ganancia**. Ningún cierre confirmado se modifica |
| **Comprador** | Conserva su boleta, precio, cuenta, pagos, saldo e historial; ve a quién lo atiende ahora y sus cuentas, con un aviso antes de pagar |
| **Implementación** | **Una sola migración**, sobre los motores de siempre (§6) |

---

## 1. Paso 1 — Procedimiento excepcional mínimo (lo protegido)

El mismo de la versión simplificada (`590da69`), sin cambios de criterio. Solo lo usa el Dueño, solo sobre la compra
concreta y solo si el vendedor no tiene acceso.

| Decisión | Qué registra | Después |
|---|---|---|
| **Mantener pendiente** | Nada cambia; una línea de bitácora | La compra sigue protegida y **no se traspasa** |
| **Cerrar sin venta** | Una nota y la confirmación «No queda dinero pendiente de devolver». Reutiliza la resolución de la `0099`. Ni pago ni devolución ficticios | Las boletas vuelven a estar disponibles: se traspasan como sin vender |
| **Confirmar compra** | La venta de siempre, con el abono que se indique **a nombre del vendedor anterior**: lo recibió él | Las boletas quedan abonadas o pagadas, como cualquier otra: las abonadas se traspasan en el paso 2 y **nadie le vuelve a cobrar al comprador** lo que ya entregó |

**Un abono avisado sin registrar** es dinero sin verificar y bloquea igual. Tiene las mismas tres salidas, sin crear
nada nuevo:
- **Mantener pendiente.**
- **Cerrar el aviso sin abono**, con la misma confirmación.
- **Registrar el abono a nombre del vendedor anterior**: el registro de siempre, que ya cierra el aviso.

Las compras **pendientes de pago** siguen la regla vigente: la suspensión o la desactivación las cancela (0092) y el
comprador lo lee.

---

## 2. Paso 2 — El traspaso

### 2.1 Qué pasa con cada boleta

| La boleta está… | Qué pasa |
|---|---|
| Sin vender | Pasa con «Cambiar vendedor», que ya existe |
| Vendida sin abono | **Pasa**, con su cliente |
| Abonada | **Pasa**, con su cliente. Los abonos recibidos se quedan a nombre del anterior |
| Pagada | **No pasa.** Solo cambia su contacto (§2.3) |
| Con dinero sin verificar | **No pasa** hasta resolverla en el paso 1 |
| Anulada | Nada |

Todo o nada, en una transacción, con un identificador estable: un reintento no traspasa dos veces. Antes de confirmar,
el Dueño ve una **vista previa con recuentos y sin nombres**, porque el personal no ve clientes (D-198):
- cuántas boletas pasan, de cuántos clientes y cuántas tienen rebaja;
- cuántas pagadas cambian de contacto;
- cuántas quedan protegidas;
- cuántos clientes no tienen cuenta de comprador;
- y si el vendedor que las recibe tiene cuentas para recibir pagos.

### 2.2 Clientes

| Caso | Qué se hace |
|---|---|
| El cliente tiene un vínculo activo con una **cuenta de comprador**, y quien recibe ya tiene un cliente vinculado a **esa misma cuenta** | **Se reutiliza** ese cliente. Es la única coincidencia que se da por segura |
| Tiene cuenta de comprador, y quien recibe no tiene ese vínculo | Cliente nuevo, **marcado como heredado**, con el nombre y el celular que esa persona registró en Rifas, y un vínculo activo con su cuenta |
| Cliente manual, sin cuenta | Cliente nuevo, marcado como heredado, con **solo nombre y teléfono**, y **solo si el Dueño lo autoriza** en la vista previa: «12 clientes sin cuenta de comprador: pasarán su nombre y su teléfono, nada más». Sin esa autorización, sus boletas se quedan con el anterior |
| Nunca | Se copia el correo, el alias, las notas o el historial financiero ajeno. Se fusionan clientes por nombre o por teléfono. Se toca la ficha del vendedor anterior |

**Duplicados.** No se fusiona nada solo. Si quien recibe ya tenía un cliente suyo con el mismo teléfono, la ficha
heredada lo avisa —«Puede ser la misma persona que …»— y la decisión es suya.

### 2.3 Boletas pagadas: solo el contacto

Una columna nueva en la boleta dice **quién atiende** a su comprador. Vacía significa el vendedor de la boleta, es
decir, igual que hoy. El traspaso la llena con quien recibe en las boletas pagadas de los clientes que pasan.

| Cambia | No cambia |
|---|---|
| A quién ve el comprador en el portal (nombre y WhatsApp) | La venta, el vendedor de la boleta, la ganancia, el cierre ni el historial |
| Quién la ve, **solo lectura**, en la ficha del cliente heredado: números, rifa y «Pagada» | Lo que se ve de su dinero: solo «Pagada», sin abonos |
| Quién puede registrar la **entrega del paz y salvo** | Nada más se escribe sobre esa boleta |

**Lo físico no lo resuelve Rifas.** Los desprendibles del paz y salvo los tiene el vendedor anterior: hay que
recuperarlos. Rifas solo registra quién lo entregó.

Los premios de esas boletas siguen como están: el comprador los consulta en su portal y los paga quien podía hacerlo,
en la práctica el Dueño (BR-Z07).

### 2.4 Lo que se conserva de la boleta traspasada

Se conservan los números, el precio de venta, el precio de la rifa, la rebaja, la fecha de venta, la asignación
—con ella, los sorteos en los que participa— y el paz y salvo. El **precio de venta ya no se puede editar**: es el
acordado con el comprador.

---

## 3. El dinero

### 3.1 La regla

Para una **boleta heredada**, cuando queda pagada (salvo que §9.2 decida otra cosa):

| | Cálculo |
|---|---|
| **Parte del dinero** de cada vendedor | Lo que cobró ese vendedor ÷ el precio de venta de la boleta. Sale de los abonos vigentes: cada uno sabe quién lo recibió |
| **Su parte de la ganancia** | Su tarifa (§9.1) × su parte del dinero |
| **La rebaja** | Se resta **entera** de la ganancia de quien vendió la boleta |
| **Lo que entrega** | Lo que cobró menos su parte de la ganancia |
| **Su jefe de equipo, si lo tiene** | Gana su diferencia de siempre (su tarifa menos la del integrante), multiplicada por la parte del dinero de ese integrante |
| **Redondeo** | Pesos enteros. Cada parte se redondea hacia abajo, y los pesos que falten para llegar al total redondeado van a las partes con mayor fracción. La suma de las partes **es** la ganancia total, y nadie se aparta más de un peso de su proporción exacta |

Una boleta **que nunca cambió de vendedor** se calcula exactamente como hoy: toda la ganancia y toda la entrega son de
quien la tiene.

### 3.2 Ejemplos

Rifa de **$120.000**. Julián vendió la boleta y la traspasa a Laura. Los dos ganan **$20.000 fijos** por boleta,
salvo que se diga otra cosa.

**1 — El ejemplo del dueño.** Julián cobra $50.000; Laura, $70.000.

| | Cobró | Parte del dinero | Ganancia | Entrega |
|---|---|---|---|---|
| Julián | $50.000 | 41,67 % | **$8.333** | **$41.667** |
| Laura | $70.000 | 58,33 % | **$11.667** | **$58.333** |
| Total | $120.000 | | $20.000 | **$100.000** |

**2 — Casi todo de uno.** Julián cobra $119.000 y Laura $1.000: Julián gana **$19.833** y entrega $99.167; Laura gana
**$167** y entrega $833. Con la regla de hoy, Laura se llevaría los $20.000.

**3 — Dos traspasos.** Julián cobra $50.000, Laura $30.000 y Pedro $40.000: ganan **$8.333**, **$5.000** y **$6.667**,
y entregan $41.667, $25.000 y $33.333. La organización recibe $100.000.

**4 — Con rebaja de Julián.** La vendió en $100.000 (rebaja de $20.000). Julián cobra $40.000 y Laura $60.000.

| | Cobró | Parte de la ganancia | Rebaja | Neto en esta boleta | Entrega |
|---|---|---|---|---|---|
| Julián | $40.000 | $8.000 | −$20.000 | **−$12.000** | $52.000 |
| Laura | $60.000 | **$12.000** | — | $12.000 | $48.000 |

La organización recibe $100.000, lo mismo que si no hubiera habido traspaso (BR-G17). **Laura no paga la rebaja de
Julián.** Los $12.000 salen de lo que Julián gana por sus otras boletas. Si no le alcanza, su ganancia total queda en
cero y la organización asume la diferencia: es el piso de siempre (BR-G19), porque un vendedor nunca le queda debiendo
a la organización.

**5 — Tramos.** Laura vendió 45 boletas. Su lista: hasta 50 boletas, $20.000; desde la 51, $30.000. Recibe 20
heredadas.

| | Su tramo cuenta | Su tarifa | Sus 45 boletas |
|---|---|---|---|
| Con la regla de hoy | 65 | $30.000 | Suben a $30.000: **+$450.000** por recibir una cartera |
| Con este contrato | 45 | $20.000 | **No cambian**. Las heredadas le pagan $20.000 × su parte del dinero |

Si después vende 6 boletas **propias** y llega a 51, su tarifa sube a $30.000, como hoy: en todas sus boletas y en su
parte de las heredadas. La sube su venta, no la cartera.

**6 — Equipos.** Julián es integrante del equipo de Héctor, que gana $30.000 por boleta. Laura vende sin equipo.
Julián cobra $50.000 y Laura $70.000. Julián gana $8.333 y entrega $41.667 a Héctor. Héctor gana su diferencia por la
parte de Julián: ($30.000 − $20.000) × 41,67 % = **$4.167**, y entrega $37.500. Laura gana $11.667 y entrega $58.333.
La organización recibe $95.833 = $120.000 − $24.167 de ganancias.

### 3.3 Lo que el contrato asegura

| Pregunta del dueño | Respuesta |
|---|---|
| ¿Es compatible con el motor actual? | **Sí.** El motor calcula la ganancia como el resultado del **estado de hoy**, no como una suma de eventos (BR-G05); la parte de cada uno también es estado de hoy, porque sale de los abonos vigentes. Se añade un término para las boletas heredadas y las demás quedan fuera de él. **Para una boleta que nunca cambió de vendedor, el cálculo es literalmente el de hoy** |
| ¿Ganancias fijas y por tramos? | Las dos usan la tarifa que el motor ya calcula para cada vendedor; lo único nuevo es que una heredada no cuenta en ningún tramo |
| ¿Ganancias de equipo? | Proporcionales, con la misma diferencia de siempre (ejemplo 6), y la heredada tampoco cuenta en el tramo del jefe |
| ¿Más de un traspaso? | Cada uno gana y entrega por lo que cobró (ejemplo 3). La rebaja sigue siendo de quien vendió |
| ¿Cierres ya realizados? | **Ninguno se modifica.** Un cierre guardado es una foto (BR-Z11): si después cambia la cuenta de alguien, la pantalla dice «Cambió después del cierre» con el antes y el ahora, como hoy. No hay ajustes ficticios |
| ¿Redondeos? | §3.1: pesos enteros, la suma cuadra con el total |
| ¿Ganancias ya reconocidas? | Una boleta abonada no tenía ganancia reconocida —se reconoce al quedar pagada (BR-G05)—, y las pagadas no se traspasan. **Nada reconocido cambia por traspasar** |
| ¿Anular después un abono? | Como hoy: la parte de quien lo recibió baja y se recalcula sola (BR-G06) |

### 3.4 Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Toda la ganancia para quien la tiene al quedar pagada (el motor de hoy) | La rechazaste: el ejemplo 2 |
| Toda para quien cobró más de la mitad | Más sencilla, pero injusta cerca del 50 %: con $59.000 contra $61.000, el segundo se lleva todo |
| Partir la ganancia solo entre «antes» y «después» del traspaso | Es lo mismo que la proporción con dos vendedores, y no sirve con tres |

---

## 4. El portal del comprador

| Después de un traspaso | Cómo |
|---|---|
| Conserva sus boletas, precio, cuenta, pagos, saldo e historial | La compra se actualiza **en la misma fila**: no aparece «Ya no es tuya» ni una boleta repetida. Los abonos antiguos siguen en su historial, con quien los registró |
| Ve a su nuevo vendedor | Nombre y WhatsApp de quien atiende: el nuevo vendedor de la boleta o, en las pagadas, su contacto |
| Ve sus cuentas vigentes | «Realiza tu pago» y «Realizar un abono» leen **siempre** las cuentas de quien atiende hoy. Un aviso de abono le llega a él |
| Recibe un aviso | Uno por traspaso y por comprador, en la campana y, genérico, en el teléfono: «{nuevo vendedor} atenderá ahora tus boletas de {rifa}. Antes de tu próximo abono, revisa en Rifas dónde pagarle.» |
| Su pantalla cambia sola | Realtime Sync de siempre |
| Nada viejo se presenta como vigente | Ninguna pantalla guarda las cuentas del anterior. Una pantalla abierta se refresca sola. Un abono avisado al anterior sin resolver impide traspasar esa boleta (paso 1) |
| El nuevo no tiene cuentas | Lo que ya existe: «No hay cuentas disponibles. Escríbele a {vendedor} para saber cómo pagarle. No transfieras a una cuenta que no te confirme.», con el botón para escribirle y **sin** «Enviar comprobante». La vista previa del Dueño lo advierte antes |
| Sin cuenta de comprador | Rifas no tiene cómo avisarle: lo contacta el nuevo vendedor |

---

## 5. Permisos y cuentas

| Pieza | Regla |
|---|---|
| **Una capacidad**, por ejemplo `sellers.handover`, **solo del Dueño** | Cubre los dos pasos. Es una capacidad (D-200): delegarla después es asignarla, sin migración |
| El Administrador | Sin cambios: ni la capacidad, ni más acceso financiero. Ve los recuentos y escala |
| **Cuenta de vendedor de la organización** (por ejemplo, «Oficina principal») | Una membresía de **vendedor** de siempre, creada con el alta de siempre y usada por **una sola persona** con su propio correo y su contraseña. **No es una cuenta compartida**: si el Dueño y un Administrador quieren atender, cada uno tiene la suya. Usa el portal del vendedor y solo ve lo que se le traspasó. Su ganancia es su acuerdo; hoy la cifra fija mínima es $1 |
| El nuevo vendedor | Ve sus clientes y boletas heredados, y de cada boleta el total abonado con la suma «Abonado antes de que la atendieras: $50.000». **No** ve los abonos, los clientes ni la cartera del anterior |
| El vendedor anterior | Sin acceso. Si se le reactivara, conserva sus clientes y su historial, con la marca de que esas boletas las atiende otro |

---

## 6. Implementación: una migración, los motores de siempre

**Sí, cabe en una sola migración**, y conviene que sea una: un traspaso sin el cambio de la ganancia y del cierre
dejaría cifras falsas, aunque fuera un solo día. **No cambia ningún dato al aplicarse**. Tendrá su reverso y se ensayará
sobre una copia, como la `0097`–`0100`.

| Motor | Se reutiliza | Lo que se le añade |
|---|---|---|
| Venta y resolución (`seller_process_buyer_request`, `seller_resolve_without_sale`, registro de abonos) | Para el paso 1 | Una versión interna que separa a **quien recibió** (el anterior) de **quien registra** (el Dueño), y la columna del actor en la resolución |
| «Cambiar vendedor» (`bulk_change_ticket_seller`) | Las boletas sin vender | — |
| Motor de ganancias (`recalc_seller_commission`) | La misma función y su invariante (la suma de los movimientos es la ganancia, BR-G10) | Las heredadas fuera del recuento y de los tramos; el término proporcional, la rebaja de quien vendió y el del jefe; un tipo de movimiento nuevo; y que un cambio en una heredada recalcule a **todos** los que la cobraron |
| Cierre de cuentas (`settlement_seller_figures`, `settlement_account_rows`) | La misma cuenta y sus fotos | En las heredadas, «cobrado» es lo que recibió cada uno; el aviso de lo abonado a boletas sin pagar cuenta solo lo propio |
| Boleta | — | El **vendedor que la vendió** (vacío si nunca cambió) y **quien atiende** (vacío si es su vendedor); el precio congelado en las heredadas; el paz y salvo, también para quien atiende; y tres disparadores que, dentro del traspaso, conservan el paz y salvo, dejan cambiar el cliente de una boleta abonada sin tocar sus abonos y actualizan la compra del comprador |
| Cliente y vínculo | — | La referencia «heredado de» y el origen nuevo del vínculo |
| Portal del comprador | Sus consultas de siempre | Leer «quien atiende» en vez del vendedor de la venta |
| Notification Engine y push del comprador | Igual que siempre | Dos avisos: al comprador (con push genérico) y a quien recibe. Se envían una vez por traspaso |
| Realtime Sync | Las señales que ya salen de boletas y compras | — |
| Permisos | Capacidades (D-200) | `sellers.handover` |
| Pantallas | `TaskLayout`, el editor de pago y `ReviewDialog` para «Confirmar compra», Help Engine | La lista y las decisiones del paso 1; la vista previa y la confirmación del traspaso; la marca de heredado; las pagadas en solo lectura |

**No se crea ningún motor nuevo**: ni de cartera, ni de devoluciones, disputas, comprobantes o premios, ni un estado
comercial nuevo.

---

## 7. Pruebas, cuando se autorice

| Prueba | Qué demuestra |
|---|---|
| Sin la capacidad o con el vendedor activo: rechazado | La única puerta |
| En toda la base de pruebas, la ganancia y el cierre de las boletas no heredadas **dan lo mismo antes y después** de la migración | No cambia ninguna regla existente |
| Los ejemplos 1 a 6 de §3.2, con cifras escritas a mano, en la ganancia, los movimientos y la cuenta de cada vendedor y jefe | El reparto, la rebaja, los tramos y los equipos |
| La suma de los movimientos es la ganancia, también con heredadas | BR-G10 |
| Anular un abono de una heredada recalcula a todos los que la cobraron | BR-G06 |
| Un cierre guardado queda intacto y la pantalla dice «Cambió después del cierre» | Ningún ajuste retroactivo |
| Lo protegido no pasa; el paso 1 con sus tres salidas, incluido el abono avisado | El orden de los pasos |
| Pagos, asignaciones y ficha del cliente anterior, idénticos | Nada se reescribe |
| Reutilización solo con la misma cuenta de comprador; sin autorización, los clientes manuales no pasan; nunca correo ni notas | Clientes |
| El comprador: misma compra, el nuevo vendedor, sus cuentas, un aviso; sin cuentas, la explicación sin comprobante | Portal |
| El nuevo no lee los abonos ni la cartera del anterior; la vista previa no devuelve nombres | RLS y D-198 |
| Reintento sin duplicar | Idempotencia |
| El flujo del Dueño y del vendedor en teléfono, tableta y computador | Navegador |

---

## 8. Lo que ya quedó resuelto

De las once preguntas de [`PENDING_DECISIONS.md`](PENDING_DECISIONS.md), Parte 5:

| # | Pregunta | Quedó así |
|---|---|---|
| 1 | ¿El traspaso es la solución principal? | **Sí** (instrucciones del dueño) |
| 2 | La ganancia de una boleta cobrada entre dos | **Proporcional al dinero cobrado, solo en heredadas** (§3). Queda **con qué tarifa** (§9.1) |
| 4 | La rebaja del anterior | **El precio se conserva y el costo sigue siendo de quien la dio** (ejemplo 4) |
| 5 | Las heredadas en el tramo | **No cuentan como ventas nuevas del que recibe**. Por la misma razón —no recalcular otras boletas por un traspaso—, tampoco en el del que vendió, cuyas boletas subirían de tramo por un cobro ajeno (V2-D-96) |
| 6 | Clientes sin cuenta | **Nombre y teléfono cuando sea necesario y lo autorices**; nunca correo, notas ni historial; ficha original intacta; marca de heredado (§2.2) |
| 7 | Quién traspasa | **Solo el Dueño**, delegable después |
| 8 | Cuenta de la organización | **Sí**, individual y con los portales de siempre (§5) |
| 9 | Pagadas | **Conservan su atribución; solo cambia el contacto** (§2.3) |
| 10 | Compras protegidas | **Primero el procedimiento excepcional, después el traspaso** (§1) |

---

## 9. Las cuatro preguntas, respondidas (2026-12-02, por la noche)

| # | Respuesta del dueño | Cómo quedó |
|---|---|---|
| 9.1 | **A**, la tarifa de cada uno | BR-TP05; HO-01 y HO-03 |
| 9.2 | **A**, cuando la boleta queda pagada | BR-TP05 y BR-TP08 |
| 9.3 | **Ninguna excepción**: ni confirmar sin abono para trasladar después, ni ganancia artificial de $1, ni motores nuevos | Esa compra sigue protegida en el paso 1 («Mantener pendiente»): I-240 |
| 9.4 | **A**, sin cambiar la regla de premios; informar con lo de siempre | El paso 1 dice la fecha del próximo sorteo y el escalamiento sigue (V2-D-106) |

> Abajo, las alternativas tal como se presentaron. **La recomendación de §9.3 no se aprobó.**

### 9.1 ¿Con qué tarifa se calcula la parte de cada vendedor?

(Lo que queda de la pregunta 2.) Tu ejemplo usa la misma ganancia para los dos. Cuando no es la misma, hay que elegir.

| | A. La de cada uno (recomendada) | B. La de quien vendió la boleta |
|---|---|---|
| Regla | Cada vendedor gana con **su** acuerdo, como en cualquier boleta suya | La ganancia de la boleta es la de quien la vendió, y se reparte |
| Julián gana $20.000 y Laura $30.000; Julián cobra $50.000 y Laura $70.000 | Julián **$8.333**; Laura $30.000 × 58,33 % = **$17.500**; la organización recibe **$94.167** | Julián **$8.333**; Laura **$11.667**; la organización recibe **$100.000** |
| Traspaso a «Oficina principal», con $1 fijo | Oficina gana **≈ $1**: lo que cobra la organización no le cuesta ganancia | Oficina ganaría **$11.667** por cobrar lo que falta |
| Consecuencia | La organización paga más solo si el acuerdo del que recibe es más alto, y ese acuerdo lo fijó el Dueño | Un vendedor cobra con un acuerdo que no es el suyo; y una cuenta de la organización «gana» dinero de la organización |

**Recomiendo A.**

### 9.2 ¿Cuándo entra en las cuentas lo que cobró el vendedor anterior?

(La pregunta 3.)

| | A. Cuando la boleta quede pagada (recomendada) | B. Al traspasar |
|---|---|---|
| Regla | Una heredada entra en las cuentas **como cualquier boleta**: cuando queda pagada (BR-Z02). Ese día, cada uno recibe su parte | La parte del anterior entra el día del traspaso: lo que cobró y su parte de la ganancia, que ya no cambia porque él no cobrará más |
| Julián cobró $50.000 y se le traspasa | Su cuenta no cambia hasta que Laura termine de cobrar. Ese día dice «entrega $41.667» | Su cuenta dice desde ya «entrega $41.667» |
| El comprador deja de pagar y la boleta nunca se completa | Nadie gana nada por ella, y los $50.000 de Julián no entran en ninguna cuenta: **igual que hoy** con cualquier boleta a medias | Julián entrega $41.667 y gana $8.333 por una boleta que nunca se pagó: es la única boleta que daría ganancia sin quedar pagada |
| Rebaja | Se descuenta ese mismo día | Tendría que ir en otro momento, cuando quede pagada. Son dos momentos para la misma boleta |
| Lo que ve el Dueño | El dinero que tiene el anterior aparece cuando la boleta se paga | Lo ve enseguida y puede cerrar cuentas con él antes |

**Recomiendo A**: una sola regla para todas las boletas y nada se cuenta dos veces. Escoge B si te pesa más poder
cerrar cuentas enseguida con quien se va.

### 9.3 El comprador le pagó a una cuenta de la organización, no al vendedor

(Pregunta 11, primera parte.)

| | A. Confirmar sin abono y traspasar a la organización (recomendada) | B. Dejarla en «Mantener pendiente» hasta tener una regla propia |
|---|---|---|
| Cómo | En el paso 1, «Confirmar compra» **sin abono**: la boleta queda vendida y sin pagar a nombre del anterior. En el paso 2 pasa a «Oficina principal», que registra el abono que de verdad le llegó a la organización | La compra sigue protegida |
| Ejemplo: $120.000 llegaron al Nequi de la organización | El anterior no gana ni entrega nada; «Oficina principal» cobró $120.000, gana $1 —con la opción A de §9.1— y entrega $119.999, que confirma el Dueño | El comprador espera sin sus boletas |
| Consecuencia | Solo piezas ya aprobadas; el dinero, a nombre de quien lo recibió; el comprador no paga dos veces | Nada se resuelve |

**Recomiendo A.** Si el vendedor anterior había dado una rebaja, su costo sigue siendo suyo.

### 9.4 Una boleta protegida juega un sorteo antes de resolverse

(Pregunta 11, segunda parte.) Hoy participa en un sorteo la boleta **asignada antes** de la hora oficial. Una boleta
protegida no está asignada todavía: se asigna al confirmar la compra.

| | A. No cambiar la regla y avisar al Dueño (recomendada) | B. Que la boleta confirmada juegue desde el aviso de pago |
|---|---|---|
| Regla | La lista del paso 1 dice cuándo es el próximo sorteo de la rifa de cada compra, para resolverla antes | Al confirmar, la asignación toma la fecha del aviso de pago |
| Ejemplo: el comprador avisó el pago el lunes, el sorteo fue el martes y la compra se confirma el miércoles | La boleta **no** juega el martes. Si ese resultado coincidía, no hay premio | La boleta sí juega el martes |
| Consecuencia | Nadie puede confirmar con el resultado ya conocido | **Se confirmaría sabiendo el resultado**: un incentivo que la regla de hoy evita. Cambia la regla de premios |

**Recomiendo A.**

---

---

## 10. Implementación — SOLO EN QA (2026-12-02, por la noche, D-292)

Encargo «RIFAS — V2-P-15: Implementación definitiva de reasignación de cartera». **La `0101` no está en la base
habitual ni en producción.** Reglas: BR-TP01..BR-TP16 (`BUSINESS_RULES` §12.l). Decisiones mías: V2-D-101 a V2-D-108
([`DECISIONS.md`](DECISIONS.md) §1).

### 10.1 Qué se construyó

| Pieza | Qué es |
|---|---|
| Migración | `supabase/migrations/0101_seller_handover.sql`, aditiva: no cambia ningún dato al aplicarse |
| Reverso | `supabase/recovery/0101_a_0100.sql`. Borra los dos avisos nuevos y el registro de los traspasos, recalcula con la regla de antes la ganancia de las rifas con boletas traspasadas y **se detiene sin cambiar nada** si un traspaso pasó una boleta con abonos. El valor `inherited_share` del enum se queda |
| Capacidad | `sellers.handover`, solo del Dueño por omisión (D-200) |
| Datos | `seller_handovers` y `seller_handover_items` (registro idempotente); `tickets.original_seller_id` (quién la vendió) y `tickets.contact_seller_id` (quién atiende una pagada); `clients.handover_id`; origen `handover` en `buyer_client_links`; movimiento `inherited_share` |
| Funciones | `seller_handover_overview` (solo recuentos, con `manual_by_group`), `seller_handover_protected` (lo protegido, con el próximo sorteo), `seller_handover_resolve` (paso 1, con `acting_seller()`), `seller_handover_apply` (paso 2), `seller_inherited_tickets` y `seller_contact_tickets` (lo que ve quien recibe) |
| Motores tocados | Ganancias (`recalc_seller_commission`: el reparto solo en heredadas), cierre de cuentas (cobrado por cada uno y el bloqueo de BR-TP08), portal del comprador (vendedor y cuentas de hoy), `create_payment` (BR-A04, V2-D-103) |
| Integridad | `alloc_ticket_client_fk` se sustituye por dos disparadores con una sola excepción, el cambio de cliente que registró un traspaso (V2-D-102) |
| Avisos | `seller.handover_received` (campana de quien recibe) y `purchase.seller_changed` (campana del comprador y, genérico, su teléfono), con clave de deduplicación por traspaso |
| Ayudas | `staff.handover.protected`, `staff.handover.transfer` y `seller.client.inherited` |

### 10.2 Recorrido

| Quién | Dónde | Qué ve y qué hace |
|---|---|---|
| Dueño | Ficha del vendedor **sin acceso** → «Pasar sus boletas a otro vendedor» (`/owner/sellers/[sellerId]/traspaso`) | **Paso 1**, cada compra o abono protegido: «Mantener pendiente», «Cerrar sin venta» o «Confirmar compra»; para un abono avisado, «Cerrar el aviso sin abono» o «Registrar el abono». Si se acerca un sorteo, la fecha. **Paso 2**: quién recibe, qué grupos pasan, la autorización de los clientes sin cuenta con cuántos son, la revisión de las consecuencias y el resultado. Solo recuentos |
| Dueño, con un vendedor que todavía tiene acceso | La ficha y la pantalla | La ficha no ofrece pasar sus boletas; la pantalla explica que primero hay que suspender o desactivar su acceso |
| Quien recibe | Campana, panel, «Mis clientes», la ficha del cliente y la boleta | «Viene de otro vendedor»; precio acordado sin editar; abonado y saldo; «Abonado antes de que la atendieras»; la nota bajo «Ya cobraste»; las pagadas que atiende, sin dinero, con el paz y salvo |
| Comprador | Su portal | La misma compra con su nuevo vendedor y las cuentas de este; un aviso; sin cuentas, el mensaje de siempre. Nunca las cuentas del anterior |

### 10.3 Piezas reutilizadas

`TaskLayout`, `TaskHeader`, `TaskSection`, `TaskBackButton`, `TransactionSummary`, `ReviewDialog`, `TaskSuccess`,
`Notice`, `SyncScope` (Realtime Sync), `HelpButton` (Help Engine), el Notification Engine, `MoneySummary` y
`CollectionStateCard` del panel, `TicketPaymentsCard`, `ClearanceReceiptField`, las listas de boletas del cliente
(`ClientTicketsList`, `ClientTicketCardList`, `ClientTicketsTable`) y las funciones de venta, «Resolver sin venta» y
abono de siempre. `TicketCard` no se usó: es la tarjeta del inventario, y las boletas heredadas se ven en las listas
del cliente, que ya existían.

### 10.4 Pruebas

| Prueba | Qué demuestra |
|---|---|
| `tests/db/seller-handover.test.ts`, 17 casos | HO-01..HO-07: el dinero (tarifa de cada uno, rebaja, tres vendedores, tramos, equipos, anulación, cierres guardados). HO-10 y HO-11: la `0100` y la `0101` dan **las mismas filas** de ganancia y de cierre sin heredadas. HO-20 y HO-21: permisos, otra organización, vendedor activo, dos sesiones, doble clic y reintento. HO-30..HO-33: solo recuentos, clientes, abonos intactos, comprador. HO-40 y HO-41: el paso 1 |
| `tests/unit/seller-handover.test.ts`, 8 casos | La lectura de la vista previa y las cuentas por grupo |
| Reverso en QA | Esquema tras el reverso **igual** al de la `0100` salvo el valor del enum; datos iguales antes, tras el reverso y tras reaplicar; esquema reaplicado igual al de la `0101`; el freno no cambia nada (`build/purchase-sales-v2/v2p15/ensayo/`) |
| Navegador, en QA | Dueño, quien recibe y comprador, en teléfono, tableta y computador (`build/purchase-sales-v2/v2p15/capturas/`) |
| Regresión | `test:db` **1.862 ✅ + 1 omitida** (74/74; I-238 no se repitió), unitarias **2.654/2.654**, `verify` en verde y E2E completa **1.177/1.178 en 46 min 39 s**: el fallo, de la prueba (`orden-movil` :389, el foco de Radix), corregido y repetido aislado **111/111** |

### 10.5 Lo que queda fuera

En `KNOWN_ISSUES`: **I-228** (cierra cuando la `0101` esté en la base habitual y el dueño la revise), **I-239** (BR-A04
sin medir en las demás funciones del vendedor) e **I-240** (los residuos de esta entrega: el pago a una cuenta de la
organización sigue protegido, el push sin probar en un teléfono y los textos que no cambian).
