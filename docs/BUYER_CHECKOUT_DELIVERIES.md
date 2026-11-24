# Carrito, pago externo y boleta promocional — plan de tres entregas

Fecha: 2026-11-23, America/Bogota.

Estado: **plan acordado. Las tres entregas, implementadas y probadas SOLO EN LOCAL (2026-11-23: D-267 con la `0088`,
D-268 con la `0089` y D-269 con la `0090`)**; nada publicado.
Este documento conserva el alcance entre sesiones de Claude Code y ChatGPT/Codex.
No sustituye MASTER_SPEC, BUSINESS_RULES, DECISIONS ni HANDOFF. Al implementar,
las reglas y decisiones definitivas se registran en sus documentos propietarios.
El plan no autoriza producción, push ni comenzar las tres entregas de una vez.

## 1. Punto de partida verificado

Revisión de código y documentación, sin ejecutar pruebas ni consultar producción.
Rama observada: `feature/portal-comprador`; HEAD: `36646b6`.
Cambios ajenos sin seguimiento: `DesignFix.txt`, `PublicarProduccion.txt`,
`prueba-abono.csv`. Preservarlos; comprobar Git otra vez en cada sesión.

| Pieza | Situación observada |
|---|---|
| Catálogo, carrito y autenticación | Implementados en local, D-263 a D-266. El rediseño D-266 corresponde al carrito sin sesión. |
| Registro | Correo obligatorio, confirmación y una cuenta de comprador por correo. |
| Solicitudes | Se guardan y reservan al enviarse; reserva de 15 minutos por omisión, configurable; agregar no reserva. |
| Atención del vendedor | Asignar con pago completo, abono o sin abono, devolver o dejar pendiente. Venta y abono atómicos e idempotentes. |
| Portal del comprador | Lista y detalle de sus boletas, abonos, saldos, solicitudes y cuenta. |
| Cuentas del vendedor | Ya configurables: Nequi, Daviplata, banco, Bre-B y Otros. No están conectadas al paso de pago del comprador. |
| Imágenes semanales | Renderizado, vista previa, descarga, compartir y mensaje configurable existentes. Son reutilizables, pero no un sistema de plantillas de boletas. |
| Boleta promocional | Maqueta aprobada; no implementada. |
| Producción | Según documentación, portal apagado; I-219 sigue abierto. No verificado remotamente en esta revisión. |

Referencias: HANDOFF §1, PHASE_STATUS, ARCHITECTURE §6.1 y §8.25,
BUSINESS_RULES BR-Y01..BR-Y30, DECISIONS D-263..D-266.

## 2. Recorrido acordado

1. Elegir boletas, revisar carrito e ingresar o registrarse.
2. Enviar solicitud: la base valida disponibilidad y guarda la reserva.
3. En el último paso, ya con solicitud guardada, consultar las cuentas del vendedor
   y copiar el dato necesario para pagar por fuera de la plataforma.
4. Contactar al vendedor por WhatsApp con la referencia; el cliente puede enviarle
   su comprobante por ese canal. No habrá carga de comprobantes en esta entrega.
5. El vendedor verifica el dinero y confirma la asignación y el abono en el sistema.
6. Tras guardarse, el sistema prepara la imagen promocional y el mensaje.
7. El vendedor revisa, edita el texto si quiere y comparte al WhatsApp del cliente.
8. El cliente usa el enlace del mensaje para iniciar sesión y consultar todo el detalle.

Copiar datos, abrir WhatsApp, generar una imagen o compartirla no registra un pago,
no confirma recepción del mensaje y no marca la entrega del paz y salvo existente.

## 3. Diseño y lógica aprobados para la imagen

Referencia de la primera maqueta:
[Boleta promocional v1](design/boleta-promocional-v1-maqueta.png).

Es una maqueta con números y cantidad de ejemplo, no un archivo para enviar a clientes.

