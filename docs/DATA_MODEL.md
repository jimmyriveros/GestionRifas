# MODELO DE DATOS

- **Versión:** 2.48 · **Estado:** implementado · **Actualizado:** 2026-12-03 (**§4.38 nueva**: P04 de V2 —la guarda de acceso del vendedor, qué cifra es de quién en las heredadas y qué pagada queda por pasar—, `0102`–`0104`, D-293, **solo en QA**). Antes, 2026-12-02 (**§4.37 nueva**: salida de un vendedor, `0101`, D-292, **solo en QA**). Antes, 2026-11-29 (**§4.34 nueva**: la experiencia del vendedor, `0093`, D-275. Antes, ese día: **§4.33 nueva**: la desactivación segura de vendedores, `0092`, D-274. Antes, ese día: **§4.32 nueva**: la compra del comprador —etapa, pago declarado, cancelación y abonos—, D-272, migración `0091`, **solo en local**). Antes, 2026-11-23, al final (**§4.31 nueva**: `seller_client_portal_status`, si un cliente propio tiene cuenta de comprador vinculada —D-269, migración `0090`, **solo en local**—). Antes, ese mismo día, más tarde (**§4.30 nueva**: la boleta promocional —`promo_assets`, `raffle_promo_versions`, `raffle_promo_selections` y sus funciones—, D-268, migración `0089`, **solo en local**). Antes, ese mismo día (§4.29: `buyer_request_payment_accounts`,
  las cuentas del vendedor de una solicitud del comprador, D-267, migración `0088`, **solo en local**). Antes, 2026-11-05 (§4.29: un correo, una cuenta de
  comprador, con las restricciones que ya existían, y el grupo `pending` de `buyer_requests_list`, D-265, migración
  `0087`, **solo en local**). Antes, 2026-10-26 (**§4.29 nueva**: el portal del
  comprador —doce tablas, `ticket_holds.kind`, dos disparadores en `tickets` y uno en `auth.users`—, D-263 y D-264,
  migración `0085`, **solo en local y apagado por omisión**). Antes, 2026-10-20 (§4.4, §4.6, §4.27, §4.28 nueva, §5 y §7:
  **los números de cada boleta los define su rifa** —cinco columnas en `raffles`, `tickets.number_group_count`, el
  índice único parcial de un solo número, los disparadores de formato e inmutabilidad, `last_two` y la auditoría de
  la `0084`—, D-261, migraciones `0083` y `0084`, **solo en local**). Antes, 2026-10-19, más tarde (§4.6, §4.27, §6.g.3 y §7:
  **`tickets.sold_from_hold`** con su CHECK, la liberación que devuelve al inventario común lo vendido desde un
  apartado y la guarda que protege la marca —D-258, migración `0082`, **solo en local**—). Antes, ese mismo día
  (**§4.27 nueva** y §4.6, §5 y §7: el
  **inventario común**, la generación por rangos y los apartados —D-257, migración `0081`, **solo en local**—:
  `tickets.seller_id` admite nulo con su CHECK, `tickets.generation_run_id`, tres tablas —`ticket_generation_runs`,
  `ticket_holds` y `raffle_hold_settings`—, la capacidad `raffles.holds.manage`, 16 RPC, dos guardas sobre `tickets`, la
  auditoría de inserciones partida en dos y el motor de loterías sin las boletas sin vendedor). Antes, 2026-10-01
  (**`0080` APLICADA EN PRODUCCIÓN**, sin
  pausa: §4.26 está publicada, `DEPLOYMENT` §3.2.v). Antes, 2026-09-30, más tarde (**§4.26 nueva**: el
  **cierre de cuentas** —D-241, migración `0080`, **solo en local**—: tres tablas de hechos inmutables salvo la
  anulación, cuatro tipos, la cuenta calculada por `settlement_account_rows` desde `seller_commissions` y 14 RPC; §5
  y §7 con sus índices y sus disparadores). Antes, ese mismo día (**`0078` y `0079` APLICADAS EN
  PRODUCCIÓN** a las 17:52 UTC: lo que las entradas de 2026-09-29 marcan «solo en local» está publicado; el esquema
  `pausa` se instaló y se retiró en la ventana, `DEPLOYMENT` §3.2.u). Antes, 2026-09-29, al final (**§4.25 nueva**: el esquema
  `pausa` de D-239, temporal y fuera de las migraciones; el modelo no cambia). Antes, ese mismo día, más tarde (§4.3 y §4.24: la
  **`0079`** —D-238, **solo en local**—: reorganizar recalcula también al padre nuevo (I-180), el acuerdo de equipo solo
  lo cambia su vendedor padre (I-181) y §4.3 dice «mientras tenga vendedor padre», no «mientras pertenezca a un
  equipo»; ni una tabla ni una columna nuevas). Antes, ese mismo día (§4.3 y **§4.24 nueva**: la
  configuración de ganancias —D-237, migración `0078`, **solo en local**—: listas de tramos inmutables y
  versionadas, dos acuerdos por membresía, el conteo del tramo y el faltante medido en `seller_commissions`, y
  `commission_tiers` retirada). Antes, el 2026-09-19, más tarde (§6.g.6: `0073` y `0074`
  **aplicadas en producción** a las 17:53 UTC; el modelo no cambia). Antes, ese mismo día (§4.15 y §6.g.6: **Bre-B y «Otros»**
  —D-209, migraciones `0073` y `0074`, **solo en local**—: dos valores más en `payment_account_kind`, la columna
  `identifier`, el CHECK de forma con una rama por forma, el CHECK del identificador, el índice de duplicados con una
  rama por forma, dos funciones internas de la regla y las dos RPC que escriben con `p_identifier`). Antes, el
  2026-09-18 (§6.g.10: la Etapa 3 de D-208,
  **solo en local** —la `0070` añade `admin_prize_award_sellers()`, quién aparece como vendedor en el
  historial, la `0071` hace `prize_award_history_start()` `stable security definer` para que un plan
  reutilizado no se la entregue a `anon`, y la `0072` repite el permiso de `current_seller_org_ids()`
  nombrando a `service_role`, I-143—). Antes, el 2026-09-17 (§6.g.10: la `0069` —D-208,
  Etapa 2, **solo en local**— hace que `prize_award_coverage()` cuente solo los sorteos que pudieron dar un
  premio, I-138)
- **Nota de cierre (2026-09-17):** el esquema ejecutable del **proyecto real** son ahora `0001`–`0066` —eso
  corrige la última frase de la nota siguiente, escrita antes de la puerta 1—, el código va desplegado en
  `da81663` y la rifa «SORTEO CAMIONETA KIA 2027» es **configurable** desde las 17:40:12.566 UTC: seis
  premios, una transición y cinco avisos (§4.20–§4.23, §6.g.9; `RUNBOOK` §8).
- **Nota (2026-09-17, D-207):** la **`0066`** fija quién ejecuta cada una de las 62 funciones de premios
  configurables: las seis RPC, solo `authenticated`; `admin_audit_log`, `authenticated` y `service_role`;
  `transition_raffle_prize_mode` y `confirm_lottery_result`, solo `service_role`; las otras 53 —las cuatro
  auxiliares de los CHECK y `match_lottery_result` incluidas— **nadie** (§6.g.9, §6.h; `SECURITY` §4.23).
  No toca datos ni tablas. El esquema ejecutable son **`0001`–`0066`** en local y sigue siendo **`0001`–`0057`**
  en el proyecto real.
- **Nota (2026-09-16, corrección de D-206):** la **`0065`** redefine solo el cuerpo de
  `raffles_notify_dates_changed`: el aviso de las fechas de una rifa activa llega a **todas** las membresías
  activas, **también a quien hizo el cambio**, que sigue siendo su `actor_profile_id` (§4.23). No toca datos,
  tablas, índices ni el disparador. El esquema ejecutable son **`0001`–`0065`** en local y sigue siendo
  **`0001`–`0057`** en el proyecto real.
- **Nota (2026-09-16, corrección de la Entrega 5):** la **`0064`** (D-206) añade
  **`raffle_prize_transitions.effective_at`** —el instante efectivo de cada transición, §4.22—, la
  frontera `raffle_prize_transition_draw_mode` y `raffle_prize_draw_mode`, que deciden con qué sistema
  juega cada rifa cada sorteo (§6.g.9), y el aviso de las fechas de una rifa activa: el `kind`
  **`raffle.dates_changed`**, su índice único y el disparador `raffles_notify_dates_changed` (§4.23).
  **No toca datos** fuera de rellenar `effective_at` de las transiciones que ya existieran. El esquema
  ejecutable son **`0001`–`0064`** en local y sigue siendo **`0001`–`0057`** en el proyecto real.
- **Nota (2026-09-16, Entrega 4):** la **`0063`** (D-204) crea **`raffle_prize_transitions`** —la
  transición de una rifa que ya existía, una por rifa, §4.22— y la operación interna
  `transition_raffle_prize_mode`, y vuelve a escribir `raffles_guard_prize_config` con **una** puerta
  más (§6.g.9). **No toca datos**: ninguna rifa cambia de modo. El esquema ejecutable son
  **`0001`–`0063`** en local y sigue siendo **`0001`–`0057`** en el proyecto real.
- **Nota (2026-09-16, corrección de la Entrega 3):** la **`0062`** (D-203, Decisión 9, I-125) **no
  crea tablas ni toca datos**: añade `raffle_prize_draw_cutoff`, la única definición del corte de un
  sorteo —`least(original, oficial)`, NULL si falta una—, y vuelve a escribir `match_lottery_result`,
  `lottery_ticket_match_prizes_check` y `raffle_prize_cutoff_problem` para que la usen (§4.21, §6.g.9,
  §6.h). El esquema ejecutable son **`0001`–`0062`** en local y sigue siendo **`0001`–`0057`** en el
  proyecto real.
- **Nota (2026-09-16):** la **`0061`** (Entrega 3, D-203) crea **`lottery_ticket_match_prizes`** —con
  qué premio y con qué **versión** coincidió cada fotografía de una rifa configurable, §4.21— y
  vuelve a escribir `match_lottery_result` y `confirm_lottery_result` (§6.h, §6.i). El esquema
  ejecutable son **`0001`–`0061`** en local y sigue siendo **`0001`–`0057`** en el proyecto real.
- **Nota (2026-09-15):** la **`0060`** (Entrega 2, D-202) **no crea nada**: vuelve a escribir la
  rama de INSERT de `raffles_guard_prize_config` para que una rifa **nueva** pueda nacer
  `configurable` desde la aplicación, con la capacidad `raffles.prizes.manage` y en borrador.
  Cambiar el modo de una rifa **existente** sigue prohibido para cualquier sesión.
- **Nota (2026-09-15):** el esquema ejecutable son **`0001`–`0060`** en local y **`0001`–`0057`** en
  el proyecto real. La **`0058`** y la **`0059`** —premios configurables por rifa, §4.20 y §6.g.9—
  **no están aplicadas allí**: son la Entrega 1 de cinco y su promoción es la Entrega 5. La **`0059`**
  corrige la `0058` **sin reescribirla** (D-201): normaliza la recompensa en **opciones**, retira las
  tres columnas anteriores y convierte el duplicado exacto en una regla de **conflicto**. La
  **`0057`** (la cartera es del vendedor, §6.g.8) **sí** está aplicada, desde el 2026-09-15.
- **Nota (2026-09-13):** hoy el esquema ejecutable son **`0001`–`0056`**, **las 56 en local y en el
  proyecto real**. La **`0056`** —el mensaje propio de «Resultados de la semana», §4.3 y §6.g.7— se
  aplicó al proyecto real ese mismo día, con respaldo previo y una sonda de negocio idéntica antes y
  después. La línea siguiente es la fotografía del 2026-09-02 y se conserva.
- **Estado:** el esquema ejecutable vive en las migraciones `0001`–`0044`, **las 44 aplicadas y
  verificadas en local y en el proyecto Supabase real** (D-149, D-151, D-156, D-158, D-159).
  `0043` (catálogo público) y `0044` (revocar la función interna a `service_role`) se promovieron el
  2026-09-02 tras el respaldo `Rifas-backups/2026-09-02-pre-0043/`.
- *Corrección documental (2026-09-01, D-158):* esta línea decía que `0041` seguía solo en local. Se
  escribió en D-152, cuando era cierto, y no se actualizó al promoverla en **D-156**; `PHASE_STATUS`
  §3215 y `HANDOFF` §1 ya la daban por aplicada. Se corrige aquí.
- Este documento describe el diseño; la **fuente de verdad ejecutable** son las migraciones y los
  tipos generados en `src/types/database.types.ts`. Las pruebas de `tests/db/` verifican el
  esquema local; producción se comprueba con `verify:remote` y las sondas registradas en
  `TEST_RESULTS.md`.
- **Migración `0051`** (2026-09-11, Etapa 1 de D-185): `seller_payment_accounts` y
  `seller_payment_reminders` con sus tres enumerados, sus restricciones, su RLS y ocho RPC.
  ✅ **Aplicada al proyecto real el 2026-09-12** con `0052`–`0055` (Etapa 7, D-193).
- ⚠️ **Una sola sección describe algo que el proyecto real NO tiene todavía:** la **§4.20** (premios
  configurables por rifa, `0058` y `0059`). Lleva su propia advertencia. Todo lo demás está
  implementado y desplegado.

### Ajustes introducidos al implementar (Fase 2)

| Cambio | Motivo | Decisión |
|---|---|---|
| `short_code` e `internal_code` con `DEFAULT ''` + `CHECK <> ''` | Los genera un trigger; sin DEFAULT los tipos los exigían al insertar | D-039 |
| Agregaciones monetarias de las vistas casteadas a `bigint` | `sum(bigint)` devuelve `numeric` y rompía la consistencia de tipos | D-040 |
| Trigger `tickets_guard_paid_amount` | Impide escribir un `paid_amount` inventado, aunque se tenga permiso sobre la fila | — |
| Migraciones `0009`/`0010` de privilegios | Los `GRANT` por defecto de Supabase no son iguales en todos los entornos | D-037, D-038 |
| Auditoría con lista de exclusión | Evita miles de entradas por contadores internos y columnas derivadas | D-041 |

### Ajustes introducidos al implementar (Fase 3)

| Cambio | Motivo | Decisión |
|---|---|---|
| `0011`: `profiles_select` deja de exigir que la membresía **objetivo** esté activa | Al desactivar a un usuario desaparecía del listado y no se podía reactivar | I-011 |

### Ajustes introducidos al implementar (Fase 5)

| Cambio | Motivo | Decisión |
|---|---|---|
| `0012`: `v_payment_history` pasa a **LEFT JOIN** sobre `profiles` y añade `voided_by_name` | Con INNER JOIN, un nombre invisible para quien consulta borraba el pago entero de su historial | I-015 |

**Regla que se desprende:** en una vista `security_invoker`, todo `JOIN` contra una tabla con RLS
debe ser `LEFT JOIN` salvo que se pueda demostrar que quien ve la fila principal ve también la
unida. Un INNER JOIN ahí no filtra columnas: elimina filas.

### Ajustes introducidos al implementar (Fase 6)

| Cambio | Motivo | Decisión |
|---|---|---|
| `0013`: funciones `report_payment_totals` y `report_payments_by_day` | El reporte de pagos necesita agregados **parametrizados** por rango, vendedor, método y estado. Una vista no acepta parámetros, y agrupar por todas esas columnas para poder filtrarlas después supera el límite de 1.000 filas de PostgREST | D-057 |

**Regla que se desprende:** un agregado con parámetros es una **función `stable security invoker`**,
no una vista. `SECURITY INVOKER` —al contrario que las RPC de escritura de `0007`, que son
`SECURITY DEFINER`— porque solo lee: así hereda la RLS de quien consulta y el aislamiento entre
vendedores se mantiene sin que la función filtre nada.

---

## 1. Diagrama entidad-relación

```mermaid
erDiagram
    ORGANIZATIONS  ||--o{ MEMBERSHIPS : "tiene"
    ORGANIZATIONS  ||--o{ RAFFLES : "tiene"
    ORGANIZATIONS  ||--o{ CLIENTS : "tiene"
    ORGANIZATIONS  ||--o{ TICKETS : "tiene"
    ORGANIZATIONS  ||--o{ PAYMENTS : "tiene"
    ORGANIZATIONS  ||--o{ AUDIT_LOGS : "tiene"
    PROFILES       ||--o{ MEMBERSHIPS : "pertenece a"
    PROFILES       ||--o{ CLIENTS : "vendedor de"
    PROFILES       ||--o{ TICKETS : "vendedor de"
    PROFILES       ||--o{ PAYMENTS : "registra"
    RAFFLES        ||--o{ TICKETS : "contiene"
    CLIENTS        ||--o{ TICKETS : "compra"
    CLIENTS        ||--o{ PAYMENTS : "paga"
    TICKETS        ||--o{ PAYMENT_ALLOCATIONS : "recibe"
    PAYMENTS       ||--|{ PAYMENT_ALLOCATIONS : "se reparte en"
```

`auth.users` (gestionada por Supabase Auth) se relaciona 1:1 con `profiles` mediante el mismo `id`.

---

## 2. Estrategia multiorganización

| Decisión | Detalle |
|----------|---------|
| Frontera | `organizations.id`. Ningún dato cruza esa frontera. |
| Propagación | **Todas** las tablas de negocio llevan `organization_id` propio y `NOT NULL`. |
| Consistencia | Claves foráneas **compuestas** que incluyen `organization_id` (ver §4.3). Es imposible que una boleta apunte a una rifa de otra organización. |
| Pertenencia de usuario | Tabla `memberships` (usuario × organización × rol). Un usuario puede, en el futuro, pertenecer a varias organizaciones. |
| Organización activa | En el MVP se deriva de la única membresía activa del usuario. Antes de permitir varias, se elegirá explícitamente con contexto firmado y sesión, consultas y RLS deberán compartir ese alcance (I-047). |

---

## 3. Convenciones

### 3.1 Generales
- Claves primarias `uuid` con `DEFAULT gen_random_uuid()`.
- `created_at timestamptz NOT NULL DEFAULT now()`; `updated_at timestamptz NOT NULL DEFAULT now()`
  mantenida por el trigger genérico `set_updated_at()`.
- Nombres de tabla en plural, en inglés, `snake_case`. Valores de enumeración en inglés; las
  etiquetas en español viven en la aplicación (`lib/constants.ts`).
- Borrado físico prohibido en entidades con historial: se usa `archived_at`, `cancelled_at` o
  `voided_at`.

### 3.2 Tipos por naturaleza del dato

| Naturaleza | Tipo | Razón |
|------------|------|-------|
| Dinero | `bigint` (pesos enteros) | Sin errores de punto flotante; `bigint` evita desbordes en acumulados |
| Números de boleta | `text` | Conserva ceros iniciales; nunca se castea a numérico |
| Fecha de negocio (`sale_date`, `payment_date`) | `date` | Es un día calendario en `America/Bogota`, no un instante |
| Marca de tiempo técnica | `timestamptz` | Instante absoluto, almacenado en UTC |
| Estado | `enum` de PostgreSQL | Valores cerrados, validados por el motor |
| Datos flexibles de auditoría | `jsonb` | Estructura variable por entidad |

> **Prohibido:** `float`, `real`, `double precision`, `money` y `numeric` para valores monetarios.

### 3.3 Tipos enumerados

```sql
CREATE TYPE app_role            AS ENUM ('owner', 'admin', 'seller');
CREATE TYPE raffle_status       AS ENUM ('draft', 'active', 'closed', 'cancelled');
CREATE TYPE ticket_inventory_status AS ENUM ('draft', 'pending_approval', 'available', 'assigned', 'cancelled');
CREATE TYPE ticket_payment_status   AS ENUM ('unpaid', 'partial', 'paid');
CREATE TYPE payment_method      AS ENUM ('cash', 'transfer', 'other');
CREATE TYPE lottery_code        AS ENUM (
  'cundinamarca', 'cruz_roja', 'meta', 'bogota', 'medellin', 'boyaca'
);
CREATE TYPE lottery_schedule_status AS ENUM (
  'scheduled', 'rescheduled_later', 'rescheduled_earlier', 'suspended',
  'cancelled', 'completed', 'schedule_unverified', 'schedule_conflict'
);
CREATE TYPE lottery_schedule_change_reason AS ENUM (
  'holiday', 'official_change', 'force_majeure', 'unknown'
);
CREATE TYPE lottery_result_validation_status AS ENUM (
  'pending', 'confirmed', 'rejected', 'conflict'
);
CREATE TYPE lottery_match_field AS ENUM ('daily_number', 'weekly_number');
CREATE TYPE lottery_assignment_status AS ENUM (
  'sold', 'available', 'late_assignment'
);
```

Los tipos de lotería nacen en `0036` (D-140..D-142). El número mayor es `text` de cuatro dígitos,
nunca un entero.

```sql
-- Premios configurables por rifa (0058 y 0059, D-199 y D-201). En produccion desde el 2026-09-17.
CREATE TYPE raffle_prize_mode         AS ENUM ('legacy', 'configurable');
CREATE TYPE raffle_prize_status       AS ENUM ('active', 'archived');
CREATE TYPE raffle_prize_category     AS ENUM ('main', 'daily', 'weekly', 'special');
CREATE TYPE raffle_prize_digits       AS ENUM ('four', 'last_three');
CREATE TYPE raffle_prize_lottery_mode AS ENUM ('corresponding', 'fixed');
CREATE TYPE raffle_prize_reward_mode  AS ENUM ('fixed', 'winner_choice');  -- 0059
-- `raffle_prize_reward_type` existio en la 0058 y la 0059 lo RETIRA: la
-- recompensa dejo de ser dinero O especie (D-201).
```

El número de la boleta con el que juega un premio **reutiliza `lottery_match_field`** (`0036`): es
exactamente el mismo concepto, y tener dos enumerados para lo mismo sería la primera forma de que se
separen.

---


### lottery_source_observations (0045, D-162)

Lo que dijo **cada fuente** sobre un sorteo. Existe porque un agregador no es una autoridad: un
número solo se confirma si **dos dominios distintos** dicen lo mismo (BR-L26).

| Columna | Nota |
|---|---|
| `schedule_id` | FK a `lottery_draw_schedules`, `on delete cascade` |
| `source_id` | El **dominio**: `official`, `pagatodo`, `perlatodo`, `ganarchance`, `loteriasdehoy`. Dos rutas del mismo sitio comparten `source_id` |
| `source_class` | `official` o `alternative`; un `check` obliga a que `official` sea la una y solo la una |
| `observed_date`, `winning_number`, `series`, `observed_draw_number` | Lo extraído. El número mayor son cuatro dígitos exactos; el sorteo, solo si la fuente lo publica —**nunca se rellena** con el de la programación— |
| `content_hash`, `fetched_at`, `evidence` | Trazabilidad mínima. **No se guarda HTML, PDF ni texto sin procesar** (BR-L16) |
| `UNIQUE (schedule_id, source_id)` | Lo que hace honesto el consenso: dos ticks de la misma fuente **actualizan** una observación, no suman dos votos |

**RLS:** activada y forzada, **sin política de `SELECT` para `authenticated`**. Es bitácora
operativa, como `lottery_sync_runs`: un vendedor no tiene por qué ver números sin confirmar, y el
Panel no lee esta tabla.

**`lottery_sync_runs.strategy`** (`0045`): `official` o `alternative`. Los reintentos se cuentan
por sorteo **y** por estrategia, de modo que un sorteo que agotó sus seis intentos contra una fuente
oficial rota empieza de cero en la vía alternativa **sin borrar ni reescribir la bitácora**.

**`lottery_results.source_kind`** admite además `alternative_consensus`, que es lo que permite al
Panel decir «Verificado por 2 fuentes» en vez de hacerlo pasar por oficial.

## 4. Tablas

### 4.1 `organizations`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `uuid` | PK, `DEFAULT gen_random_uuid()` |
| `name` | `text` | `NOT NULL`, `CHECK (length(btrim(name)) BETWEEN 2 AND 120)` |
| `default_ticket_price` | `bigint` | `NOT NULL DEFAULT 120000` (`0027`), `CHECK (> 0)` |
| `currency` | `char(3)` | `NOT NULL DEFAULT 'COP'`, `CHECK (currency = 'COP')` (MVP) |
| `timezone` | `text` | `NOT NULL DEFAULT 'America/Bogota'` |
| `raffle_counter` | `int` | `NOT NULL DEFAULT 0` — genera `raffles.short_code` |
| `is_active` | `boolean` | `NOT NULL DEFAULT true` |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

### 4.2 `profiles` (1:1 con `auth.users`)

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `uuid` | PK, FK → `auth.users(id)` `ON DELETE CASCADE` |
| `full_name` | `text` | `NOT NULL`, `CHECK (length(btrim(full_name)) >= 2)` |
| `alias` | `text` | `NULL` |
| `phone` | `text` | `NOT NULL`, `CHECK (phone ~ '^[0-9+ ()-]{7,20}$')` |
| `email` | `text` | `NOT NULL` — copia desnormalizada de `auth.users.email` para búsqueda |
| `is_active` | `boolean` | `NOT NULL DEFAULT true` — desactivación global de la persona |
| `activated_at` | `timestamptz` | `NULL` = **invitación pendiente**: nunca configuró su contraseña (`0026`, BR-E14) |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

- Se crea automáticamente con un trigger `AFTER INSERT ON auth.users`. Si la cuenta nace **con**
  contraseña (`auth.admin.createUser`, seed y pruebas), nace también con `activated_at`.
- `email` se sincroniza con un trigger sobre `auth.users`; la fuente de verdad sigue siendo Auth.
- `activated_at` **no** se deduce de `auth.users`: lo escribe `mark_profile_activated()` cuando la
  persona termina de definir su contraseña o entra con una. GoTrue escribe un hash aleatorio en
  `encrypted_password` con solo abrir el enlace de la invitación, así que esa columna no distingue
  «abrió el correo» de «configuró su cuenta» (D-097, prueba BD E2-02). Índice parcial
  `profiles_pending_activation_idx` para la única pregunta que se le hace: quién sigue pendiente.
- `is_active` y `activated_at` responden cosas distintas y no se mezclan: la primera, «¿le quitaron
  el acceso?»; la segunda, «¿llegó a tener cuenta?».

### 4.3 `memberships` (usuario × organización × rol)

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `uuid` | PK |
| `organization_id` | `uuid` | `NOT NULL`, FK → `organizations(id)` `ON DELETE RESTRICT` |
| `profile_id` | `uuid` | `NOT NULL`, FK → `profiles(id)` `ON DELETE RESTRICT` |
| `role` | `app_role` | `NOT NULL` |
| `is_active` | `boolean` | `NOT NULL DEFAULT true` |
| `invited_by` | `uuid` | FK → `profiles(id)`, `NULL` |
| `parent_seller_id` | `uuid` | `NULL`, FK compuesta → `memberships(profile_id, organization_id)` (`0022`, BR-E01) |
| `commission_model` | `commission_model` | `NOT NULL DEFAULT 'tiered'` (`0031`, BR-G24) |
| `fixed_commission_amount` | `bigint` | `NULL`; obligatoria y `> 0` con `fixed_per_ticket` (`0031`, BR-G24); `≤ 10.000.000` (`0078`) |
| `team_tier_list_id` | `uuid` | `NULL`; la versión de la lista general que recibió su acuerdo de equipo por tramos; FK compuesta → `commission_tier_lists(id, organization_id)` (`0078`, BR-G24) |
| `direct_commission_mode` | `commission_agreement_mode` | `NOT NULL DEFAULT 'half_price'`: el acuerdo administrativo (`0078`, BR-G13, BR-G30) |
| `direct_fixed_amount` | `bigint` | `NULL`; `1..10.000.000` y obligatoria con `fixed_per_ticket` (`0078`) |
| `direct_tier_list_id` | `uuid` | `NULL`; obligatoria con `tiered`; FK compuesta → `commission_tier_lists(id, organization_id)` (`0078`, BR-G29) |
| `public_slug` | `text` | `NULL`, único en TODO el sistema; formato `^[a-z0-9]+(-[a-z0-9]+)*$`, 3–80 (`0043`, BR-K02) |
| `public_catalog_enabled` | `boolean` | `NOT NULL DEFAULT false` (`0043`, BR-K04) |
| `public_whatsapp_number` | `text` | `NULL`, solo dígitos `^[1-9][0-9]{7,14}$` (`0043`, BR-K05) |
| `public_raffle_id` | `uuid` | `NULL`, FK compuesta → `raffles(id, organization_id)` (`0043`, BR-K06) |
| `whatsapp_group_url` | `text` | `NULL`, `^https://chat\.whatsapp\.com/[A-Za-z0-9_-]{6,64}([?#][^\s]*)?$` (`0050`, BR-W01) |
| `whatsapp_use_custom_message` | `boolean` | `NOT NULL DEFAULT false` (`0050`, BR-W03) |
| `whatsapp_custom_message` | `text` | `NULL`, ≤ 1.000 caracteres; obligatorio si el interruptor está encendido (`0050`, BR-W03) |
| `weekly_results_use_custom_message` | `boolean` | `NOT NULL DEFAULT false` (`0056`, BR-H09) |
| `weekly_results_custom_message` | `text` | `NULL`, ≤ 1.000 caracteres; obligatorio si el interruptor está encendido (`0056`, BR-H09) |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

Restricciones clave:

