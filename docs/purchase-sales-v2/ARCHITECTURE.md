# V2 — Arquitectura objetivo (P00)

**Propuesta de P00, del 2026-11-29.** Nada de esto está implementado. Lo marcado con `V2-P-xx` depende de una
decisión del dueño ([`DECISIONS.md`](DECISIONS.md) §2); lo demás son decisiones técnicas mías, reversibles
(`V2-D-xx`, §1 del mismo documento). El inventario que la sustenta está en
[`CURRENT_STATE_AUDIT.md`](CURRENT_STATE_AUDIT.md).

## 1. Principios

| Principio | Consecuencia |
|---|---|
| Se conservan las entidades | Carrito, solicitud, línea, operación, compra y vínculo siguen como están, con sus identificadores, historiales y funciones. V2 cambia **cómo se presentan** y añade lo que falta |
| Tres estados que no se mezclan | **Inventario** (la boleta), **compra** (el recorrido) y **dinero** (lo verificado por el vendedor) se calculan por separado y se muestran por separado (§4) |
| La base decide | Estado visible, disponibilidad, montos y permisos salen de funciones `SECURITY DEFINER`; TypeScript solo refleja reglas que ya están en SQL, con una prueba que compara las dos |
| Sin tablas abiertas | Se mantiene el patrón de D-264: RLS forzada sin políticas y acceso solo por funciones |
| Aditivo y compatible | Migraciones `0091`+ que solo añaden; el código vigente sigue funcionando con la base nueva |
| Sin capas nuevas | Ni `services/` ni `repositories/`: `features/<dominio>/{queries,actions,rules,copy,components}` como hoy |

## 2. Matriz de reutilización

`REUSE` sin cambios significativos · `EXTEND` se amplía · `REFACTOR` se reorganiza · `NEW` no existe · `DEFER` se
aplaza.

### 2.1 Comprador

| # | Capacidad | Pieza existente | Clase | Qué se hace | Fase |
|---|---|---|---|---|---|
| C1 | Catálogo y selección | `features/catalog`, `CatalogCart*`, `local-cart.ts`, `buyer_cart_*` | REUSE | Nada. Agregar sigue sin reservar | — |
| C2 | Carrito técnico | `buyer_carts`, `/comprador/carritos/*` | REUSE | Sale del menú; las rutas siguen abriendo (deep links §3.2 de la auditoría) | P01 |
| C3 | Inicio formal de la compra | `buyer_submit_cart` (todo o nada, `request_key`) | REUSE | «Continuar al pago» la invoca; no se añade otra confirmación | P01 |
| C4 | Pantalla de envío | `CartSubmitPanel`, `CartSteps` | REFACTOR | Pasa a ser el paso «Revisar y continuar al pago»; conserva la clave `rifas:solicitud:{cartId}` | P01 |
| C5 | Navegación | `BuyerHeader` (`ITEMS`) | REFACTOR | Comprar · Mis boletas · Mi cuenta (y Ayuda en P03). Cabecera superior en ancho, barra inferior en teléfono | P01 |
| C6 | «Mis boletas» unificada | `/comprador/boletas`, `buyer_tickets`, `buyer_requests_list` | EXTEND | Lecturas nuevas: resumen (confirmadas, saldo) y compras en proceso con su etapa; agrupación por vendedor y compra | P01 |
| C7 | Smart Ticket Card | `BuyerTicketCard`, `PaymentProgressBar`, `PaymentStatusBadge`, `TicketNumbers` | EXTEND | Variantes por estado de pago (§5.1); una sola tarjeta para comprador y para el resumen del vendedor | P01 |
| C8 | Purchase Status | `buyer_request_state`, `BUYER_REQUEST_STATE_LABELS`, `requestPaymentView` | EXTEND + NEW | Función SQL `buyer_request_stage` + espejo en `buyers/rules.ts`; etiquetas en `constants.ts`; componentes de etapa (§4) | P01 |
| C9 | Indicador de etapas | `CartSteps` | REFACTOR | Componente de pasos genérico (los suyos y Pago → Confirmación → Mis boletas) | P01 |
| C10 | «Realiza tu pago» | `RequestPaymentPanel`, `PaymentAccountCard`, `useClipboard`, `buyer_request_payment_accounts` | EXTEND | La misma pieza con la compra como contexto; cuentas también con la compra atendida en parte (cierra I-220 punto 8) | P01 |
| C11 | Mensaje de WhatsApp | `RequestWhatsappButton`, `BUYER_COPY.requests.whatsappMessage`, `lib/whatsapp.ts` | EXTEND | Añade vendedor, valor y la instrucción de adjuntar; dos intenciones: **comprobante** y **pregunta** | P01 |
| C12 | Declaración de pago | — | **NEW** | Tabla `buyer_payment_reports` + `buyer_declare_payment` (idempotente) + aviso al vendedor (§6) | P01 |
| C13 | Reserva | `ticket_holds` (`public`), `raffle_public_reservation_settings`, `ReservationCountdown`, `use-now` | REUSE / EXTEND | Sin cambios al agregar ni al enviar. Con pago declarado: plazo de revisión (**V2-P-01**) | P01 |
| C14 | Cancelar la compra | — | **NEW** | `buyer_cancel_request`: devuelve las líneas pendientes si no hay pago declarado (**V2-P-03**) | P01 |
| C15 | Detalle de boleta | `/comprador/boletas/[purchaseId]`, `buyer_ticket_*` | EXTEND | «Realizar un abono»: cuentas por compra (`buyer_purchase_payment_accounts`, NEW) y declaración de abono | P01 |
| C16 | Compras anteriores | `BuyerLinkProposals`, `buyer_respond_link` | REUSE | Sigue arriba de «Mis boletas» | — |
| C17 | Carga, error y vacío | `Notice`, `EmptyState`, `RetryButton`, `Skeleton` | EXTEND + NEW | `loading.tsx` y `error.tsx` propios del portal, dentro del tema Catalog; lecturas secundarias que fallan sin tumbar la pantalla (patrón de `loadPaymentAccounts`) | P01 |
| C18 | Refresco al volver | `CatalogRefreshOnFocus` | EXTEND | Se generaliza (nombre neutro) y se monta en «Mis boletas» y en la compra en proceso; también al recuperar conexión | P01 / P03 |
| C19 | «Comprar» | `CatalogHeader`, `buyer_filter_options`, `buyer_cart_list` | EXTEND | No hay catálogo general: lleva al último catálogo usado o a la lista de catálogos publicados de sus vendedores (V2-D-07) | P01 |

### 2.2 Vendedor

| # | Capacidad | Pieza existente | Clase | Qué se hace | Fase |
|---|---|---|---|---|---|
| S1 | Ventas pendientes | `/seller/carritos`, `seller_buyer_requests`, `SELLER_REQUEST_COPY` | REFACTOR + EXTEND | La lista se ordena por prioridad de etapa y pierde los filtros; la RPC devuelve la etapa. La ruta se conserva (V2-D-03) | P02 |
| S2 | Entrada y contador | `NavItem`, `countOpenSellerRequests` | EXTEND | `NavItem` admite insignia; ubicación en el teléfono: **V2-P-06** | P02 |
| S3 | Customer Resolution | Modos `linked` · `new` · `existing` de `seller_process_buyer_request`, `seller_buyer_request_clients`, `suggested_client_*` | REUSE (base) / REFACTOR (pantalla) | Sin elegir cuando es inequívoco; vía segura para lo ambiguo (§5.3) | P02 |
| S4 | Smart Payment Editor | `MoneyInput`, `previewPaymentStatus`, `buyer_payment_problem` + `buyers/rules.ts`, `RequestLinesProcessor` | EXTEND + NEW | Componente nuevo sobre piezas existentes; reparto por igual nuevo junto a `distributeAmount` (§5.2) | P02 |
| S5 | Confirmación transaccional | `seller_process_buyer_request`, `buyer_request_operations`, `processBuyerRequest` | REUSE | Sin cambios de contrato. Se amplía: cierra la declaración abierta y deja el evento de confirmación (§6) | P02 |
| S6 | Excepciones | Acciones `return` y «dejar pendiente» | REUSE + NEW | Menú «···»: devolver, dejar pendiente y **«No encuentro el pago»** (`seller_flag_buyer_request`, NEW; **V2-P-04**) | P02 |
| S7 | Abonos posteriores | `create_payment`, `PaymentForm`, `distributeAmount` | REUSE + EXTEND | Mismo motor; se le añade protección de reintento (R-04) y el aviso al comprador | P02 |
| S8 | Compartir boletas | D-269: `RequestShareCoordinator`, `PromoShareView`, `/api/promo-poster/client` | REUSE | Tal cual, opcional | — |
| S9 | Sincronización | `revalidatePath` + `router.refresh()` | REUSE + EXTEND | Refresco al volver en Ventas pendientes; revalidar también clientes y pagos tras confirmar | P02 |
| S10 | Venta manual, clientes, pagos, inventario, cierres, comisiones | Todo lo existente | REUSE | No se toca; entra en la regresión de P04 | — |

### 2.3 Motores transversales