- Premio mayor e ilustraciones protagonistas, identidad morada/oscura con acentos vivos.
- Nombre de la rifa y premios diarios/semanales solo cuando correspondan a su configuración.
- Hasta tres boletas; cada una conserva todos los números que defina su rifa, sus nombres
  y ceros. Diario/Semanal es el ejemplo, no una estructura obligatoria para todas las rifas.
- Una o dos boletas adaptan la composición sin casillas vacías.
- Con más de tres: indicar claramente cuántas se muestran y cuántas faltan; dirigir al
  enlace adjunto al mensaje. Para 5, 10 o 50 sigue siendo una sola imagen por cliente y rifa.
- No mostrar precios, pagos, abonos, saldos ni estados financieros en la imagen.
- No presentar como compradas las líneas pendientes, devueltas ni compras que ya no son suyas.
- El portal conserva la información financiera y el listado completo.
- No prometer un premio ganado ni participación habilitada sin cumplir las reglas existentes.
- Los números se componen desde datos reales; no se regeneran con IA por compra.
- PDF y paginación de afiches quedan fuera de estas tres entregas: la última decisión
  del usuario es una imagen más enlace al portal.

## 4. Entrega 1 — cuentas de pago al finalizar la solicitud

> **Implementada el 2026-11-23, solo en local** (D-267, migración `0088`, BR-Y31 y BR-Y32). Resultado, decisiones y
> pruebas: [DECISIONS D-267](DECISIONS.md), [TEST_RESULTS «D-267»](TEST_RESULTS.md) y [HANDOFF §1.a](HANDOFF.md).
> Lo que esta entrega deja fuera a propósito —cuentas en una solicitud atendida en parte, pagar un saldo desde
> «Mis boletas»— está en I-220 (8). Sin push, despliegue ni producción.

### 4.1 Objetivo y límite

Un comprador autenticado que acaba de enviar una solicitud puede identificar al vendedor,
ver sus cuentas activas, copiar el dato de destino y contactarlo. Puede volver después al
detalle de esa solicitud. No se implementan imágenes, plantillas ni nuevos registros de pago.

Ubicación principal: `/comprador/solicitudes/[requestId]`, destino actual tras enviar el carrito.
El bloque no depende de `?enviada=1`: ese parámetro puede controlar el aviso inicial, pero no
el acceso a las cuentas ni la autorización. No se muestran instrucciones de transferencia en
el carrito anónimo ni antes de guardar la solicitud. No se añade otra confirmación para enviarla.

### 4.2 Presentación y acciones

- Encabezado claro: «Cómo pagar», con vendedor y referencia reconocibles.
- Mantener visible la reserva y explicar que el vendedor confirma el dinero recibido.
- Cuentas activas en el orden configurado por el vendedor; no elegir una por defecto
  con radio/select porque aquí no se registra un método de pago.
- Cada tarjeta muestra destino y titular. Banco: banco, tipo, número y titular.
  Nequi/Daviplata: celular y titular. Bre-B: llave y titular. Otros: identificador y titular.
- Acción específica: «Copiar celular», «Copiar número de cuenta», «Copiar llave» o
  «Copiar identificador». Copiar únicamente el destino, sin titular ni texto explicativo.
- Preservar los datos guardados, incluidos ceros, símbolos y mayúsculas; no normalizar
  llaves ni inventar prefijos. Si se aplica formato visual, separar presentación de valor copiado
  y seguir las reglas existentes. No añadir nuevas reglas de teléfono en esta tarea.
- Confirmación de copia solo después del éxito. Si falla el portapapeles, conservar un
  dato seleccionable y explicar cómo copiarlo manualmente. No usar un toast de éxito falso.
- Contacto con el vendedor reutiliza su WhatsApp y la referencia de la solicitud.
  Mensaje neutral; no afirmar «ya pagué» por copiar un dato o abrir el chat.
- Sin botón que marque «Pagado» o registre transferencias por parte del comprador.
- Evitar botones de contacto duplicados en la misma pantalla. Un CTA principal coherente.

Textos orientativos, sujetos a UX_COPY_GUIDELINES: «Copia el dato de la cuenta que prefieras.
El pago se hace por fuera de esta plataforma. El vendedor confirmará cuando lo reciba».
No afirmar que una transferencia puede revertirse ni que la reserva espera a que llegue el dinero.

