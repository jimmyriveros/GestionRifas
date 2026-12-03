# Guía de UX Writing y lenguaje de la aplicación

**Fuente única de verdad para todo texto visible por un usuario.** Claude Code (`CLAUDE.md` §35) y Codex
(`AGENTS.md` §3) la leen **antes de escribir, cambiar o revisar un texto visible**: §1 a §14 y el Anexo A siempre,
y la regla del módulo por búsqueda. Desde D-291 ya no se carga en cada sesión, pero sigue siendo obligatoria.

Las secciones 1 a 14 son la guía normativa. Los **anexos** del final son la aplicación concreta de
esa guía a este proyecto: glosario, dónde vive cada texto y las contradicciones ya detectadas.

---

## 1. Objetivo

Todos los textos visibles para los usuarios deben ser fáciles de entender, cálidos, directos y útiles.

La aplicación está dirigida a dueños de rifas y vendedores que pueden tener poca experiencia utilizando aplicaciones o herramientas digitales. Por esta razón, la interfaz nunca debe asumir conocimientos técnicos.

El objetivo no es hacer que el lenguaje suene infantil, sino lograr que cualquier persona pueda entender qué está viendo, qué puede hacer y qué ocurrirá después.

## 2. Usuarios principales

La aplicación tiene principalmente dos tipos de usuario:

### Owner o administrador

Es la persona encargada de crear la rifa, configurar sus condiciones, registrar vendedores, asignar boletas y revisar las ventas.

### Vendedor

Es la persona encargada de consultar sus boletas asignadas, registrar compradores, confirmar ventas y revisar su progreso.

El texto debe adaptarse al contexto y a las acciones disponibles para cada tipo de usuario.

## 3. Tono de comunicación

La redacción debe ser:

* Clara.
* Cálida.
* Cercana.
* Paciente.
* Respetuosa.
* Directa.
* Tranquilizadora cuando ocurre un error.

La aplicación debe hablarle al usuario de "tú".

No debe sonar:

* Técnica.
* Robótica.
* Fría.
* Infantil.
* Condescendiente.
* Excesivamente formal.
* Culpabilizadora.

## 4. Principios generales

### Usar palabras comunes

Preferir palabras que las personas usan normalmente.

Usar:

* "Boletas asignadas".
* "Guardar cambios".
* "Registrar venta".
* "Elige un vendedor".

Evitar:

* "Gestión de asignaciones".
* "Ejecutar transacción".
* "Persistir información".
* "Seleccionar entidad".

### Explicar una idea a la vez

Cada popup, tooltip o mensaje debe comunicar una sola acción o idea principal.

No mezclar instrucciones, advertencias y explicaciones extensas en un mismo mensaje.

### Usar frases cortas

Los textos deben ser fáciles de leer rápidamente.

Evitar párrafos largos, especialmente dentro de popups, tooltips, alertas y pantallas móviles.

### Comenzar con la acción

Cuando el usuario deba hacer algo, utilizar verbos claros:

* Selecciona.
* Escribe.
* Revisa.
* Guarda.
* Asigna.
* Confirma.
* Continúa.
* Registra.

### Explicar qué ocurrirá

Cuando una acción tenga una consecuencia importante, explicarla antes de que el usuario confirme.

Ejemplo:

"Estas boletas quedarán asignadas a este vendedor y no podrán entregarse a otro."

### No asumir conocimientos previos

Cuando aparezca un concepto que pueda ser desconocido, debe explicarse con palabras sencillas y dentro del contexto.

### Mantener los mismos términos

Una misma función debe conservar siempre el mismo nombre.

Por ejemplo, no alternar entre:

* Boleta, ticket y número.
* Vendedor, colaborador y usuario.
* Rifa, campaña y sorteo.

Antes de crear nuevos textos, cualquier agente debe revisar los términos ya utilizados en el proyecto y mantener consistencia. El glosario canónico está en el **Anexo A**.

## 5. Product tours, popups y tooltips

Cada paso del recorrido guiado debe tener:

1. Un título corto.
2. Una explicación de una o dos frases.
3. Una indicación clara de lo que el usuario puede hacer.

Ejemplo correcto:

**Asigna las boletas**

Selecciona las boletas que quieres entregar a este vendedor. Una vez asignadas, ningún otro vendedor podrá usar esos mismos números.

Ejemplo incorrecto:

**Gestión de asignaciones**

Ejecute la asignación de combinaciones disponibles al usuario seleccionado dentro del módulo administrativo.

Los pasos del recorrido deben seguir el orden real en el que el usuario utilizará la pantalla.

No explicar elementos que no estén visibles o que todavía no puedan utilizarse.

## 6. Botones

Los botones deben indicar claramente la acción que ejecutan.

Usar:

* Guardar cambios.
* Crear vendedor.
* Asignar boletas.
* Registrar venta.
* Confirmar pago.
* Volver.

Evitar botones genéricos cuando pueda existir confusión:

* Aceptar.
* Listo.
* Enviar.
* Continuar.

"Continuar" puede utilizarse cuando el siguiente paso sea evidente.

## 7. Mensajes de error

Los mensajes de error deben incluir:

1. Qué ocurrió.
2. Cómo puede solucionarlo el usuario.
3. Qué información se conservará, cuando sea importante.

Nunca culpar al usuario.

Usar:

"No pudimos guardar la venta. Revisa la conexión e inténtalo nuevamente. La información que escribiste seguirá aquí."

Evitar:

"Error 500."

"Operación inválida."

"Has ingresado datos incorrectos."

Cuando sea útil para soporte técnico, el código del error puede aparecer de forma secundaria, pero nunca debe reemplazar la explicación sencilla.

## 8. Confirmaciones y advertencias

Las confirmaciones deben explicar claramente la consecuencia de la acción.

Ejemplo:

**¿Quieres eliminar este vendedor?**

Ya no podrá ingresar a la aplicación. Las ventas que registró permanecerán guardadas.

Botones:

* Cancelar.
* Eliminar vendedor.

Evitar títulos genéricos como:

* ¿Estás seguro?
* Advertencia.
* Confirmar acción.

> **En este proyecto no se elimina nada.** El ejemplo de arriba ilustra la *estructura* correcta
> (título con la acción concreta + consecuencia + botones explícitos), no el verbo. Aquí el vendedor
> se **desactiva**, el cliente se **archiva** y el pago o la boleta se **anulan**. Ver Anexo C.

## 9. Estados vacíos

Una pantalla vacía debe explicar:

1. Qué aparecerá en ese lugar.
2. Por qué todavía no hay información.
3. Qué puede hacer el usuario.

Ejemplo:

**Aún no tienes vendedores**

Crea tu primer vendedor para comenzar a asignarle boletas.

Botón:

**Crear vendedor**

Evitar:

"No hay datos."

"Sin resultados."

## 10. Mensajes exitosos

Los mensajes de éxito deben confirmar claramente qué se completó.

Usar:

* "Vendedor creado correctamente."
* "Las boletas fueron asignadas."
* "La venta quedó registrada."
* "Los cambios fueron guardados."

Evitar:

* "Operación exitosa."
* "Proceso completado."
* "Éxito."

## 11. Formularios

Las etiquetas deben indicar exactamente qué información se necesita.

Cuando sea necesario, incluir un ejemplo breve.

Ejemplo:

**Nombre del comprador**

Ejemplo: María González

No utilizar el texto de ejemplo como reemplazo de la etiqueta del campo.

Cuando un dato sea obligatorio, indicarlo de manera consistente en toda la aplicación.

> En este proyecto la persona que compra se llama **cliente** en toda la interfaz, no «comprador»
> (Anexo A). El ejemplo de arriba enseña la regla de etiqueta frente a texto de ejemplo, no el
> término.

## 12. Textos relacionados con las boletas

Cuando se explique la asignación de boletas, debe aclararse que:

* Cada combinación es única.
* Una combinación asignada no puede asignarse a otro vendedor.
* El vendedor solo puede administrar las boletas que le fueron entregadas.
* Las acciones que no puedan deshacerse deben advertirse antes de confirmarlas.

Estas reglas deben explicarse únicamente cuando sean relevantes para la acción actual. No sobrecargar todas las pantallas con la misma información.

## 13. Longitud recomendada

Como referencia general:

* Títulos: entre 2 y 7 palabras.
* Botones: entre 1 y 4 palabras.
* Tooltips: una frase corta.
* Pasos del product tour: máximo dos frases.
* Errores: máximo tres frases breves.
* Confirmaciones: título, consecuencia y botones claros.

La claridad tiene prioridad sobre cumplir estrictamente un número de palabras.

## 14. Revisión obligatoria

Antes de finalizar cualquier cambio que incluya textos visibles, el agente debe comprobar:

* ¿Una persona con poca experiencia tecnológica puede entenderlo?
* ¿Explica claramente qué debe hacer?
* ¿Utiliza palabras comunes?
* ¿Mantiene un tono cálido y respetuoso?
* ¿Evita términos técnicos?
* ¿Conserva los nombres utilizados en otras pantallas?
* ¿Explica las consecuencias importantes?
* ¿El botón indica la acción real?
* ¿El mensaje ayuda al usuario a continuar?
* ¿El texto cabe correctamente en móvil?

Si alguna respuesta es "no", el texto debe corregirse antes de considerar terminada la tarea.

---

# Anexos del proyecto

Aplicación concreta de la guía a esta base de código. Añadidos al crear el documento (D-072); no
forman parte del texto normativo de las secciones 1 a 14, pero **son obligatorios igual**.

## Anexo A — Glosario canónico

Una función, un nombre. Si un texto nuevo necesita otro término, primero se cambia aquí.

| Concepto | Término en pantalla | Nunca usar |
|---|---|---|
| Sorteo que agrupa las boletas | **Rifa** | Sorteo, campaña, evento |
| Unidad que se vende | **Boleta** | Ticket, número, cupón |
| Sus dos números | **Número diario** y **número semanal**; en una rifa que los nombró de otro modo, los suyos (D-261) | Combinación diaria/semanal, cifra |
| Los números de la boleta de una rifa, cuando la rifa los define (D-261) | El **título** del número como rótulo —**«Número diario»**, **«Número mayor»**, y **«Número»** a secas si así lo llamó el dueño—; dentro de una frase, **«el número mayor»**; y entre comillas angulares cuando un aviso cita el nombre literal: «El número «Mayor» lleva exactamente 4 cifras» | Grupo, grupo de números, campo, slot, combinación |
| En el formulario de la rifa, cada uno de esos números | **Primer número** y **Segundo número**; la sección, **«Números de cada boleta»**; la pregunta, **«¿Cuántos números tiene cada boleta?»**, con **Uno** y **Dos** (D-261) | Grupo 1, grupo 2, cantidad de grupos, estructura |
| Cuántas cifras lleva un número | **Cifras**: «4 cifras (0000 a 9999)»; y en una línea, «Diario, de 4 cifras (0000 a 9999)» (D-261) | Dígitos, longitud, ancho, formato |
| Las boletas que ya existían y no tienen las cifras de su rifa | **Boletas sin el formato de esta rifa** (D-261) | Inválidas, corruptas, heredadas, legacy |
| Comparar las dos últimas cifras del resultado | **Últimas 2** en una columna estrecha; **Últimas dos cifras** donde cabe (D-261) | Terminación, cifras finales, dos cifras |
| Los dos, en **la columna de una tabla o en una tarjeta**, donde se escriben juntos | **Boleta**, con la leyenda **«Diario · Semanal»** debajo (D-130) | Dos columnas separadas; «Núm. diario» y «Núm. semanal», que ya no existen |
| Lo abonado de una boleta | **Abonado** | Pagado, recaudado, cobrado |
| Lo que falta por cobrar de una boleta, **en la columna de una tabla larga** | **Falta** (D-130) | Debe, pendiente, restante |
| Lo mismo, donde sí cabe el término entero: la ficha del cliente y el detalle | **Saldo pendiente**, o **Saldo** en una tarjeta de teléfono | Deuda, mora, pasivo |
| Qué parte del precio lleva abonada una boleta | **Progreso**, y el texto **«58 % abonado»** (D-130) | Avance, completitud, cumplimiento |
| La sección del panel del vendedor donde vive todo su dinero | **Estado de cobro** (D-171) | Resumen financiero, Cobranza, Finanzas |
| Las boletas que el vendedor puede vender o ya vendió | **Boletas activas** (D-172) | Total, boletas en total, inventario |
| Todas las boletas a su nombre, incluidas borradores, pendientes y anuladas | **Registradas** (D-172) | Total, histórico, acumuladas |
| Lo mismo en el panel administrativo, contando las de toda la organización | **Registradas** (D-182) | **Total de boletas**, que era su nombre y no sumaba con «Disponibles» y «Asignadas» |
| La sección del panel administrativo donde vivía el dinero de la organización | **Resumen de cobranza** (D-090). **Retirada en D-198**: el personal ya no ve dinero | Estado de cobro, que es la del vendedor y es otra cifra: la suya |
| El estado de pago de una boleta **en el portal administrativo** | **Pagada** o **Sin pagar**, y **«—»** si no se ha vendido (D-198) | Abonada, que es del vendedor y ahí delataría lo abonado |
| Lo mismo encabezando un recuento del personal | **Pagadas** y **Sin pagar** (D-198) | Abonadas, Con abonos |
| El reparto de las boletas vendidas por lo que llevan pagado, en el panel **del vendedor** (el administrativo lo tuvo de D-182 a D-198) | **Boletas vendidas según su pago** (D-171, D-182) | Cobranza, que además está prohibido como rótulo |
| Ahí, el grupo de boletas de las que NO ha entrado nada | **Sin pagos**, y su dinero **Deben** (D-171) | Sin pagar como rótulo de una cifra de dinero |
| Ahí, el grupo de boletas que ya abonaron una parte | **Con abonos**, y sus dos cifras **Todavía deben** y **Ya abonaron** (D-171) | Abonadas como rótulo de una cifra de dinero |
| Ahí, el dinero ya recibido y el que falta | **Ya cobraste** y **Falta cobrar** (D-171) | Recaudado, Por cobrar, Cartera |
| Ahí, qué parte del total vendido se lleva cobrada | **Avance del cobro** (D-171) | Cobranza, % recaudado, cumplimiento |
| Columna que contiene lo que se puede hacer con la fila | **Acción** si hay una sola; **Acciones** si abre un menú (D-114) | Dejar la columna sin encabezado |
| Identificador que genera el sistema | **Código interno** | ID, código de barras |
| La etiqueta del campo donde se escribe ese número | **Teléfono** | Móvil, contacto, número de contacto |
| Cómo se escribe un teléfono en un campo, y cómo se pone de ejemplo | **`300 123 4567`**, y **`+57 300 123 4567`** cuando el campo pide indicativo (D-184) | `3001234567` y `573001234567`, que era como se veían hasta el 2026-09-09 |
| Persona que compra | **Cliente** | Comprador, usuario, participante (salvo «cuenta de comprador», D-263: Anexo C) |
| La cuenta con la que alguien compra desde los catálogos, y ve sus boletas de todos los vendedores (D-263) | **Cuenta de comprador**; en sus propias pantallas, **«Tu cuenta»** y **«Mi cuenta»** | Perfil, usuario, «cuenta de cliente» —**cliente** es la ficha que cada vendedor tiene en su cartera, y es otra cosa— |
| Esa persona, vista por el vendedor en «Carritos» | **Quien la envió**, con su nombre | Comprador, usuario, solicitante |
| Lo elegido en un catálogo antes de enviarlo (D-263) | **Carrito**; la sección del vendedor que los recibe, **Carritos** —para el comprador, **solo** mientras elige y revisa: al continuar al pago es una **compra** (D-272)— | Cesta, bolsa, pedido, orden |
| Poner una boleta en el carrito | **Agregar al carrito**; ya puesta, **En tu carrito**; sacarla, **Quitar** | Reservar, apartar, comprar, seleccionar |
| Lo elegido, dentro del carrito de quien todavía no ingresó (D-266) | **Tu selección**: «Resumen de tu selección», «Tu selección está guardada en este navegador.» | Pedido, orden, compra, reserva |
| Los tres pasos de quien compra desde un catálogo | **Carrito · Tu cuenta · Pago** (D-266; el tercero decía «Enviar solicitud» hasta D-272), y el conjunto se anuncia «Pasos de tu compra». Orientan y no navegan | Checkout, proceso de pago, finalizar compra |
| Seguir desde ese carrito | **Crear cuenta y continuar** y **Ya tengo cuenta · Ingresar** (D-266) | Pagar, comprar, finalizar, «Registrarse» a secas |
| Volver a poner una boleta recién quitada | **Deshacer**, junto a «Quitaste la boleta 0102 / 2002.» (D-266) | Restaurar, recuperar, revertir |
| Volver al catálogo desde el carrito para agregar | **Elegir más boletas**; con el carrito vacío, **Elegir boletas** (D-266) | Seguir comprando, añadir más |
| El carrito ya enviado al vendedor | **Solicitud**, y su **referencia** —«SUE8ZBP»— para nombrarla por WhatsApp **Así lo lee el vendedor, en «Carritos». Para el comprador es una compra (D-272).** | Pedido, orden, compra, «reserva» como nombre del envío |
| El tiempo que quedan apartadas las boletas de una solicitud | **Reserva**: «Reservadas hasta las 5:25 p. m.», «Reserva vencida» | **Apartado**, que es lo que hace un vendedor en el inventario común (D-257); bloqueo, retención |
| Los cuatro estados de una solicitud | **Nueva · Atendida en parte · Reserva vencida · Atendida** (`BUYER_REQUEST_STATE_LABELS`) —los del **vendedor**; el comprador lee las seis etapas de su compra (D-272)— | Pendiente, procesada, cerrada, cancelada |
| Lo que el vendedor decide con cada boleta de una solicitud | **Asignar**, **Devolver al catálogo** y **Dejar pendiente** | Rechazar, cancelar, **liberar** —que deshace una venta (Anexo A)— |
| El bloque del detalle de una solicitud con las cuentas del vendedor (D-267) | **Cómo pagar**; cuando no invita a pagar, **Confirma antes de pagar**, **Parte de tu solicitud ya fue atendida** o **Tu solicitud ya fue atendida** **Sustituido en D-272 por la pantalla «Realiza tu pago».** | Checkout, pasarela, métodos de pago, «Pagar ahora», «Finalizar compra» |
| El número de Nequi o Daviplata, **en el portal del comprador** (D-267) | **Celular**, la palabra de ese portal (BR-Y03). El vendedor lo sigue escribiendo en su campo **«Teléfono»** | Móvil, contacto, «Teléfono» en las pantallas del comprador |
| Copiar el dato de destino de una cuenta (D-267) | **Copiar celular · Copiar número de cuenta · Copiar llave · Copiar identificador**; hecho, **«Celular copiado.»**, «Número de cuenta copiado.», «Llave copiada.», «Identificador copiado.» | Copiar cuenta, copiar datos, copiar al portapapeles, «Copiado» sin decir qué |
| Las ventas de un cliente de la cartera que el vendedor propone mostrarle a una cuenta de comprador | **Compras anteriores**; aceptar, **«Sí, son mis compras»**; rechazar, **«No son mías»** | Vincular, fusionar, unir cuentas, sincronizar |
| Una boleta que el comprador tuvo y ya no tiene —se liberó, cambió de cliente o se anuló— | **Ya no es tuya**; el filtro **«Mostrar»**, **«Mis boletas actuales»**, **«Historial de boletas»** y **«Todas»**, en ese orden (D-265; antes, «Las que tienes» y «Las que ya no son tuyas») | Vigente / no vigente —**vigente** es la palabra de un premio—, cancelada, perdida; y «historial» para las pagadas o las de una rifa terminada, que siguen siendo actuales |
| Los dos grupos del filtro «Estado» de «Mis solicitudes» | **Pendientes** —Nueva, Atendida en parte y Reserva vencida— y **Finalizadas** —Atendida—, con **«Todas»** delante (D-265). Cada tarjeta sigue diciendo su estado de los cuatro **Retirados en D-272:** «Mis solicitudes» ya no es una sección, y las compras se agrupan en «Compras en proceso» y «Compras cerradas hace poco». | «En curso», que dejaba fuera las vencidas; «Completadas», «Compradas» o «Pagadas»: finalizada es que cada boleta quedó asignada o devuelta, no que se compró |
| Lo que el comprador inicia al continuar al pago: sus boletas reservadas, a un vendedor (D-272) | **Compra**, y su **referencia** —«SMN28P2»—. Es la misma fila que el vendedor llama **solicitud** hasta P02 | En las pantallas del comprador: solicitud, pedido, orden, carrito —el **carrito** es solo lo que todavía está eligiendo— |
| Iniciar la compra desde el carrito (D-272) | **Continuar al pago**; mientras trabaja, **«Reservando tus boletas…»** | Enviar solicitud, Pagar, Comprar ahora, Finalizar compra |
| Las seis etapas de una compra, para el comprador (D-272) | **Pendiente de pago · Por confirmar · Compra confirmada · Requiere atención · Vencida · Cancelada** (`PURCHASE_STAGE_LABELS`) | Nueva, Atendida, Procesando, En validación, Rechazada, Aprobada |
| La pista corta de cada tarjeta de compra, junto a su etapa | **Falta tu pago · En revisión · Revisa tu pago · Lista · Cerrada** (D-272) | «Acción pendiente» y «En proceso», que no dicen qué hacer |
| Las compras que todavía no terminan, en «Mis boletas» | **Compras en proceso** (D-272) | Solicitudes pendientes, Pedidos, En curso |
| Las que terminaron sin boletas —vencidas o canceladas—, durante 7 días | **Compras cerradas hace poco** (D-272) | Historial, Rechazadas, Fallidas |
| Las boletas que el vendedor ya asignó al comprador | **Boletas confirmadas** (D-272) | Compradas, Mis números, Adquiridas |
| Las compras por atender, para el vendedor | **Ventas pendientes** (D-272, D-275: en pantalla desde P02; antes, «Carritos»); en la barra inferior del teléfono, **Ventas** | Pedidos, Órdenes, Bandeja, Carritos |
| La pantalla con el total y las cuentas del vendedor | **Realiza tu pago**, con **«Total de tu compra»** (D-279; «Total de la compra» hasta V2.2) y **«¿A dónde transfiero?»** (D-272) | Checkout, Pasarela, Pagar ahora, «Cómo pagar» —su nombre hasta D-272— |
| Avisar del pago y abrir WhatsApp con el mensaje | **Enviar comprobante por WhatsApp**; ya avisado, **Abrir WhatsApp otra vez**. Lo que quedó se dice **«Indicaste que realizaste un pago»** (D-272) | Ya pagué, Confirmar pago, Reportar pago, Pagado; y «enviado», que Rifas no sabe (BR-W08) |
| Escribirle al vendedor sin avisar de ningún pago | **Tengo una pregunta**; en una compra ya avisada, **Escribirle a {nombre}** (D-272) | Contactar, Soporte, Ayuda —la ayuda es otra cosa (P03)— |
| Salir de «Realiza tu pago» sin perder nada | **Continuar más tarde** (D-272) | Cancelar, Cerrar, Salir |
| Las tres etapas dibujadas de una compra | **Pago · Confirmación · Mis boletas**; el conjunto se anuncia **«Etapas de tu compra»** (D-272) | Paso 1, 2 y 3; Progreso |
| Lo que pasa con las boletas mientras el vendedor revisa un pago avisado | **«Tus boletas siguen protegidas mientras se revisa tu pago»**. **Reserva** queda para los minutos de antes de pagar (D-272) | Bloqueadas, retenidas, congeladas, «reserva extendida» |
| Ese plazo, en la ficha de la rifa | **Horas para revisar un pago** (D-272) | Tiempo de validación, SLA, ventana de revisión |
| Que el comprador deshaga una compra que aún no ha pagado | **Cancelar compra**; no hacerlo, **Conservar compra**; hecha, **Cancelada** (D-272) | Anular —es del personal y de boletas y pagos—, Eliminar, y «Cancelar» a secas en el botón que **cierra** el diálogo |
| Volver a pedir las boletas de una compra vencida | **Volver a intentarlo**; mientras trabaja, **«Revisando disponibilidad…»** (D-272) | Reactivar, Recuperar, Renovar la reserva |
| Avisar de un abono a una boleta ya confirmada | **Realizar un abono**; avisado, **«Indicaste un abono de esta boleta»** (D-272) | Pagar boleta, Abonar ahora, Registrar abono —registrar es del vendedor— |
| Cada boleta dentro de una compra | **Reservada · Sin reserva · Confirmada · No asignada** (D-272) | Pendiente, Rechazada, Aprobada |
| Las tres secciones del portal del comprador | **Comprar · Mis boletas · Mi cuenta** (D-272; antes, Mis boletas · Mis carritos · Mis solicitudes · Mi cuenta) | Inicio, Catálogo, Perfil, Pedidos |
| Persona que vende | **Vendedor** | Colaborador, usuario, asesor |
| Persona dueña de la organización | **Dueño** | Owner, propietario, titular |
| Persona con permisos administrativos | **Administrador** | Admin, gestor, supervisor |
| Empresa que opera las rifas | **Organización** | Cuenta, tenant, empresa |
| Pago parcial de una boleta | **Abono** | Cuota, adelanto, parcialidad |
| Que una boleta ya se pagó entera, escrito en la columna «Abono» de un archivo | **Cancelado** (D-129) | Completa, Completo, Pagada, Total, Saldada |
| Dinero que falta por cobrar | **Saldo pendiente** | Deuda, mora, pasivo |
| Valor de todas las boletas ya vendidas | **Total vendido** | Total a cobrar, total facturado, cartera |
| Lo que se vendió en unas fechas, mirado por fecha de venta | **Ventas por fecha** | Ventas del día, informe de ventas, cierre diario |
| Lo que llevan pagado **hoy** esas boletas | **Abonado** | Recaudado, cobrado, ingresos |
| Precio que la rifa fija para todas sus boletas | **Precio de la rifa** | Precio oficial, precio base, tarifa |
| Lo que debe el cliente por UNA boleta | **Precio de venta** | Precio personalizado, override, tarifa |
| Vender una boleta por debajo de ese precio | **Rebajar** el precio; la **rebaja** | Descuento, promoción, oferta, rebajar la boleta |
| Lo que gana el vendedor por cada boleta cobrada | **Ganancia** | Comisión, participación, utilidad |
| Que la ganancia suba según cuántas boletas lleve cobradas | **Ganancia por tramos**; cada escalón es un **tramo** | Comisión escalonada, niveles, rangos |
| Una cantidad igual por cada boleta, sin escalones | **Ganancia fija por boleta** | Tarifa plana, monto fijo, cuota |
| Volver a calcular lo ya cobrado con la ganancia nueva | **Recalcular** | Reprocesar, actualizar, recomputar |
| La lista de tramos que se ofrece al dar de alta a un vendedor | **Lista general** (de tramos) (D-237) | Plantilla, tabla por defecto, esquema, tabla de comisiones |
| Cada vez que se guarda esa lista | **Versión**: «Versión 3 · guardada el …», como la versión nueva de un premio (Anexo C) | Revisión, edición, actualización |
| Unos tramos escritos solo para una persona | **Tramos personalizados**; la acción, **Personalizar tramos**; volver, **Usar la lista general** (D-237) | Tramos propios en un botón, excepción, tabla especial, custom |
| Los que tiene un vendedor cuando no son la lista general vigente, en el cambio | **Sus tramos de ahora** (D-237) | Tramos actuales, anteriores, heredados |
| La regla que conservan los vendedores de antes | **La mitad del precio de cada boleta que cobre completa** (D-237) | 50 %, comisión del 50 %, mitad a secas |
| La sección de «Configuración» del personal con la lista general | **Ganancias de vendedores** (D-237) | Comisiones, tabla de comisiones, esquema de pago |
| La tarjeta de la ficha que dice cómo cobra un vendedor | **Cómo se le paga**; su botón, **Cambiar** (D-237) | Esquema, plan, modalidad; «Editar», que es «Editar datos» |
| Las boletas que suben de tramo a un jefe | **Tus boletas y las de tu equipo** (D-237) | Conteo agregado, volumen del equipo |
| Conjunto de vendedores a cargo de otro vendedor | **Equipo** | Red, grupo, downline, sucursal |
| Vendedor que pertenece al equipo de otro | **Vendedor** (a secas), o **integrante** del equipo | Sub-vendedor, hijo, subordinado, mini admin |
| Incorporar un vendedor a tu equipo | **Agregar vendedor** | Crear sub-vendedor, reclutar, vincular |
| Entregar boletas a un vendedor o a un cliente | **Asignar** | Adjudicar, vincular, ligar |
| Poner a otro cliente una boleta que se vendió a la persona equivocada | **Cambiar cliente** | Reasignar, transferir, reubicar, mover |
| El motivo que se escribe al hacerlo | **Motivo de la corrección** | Justificación, razón, observación |
| Deshacer la venta de una boleta que el cliente ya no quiere, y devolverla al inventario | **Liberar** la boleta; la **liberación** | Desasignar, devolver, revertir, cancelar la venta |
| Las boletas de una rifa que todavía no tiene ningún vendedor | **Inventario común** (D-257) | Bolsa, stock, pool, banco de boletas, inventario general |
| Crear todas las combinaciones de un rango de números diarios y otro de semanales | **Generar por rangos**; cada vez, una **generación** (D-257) | Autogenerar, crear masivamente, «lote», que es escribir los números en «Crear en lote» |
| Lo otro que ofrece «Crear en lote»: los números escritos a mano, hasta 1.000, para un vendedor | **Escribir los números** (D-257) | Manual, digitar, cargar |
| Los dos extremos de un rango | **Desde** y **Hasta**, dentro del título de cada número: «Número diario», «Número mayor» (D-261; antes, «Números diarios» y «Números semanales») | Inicio y fin, mínimo y máximo |
| Devolver al inventario común boletas que un vendedor tiene sin vender | **Recuperar al inventario común** (D-257) | Devolver, quitar, retirar, revocar |
| Tomar por un rato una boleta del inventario común para venderla | **Apartar**; el hecho, un **apartado** (D-257) | Reservar, separar, bloquear, tomar. En el catálogo **público** sigue prohibido: allí se **solicita** y no se aparta nada (Anexo C) |
| Una boleta del inventario común que nadie tiene apartada | **Libre** (D-257) | **Disponible**, que es el estado de cualquier boleta sin cliente; suelta, abierta |
| En el catálogo interno, una boleta que el vendedor no puede tomar —de otro vendedor, apartada por otro o vendida— | **No disponible** (D-257), sin decir de quién ni por qué | Ocupada, tomada, vendida, «de Carlos». En el catálogo **público** sigue siendo «tomado», solo en las cifras (Anexo C) |
| En el catálogo interno, las del propio vendedor y las que tiene apartadas | **En tus boletas** y **Apartada por ti** (D-257) | Mía, asignada, reservada |
| Lo mismo, visto por el personal | **Apartada por {nombre}**, y en el detalle **«… hasta las 3:40 p. m.»** (D-257) | Reservada por, bloqueada por |
| Los 30 minutos que se pueden pedir una vez | **Pedir 30 minutos más**; ya pedidos, **«Ya pediste los 30 minutos más.»** (D-257) | Extender, prorrogar, renovar, ampliar |
| Terminar un apartado antes de tiempo, sin vender | **Devolver** la boleta (D-257) | **Liberar**, que deshace una venta (Anexo C); soltar, cancelar el apartado |
| Cuántas boletas puede tener apartadas a la vez cada vendedor | **Cupo** (D-257) | Límite, cuota, máximo de reservas |
| La sección del vendedor con sus apartados vigentes | **Tus apartados** (D-257) | Mis reservas, separadas, en espera |
| La sección de la ficha de una rifa con la duración y el cupo | **Apartados de los vendedores** (D-257) | Reservas, configuración de bloqueos |
| Ahí, las boletas que los vendedores tienen sin vender | **Con vendedores, sin vender** (D-257): las tres cifras —«Libres», «Apartadas ahora» y esta— suman las «Disponibles» de la rifa | «Con vendedores» a secas, que también incluiría las vendidas |
| Desprendible que la boleta trae para el cliente | **Paz y salvo** | Recibo, comprobante, talón, colilla, ticket |
| Que el vendedor ya se lo dio en mano | **Paz y salvo entregado**; en una tabla o tarjeta estrecha, **Entregado** | Recibido, firmado, cerrado |
| Que todavía no | **Paz y salvo por entregar**; donde no cabe, **Por entregar** | Pendiente, sin entregar, debe |
| Quitar de circulación una boleta o un pago | **Anular** | Eliminar, borrar, cancelar |
| Borrar para siempre una boleta cargada por error, que nunca se vendió | **Eliminar** | Anular, cancelar, quitar |
| Marcar varias boletas para trabajar con todas a la vez | **Seleccionar** (el botón que lo enciende dice **«Seleccionar varias»**) | Marcar, elegir, tildar |
| Quitar el acceso a una persona | **Desactivar** | Eliminar, borrar, dar de baja |
| Sacar un cliente del listado sin perder su historial | **Archivar** | Eliminar, ocultar, borrar |
| Cuenta creada a la que su dueña todavía no ha entrado | **Invitación pendiente** | Pendiente de activación, sin confirmar, inactivo |
| Cuenta cuya dueña ya configuró su contraseña | **Cuenta activa** | Activado, confirmado, verificado |
| Correo con el enlace para crear la contraseña | **Invitación** | Enlace mágico, token, activación |
| Dejar el menú lateral en solo iconos, y devolverlo a su sitio | **Cerrar el menú** y **Abrir el menú** | Contraer, expandir, colapsar, plegar, minimizar |
| Decirle a una lista en qué orden salen sus filas, desde el teléfono | **Ordenar**; el control se nombra **«Ordenar las boletas»** y **«Ordenar los clientes»** (D-215) | Clasificar, organizar, filtrar —que es otra cosa: filtrar decide CUÁLES se ven, ordenar en qué orden— |
| Ahí, el orden con el que llega la lista si nadie pide otro | Se dice por **lo que hace**: **«Más recientes primero»** en boletas, **«Nombre, de la A a la Z»** en clientes (D-215) | «Predeterminado», «Por defecto», «Sin orden» — ninguno dice en qué orden van a salir |
| Ahí, hacia dónde ordena | Va **dentro de la misma frase**, detrás de una coma: **«, de mayor a menor»**, **«, de menor a mayor»**, **«, de más a menos»**, **«, de la A a la Z»**, **«, de la Z a la A»** (D-215) | «Ascendente» y «descendente», que son palabras de programa; y un botón suelto de sentido, que no puede acertar con todas las columnas a la vez |
| Ahí, el orden que pone la BÚSQUEDA en «Mis boletas», donde nadie pidió columna | **«Las que mejor coinciden»** (D-216) | «Relevancia», que es palabra de buscador; «Más recientes primero», que ahí es falso: buscando, la lista no sale por fecha |
| Ahí, un orden que la consulta SÍ aplica y el teléfono no ofrece —llegó de la pantalla grande o de un enlace guardado— | Se **describe**, no se esconde: **«Rifa, de la Z a la A»**, **«Vendedor, de la A a la Z»**, y un estado por su primera etiqueta, **«Estado de la boleta, primero Borrador»** (D-216). **Buscando, esa lista la ordena otra consulta y la primera es otra**: «primero **Asignada**», «Estado de pago, primero **Pagada**» (D-218) | Caer al orden por defecto, que anunciaría uno y enseñaría otro; y «de la A a la Z» para un estado, que se ordena por su lista de valores y no por el alfabeto |
| Lo mismo en «Boletas» del **personal**, donde la consulta compara los estados de otra forma | La etiqueta del estado que **de verdad sale primero ahí**: **«Estado de la boleta, primero Asignada»**, **«Estado de pago, primero Pagada»**, **«Paz y salvo, primero Por entregar»** (D-217). En el teléfono del personal se ofrecen solo **Boleta**, **Rifa** y **Vendedor** | Copiar la frase del vendedor, «primero Borrador», que ahí sería falsa; y cualquier opción de **cliente** o de **dinero**, que el personal no ve (D-198) |
| La frase del orden, cuando no cabe en una línea | **Baja a la segunda**, entera (D-165, D-217) | Recortarla con puntos suspensivos: «…primero Pendi…» no dice ningún orden |
| Poner la aplicación en la pantalla de inicio del teléfono | **Instalar** | Descargar, bajar la app, añadir acceso directo |
| El nombre bajo el icono, donde solo caben ~12 caracteres | **Rifas** | «Gestión de…», que es como quedaría el nombre completo |
| Resultado publicado por una lotería colombiana | **Resultado** (oficial) | Premio, ganador, extracto |
| Sitio que republica resultados sin ser la autoridad | **Fuente** (a secas, o «otra fuente») | Agregador, espejo, tercero |
| Que dos de esas fuentes digan el mismo número | **Verificado por 2 fuentes** | Consenso, validado, corroborado |
| El primer premio de esa lotería, cuatro dígitos | **Número mayor** | Combinación ganadora, primer premio, hit |
| Que una boleta coincida con ese resultado: con el número entero o, en un premio de tres cifras, con las tres últimas | **Coincidencia**, y se dice que la boleta **coincide con este resultado** (D-203, I-126) | Ganador, premio ganado, acierto oficial, «con este número» |
| La serie que a veces publica la lotería | **Serie informativa** | Serie ganadora |
| Sorteo de esa lotería, distinto de la rifa | **Sorteo** de la lotería X | No usar «sorteo» para la rifa |
| Que aún no hay hora oficial | **Horario por confirmar** | Pendiente de scrape, sin schedule |
| Estar sin internet | **Sin conexión** | Offline, desconectado, sin red |
| La pausa mientras se publica una actualización que no es compatible con la anterior | **Estamos actualizando Rifas**; volver a intentarlo, **Reintentar** (D-239) | Mantenimiento, fuera de servicio, caído, «error del servidor», «sistema no disponible» |
| Que la aplicación no pudo comprobar si alguien tiene acceso —un corte, un rechazo pasajero del servicio— | **«No pudimos comprobar tu acceso»**; volver a intentarlo, **Reintentar** (I-115, D-248) | «Tu cuenta está inactiva», que es otra cosa; «Permiso denegado», «Sesión inválida», «Error de autenticación» |
| Un formulario que todavía no funciona, mientras la página termina de cargar —los de acceso y de contraseña, y los de cliente, rifa y boleta— | **Preparando el formulario…**, en su propio botón (I-204, D-247, D-249) | Cargando, Espere, Inicializando |
| Lo mismo, con JavaScript desactivado en el navegador | «Este formulario necesita **JavaScript** y tu navegador lo tiene desactivado. Actívalo o abre Rifas en otro navegador.» (D-247) | «Habilita los scripts», «Navegador no compatible», «Error» |
| El ojo de un campo de contraseña, que deja ver lo escrito y lo vuelve a tapar | **Mostrar contraseña** y **Ocultar contraseña**, según lo que hará al pulsarlo (D-255). Con dos campos en la misma pantalla, cada ojo dice cuál: **Mostrar nueva contraseña** y **Mostrar confirmación de contraseña** (D-256) | Ver, revelar, desenmascarar, «Mostrar» a secas, que no dice qué |
| Código nuevo servido tras un despliegue | **Versión** | Build, actualización del sistema, parche |
| Página pública con los números de un vendedor | **Catálogo** | Vitrina, tienda, landing, micrositio |
| Su dirección, que el vendedor reparte | **Enlace** (público) | Link, URL, slug |
| Crear un enlace nuevo que rompe el anterior | **Generar un enlace nuevo** | Regenerar, rotar, refrescar |
| Encender o apagar el catálogo | **Publicar** / **dejar de publicar** | Activar, desactivar, habilitar |
| Que una boleta del catálogo ya la tiene alguien | **Tomado**, y **solo en las cifras**: «29 de 68 ya fueron tomados». Desde D-164 no existe como etiqueta, porque una boleta tomada no se publica | Vendido, ocupado, no disponible |
| La parte del catálogo que ya tiene dueño, en porcentaje | **Reservado** — es la palabra del porcentaje, **no un estado**: nada se aparta (D-164) | Vendido, apartado, comprometido |
| Pedirle una boleta al vendedor por WhatsApp | **Solicitar** | Reservar, apartar, comprar |
| Que el catálogo de un vendedor abre de verdad | **Activo** / **Inactivo** | Publicado, encendido, habilitado, en línea |
| Mandar el enlace por el menú del teléfono | **Compartir** | Enviar, difundir, propagar |
| Abrir la página pública para verla uno mismo | **Ver catálogo** | Previsualizar, ir al catálogo, abrir |
| La tarjeta del panel desde la que el vendedor lo reparte | **Comparte tu catálogo** (D-180) | «Mi catálogo público», que fue su título hasta el 2026-09-09 |
| La sección del panel del vendedor con las loterías | **Loterías** (D-180) | «Resultados y próxima lotería», que es el título del recuadro **completo** y sigue siéndolo |
| Ahí, el sorteo que va a jugarse y el que ya jugó | **Próxima** y **Último resultado** (D-180) | Próximo sorteo, Resultado más reciente |
| Ahí, cuántas boletas del vendedor coincidieron con ese resultado | **Sin coincidencias**, **1 boleta coincidió**, **N boletas coincidieron** (D-180) | Aciertos, ganadoras, premiadas |
| Desplegar dentro de una tarjeta lo que no cabe en ella | **Ver detalle**, y **Ocultar detalle** cuando está abierto (D-180) | Ver más, Expandir, Mostrar todo |
| Conversación de WhatsApp donde el vendedor reúne a sus clientes | **Grupo de WhatsApp**, o **tu grupo** (D-176) | Comunidad, canal, chat, lista de difusión |
| Su dirección de invitación, que el vendedor pega en la configuración | **Enlace del grupo de WhatsApp** | **Link**, que este mismo anexo ya prohíbe; URL, invitación |
| Pasarle ese enlace a un cliente recién registrado | **Invitar al grupo**; la **invitación** | Agregar al grupo, añadir, meter, vincular |
| El texto que acompaña al enlace | **Mensaje de invitación** | Plantilla, template, copy |
| El que trae la aplicación, y usa casi todo el mundo | **Mensaje predeterminado** | Mensaje por defecto, estándar, del sistema |
| El que escribe el propio vendedor | **Mi propio mensaje** (el interruptor dice «Usar mi propio mensaje») | Mensaje personalizado, custom |
| La pantalla del vendedor donde vive todo eso | **Configuración** | Ajustes, preferencias, settings |
| Dónde le consignan sus clientes a un vendedor | **Cuenta para recibir pagos**, y **cuenta** a secas cuando ya se está dentro de esa sección (D-188) | Cuenta de cobro, medio de pago, método de pago, datos bancarios |
| La pregunta que elige entre las tres formas | **¿Dónde recibes el pago?** | «Tipo de cuenta», que en Colombia significa otra cosa: ahorros o corriente |
| Las cinco formas que existen hoy, en este orden | **Nequi** · **Daviplata** · **Cuenta bancaria** · **Bre-B** · **Otros** (las dos últimas, D-209) | Billetera, transferencia, banco a secas, plataforma |
| El sistema de pagos inmediatos del Banco de la República | **Bre-B**, con su guion y esas mayúsculas | BreB, Bre B, BRE-B, Transfiya |
| El dato con el que se le paga a alguien por Bre-B, y la etiqueta de su campo | **Llave**; el campo dice **«Tu llave»** (D-209) | Alias, clave, código, usuario, «tu @» |
| La forma para cualquier otra manera de recibir pagos | **Otros** —también en la lista y en el mensaje: «Otros · 0012-AbC · Ana Torres»— (D-209) | Otro medio, otra plataforma, varios |
| Lo que se escribe en esa forma, y la etiqueta de su campo | **Número o identificador** (D-209) | Código, referencia, dato, cuenta |
| Ahorros o corriente | **Tipo de cuenta** | Clase, modalidad, naturaleza |
| A nombre de quién está la cuenta | **Titular** | Propietario, beneficiario, «Dueño», que es un rol |
| El nombre que el vendedor le pone para distinguirla de otra suya | **Nombre para reconocerla** | Etiqueta, alias, apodo, descripción |
| Sacar una cuenta del listado sin perderla | **Archivar** (el mismo verbo que un cliente) | Eliminar, borrar, desactivar, quitar |
| Devolver al listado una cuenta archivada | **Volver a usar** | Restaurar, reactivar, recuperar, desarchivar |
| Cambiar en qué orden salen las cuentas en el mensaje | **Subir** y **Bajar** | Reordenar, mover, arrastrar, priorizar |
| Mensaje semanal de cobro que la aplicación prepara a una hora elegida | **Recordatorio de pago**, o **recordatorio** | Alarma, aviso, notificación, programación |
| Que un recordatorio está sonando, que no, o que se guardó | **Activo** · **Pausado** · **Archivado** (`PAYMENT_REMINDER_STATUS_LABELS`, D-188) | Encendido, apagado, suspendido, detenido |
| Dejar de recibir un recordatorio sin perderlo, y volver | **Pausar** y **Reanudar** | Desactivar/activar, detener, apagar/encender |
| Cuándo suena | **Día** y **Hora** | Frecuencia, periodicidad, programación, horario |
| El bloque que la aplicación añade sola al final del mensaje. **Lo lee el CLIENTE**, así que le habla a él | **«Puedes pagar aquí:»** | «Tus cuentas», que dentro del mensaje el cliente leería como las suyas; y cualquier marcador tipo `{{cuentas}}`, prohibidos (BR-S07) |
| Ese mismo bloque, cuando se le explica al VENDEDOR qué se le va a añadir | **tus cuentas** | «El bloque», «la sección de cuentas» |
| Un recordatorio que ya venció y está esperando a que lo peguen en el grupo | **Para enviar ahora** (D-189) | Pendientes, cola, bandeja, tareas |
| Poner ese mensaje en el portapapeles del teléfono | **Copiar mensaje**; hecho, **«Mensaje copiado»** | Copiar al portapapeles, duplicar |
| Abrir el grupo de WhatsApp desde ahí | **Abrir grupo** | Ir a WhatsApp, enviar, compartir |
| Que el vendedor diga que ya lo mandó | **Marcar como atendido** | **Enviado**, **Entregado**, Completado, Listo — la aplicación no manda nada y no puede decir que sí (BR-S14, BR-W08) |
| Cuándo le tocaba a ese mensaje | **«Era para el …»** | Vencido, atrasado, caducado |
| Lo que sale en la campanita al entrar, y lo que sale en la pantalla del teléfono | **Aviso**, las dos cosas (D-190) | Notificación, alerta, push, mensaje |
| La sección donde se enciende ese segundo canal | **Avisos en este dispositivo** | Notificaciones push, suscripciones, alertas |
| Encenderlo y apagarlo en ESE teléfono | **Activar avisos** y **Dejar de recibir avisos** | Suscribirse/desuscribirse, registrar el dispositivo, permitir |
| Que el navegador o la persona dijeron que no | **Bloqueado** | Denegado, rechazado, prohibido |
| El teléfono o el computador concreto desde el que se entra | **Dispositivo**, o **este teléfono** cuando se le habla a alguien que está en uno | Terminal, cliente, endpoint, navegador (salvo cuando se habla del navegador de verdad) |
| La sección de «Configuración» con la imagen y el mensaje de los números mayores | **Resultados de la semana** (D-194) | Resumen semanal, boletín, sorteos de la semana |
| La semana que resume: de lunes a sábado, la última terminada | **Semana del 17 al 22 de agosto de 2026**; en la imagen, **17–22 AGO 2026** | Esta semana, semana actual |
| El PNG que se prepara para el grupo | **Imagen**, y su vista previa, **Imagen para compartir** | Flyer, póster, banner, arte, pieza |
| Mandarla con el menú del teléfono | **Compartir imagen** | Enviar imagen, publicar, difundir |
| Guardarla en el dispositivo | **Descargar imagen** | Bajar, exportar, guardar como |
| Abrir desde ahí el grupo del propio vendedor | **Abrir mi grupo** (D-194); en «Para enviar ahora» sigue siendo **Abrir grupo** | Ir al grupo, enviar al grupo |
| El número de Boyacá en la imagen | **Resultado semanal** | Premio semanal, ganador del sábado |
| Cuántos de los seis ya están confirmados | **«6 de 6 resultados»** | Completo, listo, 100 % |
| Lo que una rifa entrega a quien acierta | **Premio** (D-199) | Ganancia, plan, incentivo. Y ojo: **«premio» ya estaba prohibido para el resultado de una lotería**, que se llama **resultado** o **número mayor**. Son dos cosas distintas y las dos palabras se quedan como están |
| Las cuatro clases con las que se presenta un premio | **Premio principal** · **Diario** · **Semanal** · **Especial** | Categoría mayor, tipo, clase. Son **informativas**: no deciden con qué número ni con qué lotería juega (BR-J03) |
| Lo que se entrega: dinero o una cosa | **Premio en dinero** y **premio en especie** | Efectivo, físico, material, no monetario |
| Que un premio entregue una sola cosa, o varias entre las que se elige una | **Premio único** y **Alternativas a elegir** (D-201) | «El ganador elige», que usa la palabra prohibida de BR-L15; opciones, variantes, modalidades |
| Cada una de esas posibilidades | **Alternativa** | Opción, variante, premio (que ya es el conjunto) |
| Una alternativa que entrega una cosa **y** dinero | Se escriben las dos con «y»: **«Renault Alaskan 2023 y $20.000.000»** | «+», «más», «incluye» |
| Desde cuándo y hasta cuándo aplica un premio | **Vigencia**; en pantalla, **«Del 3 al 27 de noviembre»** o **«Solo el 21 de diciembre»** (D-201) | Vigente desde/hasta, período de validez, rango |
| Que dos premios jugarían el mismo día con la misma regla | **Conflicto**; el texto lo dice entero: «El premio «X» y el premio «Y» juegan el 21/12/2026 con el mismo número de la boleta, las mismas cifras y la misma lotería.» | Duplicado, choque, colisión, se suman |
| Con cuántas cifras juega | **4 cifras** en una columna estrecha; **Cuatro cifras** y **Últimas tres cifras** donde cabe entero (D-114) | Dígitos, exacto, aproximado, terminación |
| Con cuál de los dos números de la boleta juega | **Número diario** y **número semanal**, los de siempre | Campo, columna, tipo de número |
| Con qué lotería juega cada día | **Lotería correspondiente** (la del día) o el nombre de la fija: **la lotería de Boyacá** | Lotería automática, por defecto, según el día |
| Cada tramo de fechas del calendario de un premio | **Período**; el botón dice **«Agregar otro período»** | Ventana, rango, bloque, tramo |
| Las tres formas de escribir un período | **Una fecha** · **Del … al …** · **Ciertos días de la semana** (D-202) | Fecha única, rango, recurrencia, RRULE |
| Los tres pasos de crear una rifa | **Datos de la rifa** · **Premios** · **Revisar y activar** (D-202) | Asistente, wizard, configuración inicial |
| Salir del proceso sin terminarlo | **Guardar y terminar después** | Guardar borrador, salir, cancelar |
| Lo que la revisión dice cuando falta algo | **«Todavía no se puede activar»**, y debajo qué falta | Error, inválido, incompleto |
| Sacar un premio de los próximos sorteos sin perder su historial | **Archivar** (el mismo verbo que un cliente o una cuenta) | Eliminar, desactivar, cancelar, retirar |
| Devolverlo | **Restaurar** | Reactivar, recuperar, volver a activar |
| Un premio que sí aplica a los próximos sorteos | **Vigente** | Activo, que es lo que dice una cuenta de persona (BR-E14), y aquí se leería como otra cosa |
| Lo que pasa con un sorteo que ya se jugó cuando se cambia un premio | **Los próximos sorteos**; el que ya jugó **conserva las condiciones con las que se anunció** | Retroactivo, histórico, congelado |
| La lista de cambios de un premio | **Historial** (del premio) | **Versiones**, que en esta aplicación es el código nuevo servido tras un despliegue |
| La sección de los dos portales con los premios que ganaron los clientes | **Premios ganados** (D-208) | Premios entregados, premios pagados, ganadores, «Mis premios» |
| La fecha de un premio en ese historial: la del sorteo, no la de un registro ni la de una entrega | **Fecha del sorteo** | Fecha del premio, fecha de registro, fecha de entrega |
| El número de la boleta que participó en ese sorteo | **Jugó con** «Número diario 0046 · Cuatro cifras»; en la misma línea que «Jugó con», en minúscula | Acertó con, ganó con, «coincidió con este número» |
| Cuántas personas distintas tienen premio en lo que se está viendo | **Clientes con premio**, con «Cada cliente cuenta una vez» debajo | Ganadores, premiados |
| La suma de los importes que se conocen con certeza | **Total conocido en dinero**, con «No incluye lo que está pendiente de valorar» debajo | Total pagado, dinero entregado, desembolsado, total de premios |
| Un premio cuyo valor completo todavía no se sabe | **Valor pendiente**; el recuento, **Con valor pendiente** | Sin valor, por definir, «$0» |
| Un premio que el negocio reconoció sobre un sorteo que el sistema no podía premiar | **Reconocido por la organización** | Manual, declarado, importado, histórico |
| Las dos fechas del filtro de ese historial | **Sorteos desde** y **Sorteos hasta** | «Desde» y «Hasta» a secas, que ahí no dicen de qué fecha se trata |
| En el aviso de cobertura, un sorteo sin resultado o con el resultado en conflicto | **«con el resultado sin confirmar o por verificar»**; «por verificar» es la misma familia que «Requiere verificación» de la fila | «En revisión», «con problemas», «en conflicto» —que en premios ya nombra otra cosa— |
| Quien vendió, tiene premios en el historial y hoy tiene otro rol, en el desplegable «Vendedor» del personal | **«Nombre (ya no vende)»**, como **«Nombre (inactivo)»** para un vendedor desactivado (Etapa 3) | Exvendedor, ascendido, antiguo vendedor, «(administrador)» |
| El vendedor que tiene un equipo, visto por sus integrantes o por el personal | **Vendedor a cargo**: «Carlos es tu vendedor a cargo.», «Lo que entrega Luis Pérez lo confirma su vendedor a cargo, Carlos Ruiz.» (D-238, D-241) | Responsable, jefe, líder, superior, «vendedor padre», que es la palabra de la documentación |
| La sección donde se revisa y se confirma el dinero que los vendedores entregan en una rifa | **Cierre de cuentas**; la del vendedor, **Mi cierre de cuentas** (D-241) | Liquidación, cuadre, rendición de cuentas, conciliación |
| Lo que un vendedor tiene que entregar en una rifa, con lo que ya entregó | **Cuenta**, siempre con de quién es o con quién: «Cuenta de Carlos Ruiz», «Tu cuenta», «Cuentas con el dueño», «Cuentas con tu equipo» (D-241) | Liquidación, corte, estado de cuenta. Y «cuenta» a secas, que fuera del cierre es la de acceso (Cuenta activa) o la de recibir pagos (Anexo C) |
| Dar al dueño o al vendedor a cargo el dinero cobrado de las boletas | **Entregar**; el hecho, una **entrega**; solo una parte, **entrega parcial** (D-241) | Pagar, consignar, liquidar, rendir, y nunca **abonar**: el abono es del cliente |
| Lo que el dueño ya confirmó que le entregaron los vendedores en una rifa | **Recibido**; lo que todavía no, **Falta recibir** (D-241) | **Recaudado**, que es lo que pagan los clientes; cobrado, ingresado, en caja |
| Lo mismo visto por quien entrega | **Ya entregaste** y **Falta entregar**; el total, **Para entregar al dueño** o **Para entregar a Carlos** (D-241) | Debes, deuda, pendiente de pago |
| Lo ya recibido de una cuenta, en su recuadro | Al vendedor a cargo, **Ya recibiste**; al personal, **Recibido**, sin tuteo: es dinero de la organización y quien mira puede no ser quien lo recibió (D-241, D-182) | «Ya recibiste» en el portal administrativo, que es lo que decía la propuesta |
| Decir que ya se tiene el dinero en la mano | **Confirmar**: el botón que abre dice **Registrar recibido** y el que guarda, **Confirmar recibido** (D-241) | Aprobar, validar, aceptar, «marcar como pagado» |
| Lo que le queda a una cuenta por entregar, dentro del cierre | **Saldo** de la cuenta: «Saldo que quedará» (D-241) | Balance, deuda. Y **saldo pendiente**, que es lo que debe un cliente por una boleta y no aparece en el cierre |
| Cuando el vendedor pagó más de lo que debía entregar | **A favor del vendedor**; a él, **A tu favor** y **Te deben devolver**; al vendedor a cargo que devuelve, **Debes devolver a Ana**; al personal, **Falta devolver a Marta** (D-241, D-182) | Saldo negativo, crédito, sobrante |
| El dinero que se le regresa entonces | **Devolución**; la confirma quien la recibe: **Confirmar devolución recibida** (D-241) | Reembolso, reintegro. «Devolver» tampoco nombra liberar una boleta |
| Lo que queda para el dueño después de las ganancias de los vendedores | **Parte del dueño**; restados los premios, **Ganancia del dueño después de los premios** (D-241) | Utilidad, margen, lo de la casa |
| Lo que una cuenta suma o resta porque un integrante cambió de vendedor a cargo | **Movimientos por cambios de equipo** (D-241) | Ajustes, traslados, transferencias, correcciones |
| Que alguien ya le pagó el premio al cliente, registrado en el cierre | **Premio pagado**; registrarlo, **Registrar premio pagado**; la pregunta, **¿Quién lo pagó?** (D-241) | Entregado, desembolsado, liquidado. En «Premios ganados» **sigue sin escribirse «pagado»**: esa pantalla no lo sabe |
| Un premio ganado del que nadie ha dicho quién lo pagó | **Falta registrar quién lo pagó**; en la cuenta, el estado **Falta información** (D-241) | Pendiente de pago, sin pagar, impago |
| Guardar la foto de una cuenta que quedó en $0 | **Cerrar cuenta**; hecha, **Cerrada**; a punto de hacerse, **Por cerrar** (D-241) | Liquidar, saldar, finalizar. **No es cerrar la rifa**, y se dice: «Cerrar una cuenta no cierra la rifa.» |
| Que una cuenta cerrada ya no tiene las mismas cifras | **Cambió después del cierre**; el aviso, «Esta cuenta cambió después del cierre del …», con **Al cerrar** y **Ahora** (D-241) | Descuadrada, alterada, reabierta |