| # | Capacidad | Pieza existente | Clase | Qué se hace | Fase |
|---|---|---|---|---|---|
| M1 | Avisos al vendedor | `notifications`, `notifications/text.ts`, `notificationHref` | EXTEND | `kind` nuevos: pago declarado y abono declarado; enlaces profundos | P01 (pago) / P03 |
| M2 | Avisos al comprador | — (la tabla exige perfil y membresía) | **NEW** dentro del dominio | Tabla `buyer_notifications` con la misma forma y el mismo módulo de textos; campana en `BuyerHeader` (V2-D-05) | P03 |
| M3 | Push | `push_subscriptions`, `push_outbox`, despachador con reintentos | EXTEND | Suscripción de comprador y cola común; textos sin datos sensibles (BR-V05). Alcance: **V2-P-09** | P03 |
| M4 | Help Engine | `features/tour` (definiciones, overlay accesible, memoria), `Sheet`, `Notice` | EXTEND | Registro central con los campos del encargo; `ui/popover` nuevo (Radix ya está); memoria con versión (§5.4) | P03 (base mínima en P01) |
| M5 | Actualización dinámica | `CatalogRefreshOnFocus`, `OfflineRetry`, `use-now` | EXTEND | Refresco por visibilidad, foco, reconexión y vencimiento conocido | P03 |
| M6 | Tiempo real | Ninguna | **DEFER** | No se introduce en P01–P02. Se evalúa en P03 una **señal sin datos** por canal privado; solo si el refresco al volver no basta (V2-D-06) | P03 |
| M7 | Interruptores | `RIFAS_BUYER_PORTAL` + `app_feature_flags.buyer_portal` | REUSE | V2 vive bajo el mismo doble interruptor; sin bandera nueva (V2-D-08) | — |
| M8 | Auditoría | `audit_logs`, `buyer_account_events` | REUSE | Cada operación nueva deja su rastro | P01–P02 |

## 3. Organización física

No se crean módulos con los nombres conceptuales del encargo cuando ya hay un sitio natural.

| Concepto | Dónde vive | Por qué |
|---|---|---|
| Purchase Status | Regla: SQL `buyer_request_stage` + espejo en `src/features/buyers/rules.ts`. Etiquetas y tonos: `src/lib/constants.ts`. Componentes: `src/features/buyers/components/` (`PurchaseStatus*`), consumidos también por `buyer-requests` | Es donde ya viven las reglas en espejo y las etiquetas de estado (§27, §35.2.5 de `CLAUDE.md`) |
| Smart Ticket Card | `src/features/buyers/components/BuyerTicketCard.tsx` (ampliada) | Ya es la tarjeta de boleta del comprador |
| Smart Payment Editor | `src/features/payments/editor/` (reglas puras + `SmartPaymentEditor.tsx`); lo monta `RequestLinesProcessor` | El dinero es de `payments`; así lo puede adoptar después `PaymentForm` |
| Customer Resolution | `src/features/buyer-requests/` (`client-resolution.ts` puro + tarjeta) | La autoridad es la RPC; aquí solo se decide qué enseñar |
| Notification Engine | `src/features/notifications/`, `src/features/push/` | Ya son el motor |
| Help Engine | `src/features/help/` (registro y componentes); `features/tour` sigue y se registra como un tipo de ayuda | Evita reescribir los recorridos |
| Textos | `buyers/copy.ts`, `buyer-requests/copy.ts`, y los nuevos en su módulo | Anexo B de la guía de textos |

## 4. Mapeo de estados: actual → V2

### 4.1 Tres capas

| Capa | Pregunta | Fuente | Valores |
|---|---|---|---|
| Inventario | ¿Dónde está la boleta? | `tickets.inventory_status` + apartado vigente | Disponible · Reservada · Asignada (· Anulada) |
| Compra | ¿En qué va el recorrido? | **`buyer_request_stage`** (derivada) | Tabla 4.2 |
| Dinero | ¿Cuánto se ha verificado? | `tickets.payment_status` (columna generada) | Sin pagar · Abonada · Pagada |

Una compra **nunca** se muestra «pagada» por una declaración: el dinero solo cambia cuando el vendedor guarda.

### 4.2 Etapa de la compra (derivación propuesta en P00; la implementada está en §9 y en `DATA_MODEL` §4.32)

Hechos nuevos que la sustentan: **declaración abierta** (`buyer_payment_reports`), **marca de atención** del
vendedor y **motivo de cierre**. Sea `pendientes = líneas − asignadas − devueltas`.

| Orden | Condición | Etapa interna | Comprador ve | Vendedor ve | Hoy sería |
|---|---|---|---|---|---|
| 1 | `pendientes = 0` y `asignadas > 0` | `confirmed` | **Compra confirmada** (sale de «Compras en proceso»; sus boletas están en «Boletas confirmadas») | Sale de la lista | Atendida |
| 2 | `pendientes = 0` y `asignadas = 0` | `cancelled` | **Cancelada**, con quién y por qué | Sale de la lista | Atendida (todas devueltas) |
| 3 | Hay pendientes y marca de atención abierta | `attention` | **Requiere atención** + explicación + contacto | **Revisar pago** | No existe |
| 4 | Hay pendientes y declaración abierta | `reported` | **Por confirmar** | **Pago reportado** (primero en la lista) | No existe |
| 5 | Hay pendientes y reserva vigente | `awaiting_payment` | **Pendiente de pago** | **Esperando al cliente** | Nueva / Atendida en parte |
| 6 | Hay pendientes y reserva vencida, sin declaración | `expired` | **Vencida** | Según **V2-P-02** | Reserva vencida |

- **Atención en parte** (hay asignadas y pendientes): las asignadas ya son boletas confirmadas; la compra sigue en
  proceso por lo que queda, con la etapa de las filas 3 a 6. Dentro de la compra, cada boleta dice la suya:
  Reservada, Asignada o No asignada.
- **Reserva vencida con pago declarado** (fila 4 antes que la 6): no se presenta como vencida; qué pasa con el
  inventario es **V2-P-01**.
- Los cuatro valores de `buyer_request_state` **no se tocan**: «Carritos», sus filtros y sus pruebas siguen
  funcionando mientras se construye P02.

### 4.3 Etapas para el indicador

| Etapa interna | Pago | Confirmación | Mis boletas |
|---|---|---|---|
| `awaiting_payment` | actual | — | — |
| `reported`, `attention` | hecho | actual | — |
| `confirmed` | hecho | hecho | actual |
| `cancelled`, `expired` | Sin indicador | | |

## 5. Componentes

### 5.1 Smart Ticket Card

| Estado de pago | Muestra | No muestra |
|---|---|---|
| Pagada | Números (con el nombre y las cifras de su rifa, ceros incluidos), rifa, valor, insignia | Abonado igual al total, saldo cero, barra al 100 % |
| Abonada | Valor, abonado, falta, barra, «Realizar un abono» | — |
| Sin pagar | Valor y saldo; «Realizar un abono» | Barra vacía |
| Ya no es tuya | Números, rifa y motivo (BR-Y27) | Dinero |

### 5.2 Smart Payment Editor

| Elemento | Regla |
|---|---|
| Entrada | Líneas `{id, números, precio de venta, tope}`; salida `{id, monto}` y totales. Enteros en COP |
| Marcar todas como pagadas | Cada monto = su precio de venta |
| Monto global → Distribuir | **Reparto por igual con topes** (V2-D-02): se reparte `⌊resto / filas sin tope alcanzado⌋` a cada fila sin pasar de su precio; lo que una fila no puede recibir se reparte entre las demás; el residuo se asigna de a $1 **en el orden de las boletas**. Mismo resultado para la misma entrada. Con precios iguales coincide con el prototipo salvo el lado del residuo |
| Monto por boleta | Editable siempre; estado, falta y totales en vivo |
| Estado | Derivado: 0 = Sin pagar; entre 0 y el precio = Abonada; igual = Pagada. Sin selector |
| Validación | Rechaza negativos, decimales, no numéricos y sobrepago, **sin truncar**; mismas frases que `buyer_payment_problem` |
| Venta sin abono | **Permitida** (BR-Y22): con todo en 0 se puede confirmar; el resumen dice «Sin abono» |
| Método, fecha y nota | Solo si lo recibido es mayor que cero; por omisión transferencia y hoy; plegados (V2-D-04) |
| Rebaja | El precio de venta por boleta sigue editable, dentro de «más opciones» |
| Más de una página | El editor trabaja sobre **todas** las líneas pendientes de la operación (hasta 100), no solo las visibles (R-09) |
| Confirmar | Un botón; resumen previo; `operation_id` nuevo ante **cualquier** cambio (corrige R-08) |

`distributeAmount` (llenado secuencial, D-052) **no cambia**: sigue siendo el reparto del formulario de abonos.

### 5.3 Customer Resolution

| Situación | Qué decide el sistema | Qué ve el vendedor |
|---|---|---|
| La solicitud ya tiene cliente | Ese | «Ya forma parte de tus clientes» |
| Un vínculo `active` con esa cuenta | Ese (`linked`) | Lo mismo |
| Varios vínculos `active` | Ninguno solo | Elegir entre ellos (excepción) |
| Sin vínculo y sin parecidos | `new` | «Se agregará a tus clientes al confirmar la venta» |
| Sin vínculo y con un cliente de la cartera cuyo teléfono normalizado coincide | **No se une solo**: el celular no está verificado (BR-Y02) | «Se agregará…» + «¿Ya lo tienes como cliente?» → `existing`, que crea un vínculo **propuesto** que el comprador acepta (BR-Y17) |
| Vínculo `rejected` | `new` no debe duplicar en silencio | Aviso y elección explícita (R-06) |

Nunca se fusionan clientes; nunca se cruza una cartera con otra; el personal sigue sin ver nada (BR-Q01, D-198).

### 5.4 Help Engine (definición de una ayuda)

