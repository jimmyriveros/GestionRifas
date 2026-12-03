# U00 — Auditoría de experiencia de usuario de Rifas

Primer entregable de **Rifas UX Evolution**. Describe cómo se usan hoy los cinco portales, dónde está la fricción y
por cuál recorrido conviene empezar. **No propone diseños ni cambia nada**: es la base para diseñar la primera entrega.

| | |
|---|---|
| Fecha | 2026-12-03 |
| Modalidad | **AUDIT** (D-291): solo lectura; no cambia código, reglas, datos ni configuración |
| Punto de partida | Rama `feature/portal-comprador`, commit `c935179`. Base de QA en la `0104`; base habitual en la `0100`, **no se tocó** |
| Fuentes | El código y las migraciones; un recorrido real en la base de QA con datos de demostración; la página de Notion «Rifas — Sistema de diseño y referencias visuales por portal» (sección «UX Evolution — propuesta de inicio U00», 03/12/2026); la documentación de Purchase & Sales V2 |
| Lo que no es | No es diseño, prototipo ni autorización para implementar. Purchase & Sales V2 sigue en `READY_FOR_REVIEW` y su revisión manual **no se preparó** |

**Cómo leerlo.** El §0 resume todo en una página. Los §3 a §7 describen las pantallas por rol. Los §8 a §13 son el
diagnóstico y la recomendación. Cada afirmación lleva su tipo de evidencia:

| Marca | Significa |
|---|---|
| **[QA]** | Lo vi y lo medí en la aplicación real, en la base de QA, a 390 px (teléfono) o 1440 px (computador) |
| **[Código]** | Lo leí en el código; la referencia exacta está en el Anexo A |
| **[Estimado]** | Es una estimación razonada; no hay datos de uso que la midan |

---

## 0. En una página

1. **Lo que ya funciona bien.** Las pantallas que rehízo Purchase & Sales V2 resuelven **una tarea por pantalla**,
   con revisión antes de guardar y un éxito verdadero: «Registrar abono», la confirmación de una venta del catálogo
   y la compra del comprador. En el teléfono, el abono se registra sin salir de una sola pantalla. **[QA]**
2. **Lo que más pesa hoy es la venta manual.** En producción el portal del comprador está apagado (I-219), así que
   **toda venta se registra a mano**: el cliente pide la boleta por WhatsApp, en persona o con «Solicitar» desde el
   catálogo público, si su vendedor lo tiene publicado. Es también el recorrido que menos cambió: un diálogo que no
   registra el primer abono ni ofrece compartir. **[Código]**
3. **El ejemplo de Julián, medido.** Para vender dos boletas a una clienta nueva, registrar su primer abono y
   compartírselas, el vendedor Julián abre **4 pantallas distintas y 3 ventanas** y vuelve a una de ellas. Son unos
   **23 toques**, **6 datos escritos** y un desplazamiento de unos **1.600 px** para llegar a «Compartir boletas». **[QA]**
4. **Hay dos maneras de vender que se ven y se comportan distinto.** La venta del catálogo («Ventas pendientes») ya es
   una tarea completa: cliente, boletas, dinero, revisión, éxito y compartir. La venta manual no lo es. **Las piezas
   para unificarlas ya existen.** **[Código]**
5. **Información repetida.** Al vendedor le pasa en el detalle de la boleta, la ficha del cliente y el panel; al
   Dueño, en el detalle de la rifa. Por ejemplo, el detalle de una boleta muestra el precio tres veces y el cliente
   dos. **[QA]**
6. **Tres recorridos para empezar**, en este orden (§11): **(1) la venta manual completa**, **(2) encontrar y atender
   una boleta o un cliente** (detalle, ficha, abono y compartir) y **(3) el panel del vendedor como punto de partida
   del día**.
7. **El primero que conviene diseñar es la venta manual completa** (§13). Antes hay que decidir una cosa: si el primer
   abono se guarda **en la misma operación** que la venta. Eso exige una función nueva en la base (modalidad
   CRITICAL); la otra opción son dos pasos con un resultado honesto (§14, decisión U-D1).

---

## 1. Cómo se hizo

| Paso | Qué se hizo | Límite |
|---|---|---|
| Inventario | Las 76 rutas de los cinco portales: 25 del vendedor, 25 del Dueño y el Administrador, 19 del comprador, 3 del catálogo público y 4 comunes (ingreso, recuperar y cambiar contraseña) **[Código]** | — |
| Recorrido real | El caso de Julián completo en el teléfono (390 px), contando pantallas, ventanas, toques y campos **[QA]** | Una sola persona (yo) y una sola vez: es una **línea base de pasos**, no de tiempo ni de comprensión |
| Capturas | 16 pantallas del vendedor, el Dueño y el Administrador a 390 y 1440 px, con el alto de cada página y la altura de su acción principal (Anexo B) | Modo claro. El comprador y el catálogo ya tienen capturas de validación de V2 (Anexo B) y no se repitieron |
| Frecuencia | **No hay datos de uso**: la frecuencia de cada tarea es **estimada** con su razón | Medirla en producción (solo lectura) necesita autorización (§14, U-D5) |

Entorno: la base de QA se reinició y sembró (`qa:start` y `qa:reset`); la habitual quedó detenida sin perder datos
y se vuelve a arrancar al terminar (`qa:stop`). **El primer arranque de `next dev` respondió 404 en todas las rutas
con identificador** (la ficha del cliente, el detalle de la boleta); **al reiniciarlo abrieron bien**. Es del servidor
de desarrollo, no del producto: la E2E de P04, sobre la compilación optimizada, las abre. Queda como hipótesis.

---

## 2. Quiénes usan Rifas

Los nombres son los de la base de demostración, para que cada ejemplo se pueda repetir en QA.

