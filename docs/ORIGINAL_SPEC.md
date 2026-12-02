# ESPECIFICACIÓN FUNCIONAL ORIGINAL — `CLAUDE.md` §4 a §25

Las secciones 4 a 25 del prompt maestro, **sin un cambio**, con sus notas de ampliación y corrección (D-291,
2026-12-02). Salieron de `CLAUDE.md` para que no se carguen en cada turno; `CLAUDE.md` conserva su número y su
título, y las invariantes que no se negocian. Las reglas vigentes que las amplían o sustituyen están en
`BUSINESS_RULES.md` (`BR-*`) y `DECISIONS.md` (`D-*`), según la jerarquía de `CLAUDE.md` §36.1.

---

# 4. OBJETIVO DEL PRODUCTO

La aplicación debe permitir administrar:

* Organizaciones.
* Rifas.
* Dueños.
* Administradores.
* Vendedores.
* Clientes.
* Boletas.
* Números diarios.
* Números semanales.
* Asignaciones.
* Ventas.
* Abonos.
* Pagos completos.
* Saldos.
* Historiales.
* Reportes.
* Auditoría.

Debe existir una sola página de autenticación.

Después del login:

* Owner y Admin ingresan al portal administrativo.
* Seller ingresa al portal de vendedor.

> **Ampliado el 2026-10-26 (D-263, BR-Y01, solo en local y apagado por omisión).** Las cuentas de **comprador**, que no
> son internas, tienen su propia entrada (`/comprador/ingresar`) y su portal. El personal y los vendedores siguen
> entrando solo por `/login`.

---

# 5. STACK DEL PROYECTO

Utiliza versiones estables y mutuamente compatibles de:

* Next.js con App Router.
* TypeScript con modo estricto.
* React.
* Supabase.
* PostgreSQL.
* Supabase Auth.
* Supabase Row Level Security.
* Tailwind CSS.
* shadcn/ui.
* React Hook Form.
* Zod.
* TanStack Table.
* Una librería estable para fechas.
* Vitest o una herramienta equivalente para pruebas unitarias.
* Playwright para pruebas end-to-end.

La aplicación debe poder desplegarse en:

* Vercel.
* Supabase.

No utilices versiones experimentales o prerelease sin una razón documentada.

---

# 6. CONFIGURACIÓN REGIONAL

La aplicación debe utilizar:

* Idioma de interfaz: español.
* Zona horaria: `America/Bogota`.
* Moneda: COP.
* Formato monetario colombiano.
* Precio predeterminado de boleta: `$120.000 COP`.
* Valor interno predeterminado: `120000`.

> **Corregido el 2026-08-15 (D-098, BR-P01).** Este documento decía `$100.000` desde el principio y
> esa cifra **nunca fue la correcta**. No fue una subida de precio: se corrigió el dato, incluidas las
> boletas ya vendidas, sin tocar un solo peso de los pagos registrados. Si vas a escribir una cifra de
> precio, léela de `raffles.ticket_price`; la única constante de la aplicación es
> `DEFAULT_TICKET_PRICE` y solo rellena el formulario de una rifa nueva.

Guarda los valores monetarios como enteros en pesos colombianos.

No utilices números de punto flotante para dinero.

Ejemplo de presentación:

* `$0`
* `$25.000`
* `$120.000`

---

# 7. MODELO MULTIORGANIZACIÓN

Debe existir una tabla `organizations`.

Todas las entidades de negocio deben estar asociadas directa o indirectamente a una organización.

Ningún usuario puede acceder a registros de una organización diferente.

Aunque inicialmente exista una sola empresa, la arquitectura debe soportar múltiples organizaciones.

---

# 8. ROLES

## Owner

Puede:

* Administrar toda la organización.
* Crear administradores.
* Crear vendedores.
* Crear rifas.
* Crear boletas.
* Asignar boletas.
* Aprobar boletas.
* Consultar todos los clientes.
* Consultar todos los pagos.
* Anular pagos.
* Consultar reportes.
* Configurar la organización.