`id` estable · rol · pantalla · componente · condición · tipo (integrada, bajo demanda, tip, guía, centro) ·
prioridad · frecuencia · idioma · versión · acción relacionada · persistencia. Un registro en código, sin
administración de contenidos. Memoria en el navegador por persona **y versión** (V2-D-09). Una sola ayuda a la vez;
hoja inferior en teléfono (`Sheet`), popover en ancho; nunca depende de pasar el cursor; lo crítico va escrito en la
pantalla.

## 6. Contratos de eventos

Todos se escriben **en la misma transacción** que el hecho (fila propia o fila de aviso) y se entregan después; un
fallo de entrega no revierte nada.

| Evento | Lo produce | Persistencia | Deduplicación | Lo consume | Fase |
|---|---|---|---|---|---|
| Compra iniciada | `buyer_submit_cart` (existe) | `notifications` `buyer_request.submitted` + `push_outbox` | `(destinatario, solicitud)` ✔ | Campana y push del vendedor | Existe |
| Pago declarado | `buyer_declare_payment` | `buyer_payment_reports` + aviso `buyer_request.payment_reported` | Una declaración abierta por compra; aviso por `(destinatario, declaración)` | Vendedor: campana, push, prioridad en la lista | P01 |
| Abono declarado | `buyer_declare_payment` (contexto: compra confirmada) | Igual, con la boleta | Una abierta por boleta | Vendedor | P01 |
| Compra confirmada | `seller_process_buyer_request` | Operación (existe) + aviso al comprador | `(comprador, operación)` | Comprador: «Mis boletas», campana, push | P02 (hecho) / P03 (aviso) |
| Abono registrado | `create_payment` | Pago (existe) + aviso al comprador | `(comprador, pago)` | Comprador | P02 / P03 |
| Requiere atención | `seller_flag_buyer_request` | Marca + aviso al comprador | `(comprador, marca)` | Comprador | P02 / P03 |
| Cancelada | `buyer_cancel_request` o devolver todo | Motivo de cierre + aviso a la otra parte | `(destinatario, solicitud)` | Los dos | P01 / P03 |
| Vencida | No hay tarea programada | Derivado en la lectura; aviso solo si se adopta un cierre activo | — | Comprador | **V2-P-02** |

Mientras P03 no exista, el comprador ve cada cambio **por lectura** (la etapa se deriva): ningún evento crítico
depende de un aviso para ser cierto.

## 7. Estrategia de migración, compatibilidad y rollback

| Tema | Regla |
|---|---|
| Numeración | `0091` (P01), `0092` (P02), `0093` (P03); comprobar el número libre al empezar. **No se editan `0085`–`0090`** |
| Forma | Solo objetos nuevos y `create or replace` de funciones. Cambiar el tipo de retorno de una lectura = función nueva con otro nombre, no `drop`. Lo que toca tablas vivas (`tickets`, `notifications`), al final, en un bloque `do` (convención de `0085`) |
| Datos existentes | Las solicitudes y compras de hoy no se migran: sin declaración ni marca, su etapa sale de lo que ya tienen |
| Compatibilidad | Código viejo + base nueva funciona (lo nuevo se ignora). Por eso el orden de una publicación futura sería base primero, código después |
| Rollback local | Cada migración trae su reverso probado en `supabase/recovery/` —`0091_a_0090.sql` para P01— (solo `drop` de lo que añadió). Las tablas nuevas no guardan nada irrecuperable mientras V2 sea local |
| Rollback futuro en producción | Volver al despliegue anterior de la aplicación; los objetos añadidos se quedan sin uso. No hay paso destructivo |
| Tipos y guardas | Regenerar tipos; actualizar las matrices de privilegios y las guardas de funciones y acciones (`server-actions-guard`, pruebas de `grant`) |
| Datos locales | **V2-P-08** antes de cualquier `db:reset` |
| Producción | Fuera de V2 hasta resolver I-219 y con el procedimiento de `RUNBOOK` |

### 7.1 Objetos previstos (orientativo; se confirma en cada fase)

| Migración | Objetos |
|---|---|
| `0091` | `buyer_payment_reports`; `buyer_declare_payment`; `buyer_request_stage`; `buyer_home_summary`; `buyer_open_purchases`; `buyer_purchase_payment_accounts`; ampliación de `buyer_request_payment_accounts`; `kind` `buyer_request.payment_reported`; si se aprueban: `buyer_cancel_request` (V2-P-03), plazo de revisión (V2-P-01) y tope de reservas (V2-P-12) |
| `0092` | `seller_pending_sales` (lista con etapa y prioridad); `seller_flag_buyer_request` (V2-P-04); reintento seguro de `create_payment`; texto del disparador que hoy dice «Carritos» |
| `0093` | `buyer_notifications` y sus lecturas; suscripción push del comprador; avisos de compra confirmada, abono registrado, atención y cierre |

## 8. Seguridad y privacidad (sin cambios de modelo)

| Regla | Cómo se mantiene |
|---|---|
| Comprador ↔ comprador | Toda función nueva empieza por `require_buyer()` y filtra por su cuenta; lo ajeno responde como inexistente |
| Vendedor ↔ vendedor | `seller_id = auth.uid()` + rol; nunca se confía en un `sellerId` del navegador |
| Personal | Sigue sin ninguna función de compras, declaraciones ni avisos del comprador (BR-Q01, D-198) |
| Datos en avisos | El push no lleva nombres, números ni importes (BR-V05); el aviso del comprador vive fuera de toda organización |
| Declaración | No lleva monto ni comprobante; no cambia saldos; no confirma envío ni recepción (BR-W08, BR-Y23) |
| Tiempo real (si llega) | Señal sin datos, canal privado por destinatario, autorización en la base |

## 9. P01 tal como quedó (2026-11-29, D-272)

Lo que se implementó y en qué se apartó de las secciones de arriba, que se conservan como el plan de P00.

### 9.1 Piezas

| Capa | Pieza | Clase | Notas |
|---|---|---|---|
| Base | `0091_purchase_experience_v2_buyer.sql` | NEW | Objetos en `docs/DATA_MODEL.md` §4.32. Reverso: `supabase/recovery/0091_a_0090.sql` |
| Reglas | `buyers/rules.ts` (`purchaseStage`, `PURCHASE_STAGES`) | EXTEND | Espejo de `buyer_request_stage`; PV-01 los compara caso por caso |
| Presentación de la etapa | `lib/constants.ts` (`PURCHASE_STAGE_LABELS`, `PURCHASE_STAGE_TONES`), `buyers/purchase-status.ts`, `components/PurchaseStatus.tsx` | NEW | **Una** capa: etiqueta, tono, icono, frase, etapas dibujadas y acciones |
| Lecturas | `buyers/purchase-queries.ts` | NEW | Solo servidor; cada una es una RPC |
| Acciones | `buyers/purchase-actions.ts` (`declarePayment`, `cancelPurchase`, `declareInstallment`, `retryPurchase`) | NEW | `authorizeBuyerAction` primero; `retryPurchase` reutiliza `buyer_cart_merge` |
| Controles | `components/PurchaseControls.tsx` | NEW | `DeclarePaymentLink`, `CancelPurchaseButton` (con `ConfirmDialog`), `RetryPurchaseButton` |
| «Mis boletas» | `components/PurchaseHome.tsx`, `boletas/page.tsx` | NEW + EXTEND | Resumen, compras en proceso, cerradas y grupos; conserva `BuyerLinkProposals`, `BuyerFilters` y la paginación |
| Tarjeta de boleta | `components/BuyerTicketCard.tsx` | EXTEND | Variantes por estado; reutiliza `PaymentProgressBar`, `PaymentStatusBadge` y `TicketNumbers` |
| Cuentas | `components/PayableAccounts.tsx` | EXTEND | Reutiliza `PaymentAccountCard` y `useClipboard`; sirve a la compra y al abono |
| Navegación | `components/BuyerHeader.tsx` | REFACTOR | Tres secciones; arriba desde `md`, barra inferior fija en teléfono |
| Rutas | `solicitudes/[id]` (la compra), `solicitudes/[id]/pago`, `boletas/[id]/abono`, `loading.tsx`, `error.tsx` | EXTEND + NEW | `solicitudes/` redirige a «Mis boletas»; `carritos/` es «Comprar» |
| Dueño | `ReservationSettingsCard` y `ReservationSettingsDialog` | EXTEND | Un campo más: horas para revisar un pago |
| Avisos | `notifications/text.ts`, `push/messages.ts` | EXTEND | Cuatro tipos nuevos, todos para el vendedor |

### 9.2 En qué se apartó del plan

| Plan | Lo que se hizo | Por qué |
|---|---|---|
| §2.1 C9: refactorizar `CartSteps` en un indicador genérico | `PurchaseSteps`, nuevo y pequeño; `CartSteps` sigue en el carrito de quien no ingresó | Sus datos son distintos —uno orienta pasos del registro, el otro lee la etapa— y unirlos obligaba a tocar D-266 |
| §2.1 C10 y C11: ampliar `RequestPaymentPanel` y `RequestWhatsappButton` | Se retiraron; quedan `PaymentAccountCard` y `useClipboard` | El bloque dentro del detalle pasó a ser una pantalla; ampliarlos dejaba dos formas de pagar |
| §2.1 C18: generalizar y renombrar `CatalogRefreshOnFocus` | Se reutilizó tal cual, con su `refreshAt` (D-267) | Ya hacía lo necesario: refrescar al volver y a una hora dada. Renombrarlo tocaba el catálogo sin ganar nada |
| §4.2: «Requiere atención» por una **marca del vendedor** | Sale del **plazo de revisión vencido** (D01) | La marca depende de V2-P-04, sin resolver |
| §4.2: tres hechos nuevos en tablas aparte | Columnas en `buyer_requests` + `buyer_payment_reports` (V2-D-15) | La etapa se calcula sin uniones |
| §7: reverso en `supabase/rollback/` | `supabase/recovery/`, a mano | Es la carpeta que ya existía, con sus dos reversos anteriores |
| §7.1: `buyer_home_summary`, `buyer_open_purchases`, `buyer_purchase_payment_accounts`, ampliar `buyer_request_payment_accounts` | `buyer_tickets_summary`, `buyer_purchases_in_process`, y **una** `buyer_payable_accounts(request, purchase)`; la de la `0088` queda sin uso | Una sola regla para las cuentas (BR-Y54) |
| Rendimiento con compilación de producción | Medido en modo desarrollo, antes y después | La compilación de producción contra Supabase local no se preparó en P01; queda para P04 |