| Persona | Rol | Dónde trabaja | Qué hace más | Portal |
|---|---|---|---|---|
| **Julián Vargas** | Vendedor | Sobre todo en el teléfono | Vende boletas, crea clientes, registra abonos, comparte las boletas, consulta lo que le deben | Vendedor (claro u oscuro) |
| **Laura Moreno** | Vendedora | Teléfono | Lo mismo que Julián; puede tener equipo propio | Vendedor |
| **Camila Restrepo** | Dueña | Computador y teléfono | Crea rifas, carga y reparte boletas, gestiona vendedores, recibe el dinero, revisa resultados | Administrativo |
| **Andrés Gómez** | Administrador | Computador | Lo mismo que la Dueña, **sin** suspender personas, traspasar carteras, configurar apartados ni la boleta promocional | Administrativo |
| **Marta Gómez** (ejemplo) | Clienta de Julián | — | Compra y paga por abonos; Julián la registra. Puede tener o no **cuenta de comprador** | — |
| **Una compradora** (ejemplo) | Con **cuenta de comprador** | Teléfono | Elige boletas en un catálogo, paga, ve sus boletas y abona. **Solo en local**: no está en producción (I-219) | Comprador (Catalog) |
| **Un visitante** (ejemplo) | Sin cuenta | Teléfono | Abre el enlace del catálogo que le compartió un vendedor y busca su número | Catálogo público (Catalog) |

**Privacidad que el diseño no puede romper:** el Dueño y el Administrador **no ven** los clientes ni los pagos de los
vendedores (D-198, BR-Q01), y cada vendedor ve solo lo suyo.

---

## 3. Mapa de pantallas y recorridos por rol

### 3.1 Vendedor

Barra inferior del teléfono: **Panel · Boletas · Clientes · Pagos**. Con el portal del comprador encendido, «Pagos»
cede su sitio a **Ventas**. Lo demás está en el menú de usuario. **[Código]**

| Pantalla | Para qué | Acción principal | Patrón actual | Frecuencia **[Estimado]** |
|---|---|---|---|---|
| Panel | Ver cómo va y empezar el día | «Vender una boleta» (al final de la página) | Tarjetas de métricas y accesos | Alta: es la pantalla de llegada al ingresar |
| Mis boletas | Encontrar boletas, vender una o varias | Buscar · «Seleccionar varias» · «Asignar a un cliente» | Lista (tarjetas en el teléfono, tabla en el computador) | Alta |
| Detalle de boleta | Ver y corregir una boleta | «Registrar abono» | 6 tarjetas apiladas | Alta |
| Crear boletas | Cargar boletas propias (si la rifa lo permite), que esperan aprobación | Guardar | Formulario | Baja |
| Inventario común | Buscar boletas libres de la rifa, apartarlas y venderlas | Buscar · «Apartar» · «Vender» | Buscador propio y tarjetas de apartados | Media (cuando se le acaban las suyas) |
| Ventas pendientes | Atender compras del catálogo | Confirmar venta | **V2** (tarea completa) | **Nula en producción** (portal apagado) |
| Mis clientes | Encontrar y crear clientes | «Nuevo cliente» | Lista | Alta |
| Nuevo y editar cliente | Registrar sus datos | Guardar | Formulario | Media |
| Ficha del cliente | Saldo, boletas, abonos, compartir | «Registrar abono» | Tarjetas apiladas | Alta |
| Registrar abono | Recibir dinero sobre boletas vendidas | «Revisar abono» | **V2** (`TaskLayout`) | Alta |
| Mis pagos | Revisar lo cobrado | «Registrar abono» | Métricas y tabla (tabla también en el teléfono) | Media |
| Mi equipo | Integrantes, sus ventas y su ganancia | «Agregar integrante» | Métricas y lista | Baja (solo con equipo) |
| Premios ganados | Premios de sus clientes | Filtrar | Lista | Media (tras cada sorteo) |
| Mi cierre de cuentas | Cuánto entrega y a quién | «Registrar recibido» (si tiene equipo) | Tarjetas | Baja a media (por rifa o periodo) |
| Reportes | Cifras y exportar | Exportar CSV | Filtros, métricas y tablas | Baja |
| Configuración | Cuentas de pago, WhatsApp, recordatorios, resultados de la semana | Abrir una sección | 4 tarjetas | Muy baja |
| Ayuda | Centro de ayuda | Abrir un tema | **V2** (Help Engine) | Baja |

### 3.2 Dueño y Administrador

Comparten un solo portal. Barra inferior del teléfono: **Panel · Boletas**; lo demás va al menú. **[Código]**

| Pantalla | Para qué | Acción principal | Diferencia Dueño / Administrador | Frecuencia **[Estimado]** |
|---|---|---|---|---|
| Panel | Ver cómo va la organización | — (avisos y métricas) | Igual | Alta |
| Rifas y Nueva rifa (3 pasos: datos, premios, revisar y activar) | Crear y configurar | «Nueva rifa» · «Activar rifa» | Igual (los dos configuran premios) | Baja: una vez por rifa |
| Detalle de rifa | Estado, inventario, apartados, reserva, boleta promocional, premios | «Ver boletas de la rifa» (al final) | Solo el Dueño reabre una rifa cerrada y cambia apartados, reserva y boleta promocional | Media |
| Boleta promocional (lista y editor) | Plantilla de la imagen que comparte el vendedor | Activar una versión | **Solo el Dueño** | Baja |
| Boletas | Buscar, aprobar, anular, asignar o cambiar de vendedor | Selección múltiple | Igual | Alta |
| Crear boletas: una, en lote o por rangos (3 pantallas) | Cargar inventario | Guardar · Calcular · Generar | Igual | Baja a media |
| Vendedores y ficha del vendedor | Alta, ganancia, equipo, catálogo, desactivar | «Nuevo vendedor» · «Asignarle boletas» (al final) | Solo el Dueño suspende y traspasa | Baja a media |
| Traspaso | Pasar clientes y boletas de un vendedor sin acceso | Revisar y confirmar | **Solo el Dueño**; **V2** (`TaskLayout`) | Muy baja |
| Premios ganados | Premios por vendedor, sin datos de clientes | Filtrar | Igual | Media |
| Cierre de cuentas | Recibir el dinero de cada vendedor directo | «Registrar recibido» · «Cerrar cuenta» | Los dos, con la capacidad `settlements.manage` | Media |
| Reportes | Recuentos y CSV | Exportar | Igual | Baja |
| Administradores | Alta de administradores | «Nuevo administrador» | El Administrador no actúa sobre el Dueño | Muy baja |
| Configuración y ganancias | Tramos de ganancia | Guardar | Con `sellers.earnings.manage` | Muy baja |

### 3.3 Comprador y visitante

