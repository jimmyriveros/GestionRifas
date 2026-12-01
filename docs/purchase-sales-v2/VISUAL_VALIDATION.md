# V2 — Validación visual

Protocolo, referencias y registro de evidencias. Una pantalla no está terminada porque compile: se abre en el
navegador, con datos y sesión reales del entorno local, y se compara con el prototipo.

## 1. Referencias

| Referencia | Dónde | Qué cubre |
|---|---|---|
| Prototipo móvil | `designs/index-mobile.html` | Los 14 escenarios; comprador en tema Catalog, vendedor en Light |
| Prototipo tablet y PC | `designs/index-tablet-pc.html` | Los mismos 14, con anchos 768, 1024, 1360 y 1600 (consultas por contenedor) |
| Tokens | `src/app/globals.css`; tabla resuelta en Notion «Sistema de diseño y referencias visuales por portal» | Colores, tipografía, radios, espacios |
| Componentes | `src/components/`, Figma «Rifas — Design System» (`7KIwO0iiGpksLSNjMeSa4X`) | Controles y patrones. **Figma no tiene frames de V2** |
| Pantallas actuales | Capturas del 2026-11-28 en la guía de Notion; capturas de D-267 a D-269 en `build/` (fuera de Git) | Punto de partida |

**Cómo abrir los prototipos:** en el navegador, por `file:///D:/Claude/Personal/Rifas/designs/…`. Elegir escenario
arriba, y «Comparar», «Cliente» o «Vendedor». El de tablet/PC tiene además el selector de ancho. Guardan el estado
en memoria: cambiar de escenario reinicia los datos.

## 2. Qué se conserva de los HTML y qué no

| Se conserva | No se copia |
|---|---|
| Estructura y jerarquía de cada pantalla; orden de los bloques | La lógica simulada (`state`, `load`, `confirmSale`…) |
| Componentes: tarjeta de boleta por estado, héroe de estado con etapas, tarjetas de cuenta con copiar, editor de pago con resumen, hoja de WhatsApp, centro de ayuda | Datos ficticios, precio fijo, nombres, cuentas de demostración |
| Interacciones: una acción principal por pantalla, CTA fijo abajo en teléfono, resumen lateral en ancho | Restricciones de demostración: una sola compra, venta sin abono bloqueada, sin reserva |
| Composición responsive: una columna en teléfono; dos columnas (contenido + resumen) desde tablet; navegación superior del comprador y lateral del vendedor en ancho | La navegación del prototipo del vendedor (manda `AppShell`) |
| Textos, **salvo** los que contradicen la guía de textos (registro en §6) | Iconos de texto (`♧`, `⌂`, `▤`): se usan los de Lucide |

## 3. Anchos obligatorios

| Clase | Anchos | Notas |
|---|---|---|
| Móvil | 320, 375, 390 | Sin desborde horizontal; objetivos de 44 px; CTA inferior sin tapar contenido ni teclado |
| Tablet | 768, 1024 | Vendedor: barra lateral recogida. Dos columnas donde el prototipo las tiene |
| PC | 1360, 1600 | Vendedor: barra lateral abierta (208 a 232 px) |

Una sola implementación responsive por portal. Temas: Catalog (comprador), Light **y** Dark (vendedor).

## 4. Protocolo por pantalla

1. Entorno local arriba (`npm run dev:local`, que enciende el portal) y base con datos conocidos (V2-P-08).
2. Sesión real del rol que corresponde (cuentas del seed; nunca credenciales de producción).
3. Llegar navegando, no por dirección directa.
4. Reproducir **todos** los escenarios de [`TEST_MATRIX.md`](TEST_MATRIX.md) que tocan esa pantalla, incluidos
   carga, vacío, error, sin conexión y éxito.
5. Comparar con el prototipo en cada ancho; corregir.
6. Guardar la evidencia en `build/purchase-sales-v2/<fase>/` (fuera de Git) con el nombre
   `<escenario>-<rol>-<ancho>-<tema>.png`, y anotarla en §7.
7. Toda diferencia importante con el prototipo se anota en §6 con su razón. Sin razón, se corrige.

## 5. Referencia de rendimiento

| Paso | Detalle |
|---|---|
| Qué se mide | Tiempo hasta el primer byte y de carga de: catálogo, «Mis boletas», compra en proceso, detalle de boleta (comprador); lista y detalle de ventas pendientes, formulario de abono (vendedor). Y el número de lecturas por pantalla |
| Cómo | Compilación de producción **contra Supabase local** (`build/i204-i115/lanzar-prod.ts build` y `start`; **no** servir el `.next` que deja `npm run verify`, que lleva la dirección de producción). Cinco cargas por pantalla, mediana, con Navigation Timing |
| Datos | Base sembrada (`seed:local` + `seed-buyer-demo`) con un comprador de contraseña conocida y volumen representativo (20 y 100 boletas) |
| Cuándo | Al abrir P01 (antes de tocar nada) y al cerrar P04, con los mismos datos |
| Estado | **Medido en P01, en modo desarrollo** (antes y después, mismas pantallas y datos; `docs/TEST_RESULTS.md`). La medición con compilación de producción contra Supabase local sigue **pendiente** para P04 |