### 9.3 Lo que P02 recibe

- `buyer_request_stage` ya distingue las seis etapas: «Ventas pendientes» puede leerla sin cambiar la base.
- Los cuatro avisos existen y enlazan a `/seller/carritos/{id}` o a la boleta; P02 cambia el destino.
- `seller_ticket_reservations` ya enseña el fin de la revisión en vez de `infinity`.
- Las etiquetas del vendedor de §4.2 —«Esperando al cliente», «Pago reportado», «Revisar pago»— siguen siendo una
  **propuesta**: no están en `constants.ts` ni en ninguna pantalla.
- Sin decidir: V2-P-04, V2-P-06, V2-P-07 y V2-P-13.

## 10. P02 tal como quedó (2026-11-29, D-275)

### 10.1 Piezas

| Capacidad | Clase | Qué se hizo |
|---|---|---|
| Ventas pendientes (S1) | REFACTOR + NEW | `/seller/carritos` lee `seller_pending_sales` (nueva) y se ordena por lo que le toca al vendedor; sin filtros. Secciones: Por confirmar, Abonos por registrar, Pendientes de pago y, plegadas, las cerradas hace poco |
| Entrada y contador (S2) | EXTEND | `NavItem` gana `badge` y `badgeLabel`; `NavBadge` (nuevo) en las tres barras. «Ventas» sustituye a «Pagos» en la barra inferior |
| Purchase Status compartido | REUSE | `PurchaseStageBadge` y `PURCHASE_STAGE_LABELS`, los del comprador |
| Customer Resolution (S3) | REUSE + REFACTOR | Los tres modos de `seller_process_buyer_request`; `ClientChooser` separado del formulario anterior y enseñado solo cuando hay algo que elegir |
| Smart Payment Editor (S4) | NEW sobre piezas existentes | `payment-editor.ts` (lógica pura) y `SalePaymentEditor.tsx`, con `MoneyInput`, `PaymentStatusBadge`, `PaymentProgressBar` y `useHydrated` |
| Confirmación (S5) | REUSE | `processBuyerRequest` y `seller_process_buyer_request`, sin cambios de contrato; revalida además clientes, pagos y panel |
| Excepciones (S6) | REUSE + NEW | Devolver y dejar pendiente, por boleta; «No encuentro el pago» (`seller_flag_buyer_request`, nueva) |
| Compartir (S8) | REUSE | `RequestShareCoordinator` y `PromoShareView`, tal cual |
| Sincronización (S9) | REUSE | `CatalogRefreshOnFocus` en la lista y en el detalle |
| Cuentas para abonar (V2-P-11) y límites (V2-P-12) | EXTEND | `buyer_payable_accounts` y `buyer_abuse_policy` |

### 10.2 En qué se apartó del plan

| Plan | Lo hecho | Por qué |
|---|---|---|
| Etiquetas propias del vendedor (§4.2) | Las del comprador, con una frase | D04: una capa de presentación |
| Menú «···» en la cabecera | Botón «Opciones de la compra» bajo «Confirmar venta», y un menú por boleta | Un botón con texto se entiende sin adivinar; el de cada boleta sí es un menú |
| Protección de reintento de `create_payment` (S7) | **No hecha** | Cambia el registro de abonos de toda la aplicación: R-04, para P04 |
| Aviso al comprador tras un abono (S7) | **No hecho** | Los avisos del comprador son de P03 (V2-P-09) |
| La RPC `seller_buyer_requests` devuelve la etapa | Función nueva `seller_pending_sales`; la anterior queda sin uso en pantalla | No se toca lo que D-263 dejó probado |

### 10.3 Lo que P03 recibe

- La marca de atención con motivo (`attention_reason`) y los recuentos de `seller_pending_sales_count`: son la base del escalamiento por recuentos (V2-P-13).
- `NavBadge` y el patrón `badge`/`badgeLabel`, para el centro de avisos del comprador.
- `buyer_notify_payment_report` ya inserta en `notifications` y `push_outbox`: el motor del comprador debe reutilizarlo, no duplicarlo (V2-P-09).
- Sin decidir: `V2-P-15`.

## 11. P02.1 tal como quedó (2026-11-29, D-277): los patrones reutilizables

### 11.1 Piezas

| Patrón (encargo) | Pieza | Clase | Dónde se usa | Para reutilizarla |
|---|---|---|---|---|
| Task Layout | `payments/editor/TaskLayout.tsx`: `TaskHeader`, `TaskLayout`, `TaskSection`; `TaskBackButton.tsx` y `leave-guard.ts` (D-278) | NEW | Confirmar venta, su éxito y compartir; Registrar abono | Una pantalla de UNA tarea: `TaskHeader` (la flecha de `TaskBackButton` junto al título —BR-X09—, título de 28/25 px, insignia) + `TaskLayout main/aside` (310 px y 28 px desde 951; 260 y 16 de 768 a 950; una columna en el teléfono) |
| Ticket Card | `tickets/components/TicketCard.tsx` (+ `ticketCardNumbers`) | NEW | Editor de venta y de abono; compra cerrada | Solo presenta: números con el nombre de su rifa, **precio de venta siempre** (BR-P14), insignia, opciones, panel y cuerpo. Exige el formato de la rifa: nunca supone «Diario/Semanal» |
| Customer Context | `clients/components/CustomerContext.tsx` | NEW | Venta, compartir, compra cerrada, abono | El cliente una vez: iniciales, nombre, una línea de contexto y el contacto que se abre en el sitio; `extra` para lo que la pantalla necesite debajo |
| Payment Allocation Editor | `payments/editor/rules.ts` (lógica pura), `use-allocation-draft.ts` (borrador), `AmountField.tsx`, `TicketAllocationCard.tsx`, `DistributionDialog.tsx` | REFACTOR (de `buyer-requests/payment-editor.ts`) + NEW | Venta y abono | Filas `{id, price, paid, raw, action}`; el tope es `price - paid`. `useAllocationDraft` deriva montos, problemas, totales y estados en cada pulsación. **No es la autoridad**: lo decide la transacción de cada flujo |
| Transaction Summary | `payments/editor/TransactionSummary.tsx`: `TransactionSummary`, `SummaryDetails`, `MobileReviewBar`, `SummaryActionButton` | NEW | Venta y abono | Resumen derivado con la métrica principal (lo recibido) y una acción; en el teléfono la acción va en `MobileReviewBar` (`sticky` sobre `--bottom-nav-space`, estática con un campo enfocado). El contenedor de la página lleva `group/task` |
| Review Dialog | `payments/editor/ReviewDialog.tsx` (+ `TicketResultRow`) | NEW (sobre `Dialog`) | Venta y abono | Grupos de boletas identificadas, totales y aviso; la lista se desplaza por dentro; no se cierra mientras guarda |
| Task Success | `payments/editor/TaskSuccess.tsx` | NEW | Venta confirmada; abono registrado | Título que recibe el foco, dos cifras, filas leídas de la base, una acción principal y lo secundario plegado |
| Share Composer | `promo-posters/components/PromoShareView.tsx` | REFACTOR | Compartir después de confirmar; compra cerrada; ficha del cliente | Imagen real a la izquierda, mensaje y acciones a la derecha; la acción principal según el dispositivo. Mismo coordinador y mismo generador de D-268/D-269 |
| Contextual Help | `ContextualHelpToggle` dentro de `TaskSection` | NEW | Venta y abono | «Ayuda» junto al título, abierta en el sitio con `Notice`; sin depender del cursor. P03 la conecta al Help Engine sin rehacer la pantalla |
| Coordinación de vistas | `buyer-requests/components/RequestShareCoordinator.tsx` (`SaleWorkspace`, `useSaleTask`, `OpenShareButton`), `SaleSuccess.tsx`, `SaleShareView.tsx` | REFACTOR + NEW | `/seller/carritos/{id}` | Tres vistas en una dirección: tarea, éxito, compartir |
| Abono | `payments/components/InstallmentEditor.tsx` (`InstallmentTask`), `payments/installment-copy.ts`, `listPayableTicketsWithRaffle` | NEW (sustituye a `PaymentForm`) | `/seller/payments/new` | Mismas piezas; `create_payment` |
| Reutilizados sin cambios | `PaymentProgressBar` (5 px), `StatusBadge`/`PaymentStatusBadge`, `Notice`, `Dialog`, `Select`, `Button`, `Skeleton`, `useHydrated`, `ClientChooser`, `ClientPicker`, `processBuyerRequest`, `flagBuyerRequest`, `seller_process_buyer_request`, `create_payment`, `AppShell` | REUSE | — | — |

### 11.1.b La flecha de las tareas (D-278, V2-P-16)