| La imagen con los números de un cliente que el vendedor le manda (D-268) | **Boleta promocional** | Afiche, póster, flyer, banner, tarjeta, «boleta» a secas —la boleta es la que se vende— |
| El diseño fijo del que nace (D-268) | **Plantilla**; la primera, **«Boleta morada»** | Tema, molde, formato, layout |
| Cada guardado de la boleta promocional de una rifa (D-268) | **Versión**: «Versión 3», siempre junto a «Boleta promocional», como la lista general (D-237) | Revisión, edición, copia |
| La versión que se usa para preparar las imágenes | **En uso** (insignia) y «La versión 3 quedó en uso.» | **Activa**, que es lo que dice una cuenta de persona (BR-E14); vigente, publicada, actual |
| Una versión que se usó y ya no está en uso | **Usada antes** | Archivada, vieja, inactiva |
| Ponerla en uso | **Activar**; el diálogo, «Activar la versión 3» y su botón «Activar versión» | Publicar, aplicar, usar |
| Crear otra copiando una | **Duplicar**; la nueva dice «Copia de la versión 2» | Clonar, copiar, guardar como |
| Los números inventados de la vista previa del Dueño | **Datos de ejemplo**, también dentro de la imagen: «DATOS DE EJEMPLO» | Maqueta, demo, prueba, ficticio |
| Guardar la imagen en el dispositivo | **Descargar imagen**; la del Dueño, **Descargar ejemplo** | Exportar, bajar, enviar, compartir —compartir es otra acción (D-269)— |
| Las tres imágenes que sube el Dueño | **Ilustración del premio mayor**, **Imagen de los premios diarios** e **Imagen de los premios semanales** | Recurso, asset, arte, foto del premio |
| Dentro de la imagen, las boletas del cliente | **«Tus números»**; con más de tres, «3 de tus 5 boletas» y «Tienes 2 boletas más.» | Tus boletas compradas, tus jugadas |
| Abrir la imagen y el mensaje para mandárselos al cliente (D-269) | ~~Preparar para compartir~~ **Sustituido en D-277**: **Compartir boletas con el cliente** (venta) y **Compartir boletas** (ficha); la tarjeta de la ficha conserva **«Boleta promocional»** | Generar, crear afiche, enviar boleta, «Ver boleta promocional», que era su nombre en la ficha hasta D-269 |
| Lo que se guardó al confirmar una solicitud, dicho arriba de la lista (D-269) | **Operación guardada**; repetida, **«Esta operación ya estaba guardada»** con «No se repitió nada: ni la venta ni el abono.» | Éxito, listo, procesado, «Pedido completado» |
| El texto que acompaña la imagen | **Mensaje para este envío**; volver al de siempre, **Volver al mensaje predeterminado** | Plantilla, mensaje global, texto por defecto |
| La dirección a «Mis boletas» que va al final del mensaje | **Enlace al portal** | Link, URL, acceso directo, «tu cuenta» |
| Mandar la imagen y el mensaje por el menú del teléfono | **Compartir imagen y mensaje**; si el teléfono no deja el texto, **Compartir imagen** | Enviar, enviar por WhatsApp, publicar |
| Abrir el chat del cliente con el mensaje escrito | **Abrir WhatsApp** | Enviar por WhatsApp, escribir al cliente, «Avisarle» |
| Volver a pedir la imagen | **Reintentar imagen** si falló; **Volver a preparar la imagen** si se quiere al día | Regenerar, recargar, refrescar |
| La primera etapa dibujada de una compra con el pago avisado y sin verificar (D-274) | **Pago reportado**; antes de avisar y ya confirmada, **Pago** | «Pago» a secas ya tachado, que se lee como verificado. Y sigue prohibido **«Reportar pago»** como botón: la acción es «Enviar comprobante por WhatsApp» |
| El bloque de «Por confirmar» que dice qué sigue (D-274) | **¿Qué sucede ahora?**, con «{vendedor} verificará tu pago. Cuando lo confirme, tus boletas aparecerán en Mis boletas y tu saldo se actualizará automáticamente.» y **«Por ahora, solo debes esperar su confirmación.»** | Próximos pasos, Estado, «Qué sigue» |
| La acción principal de «Por confirmar» (D-274) | **Volver a Mis boletas** | Continuar, Listo, Aceptar |
| El plazo de revisión, dicho al comprador (D-274) | **«Tus boletas están protegidas mientras se revisa tu pago. {vendedor} tiene plazo para revisarlo hasta el …»** | «protegidas hasta el…», que sugiere que después se liberan: no se liberan solas (BR-Y49) |
| Quitar el acceso a un vendedor por una urgencia (D-274) | **Suspender de inmediato**; el botón que guarda, **Suspender acceso**; hecho, **«Acceso suspendido.»** | Bloquear, banear, expulsar, dar de baja. **Desactivar** sigue siendo la salida normal |
| Una persona sin acceso con operaciones protegidas, en su ficha (D-274) | **«Suspendido · 2 operaciones por resolver»** | Bloqueado, congelado, «pendiente de liquidar» |
| Lo que impide desactivar a un vendedor, dicho al personal (D-274) | **«N compras con un pago por verificar»** y **«N abonos avisados sin registrar»**; en el mensaje de la base, **«operaciones con dinero por verificar»** | Deudas, pendientes financieros, y cualquier nombre, importe o referencia: el personal solo lee cantidades (BR-Y62) |
| El motivo que se escribe al suspender (D-274) | **Motivo de la suspensión**, con «Queda guardado en el historial de la organización.» | Justificación, causa, observación |
| La pantalla donde el vendedor atiende una compra (D-275) | **Confirmar venta**; cerrada, **Compra** | Solicitud, Detalle del pedido, Procesar |
| Lo que le toca al vendedor en cada etapa, junto a la insignia (D-275) | **«Avisó de su pago: revísalo»**, **«El plazo para revisarlo venció»**, **«Marcaste que no encuentras el pago»**, **«Esperando el pago del cliente»**. La etapa se sigue llamando como para el comprador | «Pago reportado», «Revisar pago» y «Esperando al cliente» como **estados**: son del prototipo y no están aprobados |
| Poner a cada boleta su precio de un toque (D-275) | **Marcar todas como pagadas** | Pago total, Liquidar, Saldar |
| Repartir un monto entre las boletas (D-275) | ~~Monto total recibido y Distribuir~~ **Sustituido en D-277** por **Repartir un pago** (fila de P02.1); hecho, «$150.000 repartidos entre 3 boletas.» | Prorratear, Aplicar, Asignar monto |
| Lo recibido por una boleta, en el editor (D-275) | ~~Recibido por la boleta 1234 / 5678~~ **Sustituido en D-277** por **Recibido hoy** (fila de P02.1); la sección se titula **Boletas de la compra** | Valor recibido —su nombre hasta P02—, Abono, Importe |
| Las tres cifras del editor (D-275) | **Valor de las boletas · Total recibido · Saldo pendiente** (D-277: «Saldo que queda» pasa a **Saldo pendiente**, el término del glosario) | Subtotal, Neto, Deuda |
| El botón que abre el resumen, y el que guarda (D-275) | **Revisar y confirmar** abre la revisión y **Confirmar venta** guarda; solo con devoluciones, **Revisar y devolver** y **Devolver boletas** (D-277; en P02, «Confirmar venta» y «Confirmar y guardar») | Revisar y guardar —su nombre hasta P02—, Procesar, Finalizar |
| El vendedor dice que no ve el dinero (D-275) | **No encuentro el pago**; al comprador, **«{vendedor} no encuentra tu pago. Revisa tu comprobante y vuelve a enviárselo.»** | Rechazar pago, Pago inválido, «No se encontró el pago» —pasivo y sin sujeto—, Disputa |
| Lo que se hace cuando no se puede confirmar (D-275) | **Opciones de la compra**; por boleta, **Asignar en esta venta · Dejar pendiente · Devolver al catálogo** | Excepciones, Incidencias, Más |
| Volver a mandar el comprobante de una compra marcada (D-275) | **Reenviar comprobante por WhatsApp** | Reintentar pago, Volver a pagar |
| Los abonos que un comprador avisó y el vendedor no ha registrado (D-275) | **Abonos por registrar** | Abonos pendientes —«pendiente» es el saldo—, Pagos por validar |
| Nada por atender (D-275) | **Todo al día** | Sin datos, Bandeja vacía |
| El contador de una opción del menú, dicho en voz alta (D-275) | **«2 por atender»**, después del nombre | Notificaciones, Pendientes, un número a secas |
| El cliente de una compra, resuelto solo (D-275) | **«Ya forma parte de tus clientes.»** y **«Se agregará a tus clientes al confirmar la venta.»**; la salida, **«¿Ya lo tienes como cliente?»** | Cliente existente / Cliente nuevo como interruptor; vincular, fusionar |
| El dinero recibido por UNA boleta, en el editor de P02.1 (D-277) | **Recibido hoy** en una venta y **Recibido en este abono** en un abono; se oye con la boleta: «Recibido hoy por la boleta 0301 / 3001» | Valor recibido, Abonar ahora, Monto, Importe |
| Poner en una boleta su precio o su saldo de un toque (D-277) | **Pago total** en una venta y **Pagar saldo** en un abono, dentro de la propia boleta. Para todas a la vez siguen **Marcar todas como pagadas** y **Pagar todos los saldos** | Liquidar, Saldar, «Pago total» para todas a la vez |
| Repartir un monto entre las boletas, en un formulario aparte (D-277) | **Repartir un pago**; el campo, **Monto a repartir**; lo que se ve antes, **Así se repartirá**; el botón, **Aplicar reparto** | Distribuir, Prorratear, Monto total recibido —sus nombres en P02— |
| La pantalla que se abre antes de guardar una venta o un abono (D-277) | **Revisa la venta** y **Revisa el abono**; volver sin guardar, **Volver a editar** | Revisa antes de confirmar —su nombre en P02—, Resumen, Verificar |
| El resultado de guardar (D-277) | **¡Venta confirmada!**, **Venta parcialmente confirmada**, **Boletas devueltas al catálogo** y **¡Abono registrado!**; sus cifras, **Dinero registrado** y **Saldo pendiente** | Operación guardada —su título en P02—, Éxito, Listo |
| Abrir la imagen y el mensaje para mandárselos al cliente (D-277) | **Compartir boletas con el cliente** después de confirmar y en una compra cerrada; **Compartir boletas** en la ficha del cliente; la pantalla, **Compartir boletas** | Preparar para compartir —su nombre hasta P02.1—, Enviar boletas |
| El mensaje entero, con el enlace, plegado bajo el campo (D-277) | **Ver mensaje final**; junto al campo, **«El enlace a sus boletas se añade automáticamente.»** | Vista previa, URL, Enlace al portal que se agrega —su rótulo hasta P02.1— |
| Quién es el cliente, arriba de la tarea (D-277) | **Cliente existente** o **Se agregará a tus clientes**, con la rifa: «Cliente existente · Rifa Navidad 2026»; tras guardar, **«Ya formaba parte de tus clientes.»** o **«Agregamos a {nombre} a tus clientes.»** | Cliente vinculado, Cliente nuevo como interruptor |
| Una boleta que no entra en la operación, en su insignia (D-277) | **Pendiente** y **Por devolver** | Excluida, Omitida, Rechazada |
| La flecha de volver de una tarea, en su nombre accesible y su globo (D-278) | **Volver a Ventas pendientes**, **Volver a la boleta**, **Volver al cliente**, **Volver a Mis pagos**, **Volver al panel**, **Volver a la venta confirmada**, **Volver a la compra** | «Volver» a secas en una tarea, «Atrás», «Regresar»; y un enlace de texto «← Ventas pendientes» encima del título (BR-X09) |
| Las tres etapas de una compra desde un catálogo, con sesión y sin ella (D-279) | **Selección · Tu cuenta · Pago**; el conjunto se anuncia «Pasos de tu compra»; uno satisfecho se oye «…, completado» | Carrito · Tu cuenta · Pago —sus nombres desde D-266—, Checkout, Paso 1 |
| Lo elegido antes de pagar, como título del primer paso (D-279) | **Tu selección**, con «Revisa tus números antes de continuar.» | Tu carrito —su título hasta D-279—, Pedido |
| Seguir del primer paso sin sesión (D-279) | **Continuar**; con sesión, **Continuar al pago** | Crear cuenta y continuar —su texto hasta D-279—, Siguiente |
| Las dos maneras de seguir en «Tu cuenta» (D-279) | **Iniciar sesión** («Ya tengo una cuenta») y **Crear una cuenta** («Es mi primera compra»), bajo «¿Cómo quieres continuar?» | Ingresar —es el botón de la página de ingreso—, Registrarse, Login |
| La cuenta lista dentro del checkout (D-279) | **¡Tu cuenta está lista!** o **¡Cuenta activada!**, con «Hola, {nombre}. Conservamos tus boletas. Ya puedes continuar con tu compra.» y «Tu reserva comenzará al continuar.» | Bienvenido, Éxito, «Ya puedes comprar» |
| Esperar la activación (D-279) | **Revisa tu correo**, con el correo enmascarado («da•••@correo.com»), **Ya activé mi cuenta**, **Reenviar correo**, **Cambiar correo** | Verifica tu email, Simular activación, «Te enviamos el correo» —no se sabe si salió— |
| Quien compra, en el resumen (D-279) | **Comprando como {primer nombre}** · **Sesión iniciada** | Usuario, Cliente, Logueado |
| El dinero de UNA boleta en el editor, desde V2.2 (D-279) | **Dinero recibido por esta boleta** (venta) y **¿Cuánto recibiste en este abono?** (abono); se oyen con «(boleta 0301 / 3001)» | Recibido hoy y Recibido en este abono, sus rótulos de D-277 |
| La situación de HOY de una boleta en un abono (D-279) | **Abonado hasta hoy** y **Saldo actual**, juntos en una superficie | Abonado anteriormente —su nombre en D-277—, Pagado, Historial |
| Lo que QUEDARÍA al confirmar, bajo el campo (D-279) | **Quedará pendiente** (venta), **Saldo después del abono** (abono), **Pago completo** y **Quedará pagada** | Saldo pendiente bajo el campo —es la cifra del resumen—, Saldo final, Restante |
| Las opciones de una boleta en una venta (D-279) | **Opciones de la boleta**, «¿Qué quieres hacer con esta boleta?»: **Asignar al cliente**, **Dejar pendiente**, **Devolver al catálogo**, **Editar precio** | Asignar en esta venta —su texto hasta D-279—, Excluir, Liberar |
| El panel temporal de una compra (D-279) | **Reserva temporal** («Vence en 12 min»), **Plazo de revisión** («Quedan 23 h 42 min»), **Boletas protegidas**, **Pago no encontrado**, y la fecha: «Confirmada el …», «Venció el …», «Cancelada el …» | «Tus boletas se liberarán en …» —el plazo de revisión no libera nada—, Expira, Caduca |
| La fecha de la compra en su encabezado (D-279) | **«3 boletas · Compra del 30 nov 2026, 9:45 a. m.»** | Creada el, Fecha de registro, Solicitud del |
| Salir de una venta o un abono con lo escrito sin guardar (D-278) | El aviso: **Salir sin confirmar la venta** / **Salir sin registrar el abono**, con «Lo que escribiste todavía no se ha guardado. Si sales ahora, se pierde.»; los botones, **Seguir editando** y **Salir sin guardar** | «¿Estás seguro?», «Descartar cambios», «Cancelar» —que en este diálogo no dice si se queda o se va— |
| Lo que se abre desde la campana, en los portales internos y en el del comprador (D-281) | **Novedades**; cada una es un **aviso**; sin leer, **«Novedades: 2 sin leer»**; marcarlas, **Marcar como leídas** | Notificaciones, alertas, bandeja de entrada, mensajes |
| El aviso al vendedor de una compra recién iniciada (D-281) | **«{Cliente} inició una compra de 2 boletas…»**, con **«Todavía no ha avisado de un pago.»** | «te envió una solicitud» —su texto hasta P03—, pedido, orden |
| El aviso al vendedor de un abono avisado (D-281) | **«{Cliente} reportó un nuevo abono a la boleta …»** | «abonó», «pagó», «envió un abono»: no se sabe |
| El aviso al vendedor cuando vence su plazo para revisar un pago (D-281) | **«Tienes una compra pendiente de revisar: venció el plazo para revisar el pago que indicó {Cliente}…»**; el segundo, **«Recordatorio: la compra de {Cliente} sigue pendiente de revisar.»** | «lleva más de un día» —falso con otro plazo—, «devuélvelas», vencida, atrasada |
| El aviso al vendedor a cargo o al personal de lo que nadie resuelve (D-281) | **«{Vendedor} tiene 3 compras que requieren atención. Pídele que las revise.»** | Cualquier nombre de cliente, referencia o importe; «incidencias», «casos» |
| Los avisos del comprador (D-281) | **«¡Tu compra fue confirmada! Ya puedes consultar tus boletas y pagos.»** · **«{Vendedor} confirmó 2 boletas de las 3 de tu compra. 1 sigue en proceso.»** · **«{Vendedor} registró un abono a tu boleta …»** · **«Tu boleta … quedó pagada.»** · **«{Vendedor} necesita revisar tu pago…»** | Importes, teléfonos o cuentas dentro del aviso; «tu vendedora»; «pago recibido» |
| Que una pantalla se actualizó sola, dicho a quien no la ve (D-280) | **«La información de esta pantalla se actualizó.»** (solo para el lector de pantalla) | Sincronizado, refrescado, recargado; cualquier diálogo |
| Un cambio que llega con algo escrito sin guardar (D-280) | **«Esta compra cambió»** y **«Los saldos cambiaron»**, con **Actualizar ahora** | Conflicto, colisión, «versión desactualizada», Recargar |
| El control que abre una explicación (D-282) | **Ayuda**, con su tema en el nombre accesible —«Ayuda: cómo confirmar la venta»—; la página que las reúne, **Ayuda**; el enlace a ella, **Ver toda la ayuda**; dentro de una ayuda, **Ver más ayuda de esta pantalla** | Soporte, FAQ, Tutorial, Centro de ayuda como rótulo, «?» a secas, Info |
| Una recomendación breve que se puede descartar (D-282) | Se oye como **«Sugerencia: …»**; se descarta con **Entendido** | Tip, consejo, truco, «No volver a mostrar», Cerrar |
| En «Compra confirmada», el dinero de cada boleta (D-281) | **Pagada · Abonada · Sin pagar**, **«Falta $70.000»** junto a la que no está pagada y **Saldo pendiente** de la compra | «Confirmada» a secas cuando la compra ya terminó; Debe, Restante |
| Un abono igual a uno registrado hace unos minutos (D-286) | La pregunta **«¿Es un nuevo abono?»**, con «Hace unos minutos registraste un abono de $20.000 para Ana Torres.», cada boleta, «Registrado el … a las …» y **«Si es el mismo dinero, no lo registres otra vez: ya está guardado.»**; los botones **Registrar otro abono** y **Ver abono anterior** | ¿Estás seguro?, Duplicado, Abono repetido, «Error: ya existe» |
| Lo que se elige en una boleta con el pago avisado, en vez de devolverla (D-287) | **Resolver sin venta**; su pregunta, **«¿Qué pasó con el dinero de esta boleta?»** | Rechazar, Anular, Cancelar la venta, «Devolver al catálogo» —que con el pago avisado ya no se ofrece— |
| Que un vendedor sin acceso deje sus clientes y boletas a otro vendedor (V2-P-15, D-292) | **Pasar sus boletas a otro vendedor**: el botón de la ficha y el título de la pantalla; la revisión, **«Revisa antes de pasar las boletas»**; el resultado, **«Las boletas pasaron a {vendedor}»** | Reasignar, transferir, mover, cartera; «traspaso» solo en documentos |
| Lo protegido de ese vendedor, que se resuelve antes (D-292) | **Compras por resolver**. Una compra: **Mantener pendiente**, **Cerrar sin venta** o **Confirmar compra**. Un abono avisado: **Mantener pendiente**, **Cerrar el aviso sin abono** o **Registrar el abono** | Liberar, rechazar, aprobar, anular |
| Los grupos de boletas que pueden pasar (D-292) | **Vendidas sin abono**, **Abonadas**, **Pagadas** y **Sin vender** | Pendientes, parciales, liquidadas |
| Para quien recibe, un cliente o una boleta que llegó de otro vendedor (D-292) | **Viene de otro vendedor** (el aviso de la ficha) y **Recibida de otro vendedor** (la marca de la boleta) | Heredado, transferido, reasignado: «heredada» solo en documentos |
| Lo abonado a una boleta antes de que la atendiera quien la recibió (D-292) | **Abonado antes de que la atendieras: {valor}**, siempre como suma | Abonos del vendedor anterior, abonos de {nombre} |
| Las pagadas que vendió otro y cuyo cliente atiende quien las recibió (D-292) | **Boletas pagadas que atiendes** | Boletas transferidas, contactos |
| Las cinco respuestas (D-287) | **No encontré el pago** · **El comprobante no es válido** · **Acordamos cancelarla** · **Recibí dinero y lo voy a devolver** · **Ya devolví el dinero** | Pago rechazado, Comprobante falso, Reembolso, Reintegro |
| La confirmación de cada respuesta, una sola casilla (V2-D-93) | **«Revisé mis cuentas y no encontré dinero de esta compra»** (no encontré el pago, comprobante no válido), **«No recibí dinero por esta boleta»** (cancelación acordada) y **«Revisé mis cuentas y el dinero sí llegó»** (lo voy a devolver) | Dos casillas que dicen lo mismo; «Confirmo», «Acepto», «Declaro» |
| El dinero de una boleta que el vendedor recibió y va a devolver (D-287) | **Devolución de dinero pendiente**; al comprador, «… indicó que te devolverá el dinero de esta boleta. Sigue protegida hasta que confirme la devolución.» | Reembolso pendiente, saldo a favor, «crédito» |
| Confirmarla (D-287) | **Confirmar que devolviste el dinero** en el menú y como título del diálogo (V2-D-93), y **Confirmar devolución** en su botón, con **«Cómo devolviste el dinero»** (medio y referencia) como único campo | Reembolsar, Marcar reembolsado, Liquidar |
| Los avisos del comprador en el teléfono (D-288) | Genéricos: **«Tu compra fue confirmada»**, **«Hay novedades en tu compra»**, **«Hay novedades en tus boletas»**, **«Tu compra necesita atención»**, **«Tu compra cambió»**, cada uno con «Abre Rifas para …» | Valores, nombres, «pagada», «abono de $…», el vendedor |