## 6. Diferencias aceptadas respecto de los HTML

Las de la tabla de arriba se previeron en P00; las marcadas **P01** se confirmaron al implementar el comprador.

| Prototipo | Aplicación | Razón |
|---|---|---|
| «tu vendedora» | El nombre del vendedor | No se infiere el género de nadie |
| «Copiar» / «Copiado» | «Copiar celular», «Copiar número de cuenta», «Copiar llave»; «Celular copiado.» | BR-Y32, D-267: decir **qué** se copia |
| «Faltante» | «Falta» en tarjeta, «Saldo pendiente» donde cabe | Anexo A |
| «Entendido», «Volver a Rifas» | Botones que dicen la acción | Guía §6 |
| Etiqueta de rol «Cliente» | Sin etiqueta, o «Tu cuenta» | «Cliente» es la ficha de la cartera |
| Precio y números de ejemplo | Los de cada rifa | D-098, D-261 |
| «Registra un monto mayor a cero para confirmar» | No existe: con $0 se confirma «Sin abono» | BR-Y22 y el encargo |
| Navegación del vendedor de tres opciones | `AppShell` | V2-P-06 |
| **P01** · Tercera sección del comprador: «Ayuda» | «Mi cuenta» | Existe y necesita entrada; la ayuda es de P03 (V2-D-12). Dentro de cada compra queda «¿Cómo funciona mi compra?» |
| **P01** · Insignia de la tarjeta de compra: «Acción pendiente», «En proceso» | «Falta tu pago», «En revisión», «Revisa tu pago» | Dicen qué toca hacer (guía §4) |
| **P01** · «Contactar a mi vendedora» | «Escribirle a {nombre}» | Nombra a quién y qué hace el botón |
| **P01** · Requiere atención: «No se encontró el pago. Revisa el comprobante con tu vendedor.» | «{nombre} todavía no ha confirmado tu pago. Escríbele para revisarlo.» | La etapa sale del plazo vencido (D01), no de una marca del vendedor: nadie ha dicho que no se encontró (V2-P-04) |
| **P01** · Vencida: una fila «Compra vencida · Ver motivo y opciones» | Sección plegada «Compras cerradas hace poco (n)», con cada compra y su etapa | Puede haber varias, vencidas y canceladas, durante 7 días (V2-D-17) |
| **P01** · Vencida: «Buscar otras boletas» | «Volver a intentarlo» y, además, «Buscar otras boletas» | D02: reintentar revalidando la disponibilidad |
| **P01** · Cuentas: nombre, titular y «demostración» en una línea, con «Copiar» al lado | La tarjeta de D-267: forma, dato en monoespaciado, titular y su botón debajo | Se reutiliza `PaymentAccountCard`, ya probada a 320 px con datos largos |
| **P01** · «Ver boletas seleccionadas» | «Ver boletas de la compra» | Ya no son una selección: están reservadas |
| **P01** · Sin reserva: el prototipo no enseña ningún plazo | «Tus boletas están reservadas hasta las 3:40 p. m.», y con el pago avisado, hasta cuándo siguen protegidas | La reserva existe (BR-Y11) y D01 añade el plazo de revisión |
| **P01** · Una sola compra a la vez | Varias compras en proceso, cada una con su tarjeta | Restricción de demostración (§2) |
| **P01** · Campana de avisos del comprador (`♧`) | No existe todavía | P03 (V2-P-09) |
| **P01** · Detalle de boleta dentro de «Mis boletas» | Pantalla propia, con «Estado del pago» y «Realizar un abono» | Ya existía (D-263) y conserva su dirección |
| **P01** · A 1360 y 1600 el contenido ocupa todo el ancho | Se centra con un ancho máximo de 1152 px | El portal ya centraba su contenido (D-263, 1024 px); P01 lo sube a 1152 px para las tres columnas de boletas. A 1600, líneas de 1500 px se leen peor. Las proporciones de las dos columnas se conservan |
| **P01** · Columna lateral de 286 px a 768 y ~38 % desde 1024 | 19 rem (304 px) a 768 y 24 a 26 rem desde 1024 | Anchos fijos para que el resumen y sus botones no cambien de tamaño con el contenido de la izquierda |
| **P01** · Detalle de boleta: «Información del sorteo», «Historial de pagos» e «Información de la compra» en la columna principal | Rifa, vendedor y referencia en una tarjeta; los abonos dentro de «Estado del pago»; y «Coincidencias con resultados» | Son las piezas de D-263, con sus datos reales; no hay «información del sorteo» que enseñar al comprador |

### P02 — el vendedor (2026-11-29, D-275)

