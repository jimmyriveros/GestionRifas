# V2 — Desactivación segura de vendedores (V2-P-14)

**Estado: IMPLEMENTADA el 2026-11-29 (D-274, migración `0092`, solo en local y en la pila de QA).** El dueño revisó
esta propuesta, autorizó implementarla antes de P02 y resolvió las preguntas de §8: una compra atendida en parte
bloquea solo si tiene pago declarado; un abono avisado bloquea; suspende el Dueño (capacidad `members.suspend`);
no hay reactivación automática ni temporal; el cierre de cuentas pendiente es un aviso. **Sigue abierta §4**
—quién resuelve las compras de un vendedor que debe seguir suspendido—, como `V2-P-15`. Lo que quedó en el código
está en `docs/DATA_MODEL.md` §4.33 y `docs/SECURITY.md` §4.34; el texto de abajo se conserva como la propuesta que
se revisó.

*Como se escribió antes de implementar:* dirección aprobada; implementación propuesta, sin revisar. La dirección aprobada está en
[`DECISIONS.md`](DECISIONS.md) §0.c; lo que sigue es la auditoría de cómo funciona hoy y la propuesta mínima para
cumplirla.

## 1. Lo que el dueño aprobó

| # | Regla aprobada |
|---|---|
| A1 | Desactivar a un vendedor **impide nuevas compras** con él |
| A2 | Sus compras **pendientes de pago** —sin declaración ni dinero registrado— pueden **cancelarse y liberar** las boletas de forma segura |
| A3 | Sus compras con **pago declarado** o en **Requiere atención** **conservan sus boletas protegidas**. Desactivar no las cierra ni las libera |
| A4 | Las boletas confirmadas, los pagos y los historiales **quedan intactos** |
| A5 | Si hay **compras financieras sin resolver**, la desactivación administrativa normal **se impide** hasta que se resuelvan |
| A6 | El administrador lee una **explicación clara** y **solo la cantidad** de operaciones pendientes, con las reglas de privacidad de siempre |
| A7 | Existe además una **suspensión inmediata por seguridad**: quita el acceso **sin liberar** inventario comprometido por posibles pagos |
| A8 | Nada de esto da al Dueño ni al Administrador acceso a clientes, comprobantes, abonos ni saldos del vendedor |

## 2. Cómo funciona hoy (auditoría del código, 2026-11-29)

| Paso | Qué ocurre | Dónde |
|---|---|---|
| El personal pulsa «Desactivar» | La acción `setUserActive` hace un `UPDATE` directo de `memberships.is_active`, permitido por RLS al Dueño y al Administrador. **No hay función ni comprobación previa**: lo único que se impide es desactivarse a uno mismo y dejar la organización sin Dueño (BR-U09) | `src/features/users/actions.ts`; disparador `memberships_require_active_owner` |
| Se cierran **todos** sus apartados | El disparador `memberships_end_ticket_holds` cierra cada fila vigente de `ticket_holds` del vendedor con motivo `seller_inactive`. **No distingue** los apartados del inventario común (BR-I26) de las reservas del catálogo, ni una reserva sin pago de la de un pago declarado. Lo mismo hace `profiles_end_ticket_holds` si se desactiva el perfil, y lo mismo ocurre si se le cambia el rol | `0081`, §5.4 |
| Su catálogo deja de abrir | La lectura pública exige membresía, perfil y organización activos: el enlace dice que ya no está disponible. Cumple A1 | `0043`, `0085` |
| Su sesión deja de operar | Cada acción y cada RPC comprueban la membresía activa (BR-A04) | guardas de acción y de base |
| Sus recordatorios de pago se callan | Se comprueba al procesar (BR-S13) | `0052` |
| Sus boletas, clientes y pagos | Se conservan (BR-U06). Cumple A4 | — |
| El cierre de cuentas | Lo que recibió y pagó un vendedor a cargo debe registrarse **antes** de desactivarlo (BR-Z21). Es una regla de procedimiento: **la base no lo impide** | `BUSINESS_RULES` |
| Reactivarlo | Vuelve `is_active = true`. Los apartados cerrados **no vuelven** | — |

**Lo que pasa hoy con una compra del catálogo cuando su vendedor se desactiva** (probado en P01, PV-26 y PV-27):

| Etapa de la compra | Hoy | Contra lo aprobado |
|---|---|---|
| Pendiente de pago | La reserva se cierra y la boleta queda libre; la compra vence cuando llega su hora. El comprador puede cancelarla | Cumple A2 en el efecto, pero el comprador no lee por qué |
| Por confirmar (pago declarado) | **La reserva se cierra igual**: la boleta queda libre y otro comprador o vendedor puede quedársela. La compra sigue diciendo «Por confirmar» y nadie puede confirmarla | **Incumple A3** |
| Requiere atención | Lo mismo | **Incumple A3** |
| Confirmada | No cambia | Cumple A4 |