**«Rebaja», no «descuento» (D-099).** Un vendedor puede vender una boleta más barata, y en pantalla
eso se llama **rebajar**: «Puedes rebajarlo hasta $60.000», «rebaja de $20.000». *Descuento* se evita
porque en una rifa suena a promoción del negocio —algo que la empresa ofrece a todo el mundo— y esto
es exactamente lo contrario: un trato que hace **una** persona con **un** cliente y que **paga de su
propia ganancia**. Esa consecuencia se dice siempre que aparezca la casilla; es lo único que quien la
usa no puede deducir mirando la pantalla. Y una venta al precio normal **no** menciona la rebaja:
anunciar «rebaja de $0» es ruido en la pantalla que más se usa.

**Un teléfono se escribe con separadores, y el ejemplo del campo también** (D-184). Los tres campos
de teléfono muestran **`300 123 4567`** mientras se escribe, y **`+57 300 123 4567`** cuando lleva
indicativo. Eso cambia dos cosas de redacción y ninguna más:

* el **texto de ejemplo** es ese mismo formato —`3001234567` ya no se escribe en ninguna parte—, y
  vive una sola vez, en `lib/phone.ts`, para que las tres pantallas no lo copien;
* la etiqueta sigue siendo **«Teléfono»**, y la explicación del WhatsApp del catálogo sigue diciendo
  lo mismo, porque sigue siendo verdad: con diez cifras se le añade el 57.

**Donde el teléfono se LEE no cambia nada** —la tabla de clientes, la ficha, el CSV, el catálogo—:
ahí se muestra el dato guardado tal como está. Un texto que prometa que todos los teléfonos se ven
con separadores estaría mintiendo: en la base conviven los formatos de antes.

**Y ningún texto puede sugerir que ver un teléfono lo cambia.** No lo cambia: abrir un formulario,
cerrarlo o corregir el alias dejan el teléfono exactamente como estaba. Solo se guarda la forma nueva
cuando la persona edita el campo.

**Lo que se ve corto puede oírse entero** (D-114, y antes D-111). Cuando una palabra no cabe —«Núm.
diario» en el encabezado de una tabla, «1 de 5» en la paginación—, se abrevia **lo visible** y la
palabra completa viaja en un `sr-only`, que sí cuenta para el nombre accesible. Nunca se resuelve
recortando el término para todo el mundo: quien escucha la pantalla oiría «num punto diario» en cada
una de las veinticinco filas.

> El ejemplo de «Núm. diario» es **histórico**: esa columna dejó de existir en D-130, donde los dos
> números se juntaron en una sola llamada «Boleta» —que cabe entera— con la leyenda «Diario ·
> Semanal» debajo. La regla sigue vigente tal cual, y la paginación la sigue aplicando con «1 de 5».

**Cómo se nombra una boleta en pantalla:** por sus **números**, «1234 / 5678» (BR-N11); la de una rifa de un solo
número, por ese número, «387», sin «/» ni hueco (D-261). El
**código interno** es información administrativa: aparece solo dentro del detalle de la boleta y
nunca se ofrece como forma de buscar. Un texto que diga «busca por código» está mal.

**Los números se llaman como los llamó la rifa** (D-261). El dueño decide al crear la rifa si cada boleta lleva uno o
dos números, cómo se llama cada uno y cuántas cifras tiene. A partir de ahí la pantalla no inventa nombres: usa los
suyos. Tres formas, según dónde va el nombre, y las tres salen de `lib/ticket-number-format.ts`:

| Dónde | Cómo se escribe | Ejemplo |
|---|---|---|
| Rótulo de un campo, una caja, una columna o un desplegable | El título | «Número diario», «Número mayor», «Número» |
| Dentro de una frase | En minúscula, con «número» delante | «el número mayor», «del número semanal» |
| Un aviso que cita el nombre literal | Entre comillas angulares | «El número «Seco» lleva exactamente 2 cifras, y 123 tiene 3.» |
| La leyenda de una lista y las tarjetas | Los nombres a secas, en orden (D-130) | «Diario · Semanal», «Mayor · Seco» |

La rifa de siempre suena **exactamente igual que antes**: se llama «Diario» y «Semanal», y sus títulos son «Número
diario» y «Número semanal». **«Grupo» es la palabra de la documentación, no de la pantalla**: el formulario dice
«Primer número» y «Segundo número».

**Antes de crear la rifa se resume y se dice que no cambia después.** Es lo único que el dueño no puede deducir del
formulario, y es definitivo. El diálogo se titula **«Revisa los números de la boleta»**, enumera cada número
—«Mayor, de 4 cifras (0000 a 9999)»— y dice la consecuencia: «Después de crear la rifa no podrás cambiar cuántos
números tiene cada boleta, sus nombres ni sus cifras.». Los botones son **«Crear rifa»** y **«Volver»**. En la
edición, la sección se lee y lo dice: «Los números de una rifa no se cambian después de crearla.»

**Un error de cifras dice qué escribir.** «El número «Número» lleva exactamente 3 cifras: escribe 007.» y no «formato
inválido»: los ceros de delante cuentan y **nada se rellena solo** (BR-N03), así que la salida es escribirlos. Con más
cifras de las que caben, la frase dice cuántas tiene lo escrito. Son **las mismas frases en la pantalla y en la base**.

**El generador dice el ancho con el número de la rifa**, porque es lo único que no se ve en el campo: «Cada número sale
con las cifras de la rifa: «Diario» tiene 4, así que del 0 al 5 crea 0000, 0001, … 0005.». La vista previa enseña el
**formato final**, con los ceros puestos.

**El importador conserva las columnas del Excel de siempre.** En la rifa de siempre siguen siendo **«Premio semanal»** y
**«Premio diario»** —son los nombres de las columnas del archivo, no términos de pantalla—; en otra rifa, los nombres
de sus números.

**Las boletas que ya existían fuera de formato se explican sin culpar a nadie.** El personal lee, en la ficha de la
rifa, «Boletas sin el formato de esta rifa» y «Se crearon antes de que la rifa tuviera sus números definidos y no se
cambiaron: no se pueden aprobar ni vender hasta que se corrijan.», con la salida: abrir cada una para corregir sus
números o, si nunca se vendió, eliminarla. Quien intenta venderla lee cuál es y por qué.

**Nombrar una boleta y titular una pantalla no son lo mismo** (D-126). El encabezado del detalle de
una boleta dice **«Detalle boleta»**, a secas, en los dos portales. Decía «4593 / 8868» con
«R001 — Rifa Navidad 2026» debajo, y las tres cosas volvían a salir a un dedo de distancia: los dos
números, en las cajas grandes de la tarjeta siguiente. Un título repite dónde estás; no hace falta
que además identifique el registro que ya se está mirando. Los números siguen nombrando la boleta
**donde sí hace falta nombrarla** —el listado, el diálogo de venta, el aviso de éxito, la etiqueta
del enlace que la abre—, así que BR-N11 no se toca. La **rifa** bajó al contenido: al vendedor, en
«Detalles de la boleta»; al portal administrativo, junto a «Vendedor», que es donde sí distingue
algo.

**En «Boletas» hay UN buscador, y encuentra dos cosas** (BR-N13, D-100). Desde el 2026-08-21 el mismo
campo acepta el número de la boleta **o** el nombre del cliente que la tiene. Los textos que lo
rodean tienen que nombrar las dos, siempre en este orden —primero la boleta, porque seguimos en
«Boletas»—: «Número de boleta o cliente». Lo que **no** se debe escribir es un texto que obligue a
elegir («¿buscar por boleta o por cliente?»): la aplicación lo distingue sola, y hacer esa pregunta
devuelve al usuario justo el trabajo que se le quitó. Tampoco se anuncia que se busca «por cliente»
como si fuera otro modo: es el mismo buscador.

Si alguien escribe **más de cuatro cifras** —normalmente, copiando un código interno—, se le dice lo
que de verdad está pasando: «Los números de una boleta tienen 4 cifras como máximo. Con más cifras
buscamos el teléfono del cliente». Un resultado que la persona no sabe explicar parece un fallo.

**En el portal administrativo ese mismo buscador encuentra solo números** (D-198, BR-Q05). El personal
no ve clientes, así que ahí se dice lo que sí sirve y nada más: con letras, **«Escribe solo uno de los
números de la boleta.»** —hasta D-261 decía «el número diario o el semanal», que en una rifa con otros nombres
sería falso—; con más de cuatro cifras, **«Los números de una boleta tienen 4
cifras como máximo.»**, sin la segunda frase del vendedor, porque ahí no se busca ningún teléfono.
**Nunca se escribe «ese cliente no existe»** ni nada que cambie según el nombre buscado: un nombre real
y uno inventado tienen que recibir exactamente la misma respuesta.

**Anular no es eliminar, y los textos no pueden mezclarlos** (BR-B05, D-084). **Anular** retira de
circulación una boleta que existió: se queda en la lista, marcada como Anulada, y su combinación de
números no vuelve a estar libre. **Eliminar** borra una boleta que nunca debió existir —una
importación equivocada, números tecleados por error— y libera sus números. Solo se puede eliminar lo
que todavía no se vendió ni tiene abonos; en cuanto una boleta entra en la operación, la única salida
es anularla. Un texto que ofrezca «eliminar» donde lo correcto es anular está mal, y al revés
también.

**Roles en el habla del usuario:** dentro del código y de la documentación técnica se usan `owner`,
`admin` y `seller`. En pantalla son siempre **Dueño**, **Administrador** y **Vendedor**.

**En el teléfono cada boleta es una tarjeta, y ahí se dicen dos cosas más** (D-107). La lista
del móvil dejó de ser una tabla encogida, así que perdió los encabezados de columna que decían cuál
número era cuál. En su lugar, bajo los dos números va la leyenda **«Diario · Semanal»**: son los
términos del glosario, en el mismo orden en que aparecen las cifras, y solo se escribe cuando la
boleta tiene los dos. La otra es **«Sin cliente»**, para una boleta que todavía nadie compró: la
tabla ahí pintaba una raya, y una raya no dice que esa boleta se puede vender. El precio, en cambio,
**se calla** cuando no hay venta: la insignia «Disponible» ya lo explica, y un «—» en el sitio más
visible de la tarjeta es ruido.

**«Filtros», y entre paréntesis cuántos hay puestos** (D-107). En el teléfono los desplegables viven
detrás de ese botón, que dice **«Filtros»** cuando no hay ninguno y **«Filtros (2)»** cuando hay dos.
Se cuentan los filtros, **nunca la búsqueda**: lo que se escribió se está viendo en su campo, justo
encima, y sumarlo al paréntesis haría que el número no cuadrara con lo que hay dentro de la hoja.
Dentro, además de los filtros, hay dos salidas: **«Limpiar filtros»**, que los quita y cierra —quien
vacía quiere ver la lista entera—, y **«Ver las boletas»**, que solo cierra. Ninguna de las dos dice
«Aceptar» ni «Listo» (§6).

**El botón que enciende la selección dice «Seleccionar varias»** (D-108). No «Seleccionar», que
suena a marcar *esta* boleta, ni «Seleccionar boletas», que nombra lo que ya se está mirando: estamos
en «Boletas» y esa palabra no añade nada. Lo que hay que decir es que a partir de ese toque se pueden
marcar **varias** para actuar sobre todas a la vez. Cuando el modo está encendido, el mismo botón
dice **«Cancelar»** —salir descarta lo marcado— y no debe confundirse con **«Limpiar selección»**,
que vacía lo marcado **sin** salir del modo.

**«Cerrar el menú», no «Contraer»** (D-131). El botón de la barra lateral hace algo que se ve al
instante —los nombres se van, quedan los iconos—, así que el texto no tiene que describir la mecánica,
solo nombrar la acción. *Contraer*, *colapsar* y *plegar* son palabras de programa de diseño; abrir y
cerrar las usa todo el mundo. El mismo botón dice lo contrario según cómo esté, nunca las dos cosas a
la vez.

**Dos textos, y el botón siempre hace algo** (D-132). Cuando la ventana es tan estrecha que el menú no
cabe abierto, el botón **lo abre encima del contenido**, flotando; ya no se queda inerte con un globo
que se disculpa. Y el texto no cambia por eso: la acción es la misma —abrir el menú— y se llama igual
empuje el contenido o flote sobre él. Un tercer texto obligaría a la persona a entender una diferencia
que la pantalla ya le está enseñando.

> Hasta el 2026-08-28 el globo decía «No hay espacio para abrir el menú. Amplía la ventana.» **Ese
> texto ya no existe**, porque tampoco existe el comportamiento que describía. Se conserva la nota
> como aviso: si vuelve a aparecer en algún sitio, sobra.

**Con el menú cerrado, cada icono dice su nombre.** No se inventa una abreviatura ni se recorta el
término: el nombre entero viaja en el globo, y sigue estando en el HTML para quien escucha la pantalla
(es `sr-only`, no desaparece). Son los mismos nombres del menú abierto —«Mis boletas», «Vendedores»,
«Administradores»—, sin cambiar ni una palabra.

**En la barra inferior del teléfono cae el posesivo, y solo ahí** (D-106). El menú lateral y el
título de la pantalla siguen diciendo **«Mis boletas»**, **«Mis clientes»** y **«Mis pagos»**; la
barra de abajo dice **«Boletas»**, **«Clientes»** y **«Pagos»**, porque a 320 px cada opción dispone
de unos 72 px. No es un término nuevo —boleta, cliente y pago son los del glosario—, es la misma
palabra sin el «Mis» que ahí no cabe. Se escribe en el `shortLabel` de esa entrada, nunca inventando
una etiqueta suelta dentro de la barra. Y al revés: **no se le quita el posesivo al título de la
pantalla** para que «coincida» con la barra; el título dice de quién son las boletas, que es
justamente lo que un vendedor necesita leer al entrar.

**La barra de abajo dice dónde estás, no dónde estuviste.** En una pantalla que no está entre las
cuatro —Mi equipo, Rifas, Reportes— **no se enciende ninguna opción**. Dejar «Panel» encendido
mientras se lee un reporte sería más cómodo de mirar y falso.

**La ganancia del integrante sale del bolsillo de su vendedor padre, y eso se dice** (D-127). Es lo
único de esa pantalla que quien elige no puede deducir mirándola, así que acompaña siempre a las dos
tarjetas: «Su ganancia sale de la tuya: de cada boleta que cobre tu equipo, tú recibes lo que quede
después de pagarle.» De ahí sale también el tope, y se explica con la misma cifra en vez de con una
regla abstracta: «Puedes darle hasta $60.000, que es lo que ganas tú por boleta». Cuando la base de
datos lo rechaza dice lo mismo con otras palabras —«No puedes pagarle más de $60.000 por boleta: es
lo que ganas tú por cada boleta y de ahí sale su ganancia»—, nunca «valor fuera de rango».

**Cambiar la ganancia se anuncia antes de guardar, no después** (D-127). El aviso aparece **en el
momento** en que la elección deja de ser la que estaba guardada —igual que el del cambio de correo—,
y dice las dos consecuencias, incluida la que afecta a quien está decidiendo: «Al guardar, volvemos a
calcular las boletas que [nombre] ya cobró con esta nueva ganancia. Lo que lleva acumulado puede
subir o bajar, y lo tuyo también.» El botón dice **«Guardar y recalcular»**, no «Guardar»: es lo que
convierte el aviso en algo que no se puede saltar sin leerlo. No hay un segundo diálogo de
confirmación encima, porque taparía la cifra que se acaba de escribir.

**«Cambiar», no «Editar», para la ganancia.** «Editar datos» ya existe en esa misma pantalla y es
otra cosa —corregir un teléfono no recalcula nada—. Dos botones «Editar» a un centímetro que hacen
cosas de gravedad distinta se tocan por error.

**El tope ya no es «lo que ganas tú», a secas, si el padre cobra por tramos** (D-237). Desde que un
vendedor directo puede cobrar por tramos, lo que gana por boleta **cambia con el volumen**, y el tope de
un integrante es su **primer tramo**. Por eso la frase se dice de dos formas, las mismas que usa la base
al rechazar: **«Puedes darle hasta $20.000, que es lo que ganas tú por boleta en tu primer tramo.»** y,
con la mitad o un fijo, la de siempre. Y si la lista general no cabe en su acuerdo, la tarjeta de
tramos se apaga y **dice por qué debajo, con la frase de la base** —qué conteo, qué cifras y el fijo
más alto que sí cabe—: ofrecerla para que se rechace al guardar sería peor.

**La lista general es una plantilla, y eso se dice ANTES de guardar** (D-237). Lo único que quien la
edita no puede deducir es que **nadie que ya cobra por tramos cambia de lista**. Por eso el aviso ámbar
aparece en cuanto la lista deja de ser la guardada —«Al guardar, esta lista se usará en las próximas
altas y en los cambios de ganancia. Nadie que ya gane por tramos cambia de lista.»— y el guardado dice
qué versión quedó: «La lista general quedó guardada como versión 3.». Sin cambios, **«No cambiaste
nada, así que no se guardó una versión nueva.»**, la misma familia que un premio.

**El «hasta» no se escribe: se lee.** Cada tramo del editor dice su rango en palabras —«De 21 a 50
boletas», «51 boletas o más»— calculado con lo que hay escrito; verlo cambiar mientras se teclea
enseña la regla sin explicarla. El primer tramo empieza siempre en 1 y la pantalla lo dice una vez:
«El primer tramo siempre empieza en 1 boleta.» Los errores de cada fila son **los de la base**, y
solo se pintan después del primer intento de guardar.

**La mitad del precio se conserva, no se ofrece** (BR-G30). Ninguna tarjeta de «Cómo le vas a pagar»
dice «mitad». Quien la tiene la ve en su ficha —«La mitad del precio de cada boleta que cobre completa»
y «La conserva de antes. Si se cambia, no se puede volver a asignar.»— y, al abrir el cambio, lo que
pierde **antes** de elegir: «Hoy gana la mitad del precio de cada boleta. Si eliges otra forma de pago,
ya no podrás volver a dársela.» Ahí no hay ninguna tarjeta marcada: elegir por la persona sería decidir
sin que nadie lo pidiera.

**El cambio del personal dice qué recalcula, con recuentos y sin dinero** (BR-G31, D-198). «Al guardar,
volvemos a calcular lo que Ana lleva ganado en «Rifa Navidad» (12 boletas cobradas), y lo que gana por
las ventas de su equipo. Puede subir o bajar.» Las cifras son **boletas cobradas**, que el personal ya
ve en el inventario; lo ganado no se escribe en ninguna parte de la ficha. Sin nada cobrado, el aviso
lo dice y el botón es **«Guardar cambios»**; con algo que recalcular, **«Guardar y recalcular»**.

**El tramo del jefe cuenta su equipo, y eso se dice donde sube** (BR-G27). En su panel: «Tu tramo cuenta
tus boletas y las de tu equipo: 25 boletas cobradas.» y «Te faltan 6 boletas, tuyas o de tu equipo, para
$30.000 por boleta». En «Mi equipo», una línea bajo las cifras: «Las boletas que cobra tu equipo también
cuentan para tu tramo.» Solo se escribe a quien cobra por tramos: con la mitad o un fijo sería falso.
Y lo ganado se dice en tres líneas —«Llevas … ganados por tus boletas», «Y … por las ventas de tu
equipo», «En total, …»—; «por tus boletas» solo aparece cuando hay equipo, que es lo que distingue las
dos.

**Nadie es un «sub-vendedor» en pantalla.** Dentro del código existe `parent_seller_id` y la
documentación habla de jerarquía, pero para el usuario todos son **vendedores**: unos tienen equipo y
otros no (BR-E01). Cuando haga falta distinguirlo, se dice **«los vendedores de tu equipo»** o
**«integrantes»**, nunca «sub-vendedor», «hijo» ni «subordinado». En el portal del vendedor la
pantalla se llama **«Mi equipo»**, en la misma familia que «Mis boletas», «Mis clientes» y «Mis
pagos»; el verbo para incorporar a alguien es **agregar**, y el del portal administrativo para dar de
alta a un vendedor de la organización sigue siendo **invitar** o **nuevo vendedor**: son dos acciones
distintas hechas por personas distintas, y por eso conservan verbos distintos.

**Sin conexión no se promete lo que no hay** (D-116). El ejemplo del encargo decía «puedes revisar
algunas partes de Rifas»; aquí eso sería mentira, porque el service worker **no guarda ni una boleta
ni un pago** en el teléfono, a propósito. La pantalla dice lo que pasa y qué hacer: «Estás sin
conexión · Necesitas internet para ver tus boletas y para registrar ventas o abonos. Vuelve a
intentarlo cuando tengas señal.» El botón es **«Reintentar»**, la misma palabra que ya usa la
pantalla de error, no «Intentar nuevamente».

**Nunca se dice que algo se guardó si no llegó al servidor.** Es la regla que ordena todo lo
anterior: sin conexión no hay ventas ni abonos guardados «para después», y por tanto ningún texto
puede sugerirlo.

**La pausa de publicación dice qué pasa, cuándo volver y qué se conserva, y nada más** (D-239). Mientras se
publica un cambio que no es compatible con lo anterior, la aplicación entera espera, y quien navega ve **«Estamos
actualizando Rifas»** con **«Vuelve a entrar en unos minutos. Lo que ya registraste sigue guardado.»** y el botón
**«Reintentar»**, la misma palabra de siempre. La segunda frase es verdad y es lo que quien vende necesita oír: la
publicación no borra nada. Lo que **no** se dice: que se guardó algo durante la pausa —no se guarda nada— ni una
hora exacta de vuelta, que nadie puede prometer. Una acción a medias responde **«Estamos actualizando Rifas. Vuelve a
intentarlo en unos minutos.»** y deja lo escrito en su sitio. Y nunca, de ningún modo, «Tu cuenta está inactiva»: era
lo que decía la guarda ante un corte (I-115), y durante una pausa sería falso para todo el mundo a la vez.

**Un fallo al comprobar el acceso no es una cuenta inactiva, y no se dice así** (I-115, D-248). Cuando la aplicación no
puede leer si alguien tiene acceso —un corte, un rechazo pasajero del servicio—, una acción responde **«No pudimos
comprobar tu acceso. Vuelve a intentarlo en unos segundos.»** y deja lo escrito en su sitio, y una pantalla cae en la
página de error general, con su «Reintentar». Las dos dicen qué pasó y cómo salir, y ninguna culpa a nadie. Lo que
**no** se escribe: «Tu cuenta está inactiva», que es falso y además cerraba la sesión en todos los dispositivos; ni
«permiso denegado» o «sesión inválida», que mandarían a la persona a pedir un acceso que ya tiene. «Tu cuenta está
inactiva» queda solo para lo que de verdad lo es.

**Un formulario que todavía no funciona lo dice en su botón** (I-204, D-247; y desde D-249, también los de cliente, rifa
y boleta: ahí el aviso sin JavaScript va **encima** de la fila de botones, porque el botón la comparte con «Cancelar»).
Los cuatro de acceso y de contraseña
llegan con el botón desactivado hasta que la página termina de cargar, y mientras tanto dicen **«Preparando el
formulario…»**: es la regla del «Ingresando…» de siempre, en el mismo sitio, así que nada se mueve cuando se activa. No
se escribe «Cargando», que nombra lo que hace la máquina (D-155). Sin JavaScript el formulario nunca estará listo: el
botón conserva su texto y un aviso dice lo único que sirve, activarlo o abrir otro navegador. **«JavaScript» es una
palabra técnica y se escribe igual**, porque es el nombre del ajuste que la persona —o quien la ayude— tiene que buscar;
cualquier rodeo la dejaría sin salida (§35.2.4: manda la prevención del error).

**El ojo de una contraseña dice lo que va a hacer, y solo se oye** (D-255, D-256). Es un botón de solo icono, y se
acepta así por dos razones: el encargo lo pidió como «ojito», y el ojo dentro de un campo de contraseña es una convención
que la gente ya reconoce de otras aplicaciones; escribir «Mostrar» al lado le quitaría sitio a la contraseña en un
teléfono. Su nombre cambia con lo que hará —**«Mostrar contraseña»** mientras está tapada, **«Ocultar contraseña»**
mientras se ve— y viaja en un `sr-only` (D-114). Donde hay dos campos, cada ojo dice cuál muestra —**«nueva
contraseña»**, **«confirmación de contraseña»**—: dos botones que se llaman igual no se distinguen a ciegas. Al
enviar, el campo vuelve a taparse solo: nadie tiene que acordarse de hacerlo. Lo que **no** lo tapa es «Las contraseñas
no coinciden.»: para corregirlo hay que poder verlas.

**El aviso de versión nueva no da una orden, da permiso para esperar** (D-116). «Hay una nueva
versión de Rifas · Actualiza cuando termines lo que estás haciendo. · [Actualizar]». La segunda frase
es la importante: actualizar recarga la pantalla, y quien esté a mitad de un abono tiene que poder
terminarlo. Nunca se recarga sola.

**Un hueco de espera dice qué está pasando, no «Cargando…»** (D-155). Mientras llega el recuadro
de resultados oficiales, la tarjeta conserva su **título de verdad** —hoy «Resultados y próxima
lotería», y en D-155 era «Resultados oficiales» (D-167)— y las
barras grises van acompañadas de un texto que solo oye quien escucha la pantalla: **«Buscando los
resultados oficiales…»**. Es la misma regla de «Abriendo…» en el menú (D-104): las barras son
decoración y no dicen nada por sí solas, así que el aviso viaja en un `sr-only` con `aria-busy`
sobre la tarjeta. No se escribe «Cargando», que nombra lo que hace la máquina, ni «Espere», que da
una orden por algo que dura décimas de segundo.

**Poner un abono en $0 se explica antes, no después** (D-158). Bajo el campo de «Editar abono» va
siempre la misma línea: **«Con $0 el abono deja de contar en la boleta. Queda en el historial.»** Son
las dos cosas que la pantalla no enseña —la consecuencia y la garantía—, y de paso es lo que hace
**descubrible** la salida: sin ese texto, quien aplicó un abono a la boleta equivocada vuelve a
escribir $1, que es exactamente el problema que originó el cambio. Cuando se conoce el tope, la línea
lo dice primero: «Puedes poner como máximo $120.000. Con $0 el abono deja de contar en la boleta.
Queda en el historial.»

Y el campo vacío dice **«Escribe el valor»**, no «$0»: ahora que el cero es un valor real, un «$0»
gris de texto de ejemplo haría creer que ya está escrito cuando el botón está desactivado.

**«Cambiar cliente» dice lo único que la pantalla no enseña: que no cambia nada más** (D-168). El
botón vive bajo la tarjeta del cliente, en el detalle de la boleta, y su diálogo abre con la frase
que quita el miedo: «Elige el cliente correcto. Solo cambia el cliente: el precio, la fecha de venta
y los números de la boleta siguen igual.» Es la §5 de esta guía —explicar qué ocurrirá— aplicada a
una acción que **parece** una venta nueva y no lo es. Arriba, «Ahora la tiene» con el nombre y el
teléfono: quien abre el diálogo no tiene por qué recordar de memoria a quién se la puso por error.

**Cambiar, no reasignar.** *Reasignar* es la palabra del código (`bulk_change_ticket_seller`) y de la
documentación, y además nombra otra cosa —cambiar el **vendedor** de una boleta, que sigue siendo
imposible (BR-G07)—. En pantalla se cambia el **cliente**, con el verbo que usa todo el mundo. El
botón dice **«Cambiar cliente»**, no «Cambiar de cliente»: ese nombre accesible ya existe en el
formulario de abono (D-138) y es otra acción, en otra pantalla.

**Donde no se puede, se explica; no se ofrece un botón que va a fallar** (D-168). Una boleta con
abonos en su historial dice «Esta boleta tiene abonos en su historial: ya no puede cambiar de cliente
ni liberarse.» Una que ya salió en un sorteo dice «Esta boleta ya hace parte de un resultado
registrado: no puede cambiar de cliente ni liberarse.» Los dos textos se quedan en **qué pasa**, sin
ofrecer una salida falsa: anular los abonos **no** desbloquea nada, porque la fila se queda en el
historial, y prometerlo mandaría a alguien a hacer un trámite irreversible para nada. Y una boleta
que todavía no se ha vendido **no dice ninguna de las dos cosas**: no hay nada que corregir, y
explicar por qué no se puede corregir algo que no existe es ruido.

> **Ensanchadas el 2026-09-05 (D-169).** Las dos frases decían «y ya no puede cambiar de cliente» a
> secas, cuando esa era la única acción de la tarjeta. Desde que también se puede **liberar**, esas
> dos causas cierran las **dos** puertas, y escribir una frase por acción pondría dos avisos casi
> idénticos uno encima del otro. Se explica la **causa** una vez, con sus dos consecuencias.

**El motivo se pide, y se dice para qué sirve.** «Motivo de la corrección», con «Queda guardado en el
historial de la boleta.» debajo. No se pide «por control»: se pide porque es lo único que la bitácora
no puede deducir sola, y quien lo escribe merece saber dónde acaba.