Comparado con los dos prototipos, vista «Vendedor», escenarios 04, 05, 06, 08, 10 y 12, navegando la aplicación local en los siete anchos.

| Elemento | Prototipo | Aplicación | Por qué |
|---|---|---|---|
| Lista | «Ventas pendientes · Gestiona las compras de tus clientes», secciones Por confirmar y Pendientes de pago, tarjeta con iniciales, nombre, boletas, etiqueta e importe; vacío «Todo al día» | Igual en estructura. Añade «Abonos por registrar» y, plegadas, las cerradas hace poco | D02 y BR-Y55 |
| Etiquetas de la tarjeta | Esperando al cliente · Pago reportado · Revisar pago | Pendiente de pago · Por confirmar · Requiere atención, y debajo la frase de lo que toca | D04 |
| «N boletas · Ahora» | Tiempo relativo | La fecha y la hora | Un «ahora» fijo miente al rato |
| Barra del vendedor | Ventas pendientes · Mis ventas · Ayuda | Panel · Boletas · Ventas · Clientes | V2-P-06, V2-P-07; `AppShell` |
| Editor | Cliente → valor → Marcar todas → Monto total + Distribuir → boletas → totales → Confirmar venta → ayuda | El mismo orden. El valor y el contacto van en la columna lateral desde 1024 px, y al final en el teléfono | El editor ocupa la columna principal |
| «···» de la cabecera | Menú con «No encuentro el pago» y «Cancelar compra sin pago» | Botón «Opciones de la compra» con «No encuentro el pago» y «Devolver todas al catálogo», y un menú por boleta | Texto visible; «cancelar» es del comprador |
| Confirmar con $0 | Lo impide | Lo permite, y el resumen lo dice | BR-Y22 |
| Resumen antes de guardar | No existe | Diálogo «Revisa antes de confirmar» | Regla del proyecto: las acciones sensibles se confirman |
| Precio de venta por boleta, forma de pago, fecha y nota | No existen | Plegados | BR-P y el registro de abonos de siempre |

**Evidencia:** 28 capturas en `build/purchase-sales-v2/p02/capturas/` —lista, editor, editor con abonos y resumen, en 320, 375, 390, 768, 1024, 1360 y 1600 px—, sin desbordes ni errores de consola. Revisadas a ojo: editor con abonos a 390 y 1360 px.

**Corregido al comparar:** las tarjetas de la lista desbordaban a 320 px; el nombre «Ventas pendientes» se recortaba junto al contador en el menú lateral (el contador pasó sobre el icono); y una frase terminaba en dos puntos seguidos tras la hora.

**No hecho en P02:** comparación píxel a píxel; ningún dispositivo físico.

## 7. Registro de evidencias

