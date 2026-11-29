# V2 — Auditoría del estado actual (P00)

Fotografía del 2026-11-29. Sale del **código y de las migraciones**, no de la documentación; donde algo no se pudo
comprobar se dice. Las citas `0085:NNN` son líneas de `supabase/migrations/0085_buyer_portal.sql`.

## 1. Repositorio y entorno

| Dato | Valor verificado |
|---|---|
| Rama y commit | `feature/portal-comprador`, `4c04e80` (D-269). Coincide con la última referencia documental |
| Última migración | `0090_client_portal_access.sql`; la base local tiene las **90** aplicadas. Siguiente libre: `0091` |
| Cambios sin commit (del dueño, no tocados) | `next.config.ts` (`allowedDevOrigins` por `RIFAS_DEV_LAN_HOSTS`), `DesignFix.txt`, `PublicarProduccion.txt`, `prueba-abono.csv`, `designs/` |
| `designs/` | **Sin seguimiento en Git.** Contiene los dos prototipos de referencia de V2 (riesgo R-18) |
| Supabase local | Contenedores arriba y sanos (`supabase_vector` reiniciándose, ajeno a las pruebas). Servidor de desarrollo, apagado |
| Datos de la base local | **Datos de revisión del dueño**: 2 organizaciones, 4 rifas (dos «Revisión Comprador … (ficticia)»), 125 boletas, 8 clientes, 7 pagos, 6 cuentas de comprador, 7 solicitudes, 6 compras. **No se reinició** (V2-P-08) |
| Producción | Sin tocar ni leer. El portal del comprador sigue apagado allí (I-219) |
| Stack | Next.js 16.3.6 (App Router, `proxy.ts`), React 19.2, Supabase (`@supabase/ssr`), Tailwind 4, Zod 4, Vitest, Playwright |

Pruebas de referencia ejecutadas en P00: [`PHASE_STATUS.md`](PHASE_STATUS.md) §P00.

## 2. El recorrido de hoy, de punta a punta

| Paso | Qué pasa hoy | Dónde |
|---|---|---|
| Elegir | Catálogo público por vendedor (`/catalogo/[slug]`). Sin sesión, lo elegido vive en `localStorage`; con sesión, en `buyer_carts` (uno por comprador, vendedor y rifa). **Agregar no reserva** | `features/catalog`, `buyers/local-cart.ts`, `buyer_cart_add` |
| Identificarse | Registro con correo confirmado o ingreso; el carrito local pasa a la cuenta en tandas de 500 | `buyers/auth-actions.ts`, `LocalCartSync` |
| Enviar | «Enviar solicitud» → `buyer_submit_cart(cart, request_key)`: **todo o nada**, hasta 1.000 boletas, crea `buyer_requests` + líneas + un apartado público por línea (`ticket_holds.kind = 'public'`), avisa al vendedor. Idempotente por `request_key` | `CartSubmitPanel`, `0085:2174` |
| Reserva | 15 min por omisión (5–180 por rifa). **Vence sola, sin tarea programada**: «vigente» es `ended_at is null and expires_at > now()`. Vencida, la boleta reaparece en el catálogo y la línea sigue `pending` | `0085:740`, `0081:298` |
| Cómo pagar | En el detalle de la solicitud, las cuentas activas del vendedor con «Copiar …», **solo con la solicitud Nueva y el catálogo abierto** | `RequestPaymentPanel`, `buyer_request_payment_accounts` (`0088`) |
| WhatsApp | Enlace `wa.me` con saludo, referencia, rifa, cantidad y hasta 20 números. **No registra nada** | `RequestWhatsappButton`, `BUYER_COPY.requests.whatsappMessage` |
| Atender | El vendedor, en «Carritos», decide por boleta: **Asignar** (con valor recibido de 0 al precio, y rebaja), **Devolver al catálogo** o **Dejar pendiente**; elige el cliente; ve un resumen; guarda | `RequestLinesProcessor` |
| Guardar | Una llamada: `seller_process_buyer_request(...)`. Una transacción: cliente, venta (`assign_ticket_row`), **un** `create_payment` repartido, líneas, contadores, operación y auditoría. Idempotente por `operation_id` + huella | `0085:3188` |
| Compartir | Opcional: imagen promocional (si la rifa tiene versión en uso), mensaje y enlace al portal | D-269, `RequestShareCoordinator`, `PromoShareView` |
| Consultar | «Mis boletas»: una tarjeta por boleta, abonado, saldo y barra, leídos **en vivo** de `tickets` | `buyer_tickets`, `BuyerTicketCard` |
| Abonos posteriores | El vendedor los registra con el formulario de siempre (`create_payment`); el comprador los ve al volver a entrar. **El comprador no tiene dónde consultar cómo pagar un saldo** (I-220 punto 8) | `PaymentForm`, `buyer_ticket_payments` |

