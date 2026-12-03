# V2 — Decisiones pendientes del dueño, explicadas

**Al 2026-12-01 hay una segunda parte: [las decisiones antes de producción](#parte-2--decisiones-antes-de-producción-explicadas-2026-12-01), al final de este documento.**

**Estado al cierre de P01 (2026-11-29): el dueño resolvió las nueve.** Lo que aprobó está en
[`DECISIONS.md`](DECISIONS.md) §0.d; solo queda pendiente `V2-P-15`. Este documento se conserva como la explicación
con la que decidió.

Preparado el 2026-11-29, al cerrar P01, para decidir sin leer código. **Todo lo que aquí se llama «propone» o
«recomiendo» es una propuesta: nada está aprobado hasta que el dueño lo diga.** El registro corto de cada una sigue
en [`DECISIONS.md`](DECISIONS.md) §2; cuando se resuelva, pasa a su §0.

Cada decisión responde siete preguntas: qué problema resuelve, cómo funciona hoy, qué propone V2, qué alternativas
hay, cuál recomiendo, a quién afecta y qué fase bloquea.

| Decisión | Tema | Bloquea |
|---|---|---|
| [V2-P-04](#v2-p-04) | «No encuentro el pago» | **P02** |
| [V2-P-06](#v2-p-06) | Dónde va «Ventas pendientes» en el teléfono | **P02** |
| [V2-P-07](#v2-p-07) | ¿Se crea «Mis ventas»? | **P02** |
| [V2-P-09](#v2-p-09) | Avisos del comprador: ¿también en el teléfono? | **P03** |
| [V2-P-10](#v2-p-10) | Los prototipos no están en Git | Ninguna |
| [V2-P-11](#v2-p-11) | Cuentas para abonar con el catálogo cerrado | Ninguna |
| [V2-P-12](#v2-p-12) | Topes contra el abuso | Ninguna; antes de producción |
| [V2-P-13](#v2-p-13) | Qué pasa si nadie atiende «Requiere atención» | P02 en parte, **P03** |
| [V2-P-14](#v2-p-14) | Desactivación segura de vendedores | Recomiendo antes de **P02** |

---

## V2-P-04

**«No encuentro el pago».**

1. **Qué problema resuelve.** El comprador dice que pagó y el vendedor no ve el dinero en su cuenta. Hace falta que
   el vendedor pueda decirlo y que los dos sepan qué sigue.
2. **Cómo funciona hoy.** El vendedor no tiene esa respuesta. Una compra con pago avisado se queda «Por confirmar»
   hasta que él asigne o devuelva las boletas. Si pasan las 24 horas sin resolver, cambia sola a «Requiere
   atención» y le llega un recordatorio. Nada se libera solo.
3. **Qué propone V2.** El prototipo dibuja un botón «No encuentro el pago» para el vendedor: la compra pasa a
   «Requiere atención» y el comprador lee que debe revisar su pago y escribirle.
4. **Alternativas.**
   - **A.** El botón pasa la compra a «Requiere atención» de inmediato y **conserva** la protección de las boletas.
     El comprador puede volver a enviar el comprobante, y la compra vuelve a «Por confirmar». El vendedor decide
     cuándo devolver las boletas.
   - **B.** Igual que A, con un plazo: si el comprador no responde en un tiempo, las boletas se liberan solas.
   - **C.** No crear el botón: el vendedor le escribe al comprador por WhatsApp y, si no aparece el pago, devuelve
     las boletas.
5. **Recomiendo A.** Sigue tu regla de que nada se libera solo cuando puede haber dinero. B ahorra trabajo al
   vendedor, pero puede quitarle la boleta a alguien que sí pagó.
6. **Impacto.** Comprador: sabe que algo falta y qué hacer, en vez de esperar sin noticias. Vendedor: una acción
   más, clara. Seguridad y datos: ningún movimiento de dinero; queda traza de quién dijo qué y cuándo.
7. **Bloquea P02**, que es donde se construye la pantalla del vendedor.

## V2-P-06

**Dónde va «Ventas pendientes» en el teléfono del vendedor.**

1. **Qué problema resuelve.** Las compras por atender son lo más urgente para un vendedor, y en el teléfono deben
   estar a un toque.
2. **Cómo funciona hoy.** La barra inferior tiene cuatro sitios: Panel, Boletas, Clientes y Pagos. «Carritos» está
   en el menú lateral.
3. **Qué propone V2.** El prototipo dibuja otra navegación, con «Ventas pendientes» abajo y un contador.
4. **Alternativas.**
   - **A.** «Ventas pendientes» sube a la barra inferior, con contador, en el lugar de «Pagos», que pasa al menú.
   - **B.** La barra no cambia; «Ventas pendientes» queda en el menú con contador y se añade una tarjeta en el Panel.
   - **C.** Cinco sitios en la barra.
5. **Recomiendo A.** Atender una compra es más frecuente y más urgente que consultar pagos, y registrar un abono
   seguirá a un toque desde la propia compra. C no cabe bien en 320 px.
6. **Impacto.** Vendedor: cambia un hábito; «Pagos» queda un toque más lejos. Comprador, seguridad y datos: ninguno.
7. **Bloquea P02.**

## V2-P-07

**¿Se crea «Mis ventas»?**

1. **Qué problema resuelve.** Dónde consulta el vendedor una venta ya confirmada.
2. **Cómo funciona hoy.** Lo confirmado ya vive en tres sitios: «Mis boletas», «Mis clientes» y «Mis pagos».
3. **Qué propone V2.** El prototipo añade una sección «Mis ventas».
4. **Alternativas.**
   - **A.** No crearla. Al confirmar, la compra sale de «Ventas pendientes» y se ofrecen enlaces directos al cliente
     y a sus boletas.
   - **B.** Crearla como un historial de compras confirmadas.
5. **Recomiendo A.** Una cuarta lista de lo mismo obliga a mantener cuatro pantallas que deben decir lo mismo, y es
   donde aparecen las cifras que no cuadran.
6. **Impacto.** Vendedor: menos pantallas; lo confirmado está donde ya lo busca. Datos: una fuente menos que
   mantener coherente. Comprador y seguridad: ninguno.
7. **Bloquea P02.**

## V2-P-09

**Avisos del comprador: ¿solo dentro del portal, o también en el teléfono?**

1. **Qué problema resuelve.** Que el comprador se entere de que su compra fue confirmada, de que su reserva está por
   vencer o de que debe revisar su pago, sin tener que entrar a mirar.
2. **Cómo funciona hoy.** El comprador no recibe ningún aviso. Ve el estado al abrir el portal, que se actualiza al
   volver a la pantalla. Los vendedores sí tienen campana y, si quieren, avisos en el teléfono.
3. **Qué propone V2.** Un centro de avisos para el comprador.
4. **Alternativas.**
   - **A.** Solo una bandeja dentro del portal.
   - **B.** Bandeja siempre, y además avisos en el teléfono **si el comprador los activa**, pedidos en el momento
     en que tienen sentido y con texto genérico («Tienes una novedad en tu compra»).
   - **C.** Avisos por WhatsApp o correo automáticos.
5. **Recomiendo B.** La bandeja funciona para todos; el aviso en el teléfono es una mejora opcional. C exige un
   proveedor externo y permisos legales que hoy no existen.
6. **Impacto.** Comprador: se entera antes. Seguridad: el aviso en pantalla bloqueada no puede llevar nombres,
   importes ni números de cuenta. En iPhone exige instalar la aplicación. Datos: una tabla nueva de avisos del
   comprador.
7. **Bloquea P03.**

## V2-P-10

**Los prototipos (`designs/`) no están en Git.**

1. **Qué problema resuelve.** Los dos HTML son la referencia visual de V2. Si se pierden o cambian sin registro, no
   hay contra qué comparar.
2. **Cómo funciona hoy.** Están en tu disco, fuera de Git, y yo no los toco.
3. **Qué propone V2.** Nada: son tus archivos.
4. **Alternativas.** **A.** Guardarlos en Git. **B.** Dejarlos fuera y conservarlos tú.
5. **Recomiendo A**, cuando tú lo decidas: cualquier sesión futura tendría la misma referencia.
6. **Impacto.** Ninguno sobre comprador, vendedor, seguridad o datos. Solo continuidad del trabajo.
7. **No bloquea ninguna fase.**

## V2-P-11

**¿Se enseñan las cuentas para abonar una boleta cuando el catálogo del vendedor está cerrado?**

1. **Qué problema resuelve.** Un comprador con una boleta confirmada y saldo quiere abonar, pero el vendedor
   apagó su catálogo.
2. **Cómo funciona hoy.** P01 eligió lo más prudente: con el catálogo cerrado **no** se enseñan las cuentas, y el
   comprador lee que le escriba al vendedor.
3. **Qué propone V2.** No lo define.
4. **Alternativas.**
   - **A.** Como hoy: sin catálogo abierto no hay cuentas.
   - **B.** Enseñarlas mientras el vendedor esté activo y la rifa activa, aunque el catálogo esté cerrado: la
     boleta ya es suya y debe poder pagarla.
5. **Recomiendo B.** Cerrar el catálogo significa «no recibo compras nuevas», no «no recibo pagos». A deja al
   comprador sin forma de pagar algo que ya debe.
6. **Impacto.** Comprador: puede seguir abonando. Vendedor: sus cuentas se siguen viendo a sus compradores
   confirmados aunque no venda. Seguridad: las cuentas solo las ve quien ya tiene una boleta con ese vendedor.
7. **No bloquea ninguna fase.** Es un cambio pequeño que puede entrar en P02.

## V2-P-12

**Topes contra el abuso de reservas.**

1. **Qué problema resuelve.** Que una cuenta no pueda acaparar boletas reservándolas una y otra vez, ni declarar
   pagos falsos para retenerlas.
2. **Cómo funciona hoy.** P01 puso topes fijos por comprador y vendedor: 10 compras en proceso, 3 en revisión, 20
   vencidas en 24 horas y 5 avisos de abono abiertos. No hay tope de **boletas** por compra, y los números no se
   pueden cambiar sin tocar el código.
3. **Qué propone V2.** No lo define.
4. **Alternativas.**
   - **A.** Dejarlos fijos.
   - **B.** Hacerlos configurables por rifa, como el plazo de reserva.
   - **C.** Añadir además un tope de boletas reservadas a la vez por comprador.
5. **Recomiendo A ahora y decidir B y C antes de producción**, con datos de uso real: unos topes configurables que
   nadie sabe cómo fijar no protegen más.
6. **Impacto.** Comprador: uno normal no los nota. Vendedor: su inventario no queda bloqueado por una sola cuenta.
   Seguridad: es la defensa principal contra el acaparamiento.
7. **No bloquea P02 ni P03.** Hay que cerrarla antes de habilitar el portal en producción.

## V2-P-13

**Qué pasa si nadie atiende una compra en «Requiere atención».**

1. **Qué problema resuelve.** Una compra con el pago avisado que el vendedor no revisa deja boletas protegidas sin
   fecha de salida y a un comprador esperando.
2. **Cómo funciona hoy.** Al vencer el plazo de revisión el vendedor recibe **un** recordatorio. Después, nada más:
   la compra sigue ahí hasta que él la resuelva.
3. **Qué propone V2.** No lo define; pediste dejarlo documentado y no liberar nada solo.
4. **Alternativas.**
   - **A.** Solo el recordatorio único, como hoy.
   - **B.** Un segundo aviso al vendedor, por ejemplo a las 48 horas.
   - **C.** Además, su vendedor a cargo —o el Dueño— ve **cuántas** compras de ese vendedor llevan tiempo sin
     atender, sin ver clientes ni dinero.
   - **D.** Liberar las boletas tras un plazo largo.
5. **Recomiendo B y C.** Son avisos y recuentos; no mueven inventario ni abren datos privados. D contradice tu regla.
6. **Impacto.** Comprador: su compra no queda olvidada. Vendedor: más insistencia. Seguridad y datos: el personal
   solo ve cantidades.
7. **Bloquea parte de P02** (el contador para el vendedor) y **P03** (los avisos).

## V2-P-14

**Desactivación segura de vendedores.** Actualizada con tu dirección del 2026-11-29; el detalle está en
[`SAFE_DEACTIVATION.md`](SAFE_DEACTIVATION.md).

1. **Qué problema resuelve.** Al desactivar a un vendedor, las boletas de un comprador que ya avisó de su pago
   quedan libres y otra persona puede quedárselas. Puede haber dinero real de por medio.
2. **Cómo funciona hoy.** Desactivar es un solo paso, sin comprobaciones, que cierra **todas** las reservas del
   vendedor, también la de un pago avisado. La compra sigue diciendo «Por confirmar» y nadie puede confirmarla:
   solo su vendedor podía, y ya no entra.
3. **Qué apruebas tú** (ya decidido): desactivar impide compras nuevas; las compras sin pago se cancelan y liberan;
   las que tienen pago avisado o están en «Requiere atención» **conservan sus boletas**; lo confirmado y los pagos
   no se tocan; con compras financieras sin resolver **no se puede desactivar** de la forma normal; el
   administrador ve solo cuántas hay; existe una **suspensión inmediata** que quita el acceso sin liberar nada; y
   nada de esto abre datos privados al personal.
4. **Qué propongo para cumplirlo** (pendiente de tu revisión): una función que **cuenta** lo pendiente, una guarda
   en la base que impide la desactivación normal, un cierre de reservas que distingue las que protegen un pago, y
   una suspensión con motivo obligatorio. Una sola migración, sin tablas nuevas.
5. **Lo que todavía tienes que decidir.**
   - Si una compra **atendida en parte** y un **aviso de abono sin registrar** también impiden desactivar
     (propongo que sí).
   - **Quién puede suspender** (propongo Dueño y Administrador).
   - **Quién resuelve las compras de un suspendido.** Solo el vendedor puede confirmar un pago. Propongo empezar
     por reactivarlo un momento para que las resuelva —no añade ningún permiso— y evaluar en P02 que las atienda su
     vendedor a cargo. No recomiendo que el personal las libere sin ver.
   - Si se hace **antes de P02** (propongo que sí).
6. **Impacto.** Comprador: sus boletas no se pierden por una decisión administrativa. Vendedor: no puede salir
   dejando compras con dinero sin resolver. Seguridad: la suspensión sigue cortando el acceso al instante. Datos:
   el personal ve cantidades, nunca clientes, comprobantes, abonos ni saldos.
7. **Recomiendo resolverla antes de P02.** Hoy P01 deja sin protección las boletas de un pago avisado cuando su
   vendedor sale; solo evita prometerle al comprador una protección que no existe.

---

# Parte 2 — Decisiones antes de producción, explicadas (2026-12-01)

Preparado al corregir I-234 (D-284), a pedido del dueño: cada decisión en lenguaje sencillo, con un ejemplo con
personas. Las propuestas técnicas completas siguen en [`PRE_PRODUCTION_PROPOSALS.md`](PRE_PRODUCTION_PROPOSALS.md).
**Nada de esta parte está aprobado ni implementado**, salvo lo que diga expresamente «hecho».

Personas de los ejemplos: **Marta** compra; **Julián** vende; **Laura** es la vendedora a cargo del equipo de
Julián; **Camila** es la Dueña; **Andrés** es el Administrador.

| # | Decisión | Qué tienes que responder | Bloquea |
|---|---|---|---|
| [1](#1-dos-compras-antiguas-sin-su-aviso) | Dos compras antiguas marcadas como avisadas sin su aviso | ¿Las reparo o las dejo? | Nada |
| [2](#2-recordatorios-después-de-reenviar-el-comprobante) | Recordatorios después de reenviar el comprobante | ¿Se repite toda la secuencia en cada ciclo? | Producción |
| [3](#3-v2-p-17--que-un-abono-no-se-registre-dos-veces) | V2-P-17: que un abono no se registre dos veces | ¿Autorizas? ¿Qué ventana para «abono igual»? | **Producción** |
| [4](#4-v2-p-18--resolver-sin-venta-una-compra-con-pago-avisado) | V2-P-18: resolver sin venta una compra con pago avisado | ¿Apruebas la regla, los motivos y la «devolución pendiente»? | **Producción** |
| [5](#5-v2-p-15--un-vendedor-suspendido-para-siempre-que-recibió-dinero-real) | V2-P-15: vendedor suspendido para siempre que recibió dinero | ¿Qué salidas permites? | **Producción** |
| [6](#6-v2-p-19--avisos-en-el-teléfono-del-comprador) | V2-P-19: avisos en el teléfono del comprador | ¿Autorizas la propuesta técnica? | Producción (no bloquea P04) |

Orden recomendado para implementarlas, si las apruebas: **3 → 4 → 5 → 6** (la 5 se construye sobre la 4); la 1 y la 2
pueden ir con cualquiera.

---

## 1. Dos compras antiguas sin su aviso

1. **El problema.** Antes de corregir I-234, el trabajo que avisa de las compras vencidas marcó tres compras de la
   misma cuenta de comprador como «avisadas», pero solo guardó el aviso de una. Las otras dos —**S6JQ7CF** y
   **SZX2U9T**, que vencieron el 30-11 a las 14:41 y 14:44— quedaron marcadas sin aviso.
2. **Cómo está hoy.** La corrección (la `0096`, ya aplicada) impide que vuelva a pasar, pero **no toca** lo que ya
   estaba marcado: así lo pediste. Esa persona ve sus dos compras como «Vencida» en «Mis boletas»; lo que no tiene
   es la línea en su campana.
3. **Qué podría hacerse.** Crear ahora los dos avisos que faltan.
4. **Ejemplo.** Marta tenía tres compras vencidas ayer. Su campana dice «Tu compra venció» de una. Si reparo, mañana
   verá dos avisos más «Tu compra venció» con fecha de hoy, por algo que pasó hace dos días.
5. **Alternativas.**
   - **A. Dejarlas como están.** Ventaja: no aparecen avisos viejos. Riesgo: ninguno real; la compra ya dice
     «Vencida» y no había nada que hacer con ella.
   - **B. Crear los dos avisos.** Ventaja: la campana queda completa. Riesgo: avisos atrasados que pueden confundir.
6. **Recomiendo A.** Son datos de tus pruebas, el aviso ya no sirve para nada y repararlo sería generar avisos
   antiguos, que pediste evitar.
7. **Tu pregunta:** ¿dejo esas dos compras como están (A) o creo sus avisos (B)?
8. **Técnico.** A: nada. B: un script de una vez, sobre tu base habitual, con respaldo, que inserta dos filas en
   `buyer_notifications`. Sin migración.

---

## 2. Recordatorios después de reenviar el comprobante

1. **El problema.** Cuando el vendedor marca «No encuentro el pago» y el comprador reenvía el comprobante, empieza un
   plazo de revisión **nuevo**. Hoy ese plazo nuevo da el **primer** recordatorio (desde la `0096`), pero no el segundo
   recordatorio ni el escalamiento, porque esos dos salen **una sola vez por compra**.
2. **Cómo funciona hoy.**
   - Primer plazo: recordatorio a las 24 h, segundo a las 48 h y escalamiento a las 72 h.
   - Después de un reenvío: solo el primer recordatorio del plazo nuevo.
3. **Qué propongo cambiar.** Que cada plazo nuevo repita la secuencia completa: recordatorio, segundo recordatorio
   24 h después y escalamiento 48 h después.
4. **Ejemplo.** Marta declara su pago el lunes. Julián no lo revisa: martes, primer recordatorio; miércoles,
   segundo; jueves, Camila y Andrés reciben el escalamiento. El jueves Julián marca «No encuentro el pago» y Marta
   reenvía el comprobante. Si Julián vuelve a no hacer nada: hoy le llega **un** recordatorio el viernes y nada más;
   con el cambio, también el segundo recordatorio el sábado, y el domingo Camila y Andrés ven otra vez esa compra
   contada en su aviso.
5. **Alternativas.**
   - **A. Repetir la secuencia completa en cada plazo** (lo propuesto). Ventaja: ninguna compra con un pago avisado
     se queda sin seguimiento. Riesgo: más avisos si el comprador y el vendedor se demoran varias veces; el del
     personal sigue siendo uno al día por vendedor, con el recuento.
   - **B. Dejarlo como está.** Ventaja: menos avisos. Riesgo: tras un reenvío, nadie insiste más allá del primer
     recordatorio.
6. **Recomiendo A.** Coincide con tu regla de que lo que nadie resuelve llegue a quien debe saberlo.
7. **Tu pregunta:** ¿cada plazo nuevo repite toda la secuencia (A) o lo dejo como está (B)?
8. **Técnico.** A: una migración pequeña —el reenvío reinicia las dos marcas, y el segundo recordatorio pasa a ser
   uno por plazo, como ya lo es el primero desde la `0096`—, con sus pruebas. Depende de la `0096` (hecha).

---

## 3. V2-P-17 — Que un abono no se registre dos veces

1. **El problema.** Hoy, si el vendedor pulsa «Registrar abono» y la respuesta no le llega —se cortó la conexión,
   tocó dos veces, lo intenta desde otro teléfono—, puede quedar **el mismo abono registrado dos veces**, y el saldo
   del cliente baja el doble. Es dinero, y es requisito antes de producción.
2. **Cómo funciona hoy.** El botón se desactiva mientras guarda, pero eso no protege de un corte, de dos pestañas ni
   de otro teléfono. La base guarda cada llamada como un abono nuevo: no sabe si es el mismo intento repetido.
3. **Qué propongo.** Que cada abono lleve un **número de operación** que el teléfono crea al abrir el formulario y
   conserva en cada reintento. La base guarda ese número junto con el abono: si llega otra vez el mismo número, no
   crea otro abono, devuelve el que ya existía.

   **Cómo se garantiza que el número y el abono se guardan juntos, sin tocar `create_payment`.** Todo pasa dentro de
   **una sola transacción** de la base, que es una unidad de «todo o nada»:

   | Paso | Qué hace |
   |---|---|
   | 1 | Una función nueva (`register_payment`) intenta guardar el número de operación. Si otra llamada con el **mismo** número está en curso, esta **espera** a que aquella termine |
   | 2 | Si el número es nuevo, llama a `create_payment` **tal cual está hoy**, dentro de la misma transacción: sus reglas (que el reparto cuadre, que no se pase del precio) siguen siendo las mismas |
   | 3 | Anota qué abono creó ese número |
   | 4 | Confirma: el número y el abono aparecen **juntos**. Si cualquier paso falla, **desaparecen los dos**, y el mismo número sirve para reintentar |

   Si la respuesta se perdió después de guardar, el reintento con el mismo número encuentra el abono y responde
   «ya registrado», con el saldo leído de la base. Si alguien reutiliza el número con otros datos (otro importe, otra
   boleta), se rechaza.

4. **Ejemplo.** Julián registra un abono de $50.000 de Marta. La señal del teléfono se va justo al guardar; la base
   lo guardó, pero el teléfono no se enteró. Julián pulsa «Reintentar»: el teléfono reenvía **el mismo número** y la
   base contesta «ya registrado»; el saldo de Marta baja una vez, $50.000.
   - **Desde otro teléfono.** Julián abre el mismo abono en su tableta. Ahí hay dos casos:
     - Si Marta lo avisó desde su portal («Realizar un abono»), el número sale **del aviso de Marta**, igual en los
       dos aparatos: la tableta recibe «ya registrado».
     - Si es un abono que Julián escribe a mano, la tableta no puede conocer el número del teléfono. Entonces la base
       mira si hay un **abono igual reciente** —misma vendedora, mismo cliente, mismas boletas y mismo importe en los
       últimos minutos— y la pantalla **pregunta**: «Ya registraste un abono igual a las 3:40 p. m. ¿Es otro abono?».
   - **Otro abono legítimo por el mismo importe.** Una semana después Marta paga otros $50.000: es un número nuevo y
     se registra. Si fuera en los mismos minutos, Julián contesta «Sí, es otro abono» y se registra.
5. **Alternativas.**
   - **A. Número de operación + pregunta por «abono igual reciente»** (lo propuesto). Ventaja: protege doble clic,
     dos pestañas, cortes y respuestas perdidas sin bloquear abonos legítimos. Riesgo: en otro teléfono, un abono
     manual depende de que el vendedor conteste bien la pregunta.
   - **B. Solo el número de operación.** Ventaja: más simple. Riesgo: un abono manual repetido desde otro teléfono
     no se detecta.
   - **C. Rechazar siempre un abono igual al de hace poco.** Ventaja: imposible duplicar así. Riesgo: impide abonos
     legítimos iguales el mismo día.
   - **D. Confiar en el botón y en Realtime.** No protege: ya lo descartaste.
6. **Recomiendo A, con una ventana de 10 minutos.** Un reintento real ocurre en segundos o minutos; más tiempo
   preguntaría por abonos que sí son distintos.
7. **Tus preguntas:** ¿autorizas V2-P-17 tal como se propone? ¿La ventana para «abono igual reciente» es de
   **10 minutos**, 30 minutos o todo el día?
8. **Técnico.** Una migración: tabla `payment_operations` (el número, quién, la huella de lo pedido y el abono) y la
   función `register_payment`; `create_payment` no cambia. En la aplicación, el formulario conserva su número y
   entiende «ya registrado» y «abono igual reciente». Los abonos antiguos no se tocan. Reverso: quitar la tabla y la
   función. Pruebas: doble clic, dos conexiones a la vez, respuesta cortada después de guardar, otro teléfono, datos
   distintos con el mismo número, y dos abonos legítimos iguales. Independiente de las demás.

---

## 4. V2-P-18 — Resolver sin venta una compra con pago avisado

1. **El problema.** Cuando el comprador ya avisó que pagó, puede haber dinero real de por medio. Hoy el vendedor
   puede devolver esas boletas al catálogo con dos toques, sin decir por qué, y otro comprador puede tomarlas al
   instante. Si después aparece el dinero, no hay cómo deshacerlo.
2. **Cómo funciona hoy.** «Devolver al catálogo» es una opción normal también con el pago avisado. Hay avisos en
   pantalla, pero la base no exige nada. Al comprador le llega «{vendedor} devolvió las boletas…».
3. **Qué propongo.** Separar los dos casos:
   - **Sin pago avisado:** como siempre.
   - **Con pago avisado:** «Devolver al catálogo» se convierte en **«Resolver sin venta»**, y la base exige elegir un
     motivo, confirmar lo del dinero y escribir una nota. Queda en el historial quién, cuándo y por qué. Rifas
     **nunca** registra una devolución de dinero: como mucho, guarda que hay una pendiente y la fecha en que el
     vendedor dijo que la hizo.
4. **Los escenarios** (Marta pagó o dijo que pagó; Julián vende):

   | Escenario | Qué hace Julián | La compra | La boleta | El dinero | Responsabilidad de Julián |
   |---|---|---|---|---|---|
   | **Pago no encontrado** | Primero «No encuentro el pago»; Marta no responde. Después, «Resolver sin venta» → «Pago no encontrado» | Cerrada, con el motivo | Vuelve al catálogo | No hubo: nada que registrar | Haber revisado su cuenta antes (la casilla «Revisé mi cuenta») |
   | **Comprobante incorrecto** | «No encuentro el pago»; Marta reenvía y sigue sin corresponder. «Resolver sin venta» → «Comprobante incorrecto» | Cerrada | Vuelve al catálogo | No hubo | Igual que arriba |
   | **Marta reconoce que no pagó** | «Resolver sin venta» → «El cliente reconoce que no pagó», con una nota | Cerrada | Vuelve al catálogo | No hubo | Dejar escrito lo que acordaron |
   | **Cancelación acordada** | «Resolver sin venta» → «Cancelación acordada» | Cerrada | Vuelve al catálogo | No hubo | Igual |
   | **Dinero recibido que hay que devolver** | Marta pagó y prefieren cancelar. «Resolver sin venta» → «Hay dinero que devolver» | Cerrada, con «Devolución pendiente por fuera de Rifas» | Vuelve al catálogo | Rifas **no** registra ninguna devolución: Julián ve un recordatorio hasta que pulse «Ya le devolví el dinero», que solo guarda la fecha que él indica | Devolverle el dinero a Marta, por fuera de Rifas, y decirlo |
   | **Pago descubierto después** | Julián ya había resuelto sin venta y encuentra el dinero | Sigue cerrada | Si sigue libre: Julián se la vende a Marta con la venta de siempre y registra el abono. Si otro la tomó: no se puede recuperar | Se registra en la venta nueva; si no hay boleta, Julián lo devuelve por fuera | Resolver con Marta; el motivo anterior y la nota dejan ver qué pasó |
   | **Resolución parcial** | De tres boletas, asigna dos con su dinero y resuelve sin venta la tercera | Parcialmente confirmada | Dos son de Marta; la tercera vuelve al catálogo | Solo el de las dos | La nota de la tercera |

5. **Alternativas.**
   - **A. Dejarlo como está.** Ventaja: nada nuevo que aprender. Riesgo: una boleta pagada puede venderse a otro.
   - **B. Proteger solo en la pantalla, sin migración.** Ventaja: rápido. Riesgo: la base no lo exige; otro camino o
     un error lo saltan.
   - **C. Regla en la base con motivos** (lo propuesto). Ventaja: no se puede saltar; queda trazabilidad.
     Riesgo: un paso más para el vendedor.
   - **D. Que solo la Dueña pueda devolver esas boletas.** Ventaja: máximo control. Riesgo: Camila tendría que
     resolver el día a día de todos los vendedores y ver datos de su cartera.
6. **Recomiendo C.** Protege el dinero sin quitarle al vendedor lo que es suyo resolver.
7. **Tus preguntas:**
   - ¿Apruebas que, con un pago avisado, no se pueda devolver al catálogo **sin un motivo**?
   - ¿Apruebas la lista de motivos: pago no encontrado, comprobante incorrecto, el cliente reconoce que no pagó,
     cancelación acordada y hay dinero que devolver?
   - ¿Apruebas la «devolución pendiente por fuera de Rifas», que solo recuerda y guarda una fecha, sin registrar
     dinero?
   - ¿«Pago no encontrado» y «Comprobante incorrecto» deben exigir antes la marca «No encuentro el pago»? Recomiendo
     que sí.
8. **Técnico.** Pantalla, sin migración: la opción y su resumen. Base, con una migración: la regla en la confirmación
   del vendedor y tres datos más en cada operación (motivo, nota y estado del dinero). Avisos al comprador con el texto
   nuevo. Pruebas: intentar devolver sin motivo por la API (rechazo), cada motivo, parcial, el recordatorio de la
   devolución pendiente, y que nunca se registre un pago negativo. Es la base de la decisión 5.

---

## 5. V2-P-15 — Un vendedor suspendido para siempre que recibió dinero real

1. **El problema.** Si suspendes a un vendedor y no vas a reactivarlo, sus compras con un pago avisado se quedan
   **protegidas para siempre**: solo él puede confirmarlas o resolverlas. Si el comprador sí le pagó, hay dinero real
   en la cuenta de alguien que ya no está.
2. **Cómo funciona hoy.** Por tus decisiones del 29-11: no se libera nada solo, no se reactiva a nadie solo y nadie
   gana acceso a su cartera. El escalamiento le dice al personal **cuántas** compras quedaron, nunca de quién.
3. **Qué propongo.** Darle a la **Dueña** (no al Administrador) unas pocas salidas excepcionales para **una compra
   concreta**, viendo solo lo de esa compra y dejando constancia.
4. **Ejemplo.** Camila suspende a Julián por un problema grave. Marta le había transferido $120.000 a Julián por una
   boleta, y la compra sigue «Por confirmar». Marta le escribe a la organización.
5. **Alternativas.**

   | Salida | Qué pasa con Marta | Qué ve Camila | Ventaja | Riesgo |
   |---|---|---|---|---|
   | **A. Mantener protegida** (lo de hoy) | Sigue esperando; su boleta no se vende a otro | Solo cuántas | Lo más seguro | Marta no recibe su boleta ni su dinero |
   | **B. Resolver sin venta con devolución** (el procedimiento de la decisión 4) | Recupera su dinero, por fuera de Rifas; la boleta vuelve al catálogo | La referencia, la rifa y cuántas boletas | Ningún permiso nuevo | Marta pierde la boleta que quería; alguien tiene que devolverle el dinero |
   | **C. Venta excepcional registrada por la Dueña** | Recibe su boleta, pagada | Solo esa compra: referencia, total y el nombre de pila de Marta | Marta queda bien atendida; el dinero queda anotado como recibido **por Julián** y entra en su cierre de cuentas: Julián debe entregarlo | Camila registra un pago que no vio entrar: hace falta el comprobante de Marta o la confirmación por escrito de Julián |
   | **D. Pasar la compra a otro vendedor** | Otra vendedora la confirma | Nada nuevo; la vendedora nueva sí ve a esa clienta | Cada compra queda con alguien activo | Cambia una regla de fondo (BR-G07) y abre datos a otra vendedora; es un módulo |
   | **E. Reactivar a Julián un momento** | Julián la confirma | Nada | No hay código nuevo | **Lo prohibiste** el 29-11 |

6. **Recomiendo:** **A** mientras no se decida nada; **B** cuando se acuerde devolver el dinero; **C** cuando el pago
   esté probado y Marta quiera su boleta. No D ni E. En B y C, siempre con un motivo, quién lo verificó y una
   constancia en el historial; Camila nunca ve la cartera de Julián, solo la compra que resuelve.
7. **Tus preguntas:**
   - ¿Qué salidas permites para un vendedor suspendido para siempre: B, C, las dos u otra?
   - Si permites C, ¿qué basta como prueba del pago: el comprobante de la compradora, la confirmación por escrito del
     vendedor suspendido, o las dos?
   - ¿Solo la Dueña, o también el Administrador?
8. **Técnico.** Depende de la decisión 4: B reutiliza «Resolver sin venta». C necesita una función más para la
   Dueña, que asigne las boletas y registre el abono a nombre del vendedor suspendido, con motivo y auditoría, y que
   enseñe solo esa compra. Una migración; sin módulo administrativo nuevo.

---

## 6. V2-P-19 — Avisos en el teléfono del comprador

1. **El problema.** El comprador solo se entera de los cambios si abre Rifas. Ya aprobaste que pueda recibir avisos
   en el teléfono; falta autorizar **cómo** se construye.
2. **Cómo funciona hoy.** El motor de avisos al teléfono existe para el personal y los vendedores. Guarda cada
   teléfono en `push_subscriptions`, ligado a un **perfil**, y la cola de envíos (`push_outbox`) apunta a un aviso
   **interno**. Un comprador **no tiene perfil** y sus avisos viven en otra bandeja, así que hoy no cabe.
3. **Qué propongo, solo añadiendo** (nada de lo existente se reescribe):
   - En `push_subscriptions`: una columna para la cuenta de comprador. Cada teléfono pertenece a un perfil, a una
     cuenta de comprador o a los dos si son **la misma persona**.
   - En `push_outbox`: una columna para el aviso del comprador. Cada envío apunta a un aviso interno o a uno del
     comprador, nunca a los dos, y nunca dos envíos del mismo aviso.
   - Las suscripciones de vendedores y personal siguen funcionando igual, sin tocarlas.
4. **Los casos que pediste.**

   | Caso | Qué pasa |
   |---|---|
   | **Un teléfono con varias cuentas** | Cada teléfono es **una fila**: recibe los avisos de quien los activó por última vez en él. Activar con otra cuenta lo **cambia de dueño**, nunca lo duplica |
   | **Cierra sesión** | Antes de salir, el teléfono borra su suscripción. Desde ese momento no recibe nada de esa cuenta |
   | **Otra persona entra en el mismo teléfono** | Al entrar, Rifas mira si ese teléfono es de otra cuenta: si lo es, lo borra y le ofrece a la nueva persona activar los suyos. Así no le llega nada de la anterior, ni siquiera si no cerró sesión |
   | **Un comprador con varios teléfonos** | Una fila por teléfono; los avisos llegan a todos. Leerlo en uno lo marca leído en la campana de todos |
   | **La misma persona es vendedora y compradora** | Su teléfono puede recibir los dos tipos, porque es la misma persona: no hay entrega cruzada. Cada aviso abre su portal |
   | **La suscripción deja de servir** | Si el servicio del teléfono responde que ya no existe, se marca como revocada y no se reintenta; un fallo pasajero se reintenta unas veces. Si el navegador cambia la dirección, Rifas la actualiza al abrirse |
   | **Pantalla bloqueada** | Texto genérico: «Rifas · Hay novedades en tu compra». Sin nombres, importes ni boletas |
   | **Permiso rechazado** | No se vuelve a preguntar. «Mi cuenta» explica cómo activarlo desde el navegador |
   | **iPhone** | Solo con Rifas instalada en la pantalla de inicio (iOS 16.4 o posterior); si no, se explica cómo instalarla |
   | **Avisos repetidos** | Uno por hecho: el envío sale solo cuando la campana guarda un aviso nuevo. El abono que salda la boleta dice «pagada», no también «abono» |

5. **Ejemplo.** Marta activa los avisos en su teléfono después de «Enviar comprobante por WhatsApp». Julián confirma la
   venta: el teléfono de Marta muestra «Rifas · Hay novedades en tu compra»; al tocarlo, Rifas abre la compra, ya con
   su sesión. Su hermana usa el mismo teléfono y entra con su propia cuenta: Rifas desactiva los avisos de Marta en
   ese teléfono y le pregunta a la hermana si quiere los suyos.
6. **Alternativas.**
   - **A. Ampliar el motor existente** (lo propuesto). Ventaja: una sola infraestructura, ya probada. Riesgo: toca dos
     tablas en uso, con cuidado y pruebas.
   - **B. Un motor aparte para compradores.** Lo descartaste: sería una infraestructura paralela.
   - **C. No hacerlo.** Ventaja: nada que mantener. Riesgo: el comprador depende de abrir Rifas.
7. **Recomiendo A.**
8. **Tu pregunta:** ¿autorizas construir V2-P-19 con esta propuesta técnica, incluida la limpieza al cerrar sesión y
   al entrar otra persona?
9. **Técnico.** Una migración aditiva sobre `push_subscriptions` y `push_outbox`, y cuatro funciones del motor; la
   petición del permiso en contexto; el texto genérico; el service worker. Depende de I-234 (**hecho**: sin ella, el
   teléfono heredaría los avisos que se perdían). Reverso: borrar las filas de comprador y volver las columnas a como
   estaban; las de vendedores no se tocan. Pruebas: de base, de navegador y **en teléfonos de verdad**: Android, iPhone
   con la aplicación instalada, pantalla bloqueada y cambio de cuenta.

---

# Parte 3 — Lo que queda por decidir después del cierre de P03 (2026-12-01, por la noche)

Las seis preguntas de la Parte 2 **están resueltas** ([`DECISIONS.md`](DECISIONS.md) §0.l). Quedan:

| # | Pregunta | Dónde | Recomiendo |
|---|---|---|---|
| 1 | ¿Autorizas aplicar **de una vez** las `0097`, `0098`, `0099` y `0100` a tu base habitual, con respaldo nuevo, ensayo sobre una copia y restauración comprobada, como en la `0096`? | `HANDOFF.md` §1 y el informe del cierre | Sí |
| 2 | V2-P-15: ¿apruebas el contrato de [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md), con sus cinco preguntas (§9)? | Esa especificación | Sí, con las respuestas recomendadas |
| 3 | El tope de ciclos: ¿escala desde el **tercer** ciclo (el segundo reenvío) o lo prefieres en otro número? | `purchase_review_cycle_policy` (D-285) | El tercero |

## Respuestas del dueño (2026-12-02, «P03: Última revisión local y simplificación de V2-P-15»)

| # | Respuesta | Estado |
|---|---|---|
| 1 | Autorizó aplicar las cuatro a la base habitual con el procedimiento seguro | **Hecho** el 2026-12-02: respaldo nuevo, restauración comprobada, ensayo sobre una copia y aplicación, sin cambio de datos ([`HANDOFF.md`](HANDOFF.md) §1) |
| 2 | No aprobó el contrato del 2026-12-01: pidió **simplificarlo drásticamente** —sin disputas, devoluciones, comprobantes, verificación bancaria ni expediente— | **Reescrito**: [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md), sin implementar. Sus cinco preguntas: dos retiradas, una resuelta y dos que siguen (§9 de la especificación) |
| 3 | Aprobó escalar desde el **tercer** ciclo legítimo, tal como está | **Hecho** (`0097`, BR-Y111): los plazos de los ciclos anteriores se conservan; reabrir WhatsApp o reintentar no crea ciclos |

# Parte 4 — Lo que queda por decidir (2026-12-02)

| # | Pregunta | Dónde | Recomiendo |
|---|---|---|---|
| 1 | ~~V2-P-15 simplificada: ¿apruebas el contrato —capacidad solo del Dueño, «Mantener pendiente», «Cerrar sin venta», «Confirmar compra» y una migración pequeña (`0101`)—?~~ **Sustituida el mismo día por la propuesta de traspaso (Parte 5)**: de este contrato queda solo la pieza de los casos 6, 7 y 8 | [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md) §8 | — |
| 2 | El comprador pagó a una cuenta **de la organización**, no del vendedor | §10, n.º 2 | Fuera de V2-P-15: esa compra sigue pendiente hasta tener una regla propia |
| 3 | Una boleta protegida juega un sorteo antes de resolverse | §10, n.º 3 | No cambiar la regla de premios; la lista del Dueño avisa cuando el sorteo esté cerca |
| 4 | Empezar P04 | [`MASTER_PLAN.md`](MASTER_PLAN.md) | Después de tu última revisión local |

# Parte 5 — V2-P-15 replanteada: traspaso de boletas (2026-12-02, por la tarde)

Propuesta **pendiente de aprobación, sin implementar**. El detalle, los ejemplos financieros y los catorce casos están
en [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md); aquí, solo las preguntas.

> **Respondida el mismo día** («V2-P-15: Decisiones finales de reasignación de cartera», [`DECISIONS.md`](DECISIONS.md)
> §0.n): quedan resueltas la 1, la 4, la 5, la 6, la 7, la 8, la 9 y la 10, y la 2 en lo principal. Siguen la 2 (con qué
> tarifa), la 3 y las dos de la 11: **Parte 6**.

| # | Pregunta | Dónde | Recomiendo |
|---|---|---|---|
| 1 | ¿El traspaso pasa a ser la solución principal de V2-P-15? | §0, §8 | Sí |
| 2 | La ganancia de una boleta cobrada entre dos vendedores | §5, K2 | Para quien la tiene cuando queda pagada (el motor de hoy) |
| 3 | Cuándo entra en la cuenta del vendedor anterior lo que recibió | §5, K1.b | Al traspasar |
| 4 | La rebaja que dio el vendedor anterior | §5, K3 | Viaja con la boleta y se muestra antes de confirmar |
| 5 | Las heredadas cuentan para el tramo del nuevo | §5, K4 | Sí, dicho antes de confirmar |
| 6 | Clientes sin cuenta de comprador: ¿pasan su nombre y su teléfono? | §3.3, §12 | Solo esos dos datos, con la cifra dicha antes de confirmar |
| 7 | Quién puede traspasar | §7 | Solo el Dueño |
| 8 | El Dueño o el Administrador atienden directamente | §7 | Con una cuenta de vendedor de la organización, ganancia fija de $1 |
| 9 | Boletas pagadas de quien salió: el contacto que muestra el portal | §6, caso 2 | Se quedan con él y el portal no ofrece su WhatsApp |
| 10 | Compras con pago avisado al anterior (casos 6, 7 y 8) | §8 | La pieza residual de la propuesta anterior, después del traspaso |
| 11 | Pago a una cuenta de la organización; boleta protegida en un sorteo | §12, n.º 11 | Como en la Parte 4 |

# Parte 6 — V2-P-15: las cuatro que siguen (2026-12-02, por la tarde)

Cada una, con sus alternativas, consecuencias y ejemplos, en [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md) §9.

> **Respondida el 2026-12-02, por la noche** («RIFAS — V2-P-15: Implementación definitiva de reasignación de cartera»,
> [`DECISIONS.md`](DECISIONS.md) §0.o): 1 **A** (la de cada uno); 2 **A** (cuando la boleta queda pagada); 3 **sin
> excepción**: no se confirma sin abono para trasladar después, ni hay ganancia artificial de $1, y esa compra sigue
> protegida (I-240); 4 **A**, con la fecha del próximo sorteo en el paso 1. **Implementada solo en QA** (D-292). Queda
> por decidir cuándo aplicar la `0101` a la base habitual.

| # | Pregunta | Recomiendo |
|---|---|---|
| 1 | ¿Con qué tarifa se calcula la parte de cada vendedor en una boleta heredada? (§9.1) | La de cada uno |
| 2 | ¿Cuándo entra en las cuentas lo que cobró el vendedor anterior? (§9.2) | Cuando la boleta quede pagada, como cualquier otra |
| 3 | El comprador pagó a una cuenta de la organización (§9.3) | Confirmar la compra sin abono y traspasarla a la cuenta de vendedor de la organización, que registra el abono |
| 4 | Una boleta protegida juega un sorteo antes de resolverse (§9.4) | No cambiar la regla de premios; avisar al Dueño del próximo sorteo |