| Fecha | Fase | Pantalla y escenario | Rol | Ancho | Tema | Resultado | Archivo |
|---|---|---|---|---|---|---|---|
| 2026-11-29 | P00 | Prototipo móvil: 01 completo (catálogo, pago, hoja de WhatsApp), 07 (Mis boletas y detalle), 14 (agrupación), 05 (reparto del vendedor) | Los dos | 390 | Catalog / Light | Recorrido; es la referencia, no la aplicación | Sin archivo: capturas de la sesión |
| 2026-11-29 | P00 | Prototipo móvil: 02, 03, 08, 09, 10, 11, 12 y 13, y el abono posterior de 07, ejercitados en vivo (textos, validaciones y avisos leídos del DOM) | Los dos | 390 | — | Comportamiento confirmado contra su código | — |
| 2026-11-29 | P00 | Prototipo tablet/PC: 02 (pago en dos columnas), 05 (editor con resumen lateral), 14 («Mis boletas» en rejilla) | Los dos | 1360 | Catalog / Light | Recorrido | — |
| 2026-11-29 | P01 | **Aplicación**, doce pantallas: «Mis boletas» (resumen, compras en proceso, cerradas y boletas pagada, abonada y sin pagar), «Comprar», la compra en cinco etapas —pendiente de pago, por confirmar, requiere atención, vencida y cancelada—, «Realiza tu pago» —pendiente, ya avisado y **sin cuentas**; con cinco cuentas, una de 64 caracteres—, el detalle de una boleta abonada y «Realizar un abono». Sesión real de un comprador de prueba, pila de QA | Comprador | 320, 375, 390, 768, 1024, 1360, 1600 | Catalog | ✅ Sin desborde horizontal en ninguna de las 84 (lo afirma la prueba) | `build/purchase-sales-v2/p01/capturas/{pantalla}-{ancho}.png` (`compra-v2.spec.ts`) |
| 2026-11-29 | P01 | **Comparación con el prototipo móvil**, bloque a bloque, leyendo el DOM de los dos: escenarios 02 («Realiza tu pago» y la compra pendiente), 03 (por confirmar), 07 y 14 («Mis boletas» y sus grupos), 10 (requiere atención) y 11 (vencida) | Comprador | 390 | Catalog | ✅ Mismo orden de bloques en las cuatro pantallas; las diferencias, en §6 | Sin archivo: lectura del DOM |
| 2026-11-29 | P01 | **Comparación con el prototipo de tablet y PC**, midiendo sus rejillas en sus cuatro anchos: navegación arriba; pago, compra y detalle de boleta en dos columnas (principal y lateral) desde 768; «Mis boletas» con dos cifras, y boletas en 2 columnas a 768 y 3 desde 1024 | Comprador | 768, 1024, 1360, 1600 | Catalog | ⚠️→✅ **Tres diferencias encontradas y corregidas**: pago, abono y compra pasaban a dos columnas solo desde 1024; y el detalle de boleta ponía «Estado del pago» a todo lo ancho en vez de en la columna lateral. Queda una, aceptada: §6, ancho máximo | Sin archivo: medidas del DOM; después, las capturas de arriba |
| 2026-11-29 | P01 | Revisión a ojo de capturas: `mis-boletas` 390, 768 y 1360; `realiza-tu-pago` 768 y 1360; `realiza-tu-pago-pendiente` 768; `compra-por-confirmar` 390 y 1360; `compra-requiere-atencion` 1024; `detalle-boleta` 768 y 1360 | Comprador | 390, 768, 1024, 1360 | Catalog | ✅ Tras corregir, además, un hueco entre el resumen y sus acciones en «Realiza tu pago». En las capturas de página completa del teléfono la barra inferior sale a media página: es la captura, no la pantalla (la prueba del teléfono comprueba que no tapa el contenido) | Las mismas capturas |
| 2026-11-29 | P01 | Teléfono: barra inferior con tres secciones que no tapa el contenido, el orden de «Realiza tu pago», controles de 44 px, el diálogo de cancelar y 320 px sin datos recortados | Comprador | 320 y el teléfono del proyecto `movil` | Catalog | ✅ `compra-v2-movil.spec.ts`, 4 de 4 | — |
| 2026-11-29 | P01 | Ficha de la rifa: «Horas para revisar un pago» | Dueño y administrador | Escritorio | Light | ✅ `plazo-revision-pago.spec.ts`, 2 de 2. Sin captura | — |

**No hecho en P00:** recorrer la **aplicación** actual en el navegador (no hacía falta para la auditoría y habría
escrito sesiones en la base de revisión), los anchos 320, 375, 768, 1024 y 1600 de los prototipos uno por uno, y
cualquier dispositivo físico.

**No hecho en P01:** revisar a ojo **cada una** de las 84 capturas —se revisaron las once de la tabla; de las demás
responde la prueba, que solo mide el desborde—; una comparación de píxeles con los prototipos, que no tendría sentido
con datos y textos distintos; el estado de **error al leer las cuentas** y las pantallas de carga, probadas por su
contenido y sin captura; el tema del vendedor, que no cambió; y cualquier dispositivo físico: WhatsApp real, teclado
en pantalla, lector de pantalla e iPhone.

## 8. P02.1 — Seller Experience Refinement (2026-11-29, D-277)

**Referencia:** `designs/Rifas_Seller_Experience_V2_1/` (`index.html`, `index-mobile.html`, `index-tablet-pc.html`: el
mismo prototipo con otro ancho inicial). Prevalece sobre los HTML de §1 para estas pantallas.

### 8.1 Cómo se comparó

| Paso | Hecho |
|---|---|
| Referencia | Capturas del prototipo con Chromium (Playwright), eligiendo escenario, ancho y tema en sus propios selectores, y lectura de su CSS y su JS (medidas por *container queries*: 1600, 1359, 950, 767 y 360 px) |
| Aplicación | `npm run dev:local` contra la pila de QA; datos sintéticos equivalentes (una boleta, tres boletas con pago avisado, cliente nuevo, abonos de $90.000 y $60.000 y una rebajada a $110.000); sesión real de vendedor; navegando a cada pantalla y reproduciendo el estado (marcar todas, repartir $340.000, valores combinados, revisión, confirmar, compartir, abonar) |
| Comparación | Mismo ancho, capturas lado a lado revisadas a ojo y medidas del CSS calculado; los recorridos se repiten por las pruebas de navegador (`ventas-pendientes*.spec.ts`, `payments.spec.ts`, `abono-*-movil.spec.ts`, `compartir-afiche*.spec.ts`) |
| No se exige | Píxeles de los datos ficticios, la fuente de repuesto del laboratorio, la imagen promocional ilustrativa ni el «chrome» del laboratorio (encargo §16) |

### 8.2 Medidas comprobadas