### 4.3 Estados y decisiones de UX para esta entrega

Estas son decisiones de implementación propuestas para cumplir el alcance; registrarlas en
DECISIONS/BUSINESS_RULES al implementarlas, sin presentarlas como comportamiento ya existente.

| Situación | Comportamiento requerido |
|---|---|
| Solicitud nueva con reserva vigente | Cuentas y copia disponibles, plazo y referencia visibles. |
| Sin cuentas activas | Mensaje específico y contacto con el vendedor. La solicitud se conserva. |
| Error al consultar cuentas | Error recuperable y reintento; no confundir con «no hay cuentas». No reenviar la solicitud. |
| Reserva vencida con líneas pendientes | Priorizar «Confirma la disponibilidad con el vendedor antes de pagar». No mantener una invitación directa a transferir ni los botones de copia del bloque de pago inicial. |
| Vence mientras la pantalla sigue abierta | Cambiar el bloque y sus acciones sin necesitar recarga manual; usar el reloj sincronizado del proyecto, no otro temporizador independiente. |
| Solicitud atendida parcialmente | Explicar que parte fue atendida y enlazar al detalle. No usar precio × cantidad original como deuda actual. Para esta primera versión, priorizar consulta/contacto antes de indicar una transferencia conjunta. |
| Todas las líneas atendidas | Sustituir las instrucciones de pago inicial por acceso a las compras que correspondan y contacto. «Finalizada» no significa pagada. Si todas fueron devueltas, no ofrecer pagar por ellas. |
| Cuenta editada, archivada o reordenada | La siguiente lectura real refleja las cuentas activas vigentes. No congelarlas en la solicitud ni prometer actualización bancaria en tiempo real. |
| Vendedor inactivo o canal cerrado | Respetar las reglas de actividad existentes; no proponer pagos nuevos por defecto. Mantener el historial permitido y orientar al contacto disponible. |
| Sin WhatsApp válido/configurado | No fabricar enlaces ni números; explicar la ausencia y mantener acceso al detalle. |
| Solicitud ajena o inexistente | Mismo comportamiento de no disponible, sin revelar vendedor ni cuentas. |

Al regresar del banco o de otra pestaña, actualizar el contexto de solicitud/cuentas con el
patrón existente o una revalidación acotada. No introducir polling permanente ni una nueva capa
general de fetch. No extender reservas. El frontend orienta: no puede impedir pagos en un banco
externo ni garantizar que los datos copiados antes sigan vigentes.

No construir un saldo agregado nuevo para este bloque. La información financiera sigue siendo
autoritativa en PostgreSQL y accesible en las compras existentes. Respetar precios reales y rebajas.

### 4.4 Acceso y datos

Hoy `listPaymentAccounts` es exclusiva del vendedor; no basta con llamarla desde una página
del comprador. Implementar una lectura acotada conforme al patrón del portal:

- Resolver comprador desde su sesión y comprobar cuenta activa, correo confirmado y los
  interruptores existentes del portal.
- Recibir el identificador de solicitud, comprobar que pertenece a ese comprador y resolver
  vendedor/organización desde esa solicitud. Nunca confiar en sellerId/orgId enviados por cliente.
- Devolver solo los campos necesarios de cuentas activas. El alias interno `label` no debe salir
  en la respuesta al navegador ni en el HTML, aunque se oculte visualmente.
- No abrir SELECT general sobre `seller_payment_accounts` a compradores. Conservar la
  privacidad de la cartera y la política actual para vendedores.
- Reutilizar o extender consultas/RPC si encaja; si hace falta una nueva RPC, privilegios
  explícitos, `search_path` seguro, validación de actor y pruebas de aislamiento según el proyecto.