## 3. Inventario del comprador

### 3.1 Rutas

| Ruta | Datos (RPC) | Acciones |
|---|---|---|
| `/catalogo/[slug]` (`force-dynamic`) | `public_catalog_seller`, `public_catalog_tickets`; con sesión, `buyer_cart_marks` | `addToCart`, `removeFromCatalogCart` |
| `/catalogo/[slug]/carrito` | Catálogo + `localStorage`; con sesión fusiona y redirige | `mergeLocalCart` |
| `/comprador` | — | Redirige a `/comprador/boletas` |
| `/comprador/{ingresar,registro,activar,recuperar,nueva-contrasena,bienvenida}` | `buyer_session_state` | Las de `auth-actions.ts` |
| `/comprador/boletas` | `buyer_tickets`, `buyer_filter_options`, `buyer_link_proposals` | `respondLinkProposal` |
| `/comprador/boletas/[purchaseId]` | `buyer_ticket_detail`, `buyer_ticket_payments`, `buyer_ticket_matches` | Ninguna |
| `/comprador/carritos` y `/[cartId]` | `buyer_cart_list`, `buyer_cart_item_list` | `submitCart`, `removeCartItems`, `removeUnavailableFromCart` |
| `/comprador/solicitudes` y `/[requestId]` | `buyer_requests_list`, `buyer_request_detail`, `buyer_request_line_list` (dos veces), `buyer_request_payment_accounts` | Ninguna |
| `/comprador/cuenta` | `buyer_profile` | `updateBuyerProfile`, `setBuyerMarketingConsent` |

- **Menú** (`BuyerHeader.tsx`, `ITEMS`): Mis boletas · Mis solicitudes · Carritos · Mi cuenta.
- **Guardas:** `RIFAS_BUYER_PORTAL=on` + bandera `app_feature_flags.buyer_portal` (BR-Y30); `requireBuyer` en pantallas,
  `authorizeBuyerAction` en acciones; `proxy.ts` manda a `/comprador/ingresar?next=…` conservando la consulta.
- **Sin `loading.tsx` ni `error.tsx`** en `(comprador)`: un fallo cae en la página de error general, fuera del tema
  Catalog.

### 3.2 Enlaces que ya existen y hay que conservar

| Enlace | Origen |
|---|---|
| `/comprador/boletas?vendedor={id}&rifa={id}&vigencia=current` | **Mensajes ya compartidos por los vendedores** (BR-Y42) y sus pruebas |
| `/comprador/solicitudes/{id}?enviada=1[&carrito=&quedan=]` | Destino tras enviar el carrito |
| `/comprador/carritos?catalogo={slug}` | Barra del catálogo con sesión |
| `/comprador/ingresar?next=…`, `/comprador/registro?next=…` | Proxy y carrito anónimo |
| `/comprador/bienvenida`, `/comprador/nueva-contrasena` | Correos de Auth (`/auth/confirm`) |
| `/seller/carritos/{id}` | Aviso de la campana y push del vendedor (`notificationHref`, `pushMessageFor`) |
| Claves del navegador | `rifas:carrito:{slug}`, `rifas:comprador:volver`, `rifas:solicitud:{cartId}` (la clave de idempotencia del envío) |