```sql
-- Un usuario tiene un único rol por organización
ALTER TABLE memberships ADD CONSTRAINT memberships_org_profile_key
  UNIQUE (organization_id, profile_id);

-- Habilita las FK compuestas de las tablas hijas (garantía de organización)
ALTER TABLE memberships ADD CONSTRAINT memberships_profile_org_key
  UNIQUE (profile_id, organization_id);

-- COMO MÁXIMO un Owner activo por organización.
-- Un índice único no puede exigir «al menos una fila»: ver más abajo.
CREATE UNIQUE INDEX memberships_one_owner_per_org
  ON memberships (organization_id)
  WHERE role = 'owner' AND is_active;

-- Equipos de vendedores (0022, D-091). La FK es COMPUESTA y se apoya en la
-- unicidad de arriba: hace imposible un vendedor padre de otra organización.
ALTER TABLE memberships ADD CONSTRAINT memberships_parent_seller_fk
  FOREIGN KEY (parent_seller_id, organization_id)
  REFERENCES memberships (profile_id, organization_id) ON DELETE RESTRICT;

ALTER TABLE memberships ADD CONSTRAINT memberships_parent_not_self
  CHECK (parent_seller_id IS NULL OR parent_seller_id <> profile_id);

ALTER TABLE memberships ADD CONSTRAINT memberships_parent_only_for_sellers
  CHECK (parent_seller_id IS NULL OR role = 'seller');

-- Cómo se le paga a un integrante (0031, BR-G24). El `IS NOT NULL` NO es
-- redundante: un CHECK se cumple cuando su resultado es NULL, y
-- `fixed_commission_amount > 0` con la columna nula vale NULL. Sin él, la fila
-- `fixed_per_ticket` SIN importe pasaba la restricción (D-127, prueba E10-15).
ALTER TABLE memberships ADD CONSTRAINT memberships_commission_model_amount CHECK (
  (commission_model = 'tiered' AND fixed_commission_amount IS NULL)
  OR (commission_model = 'fixed_per_ticket'
      AND fixed_commission_amount IS NOT NULL
      AND fixed_commission_amount > 0)
);

-- Catálogo público (0043, D-159). El slug es único en TODO el sistema, no por
-- organización: la URL no lleva organización y tiene que resolver a una sola
-- persona. El índice es PARCIAL porque la inmensa mayoría de las membresías no
-- publica nada y los NULL no deben competir por él.
CREATE UNIQUE INDEX memberships_public_slug_key
  ON memberships (public_slug)
  WHERE public_slug IS NOT NULL;

ALTER TABLE memberships ADD CONSTRAINT memberships_public_slug_format CHECK (
  public_slug IS NULL
  OR (public_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(public_slug) BETWEEN 3 AND 80)
);

-- Se rechaza el 0 inicial: ningún indicativo de país empieza por cero, y
-- «0573001234567» es el error típico de quien copia un número nacional.
ALTER TABLE memberships ADD CONSTRAINT memberships_public_whatsapp_format CHECK (
  public_whatsapp_number IS NULL OR public_whatsapp_number ~ '^[1-9][0-9]{7,14}$'
);

-- La rifa publicada es de la MISMA organización. Reutiliza raffles_id_org_key
-- (0002, D-007): sin esto, un Admin podría publicar la rifa de otra empresa
-- escribiendo su id a mano.
ALTER TABLE memberships ADD CONSTRAINT memberships_public_raffle_org_fk
  FOREIGN KEY (public_raffle_id, organization_id)
  REFERENCES raffles (id, organization_id) ON DELETE RESTRICT;

-- Un catálogo encendido está COMPLETO: sin esto se podría publicar un vendedor
-- sin WhatsApp —cuyo botón «Solicitar» no llevaría a ninguna parte— o sin rifa,
-- y el fallo solo se vería desde fuera, en la página pública.
ALTER TABLE memberships ADD CONSTRAINT memberships_public_catalog_complete CHECK (
  NOT public_catalog_enabled
  OR (public_slug IS NOT NULL AND public_whatsapp_number IS NOT NULL
      AND public_raffle_id IS NOT NULL)
);
```

**`parent_seller_id`** (BR-E01): nulo = vendedor a cargo del Dueño o el Administrador; con valor =
integrante del equipo de ese vendedor. Lo que un `CHECK` no puede ver —que el padre esté activo, sea
vendedor y no pertenezca a otro equipo— lo impone el trigger `memberships_validate_parent_seller`.
Hoy la jerarquía tiene dos niveles (BR-E03); el modelo admite más sin cambiar de forma.

**Las cuatro columnas `public_*`** (BR-K01..BR-K06, D-159): la configuración del catálogo público
del vendedor. Viven aquí y no en una tabla nueva porque **un vendedor no es una entidad propia en
este esquema**: es una `membership` con rol `seller`. Una tabla `public_sellers` habría creado una
segunda entidad de vendedor y, con ella, la pregunta de cuál manda cuando discrepen.

Nacen todas nulas o en `false`: aplicar la migración no publica nada de nadie. Publicar es un acto
explícito y solo del personal (BR-K12). `public_raffle_id` es **obligatoriamente explícita** porque
el esquema permite varias rifas activas a la vez (BR-R01, caso A5) y adivinar cuál publicar haría que
la página cambiara de inventario sola.

⚠️ La FK de la rifa es `ON DELETE RESTRICT`: **una rifa publicada no se puede borrar** mientras un
catálogo la apunte. En la práctica no cambia nada —en este proyecto no se borran rifas— pero conviene
saberlo antes de intentarlo.

**Las tres columnas `whatsapp_*`** (BR-W01..BR-W03, D-176, migración `0050`): el grupo de WhatsApp
del vendedor y cómo redacta su invitación. Viven aquí por lo mismo que las `public_*`, y la migración
lo dice con las mismas palabras: un vendedor es una `membership`, no otra entidad.

**El mensaje predeterminado NO está en la base de datos.** `whatsapp_custom_message` es NULL en quien
lo usa, que es el caso normal; el texto vive en `features/whatsapp/invite.ts` (BR-W02). Guardarlo
repetido por membresía haría que mejorar la redacción exigiera un UPDATE masivo y que dos personas
dadas de alta en fechas distintas tuvieran textos distintos sin haber elegido ninguno.

Dos CHECK cierran los estados que no pueden existir:

```sql
-- «Uso mi mensaje» sin mensaje sería un vendedor cuya invitación sale vacía.
-- El camino contrario SÍ se permite y es deliberado: apagar el interruptor no
-- borra lo escrito, para que volver a encenderlo lo devuelva (BR-W03).
ALTER TABLE memberships ADD CONSTRAINT memberships_whatsapp_message_coherent CHECK (
  NOT whatsapp_use_custom_message
  OR (whatsapp_custom_message IS NOT NULL AND btrim(whatsapp_custom_message) <> '')
);

ALTER TABLE memberships ADD CONSTRAINT memberships_whatsapp_message_length CHECK (
  whatsapp_custom_message IS NULL OR length(whatsapp_custom_message) <= 1000
);
```

**Las dos columnas `weekly_results_*`** (BR-H09, BR-H10, D-197, migración `0056`): si el vendedor usa
un mensaje propio en «Resultados de la semana», y cuál. Viven aquí por lo mismo que las `whatsapp_*`:
es **una** configuración por vendedor, no una colección como las cuentas o los recordatorios, que sí
tienen tabla propia (BR-M01, BR-S01). **El predeterminado tampoco está en la base**: lleva la semana
dentro y vive en `features/weekly-results/copy.ts`. Nacen `false` y NULL, y la migración no escribió
ninguna fila. Dos CHECK con la misma forma que los de WhatsApp:

```sql
ALTER TABLE memberships ADD CONSTRAINT memberships_weekly_results_message_coherent CHECK (
  NOT weekly_results_use_custom_message
  OR (weekly_results_custom_message IS NOT NULL AND btrim(weekly_results_custom_message) <> '')
);

ALTER TABLE memberships ADD CONSTRAINT memberships_weekly_results_message_length CHECK (
  weekly_results_custom_message IS NULL OR length(weekly_results_custom_message) <= 1000
);
```

⚠️ **Estas cinco columnas —las tres `whatsapp_*` y las dos `weekly_results_*`— son la única parte de
`memberships` que escribe el propio vendedor**, y no lo hace con un UPDATE:
`memberships_update_staff` sigue siendo la única política de escritura de la tabla. Pasa por
`set_seller_whatsapp_settings` o por `set_seller_weekly_results_message`, que no reciben identificador
de vendedor y solo alcanzan la fila de quien llama (BR-W07, BR-H10). **Una función por dominio, a
propósito**: guardar el mensaje de los resultados no puede obligar a reenviar el enlace del grupo. Si
alguna vez hace falta que el vendedor escriba otra columna suya, el camino es una función así —no la
política—.

**`commission_model` / `fixed_commission_amount`** (BR-G24, D-127): cómo se le paga a esta persona
**mientras tenga vendedor padre** (`parent_seller_id` no nulo). *Corregido el 2026-09-29 (D-238): decía
«mientras pertenezca a un equipo», que se leía como «mientras tenga equipo propio»; un jefe de equipo no
tiene padre y cobra por su acuerdo administrativo aunque tenga integrantes.* Viven aquí y no en una tabla
aparte porque esta fila **es** la relación entre el vendedor padre y el integrante, y **solo el padre las
cambia** (BR-G34; desde la `0079` también contra el personal). Con `parent_seller_id` nulo quedan inertes
pero no se borran: volver a entrar a un equipo las reactiva tal como estaban. ~~El **tope** del importe (la
mitad del precio de la rifa, BR-G23) lo impone el trigger `memberships_validate_commission`.~~ **Desde
la `0078` (D-237)** el tope es el acuerdo del propio padre (BR-G28) y lo impone
`memberships_validate_seller_agreements`; el acuerdo administrativo —`direct_*`— rige mientras
`parent_seller_id` es nulo. Todo en §4.24.

⚠️ **Este índice garantiza «como máximo uno», no «exactamente uno».** Durante siete fases esta
sección decía «exactamente un Owner activo», y el resto del modelo lo daba por cierto — hasta que la
auditoría de la Fase 9 comprobó que un Owner podía degradarse o desactivarse a sí mismo y dejar la
organización sin propietario, de forma irrecuperable desde la aplicación (A-02, I-025).

La otra mitad la aporta el trigger diferido `memberships_require_active_owner` (`0016`, D-071), que
rechaza al COMMIT cualquier cambio de `role` o `is_active` que deje la organización sin Owner activo.
**Las dos piezas juntas** —índice para el techo, trigger para el suelo— son las que hacen cierto
«exactamente uno». Aplicado en local y en el proyecto real (2026-08-05).

**Acceso efectivo** = `profiles.is_active` **AND** `memberships.is_active` **AND**
`organizations.is_active`. Cualquiera de los tres en `false` bloquea el ingreso y la operación.

#### Patrón de clave foránea compuesta (garantía de organización)

Cada tabla hija expone `UNIQUE (id, organization_id)` para que sus hijas puedan referenciarla
incluyendo la organización. Ejemplo con boletas:

```sql
ALTER TABLE raffles ADD CONSTRAINT raffles_id_org_key UNIQUE (id, organization_id);

ALTER TABLE tickets ADD CONSTRAINT tickets_raffle_same_org_fk
  FOREIGN KEY (raffle_id, organization_id)
  REFERENCES raffles (id, organization_id) ON DELETE RESTRICT;
```

Resultado: **es estructuralmente imposible** que una boleta pertenezca a una rifa de otra
organización, incluso con `SERVICE_ROLE` o con un error de programación.

### 4.4 `raffles`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `uuid` | PK |
| `organization_id` | `uuid` | `NOT NULL`, FK → `organizations(id)` |
| `short_code` | `text` | `NOT NULL`, `UNIQUE (organization_id, short_code)` — generado `R001`, `R002`… `R999`, `R1000`, `R1001`: tres cifras como mínimo y **nunca recortado** (`0077`, D-220; hasta `0076` la rifa 1.000 salía `R100`, I-157) |
| `name` | `text` | `NOT NULL`, `UNIQUE (organization_id, lower(btrim(name)))` |
| `description` | `text` | `NULL` |
| `ticket_price` | `bigint` | `NOT NULL DEFAULT 120000` (`0027`), `CHECK (ticket_price > 0)` |
| `currency` | `char(3)` | `NOT NULL DEFAULT 'COP'` |
| `start_date` | `date` | `NOT NULL` |
| `end_date` | `date` | `NOT NULL`, `CHECK (end_date >= start_date)` |
| `status` | `raffle_status` | `NOT NULL DEFAULT 'draft'` |
| `allow_seller_ticket_creation` | `boolean` | `NOT NULL DEFAULT false` |
| `ticket_counter` | `bigint` | `NOT NULL DEFAULT 0` — genera `tickets.internal_code` |
| `number_group_count` | `smallint` | `NOT NULL DEFAULT 2`, `CHECK IN (1, 2)` (`0084`, BR-N19): cuántos números lleva cada boleta |
| `first_group_name` / `first_group_digits` | `text` / `smallint` | `NOT NULL`, `DEFAULT 'Diario'` / `4`: el nombre visible (2–20 caracteres, sin espacios exteriores) y las cifras exactas (2, 3 o 4) del primer número, que vive en `tickets.daily_number` |
| `second_group_name` / `second_group_digits` | `text` / `smallint` | `DEFAULT 'Semanal'` / `4`; los dos `NULL` con un solo número y los dos llenos con dos (`raffles_number_groups_shape_check`); con dos, nombres distintos sin importar mayúsculas. Vive en `tickets.weekly_number` |
| `created_by` | `uuid` | `NOT NULL`, FK → `profiles(id)` |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `closed_at` | `timestamptz` | `NULL` |

- El precio predeterminado es `120000` (BR-P01, D-098). ⚠️ **Contradicción real detectada al
  corregirlo:** este documento decía que el valor sale de `organizations.default_ticket_price`, pero
  **ningún camino de código lee esa columna**; el formulario de rifa nueva usa la constante
  `DEFAULT_TICKET_PRICE` de `src/lib/constants.ts`. La columna se conserva y se mantiene coherente
  (`0027` la actualizó también), pero hoy es configuración inerte. Se reporta en vez de cambiarse en
  silencio (§36.1 de `CLAUDE.md`).
- Cambiar `ticket_price` **no** afecta boletas ya vendidas (§4.6, `sale_price`). La única excepción es
  corregir un precio que nunca fue correcto, por migración versionada y sin tocar pagos (BR-P07).
- **Los números de la boleta no cambian después de crear la rifa** (`0084`, BR-N20): `raffles_guard_number_groups`
  rechaza cualquier `UPDATE` de esas cinco columnas —también en borrador y con la service role— y, al crear, quita los
  espacios de los nombres y valida con `raffle_number_groups_problem` (las frases de `NUMBER_GROUPS_MESSAGES`). La
  identidad de cada número es su **ranura** (`daily_number` / `weekly_number`), la misma de `lottery_match_field`; el
  nombre solo se pinta. Las rifas que ya existían quedaron con `Diario` 4 + `Semanal` 4 (BR-N23, §4.28).
- Transiciones de estado válidas: `draft → active → closed`; cualquier estado → `cancelled`.
  `closed → active` se permite solo a Owner (reapertura documentada en auditoría).

### 4.5 `clients`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `uuid` | PK |
| `organization_id` | `uuid` | `NOT NULL`, FK → `organizations(id)` |
| `seller_id` | `uuid` | `NOT NULL`, FK compuesta → `memberships(profile_id, organization_id)` |
| `name` | `text` | `NOT NULL`, `CHECK (length(btrim(name)) >= 2)` |
| `alias` | `text` | `NULL` |
| `phone` | `text` | `NOT NULL`, `CHECK (phone ~ '^[0-9+ ()-]{7,20}$')` |
| `email` | `text` | `NULL`, `CHECK (email IS NULL OR email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')` |
| `notes` | `text` | `NULL` |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `archived_at` | `timestamptz` | `NULL` — archivado en lugar de borrado |

Adicional: `UNIQUE (id, organization_id)`, `UNIQUE (id, seller_id)` (habilitan FK compuestas).

- Un cliente pertenece a **un** vendedor; no se comparte automáticamente entre vendedores.
- El mismo teléfono puede repetirse entre vendedores (son carteras separadas); se avisa en UI
  como advertencia, no como error.
- Búsqueda por nombre, alias, teléfono y email mediante índice `pg_trgm` (§5).

### 4.6 `tickets`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `uuid` | PK |
| `organization_id` | `uuid` | `NOT NULL`, FK → `organizations(id)` |
| `raffle_id` | `uuid` | `NOT NULL`, FK compuesta → `raffles(id, organization_id)` |
| `seller_id` | `uuid` | FK compuesta → `memberships(profile_id, organization_id)`. **`NULL` = inventario común** desde `0081` (BR-I17): solo `available` o `cancelled` y sin venta, por `tickets_without_seller_is_inventory` (§4.27) |
| `client_id` | `uuid` | `NULL`, FK compuesta → `clients(id, organization_id)` `ON DELETE RESTRICT` |
| `generation_run_id` | `uuid` | `NULL`; la generación por rangos que la creó (`0081`, BR-N18). FK compuesta → `ticket_generation_runs(id, raffle_id)` `ON DELETE RESTRICT`. Solo la escriben las funciones del generador |
| `sold_from_hold` | `boolean` | `NOT NULL DEFAULT false` (`0082`, BR-I32): la venta **vigente** salió de un apartado. La pone `sell_ticket_hold` y la quita `release_ticket_client`, que entonces devuelve la boleta al inventario común. CHECK `tickets_sold_from_hold_is_a_sale`: solo con vendedor y en `assigned` o `cancelled`. Ninguna sesión la escribe (§7) |
| `internal_code` | `text` | `NOT NULL`, `UNIQUE (organization_id, internal_code)` — `R001-000123` |
| `daily_number` | `text` | `NULL` solo en `draft`; `CHECK (daily_number ~ '^[0-9]{1,4}$')`. Desde `0084`, además, **exactamente** las cifras del primer número de su rifa (§4.6.1) |
| `weekly_number` | `text` | `NULL` solo en `draft` **o** en una rifa de un solo número, donde es siempre `NULL` (`tickets_single_group_has_one_number`); `CHECK (weekly_number ~ '^[0-9]{1,4}$')` |
| `number_group_count` | `smallint` | `NOT NULL DEFAULT 2`, `CHECK IN (1, 2)` (`0084`, D-261): copia de `raffles.number_group_count` que pone `tickets_enforce_number_format` —escribirla a mano no cambia nada—. Existe para el índice único parcial de un solo número (§4.6.3) |
| `sale_price` | `bigint` | `NULL` hasta la venta; `CHECK (sale_price > 0)`. Es **lo que debe el cliente** |
| `base_price` | `bigint` | `NULL` hasta la venta y en toda boleta vendida antes de `0028`; `CHECK (base_price > 0)`. Precio de la rifa congelado al vender (BR-P10) |
| `inventory_status` | `ticket_inventory_status` | `NOT NULL DEFAULT 'draft'` |
| `paid_amount` | `bigint` | `NOT NULL DEFAULT 0`, materializada por trigger |
| `payment_status` | `ticket_payment_status` | Columna **generada** (§4.6.4) |
| `assigned_at` | `timestamptz` | `NULL` |
| `sale_date` | `date` | `NULL` |
| `created_by` | `uuid` | `NOT NULL`, FK → `profiles(id)` |
| `approved_by` | `uuid` | `NULL`, FK → `profiles(id)` |
| `approved_at` | `timestamptz` | `NULL` |
| `cancelled_at` | `timestamptz` | `NULL` |
| `cancel_reason` | `text` | `NULL` |
| `clearance_receipt_delivered_at` | `timestamptz` | `NULL` = paz y salvo por entregar (`0049`, BR-I15) |
| `clearance_receipt_assumed_delivered` | `boolean` | `NOT NULL DEFAULT false`. `true` **solo** en las boletas que marcó la carga inicial de `0049`: su fecha es técnica |
| `created_at` / `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

#### 4.6.1 Numeración (regla crítica)

```sql
-- Solo dígitos ASCII, de 1 a 4. Se usa [0-9] y no \d: en PostgreSQL \d puede
-- coincidir con dígitos Unicode de otros alfabetos.
CONSTRAINT tickets_daily_number_format  CHECK (daily_number  ~ '^[0-9]{1,4}$'),
CONSTRAINT tickets_weekly_number_format CHECK (weekly_number ~ '^[0-9]{1,4}$'),
```

- Los valores se guardan **exactamente** como se escriben: `'007'` ≠ `'7'`. Nunca se aplica
  `TRIM`, `LTRIM`, `::int` ni normalización de ceros en ninguna capa.
- Válidos: `1`, `25`, `007`, `0000`, `9999`. Inválidos: `12345`, `12A4`, `-123`, `12.5`, `''`.
- Una boleta en `draft` puede tener números `NULL` (aún no capturados). Fuera de `draft` son
  obligatorios (§4.6.3).
- **Desde `0084` (D-261, BR-N21) el formato lo pone la rifa.** `tickets_enforce_number_format` (`BEFORE INSERT OR
  UPDATE OF daily_number, weekly_number, raffle_id, inventory_status, number_group_count`, `SECURITY DEFINER`) valida
  con `ticket_numbers_problem` que cada número tenga **exactamente** las cifras de su grupo, que una rifa de un número
  no lleve segundo y que, fuera de borrador, estén los que la rifa tiene. Lo hace **al crear, al cambiar los números o
  la rifa, y al entrar en una venta o una aprobación** (`draft`/`pending_approval` → `available`/`assigned`, y
  `available` → `assigned`). Una fila que ya existía fuera de formato **no se revalida** mientras no cambie: se lee, se
  anula, se elimina si nunca se vendió y conserva su paz y salvo, pero no se aprueba ni se vende (BR-N23). La lista
  la da `admin_raffle_nonconforming_tickets` (solo personal, paginada, con lista blanca de columnas).
- Los ejemplos de arriba son de **antes** de `0084`: en un número de tres cifras `007` vale y `7` no.

#### 4.6.2 Snapshot de precio

Al vender se congelan **dos** cifras, y hace falta distinguirlas (BR-P09..BR-P12, D-099):

| Columna | Qué es | Para qué sirve |
|---|---|---|
| `sale_price` | Lo que **debe el cliente** | Saldo, estado de pago, tope de sobrepago, totales de ventas |
| `base_price` | El **precio de la rifa** en ese momento | Calcular la rebaja concedida |

- Las dos las escribe `assign_ticket_row`. Sin precio explícito, `sale_price = base_price =
  raffles.ticket_price`, que es el comportamiento de siempre.
- `CHECK (sale_price <= base_price)`: esto es para rebajar, nunca para recargar.
- **La rebaja no se guarda**: es `base_price - sale_price`. Guardarla sería un tercer número capaz de
  desincronizarse de los otros dos (mismo criterio que `pending_amount`).
- `base_price` **nulo** = boleta vendida antes de `0028`. En todas partes se lee
  `coalesce(base_price, sale_price)`, así que equivale a rebaja cero y se comporta como antes.
- Trigger `tickets_protect_sale_price`: si `paid_amount > 0`, un `UPDATE` directo de `sale_price`
  se rechaza (BR-P05). La corrección documentada es `update_ticket_sale_price` (`0035`, BR-P13,
  D-137): mismo campo, mismas validaciones de la asignación, y no puede bajar de lo abonado.
- Modificar `raffles.ticket_price` no propaga cambios a boletas existentes.

⚠️ **`raffles.ticket_price - sale_price` NO es la rebaja.** El precio de la rifa cambia (BR-P04, y
cambió en `0027`), así que esa resta convertiría en «rebaja» ventas hechas al precio correcto. La
rebaja se calcula **siempre** contra `base_price`.

#### 4.6.3 Restricciones de integridad y unicidad

```sql
-- Unicidad de la combinación dentro de la rifa. Sin seller_id: aplica ENTRE vendedores.
-- Sin filtro WHERE: incluye boletas anuladas, por lo que una combinación anulada
-- NO puede reutilizarse dentro de la misma rifa (regla del MVP).
ALTER TABLE tickets ADD CONSTRAINT tickets_combo_unique
  UNIQUE (organization_id, raffle_id, daily_number, weekly_number);

-- 0084 (D-261, BR-N22): en una rifa de UN número, el número es la identidad. No se
-- puede confiar en tickets_combo_unique con weekly_number NULL: dos NULL son
-- distintos y entrarían dos «387». ON CONFLICT lo nombra con su predicado.
CREATE UNIQUE INDEX tickets_single_group_unique
  ON tickets (organization_id, raffle_id, daily_number) WHERE number_group_count = 1;

-- Coherencia de estado ↔ datos
-- Desde 0084 (D-261): con un solo número, solo el primero.
CONSTRAINT tickets_numbers_required_unless_draft CHECK (
  inventory_status = 'draft'
  OR (daily_number IS NOT NULL AND (number_group_count = 1 OR weekly_number IS NOT NULL))
),
CONSTRAINT tickets_single_group_has_one_number CHECK (number_group_count = 2 OR weekly_number IS NULL),
CONSTRAINT tickets_assigned_requires_sale CHECK (
  inventory_status <> 'assigned'
  OR (client_id IS NOT NULL AND sale_price IS NOT NULL
      AND sale_date IS NOT NULL AND assigned_at IS NOT NULL)
),
CONSTRAINT tickets_client_requires_assigned CHECK (
  client_id IS NULL OR inventory_status IN ('assigned', 'cancelled')
),
CONSTRAINT tickets_available_has_no_client CHECK (
  inventory_status <> 'available' OR client_id IS NULL
),
CONSTRAINT tickets_approved_fields CHECK (
  (approved_by IS NULL) = (approved_at IS NULL)
),
CONSTRAINT tickets_cancelled_fields CHECK (
  inventory_status <> 'cancelled' OR cancelled_at IS NOT NULL
),
CONSTRAINT tickets_paid_amount_range CHECK (
  paid_amount >= 0 AND (sale_price IS NULL OR paid_amount <= sale_price)
),

-- Habilita la FK compuesta que impide pagar la boleta de otro cliente
ALTER TABLE tickets ADD CONSTRAINT tickets_id_client_key UNIQUE (id, client_id);
```

> **Nota sobre `NULL` y unicidad:** PostgreSQL considera distintos los `NULL` en índices únicos, por
> lo que varias boletas `draft` sin números coexisten sin conflicto. En cuanto una fila deja de ser
> `draft`, los números son obligatorios y la unicidad aplica plenamente.

#### 4.6.4 Estado de pago calculado

`inventory_status` y `payment_status` son **dimensiones independientes**. El vendedor nunca
selecciona el estado de pago.

```sql
payment_status ticket_payment_status GENERATED ALWAYS AS (
  CASE
    WHEN sale_price IS NULL OR paid_amount = 0 THEN 'unpaid'::ticket_payment_status
    WHEN paid_amount < sale_price             THEN 'partial'::ticket_payment_status
    ELSE                                            'paid'::ticket_payment_status
  END
) STORED
```

- `pending_amount` = `sale_price - paid_amount` (expuesto por la vista `v_ticket_balances`).
- `paid_amount` lo mantiene el trigger `recalc_ticket_paid_amount()` a partir de asignaciones de
  pagos **no anulados**. La `CHECK` de rango convierte el sobrepago en un error de base de datos,
  no solo de aplicación.

Matriz de combinaciones válidas:

| `inventory_status` | `payment_status` posible | Comentario |
|---|---|---|
| `draft` | `unpaid` | Sin cliente, sin precio |
| `pending_approval` | `unpaid` | Esperando aprobación |
| `available` | `unpaid` | Aprobada, sin cliente |
| `assigned` | `unpaid`, `partial`, `paid` | Único estado que admite pagos |
| `cancelled` | `unpaid` | Solo se anula si no tiene pagos activos |

#### 4.6.5 Generación de `internal_code`

Trigger `BEFORE INSERT` cuando `internal_code IS NULL`: incrementa `raffles.ticket_counter` con
bloqueo de fila y produce `{raffles.short_code}-{lpad(counter,6,'0')}`.
Para la creación masiva, la RPC reserva el bloque completo de una vez
(`UPDATE raffles SET ticket_counter = ticket_counter + n RETURNING …`) y asigna los códigos de forma
conjunta, evitando 1.000 actualizaciones secuenciales.

### 4.7 `payments`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `uuid` | PK |
| `organization_id` | `uuid` | `NOT NULL`, FK → `organizations(id)` |
| `seller_id` | `uuid` | `NOT NULL`, FK compuesta → `memberships(profile_id, organization_id)` |
| `client_id` | `uuid` | `NOT NULL`, FK compuesta → `clients(id, organization_id)` |
| `total_amount` | `bigint` | `NOT NULL`, `CHECK (total_amount >= 0)` — `0042`. Al **insertar** sigue exigiéndose `> 0` (BR-F03), con el disparador `payments_insert_positive`; el cero solo puede resultar de corregir sus asignaciones (BR-F16, D-158) |
| `payment_date` | `date` | `NOT NULL DEFAULT today_bogota()` |
| `payment_method` | `payment_method` | `NOT NULL DEFAULT 'cash'` |
| `notes` | `text` | `NULL` |
| `created_by` | `uuid` | `NOT NULL`, FK → `profiles(id)` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `voided_at` | `timestamptz` | `NULL` |
| `voided_by` | `uuid` | `NULL`, FK → `profiles(id)` |
| `void_reason` | `text` | `NULL` |

```sql
CONSTRAINT payments_void_fields CHECK (
  (voided_at IS NULL AND voided_by IS NULL AND void_reason IS NULL)
  OR (voided_at IS NOT NULL AND voided_by IS NOT NULL
      AND length(btrim(void_reason)) >= 5)
),
-- Habilita la FK compuesta de asignaciones
ALTER TABLE payments ADD CONSTRAINT payments_id_client_key UNIQUE (id, client_id);
```

Los pagos **no se eliminan nunca**. RLS no concede `DELETE` a ningún rol.

### 4.8 `payment_allocations`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `uuid` | PK |
| `payment_id` | `uuid` | `NOT NULL`, FK → `payments(id)` `ON DELETE RESTRICT` |
| `ticket_id` | `uuid` | `NOT NULL`, FK → `tickets(id)` `ON DELETE RESTRICT` |
| `client_id` | `uuid` | `NOT NULL` — desnormalizada para las FK compuestas |
| `organization_id` | `uuid` | `NOT NULL` — desnormalizada para RLS eficiente |
| `amount` | `bigint` | `NOT NULL`, `CHECK (amount >= 0)` — `0042`. Al **insertar** sigue exigiéndose `> 0` (BR-F03), con el disparador `payment_allocations_insert_positive`; el cero solo lo escribe `update_payment_allocation` al corregir (BR-F16, D-158) |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

```sql
-- La asignación pertenece al mismo cliente que el pago…
ALTER TABLE payment_allocations ADD CONSTRAINT alloc_payment_client_fk
  FOREIGN KEY (payment_id, client_id) REFERENCES payments (id, client_id);