| Pantalla | Quién | Para qué | Patrón | En producción |
|---|---|---|---|---|
| Catálogo público `/catalogo/{enlace}` | Visitante | Buscar su número y pedirlo | Tema Catalog, 2 columnas en el teléfono | **Desplegado** (D-159), con «Solicitar» por WhatsApp porque el carrito está apagado. El Dueño lo publica vendedor por vendedor (BR-K12) |
| Carrito y «Tu cuenta» | Visitante | Revisar, ingresar o crear la cuenta | **V2** (`CheckoutLayout`, 3 pasos) | No |
| Ingresar, registro, activar, recuperar | Visitante o comprador | Entrar | `BuyerAuthCard` | No |
| Comprar (lista de carritos y catálogos) | Comprador | Volver a un catálogo | Lista | No |
| «Realiza tu pago» y estado de la compra | Comprador | Pagar y declarar el pago | **V2** | No |
| Mis boletas, detalle y abono | Comprador | Ver lo comprado y abonar | **V2** | No |
| Mi cuenta y Ayuda | Comprador | Datos, seguridad, avisos | Formularios y Help Engine | No |

---

## 4. El recorrido de Julián, medido

**Escenario.** Julián Vargas, **vendedor**, en su teléfono. Una clienta nueva, Marta Gómez, le compra las boletas
**0101/2001** y **0103/2003** por WhatsApp, le paga $100.000 y quiere ver sus boletas. Julián tiene que encontrarlas,
vendérselas, registrar el primer abono y compartírselas. Recorrido hecho en QA a 390 px. **[QA]**

| # | Dónde está Julián | Qué hace | Toques | Escribe |
|---|---|---|---|---|
| 1 | Panel | Toca «Boletas» en la barra inferior | 1 | — |
| 2 | **Pantalla 1: Mis boletas** | Busca el primer número | 1 | `0101` |
| 3 | Mis boletas | Toca «Seleccionar varias» y la boleta | 2 | — |
| 4 | Mis boletas | Borra la búsqueda, busca el segundo número y toca la boleta. **La selección se conserva** | 3 | `0103` |
| 5 | Mis boletas | Toca «Asignar a un cliente» | 1 | — |
| 6 | **Ventana 1: Asignar boletas** | Fecha y precio ya vienen. Toca «Cliente nuevo», escribe nombre y teléfono y toca «Crear cliente y asignar» | 4 | nombre, teléfono |
| 7 | **Ventana 2: ¡Boletas asignadas!** | Solo ofrece «Configurar WhatsApp» y «Cerrar». Toca «Cerrar» | 1 | — |
| 8 | **Pantalla 2: Mis clientes** | Toca «Clientes» y luego a Marta (con muchos clientes, además la busca) | 2 | — |
| 9 | **Pantalla 3: Ficha de Marta** | Toca «Registrar abono» | 1 | — |
| 10 | **Pantalla 4: Registrar abono** | Escribe el monto de cada boleta (o usa «Repartir un pago») y toca «Revisar abono» | 3 | 2 montos |
| 11 | **Ventana 3: Revisa el abono** | Toca «Registrar abono» | 1 | — |
| 12 | Éxito del abono | Solo ofrece «Volver al cliente» y «Registrar otro abono». Toca «Volver al cliente» | 1 | — |
| 13 | Ficha de Marta, otra vez | Baja unos **1.600 px** (casi dos pantallas) y toca «Compartir boletas» | 1 | — |
| 14 | Ficha de Marta | Toca «Abrir WhatsApp» o «Compartir» | 1 | — |
| | **Total** | **4 pantallas, 3 ventanas y una vuelta a la ficha** | **≈ 23** | **6 datos** |

La primera vez, además, aparecen tres recorridos guiados que hay que cerrar: el del Panel (7 pasos), el de Boletas
(3) y el de Clientes (3). **[QA]**

**Qué sobra y qué falta.**

| Observación | Tipo |
|---|---|
| El primer abono **no se puede** registrar al vender: obliga a salir, buscar a la clienta y abrir otra tarea | Fricción |
| Después de vender, la ventana de éxito no ofrece lo que sigue (registrar el abono, compartir); solo invita a configurar el grupo de WhatsApp. Un aviso flotante repite el mismo mensaje | Fricción e información repetida |
| Después del abono, el éxito tampoco ofrece compartir | Fricción |
| «Compartir boletas» solo existe en la ficha del cliente, casi al final | Fricción |
| Hay que buscar dos veces para elegir dos números concretos; no se pueden escribir varios a la vez | Oportunidad |
| Fecha y precio ya vienen: el sistema ya decide bien lo que puede | Bien resuelto |
| La selección sobrevive a la búsqueda | Bien resuelto |
| La pantalla de abono (V2) es clara en el teléfono: monto por boleta, total abajo, revisión con advertencia | Bien resuelto |

**El mismo trabajo, en el otro camino de venta.** Cuando la compra llega del catálogo, la pantalla «Confirmar venta» de
Ventas pendientes ya resuelve en **una sola tarea** al cliente, las boletas con su precio, el dinero recibido, la
revisión, el éxito y el compartir (D-277, D-279). Ese es el modelo que la venta manual puede reutilizar. **[Código]**

---

## 5. Vendedor, área por área

Cada bloque responde a las preguntas del encargo: qué necesita, cómo lo hace hoy, qué sobra o se repite, qué podría
decidir el sistema y qué se puede reutilizar.

### 5.1 Mis boletas

| | |
|---|---|
| Necesita | Encontrar una o varias boletas por su número o por el cliente, saber si están libres y venderlas |
| Hoy | Un buscador único («Número de boleta o cliente»), filtros en una hoja inferior, orden y 25 por página. En el teléfono, la selección múltiple se activa con «Seleccionar varias» o manteniendo el dedo **[QA, Código]** |
| Información necesaria | Números, estado, cliente y **precio de venta** |
| Sobra o falta | La tarjeta del teléfono no muestra el precio. La única acción en grupo es «Asignar a un cliente». Desde «Vender una boleta» del panel se llega aquí, no a una venta |
| Podría decidir el sistema | Entender varios números escritos a la vez («0101 0103») y seleccionarlos |
| Reutilizar | `TicketCard` en su variante compacta; la selección actual (ya sobrevive a búsquedas y recargas) |

### 5.2 Detalle de una boleta