**«Liberar boleta» dice lo único que la pantalla no enseña: que la venta se borra entera** (D-169).
El botón vive junto a «Cambiar cliente», bajo la tarjeta del cliente, y su diálogo abre con: «Dejará
de estar asignada a {nombre} y volverá a quedar disponible para venderla otra vez. Se borran el
precio y la fecha de esta venta; los números, el vendedor y la rifa no cambian.» La segunda frase es
la importante: quien libera puede creer que la venta se guarda en algún sitio, y no. Debajo, los
**dos números** y el **cliente actual**, porque quien confirma no tiene por qué recordarlos de
memoria (BR-N11).

**Liberar no es anular, y los textos no pueden mezclarlos.** *Anular* retira la boleta de circulación
para siempre y **su combinación de números no vuelve a estar libre**; *liberar* la devuelve al
inventario **con sus mismos números**, lista para otra persona. Por eso el diálogo de liberar no dice
«definitiva» ni se pinta en rojo, y el de anular —«La boleta deja de ser utilizable y su combinación
de números no podrá reutilizarse en esta rifa. Es una acción definitiva.»— no se toca. Y **no se
ofrece anular como salida** cuando no se puede liberar: anular es del personal (BR-I10), y a un
vendedor lo mandaría a hacer algo que su pantalla no le deja.

**El motivo, otra vez, con su nombre propio.** «Motivo de la liberación», con la misma línea de
siempre debajo: «Queda guardado en el historial de la boleta.» El botón dice **«Confirmar
liberación»** y, mientras trabaja, **«Liberando...»** —no «Procesando...», que no dice qué se está
haciendo—. Al terminar, el aviso nombra la boleta por sus dos números: «La boleta 1234 / 5678 quedó
disponible.»

**Si la venta salió de un apartado, el diálogo dice a dónde va la boleta** (D-258, BR-I32). Liberarla ya no la deja
con quien la vendió: vuelve al inventario común. Es lo único que esa persona no puede deducir de la pantalla —la
boleta está en «Mis boletas» y parece suya—, así que la primera frase cambia: «Dejará de estar asignada a {nombre} y
volverá al inventario común, de donde la apartaste: saldrá de tus boletas y cualquier vendedor podrá apartarla otra
vez, tú también. Se borran el precio y la fecha de esta venta; los números y la rifa no cambian.» «El vendedor» sale
de lo que no cambia, porque cambia. Al terminar, el aviso dice **«La boleta 1234 / 5678 volvió al inventario
común.»** —la familia de «La boleta volvió al inventario común.», que es lo que dice devolver un apartado— y la
pantalla vuelve a «Mis boletas», porque el detalle de una boleta que ya no es suya no se puede abrir. Se escribe
**volver**, no **devolver**: devolver es terminar un apartado (Anexo A), y aquí se deshace una venta.

**Y la rifa cerrada tiene su propia frase, porque afecta a una sola acción** (D-169). «La rifa ya no
está activa: esta boleta no se puede liberar.» Ahí «Cambiar cliente» **sí** se puede (D-168), así que
el aviso convive con su botón y no lo menciona: nombrar una acción que está justo al lado, disponible,
haría dudar de si funciona.

**Corregir a $0 no es anular, y los textos no pueden mezclarlos** (D-158, y la misma familia que
BR-B05). *Anular* un pago lo retira de las cuentas para siempre, lo hace el personal y exige un
motivo; un abono corregido a **$0** lo puede hacer el vendedor, se queda vigente en el historial y se
puede volver a subir. Ningún texto de la corrección debe decir «anular», «eliminar» ni «borrar», y el
aviso de anulación —«Anular es definitivo: el pago no se puede reactivar»— no se toca.

**«Cancelado» es la palabra del archivo, y no significa «anulado»** (D-129). Es la única
excepción tolerada a «un término, un nombre», y existe porque **ya la escribe el usuario en su
Excel**: en su cuaderno una boleta «cancelada» es una boleta que el cliente terminó de pagar. En
la aplicación, en cambio, *anular* es retirar de circulación (Anexo A), así que las dos palabras no
pueden acercarse: «Cancelado» **solo** se acepta dentro de la columna «Abono» de un archivo, nunca
aparece como etiqueta, ni como botón, ni como estado en pantalla. Ahí la boleta queda **Pagada**,
que es su etiqueta de siempre.

Por eso «Completa» **no** vale, aunque suene bien: si valieran las dos, cada archivo traería una
distinta y el importador tendría que adivinar. Cuando alguien la escribe, el mensaje no se limita a
rechazarla — dice cuál es la buena: «Para dar la boleta por pagada escribe «Cancelado».»

**Los abonos del importador se dicen en pesos, no en lo que traía el archivo** (D-129). Quien
escribió «20» quiso decir veinte mil, y la vista previa lo enseña como **$20.000**: es la única
forma de que vea un dedazo antes de guardar. La misma regla ordena los errores, que citan las dos
cifras en vez de hablar en abstracto: «El abono de $150.000 supera el precio de la boleta
($120.000).»

**En la vista previa del importador conviven dos «estados», y por eso uno se llama «Resultado»**
(D-129). La columna **«Estado»** dice cómo quedará la boleta —Sin pagar, Abonada, Pagada—, y
**«Resultado»**, si la fila sirve o no. Dos columnas tituladas «Estado» a un centímetro se leen una
por la otra.

**Desde D-198 ningún portal importa clientes ni abonos, y los textos lo dicen antes y durante.** Bajo
el área del archivo: «Solo los números: el cliente y los abonos se registran después, cuando se vende
cada boleta.» En la vista previa, una fila con esos datos se marca **«Trae cliente»** y lleva su
frase: «Las boletas se importan sin cliente. Deja vacías las columnas «Cliente» y «Celular»: cada
boleta se asigna a su cliente cuando se vende.» o «Las boletas se importan sin abonos. Deja vacía la
columna «Abono»: los abonos se registran cuando la boleta ya se vendió.» «Cliente», «Celular» y
«Abono» son los nombres de las columnas **del archivo**, no términos de pantalla. Las reglas de
«Cancelado», de los abonos en pesos y de la columna «Estado» siguen escritas porque la lectura del
archivo se conserva para reactivarla; hoy **no se ven**.

**Un total que se enseña tiene que ser el de las cifras que están a su lado** (D-172). La insignia de
«Estado de cobro» decía «21 boletas en total» junto a «10 disponibles · 6 vendidas», y las cinco que
faltaban no se explicaban en ninguna parte de la pantalla —eran borradores, pendientes de aprobación
y anuladas—. Ahora dice **«16 boletas activas»**, que es exactamente lo que suman las dos. La regla
es general: **si un rótulo presenta un total, el desglose que tiene debajo lo suma; si no lo suma, el
rótulo está mal, no el desglose.**

Y como esa cifra completa **sí** existe y sigue haciendo falta, conserva su sitio con **su propio
nombre**: «Mis boletas» dice **«Registradas»** donde decía «Total». Dos números distintos no pueden
llamarse igual en la misma pantalla. Lo que **no** se hace es esconder los estados que quedan fuera:
las **pendientes de aprobación** ya las nombra y las cuenta el aviso ámbar de arriba, que además dice
qué pasa con ellas; repetirlas en el desglose sería contarlas dos veces.

**En «Estado de cobro», una etiqueta de estado NO puede rotular una cifra de dinero** (D-171). Es la
regla que ordena toda esa sección del panel del vendedor, y nació de un error real: «Abonadas
$15.640.000» se leía como *dinero abonado* y era el **valor de venta** de esas boletas. Por eso ahí
los grupos se llaman **«Sin pagos»** y **«Con abonos»** —describen al conjunto de boletas, no su
estado— y cada importe lleva su propio rótulo: **«Deben»**, **«Todavía deben»**, **«Ya abonaron»**,
**«Cobrado»**. El valor de venta de las boletas a medias **no se escribe en ninguna parte**: nadie
que cobre se hace esa pregunta.

Y el **estado de una boleta sigue diciéndose con las etiquetas de siempre**: la insignia dice
«Abonada» en las cuatro listas y en el detalle, `TICKET_PAYMENT_STATUS_LABELS` no se toca, y estos
cuatro rótulos **solo valen dentro de esa sección**. Es la excepción acotada que ya existe con
«Cancelado» en la columna «Abono» de un archivo (D-129), no una puerta abierta a renombrar estados.

**Desde D-182 «esa sección» son DOS, y los rótulos no cambian.** El panel administrativo monta el
mismo reparto dentro de «Resumen de cobranza», con los mismos «Deben», «Todavía deben», «Ya abonaron»
y «Cobrado». No es ampliar la excepción por comodidad: esos cuatro describen lo que hacen los
**clientes** —quién debe, quién abonó—, no quién mira la pantalla, así que valen igual para el
vendedor que cobra y para quien administra la organización. Lo que sigue acotado a esas dos secciones
es la regla, no el vocabulario: **ahí una etiqueta de estado no puede rotular una cifra de dinero.**

**Lo que sí cambia entre portales es el posesivo** (D-182). El vendedor lee «Ya cobraste», porque ese
dinero es suyo; el panel administrativo dice **«Falta cobrar»**, sin «te», porque quien lo lee
administra la organización y ese dinero no es suyo. Decía «Te falta cobrar» desde D-090 y era el
único texto del portal que tuteaba sobre dinero ajeno.

**Ahí «Deben» sí se puede escribir, y es la única parte de la aplicación donde se puede.** El Anexo A
lo prohíbe para la columna «Falta» de una tabla, y esa prohibición sigue en pie: allí compite con
«Falta» por el mismo hueco. Aquí no compite con nada —encabeza un importe dentro de un bloque que ya
se llama «Sin pagos»— y es lo que un vendedor dice en voz alta.

**Desde D-198 esas secciones vuelven a ser una: la del vendedor.** El panel administrativo ya no tiene
«Resumen de cobranza» ni «Boletas vendidas según su pago»; cuenta boletas, y sus dos recuentos de pago
dicen **«Pagadas»** y **«Sin pagar»**. Ahí «Sin pagar» incluye las boletas con abonos: es la única forma
de que un recuento no delate lo abonado. Lo del posesivo de «Falta cobrar» queda como historia. En el
portal del vendedor **no cambia nada**: «Abonada» sigue siendo su etiqueta y sus rótulos siguen en su
sitio.

**«Falta» y «Saldo pendiente» son la misma cifra con dos nombres, y no es un descuido** (D-130).
El término del glosario es **saldo pendiente**, y se escribe entero dondequiera que quepa: la
ficha del cliente, el detalle de la boleta, las tarjetas de resumen. En la tabla de «Mis boletas»
no cabe —son doce columnas— y ahí se llama **«Falta»**, que es lo que un vendedor dice en voz
alta. Lo que NUNCA se hace es abreviarlo a «Saldo pdte.» ni inventar un tercer nombre.

**El dinero se lee en la lista; el color solo lo subraya** (D-130). Cada boleta vendida dice, sin
abrirla, cuánto lleva abonado, cuánto falta y qué parte del precio es eso. La barra y su
porcentaje van siempre **juntos** —«[▓▓░░] 42 %»— y siempre al lado de la insignia de estado: el
verde, el ámbar y el gris repiten lo que ya dicen «Pagada», «Abonada» y «Sin pagar», nunca lo
sustituyen (CLAUDE.md §27). Una boleta que todavía no se ha vendido escribe **«—»**, no «$0»:
cero significaría «vendida y sin abonar», que es otra cosa.

**«Sin cliente» también en la tabla** (D-130). La columna «Cliente» pintaba una raya cuando la
boleta no se había vendido, y una raya no dice que esa boleta se puede vender. Es el mismo texto
que la tarjeta del teléfono ya usaba desde D-107.

**«Abonado» y «Recaudado» no son la misma cifra, y por eso el reporte lo escribe** (D-151, BR-T06).
En **«Ventas por fecha»**, «Abonado» es lo que llevan pagado **hoy** las boletas vendidas en esas
fechas. En **«Pagos por fecha»**, «Recaudado» es el dinero que **entró** en esas fechas. Son
distintos en cuanto un cliente abona un día después de comprar, o sea casi siempre, y quien mira la
pantalla no tiene forma de deducir cuál está viendo. Por eso el reporte lo dice con palabras, debajo
de los indicadores y con un ejemplo: «una boleta vendida el lunes y abonada el martes suma en las
ventas del lunes». Es la misma regla de siempre —explicar lo único que la pantalla no enseña— y no
se quita por parecer larga.

Lo que **no** se hace es renombrar ninguna de las dos para diferenciarlas: «Abonado» es el término
del glosario para lo abonado de una boleta y «Recaudado» el de dinero recibido. Cambiarlos aquí
rompería los otros diez sitios donde ya significan eso.

**Y en el panel del vendedor, «Recaudado» convive con «Ya cobraste»** (D-175). Son la misma familia de
problema y se resuelve igual: la tarjeta se titula **«Recaudado»** —el término del glosario, el mismo
que llevaba el indicador que sustituye— y debajo dice **«Lo que entró en estas fechas»**, que es lo
único que la pantalla no enseña. «Ya cobraste», en «Estado de cobro», es lo acumulado de hoy y no
depende del período. La otra mitad de la desambiguación es el **selector de fechas**, que desde D-175
vive dentro de esa misma tarjeta: el período se dice con fechas, y estando al lado del título no hay
que adivinar de qué habla la cifra.

**El período se dice con fechas, no con el nombre de la opción** (misma regla que D-112). La tarjeta
«Boletas vendidas» lleva debajo el día —«31 ago 2026»— o el rango —«Del 1 al 15 de ago de 2026»—,
porque «hoy» no responde a la pregunta que uno se hace al mirar una cifra dentro de tres días.

**Un rango al revés se avisa, no se corrige solo** (D-151). Con «Desde» posterior a «Hasta» la
pantalla dice **«Las fechas están al revés»** y explica cómo salir: «"Desde" es posterior a "Hasta".
Cambia una de las dos para ver las ventas de ese período.» Los dos campos conservan lo que la persona
escribió. Dar la vuelta al rango en silencio enseñaría datos que nadie pidió; vaciar la tabla sin
explicación parecería que no vendió nada.

**En una tabla de doce columnas se acorta lo visible, no el término** (D-130, D-114). «Ventas por
fecha» escribe **«Precio»** y **«Falta»** en los encabezados —igual que «Mis boletas»— y **«Precio de
venta»** y **«Saldo pendiente»** en el CSV, donde el ancho no es un problema. Y lo abonado, cuya
columna se retira en el teléfono, **no desaparece**: baja a una línea dentro de la celda de «Falta»,
«Abonado $40.000 de $120.000».

**El catálogo público le habla a alguien que no usa la aplicación** (D-159, D-160). Es la única
pantalla que lee una persona ajena a la organización: llegó por un enlace de WhatsApp, no tiene
sesión y no sabe qué es una rifa de esta empresa. De ahí tres reglas propias:

* **No se nombra nada interno.** Ni cliente, ni código interno, ni estado de pago, ni vendedor de
  otro. No es que no se muestre: es que el dato no llega a esa pantalla (BR-K07). Un texto que hable
  de «el código interno» —como sí hace la pista del buscador de «Boletas»— está mal aquí.
* **«Solicitar» no promete nada.** Tocarlo no aparta la boleta, y el aviso al pie lo dice con
  palabras: «Tocar «Solicitar» no aparta el número. {Nombre} te confirmará por WhatsApp si sigue
  disponible.» Es la misma familia que la regla de sin conexión (D-116): nunca se dice que algo quedó
  guardado o reservado si no ocurrió.
* **Una boleta se nombra por sus DOS números, también en WhatsApp.** El mensaje dice «la boleta con
  diario 1234 y semanal 5678», no «el número 1234»: el par es lo único que la identifica (BR-N04,
  BR-N11), y un mensaje ambiguo devuelve al vendedor el trabajo que el catálogo venía a quitarle.

**Y el título de la página sale del nombre de la rifa**, en mayúsculas: «NÚMEROS DISPONIBLES
{RIFA}». No se escribe el nombre comercial en el código —habría que desplegar cada vez que cambie el
premio, y mentiría en cuanto hubiera una segunda rifa—; se escribe en el nombre de la rifa.

**La etiqueta del catálogo dice «CATÁLOGO PÚBLICO», y no «sorteo»** (D-163). El diseño de referencia
del rediseño escribía «SORTEO PÚBLICO», pero **sorteo** está reservado en el Anexo A para el sorteo
de una lotería y expresamente prohibido para la rifa. **Catálogo** es además el término que el
vendedor ya lee en su propio panel —«Comparte tu catálogo»— y el que describe lo que el visitante
tiene delante. Es la regla §35.2.4 de `CLAUDE.md` aplicada: manda la comprensión, se señala la
contradicción y se sigue.

**El botón del encabezado dice «Escríbenos», con «por WhatsApp» detrás** (D-163). Es el único
contacto que **no nombra ninguna boleta**: se toca antes de elegir, y por eso su mensaje tampoco
cita un número —citarlo haría que el vendedor recibiera solicitudes que nadie pidió—. Bajo `sm` no
cabe la frase entera, así que se abrevia **lo visible** y «por WhatsApp» viaja en un `sr-only`, que
sigue contando para el nombre accesible (D-114). El plural es el de siempre en esta pantalla: el
texto de introducción ya dice «para escribirnos por WhatsApp».

**El resumen dice de qué son sus cifras** (D-163). Las dos tarjetas —«Números disponibles» y
«Números tomados»— cuentan **las boletas que se están viendo**, no el inventario, porque el catálogo
no lo cuenta a propósito (BR-K11). Por eso llevan debajo su alcance: **«En esta página»** cuando hay
más de una, **«En tu búsqueda»** cuando se ha buscado, y su significado —«Puedes elegir el tuyo»,
«Ya tienen dueño»— cuando lo que se ve **es** el catálogo entero. Una cifra sin alcance es una cifra
que el visitante lee como total sin serlo.

Lo que **no** se escribe ahí: ni «Premio principal» ni «Sorteo semanal», las otras dos tarjetas de la
referencia. El premio y la frecuencia **no son datos de este sistema**, y rellenarlos con el nombre
de la rifa o con «Todos los sábados» sería inventarlos.

**Ya no se habla de «números en gris», porque no hay ninguno** (D-164). El texto de introducción es
exactamente **«Elige el número que más te guste y toca 'Solicitar' para escribirnos por WhatsApp.»**
y se acabó: la frase «Los números en gris ya están tomados» describía una pantalla que dejó de
existir cuando las boletas vendidas dejaron de publicarse. Un texto que promete algo que no está
deja a quien lee buscándolo. Por lo mismo desapareció la etiqueta **«Tomado»**: ya no hay nada que
etiquetar así.

**Las tres cifras dicen de qué son sin decir «en esta página»** (D-164). Se leen **«39 · números
disponibles»**, **«29 de 68 · ya fueron tomados»** y **«43 % · reservado»**, y son del catálogo
entero. Antes llevaban debajo «En esta página» porque contaban las boletas de la página; ese rótulo
se retira **porque se retira el motivo**, no por ahorrar una línea. **«Reservado» es solo la palabra
del porcentaje**: no existe ningún estado de reserva, y tocar «Solicitar» sigue sin apartar nada
—eso lo sigue diciendo el aviso del pie, que no se toca—.

**«¡Quedan pocos números!» solo se escribe cuando quedan pocos** (D-164). El encargo lo pedía
siempre; con el 10 % vendido sería falso, y esta es la única pantalla que lee alguien de fuera de la
organización, que no tiene forma de contrastarlo. Aparece a partir del **70 % reservado** y calla
por debajo. Es la §7 de esta guía aplicada tal cual: la aplicación no dice cosas que no son ciertas,
y la urgencia no es una excepción.

**Los estados vacíos distinguen «no queda ninguno» de «ese no existe»** (D-164). Sin búsqueda:
**«Por ahora no quedan números disponibles»**, con la salida de escribirle al vendedor por si
publica más. Con búsqueda: **«No encontramos ese número entre los disponibles»** —«entre los
disponibles» no sobra: sin esa coletilla, quien busca una boleta que alguien acaba de comprar cree
que se equivocó de número—.

**Un corte no es «no encontrado», y el catálogo lo dice con otras palabras** (D-196, BR-K15). Si la
base no responde, la página pública dice **«No pudimos cargar los números disponibles»** y **«Suele
ser algo pasajero. Vuelve a intentarlo en unos segundos.»**, con el botón **«Reintentar»** —y
**«Reintentando…»** mientras vuelve a pedir la página—, las mismas palabras de la pantalla sin
conexión (D-116). Lo que **no** se escribe: «Este enlace ya no está disponible», que mandaría a pedir
un enlace nuevo por algo que se arregla solo, ni «Algo salió mal», que no dice qué pasó ni qué hacer.
Y ningún código ni mensaje técnico: quien lo lee llegó por WhatsApp.

**La página de error general usa el mismo botón, y conserva sus textos** (D-196). Recoge el fallo de
cualquier pantalla sin página de error propia, así que no puede decir qué pasó: por eso ahí **sí** se
queda «Algo salió mal», con «Ocurrió un error inesperado. Intenta de nuevo.» debajo, que dice qué
hacer. Lo que cambió es que su «Reintentar» ya vuelve a pedir la pantalla, y dice **«Reintentando…»**
mientras tanto. **Las dos palabras viven en `RetryButton`**: una página de error nueva lo usa y no
escribe las suyas.

**El encabezado ya no ofrece WhatsApp** (D-164). Se retiró «Escríbenos por WhatsApp»: era el único
camino a WhatsApp que **no nombraba ninguna boleta**, y un mensaje así devuelve al vendedor la
pregunta que el catálogo venía a quitarle. Queda «Solicitar», que nombra los dos números.

**En una tarjeta estrecha, «Disponible» se dice con un punto — pero se sigue diciendo** (D-166). A
375 px o menos la insignia se convierte en un punto verde en la esquina, y la palabra pasa a
`sr-only`. **No desaparece:** un punto de color es color a secas, y aquí ningún significado se fía
solo al color (`CLAUDE.md` §27). Es la misma regla de siempre —se abrevia lo visible, nunca el
término— aplicada al extremo: lo que se retira es el píxel, no la palabra.

**Ninguna etiqueta del resumen se recorta, aunque tenga que ocupar dos líneas** (D-165). En el
teléfono salía «números dis…», «29 de 68 · ya fueron to…» y «43 % · reserv…»: una cifra sin su
nombre entero deja de ser un dato y pasa a ser un acertijo. Ahora **«números disponibles» es la
métrica principal** —fila entera, cifra más grande, el verde de disponibilidad— y debajo van las dos
secundarias a mitad y mitad. Los tres textos son los mismos de siempre; lo que cambia es que caben.

**En el encabezado, el buscador dice «Buscar» a secas** (D-165). En la fila del encabezado no cabe
«Buscar número» sin partirse a media palabra, y un texto de ejemplo cortado se lee como un fallo. Se
abrevia **lo visible**: el nombre accesible sigue siendo «Buscar número de boleta», que es lo que se
anuncia y por lo que se encuentra el campo (D-114). En el hero, donde sí cabe, se conserva entero.

**Y ahí la pista deja de verse, aunque se siga anunciando** (D-165). Bajo el campo del hero, la línea
de ayuda —«Los números tienen 4 cifras como máximo»— reserva su hueco siempre, que es lo que evita
que la lista salte. Dentro del encabezado ese mismo hueco haría crecer y encoger una barra que está
en pantalla todo el rato, así que ahí la pista viaja en un `sr-only`: se sigue leyendo en voz alta y
sigue asociada al campo, pero no se pinta. Lo que queda a la vista es el estado vacío, que ya explica
qué hacer.

**Al bajar, el encabezado dice la rifa en lugar de «Vendedor oficial»** (D-164). Sustituye, no
añade: son las mismas dos líneas, así que el encabezado no crece y el nombre de la rifa nunca se lee
dos veces a la vez. Es texto secundario y truncado, **no un segundo `h1`**.

**El vendedor reparte su catálogo desde el panel, y ahí se dice lo justo** (D-161, D-180). Los tres
botones —**Compartir**, **Copiar enlace** y **Ver catálogo**— llevan **texto visible junto al icono**:
un icono solo obliga a adivinar, y esta tarjeta la usa gente que no vive en aplicaciones. Las reglas
propias de esos textos:

* **«Activo» / «Inactivo» describen el ENLACE, no a la persona.** Inactivo aquí significa que la
  dirección no abre —apagada, sin generar, o con la rifa cerrada—, y nunca que a alguien le hayan
  quitado el acceso, que es lo que significa «Inactivo» en una cuenta (BR-E14). Lo desambigua el
  título de la tarjeta, «Comparte tu catálogo». Son las mismas dos palabras en los **dos** portales:
  antes la ficha del vendedor decía «Publicado»/«Sin publicar» y se unificó, porque es el mismo
  estado y un término tiene un solo nombre.
* **Sin enlace no se ofrece ningún botón.** Se dice qué pasa y a quién pedírselo: «Tu enlace todavía
  no está disponible. Pídele a quien administra la rifa que publique tu catálogo.» Un botón que
  lleva a un «no encontrado» es peor que no tener botón.
* **Nunca se dice que se copió algo que no se copió.** Si el portapapeles falla, el aviso lo dice y
  manda copiar a mano. Es la misma regla que la de sin conexión (D-116).
* **Cancelar el menú de compartir no produce ningún mensaje.** Quien lo cierra a propósito no ha
  sufrido un error, y avisarle —o copiarle algo que no pidió— convierte una decisión suya en un
  incidente.
* **El mensaje que se comparte habla en primera persona**: «Consulta **mis** números disponibles».
  Lo envía el vendedor a un chat personal; un texto corporativo ahí suena a reenvío.

**La dirección ya no se escribe en esa tarjeta, y en su sitio va lo que sí se mira** (D-180). El
enlace **no se lee: se comparte o se copia**, y ocupaba la línea más visible del panel con un texto
que además había que recortar con puntos suspensivos. Sigue entero donde de verdad se usa —el `href`
de «Ver catálogo», el portapapeles y el menú del sistema—, así que ninguna acción pierde nada.

En su lugar va **«N boletas disponibles»**, con su singular, y es **la cifra del catálogo**, no la
del panel: el catálogo publica **una** rifa y «Mis boletas» las suma todas. Escribir ahí el total del
panel daría dos números distintos para lo mismo —«52 boletas disponibles» en el panel, «39 números
disponibles» en el propio catálogo—, que es el error que D-172 corrigió en «Mis boletas». Con el
catálogo apagado **no se dice ninguna cifra**: contar boletas de un catálogo que no abre no ayuda a
nadie.

Y el título de la tarjeta es **«Comparte tu catálogo»**, que empieza por la acción (§4) y dice lo que
se viene a hacer. Se llamó «Mi catálogo público» hasta el 2026-09-09; el término del glosario sigue
siendo **catálogo**, así que no hay nombre nuevo, solo un título que ya no describe un archivo sino
una acción.

**«Loterías» titula el recuadro compacto del vendedor** (D-180). Debajo van dos filas rotuladas
**«Próxima»** y **«Último resultado»**, que es literalmente lo que decía el título largo
—«Resultados y próxima lotería»—, y un título que repite las dos etiquetas que tiene a un centímetro
no dice nada nuevo (misma regla que D-126). El título largo **no se toca**: lo sigue usando el
recuadro completo del portal administrativo, y ahí sí es lo único que nombra el contenido.

**Lo que se guarda detrás de «Ver detalle» sigue estando, y el nombre lo dice entero.** Se escribe
**«Ver detalle»**, y **«Ocultar detalle»** cuando está abierto —nunca las dos a la vez, como el botón
del menú lateral (D-131)—. El nombre accesible añade **«de las loterías»** en un `sr-only`: en esa
misma pantalla hay un «Ver detalle de cobranza», y quien recorre los controles a ciegas no tiene la
tarjeta delante para distinguirlos (D-114).

**Y vive ARRIBA A LA DERECHA, no al pie** (D-181). Es donde se busca la acción de una tarjeta, y su
sitio deja de depender de cuánto mida el contenido. Cabe con las dos palabras enteras hasta en 320 px
—el encabezado mide lo mismo abierto que cerrado— porque ahí se retiró el **icono decorativo** del
título: las dos filas ya llevan el suyo, y ese ancho lo usa ahora una acción de verdad. Es la regla
de siempre —se recorta el píxel, nunca el término (D-114)— aplicada a lo que no dice nada.

**Dos avisos NO se esconden ahí dentro**, y son los únicos: el **conflicto** —«La fuente oficial
publicó otro número. Requiere verificación.»— porque la fila de al lado acaba de escribir ese número
como si fuera el resultado, y los **cambios de programación** de los dos sorteos que se enseñan. Son
lo único de ese recuadro que puede obligar a hacer algo.

**Y la hora nunca se parte entre «p.» y «m.».** «Bogotá · mañana, 10:30 p. m.» cabe entera o baja
entera a la línea siguiente; partida se lee como una errata. Lo mismo que ya hacía el recuadro
completo separando la cifra de su sufijo (D-167), resuelto aquí sin cambiar el texto.


**Un número que no viene de la lotería no se presenta como si viniera** (D-162, BR-L26). Cuando la
página oficial no puede entregar un sorteo, la aplicación lo confirma con **dos fuentes distintas**,
y el recuadro lo dice con esas palabras: **«Verificado por 2 fuentes»**, con el número real de
fuentes, donde en otro caso diría **«Fuente oficial»**. No es un matiz técnico: quien va a pagar un
premio necesita saber si el número lo publicó la lotería o lo publicaron dos sitios que la copian.

Lo que **no** se hace: llamarlas «oficiales», poner la lista de direcciones en pantalla —la evidencia
completa es operativa, no contenido para un vendedor— ni presentar como confirmado un sorteo que
solo tiene una fuente. Si las fuentes se contradicen, la pantalla **no enseña ningún número**.

El título del recuadro fue **«Resultados oficiales»** hasta el 2026-09-03, y esta regla nació
defendiéndolo: cambiarlo a «Resultados de loterías» se evaluó y se descartó porque la palabra que
importa está donde se mira la cifra, no en el título. **Hoy dice «Resultados y próxima lotería»**
(D-167), y eso no la contradice: describe las **dos** cosas que hay dentro —lo que ya salió y lo que
va a jugarse—, que es lo que el recuadro pasó a enseñar. La línea de procedencia sigue exactamente
donde estaba, al pie del número.

**El número mayor se llama «Número mayor», también aquí** (D-167). El encargo del rediseño escribía
«Número ganador», y es el término prohibido del Anexo A y de BR-L15: la aplicación detecta una
**coincidencia numérica** y no certifica ningún premio oficial. Lo usan además los avisos y el
detalle de la boleta, y hay una prueba que falla si cualquier texto de este recuadro dice «ganador».
Es la §35.2.4 de `CLAUDE.md` aplicada, igual que «SORTEO PÚBLICO» en D-163: se señala y se sigue.

**Una boleta coincide con el RESULTADO, nunca «con este número»** (D-203, Decisión 10, I-126). Desde
los premios configurables una boleta puede coincidir solo en las **tres últimas cifras**, y «Encontramos
una boleta asignada con este número» le atribuía el número entero. Por eso los avisos nombran primero
el resultado —«Resultado de Bogotá, sorteo 2840: 0046.»— y después dicen qué pasó con las boletas:

| Caso | Texto |
|---|---|
| Una vendida | «Encontramos una boleta asignada que coincide con este resultado.» |
| Una disponible | «Tenías una boleta disponible que coincide con este resultado.» |
| Las dos cosas | «Encontramos una boleta asignada que coincide con este resultado y tenías otra disponible.» |
| Ninguna, en el recuadro del vendedor | «Ninguna de tus boletas coincidió con este resultado.» |
| Ninguna, en el del personal | «Ninguna boleta coincidió con este resultado.» |

Con varias, **concuerda el plural** —«2 boletas asignadas que coinciden», «y tenías otras 3
disponibles»— y el nombre del cliente se presenta como **el de una de ellas**: «Una de ellas es de Ana
Torres.», porque el aviso solo trae un nombre y no se le pueden atribuir todas. El aviso del personal sigue
contando: «Coinciden con este resultado 2 boletas asignadas antes del sorteo y 1 boleta disponible, en
2 rifas.», y **calla el grupo que vale cero** en vez de escribir «0 boletas». Lo que **no** se escribe:
«ganador», «ganadora», «premiada», que la boleta tiene **las cuatro cifras** o **el número exacto**, ni
**qué premio** le tocó: la campana avisa de una coincidencia y no cuenta premios. Hay una prueba
unitaria que falla si alguno de esos textos vuelve.

**«Hoy» y «Ayer» se calculan, no se escriben fijos** (D-167). Cada tarjeta lleva el día en un rótulo
—«Hoy», «Ayer», «Mañana» o el día de la semana— comparado contra el día de Bogotá, porque el último
resultado puede ser de hace tres días y el próximo sorteo, del martes que viene. Escribir «Ayer» a
mano mentiría el primer día que una lotería no publicara a tiempo. Debajo va siempre la fecha
completa, que es lo que desambigua un «Martes» a secas.

**Y la hora grande solo se escribe si el sorteo todavía no ha jugado** (D-167). «Juega hoy a las
11:15 p. m.» es una promesa: pasada esa hora, la tarjeta dice **«Resultado pendiente»** y calla la
hora. Nunca se convierte en «jugó a las», que sería un dato nuevo que nadie pidió, ni se deja la
hora futura escrita cuando ya es pasado.

**La hora de la última verificación no se pinta** (D-167). Era un dato técnico —«Última verificación:
03 sept 2026, 11:40 p. m.»— compitiendo con el número. En su lugar, al pie del recuadro va una sola
línea discreta: **«Actualizado automáticamente cada día»**. Lo que **no** se retiró es la línea de
procedencia de arriba: esa distingue quién publicó el número y sigue siendo obligatoria.

**«Paz y salvo» dice lo único que la pantalla no enseña: que no cambia el dinero** (D-170). Bajo
el interruptor va siempre la misma línea: **«Solo registra la entrega física. No cambia abonos,
saldo ni estado de pago.»** Es la §5 de esta guía aplicada a un control que vive a dos centímetros
del precio y del estado de pago, en una pantalla donde todo lo demás **sí** es dinero: sin esa
frase, quien lo ve por primera vez tiene motivos para temer que mueva algo. El título es
**«Entrega del paz y salvo»** y es además la etiqueta del interruptor, no un texto oculto que
repita la frase.

**Se dice «paz y salvo», nunca «ticket» ni «recibo».** Es la palabra que ya usa el negocio para
ese desprendible. *Ticket* está además prohibido en el Anexo A para la boleta, y tenerlo aquí
para otra cosa sería peor que no tenerlo.

**Una carga inicial no inventa una fecha** (D-170). Las boletas que ya estaban vendidas cuando se
estrenó la función se dieron por entregadas, y su fecha es la del día en que se activó, no la de
ninguna entrega. Así que **no** se escribe «Entregado el {esa fecha}», ni la fecha de asignación,
ni una fecha calculada: se dice **«Marcado como entregado al activar esta función. La fecha real
de entrega no estaba registrada.»** Es la misma regla de siempre —la aplicación no dice cosas que
no sabe— y es lo único que impide que un dato técnico se lea como un hecho.

Un registro **manual** sí tiene fecha, y la escribe entera: **«Entregado el 05 sept 2026, 3:04
p. m.»** en hora de Bogotá, con los ayudantes de siempre.

**Mientras guarda dice «Guardando…», y nunca una hora inventada.** El interruptor responde al
instante —se ve encendido— pero la fecha **no** se adivina en el navegador: se sustituye por
«Guardando…» hasta que el servidor dice la suya. Escribir una hora que después cambie sería peor
que no escribir ninguna, y es la misma familia que la regla de sin conexión (D-116): nunca se
dice que algo quedó guardado como si ya estuviera.

**Donde no cabe la frase, se abrevia lo VISIBLE.** En la tabla de escritorio solo se ve el icono,
y «Paz y salvo entregado» viaja en un `sr-only` y en el `title` del icono; en la tarjeta del teléfono se
ve **«Entregado»** o **«Por entregar»** y el término completo va, otra vez, en el `sr-only`. Es
D-114 tal cual: se recorta el píxel, nunca el término. Y una boleta **sin vender no dice nada**:
no hay entrega de la que hablar, y escribir «por entregar» ahí inventaría una tarea.

**«Enlace», nunca «link», también aquí** (D-176). El encargo de esta función escribía «Link del grupo
de WhatsApp», y se corrigió: *link* está prohibido en el Anexo A para la dirección de una página, y
tenerlo para una cosa y «enlace» para otra sería peor que no tener glosario. Es la §35.2.4 de
`CLAUDE.md` aplicada igual que con «SORTEO PÚBLICO» (D-163) y «Número ganador» (D-167): se señala la
contradicción, manda la guía y se sigue.