Y no existe ninguna comprobación que impida desactivar con compras sin resolver (**incumple A5**), ni ninguna
suspensión distinta de la desactivación (**falta A7**).

**Quién puede resolver una compra:** solo su vendedor, activo (`seller_process_buyer_request`). El personal no ve
clientes, abonos ni saldos (D-198), y eso no cambia (A8). Por eso, con el vendedor fuera, **hoy nadie puede
resolverla**.

## 3. Propuesta mínima

Cuatro piezas pequeñas, todas en la base —para que valgan igual desde la pantalla, la API o un cliente directo— y
una sola migración. Sin tablas nuevas y sin un motor de desactivación.

### 3.1 Una función que cuenta lo pendiente, y nada más

`member_deactivation_blockers(p_profile_id)`: devuelve **solo cantidades**, por clase, para una persona de la
organización de quien pregunta. La llama el personal (misma autorización que desactivar). No devuelve clientes,
referencias, importes ni boletas (A6, A8).

| Clase | Qué cuenta | Efecto sobre la desactivación normal |
|---|---|---|
| `awaiting_payment` | Compras pendientes de pago, sin declaración ni dinero | **No bloquea**: se cancelan al desactivar (A2) |
| `payment_review` | Compras con pago declarado o en Requiere atención, con boletas por atender | **Bloquea** (A5) |
| `partially_attended` | Compras con alguna boleta ya asignada y otras todavía por atender, sin declaración | **Propongo que bloquee**: ya entró dinero en esa compra. *Decisión del dueño (D-a)* |
| `installment_reports` | Avisos de abono de boletas ya confirmadas que el vendedor no ha registrado | **Propongo que bloquee**: es dinero por verificar, aunque no hay inventario en juego. *Decisión del dueño (D-b)* |

La misma función sirve a la pantalla —para explicar antes de confirmar— y a la guarda de la base —para impedirlo—:
una sola definición de «pendiente».

### 3.2 Una guarda en la membresía

Un disparador **antes** de cambiar `memberships.is_active` a falso, o el rol de vendedor a otro: si hay clases que
bloquean, se rechaza con una frase que dice cuántas y qué hacer.

> «No se puede desactivar a Julián todavía: tiene 2 compras con un pago por verificar. Pídele que las resuelva en
> «Carritos», o usa la suspensión inmediata si es una urgencia de seguridad.»

Va en un disparador y no en la acción de la aplicación porque hoy desactivar es un `UPDATE` directo: una guarda en
la pantalla se saltaría con una llamada a la API. Es el mismo patrón de `memberships_require_active_owner`.

### 3.3 El cierre de apartados deja de ser ciego

`memberships_end_ticket_holds` y `profiles_end_ticket_holds` pasan a distinguir:

| Apartado | Al desactivar o suspender |
|---|---|
| Del inventario común (lo que el vendedor apartó para vender) | Se cierra, como hoy (BR-I26). No hay dinero de por medio |
| Reserva de una compra **pendiente de pago** | Se cierra y la compra queda **Cancelada**, con el motivo «el vendedor ya no recibe compras». El comprador lo lee y puede comprarle a otro vendedor (A2) |
| Reserva de una compra con **pago declarado** o en **Requiere atención** | **No se toca**: la boleta sigue protegida (A3) |

Para la cancelación se reutiliza lo que P01 ya creó —`cancelled_at`, `cancelled_by` y la etapa «Cancelada»—
ampliando `cancelled_by` con un segundo valor (`seller_inactive`). No hace falta nada nuevo.

### 3.4 La suspensión inmediata

Una función, `suspend_member(p_profile_id, p_reason)`: exige un **motivo escrito**, pone `is_active = false`
saltándose **solo** la guarda de 3.2, y queda en la bitácora como `user.suspend`, distinta de `user.deactivate`.
Por 3.3, las reservas con posible pago **siguen protegidas** (A7).

- **No hace falta una columna de «suspendido».** Una persona inactiva con compras protegidas *es* una suspensión
  con pendientes: la ficha lo dice leyendo 3.1 —«Suspendido · 2 compras por resolver»—.
- **Quién puede suspender:** propongo que el Dueño y el Administrador, como la desactivación de hoy, con una
  capacidad propia para poder restringirla después. *Decisión del dueño (D-c)*.

### 3.5 Lo que ve cada quien

| Quién | Qué ve |
|---|---|
| Personal, antes de desactivar | Las cantidades de 3.1 y qué hacer. Nunca clientes, comprobantes, abonos ni saldos |
| Personal, en la ficha de un suspendido | «Suspendido · N compras por resolver» y cómo se resuelven |
| Comprador con una compra protegida | Que sus boletas siguen protegidas y **a quién escribirle**. Hoy el texto de P01 solo le dice que le escriba al vendedor |
| Comprador con una compra pendiente de pago | «Cancelada: {vendedor} ya no recibe compras», con la salida de comprar en otro catálogo |
| Vendedor desactivado o suspendido | Nada: no entra (BR-A04) |