- No usar service role como atajo para saltarse la autorización de lectura del comprador.
- Evitar caché pública o compartida entre compradores. El error de datos no se convierte en lista vacía.
- No aceptar id de cuenta suelto como mecanismo para enumerar cuentas de vendedores.
- Cambios de base mediante migración nueva con el número libre comprobado, nunca modificar
  `0085` ni `0087`. Regenerar tipos y ajustar matrices/allowlists de funciones cuando corresponda.

### 4.5 Reutilización a investigar antes de crear

- `src/features/buyers/queries.ts`, `copy.ts`, `actions.ts`, `session.ts`.
- `src/features/buyers/components/CartSubmitPanel.tsx`.
- `src/app/(comprador)/comprador/(portal)/solicitudes/[requestId]/page.tsx`.
- `src/features/buyers/components/RequestWhatsappButton.tsx`, `ReservationCountdown.tsx`.
- `src/features/inventory/components/use-now` y reglas de reserva existentes.
- `src/features/payment-accounts/{accounts,queries,schemas}.ts`.
- `src/features/catalog/use-clipboard.ts` y componentes compartidos de feedback.
- `buyer_request_detail`, `require_buyer` y permisos de cuentas en migraciones reales.
- `tests/db/buyer-portal.test.ts`, `payment-accounts-reminders.test.ts`,
  `payment-account-identifiers.test.ts`, E2E del comprador y guardas de funciones.

No introducir una capa services/repositories, ni duplicar los formularios de cuentas del vendedor.

### 4.6 Pruebas y aceptación

- Cinco tipos de cuenta, varias cuentas, orden, titular, texto largo, ceros y llaves con símbolos.
- Copiar valor exacto, éxito y fallo del portapapeles, teclado, nombres accesibles y anuncio de copia.
- Sin cuentas, cuentas archivadas y error de consulta como tres casos distintos.
- Pantalla a 320 px, móvil habitual y escritorio; controles de al menos 44 × 44 px,
  foco visible, sin desbordamientos y sin truncar el destino de pago necesario.
- Solicitud vigente, vencida al abrir y que vence durante la visita; retorno de otra pestaña.
- Atención parcial, total, devoluciones y solicitud atendida con saldo pendiente sin falsa etiqueta «pagada».
- Acceso por URL directa sin `enviada=1`; login conserva el destino permitido.
- Dos compradores, dos vendedores y organizaciones distintas: ninguna lectura cruzada.
- Sin sesión, correo sin confirmar, cuenta inactiva, portal apagado y manipulación de IDs.
- Alias interno ausente del payload; lectura directa de la tabla sigue sin abrirse a compradores.
- Copiar, reintentar y abrir contacto no crean pagos, solicitudes, ventas ni reservas adicionales.
- Regresión de las cuentas del vendedor, registro, carrito y atención de solicitudes existentes.

Antes de pruebas que reseteen la base, proteger los datos locales de revisión. Usar entorno local
aislado si es posible; si se emplea respaldo/restauración, comprobar que puede restaurarse, incluir
lo necesario de Auth y verificar el resultado. No ejecutar reset sobre datos del dueño sin protección.
Seguir el arranque y verificaciones del repositorio en esa base segura: Supabase local, db:reset,
seed:local, test:db, verify y E2E. Resembrar antes de E2E: test:db deja datos de volumen.

Registrar resultados reales y fallos investigados. Una comprobación de layout no sustituye pruebas
con un lector de pantalla o un teléfono real; indicar lo no probado. Actualizar documentos afectados,
HANDOFF/PHASE_STATUS y este plan con enlaces a evidencia. Commit local únicamente de la entrega.

### 4.7 Fuera de alcance

Pasarela, confirmación bancaria automática, carga de comprobantes, nuevos estados financieros,
cambios del plazo de reserva o políticas de asignación, cambios de registro/permisos internos,
rediseño completo del portal, plantillas/imágenes, envío vendedor→cliente, PDF, campañas,
producción y cierre automático de I-219/I-220.

## 5. Entrega 2 — plantilla promocional funcional y editable