**El vendedor escribe su mensaje SIN el enlace, y eso se dice una vez y se demuestra** (BR-W04,
D-176). Bajo el área de texto va **«Escribe solo tu mensaje. El enlace de tu grupo se agrega al
final, siempre.»** — la consecuencia que la pantalla no puede enseñar—. Y debajo va lo que sí la
enseña: **«Así lo recibirá tu cliente»**, con el mensaje completo y el enlace ya puesto. Esa vista
previa no es un adorno: es lo que convierte la promesa en algo comprobable, y lo que hace que quien
pegue el enlace a mano lo vea duplicado ahí mismo y lo quite. **No se escribe ninguna instrucción
sobre marcadores** —`{{whatsapp_group_link}}` no existe—, porque explicar una sintaxis es
exactamente el trabajo que esta decisión venía a quitar.

**El diálogo de éxito dice lo que pasó, y solo lo que pasó** (BR-W06). Desde una boleta: **«¡Boleta
asignada!»** y «{nombre} quedó registrado y la boleta 1234 / 5678 es suya.», con los **dos** números
(BR-N11); con varias, «y 6 boletas son suyas», porque una lista de veinte pares no se lee. Desde «Mis
clientes»: **«¡Cliente creado!»** y «{nombre} quedó registrado en tus clientes.», **sin mencionar
ninguna boleta**, porque no hubo ninguna. Los botones son **«Cerrar»** e **«Invitar al grupo»**;
nunca «Aceptar» ni «Listo» (§6).

**Cuando no se puede invitar, se cambia la acción — no se ofrece una que va a fallar** (BR-W05). Sin
grupo configurado, el botón dice **«Configurar WhatsApp»** y lleva a la pantalla, con la frase
«Configura tu grupo de WhatsApp para poder invitar a tus clientes nuevos.» Con un teléfono que no
sirve, se explica y **no hay segundo botón**: «El teléfono de este cliente no sirve para WhatsApp.
Corrígelo en su ficha y podrás invitarlo.» Son **una frase por causa**, no una por pantalla, y cada
una nombra la salida que esa persona puede tomar desde donde está. Y ninguna de las dos aparece
cuando todo está en orden: explicar por qué no se puede algo que sí se puede es ruido.

**Nunca se dice que el cliente entró al grupo, ni que el mensaje se envió** (BR-W08). La aplicación
abre WhatsApp con el texto escrito y ahí termina: el vendedor pulsa Enviar, y si el cliente se une o
no, **no lo sabemos**. Están prohibidos «Cliente agregado al grupo», «aceptó» y «se unió». Si el
navegador bloquea la ventana se dice tal cual —«Tu navegador no dejó abrir WhatsApp. Permítelo y
vuelve a tocar «Invitar al grupo».»— en vez de darla por abierta: es la misma regla de sin conexión
(D-116).

**«Configuración» son tres secciones y un resumen que no carga ninguna** (D-188). La pantalla que
D-176 dejó «pensada para crecer» creció: `/seller/settings` enseña **tres tarjetas con su estado en
una línea** —«3 cuentas activas», «Grupo configurado», «2 recordatorios activos»— y cada una lleva a
su propia pantalla. El resumen **no pinta ningún formulario**, así que ninguna de las tres carga sus
datos hasta que se entra. Los títulos son los del glosario y **se repiten igual** en la tarjeta y en
la pantalla: quien toca «Cuentas para recibir pagos» tiene que llegar a algo que se llame así.

**Una cuenta se escribe como se dicta por teléfono** (D-188). Ese es el criterio para el orden y para
lo que se enseña junto: **Nequi · 300 123 4567 · Ana Torres**, y **Bancolombia · Ahorros ·
123-456-789 · Ana Torres**. Primero dónde, después el número, después de quién es — que es como lo
dice cualquiera en voz alta y como el cliente lo va a teclear en su banco. El **nombre para
reconocerla** es del vendedor y **no viaja al mensaje**: sirve para distinguir «el Nequi de mi
esposa» del suyo en una lista de cinco, y ponerlo en el mensaje del cliente sería contarle algo que
no le importa.

**Bre-B y «Otros» se escriben igual, y su dato sale tal cual** (D-209, BR-M10): **Bre-B · @maria · Ana
Torres** y **Otros · 0012-AbC/# · Ana Torres**. La llave y el identificador **no se formatean**: sin «@»
añadido, sin cambiar una mayúscula y sin quitar un cero, porque es lo que el cliente va a copiar en su
banco. Por eso sus campos son de texto y no el de teléfono, y por eso su ayuda dice lo único que la
pantalla no enseña:

* **Bre-B**: «Cópiala tal como aparece en tu banco: puede ser tu teléfono, tu correo o una llave como
  @maria.» «Llave» es una palabra nueva para mucha gente, así que se explica con los tres casos que más
  se ven; y ninguno obliga al «@», porque no todas las llaves lo llevan.
* **Otros**: «Escríbelo tal como lo deben usar tus clientes para pagarte.» Lo que lee el cliente es
  «Otros», ese texto y el titular: el nombre para reconocerla tampoco viaja aquí.

**Los tres errores de esos campos dicen qué pasó y cómo salir, y son LOS MISMOS en el formulario y en la
base** —una prueba los compara letra por letra—: «Escribe tu llave.» / «Escribe el número o
identificador.»; «La llave es demasiado larga. Usa 100 caracteres como máximo.»; y «La llave tiene saltos
de línea o caracteres invisibles. Escríbela de nuevo en una sola línea.». «Caracteres invisibles» y no
«caracteres de control»: la persona no sabe qué es lo segundo, y lo que suele pasar es que pegó algo con
un salto de línea o un carácter que no se ve.

**Una cuenta repetida se dice con una frase, en las cinco formas**: «Ya tienes una cuenta igual en tu
lista.» Vale al agregar, al editar y al volver a usar una archivada, que es donde puede aparecer; antes
salía «Ya existe un registro con estos datos.», que no decía de qué registro se trataba.

**El recordatorio NO nombra a ningún cliente, no dice ningún saldo y no dice ningún importe**
(BR-S09). Va a un grupo donde están **todos** los clientes del vendedor: escribir ahí quién debe
cuánto es publicar la deuda de una persona delante de las demás. Es el mismo cuidado que impide
guardar el HTML de una pantalla en el teléfono (D-116), aplicado a un texto que se pega en un chat.

**La vista previa enseña el mensaje completo, con las cuentas ya puestas** (BR-S07, y es la misma
decisión que BR-W04). El vendedor escribe **solo prosa**; la aplicación añade al final
**«Puedes pagar aquí:»** con las cuentas activas, en su orden. Ese encabezado **le habla al cliente**,
que es quien lo va a leer: escribir ahí «tus cuentas» haría que el cliente entendiera las suyas. Bajo
el área de texto va la línea que se lo dice al vendedor antes de que ocurra: **«Escribe solo tu
mensaje. Tus cuentas se agregan al final, siempre.»** — y debajo, el mensaje entero, que es lo que
convierte la promesa en algo comprobable.
**No se explica ninguna sintaxis y no existe ningún marcador**: `{{cuentas}}` no se escribe en
ningún sitio, porque no hay nada que conservar y por tanto nada que romper.

**Sin cuentas, el mensaje lo dice en vez de fingir** (D-188). Si el vendedor no tiene ninguna cuenta
activa, la vista previa no inventa un bloque vacío: enseña la prosa a secas y, **fuera del mensaje**,
un aviso que explica lo que pasa y da la salida — «Todavía no tienes cuentas para recibir pagos, así
que el mensaje sale sin ellas.» con el enlace a esa sección. La regla de siempre: la aplicación no
promete lo que no hay (D-116).

**«Pausar» no es «archivar», y los textos no pueden mezclarlos** (D-188). *Pausar* deja de mandar el
recordatorio y **lo conserva tal cual**: se reanuda de un toque y vuelve a sonar el mismo día a la
misma hora. *Archivar* lo saca del listado. Ninguno de los dos borra nada —aquí no se borra (D-038)—,
pero ofrecer «archivar» donde lo que se quiere es callarlo una semana manda a alguien a rehacer su
configuración. El botón de un recordatorio pausado dice **«Reanudar»**, nunca «Activar»: *activar* es
lo que se le hace a una cuenta de persona (BR-E14) y son cosas distintas.

**El tope se dice cuando estorba, no antes** (D-188). Con menos de cinco cuentas o menos de catorce
recordatorios **no se escribe ningún contador**: un «3 de 5» permanente convierte un límite que nadie
va a tocar en una preocupación. Al llegar al tope, el botón de crear se desactiva y **dice por qué**:
«Ya tienes 5 cuentas activas. Archiva una para agregar otra.» Es la misma frase que responde la base
de datos, a propósito: quien la vea dos veces no tiene que entender que son dos sistemas distintos.

**Copiar, abrir y atender describen ACTOS LOCALES, y ninguno es una confirmación de envío** (BR-S14,
D-189). Es la regla que ordena toda la sección «Para enviar ahora», y no es un matiz:

| Lo que dice la pantalla | Lo que de verdad pasó |
|---|---|
| «Mensaje copiado» | El texto está en el portapapeles de **este** teléfono |
| Se abrió el grupo | Se abrió `https://chat.whatsapp.com/…` |
| «Quedó marcado como atendido» | **El vendedor** dijo que ya lo hizo |

Ninguna de las tres sabe si el mensaje salió, si llegó o si alguien lo leyó: **Rifas no envía nada a
WhatsApp** y no va a hacerlo (BR-W08). Están prohibidos «Enviado», «Entregado», «Se envió» y
«Mensaje enviado», y hay una prueba —unitaria y de navegador— que falla si alguno aparece. Por eso la
sección lo dice en su descripción, antes de que nadie toque un botón: **«Copia el mensaje, abre tu
grupo y pégalo. Rifas no lo envía por ti.»** Es la misma familia que la regla de sin conexión (D-116)
y la de «cliente agregado al grupo» (BR-W08).

**Y si el portapapeles o la ventana fallan, se dice.** «No pudimos copiar el mensaje. Selecciónalo y
cópialo a mano.» y «Tu navegador no dejó abrir WhatsApp. Permítelo y vuelve a tocar «Abrir grupo».»
Nunca se da por copiado ni por abierto lo que no ocurrió.

**Sin grupo configurado se cambia la ACCIÓN, no se ofrece una que va a fallar** (BR-W05, D-189). Ahí
el botón dice **«Configurar WhatsApp»** y lleva a su pantalla, con la causa debajo: «Todavía no has
configurado tu grupo de WhatsApp.» Es exactamente lo que ya hacía el diálogo de invitación, aplicado
a este flujo.

**La ocurrencia dice cuándo le tocaba, no cuándo se procesó** (D-189). «Era para el 12 de sept de
2026, 7:00 p. m.»: es lo único que la tarjeta no puede enseñar sola, y responde la pregunta que se
hace quien la ve al día siguiente. Lo que **no** se escribe es cuánto lleva de retraso —un «hace 3
horas» convierte un mensaje útil en un reproche— ni la fecha del **próximo** envío, que la aplicación
sí conoce pero que se mueve por debajo al pausar, al cambiar la hora o al procesar.

**Los avisos del teléfono NO dicen nada, y esa es su regla** (BR-V05, D-190). Se leen en una pantalla
bloqueada, en un teléfono que puede estar en la mano de otra persona: **no llevan cuentas, ni números
de cuenta, ni el mensaje del vendedor, ni nombres de clientes, ni importes, ni saldos**. Dicen que hay
algo y llevan a dónde ir; el contenido se compone **al abrir la aplicación**, con sesión. Es la misma
razón por la que el service worker no guarda el HTML de ninguna pantalla (D-116).

Y cuando el aviso llega sin texto —o con uno que el navegador no pudo descifrar— **se muestra igual**,
con el texto de reserva: «Rifas · Tienes un aviso nuevo. Ábrelo para verlo.» No es un adorno: la
suscripción se pide con `userVisibleOnly`, que obliga a enseñar algo por cada aviso recibido, y
callarse haría que el navegador enseñara el suyo —«este sitio se actualizó en segundo plano»— y
acabara retirando el permiso.

**«La campana te sigue avisando» acompaña a cada NO** (BR-V01, D-190). El canal del teléfono es una
mejora encima, nunca el único camino, así que las tres formas de que no se pueda —el navegador no
puede, la persona lo bloqueó, el iPhone no tiene la aplicación instalada— dicen lo mismo al final: lo
que hay dentro no se pierde. Sin esa frase, un «no se puede» se lee como «te vas a quedar sin saberlo».

**El permiso se pide EN UNA PANTALLA Y A PROPÓSITO** (BR-V06). Nunca al cargar la aplicación, nunca al
entrar, nunca en un diálogo que aparece solo: la forma más rápida de que alguien bloquee los avisos
para siempre es pedírselos antes de que entienda para qué. La sección vive donde están los
recordatorios, que es lo único que hoy los produce, y el permiso se pide cuando se pulsa **«Activar
avisos»**.

**Y es de ESTE dispositivo, lo que obliga a decirlo en cada frase.** Activar en el teléfono no activa
en el computador, y en un teléfono compartido **activar lo cambia de dueño**: el anterior deja de
recibir ahí. Por eso los botones dicen «en este dispositivo» y el estado dice «Este dispositivo ya
recibe avisos», nunca «tienes los avisos activados», que sonaría a una sola cuenta y una sola
pantalla.

**El aviso de la campana dice cuál de los recordatorios es, y qué hacer** (BR-V01, D-189). «Es hora
de tu recordatorio del martes a las 7:00 p. m. Copia el mensaje y pégalo en tu grupo.» El día va en
**minúsculas** porque va dentro de una frase, y la hora se escribe con `formatClockEs`, que ya
termina en punto: **no se le añade otro**, o se lee «7:00 p. m..». Un vendedor puede tener catorce
recordatorios, así que un aviso que no diga cuál es no ayuda.

**«Resultados de la semana» prepara, no envía** (D-194). La sección dice lo que hace con la frase de
su tarjeta —**«Compartir con tu grupo»**— y la que va debajo: **«Comparte o descarga la imagen, copia el
mensaje y envíalos a tu grupo. Rifas no los envía por ti.»** Es la misma familia que «Para enviar
ahora» (BR-S14): compartir abre el menú del teléfono, copiar pone el texto en el portapapeles, y
**ningún texto puede decir «enviado»** ni sugerirlo.

**El estado se dice con cifras y con palabras.** La insignia cuenta **«6 de 6 resultados»** —o «5 de
6»— y el aviso nombra lo que falta: **«Falta el resultado de Meta. La imagen y el mensaje estarán
listos cuando se confirmen los seis.»** No se escribe «Listo» ni «Incompleto»: una cifra no se lee
mal, y el nombre de la lotería es lo único que la persona puede ir a comprobar.

**Lo que no está listo no se ofrece como listo.** Sin los seis resultados, la vista previa dice cuándo
lo estará y el mensaje no se enseña; sin rifa en el catálogo, se dice **a quién pedírsela** —«Pídele a
quien administra la rifa que la configure»—, porque el vendedor no puede configurarla (BR-K12).

**«Número mayor», también aquí, y en la imagen «RESULTADO SEMANAL» para Boyacá.** Nunca «ganador»,
«premiado» ni «ganaste» (BR-L15): la imagen enseña resultados, y «Verifica tu boleta» invita a
revisar, no promete nada.

**Compartir sin soporte se explica, y cancelar no se comenta.** Donde el teléfono no puede compartir
un archivo, el botón no aparece y se dice: **«Este dispositivo no permite compartir la imagen desde
aquí. Descárgala y envíala desde WhatsApp.»** Si la persona cierra el menú a propósito, silencio: no
es un error (BR-K13).

**«Abrir mi grupo», con posesivo, en esta pantalla.** El encargo lo pidió así, y en «Para enviar
ahora» el mismo acto se llama **«Abrir grupo»** (Anexo A). Se conserva el pedido porque no es menos
claro —es la misma fórmula de «Usar mi propio mensaje»— y se deja escrita la diferencia, como pide
§35.2.4 de `CLAUDE.md`: si un día se unifican, se cambian las dos a la vez.

**El mensaje de «Resultados de la semana» puede ser el del vendedor, y se usa tal cual** (D-197,
BR-H09). Es el mismo editor que el de la invitación y el de los recordatorios, con sus mismas frases
—«Usar mi propio mensaje», «Volver al mensaje predeterminado», «Así lo verán en tu grupo», «Guardar
cambios»— y **una diferencia que hay que decir**: aquí el predeterminado **lleva la fecha de la
semana**, y al encender el interruptor la primera vez el texto arranca con esa fecha copiada. Por eso
la ayuda del mensaje propio es **«Se usará tal como lo escribas. Las fechas que tenga no se actualizan
solas: revísalas cada semana.»** y no «Si escribes una fecha…», que dejaría fuera la que el vendedor
no escribió. Es la §35.2.4 de `CLAUDE.md` aplicada a lo que sugería el encargo: manda la prevención del
error.

**Ningún texto sugiere que una fecha propia cambia sola, y no existe ningún marcador.** No hay
`{{semana}}`, `{{fecha}}` ni nada parecido que explicar: el mensaje propio se comparte literalmente.

**El área de texto se nombra con el título de su sección.** «Mensaje para tu grupo» ya está escrito un
centímetro más arriba; repetirlo como etiqueta visible no diría nada nuevo (D-126), así que el campo lo
recibe con `aria-labelledby` y se oye igual.

**Lo que se ve es lo que se copia y lo que se comparte, esté guardado o no.** Ningún texto distingue
«el mensaje guardado» de «el que estás escribiendo»: la vista previa ya enseña cuál sale.

**Si la configuración no se pudo leer, se dice y no se ofrece guardar**: «No pudimos cargar tu
mensaje. Por ahora se usa el mensaje que trae la aplicación. Vuelve a cargar la página para intentarlo
de nuevo.», con «Reintentar». Son las tres partes de §7: qué pasó, qué se usa mientras tanto y cómo
salir.

**El nombre de la rifa se escribe en mayúsculas SOLO en la imagen**, y ahí se omiten los caracteres
que la fuente no trae —un emoji— (D-195). La pantalla enseña el nombre tal como está guardado. Y el
texto alternativo de la vista previa dice **para qué es** la imagen y de qué semana —«Imagen de los
resultados de la semana del 17 al 22 de agosto de 2026, lista para compartir»—, **sin leer los seis
números**, que ya están escritos en la lista de encima.

**En la imagen, y solo en la imagen, Cundinamarca se escribe «CUNDI.»** (2026-09-13). Los cinco nombres
de las tarjetas diarias van un 30 % más grandes para que se lean bien en un teléfono, y «CUNDINAMARCA»
no cabe a ese tamaño junto a su número. La abreviatura vive en
`WEEKLY_RESULTS_COPY.image.shortLotteryLabels`: la lista de la pantalla, el mensaje y `LOTTERY_LABELS`
siguen diciendo **«Cundinamarca»**, que es lo que la persona lee justo encima de la vista previa. Es la
regla de siempre —se abrevia lo visible, nunca el término (D-114)— aplicada a un PNG, que no tiene
`sr-only`: el nombre entero está escrito a un centímetro.
**Un premio se archiva, y lo que hay que decir es qué deja de pasar** (D-199). En pantalla no se
escribe «se desactivó» ni «se eliminó»: lo que cambia es que **ya no aplica para los próximos
sorteos**, y los que ya se jugaron se quedan como estaban. Por eso los avisos dicen «El premio «X» de
{rifa} ya no aplica para los próximos sorteos» y «…vuelve a aplicar…», y no «archivado», que es la
palabra del botón y no la consecuencia.

**Y cuando cambian sus condiciones, se dice para cuándo.** «Cambiaron las condiciones del premio «X»
de {rifa} **para los próximos sorteos**.» Esa última parte es lo único que quien lee no puede deducir:
un cambio no reescribe lo que ya se jugó (BR-J09).

**Cuando una rifa que ya existía pasa a premios configurables, se avisa UNA vez** (D-204): «Cambiaron
los premios de {rifa} para los próximos sorteos: ahora tiene 6 premios.». No seis avisos, uno por
premio —serían seis líneas iguales en cada campana—, y con la misma coletilla de siempre, **«para los
próximos sorteos»**, porque los que ya se jugaron quedan como los resolvió el sistema de siempre. No
dice «transición», ni «configurable», ni «sistema nuevo»: son palabras del código.

**La vista previa de esa transición la lee quien la ejecuta, y sigue la guía igual.** Dice «el sistema
de premios de siempre», no `legacy`; «Vista previa: no se cambió nada.» antes que cualquier otra cosa;
y ante un fallo, **«No se cambió nada: la transición se deshace entera cuando algo falla.»**, que es lo
único que quien la lee necesita saber para no ir a revisar a mano qué quedó.

**Y cuenta los sorteos que conservan el sistema de siempre** (D-206). Es la pregunta que se hace quien
va a aplicarla con sorteos ya jugados: **«Sorteos que ya se jugaron: 44, con el sistema de premios de
siempre»**, debajo cuántos tienen resultado y cuántos no —«Sin resultado confirmado: 25, del 27/07/2026
al 24/08/2026»— y la consecuencia en una frase: **«Si alguno se confirma después, se resuelve con el
sistema de premios de siempre.»**. Aplicada, dice desde cuándo valen los premios nuevos, en hora de
Bogotá: «Premios configurables desde: 16/09/2026, 10:32 p. m.». No se escribe «instante efectivo»,
«frontera» ni `legacy`: son palabras del código, y la vista previa no lleva instante porque esa
transición no va a existir.

**Cuando cambian las fechas de una rifa activa, se avisa, y se dice la fecha nueva** (BR-R12, D-206):
«Cambiaron las fechas de {rifa}: ahora termina el 21 de diciembre de 2026.». Si cambió solo el inicio,
«ahora empieza el …»; si cambiaron las dos, «ahora va del 3 de agosto al 21 de diciembre de 2026», con
el mes y el año escritos una vez. **La fecha anterior no se repite**: viaja en el aviso, pero una idea
por aviso (§13). Y nada de la cartera, ni enlace.

**La pantalla de editar lo anuncia ANTES de guardar, y solo cuando va a pasar** (misma regla que el
aviso de recalcular la ganancia, D-127): con la rifa activa y alguna fecha distinta de la guardada,
**«Al guardar, avisaremos de las fechas nuevas a todas las personas de tu organización, también a
ti.»**. «También a ti» porque quien guarda recibe el suyo (BR-R12, `0065`): la primera versión decía «las
demás personas», y era falso. Volver a la fecha guardada lo retira: ya no va a pasar. Un borrador no lo
dice, porque no avisa.

**«Ganador» sigue prohibido, también aquí** (BR-L15). Un premio configurable dice con qué número y
con cuántas cifras juega; quien acierta tiene una **coincidencia**. Hay una prueba unitaria que falla
si cualquier texto del módulo escribe esa palabra, y por eso la forma de recompensa se llama
**«Alternativas a elegir»** y no «el ganador elige» (D-201). En el código el valor se llama
`winner_choice` —eso no lo lee nadie—, pero **ninguna pantalla lo escribe así**.

**Un premio con alternativas dice que se lleva UNA** (D-201). Las alternativas se separan con «o»,
nunca con «y»: «por una de estas alternativas: Camioneta KIA, Renault Alaskan 2023 y $20.000.000,
$120.000.000 o Renault Logan Zen público 2023 y $70.000.000». La «y» queda para lo que va **junto**
dentro de una misma alternativa —el vehículo y su dinero—, y esa diferencia es justo lo que la
persona necesita entender.

**Y no se dice cuál se llevó, porque no se sabe.** La aplicación no lo registra, así que ningún texto
puede sugerir que sí: es la misma regla de siempre —no se afirma lo que no ocurrió (D-116)—.

**Un cruce entre dos premios se explica nombrando los dos y el día** (BR-J08, D-201). No «hay un
conflicto» a secas, ni «ya existe un premio parecido»: quien lo lee tiene que poder ir a arreglarlo
sin abrir los demás premios uno por uno. Y la salida va en la misma frase: «Cambia las fechas, el
número o las cifras de uno de los dos.»

**Un premio dice desde cuándo y hasta cuándo aplica, con los días en que juega de verdad** (BR-J15).
«Los sábados del 1 al 31 de diciembre» empieza el **5**, y es el 5 lo que se escribe: una vigencia
que empieza un día en el que el premio no juega es una fecha que nadie puede comprobar.

**El calendario se elige; la pantalla no enseña ni un concepto técnico** (D-202). No hay JSON, ni
«regla», ni días ISO, ni marcadores: se elige entre **una fecha**, **del … al …** y **ciertos días
de la semana**, y debajo se lee en español lo que va a jugar. Si algo no encaja —un domingo, una
lotería fija fuera de su día, un período que no incluye los días elegidos— se dice **con la misma
frase que responde la base**, no con un código.

**Y una fecha que alguien escribió NO se mueve sola.** Al elegir una lotería fija, un período de
«ciertos días» se queda con el día de esa lotería —y se explica por qué—, pero en «una fecha» la
fecha se respeta y se avisa de que no encaja. Corregir en silencio un dato que la persona acaba de
escribir es peor que decirle que está mal.

**Un cambio en un premio se guarda como una versión nueva, y eso se dice antes** (BR-J09). El
diálogo de editar abre con «Los cambios se guardan como una versión nueva. El historial conserva las
anteriores.», y si no cambió nada el aviso lo dice tal cual: **«No cambiaste nada, así que no se
guardó una versión nueva.»** Decir «Los cambios quedaron guardados» cuando no hubo ninguno es
exactamente la clase de frase que esta guía prohíbe.

**Activar una rifa nunca ocurre sola** (BR-J16). Guardar el último premio no la activa: hay una
acción explícita, una confirmación que dice qué va a pasar —«Sus boletas podrán venderse y los
premios quedarán anunciados con las condiciones que ves aquí.»— y, mientras no se pueda, el botón
no se ofrece y la pantalla enumera qué falta.

**Y en el detalle de un borrador configurable no hay «Activar rifa»** (D-202, corrección del
2026-09-16). En su sitio va **«Revisar y activar»** —el nombre del tercer paso, que lleva justo ahí—,
porque es la revisión la que dice qué falta. Una rifa heredada conserva «Activar rifa», y ninguna de
las dos acciones aparece para quien no puede configurar los premios.

**Cada alternativa se titula en singular: «Alternativa 1», «Alternativa 2»**, como «Período 1».
Hasta el 2026-09-16 decía «Alternativas 1».

**Las aclaraciones de un premio las va a leer un cliente.** La pantalla lo dice antes de que alguien
escriba: «Las aclaraciones se pueden compartir con los vendedores y con sus clientes: escríbelas
pensando en ellos.» Es la §5 de esta guía —explicar qué ocurrirá— aplicada a un campo de texto libre.

**«Premios ganados» dice lo que se GANÓ, no lo que se entregó** (D-208, Etapa 2). La aplicación no
registra entregas, desembolsos ni pagos de premios, así que ningún texto de esa sección dice
«entregado», «pagado» ni «desembolsado», y nadie es «ganador», «ganadora» ni «premiada» (BR-L15). La
cabecera lo avisa con una frase, porque es lo único que quien mira las cifras no puede deducir: «Los
premios que ganaron tus clientes desde el 9 de agosto de 2026. La entrega de los premios no se
registra aquí.». **La fecha sale de la base** (`prize_award_history_start`, BR-J22): si no se pudo
leer, la frase se queda sin fecha y no inventa una. Hay una prueba unitaria que barre el módulo.

**Lo cierto y lo pendiente se dicen por separado, y un bien nunca vale «$0»** (BR-J20). Cada premio
enseña su valor con una de cuatro formas, y ninguna suma alternativas ni elige una:

| Premio | Se lee |
|---|---|
| Único, en dinero | «$500.000» |
| Dinero y algo en especie | «$2.000.000 en dinero» · «Valor pendiente: también incluye un premio en especie.» |
| Solo en especie | «Valor pendiente» · «Es un premio en especie.» |
| Alternativas a elegir | «Valor pendiente» · «Se elige una de las alternativas.», y las alternativas separadas por «o» |

Arriba, el indicador se llama **«Total conocido en dinero»** y lleva debajo «No incluye lo que está
pendiente de valorar»: es la suma de lo cierto, y el cuarto indicador —**«Con valor pendiente»**—
cuenta cuántos premios faltan por valorar. Un premio único en dinero **no repite** su importe en la
columna del premio: ya lo dice su valor, a un centímetro.

**El aviso de cobertura dice lo que la consulta puede afirmar, y nada más** (BR-J22, `0069`; corregido
en la Etapa 3). Cuántos sorteos ya jugados tienen **el resultado sin confirmar o por verificar**, **entre**
qué fechas caen —«entre el 1 y el 16 de septiembre de 2026», nunca «del … al …», que prometería que todos
los de en medio están igual— y que **puede que esos sorteos tengan premios que no aparecen aquí**:

> «Hay 15 sorteos ya jugados con el resultado sin confirmar o por verificar, entre el 1 y el 17 de
> septiembre de 2026. Puede que esos sorteos tengan premios que no aparecen aquí.»

**Por qué esas palabras.** La cuenta incluye un sorteo cuyo resultado entró en conflicto **después** de
confirmarse, y ese sorteo puede tener ya un premio en la lista, conservado y marcado con «Requiere
verificación». La frase anterior —«Mientras tanto, no sabemos si hubo premios en esos sorteos»— lo
desmentía a un centímetro. Tampoco se escribe «mientras tanto»: prometía que, al confirmarse, se sabría, y
un sorteo del sistema de siempre se confirma sin que su premio aparezca solo (I-142).

No dice «cero premios», no presenta el resto como completo y no cuenta los sorteos cancelados ni los de
rifas que no participan. Su cuenta es de **toda la organización**, así que con **cualquier** filtro —rifa,
fechas, vendedor o cliente— añade «La cuenta es de toda la organización, no solo de este filtro.»; si las
fechas del filtro no tocan el tramo pendiente, el aviso se calla. Las pruebas del aviso comparan con
**frases escritas a mano**, nunca con la misma función que lo produce.

**Cuatro situaciones que no se confunden.** Un fallo de lectura dice «No pudimos cargar los premios
ganados» con «Suele ser algo pasajero. Vuelve a intentarlo en unos segundos.» y «Reintentar», y **no
pinta ni un cero**; sin premios, «Todavía no hay premios registrados» (o «No hay premios con estos
filtros»); lo pendiente de información, el aviso de cobertura; y lo pendiente de valorar, el cuarto
indicador. «Este cliente todavía no tiene premios registrados» se dice **solo** cuando el cliente es el
único filtro: con una rifa o unas fechas además, puede tenerlos fuera de ellas, y lo cierto es «No hay
premios con estos filtros». Una página que no existe se explica con las cifras del conjunto —«Con estos filtros hay 38
premios en 2 páginas.»— y los indicadores siguen siendo los del historial entero.

**Lo que requiere verificación se dice con palabras y el premio se queda** (BR-J18). Un resultado en
conflicto reutiliza la frase de siempre —«La fuente oficial publicó otro número. Requiere
verificación.»—; un número de boleta que cambió después del sorteo dice «El número de esta boleta ya no
es el que jugó en este sorteo. Requiere verificación.». Ninguno de los dos cambia el valor ni esconde
la fila.

**El personal lee «clientes» solo como recuento.** «Clientes con premio» es un número que calcula la
base; en su portal no hay columna, nombre ni enlace de cliente, y un filtro de cliente en la dirección
se descarta. El vendedor, en cambio, filtra por su cliente desde la ficha con **«Ver premios»**, cuyo
nombre accesible **empieza por lo que se ve** —«Ver premios de Ana Torres»—, y el historial lo dice
arriba: «Solo los premios de Ana Torres.», con «Ver todos los premios» al lado.

**El cierre de cuentas lo confirma quien recibe, y cada pantalla lo dice** (D-241, BR-Z05). El botón de confirmar
solo lo ve quien tiene el dinero en la mano: el personal, lo que entrega un vendedor directo; el vendedor a cargo, lo
que le entrega su integrante; el vendedor, una devolución. Los demás no ven un botón que va a fallar: ven **a quién le
toca** —«Marta confirma la devolución cuando reciba el dinero.», «Lo registra Carlos cuando le confirmes que lo
pagaste.»—. Es la misma regla de siempre: se explica la salida, no se ofrece una acción imposible.

**«Confirma únicamente el dinero que ya tienes.»** Va con el saldo de quien recibe, junto al botón. Es la única
frase de prevención que el cierre necesita, porque confirmar es lo que mueve los contadores de todo el mundo.

**El diálogo dice qué va a pasar ANTES de guardar.** Debajo del importe, el **saldo que quedará** y una frase con la
consecuencia: «Se guardará esta entrega y la cuenta quedará cerrada con los valores de hoy.», «…seguirá con saldo
pendiente.» o «…La cuenta se cierra cuando se registren los premios que faltan.». Y la línea que explica la
revalidación: «El saldo se vuelve a comprobar al confirmar. Si cambió, primero verás la diferencia.»

**Si la cuenta cambió mientras se revisaba, se dice que no se guardó nada.** El diálogo «La cuenta cambió» enseña
**Antes** y **Ahora** y termina con «No se ha guardado nada.»: sin esa frase, quien lo ve no sabe si su entrega quedó
dentro. Es la misma familia que la regla de sin conexión (D-116): nunca se da por guardado lo que no llegó.

**Un premio ganado no es un premio pagado, y el texto no lo supone.** Mientras nadie lo registre, la fila dice
**«Falta registrar quién lo pagó»** y la cuenta queda en **Falta información**. Un premio en especie o con
alternativas no vale «$0»: dice **«Valor por confirmar»** y, al registrarlo, pide escribir lo que se pagó —«Es un
premio en especie o con alternativas: escribe el valor que se pagó.»—. Un resultado en conflicto no se paga:
«Resultado por verificar», con la frase de siempre de la fuente oficial. Y el resumen de la tarjeta dice **qué suma**:
«4 premios · $450.000 **pagados**», porque la lista de debajo enseña también el valor de los que nadie ha registrado, y un
total que no suma su desglose tiene que decirlo (D-172).

**El efecto de un premio se dice con nombres, antes de confirmar.** «Este valor se descontará de lo que Ana te entrega.
Su ganancia no cambia.», «…de lo que Carlos entrega. La cuenta de Ana con Carlos no cambia.» o «Lo pagó el dueño:
baja la ganancia del dueño y no cambia lo que se entrega.». La segunda mitad es lo que la persona teme y no puede
deducir: que pagar un premio le quite ganancia.

**Una resta se escribe con su signo y se oye con su palabra.** El cálculo dice «− $900.000»; el signo es `aria-hidden`
y viaja un «menos» en `sr-only`, porque el guion largo no lo lee igual cada lector de pantalla. El color nunca es la
única señal (`CLAUDE.md` §27).

**«Recibido» es solo lo que llegó al dueño, y se dice dos veces donde puede confundirse.** Bajo el listado: «Lo que un
integrante entrega a su vendedor a cargo no se suma a «Recibido».»; y en una cuenta a favor: «La devolución no
aumenta «Recibido».». No es redundante: son los dos caminos por los que alguien creería que se cuenta dos veces.

**El personal lee cifras, no clientes, y la pantalla lo dice al pie**: «Los nombres de los clientes solo aparecen en la
cuenta de su vendedor.». En la cuenta propia del vendedor, en cambio, cada premio lleva **«Cliente: …»**, y lo abonado
a boletas sin pagar se le dice solo a él: «Tus boletas sin pagar ya tienen $X en abonos. Entran en la cuenta cuando
cada una quede pagada.».

**Cerrar una cuenta no es cerrar la rifa, y se escribe donde se ve una cerrada** (D-241, Anexo C): en el recuadro de
una cuenta cerrada o por cerrar, y en el diálogo de cerrar. «Cerrada» es además la etiqueta de una rifa terminada; la frase evita
que alguien crea que acaba de terminar la rifa entera.

**Anular una entrega no la borra, y el diálogo lo dice**: «La entrega de $X deja de contar y el saldo vuelve a subir.
Queda en el historial como anulada.», con **«Motivo de la anulación»** y la línea de siempre: «Queda guardado en el
historial de la cuenta.». Anular aquí es lo mismo que en un pago: definitivo para esa fila, que se queda a la vista.