| Elemento | Prototipo | Aplicación |
|---|---|---|
| Título de la tarea | 28 px (25 en el teléfono, 22 a ≤360) | 28 / 25 / 22 px (`TaskHeader`) |
| Título de sección | 19 px (18 en el teléfono) | 19 / 18 px |
| Números de la boleta | 22 px (21 en el teléfono, 19 a ≤360) | 22 / 21 / 19 px |
| Precio de venta | 16 px fuerte (14 a ≤360), rótulo de 11 px; precio de la rifa tachado de 11 px | Igual |
| Campo de dinero | 46 px, «$» aparte, cifra de 18 px, borde `#949494` / `#666666` | Igual (`AmountField`, `border-border-input`) |
| Radio de la boleta y del resumen | 14 px | `rounded-xl` = 14 px |
| Separación entre boletas | 12 px | 12 px |
| Relleno de la boleta | 14×16 (12×14 en el teléfono) | Igual |
| Resumen lateral | 310 px y 28 px de separación desde 951; 260 y 16 de 768 a 950; 20 px de relleno (16 bajo 951) | Igual (`TaskLayout`, `TransactionSummary`) |
| Métrica principal | 29 px (25 en el teléfono), verde de la marca | Igual (`text-brand-default`) |
| Barra de progreso | 5 px | 5 px |
| Controles principales | 44 px | 44 px |
| Revisión | 500 px de ancho, 22 px de título, lista con desplazamiento propio de hasta 270 px | Igual |
| Éxito | Icono de 64 px, título de 30 px (26 en el teléfono), dos cifras sobre fondo suave | Igual |
| Compartir | Imagen de hasta 330 px (270 en el teléfono), dos columnas desde 768 | Igual |

### 8.3 Diferencias aceptadas

| Prototipo | Aplicación | Por qué |
|---|---|---|
| El «shell» del laboratorio (barra de 72 px, cabecera «rifas. Demo», márgenes de 28×32 y 12 px a 320) | `AppShell` real (barra de 56 px recogida, 208–232 abierta; márgenes de 24 y 16 px) | Encargo §4 y §15: no se sustituye el shell |
| Volver con texto «← Ventas pendientes» | La flecha de BR-X09 junto al título, de 44 px, con su nombre («Volver a Ventas pendientes») en el globo | **Decidido por el dueño (`V2-P-16`, 2026-11-30, D-278)**: manda la consistencia de Rifas |
| No hay aviso de la etapa | Bajo el cliente: «Compruébalo en tu cuenta antes de confirmar: el aviso no es un pago. Avisó el …», «Todavía no ha avisado de un pago…», «El plazo para revisar…» | BR-Y70 y P02: lo único que el vendedor no puede deducir |
| Forma de pago y «Fecha y nota» también con $0 | En la venta, solo con dinero recibido; en el abono, siempre | V2-D-38 (V2-D-04): sin dinero no hay pago que describir |
| «···» de 36 px en el teléfono | 44 px | CLAUDE.md §27, D-085 |
| Barra de progreso del color de texto de información | `PaymentProgressBar` con el rol `data-partial` | Es la barra de «Abonada» de todo el sistema |
| Opciones de la boleta: `select` nativo «Asignar al cliente / Dejar pendiente / Devolver al catálogo (requiere revisión)» | `Select` del sistema: «Asignar en esta venta / Dejar pendiente / Devolver al catálogo» | Glosario (D-275) y componentes existentes |
| «Cambiar precio de venta» con un límite de demostración | Mismo diálogo con los límites reales (`min_sale_price` y el precio de la rifa) y «La rebaja sale de tu ganancia.» | Encargo §7.2; D-099 |
| «Monto a distribuir» (texto del encargo) / «Dinero recibido» (prototipo) | «Monto a repartir» | Un verbo para la acción (D-277) |
| Revisión sin la frase de atomicidad | «Se guarda todo junto: si algo falla, no se guarda nada.» bajo los totales | BR-Y73 |
| Éxito: «Más información» con texto de demostración | Accesos «Ver el cliente» y «Ver sus boletas», y «Más información» con referencia, forma de pago y fecha | V2-P-07; encargo §10 |
| Compartir: selector «Capacidad simulada del dispositivo» y SVG de ejemplo | La capacidad real del navegador y la imagen real de la rifa; debajo, qué boletas muestra | Encargo §11 |
| Abono: sin «Cambiar de cliente» | Enlace «Cambiar de cliente» en el contexto del cliente; las boletas agregadas se pueden quitar | Función existente (D-135); el prototipo no deja deshacer «Agregar» |
| Abono desde «Mis pagos»: lista con botón «Seleccionar» | `ClientPicker` de siempre (buscador y opciones tocables) | REUSE; búsqueda remota sobre toda la cartera |
| Fuente de repuesto del laboratorio | Geist | — |

**Corregido al comparar:** el botón «Ayuda» heredaba 16 px (14 en el prototipo); el texto «Compartir boletas con el
cliente» se salía del resumen de 310 px en la compra cerrada; la frase de «sin imagen» se repetía; «···» del teléfono
volvió a 44 px; el error de un monto movía «Pago total» y ahora va debajo de la fila entera.