### 3.3 Qué muestra «Mis boletas» hoy

Rejilla plana de 20 por página, **sin agrupar** y sin totales; filtros por vendedor, rifa, estado de pago y «Mostrar»
(actuales, historial, todas). Tarjeta vigente: números, insignia, rifa, vendedor, barra con porcentaje y «Abonado $X
de $Y · Saldo pendiente $Z» —también en una **pagada**—. Sin ninguna acción de pago.

## 4. Inventario del vendedor

| Aspecto | Hoy |
|---|---|
| Entrada | «Carritos», opción **secundaria** del menú (`seller/layout.tsx`, `NAV_ITEMS`); en el teléfono queda a dos toques. Las cuatro primarias: Panel, Boletas, Clientes, Pagos |
| Lista | Tarjetas, 25 por página; filtros `estado` (abiertas, nueva, en parte, vencida, atendida) y `rifa`. Sin refresco propio: una solicitud nueva se ve al navegar o recargar |
| Cliente | Fijo si la solicitud ya tiene uno. Si no: vinculados a esa cuenta (el más reciente, preseleccionado) · «Cliente nuevo con los datos de la solicitud» (por omisión sin vínculo) · «Es un cliente que ya tengo» (buscador). **La coincidencia es solo por vínculo de cuenta**, nunca por teléfono o correo |
| Dinero | **Valor recibido por boleta** (0 = sin abono), atajos «Sin abono» y «Pago completo», precio de venta editable (rebaja). **No hay monto global** |
| Estado de pago | Derivado, no se elige |
| Venta sin abono | **Permitida** (`buyer_payment_policy() = 'allow_unpaid'`, BR-Y22) |
| Método, fecha y nota | Solo si lo recibido es mayor que cero; uno por operación; por omisión transferencia y hoy |
| Lote | Solo sobre la **página visible** (50), aunque la operación admite 100 |
| Respuesta perdida | Conserva el `operationId`; reconfirmar devuelve lo guardado |
| Contador | `countOpenSellerRequests()` existe y solo alimenta un aviso en «Mis boletas»; `NavItem` no admite insignia |

## 5. Base de datos y motores

### 5.1 Tablas del recorrido (todas con RLS forzada, **sin políticas**: solo se entra por funciones)

| Tabla | Para qué | Unicidad que protege |
|---|---|---|
| `buyer_accounts`, `buyer_identifiers`, `buyer_consents`, `buyer_account_events` | Identidad del comprador, fuera de toda organización | Un identificador de ingreso por cuenta |
| `buyer_carts`, `buyer_cart_items` | Selección, sin reserva | Un carrito por comprador, vendedor y rifa |
| `buyer_requests` | La solicitud: referencia, copia del contacto, contadores, `expires_at`, `client_id`. **Sin columna de estado ni metadatos** | `(buyer_account_id, request_key)` |
| `buyer_request_lines` | Una boleta de la solicitud: `pending` · `assigned` · `returned`, `received_amount`, `sale_price` | Un apartado por línea |
| `buyer_request_operations` | Libro de operaciones del vendedor (idempotencia + huella) | PK = id que pone el cliente |
| `ticket_holds` (`kind = 'public'`) | La reserva | **Un apartado abierto por boleta** |
| `buyer_client_links` | Vínculo comprador ↔ cliente: `proposed` · `active` · `rejected` | Un vínculo vivo por cliente |
| `buyer_purchases` | Ventas atribuidas al comprador, por tramo; termina con `released` · `client_changed` · `cancelled` | Una compra abierta por boleta |
| `raffle_public_reservation_settings` | Minutos de reserva por rifa; prórroga escrita pero **apagada por un `CHECK`** | — |

### 5.2 Estados que existen