| Pieza | Qué hace | Cómo reutilizarla |
|---|---|---|
| `components/data/BackButton.tsx` | **EXTEND**: `mode="context"` vuelve con el historial solo si la pantalla anterior es el destino; si no, va al destino con `replace`. `onNavigate` recibe la navegación y decide cuándo hacerla. El modo de siempre (D-089) no cambia | Una tarea que conoce su destino pasa `mode="context"` |
| `lib/navigation-history.ts` y `NavigationHistoryTracker` | **EXTEND**: apuntan la dirección completa anterior (`previousEntryIs`), y la olvidan tras atrás/adelante del navegador. El rastreador va en `Suspense` en el layout raíz | Solo lectura desde la flecha |
| `payments/editor/TaskBackButton.tsx` | **NEW**: la flecha de una tarea con el aviso «Salir sin guardar» (`ConfirmDialog`); con `onClick` cambia de vista sin navegar | `<TaskBackButton href label leaveTitle />` en `TaskHeader back` |
| `payments/editor/leave-guard.ts` | **NEW**: `useLeaveGuard(dirty)` marca la tarea con cambios y activa el aviso del navegador al recargar o cerrar | El editor lo llama con `draft.dirty` |
| `useAllocationDraft().dirty` | **EXTEND**: compara con el borrador de partida (valor, acción y precio) | — |
| `payments/return-to.ts` `paymentReturnKind` | **EXTEND**: a qué pantalla lleva el destino del abono, para nombrar la flecha | `INSTALLMENT_COPY.backTo[paymentReturnKind(href)]` |

### 11.2 Reglas que estas piezas no rompen

| Regla | Cómo se mantiene |
|---|---|
| La base decide el dinero | Las piezas proyectan; `seller_process_buyer_request` y `create_payment` validan todo. El éxito pinta lo que devuelve la base |
| Venta y abono no comparten transacción | Comparten piezas; cada flujo llama a la suya |
| Nada se pierde ante un error | El borrador vive en el editor; la revisión solo se cierra al guardar; un error se dice en la revisión |
| Un reintento de la venta no duplica | La huella de la operación (`operationFingerprint`) sigue igual |
| El abono no tiene reintento seguro | I-229: ante una respuesta perdida se pide revisar los pagos antes de repetir |
| El precio de venta siempre a la vista | `TicketCard` lo exige como prop (BR-P14) |
| Privacidad entre roles | Solo vendedor; sin lecturas nuevas para el personal |

### 11.3 En qué se apartó del plan y de los HTML

Ver `VISUAL_VALIDATION.md` §8 y D-277. Lo principal: forma de pago y fecha solo con dinero en la venta (V2-D-38),
opciones de 44 px (V2-D-39) y el aviso de la etapa de la compra bajo el cliente (P02 lo necesita). Volver con texto,
como el HTML, se sustituyó por la flecha de BR-X09 (`V2-P-16`, D-278).

## 12. P02.1 Final Refinement V2.2 tal como quedó (2026-11-30, D-279)

Contrato visual: `designs/Rifas_Experience_V2_2/`. Sin migración. Decisiones: D-279 y V2-D-45..V2-D-55.

### 12.1 Checkout Layout (comprador)

| Pieza | Clase | Qué hace | Cómo reutilizarla |
|---|---|---|---|
| `buyers/checkout/CheckoutLayout.tsx`: `CheckoutLayout`, `CheckoutColumns`, `CheckoutSteps` | NEW (sustituye a `CartSteps`) | Volver, los tres pasos, título y avisos; `CheckoutColumns` pone el contenido y el resumen (300 px de 901 a 1.100; 340 después; debajo por debajo de 901) | `<CheckoutLayout back step accountDone title subtitle banner><CheckoutColumns main aside/></CheckoutLayout>`. Una vista del navegador pinta `CheckoutColumns` ella misma |
| `buyers/checkout/stage.ts` | NEW | `checkoutStepStates`, `parseReadyKind`, `maskEmail`, `firstNameOf`, `checkoutPaths` (lógica pura, `tests/unit/checkout-stage.test.ts`) | Las direcciones del checkout se escriben solo aquí |
| `buyers/checkout/CheckoutSelection.tsx`: `CheckoutSelectionCard`, `CheckoutTicketItem`, `CheckoutTicketLine`, `Inside` y las clases `CHECKOUT_REMOVE_CLASSES`, `CHECKOUT_LINK_CLASSES`, `CHECKOUT_FORM_CLASSES` | NEW | La rifa y el vendedor, cada boleta con sus números (formato de su rifa), **precio de venta** y «Quitar»; el aviso de no disponible junto a la boleta | Solo presenta; las filas vienen del navegador o de la cuenta |
| `buyers/checkout/CheckoutSummary.tsx` | NEW | Cuántas, el total, «Comprando como …» · «Sesión iniciada», la acción y la nota | Uno por pantalla |
| `buyers/checkout/CheckoutAccountStep.tsx` | NEW | «Tu cuenta» sin sesión: elegir, iniciar sesión, crear la cuenta, recuperar el acceso y «Revisa tu correo», con la selección al lado | Reutiliza `BuyerLoginForm`, `BuyerRegisterForm` y `BuyerRecoveryRequestForm` |
| `buyers/checkout/CheckoutPayButton.tsx` | NEW (sustituye a `CartSubmitPanel`, con su clave por intento) | «Continuar al pago»: la única acción que reserva; precio cambiado, boletas no disponibles, sesión vencida y doble toque | `submitCart({ cartId, requestKey, expectedPrice })` |
| `BuyerLoginForm` (`submitLabel`, `onForgotPassword`), `BuyerRegisterForm` (`onRegistered`; borra las contraseñas tras un error), `PayableAccounts` (`variant="checkout"`), `PaymentAccountCard` (`plain`) | EXTEND | — | — |
| `auth-actions.ts` `buyerCheckoutSessionReady` | NEW | Solo lee si hay sesión de comprador lista (`buyer_session_state`) | «Revisa tu correo» al volver a la pestaña |
| `actions.ts` `submitCart` | EXTEND | `expectedPrice` opcional → `price_changed` sin reservar | — |

**Etapas y transiciones.**

| Dónde | Sesión | Etapa | Acción | A dónde lleva |
|---|---|---|---|---|
| `/catalogo/{slug}/carrito` | No | 1 Selección | «Continuar» | `/catalogo/{slug}/carrito/cuenta` (sin reservar) |
| `/catalogo/{slug}/carrito` | Sí | — | — | pasa lo elegido a la cuenta → `/comprador/carritos?catalogo={slug}` → su selección |
| `/catalogo/{slug}/carrito/cuenta` | No | 2 Tu cuenta | Iniciar sesión | `loginBuyer` → `…/cuenta?listo=lista` |
| ídem | No | 2 Tu cuenta | Crear cuenta | `registerBuyer` (guarda lo elegido en la cuenta) → «Revisa tu correo»; el enlace → bienvenida → `…/cuenta?listo=activada` |
| `/catalogo/{slug}/carrito/cuenta` | Sí | — | — | pasa lo elegido → `/comprador/carritos/{id}?cuenta=lista|activada` |
| `/comprador/carritos/{id}` | Sí | 1 Selección (cuenta satisfecha) | «Continuar al pago» | `buyer_submit_cart` → `/comprador/solicitudes/{id}/pago` |
| `/comprador/carritos/{id}?cuenta=…` | Sí | 2 Tu cuenta (satisfecho) | «Continuar al pago» | ídem; si hay boletas no disponibles, vuelve a Selección |
| `/comprador/ingresar?next=/comprador/carritos/{id}…` | No (venció) | 2 Tu cuenta | Iniciar sesión | la selección guardada |
| `/comprador/solicitudes/{id}/pago` | Sí | 3 Pago | «Enviar comprobante por WhatsApp» | declara (`buyer_declare_payment`) → `/comprador/solicitudes/{id}` («Por confirmar», P01) |

**Momento de la reserva:** solo `buyer_submit_cart`, al pulsar «Continuar al pago». Iniciar sesión, registrarse,
activar, volver o recargar no reservan ni extienden nada. **Recuperar el contexto:** el navegador guarda la selección
y la vuelta (`local-cart.ts`); el registro la pasa a la cuenta, así que sobrevive a otro dispositivo. **Conflictos:**
disponibilidad y precio los revalida la base (y `submitCart` el precio, antes); nada se sustituye.

### 12.2 Vendedor

| Pieza | Clase | Qué cambió |
|---|---|---|
| `TaskLayout` | EXTEND | Columnas por **consulta de contenedor**: una por debajo de 784 px de contenido; 300 px hasta 979; `clamp(320px, 30 %, 400px)` desde 980; 16 px entre columnas hasta 832 y 28 después; el resumen acompaña el desplazamiento |
| `TicketAllocationCard` | EXTEND | Tres zonas: identidad (precio de venta siempre; estado de HOY en un abono); situación actual agrupada (`data-ticket-current`, solo abono); acción y resultado proyectado (`data-ticket-projected`). Grupo de dinero de 600 px como máximo; campo de 330 |
| `TicketOptionsMenu` (`payments/editor/`) | NEW | Opciones de la boleta: Popover anclado (≥ 768 px) u hoja inferior; «Editar precio», «Asignar al cliente», «Dejar pendiente», «Devolver al catálogo». Sustituye al panel expandido de P02.1 |
| `components/ui/popover.tsx` | NEW | Popover de shadcn sobre `radix-ui` |
| `PurchaseTimePanel` + `buyer-requests/time-panel.ts` | NEW | El panel temporal por etapa (`purchaseTimeInfo`, `formatRemaining`); `tests/unit/purchase-time-panel.test.ts` |
| `CustomerContext` | EXTEND | `bare` (dentro del encabezado de la compra) y `meta` («N boletas · Compra del …») |
| `SalePaymentEditor` | EXTEND | `timePanel`, `purchaseLine`, `paymentDeclared`; el menú nuevo |
| `/seller/carritos/{id}` | EXTEND | Encabezado de dos zonas (cliente / panel temporal), apiladas por debajo de 784 px de contenido; la insignia sale de `TaskHeader`; se vuelve a pedir la página al terminar el plazo de revisión |
| `lib/initials.ts` | REFACTOR | Las iniciales, compartidas por el vendedor y el checkout |

