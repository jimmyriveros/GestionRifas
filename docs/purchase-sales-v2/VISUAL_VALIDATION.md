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
| Estado | **Pendiente**: en P00 solo se contaron las lecturas ([`CURRENT_STATE_AUDIT.md`](CURRENT_STATE_AUDIT.md) §7) |

## 6. Diferencias aceptadas respecto de los HTML

Se llena al implementar. Las previstas, a falta de V2-P-05:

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

## 7. Registro de evidencias

| Fecha | Fase | Pantalla y escenario | Rol | Ancho | Tema | Resultado | Archivo |
|---|---|---|---|---|---|---|---|
| 2026-11-29 | P00 | Prototipo móvil: 01 completo (catálogo, pago, hoja de WhatsApp), 07 (Mis boletas y detalle), 14 (agrupación), 05 (reparto del vendedor) | Los dos | 390 | Catalog / Light | Recorrido; es la referencia, no la aplicación | Sin archivo: capturas de la sesión |
| 2026-11-29 | P00 | Prototipo móvil: 02, 03, 08, 09, 10, 11, 12 y 13, y el abono posterior de 07, ejercitados en vivo (textos, validaciones y avisos leídos del DOM) | Los dos | 390 | — | Comportamiento confirmado contra su código | — |
| 2026-11-29 | P00 | Prototipo tablet/PC: 02 (pago en dos columnas), 05 (editor con resumen lateral), 14 («Mis boletas» en rejilla) | Los dos | 1360 | Catalog / Light | Recorrido | — |

**No hecho en P00:** recorrer la **aplicación** actual en el navegador (no hacía falta para la auditoría y habría
escrito sesiones en la base de revisión), los anchos 320, 375, 768, 1024 y 1600 de los prototipos uno por uno, y
cualquier dispositivo físico.