| Entidad | Estados | Quién los mueve |
|---|---|---|
| Solicitud | **Derivado, nunca guardado** (`buyer_request_state`, `0085:768`): `done` si atendidas ≥ líneas; si no, `expired` si venció; si no, `new` sin nada atendido; si no, `partial` | Nadie lo elige |
| Línea | `pending` → `assigned` \| `returned`; las lecturas derivan `reserved` / `expired` | Solo `seller_process_buyer_request` |
| Compra | Abierta o terminada | Disparador `tickets_track_buyer_purchases` |
| Boleta | `available` · `assigned` …; pago `unpaid` · `partial` · `paid` (columna generada) | Motor de siempre |

### 5.3 Lo que la base protege y lo que no

| Protege hoy | No protege (o no existe) |
|---|---|
| Un apartado abierto por boleta; una boleta reservada no se vende, edita, anula ni elimina por otra vía (`tickets_guard_public_reservation`) | **Límite de reservas por comprador**: una cuenta confirmada puede reservar todo un catálogo cada 15 minutos (R-01) |
| Envío todo o nada, sin sustituir números | Cierre activo o aviso al vencer una reserva |
| Idempotencia del envío (`request_key`) y de la atención (`operation_id` + huella) | **Declaración de pago del comprador** o registro de contacto: no hay tabla, columna ni evento |
| Atención atómica: cliente, venta, abono, línea y contadores juntos | **Cancelación por el comprador**: no hay función |
| Montos enteros, sin negativos, sin sobrepago, reparto exacto | Idempotencia de `create_payment` fuera de una solicitud (R-04) |
| Aislamiento comprador ↔ comprador y vendedor ↔ vendedor; el personal no tiene ninguna función de solicitudes, compras ni vínculos | Validación de la fecha de pago (admite futuras por la API) |
| Historia no borrable; estado de la solicitud nunca obsoleto | Verificación del celular (BR-Y02) |

### 5.4 Motor de pagos

| Pieza | Regla |
|---|---|
| `create_payment(client, total, allocations, date, method, notes)` | Total > 0; cada asignación > 0; suma exacta; `paid + amount ≤ sale_price`; bloqueo por boleta. **Sin clave de idempotencia** |
| `update_payment_allocation` | Corrige una asignación (acepta 0), con concurrencia optimista |
| `distributeAmount(total, tickets, preferTicketId?)` (`payments/allocation.ts`) | **Llenado secuencial**: cubre la primera boleta hasta su saldo y sigue. No reparte por igual |
| `validateAllocations`, `previewPaymentStatus`, `MoneyInput`, `PaymentAllocationCards` | Reutilizables |

### 5.5 Avisos y push

| Hecho | Detalle |
|---|---|
| Tablas | `notifications`, `push_subscriptions`, `push_outbox`. El texto no vive en la base (`notifications/text.ts`, `push/messages.ts`) |
| Único aviso del recorrido | `buyer_request.submitted` → **al vendedor**, deduplicado por `(destinatario, solicitud)`, con push si tiene suscripción |
| Cola | Fila en la misma transacción; cron cada minuto → `/api/push/dispatch`; hasta 5 intentos con espera creciente; un fallo no revierte nada |
| **El comprador no puede recibir avisos** | `notifications.recipient_profile_id` exige perfil **y** membresía (`0023`), y `push_subscriptions.profile_id`, perfil; un comprador no tiene ninguno (BR-Y01). Hoy solo recibe los correos de Auth |
| No existen | Pago declarado, compra confirmada, abono nuevo, vencimiento, cancelación, propuesta de vínculo |
| Efecto lateral | Cada boleta asignada emite `team.sale` al personal y al vendedor a cargo, sin deduplicar: 100 boletas son 100 avisos (R-05) |

### 5.6 Ayudas, sincronización y tiempo real