-- …y la boleta pagada es del MISMO cliente.
-- Como client_id es NOT NULL aquí, una boleta sin cliente no puede recibir pagos.
ALTER TABLE payment_allocations ADD CONSTRAINT alloc_ticket_client_fk
  FOREIGN KEY (ticket_id, client_id) REFERENCES tickets (id, client_id);

-- Una sola asignación por (pago, boleta): evita duplicados accidentales
ALTER TABLE payment_allocations ADD CONSTRAINT alloc_payment_ticket_key
  UNIQUE (payment_id, ticket_id);
```

**Corregir un abono vigente** (`0034`, BR-F16, D-134). No hay política de `UPDATE` sobre esta tabla.
El valor se cambia solo por `update_payment_allocation(pago, boleta, importe, importe_esperado)`,
que reescribe esa asignación y el `total_amount` del pago en la misma transacción. Un pago anulado
no entra. El recálculo de `paid_amount`, el estado de pago y la ganancia siguen a cargo de los
disparadores de `0004` y `0024`.

**Corregir a cero** (`0042`, BR-F17, D-158). El importe corregido puede ser `0`: así se deshace un
abono aplicado a la boleta equivocada. **La fila no se borra y el pago no se anula** — un pago cuyas
asignaciones quedan todas en cero tiene `total_amount = 0`, cuadra (BR-F05) y sigue vigente
(`voided_at` nulo), a diferencia de uno anulado. La bitácora anota el paso como cualquier otra
corrección (`payment.update`). Los negativos siguen imposibles: el `CHECK` de fila es `>= 0`.

**Cuadre pago ↔ asignaciones.** `SUM(payment_allocations.amount) = payments.total_amount` se verifica
con un *constraint trigger* `DEFERRABLE INITIALLY DEFERRED` sobre ambas tablas: se comprueba al
confirmar la transacción, permitiendo insertar el pago y sus asignaciones en cualquier orden dentro
de la misma transacción, pero impidiendo confirmar un estado descuadrado.

### 4.9 `audit_logs`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id` | `bigint` | PK, `GENERATED ALWAYS AS IDENTITY` |
| `organization_id` | `uuid` | `NOT NULL`, FK → `organizations(id)` |
| `actor_profile_id` | `uuid` | `NULL` (procesos del sistema), FK → `profiles(id)` |
| `action` | `text` | `NOT NULL` — p. ej. `payment.void`, `ticket.approve` |
| `entity_type` | `text` | `NOT NULL` — `ticket`, `payment`, `raffle`, `membership`, `client` |
| `entity_id` | `uuid` | `NULL` |
| `old_values` | `jsonb` | `NULL` |
| `new_values` | `jsonb` | `NULL` |
| `ip_address` | `inet` | `NULL` |
| `user_agent` | `text` | `NULL` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

Append-only: sin políticas de `UPDATE` ni `DELETE` para ningún rol. La escritura ocurre desde
triggers y funciones `SECURITY DEFINER`. Eventos mínimos registrados: `docs/SECURITY.md` §6.

**Lectura, desde `0057` (D-198):** sin política de `SELECT`. El personal la lee redactada por
`admin_audit_log` (§6.g.8); la tabla completa solo la lee `service_role`.

### 4.10 `lottery_draw_schedules` (`0036`)

Programación oficial de los seis sorteos ordinarios. **Nacional:** no tiene `organization_id`.

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `lottery_code` | `lottery_code` | `NOT NULL` |
| `draw_number` | `text` | `NOT NULL`, único con `lottery_code` |
| `reference_date` | `date` | `NOT NULL`, único con `lottery_code` (BR-L03) |
| `original_scheduled_at` | `timestamptz` | `NULL` si nunca se verificó |
| `official_scheduled_at` | `timestamptz` | obligatorio salvo `schedule_unverified` |
| `schedule_status` | `lottery_schedule_status` | `NOT NULL` |
| `change_reason` | `lottery_schedule_change_reason` | `NULL` |
| `source_url` | `text` | `NULL` o `https://` |
| `source_authority` / `source_document_version` | `text` | `NULL` |
| `source_content_hash` | `text` | SHA-256 hex o `NULL` |
| `verified_at` | `timestamptz` | `NULL` |
| `schedule_version` | `integer` | `NOT NULL DEFAULT 1` |

### 4.11 `lottery_results` (`0036`)

Un resultado por sorteo (`schedule_id` único). El número mayor confirmado no se sobrescribe: un
segundo valor distinto deja `validation_status = conflict` y conserva el original (BR-L08).

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `winning_number` | `text` | `NULL` o `^[0-9]{4}$`; obligatorio si `confirmed`/`conflict` |
| `series` | `text` | `NULL`; no participa en la coincidencia (BR-L07) |
| `validation_status` | `lottery_result_validation_status` | `NOT NULL DEFAULT pending` |
| `evidence` | `jsonb` | campos extraídos; **nunca** HTML |
| `conflicting_winning_number` | `text` | `NULL` o cuatro dígitos |

### 4.12 `lottery_ticket_matches` (`0036`)

Fotografía inmutable de una boleta coincidente. `UNIQUE (result_id, ticket_id, match_field)`.
Sin `UPDATE` ni `DELETE` (tampoco con `service_role`). FK compuestas con `organization_id`.

| Columna | Tipo | Notas |
|---------|------|-------|
| `assignment_status` | `lottery_assignment_status` | `sold` / `available` / `late_assignment` (BR-L09, BR-L10) |
| `inventory_status_at_draw` | `ticket_inventory_status` | solo `available` o `assigned` |
| `client_id` / `assigned_at` | | rellenados **solo** si `sold` |
| `matched_number` | `text` | copia textual, ceros incluidos |

`tickets` gana `UNIQUE (id, organization_id)` para esa FK. No cambia ninguna regla de boletas.

**Desde la `0061` (D-203):** gana `UNIQUE (id, result_id, organization_id, raffle_id, match_field)`
—redundante como restricción, porque `id` ya es único— para que un enlace a premios la referencie
entera (§4.21), y un **disparador de sentencia** que exige que la fotografía de una rifa
**configurable** se guarde con su premio en la misma sentencia. Las de una rifa heredada no cambian
y no llevan enlaces. Con premios configurables una boleta puede tener **dos** fotografías en un
sorteo —una por número—, cada una con su premio.

### 4.13 `lottery_sync_runs` (`0036`, ampliada en `0041`)

Bitácora del proceso interno. RLS forzada **sin** política de `SELECT` para `authenticated`. No
guarda el documento externo.

`0041` añade **`schedule_id`** (`uuid`, nullable, FK a `lottery_draw_schedules` con
`on delete set null`) y el índice parcial `lottery_sync_runs_schedule_idx`
`(schedule_id, started_at DESC) WHERE schedule_id IS NOT NULL`. Un CHECK exige que solo las filas
`kind = 'results'` la rellenen: sincronizar el cronograma no pertenece a ningún sorteo.

**Por qué existe:** los reintentos se cuentan **por sorteo**, no por lotería. Contarlos por
`lottery_code` mezclaba fechas —Cundinamarca juega todos los lunes— y agotaba el cupo del sorteo
viejo con los intentos del nuevo (BR-L22, D-152). Es la única FK de loterías que no usa
`restrict`: es una bitácora, y borrar una programación no puede fallar por su registro de
intentos.

### 4.14 `lottery_sync_lock` (`0039`)

Una sola fila (`id = 1`). El tick la toma y la suelta. Un `acquired_at` viejo se considera
abandonado. RLS forzada **sin** política; `authenticated` lee cero filas. No es dato de negocio.

### 4.15 `seller_payment_accounts` (`0051`, BR-M01..BR-M09, D-185)

Dónde le consignan sus clientes a un vendedor. **Tabla propia y no columnas de `memberships`**, y esa
es la decisión que ordena todo: `memberships_select` deja leer esa fila al **personal** y al
**vendedor padre** (`SECURITY.md` §4.14), y aquí solo puede verla su dueño (BR-M02). Cuelga de la
membresía por la FK compuesta `(seller_id, organization_id)`, igual que `tickets` y `clients`.

| Columna | Tipo | Nota |
|---|---|---|
| `id` | `uuid` PK | |
| `organization_id` · `seller_id` | `uuid` NOT NULL | FK compuesta → `memberships`, `on delete restrict` |
| `kind` | `payment_account_kind` | `nequi` · `daviplata` · `bank` · **`breb`** · **`other`** (los dos últimos, `0073`, D-209) |
| `holder_name` | `text` NOT NULL | Titular. En **todos** los tipos |
| `phone` | `text` | Nequi y Daviplata |
| `bank_name` · `account_type` · `account_number` | `text` · `bank_account_type` · `text` | Solo `bank` |
| `identifier` | `text` | **Solo `breb` y `other`** (`0074`): la llave o el número o identificador, **tal cual se escribió** y sin espacios exteriores (BR-M10) |
| `label` | `text` | Etiqueta opcional del vendedor |
| `sort_order` | `smallint` | **1..5 mientras está activa, NULL al archivarla** |
| `created_at` · `updated_at` · `archived_at` | `timestamptz` | `archived_at` NULL = activa |

**El tope de cinco no es un trigger: es la forma de la tabla.** Una cuenta activa ocupa una posición
del 1 al 5 y esa posición es única por vendedor, así que **no puede haber una sexta** — no hay una
sexta posición. De ahí salen tres cosas de una vez y sin contar filas: el tope, el orden en que las
cuentas salen en el mensaje, y **la ausencia de condición de carrera** (un trigger que cuenta puede
dejar pasar dos inserciones simultáneas; un índice único, no).

| Restricción | Qué impide |
|---|---|
| `seller_payment_accounts_shape_by_kind` | Una cuenta de Nequi con número bancario, o una bancaria sin banco. Escrito con `CASE` para que añadir una forma de pago obligue a decidir su rama. **Rehecho en la `0074`**: una rama por forma —Nequi y Daviplata, banco, Bre-B y «Otros»— y **`else false`**, así que una forma sin rama se rechaza; `identifier` solo en las dos últimas |
| `seller_payment_accounts_identifier_format` (`0074`) | Un identificador **sin recortar**, **vacío**, de **más de 100 caracteres** o con **saltos de línea o invisibles**. Llama a `payment_account_identifier_trim` y `payment_account_identifier_problem`, así que la regla se escribe una vez en SQL |
| `..._slot_presence` | Una activa sin posición o una archivada ocupando cupo: `(archived_at is null) = (sort_order is not null)` |
| `..._slot_range` | La sexta: `sort_order between 1 and 5` |
| `..._slot_unique` | Dos cuentas en el mismo sitio. **`DEFERRABLE INITIALLY DEFERRED`**, porque reordenar es permutar y el estado intermedio existe dentro de la transacción |
| `..._phone_format` | El mismo patrón que `clients.phone`. ⚠️ Cuenta **caracteres**, no dígitos: es **I-108**, heredada a propósito |
| `..._holder_length` · `..._bank_length` · `..._number_format` · `..._label_length` | Longitudes y forma |
| `seller_payment_accounts_no_duplicates` (índice único parcial) | BR-M08: la misma cuenta dos veces sin archivar, comparando **solo dígitos** — `regexp_replace(coalesce(phone, account_number), '[^0-9]', '', 'g')`, para que «300 123 4567» y «3001234567» sean la misma (D-184). **Reconstruido en la `0074`, con el mismo nombre**: `case when kind in ('breb', 'other') then identifier else <la expresión de siempre> end` — Bre-B y «Otros» comparan el **identificador entero**, con mayúsculas, así que «@maria123» y «@pedro123» son dos cuentas |

**Sin `DELETE`**: ni política ni privilegio. Se archiva (BR-M07, D-038).

### 4.16 `seller_payment_reminders` (`0051`, BR-S01..BR-S06, D-185)

«Los martes a las 7:00 p. m.». **No se ata a una rifa** (BR-S01): el destino —el grupo de WhatsApp
del vendedor— tampoco lo está, y atarlo obligaría a reconfigurarlo en cada rifa nueva.

| Columna | Tipo | Nota |
|---|---|---|
| `id` | `uuid` PK | |
| `organization_id` · `seller_id` | `uuid` NOT NULL | FK compuesta → `memberships` |
| `weekday` | `smallint` | **ISO 1..7**, lunes a domingo. El criterio de `extract(isodow ...)`, para no traducir en ningún sitio |
| `time_of_day` | `time` | CHECK de **segundos a cero**: la precisión es de minuto (BR-S02) |
| `status` | `payment_reminder_status` | `active` · `paused` · `archived` |
| `use_custom_message` · `custom_message` | `boolean` · `text` | Copia literal de la coherencia de `0050` (BR-W03): «uso mi mensaje» sin mensaje es imposible, y apagar el interruptor **no borra** lo escrito |
| `next_run_at` | `timestamptz` NOT NULL | **El instante UTC del próximo disparo.** Lo pone un trigger; el `DEFAULT` solo existe para que la columna pueda ser opcional al insertar, como `raffles.short_code` |
| `last_run_at` | `timestamptz` | Para diagnóstico |

**`next_run_at` está materializado, y ese es su punto.** Permite que el motor de la Etapa 3 lea un
**índice** —`seller_payment_reminders_due_idx (next_run_at) WHERE status = 'active'`— en vez de
recorrer todos los recordatorios cada minuto calculando husos por fila.

**Índice único `seller_payment_reminders_unique (seller_id, weekday, time_of_day) WHERE status <>
'archived'`**: varios el mismo día a horas distintas sí, dos idénticos no (BR-S02). Archivar libera
esa hora.

**El tope de catorce sí cuenta filas**, porque un recordatorio no ocupa una posición como una cuenta:
pausarlo y reactivarlo tiene que devolverlo tal cual, y un «slot» del 1 al 14 sería un concepto que
nadie ve en pantalla. Contar abre una condición de carrera, así que el trigger toma antes un
**cerrojo de aviso por vendedor** (`pg_advisory_xact_lock`): serializa a esa persona consigo misma,
dura lo que la transacción y no bloquea a nadie más. Va **en el trigger y no en la RPC** para que lo
cumpla cualquier camino de escritura. Un pausado no cuenta, y **reactivar vuelve a comprobar**.

#### Enumerados que añadió `0051`

| Tipo | Valores |
|---|---|
| `payment_account_kind` | `nequi` · `daviplata` · `bank` |
| `bank_account_type` | `savings` · `checking` |
| `payment_reminder_status` | `active` · `paused` · `archived` |

Añadir una forma de pago es `alter type … add value` **en una migración nueva**, recordando que el
valor queda inutilizable hasta que la transacción confirme (D-099).

---

### 4.17 `payment_reminder_occurrences` (`0052`, BR-S10..BR-S14, D-189)

Una fila por **(recordatorio, instante que le tocaba)**. Es el registro de qué pasó: se avisó, el
vendedor dijo que ya lo mandó, o se llegó tarde de más y se calló.

| Columna | Tipo | Nota |
|---|---|---|
| `id` | `uuid` PK | |
| `organization_id` · `seller_id` | `uuid` NOT NULL | FK compuesta → `memberships` |
| `reminder_id` | `uuid` NOT NULL | → `seller_payment_reminders`, `on delete restrict` |
| `scheduled_for` | `timestamptz` NOT NULL | El instante que le **tocaba**, no el de proceso |
| `processed_at` | `timestamptz` NOT NULL | Cuando llegó el motor. La distancia entre los dos es el atraso |
| `status` | `reminder_occurrence_status` | `pending` · `attended` · `missed` |
| `notification_id` | `uuid` | → `notifications`. **NULL en las omitidas**: no generan campana |
| `attended_at` | `timestamptz` | Lo pone el vendedor (BR-S14) |

**`payment_reminder_occurrences_once` — índice único `(reminder_id, scheduled_for)`.** Es **la** pieza
de la idempotencia (BR-S10): el motor inserta con `on conflict do nothing`, así que ejecutarlo dos
veces sobre el mismo vencimiento no crea dos avisos. Mismo recurso que
`notifications_lottery_result_once` (`0037`).

**Índice `payment_reminder_occurrences_pending_idx (seller_id, scheduled_for desc) WHERE status =
'pending'`**: la única consulta de la pantalla. Empieza por `seller_id`, que es la columna de la
política, para que el orden del índice sobreviva a RLS (D-102, regla 2).

**Tres CHECK, y el primero es una regla de negocio con forma de restricción:**

| Restricción | Qué impide |
|---|---|
| `missed_silent` | Que una ocurrencia **omitida** lleve campana. BR-S11 dice que no avisa, y eso se defiende en la tabla, no dentro del motor |
| `attended_coherent` | Que `attended` no tenga fecha, o que una fila sin atender la tenga |
| `not_early` | Que `processed_at` sea anterior a `scheduled_for`: nadie procesa antes de que toque |

**RLS idéntica a las otras dos tablas del encargo**: `enable` + `force`, **una sola política y de
`SELECT`**, `seller_id = (select current_profile_id())`. `authenticated` recibe **solo `SELECT`**, así
que la única forma de crear una ocurrencia es el motor y la única de atenderla es su RPC.

**Las ocurrencias se conservan.** Son pocas —14 por vendedor y semana como mucho— y son la evidencia
de que se avisó y de que se omitió. Sin la fila omitida no habría forma de distinguir «el sistema no
lo mandó» de «el sistema no se enteró».

#### El motor: `process_due_payment_reminders(p_limit)`

`SECURITY DEFINER`, **no ejecutable por `authenticated`** (D-189, Decisión 3). Para cada recordatorio
activo cuyo `next_run_at` ya pasó, tomado con `for update skip locked`:

1. Comprueba que su vendedor **todavía puede operar** —membresía, perfil y organización activos
   (BR-S13)—. No usa `has_org_role`, que pregunta por `auth.uid()`: aquí no hay sesión.
2. Materializa la ocurrencia: **pendiente** si el atraso es ≤ `payment_reminder_grace()` —dos horas—,
   **omitida** si es mayor.
3. Si es pendiente, escribe el aviso en `notifications` y lo enlaza. **Ese orden importa**: la
   ocurrencia primero, para que un conflicto no deje una campana huérfana.
4. **Adelanta el reloj siempre**, incluso cuando no materializó nada, al próximo instante posterior a
   ahora. Es lo que impide que una fila vuelva a salir cada minuto para siempre y lo que evita
   disparar las semanas perdidas (BR-S11).

Los cuatro pasos van en **una** transacción, y `now()` se toma una sola vez para toda la corrida.

**Este `UPDATE` no despierta a `reminders_sync_next_run`**, que solo recalcula si cambia el día, la
hora o se reactiva (`0051`, §5.a). Si alguien lo cambiara para que recalculara siempre, este avance se
pisaría y el recordatorio quedaría disparando en bucle. Hay pruebas que lo defienden (S-25, E-02).

#### `mark_reminder_occurrence_attended(id)`

**No recibe identificador de vendedor**, como las ocho de la `0051`. Solo pasa de `pending` a
`attended`; una omitida o una ya atendida responden la misma frase, a propósito. Escribe
`payment_reminder.attended` en la bitácora, **sin ningún dato de cobro**.

#### Los dos `pg_cron` (D-186, D-189)

| Job | Horario | Qué hace |
|---|---|---|
| `payment-reminders-due` | `* * * * *` | `select public.process_due_payment_reminders()` |
| `payment-reminders-cron-cleanup` | `17 8 * * *` (3:17 a. m. de Bogotá) | Borra `cron.job_run_details` de más de 7 días |

El segundo no es un adorno: el primero escribe **1.440 filas al día** en esa tabla, medio millón al
año, en un proyecto Free de 500 MB (I-024).

`cron.schedule(nombre, …)` **reemplaza** el job que tenga ese nombre, así que volver a aplicar la
migración no duplica nada. `pg_cron` se crea **en la migración**, nunca a mano desde el panel, y el
esquema `cron` **no es accesible** para `authenticated` ni para `anon`.

#### `notifications`: el `kind` `payment_reminder.due`

El CHECK `notifications_kind_check` se vuelve a crear con la lista completa, igual que hizo `0037`.
Se añade además `notifications_payment_reminder_once`, único por `entity_id` para ese `kind`: es un
cinturón sobre el tirante —la ocurrencia ya es única y se escribe antes— que existe para que invertir
ese orden falle en vez de duplicar campanas.

**El texto sigue sin vivir en la base** (I-030): la frase se arma en
`src/features/notifications/text.ts`.

---

### 4.18 `push_subscriptions` (`0053`, BR-V04..BR-V06, D-190)

Un navegador que acepta avisos. **De una PERSONA, no de una organización**: es la única tabla del
encargo sin `organization_id`, y es deliberado — una suscripción es **transporte**, no un dato de
negocio, y añadir una organización obligaría a elegir una para quien pertenezca a dos.

| Columna | Tipo | Nota |
|---|---|---|
| `id` | `uuid` PK | |
| `profile_id` | `uuid` NOT NULL | → `profiles`, `on delete restrict`. **Sin FK compuesta a `memberships`**: no hay organización que comprobar |
| `endpoint` | `text` NOT NULL | La dirección del servicio de push. Opaca, se guarda y se usa tal cual |
| `p256dh` · `auth` | `text` NOT NULL | Clave pública del dispositivo y secreto del RFC 8291. **SENSIBLES** |
| `user_agent` | `text` | Para reconocer el aparato en un listado. Informativo |
| `success_count` · `failure_count` | `integer` | Los llenará el despachador de la Etapa 5 |
| `last_success_at` · `last_failure_at` | `timestamptz` | Igual |
| `revoked_at` · `revoked_reason` | `timestamptz` · `text` | Un 404 o un 410 del servicio de push (BR-V07). Se marca y no se reintenta |

**`push_subscriptions_endpoint_key` — índice único `(endpoint)`, GLOBAL.** Es la pieza que resuelve
el caso normal de este producto: **dos vendedores compartiendo un teléfono**. El navegador entrega
siempre el mismo endpoint para el mismo aparato, así que activar los avisos **cambia el dueño** de
la fila en vez de duplicarla. Una unicidad por `(persona, endpoint)` dejaría dos filas apuntando al
mismo móvil y dos personas recibiendo los avisos de la otra.

**Índice `push_subscriptions_profile_idx (profile_id) WHERE revoked_at is null`**: la consulta del
despachador de la Etapa 5, y la de la pantalla.

**Cuatro CHECK, y ninguno es decorativo:**

| Restricción | Qué impide |
|---|---|
| `endpoint_https` · `endpoint_length` | Un endpoint que no es https, o que no tiene forma de endpoint |
| `p256dh_shape` · `auth_shape` | Claves que no son base64url del tamaño del RFC 8291 (65 y 16 bytes) |
| `revoked_coherent` | Una revocación sin motivo, o un motivo sin revocación |

**RLS idéntica a las otras tres tablas del encargo**: `enable` + `force`, **una sola política y de
`SELECT`**, `profile_id = (select current_profile_id())`. `authenticated` recibe **solo `SELECT`**.

#### Las dos RPC

| Función | Devuelve | Qué hace |
|---|---|---|
| `upsert_push_subscription(endpoint, p256dh, auth, user_agent)` | la fila | Registra o **reasigna** este dispositivo. Al reasignar **limpia el historial**: contadores, fechas y revocación describían a la suscripción anterior |
| `delete_push_subscription(endpoint)` | `boolean` | Lo quita. `false` si no había ninguna suya con ese endpoint — la misma respuesta que si no existiera |

**Ninguna recibe identificador de persona**: sale de `auth.uid()`, como las nueve del encargo.

**`delete_push_subscription` BORRA de verdad**, y es una de las dos únicas excepciones a D-038 que
`SECURITY` §4.15 dejó escritas: una suscripción es transporte, no historial. El borrado ocurre
dentro de la función `SECURITY DEFINER`, así que `authenticated` sigue sin privilegio de `DELETE` y
no existe ninguna política de `DELETE` — igual que `bulk_delete_tickets` (BR-B05).

#### Las claves VAPID no están en la base

Viven en variables de entorno: `NEXT_PUBLIC_VAPID_PUBLIC_KEY` —que viaja al navegador, y ahí tiene
que estar— y `VAPID_PRIVATE_KEY`, que es de servidor y **todavía no la lee nadie**. Se generan con
`npm run vapid`. **Cambiar el par invalida todas las suscripciones existentes**, porque cada
navegador ató la suya a la clave pública que se le dio.

---

### 4.19 `push_outbox` (`0054`, BR-V02, BR-V07, D-191)

La cola de salida. **Su razón de ser es desacoplar**: la ocurrencia, la campana y esta fila se
escriben en UNA transacción, y el envío ocurre después, en otro proceso. Un servicio de push caído,
un endpoint muerto o un despachador que no arranca **no pueden perder el aviso interno**, porque no
participan en escribirlo.

| Columna | Tipo | Nota |
|---|---|---|
| `id` | `uuid` PK | |
| `notification_id` | `uuid` NOT NULL | → `notifications`. **La fuente durable es esa fila, no esta** |
| `payload` | `jsonb` NOT NULL | **Solo el tipo de aviso.** El título y el cuerpo los compone la aplicación al enviar (BR-V05, I-030) |
| `status` | `push_outbox_status` | `queued` · `sending` · `sent` · `failed` |
| `attempts` · `next_attempt_at` | `integer` · `timestamptz` | El retroceso de BR-V07 |
| `claimed_at` | `timestamptz` | Cuándo la tomó un despachador. Sirve para recuperarla si ese proceso murió |
| `last_error` · `sent_at` | `text` · `timestamptz` | |

**Índice `push_outbox_pending_idx (next_attempt_at) WHERE status = 'queued'`**: la única consulta
del despachador. Y `push_outbox_claimed_idx`, para recuperar las abandonadas.

**ESTA TABLA NO LA LEE NADIE CON SESIÓN.** Es la primera del producto sin **ningún** privilegio para
`authenticated`: es transporte, no algo que se consulte desde una pantalla. Lleva RLS activada y
forzada **sin ninguna política**, que es la forma de que devuelva cero filas aunque alguien conceda
el `SELECT` por descuido — y hace falta decirlo, porque el esquema `public` concede ese `SELECT`
**por defecto** a cada tabla nueva (D-191).

#### Las cinco funciones del despachador

| Función | Qué hace |
|---|---|
| `claim_push_outbox(lote)` | Toma un lote con `for update skip locked` y devuelve **una fila por (aviso, dispositivo)** — también las que no tienen ninguno, para poder cerrarlas. **Recupera antes las abandonadas** |
| `mark_push_outbox_sent(id)` | Al menos un dispositivo la aceptó |
| `mark_push_outbox_failed(id, motivo, reintentable)` | Vuelve a la cola con su retroceso, o se da por perdida |
| `revoke_push_subscription(endpoint, motivo)` | Un 404 o un 410: se **marca**, no se borra (BR-V07) |
| `mark_push_subscription_sent(endpoint)` | Contadores de diagnóstico |

Más tres constantes en un solo sitio: `push_max_attempts()` (5), `push_retry_delay(intentos)`
—1, 5 y 25 minutos, con tope de 2 horas— y `push_claim_timeout()` (5 minutos).

**Ninguna la ejecuta una sesión.** El despachador entra con `service_role`.

#### El tercer `pg_cron`, y dónde viven sus secretos

`push-dispatch-wake` corre cada minuto y llama a `wake_push_dispatcher()`, que hace un `POST` al
Route Handler mediante **`pg_net`**. Es un **toque, no una entrega**: si falla, la cola sigue ahí y
el minuto siguiente vuelve a intentarlo.

La URL y el secreto viven en el **Vault de Supabase**, no en la migración —que es un archivo
versionado— ni en una tabla en claro:

```sql
select vault.create_secret('https://<dominio>/api/push/dispatch', 'push_dispatch_url');
select vault.create_secret('<el secreto del despachador>',        'push_dispatch_secret');
```

**Sin los dos, la función no hace nada**, y **con la cola vacía tampoco toca nada**.

#### El motor cambió una línea

`process_due_payment_reminders` (§4.17) encola además de avisar, **en la misma transacción**. Solo
si esa persona tiene algún dispositivo vivo: una fila que nace sin destinatario solo serviría para
nacer fallada, y la campana ya está escrita.

---

### 4.20 Premios configurables por rifa (`0058` + `0059`, BR-J01..BR-J15, D-199, D-201)

> ✅ **En producción desde el 2026-09-17** (`0058`–`0066`). Fue la Entrega 1 de cinco —modelo, RPC,
> autorización, auditoría y avisos—; la pantalla llegó en la 2 y el motor, en la 3.

Cuatro tablas encadenadas, y una columna en `raffles`:

```
raffles (prize_mode: legacy | configurable)
 └─ raffle_prizes              identidad, orden, estado y puntero a la version vigente
     └─ raffle_prize_versions  condiciones INMUTABLES, una fila por guardado
         ├─ raffle_prize_schedule_rules   periodos de esa version
         └─ raffle_prize_reward_options   lo que entrega, una fila por alternativa
```