> **Implementada el 2026-11-23, solo en local** (D-268, migración `0089`, BR-Y33..BR-Y40). Resultado, decisiones y
> pruebas: [DECISIONS D-268](DECISIONS.md), [TEST_RESULTS «D-268»](TEST_RESULTS.md) y [HANDOFF §1.a](HANDOFF.md).
> **La imagen real la prepara el vendedor del cliente**, no el Dueño: el personal no ve la cartera (D-198, Decisión 1
> de D-268), y **el dueño confirmó mantenerlo** al revisar la entrega (2026-11-23, BR-Y38). El Dueño gestiona la plantilla y la previsualiza con datos de ejemplo. Lo que queda fuera, en I-223. Sin
> push, despliegue ni producción.

Estado original: pendiente; necesitaba una sesión e instrucción propias después de revisar Entrega 1.

- Convertir la maqueta aprobada en composición reutilizable, separando arte, contenido de rifa
  y datos variables. Conservar el motor existente de imágenes donde sea viable.
- Primera plantilla activa y soporte de versiones/variantes, con selección por rifa.
- Gestión sencilla para el Dueño: duplicar, cambiar imágenes/textos permitidos, previsualizar
  y activar. Delimitar permisos administrativos existentes antes de abrir la edición a otros roles.
- No construir un editor libre de arrastrar elementos. Los cambios estructurales pueden ser
  nuevas variantes; la primera interfaz edita campos y recursos definidos.
- Conservar versiones anteriores; cambiar la activa afecta nuevas generaciones, no imágenes
  ya enviadas. No mezclar plantillas entre organizaciones.
- Probar 1, 2, 3, 5, 10 y 50 boletas; rifas de uno/dos números; ceros; nombres largos;
  categorías de premios ausentes; recursos faltantes; datos ficticios y reales diferenciados.
- Definir orden estable de las tres boletas visibles y alcance exacto de la selección.
- Cierre: imagen funcional con datos autorizados, vista previa/descarga, plantilla administrable
  dentro del alcance acordado y pruebas. La integración tras confirmar y el envío pertenecen a Entrega 3.

## 6. Entrega 3 — confirmar, generar y compartir

Estado: **implementada y probada solo en local** (2026-11-23, D-269, `0090`, BR-Y41..BR-Y45). Lo que se encargó en
detalle está en D-269 («Qué se encargó y cómo quedó»); lo que no se pudo verificar —un teléfono y WhatsApp de verdad—,
en I-223 y en los pasos de `TESTING.md` §4.23.

- Tras confirmación exitosa del vendedor, preparar imagen y texto para las boletas realmente
  asignadas. Confirmar operación y generar imagen son pasos separados: fallar la imagen no
  revierte ni repite el pago; regenerar/recompartir no modifica el negocio.
- Reutilizar `RequestLinesProcessor` y operaciones existentes; no un segundo flujo de cobro.
- Vista previa con cliente/destinatario y alcance claros, texto predeterminado y edición
  opcional para ese envío; restaurar texto predeterminado. Enlace generado separado del texto
  editable para no perder el acceso al portal. Persistir una preferencia global del vendedor
  solo si se incorpora expresamente al alcance de esa sesión.
- Enlace protegido a las compras del contexto correcto; el login conserva el destino y no
  concede acceso por conocer el enlace. No usar enlace público como credencial de la cuenta.
- Prioridad a compartir imagen y texto juntos donde funcione. Alternativa: descargar imagen,
  copiar mensaje y abrir chat del cliente. Validar integración real en dispositivos disponibles.
- Web Share no garantiza destinatario ni entrega. Un enlace `wa.me` precarga texto pero no
  adjunta el archivo. No prometer envío automático ni instalar integración de WhatsApp Business.
- Si falta celular, ofrecer descarga/copia y explicarlo; no inventar destinatario.
- Revisión de boletas aún propias antes de nueva generación; atención parcial, reventa,
  devolución, pago posterior y reintentos sin duplicaciones.
- Cierre: recorrido completo desde carrito a portal a través del mensaje; pruebas funcionales,
  aislamiento y verificación manual disponible; limitaciones de dispositivos explícitas.

## 7. Orden, continuidad y publicación