### 8.4 Evidencia

| Fecha | Pantallas y estados | Anchos | Temas | Resultado | Archivos |
|---|---|---|---|---|---|
| 2026-11-29 | Prototipo: 01, 02, 07, 08, 10, 12 | 1360, 390 (02 también 768 y 320) | Light | Referencia | `build/purchase-sales-v2/p02.1/referencia/ref-*.png` |
| 2026-11-29 | Aplicación: Confirmar venta (02), Registrar abono desde cliente (13) y desde «Mis pagos» (14) | 320, 375, 390, 768, 1024, 1360, 1600 | Light y Dark | ✅ Sin desborde horizontal ni errores de consola en las 42 | `build/purchase-sales-v2/p02.1/capturas/app-{02,13,14}-{ancho}-{tema}.png` |
| 2026-11-29 | Aplicación: una boleta (01), pago completo (03), repartir $340.000 (04), abonos combinados (05), sin abono (06), revisión (07), abono desde una boleta (12) | 1360 y 390 | Light | ✅ Sin desborde ni errores de consola; revisadas a ojo contra el prototipo | `app-{01,03,04,05,06,07,12}-{ancho}-light.png` |
| 2026-11-29 | Aplicación, recorridos que guardan: revisión de una boleta (01), venta confirmada con cliente existente (08) y nuevo (09), sin abono (06), compartir con imagen real (10: `app-10-compartir-imagen-*`) y **sin plantilla (11: `app-10-compartir-*`, tomada antes de activar la boleta promocional)**, compra cerrada, errores, pendiente, revisión y venta parcial (15), abono editado, agregado, revisado y registrado (12) | 1360 (compartir y compra cerrada, también 390) | Light | ✅ Sin errores de consola; revisadas a ojo contra el prototipo | `app-*.png` en la misma carpeta |
| 2026-11-29 | **Regeneración final** de las 74 capturas de la aplicación con el código que se entrega, sobre `qa:reset` y los datos sintéticos: la de «sin plantilla» era anterior a quitar la frase repetida y la de la revisión, anterior a la línea de recuentos | Los de arriba | Los de arriba | ✅ 0 desbordes y 0 errores de consola | `build/purchase-sales-v2/p02.1/capturas-regeneracion.log` |
| 2026-11-29 | Pruebas de navegador: siete anchos de «Ventas pendientes», el editor, el editor con un reparto y la revisión | 320–1600 | Light | ✅ Sin desbordes | `build/purchase-sales-v2/p02.1/capturas-e2e/` |

| 2026-11-30 | **La flecha de BR-X09 (`V2-P-16`, D-278):** «Confirmar venta» (02); «Registrar abono» desde el cliente (13) y desde «Mis pagos» (14); venta confirmada, compartir y abono registrado | 02 a 320, 390 y 1360; 13 y 14 a 390 y 1360; los recorridos a 1360 | 02 en Light y Dark; el resto, Light | ✅ La flecha junto al título, centrada en su primera línea; 0 desbordes y 0 errores de consola | `app-*.png`; `capturas-v2p16.log` |

**No hecho en P02.1:** comparación automática de píxeles (no tendría sentido con datos y fuente distintos; R-24);
dispositivo físico; lector de pantalla real.

## 9. P02.1 Final Refinement V2.2 — Checkout & Seller Experience (2026-11-30, D-279)

Contrato visual: `designs/Rifas_Experience_V2_2/` (fuera de Git). V2.1 sigue mandando en revisión, éxito y compartir.

### 9.1 Cómo se comparó

| Paso | Cómo |
|---|---|
| Datos | `build/purchase-sales-v2/p02.1/v2.2/tools/datos.mts`, **solo en la pila de QA**: catálogo de vendedor2 con 16 boletas libres, cinco cuentas, una compra en cada etapa (pendiente, por confirmar, plazo vencido, pago no encontrado, confirmada, vencida, cancelada) y un cliente con abonos (70.000 de 120.000) |
| Capturas | `tools/capture.mts`: el prototipo (`#scenario`, `#variant`, `#theme`, acciones con `data-action`/`data-buyer`) y la app real (sesión de comprador o de vendedor, `localStorage` para la selección sin sesión) con el **mismo ancho**, reproduciendo las mismas acciones: elegir, iniciar sesión (correcto y con error), registrar con el correo real de Mailpit y abrir el enlace de activación, continuar al pago, escribir importes, repartir 340.000 y editar a 100.000/0/110.000, abrir el menú, abonar 20.000 |
| Revisión | Inspección de cada par a 1.360 y 390 px y de los anchos intermedios; desborde horizontal y errores de consola medidos en **cada** captura |
| Anchos | 320, 375, 390, 768, 1.024, 1.360 y 1.600 |