**TransactionSummary** no cambia de forma: lo que cambia es su columna (arriba). En el teléfono la acción sigue en
`MobileReviewBar`, que deja de flotar con un campo enfocado.

### 12.3 Lo que estas piezas no rompen

| Regla | Cómo |
|---|---|
| Nada reserva antes de «Continuar al pago» | Ninguna pieza del checkout llama a `buyer_submit_cart` salvo `CheckoutPayButton` |
| Sin compras duplicadas | La clave por intento de siempre; el chequeo de precio no consume la clave |
| Sin contraseñas en el carrito ni en la URL | Las vueltas solo llevan rutas y `listo`/`cuenta`; los formularios de siempre |
| No se revela si una cuenta existe | Reenviar y recuperar responden igual siempre |
| El menú no guarda | Elegir cambia el borrador; la base decide al confirmar |
| El plazo de revisión no libera | El panel lo dice; nada en el cliente libera ni cambia etapas |
| Sin migraciones | `buyer_submit_cart`, `seller_process_buyer_request` y `create_payment` intactas |

## 13. P03 tal como quedó (2026-11-30, D-280, D-281, D-282): los tres motores transversales

Tres capacidades compartidas. **Antes de construir una función nueva, comprueba si le corresponde usar alguna.**

| Motor | Dónde vive | Migración |
|---|---|---|
| Rifas Realtime Sync | `src/features/realtime/`, `src/app/api/realtime/token/` | `0094` |
| Rifas Notification Engine | `src/features/notifications/`, `src/features/push/` | `0095` |
| Rifas Help Engine | `src/features/help/` | — |

### 13.1 Auditoría: qué había y qué se hizo con ello

| Tema | Lo que había | Clase | Qué se hizo |
|---|---|---|---|
| Supabase Realtime | Encendido en la pila local, **sin usar**: ninguna tabla publicada, ningún canal | REUSE | Se usa **Broadcast en canales privados**, publicado desde la base. No se montó un servidor WebSocket |
| Refresco de pantallas | `CatalogRefreshOnFocus` (visibilidad, conexión, intervalo, instante conocido) en ocho pantallas | EXTEND | Pasa a ser `SyncScope`: hace lo mismo y además declara qué señales le importan a la pantalla |
| Datos de pantalla | Server Components; sin caché de cliente | REUSE | «Invalidar» es `router.refresh()`: vuelve a pedir **solo** la ruta abierta y conserva el estado de cliente |
| Avisos internos | `notifications` + `text.ts` + campana (`NotificationBell`, `NotificationMenu`) | EXTEND | Dos `kind` nuevos; la bandeja se vuelve una pieza compartida que recibe avisos ya redactados |
| Avisos del comprador | No existían: `notifications` exige perfil y membresía | NEW dentro del dominio | `buyer_notifications`, con la misma forma, el mismo módulo de textos y la misma bandeja |
| Push | `push_subscriptions`, `push_outbox`, despachador con reintentos | REUSE | Los avisos nuevos del personal y del vendedor se encolan igual. **El push del comprador no se construyó** (I-233) |
| Recordatorios | `process_due_payment_reviews` (cron, cada 5 min), `process_due_payment_reminders` | REUSE (patrón) | Dos tareas nuevas con el mismo patrón; la existente no se tocó |
| Ayuda | `ContextualHelpToggle` (privado en `TaskLayout`), `PurchaseHelp`, `features/tour` | EXTEND | `HelpToggle` es el mismo patrón, ahora alimentado por un registro; `features/tour` sigue igual |
| Vencimiento de reservas | Se decide en cada lectura; ningún trabajo lo cerraba | EXTEND | Un trabajo **marca** la compra vencida para avisar y publicar. Vencer se sigue decidiendo en cada lectura |

### 13.2 Realtime Sync

**Elección técnica: Supabase Realtime, Broadcast, canal privado, publicado por disparadores.**

| Alternativa | Por qué no |
|---|---|
| Postgres Changes (publicar tablas) | Envía **filas**: nombres, importes y teléfonos por el canal. Y evalúa RLS por cada cambio y cada suscriptor |
| Broadcast desde el navegador o desde las Server Actions | El cliente sería quien dice qué cambió; y las escrituras que no pasan por una acción (cron, RPC directa) no avisarían |
| Servidor WebSocket propio | Infraestructura nueva para lo que la plataforma ya da |
| Sondeo | Carga constante y latencia de segundos |

**Flujo.**

```
operación → RPC / transacción de siempre → COMMIT
        └→ disparador AFTER  → sync_emit → realtime.send (misma transacción)
                                            └→ Realtime entrega tras el COMMIT
navegador: RealtimeSyncProvider → SyncCoordinator → router.refresh()
                                            └→ el servidor relee con la sesión y la RLS de siempre
```

**Contrato de la señal** (`src/features/realtime/contract.ts`; evento Broadcast `sync`):

| Campo | Contenido |
|---|---|
| `id` | UUID de la señal; sirve para descartar una repetida |
| `v` | Versión del contrato (`1`) |
| `type` | `{entidad}.changed` |
| `entity` | `purchase` · `payment` · `ticket` · `notification` · `access` |
| `entity_id` | Una pista del registro, o `null` cuando son muchos. **No autoriza nada** |
| `at` | Cuándo la publicó la base. Informativo: el orden no decide nada |

Nada más viaja. Ni nombres, ni importes, ni estados.

**Canales.**

| Canal | Quién lo escucha | Autorización (`sync_can_listen`, en la base) |
|---|---|---|
| `sync:user:{auth.uid}` | Esa persona, en sus pestañas y dispositivos | El canal lleva SU `auth.uid()` y su acceso sigue vigente (membresía y perfil activos, o cuenta de comprador) |
| `sync:catalog:{slug}` | Quien mira un catálogo publicado | Existe un catálogo publicado con ese enlace |

**Matriz de eventos** (qué tabla publica, a quién y como qué entidad):

| Hecho | Disparador sobre | Vendedor | Comprador | Catálogo |
|---|---|---|---|---|
| Compra iniciada | `buyer_requests` (insert) | `purchase`, `notification`, `ticket` | `purchase` | `ticket` |
| Pago declarado / reenviado | `buyer_requests`, `buyer_payment_reports` | `purchase`, `notification` | `purchase` | — |
| Venta confirmada, parcial o sin abono | `buyer_requests`, `buyer_purchases`, `tickets`, `payments` | `purchase`, `ticket`, `payment` | `purchase`, `ticket`, `payment`, `notification` | `ticket` |
| Abono registrado / último saldo | `payments`, `payment_allocations` | `payment` | `payment`, `notification` | — |
| Pago no encontrado | `buyer_requests` | `purchase` | `purchase`, `notification` | — |
| Reserva vencida sin pago | `buyer_requests` (marca del cron) | `purchase` | `purchase`, `notification` | `ticket` |
| Plazo de revisión terminado | `buyer_requests` (marca del cron) | `purchase`, `notification` | `purchase` | — |
| Compra cancelada | `buyer_requests`, `ticket_holds` | `purchase`, `notification`, `ticket` | `purchase` | `ticket` |
| Devolución de una boleta | `buyer_requests`, `ticket_holds`, `tickets` | `purchase`, `ticket` | `purchase`, `notification` | `ticket` |
| Boleta vendida, liberada, reasignada, apartada | `tickets`, `ticket_holds` | `ticket` | `ticket` (si es suya) | `ticket` |
| Aviso nuevo o leído | `notifications`, `buyer_notifications` | `notification` | `notification` | — |
| Vendedor suspendido, desactivado o con otro rol | `memberships` | `access` | — | — |

**Qué escucha cada pantalla.**

| Pantalla | Entidades |
|---|---|
| Armazón del vendedor (campana, contador de «Ventas pendientes») | `notification`, `access`, `purchase` |
| Armazón del personal | `notification`, `access` |
| Armazón del comprador (campana) | `notification`, `access` |
| Vendedor: «Ventas pendientes» y «Confirmar venta» | `purchase`, `payment` |
| Vendedor: «Mis boletas», «Mis clientes», panel | `ticket`, `payment` |
| Vendedor: «Mis pagos», «Registrar abono» | `payment` |
| Vendedor: inventario común | `ticket` |
| Comprador: «Mis boletas», detalle de compra, detalle de boleta, abono | `purchase`, `payment`, `ticket` |
| Comprador: «Realiza tu pago» | `purchase` |
| Catálogo publicado | `ticket` (canal del catálogo) |

**Piezas.**