| Tema | Hoy |
|---|---|
| Ayudas | `features/tour`: 7 recorridos por ruta y rol (ninguno en «Carritos» ni en el portal del comprador); memoria en `localStorage` por perfil, **sin versión**. `Sheet` (cuatro lados) y `Tooltip` existen; **no hay `ui/popover`** |
| Sincronización | Acción de servidor → `revalidatePath` + `router.refresh()`. Sin `revalidateTag` ni caché compartida |
| Refresco al volver | `CatalogRefreshOnFocus` (`visibilitychange`, y opcionales `intervalMs` / `refreshAt`): catálogo, detalle de solicitud del comprador e inventario. **«Mis boletas», «Mis solicitudes» y «Carritos» del vendedor no se refrescan solos** |
| Tiempo real | **Ninguno**: ninguna tabla en la publicación `supabase_realtime`, ningún `.channel(` en `src/` |
| Reloj | `use-now`: un tic de 15 s ajustado a la hora de la base |

## 6. Los prototipos HTML: qué proponen y qué no representan

Recorridos en el navegador el 2026-11-29 (móvil a 390 px; tablet/PC a 1360 px, con sus puntos de quiebre por
contenedor en 768, 1024, 1360 y 1600). Los dos comparten la misma lógica; el de tablet/PC solo reorganiza.

### 6.1 Los 14 escenarios

| # | Escenario | Comprador | Vendedor | Qué falta hoy para cumplirlo |
|---|---|---|---|---|
| 01 | Recorrido completo | Catálogo → «Continuar al pago» → cuentas → «Enviar comprobante por WhatsApp» → Por confirmar → Mis boletas | Aviso → Confirmar venta → Mis ventas | Estado visible único, declaración de pago, aviso al comprador |
| 02 | Pendiente de pago | «Realiza tu pago», cuentas, continuar más tarde | «Esperando al cliente» | Renombrar y reordenar; el dato ya existe |
| 03 | Pago reportado | «Por confirmar» con etapas Pago → Confirmación → Mis boletas | «Pago reportado», editor abierto | **Declaración de pago** (no existe) |
| 04 | Pago completo | — | «Marcar todas como pagadas» → Confirmar | Solo interfaz: la RPC ya lo admite |
| 05 | Abono global | — | Monto total → «Distribuir» por igual → editar | Función de reparto por igual (la existente es secuencial) |
| 06 | Pago individual | — | Monto por boleta, estado y saldo en vivo | Ya existe en «Carritos»; se recompone |
| 07 | Confirmadas y abono posterior | Pagada, abonada y sin pagar; detalle; «Realizar un abono» con cuentas y WhatsApp | «Abono reportado» → «Registrar abono» | **Cuentas por compra** y declaración de abono (no existen) |
| 08 | Cliente existente | — | «Ya forma parte de tus clientes» sin elegir | Los modos ya existen en la base; cambia la presentación |
| 09 | Sin cuentas | Aviso y contacto informativo, sin «Enviar comprobante» | — | Ya existe (`no-accounts`); se recompone |
| 10 | Requiere atención | «Requiere atención» con explicación y contacto | «No encuentro el pago» en el menú «···» | **Marca de atención** (no existe) |
| 11 | Vencida / cancelada | Compra cerrada; «Buscar otras boletas» | «Todo al día» | **Cancelar** no existe; «vencida» hoy sigue abierta para el vendedor (BR-Y21) |
| 12 | Error al guardar | — | Mensaje, montos conservados, reintento sin duplicar | Ya existe (respuesta perdida + `operation_id`) |
| 13 | Help Engine | Centro de ayuda, «¿Cómo funciona mi compra?» | Tip descartable, centro de ayuda, «volver a ver el consejo» | Motor de ayudas (hay base en `tour`) |
| 14 | Varias compras | Agrupación por vendedor y por compra | Solo lo propio | Agrupar y totalizar: lectura nueva |

### 6.2 Lo que los prototipos **no** representan (y la aplicación sí tiene que respetar)