**Resultado del barrido:** 144 capturas de la app (17 escenarios × 7 anchos, más estados extra a 1.360 y 390):
**0 desbordes horizontales y 0 errores de consola**. Tema **oscuro** del vendedor: 24 capturas más (s06, s07, s09, s10, s11 y tres estados de s12, a 1.360, 768 y 390), también sin desbordes ni errores. Registro: `build/purchase-sales-v2/p02.1/v2.2/capturas.log`.

### 9.2 Medidas comprobadas

| Elemento | Prototipo | App |
|---|---|---|
| Checkout: contenido / resumen | 1.056 px; 340 px (>1.100), 300 (901–1.100), debajo (≤900); 24 px entre columnas | Igual (`CheckoutColumns`) |
| Pasos | Círculo de 28 px, 13 px de texto (11 en el teléfono), línea de 32 px; en el teléfono, columnas repartidas | Igual (`CheckoutSteps`) |
| Título del checkout | 28 px / 25 en el teléfono | Igual |
| Tarjetas del checkout | Radio 14 px, tramos de 20 px (14 en el teléfono) | Igual |
| Números de la selección | 24 px (20 en el teléfono), rótulo de 10 px en mayúsculas | Igual |
| Total del resumen | 29 px | Igual |
| Campos de la cuenta | 44 px | Igual (`CHECKOUT_FORM_CLASSES`) |
| Resumen del vendedor | `clamp(320px, 30 %, 400px)` > 1.100 de app; 300 de 901 a 1.100; apilado ≤ 900 | Contenedor: ≈330 px a 1.360, ≈390 a 1.600, 300 a 1.024, apilado a 768 |
| Superficie financiera | Gris, radio 10, 14–16 px, máx. 600 px; importes 19 px (17 en el teléfono) | Igual |
| Campo de dinero | 46 px, cifra de 18 px, máx. 330 px | Igual |
| Encabezado de la compra | Dos zonas (≥ 901 de app), panel gris de radio 10, 12×16 | Igual, por contenedor (784 px de contenido) |
| Menú de la boleta | Panel anclado de 360 px (≥ 768), hoja inferior en el teléfono, opciones de 58 px | Popover de 360 px anclado debajo; `Sheet` inferior; opciones de 58 px |

### 9.3 Diferencias corregidas durante la comparación

| Diferencia | Corrección |
|---|---|
| «Elegir más boletas» a 16 px | 14 px, como el prototipo |
| Icono de la rifa visible en el teléfono | Se oculta por debajo de 951 px |
| Total del resumen a 25 px en el teléfono | 29 px en todos los anchos |
| Campos y botón de ingreso de 36 px desde 640 px | 44 px dentro del checkout |
| Botón «Continuar al pago» de la cuenta lista más estrecho | Ancho completo |
| «Comprando como» con el nombre completo | Con el primer nombre, como pide el encargo |
| Sin la nota de la reserva en «Tu cuenta» | Añadida |
| Avisos de «Realiza tu pago» sin icono; acciones secundarias como botones | Icono de información; enlaces en una fila |
| Menú de la boleta abriéndose hacia arriba sin espacio | Siempre anclado debajo, con desplazamiento interno |
| Textos de la tarea del vendedor de P02.1 («registra el pago recibido», «Registra el dinero que recibiste por cada boleta.») | Los de V2.2 |

### 9.4 Diferencias aceptadas (con motivo)

| Diferencia | Motivo |
|---|---|
| Encabezados reales (`CatalogHeader`, `BuyerHeader`, `AppShell`) en vez de los del laboratorio | El encargo: conservar el shell real |
| La selección dice «Tu selección está guardada en este navegador.» y la cuenta registra quitar/deshacer | Comportamiento aprobado en D-266 |
| «Olvidé mi contraseña» junto a la etiqueta de la contraseña | Se reutiliza el formulario de siempre (V2-D-55) |
| El registro pide también «Confirma la contraseña», «Autorizo el tratamiento…» y la nota de textos provisionales | Campos obligatorios reales (BR-Y02..BR-Y04); el encargo prohíbe quitarlos |
| Subtítulo de pago con el nombre del vendedor | D-272 (V2-D-54) |
| Cuentas con la fuente fija y los nombres de su dato («Celular», «Llave») | `PaymentAccountCard` de D-267: distingue ceros de «O» |
| La reserva en el resumen dice la hora y los minutos («Tus boletas están reservadas hasta las 11:33 a. m. · Quedan 7 minutos») | `ReservationCountdown` de siempre, con la hora guardada |
| La barra de progreso con el color de `PaymentProgressBar` y un riel visible (`bg-card`) | Componente del Design System que el encargo pide conservar; en el prototipo el riel no se ve sobre la superficie gris |
| El aviso de la etapa («Compruébalo en tu cuenta…») sigue bajo el encabezado | D-275: un aviso de pago no es un pago |
| Las opciones de la boleta miden 44 px también en el teléfono (el prototipo usa 36) | V2-D-39: dianas de 44 px |
| «Devolver al catálogo» con un pago avisado no se bloquea: se avisa | V2-D-52 |
| Sin «Simular cuenta activada» | El encargo |