| | |
|---|---|
| Necesita | Saber de quién es, cuánto vale, cuánto lleva abonado y qué puede hacer con ella |
| Hoy | **6 tarjetas apiladas: 2.022 px en el teléfono.** Números, cliente, información de venta, estado y resumen de pago, abonos y detalles **[QA]** |
| Se repite | El cliente aparece dos veces (tarjeta «Cliente» y «Asignada… a Ana Torres»). El precio, tres veces ($120.000 y dos «de $120.000»). El estado, en dos insignias más un anillo de progreso **[QA]** |
| Falta | Compartir y escribir por WhatsApp desde la boleta **[Código]** |
| Reutilizar | `TicketCard` (identidad y precio siempre visible, BR-P14), `CustomerContext` (el cliente una vez, con su contacto) y `TaskSuccess` |

### 5.3 Venta manual de una o varias boletas

Ver §4. Hay además **tres puertas a la misma venta**, cada una con su forma: el botón del detalle de la boleta
(`AssignTicketDialog`), la selección de Mis boletas (`BulkAssignDialog`) y el «Vender» de un apartado del inventario
común, que vende **de una en una**. Las dos primeras comparten el formulario `AssignTicketsForm`. **[Código]**

| Problema | Evidencia |
|---|---|
| Sin primer abono ni compartir en la venta | `assign/schemas.ts` no tiene campo de dinero **[Código]**; ventana de éxito **[QA]** |
| Crear el cliente dentro de la venta pide nombre y teléfono, con alias y correo opcionales: está bien. Pero las pestañas «Cliente existente / Cliente nuevo» están hechas dos veces (venta y «Cambiar cliente») | **[Código]** |
| Al abrir la ventana, el foco va a la **fecha**, que casi nunca cambia, y no a elegir al cliente | **[QA]** |

### 5.4 Mis clientes, creación y ficha

| | |
|---|---|
| Necesita | Encontrar a un cliente, ver cuánto debe, cobrarle y mandarle sus boletas |
| Hoy | Lista con buscador (nombre, alias, teléfono o correo). La ficha mide **2.056 px** en el teléfono; «Compartir boletas» queda a **1.628 px** **[QA]** |
| Se repite | «Registrar abono» dos veces (arriba y en el historial); el estado «Activo» dos veces; cifras de saldo en una tarjeta propia (`KpiCard`) distinta de `MetricCard` **[QA, Código]** |
| Podría decidir el sistema | Avisar al crear un cliente si ya hay otro con el mismo teléfono. Hoy esa detección existe **solo** para clientes heredados de otro vendedor (`InheritedClientNotice`); no la encontré en la creación (a confirmar al diseñar) **[Código]** |
| Reutilizar | `CustomerContext`, `PromoShareView`, `TaskSuccess` |

### 5.5 Registrar abono

Ya es V2 (`InstallmentTask`): cliente una vez, boletas con saldo, «Pagar todos los saldos», «Repartir un pago»,
resumen y barra inferior, revisión con advertencia y éxito leído de la base. **Funciona bien en el teléfono.** **[QA]**

| Fricción restante | Evidencia |
|---|---|
| Para llegar hay que encontrar antes al cliente o la boleta (2 o 3 pantallas) | **[QA]** |
| Sin cliente elegido, primero aparece una lista (`ClientPicker`) **distinta** del buscador de clientes de la venta | **[Código]** |
| El éxito no ofrece compartir | **[QA]** |

### 5.6 Mis pagos

Cuatro métricas y la tabla de pagos. **En el teléfono sigue siendo tabla** (oculta columnas), mientras Boletas y
Clientes pasan a tarjetas. La cifra «Total recaudado» es la misma que el panel llama «Ya cobraste»: lo decidió el
glosario, y la ayuda `seller.client.inherited` lo aclara. Se anota para observarlo con vendedores reales, sin proponer
cambiarlo. **[Código]**

### 5.7 Panel

| | |
|---|---|
| Hoy | **3.171 px en el teléfono (casi 4 pantallas)**; «Vender una boleta» está a **2.930 px**, al final. Arriba van «Comparte tu catálogo» y «Loterías», como pidió D-180 **[QA]** |
| Se repite | Los recuentos de disponibles y vendidas, y de sin pagar, abonadas y pagadas, en `CollectionStateCard` y en `TicketsOverviewCard` **[Código]** |
| Nota | En QA no hay resultados de loterías, así que su bloque vacío ocupa más que en producción. **No se propone revertir D-180** |
| Reutilizar | `MetricCard`, el contador de Ventas pendientes (`countPendingSales`) y Realtime Sync (el panel ya lo usa) |

### 5.8 Inventario común

Buscador **distinto** al de Mis boletas: dos campos, uno para cada número. Se aparta y se vende **de una en una**, sin
selección múltiple. La venta desde un apartado usa la misma ventana que la venta manual. **[Código]** Frecuencia media
**[Estimado]**: lo usa quien se queda sin boletas propias.

### 5.9 Equipo, premios, cierre de cuentas, reportes y configuración

Son tareas de gestión, menos frecuentes **[Estimado]**. Usan los patrones antiguos (`PageHeader`, `MetricCard`,
tablas) y no muestran fricciones graves en este recorrido. Quedan para U02, como propone el roadmap de Notion. Lo
único anotado: **Configuración no está en el menú lateral**; se llega por el menú de usuario. **[Código]**

---

## 6. Dueño y Administrador

| Recorrido | Hoy | Fricción | Evidencia |
|---|---|---|---|
| **Poner una rifa en marcha** | Nueva rifa (datos) → Premios → Revisar y activar → Generar o crear boletas → Asignarlas en Boletas → Boleta promocional → Publicar el catálogo **en la ficha de cada vendedor** | **5 a 7 pantallas más una por vendedor**, sin lista de lo que falta. El indicador de 3 pasos solo cubre los datos, los premios y la activación | **[Código]** |
| **Aprobar boletas de vendedores** | Aviso en el Panel → Boletas filtrada → seleccionar → «Aprobar boletas»; o una a una desde el detalle | No hay una cola propia. En la barra de selección, la acción destacada es **«Anular boletas»** y no «Aprobar». Aprobar una sola boleta no pide confirmación | **[Código]** |
| **Detalle de rifa** | Datos, 8 métricas, inventario, apartados, reserva, boleta promocional | El botón más visible de la cabecera es **«Anular rifa»** (rojo, relleno). El estado aparece dos veces. «Ver boletas de la rifa» queda al final (**2.343 px** en el teléfono) | **[QA]** |
| **Vendedores** | Alta en una ventana; ganancia, equipo y catálogo en la ficha | «Asignarle boletas» queda al final de la ficha (**2.220 px** en el teléfono) | **[QA]** |
| **Cierre de cuentas** | Rifa → cuentas → detalle → «Registrar recibido» | Recorrido rediseñado en D-241; sin fricción nueva | **[Código]** |
| **En el teléfono** | Solo «Panel» y «Boletas» abajo | Las listas pasan a tarjetas en anchos distintos (`md`, `lg`, `xl`) o se quedan en tabla | **[Código]** |