**Mientras se abre una cuenta, el botón lo dice** (D-244). «Revisar cuenta» —y «Ver cierre»— pasa a **«Abriendo
cuenta…»** en el mismo clic, con el icono girando, hasta que llega la cuenta. Es la familia de «Abriendo…» del menú
(D-104) y de «Reintentando…»: dice lo que está pasando, no «Cargando…». «Cuenta» va sola porque está en la fila del
vendedor, a la altura de su nombre, igual que «Revisar cuenta»; quien escucha la pantalla no tiene la fila delante y
oye **«Abriendo la cuenta de Carlos Ruiz…»**, con el nombre (Anexo C: «cuenta» nunca va sola). En el teléfono la
tarjeta no tiene un texto que cambiar: la flecha gira y la tarjeta toma el fondo de una fila pulsada, con el mismo
anuncio. «Cuentas con tu equipo», la lista del vendedor a cargo, hace lo mismo con el nombre del integrante —«Abriendo
la cuenta de Ana Gómez…»— (D-245): es la misma frase, escrita una vez. Ningún texto promete cuánto falta ni dice que
algo falló: el aviso solo confirma que el clic llegó.

**Etiquetas de estado:** su redacción está fijada y **no se improvisa** — Borrador · Pendiente de
aprobación · Disponible · Asignada · Anulada · Sin pagar · Abonada · Pagada · Activa · Cerrada, más
las tres de una persona: **Invitación pendiente · Cuenta activa · Inactivo**, las dos de un
cliente: **Activo · Archivado** (`CLIENT_STATUS_LABELS`, D-113), y las tres de un recordatorio de
pago: **Activo · Pausado · Archivado** (`PAYMENT_REMINDER_STATUS_LABELS`, D-188), y las siete de una
cuenta del cierre: **Sin boletas pagadas · Falta información · Pendiente · Entrega parcial · A favor del
vendedor · Por cerrar · Cerrada** (`SETTLEMENT_STATUS_LABELS`, D-241). El portal
administrativo usa solo **Sin pagar** y **Pagada** (`ADMIN_TICKET_PAYMENT_STATE_LABELS`, D-198), tomadas
de esas mismas constantes. Fuente única:
`src/lib/constants.ts` (`docs/ARCHITECTURE.md` §8.3). Cambiar una etiqueta significa cambiar ese
archivo, nunca escribirla suelta en una pantalla.

**El estado del cliente se dice arriba, junto al nombre** (D-113). «Archivado» decide lo que se
puede hacer en toda la pantalla —a ese cliente no se le asignan boletas—, así que va en el título y
no en la cuarta casilla de una tarjeta. La insignia dice **qué** pasa; el aviso ámbar de debajo, **qué
implica**, y por eso siguen estando los dos: «Este cliente está archivado: no aparece al asignar
boletas. Su historial se conserva.»

**La paginación dice qué está contando** (D-111). No «Mostrando 1–25 de 118», que deja al lector
adivinando de qué son esos 118, sino **«1–25 de 118 boletas»**, con el término del glosario que
corresponda a la lista: boletas, clientes, pagos. En el teléfono, además, el indicador central dice
**«1 de 5»** y no «Página 1 de 5» —no hay ancho para la palabra—, pero la palabra sigue estando para
quien escucha la pantalla. Los nombres se escriben una sola vez, en `LIST_ITEM_LABELS`, con su
singular y su plural: «1–1 de 1 boleta», nunca «1 boletas».

**Cuando la etiqueta encabeza un grupo, va en plural** (D-112). «Abonadas 9», no «Abonada 9». No es
una etiqueta nueva —esas no se improvisan—, es el plural de las de siempre, y vive donde viven ellas:
`TICKET_PAYMENT_STATUS_PLURAL_LABELS` en `src/lib/constants.ts`. Se usa cuando el texto acompaña a un
recuento; para el estado de **una** boleta se sigue usando el singular.

**El período del panel del vendedor manda sobre lo que pasó, no sobre lo que hay** (D-112). El
selector de arriba a la derecha dice **qué fechas** —«11 a 17 de ago de 2026»— y no el nombre de la
opción, porque «Últimos 7 días» no responde a la pregunta que uno se hace al mirar una cifra. Lo que
cambia con él es el dinero **recaudado** y su tendencia; el inventario y la cobranza son la foto de
hoy y no se mueven. La comparación con el período anterior lo nombra por su duración real —«vs. los 7
días anteriores»—, y si en ese período no entró nada se dice tal cual: **un aumento desde cero no
tiene porcentaje** y escribir «+100 %» sería inventarlo.

**«Registrar abono», también en los accesos rápidos** (D-112). El diseño de referencia decía
«Registrar pago»; la aplicación entera dice **abono** desde el principio y ahí no se cambia. Un
término, un nombre.

**Rojo y gris no dicen lo mismo** (D-112). Rojo es «Sin pagar»: boletas de las que no ha entrado
nada, que es lo que pide atención. El «Por cobrar» del anillo del resumen financiero es **gris**,
porque ahí significa «todavía no»; pintar de rojo la mitad de un gráfico normal convierte una rifa
que va bien en una alarma. Verde es dinero cobrado y azul, abonos.

**Dentro de un anillo solo va un porcentaje** (D-124). Ni un importe, ni un nombre largo: el hueco
central mide una proporción fija del dibujo, así que solo cabe con seguridad un texto de largo
acotado, y un porcentaje siempre mide entre dos y cuatro caracteres. El dinero se escribe **fuera**,
al lado, donde puede crecer. La consecuencia práctica: si un texto nuevo no cabe en el centro de un
anillo, la respuesta nunca es encoger la letra ni agrandar el gráfico, es sacarlo.

**«Total vendido» y «Por cobrar» no son la misma cifra, y por eso no se parecen** (D-124). *Total
vendido* es lo que valen las boletas ya vendidas; *por cobrar*, lo que falta de ellas. El centro del
anillo del panel llamaba «Total a cobrar» a la primera, y era el único sitio de la aplicación que lo
hacía: las otras diez pantallas ya decían «Total vendido». Dos rótulos casi iguales para dos cifras
distintas se leen uno por el otro.

**«Invitación pendiente» no es «Inactivo», y la diferencia importa** (BR-E14). *Inactivo* significa
que alguien le quitó el acceso a esa persona; *invitación pendiente*, que todavía no ha entrado
ninguna vez. Se ven parecidos en pantalla y no lo son: mientras la invitación esté pendiente, quien
la agregó puede corregirle el correo o eliminar el alta, y en cuanto entra ya no. Llamar «Inactivo» a
un integrante recién agregado —que es lo que hacía la aplicación antes de 2026-08-14— sugería un
castigo donde solo había una espera.

**El inventario común dice lo justo para no equivocarse de boleta** (D-257). Antes de apartar, la
confirmación escribe los **dos números, cada uno con su nombre**: un número diario se repite en
varias boletas, y apartar «el 1234» equivocado es el error que esa pantalla tiene que evitar. La
consecuencia que no se ve —que el apartado vence solo— se dice antes de confirmar: «La tendrás 30
minutos para venderla. Si no la vendes ni la devuelves, vuelve sola al inventario común.».

**«Libre» no es «Disponible».** *Disponible* es el estado de cualquier boleta sin cliente; *libre*
es, además, que está en el inventario común y nadie la tiene apartada. Por eso el catálogo interno
pinta «Libre» y no la insignia de estado: «Disponible» ahí sería verdad también para una apartada.

**Lo ajeno se nombra sin dueño.** «No disponible» no dice si la tiene otro vendedor, si está apartada
o si se vendió, y así tiene que ser (BR-I21): cualquier pista sobre la cartera de otro está fuera. El
personal sí lee «Apartada por Ana Torres», porque eso es inventario y no cartera.

**La hora del vencimiento ya trae su punto.** «Vence a las 3:40 p. m.» termina en el punto de «p. m.»:
una frase que acaba con la hora no lleva otro (es la misma regla de `formatClockEs`). Una prueba
unitaria lo vigila en todo el módulo.

**Lo que se cuenta, se cuenta en lo que dice el botón.** La vista previa del generador titula con las
boletas que **se van a crear** —«Se crearán 2 boletas»—, que es lo que dice el botón, y el aviso
dice de dónde sale: «De las 8 combinaciones, 6 ya existen en la rifa: no se crean otra vez.». Si no
hay ninguna nueva, no hay botón: «Generar 0 boletas» no es una acción.

**El portal del comprador le habla a alguien que llegó por un enlace, y dice lo que de verdad pasa** (D-263). Solo
existe en local y con el portal encendido (BR-Y30); estas son sus reglas propias:

* **Agregar no aparta, y se dice antes.** El pie del catálogo y el carrito lo escriben: la reserva empieza al enviar la
  solicitud, y el carrito dice cuántos minutos durará **antes** de enviarla.
* **Lo que no se sabe no se promete.** Tras enviar: «¡Solicitud enviada!» y «{vendedor} ya puede verla.» —no «te
  confirmará»—, con «La solicitud ya está guardada, aunque no envíes el mensaje.» junto al botón de WhatsApp, que es
  opcional. Nunca se dice que el mensaje salió ni que el vendedor lo leyó (BR-W08).
* **Nada se sustituye en silencio.** Una boleta que ya no está disponible se nombra y se deja quitar: «No cambiamos
  ningún número por otro.»
* **Los textos legales son borradores y lo dicen** en cada sitio donde se aceptan: «Textos provisionales: todavía no
  tienen revisión legal.» Ningún texto se presenta como aprobado (BR-Y04).
* **El dinero lo confirma el vendedor.** Su resumen antes de guardar dice «Confirma que este dinero ya está en tu
* **«Cómo pagar» dice dónde pagar y no registra nada** (D-267, BR-Y31, BR-Y32). Con la solicitud recién guardada y la
  reserva vigente: «Copia el dato de la cuenta que prefieras. El pago se hace por fuera de Rifas.», las cuentas y
  «{vendedor} confirmará cuando reciba el dinero.». Cada botón dice **qué** copia y el aviso solo sale si el
  portapapeles respondió; si falla: «No pudimos copiarlo. Selecciona el dato y cópialo a mano.». Nunca «pagado»,
  «enviado» ni «recibido» por copiar un dato o abrir WhatsApp, y el mensaje de WhatsApp tampoco lo dice.
* **Fuera de ese caso no se invita a transferir.** Reserva vencida: **«Confirma la disponibilidad con {vendedor} antes
  de pagar.»**; atendida en parte: revisar sus boletas y escribirle, **sin el importe de la solicitud**; atendida:
  «Atendida no quiere decir pagada»; todas devueltas: «no tienes que pagar por ellas». **«No tiene cuentas»** y
  **«No pudimos cargar las cuentas»** son dos frases distintas, y la segunda lleva «Reintentar».
  cuenta. Un comprobante que te envíen no registra el pago.», y «Se guarda todo junto: si algo falla, no se guarda
  nada.» El resumen cuenta solo los grupos que tienen boletas: «0 pagadas» no dice nada.
* **Una coincidencia no es un premio**: «Una coincidencia no es un premio confirmado. El vendedor te confirmará lo que
  corresponda.» (BR-L15).
* **Antes de aceptar compras anteriores** el comprador ve quién se las propone, cuántas boletas son y si el celular
  coincide, y confirma con una pregunta concreta: «¿Le compraste a {vendedor}?».
* **Los errores no dicen si una cuenta existe** (BR-Y03): la recuperación responde lo mismo siempre —«Si existe una
  cuenta con ese dato, te enviamos un enlace…»— y el ingreso, el error de siempre.
* **El registro pide el correo siempre, y lo dice cuando hay otra sesión** (D-265). Con una sesión del personal abierta
  en el navegador, encima del formulario: «En este navegador está abierta la sesión de {correo}. La cuenta que crees
  aquí será otra, con el correo que escribas abajo.», y la salida como elección: «Si ese es tu correo, activa tu cuenta
  de comprador». «Activar» enseña el correo que va a usar —«Tu cuenta de comprador usará este correo, el mismo con el
  que ingresas a Rifas. Si no es el tuyo, ingresa con otra cuenta.»—: tomarlo sin enseñarlo hizo que el dueño
  activara su propia cuenta creyendo que registraba a un cliente. Tras «Crear cuenta», la frase de siempre —«…no
  creamos otra: ingresa o recupera tu contraseña.»— va con sus dos enlaces, para todo el mundo.
* **Con un filtro puesto, el vacío habla del filtro**: «No hay boletas con estos filtros» y «No hay solicitudes con
  estos filtros», con «Cambia o limpia los filtros para ver las demás.» (D-265).
* **El carrito de quien no ingresó dice lo que de verdad pasa con lo elegido** (D-266): **«Aún no están reservadas»**
  y «La reserva empieza al enviar tu solicitud.», nunca «disponible» ni «reservada», porque ahí nada se comprueba ni
  se aparta. Quitar se dice con lo que se quitó —«Quitaste la boleta 0102 / 2002.»— y su **Deshacer** al lado, y el
  anuncio dice cuántas quedan y el total: «Quitaste la boleta 0102 / 2002. Queda 1 boleta, $120.000 en total.». Con
  el carrito vacío no hay «Crear cuenta y continuar»: no se ofrece seguir con nada.

**La compra del comprador dice en qué etapa está y qué le toca** (D-272, BR-Y46..BR-Y58). Desde Purchase & Sales
Experience V2, para quien compra ya no hay «solicitudes»: hay **compras**, con una etapa, una frase y una acción
principal. Solo en local, como el resto del portal. Sus reglas:

* **Una etapa, una frase, una acción.** El título de la compra es su etapa —«Pendiente de pago»—; debajo, qué
  hacer —«Realiza el pago y envíale el comprobante a Laura.»— y un solo botón principal. Las seis etiquetas viven en
  `PURCHASE_STAGE_LABELS` y no se escriben sueltas.
* **Se nombra al vendedor, no «tu vendedora».** El prototipo lo escribía así; la aplicación no infiere el género de
  nadie y además el nombre dice a quién escribirle.
* **Avisar de un pago no es pagar, y se dice con «indicaste».** «Indicaste que realizaste un pago. Laura tiene que
  verificarlo.» y «tu saldo cambia cuando lo registre». Nunca «pago recibido», «pago enviado» ni «pagado» por haber
  tocado un botón. Junto al botón: **«Abrir WhatsApp no envía nada por ti ni registra tu pago.»** (BR-W08, BR-S14).
* **El mensaje del comprobante habla por el comprador.** «Realicé un pago para mi compra de boletas… Adjunto el
  comprobante para que puedas verificar el pago.» Lo dice él, en primera persona, y lo puede cambiar antes de enviar.
  El de «Tengo una pregunta» no habla de pagos.
* **«Protegidas» no es «reservadas».** La **reserva** son los minutos de antes de pagar, con su hora: «Tus boletas
  están reservadas hasta las 3:40 p. m.». Con el pago avisado se dice **«siguen protegidas mientras se revisa tu
  pago»**, con su fecha; y vencido ese plazo, que siguen protegidas mientras se resuelve. Con el catálogo del
  vendedor cerrado **no se dice**: «El catálogo de Laura ya no recibe compras. Escríbele para revisar tu pago.»,
  porque si dejó de vender sus reservas se cerraron (V2-P-14). No se promete una
  confirmación ni una hora.
* **«Requiere atención» no culpa a nadie.** «Laura todavía no ha confirmado tu pago. Escríbele para revisarlo.» No
  se escribe que el pago «no se encontró»: nadie lo ha dicho todavía (V2-P-04).
* **Una compra vencida dice qué pasó y cómo seguir.** «La reserva terminó sin un pago y las boletas volvieron al
  catálogo.», con **«Volver a intentarlo»**. Y lo único que la pantalla no enseña: «¿Pagaste después de que venciera
  la reserva? Escríbele a Laura: si la boleta ya es de otra persona, no se puede recuperar.»
* **Cancelar dice la consecuencia y sus botones no se confunden.** «Tu boleta volverá al catálogo y otra persona
  podrá comprarla. No se puede deshacer.» —con su plural y su número—, **«Cancelar compra»** y **«Conservar
  compra»**: «Cancelar» a secas, que en los demás diálogos cierra sin hacer nada, aquí haría dudar.
* **Cada tarjeta de boleta dice solo lo suyo** (BR-Y57): pagada, su valor; abonada, valor, abonado y **falta**; sin
  pagar, su **saldo pendiente**. El prototipo decía «Faltante»: aquí es «Falta» (Anexo A).
* **«Sin cuentas» y «no pudimos cargarlas» siguen siendo dos frases** (D-267), y sin cuentas no se ofrece el
  comprobante: se ofrece preguntarle al vendedor.
* **La pista de la tarjeta dice qué toca**: «Falta tu pago», «En revisión», «Revisa tu pago». «Acción pendiente»
  no dice cuál.
* **Al dueño se le dice qué pasa cuando el plazo vence**, en la ficha de la rifa: «Pasado ese plazo no se liberan
  solas: el vendedor recibe un aviso para revisar esa compra.»

Lo que este párrafo **sustituye** de los anteriores, solo para el comprador: «¡Solicitud enviada!» es ahora «Tu
compra quedó guardada y tus boletas están reservadas.»; «Enviar solicitud», «Continuar al pago»; y el bloque «Cómo
pagar», la pantalla «Realiza tu pago». En «Carritos» del vendedor nada de eso cambia todavía.

**La boleta promocional dice lo que tiene la rifa y lo que tiene el cliente, nada más** (D-268, BR-Y35..BR-Y39). Es una
imagen que lee el cliente, así que valen sus reglas:

* **Nada de dinero ni de estado de pago.** Ni precio, ni abonos, ni saldo, ni «pagada». El cliente lo ve en su portal, y
  la imagen se lo dice con la frase aprobada: «Consulta todas tus boletas en tu portal. El enlace está en el mensaje.».
* **Lo que la rifa no tiene, no se anuncia.** «PREMIO MAYOR» y las tarjetas de premios diarios y semanales solo salen si
  la rifa tiene esos premios configurados; sin imagen, un dibujo neutro. Ningún texto ni dibujo promete un premio.
* **«Tienes 1 boleta más.»** en singular, y con tres boletas o menos ningún aviso: contar lo que falta solo cuando falta.
* **«Datos de ejemplo» se dice en la pantalla Y dentro de la imagen**, arriba y abajo, también en lo que se descarga.
  Una imagen de ejemplo que saliera sin marca podría reenviarse como si fuera de un cliente.
* **El Dueño lee qué se verá antes de escribir.** Bajo cada texto, «Se muestra: la rifa tiene 1 premio diario.» o «No se
  muestra: la rifa no tiene premios semanales.»: es lo único que la pantalla no enseña, y evita escribir un título que
  nadie verá.
* **Dónde está la imagen real se dice una vez, arriba**: «La imagen con las boletas de cada cliente la prepara su
  vendedor desde la ficha del cliente, con la versión en uso.» El personal no ve clientes (D-198), y sin esa frase
  buscaría la imagen real en su pantalla.
* **Activar dice lo que pasa y lo que no.** «Las próximas imágenes se prepararán con esta versión. Las que ya se
  descargaron no cambian, y esta versión ya no se podrá editar: para cambiarla, la duplicas.»
* **Descargar no es enviar.** Bajo los botones del vendedor: desde D-269 la vista para compartir lo dice de todas sus
  acciones a la vez —«Rifas no envía nada: tú eliges el chat y envías el mensaje.»— (la familia de BR-S14). Hasta
  entonces la ficha decía «Descargar no envía nada: guarda la imagen en este dispositivo.»; dos frases con «no envía
  nada» seguidas serían ruido.

**Compartir la boleta promocional dice lo que pasó, a quién y qué se va a mandar** (D-269, BR-Y41..BR-Y45):

* **Primero lo guardado, con lo de esta operación.** «Operación guardada», «2 boletas asignadas a Ana Torres.», «1
  boleta devuelta al catálogo.», «Recibiste $120.000.» o «Sin abono.», y lo que queda: «Queda 1 boleta por atender en
  esta solicitud.» o «Ya no quedan boletas por atender en esta solicitud.». Se cuenta en lo que respondió la base, no
  en lo que se eligió. Recuperada tras una respuesta perdida: «Esta operación ya estaba guardada» y «No se repitió
  nada: ni la venta ni el abono.». Si no se sabe si se guardó: «No pudimos confirmar si la operación se guardó.
  Vuelve a tocar «Confirmar y guardar»: si ya se había guardado, no se repite nada.».
* **Compartir se propone solo si se asignó algo**: devolver o dejar pendiente no lo ofrecen. Mientras llega la página
  recargada, el botón dice «Actualizando la solicitud…»: el recuento de la imagen tiene que ser el nuevo.
* **La imagen enseña todas las boletas de hoy, y se dice con cifras**: «La imagen muestra las 5 boletas que Ana tiene
  hoy contigo en Rifa Navidad: las 2 que acabas de asignar y 3 que ya tenía. Muestra tres y dice cuántas faltan.». El
  mensaje no dice que se asignaron hoy.
* **El mensaje predeterminado es el aprobado** —«Estas son tus boletas de [rifa]. Puedes consultar la lista completa
  y el detalle de tus compras en tu portal.»— y sin portal se queda en la primera frase: no se promete lo que no hay.
  Debajo, «Puedes cambiarlo: el cambio vale solo para este envío. El enlace al portal se agrega al final, siempre.».
* **Sin portal se dice por qué, antes de compartir**: sin cuenta de comprador vinculada, con las compras anteriores
  rechazadas o sin la dirección de Rifas. Con la propuesta pendiente: «En su portal verá las compras anteriores cuando
  acepte vincularlas; las de solicitudes las ve desde ya.».
* **Cada dispositivo, su indicación**: con archivo y texto, «Elige WhatsApp y el chat de tu cliente…»; con solo
  archivo, «compártela y después copia el mensaje y pégalo en el mismo chat»; sin compartir archivos, descargar,
  abrir el chat y adjuntarla. Sin teléfono que sirva, se explica que no hay chat directo.
* **Cancelar no se comenta, un fallo sí.** Cerrar el menú no produce ningún aviso; si copiar falla, «No pudimos
  copiar el mensaje. Selecciónalo abajo y cópialo a mano.» se queda bajo el mensaje, que queda seleccionado. Si la
  imagen falla justo después de confirmar: «La operación sí quedó guardada. No pudimos preparar la imagen: reintenta;
  no se repite la venta.».
* **Nunca «enviado», «entregado», «pagado» ni «paz y salvo»** (BR-S14, BR-W08). Una prueba unitaria barre los textos.

**La desactivación segura le dice al personal cuánto hay pendiente, y nunca de quién** (D-274, BR-Y59..BR-Y66). Al pulsar «Desactivar» en un vendedor, el diálogo pregunta primero a la base y dice una de tres cosas:

* **Nada lo impide:** la consecuencia de siempre —«dejará de poder ingresar de inmediato…»— y, si tiene compras sin pago, que se cancelarán: «2 compras pendientes de pago se cancelarán y sus boletas volverán a quedar disponibles.»
* **Todavía no se puede:** el título lo dice —«Todavía no se puede desactivar»— y la frase cuenta: «Julián tiene 2 compras con un pago por verificar y 1 abono avisado sin registrar. Pídele que las resuelva y vuelve a intentarlo: mientras tanto, las boletas de esas compras siguen protegidas.» Debajo, **«Aquí solo se ven las cantidades. Los clientes, comprobantes y abonos son de su vendedor.»**: es lo que evita que alguien busque un detalle que no existe.
* **Urgencia de seguridad:** a quien puede, «Suspender de inmediato», que dice lo que **no** pasa —«Las boletas protegidas por un pago avisado NO se liberan, y nadie más ve a sus clientes ni su dinero»— y pide el motivo. A quien no puede, a quién pedírselo: «el Dueño puede suspender el acceso de inmediato.»

El cierre de cuentas pendiente va en un aviso aparte y **no** se presenta como un impedimento. Ningún texto promete que alguien resolverá lo que quedó; dice **quién puede**: «Quedarán por resolver hasta que se le reactive o el Dueño las resuelva desde su ficha.» (P04: hasta V2-P-15 decía «o se decida otro procedimiento», y la ficha, que solo las resolvía su vendedor de vuelta; desde D-292 el Dueño las resuelve en «Sus clientes y boletas».)

**Al comprador se le dice lo que sí pasa.** Una compra sin pago de un vendedor que salió: «{vendedor} ya no recibe compras, así que esta compra se canceló. No tienes que pagar por ella.» Una con el pago avisado: «Tus boletas siguen protegidas. {vendedor} no está recibiendo compras nuevas en este momento: escríbele para revisar tu pago.» —hasta la `0092` esa protección no se podía prometer, y no se prometía—.

**«Ventas pendientes» le dice al vendedor qué le toca, y el editor no deja suponer un pago** (D-275, BR-Y68..BR-Y78). Solo en local. Sus reglas:

* **Primero lo suyo.** La lista abre con «Por confirmar» —«Avisaron de su pago. Compruébalo en tu cuenta y confirma la venta.»— y deja para después «Pendientes de pago» —«Todavía no han avisado de un pago. No tienes que hacer nada.»—. Sin nada: **«Todo al día»**.
* **Un aviso de pago no es un pago, y se dice donde se confirma:** «Compruébalo en tu cuenta antes de confirmar: el aviso no es un pago.» y, en el resumen, «Un comprobante que te envíen no registra el pago.»
* **El estado se lee, no se elige.** Al escribir lo recibido la boleta dice Sin pagar, Abonada o Pagada, con su barra y «$50.000 de $120.000 · Falta $70.000».
* **Un monto que no sirve se dice, no se corrige:** «No puede pasar de $120.000, el precio de la boleta.»; y el global, «Ese monto supera el valor de las boletas ($360.000). Escribe $360.000 o menos.»
* **El resumen cuenta solo lo que hay** —«1 boleta pagada», «2 boletas abonadas»— y dice las dos cosas que no se ven: «Se guarda todo junto: si algo falla, no se guarda nada.» y, sin dinero, «Sin abono: las boletas se asignan y queda el saldo completo.»
* **«No encuentro el pago» dice lo que no hace:** «Sus boletas siguen protegidas y no se registra ningún pago.» Al comprador no se le culpa: «{vendedor} no encuentra tu pago. Revisa tu comprobante y vuelve a enviárselo.»
* **El cliente no se pregunta si no hay duda:** «Ya forma parte de tus clientes.» o «Se agregará a tus clientes al confirmar la venta.»
* **Mientras la página carga, el botón dice «Preparando el formulario…»**, como los demás formularios (D-247).

**Confirmar una venta y registrar un abono se escriben con las mismas piezas** (P02.1, D-277). Sus reglas:

* **Lo recibido se escribe en cada boleta y el total se deriva.** El campo dice **«Recibido hoy»** (venta) o **«Recibido en este abono»** (abono) y se oye con la boleta. Junto a él, **«Pago total»** o **«Pagar saldo»**. No hay un monto global que obligue a nada: «Repartir un pago» reparte una vez —«Reparte el dinero entre estas 3 boletas. Después puedes ajustar cada valor.»— y desaparece.
* **Un valor que no sirve se dice y no se toca**: «Escribe cuánto recibiste: $0 si no recibiste nada.», «El valor no puede ser negativo.», «Escribe el valor en pesos enteros, sin decimales.», «No puede pasar de $120.000, el precio de venta de la boleta.» (o «el saldo de la boleta» en un abono). El total, mientras tanto, es «—».
* **El precio de venta se ve siempre**, con el de la rifa tachado si hubo rebaja, que se oye como «antes $120.000». Cambiarlo dice de dónde sale la rebaja: «La rebaja sale de tu ganancia.» (D-099).
* **La revisión nombra cada boleta**, y el aviso dice lo que hay que comprobar con la cifra: «Comprueba que recibiste los $210.000 antes de confirmar.». Sin dinero: «Las boletas se asignarán a {cliente} sin abono: quedará pendiente su valor de $360.000.», nunca que se recibió algo.
* **El resultado dice lo que guardó la base**: «3 boletas asignadas a Darío López.», «Ya formaba parte de tus clientes.» o «Agregamos a Camila Reyes a tus clientes.», y, si quedó algo, «Venta parcialmente confirmada» con «Queda 1 boleta por atender en esta compra.».
* **Compartir dice lo que el dispositivo permite y nada más**: «Selecciona WhatsApp y el chat de tu cliente para compartir.» con el menú del teléfono; «Descarga la imagen, copia el mensaje y abre WhatsApp para enviarlos.» sin él. Siempre: «Rifas no envía nada: tú eliges el chat y envías el mensaje.».
* **Un abono avisado por el comprador es dinero por verificar**: «Tu cliente avisó de un abono desde su portal el … Compruébalo en tu cuenta: el aviso no es un pago, y aquí solo registras el dinero que de verdad recibiste.».
* **Sin respuesta del servidor en un abono no se promete nada**: «No pudimos confirmar si el abono se guardó. Revisa los pagos del cliente antes de volver a intentarlo, para no registrarlo dos veces.» (I-229: el registro de abonos no tiene reintento seguro).

**Una pantalla que se actualiza sola no lo anuncia con un diálogo** (D-280, BR-Y97). El cambio se ve —la etapa nueva, el saldo nuevo— y quien usa un lector de pantalla oye una frase: «La información de esta pantalla se actualizó.». Ni «sincronizando», ni un indicador de conexión, ni un aviso por cada refresco: la persona no tiene que saber que existe un canal. Si llega un aviso con la pantalla abierta, se dice con una nota discreta que no bloquea ni redirige, y **no** se dice si la persona ya está en la pantalla a la que llevaría.

**Con algo escrito sin guardar, se avisa y se deja decidir** (D-280, BR-Y96). «Esta compra cambió. Hubo un cambio mientras la editabas. Actualiza para verlo antes de confirmar. Si cambiaron sus boletas, tendrás que escribir los valores otra vez.» Son las tres partes de §7 —qué pasó, qué hacer, qué se conserva o se pierde— y el botón dice la acción: **«Actualizar ahora»**.

**Un aviso dice un hecho real, una vez, y no promete lo que no pasó** (D-281, BR-Y99, BR-Y109).

* Una confirmación **parcial** no dice «tu compra fue confirmada»: dice cuántas boletas son suyas y cuántas siguen en proceso.
* El abono que salda una boleta dice **«quedó pagada»**; no se le suma otro aviso de «registró un abono».
* **Ningún aviso lleva importes, teléfonos ni cuentas.** El dinero se lee dentro, en la compra o en la boleta.
* Al vendedor se le pide **verificar el dinero recibido**; nunca se dice que Rifas recibió algo ni que llegó un comprobante (BR-W08).
* Cuando el vendedor devolvió todas las boletas de una compra, al comprador no se le dice «no tienes que pagar»: **«Si ya habías pagado, escríbele.»** (I-232).
* El escalamiento dice **de qué vendedor y cuántas**. Nunca de qué cliente.
* En el teléfono —pantalla bloqueada— todo es genérico (BR-V05), y la compra nueva no apura: «Todavía está pendiente de pago.»

**La ayuda se escribe como una respuesta, no como un manual** (D-282, BR-Y105..BR-Y108). El título es la pregunta que alguien se hace —«Cómo repartir un pago», «Qué significa «Por confirmar»»—; el cuerpo, dos o tres frases, una idea cada una; si hay un orden, pasos numerados que empiezan por un verbo. Cita los botones con sus palabras exactas y entre comillas angulares. Lo imprescindible para no equivocarse **no** va en una ayuda: va escrito en la pantalla. Y se dice **rebajar**, no «descuento», también aquí (D-099): el encargo de P03 escribía «aplicar un descuento» y manda el glosario.

**El botón de ayuda siempre tiene texto.** «Ayuda», con su icono, y un nombre accesible que dice de qué: «Ayuda: cómo confirmar la venta». Un «?» suelto obliga a adivinar. Una sugerencia se descarta con **«Entendido»**, no con una «×»: confirma que se leyó y dice lo que hace.

## Anexo B — Dónde vive cada texto

