# V2 — Pendiente de sincronizar con Notion

Notion es la fuente oficial de la documentación funcional y de diseño. En P00 las páginas de la raíz «Rifas» se
pudieron **leer** —abren por enlace, sin sesión— pero **no editar**: el navegador de la sesión no tenía una cuenta de
Notion iniciada. Este archivo guarda lo que falta llevar allí. Cuando se sincronice, se anota la fecha en §3 y este
texto deja de ser la referencia.

## 1. Dónde va

| Destino | Qué |
|---|---|
| «Rifas — Unified Purchase & Sales Experience V2» (<https://app.notion.com/p/4276251dfeb7814c8295e2e77e56455f>) | Una sección nueva al final, **«16. Auditoría P00 contra el código — 29/11/2026»**, con el texto de §2. No se borra ni se reescribe nada de lo anterior (reglas de gestión documental de la raíz) |
| §14 de esa misma página, «Decisiones pendientes y trazabilidad» | Una línea que remita a la sección 16: el «mapeo de estados» y el «inicio formal de compra» ya tienen propuesta; lo demás sigue pendiente |
| La misma página, a continuación de la sección 18 | **«19. P02.1 implementada — 29/11/2026»**, con el texto de §2.g |
| La misma página, a continuación de la sección 16 | **«17. P01 implementada — 29/11/2026»**, con el texto de §2.b |
| «Rifas — Sistema de diseño y referencias visuales por portal» (<https://app.notion.com/p/4276251dfeb7813aa7f8e1166c068816>), a continuación de «UX Evolution — propuesta de inicio U00 y roadmap (03/12/2026)» | **Rifas UX Evolution**: un apartado nuevo, **«U00 — Auditoría UX terminada (03/12/2026)»**, con el texto de §2.t. No se borra nada de lo anterior |
| La misma página del sistema de diseño, a continuación de «U00 — Auditoría UX terminada» | **«U01.1 — Brief de diseño de la venta manual (04/12/2026)»**, con el texto de §2.u |
| La misma página del sistema de diseño, a continuación de «U01.1 — Brief de diseño de la venta manual» | **«B04.1 — Brand Theme Engine (06/12/2026)»**, con el texto de §2.v |
| La misma página del sistema de diseño, a continuación de «B04.1 — Brand Theme Engine» | **«B04.2 — Brand Effects Engine (06/12/2026)»**, con el texto de §2.w |

## 2. Texto para la sección 16

> **Estado.** P00 (auditoría y plan) terminada el 29/11/2026 y a la espera de revisión del dueño. Sin cambios de
> producto, sin migraciones y sin despliegue. Rama local `feature/portal-comprador`, base `4c04e80`, migración `0090`.
> Evidencia: `npm run verify` correcto (125 archivos, 2.455 pruebas unitarias, compilación). Las pruebas de base y de
> navegador **no se ejecutaron**: la base local tiene datos de revisión y no se reinicia sin decisión del dueño.
>
> **Verificado en el código — ya existe.** Reserva todo o nada al enviar la solicitud (15 minutos por omisión; vence
> sola, sin tarea programada). Atención del vendedor por boleta, atómica e idempotente, con valor recibido de $0 al
> precio: **la venta sin abono está permitida**. Vínculo comprador–cliente con aceptación del comprador. Compartir la
> boleta promocional, opcional.
>
> **Verificado en el código — no existe y V2 lo necesita.** Declaración de pago del comprador. Cancelación por el
> comprador. Marca «Requiere atención». Cuentas del vendedor para un abono posterior. Avisos al comprador (la tabla de
> avisos exige un perfil interno). Reparto por igual de un monto global (el reparto actual es secuencial). Tope de
> reservas por comprador.
>
> **Propuesto, no aprobado.** El estado visible de la compra se deriva con una función nueva, sin tocar los cuatro
> estados actuales de la solicitud (nueva, atendida en parte, reserva vencida, atendida):
>
> | Condición | Comprador | Vendedor |
> |---|---|---|
> | Todo atendido, con alguna asignada | Compra confirmada | Sale de la lista |
> | Todo atendido, ninguna asignada | Cancelada | Sale de la lista |
> | Pendientes y marca de atención | Requiere atención | Revisar pago |
> | Pendientes y pago declarado | Por confirmar | Pago reportado |
> | Pendientes y reserva vigente | Pendiente de pago | Esperando al cliente |
> | Pendientes, reserva vencida y sin pago declarado | Vencida | Por decidir |
>
> **Pendiente de decisión del dueño antes de P01.** (1) Qué pasa con la reserva cuando hay un pago declarado. (2) Si
> una compra vencida sin pago se cierra para el vendedor o sigue pudiendo asignarla. (3) Si el comprador puede
> cancelar. (4) El glosario: «compra», «Ventas pendientes» y los seis estados chocan con la guía de textos vigente.
> (5) Cómo ejecutar las pruebas sin reiniciar la base de revisión. Las demás (atención, navegación del vendedor, «Mis
> ventas», push del comprador, prototipos fuera de Git, cuentas con el catálogo cerrado, tope de reservas) no bloquean
> P01.
>
> **Fases.** El encargo las numera P00–P04; esta página, 00–06. Correspondencia: P00 = 00 y 01; P01 = 02 (parte) y
> 03; P02 = 04; P03 = 02 (ayudas) y 05; P04 = 06.
>
> **Dónde está el detalle.** Carpeta `docs/purchase-sales-v2/` del repositorio (decisión D-270): plan maestro,
> auditoría, arquitectura, decisiones y riesgos, estado de fases, matriz de pruebas, validación visual y relevo.

## 2.b Texto para la sección 17 — P01, 29/11/2026

> **Estado.** P01 (experiencia unificada del comprador) implementada el 29/11/2026 y a la espera de revisión del
> dueño. Solo en local: migración `0091`, sin despliegue y con el portal del comprador apagado en producción.
>
> **Decisiones del dueño que aplica** (29/11/2026). Con el pago declarado, la compra pasa a «Por confirmar» y sus
> boletas se protegen 24 horas —configurable por rifa—, un plazo distinto de la reserva de 15 minutos; vencido, pasa
> a «Requiere atención», se le recuerda al vendedor y **nada se libera solo**. Sin pago, la compra vence sola, libera
> sus boletas y se puede reintentar. El comprador cancela solo en «Pendiente de pago». Glosario: compra, Compras en
> proceso, Boletas confirmadas, Ventas pendientes y seis etapas, sin renombrar tablas ni rutas. Pruebas en una base
> local de QA aislada.
>
> **Qué ve ahora el comprador.** Tres secciones: Comprar · Mis boletas · Mi cuenta. «Mis boletas» reúne el resumen
> (boletas confirmadas y saldo pendiente), las compras en proceso con su etapa, las cerradas hace poco y las boletas
> confirmadas por vendedor y compra. «Continuar al pago» reserva y lleva a «Realiza tu pago»: total, cuentas del
> vendedor con su botón de copiar y «Enviar comprobante por WhatsApp», que además registra que el comprador **indicó**
> haber pagado. Nunca dice «pagado» ni «enviado»: el dinero lo registra el vendedor. Una boleta con saldo ofrece
> «Realizar un abono».
>
> **Etapas implementadas.**
>
> | Condición | Etapa |
> |---|---|
> | Todo atendido, con alguna asignada | Compra confirmada |
> | Todo atendido, ninguna asignada | Cancelada |
> | Pago declarado y plazo de revisión vencido | Requiere atención |
> | Pago declarado | Por confirmar |
> | Reserva vigente | Pendiente de pago |
> | Reserva vencida sin pago declarado | Vencida |
>
> «Requiere atención» sale del **plazo vencido**, no de una marca del vendedor: «No encuentro el pago» sigue sin
> decidir.
>
> **Límites contra el abuso**, por comprador y vendedor: 10 compras en proceso, 3 con el pago declarado sin resolver,
> 20 vencidas sin pago en 24 horas y 5 abonos declarados sin resolver.
>
> **Lo que no cambió.** El vendedor sigue en «Carritos», con sus cuatro estados y la venta sin abono; su experiencia
> es P02.
>
> **Pendiente de decisión del dueño.** «No encuentro el pago» (qué hace y qué ve el comprador). Qué pasa con una
> compra en «Requiere atención» que el vendedor no resuelve, y con las compras en proceso de un vendedor que se
> desactiva. Dónde va «Ventas pendientes» en el teléfono del vendedor y si existe «Mis ventas». Si el comprador recibe
> avisos en el teléfono. Si las cuentas para abonar se enseñan con el catálogo cerrado. Si los límites son
> configurables por rifa. Versionar los prototipos.
>
> **Dónde está el detalle.** `docs/purchase-sales-v2/` (estado de fases, arquitectura §9, validación visual) y, en la
> documentación general, las reglas BR-Y46 a BR-Y58 y la decisión D-272.

## 2.c Texto para añadir a la sección 17 — después del cierre de P01, 29/11/2026

> **Revisión local de P01.** P01 sigue pendiente de la revisión del dueño; no está verificada y P02 no está
> autorizada.
>
> **Base local habitual.** Con autorización del dueño se aplicó la migración `0091` a su base local de revisión.
> Antes se tomó un respaldo completo —la copia del volumen de la base, con Auth, más un volcado lógico— y se probó
> su recuperación en un entorno aislado: 0 diferencias. Después de migrar no cambió ningún dato: mismos pagos
> ($860.000 vigentes), mismas 125 boletas, mismos clientes, compradores y usuarios. No se ejecutó ninguna suite ni
> siembra sobre esa base.
>
> **Decisión del dueño — desactivación segura de vendedores (V2-P-14).** Desactivar a un vendedor no puede liberar
> boletas de un pago declarado. Aprobado: impide compras nuevas; las compras sin pago se cancelan y liberan; las de
> pago declarado o en «Requiere atención» conservan sus boletas; con compras financieras sin resolver no se puede
> desactivar de la forma normal; el administrador ve solo la cantidad; existe una suspensión inmediata por
> seguridad que quita el acceso sin liberar; y nada abre datos privados del vendedor al personal.
> **Sin implementar:** la propuesta técnica espera la revisión del dueño.
>
> **Decisiones que siguen pendientes:** «No encuentro el pago» (V2-P-04), «Ventas pendientes» en el teléfono
> (V2-P-06), «Mis ventas» (V2-P-07), avisos del comprador (V2-P-09), los prototipos en Git (V2-P-10), cuentas para
> abonar con el catálogo cerrado (V2-P-11), topes contra el abuso (V2-P-12), escalar «Requiere atención»
> (V2-P-13) y seis preguntas de la desactivación segura (V2-P-14).
>
> **Evidencias de P01:** 84 capturas en siete anchos; pruebas de base 72 archivos y 1.772; unitarias 2.477;
> navegador 1.129 de 1.134, con los cinco fallos ajenos a P01 y clasificados; reverso de la migración ensayado.

La fuente de cada decisión, explicada: `PENDING_DECISIONS.md` y `SAFE_DEACTIVATION.md`, en esta carpeta.

## 2.d Texto para añadir a la sección 17 — cierre de P01, 29/11/2026

> **P01 verificada.** El dueño probó la experiencia del comprador en su entorno local y la aprobó, con una mejora.
>
> **Mejora de seguimiento.** Al tocar «Enviar comprobante por WhatsApp» se registra el aviso, se abre WhatsApp y la
> pantalla queda en el detalle de la compra, en «Por confirmar». Solo si el aviso quedó registrado. La pantalla dice
> «Ya indicaste que realizaste un pago.» y el bloque «¿Qué sucede ahora?»; la primera etapa se llama «Pago
> reportado». Acciones: Volver a Mis boletas, Escribirle al vendedor y Ver instrucciones de pago. No se anuncia que
> las boletas se liberen al terminar el plazo de revisión.
>
> **Desactivación segura de vendedores (hecha, migración 0092, solo en QA).** Con compras con pago avisado o abonos
> avisados sin registrar, no se puede desactivar de la forma normal: el administrador lee cuántas son, nunca de quién.
> Las compras sin pago se cancelan y liberan sus boletas. El Dueño puede suspender de inmediato, con motivo, sin
> liberar lo protegido. No hay reactivación automática ni temporal. El cierre de cuentas pendiente es un aviso aparte.
>
> **Decisiones resueltas.** «No encuentro el pago» aprobado (P02). «Ventas pendientes» entra en la barra inferior del
> teléfono en lugar de Pagos, con contador (P02). No se crea «Mis ventas» (P02). Avisos del comprador con bandeja
> interna y push opcional (P03). Los prototipos siguen fuera de Git. Cuentas para abonar aunque el catálogo esté
> cerrado (P02). Los límites contra el abuso se conservan y se centralizan; se revisan antes de producción (P04).
> Segundo recordatorio y escalamiento por recuentos (P02 y P03).
>
> **Pendiente.** El procedimiento excepcional para las compras de un vendedor que debe seguir suspendido (V2-P-15).
> Pruebas físicas de WhatsApp, teclado y lector de pantalla. La 0092 no está aplicada a la base local habitual.
>
> **Referencias visuales:** `designs/index-mobile.html` y `designs/index-tablet-pc.html`, en el disco del dueño.

## 2.e Texto para la sección 18 — P02, 29/11/2026

> **P02 — Experiencia unificada del vendedor. Terminada en local, pendiente de revisión.**
>
> **Ventas pendientes.** Sustituye a «Carritos». Primero lo que le toca al vendedor —compras con el pago avisado y
> abonos avisados—; después las que esperan al comprador. Lo confirmado, vencido y cancelado sale solo. En el teléfono
> ocupa en la barra inferior el lugar de «Pagos», que sigue en el menú general, con un contador de lo que requiere
> acción.
>
> **Editor de pago.** Cada boleta llega lista para asignar. «Marcar todas como pagadas»; «Monto total recibido» y
> «Distribuir», que reparte por igual sin pasar del precio de ninguna; monto por boleta; estado derivado (Sin pagar,
> Abonada, Pagada). Un resumen antes de guardar y una sola confirmación, que guarda todo o nada. La venta sin abono
> sigue permitida.
>
> **Cliente.** Se resuelve solo: «Ya forma parte de tus clientes» o «Se agregará a tus clientes al confirmar la venta».
>
> **«No encuentro el pago».** La compra pasa a Requiere atención, conserva sus boletas y no registra ningún pago. El
> comprador lee que revise y reenvíe el comprobante; al reenviarlo vuelve a Por confirmar.
>
> **Decisiones visuales.** El vendedor lee las mismas etapas que el comprador (una sola capa de estados). No se creó
> «Mis ventas». El menú «···» del prototipo es un botón «Opciones de la compra». El prototipo impedía confirmar con
> $0; la aplicación lo permite.
>
> **Además.** Las cuentas para abonar una boleta ya adquirida se enseñan aunque el catálogo esté cerrado. Los límites
> contra el abuso viven en una sola política.
>
> **Pendiente.** Avisos del comprador, segundo recordatorio y escalamiento (P03). Protección de reintento del
> registro de abonos. V2-P-15. Pruebas en dispositivo físico.
>
> **Evidencias:** 28 capturas del vendedor en siete anchos.

## 2.f Texto para añadir a la sección 18 — revisión manual de P02, 29/11/2026

> **Base local habitual.** Con autorización del dueño se aplicaron las migraciones `0092` y `0093` a su base local de
> revisión, con un respaldo nuevo probado en un entorno aislado. Ningún dato existente cambió. P02 sigue en revisión.
>
> **V2-P-15, por ahora.** Se mantiene la protección de las compras con un pago por verificar cuando el vendedor está
> suspendido. Sin liberación automática de boletas, sin reactivación automática o temporal, sin acceso financiero
> adicional para el dueño, el administrador o el vendedor a cargo, y sin que confirme pagos quien no está autorizado.
> En P03: escalamiento y recordatorios con información agregada.
>
> **Pendiente antes de producción.** El procedimiento excepcional para las compras de un vendedor cuya suspensión deba
> mantenerse para siempre.

## 2.g Texto para la sección 19 — P02.1, 29/11/2026

> **P02.1 — Seller Experience Refinement. Terminada en local, pendiente de la revisión visual y funcional del dueño.**
> Sin migraciones. Referencia visual: el paquete `Rifas_Seller_Experience_V2_1` (sección 16.9).
>
> **Confirmar venta.** Una pantalla de tarea: volver, «Confirmar venta» con su etapa, el cliente una sola vez —«Cliente
> existente» o «Se agregará a tus clientes», con la rifa y el contacto bajo demanda—, «Boletas de la compra» con
> «Marcar todas como pagadas» y «Repartir un pago» encima, y un resumen lateral fijo con lo recibido como cifra
> principal y «Revisar y confirmar». En el teléfono, una barra inferior compacta con el total y la acción, que no tapa
> campos ni errores.
>
> **La boleta (Ticket Card).** Icono, Diario y Semanal con el nombre de cada rifa, **precio de venta siempre visible**
> —el de la rifa tachado si hubo rebaja—, estado proyectado, línea perforada, «Recibido hoy» con «Pago total», barra
> solo con un pago parcial y «Pago completo» cuando no falta nada. Precio y «dejar pendiente / devolver» en sus opciones.
>
> **Reparto.** Los montos de cada boleta son la única fuente y el total se calcula. «Repartir un pago» es un panel
> temporal con vista previa: $340.000 entre tres de $120.000 da $113.334 + $113.333 + $113.333; después cada valor se
> edita libre ($100.000 + $0 + $110.000 = $210.000 y $150.000 de saldo). Negativos, decimales, letras y sobrepagos se
> dicen junto al campo y no se corrigen solos.
>
> **Revisión y éxito.** «Revisa la venta» lista cada boleta con su precio, lo recibido, su estado y lo que falta, y
> separa las pendientes y las devueltas. «¡Venta confirmada!» —o «Venta parcialmente confirmada»— sale de la respuesta
> del servidor, dice si el cliente ya lo era o se agregó, y su acción principal es «Compartir boletas con el cliente».
>
> **Compartir.** La imagen real de la rifa a la izquierda y el mensaje a la derecha; el enlace se añade solo y se ve en
> «Ver mensaje final»; la acción principal depende de lo que el dispositivo permite.
>
> **Registrar abono.** El mismo editor con su propia transacción. Desde una boleta, solo esa boleta y «Agregar otras
> boletas»; desde el cliente, todas sus boletas con saldo; desde «Mis pagos», primero el cliente. La confirmación dice
> el dinero registrado y el saldo que quedó, leído de la base.
>
> **Patrones reutilizables.** Task Layout, Ticket Card, Customer Context, Payment Allocation Editor, Transaction
> Summary, Review Dialog, Task Success, Share Composer y Contextual Help, documentados en el repositorio
> (`docs/purchase-sales-v2/ARCHITECTURE.md` §11).
>
> **Decidido el 30/11/2026 (V2-P-16).** Se conserva la regla BR-X09: la flecha de volver va junto al título en
> Confirmar venta, Registrar abono y Compartir boletas, y vuelve al contexto de origen; con algo escrito sin guardar,
> pregunta antes de salir. **Pendiente.** Reintento seguro del registro de abonos (I-229): propuesta técnica con una
> migración, a la espera de autorización (V2-P-17); V2-P-15 antes de producción; pruebas en dispositivo físico.


## 2.h Texto para la sección 17 — P02.1 Final Refinement V2.2, 30/11/2026

> **P02.1 Final Refinement — Checkout & Seller Experience V2.2. Terminada en local, pendiente de la revisión del
> dueño.** Sin migraciones. Referencia visual: el paquete `Rifas_Experience_V2_2`.
>
> **Checkout continuo.** Una compra desde un catálogo tiene siempre tres pasos —Selección, Tu cuenta y Pago— con el
> mismo dibujo, con sesión y sin ella. Sin sesión, «Tu selección» enseña la rifa, el vendedor, cada boleta con su
> precio de venta, «Quitar», «Elegir más boletas» y el total, y «Continuar» lleva a «Tu cuenta» **sin reservar
> nada**. En «Tu cuenta» se elige «Iniciar sesión» o «Crear una cuenta», y los dos formularios —los de siempre— se
> abren dentro del paso, con la selección al lado. Con la sesión lista aparece «¡Tu cuenta está lista!» (o «¡Cuenta
> activada!» después del correo) y «Continuar al pago», sin un diálogo que cerrar. Si hay que activar la cuenta,
> «Revisa tu correo» dice a qué correo se envió (enmascarado), deja reenviarlo o cambiarlo, y al volver a la pestaña
> comprueba una vez si ya se activó. Quien ya tenía sesión ve la misma pantalla con «Tu cuenta» satisfecho y
> «Comprando como …».
>
> **Reserva y conflictos.** Solo «Continuar al pago» reserva, en la base, y un doble toque no crea dos compras. Una
> boleta que ya no está disponible se dice junto a ella y hay que quitarla para seguir; si el precio cambió, no se
> reserva y se enseña el total nuevo. «Realiza tu pago» usa el mismo layout: cuentas del vendedor, reserva con su hora,
> «Enviar comprobante por WhatsApp» —que lleva a «Por confirmar»—, «Tengo una pregunta», «Continuar más tarde» y
> «Cancelar compra».
>
> **Vendedor.** El resumen lateral se ajusta al espacio real (unos 326 px en un PC de 1.360 y 390 en uno de 1.600;
> 300 en tablet horizontal; debajo en pantallas estrechas). Cada boleta tiene tres zonas: identidad con el precio de
> venta; en un abono, «Abonado hasta hoy» y «Saldo actual» juntos; y el campo —«Dinero recibido por esta boleta» o
> «¿Cuánto recibiste en este abono?»— con lo que quedaría debajo. Las opciones de la boleta se abren ancladas a sus
> tres puntos (hoja inferior en el teléfono): Asignar al cliente, Dejar pendiente, Devolver al catálogo y Editar
> precio, cada una con su consecuencia. El encabezado de «Confirmar venta» enseña la fecha de la compra y, a la
> derecha, su estado con el plazo que corresponde: la reserva temporal, el plazo de revisión —que no libera boletas—,
> «Requiere atención», o la fecha de confirmación, vencimiento o cancelación.
>
> **Pendiente.** I-229 (V2-P-17) y V2-P-15 antes de producción; pruebas en dispositivo físico; la revisión del dueño.

## 2.i Texto para una sección nueva — P03, 30/11/2026

> **P03 — Motores transversales (implementada en local, en revisión)**
>
> **Aprobación.** El dueño probó P02.1 con el refinamiento V2.2 y **aprobó su experiencia funcional y visual**. Sus
> pendientes técnicos siguen abiertos: el reintento seguro de abonos, el procedimiento para un vendedor que deba
> seguir suspendido, la devolución de una boleta con un pago avisado y las pruebas en dispositivo físico.
>
> **Sincronización.** Lo que confirma una persona se ve de inmediato en la pantalla de la otra, sin recargar. Cuando
> el vendedor confirma una venta, el comprador pasa solo a «Compra confirmada», con cada boleta Pagada o Abonada y
> su saldo. Funciona igual con una compra nueva, un pago avisado, un abono, «No encuentro el pago», una reserva
> vencida y una cancelación.
>
> - Por el canal viaja solo «esto cambió», sin nombres ni dinero; la pantalla vuelve a leer con sus permisos.
> - Cada persona escucha únicamente lo suyo, y lo decide la base de datos.
> - Si se cae la conexión, al volver se ve el estado vigente.
> - Con algo escrito sin guardar, la pantalla no se actualiza sola: avisa y la persona decide.
>
> **Avisos.** El comprador tiene su campana, sin depender de ningún permiso del navegador: compra confirmada,
> confirmación parcial, abono registrado, boleta pagada, pago por revisar, compra vencida o cancelada. Cada aviso
> lleva a su compra o a su boleta y no trae importes.
>
> **Recordatorios.** Una compra con el pago avisado que nadie resuelve recibe un segundo recordatorio a las 24 horas
> y, a las 48, un aviso a su vendedor a cargo —o al Dueño y los Administradores— que dice de qué vendedor y cuántas.
> Nada se libera y nadie gana permisos. **Los plazos son una propuesta pendiente de revisión.**
>
> **Ayuda.** «Ayuda» junto a lo que explica, una sugerencia que se puede descartar y una página de ayuda para el
> vendedor y otra para el comprador, con las 18 ayudas iniciales.
>
> **No incluido:** el aviso en el teléfono del comprador (propuesto como entrega propia).

**Y en la sección de Notificaciones, Sincronización y Help Engine de la especificación**, sustituir «por definir» por
un enlace a la arquitectura: `docs/purchase-sales-v2/ARCHITECTURE.md` §13.

## 2.j Texto para añadir — cierre de P02 y P02.1, y estado real de P03, 01/12/2026

> **Estado de las fases al 01/12/2026**
>
> | Fase | Estado |
> |---|---|
> | P00 · P01 | Verificadas |
> | **P02 — Experiencia unificada del vendedor** | **Verificada**: el dueño la aprobó formalmente tras sus pruebas manuales |
> | **P02.1 — Refinamiento del vendedor y Checkout V2.2** | **Verificada**: aprobada en lo funcional y en lo visual (V2.1 y V2.2) |
> | **P03 — Motores transversales** | **Implementada y en revisión del dueño.** Su arquitectura está aprobada |
> | P04 — QA integral | Sin autorizar |
>
> Verificar una fase no cierra sus problemas conocidos, sus riesgos financieros ni las pruebas en dispositivo físico.
>
> **Decisiones del 01/12/2026.**
>
> - **Plazos del seguimiento, aprobados:** con una revisión de 24 horas, el pago avisado a la hora 0 vence a la 24
>   (primer recordatorio), el segundo recordatorio sale a la 48 y el aviso al vendedor a cargo —o al Dueño y los
>   Administradores— a la 72. Se calcula con el plazo de cada compra.
> - **Avisos en el teléfono del comprador:** aprobados en su funcionamiento; la forma técnica espera autorización.
> - **Antes de producción, obligatorio:** que un abono no pueda registrarse dos veces; que una boleta con un pago
>   avisado no se pueda devolver al catálogo como una acción cualquiera; y qué hacer con las compras de un vendedor
>   que deba seguir suspendido. Las tres tienen propuesta y esperan la decisión del dueño.
>
> **P03 en la base de revisión del dueño.** Las dos migraciones de P03 se aplicaron a su base local, con un respaldo
> probado antes. Lo que los recordatorios iban a hacer con las compras antiguas se escribió **antes** de activarlos y
> ocurrió exactamente así: un aviso de compra vencida, un segundo recordatorio y un escalamiento. Nada se liberó y
> ningún saldo cambió.
>
> **Estabilización.** La sincronización corrige dos casos: un cambio confirmado justo antes de que la pantalla se
> conectara, y un refresco que se intentaba sin conexión. Se encontró un defecto nuevo —algunos avisos del comprador
> y del escalamiento se pierden— con su corrección propuesta.

## 2.k Texto para añadir — corrección de I-234, 01/12/2026, por la tarde

> **Avisos que se perdían (corregido).** Algunos avisos se descartaban en silencio: el comprador recibía solo el
> primer «Tu compra venció» de toda su vida; después de «No encuentro el pago» y un reenvío del comprobante, el
> vendedor no recibía el recordatorio del plazo nuevo; y si otra compra alcanzaba el plazo de escalamiento el mismo
> día, el aviso al personal no la contaba. Ahora cada aviso corresponde a un acontecimiento concreto, ninguna compra
> queda marcada como avisada sin su aviso guardado, y el aviso del día al personal se actualiza con el recuento.
> Aplicado en la base de revisión del dueño, con respaldo previo; no generó avisos antiguos ni cambió ninguna compra,
> boleta ni pago.
>
> **Decisiones pendientes antes de producción:** el registro de abonos sin duplicados, resolver sin venta una compra con
> un pago avisado, las compras de un vendedor suspendido para siempre y los avisos en el teléfono del comprador.
> Explicadas, con ejemplos y recomendación, en la documentación del proyecto.

## 2.l Texto para añadir — cierre de P03, 01/12/2026, por la noche

> **18.11 Cierre de P03 — decisiones del dueño, protecciones financieras y push (01/12/2026).** El dueño aprobó la
> revisión manual de P03 (Realtime, avisos de los dos portales y Help Engine) y la corrección de I-234; producción no
> autorizada. Resolvió las seis decisiones: S6JQ7CF y SZX2U9T quedan como están; la secuencia de recordatorios se repite
> en cada ciclo de revisión, con tope (desde el tercer ciclo escala sin esperar); V2-P-17, V2-P-18 y V2-P-19 aprobadas;
> V2-P-15 aprobada conceptualmente, solo el Dueño, en especificación y sin implementar (gate de producción). Claude
> implementó, **solo en QA**, cuatro migraciones —0097 ciclos, 0098 abono idempotente con «¿Es un nuevo abono?», 0099
> «Resolver sin venta» (casos A–H, garantía en la base) y 0100 push del comprador sin cruzar cuentas—, cada una con su
> reverso ensayado. `create_payment` deja de ser ejecutable desde la API. La base habitual sigue en la 0096: las cuatro
> esperan una sola autorización. Pruebas: `test:db` **73 archivos, 1.845 + 1 omitida** sobre `qa:reset`; unitarias **136 archivos, 2.617**; `verify` ✅ (lint 0 errores y las 2 advertencias de siempre; `next build`); E2E completa **1.165 ✅ / 7 ❌ / 6 sin correr** (1 h 18 min); los 7, explicados: 2 conocidos (I-227 solo en desarrollo, **33/33** sobre compilación de producción; I-148, pasa aislada), 2 pruebas que devolvían por el camino ahora cerrado (adaptadas), 1 limpieza que dejaba una operación de abono (corregida: cascada al vendedor) y su consecuencia, y la pausa (exige las migraciones en un commit); repetidos los archivos afectados sobre QA limpio, **29/29**; ensayo sobre una copia de la base habitual: las cuatro migraciones sin cambiar ningún dato ni escribir avisos, y los reversos devuelven el esquema de la `0096`. Pendiente: push en dispositivos físicos, el contrato de V2-P-15,
> la estabilización (P04, no autorizada). Fuente: reporte del cierre de P03, sin push, merge ni despliegue.

## 2.m Texto para añadir — última revisión local de P03 y V2-P-15 simplificada, 02/12/2026

> **18.12 Última revisión local de P03 y V2-P-15 simplificada (02/12/2026).** El dueño aprobó los resultados de los
> bloques A–D del cierre y el escalamiento desde el tercer ciclo legítimo de revisión. Con su autorización, las
> migraciones 0097, 0098, 0099 y 0100 se aplicaron a su base local habitual, después de un respaldo nuevo, una
> restauración comprobada y un ensayo sobre una copia de ese respaldo: ningún dato cambió (dinero, boletas, compras,
> Realtime y campanas, idénticos) y los trabajos programados no escribieron avisos. El diálogo «Resolver sin venta» se
> compactó: cada decisión pide solo sus campos y una confirmación, y la consecuencia queda junto a los botones en
> teléfono, tableta y computador. V2-P-15 se reescribió como un contrato mínimo, sin implementar: sin disputas,
> devoluciones, comprobantes ni expedientes; los escenarios A y B usan la suspensión que ya existe; la resolución
> excepcional, solo del Dueño y solo sobre una compra concreta, con tres salidas —Mantener pendiente, Cerrar sin venta
> y Confirmar compra— y el dinero siempre a nombre del vendedor que lo recibió. Quedan por decidir: el contrato, el
> dinero que llegue a una cuenta de la organización y una boleta protegida que juega un sorteo. Ningún aviso push real
> se ha enviado a un teléfono (faltan claves y un dispositivo compatible). P04 no autorizada; sin push, merge ni
> despliegue.

## 2.n Texto para añadir — V2-P-15 replanteada como traspaso de boletas, 02/12/2026

> **18.13 V2-P-15 replanteada: traspaso de boletas (02/12/2026).** En lugar de que el Dueño resuelva una por una las
> compras de un vendedor suspendido, se propone pasar a otro vendedor las boletas que todavía tienen algo por cobrar:
> las abonadas y las vendidas sin abono. Cada boleta pasa a un cliente de la cartera del nuevo vendedor —el que ya
> tenga con esa misma cuenta de comprador, o uno nuevo con solo nombre y teléfono—, y ningún pago se reescribe: cada
> abono sigue a nombre de quien lo recibió. Las boletas pagadas se quedan con quien las vendió. El comprador conserva
> su boleta y ve a su nuevo vendedor y sus cuentas, con un aviso antes de pagar. Para que cada vendedor entregue
> exactamente lo que recibió, el cierre de cuentas tiene que cambiar. Quedan por decidir quién gana la ganancia de una
> boleta cobrada entre dos y quién asume la rebaja que dio el anterior. El Dueño o el Administrador atenderían con una
> cuenta de vendedor de la organización, sin cambiar el portal administrativo. Las compras con un pago ya avisado al
> vendedor anterior no se traspasan. Propuesta sin implementar; P04 no autorizada.

## 2.o Texto para añadir — V2-P-15, contrato definitivo del traspaso, 02/12/2026

> **18.14 V2-P-15: contrato definitivo del traspaso (02/12/2026).** El dueño confirmó el traspaso de clientes y
> boletas de un vendedor que sale, y fijó sus reglas. Primero se resuelve con el procedimiento excepcional mínimo lo que
> tiene dinero sin verificar; después pasan a otro vendedor —o a una cuenta de vendedor de la organización, de una sola
> persona— las boletas abonadas y las vendidas sin abono. Las pagadas conservan su venta, su ganancia y su cierre, y
> solo cambia quién atiende al comprador. En una boleta heredada, la ganancia se reparte en proporción a lo que cobró
> cada vendedor: si Julián cobró $50.000 y Laura $70.000 de una ganancia de $20.000, Julián gana $8.333 y entrega
> $41.667, y Laura gana $11.667 y entrega $58.333. La rebaja sigue siendo de quien la dio, y las heredadas no suben de
> tramo a nadie. Las boletas que nunca cambiaron de vendedor no cambian de regla, y ningún cierre confirmado se
> modifica. Cabe en una sola migración sobre los motores de siempre, todavía sin autorizar. Quedan cuatro preguntas:
> con qué tarifa se calcula cada parte, cuándo entra en las cuentas lo cobrado por el anterior, el pago a una cuenta de
> la organización y la boleta protegida que juega un sorteo.

### 2.p Metodología de desarrollo y QA (D-291), para la página raíz «Rifas» o donde el dueño prefiera

> **2/12/2026 — Metodología permanente de desarrollo y QA (D-291).** Cada tarea se clasifica sola en **AUDIT**,
> **FAST**, **STANDARD** o **CRITICAL**, con su presupuesto de tiempo y sus pruebas, y sube de nivel si aparece más
> riesgo. Se prueba lo que el cambio puede romper (`qa:affected`); la regresión completa queda para el cierre de
> cada fase, antes de producción o cuando el cambio toca algo compartido. Las pruebas de navegador corren contra una
> compilación optimizada **local** (`qa:e2e`), sin tocar la base de revisión del dueño ni nada remoto. Las
> migraciones tienen pasos distintos para la base de pruebas, la de revisión y producción, sin rebajar las
> garantías de restauración e integridad. Cada entrega registra sus tiempos. Recomendación pendiente: mover el
> proyecto al disco rápido (I-235).

## 2.q Texto para añadir — V2-P-15 implementada solo en QA, 02/12/2026, por la noche

> **18.15 V2-P-15: el traspaso, construido (02/12/2026).** El dueño respondió las cuatro preguntas: cada vendedor gana
> con su propia tarifa por lo que cobró; eso se cuenta cuando la boleta queda pagada; no hay excepción para un pago
> hecho a una cuenta de la organización; y la regla de premios no cambia. Ya funciona en la base de pruebas. Desde la
> ficha de un vendedor que ya no tiene acceso, el Dueño ve cuántas boletas y clientes tiene; primero resuelve sus
> compras con el pago avisado —mantenerlas, cerrarlas sin venta o confirmarlas con lo que de verdad recibió el
> vendedor, a su nombre— y después elige quién las recibe, qué grupos pasan y si autoriza el nombre y el teléfono de
> los clientes sin cuenta. Antes de confirmar, revisa las consecuencias. Quien recibe ve sus clientes y boletas nuevos
> con el precio acordado, lo abonado como una suma y el saldo, nunca los abonos de otro. El comprador conserva su
> compra y ve a su nuevo vendedor y sus cuentas, con un aviso. Todavía no está en la base de revisión ni en producción.

## 2.r Texto para añadir — P04, correcciones finales en la base de pruebas, 03/12/2026

> **18.16 P04: correcciones finales, en la base de pruebas (03/12/2026).** Lo pendiente del traspaso quedó corregido
> en la base de pruebas, sin funciones ni reglas nuevas. Un vendedor al que se le quitó el acceso ya no puede vender,
> cambiar clientes, precios ni abonos aunque siga con la pantalla abierta: la aplicación lo saca y la base lo rechaza.
> Quien recibe boletas de otro vendedor ve como suyo solo lo que cobró él, y lo que cobró el anterior aparece aparte,
> en su panel, sus pagos, sus reportes, su equipo, sus ganancias y su cierre; ninguna cifra de dinero cambia. Una
> boleta pagada que ya tiene quién la atienda no vuelve a pasar si el Dueño repite el traspaso desde otra pestaña, y
> el comprador no recibe un segundo aviso. El comprador cuyo vendedor no tiene cuentas ya no lee «Transfiere a una de
> las cuentas de…». Una prueba automática nueva recorre el traspaso completo con cuatro personas a la vez. Todavía no
> está en la base de revisión ni en producción, y el aviso en el teléfono no se ha probado en un teléfono real.

## 2.s Texto para añadir — P04, conciliación de pendientes, 03/12/2026

> **18.16.1 Conciliación de pendientes (03/12/2026).** Cuatro asuntos que el informe de P04 dio como abiertos ya
> estaban resueltos: el abono que no se registra dos veces aunque se toque dos veces o se pierda la respuesta, la
> boleta con el pago avisado que no vuelve al catálogo sin una resolución, los avisos en el teléfono del comprador y
> la salida de un vendedor sin acceso. Los tres primeros están también en la base de revisión; el cuarto, solo en la
> base de pruebas. A todos les falta la revisión del dueño, y a los avisos del comprador, probarlos en un teléfono
> real. Además se revisaron todas las formas en que un vendedor sin acceso podría intentar escribir algo: ninguna
> funciona. No se cambió nada del sistema.

## 2.t Texto para Rifas UX Evolution — U00, auditoría de experiencia de usuario, 03/12/2026

Destino: la página «Rifas — Sistema de diseño y referencias visuales por portal», después de «UX Evolution — propuesta
de inicio U00 y roadmap (03/12/2026)». El documento completo es `docs/ux-evolution/U00_AUDIT.md`.

> **U00 — Auditoría UX terminada (03/12/2026).** Solo lectura: no cambió código, reglas, datos ni la base de revisión.
> Se revisaron en el código las 76 rutas de los cinco portales y, en la base de pruebas con datos de demostración,
> se hizo con el dedo una venta completa de un vendedor en el teléfono; hay 32 capturas de referencia (16 pantallas a
> 390 y 1440 px).
>
> **Lo que funciona.** Las pantallas que rehízo Purchase & Sales V2 (registrar abono, confirmar una venta del
> catálogo, la compra del comprador) resuelven una tarea por pantalla, con revisión y un éxito verdadero.
>
> **Lo que más pesa.** En producción el portal del comprador está apagado, así que toda venta se registra a mano, y la
> venta manual es lo que menos cambió. Para vender dos boletas a una clienta nueva, registrar su primer abono y
> compartírselas, el vendedor abre 4 pantallas y 3 ventanas, da unos 23 toques y escribe 6 datos; compartir está casi
> al final de la ficha del cliente. Hay además información repetida en el detalle de la boleta, la ficha del cliente,
> el panel del vendedor y el detalle de la rifa; dos sistemas de ayuda; y «Anular» como acción destacada para el Dueño
> y el Administrador.
>
> **Recomendación.** Evolucionar primero (1) la venta manual completa, (2) encontrar y atender una boleta o un cliente,
> y (3) el panel del vendedor como punto de partida. El primer recorrido a diseñar es la venta manual, reutilizando las
> piezas de V2. Antes, el dueño decide si el primer abono se guarda en la misma operación que la venta (una función
> nueva en la base) o en dos pasos con un resultado honesto. Hay seis decisiones más en el documento (U-D2 a U-D7). La
> frecuencia de uso es estimada: medirla en producción, solo leyendo, requiere autorización.

## 2.u Texto para Rifas UX Evolution — U01.1, brief de diseño de la venta manual, 04/12/2026

Destino: la página «Rifas — Sistema de diseño y referencias visuales por portal», después de «U00 — Auditoría UX
terminada». El documento completo es `docs/ux-evolution/U01.1_DESIGN_BRIEF.md`.

> **U01.1 — Brief de diseño de la venta manual (04/12/2026).** Solo lectura: prepara los prototipos HTML; no diseña,
> no implementa y no cambió código, reglas ni datos.
>
> **Decisiones del dueño (04/12/2026).** U-D1: la venta y el primer abono opcional se guardan en una sola operación,
> todo o nada y sin repetirse ante un reintento, reutilizando los motores existentes (podrá requerir una migración y
> la modalidad más estricta). U-D2: una sola experiencia de venta para una o varias boletas, desde cualquier entrada.
> U-D3: vender varias desde el inventario común queda para U02; se conserva la venta de un apartado. U-D4: los
> recorridos guiados pasan poco a poco al Help Engine, sin quitar ayudas antes de sustituirlas. U-D5: no se consulta
> producción por ahora. U-D6: la implementación irá en una rama propia, sin tocar el estado estabilizado de V2. U-D7: se
> conserva la intención de V2-D-07 y su contrato se revisa en U04.
>
> **Lo que el diseño tiene que saber.** Hoy se vende a mano desde tres sitios (la selección de Mis boletas, el detalle
> de una boleta y un apartado del inventario común), siempre en la misma ventana, sin dinero y con un solo precio para
> todo el lote. La tarea nueva reutiliza las piezas de V2 —boleta con su precio siempre visible, montos por boleta como
> único borrador, revisión, éxito leído de la base y compartir—; lo único nuevo en pantalla es crear el cliente dentro
> de la tarea. Con el portal del comprador apagado, como está en producción, **compartir no existe hoy**: solo queda
> invitar al grupo de WhatsApp a un cliente nuevo.
>
> **Resumen del contrato.** Una función nueva en la base recibe las boletas con su precio y su dinero, el cliente
> (existente o los datos del nuevo) y un identificador de operación. Dentro de una sola transacción crea el cliente si
> hace falta, vende cada boleta con las reglas de siempre y registra un solo abono con lo recibido. El mismo
> identificador con los mismos datos devuelve lo guardado sin repetir nada —ni otro cliente, ni otra venta, ni otro
> abono—, y con otros datos se rechaza. No depende del portal del comprador.
>
> **Pendiente del dueño, al ver el prototipo.** U-D8: si el cliente nuevo se crea dentro de la operación (se propone
> que sí; cambia lo decidido en D-050). U-D9: una sola fecha para la venta y el abono (propuesta) o dos. U-D10: qué se
> comparte en producción con el portal apagado.

## 2.v Texto para Rifas UX Evolution — B04.1, Brand Theme Engine, 06/12/2026

Destino: la página «Rifas — Sistema de diseño y referencias visuales por portal», después de «U01.1 — Brief de diseño
de la venta manual». El documento completo es `docs/ux-evolution/B04.1_BRAND_THEME_ENGINE.md`; la decisión, D-294.

> **B04.1 — Brand Theme Engine (06/12/2026). READY_FOR_REVIEW, solo en local.** La aplicación ya puede cambiar entre
> las cuatro identidades de B03-T —**03C** Negro piano y turquesa surf (la principal y la de repuesto), **02A** Azul
> eléctrico y mandarina, **02B** Violeta intenso y coral y **03A** Basalto y glaciar— sin una versión de ningún
> componente por identidad. Los botones, campos, menús, ventanas y la navegación cambian solos porque piden roles
> («acción principal», «enlace», «foco»), no colores. No se rediseñaron pantallas (eso es B05) ni se construyeron los
> efectos de marca (eso es B04.2).
>
> **Una sola fuente.** El JSON de B03-T se copió sin cambios dentro del código; los estilos se generan desde él y una
> prueba falla si alguien los edita a mano. Los tres archivos de B03-T (documento técnico, JSON y Playground) se
> comprobaron coherentes, y sus 232 comprobaciones de contraste se recalcularon: todas cumplen. Se añadieron seis pares
> que el producto usa y el registro no listaba (un botón sobre una tarjeta, un enlace sobre una tarjeta…): también
> cumplen en las ocho combinaciones.
>
> **Tres dimensiones independientes.** Identidad (cuál de las cuatro), apariencia (clara u oscura; sin forzar, la
> decide la pantalla: los portales en claro y el catálogo en oscuro, como siempre) y contexto (catálogo, portal del
> cliente, panel de trabajo o pago), que fija cuánto efecto de marca admite cada superficie: el máximo en el catálogo,
> ninguno en el pago ni en las ventanas emergentes.
>
> **Lo que no cambia.** Los estados («Pagada», «Abonada», «Sin pagar», los avisos) son iguales en las cuatro
> identidades: el color de la marca nunca significa «pagada». Reglas de negocio, permisos, cálculos, validaciones,
> formato de pesos y ceros iniciales, sin tocar. Sin tablas, migraciones ni preferencias guardadas: ninguna persona,
> vendedor, organización o rifa elige su identidad.
>
> **Apagado por omisión.** Producción se ve exactamente como antes mientras no se encienda; encenderlo es una
> variable de configuración del servidor, y la elección es del dueño. Para probar, un selector **solo local o de QA**
> cambia identidad y apariencia en ese navegador, sin guardar nada.
>
> **Pendiente para B05.** Con el motor encendido, el catálogo y el portal del cliente se ven siempre en oscuro (el
> verde lima de «Disponible», el vidrio y el velo no tienen valores claros aprobados); el brillo y las estrellas
> violetas del catálogo se ocultan hasta que B04.2 traiga la escena de cada identidad; el color de la barra del
> navegador sigue blanco; las imágenes de «Resultados de la semana» y de la boleta promocional conservan sus colores.
>
> **Para B04.2.** Quedan listos la escena de cada identidad (luz, ambiente, núcleo y fondo), su motivo (Campo, Órbita,
> Cinta, Anillo), las duraciones de movimiento con su versión reducida y la intensidad por contexto que todo efecto
> deberá respetar.
>
> **Aprobación.** El dueño aprobó expresamente los tres entregables de B03-T —Technical Master, JSON y Playground— el 2026-12-06 (Notion, sección B03-T.2). El campo `status` del JSON
> («propuesta pendiente de aprobación») es texto del archivo copiado sin cambios, no su estado.

## 2.w Texto para Rifas UX Evolution — B04.2, Brand Effects Engine, 06/12/2026

Destino: la página «Rifas — Sistema de diseño y referencias visuales por portal», después de «B04.1 — Brand Theme
Engine». El documento completo es `docs/ux-evolution/B04.2_BRAND_EFFECTS_ENGINE.md`; la decisión, D-295.

> **B04.2 — Brand Effects Engine (06/12/2026). READY_FOR_REVIEW, solo en local.** La marca ya tiene luz, patrones y
> materia propios, construidos una sola vez para las cuatro identidades: un **neón** que se lee como una fuente de luz
> (halo amplio, halo cercano, núcleo claro y un reflejo tenue), el **motivo** de cada identidad (Campo, Órbita, Cinta,
> Anillo) como líneas de un campo, una **luz ambiental** que separa planos y unas **formas de materia** translúcidas,
> decorativas (no son un isotipo). Norte: «Materia viva — Flexibilidad con integridad»; nada de casino, cripto ni
> ciencia ficción.
>
> **Sin un color propio.** Cada efecto toma la luz de la identidad activa; cambiar de identidad cambia la luz sin
> tocar una línea de código.
>
> **Cuánto se ve lo decide el contexto.** El máximo en el catálogo, algo menos en el portal del cliente, discreto en
> el panel de trabajo y **nada en un pago**: mientras hay un pago en pantalla, también desaparece la luz de la página
> que lo rodea. Ningún efecto va detrás de un importe, un estado, un error ni un campo de pago; «Pagada», «Abonada» y
> «Sin pagar» significan lo mismo que siempre.
>
> **Dónde se ve.** En el catálogo, la escena de la identidad reemplaza el brillo y las estrellas violetas; vive arriba,
> alrededor del premio, y se apaga hacia abajo para que las boletas se lean sobre un fondo tranquilo. En el portal del
> cliente y en el panel, una franja en la cabecera. En el pago, nada.
>
> **Quieto y ligero.** Sin animaciones permanentes, partículas ni efectos de urgencia; las pocas transiciones duran
> 120, 180 o 240 ms y desaparecen si la persona pidió menos movimiento. No tapan botones, no desbordan la pantalla de
> un teléfono ni mueven el contenido. Sin dependencias nuevas ni imágenes: todo es dibujo de la propia página.
> > Medido en el catálogo con el procesador cuatro veces más lento: ningún salto de diseño ni cambio en la carga del
> premio o el desplazamiento; unos 19 ms más de trabajo al abrir la página.
>
> **Apagado por omisión.** Producción se ve exactamente como antes. Para probar, el selector de laboratorio (solo local
> o QA) y una galería que muestra cada pieza en los cuatro contextos, en claro y en oscuro.
>
> **Para B05.** Lo que todavía no sigue la identidad (el catálogo en claro, el título y el velo de la portada, el color
> de la barra del navegador, las imágenes compuestas) y componer la materia y el progreso luminoso donde aporten.
>
> **Aprobación de B03-T.** Las referencias locales que lo daban por pendiente quedaron corregidas: el dueño aprobó los
> tres entregables el 06/12/2026 (sección B03-T.2).

## 2.x Texto para Rifas UX Evolution — B05.1, Global UI Foundation, 06/12/2026

Destino: la página «Rifas — Sistema de diseño y referencias visuales por portal», después de «B04.2 — Brand Effects
Engine». El documento completo es `docs/ux-evolution/B05.1_GLOBAL_UI_FOUNDATION.md`; la decisión, D-296.

> **B05.1 — Global UI Foundation & Shared Components (06/12/2026). READY_FOR_REVIEW, solo en local.** Las piezas que
> comparten los cinco portales —botones, campos, listas, casillas, interruptores, tarjetas, menús, ventanas de
> confirmación y paneles laterales— toman la identidad activa desde un solo lugar. Ninguna tiene una versión por
> identidad: una identidad nueva se añade en el registro y todas la heredan sin tocar una pantalla.
>
> **Con el motor encendido.** El botón principal tiene su color de encima y de pulsado; los campos y los botones de
> contorno, la superficie de tarjeta y un borde de control que se distingue; las tarjetas, una sombra suave; los menús,
> las listas y las ventanas, una elevación común; una ventana de confirmación es una tarjeta de esquinas más redondas.
> El foco del teclado es un contorno nítido del color de la identidad, visible sobre cualquier fondo. Las respuestas
> duran 120 ms y desaparecen si la persona pidió menos movimiento.
>
> **Lo que no cambia.** Con el motor apagado, todo se ve exactamente como antes: se comprobó contra huellas tomadas
> antes del cambio. En ningún modo cambian la tipografía, los espacios, los estados de pago («Pagada», «Abonada»,
> «Sin pagar») ni el color de error, que es el mismo en las cuatro identidades. Ninguna pieza compartida lleva efectos
> decorativos.
>
> **Medido.** Contraste en las ocho combinaciones de identidad y apariencia: el texto de los botones, 4,5:1 o más; el
> foco y los bordes de control, 3:1 o más. Sin desbordes a 320, 390, 768 y 1440 px; menús y ventanas sin nada que los
> tape. La tarjeta de cifras del catálogo, con la órbita detrás a 1440 px, se lee: el peor caso es 5,8:1 (02A), con un
> mínimo de 4,5.
>
> **Para B05.2.** Adaptar cada portal sobre estas piezas, empezando por lo que todavía escribe sus propios valores: la
> barra fija del pago y, en B05.3, la del carrito del catálogo.

## 2.y Texto para Rifas UX Evolution — B05.2, Seller Experience, 06/12/2026

Destino: la página «Rifas — Sistema de diseño y referencias visuales por portal», después de «B05.1 — Global UI
Foundation». El documento completo es `docs/ux-evolution/B05.2_SELLER_EXPERIENCE.md`; la decisión, D-297.

> **B05.2 — Seller Experience & Design System Adoption (06/12/2026). READY_FOR_REVIEW, solo en local.** El portal del
> vendedor adopta el sistema de diseño aprobado. Casi todo ya lo heredaba de B05.1; esta entrega cerró lo que quedaba
> y no cambió ninguna función, regla, texto ni dato.
>
> **Primero, el contrato.** Los valores que el sistema aprobado no traía —la sombra de lo que flota (menús, ventanas,
> paneles), una sombra nueva para las barras fijas de abajo y el contorno del foco— quedaron en un archivo de
> extensiones, con su versión (B05.2-X.1) y su origen, sin tocar el registro aprobado. De ahí salen todos los valores:
> las piezas solo los piden por su nombre. El foco del teclado pasa a 3 px separado 3, como en el Playground; se
> comprobó que ningún control del vendedor queda cortado, tampoco los campos compuestos (la contraseña con su ojo).
>
> **En el portal del vendedor.** El menú lateral cuando flota, el detalle de loterías y el recorrido guiado usan la
> sombra de lo que flota; la barra de boletas seleccionadas y la de «Revisar abono» usan la de barra, hacia arriba.
> Registrar un abono y atender una venta pendiente son ahora **pantallas de pago**: sin luz, patrón ni efecto
> decorativo mientras se registra dinero.
>
> **Lo que no cambia.** Con el motor apagado, todo se ve igual que antes (seis huellas tomadas antes del cambio), y la
> apariencia oscura del teléfono tampoco altera nada. La tipografía, los colores aprobados y los estados de pago
> siguen iguales.
>
> **Para el dueño.** Aprobar o corregir las extensiones (sombra de lo que flota y de barra), el foco de 3 px y la
> tipografía, y decidir cuándo se enciende el motor fuera de local. **Para B05.3:** el carrito del catálogo puede usar
> la misma sombra de barra sin cambiar nada con el motor apagado.

## 2.z Texto para Rifas UX Evolution — B05.3, Catalog Experience, 06/12/2026

Destino: la página «Rifas — Sistema de diseño y referencias visuales por portal», después de «B05.2 — Seller
Experience». El documento completo es `docs/ux-evolution/B05.3_CATALOG_EXPERIENCE.md`; la decisión, D-298.

> **B05.3 — Catalog Experience & Design System Adoption (06/12/2026). READY_FOR_REVIEW, solo en local.** El catálogo
> público y su carrito adoptan el sistema de diseño aprobado, sin cambiar una función, regla, texto ni dato.
>
> **Claro y oscuro.** Con el motor encendido, el catálogo y el portal del comprador ya no dependen del modo oscuro:
> **oscuros por omisión**, como su carácter comercial, y **claros** cuando se pide la apariencia clara (hoy, en el
> laboratorio). No hay selector para el comprador ni una preferencia guardada: lo decide el servidor, sin parpadeo.
>
> **Vidrio y colores.** El lima y el violeta que el catálogo escribía a mano pasan a los papeles de cada identidad
> (texto de marca, superficie sutil, borde de marca). Las boletas, el resumen, el aviso y los buscadores usan un
> vidrio con versión propia (B05.3-X.2): opaco en claro, al 84 % en oscuro, sin desenfoque sobre los números, y opaco
> del todo cuando el teléfono pide más contraste o menos transparencia.
>
> **Carrito y pago.** «En tu carrito» y las barras del catálogo y del carrito usan el borde de marca y la sombra de
> barra de B05.2; el carrito sigue siendo pantalla de pago, sin efectos. La barra del navegador del teléfono toma el
> color de fondo de la identidad en el catálogo y en el portal del comprador.
>
> **Lo que no cambia.** Con el motor apagado, todo se ve igual que antes (huellas tomadas antes del cambio). La foto
> del premio, los estados, los importes, los ceros iniciales y los textos siguen iguales. Las imágenes promocionales
> (pósteres y resultados semanales) no se tocaron: se propone tratarlas aparte.
>
> **Para el dueño.** Aprobar o corregir la apariencia clara del catálogo, el vidrio (B05.3-X.2) y que el catálogo sea
> oscuro por omisión. **Para B05.4:** el portal del comprador ya tiene resuelta la apariencia; quedan dos tarjetas con
> el vidrio anterior y el foco de la ayuda.

## 2.aa Texto para Rifas UX Evolution — B05.4, Buyer Experience, 07/12/2026

Destino: la página «Rifas — Sistema de diseño y referencias visuales por portal», después de «B05.3 — Catalog
Experience». El documento completo es `docs/ux-evolution/B05.4_BUYER_EXPERIENCE.md`; la decisión, D-299.

> **B05.4 — Buyer Experience & Design System Adoption (07/12/2026). READY_FOR_REVIEW, solo en local.** El portal del
> comprador —Comprar, Mis boletas, Mi cuenta, el seguimiento de una compra, el pago, el abono, el ingreso y los textos
> legales— adopta el sistema de diseño aprobado, sin cambiar un proceso, regla, texto ni dato.
>
> **Superficies.** Con el motor encendido, las tarjetas del portal son la tarjeta opaca de cada identidad, no vidrio:
> detrás no hay escena y casi todas muestran importes, formularios o textos legales. La sección activa usa el color de
> navegación seleccionada de la identidad, el mismo del menú del personal; el círculo del vendedor, su tono suave.
>
> **Pago.** El pago, el abono y ahora también el checkout del portal son pantallas de pago: sin luz, patrón ni la franja
> decorativa de la cabecera, en todas las identidades. Una declaración de pago sigue diciendo lo mismo: no se presenta
> como dinero recibido.
>
> **Foco.** El contorno de 3 px, separado 3, llega a la ayuda, a la campana, a los enlaces del checkout y a los botones
> que abren menús o diálogos en todos los portales; en las filas de un menú y en la X de un diálogo va por dentro, para
> que no se corte.
>
> **La foto del premio en claro.** El velo de la portada se concentra detrás del texto en escritorio (la foto conserva
> cerca de la mitad más de color que en B05.3) y, en el teléfono, cubre el subtítulo, que antes no se leía sobre el
> coche. La foto no se tocó.
>
> **Lo que no cambia.** Con el motor apagado, todo se ve igual que antes (huellas tomadas antes del cambio). Siguen
> pendientes el color de la barra del navegador fuera del catálogo y el comprador (B05.6), el interruptor de creación del
> dueño (B05.5) y las imágenes promocionales (entrega aparte). Con el teclado, las filas del menú de la campana
> todavía no se alcanzan; viene de antes y es comportamiento, no apariencia (I-244, con propuesta).
>
> **Para el dueño.** Aprobar o corregir las tarjetas opacas del comprador y el velo de la portada en claro. Queda
> anotado que las filas de la campana no se alcanzan con el teclado (comportamiento de antes, no de esta fase).

## 2.ab Texto para Rifas UX Evolution — B05.5, Management Experience, 07/12/2026

Destino: la página «Rifas — Sistema de diseño y referencias visuales por portal», después de «B05.4 — Buyer
Experience». El documento completo es `docs/ux-evolution/B05.5_MANAGEMENT_EXPERIENCE.md`; la decisión, D-300.

> **B05.5 — Management Experience & Design System Adoption (07/12/2026). READY_FOR_REVIEW, solo en local.** El portal
> del dueño y del administrador —panel, rifas, inventario y creación de boletas, vendedores y equipo, premios, cuentas,
> reportes y configuración— termina de adoptar el sistema de diseño aprobado, sin cambiar un proceso, permiso, texto ni
> dato. Casi todo ya cumplía por las entregas anteriores; esta cierra lo que faltaba.
>
> **El selector de modo de creación.** «Escribir los números» y «Generar por rangos» son navegación: con el motor
> encendido, el modo que se ve usa el color de navegación seleccionada de la identidad, con su texto de marca y un
> ligero relieve que lo distingue sin depender del color; el carril es la tarjeta opaca. Era el último color escrito a
> mano conocido del dueño.
>
> **Cuentas.** La cuenta de un vendedor, donde se registran entregas de dinero, premios pagados y cierres, es ahora una
> pantalla de pago: sin luz, patrón ni franja decorativa, en todas las identidades. La lista de cuentas y el resto del
> portal siguen con la expresión baja del trabajo diario.
>
> **Foco.** El contorno de 3 px de la identidad llega al menú lateral, la barra inferior del teléfono, las tablas (filas,
> enlaces y botones de orden), las tarjetas de boleta, las pestañas de reportes y las opciones del traspaso; donde un
> borde con desplazamiento lo cortaría, va por dentro. Ningún control estaba fuera del alcance del teclado. Como son
> piezas compartidas, el portal del vendedor gana el mismo foco.
>
> **Dueño y administrador.** Ven el mismo diseño; lo que cambia entre ellos es lo que cada uno puede hacer, y eso no se
> tocó.
>
> **Lo que no cambia.** Con el motor apagado, todo se ve igual que antes (huellas tomadas antes del cambio). Queda
> anotado, de antes y fuera de esta entrega: sin el motor, la fila de una tabla que se abre con el teclado no muestra su
> foco (I-245); las filas de la campana no se alcanzan con el teclado (I-244), y en el teléfono una pestaña de reportes
> que se ve a medias no se desplaza a la vista al llegar a ella con el teclado (I-246). Siguen pendientes el color de la
> barra del navegador fuera del catálogo y el comprador (B05.6) y las imágenes promocionales (entrega aparte).
>
> **Para el dueño.** Aprobar o corregir el selector de modo y la cuenta de un vendedor como pantalla de pago, y decidir
> cuándo se corrigen I-244, I-245 e I-246, que cambian lo que se ve o hace hoy producción.

## 2.ac Texto para Rifas UX Evolution — B05.6, Design System Conformance, 07/12/2026

Destino: la página «Rifas — Sistema de diseño y referencias visuales por portal», después de «B05.5 — Management
Experience». El documento completo es `docs/ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`; la decisión, D-301; la
guía de revisión del dueño, `docs/ux-evolution/B05.6_GUIA_REVISION_MANUAL.md`.

> **B05.6 — Design System Conformance (07/12/2026). READY_FOR_REVIEW, solo en local.** Consolida lo construido en B04 y
> B05 sin rediseñar nada: cierra lo técnico pendiente, corrige tres problemas de teclado y foco y comprueba que los
> cuatro portales —vendedor, catálogo público, comprador, dueño y administrador— se vean como un solo sistema en las
> cuatro identidades, en claro y en oscuro.
>
> **La barra del navegador y la aplicación instalada.** Con el motor encendido, la barra del sistema del teléfono toma el
> color de fondo de la identidad en todos los portales (antes, solo en el catálogo y el del comprador). La aplicación
> instalada toma el de la identidad configurada, en claro.
>
> **Pantallas de dinero.** «Mi cierre de cuentas» del vendedor, y la cuenta de cada integrante de su equipo, pasan a ser
> pantallas de pago: sin luz, patrón ni franja decorativa, como la cuenta de un vendedor en el portal del dueño.
>
> **Teclado y foco, también en producción** (autorizado por el dueño). La campana se recorre con las flechas: «Marcar
> como leídas» y cada aviso; Intro abre el aviso, Escape cierra y vuelve a la campana. La fila de una tabla que se abre
> con el teclado y la opción de una lista muestran su contorno (antes no se veía). Y lo que recibe el foco con el teclado
> dentro de algo que se desplaza —las pestañas de reportes en el teléfono, una tabla, un panel— se trae a la vista entero.
> Con el ratón y el dedo, nada cambia.
>
> **Lo que no cambia.** Procesos, reglas, cálculos, importes, textos, permisos, avisos y datos. Con el motor apagado,
> todo se ve igual en reposo (huellas tomadas antes del cambio); solo cambian esas tres mejoras de teclado y foco.
>
> **Lo que se comprobó.** Los cuatro portales, en las cuatro identidades en claro y en oscuro, llevan la misma identidad,
> la misma barra del sistema, la misma letra y el mismo botón principal, y cada uno la intensidad de su contexto
> (catálogo 1, comprador 0,55, trabajo diario 0,25, pago 0); sin desborde a 320, 390, 768 y 1440 px. No apareció una
> diferencia visual que corregir. Las referencias HTML del vendedor B05 no estaban en `designs/`, así que esa
> comparación no se hizo. Todo se midió en Chromium: Safari y Firefox, pendientes.
>
> **Para el dueño.** Revisar con la guía preparada (identidades, portales, situaciones de dinero y lo que falta probar en
> un teléfono de verdad) y decidir si y cuándo se publican las tres mejoras de teclado y foco y si se enciende el motor
> fuera de local.

## 2.ad Texto para Rifas UX Evolution — B05.6, cierre de pendientes de conformidad, 07/12/2026

Destino: la misma página, debajo de «B05.6 — Design System Conformance» (§2.ac). Detalle en §12 de
`docs/ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`; la guía, `B05.6_GUIA_REVISION_MANUAL.md`.

> **B05.6 — Cierre de pendientes (07/12/2026, por la noche). Sigue en READY_FOR_REVIEW, solo en local.** Tras la
> revisión del dueño («apto con observaciones»), se cerró lo que faltaba.
>
> **Comparación con las referencias del vendedor.** Los 15 escenarios de `Rifas_Seller_Experience_V2_1_B05` se
> compararon con las pantallas reales en las identidades y apariencias. Dos incumplimientos del sistema, corregidos solo
> con el motor: los diálogos de pago y venta pasan a las esquinas de 14 px de cualquier diálogo (tenían 16) y sus
> opciones, a 8 px (tenían 9, fuera de la escala). Con el motor apagado, nada cambia. Cinco diferencias de la referencia
> quedan **para decisión del dueño**, porque contradicen decisiones aprobadas o cambian producción: el relieve de las
> tarjetas en el pago, las muescas de la boleta, el color de las cifras de dinero, el tamaño de títulos y números y la
> fila del botón de opciones en el teléfono. Ninguna diferencia funcional importante.
>
> **Un arreglo del foco.** Al probar, apareció un desplazamiento involuntario de la propia mejora de B05.6: tras un error
> al guardar, la pantalla podía volver sola al campo con el error aunque ya se hubiera bajado. Corregido.
>
> **Navegadores.** Se probó en WebKit (el motor de Safari, automatizado en Windows): pasan la campana con el teclado, el
> foco de filas y listas, el foco dentro de lo que se desplaza, la barra inferior del teléfono y lo pedido del sistema
> de diseño. WebKit automatizado no es Safari: lo propio del iPhone queda para una revisión con un iPhone de verdad.
> Firefox no arranca en este equipo.
>
> **Para el dueño.** Una guía de revisión ampliada —computador y teléfono en la misma red, cuatro identidades en claro y
> oscuro, operaciones de dinero— y la decisión sobre las cinco diferencias.

## 2.ae Texto para Rifas UX Evolution — B05.6, decisiones visuales A–E del dueño, 08/12/2026

Destino: la misma página, debajo de «B05.6 — Cierre de pendientes» (§2.ad). Detalle en §13 de
`docs/ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`.

> **B05.6 — Decisiones visuales A–E (08/12/2026). Sigue en READY_FOR_REVIEW, solo en local.** El dueño resolvió las
> cinco diferencias con las referencias del vendedor. Todo aplica **solo con el motor de marca**; con él apagado, como
> en producción, nada cambia.
>
> - **A. Sombras:** se mantiene D-297. Las tarjetas donde se registra dinero no llevan sombras decorativas; diálogos,
>   menús y barras fijas conservan su elevación funcional. Ya se cumplía; ahora lo comprueba una prueba.
> - **B. Muescas:** la boleta operativa queda con una separación sencilla, sin las muescas de los bordes. El recurso se
>   podrá explorar en las piezas promocionales.
> - **C. Cifras de dinero:** colores neutros, contraste alto y números tabulares. El color de la identidad ya no marca
>   los totales; la jerarquía entre precio de venta, abonado, saldo y total la dan el tamaño y el peso, y los colores de
>   estado quedan para estados reales.
> - **D. Tipografía:** sin cambios. Los títulos de 28 px y los números de 22 px no coinciden con ningún rol aprobado y se
>   justifican por la densidad de la tarea; la escala global no se toca.
> - **E. Botón de opciones en el teléfono:** «⋯» sube a la cabecera de la boleta, junto al precio, sin desbordes a 320,
>   375 y 390 px, con 44 px de área táctil y el foco visible.

## 2.af Texto para Rifas UX Evolution — B05.6, conformidad tipográfica, 08/12/2026

Destino: la misma página, debajo de «B05.6 — Decisiones visuales A–E» (§2.ae). Detalle en §14 de
`docs/ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`.

> **B05.6 — Conformidad tipográfica (08/12/2026). Sigue en READY_FOR_REVIEW, solo en local.** La tipografía de la
> venta y el pago queda centralizada como los colores, los radios y las elevaciones. Geist Sans sigue siendo la
> familia. Todo aplica **solo con el motor de marca**; con él apagado, como en producción, cada texto mide lo de siempre.
>
> - **Roles de uso:** once roles (título de tarea, de diálogo y de sección; número, precio y rótulos de la boleta; cifra
>   principal, cifra destacada y cifra secundaria; etiqueta y texto) con su tamaño, peso, interlineado, espaciado y
>   comportamiento por ancho, en una extensión versionada del registro. No hay escala por portal ni tamaño por pantalla.
> - **Reutilizados:** siete roles del registro B03-T tal cual, y el número de boleta del Playground aprobado.
> - **Seis variantes compactas, medidas** a 320, 375 y 390 px con números de cuatro cifras, montos de ocho cifras,
>   descuentos y el botón de 44 px: el título de 28 px en el teléfono (32 en el computador), los números de 22 px a 320
>   (24 desde 361), el precio de 14 px a 320 (18 desde 361), los rótulos de 11 px a 320 y la cifra del éxito de 22 y
>   24 px en el teléfono (32 en el computador). Cada una existe porque la referencia no cabía.
> - **Sustituye la decisión D:** donde la medida lo permite gana la referencia; los números de la boleta y el total
>   suben de tamaño.
> - **Pendiente:** con el texto agrandado al 200 %, el teléfono ya se salía de la pantalla sin el motor y con él se
>   sale más. Es de composición y queda propuesto como seguimiento.

Nota posterior: ese pendiente se corrigió el mismo día (I-247, §2.ag).

## 2.ag Texto para Rifas UX Evolution — B05.6, I-247: texto agrandado y reflujo, 08/12/2026

Destino: la misma página, debajo de «B05.6 — Conformidad tipográfica» (§2.af). Detalle en §15 de
`docs/ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`.

> **B05.6 — I-247: texto agrandado y reflujo (08/12/2026). Corregido en local; B05.6 sigue en READY_FOR_REVIEW.** Con
> el texto del teléfono al 150 o al 200 %, la venta, el abono, la revisión y el éxito se salían de la pantalla, **con el
> motor de marca y sin él**. El dueño autorizó corregirlo en los dos casos, limitado a la accesibilidad. **La escala
> tipográfica no se tocó** (B05.6-X.4 sigue igual) y nada se achica para compensar.
>
> - **Qué cambia:** cuando no cabe, el precio, los estados y el botón de la barra inferior bajan a otra fila; los
>   botones crecen en alto en vez de cortarse; las dos cifras del éxito se apilan. Los importes y los números de boleta
>   se leen enteros. **Al tamaño normal todo se ve como antes.**
> - **Foco:** con teclado, lo enfocado ya no queda debajo de la barra inferior ni de la navegación del teléfono (WCAG
>   2.4.11). Y la tarjeta de la boleta ya no se corre 7 px al enfocarla o abrir sus opciones.
> - **Medido:** a 320, 375 y 390 px, con el texto al 100, 150 y 200 %, sin el motor, con el motor de laboratorio y con
>   él encendido: antes, hasta 196 px fuera de la pantalla en el abono; después, cero. Una prueba de reverso vuelve a
>   encontrar el defecto si se quita el arreglo. WebKit automatizado, sin el motor y con él, también en verde.
> - **Abierto:** en Safari, un campo de monto enfocado puede quedar debajo de la navegación (I-248, también al tamaño
>   normal). Falta probar el texto grande del sistema en un iPhone y un Android de verdad.

## 2.ah Texto para Rifas UX Evolution — rama candidata para la próxima rifa, 09/12/2026

Destino: la misma página, debajo de «B05.6 — I-247: texto agrandado y reflujo» (§2.ag). Detalle en `HANDOFF.md` §1.d y
D-302. No cambia ninguna decisión funcional ni ningún estado de aprobación.

> **Rama candidata `release/rifas-2026-next` (09/12/2026). Publicada en GitHub para la auditoría, sin desplegarse.** Reúne todo
> lo construido después de lo que hoy funciona en producción: el portal del comprador, Purchase & Sales V2 (P00–P04),
> el motor del Design System y su adopción en los portales (B04.1–B05.6) y U00.1. Parte del último punto de control,
> U00.1, que ya contiene todas las demás ramas.
>
> - **Nada cambia en producción** y nada se aprueba con esto: cada bloque conserva su estado (VERIFIED,
>   READY_FOR_REVIEW o solo en QA). U01.1, los generadores promocionales, los activos definitivos de marca y los Quick
>   Wins V2 siguen sin implementar.
> - **Cómo se subió a GitHub:** el repositorio sigue público por decisión del dueño. Antes de subirla se comprobó que lo
>   nuevo no añade datos personales reales, y se configuró Vercel para que las ramas `release/*` no se desplieguen
>   (I-252). Se subió solo esta rama; `main` y producción siguen iguales.
> - **Qué falta del dueño:** resolver, como prioridad, los datos personales reales que la documentación ya publicada
>   tiene de algunos vendedores (I-251).
> - **Desde aquí:** `main` es lo estable, `release/rifas-2026-next` la candidata para la próxima rifa, y cada función
>   o corrección va en su propia rama hacia la candidata. Pasar la candidata a `main` necesita otra autorización.

## 3. Registro

| Fecha | Qué | Estado |
|---|---|---|
| 2026-11-29 | Sección 16 (P00) | **Sin sincronizar**: lectura sí, escritura no |
| 2026-11-29 | Sección 17 (P01), texto de §2.b | **Sin sincronizar**: sigue sin acceso de escritura |
| 2026-11-29 | Añadido a la sección 17 (revisión local y V2-P-14), texto de §2.c | **Sin sincronizar**: sigue sin acceso de escritura |
| 2026-11-29 | Añadido a la sección 17 (cierre de P01 y decisiones), texto de §2.d | **Sin sincronizar**: sigue sin acceso de escritura |
| 2026-11-29 | Sección 18 (P02), texto de §2.e | **Sin sincronizar**: sigue sin acceso de escritura |
| 2026-11-29 | Añadido a la sección 18 (revisión manual de P02 y V2-P-15), texto de §2.f | **Sin sincronizar**: sigue sin acceso de escritura |
| 2026-11-29 | Sección 19 (P02.1), texto de §2.g. La sección 16 se volvió a leer por enlace para contrastar lo implementado | **Sin sincronizar**: sigue sin acceso de escritura |
| 2026-11-30 | Sección 19 (P02.1): el párrafo final de §2.g, actualizado con V2-P-16 decidida y la propuesta de I-229 | **Sin sincronizar**: sigue sin acceso de escritura |
| 2026-11-30 | Sección 17 (P02.1 Final Refinement V2.2), texto de §2.h. La página se abrió por enlace: se confirmó el índice 17.1–17.7, pero sus apartados están plegados y no se pudieron leer desde este entorno; la fuente funcional fue el encargo del dueño y el `LEEME.md` del prototipo V2.2 | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |

| 2026-11-30 | P03 | **Sin sincronizar.** La página de la especificación V2 abrió por enlace en el navegador integrado, pero en esta sesión cargó **solo el título**, no su contenido: no se pudieron leer las secciones de Notificaciones, Sincronización y Help Engine. Como indica el encargo, se trabajó con la documentación local equivalente (`MASTER_PLAN`, `ARCHITECTURE` §2.3, §5.4 y §6, `DECISIONS`, `PENDING_DECISIONS`). El texto para llevar está en §2.i |
| 2026-12-01 | Cierre de P02 y P02.1, estado real de P03 y decisiones del dueño, texto de §2.j | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno (memoria del proyecto: las páginas abren por enlace y no se pueden editar) |
| 2026-12-01 | Corrección de I-234 y decisiones pendientes, texto de §2.k | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-01 | Cierre de P03, texto de §2.l | **Sincronizado por el dueño** como sección 18.11 (lo confirmó el 2026-12-02) |
| 2026-12-02 | Última revisión local de P03 y V2-P-15 simplificada, texto de §2.m (para la sección 18.12) | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-02 | V2-P-15 replanteada como traspaso de boletas, texto de §2.n (para la sección 18.13) | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-02 | V2-P-15, contrato definitivo del traspaso, texto de §2.o (para la sección 18.14) | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-02 | Metodología de desarrollo y QA (D-291), texto de §2.p | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-02 | V2-P-15 implementada solo en QA, texto de §2.q (para la sección 18.15) | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-03 | P04, correcciones finales en QA, texto de §2.r (para la sección 18.16) | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-03 | Conciliación de pendientes de P04, texto de §2.s (para la sección 18.16.1) | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-03 | Rifas UX Evolution, U00, texto de §2.t (para la página del sistema de diseño). La página se leyó completa por enlace; de ella salió el alcance de U00 | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-04 | Rifas UX Evolution, U01.1, texto de §2.u (para la página del sistema de diseño): decisiones U-D1 a U-D7 y resumen del contrato de la venta manual | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-06 | Rifas UX Evolution, B04.1 Brand Theme Engine, texto de §2.v (para la página del sistema de diseño). Notion no se consultó en esta fase: la fuente fueron los tres archivos locales de B03-T | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-06 | Rifas UX Evolution, B04.2 Brand Effects Engine, texto de §2.w (para la página del sistema de diseño). La aprobación de B03-T (sección B03-T.2) la dio el encargo; las referencias locales que la daban por pendiente se corrigieron. Las fuentes fueron los tres archivos de B03-T y el documento de B04.1 | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-06 | Rifas UX Evolution, B05.1 Global UI Foundation, texto de §2.x (para la página del sistema de diseño). Notion se leyó por enlace: la página raíz y la primera sección de la del sistema de diseño, sin contenido de B05. Las fuentes fueron los archivos de B03-T y los documentos de B04.1 y B04.2 | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-06 | Rifas UX Evolution, B05.2 Seller Experience, texto de §2.y (para la página del sistema de diseño). Notion se leyó por enlace: la recomendación para B05.2 de la página del sistema de diseño coincide con lo hecho. Las fuentes fueron el encargo, los archivos de B03-T y los documentos de B04.1, B04.2 y B05.1 | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-06 | Rifas UX Evolution, B05.3 Catalog Experience, texto de §2.z (para la página del sistema de diseño). Notion se leyó por enlace: sin sesión solo cargó el «Norte estratégico permanente» y la tabla de expresión por contexto (catálogo alta, comprador media, pago baja, sin urgencia artificial); el resto quedó en «Cargando…». Lo hecho coincide con esa tabla. Las fuentes fueron el encargo, el registro B03-T.1 y los documentos de B05.2 | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-07 | Rifas UX Evolution, B05.4 Buyer Experience, texto de §2.aa (para la página del sistema de diseño). Notion se leyó por enlace solo en lo pertinente: la tabla de expresión por contexto (comprador media, checkout y pago baja) y Purchase & Sales Experience V2. Las fuentes fueron el encargo, los archivos de B03-T y los documentos de B05.3 | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-07 | Rifas UX Evolution, B05.5 Management Experience, texto de §2.ab (para la página del sistema de diseño). Notion se consultó solo en lo pertinente (sistema de diseño: expresión por contexto; Purchase & Sales Experience V2); las fuentes fueron el encargo, `designs/DesignSystem/` y B05.4 | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-07 | Rifas UX Evolution, B05.6 Design System Conformance, texto de §2.ac (para la página del sistema de diseño). Notion no se volvió a leer en esta fase: el encargo pidió reutilizar el inventario, las evidencias y la investigación anteriores, y él mismo fijó la expresión por contexto (catálogo 1, comprador 0,55, operativo 0,25, pago 0). Las fuentes fueron el encargo, `designs/DesignSystem/` y B05.5 | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-07 | Rifas UX Evolution, B05.6, cierre de pendientes, texto de §2.ad (para la página del sistema de diseño). Notion no se leyó: el encargo dio las fuentes (las referencias HTML B05 y su `LEEME`, que fija que mandan Notion y los tokens del repositorio) | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-08 | Rifas UX Evolution, B05.6, decisiones visuales A–E del dueño, texto de §2.ae (para la página del sistema de diseño). Notion no se leyó: las decisiones las dio el encargo | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-08 | Rifas UX Evolution, B05.6, conformidad tipográfica, texto de §2.af (para la página del sistema de diseño). Notion no se leyó: el encargo dio lo necesario | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-08 | Rifas UX Evolution, B05.6, I-247 (texto agrandado y reflujo), texto de §2.ag (para la página del sistema de diseño). Notion no se leyó: el encargo dio lo necesario | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
| 2026-12-09 | Rifas UX Evolution, rama candidata `release/rifas-2026-next`, texto de §2.ah (para la página del sistema de diseño). Notion no se leyó: el encargo dio lo necesario | **Sin sincronizar**: sin acceso de escritura a Notion desde este entorno |