**Consistencia del portal administrativo.** Hay cinco formas de confirmar: `ConfirmDialog`, `BulkActionDialog`, ventanas
propias, `ReviewDialog` (solo en el traspaso) y ninguna (aprobar una boleta). El acceso se niega de cuatro maneras:
`/denied`, «no encontrado», un aviso o el botón escondido. Los formularios largos (rifa, boletas en lote, generador,
boleta promocional) no usan `TaskLayout` y avisan el éxito con mensajes flotantes. **[Código]**

---

## 7. Comprador y visitante

V2 acaba de rehacer este portal y está en revisión. Aquí solo va lo que la auditoría encontró **fuera** de esas
correcciones.

| Hallazgo | Quién | Tipo | Evidencia |
|---|---|---|---|
| En el carrito de quien no ha ingresado, «Más ayuda» lleva al centro de ayuda del comprador, que exige sesión: el visitante termina en «Ingresar» | Visitante | **Defecto menor** | **[Código]** `HelpButton` → `/comprador/ayuda`; el proxy redirige sin sesión |
| «Comprar» abre siempre la lista de carritos y catálogos; **V2-D-07** dice que lleva al último catálogo usado | Comprador | **Contradicción entre documento y código**: se reporta, no se corrige sola (`CLAUDE.md` §36.1) | **[Código]** |
| Hay cinco maneras de mostrar una boleta (catálogo, checkout, línea de compra, `BuyerTicketCard` y el detalle) y dos indicadores de pasos donde «Pago» significa cosas distintas | Comprador | Consistencia | **[Código]** |
| «A dónde transferir» se ve distinto en el pago de la compra y en el abono | Comprador | Consistencia | **[Código]** |
| Textos sin uso en `buyers/copy.ts` y redacción vieja en términos («Al enviar la solicitud») y en el mensaje del catálogo («solicita…») | Comprador y visitante | Limpieza de textos | **[Código]** |
| Con el carrito apagado (producción), si no quedan boletas el catálogo dice que escriban por WhatsApp **sin enlace** | Visitante | Fricción | **[Código]** |
| Se llega a un catálogo **solo** por el enlace del vendedor: no hay índice, a propósito (BR-K) | Visitante | Por diseño | **[Código]** |

---

## 8. Principales problemas

Ordenados por impacto en el trabajo diario. «Defecto» es algo que no hace lo que debería; «fricción», pasos o
esfuerzo que sobran; «consistencia», lo mismo resuelto de maneras distintas.

| # | Problema | Quién | Tipo | Evidencia |
|---|---|---|---|---|
| P-01 | La venta manual, la única que hay en producción, no registra el primer abono ni ofrece compartir; obliga a cruzar 4 pantallas y 3 ventanas | Vendedor | Fricción | §4 **[QA]** |
| P-02 | Dos maneras de vender con experiencias distintas (manual y catálogo) | Vendedor | Consistencia | §4 **[Código]** |
| P-03 | Compartir boletas está escondido: solo en la ficha del cliente, a 1.628 px; la ayuda `seller.share.tickets` existe y no se muestra | Vendedor | Fricción | §5.4 **[QA, Código]** |
| P-04 | Las pantallas de éxito no ofrecen el siguiente paso natural (abono, compartir) | Vendedor | Fricción | §4 **[QA]** |
| P-05 | Detalle de boleta y ficha del cliente largas y con información repetida | Vendedor | Fricción | §5.2, §5.4 **[QA]** |
| P-06 | Panel de casi 4 pantallas en el teléfono, con los accesos al final y recuentos repetidos | Vendedor | Fricción | §5.7 **[QA]** |
| P-07 | Tres buscadores y tres selectores de cliente distintos para encontrar lo mismo | Vendedor | Consistencia | §10 **[Código]** |
| P-08 | Poner una rifa en marcha exige de 5 a 7 pantallas sin lista de pendientes | Dueño y Administrador | Fricción | §6 **[Código]** |
| P-09 | Acciones destructivas como acción destacada: «Anular rifa» en la cabecera y «Anular boletas» en la selección | Dueño y Administrador | Riesgo de error | §6 **[QA, Código]** |
| P-10 | Dos sistemas de ayuda: recorridos guiados en la primera visita (7 en total) y el Help Engine (solo en pantallas V2) | Todos los internos | Consistencia | §10 **[QA, Código]** |
| P-11 | «Más ayuda» lleva a «Ingresar» a un visitante sin sesión | Visitante | Defecto menor | §7 **[Código]** |
| P-12 | «Comprar» no hace lo que dice V2-D-07 | Comprador | Contradicción | §7 **[Código]** |

**Lo que no es un problema:** los tiempos de respuesta (no se midieron), la calidad visual de las pantallas V2 (ya
aprobadas) y las reglas de dinero (no se tocan). Ninguna pantalla se desborda a lo ancho en 390 ni en 1440 px
(Anexo B). **[QA]**

---

## 9. Oportunidades de simplificación

Lo que el sistema ya sabe y podría resolver sin preguntar. **Ninguna cambia una regla de negocio.**

| Oportunidad | Qué evitaría | Ya existe la pieza |
|---|---|---|
| Al terminar una venta, ofrecer «Registrar abono» y «Compartir boletas» con el cliente y las boletas ya elegidos | Navegar 3 pantallas y buscar de nuevo | `TaskSuccess`, `PromoShareView`, `paymentNewHref` |
| Dentro de la venta, preguntar si recibió dinero hoy (opcional), con el mismo editor del abono | Una tarea entera aparte | Payment Allocation Editor, `TransactionSummary`, `ReviewDialog` |
| «Vender una boleta» que abra la venta, no una lista | Un toque y una pantalla | La selección de Mis boletas |
| Escribir varios números a la vez en el buscador | Buscar dos o más veces | La búsqueda por número ya ordena exacta > empieza > contiene |
| Avisar si ya existe un cliente con ese teléfono al crearlo | Clientes duplicados | La consulta de `InheritedClientNotice` |
| En la selección del Dueño filtrada por «pendientes de aprobación», destacar «Aprobar» | Un toque en «Anular» por costumbre | `TicketSelectionToolbar` |
| Una lista de lo que le falta a una rifa: premios, boletas, vendedores con boletas, catálogo publicado, boleta promocional | Recordar 5 a 7 pantallas | Los datos ya están en la base |
| Compartir desde la boleta y desde el abono | Ir a la ficha del cliente | `OpenShareButton`, `RequestShareCoordinator` |