| Tipo de texto | Dónde se escribe |
|---|---|
| Etiquetas de estado, roles y métodos de pago | `src/lib/constants.ts` |
| Los dos textos de ejemplo de un campo de teléfono | `src/lib/phone.ts` (`PHONE_PLACEHOLDER`, `PHONE_WITH_CODE_PLACEHOLDER`, D-184). **Ninguna pantalla los escribe**: los pone `PhoneInput` |
| El control de orden del teléfono, y su nombre accesible | `src/components/data/ListSortSelect.tsx` (D-215). Quien lo usa pasa el nombre: «Ordenar las boletas», «Ordenar los clientes» |
| Las frases de cada orden que se ofrece en el teléfono, la del orden por defecto y la de uno que la consulta aplica sin que el teléfono lo ofrezca | `src/features/tickets/sort-options.ts` y `src/features/clients/sort-options.ts` (D-215, D-216), **cada una con las suyas**. Ahí viven también `ticketDefaultSortLabel` —que dice «Las que mejor coinciden» mientras hay búsqueda— y `describeTicketSort` / `describeClientSort`. Las del **personal** están en el mismo archivo de boletas: `STAFF_TICKET_SORT_OPTIONS` y `describeStaffTicketSort` (D-217). Una prueba comprueba que ninguna opción pida algo que la consulta rechace, y otra que las del personal no nombren cliente ni dinero |
| Nombre de lo que cuenta cada listado en su paginación | `src/lib/constants.ts` (`LIST_ITEM_LABELS`, D-111) |
| El historial de abonos de la ficha del cliente: su estado vacío, «Esa página no existe», «El historial tiene 130 abonos en 6 páginas.» e «Ir a la primera página» | `src/features/payments/components/ClientPaymentsHistory.tsx` (D-219). Su barra cuenta **abonos** (`LIST_ITEM_LABELS.clientPayments`), no pagos: lo que dice el título de su sección |
| Etiquetas de estado de pago en plural, para encabezar grupos | `src/lib/constants.ts` (`TICKET_PAYMENT_STATUS_PLURAL_LABELS`, D-112) |
| Nombres de los períodos del panel del vendedor | `src/features/dashboard/date-range.ts` (`DASHBOARD_RANGE_LABELS`, D-112) |
| Textos de las piezas del panel del vendedor | `src/features/dashboard/components/`, una por pieza (D-112, D-171, D-175) |
| «Recaudado», «Lo que entró en estas fechas» y la comparación con el período anterior | `src/features/dashboard/components/CollectionTrendCard.tsx`, **todos juntos** (D-175) |
| «Ganancia por boleta» y sus tres líneas de apoyo | `src/features/dashboard/components/SellerEarningsCard.tsx` (D-175) |
| Los textos de «Estado de cobro» propios del vendedor: título, inventario del encabezado y las cuatro cifras | `src/features/dashboard/components/CollectionStateCard.tsx` (D-171, D-172) |
| El reparto por estado de pago —«Boletas vendidas según su pago», los tres grupos, «Deben», «Todavía deben», «Ya abonaron», «Cobrado» y la frase de la igualdad—, que usan **los dos portales** | `src/features/dashboard/components/CollectionBreakdownSection.tsx`, **todos juntos** (D-171, extraído en D-182). Lo único que cambia entre portales es a qué listado enlaza |
| ~~Textos del «Resumen de cobranza» del panel administrativo~~ | **Retirados en D-198** con `CollectionSummaryCard.tsx`: el personal ya no ve dinero |
| Rótulos del inventario del panel administrativo —«Registradas», «Pagadas» y «Sin pagar» incluidos—, las columnas del resumen por vendedor y el aviso de que esa tabla está acotada | `src/app/(protected)/owner/dashboard/page.tsx` (D-182, D-183, D-198) |
| «Pagada» y «Sin pagar» del portal administrativo, en singular y en plural | `src/lib/constants.ts` (`ADMIN_TICKET_PAYMENT_STATE_LABELS` y `ADMIN_TICKET_PAYMENT_STATE_PLURAL_LABELS`, D-198). **Reutilizan** las palabras del vendedor: no se escriben otra vez |
| Las pistas del buscador de boletas del personal | `src/features/search/hints.ts` (`adminTicketSearchHint` y `adminTicketSearchEmptyDescription`, D-198) |
| Por qué una boleta no admite una acción de lote, en el portal administrativo | `src/features/tickets/selection/eligibility.ts` (D-198): sin nombrar abonos, clientes ni precios |
| Las dos frases del importador que rechazan cliente y abono | `src/features/tickets/import/review.ts` (`IMPORT_CLIENT_NOT_ALLOWED` e `IMPORT_ABONO_NOT_ALLOWED`, D-198) |
| Los seis rótulos de «Mis boletas», «Registradas» incluido | `src/features/dashboard/components/TicketsOverviewCard.tsx` (D-172) |
| Etiquetas de estado de un cliente («Activo», «Archivado») | `src/lib/constants.ts` (`CLIENT_STATUS_LABELS`, D-113) |
| Encabezados de columna | El `header` de cada columna, en el `*Table.tsx` de su módulo (D-114) |
| Rótulos y textos de la ficha del cliente | `src/features/clients/components/ClientInfoCard.tsx` y `ClientTotals.tsx` (D-113) |
| Rótulos del resumen de pago de una boleta («Abonado», «Pendiente», «de $120.000») | `src/features/tickets/components/TicketPaymentSummary.tsx` (D-124) |
| Los títulos de las seis tarjetas del detalle de boleta del vendedor: «Números de la boleta», «Cliente», «Información de venta», «Estado y resumen de pago», «Abonos de esta boleta» y «Detalles de la boleta» | El `title` de cada `TicketDetailCard` en `src/app/(protected)/seller/tickets/[ticketId]/page.tsx`; «Números de la boleta», en `TicketNumbersCard` (`features/tickets/components/TicketDetailParts.tsx`, D-234); los dos de las tarjetas que son componentes, en `TicketPaymentSummary.tsx` y `TicketPaymentsCard.tsx` (D-231). «Resumen de pago» ya no se escribe como rótulo: lo dice el título |
| Los títulos de las cuatro tarjetas del detalle de boleta del **personal** —«Números de la boleta», «Vendedor y rifa», «Estado y venta» y «Detalles de la boleta»— y sus rótulos: «Vendedor», «Rifa», «Estado», «Estado de pago», «Sin venta», «Fecha de venta», «Paz y salvo», «Creada», «Anulada», «Motivo de anulación» y «Código interno» | `src/app/(protected)/owner/tickets/[ticketId]/page.tsx` (D-234); «Números de la boleta», en `TicketNumbersCard`, **la misma** del vendedor, y la fila «Aprobada», en `ApprovalDetailLine` (I-211) |
| La nota del código interno —«El código interno lo genera el sistema para identificar la boleta por dentro. Para buscarla, usa sus números.»— y «Sin número», lo que se oye cuando falta uno de los dos números | `InternalCodeNote` y `TicketNumbersCard`, en `TicketDetailParts.tsx`, **una vez para los dos portales** (D-234). «Sin número» es `sr-only`: a la vista sigue la raya |
| La fila «Aprobada» de «Detalles de la boleta» y su «Todavía no», en los **dos** portales | `ApprovalDetailLine`, en `TicketDetailParts.tsx`, **una vez para los dos portales** (D-234, I-211). Dice la fecha si la boleta se aprobó y «Todavía no» **solo** en una pendiente de aprobación; en las demás —las que crea el personal, que nunca se aprueban— la fila no se escribe. El «Todavía no» de «Fecha de venta» y de «Asignada», en el detalle del vendedor, sigue en su página |
| Lo que va dentro de un anillo: el pie bajo el porcentaje | Lo pasa quien lo usa, en `caption` / `centerCaption` (D-124) |
| Nombres del menú (lateral, barra inferior y menú de usuario) | El `layout.tsx` de cada portal: `label` y, para la barra inferior, `shortLabel` (D-106) |
| «Cerrar el menú» y «Abrir el menú», los **dos únicos** textos de ese botón | `src/components/layout/AppSidebar.tsx` (D-131, D-132) |
| Leyendas de la tarjeta de boleta del teléfono | `src/features/tickets/components/TicketCardList.tsx` (D-107) |
| Rótulos de la tarjeta de cliente del teléfono («Boletas», «Saldo») | `src/features/clients/components/ClientCardList.tsx` (D-136) |
| La leyenda «Diario · Semanal» y el enlace que nombra la boleta, para las cuatro listas | `src/features/tickets/components/TicketNumbers.tsx` (D-130) |
| Encabezados y rótulos del dinero de «Mis boletas» («Abonado», «Falta», «Progreso») | `src/features/tickets/components/TicketsTable.tsx` y `TicketCardList.tsx` (D-130) |
| Encabezados y rótulos del dinero de «Boletas de este cliente» («Saldo pendiente», «Saldo», «de $120.000», «58 % abonado») | `src/features/tickets/components/ClientTicketsTable.tsx` y `ClientTicketCardList.tsx` (D-130) |
| Lo que anuncia una barra de cobro a quien no la ve (`aria-label`) | Lo pasa quien la usa, en `label`; la redacción vigente es «42 % abonado» (D-130) |
| «Seleccionar varias» y su «Cancelar» | `src/features/tickets/selection/components/TicketSelectionModeButton.tsx` (D-108) |
| Nombres de las dos formas de pagar a un vendedor | `src/lib/constants.ts` (`COMMISSION_MODEL_LABELS`, D-127): los mismos en las dos altas y los dos cambios (D-237) |
| Todos los textos de la configuración de ganancias: «Configuración» y «Ganancias de vendedores», la lista general, el editor de tramos, «Cómo le vas a pagar» —con la nota, el tope y el ejemplo de la cifra—, la ficha «Cómo se le paga», el cambio y sus avisos, y lo que lee el vendedor en su panel y en «Mi equipo» | `src/features/commissions/copy.ts` (`EARNINGS_COPY`), **todos juntos** (D-237). `CommissionModelField` ya no escribe ninguno |
| Las frases que rechazan una lista de tramos | `src/features/commissions/tiers.ts` (`TIER_MESSAGES`). **Viven también en SQL**, en `commission_tiers_problem` de la `0078`, y una prueba unitaria las compara letra por letra: cambiar una es cambiar las dos, con una migración nueva |
| Lo que responde la base cuando un acuerdo no cabe (par padre–hijo, rifa, rebajas, la mitad) | Los `raise` de la `0078`: `commission_pair_problem`, `commission_discount_problem` y los de `memberships_validate_seller_agreements` y las RPC. Dicen qué par, con qué conteo y qué cifras |
| Lo que responde la base a quien no es el padre y cambia la ganancia de un integrante: «La ganancia de un integrante la decide su vendedor a cargo. Pídele que la cambie desde «Mi equipo».» | El `raise` de `memberships_validate_seller_agreements` en la `0079` (D-238). Ninguna pantalla lleva a él —el personal no tiene ese botón—: lo recibe quien lo intenta por la API. Dice quién decide y dónde, sin «permiso denegado» |
| El rechazo previo del alta del equipo cuando la cifra supera el tope | `src/features/team/actions.ts` (`teamOfferProblem`), con las **mismas palabras** que la base: «No puedes pagarle más de … por boleta: es lo que ganas tú por cada boleta, y de ahí sale su ganancia.» |
| Aviso de recálculo y «Guardar y recalcular» del integrante | `src/features/team/components/TeamCommissionDialog.tsx` (D-127) |
| Rótulos de la tarjeta «Cuánto gana» de la ficha del integrante | `src/features/team/components/TeamCommissionCard.tsx` (D-127) |
| Errores de validación de formularios | `schemas.ts` de cada módulo de `src/features/` (mensajes de Zod) |
| Errores devueltos por el servidor | `src/lib/errors.ts` (`mapPgError`) y los `RAISE` de las migraciones |
| Nombre y descripción de cada reporte | `src/features/reports/schemas.ts` (`REPORT_LABELS`, `REPORT_DESCRIPTIONS`, y `STAFF_REPORT_DESCRIPTIONS` para los dos que el portal administrativo describe distinto, D-198) |
| Textos de «Ventas por fecha»: nota del «Abonado», estado vacío, rango al revés, encabezados | `SalesByDateReport`, dentro de `src/features/reports/components/ReportsView.tsx` (D-151) |
| Encabezados del CSV de «Ventas por fecha» | `src/features/reports/export.ts` (`salesByDateColumns`, D-151) |
| Títulos y descripciones de pantalla | `PageHeader` de cada `page.tsx` |
| Nombre de la **organización** que se lee en la barra lateral y en el encabezado del móvil | **No es un texto: es el dato `organizations.name`** de la base de datos (D-126). No se busca en el código |
| Estados vacíos | `EmptyState` (`src/components/data/`) |
| Pistas y avisos de los buscadores | `src/features/search/hints.ts`, **todos juntos** |
| Mensajes de la columna «Abono» de un archivo (qué se entiende y qué no) | `src/features/tickets/import/abono.ts`, **todos juntos** (D-129) |
| Lo que explica el importador antes de elegir el archivo | `src/features/tickets/import/components/ImportDropzone.tsx` |
| Encabezados y resumen de la vista previa del importador | `src/features/tickets/import/components/ImportPreview.tsx` |
| Confirmaciones de acciones sensibles | `ConfirmDialog` (`src/components/feedback/`) |
| La marca de la boleta desde la que se abrió el formulario de abono | `src/features/payments/components/PaymentForm.tsx` — «La que estabas viendo» (D-133) |
| Título, rótulos y botones de corregir un abono | `src/features/payments/components/EditPaymentDialog.tsx` — «Editar abono», «Valor actual», «Nuevo valor», «Guardar cambios» (D-134); el aviso del tope y del cero, y el texto de ejemplo «Escribe el valor» (D-158) |
| Título, rótulos y botones de corregir el precio de una boleta | `src/features/tickets/components/EditSalePriceDialog.tsx` — «Editar precio de venta», «Precio de venta actual», «Nuevo precio», «Guardar cambios» (D-137) |
| Título, rótulos y botones de cambiar el cliente de una boleta | `src/features/tickets/components/ReassignTicketClientDialog.tsx` — «Cambiar cliente», «Ahora la tiene», «Motivo de la corrección», «Crear cliente y cambiar» (D-168) |
| Los dos avisos de por qué una boleta ya no puede cambiar de cliente **ni liberarse** | `src/features/tickets/reassign-client.ts`, **los dos juntos** (D-168, ensanchados en D-169) |
| El aviso de la rifa cerrada, y quién de los tres se pinta | `src/features/tickets/release-ticket.ts` (`ticketClientNotice`, D-169) |
| Todos los textos del paz y salvo: título, ayuda, los dos estados, su forma corta, la nota de la carga inicial y «Guardando…» | `src/features/tickets/clearance-receipt.ts` (`CLEARANCE_COPY`), **todos juntos** (D-170) |
| Título, aviso, rótulos y botones de liberar una boleta | `src/features/tickets/components/ReleaseTicketDialog.tsx` — «Liberar boleta», «Número diario», «Número semanal», «Cliente actual», «Motivo de la liberación», «Confirmar liberación», «Liberando...» (D-169); y, si la venta salió de un apartado, el aviso que dice que vuelve al inventario común y «La boleta … volvió al inventario común.» (D-258) |
| Estado vacío del buscador de clientes al cambiar el cliente | El `emptyMessage` que le pasa `ReassignTicketClientDialog` a `ClientOptionsPicker` (D-168) |
| Quién recibe el abono, debajo del título | `src/features/payments/components/PaymentClientBanner.tsx` — «Abono para», **Cambiar** (el nombre accesible sigue siendo «Cambiar de cliente», D-138) |
| Rótulos de cada boleta en el teléfono al repartir un abono | `src/features/payments/components/PaymentAllocationCards.tsx` — «Boleta», «Debe», «Abonar ahora», «Saldo después del abono», «Quedará» (D-138) |
| Mensajes de éxito | El `toast` de cada Server Action, en su componente cliente |
| Pasos del recorrido guiado (título y explicación) | `src/features/tour/tours.ts`, **todos juntos** |
| Texto de los avisos de la campanita | `src/features/notifications/text.ts`, **todos juntos** (D-093) |
| «Fuente oficial» y «Verificado por N fuentes», la línea de procedencia | `src/features/lottery/dashboard.ts` (`LOTTERY_DASHBOARD_COPY`) y `LotteryResultsCard.tsx` (D-162) |
| Textos del recuadro de resultados oficiales del Panel | `src/features/lottery/dashboard.ts` (`LOTTERY_DASHBOARD_COPY`) y `LotteryResultsCard.tsx` (D-147). Los avisos de programación reutilizan `notificationMessage` |
| Rótulo del día de cada tarjeta («Hoy», «Ayer», «Mañana» o el día de la semana) | `relativeDayLabel`, en `src/features/lottery/dashboard.ts` — se **calcula**, no se escribe suelto en la pantalla (D-167) |
| Encabezado de la hora («Juega hoy a las», «Juega mañana a las», «Juega el jueves a las») | `LOTTERY_DASHBOARD_COPY.playsToday` / `playsTomorrow` / `playsOn` (D-167) |
| «Sorteo 2862» y «Correspondiente al …» | `LOTTERY_DASHBOARD_COPY.drawNumber` y `referenceDay` (D-167) |
| «Actualizado automáticamente cada día», al pie del recuadro | `LOTTERY_DASHBOARD_COPY.autoUpdate` (D-167) |
| Los textos de la forma compacta: «Loterías», «Próxima», «Último resultado», «Ver detalle», «Ocultar detalle» y «de las loterías» | `src/features/lottery/dashboard.ts` (`compactTitle`, `upcomingRow`, `lastResultRow`, `showDetail`, `hideDetail`, `detailSubject`, D-180). Los **pinta** `LotteryCompactCard.tsx`, que los recibe como props: los textos no se escriben dentro del componente cliente (D-181) |
| El recuento corto de coincidencias | `compactMatchText`, en ese mismo archivo — se **calcula**, no se escribe suelto en la pantalla (D-180) |
| Lo que anuncia el hueco del recuadro mientras llega — «Buscando los resultados oficiales…» | `LOTTERY_DASHBOARD_COPY.loading`, y lo pinta `LotteryResultsSection.tsx` (D-155) |
| Nombre de la aplicación instalada y su descripción | `src/lib/pwa.ts` (D-115) |
| Ofrecimiento de instalar, y las instrucciones de iPhone | `src/features/pwa/copy.ts`, **todos juntos** — los leen la tarjeta del panel y la opción del menú de usuario (D-123) |
| Aviso de versión nueva | `src/features/pwa/components/ServiceWorkerManager.tsx` (D-116) |
| Pantalla sin conexión | `src/app/offline/page.tsx` y `components/OfflineRetry.tsx` (D-116) |
| «Preparando el formulario…» y el aviso sin JavaScript, en todo formulario que llega en el HTML del servidor | `src/components/form/HydratedSubmitButton.tsx` (`FORM_PREPARING_LABEL` y `FORM_NEEDS_JAVASCRIPT`; D-247, D-249). Ningún formulario los escribe: los de acceso y de contraseña los reciben de `AuthSubmitButton`, y los de cliente, rifa y boleta usan `HydratedSubmitButton` y `FormNoScriptNotice` |
| «Mostrar …» y «Ocultar …», el nombre del ojo de un campo de contraseña | Los dos verbos, en `src/components/form/PasswordInput.tsx` (D-255, D-256), en un `sr-only` del botón y **no** en `aria-label`, que `getByLabel('Contraseña')` también lee. Lo que muestra lo pasa cada formulario en `subject`: «contraseña» por defecto (el ingreso); «nueva contraseña» y «confirmación de contraseña» en `ResetPasswordForm` y `ChangePasswordForm` |
| Asunto y texto de los dos correos de Auth: la invitación («Tu invitación a Rifas», «Crear mi contraseña») y el de elegir contraseña («Elige tu contraseña de Rifas», «Elegir mi contraseña»), que también sale con «Reenviar acceso por correo» | `supabase/templates/invite.html` y `recovery.html`; los asuntos, en `supabase/config.toml` (I-206, D-254). **En producción viven en el panel de Supabase**: cambiar uno es cambiar el archivo y pegarlo allí, con el SMTP propio activo, que es cuando el panel deja editarlas. El de elegir contraseña no da por hecho que la persona la pidió. Una prueba unitaria vigila el enlace y los asuntos |
| «Estamos actualizando Rifas», «Vuelve a entrar en unos minutos. Lo que ya registraste sigue guardado.» y «Reintentar», la pantalla de la pausa | `src/app/mantenimiento/page.tsx` (D-239) |
| «Estamos actualizando Rifas. Vuelve a intentarlo en unos minutos.», lo que responde una acción durante la pausa | `src/lib/maintenance-pause.ts` (`MAINTENANCE_PAUSE_MESSAGE`, D-239). **Vive también en SQL**, en `supabase/maintenance/pausa.sql`, para quien llame a la API: una prueba unitaria compara las dos letra por letra |
| «No pudimos comprobar tu acceso. Vuelve a intentarlo en unos segundos.», lo que responde una acción o una ruta de la API cuando no se pudo leer la membresía | `src/lib/auth/membership-check.ts` (`MEMBERSHIP_CHECK_MESSAGE`, D-248). Las pantallas no lo escriben: caen en la página de error general |
| «Algo salió mal» y «Ocurrió un error inesperado. Intenta de nuevo.», la página de error general | `src/app/error.tsx` (D-196) |
| «Reintentar» y «Reintentando…» de las **dos** páginas de error, la general y la del catálogo | `src/components/feedback/RetryButton.tsx` (D-196). La pantalla sin conexión tiene los suyos en `OfflineRetry`, que recarga y funciona sin JavaScript (D-116) |
| Textos del catálogo público: título, introducción, aviso de que no se aparta | `src/app/(catalogo)/catalogo/[slug]/page.tsx` (D-159) |
| Los dos estados de una boleta pública y el rótulo «Semanal» | `src/features/catalog/components/CatalogTicketCard.tsx` (D-160) |
| El mensaje que llega escrito a WhatsApp, y el saludo | `src/features/catalog/whatsapp.ts`, **todo junto** (D-160) |
| Pista y estado vacío del buscador del catálogo | `src/features/search/hints.ts` (`catalogSearchHint`, `CATALOG_SEARCH_EMPTY_DESCRIPTION`, D-160) |
| «Este enlace ya no está disponible» | `src/app/(catalogo)/catalogo/[slug]/not-found.tsx` (BR-K10) |
| «No pudimos cargar los números disponibles» y su explicación | `src/app/(catalogo)/catalogo/[slug]/error.tsx` (BR-K15, D-196). Su botón es `RetryButton` |
| Textos de configurar el catálogo, y «Publicado» / «Sin publicar» | `src/features/catalog/components/CatalogSettingsCard.tsx` y `CatalogSettingsDialog.tsx` (D-160) |
| Rótulos del enlace que se copia en la ficha del vendedor | `src/features/catalog/components/CatalogLinkField.tsx` (BR-K12) |
| Textos de «Comparte tu catálogo»: título, estado, «N boletas disponibles», aviso sin enlace y los tres botones | `src/features/catalog/components/SellerCatalogCard.tsx` (D-161, D-180) |
| Los tres avisos de copiar y compartir | `SellerCatalogCard.tsx`, en las constantes `COPIADO`, `COPY_FAILED` y `SHARE_AND_COPY_FAILED` (D-161) |
| El mensaje que se comparte: encabezado, invitación y cómo se reparte en `title`/`text`/`url` | `src/features/catalog/share.ts`, **todo junto** (D-161) |
| «Escríbenos por WhatsApp», «Vendedor oficial» y las iniciales del encabezado público | `src/features/catalog/components/CatalogHeader.tsx` (D-163) |
| El mensaje de contacto que NO nombra ninguna boleta | `src/features/catalog/whatsapp.ts` (`catalogContactMessage`, D-163) |
| La etiqueta «Catálogo público» y el título de dos líneas del hero | `src/features/catalog/components/CatalogHero.tsx` (D-163) |
| Rótulos de las tres cifras públicas («números disponibles», «ya fueron tomados», «reservado») y el aviso de que quedan pocos | `src/features/catalog/components/CatalogSummary.tsx` (D-164) |
| El texto de ejemplo del buscador, entero en el hero y corto en el encabezado | `src/features/catalog/components/CatalogSearch.tsx` (D-165) |
| El nombre de la rifa que recoge el encabezado al bajar, y «Vendedor oficial» | `src/features/catalog/components/CatalogHeader.tsx` (D-164) |
| Los dos estados vacíos del catálogo público | `src/app/(catalogo)/catalogo/[slug]/page.tsx` (D-164) |
| Todos los textos de la invitación al grupo de WhatsApp: la sección de «Configuración», el campo del enlace, el interruptor, la vista previa y los dos diálogos de éxito | `src/features/whatsapp/invite.ts` (`WHATSAPP_COPY` e `INVITE_DIALOG_COPY`), **todos juntos** (D-176) |
| El mensaje predeterminado que reciben los clientes | `DEFAULT_INVITE_MESSAGE`, en ese mismo archivo — **nunca** en la base de datos, para no repetir I-030 ni acabar con un texto distinto por vendedor (BR-W02) |
| La frase que explica por qué hoy no se puede invitar | `INVITE_DIALOG_COPY.blocked`, una por **causa** —sin grupo, teléfono que no sirve— y no una por pantalla (D-176) |
| Nombres de las tres formas de recibir un pago, del tipo de cuenta bancaria y de los estados de un recordatorio | `src/lib/constants.ts` (`PAYMENT_ACCOUNT_KIND_LABELS`, `BANK_ACCOUNT_TYPE_LABELS`, `PAYMENT_REMINDER_STATUS_LABELS`, D-188) |
| Nombres de los días de la semana | `src/lib/constants.ts` (`WEEKDAY_LABELS`, D-188). **Una sola lista**: `notifications/text.ts` la usa en minúsculas en vez de tener la suya |
| Todos los textos de las cuentas para recibir pagos: título, campos, ayudas, botones, avisos del tope y cómo se escribe una cuenta en el mensaje | `src/features/payment-accounts/accounts.ts` (`ACCOUNT_COPY`), **todos juntos** (D-188) |
| Las etiquetas, ayudas y errores de la llave de Bre-B y del identificador de «Otros» | `ACCOUNT_COPY.form.identifier`, en ese mismo archivo (D-209). **Las tres frases de error viven también en SQL**, en `payment_account_identifier_problem` de la `0074`, y una prueba unitaria compara las dos letra por letra: cambiar una es cambiar las dos, con una migración nueva |
| «Bre-B» y «Otros», los nombres de las dos formas | `src/lib/constants.ts` (`PAYMENT_ACCOUNT_KIND_LABELS`, D-209) |
| «Ya tienes una cuenta igual en tu lista.», el duplicado de una cuenta | `src/lib/errors.ts` (`CONSTRAINT_MESSAGES`, por el índice `seller_payment_accounts_no_duplicates`, D-209) |
| Todos los textos de los recordatorios: título, campos, la línea de «se agregan al final», la vista previa, el aviso sin cuentas y los botones | `src/features/payment-reminders/reminders.ts` (`REMINDER_COPY`), **todos juntos** (D-188) |
| Los del flujo copiar → abrir → atender: «Para enviar ahora», «Era para el …», los tres botones, los dos fallos y el aviso sin grupo | `REMINDER_COPY.due`, en ese mismo archivo (D-189) |
| «N para enviar», la línea que el resumen añade cuando hay algo esperando | `REMINDER_COPY.summary.pending` (D-189) |
| El aviso de la campana cuando vence un recordatorio | `src/features/notifications/text.ts`, con los demás avisos (D-093, D-189). **El texto no vive en la base** (I-030) |
| A dónde lleva un aviso de la campana, cuando lleva a algún sitio | `notificationHref`, en ese mismo archivo — hoy **solo** el recordatorio de pago (D-189) |
| El mensaje predeterminado de un recordatorio | `DEFAULT_REMINDER_MESSAGE`, en ese mismo archivo — **nunca** en la base de datos, por lo mismo que `DEFAULT_INVITE_MESSAGE` (BR-S06, BR-W02) |
| Los títulos y las líneas de estado de las tres tarjetas del resumen de «Configuración» | `src/app/(protected)/seller/settings/page.tsx` (D-188) |
| Todos los textos de «Avisos en este dispositivo»: título, explicación, los dos botones y las tres formas de «no se puede» | `src/features/push/subscription.ts` (`PUSH_COPY`), **todos juntos** (D-190) |
| El texto de reserva del aviso del teléfono, cuando llega sin cuerpo | `public/sw.js` (`PUSH_FALLBACK`) — **es el único texto visible que vive fuera de `src/`**, porque un service worker no puede importar del paquete (D-190) |
| Todos los textos de «Resultados de la semana»: la tarjeta de Configuración, la pantalla y sus estados, las acciones, los del mensaje propio —en `share`, con los que ya existían tomados de `REMINDER_COPY.form`—, los textos fijos de la imagen —con los nombres cortos de sus tarjetas, «CUNDI.» (`imageLotteryLabel`)— y las respuestas de la ruta | `src/features/weekly-results/copy.ts` (`WEEKLY_RESULTS_COPY`), **todos juntos** (D-194, D-197) |
| El mensaje predeterminado para el grupo | `weeklyResultsMessage`, en ese mismo archivo — **nunca** en la base de datos (BR-H06). El **propio** del vendedor sí se guarda, en su membresía, y se usa tal cual (BR-H09) |
| La semana en corto («17–22 AGO 2026») y en largo («del 17 al 22 de agosto de 2026») | `src/features/weekly-results/week.ts` (`formatWeekShort`, `formatWeekLong`), con los meses escritos a mano y no con `Intl` (D-195) |

| Todos los textos de los premios configurables: categorías, recompensa, cifras, el resumen del calendario en español y la vista previa del premio | `src/features/raffle-prizes/copy.ts` (`PRIZE_COPY`), **todos juntos** (D-199) |
| Los del **panel**: título, columnas, acciones, archivados, los dos avisos de estado de la rifa y las dos confirmaciones | `PRIZE_PANEL_COPY`, en ese mismo archivo (D-202) |
| Los del **formulario** de un premio, incluidas las alternativas y la ayuda de las cifras | `PRIZE_FORM_COPY`, ahí mismo (D-202). El título de cada alternativa, «Alternativa N», es `optionTitle` |
| Los del **selector de calendario**: las tres formas, los días, la lotería fija y la vista previa | `PRIZE_SCHEDULE_COPY`, ahí mismo (D-202) |
| Los del **historial** de un premio | `PRIZE_HISTORY_COPY`, ahí mismo; qué pasó en cada versión, en `PRIZE_CHANGE_LABELS` (D-202) |
| Los de los **tres pasos** de crear una rifa y de la revisión previa a activar | `RAFFLE_WIZARD_COPY`, ahí mismo. Los **pinta** `RaffleWizardSteps`, que no escribe ninguno (D-202) |
| «Revisar y activar» en el detalle de un borrador configurable | `RAFFLE_WIZARD_COPY.steps.review`, que `draftActivation` (`raffle-prizes/review.ts`) entrega **hecho** a `RaffleStatusActions`: el componente de cliente no carga los textos del proceso (D-202, corrección) |
| Los dos nombres de la forma de recompensa, «Premio único» y «Alternativas a elegir» | `PRIZE_REWARD_MODE_LABELS`, en ese mismo archivo (D-201). Sustituyen a `PRIZE_REWARD_TYPE_LABELS`, que ya no existe |
| Cómo se lee una alternativa, y cómo se leen varias | `rewardOptionText` y `rewardOptionsText`, ahí mismo — se **componen** de los componentes de la opción, no se escriben sueltos (D-201) |
| La vigencia de un premio | `validityText`, ahí mismo; la calcula `validityRange` en `schedule.ts` (D-201) |
| El mensaje de un conflicto entre dos premios | `prizeConflictMessage`, ahí mismo, con las **mismas palabras** que responde la migración `0059`: quien lo vea dos veces no tiene por qué entender que son dos sistemas |
| Los mensajes de validación del formulario de un premio | `src/features/raffle-prizes/schemas.ts`, tomados de `PRIZE_COPY.form`: la pantalla y el servidor dicen lo mismo |
| Lo que responde la base cuando un premio no se puede guardar | Los `raise` de las migraciones `0058` y `0059`, con las **mismas** frases que `PRIZE_COPY` donde la comprobación existe en las dos capas |
| El aviso de que cambiaron las condiciones de un premio | `src/features/notifications/text.ts`, con los demás avisos (D-093, D-199). **No lleva enlace**: el vendedor todavía no tiene pantalla de premios |
| El aviso ÚNICO de que una rifa existente pasó a premios configurables | `rafflePrizeMessage`, en ese mismo archivo, con `change = 'transitioned'` (D-204). Tampoco lleva enlace |
| La vista previa y el resultado de la transición: encabezados, rótulos de cada premio, el aviso, «No se cambió nada», **los sorteos que conservan el sistema de siempre y «Premios configurables desde»** | `src/features/raffle-prizes/copy.ts` (`PRIZE_TRANSITION_COPY`), **todos juntos** (D-204, D-206). Los compone `transitionPreviewLines` (`transition.ts`); el script no escribe ninguno propio salvo la huella, cómo aplicar y el aviso de una respuesta incierta |
| Las negativas de la puerta del script de transición —destino, opciones, huella, confirmación del identificador— y el texto de uso | `scripts/raffle-prize-transition-guard.ts`, **todas juntas** (D-205). Las lee quien opera, no una persona usuaria de la aplicación, y aun así dicen qué pasó y qué hacer |
| Las negativas y los avisos del cargador de premios reconocidos —destino y proyecto esperado, organización dos veces, huella, entradas y el contraste de cada informe— | `scripts/record-prize-awards-guard.ts`, **todas juntas** (D-208, Etapa 4); el script solo pinta el informe, los recuentos y cómo terminó. Las de destino son las de la transición, **reutilizadas**. Las lee quien opera, y cada una dice si **se escribió algo o no** |
| Los de las herramientas de puerta —la orden, el proyecto esperado y los motivos para detener— | `scripts/gate-db.ts` y `scripts/gate-compare.ts` (D-208, Etapa 4). Nombran tablas y filas por su clave, nunca un dato de cliente |
| Los motivos para detener de una migración que mueve datos —qué tramo, qué membresía o qué comisión no es la esperada— | `scripts/gate-data-effects.ts` (D-240). Nombran la entidad por el comienzo de su identificador y dicen qué se esperaba; nunca un cliente ni un importe |
| Los de tomar un respaldo —la carpeta que no sirve, en qué paso se detuvo, qué pasos **no** se ejecutaron y si quedó COMPLETO o INCOMPLETO— y los del manifiesto al restaurar | `scripts/take-backup.ts` y `scripts/backup-manifest.ts` (D-250). Los lee quien opera; de un fallo de la CLI se enseña la cola de su salida **sin ninguna dirección `postgres://`** |
| Los de la recuperación y la restauración —qué foto no sirve, en qué paso se detuvo, qué pasos **no** se ejecutaron y cómo seguir— | `scripts/earning-recovery.ts` y `scripts/restore-backup.ts` (D-240). Los lee quien opera. Cada negativa dice **si se cambió algo o no**; de un error de la base solo se escribe su código y su mensaje, nunca el detalle, que puede llevar el contenido de una fila |
| La negativa de los dos SQL de restauración sin la pausa cerrada | Los `raise` de `supabase/recovery/restauracion_vaciar_public.sql` y `restauracion_despues.sql`: la misma frase esté la pausa abierta o sin instalar (D-240) |
| Lo que responde la base cuando la transición no se puede hacer | Los `raise` de las migraciones `0063` y `0064`: nombran la rifa, la lotería, la fecha y el premio, nunca un cliente |
| El aviso de que cambiaron las fechas de una rifa activa | `src/features/notifications/text.ts`, con los demás avisos (`raffleDatesMessage`, BR-R12, D-206). Sin enlace. La fecha larga y el rango salen de `formatLongDateEs` y `formatLongDateRangeEs` (`lib/dates.ts`) |
| La frase que lo anuncia antes de guardar, en la pantalla de editar una rifa | `src/features/raffles/date-change.ts` (`RAFFLE_DATE_CHANGE_NOTICE`), junto con la regla de cuándo se enseña (`raffleDateChangeAnnounced`). La pinta `RaffleForm`, que no escribe la suya |
| Todos los textos de «Premios ganados»: la cabecera, los cuatro indicadores, los filtros de fecha, los estados vacíos, de error y de página inexistente, el aviso de cobertura, los rótulos y avisos de cada premio y los dos resúmenes de ficha | `src/features/prize-awards/copy.ts` (`PRIZE_AWARDS_COPY` y sus funciones), **todos juntos** (D-208, Etapa 2). Los pintan `PrizeAwardsView`, `PrizeAwardsList`, `PrizeAwardsSummary`, `ClientPrizeSummary` y `SellerPrizeSummary`, que no escriben ninguno |
| La frase de un resultado en conflicto dentro de ese historial | **Reutiliza** `LOTTERY_DASHBOARD_COPY.conflict` (`features/lottery/dashboard.ts`): es la misma frase del recuadro de loterías, no una segunda |
| Cómo se leen la recompensa de un premio y sus alternativas | `rewardOptionText` y `rewardOptionsText` de `features/raffle-prizes/copy.ts`, que el historial **reutiliza** |
| «Sorteos desde» y «Sorteos hasta» | `PRIZE_AWARDS_COPY.filters`, que `PrizeAwardsView` pasa a `ReportFilters` en `dateLabels`. En los reportes la barra sigue diciendo «Desde» y «Hasta» |
| «premio» y «premios» en la paginación | `LIST_ITEM_LABELS.prizes`, en `src/lib/constants.ts` (D-111) |
| «entre el 9 y el 24 de agosto de 2026» | `formatLongDateBetweenEs` (`lib/dates.ts`), hermana de `formatLongDateRangeEs`: comparten el cálculo y cambian solo las palabras |
| Todos los textos del cierre de cuentas: los dos portales, el recuadro del saldo, el cálculo, los premios, las entregas, el equipo y los cinco diálogos | `src/features/settlements/copy.ts` (`SETTLEMENT_COPY`), **todos juntos** (D-241). El primer nombre de «Falta recibir de Carlos» lo corta `firstName`, ahí mismo |
| «Abriendo cuenta…» y «Abriendo la cuenta de {nombre}…», mientras se abre una cuenta del listado | `SETTLEMENT_COPY.staffList.opening` y `openingAria` (D-244); en «Cuentas con tu equipo», `SETTLEMENT_COPY.team.opening` (D-245). Las dos claves del anuncio apuntan a **una** frase, `openingAccount`, en el mismo archivo. Los pinta `RowLinkPending` (`src/components/data/`), que no escribe ningún texto: los recibe de quien lo usa |
| Las siete etiquetas del estado de una cuenta —Sin boletas pagadas · Falta información · Pendiente · Entrega parcial · A favor del vendedor · Por cerrar · Cerrada— y su tono | `src/lib/constants.ts` (`SETTLEMENT_STATUS_LABELS` y `SETTLEMENT_STATUS_TONES`, D-241). Las pinta `SettlementStatusBadge` |
| Las frases de un premio dentro del cierre: su estado, quién pudo pagarlo según quien mira y a quién pedírselo | `src/features/settlements/view.ts` (`prizeState`, `prizeStateLabel`, `staffPrizePayers`, `headPrizePayers`), que las **compone** de `SETTLEMENT_COPY` sin escribir ninguna |
| «Cierre de cuentas» y «Mi cierre de cuentas» en el menú | El `label` de cada portal, en su `layout.tsx` (D-106); son las mismas palabras de `SETTLEMENT_COPY.nav` |
| Lo que responde la base al confirmar, registrar un premio, anular o cerrar | Los `raise` de la `0080`: dicen quién confirma («Lo que entrega Luis Pérez lo confirma su vendedor a cargo, Carlos Ruiz.»), el tope con la cifra y las fechas. Las que también comprueba el formulario —el tope, el importe vacío, el motivo, el pagador— usan **las mismas palabras** en `SETTLEMENT_COPY` |
| «Este premio ya tiene un pago registrado.» y «Esta confirmación ya se había enviado con otros datos. Vuelve a abrir la cuenta.», los duplicados | `src/lib/errors.ts` (`CONSTRAINT_MESSAGES`, por los índices `settlement_prize_payments_live_key` y los dos `…_request_key`, D-241): la red de abajo, con **las mismas palabras** que las RPC dicen antes |
| Todos los textos del inventario común: el generador y su vista previa, la custodia en las listas del personal, los dos lotes, la configuración de los apartados, el catálogo interno, «Tus apartados» y el aviso de «Mis boletas» | `src/features/inventory/copy.ts` (`INVENTORY_COPY` y `AVAILABILITY_LABELS`), **todos juntos** (D-257). Una prueba unitaria barre el módulo en busca de términos prohibidos, de promesas de envío y de dos puntos seguidos |
| Las frases que rechazan un rango del generador | `src/features/inventory/rules.ts` (`RANGE_MESSAGES`). **Viven también en SQL**, en `ticket_generation_range_problem` de la `0081`, y una prueba de base las compara letra por letra: cambiar una es cambiar las dos, con una migración nueva |
| Lo que responde la base al apartar, pedir los 30 minutos, devolver, vender desde un apartado, asignar o recuperar | Los `raise` de la `0081`: el cupo con su cifra —«Ya tienes 2 boletas apartadas en esta rifa, que es el máximo…»—, «Este apartado ya terminó…» y «No se realizó ningún cambio: …», que dice cuántas de las seleccionadas ya no servían |

