# V2 — Decisiones pendientes del dueño, explicadas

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