---

## 10. Piezas reutilizables y piezas duplicadas

### 10.1 Las piezas de V2 y dónde se usan hoy

| Pieza | Hoy se usa en | Podría extenderse a |
|---|---|---|
| `TaskLayout`, `TaskHeader`, `TaskSection` | Confirmar venta, Registrar abono, traspaso | **Venta manual**, crear boletas, generar boletas, nueva rifa |
| `TicketCard` y `TicketAllocationCard` | Editor de venta y de abono; compra cerrada | **Venta manual**, detalle de boleta, tarjetas de Mis boletas e inventario |
| `CustomerContext` | Venta, compartir, abono | **Ficha del cliente**, detalle de boleta, venta manual |
| Payment Allocation Editor (`rules.ts`, `use-allocation-draft`, `AmountField`, `DistributionDialog`) | Venta del catálogo y abono | **Primer abono en la venta manual** |
| `TransactionSummary` y `MobileReviewBar` | Venta y abono | Venta manual |
| `ReviewDialog` | Venta, abono y traspaso | Venta manual; confirmaciones del Dueño con varias boletas |
| `TaskSuccess` | Venta, abono y traspaso | Venta manual (sustituye a «¡Boletas asignadas!»), generar boletas, activar rifa |
| `PromoShareView` | Compartir tras una venta del catálogo; ficha del cliente | Éxito de la venta manual y del abono; detalle de la boleta |
| Realtime Sync (`SyncScope`) | Listas y fichas del vendedor, ventas, comprador | Pantallas nuevas que muestren algo que otra persona cambia (§34.6) |
| Notification Engine | Avisos del vendedor y del comprador | Sin uso nuevo en U01: la venta manual no avisa a nadie |
| Help Engine (`HelpButton`, `HelpToggle`, `HelpTip`, `HelpInline`) | Solo pantallas V2 y el traspaso | Venta manual y compartir (la ayuda `seller.share.tickets` ya está escrita) |

### 10.2 Lo mismo resuelto de varias maneras

| Problema que resuelven | Piezas | Evidencia |
|---|---|---|
| Vender | `AssignTicketsForm` (diálogo, sin dinero) y `SalePaymentEditor` (tarea V2, con dinero) | **[Código]** |
| Elegir o crear un cliente | `ClientOptionsPicker`, `ClientPicker` (solo con saldo), `ClientChooser` y el filtro sin buscador; las pestañas «existente / nuevo», hechas dos veces | **[Código]** |
| Mostrar una boleta (vendedor) | `TicketCardList`, `ClientTicketCardList`, `TicketCard`, la tarjeta de apartado y la fila del inventario | **[Código]** |
| Mostrar una boleta (comprador) | Cinco presentaciones (§7) | **[Código]** |
| Mostrar una cifra | `MetricCard` y `KpiCard` | **[Código]** |
| Buscar boletas | Un campo en Mis boletas, dos en el inventario común, uno en el catálogo | **[Código]** |
| Confirmar | Cinco patrones en el portal administrativo (§6) | **[Código]** |
| Explicar | Recorridos guiados (`features/tour`: 4 pantallas del vendedor y 3 del Dueño) y el Help Engine (24 ayudas: 14 del vendedor, 8 del comprador y 2 del personal) | **[Código]** |
| Detalles de un registro (Dueño) | Un `Field` local copiado en tres páginas | **[Código]** |

**No se propone un motor nuevo.** Todo lo de §10.1 se extiende con variantes; lo de §10.2 se unifica cuando el
recorrido que lo usa se rediseñe, no antes.

---

## 11. Matriz de prioridades

Escala: **3** alto, **2** medio, **1** bajo. En «Complejidad» y «Riesgo», 3 significa *más* complejo o arriesgado.
La frecuencia es **estimada** (§1).

| Recorrido | Rol | Impacto | Frecuencia | Fricción observada | Complejidad | Riesgo | Reutilización | Dependencias |
|---|---|---|---|---|---|---|---|---|
| **R1 Venta manual completa** (buscar, elegir, cliente, vender, primer abono, compartir) | Vendedor | 3 | 3 | 3 | 2 (3 si el abono va en la misma operación) | 2 (3 con migración) | 3 | Decisión U-D1; estrategia de ramas con V2 (U-D6) |
| **R2 Encontrar y atender** (detalle de boleta, ficha del cliente, abono posterior y compartir) | Vendedor | 3 | 3 | 2 | 2 | 1 | 3 | Ninguna de base |
| **R3 Panel como punto de partida** | Vendedor | 2 | 3 | 2 | 1 | 1 | 2 | D-180 se respeta |
| R4 Inventario común (buscar, apartar, vender varias) | Vendedor | 2 | 2 | 2 | 2 | 2 | 2 | Después de R1 |
| R5 Poner una rifa en marcha (lista de pendientes) | Dueño y Administrador | 3 | 1 | 2 | 2 | 1 | 2 | — |
| R6 Aprobar boletas (cola y acción destacada) | Dueño y Administrador | 2 | 2 | 2 | 1 | 1 | 2 | — |
| R7 Gestión del vendedor (equipo, premios, cierre, reportes, configuración) | Vendedor | 1 | 1 | 1 | 2 | 2 | 2 | — |
| R8 Comprador (ayuda, «Comprar», boletas unificadas) | Comprador y visitante | 1 hoy, 3 al publicar | 0 en producción | 1 | 1 | 1 | 2 | Revisión de V2 e I-219 |
| R9 Ayuda unificada (recorridos guiados y Help Engine) | Todos | 2 | 2 | 1 | 2 | 1 | 3 | Decisión U-D4 |

### Los tres primeros, y por qué

1. **R1 — Venta manual completa.** Es el recorrido de **todas las ventas que hoy ocurren en producción**, se hace en el
   teléfono y es el que más pasos sobrantes tiene (§4). Además, ya existe la versión buena del mismo trabajo (la venta
   del catálogo): se reutiliza casi todo y no se inventa ninguna pieza.