| Entrega | Estado actual | Evidencia de cierre |
|---|---|---|
| 1. Cuentas de pago | **Implementada y probada solo en local** (2026-11-23, D-267, `0088`); sin publicar | [TEST_RESULTS «D-267»](TEST_RESULTS.md): `verify`, `test:db`, BP-01..BP-16, unitarias y E2E; pendientes en HANDOFF §1.a |
| 2. Plantilla | **Implementada y probada solo en local** (2026-11-23, D-268, `0089`); sin publicar | [TEST_RESULTS «D-268»](TEST_RESULTS.md): `verify`, `test:db`, PP-01..PP-20, unitarias, E2E y la comparación con la maqueta; pendientes en HANDOFF §1.a e I-223 |
| 3. Compartir | **Implementada y probada solo en local** (2026-11-23, D-269, `0090`); sin publicar | [TEST_RESULTS «D-269»](TEST_RESULTS.md): `verify`, `test:db`, CPS-01..CPS-07, unitarias y E2E (escritorio y teléfono, con un doble de `navigator.share`); **sin probar en un teléfono ni en WhatsApp reales**; pendientes en HANDOFF §1.a e I-223 |

Cada sesión empieza leyendo este plan, HANDOFF, PHASE_STATUS, Git y el informe anterior.
Comparar con el código: un commit no demuestra por sí solo que se cumplieron todos los criterios.
Registrar al terminar: resultado, commits, migraciones, pruebas, pendientes, revisión manual y
siguiente entrega. No comenzar la siguiente automáticamente ni inventar fases del plan original.

Para abrir otra sesión de ChatGPT/Codex:

> Estamos trabajando en D:\Claude\Personal\Rifas. Lee AGENTS.md,
> docs/BUYER_CHECKOUT_DELIVERIES.md, HANDOFF y PHASE_STATUS, y comprueba Git.
> Revisa el informe de Claude de la entrega anterior que adjunto. Contrasta qué quedó
> implementado y probado. Prepara el prompt detallado de la entrega [2 o 3] sin implementarla
> todavía. Mantén las decisiones aprobadas de la boleta y no amplíes el alcance.

No declarar producción actualizada por completar trabajo local. La habilitación requiere el
procedimiento del repositorio y resolver los pendientes aplicables, incluido I-219; es otra tarea.

## 8. Referencias para la integración de compartir

- [MDN: Navigator.share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share).
- [WhatsApp: chat con mensaje precargado](https://faq.whatsapp.com/5913398998672934).
- Código existente: `src/features/weekly-results/share.ts` y componentes de su directorio.

## 9. Registro de este documento

- 2026-11-23: plan y referencia visual guardados por encargo del usuario; sin cambios
  funcionales, migración, pruebas de aplicación, push ni despliegue. La primera entrega
  se implementará con el prompt preparado para Claude; este registro no acredita su cierre.
- 2026-11-23, más tarde: **Entrega 1 implementada solo en local** por Claude (D-267, `0088`, BR-Y31, BR-Y32),
  con sus pruebas y documentos; commit local sin push. Las entregas 2 y 3 siguen pendientes y necesitan su sesión.
  No se verificó en un teléfono físico ni con un lector de pantalla real.
- 2026-11-23, después: **Entrega 2 implementada solo en local** por Claude (D-268, `0089`, BR-Y33..BR-Y40): plantilla
  versionada por rifa, gestión del Dueño con vista previa de ejemplo y afiche real preparado por el vendedor del
  cliente. Commit local sin push. La Entrega 3 sigue pendiente y necesita su sesión.
- 2026-11-23, al final: **Entrega 3 implementada solo en local** por Claude (D-269, `0090`, BR-Y41..BR-Y45): después de
  confirmar, lo guardado y «Preparar para compartir»; la misma vista en la ficha; el mensaje con el enlace al portal
  y el ingreso que conserva sus filtros (I-220 punto 9). Commit local sin push. **No se probó en un teléfono ni en
  WhatsApp de verdad.** Publicar sigue sin autorizar (I-219).