### 9.5 Evidencia

`build/purchase-sales-v2/p02.1/v2.2/` (sin versionar): `comprador/<escenario>/<ancho>-catalog-{ref,app}.png` y
`vendedor/<escenario>/<ancho>-<tema>-{ref,app}.png`, con `tools/` (datos y capturas) y `capturas.log`. Las capturas de
página completa de un editor con un campo enfocado muestran la barra superior pegada a mitad de página: es un artefacto
de la captura (el desplazamiento al enfocar), no de la pantalla.

## 10. P03 — Realtime Sync, Notification Engine y Help Engine (2026-11-30, D-280..D-282)

P03 **no rediseña nada**: no hay prototipo nuevo que comparar. Se validó lo nuevo contra el sistema de diseño —tokens,
`Notice`, `Popover`, `Sheet`, `PaymentStatusBadge`— y que las pantallas aprobadas sigan iguales.

### 10.1 Cómo se validó

`build/purchase-sales-v2/p03/tools/visual.spec.ts` (se ejecuta con `npx playwright test -c
build/purchase-sales-v2/p03/tools/playwright.visual.config.ts`, contra la pila de QA): crea sus compras con sesiones
reales y captura cada pieza en **320, 375, 390, 768, 1024, 1360 y 1600 px**; el comprador en **Catalog** y el
vendedor en **Light** y **Dark**. En cada captura comprueba que no hay desborde horizontal ni errores de consola, y
espera a que termine la transición del panel.

| Pieza | Comprador (Catalog) | Vendedor (Light y Dark) |
|---|---|---|
| «Compra confirmada» con el pago de cada boleta y el saldo | ✔ | — |
| Bandeja de avisos abierta, con un aviso sin leer | ✔ | — (la campana interna no cambió de aspecto) |
| Ayuda bajo demanda: panel anclado (≥ 768) u hoja inferior | ✔ «Cómo realizar el pago» | ✔ «Ver más ayuda de esta pantalla» |
| Ayuda en el sitio | — | ✔ |
| Tip | — | ✔ |
| Aviso de borrador | — | ✔ |
| Centro de ayuda | ✔ | ✔ |

**98 capturas, 0 desbordes, 0 errores de consola**, en `build/purchase-sales-v2/p03/capturas/` (sin versionar), con
`informe.json`. Las 6 de las pruebas de navegador están en `build/purchase-sales-v2/p03/capturas-e2e/`.

### 10.2 Lo que se corrigió al mirar las capturas

| Defecto | Corrección |
|---|---|
| En el portal del comprador, la bandeja y la hoja de ayuda salían con la superficie **clara**: Radix las pinta en `body`, fuera de `.catalog-theme` | El panel lleva él también `.catalog-theme`, con `.catalog-panel` para su fondo (`useCatalogSurfaceClass`) |
| El panel «más ayuda» del vendedor se alineaba al final de su enlace y tapaba el menú lateral | Un disparador de texto alinea el panel a su inicio |
| Ese panel repetía, abierta, la ayuda que ya estaba a la vista | Se excluye (`exclude`) |
| La campana medía 36 px en el teléfono | 44 px bajo `md` |

### 10.3 Actualizaciones automáticas: sin parpadeos ni saltos

| Comprobación | Cómo | Resultado |
|---|---|---|
| La página no se recarga | Una marca en `window` antes del cambio sigue ahí después, en todos los escenarios | ✔ |
| No se pierde lo escrito | RT23: el valor del campo sigue tras llegar el cambio; el aviso aparece | ✔ |
| Sin ráfagas | Una venta de tres boletas con dinero provoca como mucho 2 solicitudes de la pantalla en el comprador | ✔ |
| Sin diálogo que interrumpa | Tras el cambio no hay ningún `dialog`; el aviso es una nota discreta | ✔ |
| Sin redirección | La dirección no cambia al llegar un aviso | ✔ |

**No se midió** el desplazamiento de la página píxel a píxel ni el foco con un lector de pantalla real: lo primero se
observó en las capturas antes y después (`rt03-1`, `rt03-2`), lo segundo queda para un dispositivo físico.

### 10.4 Diferencias aceptadas

| Diferencia | Motivo |
|---|---|
| «Compra confirmada» dice el estado de pago de cada boleta, «Falta $…» y «Saldo pendiente» | Lo pide el encargo de P03 (§6); extensión con piezas existentes (V2-D-57) |
| «Ayuda» junto al título del checkout | Una entrada por pantalla (BR-Y105); el prototipo V2.2 no tenía ayuda |
| La campana en el encabezado del comprador | El encargo pide su bandeja; ocupa el sitio entre el nombre y «Cerrar sesión» |
| Los diálogos del comprador anteriores a P03 siguen con la superficie clara | No se tocaron visuales aprobadas (I-233) |