| Tabla | Columnas que la explican |
|---|---|
| `raffle_prizes` | `organization_id`, `raffle_id`, `status`, `position` (solo la tiene un premio vigente), `current_version_id`, `created_by`, `archived_at`, `archived_by` |
| `raffle_prize_versions` | `version_number`, `previous_version_id`, `status`, `title`, `category`, `reward_mode` (`fixed` \| `winner_choice`), `number_field` (`lottery_match_field`), `digits`, `conditions`, `published_at`, `published_by` |
| `raffle_prize_reward_options` | `version_id`, `position` (1..6), `description` (el componente en especie, que **es** el texto de la opción), `amount` (el componente en dinero, `bigint`) |
| `raffle_prize_schedule_rules` | `position` (1..10), `start_date`, `end_date`, `weekdays smallint[]` (ISO 1..6), `lottery_mode`, `lottery_code` |

**Lo que garantiza la forma de las tablas, sin ayuda de la aplicación:**

| Invariante | Cómo |
|---|---|
| El estado del premio **es** el de su versión vigente | FK compuesta `(current_version_id, id, status)` → `(id, prize_id, status)` |
| Un premio **nace** con su versión 1 y su puntero **solo avanza** | Disparador `raffle_prizes_guard` |
| Una versión **no se modifica ni se borra**, y la cadena es lineal | Disparador `raffle_prize_versions_guard` + `UNIQUE (prize_id, version_number)` |
| Toda versión tiene **al menos un período** | Disparador de restricción **diferido** `raffle_prize_versions_require_rules` |
| Ningún período queda fuera de la rifa y **ningún día se repite** en una versión | Disparador de restricción **diferido** `raffle_prize_schedule_rules_check` |
| Sin domingos, días ordenados y sin repetir, y cada día elegido **ocurre** | CHECK con `raffle_prize_weekdays_valid` y `raffle_prize_rule_covers_weekdays` |
| Una **lotería fija** solo en su día nominal | CHECK con `lottery_nominal_weekday` |
| Toda versión cumple **su** semántica de recompensa: `fixed` exactamente una alternativa, `winner_choice` dos o más | **Dos** disparadores de restricción diferidos: `raffle_prize_versions_require_reward` (al crear la versión) y `raffle_prize_reward_options_check` (al añadir una opción después) |
| Una alternativa **no puede estar vacía**, y sus límites de texto y de valor | CHECK `raffle_prize_reward_options_components_check`, `..._amount_check` y `..._description_check` |
| Una recompensa **no se modifica ni se borra** | Disparador `raffle_prize_reward_options_immutable` |
| Los límites de título y aclaraciones | CHECK `raffle_prize_versions_title_check` y `..._conditions_check` |
| Un premio **vigente** ocupa una posición única en su rifa | `UNIQUE (raffle_id, position) DEFERRABLE` — por eso reordenar es **una** sentencia |
| El ciclo premio ↔ versión se puede crear en una transacción | FK versión → premio **`DEFERRABLE INITIALLY DEFERRED`** |

**RLS y privilegios.** Las **cuatro** tienen RLS activada y forzada, **una sola política y de
`SELECT`** —los miembros activos de la organización—, y `authenticated` **solo** tiene `SELECT`. La
escritura entra por las seis RPC (§6.g.9). `service_role` tampoco borra: tiene `SELECT, INSERT` en
versiones, períodos y recompensas, y `SELECT, INSERT, UPDATE` en los premios.

**Índices.** Ninguno de más: las cuatro claves únicas —`(raffle_id, position)`,
`(prize_id, version_number)`, `(version_id, position)` de los períodos y `(version_id, position)` de
las recompensas— son las que sirven al listado por rifa, al historial por premio, a los períodos y a
las alternativas de una versión. En `notifications`, `notifications_raffle_prize_once` es lo que hace
idempotente el aviso.

**Desde cuándo y hasta cuándo aplica un premio** (BR-J15) **no es una columna**: se calcula con
`raffle_prize_validity(version_id)`, que devuelve el primer y el último día en que juega de verdad.
Guardarlo sería una segunda fuente de verdad del calendario, que es justo lo que la `0059` vino a
quitar en la recompensa.

**`raffles.prize_mode`** nace `legacy` con un valor por defecto constante: **no reescribe la tabla ni
dispara la auditoría**, así que ninguna rifa existente cambió. Un disparador
(`raffles_guard_prize_config`) impide que lo cambie **cualquier sesión**, exige borrador para
cambiarlo, comprueba la configuración **al activar** una rifa configurable y rechaza acortar las
fechas si dejaría el calendario de un premio fuera.

**Desde la `0060` (D-202) una rifa NUEVA puede nacer `configurable` desde una sesión**, si quien la
crea tiene la capacidad `raffles.prizes.manage`, y sigue naciendo **en borrador**. Es la única rama
que cambió: convertir una rifa que ya existe sigue prohibido para cualquier sesión.

---

### 4.21 `lottery_ticket_match_prizes` (`0061`, BR-J06, BR-J07, BR-J09, D-203)

> ✅ **En producción desde el 2026-09-17**, como §4.20. Fue la Entrega 3 de cinco: el motor de coincidencias.
> **Todavía sin filas**: el primer sorteo posterior al instante efectivo de la rifa real es el de Bogotá del
> 17/09 y su resultado no se ha confirmado.

Con qué **premio** y con qué **versión histórica** coincidió una fotografía de una rifa
configurable. `lottery_ticket_matches` sigue siendo la fotografía de boleta, cliente y vendedor; esta
tabla solo añade la relación.

| Columna | Tipo | Notas |
|---|---|---|
| `organization_id` · `raffle_id` · `result_id` | `uuid` | Los de la fotografía y los del premio: las FK los atan a los dos |
| `match_id` | `uuid` | La fotografía |
| `match_field` | `lottery_match_field` | El número de la boleta con el que jugó: el de la fotografía y el de la versión |
| `prize_id` | `uuid` | El premio |
| `prize_version_id` | `uuid` | La versión **aplicada**: la última publicada **estrictamente antes del corte** del sorteo —`raffle_prize_draw_cutoff`, la hora más temprana entre la original y la oficial desde la `0062`— (BR-J09), nunca la vigente de hoy |
| `created_at` | `timestamptz` | |

**No lleva** título, recompensa, alternativas ni calendario —están congelados en la versión
inmutable—, ni qué alternativa se eligió, ni nada de pago, entrega o reclamación.

| Invariante | Cómo |
|---|---|
| Un enlace no cruza organizaciones, rifas, sorteos ni números | FK `(match_id, result_id, organization_id, raffle_id, match_field)` → `lottery_ticket_matches`; FK `(prize_id, raffle_id, organization_id)` → `raffle_prizes`; FK `(prize_version_id, prize_id)` → `raffle_prize_versions` |
| Un reintento no duplica | `UNIQUE (match_id, prize_id)` y `on conflict do nothing` |
| Nadie lo reescribe ni lo borra, tampoco la service role | Disparador `lottery_ticket_match_prizes_immutable` |
| El enlace dice la verdad: rifa configurable, versión vigente, del mismo número, **aplicable al corte** y con el sorteo en su calendario | Disparador de sentencia `lottery_ticket_match_prizes_check`, con `raffle_prize_applicable_version` en el corte de `raffle_prize_draw_cutoff` (`0062`) y la expansión canónica `raffle_prize_rule_dates` |
| Un cliente no conserva tres cifras si tiene cuatro en el mismo resultado y la misma rifa (BR-J07) | El mismo disparador, agrupando por cliente fotografiado —o por boleta si no había cliente— |
| Una fotografía de una rifa configurable no queda sin su premio | Disparador de sentencia `lottery_ticket_matches_prize_links_check` sobre `lottery_ticket_matches` |

**Los dos disparadores de comprobación son de SENTENCIA con tabla de transición**: una consulta por
escritura, no una por fila. Se disparan al terminar la sentencia completa, con sus CTE, y por eso el
motor escribe fotografías y enlaces **en la misma sentencia**. Quien escriba a mano una fotografía de
una rifa configurable sin su enlace en esa sentencia recibe un error.

**RLS y privilegios.** RLS activada y forzada; **una** política de `SELECT` que pregunta a la
fotografía (`exists` sobre `lottery_ticket_matches`, cuya RLS se aplica dentro): lee quien lee la
fotografía. `authenticated` y `service_role` **solo `SELECT`**; `anon`, nada. Escribe únicamente el
motor, que es `SECURITY DEFINER`.

**Índices.** Solo la clave única `(match_id, prize_id)`, que sirve a la idempotencia, a la
comprobación de la fotografía y a la búsqueda desde una fotografía. Las lecturas por resultado del
disparador entran por `lottery_ticket_matches (result_id, …)`. **Ninguno sobre `tickets`**: las
cuatro cifras usan `tickets_org_raffle_daily_idx` y `tickets_org_raffle_weekly_idx`, y las tres
últimas recorren las boletas de la rifa —5.000 en 33 ms con cuatro premios (`TEST_RESULTS`,
2026-09-16)—.

### 4.22 `raffle_prize_transitions` (`0063`, BR-J13, D-204)

> ✅ **En producción desde el 2026-09-17**, como §4.20. Fue la Entrega 4 de cinco. **Tiene una fila**: la
> transición `af9cdbe2-0d50-43db-b12a-42ded57b1cae` de «SORTEO CAMIONETA KIA 2027», con instante
> efectivo 17:40:12.566 UTC y seis premios.

El registro de que una rifa pasó de `legacy` a `configurable`. **Una por rifa, para siempre.** Es a
la vez la **huella** de la configuración aplicada —para que un segundo intento no duplique nada— y la
**puerta** del disparador de `raffles` (§6.g.9).

| Columna | Tipo | Notas |
|---|---|---|
| `organization_id` · `raffle_id` | `uuid` | FK compuesta `(raffle_id, organization_id)` → `raffles`; `raffle_id` **único** |
| `from_mode` · `to_mode` | `raffle_prize_mode` | Siempre `legacy` → `configurable` (CHECK) |
| `raffle_status` · `raffle_start_date` · `raffle_end_date` | `raffle_status` · `date` | Lo que se comprobó de la rifa. La transición no lo cambia. Estado solo `draft` o `active` |
| `configuration_hash` | `text` | SHA-256 hexadecimal de la organización, la rifa y los premios **normalizados y en su orden** |
| `prize_ids` | `uuid[]` | Los premios creados, en su posición; de 1 a 50, sin nulos |
| `xact_id` | `xid8` | `pg_current_xact_id()` de la transacción que la escribió: **abre la puerta solo dentro de ella** |
| `transitioned_at` · `transitioned_by` | `timestamptz` · `uuid` | `NULL` = un proceso del sistema, «Sistema» |
| `effective_at` | `timestamptz` | **Instante efectivo** (`0064`, D-206): la publicación de la **última versión inicial**. `NOT NULL` y `>= transitioned_at`. Un sorteo con corte efectivo **hasta** este instante conserva el sistema de siempre para la rifa; uno posterior usa los premios |

**No lleva** clientes, boletas, pagos, precios ni resultados: la transición no los lee.

| Invariante | Cómo |
|---|---|
| Una transición por rifa | `UNIQUE (raffle_id)` |
| No cruza organizaciones | FK `(raffle_id, organization_id)` |
| Nace antes que el cambio de modo, y solo para una rifa heredada | Disparador `raffle_prize_transitions_guard` (BEFORE INSERT) |
| Nadie la reescribe ni la borra, tampoco la service role | El mismo disparador, en UPDATE y DELETE |
| Solo la escribe la migración | RLS forzada **sin políticas** y `revoke all` a `public`, `anon`, `authenticated` **y** `service_role` |
| El instante nunca es anterior al inicio de la transacción | CHECK `raffle_prize_transitions_effective_check` |

**Sin índices propios** más allá de la clave primaria y la única de `raffle_id`, que sirve a la
puerta, al reintento y a la limpieza. La transición **no recorre boletas**: su costo depende de los
premios, sus períodos y los días de la ventana de la rifa.

### 4.23 `notifications`: el `kind` `raffle.dates_changed` (`0064` y `0065`, BR-R12, D-206)

> ✅ **En producción desde el 2026-09-17**, como §4.22. Tiene **5** filas: los avisos de la extensión de la
> fecha de fin de la rifa real hasta el 21/12/2026 (puerta 2 de `RUNBOOK` §8).

Cambiar `start_date` o `end_date` de una rifa **activa** escribe, en el mismo `UPDATE`, **un aviso por
membresía activa** de la organización —**incluida la de quien hizo el cambio**, desde la `0065`— desde el disparador
`raffles_notify_dates_changed` (`AFTER UPDATE OF start_date, end_date`, con `WHEN` la rifa era y sigue
activa y alguna fecha cambió).

| Qué | Cómo |
|---|---|
| Tipo | `raffle.dates_changed`, añadido al CHECK `notifications_kind_check`, que se vuelve a crear con la lista completa |
| Entidad | `entity_type = 'raffle_date_change'`; `entity_id` = un identificador **por cambio**, el mismo para todos sus avisos |
| Actor | `actor_profile_id` = `auth.uid()` de la sesión que hizo el `UPDATE`, el mismo en todos los avisos del cambio —también en el de quien lo hizo— y en su bitácora. **Nunca llega como parámetro**; sin sesión queda `NULL` («Sistema») |
| Datos | `raffle_id`, `raffle_name`, `previous_start_date`, `previous_end_date`, `start_date`, `end_date`. **Nada** de la cartera |
| Idempotencia | `notifications_raffle_dates_once`: único `(recipient_profile_id, entity_id)` para ese `kind`. Guardar las mismas fechas no dispara nada |
| Bitácora | `audit_logs` `raffle.dates_change` con las fechas, `change_id` y `notified`, además del `raffle.update` de `audit_raffles` |

**El texto no vive en la base** (I-030): lo arma `src/features/notifications/text.ts`.

### 4.24 Configuración de ganancias (`0078`, BR-G27..BR-G35, D-237)

> 🧪 **Solo en local.** El proyecto real no tiene la `0078` ni la `0079` (D-238, que corrige dos disparadores de
> esta sección sin cambiar ninguna tabla); antes de publicarlas, la puerta de `RUNBOOK` §10: el diagnóstico previo
> sobre el esquema `0077` (`scripts/earning-precheck.ts`), la migración sin tráfico y la recuperación ensayada.

Los tramos dejan de ser una tabla viva y pasan a ser **listas inmutables y versionadas**; cada vendedor
tiene **dos acuerdos** en su membresía y rige uno (BR-G13).

| Tabla | Qué guarda |
|---|---|
| `commission_tier_lists` | Una lista entera. `kind = 'template'` → versión `template_version` (1, 2, 3…) de la lista general, única por organización; la vigente es la más alta. `kind = 'custom'` → la de un solo vendedor (`owner_profile_id`). `created_by` nulo = el sistema. CHECK `commission_tier_lists_shape` |
| `commission_tier_list_items` | Sus tramos: PK `(list_id, min_tickets)` y `rate`; CHECK `min_tickets 1..100000` y `rate 1..10.000.000`. **El «hasta» no se guarda**: es el inicio del siguiente menos uno |

| Garantía | Cómo |
|---|---|
| Toda lista nueva es válida | Disparador de restricción **diferido** `commission_tier_lists_complete`: al confirmar, `commission_tiers_problem(commission_list_json(id))` tiene que ser nulo, sea cual sea el camino (BR-G32) |
| Se escribe entera, una vez | `commission_tier_list_items_guard`: solo se insertan tramos en la transacción que creó la lista (`created_at = now()`) |
| No se modifica nunca | `commission_tier_lists_immutable` sobre las dos tablas: ningún `UPDATE` |
| Quién lee | RLS forzada: la general, toda la organización; una personalizada, su dueño y el personal. **Ninguna política de escritura**: solo las funciones (BR-G34) |

**`memberships`** gana el acuerdo administrativo —`direct_commission_mode`, `direct_fixed_amount`,
`direct_tier_list_id`— y `team_tier_list_id` para el de equipo (§4.3), con
`memberships_direct_agreement_shape` (las tres formas y ninguna más), `memberships_team_tier_list_shape`
(la lista del equipo, solo y siempre con tramos dentro de un equipo) y `memberships_team_fixed_cap`.
**`seller_commissions`** gana `tier_tickets_paid` (el conteo del tramo, BR-G27) y `team_shortfall` (lo
que la empresa pone por un par incompatible **anterior**, BR-G35; cero en todo acuerdo admitido).

| Pieza | Qué hace |
|---|---|
| `memberships_validate_seller_agreements` | `BEFORE INSERT OR UPDATE` de las columnas del acuerdo, el padre y el rol: primero quién puede (BR-G34) —el acuerdo administrativo, el personal con la capacidad; el **de equipo, solo su vendedor padre** (`0079`, I-181), mirando lo que **pide** quien escribe antes de completar nada—; después completa `team_tier_list_id` con la versión vigente, valida qué lista puede usar cada acuerdo, que nadie reciba la mitad de nuevo (BR-G30), los dos niveles (I-176), la compatibilidad padre–hijo bajo el cerrojo del equipo (BR-G28) y las rebajas ya concedidas (BR-G31). Al **reorganizar** toma los cerrojos del jefe de antes y del de ahora, en orden (`0079`, BR-G33) |
| `raffles_validate_team_agreements` | Crear una rifa, bajarle el precio o reactivarla no puede dejar a un integrante ganando más que un padre que conserva la mitad (BR-G28) |
| `memberships_sync_commission` | BR-G25: recalcula hacia atrás al afectado en todas sus rifas, a su padre **anterior** y a su padre **nuevo** en las rifas del integrante. *Hasta la `0079` al nuevo lo dejaba en manos de la cascada del motor, que no llega cuando lo del integrante no cambia (I-180): esta fila ya lo decía y no era cierto* |
| `organizations_seed_commission_template` | Toda organización nueva nace con la versión 1 (sustituye a `organizations_seed_commission_tiers`) |
| `recalc_seller_commission` | El motor de D-094, con el conteo del tramo del jefe (BR-G27), la parte del equipo `Σ N_hijo × (tarifa_padre − tarifa_hijo)` (BR-G20) y el faltante medido (BR-G35) |

**Funciones.** Las RPC de sesión: `save_commission_template`, `staff_create_seller_membership`,
`staff_set_seller_agreement`, `team_set_commission_model` (redefinida), `team_commission_limits` y
`commission_summary` (con `tier_tickets_paid`). Solo la *service role*: `recalc_seller_commission` y el
diagnóstico `commission_agreement_problems()`. Las **30** restantes no las ejecuta nadie directamente. La
lista exacta vive en `scripts/earning-function-grants.ts` y la migración se comprueba a sí misma al
aplicarse (`SECURITY` §4.24).

**Retiradas:** la tabla `commission_tiers` y las funciones `commission_rate_for`,
`commission_team_earned`, `team_max_fixed_commission` y `memberships_validate_commission`.

**Datos que la migración deja (D-237 §2).** Cada organización recibe la versión 1 con **exactamente** sus
`commission_tiers`; todo integrante por tramos queda fijado a esa versión; **toda** membresía —activa o
no, de cualquier rol— queda con acuerdo administrativo `half_price`. El recálculo final no puede cambiar
un peso: la migración compara `earned`, `team_earned` y el ledger por partes antes y después y se detiene
si algo difiere. También se detiene si los tramos de una organización no cumplen BR-G32 o si existe una
estructura de tres niveles (I-176).

---

### 4.25 Fuera del modelo: el esquema `pausa` (D-239) — temporal, no es una migración

Durante una ventana de publicación existe un esquema `pausa` con una fila (`pausa.estado`: cerrada, perfiles permitidos)
y la función que PostgREST llama antes de cada petición (`SECURITY` §4.26, `RUNBOOK` §10.3). Lo instala y lo retira
`scripts/maintenance-pause.ts` desde `supabase/maintenance/`; **no** está en `supabase/migrations/`, no toca `public`
y fuera de la ventana no existe. `pausa.estado` no tiene clave primaria a propósito: un respaldo tomado con la pausa
instalada tiene que poder restaurarse (I-187).

---

### 4.26 Cierre de cuentas (`0080`, BR-Z01..BR-Z18, D-241)

> ✅ **En producción desde el 2026-10-01**: la `0080` se aplicó sin pausa (`RUNBOOK` §11, `DEPLOYMENT` §3.2.v). Es
> aditiva —tres tablas, cuatro tipos, funciones nuevas y el catálogo de capacidades ampliado—.

**La cuenta se calcula, no se guarda** (BR-Z01). Las tres tablas guardan HECHOS: el dinero que pasó de una persona
a otra, quién pagó un premio y la foto de una cuenta saldada. Ninguna guarda un saldo.

| Tabla | Qué guarda |
|---|---|
| `settlement_transfers` | Una **entrega** (`kind = 'delivery'`, hacia arriba) o una **devolución** (`'refund'`, hacia abajo). `seller_id` es siempre el vendedor de la cuenta; `counterpart_id` NULL = el dueño, un perfil = su vendedor a cargo. `amount` 1..100.000.000.000, `received_on`, `confirmed_by` (quien recibe, BR-Z05), `request_id` y `balance_before`/`balance_after`, el saldo de esa cuenta al confirmar, amarrados por `settlement_transfers_balance_check` |
| `settlement_prize_payments` | Quién pagó un premio ganado: `payer = 'seller'` con `payer_id` (el vendedor de la boleta o su vendedor a cargo) u `'organization'` sin él (`settlement_prize_payments_payer_check`). FK compuesta a `lottery_ticket_matches` —la identidad del historial, D-208— y a `raffle_prizes`; la boleta y su vendedor se copian (`ticket_id`, `ticket_seller_id`). `amount` 1..10.000.000.000, `value_was_pending` (el valor se escribió porque el premio no lo tenía cierto), `paid_on`, `confirmed_by` y `request_id` |
| `settlement_closings` | La foto de una cuenta saldada: `seller_id` + `counterpart_id` (NULL = la cuenta con el dueño), `version` desde 1 —única con `nulls not distinct`—, `figures` (jsonb) y su `fingerprint` (md5, 32 hex), `closed_by`, `cause` (`transfer`, `prize_payment` o `manual`) y `cause_id`, nulo solo en `manual` |

Las entregas y los pagos de premios llevan la anulación —`voided_at`, `voided_by` y `void_reason` de 5 a 500
caracteres sin espacios en los extremos— con un CHECK de todo o nada. Las FK a personas van a `memberships (profile_id,
organization_id)` y la de la rifa a `raffles (id, organization_id)`: nadie de otra organización cabe en una fila. Las 19
llaves hacia tablas que ya existían se añaden **al final de la migración** (su sección 10): cada una bloquea las
escrituras de la tabla a la que apunta hasta confirmar, y dentro de cada `create table` ese cerrojo duraba casi todo el
archivo (`RUNBOOK` §11.0).

| Garantía | Cómo |
|---|---|
| Nada se borra | `settlement_rows_guard` (`BEFORE UPDATE OR DELETE`) en las tres: ningún `DELETE` |
| Solo la anulación, una vez | El mismo disparador: de una entrega o de un pago solo cambian las tres columnas de anulación y una fila anulada no se vuelve a tocar; un cierre no se modifica nunca (BR-Z18) |
| Un pago vigente por premio | Índice único parcial `settlement_prize_payments_live_key (match_id, prize_id) where voided_at is null` (BR-Z08) |
| Reintentar no duplica | `unique (organization_id, request_id)` en las entregas y en los pagos de premios: la misma solicitud devuelve lo que ya se guardó |
| Nadie lee ni escribe directamente | RLS `enable` + `force` **sin ninguna política** y ningún privilegio de tabla para `anon` ni `authenticated`; `service_role` conserva `SELECT` para el diagnóstico (BR-Z17) |

**Tipos.** `settlement_transfer_kind` (`delivery`, `refund`), `settlement_prize_payer` (`seller`, `organization`),
`settlement_close_cause` (`transfer`, `prize_payment`, `manual`) y `settlement_account_status` (`no_activity`,
`missing_info`, `pending`, `partial`, `in_favor`, `to_close`, `closed`), que **no se guarda**: lo deriva la lectura.

**Las lecturas internas**, que no ejecuta ninguna sesión:

| Función | Qué hace |
|---|---|
| `settlement_seller_figures(org, rifa)` | Una fila por persona con algo en la rifa, con la estructura de equipos de HOY: boletas activas, vendidas y pagadas; `collected` (Σ `sale_price` de las pagadas, BR-Z02); `partial_paid` (lo abonado a las vendidas sin pagar, BR-Z03); `earned`, `team_earned` y `rate` **leídos de `seller_commissions`**; los premios que pagó y el costo de los premios de sus boletas; lo entregado y lo devuelto con el dueño, con cualquier vendedor a cargo y con el de hoy; y lo que le entregaron sus integrantes |
| `settlement_account_rows(org, rifa)` | **La única definición de una cuenta.** Una fila por cuenta con el dueño (titular + equipo de hoy) y por cuenta de un integrante con su vendedor a cargo: `owner_share`, `total_due`, `balance`, `owner_gain` (solo con el dueño), el estado derivado, `figures` y su huella, y el cierre vigente (`closing_version`, `closing_figures`, `changed_after_close`) |
| `settlement_award_rows(org, rifa)` | Cada premio de `prize_award_rows` (D-208) con su pago vigente, y cada pago vigente cuyo premio ya no aparece (`award_missing`). Lleva `client_id`: solo la usa la lectura del propio vendedor |
| `settlement_lock(rifa, titular)` | `pg_advisory_xact_lock` de la cuenta con el dueño: toda escritura que mueve su dinero se ordena ahí (BR-Z12) |
| `settlement_payer_problem(…)` | Quién pudo pagar un premio y quién puede registrarlo (BR-Z07): nulo si quien llama puede; si no, la frase que se enseña |
| `settlement_try_close(…)` | Guarda la versión siguiente del cierre si la cuenta quedó en $0 y sin nada pendiente, y la audita (BR-Z11) |

La fórmula se escribe una vez, en la cabecera de la migración y en D-241: `parte = cobrado − ganado − ganado_de_equipo
− premios_que_pagó − entregado + devuelto + recibido_de_integrantes − devuelto_a_integrantes`. La cuenta de un integrante
es su parte; la cuenta con el dueño, la suma de las partes del titular y de su equipo de hoy.

**Las 14 RPC de una sesión**, con `EXECUTE` solo para `authenticated`. Autorizan dentro, por la capacidad o por la
relación de equipo de hoy:

| Escritura | La ejecuta |
|---|---|
| `settlement_record_transfer(rifa, vendedor, tipo, importe, fecha, saldo_esperado, solicitud)` | Quien recibe: el personal con `settlements.manage` la entrega de un vendedor directo; el vendedor a cargo, la de un integrante; el propio vendedor, una devolución |
| `settlement_record_prize_payment(rifa, coincidencia, premio, pagador, fecha, solicitud, pagador_id?, importe?)` | Quien recibe las entregas del pagador (BR-Z07). `importe` solo cuando el valor del premio no es cierto |
| `settlement_void_transfer(id, motivo)` · `settlement_void_prize_payment(id, motivo)` | Quien recibió la entrega o la devolución; quien podría registrar hoy ese pago (BR-Z14) |
| `settlement_confirm_close(rifa, vendedor, huella)` | Quien recibe las entregas de esa cuenta, con la huella que tenía a la vista |

| Lectura | Para |
|---|---|
| `staff_settlement_overview`, `staff_settlement_accounts` (búsqueda, estado y página, en la base), `staff_settlement_account`, `staff_settlement_prizes`, `staff_settlement_transfers` | El personal con `settlements.manage`; cero filas a quien no la tiene. **Ningún campo de cliente** |
| `seller_settlement_account(rifa, integrante?)`, `seller_settlement_team`, `seller_settlement_prizes(rifa, integrante?)`, `seller_settlement_transfers(rifa, integrante?)` | El vendedor sobre su cuenta y el vendedor a cargo sobre la de cada integrante de hoy. `partial_paid` y el cliente de un premio, solo en la vista propia (BR-Z03, BR-Z13) |

La lista exacta vive en `scripts/settlement-function-grants.ts` (14 de sesión y 7 internas) y la migración se comprueba
a sí misma al aplicarse (`SECURITY` §4.27).

**La capacidad.** `app_capability_catalog()` y `app_role_default_capabilities()` ganan `settlements.manage`, del Dueño y
del Administrador; `create or replace` conserva los privilegios de la `0066`. Como `has_org_capability` la resuelve en
cada llamada desde el rol, **ninguna fila cambia**: los administradores de hoy la tienen desde que se aplica.

**Revertir** es una migración nueva y, sin filas, exacta (la nota del final de la `0080`). Con filas, primero se
exportan: son la historia del dinero entregado.

### 4.27 Inventario común y apartados (`0081` y `0082`, BR-N15..BR-N18, BR-I17..BR-I32, D-257 y D-258)

> 🟡 **Solo en local.** La `0081` no está en el proyecto real; su publicación no está autorizada (D-257,
> Consecuencias).

**Tener vendedor es custodia, no estado.** Una boleta sin vendedor (`seller_id` nulo) es del inventario común de su
rifa, y el CHECK `tickets_without_seller_is_inventory` la deja solo `available` o `cancelled`, sin cliente, sin
`sale_price` ni `base_price`, sin `sale_date` ni `assigned_at` y con `paid_amount = 0`. `inventory_status` y su
máquina de estados no cambian.