| Tema | Prototipo | Realidad |
|---|---|---|
| Precio | $100.000 fijo | El de la rifa (`raffles.ticket_price`, por omisión $120.000) y `sale_price` por boleta, con **rebaja** (D-099) |
| Números | Siempre Diario · Semanal | Uno o dos números, con el nombre y las cifras de cada rifa (D-261) |
| Venta sin abono | **Bloqueada** («Registra un monto mayor a cero») | **Permitida** (BR-Y22). El encargo pide no bloquearla |
| Compras simultáneas | Una a la vez | Varias: un carrito por vendedor y rifa, bloques de 1.000 |
| Reserva | No existe; «Cancelar compra» libera | 15 min desde el envío, todo o nada; vence sola |
| Por boleta | Todo se confirma junto | Asignar, devolver o dejar pendiente **por boleta**; atención en parte |
| Cliente | «Cliente nuevo» o «existente» | Vínculo propuesto que el comprador acepta (BR-Y17); el celular **no** está verificado |
| Rebaja y precio | No aparecen | Editables por boleta al asignar |
| Método y fecha | No aparecen | Obligatorios cuando se recibe dinero |
| Tope de la operación | 3 boletas | 100 por operación, 50 por página |
| Navegación del vendedor | Ventas pendientes · Mis ventas · Ayuda | `AppShell` con Panel, Boletas, Clientes, Pagos y seis secundarias; **no existe «Mis ventas»** |
| Navegación del comprador | Comprar · Mis boletas · Ayuda | Hay «Mi cuenta», y **no hay un catálogo general**: cada catálogo es de un vendedor |
| Avisos | Campana para los dos | El comprador no tiene bandeja |
| Abrir WhatsApp | Cambia el estado a «Por confirmar» | Hoy no registra nada; V2 registra una **declaración**, no un pago |
| Reparto | Por igual, residuo a las últimas | Hay que definirlo con precios distintos y topes ([`ARCHITECTURE.md`](ARCHITECTURE.md) §5.2) |
| Textos | «Cliente», «tu vendedora», «Faltante», «Copiar», «Entendido», «compra» | Glosario del Anexo A: ver V2-P-05 |
| Otros | Sin organizaciones, sin rifa cerrada, sin vendedor inactivo, sin compras «Ya no es tuya», sin coincidencias de lotería, sin compras anteriores por vincular | Todo eso existe y sigue |

## 7. Referencia de rendimiento

| Qué | Valor | Cómo |
|---|---|---|
| Compilación | `next build` correcto sobre el árbol de trabajo | `npm run verify`, 2026-11-29 |
| Lecturas por pantalla (comprador) | Layout: `buyer_session_state` + `buyer_profile` (más `getUser` del proxy). «Mis boletas»: +3 RPC en paralelo. Detalle de solicitud: +4 (una repetida) | Lectura del código |
| Lecturas por pantalla (vendedor) | «Carritos»: lista 1 RPC; detalle: detalle + clientes + líneas + destino de compartir | Lectura del código |
| Tiempos de respuesta y de pintado | **No medidos en P00** | Necesitan una base sembrada con un comprador de contraseña conocida; la base local tiene datos del dueño (V2-P-08). Se miden al abrir P01, con el protocolo de [`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md) §5 |

## 8. Fuentes externas

| Fuente | Acceso en P00 |
|---|---|
| Notion — raíz, especificación V2, guía de diseño y guía del funcionamiento actual | ✅ **Leídas** completas en el navegador integrado: abren por enlace, **sin sesión**. ❌ **Sin escritura**: no había una cuenta de Notion iniciada. Lo pendiente de llevar allí está en [`NOTION_SYNC.md`](NOTION_SYNC.md) |
| Figma — Rifas Design System | ✅ Accesible por el conector (páginas 00 a 06 y «Boletas»). **No tiene frames de V2**: la referencia visual de V2 son los HTML |
| HTML locales | ✅ Abiertos y recorridos |
| Producción (Vercel, Supabase remoto) | No consultada: fuera del alcance de P00 |