## Admin

Puede realizar las operaciones administrativas del Owner, excepto:

* Eliminar al Owner.
* Desactivar al Owner.
* Convertirse a sí mismo en Owner.
* Cambiar la propiedad de la organización.
* Modificar funciones exclusivas del Owner.

## Seller

Puede acceder únicamente a:

* Sus propias boletas.
* Sus propios clientes.
* Sus propias ventas.
* Sus propios pagos.
* Sus propios indicadores.

Un vendedor nunca puede acceder a la información de otro vendedor mediante:

* La interfaz.
* Modificación de URL.
* Manipulación de IDs.
* Requests directos.
* API.
* Cliente Supabase.

Esta regla debe protegerse con RLS y validaciones del servidor.

---

# 9. USUARIOS Y AUTENTICACIÓN

Los usuarios deben autenticarse mediante email y contraseña.

Cada usuario debe tener:

* Nombre.
* Alias opcional.
* Teléfono.
* Email.
* Rol.
* Organización.
* Estado activo o inactivo.
* Fecha de creación.

Owner y Admin pueden crear vendedores y administradores.

Debe existir un proceso seguro de:

* Invitación.
* Contraseña temporal.
* Recuperación de contraseña.
* Cambio de contraseña.

Un usuario inactivo no puede ingresar ni usar sesiones anteriores para continuar operando.

Después del login:

* Owner y Admin: `/owner/dashboard`
* Seller: `/seller/dashboard`

---

# 10. RIFAS

Debe existir la entidad `raffles`.

Campos mínimos:

* `id`
* `organization_id`
* `name`
* `description`
* `ticket_price`
* `currency`
* `start_date`
* `end_date`
* `status`
* `allow_seller_ticket_creation`
* `created_by`
* `created_at`
* `updated_at`

Estados:

* `draft`
* `active`
* `closed`
* `cancelled`

Reglas:

* Una organización puede tener varias rifas.
* Las boletas pertenecen a una rifa específica.
* Los reportes deben poder filtrarse por rifa.
* Una rifa nueva utiliza como valor predeterminado `$120.000 COP`.
* Owner o Admin puede definir un precio diferente para una futura rifa.
* El precio de boletas vendidas anteriormente no debe cambiar si se modifica el precio de la rifa.

---

# 11. VENDEDORES

Owner y Admin pueden crear vendedores con:

* Nombre.
* Alias.
* Teléfono.
* Email.
* Estado activo o inactivo.

Owner y Admin pueden:

* Consultar su información.
* Editar su información.
* Ver sus clientes.
* Ver sus boletas.
* Ver sus pagos.
* Ver sus saldos.
* Ver sus indicadores.
* Asignarles boletas.

---

# 12. CLIENTES

Cada cliente pertenece a:

* Una organización.
* Un vendedor.

Campos mínimos:

* `id`
* `organization_id`
* `seller_id`
* `name`
* `alias`
* `phone`
* `email`
* `notes`
* `created_at`
* `updated_at`
* `archived_at`

Reglas:

* Nombre obligatorio.
* Teléfono obligatorio.
* Alias opcional.
* Email opcional.
* Un vendedor puede reutilizar el cliente al vender nuevas boletas.
* Un cliente puede tener múltiples boletas.
* Un cliente no se comparte automáticamente entre vendedores.
* Los clientes con movimientos históricos deben archivarse en lugar de eliminarse físicamente.

Búsquedas:

* Nombre.
* Alias.
* Teléfono.
* Email.

El perfil de cliente debe mostrar:

* Información general.
* Boletas compradas.
* Fecha de compra de cada boleta.
* Precio de cada boleta.
* Total comprado.
* Total pagado.
* Saldo pendiente.
* Estado de pago.
* Historial de abonos y pagos.

---

# 13. BOLETAS