| Tabla | Qué guarda |
|---|---|
| `ticket_generation_runs` | Una generación por rangos: rifa, los dos rangos como texto (con su ancho, BR-N15), `request_id` (`unique (organization_id, request_id)`: confirmar dos veces devuelve la misma), `total_count`, el avance **confirmado** `processed_count`, `created_count`, `existing_count` y `existing_generated_count` (las que ya existían y había creado otra generación), `status` (`in_progress` o `completed`), `created_by` y sus fechas. CHECK de los dos rangos con `ticket_generation_range_problem` y del total, 1..100.000 |
| ↳ desde `0084` | En una rifa de un solo número, `weekly_from` y `weekly_to` son `NULL` (los dos o ninguno) y `total_count` es el tamaño del único rango. Los extremos se guardan **ya rellenados** con las cifras de su número (BR-N24): repetir con «0» o con «0000» es la misma generación |
| `ticket_holds` | Un apartado: boleta, rifa, vendedor (FK compuesta a su membresía), `request_id` (`unique (organization_id, seller_id, request_id)`, BR-I25), `started_at`, `expires_at`, `extended_at` (la única extensión), `ended_at` y `end_reason` (`returned`, `expired`, `sold` o `seller_inactive`), los dos juntos o ninguno. **Vigente = `ended_at is null and expires_at > now()`** (BR-I22). Un índice parcial único deja **uno abierto por boleta**. La boleta no se modifica al apartar |
| `raffle_hold_settings` | La duración (5..180 min) y el cupo (0..100) de una rifa (BR-I27), con `updated_by`. Sin fila valen los de siempre, 30 y 10. La escribe solo `set_raffle_hold_settings` |

Las tres tienen RLS **forzada y sin políticas**, y ningún privilegio para `authenticated` ni `anon`: todo pasa por las
funciones (I-111). Sus FK a `raffles` y a `memberships` son RESTRICT; la de `ticket_holds` a `tickets`, CASCADE.

**Las funciones.** Del personal: `admin_ticket_generation_preview`, `admin_start_ticket_generation`,
`admin_process_ticket_generation` (un bloque de 5.000 por llamada, desde el avance confirmado; BR-N18; el primero y el
último ejecutan `analyze (skip_locked) tickets` antes de confirmar, para que los lotes se entreguen nada más generar,
I-214 y D-260),
`admin_ticket_generation_runs`, `admin_ticket_generation_existing` (paginada), `admin_assign_inventory_tickets` y
`admin_recover_inventory_tickets` (lotes, todo o nada, con `lock_ticket_batch`). Del Dueño: `set_raffle_hold_settings`
(capacidad `raffles.holds.manage`); de lectura para la organización, `raffle_hold_settings_for`. Del vendedor:
`seller_inventory_summary`, `seller_inventory_tickets` (disponibilidad `free`, `held_by_me`, `mine` o `unavailable`, y
nulos el identificador y el vencimiento de lo ajeno; BR-I21), `seller_ticket_holds` (con el precio de la rifa, lo
mínimo que puede cobrar quien pregunta y `server_now`), `take_ticket_hold`, `extend_ticket_hold`, `return_ticket_hold`
y `sell_ticket_hold` (que llama a `assign_ticket_row`). Todas `security definer` con `search_path` fijo; ninguna recibe
el actor, que sale de `auth.uid()`.

**Lo que se amplió.** `admin_list_tickets` (nuevo filtro `p_custody`, y `held_by` y `hold_expires_at`),
`admin_ticket_detail`, `admin_ticket_bulk_eligibility` (`held_by`, `can_assign_to_seller`, `can_recover`) y
`admin_ticket_inventory` (`tickets_held`), recreadas con `drop`/`create` y sus privilegios; `assign_ticket_row` y
`bulk_change_ticket_seller` exigen boleta con vendedor; `tickets_enforce_seller_role` admite el nulo; y
`match_lottery_result` deja fuera las boletas sin vendedor (§6.h).

**Revertir** es una migración nueva, exacta mientras no exista ninguna boleta sin vendedor ni ningún apartado (la
nota del final de la `0081`). Con boletas generadas, primero hay que decidir qué pasa con ellas.

**El catálogo interno en una rifa de un número (`0086`, I-218; solo en local).** `seller_inventory_tickets` exige el segundo número solo cuando la rifa lo tiene (`number_group_count = 2`). Hasta la `0086` lo exigía siempre y, en una rifa de un número, no devolvía ninguna boleta.

**De dónde salió la venta (`0082`, BR-I32, D-258; también solo en local).** `tickets.sold_from_hold` dice que la venta
vigente salió de un apartado. `sell_ticket_hold` la pone **después** de `assign_ticket_row`, en la misma transacción
—el CHECK `tickets_sold_from_hold_is_a_sale` no la admite en una boleta todavía disponible—, y `release_ticket_client`
la quita: si estaba puesta, la liberación deja también `seller_id` nulo y la boleta vuelve al inventario común
(§6.g.3). Corregir el cliente o el precio no la tocan. Ninguna venta anterior a la `0082` la lleva. La `0082` se
publica con la `0081`, nunca después (D-258).

---

## 4.bis Lo que falta del encargo de cobro — **NADA: LAS CINCO TABLAS EXISTEN**

> ✅ **YA NO FALTA NINGUNA TABLA.** Las etapas 1 a 5 están entregadas: §4.15 y §4.16 (`0051`),
> §4.17 (`0052`), §4.18 (`0053`) y §4.19 (`0054`). Esta sección se conserva vacía a propósito, como
> rastro de que existió un plan y de que se cumplió entero. **Lo que queda del encargo no es
> modelo de datos**: es la auditoría integrada (Etapa 6) y la promoción a producción (Etapa 7).

**`pg_net` ya se usa** desde la `0054`: lo emplea `wake_push_dispatcher()` para tocar el Route
Handler. Es el **único** sitio del encargo que habla hacia afuera desde la base, y lo que manda no
es ese toque sino la cola.


### 4.28 `raffle_number_format_audits` (`0084`, BR-N23, D-261)

Una fila por rifa que **ya existía** al aplicar la `0084`: qué estructura se le asignó y cómo estaban sus boletas. Es
la evidencia de que la compatibilidad no se dedujo de los datos, sino que se asignó y se midió.

| Columna | Qué guarda |
|---|---|
| `raffle_id` (PK) / `organization_id` | La rifa, con FK compuesta a `raffles` |
| `audited_at` / `source` | Cuándo y qué migración (`'0084'`) |
| Las cinco de la estructura | Lo que se le asignó: `Diario` 4 + `Semanal` 4 |
| `tickets_count` / `tickets_with_numbers` | Sus boletas, y cuántas tenían números |
| `nonconforming_count` / `nonconforming_by_status` | Cuántas no cumplían ese formato, y por estado (`jsonb`) |
| `daily_lengths` / `weekly_lengths` | Los anchos que había en cada número |

RLS forzada y **solo la lee la service role**: ninguna sesión la ve. La migración no la vuelve a escribir.

### 4.29 Portal del comprador (`0085`, BR-Y01..BR-Y30, D-263 y D-264; **solo en local y apagado por omisión**)

Doce tablas nuevas, una columna en `ticket_holds` y dos disparadores. **Todas con RLS forzada, sin políticas y sin
privilegios para ninguna sesión**: se leen y se escriben solo por funciones SECURITY DEFINER (BR-Y20, el patrón de
BR-Z17). La service role puede leerlas.

| Tabla | Qué guarda | Claves y reglas |
|---|---|---|
| `app_feature_flags` | Las banderas de la aplicación; hoy solo `buyer_portal`, que nace en `false` | `key` PK; la cambia solo `set_app_feature_flag` (service role) |
| `buyer_accounts` | La cuenta de comprador: nombre, correo, celular E.164 y país, y su origen (`signup` o `existing_identity`) | Una por usuario de Auth (`auth_user_id` único); `CHECK` con `buyer_name_problem` y `buyer_phone_problem` (BR-Y01, BR-Y03) |
| `buyer_identifiers` | Correo y celular **como métodos de acceso**: `login_enabled`, `verified_at`, `in_conflict` | Uno por tipo y cuenta; un valor que ingresa es único (`buyer_identifiers_login_value`); un celular **nunca** tiene `verified_at` (BR-Y02) |
| `buyer_consents` | Lo aceptado, con documento, **versión**, fuente y hora | Términos y datos solo se guardan aceptados; la comercial, en los dos sentidos (BR-Y04) |
| `buyer_account_events` | La bitácora propia de la cuenta: registro, perfil, carrito, envío, vínculos | Sin actor interno: el comprador no tiene perfil |
| `raffle_public_reservation_settings` | La reserva de una rifa: minutos (5 a 180) y la prórroga **guardada y apagada** | `CHECK (not auto_extension_enabled)`: no se puede encender (BR-Y11) |
| `buyer_carts` / `buyer_cart_items` | El carrito, uno por comprador, vendedor y rifa, y sus boletas | Una boleta una vez por carrito; borrar el carrito borra sus filas (BR-Y07) |
| `buyer_requests` | La solicitud enviada: referencia, `request_key`, copia de nombre, correo y celular, plazo, cuentas de asignadas y devueltas, y el cliente cuando ya se eligió | Referencia `S` + 6; `(buyer_account_id, request_key)` único; 1 a 1.000 líneas (BR-Y12, BR-Y13) |
| `buyer_request_lines` | Cada boleta de la solicitud, con su apartado (`hold_id`) y cómo terminó: `pending`, `assigned` (con lo recibido y el precio) o `returned` | Un apartado por línea; una boleta una vez por solicitud |
| `buyer_request_operations` | Cada operación del vendedor: líneas, huella, lo asignado, lo devuelto, lo recibido y el pago | PK = el identificador que manda la pantalla: repetirla devuelve lo guardado (BR-Y20) |
| `buyer_client_links` | El vínculo entre una cuenta y un cliente de UN vendedor: `proposed`, `active` o `rejected`, con su origen | Un cliente vivo con una sola cuenta (`buyer_client_links_one_live_per_client`); FK compuesta al cliente y al vendedor (BR-Y17..BR-Y19) |
| `buyer_purchases` | Las ventas que le corresponden al comprador, con sus números, precio y fecha de ese momento, y cuándo y por qué dejaron de ser suyas | Una abierta por boleta (`buyer_purchases_one_open_per_ticket`); `source` = `request` o `link`; `end_reason` = `released`, `client_changed` o `cancelled` (BR-Y26, BR-Y27) |

**Lo que cambia en tablas que ya existían**

| Dónde | Qué |
|---|---|
| `ticket_holds.kind` | `seller` (los apartados de D-257) o `public` (la reserva de una solicitud), con su índice parcial. Las funciones de D-257 se acotan a `seller` (D-264) |
| `tickets_guard_public_reservation` | BEFORE UPDATE OR DELETE: una boleta disponible con reserva vigente no se toca (BR-Y14) |
| `tickets_track_buyer_purchases` | AFTER UPDATE: abre y cierra las filas de `buyer_purchases` al vender, liberar, cambiar el cliente o anular |
| `on_auth_user_buyer_sync` (en `auth.users`) | Lleva a `buyer_identifiers` la confirmación del correo y, con ella, ocupa el celular (BR-Y03, BR-Y05) |
| `notifications` | El tipo `buyer_request.submitted` y el índice único `notifications_buyer_request_once`: un aviso por solicitud (BR-Y15) |
| `public_catalog_tickets` / `public_catalog_seller` | Lo reservado no se publica y cuenta como tomado (BR-Y14) |

**Llaves foráneas hacia tablas vivas** (al final de la `0085`, en un solo bloque): `buyer_request_lines` y
`buyer_purchases` a `tickets` **con `on delete restrict`**. Por eso una boleta que estuvo en una solicitud o en una
compra del catálogo **no se puede eliminar** (BR-B05) y la pantalla lo dice (`src/lib/errors.ts`); se anula.

**Revertir** es una migración nueva, con los pasos de la nota final de la `0085`.

**Un correo, una cuenta de comprador (D-265; sin migración).** Lo garantizan tres restricciones que ya existían, y
ninguna depende de la pantalla: el índice único de Auth sobre el correo (`users_email_partial_key`; Auth lo guarda en
minúsculas y rechaza los espacios exteriores), `buyer_accounts_auth_user_key` —una cuenta por identidad— y
`buyer_identifiers_login_value` —el correo de **toda** cuenta se guarda en minúsculas y sin espacios, con
`login_enabled` desde que nace y nada lo apaga, así que es único entre cuentas—. Con dos registros a la vez, o con dos
identidades cuyo correo solo cambia en mayúsculas o espacios (puesto a mano, sin pasar por Auth), la segunda falla
entera con `23505`; y un comprador no puede pasar su correo de Auth al de otro, porque `buyer_sync_auth_user` choca
con el mismo índice (BY-41, BY-42). **Si algún día el correo deja de ser un identificador con `login_enabled`, esa
garantía desaparece** y hay que poner un índice único en `buyer_accounts (email)`.

**«Mis solicitudes» agrupa en la base (`0087`, D-265; solo en local).** `buyer_requests_list` acepta `p_state =
'pending'` —`new`, `partial` y `expired`— además de los valores de siempre (`open` sigue siendo `new` y `partial`, y
cada estado suelto, él mismo); el filtro se aplica antes de `limit`/`offset` y de `count(*) over ()`. Misma firma y
privilegios; `seller_buyer_requests` no cambia.

**«Cómo pagar»: las cuentas del vendedor de una solicitud (`0088`, D-267, BR-Y31; solo en local).** Una función de
lectura, `buyer_request_payment_accounts(p_request_id)`, `stable` y `security definer`: `require_buyer()`, la
solicitud tiene que ser del comprador, y el vendedor y la organización salen **de ella**. Devuelve las cuentas
**activas** de `seller_payment_accounts` en su `sort_order`, con `sort_order`, `kind`, `holder_name`, `phone`,
`bank_name`, `account_type`, `account_number` e `identifier` —**sin `id`, `label` ni fechas**—, y solo si la
solicitud está en `new` (`buyer_request_state`) y `buyer_catalog_open` es cierto; en otro caso, cero filas, igual
que una ajena. Sin tablas, columnas, índices ni datos nuevos: `seller_payment_accounts` conserva su única política.
Ejecutable por `authenticated`, no por `anon`. Revertir: una migración nueva con `drop function`.

---

### 4.30 La boleta promocional (`0089`, BR-Y33..BR-Y40, D-268; **solo en local y detrás del portal del comprador**)

Tres tablas con **RLS forzada, sin políticas y sin privilegios** para `authenticated` ni `anon` (la service role solo
lee): todo pasa por funciones `security definer`, el patrón de la `0085`.

| Tabla | Qué guarda | Claves y reglas |
|---|---|---|
| `promo_assets` | Las imágenes del Dueño: `organization_id`, `mime_type` (`image/png` o `image/jpeg`), `byte_size`, `sha256` y `data` (`bytea`), `created_by`, `created_at` | `byte_size = octet_length(data)` y de 1 a 3 MB; única por `(organization_id, sha256)`; `(id, organization_id)` única para las llaves compuestas. **Inmutable**: `promo_assets_immutable` rechaza todo `UPDATE` y `DELETE` |
| `raffle_promo_versions` | Cada versión de la boleta de una rifa: `layout` (`boleta_v1`), `version_number`, `based_on_version_id`, los tres textos (`kicker`, `daily_label`, `weekly_label`), las tres imágenes (`main_asset_id`, `daily_asset_id`, `weekly_asset_id`), `request_key`, `locked_at` y quién y cuándo | Llaves compuestas a `raffles (id, organization_id)`, a la versión de origen **de la misma rifa** y a `promo_assets (id, organization_id)`; únicas `(raffle_id, version_number)`, `(raffle_id, request_key)` e `(id, raffle_id)`. `raffle_promo_versions_guard`: ninguna se borra, la identidad no cambia y, con `locked_at` puesto, nada cambia |
| `raffle_promo_selections` | La versión en uso de cada rifa: `raffle_id` (clave primaria), `organization_id`, `version_id`, `activated_by`, `activated_at` | Una fila por rifa; `(version_id, raffle_id)` apunta a `raffle_promo_versions (id, raffle_id)`: no puede apuntar a la versión de otra rifa |

**Funciones.** Del personal, con `raffles.promo.manage` (`has_org_capability`): `staff_promo_raffle` y
`staff_promo_versions` (lectura; cero filas sin la capacidad o con una rifa ajena), `staff_promo_preview_input`
(lo que dibuja la vista previa, en `jsonb`), `staff_promo_create_version` (idempotente por `p_request_key`, con cerrojo
consultivo por rifa), `staff_promo_update_texts`, `staff_promo_store_asset` (decodifica el base64, comprueba firma y
tamaño, calcula la huella, guarda y pone la imagen en un hueco), `staff_promo_clear_asset` y
`staff_promo_activate_version` (cerrojo por rifa, `changed = false` en un reintento y rechazo si la versión en uso no
es `p_expected_active_id`; pone `locked_at` la primera vez). Del vendedor, si el cliente es suyo:
`seller_promo_client_raffles` y `seller_promo_poster_input` (`jsonb` con `status` `ready`, `no_template`,
`no_tickets` o `raffle_inactive`, y `null` si es ajeno). Internas, sin `EXECUTE` para nadie: `promo_text_problem`
(las frases de los textos, iguales a `PROMO_TEXT_MESSAGES`), `promo_raffle_categories` (premio principal y recuentos
diario y semanal de los premios **configurables vigentes**), `promo_client_tickets` (el conjunto y su orden:
`assigned_at desc nulls last, daily_number, weekly_number nulls first, id`, con `count(*) over ()`),
`promo_render_payload`, `promo_managed_version`, `promo_managed_raffle` y `promo_require_editable_raffle`. Todas
piden el portal encendido (`buyer_portal_require_enabled`); las de lectura son `stable`. La capacidad nueva entra en
`app_capability_catalog()` y solo en la del Dueño de `app_role_default_capabilities`.

**Bitácora.** `write_audit_log` con `entity_type = 'raffle'` y las acciones `raffle.promo_version_created`,
`raffle.promo_version_updated`, `raffle.promo_asset_set` y `raffle.promo_version_activated`: números de versión,
textos e identificadores de imagen; nunca los bytes.

Revertir: una migración nueva que retire las funciones y las tablas (selecciones, versiones, imágenes) y devuelva el
catálogo de capacidades al de la `0081`.

### 4.31 Si un cliente tiene portal (`0090`, BR-Y42, D-269; **solo en local y detrás del portal del comprador**)

Una función, sin tablas ni datos nuevos: `seller_client_portal_status(p_client_id uuid) returns text`. Devuelve el
estado del vínculo del cliente con una cuenta de comprador (`buyer_client_links`): `active` o `proposed` si hay uno
vivo —el índice `buyer_client_links_one_live_per_client` deja uno como mucho—; si no, `rejected` si alguno se
rechazó; y `null` sin vínculo. Solo para el **vendedor del cliente** (`clients.seller_id = auth.uid()` y rol
`seller`): a otro vendedor, al personal o con un id inexistente responde `null`, igual. No devuelve quién es el
comprador. `stable`, `security definer` con `search_path` fijo, pide el portal encendido
(`buyer_portal_require_enabled`) y solo `authenticated` tiene `EXECUTE`. La usan la boleta promocional —imagen y
mensaje— y su ruta (`getClientPortalStatus`).

Revertir: una migración nueva con `drop function seller_client_portal_status(uuid)`; el código que la usa deja de
pedir el enlace y el aviso del portal.

### 4.32 La compra del comprador: etapa, pago declarado y abonos (`0091`, BR-Y46..BR-Y58, D-272; **solo en local y detrás del portal del comprador**)

Purchase & Sales Experience V2, fase P01. No renombra nada: una «compra» es una fila de `buyer_requests`.

**Columnas nuevas**

| Tabla | Columna | Qué guarda |
|---|---|---|
| `raffle_public_reservation_settings` | `review_minutes` (60 a 10080, o `null`) | Cuánto se protege un pago declarado en esa rifa. `null` = 1440 (`buyer_review_default_minutes`) |
| `buyer_requests` | `payment_declared_at` | Cuándo declaró el comprador, **la primera vez** |
| | `review_due_at` | Fin del plazo de revisión. Desde la declaración, `expires_at` vale lo mismo |
| | `review_overdue_notified_at` | Cuándo se le recordó al vendedor que el plazo venció (una vez) |
| | `cancelled_at`, `cancelled_by` (`'buyer'`) | Quién canceló y cuándo; las dos o ninguna |

**Tabla nueva: `buyer_payment_reports`** — el historial de lo que el comprador **dijo** haber pagado. No es dinero.

| Campo | Notas |
|---|---|
| `kind` | `purchase` (de una compra en proceso) o `installment` (de una boleta ya confirmada) |
| `request_id` / `purchase_id` | Uno de los dos, según `kind` (`buyer_payment_reports_target`) |
| `report_key` | Idempotencia: única por comprador (`buyer_payment_reports_key`) |
| `reopened_count` | Veces que volvió a abrir WhatsApp después: no reinicia nada |
| `resolved_at`, `resolution` | `attended` (el vendedor atendió la compra), `payment_registered` (entró un abono a esa boleta) o `purchase_ended` (la boleta dejó de ser suya). Las dos o ninguna |

Índices: `buyer_payment_reports_one_per_request` (una declaración por compra), `…_one_open_per_purchase` (una abierta
por boleta), `…_seller_open_idx` y `buyer_requests_review_due_idx` (lo que mira el cron). RLS forzada, **sin
políticas** y sin privilegios para `authenticated`: solo `service_role` lee.

**La etapa** — `buyer_request_stage(line_count, assigned, returned, expires_at, payment_declared_at, review_due_at)`,
inmutable salvo por la hora:

| Etapa | Condición, en este orden |
|---|---|
| `confirmed` | Todas las líneas atendidas y al menos una asignada |
| `cancelled` | Todas atendidas y ninguna asignada |
| `attention` | Pago declarado y `review_due_at` ya pasó |
| `reported` | Pago declarado |
| `awaiting_payment` | `expires_at` en el futuro |
| `expired` | Lo demás |

`buyer_request_state` (0085) **no cambia**.

**Cómo se protege un pago declarado.** `buyer_declare_payment` pone `expires_at = 'infinity'` en el apartado público
(`ticket_holds`) de cada línea pendiente. Toda lectura que decide «vigente» usa `ended_at is null and expires_at >
now()`, así que ninguna se reescribe. `seller_ticket_reservations` se redefine solo para enseñar el fin del plazo en
vez de `infinity`.

**Funciones** (`security definer`, `search_path` fijo; las del comprador pasan por `require_buyer()`):

| Función | Quién | Qué hace |
|---|---|---|
| `buyer_declare_payment(request, report_key)` | comprador | `declared` · `already_declared` · `expired` · `closed` · `limit` · `not_found`. Bloquea la solicitud, exige cada apartado pendiente vivo, protege, guarda el reporte y avisa una vez |
| `buyer_cancel_request(request)` | comprador | `cancelled` · `already_cancelled` · `declared` · `has_assigned` · `expired` · `closed` · `not_found` |
| `buyer_declare_installment(purchase, report_key)` | comprador | `declared` · `already_declared` · `paid` · `limit` · `not_found` |
| `buyer_purchases_in_process()`, `buyer_tickets_summary()`, `buyer_purchase_progress(request)`, `buyer_purchase_report(purchase)`, `buyer_catalogs()` | comprador | Las lecturas de «Mis boletas», de la compra y de «Comprar» |
| `buyer_payable_accounts(request, purchase)` | comprador | Las cuentas del vendedor (BR-Y54). Uno de los dos argumentos |
| `raffle_payment_review_minutes_for(raffle)` / `set_raffle_payment_review_minutes(raffle, minutes)` | personal / Dueño (`raffles.holds.manage`) | Leer y cambiar el plazo; el cambio queda en la bitácora (`raffle.payment_review_minutes`) |
| `process_due_payment_reviews()` | `service_role`, cron `buyer-payment-reviews-due` (`*/5 * * * *`) | Recuerda al vendedor las compras con el plazo vencido. **No libera nada** |

**Disparadores:** `buyer_requests_guard_limits` (antes de insertar: los límites de BR-Y52),
`buyer_request_lines_resolve_report` (al atender una línea), `payment_allocations_resolve_installment_report` (al
entrar un abono a la boleta) y `buyer_purchases_close_reports` (al cerrarse la compra del comprador).

**Avisos nuevos** (`notifications.kind`): `buyer_request.payment_reported`, `buyer_request.review_overdue`,
`buyer_request.cancelled` y `buyer_purchase.payment_reported`, con índices únicos para que cada uno salga una vez.

**Lo que toca tablas vivas** va al final de la migración, en un bloque: la restricción de `notifications.kind` y los
disparadores sobre `payment_allocations` y `buyer_purchases`. Ninguna tabla que existe en producción cambia de
columnas.

**Revertir:** `supabase/recovery/0091_a_0090.sql`, a mano. Conserva solicitudes, líneas, compras, pagos y bitácora;
pierde las declaraciones y quién canceló. Se niega si quedan compras con el pago declarado sin atender, salvo
`set rifas.recovery_force = 'on'`, que cierra sus apartados como vencidos. Ensayado en QA: el esquema que deja es
idéntico al de la `0090`, y volver a aplicar la `0091` deja el de una base recién migrada.

---

### 4.33 La desactivación segura de vendedores (`0092`, BR-Y59..BR-Y66, D-274; **solo en local**)

Sin tablas ni columnas nuevas.

| Objeto | Qué es |
|---|---|
| `member_exit_counts(org, perfil)` | **Interna.** Tres recuentos: compras pendientes de pago vigentes, compras con pago declarado y boletas por atender, y avisos de abono sin resolver. La única definición de «lo pendiente» |
| `memberships_guard_safe_exit`, `profiles_guard_safe_exit` | Disparadores **antes** de `UPDATE`: al quitar el acceso a un vendedor o cambiarle el rol, rechazan si los dos últimos recuentos suman más de cero. La variable de sesión `rifas.member_suspension` salta la guarda, y solo la pone `suspend_member` |
| `member_exit_release(org, perfil)` | **Interna.** Cancela las compras pendientes de pago vigentes (líneas `returned`, `cancelled_by = 'seller_inactive'`, bitácora `buyer_request.cancel_seller_exit`) y cierra los demás apartados, **menos** los públicos sin vencimiento. La llaman `memberships_end_ticket_holds` y `profiles_end_ticket_holds`, que ya no cierran a ciegas |
| `seller_receiving_lock(org, vendedor)` | **Interna.** Candado compartido (`FOR SHARE`) sobre la membresía, y si puede recibir |
| `buyer_declare_payment`, `buyer_declare_installment` | Envolturas que toman ese candado y llaman a `…_unlocked`, el cuerpo de la `0091`. Resultado nuevo: `seller_inactive` |
| `buyer_requests_require_active_seller` | Disparador antes de insertar una compra: el mismo candado |
| `member_deactivation_blockers(org, perfil)` | Lo que lee el personal: activo, los tres recuentos, rifas con el cierre de cuentas sin terminar y si quien pregunta puede suspender |
| `suspend_member(org, perfil, motivo)` | La suspensión: capacidad `members.suspend`, motivo de 10 a 500 caracteres, bitácora `user.suspend` |
| `buyer_requests_cancelled` | La restricción admite `cancelled_by = 'seller_inactive'` |
| `app_capability_catalog()` | Añade `members.suspend` (solo el Dueño) |

Reverso: `supabase/recovery/0092_a_0091.sql`.

### 4.34 La experiencia del vendedor: Ventas pendientes y «No encuentro el pago» (`0093`, BR-Y68..BR-Y78, D-275; **solo en local**)

| Objeto | Qué es |
|---|---|
| `buyer_requests.attention_flagged_at`, `attention_reason`, `attention_flagged_by` | La marca de «No encuentro el pago». Las tres van juntas, solo con pago declarado, y el motivo hoy es `payment_not_found` |
| `seller_flag_buyer_request(compra, motivo)` | Marca una compra con pago avisado: da por cumplido `review_due_at`, no toca apartados ni dinero, y escribe `buyer_request.flag`. Resultados: `flagged`, `already_flagged`, `not_declared`, `closed`, `not_found` |
| `buyer_declare_payment` | Además: con la compra marcada responde `resent`, borra la marca, abre un plazo nuevo y avisa (`buyer_request.payment_resent`) |
| `buyer_purchase_progress` | Devuelve además `attention_reason` |
| `seller_pending_sales(límite, desplazamiento)` | Las compras del vendedor con boletas por atender y etapa `attention`, `reported` o `awaiting_payment`, en ese orden |
| `seller_pending_sales_count()` | `needs_action`, `awaiting_buyer`, `installment_reports` |
| `seller_recent_closed_sales(límite)` | Vencidas o canceladas en los últimos 7 días |
| `seller_installment_reports(límite)` | Abonos avisados sin registrar, con su boleta y su cliente |
| `seller_purchase_progress(compra)` | Etapa, motivo, por atender, valor, y si se puede marcar |
| `buyer_payable_accounts` | Para un abono ya no exige el catálogo abierto: vendedor activo y rifa `active` o `closed` |
| `buyer_abuse_policy()` | **Interna.** Los cuatro límites en una fila; las cuatro funciones de la `0091` la leen |
| `notifications_kind_check` | Admite `buyer_request.payment_resent` |

`seller_process_buyer_request`, `buyer_request_stage` y `buyer_request_state` **no cambian**. Reverso: `supabase/recovery/0093_a_0092.sql`.

### 4.35 Realtime Sync, la bandeja del comprador y el seguimiento (`0094`, `0095`, BR-Y92..BR-Y104, D-280, D-281; **solo en local**)

**`0094` — no guarda datos de negocio.**