| Todos los textos de «Números de cada boleta»: el formulario, el resumen antes de crear y la nota de solo lectura; y el aviso de las boletas sin el formato de la rifa | `src/features/raffles/number-groups.ts` (`RAFFLE_NUMBER_GROUPS_COPY` y `NONCONFORMING_COPY`, D-261) |
| Las frases que rechazan los números de una rifa y los de una boleta | `src/lib/ticket-number-format.ts` (`NUMBER_GROUPS_MESSAGES` y `TICKET_NUMBER_MESSAGES`). **Viven también en SQL**, en `raffle_number_groups_problem` y `ticket_numbers_problem` de la `0084`, y una prueba de base las compara letra por letra |
| El título, la frase y la descripción de cada número —«Número diario», «el número mayor», «Diario, de 4 cifras (0000 a 9999)»— | `numberGroupTitle`, `numberGroupPhrase` y `numberGroupDescription`, en `src/lib/ticket-number-format.ts` (D-261). Ninguna pantalla los compone a mano |
| Las frases del rango de cada número en el generador, y la ayuda del ancho | `GROUP_RANGE_MESSAGES` en `src/features/inventory/rules.ts` —también en SQL, `ticket_generation_group_range_problem` de la `0084`— y `INVENTORY_COPY.generator.groupWidthHint` (D-261) |
| Las columnas que espera el importador y su pregunta en el mapeo | `importColumns`, en `src/features/tickets/import/sample.ts` (D-261) |
| Lo que un premio no puede comparar —un número que la rifa no tiene, o más cifras de las suyas— | `prizeGroupProblem` y `PRIZE_FORM_COPY.digitsLimited`, en `src/features/raffle-prizes/copy.ts`, con las **mismas** frases que `raffle_prize_version_problem` de la `0084` |
| Todos los textos del portal del comprador: registro, ingreso, recuperación, activación, el carrito del catálogo y el suyo, el envío, «Mis boletas», «Mis solicitudes», «Mi cuenta», las compras anteriores y los dos textos legales provisionales | `src/features/buyers/copy.ts` (`BUYER_COPY`), **todos juntos** (D-263). Los nombres accesibles de sus tarjetas y el mensaje de WhatsApp de una boleta, también ahí |
| Todos los textos de «Cómo pagar»: los cuatro títulos, «Vendedor» y «Referencia», los datos de cada cuenta, los cuatro botones de copiar, sus avisos y lo que dice cada estado | `src/features/buyers/copy.ts` (`BUYER_COPY.payment`), **todos juntos** (D-267). Las frases con que termina el mensaje de WhatsApp de una solicitud, en `WHATSAPP_CLOSING`, ahí mismo; los nombres de cada forma y del tipo de cuenta, los de siempre de `constants.ts` |
| Las frases que rechazan un nombre, un celular, la forma de cobro o un valor recibido | `src/features/buyers/rules.ts` (`BUYER_RULE_MESSAGES`, `amountAbovePriceMessage`). **Viven también en SQL**, en `buyer_name_problem`, `buyer_phone_problem` y `buyer_payment_problem` de la `0085`, y una prueba de base las compara (BY-01, BY-02) |
| Lo que dice «Correo o celular» cuando no lo entiende | `LOGIN_IDENTIFIER_MESSAGES`, en ese mismo archivo (BR-Y03) |
| Los textos de «Carritos» del vendedor: lista, detalle, la elección del cliente, cada boleta, el resumen antes de guardar, el aviso de «Mis boletas» y el del detalle de una boleta reservada | `src/features/buyer-requests/copy.ts` (`SELLER_REQUEST_COPY`), **todos juntos** (D-263) |
| La tarjeta de la reserva en la ficha de una rifa y su diálogo | `RESERVATION_SETTINGS_COPY`, en ese mismo archivo (BR-Y11) |
| Los estados de una solicitud y de cada una de sus boletas | `src/lib/constants.ts` (`BUYER_REQUEST_STATE_LABELS`, `BUYER_LINE_STATUS_LABELS` y `SELLER_LINE_STATUS_LABELS`) |
| El aviso de la campana de una solicitud nueva | `src/features/notifications/text.ts` (`buyerRequestMessage`), con los demás avisos; el del teléfono, en `src/features/push/messages.ts`, sin nombres ni importes (BR-V05) |
| El correo que confirma la cuenta de un comprador —«Confirma tu correo de Rifas», «Confirmar mi correo»— | `supabase/templates/confirmation.html`; el asunto, en `supabase/config.toml`. **En producción vive en el panel de Supabase** y no está puesto: el portal no se habilita allí (I-219) |
| Los mensajes de «Eliminar» cuando una boleta tiene historia del catálogo | `src/lib/errors.ts` (`CONSTRAINT_MESSAGES`, por `buyer_request_lines_ticket_org_fk` y `buyer_purchases_ticket_org_fk`) |

| Todos los textos de la boleta promocional: la gestión del Dueño, el editor, la vista previa, la sección del vendedor, las respuestas de las dos rutas y lo que se escribe dentro de la imagen | `src/features/promo-posters/copy.ts` (`PROMO_STAFF_COPY`, `PROMO_SELLER_COPY`, `PROMO_PREVIEW_COPY`, `PROMO_API_COPY` y `PROMO_IMAGE_COPY`), **todos juntos** (D-268) |
| Los de la vista para compartir: a quién, el alcance, el mensaje, el enlace, los botones, las indicaciones de cada dispositivo y los fallos | `PROMO_SHARE_COPY`, en ese mismo archivo (D-269). El mensaje predeterminado y cómo se junta con el enlace, en `src/features/promo-posters/share.ts` (`defaultShareBody`, `composeShareMessage`) |
| Lo que se dice al guardar una solicitud —«Operación guardada» y sus recuentos, la respuesta perdida y «Actualizando la solicitud…»— | `SELLER_REQUEST_COPY.result`, en `src/features/buyer-requests/copy.ts` (D-269). Lo pinta `RequestShareCoordinator` |
| Las frases que rechazan un texto de la boleta promocional | `src/features/promo-posters/rules.ts` (`PROMO_TEXT_MESSAGES`). **Viven también en SQL**, en `promo_text_problem` de la `0089`, y una prueba de base las compara (PP-05) |
| Lo que responde la base al crear, editar, subir o activar una versión | Los `raise` de la `0089`: «No encontramos esta rifa.», «Esta versión ya se usó y no se cambia. Duplícala para hacer cambios.», «La boleta promocional de esta rifa cambió mientras la revisabas. Vuelve a cargar la página.», «No pudimos leer la imagen. Elige un archivo PNG o JPG.» |
| Todos los textos de la compra del comprador: «Mis boletas» como centro, la tarjeta de cada compra, la frase y las acciones de cada etapa, las etapas dibujadas, «¿Cómo funciona mi compra?», el detalle, cancelar, volver a intentarlo, «Realiza tu pago», «Realizar un abono», los tres mensajes de WhatsApp y los estados de carga y de error | `src/features/buyers/copy.ts` (`BUYER_COPY.purchase`), **todos juntos** (D-272). Sustituyen a `BUYER_COPY.payment` y `BUYER_COPY.submitted`, de los que quedan los rótulos de cada cuenta y los botones de copiar |
| Las seis etiquetas de la etapa de una compra y su tono | `src/lib/constants.ts` (`PURCHASE_STAGE_LABELS`, `PURCHASE_STAGE_TONES`, D-272). Las pinta `PurchaseStageBadge` |
| Qué frase, qué etapa dibujada y qué acciones corresponden a cada etapa | `src/features/buyers/purchase-status.ts` (`purchasePhrase`, `purchaseStepIndex`, `purchaseActions`), que las **compone** de `BUYER_COPY.purchase`; las pinta `PurchaseStatus.tsx` (D-272) |
| «Comprar», «Mis boletas», «Mi cuenta» y «Secciones de tu cuenta» | `BUYER_COPY.nav`; los pinta `BuyerHeader`, arriba y en la barra inferior del teléfono (D-272) |
| Los cuatro avisos del vendedor de una compra —pago avisado, plazo de revisión vencido, compra cancelada y abono avisado— | `src/features/notifications/text.ts`, con los demás; los del teléfono, en `src/features/push/messages.ts`, sin nombres ni importes (BR-V05, D-272) |
| Lo que responde la base al declarar, cancelar o llegar a un límite | Declarar y cancelar devuelven un **resultado** —`expired`, `limit`, `declared`…— y la frase vive en `BUYER_COPY.purchase` (`outcome`); los límites al iniciar una compra son `raise` de `buyer_requests_guard_limits` en la `0091`, con la salida: terminar o cancelar alguna, o escribirle al vendedor |
| «Horas para revisar un pago», su ayuda y las dos frases de la ficha de la rifa | `RESERVATION_SETTINGS_COPY`, en `src/features/buyer-requests/copy.ts` (D-272). Fuera de rango, el formulario lo dice en horas —«…debe estar entre 1 y 168 horas.»— y la base, que guarda minutos, «…entre 1 hora y 7 días.» |
| Todos los textos de la desactivación segura del personal: el diálogo, lo que impide desactivar, el aviso del cierre de cuentas, la suspensión y su motivo, y la marca de la ficha | `src/features/users/deactivation.ts` (`DEACTIVATION_COPY`), **todos juntos** (D-274). Los pinta `DeactivateMemberDialog`, que no escribe ninguno |
| «No se puede desactivar todavía a esta persona: tiene N operaciones con dinero por verificar…» y los rechazos de suspender | Los `raise` de la `0092` (`member_exit_blocked_message`, `suspend_member`). Los dos del motivo usan **las mismas palabras** que `DEACTIVATION_COPY` |
| «¿Qué sucede ahora?», «Pago reportado», «Volver a Mis boletas» y la frase del plazo de revisión | `BUYER_COPY.purchase` (`next`, `steps.payReported`, `actions.backToTickets`, `detail.reviewUntil`), en `src/features/buyers/copy.ts` (D-274). Qué etapa lleva cada nombre lo decide `purchaseFirstStepLabel` |
| Lo que lee el comprador cuando su vendedor ya no recibe compras o pagos | `BUYER_COPY.purchase.phrase.cancelledBySellerExit`, `detail.reviewCatalogClosed` y los `outcome.seller_inactive`, ahí mismo (D-274) |
| Todos los textos de «Ventas pendientes» y del editor de pago: la lista y sus secciones, lo que le toca al vendedor en cada etapa, el cliente resuelto, el editor, el resumen, las opciones de la compra y los accesos después de confirmar | `src/features/buyer-requests/sales-copy.ts` (`SELLER_SALES_COPY`), **todos juntos** (D-275). Los que venían de «Carritos» y siguen valiendo —contacto, datos del abono, lo guardado— siguen en `SELLER_REQUEST_COPY` |
| El reparto, el estado derivado, los totales y la huella de la operación | `src/features/buyer-requests/payment-editor.ts` (D-275): lógica pura, sin textos |
| El contador del menú y cómo se oye | `src/components/layout/NavBadge.tsx`; el recuento y su frase los pone el `layout.tsx` del portal (`badge`, `badgeLabel`) (D-275) |
| «{vendedor} no encuentra tu pago…», su aviso y «Reenviar comprobante por WhatsApp» | `BUYER_COPY.purchase` (`phrase.attentionNotFound`, `detail.notFound`, `actions.resendReceipt`) (D-275) |
| El aviso de que el comprador reenvió el comprobante | `src/features/notifications/text.ts` (`buyerPaymentResentMessage`), con los demás |
| Los textos compartidos del Payment Allocation Editor: la boleta, el campo de dinero y sus errores, el saldo, «Repartir un pago», el resumen, la revisión, el éxito, la ayuda y la barra del teléfono | `src/features/payments/editor/copy.ts` (`EDITOR_COPY`, `amountErrorText`), **todos juntos** (D-277). Los pintan las piezas de esa carpeta, que no escriben ninguno |
| Los de «Confirmar venta»: cabecera, cliente, boletas, precio acordado, resumen, «Revisa la venta», la venta confirmada y compartir después de confirmar | `src/features/buyer-requests/sales-copy.ts` (`SELLER_SALES_COPY`: `detail`, `client`, `editor`, `price`, `summary`, `review`, `success`, `share`) (D-277) |
| Los de «Registrar abono»: cabecera, cliente, boletas con saldo, agregar otras, el aviso de un abono avisado, el resumen, «Revisa el abono», «¡Abono registrado!» y los vacíos | `src/features/payments/installment-copy.ts` (`INSTALLMENT_COPY`) (D-277) |
| Los del Share Composer que no existían: «Mensaje para {nombre}», «Ver mensaje final», las pistas por dispositivo y la imagen que falta | `PROMO_SHARE_COPY` en `src/features/promo-posters/copy.ts`, con los de D-269 (D-277) |
| El nombre de la flecha de cada tarea | «Volver a Ventas pendientes», en `SELLER_SALES_COPY.detail.back`; los de compartir, en `SELLER_SALES_COPY.share`; los del abono, en `INSTALLMENT_COPY.backTo`, elegido por `paymentReturnKind` (D-278) |
| El aviso de salir sin guardar | `EDITOR_COPY.leave` en `src/features/payments/editor/copy.ts`; lo pinta `TaskBackButton` (D-278) |
| Todos los textos del Checkout Layout: los tres pasos, volver, «Tu selección», el resumen, «Tu cuenta» y sus vistas, «Revisa tu correo», la cuenta lista y la sesión vencida | `src/features/buyers/copy.ts` (`BUYER_COPY.checkout`), **todos juntos** (D-279). Los pintan las piezas de `src/features/buyers/checkout/`, que no escriben ninguno |
| Las opciones de una boleta en el editor del vendedor | `EDITOR_COPY.menu` en `src/features/payments/editor/copy.ts`; lo pinta `TicketOptionsMenu` (D-279) |
| El panel temporal de una compra y la línea «Compra del …» | `SELLER_SALES_COPY.timePanel` y `SELLER_SALES_COPY.detail.purchaseLine` en `src/features/buyer-requests/sales-copy.ts`; lo pinta `PurchaseTimePanel` (D-279) |
| El texto de cada aviso del **comprador** y a dónde lleva | `src/features/notifications/text.ts` (`buyerNotificationMessage`, `buyerNotificationHref`), con los demás avisos (D-281). Una prueba unitaria escribe cada frase a mano |
| Los rótulos de la bandeja —«Novedades», «Marcar como leídas», «Ver», las dos frases de la bandeja vacía— | `src/features/notifications/menu-copy.ts` (`NOTIFICATION_MENU_COPY`, D-281). `NotificationMenu` no escribe ninguno |
| El segundo recordatorio y el escalamiento por recuentos | `buyerReviewSecondReminderMessage` y `salesEscalationMessage`, en `notifications/text.ts`; los del teléfono, en `push/messages.ts` (D-281) |
| «La información de esta pantalla se actualizó.» y los dos avisos de borrador | `src/features/realtime/copy.ts` (`SYNC_COPY`, D-280). Los pintan `RealtimeSyncProvider` y `SyncDraftNotice` |
| El contenido de cada ayuda: título, párrafos, pasos y acción relacionada | `src/features/help/registry.ts` (`HELP_ENTRIES`), **todas juntas** (D-282). Las que ya estaban aprobadas se toman de su archivo —`sales-copy`, `installment-copy`, `buyers/copy`—, no se copian. Una prueba unitaria barre el registro en busca de términos prohibidos |
| Los rótulos del Help Engine —«Ayuda», «Ver más ayuda de esta pantalla», «Entendido», «Ver toda la ayuda», el título y la descripción del centro— | `src/features/help/copy.ts` (`HELP_COPY`, D-282) |
| «Saldo pendiente» y «Falta $…» de «Compra confirmada»; «Más ayuda sobre tu compra» | `BUYER_COPY.purchase.detail` (`balance`, `missing`) y `BUYER_COPY.purchase.help.more` (D-281, D-282) |
| «¿Es un nuevo abono?», «Registrar otro abono», «Ver abono anterior» y la respuesta perdida del abono | `INSTALLMENT_COPY.duplicate` y `INSTALLMENT_COPY.lost`, en `src/features/payments/installment-copy.ts` (D-286). La pregunta la pinta `ReviewDialog` (prop `question`) |
| «Resolver sin venta»: menú, diálogo, respuestas, confirmaciones, consecuencias y avisos | `RESOLVE_COPY`, en `src/features/buyer-requests/sales-copy.ts` (D-287); lo que lee el comprador, `BUYER_COPY.purchase.detail.refundPending` y `refundDone`; la ayuda, `seller.sale.resolve` en `features/help/registry.ts` |
| Pasar las boletas de un vendedor sin acceso a otro: entrada de la ficha, pantalla, compras por resolver, revisión y resultado | `HANDOVER_COPY`, en `src/features/sellers/handover/copy.ts` (D-292); lo que lee quien recibe, `INHERITED_COPY` del mismo archivo; los avisos, `notifications/text.ts` y `push/messages.ts`; la ayuda, `features/help/registry.ts` |
| Los avisos del comprador en la campana de una devolución pendiente o confirmada | `buyerNotificationMessage` (`purchase.refund_pending`; `resolution: refund_done`), en `src/features/notifications/text.ts` (D-287) |
| Lo que dice el teléfono del comprador y la descripción de su sección de avisos | `pushMessageFor` en `src/features/push/messages.ts` y `PUSH_COPY.buyerDescription` en `src/features/push/subscription.ts` (D-288) |

Un mismo mensaje no se escribe dos veces: si dos pantallas lo necesitan, se extrae.

## Anexo C — Contradicciones detectadas y cómo se resuelven

| Contradicción | Resolución |
|---|---|
| La guía §8 propone «Eliminar vendedor», pero **personas, clientes y pagos no se borran nunca** (ni política ni privilegio de `DELETE` en ninguna tabla — D-038) | Se conserva la **estructura** del ejemplo y se cambia el verbo: **Desactivar vendedor**, **Archivar cliente**, **Anular pago**. La consecuencia se explica igual: «Ya no podrá ingresar a la aplicación. Las ventas que registró permanecerán guardadas.» |
| Desde 2026-08-08 **sí** existe «Eliminar», pero solo para boletas cargadas por error (BR-B05, D-084) | Es un término del glosario con significado acotado, no un sinónimo de anular. Sigue prohibido llamar «eliminar» a desactivar, archivar o anular. El borrado sigue sin existir como privilegio: ocurre dentro de una función `SECURITY DEFINER` y solo sobre boletas sin cliente, sin venta y sin abonos |
| La guía §11 usa «comprador» y §2 «Owner»; la aplicación dice **cliente** y **dueño** | Manda el Anexo A. Los ejemplos de la guía enseñan la regla, no el término. |
| `CLAUDE.md` §27 fija las etiquetas de estado; la guía §4 pide términos consistentes | No hay conflicto real: §27 y `constants.ts` son la fuente de esas ocho etiquetas; esta guía manda en todo lo demás. |
| La guía §6 desaconseja «Continuar» y «Aceptar»; algunos diálogos necesitan un botón de cierre | «Continuar» solo cuando el siguiente paso sea evidente; para cerrar sin actuar, **Cancelar** o **Volver**, nunca «Aceptar». |
| `CLAUDE.md` §27 fija ocho etiquetas, «Abonada» incluida; desde D-198 el portal administrativo enseña solo dos estados de pago | No se cambia ni se crea ninguna etiqueta: el personal ve «Sin pagar» y «Pagada», con las palabras de `constants.ts`, porque «Abonada» delataría lo abonado. El portal del vendedor sigue con las ocho |
| El Anexo A reserva **Versión** para el código nuevo tras un despliegue; la lista general se guarda por versiones (D-237) | Se dice «Versión 3 · guardada el …» **siempre junto a la lista general**, como ya hacía un premio con «una versión nueva». El aviso de actualización de la aplicación sigue siendo el único que dice «versión» a secas; si algún día se confunden, se cambia aquí |
| El encargo de D-237 decía «Configuración → Ganancias de vendedores», y «Configuración» era solo del vendedor (D-188) | Hay **una por portal, en el mismo sitio** —el menú del avatar— y con el mismo nombre: cada rol ve la suya y nunca una puerta a `/denied` |
| La pantalla de la pausa vive en `/mantenimiento`, y «mantenimiento» es una palabra que el Anexo A no usa (D-239) | Una dirección no es un texto de la interfaz: la pantalla dice «Estamos actualizando Rifas» y no nombra la ruta. Si algún día se cambia, se cambia `MAINTENANCE_PATH` y el proxy a la vez |
| La propuesta de Figma del cierre (D-241) dice «Responsable», «Boletas asignadas», «Pendiente» con una entrega ya hecha, que el dueño «Registra devolución» y le habla de «tú» sobre lo recibido («Ya recibiste», «Debes devolver a Marta») | Se escriben **vendedor a cargo** (el término que la aplicación ya usa, D-238), **Boletas activas** (D-172), **Entrega parcial**, **Confirmar devolución recibida** en manos de quien la recibe (BR-Z05) y, en el portal administrativo, **Recibido** y **Falta devolver a Marta** (D-182). Las cinco están explicadas en D-241 |
| «Cuenta» ya nombraba tres cosas —la de acceso («Cuenta activa»), la de recibir pagos y, prohibida, la organización— y el cierre la necesita para una cuarta | Se conserva, porque «cerrar cuentas» es como lo dice el negocio, pero **nunca va sola**: «Cuenta de Carlos Ruiz», «Tu cuenta», «Cuentas con el dueño», «Cuentas con tu equipo», y siempre dentro de «Cierre de cuentas». Si un texto del cierre necesitara hablar de la cuenta de acceso, dice «tu usuario» o «tu contraseña», nunca «tu cuenta» |
| «Cerrada» es la etiqueta de una rifa terminada y ahora también la de una cuenta saldada | Las dos se quedan: cada una vive en su lista de `constants.ts` y en su pantalla. Donde se ve una cuenta cerrada se escribe «Cerrar una cuenta no cierra la rifa.» (D-241) |
| El Anexo A prohíbe «descuento» para la rebaja, y el cierre dice que un premio «se descuenta de la entrega» | Es otro concepto: restar un premio pagado. En el cierre solo se usa el **verbo** —«Se descuenta de la entrega», «Este valor se descontará de lo que Ana te entrega»—; el sustantivo «descuento» no se escribe ahí, y en una venta sigue siendo **rebaja** |
| «Entregado» es la forma corta del paz y salvo, y el cierre habla de dinero entregado | En el cierre se escribe **con su sujeto o su importe** —«Ya entregaste», «Entregó Ana», «Entregado» solo como rótulo de una cifra en la comparación de un cierre—; el paz y salvo nunca aparece en esas pantallas, y el cierre nunca en la lista de boletas |
| «Premios ganados» no puede escribir «pagado», y el cierre registra premios pagados | Las dos reglas siguen: «Premios ganados» no sabe si un premio se pagó y no lo dice; el cierre lo dice **solo** cuando alguien lo registró, con quién y cuándo |
| «Apartar» estaba en lo que no se dice para «Solicitar», en el catálogo público, y desde D-257 es un término del glosario | Las dos cosas siguen: en el catálogo **público** no se aparta nada y se dice «Solicitar» —y su pie, «Tocar «Solicitar» no aparta el número», es ahora todavía más exacto—; **apartar** es solo lo que hace un vendedor en el inventario común |
| «Devolver» estaba en lo que no se dice para **liberar**, y desde D-257 nombra terminar un apartado | No se cruzan: **liberar** deshace una venta —la boleta se queda con su vendedor, salvo que esa venta saliera de un apartado: entonces **vuelve** al inventario común (D-258)—; **devolver** termina un apartado y la boleta vuelve al inventario común. Ninguna pantalla ofrece las dos sobre la misma boleta |
| «No disponible» está prohibido para la boleta tomada del catálogo **público**, y el encargo de D-257 pide que el vendedor vea lo ajeno «como libre o no disponible» | Manda el encargo en el catálogo **interno** (`CLAUDE.md` §35.2.4): dice que no la puede tomar sin decir por qué, que es justo lo que pide la privacidad (BR-I21). El catálogo público no cambia |
| El encargo de D-261 habla de «grupos de números», y la pantalla dice «número» | Manda la comprensión (`CLAUDE.md` §35.2.4): para quien vende, cada boleta tiene **números**, no grupos. El formulario dice «Primer número» y «Segundo número», y «grupo» se queda en el código y la documentación |
| El Anexo A prohíbe «comprador» para la persona que compra, y el encargo de D-263 pide una **cuenta de comprador** | Son dos cosas: **cliente** sigue siendo la ficha que un vendedor tiene en su cartera, y así se llama en todas las pantallas del personal y del vendedor; **cuenta de comprador** es la cuenta con la que esa persona entra, y solo aparece en **sus** pantallas —«Tu cuenta de comprador», «Activa tu cuenta de comprador»—. En «Carritos» el vendedor lee **«Quien la envió»**, nunca «comprador» |
| «Apartar» es del vendedor (D-257) y la solicitud del catálogo también deja boletas apartadas | Para quien compra se dice **reserva** —«Reservadas hasta las …»— y para el vendedor también, porque es otra cosa que sus apartados: dura lo que fija la rifa, no tiene cupo y no se pide más tiempo. Y el catálogo lo dice antes: «Agregar al carrito no aparta ningún número. La reserva empieza cuando envías tu solicitud.» |
| «Devolver» termina un apartado (D-257) y el vendedor también «devuelve» una boleta de una solicitud | Se escribe entero, **«Devolver al catálogo»**: dice a dónde va. No se cruza con **liberar**, que deshace una venta |
| El Anexo A reserva **vigente** para un premio, y el filtro de «Mis boletas» del comprador decía «Vigentes» | Se dijo **«Las que tienes»** y **«Las que ya no son tuyas»**; desde D-265, por encargo del dueño, **«Mis boletas actuales»** e **«Historial de boletas»**. «Vigente» sigue fuera, y la insignia sigue siendo **«Ya no es tuya»** |
| El filtro de «Mis solicitudes» dice **«Finalizadas»** y la insignia de esas solicitudes, **«Atendida»** (D-265) | Las dos se quedan: «Finalizadas» nombra el **grupo** del filtro y «Atendida» el **estado** de cada solicitud, que no cambia. Si algún día se unifican, se cambian las dos a la vez |
| La versión en uso de la boleta promocional podría llamarse «activa», y «Activo» es el estado de una cuenta de persona (BR-E14) | Se dice **«En uso»** en la insignia y en los avisos; el verbo sigue siendo **Activar**, que no se confunde porque va con su objeto: «Activar la versión 3» (D-268) |
| «Versión» es, a secas, el código nuevo de un despliegue (Anexo A) | Como la lista general (D-237), se escribe **siempre junto a «Boleta promocional»** o con su número dentro de esa pantalla; el aviso de actualización de la aplicación sigue siendo el único que dice «versión» a secas |
| El Anexo A llama **«Teléfono»** al campo del número de Nequi o Daviplata, y el encargo de D-267 pide **«Copiar celular»** | En el portal del comprador la palabra es **Celular** —la de su registro y su ingreso (BR-Y03)— y así se dice en «Cómo pagar»; el formulario del vendedor sigue diciendo «Teléfono». Si algún día se unifican, se cambian las dos a la vez |
| El Anexo A prohíbe «cancelar» como sinónimo de **anular**, y D03 pide que el comprador **cancele** su compra | Son dos actos: **anular** es del personal, sobre una boleta o un pago, y no vuelve; **cancelar** es del comprador, sobre una compra que aún no ha pagado, y devuelve las boletas al catálogo. «Cancelada» es solo la etapa de una compra. Y el botón que cierra ese diálogo dice **«Conservar compra»**, no «Cancelar» (D-272) |
| El Anexo A prohíbe «Pagar», «Checkout» y «Finalizar compra» para seguir desde el carrito, y el prototipo de V2 lleva a pagar | El botón dice **«Continuar al pago»** y el tercer paso, **«Pago»**: dicen a dónde se va. «Pagar» como botón sigue fuera: Rifas no cobra, el dinero va directo al vendedor (D-272) |
| «Solicitud» era el nombre del carrito ya enviado, y D04 aprueba **compra** para el comprador | Las dos conviven hasta P02: el comprador lee **compra** y el vendedor, **solicitud**, en «Carritos». Es la misma fila, y ninguna pantalla enseña las dos palabras. Los dos textos legales provisionales siguen diciendo «solicitudes»: no se tocan sin revisión legal (BR-Y04) |
| BR-Y32 decía que el mensaje de WhatsApp «no dice que se pagó», y el del comprobante empieza por «Realicé un pago» | Lo dice el comprador, en su mensaje y en primera persona: es su aviso (BR-Y47). La aplicación sigue sin decir que hubo un pago: dice «Indicaste que realizaste un pago» (D-272) |
| Los prototipos de V2 escriben «tu vendedora», «Faltante», «Acción pendiente», «Contactar a mi vendedora» y «No se encontró el pago» | Se escribe el nombre del vendedor; **Falta**; «Falta tu pago»; «Escribirle a {nombre}»; y «{nombre} todavía no ha confirmado tu pago», porque nadie ha dicho que no se encontró (V2-P-04). El registro completo está en `docs/purchase-sales-v2/VISUAL_VALIDATION.md` §6 |
| El prototipo dibuja **«Ayuda»** como tercera sección del comprador, y la aplicación dice **«Mi cuenta»** | «Mi cuenta» ya existía y no puede quedarse sin entrada; la ayuda en contexto es de P03. Mientras tanto, «¿Cómo funciona mi compra?» vive dentro de cada compra (D-272, V2-D-12) |
| El Anexo A prohíbe «Reportar pago», y el dueño pide que la primera etapa diga **«Pago reportado»** (D-274) | Las dos valen: lo prohibido es el **botón** —la acción se llama «Enviar comprobante por WhatsApp»—; «Pago reportado» es el nombre de una etapa ya hecha, y dice justo lo que el dueño quiere evitar que se entienda mal: que el pago está avisado, no verificado |
| «Suspender» no estaba en el glosario y **desactivar** era el único verbo para quitar un acceso | Son dos actos: **desactivar** es la salida normal, que la base impide con dinero por verificar; **suspender** es la urgencia de seguridad, con motivo, solo del Dueño. En la lista, el estado de la persona sigue diciendo «Inactivo» (BR-E14): «suspendido» solo aparece con el recuento de lo que quedó por resolver |
| El prototipo llama a las etapas del vendedor «Esperando al cliente», «Pago reportado» y «Revisar pago» | El dueño aprobó **una** capa de presentación (D04): el vendedor lee Pendiente de pago, Por confirmar y Requiere atención, como el comprador. Las tres del prototipo quedan como **frases** de lo que le toca, no como estados (D-275) |
| El prototipo dibuja «Mis ventas» y «Ayuda» en la barra del vendedor | No se crea «Mis ventas» (V2-P-07); la barra conserva Panel, Boletas y Clientes, y «Ventas» sustituye a «Pagos» (V2-P-06). La ayuda es de P03 |
| El prototipo no deja confirmar con $0 («Registra un monto mayor a cero…») | La venta sin abono está permitida y se dice en el resumen: «Sin abono: las boletas se asignan y queda el saldo completo.» (BR-Y22, BR-Y73) |
| «Carritos» nombraba la sección del vendedor y «solicitud» su contenido | Para el vendedor ya son **Ventas pendientes** y **compra**. «Solicitud» queda solo en nombres internos y en los textos legales provisionales, que no se tocan sin revisión legal |
| El Anexo A prohibía «Pago total» para poner el precio a cada boleta, y el encargo P02.1 lo pide **dentro de cada boleta** | La prohibición era para la acción de **todas**: esa sigue siendo «Marcar todas como pagadas». «Pago total» queda para una boleta en una venta, y «Pagar saldo» en un abono (D-277) |
| El encargo P02.1 dice «Monto a distribuir» y el botón dice «Repartir un pago» | Se escribe **Monto a repartir**: un verbo para la acción, el campo y «Aplicar reparto» (D-277) |
| El HTML de P02.1 vuelve con un enlace de texto, «← Ventas pendientes», y **BR-X09** pide una flecha junto al título, sin texto | **Resuelto por el dueño el 2026-11-30 (`V2-P-16`, D-278): manda BR-X09.** La flecha va junto al título y su nombre dice a dónde vuelve |
| El encargo V2.2 pide «Iniciar sesión» y la página de ingreso del comprador dice «Ingresar» | Dentro del checkout se escribe **Iniciar sesión** —es el texto del encargo y del prototipo—; la página de ingreso conserva **Ingresar**, que comparte con el ingreso del personal. Si algún día se unifican, se cambian las dos a la vez (D-279) |
| El encargo V2.2 escribe «Transfiere a una de las cuentas de tu vendedor» | Se **nombra al vendedor**, como manda D-272: «…cuentas de Laura» dice a quién se le paga (V2-D-54) |
| El prototipo V2.2 bloquea «Devolver al catálogo» con un pago en revisión | La base permite al vendedor devolver; la pantalla **avisa** en la propia opción y no inventa una regla (V2-D-52) |
| «Total de la compra» en «Realiza tu pago» (D-272) y «Total de tu compra» en el resumen del checkout (V2.2) | Manda V2.2: el resumen es el mismo en las tres etapas y dice **Total de tu compra** también en el pago (D-279) |
| «Carrito · Tu cuenta · Pago» (D-266) y «Selección · Tu cuenta · Pago» (V2.2) | Manda el encargo V2.2: **Selección**. «Carrito» sigue siendo lo que se elige y la sección «Comprar» (D-272) |
| El encargo de P03 escribe «aplicar un descuento» entre las ayudas del vendedor, y el Anexo A prohíbe «descuento» | Manda el glosario: la ayuda se titula **«Cómo rebajar el precio de una boleta»** (D-282, V2-D-66) |
| El Anexo A decía «el abono declarado nombra la boleta, no al cliente», y el encargo de P03 pide **«[Cliente] reportó un nuevo abono»** | Manda el encargo: lo lee el vendedor, que ya tiene a ese cliente en su cartera. «Reportó» se acepta en este aviso —como «Pago reportado» en la etapa (D-274)—; el **botón** «Reportar pago» sigue prohibido |
| El encargo de P03 escribe «Tu vendedor necesita revisar tu pago» y D-272 pide nombrar al vendedor | Se nombra: **«{Vendedor} necesita revisar tu pago.»**; «Tu vendedor» queda para cuando el aviso no trae el nombre |
| El ejemplo del encargo dice «Un vendedor tiene 3 compras que requieren atención» | Se nombra al vendedor —**«{Vendedor} tiene 3 compras…»**—: sin el nombre el aviso no deja hacer nada, y no es un dato de la cartera (V2-D-59) |
| «Confirmada» era lo que decía cada boleta en «Compra confirmada», y el encargo espera «Pagada» y «Abonada» | Con la compra ya confirmada, la boleta dice su **estado de pago**; mientras la compra sigue abierta, sigue diciendo **Confirmada** (V2-D-57) |
| «Ayuda» ya era la tercera sección del comprador en el prototipo, sustituida por «Mi cuenta» (D-272) | No vuelve como sección: la ayuda se abre en contexto y su página se alcanza desde «Mi cuenta» y desde cualquier panel de ayuda (V2-D-65) |

## Anexo D — Estado de aplicación

La guía se creó **después** de terminar las nueve fases del producto (2026-08-05) y ese mismo día se
aplicó a los textos existentes (D-073). Estado real:

| Capa | Estado |
|---|---|
| Interfaz (`src/`): pantallas, botones, formularios, estados vacíos, confirmaciones, toasts | ✅ Revisada. **302 correcciones en 89 archivos**, más 18 archivos de pruebas ajustados |
| Etiquetas de estado y roles (`src/lib/constants.ts`) | ✅ «Dueño», «Pendiente de aprobación» |
| Errores de validación (Zod) y errores traducidos (`src/lib/errors.ts`) | ✅ Revisados |
| **Mensajes que lanza la base de datos** (`raise exception` en migraciones aplicadas) | ❌ Persisten textos sin tildes. Cambiarlos exige una migración nueva y aplicarla al proyecto real — `I-030` |
| Tono: tuteo de §3 | ✅ Ya se cumplía; no hizo falta rehacerlo |

**Lo que no se cambió, a propósito:** «solo» adverbio no lleva tilde (norma actual de la RAE);
«este/esta/aquel» como demostrativos tampoco; los comentarios del código se dejan como están porque
no los lee ningún usuario; y los títulos de confirmación siguen en forma de acción («Anular boleta»,
«Archivar cliente») en vez de pregunta, que es igual de válido bajo §8 y evita un cambio masivo sin
beneficio.