> **Ampliado el 2026-10-20 (D-261, BR-N19..BR-N25, solo en local).** Desde la `0084`, **cada rifa define al crearse**
> si sus boletas llevan **uno o dos** números, cómo se llama cada uno y sus cifras **exactas** (2, 3 o 4), y eso no
> cambia después. Con un número, ese número es la identidad de la boleta en la rifa; con dos, la combinación. Las rifas
> que ya existían quedan con «Diario» y «Semanal» de cuatro cifras. Lo que sigue describe esa rifa de siempre y se
> conserva como historia: el «de 1 a 4 dígitos» de abajo es BR-N02, que BR-N21 sustituye.

Cada boleta debe tener dos números:

* Número de premio diario.
* Número de premio semanal.

Campos mínimos de `tickets`:

* `id`
* `organization_id`
* `raffle_id`
* `seller_id`
* `client_id`
* `internal_code`
* `daily_number`
* `weekly_number`
* `sale_price`
* `inventory_status`
* `assigned_at`
* `sale_date`
* `created_by`
* `approved_by`
* `approved_at`
* `created_at`
* `updated_at`
* `cancelled_at`

## Reglas de numeración

Los campos `daily_number` y `weekly_number`:

* Se guardan como texto.
* Conservan ceros iniciales.
* Aceptan únicamente números.
* Deben tener entre 1 y 4 dígitos.
* Utilizan validación equivalente a `^\d{1,4}$`.

Ejemplos válidos:

* `1`
* `25`
* `007`
* `0000`
* `9999`

Ejemplos inválidos:

* Campo vacío para una boleta disponible.
* `12345`
* `12A4`
* `-123`
* `12.5`

## Unicidad

La combinación completa de:

* `daily_number`
* `weekly_number`

debe ser única dentro de toda la rifa.

La combinación no puede repetirse entre vendedores.

Debe existir una restricción de base de datos equivalente a:

```sql
UNIQUE (
  organization_id,
  raffle_id,
  daily_number,
  weekly_number
)
```

Una combinación puede repetirse en una rifa diferente.

Los números individuales sí pueden aparecer en combinaciones distintas.

Permitido:

* Diario `1234`, semanal `5678`.
* Diario `1234`, semanal `9999`.
* Diario `0001`, semanal `5678`.

No permitido dentro de la misma rifa:

* Dos boletas con diario `1234` y semanal `5678`.

Para este MVP, una combinación anulada tampoco puede reutilizarse dentro de la misma rifa.

## Estados de inventario

* `draft`
* `pending_approval`
* `available`
* `assigned`
* `cancelled`

Reglas:

* `draft`: faltan datos o la boleta aún no está lista.
* `pending_approval`: creada por un vendedor y esperando aprobación.
* `available`: completa, aprobada y sin cliente.
* `assigned`: asignada a un cliente.
* `cancelled`: anulada y no utilizable.

No se puede asignar una boleta:

* Incompleta.
* Pendiente de aprobación.
* Anulada.
* De otra rifa.
* De otro vendedor sin autorización administrativa.

---

# 14. PRECIO DE VENTA

El precio predeterminado de una boleta es:

`120000 COP`

Cuando una boleta se asigna o vende a un cliente:

* Copia el precio actual de la rifa a `sale_price`.
* Utiliza `sale_price` para calcular pagos y saldos.
* No modifiques `sale_price` si posteriormente cambia el precio de la rifa.

Una boleta vendida a un precio determinado mantiene ese precio histórico.

**La única excepción es corregir un precio que nunca fue correcto** (BR-P07, D-098): eso se hace por
migración versionada y auditada, arrastra el `sale_price` de esa rifa y **no toca ningún pago
registrado**. Una boleta con `$100.000` abonados sobre un precio corregido de `$120.000` queda
**Abonada** con `$20.000` pendientes; la diferencia jamás se rellena con dinero inventado.

---

# 15. CREACIÓN MASIVA DE BOLETAS

> **Desde D-261** cada registro lleva los números **que tenga su rifa** —uno o dos, con sus cifras exactas—.

Owner y Admin pueden:

1. Seleccionar una rifa.
2. Seleccionar un vendedor.
3. Indicar una cantidad entre 1 y 1.000.
4. Generar esa cantidad de registros.
5. Completar el número diario y semanal.
6. Guardar parcialmente como borrador.
7. Completar los registros posteriormente.

La interfaz debe soportar hasta 1.000 registros mediante:

* Paginación.
* Virtualización.
* Edición eficiente.
* Guardado por lotes.
* Validación por fila.
* Indicadores de progreso.

No renderices 1.000 formularios completos e independientes de manera ineficiente.

Debes validar:

* Duplicados dentro del formulario.
* Duplicados existentes en la base de datos.
* Duplicados asignados a otros vendedores.
* Caracteres inválidos.
* Más de cuatro dígitos.

La validación debe ocurrir en:

* Cliente.
* Servidor.
* Base de datos.

Los errores deben mostrarse por fila.

---

# 16. CREACIÓN DE BOLETAS POR VENDEDORES

Cada rifa tiene la propiedad:

`allow_seller_ticket_creation`

Cuando está activada:

* El vendedor puede crear boletas.
* Puede indicar una cantidad.
* Puede ingresar los dos números.
* Las boletas quedan en `pending_approval`.
* Owner o Admin debe aprobarlas.
* Después de la aprobación quedan `available`.

Cuando está desactivada:

* El vendedor solo puede utilizar las boletas asignadas por Owner o Admin.

Si el vendedor no tiene boletas y la opción está activada, debe mostrarse una acción clara para crear boletas.

---

# 17. ASIGNACIÓN DE BOLETAS A CLIENTES

Una boleta puede tener un solo cliente activo.

Un cliente puede tener varias boletas.

Al asignar una boleta:

* La boleta debe estar disponible.
* Debe pertenecer al vendedor autenticado o existir autorización administrativa.
* Se registra `client_id`.
* Se registra `assigned_at`.
* Se registra `sale_date`.
* Se copia el precio de la rifa a `sale_price`.
* El estado cambia a `assigned`.

El vendedor debe poder:

* Seleccionar un cliente existente.
* Buscar un cliente.
* Crear un cliente durante la asignación.

Una boleta con pagos activos no puede cambiar de cliente.

Para cambiar el cliente deben anularse o corregirse primero los movimientos mediante un administrador.

---

# 18. PAGOS Y ABONOS

En esta fase del producto no existe pasarela de pagos.

Los vendedores registran manualmente los pagos recibidos.

Debe existir:

## Tabla `payments`

Campos mínimos:

* `id`
* `organization_id`
* `seller_id`
* `client_id`
* `total_amount`
* `payment_date`
* `payment_method`
* `notes`
* `created_by`
* `created_at`
* `voided_at`
* `voided_by`
* `void_reason`

## Tabla `payment_allocations`

Campos mínimos:

* `id`
* `payment_id`
* `ticket_id`
* `amount`
* `created_at`

Un pago puede distribuirse entre una o varias boletas.

La suma de `payment_allocations.amount` debe coincidir exactamente con `payments.total_amount`.

La creación de un pago y sus asignaciones debe ser atómica.

Si una parte falla, no debe guardarse ninguna.

No utilices únicamente operaciones secuenciales desde el navegador.

Implementa una transacción segura mediante PostgreSQL, RPC o una operación equivalente del servidor.

---

# 19. ESTADOS DE PAGO

El vendedor no selecciona manualmente el estado.

El sistema lo calcula usando asignaciones de pagos no anulados.

Para cada boleta:

* `paid_amount`: total abonado.
* `pending_amount`: `sale_price - paid_amount`.

Estados:

## Sin pagar

`paid_amount = 0`

## Abonada

`paid_amount > 0` y `paid_amount < sale_price`

## Pagada

`paid_amount = sale_price`

Para una boleta de `$120.000`:

* `$0`: Sin pagar.
* `$1` a `$119.999`: Abonada.
* `$120.000`: Pagada.
* Más de `$120.000`: bloquear operación.