2. **R2 — Encontrar y atender una boleta o un cliente.** Es lo que el vendedor consulta todo el día. Pone el compartir
   al alcance, quita la información repetida y reutiliza `TicketCard` y `CustomerContext`. **Riesgo bajo**: es de
   presentación y no cambia operaciones.
3. **R3 — El panel como punto de partida.** Es la primera pantalla al ingresar. Basta con reordenar dentro de lo que
   decidió D-180, quitar los recuentos repetidos y llevar las acciones arriba. **Complejidad y riesgo bajos**.

**Del lado del Dueño**, lo primero sería **R5** (la lista de pendientes de una rifa), con **R6** como mejora pequeña.
Se recomienda dejarlos para U03, como propone el roadmap de Notion, porque su frecuencia es menor y se usan más en el
computador.

---

## 12. Propuesta de las primeras entregas

Siguen el método de Notion: **diagnóstico → prototipo HTML → aprobación → encargo focalizado → implementación → QA →
revisión manual**. Lo que sigue es una **propuesta de alcance**, no una autorización.

| Entrega | Alcance propuesto | Modalidad probable | Criterio de éxito (contra la línea base de §4 y el Anexo B) |
|---|---|---|---|
| **U01.1 Venta manual como tarea** | Desde la selección de Mis boletas, el detalle y el apartado: una pantalla de venta con el cliente (existente o nuevo), las boletas con su precio, el dinero de hoy (opcional, según U-D1), revisión, éxito y compartir | STANDARD sin dinero en la misma operación; **CRITICAL** con él | Menos pantallas y toques que la línea base, sin salir de la tarea; precio y saldo correctos; nada se pierde ante un error; mismo resultado en 320, 390, 768, 1024 y 1440 px |
| **U01.2 Boleta y cliente** | El detalle de la boleta y la ficha del cliente con la identidad una vez, las acciones arriba (abono, compartir, WhatsApp) y sin repeticiones; compartir también desde el éxito del abono | STANDARD (presentación) | «Compartir» a la vista sin desplazarse en 390 px; ninguna cifra repetida; las mismas pruebas de privacidad |
| **U01.3 Panel del vendedor** | Las acciones del día arriba, sin recuentos repetidos y con el orden de D-180 | FAST o STANDARD | La acción principal visible sin desplazarse en 390 px; mismas cifras que hoy |
| Después: U02, U03, U04 y U05 | Como en el roadmap de Notion: gestión del vendedor; Dueño (R5 y R6); comprador (R8); consistencia y ayuda (R9) | — | Se definen al terminar U01 |

**Medición.** Antes de fijar metas, repetir el recorrido de §4 con dos o tres vendedores reales y medir tiempo y
errores además de pasos. U00 solo mide pasos, y con una sola persona.

---

## 13. Recomendación: el primer recorrido a diseñar

**La venta manual completa (R1), pensada desde el teléfono de Julián**: encontrar → elegir una o varias → cliente →
vender → (primer abono) → compartir.

Por qué es la mejor primera entrega:

| Razón | Evidencia |
|---|---|
| Es la única venta que existe hoy en producción | El portal del comprador está apagado en producción (BR-Y30, I-219); el catálogo público solo pide por WhatsApp (D-159) |
| Tiene la mayor fricción medida | 4 pantallas, 3 ventanas, ≈ 23 toques y una vuelta (§4) |
| Ya existe su versión resuelta en otro camino | «Confirmar venta» de Ventas pendientes (D-277, D-279) |
| Reutiliza casi todo | `TaskLayout`, `CustomerContext`, `TicketCard`, Payment Allocation Editor, `TransactionSummary`, `ReviewDialog`, `TaskSuccess` y `PromoShareView` |
| Deja preparado R2 | La misma tarjeta de boleta y el mismo contexto del cliente sirven para el detalle y la ficha |

Qué tendría que traer el prototipo: los escenarios de **una boleta, varias boletas, cliente existente, cliente nuevo,
sin dinero, con abono parcial, con pago completo, precio rebajado, una boleta que otro vendió mientras tanto y un error
de conexión**, en 390 px y 1440 px, en claro y oscuro.

---

## 14. Decisiones que necesita el dueño

| # | Pregunta | Por qué importa | Opciones |
|---|---|---|---|
| **U-D1** | ¿El primer abono se guarda **en la misma operación** que la venta manual? | Hoy la venta manual (`bulk_assign_tickets`) no lleva dinero. La del catálogo sí lo hace junto (`seller_process_buyer_request` llama a `create_payment`) | (a) Una función nueva en la base: todo o nada, migración, modalidad **CRITICAL**. (b) Dos pasos: primero la venta y luego el abono con `register_payment`, con éxito parcial honesto («venta confirmada, el abono no se guardó») |
| U-D2 | ¿La ventana actual de «Asignar» se conserva como atajo para una sola boleta, o la reemplaza la tarea? | Hay tres puertas a la venta (§5.3) | Una sola tarea para todas, o tarea más atajo |
| U-D3 | ¿Se puede vender varias boletas desde el inventario común? | Hoy se aparta y se vende de una en una (§5.8) | Sí, en U01; o más adelante, en U02 |
| U-D4 | ¿Siguen los recorridos guiados de la primera visita, o se pasan al Help Engine? | Hoy conviven dos sistemas (P-10) | Mantener; migrar; o dejar solo la ayuda bajo demanda |
| U-D5 | ¿Autorizas medir la frecuencia real en producción, **solo leyendo** (por ejemplo, cuántas ventas, abonos y boletas compartidas hubo por semana)? | La frecuencia de este documento es estimada | Sí, con tu sesión y solo lectura; o seguir con la estimación |
| U-D6 | ¿Cómo se separa UX Evolution del cierre de V2? | Notion pide no mezclar las correcciones de V2 con el rediseño | Terminar la revisión y la migración de V2 antes; o una rama aparte desde `c935179` |
| U-D7 | La contradicción de «Comprar» (V2-D-07): ¿se corrige el código o la decisión? | El código no hace lo que dice la decisión (§7) | Implementar el último catálogo; o actualizar V2-D-07 |

---

## 15. Límites de esta auditoría

* **Una sola persona recorrió la aplicación**: los pasos están medidos, pero el tiempo, los errores y la comprensión
  no. No se afirma ninguna mejora en porcentaje.