| Pieza | Qué hace |
|---|---|
| `sync_emit`, `sync_emit_user`, `sync_emit_buyer`, `sync_emit_catalog` (SQL) | Publican. Una señal por canal, entidad e id **por transacción**; nunca lanzan |
| `sync_can_listen`, política `rifas_sync_listen` (SQL) | Autorizan la escucha. No hay política de escritura: ningún navegador publica |
| `GET /api/realtime/token` | El token vigente de la sesión, verificada antes contra Auth. Sin parámetros |
| `RealtimeSyncProvider` | Una conexión por portal; se une a los canales; al unirse pide lo publicado desde que el servidor leyó la pantalla (**replay** desde `readAt`, D-283); revalida al reconectar, al volver a la pestaña, al recuperar la conexión y al volver con «Atrás»; sondeo cada 30 s **solo** con el canal caído. **Sin conexión no pide nada** (`canRefresh`): lo pendiente se pide al volver |
| `SyncCoordinator` (puro, probado) | Descarta repetidas, ignora lo que nadie escucha, junta ráfagas en un refresco (120 ms; mínimo 800 ms entre dos), respeta borradores |
| `SyncScope` | La pantalla declara sus entidades; conserva `intervalMs` y `refreshAt` |
| `SyncDraftNotice`, `useSyncHold` | Con algo escrito, nada se actualiza solo: se avisa y la persona decide |

**Recuperación.** Ninguna señal trae un estado, así que perder una, recibirla dos veces o fuera de orden da lo mismo:
como mucho se relee una vez de más. Lo que pasó sin conexión se recupera al volver, sin haber recibido la señal.

**Dos reglas de la revisión de P03 (D-283, V2-D-72 y V2-D-73).**

| Regla | Por qué | Prueba |
|---|---|---|
| Al unirse, el canal pide las señales publicadas **desde que el servidor empezó a leer la pantalla**: `syncReadAt()` en el layout —antes de cualquier lectura, también la del contador— → `readAt` del proveedor → `syncChannelConfig(readAt)` (Broadcast **replay**, `limit` 25) | Lo confirmado entre la lectura del servidor y la unión no llegaba por el canal. El replay solo hace releer si **hubo** algo: releer en cada unión se probó y se descartó porque añadía consultas redundantes (10 fallos de `busqueda-*`, I-199, I-200). Hora del servidor, no del teléfono: la base pone la hora a cada señal en la misma infraestructura | E2E RT25 (falla sin la regla: la pantalla se queda en «Por confirmar»); unitarias de `syncChannelConfig`; sonda de replay contra QA |
| **Sin conexión no se pide la pantalla** (`canRefresh` del coordinador, `navigator.onLine`): lo pendiente se guarda y `revalidate()` lo pide al volver; «Actualizar ahora» tampoco recarga | Next convierte un `router.refresh()` fallido en una recarga completa, que sin conexión deja la página en blanco o en «Sin conexión» y saca a la persona de lo que tenía abierto | E2E RT12; unitarias |

**Lo que la señal no puede hacer con el dinero.** Tres capas, comprobadas: (1) `realtime.send` atrapa sus propios errores y `sync_emit` añade otra; si publicar falla **dentro** de la transacción, la operación se guarda igual (prueba de base RS-09, con un fallo provocado en `realtime.messages`). (2) Un fallo de **entrega después** del commit —Realtime caído, el canal cerrado, la señal perdida— no toca lo guardado: la pantalla se pone al día al reunirse, al volver o con el sondeo (RT12, RT13). (3) Un error **fuera** de esas protecciones dentro de un disparador (en la práctica, solo de recursos de la base) deshace la transacción **entera**: la persona ve el error y no queda nada a medias, como cualquier fallo de `create_payment`. En ningún caso una operación se confirma a medias ni se pierde en silencio.

**Interruptor.** `realtimeSyncEnabled()`: el mismo `RIFAS_BUYER_PORTAL` de V2; `RIFAS_REALTIME_SYNC=off` lo apaga
solo. Apagado, o con una base sin la `0094`, la aplicación se comporta como antes de P03.

**Cómo integrar un módulo nuevo.**

0. Si montas un `RealtimeSyncProvider` nuevo, pásale `readAt={syncReadAt()}` tomado al **principio** de su layout o página, antes de leer nada.
1. ¿Sus tablas ya publican? Si no, un disparador `AFTER` que llame a `sync_emit_user` con una de las cinco
   entidades. Una entidad nueva se añade a `SYNC_ENTITIES` y a esta sección; no se inventan canales.
2. En la pantalla, `<SyncScope entities={[...]} />` (o un `layout.tsx` de segmento, como `seller/tickets`).
3. Si la pantalla tiene un formulario con borrador, `<SyncDraftNotice active={sucio} entities={[...]} kind=… />`.
4. Nunca pongas datos en la señal, ni decidas nada al recibirla, ni abras otro canal desde un componente.

### 13.3 Notification Engine

| Aviso | `kind` | Lo recibe | Canal | Lleva a | Deduplicación |
|---|---|---|---|---|---|
| Compra iniciada | `buyer_request.submitted` | Vendedor | Campana, push | La compra | Una por compra |
| Pago reportado | `buyer_request.payment_reported` | Vendedor | Campana, push | La compra | Una por compra |
| Comprobante reenviado | `buyer_request.payment_resent` | Vendedor | Campana | La compra | — |
| Abono reportado | `buyer_purchase.payment_reported` | Vendedor | Campana, push | La boleta | Una declaración abierta por boleta |
| Compra pendiente de revisar | `buyer_request.review_overdue` | Vendedor | Campana, push | La compra | Una por compra |
| Segundo recordatorio | `buyer_request.review_second_reminder` | Vendedor | Campana, push | La compra | Una por compra |
| Escalamiento por recuentos | `sales.attention_escalation` | Vendedor a cargo; si no hay, Dueño y Administradores | Campana, push | La ficha del vendedor | Una por vendedor, destinatario y día |
| Compra confirmada | `purchase.confirmed` | Comprador | Bandeja | La compra | La operación |
| Confirmación parcial | `purchase.partially_confirmed` | Comprador | Bandeja | La compra | La operación |
| Boletas devueltas | `purchase.tickets_returned` | Comprador | Bandeja | La compra | La operación |
| Pago no encontrado | `purchase.payment_not_found` | Comprador | Bandeja | La compra | La marca |
| Compra vencida | `purchase.expired` | Comprador | Bandeja | La compra | Una por compra |
| Compra cancelada | `purchase.cancelled` | Comprador | Bandeja | La compra | La operación, o una por compra |
| Abono registrado | `payment.registered` | Comprador | Bandeja | La boleta | El pago |
| Boleta pagada | `payment.ticket_paid` | Comprador | Bandeja | La boleta | El pago (sustituye a «abono registrado») |

- Los avisos del comprador salen de **disparadores** sobre lo que ya guardó la transacción de siempre
  (`buyer_request_operations`, `payments`, `buyer_requests`): `seller_process_buyer_request`, `create_payment` y
  `buyer_submit_cart` no se tocaron. Los dos primeros son diferidos: se evalúan al confirmar.
- Un aviso que falla queda como `WARNING` y no revierte nada.
- El texto vive en `notifications/text.ts`; los rótulos de la bandeja, en `notifications/menu-copy.ts`.
- La bandeja (`NotificationMenu`) recibe avisos **ya redactados** y su acción de marcar: la usan
  `NotificationBell` (interna) y `BuyerNotificationBell`.
- Un aviso nuevo con la pantalla abierta se anuncia con un aviso discreto, salvo que la persona ya esté en la
  pantalla a la que lleva.

**Un aviso nuevo:** el `kind` en la restricción (migración), su frase en `text.ts`, su destino en
`notificationHref` o `buyerNotificationHref`, su texto de teléfono en `push/messages.ts` si va al teléfono, su
**clave de deduplicación** según la regla de abajo, y una prueba que escriba la frase a mano.

#### 13.3.1 La clave de deduplicación: la identidad del ACONTECIMIENTO (I-234, D-284, `0096`)

Una clave dice **qué hecho es**, no qué tipo de aviso es. Si dos hechos legítimos distintos pueden tener la misma
clave, el segundo se pierde en silencio: eso fue I-234.

| Regla | Cómo |
|---|---|
| La clave lleva la **entidad** afectada | La compra, el pago, la boleta, el vendedor… nunca solo el tipo y el destinatario |
| Si el mismo hecho puede **repetirse** sobre la entidad, lleva lo que distingue cada vez | La operación (`buyer_request_operations.id`), el pago, el instante de la marca, el **ciclo** de revisión (`buyer_review_cycle_key(review_due_at)`), el día del escalamiento, la versión de un premio |
| Un hecho que solo ocurre una vez por entidad puede ser solo la entidad | «Vencida» y «cancelada por la salida del vendedor»: `'expired:' || compra`, `'cancelled:' || compra` |
| En `buyer_notifications` va en `dedupe_key`; en `notifications`, en un índice único parcial por `kind` | Ejemplo: `notifications_buyer_review_overdue_cycle_once (recipient_profile_id, entity_id, data->>'cycle')` |
| Repetir el **mismo** intento no debe crear otro aviso | Esa es la única tarea de la clave: chocar con el mismo hecho, nunca con otro |
| Un trabajo que **marca** algo como avisado lo hace en la misma transacción que el aviso y **solo si el aviso de ese hecho existe** | Cada fila o cada vendedor en su propia subtransacción (`begin … exception when others …`): si su aviso falla, su marca no se pone y la siguiente ejecución lo reintenta. Así ninguna marca queda sin su aviso |
| Un aviso **agrupado** se actualiza, no se descarta | El escalamiento es uno por destinatario, vendedor y día: si otra compra cruza el plazo ese día, el mismo aviso toma el recuento nuevo y vuelve a quedar sin leer; al teléfono solo si ya se había leído |
| Un aviso que dispara una operación de negocio **no** la revierte si falla | Los disparadores (`buyer_notify_*`) atrapan su error; la consistencia «marca ⇔ aviso» la garantizan los **trabajos** que marcan |
| Cada canal es independiente | La señal de Realtime sale de los disparadores de la `0094`; el envío al teléfono, de `push_outbox` solo para un aviso nuevo o que vuelve a quedar sin leer |