El límite es siempre `sale_price`, nunca una cifra escrita en el código.

No se permiten sobrepagos.

No se permiten pagos negativos o iguales a cero.

No se permiten pagos para boletas sin cliente.

---

# 20. HISTORIAL Y ANULACIONES

Cada abono debe permanecer en el historial.

Debe mostrar:

* Fecha.
* Valor.
* Cliente.
* Boleta.
* Vendedor que lo registró.
* Método.
* Notas.
* Estado activo o anulado.

Los pagos no se eliminan físicamente.

Owner o Admin puede anular un pago indicando:

* Motivo obligatorio.
* Usuario que anuló.
* Fecha de anulación.

Después de anular un pago:

* Sus asignaciones dejan de contar.
* Los saldos se recalculan.
* Los estados de pago se recalculan.
* La acción queda auditada.

El vendedor no puede anular pagos directamente.

---

# 21. PORTAL OWNER Y ADMIN

Rutas mínimas:

* `/owner/dashboard`
* `/owner/raffles`
* `/owner/users`
* `/owner/sellers`
* `/owner/tickets`
* `/owner/payments`
* `/owner/reports`

Funciones:

* Dashboard general.
* Gestión de rifas.
* Gestión de administradores.
* Gestión de vendedores.
* Creación masiva de boletas.
* Asignación de boletas.
* Aprobación de boletas.
* Consulta global de clientes.
* Consulta global de pagos.
* Anulación de pagos.
* Reportes.
* Filtros por rifa, vendedor, cliente, estado y fecha.

---

# 22. PORTAL SELLER

Rutas mínimas:

* `/seller/dashboard`
* `/seller/tickets`
* `/seller/clients`
* `/seller/payments`

Funciones:

* Consultar sus boletas.
* Buscar por número diario o semanal, con coincidencia parcial; no por código interno (BR-N11).
* Filtrar por estado.
* Filtrar por cliente.
* Crear clientes.
* Editar clientes.
* Archivar clientes.
* Asignar boletas.
* Registrar abonos.
* Registrar pagos.
* Consultar historiales.
* Consultar saldos.
* Crear boletas cuando esté permitido.

---

# 23. DASHBOARDS

## Dashboard administrativo

Debe mostrar:

* Rifa activa.
* Vendedores activos.
* Total de boletas.
* Boletas disponibles.
* Boletas asignadas.
* Boletas pendientes de aprobación.
* Boletas sin pagar.
* Boletas abonadas.
* Boletas pagadas.
* Total vendido.
* Total recaudado.
* Saldo pendiente.
* Pagos recientes.
* Resumen por vendedor.

## Dashboard vendedor

Debe mostrar únicamente sus datos:

* Rifa activa.
* Total de boletas.
* Boletas disponibles.
* Boletas vendidas.
* Boletas sin pagar.
* Boletas abonadas.
* Boletas pagadas.
* Total vendido.
* Total recaudado.
* Saldo pendiente.
* Clientes recientes.
* Pagos recientes.

---

# 24. REPORTES

Reportes mínimos:

* Ventas por vendedor.
* Recaudo por vendedor.
* Saldo pendiente por vendedor.
* Boletas por estado.
* Clientes con saldo pendiente.
* Pagos por rango de fechas.
* Boletas por rifa.

Permite exportar a CSV las tablas principales.

No expongas datos de otros vendedores en reportes del portal Seller.

---

# 25. AUDITORÍA

Debe existir `audit_logs`.

Registra como mínimo:

* Creación de usuarios.
* Activación y desactivación.
* Creación y edición de rifas.
* Creación y edición de boletas.
* Cambio de números.
* Asignación de vendedor.
* Asignación de cliente.
* Aprobación de boletas.
* Anulación de boletas.
* Creación de pagos.
* Anulación de pagos.

Campos sugeridos:

* `organization_id`
* `user_id`
* `action`
* `entity_type`
* `entity_id`
* `old_values`
* `new_values`
* `created_at`
* IP cuando sea posible

---