## 4. El punto que queda abierto: quién resuelve las compras de un suspendido

Con la suspensión, las boletas quedan protegidas, pero **solo el vendedor puede confirmar un pago**, y está
suspendido. Sin decidir esto, una compra protegida de un vendedor suspendido se queda así indefinidamente.

| Opción | Qué significa | Privacidad | Mi valoración |
|---|---|---|---|
| **R1. Reactivar un momento** | El Dueño reactiva al vendedor el tiempo justo para que resuelva, y lo vuelve a suspender. Es lo que BR-Z21 ya pide para el cierre de cuentas | No cambia nada | **Recomendada para empezar**: no añade ningún permiso. No sirve si el vendedor no coopera |
| **R2. Su vendedor a cargo** | Si el suspendido pertenece a un equipo, su vendedor a cargo —que ya ve las ventas de su equipo (BR-E05)— puede atender esas compras | No abre nada al personal; sí amplía lo que el vendedor a cargo puede **hacer** | Razonable como segundo paso; exige diseñar cómo registra un pago que no recibió él |
| **R3. El personal libera sin ver** | El Dueño puede devolver al catálogo las boletas de una compra de un suspendido, viendo solo la cantidad, tras un plazo y con motivo | No ve clientes ni dinero | **No la recomiendo todavía**: liberaría boletas de alguien que quizá pagó. Si se aprueba, debe avisar al comprador antes |
| **R4. Traspasar la cartera** | Pasar las compras —y los clientes— del suspendido a otro vendedor | El nuevo vendedor ve clientes que no eran suyos | Es un cambio mayor: cambiar el vendedor de una boleta vendida hoy es imposible (BR-G07). Fuera de V2 |

*Decisión del dueño (D-d).* Sin ella, la propuesta implementa **R1**, que no requiere código nuevo.

## 5. Cómo encaja con las invariantes

| Invariante | Efecto |
|---|---|
| BR-U09: siempre hay un Dueño activo | Sin cambio; la guarda nueva se suma a la existente |
| BR-A04: una cuenta inactiva no opera | Sin cambio. Suspender **es** dejar inactiva |
| BR-U06: desactivar no borra historia | Sin cambio |
| D-198, BR-Q: el personal no ve cartera | Sin cambio: solo cantidades (3.1) |
| BR-I26: quien deja de vender deja sus apartados | **Se enmienda**: sigue valiendo para el inventario común; deja de valer para la reserva de un pago declarado |
| BR-Y48, BR-Y49: el pago declarado protege y nada se libera solo | Pasan a cumplirse también cuando el vendedor sale |
| BR-Y51: el comprador cancela solo en Pendiente de pago | Sin cambio; se añade la cancelación por salida del vendedor, que no es del comprador |
| BR-Z21: registrar el cierre antes de desactivar | Sin cambio. Podría sumarse como una clase más de 3.1, **solo como aviso**. *Decisión del dueño (D-e)* |
| El reverso de la `0091` | Sigue valiendo; la migración nueva llevaría el suyo |

## 6. ¿Capacidad transversal o motor?

**Capacidad transversal, sí; motor, no.** Lo transversal es una sola pregunta —«¿qué tiene pendiente esta persona
que impida sacarla con seguridad?»— respondida por **una** función que suma clases. Hoy tendría las cuatro de
3.1; mañana, si se aprueba, el cierre de cuentas (BR-Z21) u otra. Cada clase es una consulta de recuento dentro de
esa función: no hay registro de módulos, ni cola, ni estados nuevos. Un motor —con pasos, tareas y transiciones—
no se justifica para una comprobación que cabe en una función y un disparador.

## 7. Tamaño y momento

- **Una migración** (`0092`), con su reverso: una función de recuento, una guarda, dos disparadores retocados, una
  función de suspensión y un valor más en `cancelled_by`.
- **Aplicación:** el diálogo de desactivar del personal (dice las cantidades y ofrece la suspensión), la ficha del
  vendedor, y dos frases del comprador.
- **Pruebas:** de base (cada clase, la guarda por la API, la suspensión, que nada se libere), unitarias de los
  textos y una E2E del personal.
- **Momento:** propongo hacerlo **antes de P02**, como una corrección acotada de P01: sin esto, P01 deja boletas con
  un pago declarado sin protección cuando su vendedor sale.

## 8. Lo que necesito que decidas

| # | Decisión | Mi propuesta |
|---|---|---|
| D-a | ¿Una compra atendida en parte bloquea la desactivación normal? | Sí |
| D-b | ¿Un aviso de abono sin registrar la bloquea? | Sí |
| D-c | ¿Quién puede suspender de inmediato? | Dueño y Administrador, con capacidad propia |
| D-d | ¿Quién resuelve las compras de un suspendido? | R1 ahora; R2 se evalúa en P02 |
| D-e | ¿El cierre de cuentas pendiente (BR-Z21) se suma como aviso? | Sí, solo como aviso |
| D-f | ¿Se implementa antes de P02? | Sí |