* **La frecuencia es estimada.** Ninguna cifra de uso real respalda el orden de la matriz.
* **No se recorrieron con el dedo** las pantallas del Dueño, del comprador ni del catálogo: lo del Dueño viene del
  código y de las capturas; lo del comprador, del código y de las capturas de V2.
* **No se probó el modo oscuro** ni los anchos de 320, 768 y 1024 px.
* Datos de demostración: con pocos clientes y boletas, los problemas de búsqueda y paginación se ven menos que con
  una cartera real.

---

## Anexo A — Evidencias en el código

Rutas relativas a `src/`.

| Afirmación | Dónde |
|---|---|
| Barra inferior del vendedor y «Ventas» en lugar de «Pagos» con el portal encendido | `app/(protected)/seller/layout.tsx` |
| Barra inferior del Dueño: Panel y Boletas | `app/(protected)/owner/layout.tsx` |
| Capacidades del Dueño y del Administrador | `lib/auth/capabilities.ts` |
| La venta manual: formulario sin campo de dinero | `features/tickets/assign/components/AssignTicketsForm.tsx`, `features/tickets/assign/schemas.ts` |
| La venta manual en la base: `bulk_assign_tickets` y `sell_ticket_hold` | `features/tickets/assign/actions.ts` |
| La venta del catálogo guarda venta y abono juntos | `supabase/migrations/0085_buyer_portal.sql` (`seller_process_buyer_request` → `create_payment`) |
| Única acción en grupo del vendedor: «Asignar a un cliente»; del personal: «Anular boletas» destacada | `features/tickets/selection/components/TicketSelectionToolbar.tsx` |
| La selección sobrevive a búsquedas y recargas | `features/tickets/selection/selection-store.ts` |
| Éxito de la venta: «Configurar WhatsApp» o «Invitar al grupo» | `features/whatsapp/components/ClientCreatedDialog.tsx` |
| «Vender una boleta» lleva a la lista de disponibles | `features/dashboard/components/QuickActionsCard.tsx` |
| Abono V2 y su éxito («Volver al cliente», «Registrar otro abono») | `features/payments/components/InstallmentEditor.tsx` |
| Compartir solo en la ficha del cliente y en la venta del catálogo | `features/promo-posters/components/SellerPromoPoster.tsx`, `features/buyer-requests/components/SaleShareView.tsx` |
| Ayuda `seller.share.tickets` registrada y sin pantalla | `features/help/registry.ts` |
| Recorridos guiados | `features/tour/tours.ts`, montados en `components/layout/AppShell.tsx` |
| Selectores de cliente | `features/clients/components/ClientOptionsPicker.tsx`, `features/payments/components/ClientPicker.tsx`, `features/buyer-requests/components/ClientChooser.tsx` |
| Pestañas «existente / nuevo» duplicadas | `features/tickets/assign/components/AssignTicketsForm.tsx`, `features/tickets/components/ReassignTicketClientDialog.tsx` |
| Detección de teléfono repetido solo en heredados | `features/sellers/handover/components/InheritedClientNotice.tsx` |
| Ayuda del visitante que lleva a ingresar | `features/help/components/HelpButton.tsx`, `features/help/registry.ts` (`HELP_CENTER_PATH`), `lib/supabase/proxy.ts` |
| «Comprar» abre la lista de carritos | `features/buyers/components/BuyerHeader.tsx`; decisión V2-D-07 en `docs/purchase-sales-v2/DECISIONS.md` |
| Asistente de 3 pasos de la rifa | `features/raffles/components/RaffleWizardSteps.tsx` |

## Anexo B — Capturas y medidas

**Capturas de U00** (no van en Git): `build/ux-evolution/u00/capturas/`, una por pantalla y ancho
(`<pantalla>-390.png`, `<pantalla>-1440.png`), y `medidas.json`. Se repiten con
`npx tsx build/ux-evolution/u00/capturas.mts`, con la pila de QA y `npm run dev:local` en marcha.
**Comprador y catálogo:** las capturas de validación de V2 en `build/purchase-sales-v2/p01/capturas/` y
`build/purchase-sales-v2/p02.1/v2.2/comprador/`.

Alto de cada página y altura de su acción principal, en píxeles (base de QA con datos de demostración; «—» cuando la
pantalla no tiene una acción medida o la acción va fija en una barra). **[QA]**

| Pantalla | Rol | Alto a 390 | Acción a 390 | Alto a 1440 | Acción a 1440 | Acción medida |
|---|---|---|---|---|---|---|
| Panel | Vendedor | 3.171 | 2.930 | 2.127 | 1.974 | «Vender una boleta» |
| Mis boletas | Vendedor | 3.264 | 250 | 1.624 | — | «Seleccionar varias» (en el computador la casilla está siempre) |
| Detalle de boleta | Vendedor | 2.022 | 116 | 960 | 80 | «Registrar abono» |
| Mis clientes | Vendedor | 986 | 72 | 900 | 80 | «Nuevo cliente» |
| Ficha del cliente | Vendedor | 2.056 | 1.628 | 1.270 | 931 | «Compartir boletas» |
| Registrar abono | Vendedor | 1.696 | — | 1.016 | 755 | «Revisar abono» (en el teléfono, fija abajo) |
| Mis pagos | Vendedor | 995 | 160 | 900 | 80 | «Registrar abono» |
| Inventario común | Vendedor | 900 | 466 | 900 | 355 | «Buscar» |
| Ventas pendientes (vacía) | Vendedor | 844 | — | 900 | — | — |
| Mi cierre de cuentas | Vendedor | 1.220 | — | 940 | — | — |
| Panel | Dueño | 1.242 | — | 916 | — | — |
| Detalle de rifa | Dueño | 2.451 | 2.343 | 1.448 | 1.388 | «Ver boletas de la rifa» |
| Boletas | Dueño | 2.782 | 302 | 1.918 | — | «Seleccionar varias» |
| Ficha del vendedor | Dueño | 2.336 | 2.220 | 1.436 | 1.376 | «Asignarle boletas» |
| Cierre de cuentas | Dueño | 1.509 | — | 900 | — | — |
| Detalle de rifa | Administrador | 2.169 | 2.061 | 1.286 | 1.226 | «Ver boletas de la rifa» (sin la tarjeta de la boleta promocional) |

Ninguna de las 32 capturas tiene desplazamiento horizontal. La pantalla del teléfono mide 844 px de alto: una acción a
más de unos 700 px queda fuera de la primera vista.