Revisado el 2026-12-01 en todos los tipos: los avisos de pago y de operación del comprador, el abono avisado, el pago
avisado, la compra cancelada, el segundo recordatorio, la lotería, los recordatorios de pago, las fechas de una rifa
y los premios ya identificaban su hecho. Los que no —vencida, cancelada por salida, «no encuentra tu pago», el
primer recordatorio y el escalamiento— se corrigieron en la `0096`.

### 13.4 Recordatorios y escalamiento (V2-P-13)

| Tarea | Cada | Qué hace |
|---|---|---|
| `process_due_payment_reviews` (existía) | 5 min | Primer recordatorio al vencer el plazo de revisión |
| `process_purchase_followups` | 5 min | Segundo recordatorio a las 24 h del vencimiento; escalamiento por recuentos a las 48 h |
| `process_expired_buyer_requests` | 1 min | Marca la compra vencida sin pago: avisa al comprador y publica |

Los plazos viven en `purchase_followup_policy()` y **los aprobó el dueño el 2026-12-01** (V2-P-20, D-283):

| Valor | Significado |
|---|---|
| `second_reminder_after` = 24 h | Desde `review_due_at` —el plazo de revisión **persistido de esa compra**, no una hora fija desde la declaración— hasta el segundo recordatorio al vendedor. Con una revisión de 24 h: declaración a la hora 0, primer recordatorio a la 24, segundo a la 48 |
| `escalation_after` = 48 h | Desde `review_due_at` hasta el escalamiento (hora 72 en el ejemplo) |
| `expiry_lookback` = 24 h | Cuánto se mira atrás una compra vencida sin pago para avisarla. Lo más viejo no se avisa nunca: al activar la `0095` sobre datos antiguos no salen avisos históricos en masa |
| `batch_limit` = 200 | Filas por pasada de cada tarea |

Cada compra recibe **un** segundo recordatorio y entra en **un** escalamiento; una compra resuelta sale de las dos
consultas. Nada libera boletas ni reactiva a nadie. «No encuentro el pago» da el plazo por cumplido al marcar
(`review_due_at = least(review_due_at, now())`); reenviar el comprobante abre un plazo nuevo y vuelve a dar el
**primer** recordatorio, no el segundo ni el escalamiento. Volver a abrir WhatsApp no cambia `review_due_at`.
Lo que queda por decidir (I-234 b, ciclos tras un reenvío): `PRE_PRODUCTION_PROPOSALS.md` §1.

### 13.5 Help Engine

| Nivel | Pieza | Uso |
|---|---|---|
| 1 Integrada | `HelpInline` | La frase imprescindible, siempre visible |
| 2 Bajo demanda | `HelpToggle` (en el sitio) · `HelpButton` (panel: Popover ≥ 768, hoja inferior en el teléfono) | «Ayuda» junto a lo que explica |
| 3 Tip | `HelpTip` | `when` lo decide la pantalla; se descarta; uno a la vez |
| 4 Guía | `HelpButton` con una entrada `guide` | Explicación con pasos |
| 5 Centro | `HelpCenter` en `/seller/ayuda` y `/comprador/ayuda` | Todo lo consultable de un rol |

- El **registro** es `src/features/help/registry.ts`: `id` estable, versión, rol, módulo, pantalla, componente,
  tipo, título, contenido, pasos, prioridad, frecuencia, acción relacionada, si va al centro e idioma.
- El descarte de un tip vive en `localStorage`, por persona y versión (`tips.ts`). No se envía a ningún sitio.
- `TaskSection` acepta `helpId`; el patrón visual de P02.1 no cambió.

**Una ayuda nueva:** una entrada en el registro y, si hace falta, una línea en la pantalla. El centro de ayuda la
recoge solo. Ejemplos: `TaskSection helpId="seller.sale.confirm"`; `<HelpButton screen="buyer.checkout" />`;
`<HelpTip id="seller.sale.distribute.tip" when={…} viewer={…} />`.

### 13.7 Lo que añadió el cierre de P03 (2026-12-01, D-285..D-288; desde el 2026-12-02 también en la base habitual, D-290)

Cuatro capacidades nuevas, construidas sobre las de siempre. **Antes de construir algo parecido, reutilízalas.**

| Si la función… | Usa | Pieza |
|---|---|---|
| registra un abono manual | `register_payment` (0098) con un identificador estable de `operationIdFor` (`features/payments/editor/operation-key.ts`). Nunca `create_payment` desde la API | El reintento devuelve el abono original; un abono igual en 10 minutos pide confirmación (`RFDUP`) |
| necesita una pregunta antes de guardar | La prop `question` de `ReviewDialog` | Sustituye al aviso y al pie; «Volver a editar» conserva lo escrito |
| devuelve al catálogo una boleta de una compra con el pago avisado | `seller_resolve_without_sale` (0099) y `ResolveWithoutSaleDialog` | El disparador `buyer_request_lines_guard_declared_return` lo exige a **cualquier** camino |
| avisa en el teléfono a un comprador | Un `kind` en `buyer_push_kinds()` y su texto genérico en `push/messages.ts` | El disparador de `buyer_notifications` encola uno por aviso |
| depende de quién es el dueño de un navegador | `device-owner.ts` (`reconcilePushOwner`, `releasePushBeforeLogout`) y `PushOwnerGuard` | La base protege igual: `claim_push_outbox` + `push_delivery_check` con `owner_epoch` |

**Ciclos de revisión (0097).** `buyer_requests.review_cycle` sube con cada reenvío legítimo; el segundo recordatorio es
uno por compra y ciclo (`data.cycle`, como el primero desde la 0096); desde el ciclo de `purchase_review_cycle_policy()`
el escalamiento sale sin esperar las 48 h y cuenta esa compra en el recuento.

**El diálogo «Resolver sin venta», compacto (2026-12-02, V2-D-93).** Tres zonas: la cabecera (título, boleta y
«Ayuda»), la decisión y sus campos —lo único que se desplaza— y, fijas junto a los botones, la consecuencia y el error.
Cada decisión pide solo sus campos y **una** casilla; las marcas que exige la base (`p_accounts_reviewed`,
`p_no_money`) se derivan de ella. Un diálogo financiero nuevo con decisiones parecidas sigue el mismo patrón.

**Compras protegidas de un vendedor suspendido (V2-P-15, sin implementar).** Cuando se apruebe, **no** es un módulo
ni una pieza nueva: la venta (`seller_process_buyer_request`) y la resolución (`seller_resolve_without_sale`) de
siempre, separadas en una interna que recibe al vendedor de la compra y al actor, con una capacidad solo del Dueño.
Contrato: [`V2-P-15_SPEC.md`](V2-P-15_SPEC.md).

### 13.8 V2-P-15: salida de un vendedor (2026-12-02, por la noche, D-292; **solo en QA**)

Un módulo pequeño, `src/features/sellers/handover/`, sobre los motores de siempre. El detalle, en
[`V2-P-15_SPEC.md`](V2-P-15_SPEC.md) §10.

| Capa | Pieza | Qué reutiliza |
|---|---|---|
| Entrada | `HandoverEntryCard` en la ficha del vendedor sin acceso | La ficha de siempre; solo recuentos |
| Tarea | `/owner/sellers/[sellerId]/traspaso` con `HandoverTask` | `TaskLayout`, `TaskHeader`, `TaskSection`, `TaskBackButton`, `TransactionSummary`, `ReviewDialog`, `TaskSuccess`, `Notice`, `SyncScope` |
| Paso 1 | `HandoverResolveDialog` → `seller_handover_resolve` | La venta (`seller_process_buyer_request`), «Resolver sin venta» y `register_payment`, con `acting_seller()` (V2-D-101); `HelpButton` |
| Paso 2 | `seller_handover_apply` | «Cambiar vendedor» para las sin vender; `recalc_seller_commission` y el cierre de cuentas para el dinero |
| Quien recibe | `InheritedClientNotice`, `InheritedTicketNote`, `ContactTicketsSection`; notas en `CollectionStateCard` y `TicketPaymentsCard` | Las listas de boletas del cliente, `MoneySummary`, `ClearanceReceiptField` |
| Avisos | `seller.handover_received`, `purchase.seller_changed` | Notification Engine (`notifications/text.ts`, `push/messages.ts`, `buyer_push_kinds()`) |
| Ayuda | `staff.handover.protected`, `staff.handover.transfer`, `seller.client.inherited` | Help Engine |
| Textos | `HANDOVER_COPY` e `INHERITED_COPY` en `copy.ts` | Guía de textos, Anexo A |

Lo que no hace: ninguna tabla de avisos, contabilidad, devoluciones ni transferencias nueva; ningún estado financiero
decidido en el navegador; ningún acceso del personal a la cartera del vendedor.

### 13.6 Lo que estas piezas no rompen

| Regla | Cómo |
|---|---|
| El servidor es la autoridad | Una señal no trae estado y no se puede publicar desde un navegador |
| Sin escrituras financieras al recibir una señal | El navegador solo relee |
| RLS intacta | La relectura usa la sesión de siempre; el canal se autoriza en la base |
| El personal no ve carteras | El escalamiento lleva quién y cuántas; nada más |
| Las transacciones financieras no cambian | Todo lo nuevo son disparadores `AFTER`, tablas nuevas y trabajos programados |
| Las visuales aprobadas | Sin rediseño. «Compra confirmada» añade el estado de pago de cada boleta y el saldo (V2-D-57) |
