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