| Objeto | Qué es |
|---|---|
| `sync_emit(canal, entidad, id)` | Publica una señal sin datos con `realtime.send`. Una por canal, entidad e id y transacción (memoria en `rifas.sync_sent`, local a la transacción). Nunca lanza |
| `sync_emit_user`, `sync_emit_buyer`, `sync_emit_catalog` | Resuelven el canal: una persona, la sesión de una cuenta de comprador, el catálogo publicado de un vendedor |
| `sync_user_active(persona)` | Si esa persona conserva su acceso. La usan la publicación y la autorización |
| `sync_can_listen(canal)` | Autoriza la escucha. Única función de la `0094` ejecutable por `authenticated` |
| Política `rifas_sync_listen` sobre `realtime.messages` | `select` para `authenticated` con `sync_can_listen`. No hay política de escritura |
| Disparadores `sync_*` (`AFTER`) | Sobre `buyer_requests`, `buyer_payment_reports`, `buyer_purchases`, `buyer_client_links`, `payments`, `payment_allocations`, `tickets` (solo si cambia vendedor, cliente, estado o precio), `ticket_holds`, `notifications` y `memberships` (solo acceso o rol) |

**`0095`.**

| Objeto | Qué es |
|---|---|
| `buyer_notifications` | La bandeja de una cuenta de comprador: `kind`, `entity_type` (`purchase`, `ticket`, `tickets`), `entity_id`, `dedupe_key`, `data`, `read_at`. Único `(buyer_account_id, kind, dedupe_key)`. RLS forzada, sin políticas ni privilegios para `authenticated` |
| `buyer_notify(...)` | Inserta un aviso; un conflicto o un error no lanza |
| `buyer_notify_operation` (diferido, sobre `buyer_request_operations`) | Compra confirmada, parcial, boletas devueltas o cancelada por devolución |
| `buyer_notify_payment` (diferido, sobre `payments`) | Abono registrado o boleta pagada, uno por comprador y pago; nada si el pago es de una venta recién confirmada |
| `buyer_notify_request_changes` (sobre `buyer_requests`) | Pago no encontrado, cancelada por salida del vendedor, vencida |
| `buyer_notification_feed(límite)`, `buyer_notifications_unread_count()`, `buyer_mark_notifications_read(ids)` | Leer, contar y marcar, solo lo propio |
| `buyer_request_line_payments(compra)` | El estado de pago de las boletas confirmadas de una compra del comprador |
| `buyer_requests.expiry_notified_at`, `review_second_reminder_at`, `review_escalated_at` | Marcas de lo ya avisado. No deciden vencimientos ni protección |
| `purchase_followup_policy()` | Los plazos y el tope por pasada, en un solo sitio |
| `process_expired_buyer_requests()` · cron `buyer-purchases-expired`, cada minuto | Marca la compra vencida sin pago |
| `process_purchase_followups()` · cron `buyer-purchase-followups`, cada 5 minutos | Segundo recordatorio y escalamiento por recuentos |
| `notifications.kind` | Dos más: `buyer_request.review_second_reminder`, `sales.attention_escalation`; índices únicos por compra y por (destinatario, vendedor, día) |
| `notifications_name_installment_client` (antes de insertar) | Añade el primer nombre del cliente al aviso de un abono avisado |

Reversos: `supabase/recovery/0095_a_0094.sql` y `0094_a_0093.sql`, en ese orden.

**`0096` — I-234, D-284 (solo en local): un aviso por acontecimiento y ninguna marca sin su aviso.** Sin tablas ni
columnas nuevas; no reescribe datos.

| Objeto | Qué cambia |
|---|---|
| `buyer_notify_request_changes` | Las claves llevan la compra: `'expired:' || id`, `'cancelled:' || id`, `'flag:' || id || ':' || instante`. Antes eran fijas por cuenta |
| `buyer_review_cycle_key(review_due_at)` (nueva, interna) | La clave de un ciclo de revisión: `review_due_at` en microsegundos |
| `buyer_notify_payment_report` | El primer recordatorio (`buyer_request.review_overdue`) guarda su `cycle` en `data` |
| `notifications_buyer_review_overdue_cycle_once` | Sustituye a `notifications_buyer_review_overdue_once`: único por (destinatario, compra, `data->>'cycle'`). Los avisos anteriores no tienen ciclo y ya eran únicos |
| `process_due_payment_reviews`, `process_expired_buyer_requests`, `process_purchase_followups` | Cada compra (o vendedor, en el escalamiento) en su propia subtransacción; la marca se pone solo si el aviso de ese acontecimiento existe. El escalamiento del mismo día **actualiza** su aviso (recuento nuevo, otra vez sin leer) en vez de descartarlo |

Reverso: `supabase/recovery/0096_a_0095.sql`, antes que los de la `0095` y la `0094`.

### 4.36 Cierre de P03 (`0097`..`0100`, D-285..D-288; **solo en QA**)

| Objeto | Qué |
|---|---|
| `buyer_requests.review_cycle` | Entero ≥ 1. Sube con cada reenvío del comprobante después de «No encuentro el pago». Las compras de antes, 1 + los reenvíos de la bitácora |
| Índice `notifications_buyer_review_second_reminder_cycle_once` | Un segundo recordatorio por compra y ciclo (sustituye al de una vez por compra) |
| `payment_operations` | Abono manual ↔ su identificador de operación (único por vendedor) y la huella de sus datos. `payment_id` único; las llaves al pago y al vendedor, en cascada |
| `buyer_line_resolutions` | Resolución sin venta de una boleta: tipo, motivo, confirmaciones, evidencia, a qué devolución pendiente cierra, cuándo se usó y cuándo se cerró. Una devolución pendiente abierta por boleta. Llaves `restrict` |
| `push_subscriptions` | `profile_id` admite nulo; `buyer_account_id` (en cascada) y `owner_epoch`; al menos un dueño |
| `push_outbox` | `notification_id` admite nulo; `buyer_notification_id` (único, en cascada); exactamente una fuente |

### 4.37 Salida de un vendedor: traspaso de clientes y boletas (`0101`, BR-TP01..BR-TP16, D-292; **solo en QA**)

Contrato y recorrido: `purchase-sales-v2/V2-P-15_SPEC.md` §10. Aditiva: aplicarla no cambia ningún dato.

| Objeto | Qué guarda o hace |
|---|---|
| `seller_handovers` | Un traspaso: organización, quien sale, quien recibe, grupos, si se autorizaron los clientes sin cuenta, recuentos, quién lo hizo y su identificador de operación (único: un reintento no repite nada). RLS forzada, sin privilegios para `authenticated` |
| `seller_handover_items` | Cada boleta traspasada, una vez por traspaso: de qué cliente a qué cliente, su compra si la tiene y de qué tipo —sin vender, vendida o solo contacto—. Solo lo escribe `seller_handover_apply`; misma RLS |
| `tickets.original_seller_id` | Quién vendió una boleta traspasada; vacío en las demás. Todas las fórmulas nuevas filtran por él |
| `tickets.contact_seller_id` | Quién atiende una pagada que no cambió de vendedor; vacío = su vendedor |
| `clients.handover_id` | El traspaso que creó ese cliente, para marcarlo como heredado. Un cliente reutilizado no lo lleva, y fuera de un traspaso no se escribe |
| `buyer_client_links.origin` | Admite `handover` |
| `commission_movement` | Valor `inherited_share`: la parte de cada vendedor en una heredada pagada |
| `notifications.kind`, `buyer_notifications.kind` | `seller.handover_received` y `purchase.seller_changed` |
| Disparadores en `payment_allocations` y `tickets` | `payment_allocations_match_ticket_client` y `tickets_keep_allocation_client` sustituyen a `alloc_ticket_client_fk`: el cliente de la asignación es el de la boleta, salvo el cambio que registró un traspaso. `tickets_guard_handover_columns` y `clients_guard_handover_column` impiden escribir las columnas nuevas fuera del traspaso |
| Funciones | `seller_handover_overview`, `seller_handover_protected`, `seller_handover_resolve`, `seller_handover_apply`, `seller_inherited_tickets`, `seller_contact_tickets`, `seller_handover_without_access`, `acting_seller`, `acting_seller_role` |

**Revertir:** `supabase/recovery/0101_a_0100.sql`, ensayado en QA; se detiene sin cambiar nada si un traspaso pasó
una boleta con abonos. El valor `inherited_share` del enum se queda.

### 4.38 P04 de V2: acceso del vendedor, cifras de las heredadas y pagadas ya atendidas (`0102`–`0104`, D-293; **solo en QA**)

Ninguna tabla ni columna guardada nueva; aplicarlas no cambia ningún dato ni ninguna regla de dinero.

| Migración | Objeto | Qué hace |
|---|---|---|
| `0102` | `require_seller_access(org, acción)` | La guarda de BR-A04 para lo que un vendedor escribe sobre sus boletas y sus abonos: pasa un vendedor con acceso activo y, en el paso 1 del traspaso, el Dueño que actúa por él (`acting_seller_role`, 0101). La usan `assign_ticket_row`, cambiar el cliente, liberar, `update_ticket_sale_price` y corregir un abono. No ejecutable por `authenticated` (I-239) |
| `0102` | `profiles_guard_api_columns` | Disparador: por la API (`authenticated`, `anon`) no se cambian el estado, el correo, la activación, la creación ni el identificador de un perfil |
| `0103` | `ticket_paid_before_handover(boleta)` | De una boleta heredada **del vendedor que llama**, lo que otro vendedor recibió antes; de cualquier otra, 0. SECURITY DEFINER: los pagos del anterior no son visibles para quien recibe |
| `0103` | `v_seller_summary`, `v_raffle_summary` | Columna nueva al final, `collected_before_handover`. `total_collected` **no cambia** (lo abonado a las boletas; `pending_amount = total_sold − total_collected`, D-172). Lo que recibió el vendedor es `total_collected − collected_before_handover`. Para el personal vale 0: sus reportes son recuentos (D-198) |
| `0103` | `team_sales_summary` | Su «recaudado» es lo que recibió cada integrante |
| `0103` | `inherited_ticket_shares(rifa)` | Por vendedor, la parte de la ganancia que salió de boletas heredadas (`seller_commissions.inherited_*`, 0101), para que el cierre y las ganancias no lean una rebaja donde hubo un reparto. La leen quien gestiona los cierres, el propio vendedor y su vendedor a cargo |
| `0104` | `seller_handover_tickets` | Una pagada cuenta como «por pasar» solo si no tiene contacto o su contacto también perdió el acceso (I-241); el resto, igual que en la `0101` |

**Revertir:** `supabase/recovery/0104_a_0103.sql`, `0103_a_0102.sql` y `0102_a_0101.sql`, en ese orden, ensayados en QA
(reverso, las pruebas de cada una tras el reverso y reaplicación; evidencia en `build/purchase-sales-v2/p04/`).

## 5. Índices

| Tabla | Índice | Motivo |
|-------|--------|--------|
| `memberships` | `(organization_id, role) WHERE is_active` | Listados de vendedores/administradores |
| `memberships` | `(profile_id) WHERE is_active` | Resolución de sesión en cada request |
| `raffles` | `(organization_id, status)` | Rifa activa y listados |
| `clients` | `(organization_id, seller_id) WHERE archived_at IS NULL` | Cartera del vendedor |
| `clients` | GIN `pg_trgm` sobre `name`, `alias`, `phone`, `email` | Búsqueda por texto parcial |
| `clients` | GIN `pg_trgm` sobre `search_text` (`0017`) | Búsqueda normalizada: acentos y formatos de teléfono (D-079) |
| `tickets` | GIN `pg_trgm` sobre `internal_code` (`0017`) | Quedó **sin uso en la interfaz** desde `0018` (BR-N11); se conserva porque el código sigue siendo el identificador administrativo |
| `tickets` | GIN `pg_trgm` sobre `daily_number` (`0018`) | `like '%123%'`: el comodín inicial impide usar el B-tree |
| `tickets` | GIN `pg_trgm` sobre `weekly_number` (`0018`) | Igual, para el número semanal |
| `tickets` | `(organization_id, raffle_id, inventory_status)` | Tabla global con filtros |
| `tickets` | `(seller_id, raffle_id, inventory_status)` | Portal Seller |
| `tickets` | `(organization_id, raffle_id, daily_number)` | Comparación exacta y por prefijo del número diario |
| `tickets` | `(organization_id, raffle_id, weekly_number)` | Comparación exacta y por prefijo del número semanal |
| `tickets` | `(organization_id, internal_code)` (único) | Unicidad del código; ya no lo usa ninguna búsqueda de la interfaz |
| `tickets` | `(client_id) WHERE client_id IS NOT NULL` | Perfil de cliente; también los saldos de `v_client_balances` desde `0030` |
| `tickets` | `tickets_common_inventory_idx (raffle_id, daily_number, weekly_number) WHERE seller_id IS NULL` (`0081`) | El inventario común de una rifa, en el orden del catálogo interno (BR-I20) |
| `tickets` | `tickets_generation_run_idx (generation_run_id) WHERE generation_run_id IS NOT NULL` (`0081`) | Las que creó una generación: las que ya existían, distinguidas (BR-N17) |
| `ticket_holds` | `ticket_holds_one_open_per_ticket (ticket_id) WHERE ended_at IS NULL`, **único** (`0081`) | Un apartado abierto por boleta, como mucho |
| `ticket_holds` | `(seller_id, raffle_id) WHERE ended_at IS NULL` y `(raffle_id) WHERE ended_at IS NULL` (`0081`) | El cupo de un vendedor y los apartados de una rifa |
| `ticket_generation_runs` | `(raffle_id, created_at desc)` y `(organization_id, created_at desc)` (`0081`) | Las generaciones recientes |
| `tickets` | `(organization_id, raffle_id, payment_status)` | Métricas y reportes |
| `tickets` | `(created_at DESC)` (`0030`) | Orden por defecto del listado de boletas (D-102) |
| `tickets` | `(assigned_at DESC) WHERE inventory_status = 'assigned'` (`0030`) | «Ventas recientes» del panel (D-102) |
| `tickets` | `(seller_id, raffle_id, payment_status) WHERE inventory_status = 'assigned'` (`0030`) | Recuento de comisión que corre en **cada** abono (D-102) |
| `tickets` | `(sale_date DESC, assigned_at DESC) WHERE inventory_status = 'assigned'` (`0040`) | Rango y orden del reporte «Ventas por fecha» (D-151) |
| `lottery_sync_runs` | `(schedule_id, started_at DESC) WHERE schedule_id IS NOT NULL` (`0041`) | Intentos de **un** sorteo, del más reciente al más antiguo (D-152) |
| `clients` | `(name) WHERE archived_at IS NULL` (`0030`) | Orden alfabético del listado de clientes (D-102) |
| `clients` | `(created_at DESC) WHERE archived_at IS NULL` (`0030`) | «Clientes recientes» del panel (D-102) |
| `payments` | `(payment_date DESC, created_at DESC)` (`0030`) | Orden del historial, **incluidos los anulados** (D-102) |
| `payments` | `(organization_id, payment_date DESC) WHERE voided_at IS NULL` | Pagos recientes y por rango |
| `payments` | `(seller_id, payment_date DESC)` | Portal Seller |
| `payments` | `(client_id, payment_date DESC)` | Historial del cliente |
| `payment_allocations` | `(ticket_id)` | Recálculo de saldo |
| `payment_allocations` | `(payment_id)` | Detalle del pago |
| `audit_logs` | `(organization_id, created_at DESC)` | Consulta de bitácora |
| `audit_logs` | `(entity_type, entity_id, created_at DESC)` | Historial por entidad |
| `lottery_draw_schedules` | `(official_scheduled_at) WHERE scheduled/rescheduled_*` | Sorteos pendientes del sincronizador |
| `lottery_draw_schedules` | `(schedule_status, lottery_code)` | Estados de programación |
| `lottery_results` | `(validation_status)` | Pendientes vs confirmados |
| `lottery_ticket_matches` | `(organization_id, result_id)` | Panel y avisos por organización |
| `lottery_ticket_matches` | `(seller_id, result_id)` | Panel del vendedor |
| `tickets` | `UNIQUE (id, organization_id)` (`0036`) | FK compuesta de las coincidencias |
| `seller_payment_reminders` | `(next_run_at) WHERE status = 'active'` (`0051`) | La ÚNICA consulta del motor, cada minuto (D-186) |
| `seller_payment_reminders` | `(seller_id, weekday, time_of_day) WHERE status <> 'archived'` (único, `0051`) | BR-S02: dos recordatorios idénticos, no |
| `payment_reminder_occurrences` | `(reminder_id, scheduled_for)` (único, `0052`) | **La idempotencia del motor** (BR-S10) |
| `payment_reminder_occurrences` | `(seller_id, scheduled_for DESC) WHERE status = 'pending'` (`0052`) | Lo que el vendedor tiene por enviar. Empieza por la columna de la política (D-102, regla 2) |
| `notifications` | `(entity_id) WHERE kind = 'payment_reminder.due'` (único, `0052`) | Un aviso por ocurrencia (D-189, Decisión 2) |
| `push_subscriptions` | `(endpoint)` (único, global, `0053`) | Un dispositivo, una fila. Activar en un móvil compartido reasigna (D-190) |
| `push_subscriptions` | `(profile_id) WHERE revoked_at is null` (`0053`) | Los dispositivos vivos de una persona |
| `push_outbox` | `(next_attempt_at) WHERE status = 'queued'` (`0054`) | La única consulta del despachador |
| `push_outbox` | `(claimed_at) WHERE status = 'sending'` (`0054`) | Recuperar las filas que otro dejó a medias |
| `settlement_transfers` | `(organization_id, raffle_id)`, `(raffle_id, seller_id)` y `(raffle_id, counterpart_id) WHERE counterpart_id is not null` (`0080`) | Las entregas de una rifa, de un vendedor y las que recibe un vendedor a cargo |
| `settlement_transfers` · `settlement_prize_payments` | `(organization_id, request_id)` (único, `0080`) | La idempotencia de cada confirmación (BR-Z12) |
| `settlement_prize_payments` | `(match_id, prize_id) WHERE voided_at is null` (único, `0080`) | Un pago vigente por premio (BR-Z08) |
| `settlement_prize_payments` · `settlement_closings` | `(organization_id, raffle_id)` (`0080`) | Todo se lee por rifa |
| `settlement_closings` | `(organization_id, raffle_id, seller_id, counterpart_id, version)` (único, `nulls not distinct`, `0080`) | Una versión de cada cierre, también en la cuenta con el dueño (`counterpart_id` NULL) |

Los índices de `tickets` por `(organization_id, raffle_id, daily_number)` y `weekly_number` (`0003`)
bastan para el matching: no se añadió otro sobre los números.

La unicidad de `tickets_combo_unique` genera su propio índice, que además sirve para detectar
duplicados durante la carga masiva.

`tickets_single_group_unique` (`0084`, §4.6.3) es **parcial**: solo indexa las boletas de rifas de un número, así que
no pesa en las de dos. El generador y la creación en lote lo usan de árbitro de `ON CONFLICT` con su predicado.

**`clients.search_text`** (`0017`, D-079) es una columna **generada** con nombre, alias, teléfono
—con separadores y sin ellos— y correo, todo en minúsculas y sin acentos mediante
`search_normalize()`. Nunca se muestra: existe solo para buscar, y por ser generada no puede quedar
desincronizada del dato real. `search_normalize()` tiene que dar exactamente lo mismo que
`foldForSearch()` de `src/lib/search.ts`; lo comprueba `tests/db/search.test.ts`.

Los cuatro índices trigrama de `0003` se conservan pese a que la búsqueda ya no los usa: no se retira
un índice sin evidencia de que sobra (`pg_stat_user_indexes.idx_scan` tras un tiempo en producción).
Lo mismo vale para el de `internal_code` desde `0018`.

**Los trigramas sobre los números (`0018`) ayudan a partir de tres cifras, no antes.** Medido con
7.278 boletas: `like '%123%'` usa el índice (*bitmap index scan*, 58 páginas); `like '%00%'` no puede
extraer ningún trigrama completo y vuelve al barrido secuencial (165 páginas, 1,2 ms). Como el
mínimo para buscar sola son dos caracteres, una parte de las búsquedas seguirá recorriendo la tabla:
es una mejora parcial y conocida, no un remedio universal.

**Los índices de trigramas sobre `clients` no se usan mientras haya RLS.** Medido con 100.000 fichas
(D-102): la misma búsqueda tarda 2,7 ms con el índice sin RLS y 97 ms con `Seq Scan` desde la sesión
de un usuario, y no cambia forzando `enable_seqscan = off`. `like` e `ilike` no están marcadas
`leakproof` en PostgreSQL, y con RLS una condición no *leakproof* no puede evaluarse antes que la
política —que es lo que haría un recorrido por índice—. No es un fallo del esquema y no se corrigió
aquí: ver **I-062**, que documenta las dos salidas posibles y por qué las dos son una decisión del
usuario.

**Por qué los índices de orden (`0030`) NO empiezan por `organization_id`.** Porque la política
compara esa columna contra un CONJUNTO (`organization_id in (select current_org_ids())`) y un índice
compuesto solo conserva el orden cuando su primera columna está fijada a un **valor**. Se probaron
las dos formas: con el compuesto, el listado de boletas seguía siendo un barrido de 120 ms; con
`(created_at desc)` a secas, 2 ms. Es la contrapartida del patrón de D-063, y conviene recordarla
antes de «mejorar» uno de estos índices añadiéndole la organización delante.

**Ni `tickets_sale_date_idx` (`0040`) empieza por `seller_id`, que es lo que parece obvio en un
reporte del vendedor.** Es la misma lección, con otra columna. La política compara el vendedor contra
`(select current_profile_id())`, que es un parámetro de ejecución y no un valor conocido al
planificar. Medido con 300.000 boletas vendidas —150.006 de un solo vendedor, en 1.096 días—, con
sesión real de vendedor y el mejor de 5 intentos:

| Consulta | Sin índice | `(seller_id, sale_date desc, assigned_at desc)` | **`(sale_date desc, assigned_at desc)`** |
|---|---:|---:|---:|
| Totales del día | 59,0 ms · 8.372 | 5,3 ms · 2.096 | **0,74 ms · 290** |
| Página de detalle del día | 57,2 ms · 8.378 | 5,3 ms · 2.096 | **0,46 ms · 67** |
| Totales de un mes | 60,1 ms · 8.372 | 5,7 ms · 2.103 | **0,94 ms · 297** |
| Página de detalle de un mes | 59,6 ms · 8.372 | 5,6 ms · 2.369 | **0,49 ms · 67** |
| Totales de un año | 63,3 ms · 8.372 | 26,6 ms · 4.791 | **21,8 ms · 3.367** |
| Página 5 de un año | 72,5 ms · 8.372 | 72,5 ms · 8.372 | **0,58 ms · 267** |

Con el vendedor delante el planificador usa el índice pero no puede acotar con él —2.096 páginas
para devolver 137 filas— y en el caso más ancho lo descarta y vuelve al barrido. Con `sale_date`
delante, que es la columna por la que se filtra **y** por la que se ordena, el recorrido ya viene
ordenado, la RLS se aplica como filtro sobre la marcha y la página 5 de un año se resuelve con una
*incremental sort* que se detiene en la fila 126. Se probó también `(seller_id, sale_date desc,
assigned_at desc, id)` por si meter el tercer criterio de orden dentro del índice evitaba la
ordenación: sale peor que la segunda columna en todo (2.748 páginas) y tampoco arregla la página 5.
Pesa **9,3 MB** con 300.000 boletas.

**Una función SQL con agregados nunca se *inlinea*, y eso cambia cómo hay que escribirla** (D-151).
`report_sales_totals` filtraba con `(p_x is null or columna <op> p_x)`, copiando el patrón de `0013`.
Como el cuerpo no se puede inlinear, se planifica aparte, y un `OR` sobre un parámetro **no puede
convertirse en condición de índice**: la función barría la tabla entera con índice y sin él —67 ms y
8.374 páginas, frente a 5,5 ms y 2.096 del mismo agregado escrito en la consulta—. No es la caché de
planes: se probó `plan_cache_mode = 'force_custom_plan'` y no cambia nada. Las dos fechas pasaron a
ser **obligatorias**. `report_payment_totals` conserva sus guardas y no se tocó: es otro reporte, con
otros índices y con filtros opcionales de verdad.

---

## 6. Vistas

> **Regla de seguridad obligatoria:** todas las vistas se crean con
> `WITH (security_invoker = true)`. Sin esa opción, una vista se ejecuta con los permisos de su
> propietario y **omitiría las políticas RLS** de las tablas base, filtrando datos entre vendedores.

| Vista | Contenido | Consumidor |
|-------|-----------|------------|
| `v_ticket_balances` | boleta + `sale_price`, `paid_amount`, `pending_amount`, `payment_status` | Listados, perfil de cliente |
| `v_client_balances` | por cliente: total comprado, total pagado, saldo, número de boletas | Perfil de cliente, reportes |
| `v_seller_summary` | por vendedor: boletas por estado, vendido, recaudado, saldo y, desde la `0103`, lo abonado antes de un traspaso (§4.38) | Dashboard admin, reportes |
| `v_raffle_summary` | por rifa: totales de inventario y dinero | Dashboard admin |
| `v_payment_history` | pagos con cliente, vendedor, método, estado activo/anulado y asignaciones | Historial y anulaciones |

**Dos de ellas se reescribieron en `0030` sin cambiar ni una fila de su resultado (D-102):**

* **`v_client_balances`** calcula los saldos con `left join lateral` en vez de `left join tickets` +
  `group by`. Misma cuenta, pero el agregado depende ahora de la fila de `clients`, así que el
  planificador puede ordenar y recortar la página **antes** de sumar y solo calcula los saldos de los
  25 clientes que sobreviven. Para `count(*)` ni siquiera ejecuta la subconsulta, porque un
  `left join lateral` no puede añadir ni quitar filas.
* **`v_payment_history`** cruza el cliente con `left join`, como ya hacía con los tres perfiles desde
  `0012`. El motivo principal es de corrección —bajo RLS un `join` interno borra la fila entera, no
  solo el nombre (I-015)—; el efecto secundario es que contar el historial deja de cruzar la tabla
  de pagos con la de clientes.

La equivalencia no se supone: `tests/db/read-performance.test.ts` compara fila a fila la vista nueva
contra la formulación anterior y comprueba que las dos conservan `security_invoker` —que
`create or replace view` **no** hereda—.

### 6.b Funciones de reporte (Fase 6, migración `0013`)

Cuando el agregado necesita **parámetros**, una vista no sirve. Estas dos son `stable`,
`security invoker` y `set search_path`, y filtran **antes** de agregar (D-057):

| Función | Devuelve | Consumidor |
|---|---|---|
| `report_payment_totals(from, to, seller, method, status)` | **una fila**: nº de pagos, total, y el desglose vigente/anulado | Encabezado del reporte «Pagos por fecha» |
| `report_payments_by_day(from, to, seller, method, status)` | **una fila por día**: nº de pagos, total, recaudado y anulado | Tabla del mismo reporte y su CSV |

`p_seller_id` sirve para que el **personal** acote el reporte a un vendedor. No es un control de
seguridad: la RLS de `payments` ya limita lo que cada quien puede agregar, así que un vendedor que
pase el id de otro obtiene ceros (prueba F6-04).

### 6.c Búsqueda de boletas (migraciones `0018` y `0029`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `search_tickets(search, raffle, seller, client, inventory, payment, limit, offset)` | Boletas que coinciden por número diario o semanal, **o por el cliente que las tiene**, ordenadas por relevancia, con `total_count` en cada fila | `listTickets` de `src/features/tickets/queries.ts`, cuando hay término de búsqueda |

`stable`, `security invoker` y `set search_path`, igual que las de reporte: hereda `tickets_select`
—y, desde `0029`, también `clients_select`—, de modo que un vendedor solo encuentra sus boletas y
solo por el nombre de sus clientes (BR-N11, BR-N13, D-080, D-100).

**Dos ramas, un solo parámetro** (`0029`). El término decide cuál:

| Término | Rama | Contra qué compara | `join` a `clients` |
|---|---|---|---|
| `^[0-9]{1,4}$` | Números (idéntica a `0018`) | `daily_number`, `weekly_number` | `LEFT` — un `join` interno borraría la boleta entera cuando quien consulta no puede ver el nombre (I-015) |
| Cualquier otro texto, ≥ 2 caracteres | Cliente | `clients.search_text` (columna generada de `0017`) | **`INNER`** — aquí el cliente es la condición de búsqueda: una boleta sin cliente no puede coincidir con ningún nombre |

Están separadas a propósito y no unidas con un `or`: mezclarlas obligaría al planificador a una
consulta que sirva para los dos casos, y acabaría barriendo `tickets` entera. Así cada una conserva
su plan y la tabla grande se alcanza siempre por índice (`tickets_daily_number_trgm_idx` y su gemelo
en una; `clients_search_text_trgm_idx` → `tickets_client_idx` en la otra).

`%`, `_` y `\` se **borran** del término de texto antes de comparar: dentro de `like` significarían
«lo que sea». En la rama de números no hace falta, porque el término ya son solo dígitos.

Sin término de búsqueda, el listado **no** pasa por aquí: sigue por PostgREST, ordenado por fecha de
creación.

### 6.d Importación de boletas (migración `0019`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `taken_ticket_combinations(raffle, combos)` | De la lista dada, **cuáles ya existen** en la rifa. Nada más: ni de quién son, ni en qué estado | La vista previa del importador, en **una** llamada por archivo |
| `log_ticket_import(raffle, seller, source, requested, inserted, skipped)` | — | Deja una fila `ticket.import` en `audit_logs` |

`taken_ticket_combinations` es `SECURITY DEFINER` **a propósito**, al revés que las de reporte: un
vendedor no ve las boletas de otros, así que heredando su RLS respondería «disponible» a una
combinación tomada. Mirando por encima de la RLS puede ocultar el **detalle** en vez de ocultar la
fila, que es justo lo que BR-U07 pide. Comprueba que quien llama pertenece a la organización de la
rifa, y su salida está acotada por la **entrada** (como mucho, tantas filas como combinaciones se
pregunten), no por el tamaño de la rifa.

`log_ticket_import` existe porque `authenticated` solo tiene `SELECT` sobre `audit_logs`: la bitácora
la escriben funciones `SECURITY DEFINER` (0006). No guarda el archivo, solo el recuento (D-081).

### 6.e Acciones masivas de boletas (migración `0020`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `ticket_bulk_eligibility(ids)` | Por boleta: sus dos números, su estado, si tiene cliente o abonos, y qué acciones admite | La barra de selección y los diálogos, para decir qué se puede y qué no (BR-B06) |
| `bulk_assign_tickets(ids, client, date)` | Cuántas se asignaron | `assignTickets`, la única acción de asignación, con una boleta o con veinte |
| `bulk_cancel_tickets(ids, reason)` | Cuántas se anularon | `bulkCancelTickets` |
| `bulk_change_ticket_seller(ids, seller)` | Cuántas cambiaron | `bulkChangeTicketSeller` **y** el cambio individual del detalle |
| `bulk_delete_tickets(ids, reason)` | Cuántas se eliminaron | `bulkDeleteTickets` **y** el botón «Eliminar boleta» del detalle |

Tres piezas internas, **sin `EXECUTE` para nadie** salvo el dueño: `assign_ticket_row` y
`cancel_ticket_row` —el cuerpo que `assign_ticket` y `cancel_ticket` tenían en `0007`, ahora extraído
y compartido— y `lock_ticket_batch`, que normaliza la lista y bloquea las filas en orden de id.

`ticket_bulk_eligibility` es `SECURITY INVOKER`, como las de reporte: solo lee y hereda
`tickets_select`, así que un vendedor únicamente recibe las suyas. Las cuatro que escriben son
`SECURITY DEFINER` y validan rol, organización, propiedad y estado por su cuenta (D-082, D-083).

**`bulk_delete_tickets` es el único punto del sistema donde se borra una fila de negocio.** El
proyecto sigue sin conceder `DELETE` a ningún rol (D-038): el borrado ocurre dentro de esta función,
solo para boletas sin cliente, sin `sale_price` y sin ninguna asignación de pago, nunca para una
anulada —su combinación queda reservada por BR-N08— y siempre con motivo y bitacora (D-084).
`payment_allocations.alloc_ticket_client_fk` es `on delete restrict`, así que la base de datos lo
impediría igual aunque la función se equivocara.

**Índices: ninguno nuevo.** Todo se busca por `tickets.id` (clave primaria) o por
`payment_allocations.ticket_id`, que ya tenía índice desde `0003`.

### 6.f Clientes en la importación de boletas (migración `0021`)

| Función o pieza | Responsabilidad | Consumidor |
|---|---|---|
| `match_ticket_import_clients(raffle, seller, clients)` | Devuelve coincidencias por celular **solo** de la organización y cartera seleccionadas; nombre y estado permiten decidir coincidencia exacta, archivada o ambigua | Vista previa administrativa, una llamada por archivo |
| `import_tickets_with_clients(raffle, seller, rows)` | Crea las boletas no tomadas, reutiliza o crea un cliente por identidad, asigna mediante `assign_ticket_row` y, si la fila trae `abono` (pesos enteros, BR-N14), lo cobra mediante `create_payment`; devuelve insertadas, conflictos, asignadas, clientes creados/reutilizados y pagos con su total | Confirmación del importador Owner/Admin |
| `ticket_import_name_key(text)` / `ticket_import_phone_key(text)` | Claves comparables de nombre y celular; no cambian el valor visible | Las dos RPC y el índice funcional |
| `clients_seller_import_phone_idx` | Evita recorrer la cartera completa al resolver los celulares del archivo | `match_ticket_import_clients` e importación |

El cliente sigue siendo la misma fila de `clients`, con `phone NOT NULL` (BR-C02), y la boleta sigue
apuntando por `tickets.client_id`. No existe tabla de importaciones ni identidad paralela. Nombre y
celular deben estar los dos o ninguno en cada elemento JSON. Un grupo sin coincidencias crea una
sola fila; una coincidencia activa, exacta y única la reutiliza. El mismo celular con otro nombre,
una coincidencia archivada o varias coincidencias abortan para no fusionar personas por adivinación.

La función es transaccional: reserva los códigos, inserta, resuelve clientes y llama al helper
vigente `assign_ticket_row`. Un error revierte también `raffles.ticket_counter`. Un grupo cuyas
boletas chocaron todas con `tickets_combo_unique` no crea un cliente huérfano (D-087).

### 6.g Corregir el precio de una boleta asignada (migración `0035`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `update_ticket_sale_price(boleta, precio, precio_esperado)` | El id de la boleta | `updateTicketSalePrice`, desde el detalle de la boleta en los dos portales |

`SECURITY DEFINER`. Misma puerta que `assign_ticket_row`: personal o vendedor dueño de la boleta.
El disparador `tickets_protect_sale_price` sigue bloqueando el `UPDATE` directo con abonos; solo
esta función enciende un GUC de transacción que el disparador reconoce. El recálculo de saldo,
estado y ganancia sigue a cargo de los disparadores de `0004` y `0024` (D-137, BR-P13).

### 6.g.2 Corregir el cliente de una boleta vendida (migración `0047`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `reassign_ticket_client(boleta, cliente_esperado, cliente_nuevo, motivo)` | El id de la boleta | `reassignTicketClient` y `reassignTicketToNewClient`, desde el detalle de la boleta en los dos portales |

`SECURITY DEFINER`, `search_path` fijo, `EXECUTE` revocado de `public` y `anon` y concedido a
`authenticated` y `service_role`. Bloquea la fila con `FOR UPDATE` y revalida todo BR-I13: estado
`assigned` con cliente, quien llama (vendedor dueño o personal de la organización), el cliente
esperado —bloqueo optimista—, destino distinto, de la misma organización y del mismo vendedor, no
archivado, **cero** filas en `payment_allocations` y **cero** en `lottery_ticket_matches`, y motivo de
5 caracteres o más.

Escribe **solo** `tickets.client_id`. No pasa por `available`, no llama a `assign_ticket_row` y no
menciona `inventory_status`, de modo que `notify_ticket_sold` —un `after update of inventory_status`
que además exige la transición a `assigned`— no se dispara. `tickets_protect_client_change` sigue
puesto y valida este `UPDATE` como cualquier otro; no hay GUC que lo esquive, porque esta función es
**más** estricta que él. Deja `ticket.reassign_client` con cliente anterior, cliente nuevo y motivo,
además de la `ticket.update` automática de la fila (D-168, BR-I13).

### 6.g.3 Liberar una boleta vendida (migración `0048`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `release_ticket_client(boleta, cliente_esperado, motivo)` | El id de la boleta | `releaseTicket`, desde el detalle de la boleta en los dos portales |

`SECURITY DEFINER`, `search_path` fijo, `EXECUTE` revocado de `public` y `anon` y concedido a
`authenticated` y `service_role`. Bloquea la fila con `FOR UPDATE` y revalida todo BR-I14: estado
`assigned` con cliente, quien llama (vendedor dueño o personal de la organización), el cliente
esperado —bloqueo optimista—, **rifa activa**, **cero** filas en `payment_allocations` y **cero** en
`lottery_ticket_matches`, y motivo de 5 caracteres o más.

Escribe **seis** columnas en una sola sentencia: `inventory_status` a `available`, y `client_id`,
`sale_price`, `base_price`, `sale_date` y `assigned_at` a `null`. Va junto a propósito: los CHECK de
`tickets` miran la fila entera ya actualizada, así que `tickets_available_has_no_client` y
`tickets_assigned_requires_sale` se satisfacen a la vez; partirla dejaría un estado intermedio
inválido. `payment_status` es una columna **generada** y vuelve sola a `unpaid` al quedar
`sale_price` nulo.

La transición `assigned → available` ya la admitía `tickets_validate_status_transition` desde `0004`
—«reversión administrativa»— y ese disparador sigue puesto, incluida su comprobación de pagos
activos (BR-I11); esta función es **más** estricta. `notify_ticket_sold` no se dispara: exige la
transición **a** `assigned`. `tickets_sync_commission` sí se dispara, pero
`recalc_seller_commission` cuenta boletas `payment_status = 'paid'` y una boleta sin abonos no
contaba antes ni cuenta después. Deja `ticket.release_client` con cliente, precio, precio base, fecha
de venta, `assigned_at` y números anteriores más el motivo, además de la `ticket.update` automática
de la fila (D-169, BR-I14).

**Desde la `0082` (D-258, BR-I32; solo en local).** Si la venta salió de un apartado (`sold_from_hold`), la misma
sentencia deja también `seller_id` nulo y quita la marca: la boleta vuelve al **inventario común**, y el CHECK
`tickets_without_seller_is_inventory` se cumple porque exige justo lo que la liberación ya borraba. La comparación
del vendedor pasó a `is distinct from`. La bitácora añade la marca anterior a `old_values` y `to_common_inventory` a
`new_values`. Solo libera el vendedor de la boleta desde D-198 (`0057`); la puerta del personal descrita arriba ya no
existe.

### 6.g.4 Entrega del paz y salvo (migración `0049`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `set_ticket_clearance_delivery(boleta, entregado, fecha_esperada)` | `(clearance_receipt_delivered_at, clearance_receipt_assumed_delivered)` | `setTicketClearanceDelivery`, desde el detalle de la boleta del **vendedor** |

`SECURITY DEFINER`, `search_path` fijo, `EXECUTE` revocado de `public` y `anon` y concedido a
`authenticated` y `service_role`. Bloquea la fila con `FOR UPDATE` y revalida todo BR-I15: estado
`assigned` con cliente, que quien llama sea el **vendedor dueño** con membresía activa
(`has_org_role(org, 'seller')`), y la fecha esperada como bloqueo optimista. **No** exige rifa activa
y **no** consulta ninguna columna de dinero. Si el valor pedido ya es el actual devuelve el estado sin
escribir. Al activar escribe `now()` del servidor y `assumed_delivered = false`; al desactivar,
`null` y `false`. Deja la `ticket.update` automática de `audit_tickets`, sin acción semántica propia
(D-170).

Las dos columnas van además en dos CHECK y en un disparador:

| Objeto | Qué garantiza |
|---|---|
| `tickets_clearance_assumed_requires_delivery` | Una fila no puede considerarse heredada sin tener fecha |
| `tickets_clearance_requires_client` | No hay entrega registrada en una boleta sin cliente (cubre el INSERT) |
| `tickets_reset_clearance_receipt` (`before update of client_id, inventory_status`) | La entrega es del cliente **actual**: cambiar de cliente o volver a `available` la deja pendiente. Anular **no** la borra |

`search_tickets` se recrea en la misma migración para devolver las dos columnas (`drop` + `create`,
porque cambia `RETURNS TABLE`; el `drop` se lleva los privilegios y se vuelven a conceder). Firma de
entrada, `SECURITY INVOKER`, ramas, filtros, relevancia, orden y paginación quedan **idénticos** a
`0029`.

**Carga inicial (una sola vez, dentro de `0049`).** Un `UPDATE` acotado a
`inventory_status = 'assigned' AND client_id IS NOT NULL` deja esas boletas con fecha técnica y
`assumed_delivered = true`. Ninguna otra columna se toca y ninguna otra boleta se marca. En una base
local recién reiniciada **afecta a cero filas**, porque el seed vende sus boletas después de aplicar
las migraciones; la sentencia se prueba leyéndola del propio archivo y ejecutándola en una transacción
revertida (`tests/db/ticket-clearance.test.ts`, E13-09).

### 6.g.5 Configuración de WhatsApp del vendedor (migración `0050`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `set_seller_whatsapp_settings(enlace, usa_mensaje_propio, mensaje)` | `(whatsapp_group_url, whatsapp_use_custom_message, whatsapp_custom_message)` | `saveWhatsappSettings`, desde `/seller/settings` |

`SECURITY DEFINER`, `search_path` fijo, `EXECUTE` revocado de `public` y `anon` y concedido a
`authenticated` y `service_role`. **No recibe identificador de vendedor**: el perfil sale de
`auth.uid()`, así que no hay dato que manipular para configurar a otro (BR-W07). Exige membresía
`seller` activa —`has_org_role(org, 'seller')`—, de modo que ni el personal ni una cuenta desactivada
pueden usarla, y un vendedor padre tampoco alcanza a un integrante de su equipo.

Normaliza con `btrim` y guarda `NULL` cuando el resultado queda vacío: una cadena de espacios no es un
enlace ni un mensaje. Repite el formato del enlace y la coherencia del interruptor **antes** de que
salten los CHECK, para poder dar una frase legible en vez del nombre de una restricción.

A diferencia de `set_ticket_clearance_delivery`, **escribe siempre**, aunque el valor pedido ya sea el
actual: guardar es un acto explícito de un formulario, y quien pulsa «Guardar cambios» sin haber
cambiado nada espera que se guarde. La bitácora la deja `audit_memberships` (0006), sin acción
semántica propia.

### 6.g.6 Cuentas de cobro y recordatorios del vendedor (migración `0051`)

Nueve RPC públicas y cinco auxiliares internas. **Ninguna de las nueve recibe identificador de
vendedor**: el perfil sale de `auth.uid()`, así que no existe el dato que alguien pudiera manipular
para configurar a otro (BR-M02, BR-S01). Es el patrón de `set_seller_whatsapp_settings` (§6.g.5) y,
como allí, **lo que las hace seguras no es una comprobación: es la firma**.

| Función | Devuelve | Qué hace |
|---|---|---|
| `create_seller_payment_account(kind, titular, telefono, banco, tipo, numero, etiqueta, identificador)` | la fila | Crea una cuenta en la **menor posición libre**. Sin sitio, lo dice con una frase. **Desde la `0074`** recibe `p_identifier` —opcional y al final—, lo recorta y, en Bre-B y «Otros», lo valida con la frase de BR-M10 **antes** de escribir |
| `update_seller_payment_account(id, titular, telefono, banco, tipo, numero, etiqueta, identificador)` | la fila | Corrige una cuenta **activa**. **El tipo no se cambia**: un Nequi que pasa a ser bancaria es otra cuenta. **Desde la `0074`** lee antes el tipo de la fila, que es el que dice qué se valida |
| `archive_seller_payment_account(id)` | la fila | Archiva y **libera la posición** |
| `restore_seller_payment_account(id)` | la fila | La devuelve al listado, sujeta al tope |
| `reorder_seller_payment_accounts(ids[])` | las activas, ordenadas | Exige el conjunto **completo**, sin repetidos y sin ajenos |
| `create_payment_reminder(weekday, hora, usa_mensaje_propio, mensaje)` | la fila | Crea un recordatorio |
| `update_payment_reminder(id, weekday, hora, usa_mensaje_propio, mensaje)` | la fila | Corrige uno no archivado |
| `set_payment_reminder_status(id, estado)` | la fila | Activa, pausa o archiva |
| `mark_reminder_occurrence_attended(id)` (`0052`) | la fila | **«Ya lo mandé»** (BR-S14). Solo de `pending` a `attended`: una omitida o una ya atendida responden la misma frase |

**Auxiliares, que ninguna sesión ejecuta:** `require_seller_org()` —la organización de la membresía
de vendedor **activa** de quien llama, o excepción—, `next_reminder_run_at(weekday, hora, desde)`,
`max_active_payment_reminders()` y, desde `0052`, `payment_reminder_grace()` y
**`process_due_payment_reminders(lote)`**, que es el motor: lo llama el cron y ninguna sesión puede
ejecutarlo (D-189, Decisión 3).

**Desde la `0074` (D-209, en producción desde el 2026-09-19), las dos de la regla del identificador (BR-M10)**, inmutables y
con EXECUTE **solo para `service_role`** —los CHECK se evalúan con los privilegios de quien escribe, y la
service role puede escribir en la tabla—:

| Función | Devuelve |
|---|---|
| `payment_account_identifier_trim(texto)` | El texto sin los espacios exteriores que quita `String.prototype.trim()`; vacío si no quedaba nada; `NULL` solo con `NULL` |
| `payment_account_identifier_problem(tipo, texto)` | La frase de BR-M10 —vacía, demasiado larga, con saltos de línea o invisibles—, o `NULL` si vale. `NULL` también en Nequi, Daviplata y banco |

Las cinco RPC de cuentas y estas dos tienen su matriz de EXECUTE **comprobada por la propia `0074`** al
aplicarse, como la `0066` y la `0072`.

Las ocho cumplen §4.5 de `SECURITY`: `SECURITY DEFINER`, `search_path` fijo, `REVOKE` explícito de
`public` y `anon`, y `GRANT` nominal a `authenticated` **y** `service_role` (D-128, I-078). Entran en
las **dos** listas blancas que esa sección obliga a tocar juntas: `tests/db/catalog.test.ts` y
`scripts/verify-remote.ts`.

**`reorder_…` actualiza en una sola sentencia**, y eso solo funciona porque el constraint de posición
es `DEFERRABLE INITIALLY DEFERRED`: el estado intermedio con dos cuentas compartiendo sitio existe,
pero se comprueba al `COMMIT`, cuando ya no existe.

**La bitacora no guarda el número.** `audit_logs` lo consulta el personal entero (BR-D04), así que
volcar ahí la cuenta bancaria desharía el aislamiento por la puerta de atrás. Se anota **qué
cambió** —el tipo, la etiqueta, el horario, el estado—, nunca el valor ni el titular ni el mensaje.
Acciones: `payment_account.create` · `.update` · `.archive` · `.restore` · `.reorder` ·
`payment_reminder.create` · `.update` · `.status`.

**`next_reminder_run_at` es `STABLE`, no `IMMUTABLE`**: `at time zone` con nombre de zona depende de
la tabla de husos del servidor. Se calcula **siempre** con `'America/Bogota'` y **nunca** con un
desfase `-05` escrito a mano (BR-S03).

### 6.g.7 Mensaje propio de «Resultados de la semana» (migración `0056`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `set_seller_weekly_results_message(usa_mensaje_propio, mensaje)` | `(weekly_results_use_custom_message, weekly_results_custom_message)` | `saveWeeklyResultsMessage`, desde `/seller/settings/weekly-results` |

La hermana de `set_seller_whatsapp_settings` (§6.g.5) para otras dos columnas, con las mismas
garantías: `SECURITY DEFINER`, `search_path` fijo, `EXECUTE` revocado de `public` y `anon` y concedido
a `authenticated` y `service_role`. **No recibe identificador de vendedor, perfil, organización ni
membresía**: el perfil sale de `auth.uid()` (BR-H10). Exige membresía `seller` activa, así que ni el
personal ni una cuenta desactivada la usan, y un vendedor padre no alcanza a un integrante.

Normaliza con `btrim` y guarda `NULL` cuando el texto queda vacío. Rechaza **antes** de los CHECK, con
la frase de la pantalla, el interruptor encendido sin texto y un texto de más de 1.000 caracteres.
**Apagar el interruptor conserva el texto**; solo lo borra mandarlo vacío. Escribe siempre, aunque el
valor ya sea el actual, y la bitácora la deja `audit_memberships`, que no anota un `UPDATE` sin cambios.

**El mensaje predeterminado no está aquí** ni en ninguna tabla: lleva la semana dentro y lo compone la
aplicación (`weeklyResultsMessage`). La lectura de la pantalla es un `select` de las dos columnas sobre
la membresía de la sesión (`getWeeklyResultsMessageSettings`), sujeto a `memberships_select`.

### 6.g.8 Proyecciones del portal administrativo (migración `0057`, D-198)

Desde `0057` las políticas de `tickets`, `clients`, `payments`, `payment_allocations`, `audit_logs`,
`lottery_ticket_matches`, `seller_commissions` y `commission_ledger` ya no dejan leer al personal
(`SECURITY.md` §4.19). Lo que el portal administrativo necesita llega por siete funciones
`SECURITY DEFINER`, con `search_path` fijo y `EXECUTE` revocado de `public` y `anon` y concedido a
`authenticated` y `service_role`. **Ninguna recibe organización**: sale de `current_staff_org_ids()`,
y quien no es personal activo recibe un conjunto vacío, igual que un id que no existe.

| Función | Devuelve | Consumidor |
|---|---|---|
| `admin_list_tickets(p_search, p_raffle_id, p_seller_id, p_inventory_status, p_payment_state, p_ticket_ids, p_limit, p_offset)` | `id`, `daily_number`, `weekly_number`, `inventory_status`, `payment_state`, `clearance_state`, `raffle_id`, `raffle_name`, `raffle_short_code`, `seller_id`, `total_count` | `listAdminTickets`, `listAdminTicketIds` y `listAdminTicketsByIds` (`/owner/tickets`) |
| `admin_ticket_detail(p_ticket_id)` | `id`, `internal_code`, los dos números, `inventory_status`, `payment_state`, `sale_date`, `created_at`, `approved_at`, `cancelled_at`, `cancel_reason`, `raffle_id`, `raffle_name`, `raffle_short_code`, `raffle_status`, `seller_id`, `clearance_state`, `clearance_delivered_at` | `getAdminTicketDetail` (`/owner/tickets/[ticketId]`) |
| `admin_ticket_bulk_eligibility(p_ticket_ids)` | `ticket_id`, los dos números, `inventory_status`, `seller_id`, `raffle_id`, `raffle_active`, `can_approve`, `can_cancel`, `can_change_seller`, `can_delete` | `listAdminTicketEligibility` (selección múltiple) |
| `admin_update_ticket_numbers(p_ticket_id, p_daily_number, p_weekly_number)` | `void` | La edición de números del detalle. Sustituye al `UPDATE` directo que permitía `tickets_update_staff` |
| `admin_ticket_inventory(p_raffle_id)` | Por rifa y vendedor: `tickets_total`, `tickets_available`, `tickets_assigned`, `tickets_pending_approval`, `tickets_draft`, `tickets_cancelled`, `tickets_paid`, `tickets_not_paid` | `readAdminTicketInventory`: panel, «Vendedores», ficha del vendedor, «Rifas» y reportes del personal |
| `admin_lottery_matches(p_result_ids)` | `result_id`, `assignment_status`, `matched_number`, `ticket_id`, `raffle_name`, los dos números | El recuadro de loterías del panel administrativo |
| `admin_audit_log(p_entity_type, p_entity_id, p_limit, p_offset)` | Las columnas de `audit_logs` sin `ip_address` ni `user_agent`, con `old_values` y `new_values` redactados | **Ninguna pantalla todavía**: la aplicación no tiene vista de bitácora. Existe para que consultarla no obligue a reabrir la tabla (BR-D04, BR-Q10) |

| Regla | Valor |
|---|---|
| `payment_state` | `paid` si `payment_status = 'paid'`; `unpaid` si es `unpaid` **o `partial`**; `null` si la boleta no está `assigned`. **Nunca `partial`** |
| `clearance_state` y `sale_date` | Solo de una boleta `assigned`; `clearance_delivered_at` se omite en una carga inicial (D-170) |
| `p_search` | Vacío o `^[0-9]{1,4}$`, con coincidencia parcial en los dos números y el orden de relevancia de `search_tickets`. **Cualquier otro valor devuelve cero filas sin consultar** |
| `p_payment_state` | `paid`, `unpaid` o `null`; otro valor lanza «El estado de pago no es válido.». Se aplica **antes** del recuento y la paginación |
| Topes | `p_limit` de 0 a 1.000 (25 por omisión) y hasta 1.000 `p_ticket_ids`; 200 resultados en `admin_lottery_matches`; 500 filas por página en `admin_audit_log` |
| `admin_update_ticket_numbers` | Rechaza una boleta anulada y números fuera de `^[0-9]{1,4}$`; completar un `draft` lo deja `available`; la auditoría la escribe `audit_tickets` |
| `tickets_not_paid` | `assigned` y `payment_status <> 'paid'`: el «Sin pagar» administrativo |
| `admin_audit_log` | Entidades `ticket`, `raffle`, `membership` y `user`; sin `ticket.assign_client`, `ticket.bulk_assign`, `ticket.update_sale_price`, `ticket.reassign_client` ni `ticket.release_client`; claves de la lista blanca de `admin_audit_redact` (interna, sin `EXECUTE` para ninguna sesión); una fila cuyos valores quedan vacíos no se devuelve |

**Ninguna tabla, columna ni enumerado cambió**: `ticket_payment_status` sigue teniendo sus tres
valores. Las vistas `security_invoker` (§6) heredan la RLS nueva y al personal le devuelven nada.

### 6.g.9 Premios configurables por rifa (migraciones `0058` y `0059`; D-199, D-200, D-201)

| Función | Devuelve | Quién la ejecuta |
|---|---|---|
| `create_raffle_prize(rifa, título, categoría, modo de recompensa, alternativas, número, períodos, …)` | `(prize_id, version_id, version_number)` | Sesión con la capacidad |
| `publish_raffle_prize_version(premio, versión esperada, …)` | lo mismo; sin cambios devuelve la vigente | Sesión con la capacidad |
| `archive_raffle_prize(premio, versión esperada)` · `restore_raffle_prize(premio, versión esperada)` | lo mismo | Sesión con la capacidad |
| `reorder_raffle_prizes(rifa, premios)` | `(prize_id, position)` de los vigentes | Sesión con la capacidad |
| `raffle_prize_history(premio, límite, desplazamiento)` | versiones con recompensa, períodos, **vigencia** (`starts_on`, `ends_on`), actor y total | Sesión con la capacidad; a los demás, cero filas |

La **`0059`** cambia la firma de las dos primeras y el tipo de retorno del historial, así que las
**borra y las vuelve a crear**; `archive`, `restore` y `reorder` conservan la suya.

**La capacidad** (D-200): `app_capability_catalog()`, `app_role_default_capabilities(role)` y
`has_org_capability(org, capability)`. Internas: ninguna sesión las ejecuta, y su espejo en la
aplicación es `src/lib/auth/capabilities.ts`.

**Las piezas internas** —`raffle_prize_manageable_raffle`, `raffle_prize_clean_fields`,
`raffle_prize_normalized_rules`, `raffle_prize_rules_json`, `raffle_prize_normalized_reward`,
`raffle_prize_reward_json`, `raffle_prize_validity`, `raffle_prize_insert_version`,
`raffle_prize_rule_dates`, `raffle_prize_version_problem`, `raffle_prize_cutoff_problem`,
`raffle_prize_is_material`, `raffle_prize_notify`, `raffle_prize_audit_values`,
`raffle_prize_applicable_version` y `raffle_prize_lock`— **no tienen `EXECUTE` para ninguna sesión**
(I-078). Las cuatro auxiliares de los CHECK lo tenían para `service_role`, que insertaba directo; **desde la
`0066` no lo tiene nadie** y la service role ya no inserta períodos fuera de las RPC y de la transición (D-207).

**`raffle_prize_version_problem` es la que dice que no** (BR-J08): calendario vacío o fuera de la
rifa, día repetido, sorteo futuro cancelado y **conflicto con otro premio vigente**. Desde la `0059`
el conflicto sustituye al duplicado exacto: compara **fecha, número de la boleta, cifras y lotería
efectiva**, y **no** la recompensa. La llaman las cuatro RPC que escriben y el disparador de
activación de `raffles`.

⚠️ **`raffle_prize_applicable_version(premio, corte)` todavía no la llama nadie**: fija la regla de
BR-J09 —la última versión publicada antes de la hora original del sorteo— para el motor de la
Entrega 3, y la prueban `tests/db` y `tests/unit`.

> **Desde la `0061` (D-203)** la llama el disparador de comprobación de los enlaces, y **delega** en
> `raffle_prize_versions_at(premios, corte)`, su forma de conjunto, que es la que usa el motor: una
> sola definición de la regla. La `0061` añade también `raffle_prize_draw_prizes(rifas, fecha,
> lotería, corte)` —los premios que **juegan** un sorteo: versión aplicable, vigente y con el sorteo en
> su calendario—. Las dos son internas, sin `EXECUTE` para ninguna sesión.

> **Desde la `0062` (D-203, Decisión 9, I-125) el corte que reciben ya no es la hora original.** Lo
> calcula **solo** `raffle_prize_draw_cutoff(programación)`: la más temprana entre
> `original_scheduled_at` y `official_scheduled_at`, y NULL si falta cualquiera de las dos —el `least`
> de PostgreSQL ignora los NULL, por eso se comprueban antes—. La usan el motor, el disparador de los
> enlaces y `raffle_prize_cutoff_problem`, que ahora rechaza publicar si el corte **efectivo** de una
> ocurrencia de una semana empezada no se conoce. Las tres funciones de versión no cambian: comparan
> `published_at < corte`, estricto. `raffle_prize_draw_cutoff` es interna, como las demás.

`admin_audit_log` y `admin_audit_redact` (§6.g.8) se vuelven a escribir con **una entidad más**,
`raffle_prize`, y su lista blanca de claves. Nada más de esas dos funciones cambia.

> **Desde la `0063` (Entrega 4, D-204): la transición de una rifa que ya existía.**
>
> | Función | Devuelve | Quién la ejecuta |
> |---|---|---|
> | `transition_raffle_prize_mode(organización, rifa, nombre, estado, inicio y fin esperados, premios, aplicar = false)` | `jsonb`: rifa, modo de antes y de después, premios con vigencia y sorteos, avisos, huella; `applied` y `already_applied`. **Sin `aplicar` es una vista previa** que se deshace | **Solo `service_role`**; rechaza cualquier `auth.uid()` |
>
> Internas, **sin `EXECUTE` para nadie** —ni la service role—: `raffle_prize_transition_apply` (hace
> la transición o devuelve la idéntica), `raffle_prize_transition_configuration` (valida y normaliza
> los premios con `raffle_prize_clean_fields`, `raffle_prize_normalized_reward` y
> `raffle_prize_normalized_rules`), `raffle_prize_transition_pending_draws(rifa, instante)` (los
> sorteos de la ventana que ya alcanzaron su corte sin resultado confirmado, o de corte desconocido en
> una semana empezada; los cancelados no cuentan; **retirada en la `0064`**), `raffle_prize_transition_played_occurrence(versión)`
> (la primera fecha cuyo corte no es posterior a la publicación; **desde la `0064`, con un instante**), `raffle_prize_transition_open(rifa)`
> (la puerta), `raffle_prize_lottery_label` y `raffle_prize_raffle_status_phrase` (espejos de
> `LOTTERY_LABELS` y `RAFFLE_STATUS_LABELS` para los mensajes). Todas usan `raffle_prize_draw_cutoff`:
> ningún `least` nuevo.
>
> **`raffles_guard_prize_config`** conserva el cuerpo de `0060` y abre **un** camino: `legacy` →
> `configurable` sin sesión y fuera del borrador **solo** si `raffle_prize_transition_open` —la fila de
> §4.22 escrita en esta transacción—, sin cambiar a la vez estado ni fechas y con al menos un premio
> vigente sin problemas. Cualquier otro cambio de modo sigue exigiendo el borrador.
>
> **Escrituras de la transición**, todas en una transacción: `raffle_prize_versions`,
> `raffle_prize_schedule_rules`, `raffle_prize_reward_options` y `raffle_prizes` (autor `NULL`), la
> fila de §4.22, `raffles.prize_mode`, **un** `notifications` por membresía activa si la rifa está
> activa (`raffle_prize.changed`, `change = 'transitioned'`, entidad `raffle_prize_transition`) y
> **un** `audit_logs` `raffle.prize_mode_transition` —más el `raffle.update` que escribe
> `audit_raffles`—. Ninguna en `tickets`, `clients`, `payments`, `payment_allocations`,
> `lottery_results`, `lottery_ticket_matches` ni `lottery_ticket_match_prizes`.

> **Desde la `0064` (D-206): el instante efectivo y la frontera.**
>
> | Función | Devuelve | Notas |
> |---|---|---|
> | `raffle_prize_transition_draw_mode(instante, programación)` | `legacy` si el corte (`raffle_prize_draw_cutoff`) es `<=` instante; `configurable` si es posterior; `NULL` si no se conoce | **La** frontera. `IMMUTABLE`, no lee tablas |
> | `raffle_prize_draw_mode(rifa, programación)` | El motor de una rifa en un sorteo: heredada, `legacy`; configurable sin transición, `configurable`; transformada, la frontera con su `effective_at` | La usan `match_lottery_result` y las dos defensas de los enlaces |
> | `raffle_prize_transition_window_draws(rifa, instante)` | Cada sorteo no cancelado de la ventana: lado, si tiene resultado confirmado y si su semana ya empezó | Sustituye a `raffle_prize_transition_pending_draws` |
> | `raffle_prize_transition_check_window(rifa, instante)` | Nada, o el error: un corte desconocido en una semana ya empezada | Activa **y** borrador |
> | `raffle_prize_transition_legacy_summary(rifa, instante)` | `jsonb`: total, con y sin resultado, primera y última fecha, y los sin resultado | Respuesta, vista previa y bitácora |
> | `raffle_prize_transition_played_occurrence(versión, instante)` | La primera fecha de la versión del lado de siempre en ese instante | Con la publicación y con el instante efectivo |
>
> Todas internas, **sin `EXECUTE` para nadie**. `transition_raffle_prize_mode` devuelve además
> `effective_at` —en blanco en la vista previa— y `legacy_draws`. `match_lottery_result` toma el
> cerrojo de configuración de **todas** las rifas del sorteo antes de decidir, y se niega a completar un
> resultado con fotografías de una rifa guardadas con el otro sistema.

### 6.g.10 Historial de premios ganados (migraciones `0067` a `0072`; D-208, BR-J17..BR-J23)

**Solo en local**: el proyecto real no tiene ninguna de las seis. La `0069` (Etapa 2) solo redefine el
cuerpo de `prize_award_coverage()`; la `0070` (Etapa 3) añade una lectura del personal, la `0071` (Etapa 3)
rehace `prize_award_history_start()` con el mismo valor y los mismos privilegios, y la `0072` (Etapa 3) solo
repite un permiso y comprueba la matriz de las 15 funciones (I-143). Ninguna tabla ni columna cambia después
de la `0068`.

`declared_prize_awards` es la **única tabla nueva**, y es aditiva: el premio que reconoce el **negocio**
sobre una coincidencia que el motor no puede premiar. Cuelga de una fotografía que ya existe y **no
toca** `lottery_ticket_matches` ni `lottery_ticket_match_prizes`, que siguen inmutables.

| Columna | Por qué |
|---|---|
| `match_id`, `result_id`, `organization_id`, `raffle_id`, `match_field` | La FK compuesta a `lottery_ticket_matches (id, result_id, organization_id, raffle_id, match_field)`, la misma que usa el enlace del motor: un reconocimiento cruzado entre organizaciones, rifas, sorteos o números **no se puede escribir** |
| `prize_id` + `declared_title` | La identidad del premio que el dueño nombró, y su título **tal como se declaró**: renombrar el premio no reescribe la historia |
| — | **No hay `prize_version_id`, a propósito**: a esos sorteos no les aplicó ninguna versión (su corte es anterior al instante efectivo, D-206) y apuntar a una sería falso |
| `amount`, `in_kind_description` | La recompensa reconocida, con la misma forma que una alternativa de una versión (`0059`): dinero, especie o los dos, y al menos uno. Límites de BR-J14 |
| `basis` | El **respaldo de negocio**, con el **rol** que lo confirmó y nunca un nombre propio |
| `recorded_by`, `recorded_at` | El **actor técnico** de la carga; NULL = un proceso del sistema. **No** es quien confirmó el premio |
| `voided_at`, `voided_by`, `void_reason` | La anulación, que es lo **único** que se puede cambiar. Aquí no se borra nada (D-038) |
| `(match_id, prize_id) where voided_at is null` | Índice único **parcial** (`0068`): solo un reconocimiento **VIGENTE** por coincidencia y premio. Los anulados se quedan, así que **anular y volver a registrar es posible** y la historia de sustituciones se conserva (I-136) |

**Tres defensas, en disparadores y no en el cargador** (`declared_prize_awards_check`): la fotografía
tiene que estar **`sold`**; su sorteo tiene que resolverse con el **sistema de siempre** para su rifa
—`raffle_prize_draw_mode` = `legacy`—, así que el motor **nunca** podrá escribir un enlace para él y el
doble conteo es imposible por construcción; y no puede existir ya un enlace del motor para esa
fotografía y ese premio. Más `declared_prize_awards_immutable`, que solo deja pasar la anulación.

**RLS y privilegios**: `enable` + `force`, una política de `select` para el vendedor —que desde `0068`
exige **rol de vendedor activo** además del perfil, igual que la de `lottery_ticket_matches` (I-137), y
sigue **sin equipo**— y `SELECT` para `authenticated` y `service_role`,
nada más. El personal **no lee la tabla**: va por `admin_prize_awards`. Es el patrón de
`lottery_ticket_match_prizes` (`0061`).

| Función | Devuelve | Quién |
|---|---|---|
| `prize_award_rows(uuid[], uuid[], uuid, uuid, date, date)` | **La única definición** de qué es un premio ganado, con lo que respalda cada dato (BR-J23): campo y número **fotografiados**; título, categoría, cifras y recompensa de la **versión aplicada** en el origen del motor; título y recompensa **declarados**, con categoría y cifras en **NULL**, en el reconocido. Las alternativas se agregan en un **jsonb ordenado**, así que no multiplican filas ni importes. `numbers_changed` compara contra el número que dice **`match_field`**. Su **suelo** es `prize_award_history_start()` | Interna, **nadie** |
| `declared_prize_award_plan(uuid, jsonb)` | Cómo se resuelve cada entrada del cargador: una definición para el recuento, la escritura y el informe. Rechaza una entrada que cuadre con **más de una** coincidencia | Interna, **nadie** |
| `seller_prize_awards(...)` / `seller_prize_award_totals(...)` | El historial del vendedor de la sesión y sus cuatro indicadores | `authenticated` |
| `admin_prize_awards(...)` / `admin_prize_award_totals(...)` | Los del personal. Su tipo de retorno **no declara** ni un campo de cliente; el recuento de clientes distintos sale como número | `authenticated` |
| `admin_prize_award_sellers()` | **Desde la `0070`.** Quién aparece como **vendedor** en el historial de la organización del personal —también desactivado o con otro rol hoy—: `seller_id` y `seller_name`, nada más. Lee `prize_award_rows`, así que una coincidencia sin premio no pone a nadie en la lista. La usa el desplegable «Vendedor» de `/owner/prizes` | `authenticated` |
| `record_declared_prize_awards(uuid, text, jsonb, boolean)` | El cargador: vista previa por omisión, **entera o nada**, idempotente | **`service_role`** |
| `tickets_guard_matched_numbers()` | Los números de una boleta con coincidencias no cambian (BR-I16). Dos disparadores sobre `tickets`: uno inmediato y uno **diferido** | Interna, **nadie** |
| `lottery_ticket_matches_number_check()` | **La defensa de la fotografía** (`0068`, I-134): disparador de restricción **diferido** sobre `lottery_ticket_matches` que exige, al COMMIT, que `matched_number` sea el número de la boleta en `match_field`. Cierra la carrera con una edición de números **sin tocar el motor** | Interna, **nadie** |
| `current_seller_org_ids()` | Las organizaciones donde quien pregunta es vendedor **activo**. La forma de conjunto de `current_staff_org_ids()`; la usan las dos lecturas del vendedor y las **políticas** de `lottery_ticket_matches` y `declared_prize_awards` (I-137) | `authenticated` |
| `prize_award_history_start()` | El inicio operativo, **en la base**: `date 2026-08-09` (BR-J22). Suelo de la lectura, no un filtro. **Desde la `0071`** es `stable security definer`: inmutable se plegaba a una constante y un plan reutilizado no volvía a comprobar su permiso (I-141). Se evalúa por fila, unos 2–3 ms más con 328 premios | `authenticated` |
| `prize_award_coverage()` | Qué tramo está **pendiente de información** —sorteos jugados sin resultado confirmado desde el inicio operativo— y qué tramo está cubierto. El alcance sale de la sesión y es la **organización**, no un filtro. **Desde la `0069`** cuenta solo los sorteos que **pudieron** dar un premio: los de rifas `active` o `closed` —las que mira el motor— y sin los `cancelled` ni `suspended`, que no se jugaron (I-138). `covered_from`/`covered_to` son el primer y el último sorteo con resultado: **no** demuestran continuidad entre ambos, y la pantalla no los usa | `authenticated` |

**Los cuatro indicadores** se calculan en PostgreSQL, en pesos enteros, sobre **todo el filtro**:
cantidad de premios, **clientes distintos**, **dinero cierto** —solo de una recompensa de «Premio
único» con importe— y **cuántos premios tienen el valor pendiente** —alternativas excluyentes, o un
componente en especie, que **no se valora en cero**—.

### 6.h Coincidencias de lotería (migración `0036`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `match_lottery_result(result_id)` | `{ result_id, inserted }` | Interna: la llama `confirm_lottery_result`. Desde la `0066` no la ejecuta nadie directamente, **tampoco `service_role`** (D-207) |

`SECURITY DEFINER`, sin `EXECUTE` para `authenticated` ni `anon`. Recorre rifas elegibles (D-140) y
boletas con igualdad textual del número, inserta fotografías e ignora duplicados. No notifica y no
marca el sorteo como `completed`: eso lo hace `confirm_lottery_result` (Etapa 3). Un resultado que
no esté `confirmed`, o una programación `suspended` / `cancelled` / `schedule_conflict` /
`schedule_unverified`, se rechaza.

**Desde la `0061` (D-203) devuelve `{ result_id, inserted, prize_links }` y tiene dos ramas en la
misma transacción.** La **heredada** es la consulta de siempre con `prize_mode = 'legacy'`. La
**configurable** toma el cerrojo de cada rifa que participa, falla si falta
`original_scheduled_at` (`data_exception`) o si dos premios juegan el sorteo con la misma firma
(`check_violation`, con los identificadores en `detail`), y en **una** sentencia busca las
coincidencias de los premios que juegan, aplica la prioridad de cuatro cifras **por cliente** y
escribe fotografías y enlaces (§4.21). Una coincidencia descartada por la prioridad no se fotografía.

**Desde la `0062`** la rama configurable decide la versión en `raffle_prize_draw_cutoff` —la hora más
temprana entre la original y la oficial— en vez de en `original_scheduled_at`. Falla igual si ese corte
es NULL; como un sorteo sin hora oficial ya se rechazaba antes de llegar ahí, en la práctica sigue
siendo el sorteo sin hora original. La firma, lo que devuelve y la rama heredada no cambian.

**Desde la `0081` (D-257)** las dos ramas dejan fuera las boletas **sin vendedor** (`t.seller_id is not null`): la
fotografía exige vendedor y una boleta del inventario común no es de nadie todavía (BR-I17). El cuerpo es el de la
`0064` con ese filtro y nada más, comparado línea a línea.

### 6.i Sincronización de lotería (migraciones `0037`, `0038`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `sync_lottery_schedules(draws, source)` | `{ inserted, changed, skipped, conflicts }` | Proceso interno (`service_role`) |
| `notify_lottery_schedule_changes(now)` | `{ considered, inserted }` | Proceso interno (`service_role`) |
| `confirm_lottery_result(...)` | `{ result_id, validation_status, matches_inserted, notifications_inserted, schedule_status }` | Proceso interno (`service_role`) |

Las tres son `SECURITY DEFINER`, sin `EXECUTE` para `authenticated` ni `anon`. `confirm_lottery_result`
persiste el número mayor, llama a `match_lottery_result`, crea avisos `lottery.result` y marca el
sorteo `completed` en **una** transacción. `0038` sustituye el cuerpo para castear
`validation_status` al enum en el `ON CONFLICT` (D-145). Los avisos de programación usan
`lottery.schedule_change` y un índice único por destinatario, sorteo y `schedule_version`.
**Desde la `0061`** los avisos `lottery.result` cuentan **boletas distintas** (`count(distinct
ticket_id)`), porque una boleta configurable puede fotografiarse dos veces en un sorteo; en una rifa
heredada las cifras son las mismas (D-203, Decisión 7).

### 6.j Cerrojo del tick (migración `0039`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `try_acquire_lottery_sync_lock(holder, stale_minutes)` | `boolean` | Proceso interno (`service_role`) |
| `release_lottery_sync_lock(holder)` | `boolean` | Proceso interno (`service_role`) |

Un `UPDATE` condicional, no un advisory lock de sesión: el pooler en modo transacción no
conservaría este último. Quien no es el holder no puede soltarlo. `stale_minutes` por defecto
es 5. Sin `EXECUTE` para `authenticated` ni `anon` (D-148).

### 6.k Ventas por fecha (migración `0040`)

| Función | Devuelve | Consumidor |
|---|---|---|
| `report_sales_totals(from, to)` | **una fila**: `tickets_count`, `total_sold`, `paid_amount`, `pending_amount` | Los cuatro indicadores del reporte «Ventas por fecha», su paginación y su CSV |

`stable`, `security invoker`, `set search_path`, `REVOKE`/`GRANT` explícitos: el mismo patrón de
`0013`. Filtra **antes** de agregar y devuelve una sola fila.

**Qué cuenta.** `inventory_status = 'assigned'` fechado por `tickets.sale_date` (BR-T05). Es la
misma definición de «vendido» que `v_seller_summary` y `v_client_balances`; lo único propio de esta
función es el rango de fechas.

**No acepta vendedor ni organización, a diferencia de `report_payment_totals`.** Ese reporte es del
portal administrativo y su `p_seller_id` sirve para acotar; este es del portal del vendedor y **no
tiene ningún parámetro de autoridad que un navegador pueda manipular**. El aislamiento lo hace
`tickets_select` a través de `security invoker`.

**`pending_amount` es la resta de las dos sumas**, no `sum(sale_price - paid_amount)`. Las dos formas
dan lo mismo mientras `sale_price` no sea nulo —y en una boleta asignada no puede serlo, lo impide
`tickets_assigned_requires_sale`—, pero solo la primera garantiza la identidad que la pantalla
promete: *total vendido − abonado = saldo pendiente*.

**El detalle no pasa por aquí.** Las filas de la tabla salen de una lectura paginada de `tickets` con
el cliente incrustado (`getSalesByDateReport`), y **el `tickets_count` de esta función es el total de
la paginación**: cuenta el mismo predicado bajo la misma RLS, así que un `count: 'exact'` aparte
preguntaría dos veces lo mismo en cada carga.

---

## 6.b Funciones del catálogo público (`0043`, D-159)

Tres funciones `SECURITY DEFINER` con `search_path` fijo. Son la **única** lectura del proyecto que
sirve datos sin sesión, y lo que acota su respuesta **no es una política sino su tipo de retorno**:
lo que no está en el `returns table` no puede salir.

| Función | Quién la ejecuta | Qué devuelve |
|---|---|---|
| `public_catalog_membership(text)` | **Nadie.** Revocada a `public`, `anon`, `authenticated` y —desde `0044`— también a `service_role` | Interna: resuelve el slug a vendedor, organización y rifa. Existe para que los siete filtros de BR-K10 se escriban **una** vez y las dos públicas no puedan discrepar |
| `public_catalog_seller(text)` | Solo `service_role` | Nombre y alias del vendedor, WhatsApp público, nombre de la rifa y su precio. **Ni un identificador** |
| `public_catalog_tickets(text, text, int, int)` | Solo `service_role` | Los dos números de cada boleta y un booleano `taken`. Máximo 61 filas: el tope se acota **dentro** de la función, así que no se puede evadir desde fuera (BR-K11) |

`anon` no gana un solo privilegio sobre ninguna tabla de negocio, y `tickets_select` **no se amplía**.
Ninguna de las tres acepta vendedor, organización ni rifa como parámetro: lo único que entra es el
slug, y a quién pertenece lo decide la base.

El orden es `(daily_number)::int, (weekly_number)::int` —numérico, no alfabético, para que «1300» no
salga antes que «0025»— y lo que se devuelve sigue siendo el texto original, con sus ceros iniciales
(BR-N03). El par (diario, semanal) es único dentro de una rifa, así que el orden es total y la
paginación no puede repetir ni saltarse una boleta entre dos páginas.

La consulta interna entra por `tickets_seller_raffle_status_idx` (`0003`), que ya existía: medido con
200.000 boletas, **no hace falta ningún índice nuevo sobre `tickets`** (D-159, `TEST_RESULTS.md`).

## 7. Triggers

| Trigger | Tabla | Momento | Función |
|---------|-------|---------|---------|
| `set_updated_at` | todas con `updated_at` | `BEFORE UPDATE` | Actualiza la marca de tiempo |
| `handle_new_auth_user` | `auth.users` | `AFTER INSERT` | Crea el `profile` correspondiente |
| `sync_profile_email` | `auth.users` | `AFTER UPDATE OF email` | Sincroniza `profiles.email` |
| `tickets_set_internal_code` | `tickets` | `BEFORE INSERT` | Genera `internal_code` |
| `tickets_enforce_seller_role` | `tickets` | `BEFORE INSERT/UPDATE` | `seller_id` debe tener membresía activa con rol `seller` |
| `tickets_protect_sale_price` | `tickets` | `BEFORE UPDATE` | Bloquea el UPDATE directo de `sale_price` con `paid_amount > 0`. `update_ticket_sale_price` puede corregirlo (BR-P13) |
| `tickets_protect_client_change` | `tickets` | `BEFORE UPDATE` | Bloquea cambio de `client_id` con pagos activos (BR-I12). `reassign_ticket_client` no lo esquiva: exige además cero filas en `payment_allocations` (BR-I13) |
| `tickets_validate_status_transition` | `tickets` | `BEFORE UPDATE` | Aplica la máquina de estados (BR-I01) e impide salir de `assigned` con pagos activos (BR-I11). Su rama `assigned → available` la usa `release_ticket_client` (BR-I14), que además exige cero filas en `payment_allocations` |
| `tickets_reset_clearance_receipt` | `tickets` | `BEFORE UPDATE OF client_id, inventory_status` | La entrega del paz y salvo es del cliente **actual**: cambiar de cliente (BR-I13) o volver a `available` (BR-I14) la deja pendiente. Anular **no** la borra (BR-I15, `0049`) |
| `recalc_ticket_paid_amount` | `payment_allocations` | `AFTER INSERT/UPDATE/DELETE` | Recalcula `tickets.paid_amount` |
| `recalc_on_payment_void` | `payments` | `AFTER UPDATE OF voided_at` | Recalcula las boletas afectadas |
| `payments_balance_check` | `payments`, `payment_allocations` | `CONSTRAINT … DEFERRABLE` | Cuadre suma = total |
| `memberships_require_active_owner` | `memberships` | `CONSTRAINT … DEFERRABLE`, `AFTER UPDATE OF role, is_active` | La organización nunca queda sin Owner activo (Fase 9, `0016`, D-071) |
| `audit_*` | tablas críticas | `AFTER INSERT/UPDATE` | Escribe en `audit_logs` |

**Por qué dos de ellos son diferidos.** `payments_balance_check` y `memberships_require_active_owner`
validan un estado que solo tiene sentido al final de la operación: un pago se escribe antes que sus
asignaciones, y transferir la propiedad obliga a degradar a un Owner antes de ascender al siguiente
—el índice único `memberships_one_owner_per_org` impide que existan dos a la vez—. Comprobarlos de
inmediato haría imposibles ambas operaciones legítimas. Diferidos, el estado intermedio existe dentro
de la transacción y el descuido se sigue rechazando, porque PostgREST hace una petición por
transacción.

**Prevención de recursión:** los triggers de auditoría escriben en `audit_logs` mediante una función
`SECURITY DEFINER` que no dispara triggers adicionales, y `audit_logs` no tiene triggers propios.
Las funciones de trigger declaran `SET search_path = public, pg_temp`.

---

**Los de premios configurables** (`0058` y `0059`, §4.20) son de forma, no de negocio, y por eso
valen también con la service role: `raffle_prizes_guard`, `raffle_prize_versions_guard`,
`raffle_prize_schedule_rules_immutable` y `raffle_prize_reward_options_immutable` (inmutabilidad y
cadena), los **cuatro diferidos** `raffle_prize_versions_require_rules`,
`raffle_prize_schedule_rules_check`, `raffle_prize_versions_require_reward` y
`raffle_prize_reward_options_check` (calendario y recompensa), y `raffles_guard_prize_config` sobre
`raffles` (modo, fechas y activación).

**Los del motor de premios** (`0061`, §4.21): `lottery_ticket_match_prizes_immutable` (`BEFORE
UPDATE OR DELETE`) y **dos de sentencia** con tabla de transición, `AFTER INSERT`:
`lottery_ticket_match_prizes_check` sobre los enlaces y `lottery_ticket_matches_prize_links_check`
sobre las fotografías. Valen también con la service role.

**Los del cierre de cuentas** (`0080`, §4.26): `settlement_transfers_guard`, `settlement_prize_payments_guard` y
`settlement_closings_guard`, los tres `BEFORE UPDATE OR DELETE` con `settlement_rows_guard`: nada se borra, de una
entrega o de un pago solo se escribe la anulación, y un cierre no se toca. Valen también con la service role.

**Los de los números de cada rifa** (`0084`, D-261). `raffles_guard_number_groups` (`BEFORE INSERT OR UPDATE OF` las
cinco columnas, §4.4) y `tickets_enforce_number_format` (§4.6.1), los dos `SECURITY DEFINER` porque las reglas puras
que llaman no las ejecuta ninguna sesión.

**Los del inventario común** (`0081`, §4.27). Sobre `tickets`: `tickets_guard_inventory` (`BEFORE INSERT OR UPDATE OF
seller_id, generation_run_id, sold_from_hold` desde la `0082`, `security invoker`) rechaza con `42501` que una sesión
`authenticated` o `anon` cree una boleta sin vendedor, le quite el vendedor a una, escriba `generation_run_id` (BR-I19)
o escriba `sold_from_hold` (BR-I32); `tickets_guard_hold` (`BEFORE
UPDATE OR DELETE`, solo cuando la boleta no tiene vendedor) rechaza tocar una apartada y cierra los vencidos (BR-I23).
`audit_tickets` quedó en dos: `AFTER UPDATE OR DELETE` como siempre y `audit_tickets_insert` (`AFTER INSERT`, **salvo
las que traen `generation_run_id`**, BR-I31). Sobre `memberships` y `profiles`: `memberships_end_ticket_holds` y
`profiles_end_ticket_holds` cierran los apartados de quien deja de vender (BR-I26).

---

## 8. Cardinalidades y pertenencia

| Relación | Cardinalidad | Borrado | Pertenencia (ownership) |
|----------|--------------|---------|-------------------------|
| organización → membresías | 1:N | `RESTRICT` | Organización |
| perfil → membresías | 1:N | `RESTRICT` | Persona |
| organización → rifas | 1:N | `RESTRICT` | Organización |
| rifa → boletas | 1:N | `RESTRICT` | Organización + rifa |
| vendedor → boletas | 1:N | `RESTRICT` | Organización + vendedor |
| vendedor → clientes | 1:N | `RESTRICT` (se archiva) | Organización + vendedor |
| cliente → boletas | 1:N | `RESTRICT` | Cliente (dentro del vendedor) |
| cliente → pagos | 1:N | `RESTRICT` | Organización + vendedor + cliente |
| pago → asignaciones | 1:N (≥1) | `RESTRICT` | Pago |
| boleta → asignaciones | 1:N | `RESTRICT` | Boleta |

Reglas de pertenencia derivadas:
- Una boleta tiene **un solo cliente activo**; un cliente puede tener **varias boletas**.
- Un cliente pertenece a un vendedor; **no** se comparte automáticamente entre vendedores.
- Un pago pertenece a un cliente y, por tanto, a un vendedor.
- Ninguna entidad con historial se borra físicamente.

---

## 9. Casos extremos cubiertos por el modelo

| # | Caso | Comportamiento del modelo |
|---|------|---------------------------|
| E1 | Dos boletas con la misma combinación en la misma rifa | Rechazo por `tickets_combo_unique` |
| E2 | Misma combinación en distinta rifa | Permitido |
| E3 | Combinación de una boleta anulada, reutilizada | Rechazo (el índice único incluye anuladas) |
| E4 | `0000` como número | Válido (1–4 dígitos) |
| E5 | `007` vs `7` | Combinaciones distintas; ambas pueden coexistir |
| E6 | Boleta `draft` sin números | Permitido; obligatorio al salir de `draft` |
| E7 | Pago a boleta sin cliente | Imposible: FK compuesta exige `client_id` no nulo |
| E8 | Pago a boleta de otro cliente | Imposible: FK `alloc_ticket_client_fk` |
| E9 | Sobrepago | Rechazo por `tickets_paid_amount_range` + validación en RPC con bloqueo |
| E10 | Dos abonos simultáneos que juntos exceden el saldo | El segundo falla: bloqueo de fila + `CHECK` |
| E11 | Pago que no cuadra con sus asignaciones | Rechazo al confirmar (constraint trigger diferido) |
| E12 | Anular un pago | `paid_amount` se recalcula; `payment_status` vuelve a `unpaid`/`partial` |
| E13 | Cambiar el precio de la rifa después de vender | Boletas vendidas conservan `sale_price` |
| E14 | Cambiar el cliente de una boleta con pagos | Bloqueado por trigger |
| E15 | Anular una boleta con pagos activos | Bloqueado; primero deben anularse los pagos |
| E16 | Boleta de una rifa de otra organización | Imposible por FK compuesta |
| E17 | Vendedor desactivado con boletas activas | Los datos permanecen; el acceso se bloquea por RLS |
| E18 | Dos Owners activos en una organización | Rechazo por índice único parcial |
| E19 | Cliente con historial que se intenta borrar | `RESTRICT`; la UI ofrece archivar |
| E20 | Acumulado monetario grande (1.000 boletas × $120.000) | `bigint` soporta el rango sin desborde |
| E21 | `0046` vs `46` en un resultado de lotería | No coinciden: igualdad textual (BR-L06) |
| E22 | Boleta asignada después de `official_scheduled_at` | Fotografía `late_assignment`, sin cliente (BR-L10) |
| E23 | Segundo número mayor distinto para el mismo sorteo | `conflict`; se conserva el original (BR-L08) |
| E24 | Varias rifas con el mismo número en la misma fecha | Coinciden todas las elegibles; no se elige una (D-140) |
| E25 | Dos personas confirman a la vez entregas de la misma cuenta | Cerrojo de la cuenta; la segunda compara su saldo esperado con el de ahora y **no guarda nada** si cambió (BR-Z12) |
| E26 | El mismo premio registrado dos veces como pagado | Índice único parcial de pagos vigentes; un reintento con la misma solicitud devuelve el pago ya guardado (BR-Z08) |
| E27 | Un integrante cambia de vendedor a cargo con dinero ya entregado | Lo entregado se queda en la cuenta del anterior; el nuevo responde solo por lo que falta (BR-Z10) |
| E28 | Una cuenta cerrada cambia después (una anulación, un pago nuevo, otro acuerdo) | El cierre no se toca; la lectura marca `changed_after_close` y el siguiente saldo en cero guarda la versión siguiente (BR-Z11) |
