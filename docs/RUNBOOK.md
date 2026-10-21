# RUNBOOK — problemas frecuentes en producción

**Actualizado:** 2026-10-21, 21:30 UTC (**§13 EJECUTADA**: I0–I7 sin detenerse, la `0081`–`0084` aplicadas de 21:16:09 a 21:16:44 UTC y `1c7cfc4` servido desde las 21:22; **§13.7 nueva**, lo que pasó). Antes, 2026-10-20, por la noche (**§13 rehecha**: publicar el inventario común y los números de cada rifa —la
`0081`, la `0082`, la `0083` y la `0084`, con D-262—, preparada y **ensayada en local sobre una copia de producción** con
escrituras en curso y la latencia de producción; el delta nuevo, `verify:remote` 58 + 3 → 61, la foto que dice cuántas
boletas quedan fuera de formato y la reversión con rifas nuevas; **sin autorizar**). Antes, 2026-10-19, por la noche
(**§13 nueva**: publicar el inventario común —la `0081` y la `0082`,
reordenadas por D-259, y su código—, preparada y **ensayada en local sobre una copia de producción** con escrituras en
curso, los privilegios alojados y la ida y vuelta de producción; sin pausa, con la base primero; **sin autorizar**).
Antes, 2026-10-05, 20:30 UTC (**§12 EJECUTADA**: el proyecto pasó a 17.11.0.002 con PostgREST 14.18 a las
19:11:54 UTC, con la API sin servicio de 19:06:17 a 19:12:54; **§12.8 nueva**, el resultado y lo aprendido;
§12.2.c.1, `cron.alter_job` en vez de `update cron.job`; **§5.2**, la diferencia esperada nueva de I-205). Antes,
2026-10-05, 17:03 UTC (**§12.2.c y §12.3: el dueño autoriza la opción A con datos reales y elige
USB**; falta la ruta de la memoria, la frase y su prueba, las capturas de Auth y el ensayo. Continúa Claude a pedido
del dueño; nada extraído ni actualizado). Antes, 2026-10-05, 16:58 UTC (**§12.3: el dueño elige la franja actual**; comprobación previa en solo
lectura a las 16:56 UTC, sin actividad de personas ni solicitudes en curso y `verify:remote` 58/58; Docker preparado;
el respaldo real y su ensayo siguen pendientes). Antes, 2026-10-05, 16:47 UTC (**§12.1: el dueño confirmó la oferta del panel**, de 17.6.1.155 a
17.11.0.002, hasta 1 h y sin avisos adicionales al seleccionar el destino; pendientes el resto de V0 y el respaldo;
la actualización sigue sin autorizar). Antes, 2026-10-05, 16:15 UTC (**§12, revisada antes de pedir la autorización; sigue sin autorizar**: §12.2.a.2
nueva —versiones, imágenes, guía y estado de Supabase leídos ese día; la guía termina la operación con un
`pg_basebackup` y dice que un proyecto Free pasa a la última versión menor si se restaura tras pausarlo—; §12.1.4, qué
ve quien entra durante la caída ahora que D-248 está publicado; §12.2.b y §12.2.c, la opción A sobre `take-backup.ts`,
lo comprobado en el proyecto alojado sin extraer nada y la prueba de restauración con datos reales; **§12.3 a §12.5,
la intervención completa**: franja medida con la bitácora, quién hace cada paso, puertas para seguir o detenerse y las
comprobaciones de después con las fotos de puerta; §12.6, la base de I-202 —8 en 7 días— y la prueba guiada nocturna).
Antes, 2026-10-04 (**§5.0 nueva**: qué protege cada copia y qué falta; **§5.1**, una orden —`scripts/take-backup.ts`, D-250— con manifiesto; **§5.2**, la restauración comprueba el manifiesto y las filas; **§5.3**, las decisiones del dueño; **§12.2.a.1**, I-202 contrastada otra vez con las fuentes oficiales). Antes, 2026-10-02, 17:45 UTC (**§12.2.c nueva**: la opción A del respaldo, preparada y ensayada en local sin extraer nada de producción; §12.6: la prueba 2, intentada en local con PostgREST 14.18 y no concluyente). Antes, 15:25 UTC (§12.1, **§12.2.a y §12.2.b nuevas**, §12.3, §12.4 y §12.6: la actualización de Supabase, revisada antes de pedir la autorización —qué versión, qué cambia y qué puede afectarnos, qué cubre de verdad el respaldo y cómo se protegen las cuentas, y el cierre de I-202 con tres pruebas juntas—; **sigue sin autorizar**, y falta lo que solo ve el dueño). Antes, 02:10 UTC (**§12 nueva**, D-246: actualizar el proyecto de Supabase para corregir I-202 —PostgREST 14.5 alojado; la corrección es de 14.18—, **preparada y sin autorizar**; la hace el dueño con su sesión). Antes, 2026-10-01, 01:42 UTC (§11, C7: la revisión del dueño, conforme). Antes, ese mismo día, 01:07 UTC
(**§11 ejecutada**: el cierre de cuentas EN PRODUCCIÓN —`0080` y `edbc778`—,
sin pausa; C4 dice ahora `?lock_timeout`, porque la URL de `.env.local` no trae parámetros). Antes, 2026-09-30, por
la noche (**§11**, D-243: el candidato, preparado en local; §11.2 dice lo que el dueño
ya confirmó —sin entregas al dueño y sin premios pagados en los 25 sorteos— y **§11.2.a, nueva**, dónde se ven los 4
premios del historial y qué falta de cada uno). Antes, ese mismo día, al final (**§11.2 rehecha**, D-242: la puesta en
marcha registra la historia real —se retira «empezar a contar desde ese día», que dejaba pendiente lo ya entregado—, con
lo que el dueño tiene que confirmar
antes: los 25 sorteos sin resultado, cómo se entregó el dinero, las entregas y los premios reales, los acuerdos y los
vendedores a cargo desactivados). Antes, ese mismo día, más tarde (**§11 nueva**: publicar el cierre de cuentas
—D-241, `0080`—, **preparada y ensayada en local con los privilegios de producción, sin autorizar**. Aditiva y sin pausa: la base primero, en una franja
fuera del programador y con `lock_timeout`; sus llaves foráneas van al final del archivo porque, dentro de cada tabla,
bloqueaban las escrituras de boletas **5,9 s** por la CLI, y al final **288 ms**. §11.2 dice lo que el dueño verá el primer
día y decide). Antes, ese mismo día (**D-240**: §5.2 y §10 dejan de usar `psql`, que no está instalado en el equipo desde el
que se opera. La restauración es **una orden que se detiene ante el primer fallo** (`scripts/restore-backup.ts`); la
recuperación es `scripts/earning-recovery.ts`, que devuelve los permisos de la **foto de P6**; y P9 da **CONTINUAR** con
los efectos exactos de la `0078` y la `0079`. Las órdenes de esas secciones son las **ejecutadas en el ensayo**, con
`--local`; contra producción no se ha ejecutado ninguna). Antes, 2026-09-29, al final (**§10 rehecha otra vez** con D-239, pendiente y **no autorizada**: la ventana la
controla la **pausa de la API** —`supabase/maintenance/`, `scripts/maintenance-pause.ts`, con su puente—; la migración
**puede quedarse en `0078`** y cada estado tiene su salida ensayada; la recuperación **se comprueba antes** de tocar el
código, y si se puede, primero el esquema; y **§5.2 rehecha**: restaurar vacía `public` sin borrar el esquema, recrea lo
que el respaldo no trae, repara el historial y se comprueba contra la foto del respaldo, **todo ensayado en local**).
Antes, ese mismo día, más tarde (**§10 rehecha** con D-238, pendiente y **no autorizada**: la `0078` y la `0079`
juntas; el diagnóstico previo sobre el esquema `0077` (`scripts/earning-precheck.ts`), porque
`commission_agreement_problems()` nace en la propia `0078`; la migración **sin tráfico y con `lock_timeout`**, porque con
tráfico se interbloquea (I-182); lo que rompe cada combinación de código y base, medido; y la recuperación de datos
preservados `supabase/recovery/0079_a_0077.sql` y la restauración con las escrituras posteriores conciliadas, **ensayadas
en local**). Antes, ese mismo día (**§10 nueva**, pendiente y **no autorizada**: cómo se publicaría la `0078` de D-237
—diagnóstico previo en solo lectura, respaldo, migración y código en la misma ventana, y `commission_agreement_problems()`
después—; nada de eso se ha ejecutado). Antes, 2026-09-19 (§5.2: un respaldo restaurado **no recrea los dos disparadores de `auth.users`**, medido al
validar el de la promoción de D-209). Antes, 2026-09-18 (§9 **rehecha en la Etapa 4 de D-208**: el estado real de producción comprobado en solo lectura —`0001`–`0066`, el despliegue servido es `6da9bcb` y no `da81663`, y las dos coincidencias, idénticas a lo confirmado—, el cargador con su modo de producción probado, las herramientas de puerta versionadas —foto por fila, comparación con la «Opción A» y sonda del historial—, la conciliación de totales **recalculados** en vez de «el historial tiene dos premios» y la recuperación; **sigue sin ejecutarse**. Antes, ese mismo día, §9 nueva: **el procedimiento de promoción del historial de premios ganados**, preparado en la Etapa 3 de D-208 y **no ejecutado** —`0067`–`0072`, el cargador de los dos premios reconocidos y el despliegue, en cuatro puertas, con la línea base por fila y la «Opción A» de la Entrega 5—; antes, el 2026-09-17, §8.0 y §8.1: **la puerta 1 pasa a `0058`–`0066`** y a un commit nuevo; el primer intento, autorizado el 2026-09-17, **se suspendió antes de escribir** porque el preflight vio que el proyecto alojado concede EXECUTE a `service_role` en toda función nueva (I-132, D-207); antes, el 2026-09-16, §8.3: **la puerta 2 la hace el Dueño con su sesión**, desde Editar, y el agente solo verifica en modo lectura; el aviso de fechas llega también al Dueño —`0065`, D-206 corregida—, y el bloque SQL sin sesión queda descartado porque dejaba la bitácora a nombre de «Sistema»; antes, ese mismo día, §8: el procedimiento de producción con **tres puertas** —migraciones y despliegue, extender la fecha de fin con su aviso, y la transición— y lo que pasa con los sorteos que conservan el sistema de siempre, D-206; antes, ese mismo día, la transición preparada para la Entrega 5, D-204). Guía de diagnóstico rápido para quien opera la aplicación en
producción. El detalle técnico de cada `I-0xx` citado está en
[`KNOWN_ISSUES.md`](KNOWN_ISSUES.md) — aquí solo el síntoma y qué hacer.

---

## 1. El sitio no carga / el build de Vercel falla

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| El build falla con `npm run build exited with 1` en el log de Vercel | Falta una de las tres variables de Supabase (`scripts/check-env.ts` corta el `prebuild`) | Settings → Environment Variables del proyecto `gestion-rifas`: confirmar las tres, scope Production (`DEPLOYMENT.md` §3.1) |
| El sitio carga pero cualquier pantalla que lea datos muestra un error genérico | Las variables apuntan a un proyecto Supabase equivocado, o las migraciones no están aplicadas ahí | `npm run verify:remote` contra ese proyecto; revisar `NEXT_PUBLIC_SUPABASE_URL` |
| El build tarda mucho o falla de forma intermitente | Puede ser ajeno a este proyecto (incidente de Vercel) | `list_deployments` / `get_deployment_build_logs` del proyecto para ver el log completo |

---

## 2. Login e invitaciones

| Síntoma | Causa | Qué hacer |
|---|---|---|
| Un enlace de invitación o de "olvidé mi contraseña" lleva a la portada en vez de a la pantalla para fijar contraseña | La URL de producción no está en la lista blanca de Supabase Auth (Authentication → URL Configuration) | Agregar la URL real con comodín (`DEPLOYMENT.md` §2.1). Ver **I-023** |
| `invalid_credentials` con la contraseña correcta, tras varios intentos fallidos | Límite de intentos: 10/5 min por correo en el login de la aplicación, más el límite duro de Supabase Auth (D-062) | Esperar la ventana (5 minutos) o, si es urgente, reiniciar el servicio de Vercel no ayuda — el límite es de Supabase Auth, no de la aplicación. Ver I-008 |
| Alguien queda bloqueado por el límite de intentos y jura que no fue él | La limitación de intentos de la aplicación es **en memoria, por instancia de servidor** (D-062): si Vercel corrió varias instancias, el límite efectivo se multiplicó, no se compartió | Es una limitación conocida y aceptada para este tamaño de operación. No hay acción del lado de operación; ver D-062 para la sustitución futura (contador compartido) si algún día hace falta |
| Un usuario que **debería** poder entrar no puede | Confirmar que su membresía sigue activa (`/owner/users`) — desactivar cierra también cualquier sesión que tuviera abierta (BR-A04) | Reactivarlo desde el listado |

---

## 3. Cabeceras de seguridad

Verificación rápida contra el dominio real:

```bash
curl -I https://<dominio-real>
```

| Debe aparecer | Si falta |
|---|---|
| `Strict-Transport-Security` | Solo se envía con `NODE_ENV=production`. Vercel lo fija solo — si falta, es señal de que el build no es el de producción (revisar en el dashboard qué target tiene el despliegue activo) |
| `Content-Security-Policy` con `nonce-` y `strict-dynamic` | Si falta o rompe alguna pantalla, revisar `docs/SECURITY.md` §10.1 y `src/proxy.ts` — no relajar la política agregando `unsafe-inline` (D-061) |
| `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` | Se fijan en `next.config.ts`, iguales para toda respuesta incluida la estática |

---

## 4. Fechas que se ven raras

Si una fecha de pago, venta o vigencia de rifa aparece **un día antes** de lo esperado: ya se corrigió
en la Fase 6 (I-017) para toda la aplicación vía `src/lib/dates.ts`. Si vuelve a aparecer, es una
regresión — algún código nuevo está formateando una fecha sin pasar por `formatDateEs`/`formatDateCsv`.

---

## 5. Copias de seguridad y restauración

**El proyecto real está en el plan Free de Supabase, confirmado en el dashboard (Database → Backups,
2026-08-04).** Eso significa, explícitamente:

| Capacidad | ¿Disponible? |
|---|---|
| Scheduled backups (copias automáticas) | **No** |
| Point-in-Time Recovery (PITR) | **No** — requiere plan Pro + add-on |
| Restore to new project (backups físicos) | **No** — requiere plan Pro |

**No existe ningún backup restaurable desde el dashboard hoy.** Cualquier mención anterior a
"backups automáticos de Supabase" en la documentación de fases previas a la 8 asumía por defecto una
capacidad que este proyecto, en este plan, no tiene. Ver **I-024**.

### 5.0 Qué protege cada copia y qué falta (I-024, revisado el 2026-10-04, D-250)

Son cuatro cosas distintas, y ninguna sustituye a otra:

| | Qué es | Hoy |
|---|---|---|
| **Respaldo previo a una publicación** | El de §5.1, justo antes de migrar o de una acción destructiva | `scripts/take-backup.ts` (D-250): **una orden** que se detiene ante el primer fallo, comprueba los tres archivos y deja un manifiesto. Contra producción, con la autorización de la publicación |
| **Respaldo periódico** | El mismo, sin que nadie tenga que acordarse | **No existe.** El plan Free no tiene copias automáticas; cómo hacerlo lo decide el dueño (§5.3) |
| **Copia fuera del equipo** | Un respaldo que sobrevive a perder este equipo | **Manual**: el dueño copia la carpeta a su almacenamiento. El manifiesto trae la huella SHA-256 de cada archivo para comprobar la copia, y `restore-backup.ts` se niega a cargar uno que ya no la tiene |
| **Restauración comprobada** | Saber que un respaldo se devuelve y que la aplicación funciona con él | **Ensayada en local con datos sintéticos el 2026-10-04**: respaldo, incidente simulado, restauración, **0 filas distintas** y `test:db` en verde sobre la copia (`TEST_RESULTS`, D-250). Con datos reales, la última fue P3 (2026-09-30) |

Lo que cubre el respaldo de §5.1, recurso por recurso:

| Recurso | Dónde vive | ¿En §5.1? | Si no, cómo se rehace |
|---|---|---|---|
| Datos del negocio | `public` | ✅ `data.sql` | — |
| Estructura, funciones, RLS y permisos | `public` y roles | ✅ `schema.sql` y `roles.sql`; lo que no traen lo repone `restauracion_despues.sql` (§5.2) | — |
| Historial de migraciones | `supabase_migrations` | No | El repositorio, y `supabase migration repair` (§5.2) |
| Cuentas de acceso | `auth.users`, `auth.identities` | **No, a propósito**: llevan contraseñas cifradas y tokens | La opción A cifrada (§12.2.c), el plan Pro, o volver a invitar a cada persona (§12.2.b) |
| Sesiones | `auth.sessions` | No | Cada persona vuelve a entrar |
| Trabajos programados | `cron.job` | No | Los crean `0052` y `0054` |
| Secretos de Vault (2) | `vault` | No | `DEPLOYMENT`, despachador de avisos: el secreto vive en Vercel |
| Configuración de Auth | Panel de Supabase | No | El dueño la anota antes de cualquier operación de riesgo |
| Variables de entorno | Vercel | No | El dueño, desde Vercel |
| Código | GitHub y Vercel | — | Redesplegar |
| Archivos | Supabase Storage | — | **0 buckets**: nada que proteger |

**Lo que cubriría el plan Pro, según la documentación oficial (leída el 2026-10-04):** copias diarias de la base durante
7 días y, como complemento de pago, PITR (exige cómputo Small o mayor). Son copias físicas de la base entera, así que
deberían llevar `auth` —la guía no lo dice expresamente: es una inferencia—. **No cubren** los archivos de Storage (solo
sus metadatos), las contraseñas de roles propios (no hay), la configuración del panel ni lo que vive en Vercel. **Pro no
es, por sí solo, una recuperación completa del servicio.**

### 5.1 Estrategia mientras el proyecto esté en el plan Free: respaldo lógico manual

Un volcado (`dump`) con la Supabase CLI, guardado **fuera del repositorio Git y fuera de Supabase**.
Verificado end-to-end en la Fase 8 (procedimiento y hallazgos abajo).

**Desde el 2026-10-04 es una orden (D-250)**, que hace las tres de abajo y lo que antes había que acordarse de comprobar:

```bash
npx tsx scripts/take-backup.ts "<CARPETA-NUEVA-FUERA-DEL-REPO>" --production --project-ref <REF>
```

Se niega antes de conectar si la carpeta está dentro del repositorio o ya tiene archivos, o si `SUPABASE_DB_URL` no es
el proyecto esperado; lee los recuentos de filas de cada tabla en solo lectura, hace los tres volcados de abajo, los
comprueba con la misma regla que la restauración —ni vacíos, ni órdenes de `psql`, ni el esquema `auth` en
`data.sql`— y vuelve a contar. Cada paso solo si el anterior terminó. Deja `manifiesto.json` con estado **COMPLETO** o
**INCOMPLETO**, la huella SHA-256 y el tamaño de cada archivo, los recuentos —solo números— y si hubo escrituras durante
el volcado. Termina en 0 si está completo y en 2 si se detuvo. Nunca imprime la cadena de conexión. Las órdenes manuales
de abajo siguen valiendo, como referencia.

**Antes de cualquier migración o acción destructiva sobre el proyecto remoto, generar un respaldo
nuevo.** Reemplazar `<CARPETA-FUERA-DEL-REPO>` por una carpeta fuera de `Rifas/` (por ejemplo, una
carpeta hermana `Rifas-backups/` en el mismo equipo, y copiarla además a un lugar fuera de esta
máquina — un backup que vive solo en el mismo disco no protege contra la pérdida del equipo).

```bash
cd Rifas
export SUPABASE_DB_URL=$(node -e "
const fs = require('fs');
const c = fs.readFileSync('.env.local', 'utf8');
const m = c.match(/^SUPABASE_DB_URL=(.*)\$/m);
let v = m ? m[1].trim() : '';
if (v.startsWith('\"') && v.endsWith('\"')) v = v.slice(1, -1);
process.stdout.write(v);
")
```

⚠️ **No uses `require('dotenv').config()` para esto.** Los `dotenv` recientes imprimen un aviso
promocional por `stdout` (algo como `◇ injected env (12) from .env.local // tip: ...`), y si capturas
la salida con `$(...)` ese aviso se **cuela dentro del valor** y rompe la cadena de conexión con un
error `LegacyDbConfigParseUrlError`. Descubierto al generar este mismo respaldo en la Fase 8. El
`node -e` de arriba lee el archivo directamente, sin ese efecto secundario.

```bash
npx supabase db dump -f "<CARPETA-FUERA-DEL-REPO>/roles.sql" --role-only --db-url "$SUPABASE_DB_URL"
npx supabase db dump -f "<CARPETA-FUERA-DEL-REPO>/schema.sql" --db-url "$SUPABASE_DB_URL"
npx supabase db dump -f "<CARPETA-FUERA-DEL-REPO>/data.sql" --schema public --data-only --db-url "$SUPABASE_DB_URL"
```

⚠️ **El `--schema public` de la tercera línea NO es opcional.** Sin él, el volcado de datos incluye
el esquema `auth` **completo** — `auth.users` con `encrypted_password`, `confirmation_token`,
`recovery_token`, `reauthentication_token`, más `auth.sessions` e `identities` — exactamente lo que
la instrucción 4 de esta sección prohíbe. Ocurrió una vez al preparar este procedimiento: el volcado
por defecto no se limita a `public`. Verificar siempre después de generar:

```bash
grep -cE '"auth"[[:space:]]*\.' "<CARPETA-FUERA-DEL-REPO>/data.sql"   # debe imprimir 0
```

> **Corregido el 2026-09-13.** La comprobación decía `grep -c '"auth"'`, y desde que
> `push_subscriptions` tiene filas (`0053`) imprime **1** con un volcado correcto: esa tabla tiene una
> **columna** llamada `auth` —la clave de la suscripción Web Push— y su `INSERT` la nombra. Lo que
> delata el esquema `auth` es un nombre **cualificado**, `"auth"."users"`, y eso es lo que busca la
> línea de arriba. Se vio al respaldar antes de `0056`: nombres `"auth".` cualificados **0**,
> `INSERT INTO "auth"` **0** y ni una línea con `encrypted_password`, `refresh_token` ni
> `confirmation_token`. Esa columna es un dato del dispositivo, y por eso el respaldo sigue fuera del
> repositorio.

⚠️ **La segunda línea (`schema.sql`) va SIN `--schema public`, a propósito.** Restringirla igual que
la de datos rompe la restauración: la extensión `pg_trgm` no se vuelve a crear y la restauración falla
con `operator class "public.gin_trgm_ops" does not exist`. `schema.sql` sin restringir solo trae una
referencia inofensiva a `auth` (la definición de la llave foránea de `profiles`, no una tabla ni datos
de `auth`) — confirmado línea por línea en la Fase 8.

**Qué queda fuera de estos tres archivos, a propósito:**

* **Identidades de Auth** (`auth.users` y relacionadas): excluidas para no guardar contraseñas ni
  tokens. Consecuencia real: restaurar `data.sql` trae de vuelta las filas de `profiles`,
  `organizations`, `tickets`, `payments`, etc. — pero **nadie puede iniciar sesión** con esos perfiles
  hasta volver a invitarlos (`/owner/users`, `/owner/sellers`, o `scripts/create-organization.ts` para
  el primer Owner) o recuperar el acceso de otra forma. El dato de negocio se recupera completo; la
  identidad de acceso no, por diseño.
* **Objetos de Supabase Storage**: un volcado de PostgreSQL nunca incluye los archivos binarios
  guardados en Storage, solo su metadata si esa tabla estuviera incluida. Este proyecto no usa Storage
  hoy; si se empieza a usar, los archivos necesitan su propio respaldo aparte (por ejemplo,
  sincronizarlos a otro almacenamiento), este procedimiento no los cubre.

### 5.2 Restaurar — **solo en local**, nunca en el proyecto remoto sin autorización

> **Regla no negociable:** ningún agente ni persona restaura o resetea la base de datos del proyecto
> remoto sin mostrar antes el procedimiento exacto (comandos, archivo de origen, hora) y recibir
> autorización explícita de quien opera el negocio. Restaurar reemplaza datos; hacerlo sobre el
> proyecto que usan personas reales sin ese paso es irreversible y no se negocia.

**Procedimiento completo (D-239, D-240)** — el mismo para **validar** un respaldo en la instancia local de Docker y,
con autorización, para restaurarlo de verdad. Las herramientas llevan `--local` o `--production --project-ref <REF>`;
`<DB>` es `postgresql://postgres:postgres@127.0.0.1:54322/postgres` en local y `$SUPABASE_DB_URL` en el proyecto real.
**Cada orden tiene que terminar en 0 antes de lanzar la siguiente**: se lanzan de una en una o encadenadas con `&&`,
nunca con `;`.

| # | Paso | Para qué |
|---|---|---|
| 0 | `maintenance-pause.ts instalar` y `cerrar` (`RUNBOOK` §10.3) | Nadie escribe mientras se restaura; quien comprueba entra con `permitir` |
| 1 | `gate-snapshot antes-de-restaurar`, el volcado de datos del estado actual (§5.1) y `gate-compare <foto del respaldo> <foto actual> --operation none` | La lista, fila por fila, de **todo lo escrito después del respaldo**: sin ella se pierde en silencio (§10.7) |
| 2–4 | `npx tsx scripts/restore-backup.ts <carpeta-del-respaldo> --local` | **Si la carpeta trae `manifiesto.json`** (D-250), antes de conectar se niega a un respaldo INCOMPLETO o con un archivo que ya no tiene su huella, y al terminar compara las filas de cada tabla con las del manifiesto. **Una orden, cinco pasos, y cada uno solo si el anterior terminó**: vaciar `public` sin borrar el esquema —ni `pg_trgm`—, `roles.sql`, `schema.sql`, `data.sql` y lo que el respaldo no trae (los dos disparadores de `auth.users` y la ACL de `raffle_prize_transitions`). Termina en **0** con «RESTAURADO»; en **2**, dice en qué paso se detuvo y cuáles **no** se ejecutaron |
| 5 | `npx supabase migration repair --status reverted <versiones> --local` (o `--db-url <DB>`) hasta que `migration list` diga lo mismo que la foto del respaldo | El historial no está en el respaldo: sigue diciendo lo que decía antes de restaurar |
| 6 | `gate-snapshot restaurada`; `gate-compare <respaldo> <restaurada> --structure-only`; la comparación con destino y `--operation none`; y en el proyecto real, `npm run verify:remote` | Estructura: **solo** `raffle_prize_transitions_prizes_check`, la misma condición con otros paréntesis. Filas: **0** distintas |
| 7 | Con un perfil permitido: entrar, leer por la API, crear una cuenta de prueba —tiene que nacerle el perfil— y cambiarle el correo; en local, además, `test:db` del código que corresponde a esa base | Recuperar las filas no basta: esto es lo que demuestra que la aplicación funciona |
| 8 | Conciliar lo del paso 1 (§10.7) y `maintenance-pause.ts abrir` con la migración y el commit que son pareja | — |

> **Desde el 2026-10-05 (I-205), el paso 6 cambia de diferencia esperada.** La actualización de Supabase dejó
> `raffle_prize_transitions` con la ACL `null` —la misma por defecto— y su restricción con los AND aplanados. Contra
> una foto de producción **posterior** a esa fecha, lo esperable es `tablas ~1 raffle_prize_transitions`: la ACL que
> materializa `restauracion_despues.sql` frente a `null`. Permisos efectivos iguales. La restricción, en cambio,
> debería dejar de diferir. Si aparece cualquier otra cosa, detiene. Qué hacer con ese paso de
> `restauracion_despues.sql` está por decidir (I-205).

**Por qué no `DROP SCHEMA public CASCADE`, que era el procedimiento hasta D-239.** Borra lo mismo, pero se lleva
también lo que el respaldo no trae y el rol `postgres` **no puede** volver a crear en el proyecto alojado: el dueño del
esquema (`pg_database_owner`) y el USAGE de PUBLIC, los privilegios por defecto de `supabase_admin` en `public` y, al
recrear `pg_trgm` sin ellos, las concesiones de sus 31 funciones. Y vaciar sin apartar los privilegios por defecto de
`postgres` tampoco sirve: las tablas los heredan además de los del respaldo, y `service_role` acababa con ALL sobre
`raffle_prizes` y `raffle_prize_versions`, que son inmutables (I-188). `pg_dump` escribe esos privilegios **al final**
de `schema.sql` justo por eso.

**Un respaldo tomado con la pausa instalada** lleva también el esquema `pausa`, y se restaura sin problema: todo lo
suyo sale repetible (I-187). Al validarlo en una base local donde la pausa no existe, ese esquema queda inerte —sin
gancho en `authenticator`—: `drop schema pausa cascade` al terminar.

**Cómo se detiene `restore-backup.ts`** (D-240, medido con el respaldo de P3 y un fallo añadido en cada archivo):

| Qué falla | Qué pasa |
|---|---|
| El respaldo: falta un archivo, trae órdenes de `psql` o `data.sql` nombra el esquema `auth` | Se niega **antes de conectar**. No cambia nada |
| El vaciado —sin la pausa instalada, o instalada y abierta— | Se detiene ahí: **ningún** archivo del respaldo se carga y la base queda idéntica (huella de todas sus filas) |
| Una sentencia de `roles.sql` | Se detiene; ni el esquema ni los datos se cargan. **Una sola excepción**: `GRANT SET ON PARAMETER "log_min_messages" TO …` con el código `42501`, el error esperado de siempre. Esa sentencia con otro código, u otra con ese código, detienen |
| `schema.sql`, aunque sea en su última sentencia | No queda **ninguna** tabla: el archivo se envía entero. Los datos no se cargan |
| `data.sql`, aunque sea en su última sentencia | No queda **ninguna** fila. El paso posterior no se ejecuta |

**Si la restauración se detiene** después del vaciado, se repite **entera** con la causa resuelta: es repetible, y el
paso 6 dice qué falta.

**Validar un respaldo en local (P3, 2026-09-30).** El paso 0 también hace falta en local: sin la pausa **cerrada**, el
vaciado se niega —y desde D-240 la orden termina ahí; en P3, con órdenes sueltas, `data.sql` insertó sobre la base sin
vaciar—. Antes de cargar datos reales en local: el Vault local sin los secretos del despachador y
`payment-reminders-due` y `push-dispatch-wake` desactivadas, para que la copia no procese recordatorios reales. Al
terminar, `abrir` exige un sitio sirviendo la versión; sin él, en **local** se abre con
`update pausa.estado set cerrada = false … where id = 1` y se retira con `maintenance-pause.ts retirar --local` **antes**
de `db:reset`: la configuración de `authenticator` vive en el rol y sobrevive al restablecimiento.

**Las identidades.** Restaurando en el **mismo** proyecto, Auth no se toca: cada cuenta sigue entrando con su
contraseña, y las creadas **después** del respaldo quedan sin perfil ni membresía (§10.7 las lista). En un proyecto
**nuevo** nadie puede entrar hasta volver a invitarlo, porque el respaldo no guarda `auth.users` (§5.1).

Y, si se quiere ir más allá de la estructura, terminar con `npm run db:reset && npm run seed:local` para dejar la
instancia local en su estado normal de desarrollo otra vez.

> **Medido el 2026-09-19 (D-209): un respaldo restaurado NO recrea los dos disparadores de `auth.users`.**
> `on_auth_user_created` —crea el perfil de cada persona nueva— y `on_auth_user_email_updated` —mantiene su correo en
> `profiles`— llaman a funciones de `public`: vaciar `public` se los lleva, y `schema.sql` no trae nada del esquema
> `auth`. Desde D-239 los recrea el paso 4; el ensayo lo comprobó con una cuenta nueva **antes** —nació sin perfil— y
> **después** —con perfil—.

### 5.3 Antes de operar con datos reales

Este respaldo manual es **para la Fase 8**, no una solución permanente. Antes de que la aplicación
maneje dinero o clientes reales, elegir una de estas dos (**I-024**, requisito abierto):

1. **Actualizar el proyecto a Pro** y activar backups automáticos (y PITR si el negocio lo justifica), o
2. **Automatizar** este mismo procedimiento manual desde fuera de Supabase (por ejemplo, una tarea
   programada que corra los tres `db dump` de §5.1 con regularidad y copie los archivos a un
   almacenamiento durable, no solo al disco de un equipo).

> **Revisado el 2026-10-04 (D-250).** La herramienta del respaldo existe y está ensayada (§5.0); lo que falta son tres
> decisiones del dueño, y nada de eso se instala ni se ejecuta contra producción sin su autorización expresa:
>
> 1. **El respaldo periódico.** (a) **Pro**: copias diarias gestionadas, con `auth` según cómo se hacen; tiene coste
>    mensual y no cubre Storage, el panel ni Vercel. (b) **Una tarea programada fuera de Supabase** que ejecute
>    `take-backup.ts`: en el equipo del dueño —el Programador de tareas de Windows; depende de que el equipo esté
>    encendido— o en GitHub Actions —no depende del equipo; exige guardar `SUPABASE_DB_URL` como secreto del
>    repositorio—, y en los dos casos **cifrando el resultado con una clave pública** antes de que salga del equipo, porque
>    lleva datos de clientes. (c) Seguir a mano antes de cada publicación, que es lo de hoy.
> 2. **La copia fuera del equipo**: dónde —una memoria USB o una carpeta no compartida de su nube— y con qué cifrado.
> 3. **Las cuentas de acceso**: la opción A, B o C de §12.2.b.

Documentar el incidente cuando se use de verdad —qué se perdió, desde cuándo hasta cuándo, por qué se
restauró— en `docs/KNOWN_ISSUES.md` o en un registro interno del negocio; esta guía no lo hace por ti.

### 5.4 Deshacer una corrección de precio (migración `0027`, D-098)

**No existe migración inversa, y es deliberado.** La corrección subió `raffles.ticket_price` y el
`sale_price` de las boletas de una rifa de `$100.000` a `$120.000`. Volver a bajarlo con un `update`
haría daño en cuanto haya pasado algo después:

- Una boleta cobrada por completo a `$120.000` rompería `paid_amount <= sale_price`, y el `update`
  fallaría a medias dejando unas boletas corregidas y otras no.
- Una boleta con `$110.000` abonados pasaría a figurar **Pagada** con `$10.000` de más que nadie
  cobró.
- Las comisiones de quien cobra «la mitad del precio» se recalcularían hacia abajo (BR-G15), moviendo
  dinero que ya se le comunicó a una persona.

**El procedimiento es restaurar, no revertir:**

1. Localizar el respaldo previo a la migración (`Rifas-backups/<fecha>-pre-0027/`, generado con §5.1
   **antes** del `db push`; sin él no hay vuelta atrás).
2. Restaurar siguiendo §5.2. Recordar que restaurar **descarta todo lo ocurrido después**: ventas,
   abonos y altas incluidas. Si hubo movimiento desde la migración, hay que decidir explícitamente qué
   pesa más, y esa decisión es del dueño, no del agente.
3. Si solo hace falta cambiar el precio **hacia adelante** —no deshacer la corrección—, eso sí es una
   operación normal: editar la rifa desde `/owner/raffles`. No toca las boletas ya vendidas (BR-P04).

Para comprobar qué dejó la migración sin necesidad de restaurar nada, la bitácora lo tiene todo: cada
boleta corregida escribió una entrada `ticket.update` con su `sale_price` anterior y el nuevo, y la
rifa una `raffle.update` (actor `NULL`, porque lo ejecutó el sistema).

---

## 6. Mensajes de error raros o que exponen algo que no deberían

La Fase 7 revisó explícitamente que ningún error revela estructura interna (nombres de tabla,
columnas, mensajes crudos de PostgreSQL) — ni con un id inexistente, ni uno malformado, ni en login,
ni en recuperación de contraseña (`mapPgError`, D-044). Si aparece un mensaje que huela a error de
base de datos crudo (por ejemplo, algo con `pg_` o un código como `23505`), es una regresión:
repórtalo como error de código, no como comportamiento esperado.

---

## 7. El recuadro de loterías no se actualiza

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| El Panel muestra vacío o «Horario por confirmar» | Aún no hubo un tick con programación confirmada, o es un día sin sorteo oficial | El recuadro no consulta internet (BR-L20). Esperar el próximo cron o revisar `lottery_sync_runs` |
| Sigue vacío después de varios ticks | Falta `CRON_SECRET`, o hay un `LOTTERY_SYNC_SECRET` distinto, o los `crons` no están en `vercel.json` | El Route Handler responde 401. **`CRON_SECRET` la crea una persona: Vercel no la genera al declarar `crons`** (D-152). Créala y **redespliega**. Ver `DEPLOYMENT.md` §3.1.c. Los dos secretos, si existen, tienen que coincidir (D-149) |
| Un tick devuelve `results.deferred` mayor que cero | Normal: había más sorteos elegibles que el tope de descargas por tick | Se atienden en el tick siguiente, del más reciente al más antiguo (BR-L22). No se sube el tope para «ponerse al día» |
| Un tick devuelve `results.errorCode` con la programación en `success` | La etapa de resultados se cayó entera; la programación **sí** quedó guardada | Es el comportamiento previsto (D-152). Revisar `lottery_sync_runs` y esperar al tick siguiente |
| Hay que parar el programador | Sospecha de bucle, fuente bloqueada o despliegue a medias | Panel de Vercel → Settings → Cron Jobs → desactivar; o `vercel crons ls` para ver el estado. **Nunca** `POST /v1/projects/{id}/pause`: eso tumba la aplicación entera, no solo los cron |
| El tick corre y **Bogotá** no sale | **I-087**: su sitio entero responde con un desafío de Cloudflare y su único API de resultados exige un pase de Turnstile | **No se elude.** Queda registro `source_blocked` en `lottery_sync_runs`. Ese resultado se revisa a mano. No se retira la consulta: un desafío se configura y se desconfigura |
| El tick corre y **Cruz Roja** no sale | Ya no debería pasar: desde D-154 se confirma sola. Si vuelve a fallar, mirar **con qué código** | `source_blocked` = Imunify volvió a poner un muro real. `structure_changed` = cambió la maquetación de la portada, y hay que revisar el anclaje de `parse/results.ts` (§8.19.c de `ARCHITECTURE`) |
| Un resultado sale `structure_changed` o `ambiguous` en una lotería que venía funcionando | La página cambió de maquetación | **Es el fallo correcto: se prefiere no publicar a adivinar** (BR-L24). Abrir la página, ver el encabezado nuevo y ajustar el anclaje. Nunca relajar el largo exacto de la tirada de dígitos: eso es lo que producía I-088 |
| Un resultado sale `not_published` en una portada HTML | La página aún muestra el sorteo anterior | Normal poco después del sorteo. Se reintenta a los 30 min y en la conciliación de la mañana (D-154) |
| Cundinamarca registra `scanned_document` | **I-086**: la autoridad publica el acta como PDF escaneado, sin capa de texto | **No es un fallo del adaptador.** No se hace OCR. Ese resultado se revisa a mano en el acta (`/actas-resultados`). Si algún día el acta trae texto, el adaptador la lee sola |
| Cundinamarca registra `not_published` | El acta de ese sorteo todavía no está subida (404) | Normal poco después del sorteo. Se reintenta esa noche y en la conciliación de la mañana (BR-L23) |
| Cundinamarca registra `ambiguous` | El acta trae dos premios mayores distintos, es de otro sorteo, o el número no son cuatro cifras | **Ante la duda no se publica.** Revisar el acta a mano antes de tocar nada |
| Dos ticks a la vez | El segundo sale `skipped: locked` | Normal. El cerrojo caduca a los 5 min si uno se cae (D-148) |
| El resultado de un sorteo **anterior** al que muestra la portada sale `ambiguous` | **I-092**: Cruz Roja, Meta, Medellín y Boyacá publican en su portada **un solo** resultado, el último. El anterior ya no es legible por esa vía | **No es un fallo: es lo correcto.** Antes que adivinar, no se publica. Ese sorteo se mira a mano en la página de la lotería. **No se inserta a mano en la base** |
| `vercel crons ls` avisa de «N local changes pending deploy» y las filas dicen `0 6 * * * → …` | Artefacto del CLI: los diez jobs comparten `path`, así que los empareja por orden y cree que cambiaron | **No redespliegues.** Compara la lista remota con `vercel.json`: si los diez horarios están y ninguno dice `(disabled)`, está bien (D-157) |
| Hay que saber si un cron entró de verdad | Los registros de ejecución de Vercel en Hobby duran alrededor de **una hora** | La fuente es **`lottery_sync_runs`**, no los logs: un tick autorizado siempre deja al menos una corrida. Si no hay filas nuevas, no entró |
| Un resultado dice «Verificado por 2 fuentes» y no «Fuente oficial» | **Es lo correcto**: la fuente oficial no pudo entregarlo y lo confirmaron dos fuentes alternativas (BR-L26) | No es un fallo. Para un premio grande, contrastar con el acta o la página oficial antes de pagar |
| Un sorteo lleva días pendiente y las fuentes alternativas responden | Solo **una** fuente lo publica, o las que lo publican **no coinciden** | Mirar `lottery_source_observations` de ese sorteo: dice qué dijo cada una. **Con una sola fuente no se confirma, y es deliberado.** No se inserta el número a mano |
| `lottery_sync_runs` muestra `conflicto_entre_fuentes` | Dos números distintos con dos fuentes cada uno | **No se publica nada.** Revisar el acta oficial a mano. La evidencia completa está en `lottery_source_observations` |
| Paga Todo sale siempre `source_blocked` | **I-093**: responde 403 de Cloudflare con cuerpo vacío | Normal y esperado. **No se elude.** El consenso se logra con las otras tres |
| Un tick gasta 6 descargas y deja sorteos en `deferred` | Normal: el presupuesto es de seis por tick para las dos vías juntas | Se atienden en el tick siguiente, del más reciente al más antiguo. Con diez ticks al día se resuelve solo. **No se sube el tope** |

---

## 8. Transición de una rifa a premios configurables (Entrega 5, D-204, D-206)

> ⚠️ **Nada de esta sección se ejecuta sin autorización expresa, y cada puerta se autoriza por
> separado.** `scripts/raffle-prize-transition.ts` trabaja contra el proyecto real **solo con
> `--production`**, y **aplicar** exige además la huella de una vista previa anterior
> (`--preview-hash`), `--apply` y el identificador de la rifa escrito otra vez (`--confirm-raffle`)
> (D-205). Sin `--apply` es siempre una vista previa.

La transición pasa **una** rifa del sistema de premios de siempre a los **seis** premios confirmados
(`MASTER_SPEC` §9.7). Es **entera o nada**, no cambia el estado ni las fechas de la rifa, no toca
boletas, clientes, pagos ni coincidencias, y repetirla con la misma configuración no escribe nada.
**Desde la `0064` (D-206)** guarda su **instante efectivo**: los sorteos cuyo corte llegó antes
**conservan el sistema de siempre** —también si su resultado se confirma después— y los posteriores
usan solo los premios.

### 8.0 El orden y las tres puertas

| # | Puerta —se pregunta tal cual y se espera un «sí»— | Qué escribe | Por qué va en ese orden |
|---|---|---|---|
| 1 | «¿Autorizas aplicar las migraciones `0058`–`0066` y desplegar el commit <SHA> en producción?» | Respaldo nuevo (§5.1), `supabase db push`, despliegue y `npm run verify:remote` —**41/41**, con las tres de la `0066`— | La frontera y el aviso de fechas **son** de la `0064`, que el aviso llegue también al Dueño, de la `0065`, y quién ejecuta cada función de premios, de la `0066`: sin ella, 35 funciones internas quedarían ejecutables por la service role (I-132) |
| 2 | «¿Autorizas que el Dueño, con su sesión y desde Editar, extienda la fecha de fin de «<NOMBRE EXACTO>» hasta el <FECHA>, con el aviso a las <N> membresías activas, él incluido?» | **Lo escribe el Dueño**, no el agente: `raffles.end_date`, un aviso por membresía activa y la bitácora, a su nombre. El agente solo lee antes y después (§8.3) | La transición compara las fechas esperadas, y el premio principal juega el 21/12 |
| 3 | «¿Autorizas transformar esta rifa específica y enviar el aviso a las membresías activas indicadas?» | La transición (§8.4) | Última: con la fecha ya extendida y la vista previa revisada |

**Estado el 2026-09-17, cierre:** **las tres puertas están hechas.** Puerta 1: `0058`–`0066` aplicadas de
14:04:05 a 14:05:58 UTC con respaldo previo y `da81663` desplegado (`verify:remote` 41/41). Puerta 2: la rifa
termina el **21/12/2026** desde las 15:21:19 UTC, con 5 avisos —el del Dueño incluido— y la desviación aceptada
de abajo. Puerta 3: vista previa a las 17:39:28 y transición aplicada de 17:40:09 a 17:40:13 UTC —`af9cdbe2-0d50-43db-b12a-42ded57b1cae`,
huella `43880580a641…`, instante efectivo **17:40:12.566 UTC**—, con 6 premios, 5 avisos, 2 filas de
bitácora de «Sistema» y **45** sorteos anteriores con el sistema de siempre. **Lo único pendiente** es observar el
primer sorteo posterior al instante (§8.6).

**Estado el 2026-09-17, 15:24 UTC:** **puerta 1 hecha** —`0058`–`0066` aplicadas de 14:04:05 a 14:05:58 UTC con
respaldo previo, `da81663` desplegado y `verify:remote` 41/41— y **puerta 2 completada** a las 15:21:19 UTC: la rifa
termina el **21/12/2026**, sigue activa y en `legacy`, cada una de las **5** membresías activas recibió su aviso —el
del Dueño incluido—, no hay premios ni transición y los 25 sorteos de I-127 siguen intactos. **Desviación operativa,
aceptada por el dueño:** la fecha la guardó una **sesión autorizada de Administrador** de la organización, no la
sesión del Dueño que prevé §8.3. La bitácora (5908 `raffle.update`, 5909 `raffle.dates_change`) y los cinco avisos
**conservan a ese actor real**: no se corrigen, no se revierte la fecha y no se repite el cambio. **La puerta 3 no se
ha autorizado.**

**Estado el 2026-09-17, antes:** la puerta 1 se autorizó para `0058`–`0065` y `be26419`, y **se suspendió sin escribir
nada**: ni respaldo, ni migraciones, ni push. El preflight vio primero un pago nuevo de un vendedor (aceptado
como actividad normal) y, en solo lectura, que el privilegio por defecto del proyecto alojado concede `EXECUTE`
a `service_role` en toda función nueva (I-132). Lo corrige la `0066` (D-207), y **la próxima puerta 1 tiene
que autorizar `0058`–`0066` y el commit nuevo**. Las puertas 2 y 3 no se han pedido.

**Estado el 2026-09-16:** ninguna de las tres se había pedido. La rifa confirmada por el dueño es
`d64af684-1378-45b9-bb71-2141a58a5013`, de la organización `ec88961d-7c81-4b27-ae03-d9bccc73eda6`, con el
nombre exacto «SORTEO CAMIONETA KIA 2027» —el «2027» se conserva—, activa, **del 27/07/2026 al
01/11/2026**; el dueño decidió extenderla **hasta el 21/12/2026 inclusive** (I-129). Los identificadores
se escriben **en la orden**, nunca en el código.

### 8.1 Lo que hace falta antes

| Dato o condición | De dónde | Por qué |
|---|---|---|
| Migraciones `0058`–`0066` aplicadas y el código desplegado | Puerta 1 | La operación, la frontera, el aviso de fechas, el panel y quién ejecuta cada función son de esas migraciones |
| Que el **Dueño** pueda entrar a producción **con su propia sesión** | El dueño | La puerta 2 la hace él desde la pantalla de editar: así la bitácora conserva quién cambió la fecha. El agente nunca escribe su contraseña |
| Respaldo nuevo de la base | §5.1, **justo antes** de la puerta 1 | Antes de la primera escritura; uno viejo no sirve (D-205, Decisión 5) |
| Identificadores de la **organización** y de la **rifa** | Consulta de solo lectura. **Nunca se elige por nombre** | La base los compara |
| **Nombre exacto**, **estado** (`active`) y **fechas** | La misma consulta | La base los compara letra por letra |
| Que el **21 de diciembre** quede dentro de la rifa | Puerta 2 | Si termina antes, la transición se niega |
| Ningún sorteo de una **semana ya empezada** con la hora **desconocida** | §8.2 | Es lo único de la ventana que detiene la transición. El 2026-09-16: **cero** días sin programación y cero con una hora vacía |
| Los sorteos jugados **sin resultado confirmado** | §8.2 | **Ya no detienen nada** (D-206): conservan el sistema de siempre. El 2026-09-16 eran **25**, del 27/07 al 24/08 (I-127). **No se cargan ni se confirman** sin evidencia oficial |

### 8.2 Comprobaciones de solo lectura

Después de la puerta 1, en el editor SQL del proyecto real, con `<RIFA>` y `<ORG>` sustituidos. Las
funciones son internas —solo las ejecuta su dueño, que es el rol del editor—:

```sql
-- La rifa, tal como se va a esperar.
select id, organization_id, name, status, start_date, end_date, prize_mode
  from raffles where id = '<RIFA>' and organization_id = '<ORG>';

-- Que no haya ni transición ni premios anteriores (0 y 0).
select (select count(*) from raffle_prize_transitions where raffle_id = '<RIFA>') as transiciones,
       (select count(*) from raffle_prizes where raffle_id = '<RIFA>') as premios;

-- Lo ÚNICO que la detendría: sorteos de una semana ya empezada sin corte conocido. CERO filas.
select reference_date, lottery_code, draw_number
  from raffle_prize_transition_window_draws((select r from raffles r where r.id = '<RIFA>'), now())
 where mode is null and week_started;

-- Los que conservarán el sistema de siempre si se aplicara ahora: cuántos, con y sin resultado, y cuáles.
select raffle_prize_transition_legacy_summary((select r from raffles r where r.id = '<RIFA>'), now());

-- Sorteos cancelados de aquí a diciembre: el script los salta, pero conviene verlos.
select reference_date, lottery_code from lottery_draw_schedules
 where schedule_status = 'cancelled' and reference_date between current_date and '2026-12-31';
```

**Antes de la puerta 1** esas funciones no existen, y crearlas «para mirar» sería escribir en el proyecto
real. La consulta de sorteos pendientes de la `0063` —la réplica que usó el preflight del 2026-09-16—
**ya no sirve** para decidir: contaba como bloqueo lo que desde la `0064` conserva el sistema de siempre.

### 8.3 Extender la fecha de fin (puerta 2)

La fecha la cambia **el Dueño, con su sesión**, por el flujo normal de la aplicación. En la misma
transacción, la base escribe **un aviso por membresía activa —el Dueño incluido—**, todos con el Dueño como
actor, y la bitácora a su nombre (BR-R12, D-206 corregida por la `0065`). **Quién hizo el cambio sale de la
sesión** (`auth.uid()`), nunca de un dato que alguien pueda escribir, así que ninguna otra vía lo conserva:

| Vía | ¿Se usa? |
|---|---|
| **El Dueño, con su sesión, desde Rifas → la rifa → Editar** | ✅ **La única.** Avisos, `raffle.update` y `raffle.dates_change` a su nombre |
| Un `UPDATE` o un bloque SQL sin sesión —editor SQL, `psql`, service role— | ❌ Avisa, pero todo queda a nombre de «Sistema»: se pierde quién cambió la configuración |
| Una RPC que reciba el identificador del actor, o la service role con los `claims` del Dueño | ❌ Atribuye el cambio a quien no lo hizo. **No se crea ni se usa** |

**Quién hace qué.** El agente **no escribe contraseñas ni entra con la cuenta del Dueño**: un agente no
inicia sesión en producción (Fase 8). Si no tiene una sesión autenticada y segura del Dueño —lo normal—,
**se detiene en esta puerta**, le da al dueño los pasos del punto 2, **espera a que confirme que guardó** y
después hace **solo** la verificación de solo lectura del punto 3. No repite el cambio ni lo completa por
otra vía.

> **Registro del 2026-09-17 (desviación aceptada).** La extensión real la guardó una sesión autorizada de
> **Administrador**, no la del Dueño. Por eso, al repetir las consultas del punto 3 sobre ese guardado, **B2**
> da `con_otro_actor` = 5 y **B3** da `es_el_dueno` = false en las dos filas, con todo lo demás correcto. El dueño
> lo aceptó así: la bitácora dice quién lo hizo de verdad y **no se corrige**.

**1. Antes de que el Dueño guarde — solo lectura.** En el proyecto real, con `<RIFA>` y `<ORG>`
sustituidos. El formulario vuelve a enviar **todos** sus campos —nombre, descripción, precio, fechas y el
permiso de crear boletas—, así que primero se comprueba que guardar solo puede cambiar la fecha:

```sql
begin transaction read only;

-- A1. La rifa y la HUELLA de todo lo que no debe cambiar: se anota. «nombre_estable» y
--     «descripcion_estable» tienen que dar true: el formulario devuelve el nombre y la descripción
--     sin espacios en los extremos, y una descripción vacía como NULL. Con un false, guardar cambiaría
--     algo más que la fecha: se para y se avisa al dueño.
with espacio as (
  select '[\s\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]' as c
)
select r.name, r.status, r.prize_mode, r.start_date, r.end_date,
       md5((to_jsonb(r) - 'end_date' - 'updated_at' - 'ticket_counter')::text) as huella,
       r.name !~ ('^' || e.c || '|' || e.c || '$') as nombre_estable,
       (r.description is null
        or (r.description <> '' and r.description !~ ('^' || e.c || '|' || e.c || '$'))) as descripcion_estable
  from raffles r, espacio e
 where r.id = '<RIFA>' and r.organization_id = '<ORG>';

-- A2. Las membresías activas, por rol: son los avisos que tienen que salir.
select m.role, count(*) as personas
  from memberships m
  join profiles p on p.id = m.profile_id
  join organizations o on o.id = m.organization_id
 where m.organization_id = '<ORG>' and m.role in ('owner', 'admin', 'seller')
   and m.is_active and p.is_active and o.is_active
 group by m.role
 order by m.role;

-- A3. Todavía ningún aviso ni bitácora de fechas de esta rifa: 0 y 0.
select (select count(*) from notifications
         where kind = 'raffle.dates_changed' and data ->> 'raffle_id' = '<RIFA>') as avisos,
       (select count(*) from audit_logs
         where entity_id = '<RIFA>' and action = 'raffle.dates_change') as bitacora;

rollback;
```

| Resultado | Tiene que decir | Si no |
|---|---|---|
| A1 | La rifa esperada, `active` y `legacy`, del **2026-07-27** al **2026-11-01**, y `true` en las dos columnas «estable». **Se anota la huella**: deja fuera la fecha de fin, `updated_at` y el contador de boletas, que se mueve si alguien crea una mientras tanto | Parar: no se le pide al Dueño que guarde |
| A2 | Las membresías activas por rol. El 2026-09-16 se esperan **5** en total | Se le dice al dueño antes de seguir: es el número de avisos que van a salir |
| A3 | `0` y `0` | Parar: alguien ya cambió las fechas |

**2. El cambio — lo hace el Dueño.** Los pasos que se le dan, tal cual:

1. Entra a Rifas **con tu cuenta de Dueño**. Nadie más escribe tu contraseña.
2. Abre **Rifas → SORTEO CAMIONETA KIA 2027 → Editar**.
3. En **«Fecha de fin»** elige o escribe **21/12/2026**. **No cambies ningún otro campo.**
4. Antes de guardar tiene que aparecer: «Al guardar, avisaremos de las fechas nuevas a todas las personas de
   tu organización, también a ti.». Si no aparece, **no guardes** y avísame.
5. Toca **«Guardar cambios» una sola vez**. Tiene que salir «Rifa actualizada.». Si sale un error, no
   insistas: copia el mensaje y avísame. **No se guardó nada.**
6. Avísame de que guardaste. En tu campana verás: «Cambiaron las fechas de SORTEO CAMIONETA KIA 2027: ahora
   termina el 21 de diciembre de 2026.».

**3. Después de que el Dueño confirme — solo lectura.** Es lo único que hace el agente en esta puerta:

```sql
begin transaction read only;

-- B1. La fecha nueva y nada más: la fecha de fin nueva, el mismo inicio, estado y sistema de premios,
--     y la MISMA huella que en A1.
select r.name, r.status, r.prize_mode, r.start_date, r.end_date,
       md5((to_jsonb(r) - 'end_date' - 'updated_at' - 'ticket_counter')::text) as huella
  from raffles r
 where r.id = '<RIFA>' and r.organization_id = '<ORG>';

-- B2. Los avisos. membresias_activas = avisos = personas, del_dueno = 1, eventos = 1, y CERO en
--     sin_aviso, de_mas, con_otro_actor y de_otra_organizacion.
with activas as (
  select m.profile_id, m.role
    from memberships m
    join profiles p on p.id = m.profile_id
    join organizations o on o.id = m.organization_id
   where m.organization_id = '<ORG>' and m.role in ('owner', 'admin', 'seller')
     and m.is_active and p.is_active and o.is_active
), avisos as (
  select recipient_profile_id, actor_profile_id, entity_id, organization_id
    from notifications
   where kind = 'raffle.dates_changed' and data ->> 'raffle_id' = '<RIFA>'
)
select (select count(*) from activas) as membresias_activas,
       (select count(*) from avisos) as avisos,
       (select count(distinct recipient_profile_id) from avisos) as personas,
       (select count(*) from avisos a join activas x on x.profile_id = a.recipient_profile_id
         where x.role = 'owner') as del_dueno,
       (select count(distinct entity_id) from avisos) as eventos,
       (select count(*) from activas x
         where not exists (select 1 from avisos a where a.recipient_profile_id = x.profile_id)) as sin_aviso,
       (select count(*) from avisos a
         where not exists (select 1 from activas x where x.profile_id = a.recipient_profile_id)) as de_mas,
       (select count(*) from avisos a
         where a.actor_profile_id is distinct from (select profile_id from activas where role = 'owner')) as con_otro_actor,
       (select count(*) from avisos a where a.organization_id <> '<ORG>') as de_otra_organizacion;

-- B3. La bitácora de ESE guardado: las filas de su transacción, las dos del Dueño. raffle.update con
--     old_values y new_values que solo traen end_date; raffle.dates_change con el evento de B2
--     (mismo_evento = true) y notified = membresías activas.
select l.action,
       l.actor_profile_id = (select m.profile_id from memberships m
                              where m.organization_id = '<ORG>' and m.role = 'owner'
                                and m.is_active) as es_el_dueno,
       l.old_values, l.new_values,
       l.new_values ->> 'change_id' = (select distinct n.entity_id::text from notifications n
                                        where n.kind = 'raffle.dates_changed'
                                          and n.data ->> 'raffle_id' = '<RIFA>') as mismo_evento
  from audit_logs l
 where l.entity_id = '<RIFA>'
   and l.created_at = (select created_at from audit_logs
                        where entity_id = '<RIFA>' and action = 'raffle.dates_change')
 order by l.action desc;

rollback;
```

| Resultado | Tiene que decir |
|---|---|
| B1 | `end_date` **2026-12-21**; `start_date` **2026-07-27**, `active` y `legacy`, como en A1; y **la misma huella** que A1: no cambió nada más |
| B2 | `membresias_activas` = `avisos` = `personas` —**5** el 2026-09-16—, `del_dueno` **1**, `eventos` **1**, y **0** en `sin_aviso`, `de_mas`, `con_otro_actor` y `de_otra_organizacion` |
| B3 | **Dos filas**, las dos con `es_el_dueno` **true**: `raffle.update` con `old_values` `{"end_date": "2026-11-01"}` y `new_values` `{"end_date": "2026-12-21"}`, sin más claves; `raffle.dates_change` con `mismo_evento` **true** y `notified` igual a las membresías activas |

**Si algo no cuadra, no se corrige**: se para y se le cuenta al dueño con estos resultados. `con_otro_actor`
distinto de 0 o `es_el_dueno` vacío quieren decir que el cambio **no** se hizo con la sesión del Dueño.
Guardar otra vez la misma fecha no escribe nada, y las consultas dan lo mismo. Las tres comprobaciones se
ensayaron en local el 2026-09-16 con la sesión del Dueño, con un segundo guardado igual y con un cambio sin
sesión, que B2 y B3 delatan (`TEST_RESULTS`).

### 8.4 La vista previa y la transición (puerta 3)

La **vista previa** ejecuta la transición entera y la deshace:

```bash
npx tsx scripts/raffle-prize-transition.ts --production --organization <ORG> --raffle <RIFA> --name "<NOMBRE EXACTO>" --status active --start <AAAA-MM-DD> --end <AAAA-MM-DD>
```

Termina con **«Huella de la configuración: …»**, 64 caracteres. Si entre la vista previa y la aplicación
cambia algo —se juega un sorteo, cambia la programación—, la huella es otra y **no se aplica nada**.
Contra la base local, `--local` en lugar de `--production`.

| Línea | Tiene que decir |
|---|---|
| «Primer sorteo pendiente» | El primer lunes a viernes y el primer sábado que **todavía no se jugaron** hoy |
| Estado y fechas | La rifa **activa**, «(no cambia)», **hasta el 21/12/2026** |
| Premios | **Seis**, con los importes, números, cifras, calendarios y loterías de `MASTER_SPEC` §9.7. Ninguno semanal un lunes con Cundinamarca |
| Premio diario y de fin de semana | Terminan el **27** y el **28 de noviembre** |
| «Sorteos que ya se jugaron: N, con el sistema de premios de siempre» | Todos los de la ventana hasta hoy. **«Sin resultado confirmado»** tiene que incluir los 25 del 27/07 al 24/08, más los recientes que falten |
| Aviso | Tantas personas como membresías activas tenga la organización |

**Aplicar**, con la misma orden y lo que exige la puerta (D-205):

```bash
npx tsx scripts/raffle-prize-transition.ts --production --organization <ORG> --raffle <RIFA> --name "<NOMBRE EXACTO>" --status active --start <AAAA-MM-DD> --end <AAAA-MM-DD> --apply --preview-hash <HUELLA> --confirm-raffle <RIFA>
```

> **Ejecutada el 2026-09-17** (puerta 3). Vista previa **una sola vez** a las 17:39:28 UTC, idéntica línea por
> línea al ensayo local, con huella `43880580a6419fa4a97fa8808f13978d72653f7b17bab760d268307a8d683557`.
> Aplicada de 17:40:09 a 17:40:13 UTC: transición `af9cdbe2-0d50-43db-b12a-42ded57b1cae`, instante efectivo
> **17:40:12.566 UTC**, 6 premios, 6 versiones, 7 períodos, 9 alternativas, 5 avisos y 2 filas de bitácora de
> «Sistema» (5943 y 5944) — **37** filas propias, y ninguna boleta, pago, cliente, comisión ni coincidencia
> tocada. La vista previa y la que repite el aplicar consumieron los identificadores **5939–5942** de la
> secuencia de `audit_logs`: quedan sin fila, y **no se rellenan ni se reutilizan**.

El script repite la vista previa, compara la huella y solo entonces aplica. Se ejecuta **una vez**. Debe
decir «La rifa pasó a premios configurables.», el identificador de la transición y «Premios configurables
desde: …», el **instante efectivo**. Comprobación inmediata:

```sql
select prize_mode, status, start_date, end_date from raffles where id = '<RIFA>';           -- configurable, sin otro cambio
select count(*) from raffle_prizes where raffle_id = '<RIFA>' and status = 'active';       -- 6
select effective_at, transitioned_at from raffle_prize_transitions where raffle_id = '<RIFA>'; -- 1 fila
select effective_at = (select max(published_at) from raffle_prize_versions where raffle_id = '<RIFA>')
  from raffle_prize_transitions where raffle_id = '<RIFA>';                                -- true
select new_values -> 'legacy_draws' from audit_logs
 where entity_id = '<RIFA>' and action = 'raffle.prize_mode_transition';                   -- lo de la vista previa
```

Y en la aplicación, con la cuenta del dueño: `/owner/raffles/<RIFA>/prizes` enseña los seis premios, y
la campana de un vendedor dice «Cambiaron los premios de … para los próximos sorteos: ahora tiene 6
premios.».

### 8.5 Si se niega

**Nunca queda nada a medias**: cualquier rechazo deshace todo.

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| «Todavía no conocemos la hora oficial del sorteo de …» o «… de N sorteos de la rifa» | Un sorteo de una semana ya empezada no tiene corte conocido: no se sabe de qué lado cae (D-206) | Esperar a que el sincronizador publique la programación y repetir. **No** se inventa una hora |
| «La hora del sorteo de … ya pasó, así que el premio … no puede incluirlo» | Entre la vista previa y la aplicación se jugó un sorteo | Repetir el script: recalcula el primer sorteo pendiente |
| «Las fechas del premio … tienen que quedar dentro de las fechas de la rifa» | La rifa termina antes de algún premio | Falta la puerta 2 |
| «El sorteo del … está cancelado en la programación oficial…» o el script dice que un premio «ya no tiene ningún sorteo» | Un sorteo del calendario no se va a jugar, o la transición llegó tarde | Decisión del dueño |
| «La rifa con ese identificador se llama…», «La rifa está … y se esperaba…», «Las fechas de la rifa son…» | Los datos esperados no son los de la rifa | Revisar §8.1. **No** ajustar a ciegas hasta que coincida |
| «Esta rifa ya pasó a premios configurables con otra configuración» | Alguien ya la convirtió | Parar. Esta vía no cambia premios: eso es del panel |
| «Esta rifa tiene una transición registrada, pero sigue con el sistema de premios de siempre» o «… ya tiene premios guardados» | Un estado parcial escrito a mano | Parar e investigar. **No** se completa a ciegas |
| «La configuración cambió desde la vista previa que revisaste…» | Entre la vista previa y la aplicación cambió el primer sorteo pendiente o la programación. **No se aplicó nada** | Ejecutar otra vez la vista previa, **revisarla** y aplicar con la huella nueva |
| «Indica el destino…», «No reconozco…», «… está repetido», «--confirm-raffle no coincide…», «Para aplicar en producción hace falta una vista previa anterior…» o «Se pidió --production, pero…» | La puerta del script rechazó la orden **antes de tocar la base** | Corregir la orden (D-205) |
| **«No sabemos si la transición se aplicó…»** | Al aplicar, la respuesta no llegó completa. **Pudo aplicarse** | **No repetir la orden.** Consultar `select prize_mode from raffles where id = '<RIFA>'` y `select id, configuration_hash, effective_at from raffle_prize_transitions where raffle_id = '<RIFA>'`. Transición con la huella de la vista previa: **está aplicada**, seguir con §8.4. Sin transición y en `legacy`: no se aplicó, investigar antes de reintentar. Cualquier otra combinación: parar |

### 8.6 Después: los sorteos que conservan el sistema de siempre

> **Al 2026-09-17, tras la transición.** El primer sorteo posterior al instante efectivo es **Bogotá 2864 del
> 17/09**, con corte a las **04:15 UTC del 18/09**, y su **único premio aplicable es el Premio diario de
> $500.000** (número diario, cuatro cifras). Su observación **está pendiente**: el vigilante de solo lectura se
> detuvo a las 20:20 UTC por orden del dueño y se reiniciará antes del corte. **El motor todavía no se ha
> ejercitado con un resultado confirmado en producción**, y que Bogotá no se confirme sola —I-087, mitigada por
> consenso desde D-162— **no es, por sí solo, un fallo del motor**. Si no se confirma, el siguiente sorteo que
> puede confirmarse solo es **Medellín del 18/09** (corte 04:00 UTC del 19/09).

| Situación | Qué pasa | Qué hacer |
|---|---|---|
| Se confirma **con evidencia oficial** uno de los sorteos jugados antes del instante efectivo —por ejemplo, uno de los 25 de I-127— | Lo resuelve el **sistema de siempre**: número entero, diario o semanal según la lotería, **sin enlaces**, y avisa como cualquier resultado | Nada. Es lo que decidió el dueño (D-206). **Nunca** se carga un resultado sin evidencia |
| Se confirma un sorteo posterior al instante | Solo los **premios configurables**, con sus enlaces | Nada |
| «Este resultado ya tiene coincidencias de una rifa guardadas con el otro sistema de premios…» al confirmar | Alguien cambió **a mano** la programación de un sorteo ya resuelto y su corte cruzó el instante efectivo. **No se guardó nada nuevo** | Devolver la programación a la de la fuente oficial. **No** se borran fotografías ni enlaces (I-131) |
| «No se conoce la hora original anunciada de este sorteo…» | Un sorteo del lado de la rifa transformada, o de una configurable, sin hora original | Esperar la programación oficial; lo mismo que con una rifa configurable nueva |

Para saber de qué lado cae un sorteo concreto:

```sql
select raffle_prize_draw_mode('<RIFA>', s), raffle_prize_draw_cutoff(s)
  from lottery_draw_schedules s
 where s.lottery_code = '<LOTERÍA>' and s.reference_date = '<AAAA-MM-DD>';
```

### 8.7 Lo que NO se hace nunca

* **No** se desactiva `raffles_guard_prize_config`, `raffles_notify_dates_changed` ni ningún disparador.
* **No** se cambian las fechas de la rifa real con SQL sin sesión, con la service role ni con una RPC que
  reciba el actor, y **no** se suplanta al Dueño: ni con sus `claims`, ni escribiendo su contraseña. Lo hace
  el Dueño, con su sesión (§8.3).
* **No** se escribe a mano en `raffle_prize_transitions` —tampoco `effective_at`—, ni se cambia
  `raffles.prize_mode` con un `UPDATE`.
* **No** se crean los premios con las RPC de la aplicación antes de la transición.
* **No** se ejecuta la transición dentro de un despliegue ni de una migración.
* **No** se reprocesan resultados anteriores, **no** se cargan resultados sin evidencia oficial y **no** se
  corrige a mano la hora de un sorteo ya resuelto.

## 9. Promoción del historial de premios ganados (Etapa 4 de D-208)

> ⚠️ **EJECUTADO EL 2026-09-18/19, CON LA PUERTA 3 DETENIDA POR EL CI (I-140)** —ver la última nota de este aviso—.
> Se preparó y comprobó en solo lectura en la Etapa 4. Nada de esta sección que
> escriba se ejecuta sin autorización expresa, y **cada puerta se autoriza por separado**. El estado real de
> producción se leyó el 2026-09-18 entre las 19:14 y las 19:31 UTC (§9.1): **no** es el que decía el relevo en
> un punto —el despliegue servido es `6da9bcb`, no `da81663`— y la diferencia está explicada. La primera versión
> de esta sección (Etapa 3) exigía que todo el historial tuviera dos premios, comparaba recuentos y no tenía el
> cargador de producción: esta la sustituye entera.
>
> **Corregido el 2026-09-18, antes de la puerta 1 (I-145).** El comparador daba **CONTINUAR** con dos fotos
> locales presentadas como de producción y con la misma foto en los dos extremos. Las fotos son ahora
> `gate-snapshot/v2` y ningún veredicto sale sin comprobar su **procedencia** (§9.0). **Las fotos de la Etapa 4 no
> sirven para un veredicto:** son evidencia histórica, y en cada puerta se toman de nuevo.
>
> **Ejecutado el 2026-09-18/19**, con autorización expresa del dueño —adelantada por él de la franja de madrugada a
> ejecución inmediata, con todas las demás condiciones—: **puerta 1** ✅ (`0067`–`0072`, 23:57:52–23:58:31 UTC, respaldo
> validado, 44/44, CONTINUAR); **puerta 2** ✅ (los dos premios, 00:01:02–00:01:05 UTC, $1.000.000, conciliado); **puerta
> 3** ⚠️ **desplegada** (`318357c`, `dpl_Fn6UBZjA6vTPbjViHDaV6GGWuemE`) y en verde en vivo, en `verify:remote` y en la
> comparación, pero con el **CI en rojo por I-140**: no se dio por cerrada y **no se revirtió** (§9.8). Evidencia en
> `TEST_RESULTS` y `DEPLOYMENT` §2.2 y §3.2.l. Queda: la decisión del dueño sobre I-140 y los recorridos de §9.9.

Lo que se promueve: las migraciones **`0067`–`0072`** —el historial, sus correcciones, la cobertura, quién aparece
como vendedor para el personal, el inicio operativo que no se pliega y el permiso de `current_seller_org_ids()`
que no depende del privilegio por defecto (I-143)—; con su propia puerta, **los dos premios reconocidos por el
dueño** (H1), y con la suya, el código de las pantallas.

| Premio autorizado | Sorteo | Referencia | Boleta | Premio | Importe |
|---|---|---|---|---|---|
| 1 | Bogotá **2862** | 03/09/2026 | `3427 / 7702` | Premio diario | $500.000 |
| 2 | Cundinamarca **4820** | 14/09/2026 | `9019 / 3294` | Premio diario | $500.000 |

**$1.000.000 entre los dos.** Es la comprobación **del conjunto que se carga**, no del historial entero: el
historial puede tener otros premios legítimos —del motor configurable, o reconocidos en el futuro—, y otro
vendedor puede tenerlos. Los totales se **concilian**: los de antes, más el cambio esperado (§9.6).

### 9.0 El orden, las puertas y cómo se compara

| # | Puerta —se pregunta tal cual y se espera un «sí»— | Qué escribe | Estado |
|---|---|---|---|
| 0 | Comprobaciones de solo lectura del proyecto real | Nada | ✅ **Hecha el 2026-09-18** (§9.1). Se repite, como línea base, justo antes de cada puerta que escribe |
| 1 | «¿Autorizas aplicar en producción las migraciones `0067`–`0072`, con respaldo nuevo inmediatamente antes?» | Respaldo (§5.1), `db push` | ✅ **Hecha el 2026-09-18**, 23:57:52–23:58:31 UTC: respaldo validado en local, `verify:remote` 44/44, comparación CONTINUAR |
| 2 | «¿Autorizas reconocer en producción los dos premios confirmados, $1.000.000, con el cargador: vista previa y, si coincide, aplicar con su huella?» | 2 filas en `declared_prize_awards` y 1 en `audit_logs` | ✅ **Hecha el 2026-09-19**, 00:01:02–00:01:05 UTC: 2 reconocidos, $1.000.000, T1 conciliado |
| 3 | «¿Autorizas desplegar en producción el commit <SHA>?» | El despliegue | ⚠️ **Desplegada el 2026-09-19** (`318357ce…`, READY 00:04:55 UTC): en verde en vivo, 44/44 y CONTINUAR; **CI en rojo por I-140** → no cerrada, sin revertir |

**Por qué en este orden.** Las migraciones **antes que el código**: las pantallas llaman a funciones que solo
existen desde `0067`–`0072`, y con el código primero las cuatro superficies dirían «No pudimos cargar los premios
ganados». Al revés no hay riesgo: el código servido hoy no usa nada de lo nuevo (§9.3). La **carga antes que el
código**, para que la pantalla nazca con los dos premios; si el dueño prefiere verlos aparecer, las puertas 2 y 3
se pueden invertir sin más cambios.

**Las herramientas de la puerta, versionadas** (Etapa 4; antes vivían sin versionar en `build/e5/`). Todas leen en
**una transacción `repeatable read read only`** y guardan en `build/gate/`, que no se versiona:

| Herramienta | Para qué |
|---|---|
| `scripts/gate-snapshot.ts <etiqueta> --production --project-ref <REF>` | La **foto** (`gate-snapshot/v2`): su **procedencia** —una captura única, el proyecto con el que se conectó y, con `--base`, la captura y la huella de su base—, la estructura completa y una **huella por fila** de cada tabla de `public` —nunca su contenido; la clave de un cliente, en md5—, más los hechos: rifas, avisos por tipo, cifras de control, sincronizador, cron y recordatorios; y la **huella de la foto entera**. Ninguna credencial |
| `scripts/gate-compare.ts <antes> <después> --production --project-ref <REF> --operation none\|migrations\|awards` | La **comparación fila por fila** con la «Opción A» (abajo), **después** de comprobar la procedencia de las dos fotos (abajo). Termina en **0** con CONTINUAR, en **2** con DETENER y en **1** sin veredicto —una orden mal formada, fotos que no sirven o la conexión sin comprobar—. **Solo el 0 deja seguir** |
| `scripts/gate-compare.ts <a> <b> --structure-only [--save-delta <delta.json>]` | Solo la **estructura**, también entre producción y local y con fotos anteriores, para los **ensayos**. Dice **SIN VEREDICTO**, no se conecta y no admite destino, operación ni informe: **no autoriza continuar ninguna puerta** |
| `scripts/prize-awards-probe.ts <etiqueta> --production --project-ref <REF> --organization <ORG>` | La **sonda del historial**: las dos coincidencias campo por campo, el premio que resuelve el título, los premios que ya hay, las otras coincidencias vendidas del sistema de siempre, los totales esperados, la cobertura, la actividad y el sincronizador. Sin un dato de cliente |
| `scripts/gate-mirror-privileges.ts <foto de producción>` | **Solo local**: deja en la base local los privilegios de producción, para ensayar el delta de una migración (I-132, I-143). Es un insumo del ensayo y no da veredicto; en la puerta 1 se le pasa `p1-base`, recién tomada (§9.3) |

`<REF>` es la referencia de 20 letras del proyecto real (empieza por `zqwu`); `<ORG>` es
`ec88961d-7c81-4b27-ae03-d9bccc73eda6`. Las herramientas se niegan si `SUPABASE_DB_URL` no nombra ese proyecto, y el
cargador, si la URL de la API no es la suya. Antes de usar `<REF>` se confirma contra lo que sirve el dominio: la
cabecera `Content-Security-Policy` de `https://gestion-rifas.vercel.app/login` nombra un único proyecto, y tiene que
ser ese (§9.1).

**La procedencia de las fotos (I-145).** Una comparación que da veredicto comprueba esto **antes de mirar ninguna
diferencia, y aunque no haya ninguna**. Si algo falla, termina en **1**, sin veredicto, y **tampoco se sigue**:

| Comprobación | Por qué |
|---|---|
| Las dos fotos son `gate-snapshot/v2`, completas y con su huella intacta | Una foto anterior no dice de qué proyecto es. **No se reetiqueta**: es evidencia histórica, su estructura se puede comparar con `--structure-only`, y para una puerta se vuelve a tomar |
| Las dos son del **mismo destino** y del que se pidió: el mismo proyecto que `--project-ref` | Dos fotos locales no dicen nada de producción, ni dos de otro proyecto de este |
| Son **dos capturas distintas** y la de después es **posterior** | La misma foto dos veces, o al revés, no demuestra nada |
| Si la de después se tomó con `--base`, su base es **esa misma** foto de antes | Las huellas de las columnas nuevas se calcularon contra ella |
| La **conexión** con el proyecto pedido se comprueba, también sin filas que explicar | Una foto sola no basta para decir CONTINUAR de un proyecto al que la orden no puede conectarse |

**La «Opción A»: qué explica una fila distinta, y qué detiene.** Es la práctica que el dueño fijó en la Puerta 1 de
la Entrega 5, y **no se sustituye por recuentos**. El comparador la aplica fila por fila, con evidencia leída de la
base (identificadores, horas, relaciones y bitácora):

| La explica | Cómo la demuestra |
|---|---|
| **La operación autorizada** | `migrations`: las migraciones nuevas son exactamente las nombradas, el delta de estructura es exactamente el ensayado (§9.3) y las tablas nuevas nacen vacías. `awards`: cada fila nueva de `declared_prize_awards` es una de las entradas confirmadas, con su importe, su respaldo, sin actor y vigente, y hay **una** fila `prize_award.record` de esa carga. `none`: ninguna |
| **Una venta o una asignación de boleta** | Su bitácora `ticket.update` reconstruye la huella de la línea base y solo toca columnas de venta; con su cliente nuevo (`client.create`), su bitácora semántica y su aviso `team.sale` |
| **Un pago o su corrección** | Con su bitácora `payment.*`, asignaciones que suman el pago, saldo y estado derivados de sus boletas, movimientos de comisión de la misma transacción y su acumulado |
| **Un turno programado del sincronizador** | Una corrida que empieza en una hora de `vercel.json` —Hobby dispara en cualquier minuto de la hora—, con programaciones, observaciones, resultados, fotografías, enlaces del motor y avisos dentro de su ventana; o el candado tocado y libre en una de esas horas (un turno sin trabajo) |

**Todo lo demás DETIENE, y se reporta antes de seguir**: rifas, organizaciones, membresías, perfiles, configuración
de premios, transiciones, recordatorios y avisos al teléfono, cuentas de cobro, **crear o aprobar boletas**,
**editar clientes**, **marcar avisos como leídos**, filas borradas, estructura o migraciones distintas de las
autorizadas, relaciones que no cuadran o cualquier fila sin causa demostrable. **Nada se corrige en producción.**

> **Medido sobre producción, el 2026-09-18** (§9.1): en las 26 horas desde el cierre de la Entrega 5 el comparador
> explicó **534 filas** —19 ventas, 19 abonos, 3 turnos y uno sin trabajo— y habría detenido una puerta por **46
> boletas creadas por vendedores y aprobadas por el personal**, por la ampliación de los períodos de dos premios
> que hizo el Dueño y por dos ediciones de clientes. Esas actividades son **frecuentes** y no están en la lista:
> si ocurren durante una puerta, la detienen. **El dueño lo decidió el 2026-09-18: acepta que una puerta se detenga
> si ocurre actividad fuera de lo permitido.** Esa preferencia **no** autoriza a suspender cuentas, bloquear
> ventas, desactivar recordatorios ni modificar tareas programadas para evitarlo, y **no** se amplía la lista por
> analogía.

**Cuándo no.** Ni migraciones ni carga ni despliegue durante un turno del sincronizador (horas UTC **3, 4, 5, 6,
12, 13, 15 y 16**, en cualquier minuto), con un recordatorio activo que venza en la media hora siguiente, con
`lottery_sync_lock` tomado o con una corrida sin terminar. La franja más tranquila medida es **07:00–10:59 UTC
(02:00–05:59 en Bogotá)**: 0 a 4 filas de bitácora con actor en 14 días y ningún turno. Cada puerta vuelve a
mirarlo en su foto «antes».

#### 9.0.b Las pruebas que respaldan la promoción

Se conservan **tal como salieron**; ningún fallo conocido se presenta como aprobado:

| Etapa | Resultado |
|---|---|
| Etapa 3 (2026-09-18, `b96237e`) | `verify` exit 0 con **1.422/1.422** unitarias; `test:db` **1.347 aprobadas y 1 omitida** (la medición V5-01, que solo corre con `PREMIOS_EXPLAIN`); E2E completa **768/771**, con las **23** del historial aprobadas. Los 3 fallos son **I-075** (`back-navigation` `:25` y `:127`) e **I-090** (`ventas-por-fecha:163`, «recibido 54»), ajenos al historial; sus dos archivos solos, **27/27** (`TEST_RESULTS`, Etapa 3) |
| Etapa 4 (2026-09-18, preparación) | Línea base idéntica a la de la Etapa 3. Nuevas: la puerta del cargador y el resolvedor, **52** unitarias; las herramientas de puerta, **14**; el ensayo del cargador con el script de verdad, la sonda y el comparador, **11** de base. La E2E **no se repitió**: esta etapa no cambia ninguna pantalla, y su referencia sigue siendo la de la Etapa 3 con sus 3 fallos (`TEST_RESULTS`, Etapa 4) |
| Corrección I-145 (2026-09-18, antes de la puerta 1) | La procedencia de las fotos: **15** de base con las herramientas de verdad —**las 15 fallaban antes**— y **9** unitarias; `verify` **1.497/1.497** y `test:db` **1.373 y 1 omitida**. El ensayo de las seis migraciones, repetido con fotos nuevas: **el mismo delta, byte a byte**, y CONTINUAR. La E2E no se repitió (`TEST_RESULTS`, I-145) |

### 9.1 Estado real, comprobado en solo lectura (puerta 0, 2026-09-18, 19:14–19:31 UTC)

Evidencia completa en `TEST_RESULTS` (Etapa 4). Ningún dato de cliente salió de estas lecturas.

| Qué | Comprobado | Frente al relevo |
|---|---|---|
| **Proyecto** | La CSP que sirve el dominio nombra **un** proyecto, el de `.env.local` (`zqwu…`), y `SUPABASE_DB_URL` es de ese mismo proyecto | Igual |
| **Migraciones** | **`0001`–`0066`**, con los mismos nombres que el repositorio. Pendientes, por diferencia exacta: **`0067`, `0068`, `0069`, `0070`, `0071` y `0072`** | Igual |
| **Despliegue** | `dpl_CE4VvypDjs3nueph1g39Je9Lsya1`, **`6da9bcb`**, READY desde el 2026-09-17 20:33 UTC; el dominio sirve su identificador, **`c3d720898c56`** | ⚠️ **Distinto**: el relevo decía `da81663`. `6da9bcb` son dos commits **solo de documentación** encima (`git diff da81663 6da9bcb` fuera de `docs/`: vacío), así que el código servido es el mismo. Cambia el **punto de reversión** de la puerta 3 (§9.8) |
| **`verify:remote`** | **41 en verde y 3 en rojo, las esperadas**: la matriz de las 15 funciones del historial (todas «no existe»), el cuerpo de la cobertura (`0069`) y el inicio operativo (`0071`) | Igual |
| **Estructura en `0066`** | Idéntica a la de una base local en `0066` con los privilegios de producción: tablas, columnas, restricciones, índices, disparadores, políticas, las 225 funciones —cuerpo y ACL—, tipos, vistas, extensiones, cron y publicaciones. Solo difieren los 2 secretos del Vault (existen solo allí, D-193) y un esquema de la pila local | — |
| **Privilegios por defecto** (`postgres` en `public`) | Funciones: `service_role` con `EXECUTE` (I-132). Tablas: iguales que en local. Secuencias: `anon` y `authenticated` con `rwU` (en local, `w`). `0067`–`0072` no crean secuencias ni añaden columnas | — |
| **Fuera del historial** | **50 funciones** anteriores a los premios y `audit_logs_id_seq` tienen en producción privilegios que no tienen en local —la parte abierta de **I-132**, auditoría aparte—. No las toca esta promoción | — |
| **Las dos coincidencias** | Las dos existen, **una por entrada**: resultado `confirmed` sin número en conflicto (mayores `3427` y `9019`), programación `completed`, fotografía `sold` del **número diario** —el fotografiado es el de la boleta—, asignada antes del sorteo, **modo `legacy`**, **0 enlaces del motor**, la boleta sigue vendida al mismo cliente de la fotografía, y el mismo vendedor para las dos | Igual |
| **El premio que resuelve el título** | En la rifa `d64af684…` hay **un** «Premio diario» vigente —`9468104e-7548-4e43-8f1e-4a08f4563905`, versión 2 del 17/09 22:37 UTC, `fixed`, **$500.000**, diario, cuatro cifras— y ninguno archivado con ese nombre: la resolución es inequívoca | Igual |
| **El historial hoy** | **0** premios: `lottery_ticket_match_prizes` vacía y `declared_prize_awards` sin crear | Igual |
| **Otras coincidencias vendidas del sistema de siempre** | **Ninguna**: las dos del sistema de siempre son las de la tabla de arriba. Ninguna coincidencia no vendida | — |
| **Totales esperados tras la carga** | **2** premios, **2** clientes distintos, **$1.000.000**, **0** con valor pendiente (con los datos de hoy; se recalculan en la puerta 2) | — |
| **Cobertura** (definición de la `0069`) | **13** sorteos sin resultado confirmado, del **10/08** al **24/08** (I-133), y **21** confirmados del 25/08 al 17/09 | Igual (el 09/08 era domingo) |
| **Actividad desde el 17/09 22:00 UTC** | 10 ventas, 6 abonos, 5 clientes nuevos, 42 boletas creadas y aprobadas, y **un resultado**: Bogotá **2864** (17/09) = `0181`, por consenso de dos fuentes el 18/09 a las 05:02 UTC, **sin coincidencias** —el primer sorteo del lado configurable no produjo ningún premio (I-087)— | Actividad normal |
| **Sincronizador** | Últimos turnos: 04:00–06:00 UTC; el candado, libre desde las 16:57 UTC; ninguna corrida sin terminar | — |
| **Recordatorios** | 2 activos; vencen el 18/09 a las **21:15 UTC** y el 19/09 hacia las **23:00 UTC** (semanales) | — |

**Lo que solo se podrá comprobar después de la puerta 1:** la matriz de las 15 funciones en el proyecto real
(`verify:remote` **44/44**), los totales del historial con `prize_award_rows` —la definición única—, la cobertura con
esas mismas funciones y la **forma de la respuesta** de `record_declared_prize_awards` por la API del proyecto real
(la vista previa de la puerta 2 lo dice antes de escribir).

### 9.2 Respaldo

Respaldo lógico **nuevo, justo antes** de la puerta 1, por §5.1, en `Rifas-backups/<fecha>-antes-0067-0072/`:
`roles.sql`, `schema.sql` y `data.sql`, comprobando que **no** guarda identidades de Auth (0 nombres `"auth".`
cualificados, 0 `INSERT INTO "auth"`, 0 líneas con credenciales). Como en la Entrega 5, se **valida
restaurándolo en la base local** (§5.2) y comparando sus cifras con la foto «antes»; después, `db reset` y seed.
Un respaldo viejo no sirve.

### 9.3 Puerta 1 — las migraciones

**Antes, inmediatamente:**

1. **El delta esperado, regenerado** —el ensayo del «escenario B» con los privilegios de producción—:

   ```bash
   npx tsx scripts/gate-snapshot.ts p1-base --production --project-ref <REF>
   npx supabase db reset --local --version 0066
   npx tsx scripts/gate-mirror-privileges.ts build/gate/foto-p1-base-produccion-<instante>.json
   npx tsx scripts/gate-snapshot.ts p1-l0 --local
   npx tsx scripts/gate-compare.ts build/gate/foto-p1-base-produccion-<instante>.json build/gate/foto-p1-l0-local-<instante>.json --structure-only
   npx supabase migration up --local
   npx tsx scripts/gate-snapshot.ts p1-l1 --local --base build/gate/foto-p1-l0-local-<instante>.json
   npx tsx scripts/gate-compare.ts build/gate/foto-p1-l0-local-<instante>.json build/gate/foto-p1-l1-local-<instante>.json --structure-only --save-delta delta-esperado-0067-0072.json
   ```

   La comparación de producción con la base local en `0066` tiene que dar **solo** los 2 secretos del Vault y el
   esquema `supabase_functions` de la pila local. El delta tiene que ser el del 2026-09-18: **+1 tabla, +16
   columnas, +15 restricciones, +4 índices, +5 disparadores, +1 política y 1 modificada**
   (`lottery_ticket_matches.lottery_ticket_matches_select`, la corrección de I-137), **+15 funciones** y **+6
   migraciones**; nada quitado. Con los privilegios locales sale **idéntico**. Después, la base local vuelve a la
   normalidad: `npx supabase db reset`, reiniciar Kong, esperar a Auth y `npm run seed:local` (I-028).
2. **La ventana** (§9.0) y la **línea base**: `gate-snapshot.ts p1-antes`, `prize-awards-probe.ts p1-antes` y la
   comparación de `p1-base` → `p1-antes`, `--production --project-ref <REF> --operation none`: las dos son de hoy y
   `gate-snapshot/v2`; **las de la Etapa 4 no sirven para un veredicto** (I-145). Si dice DETENER, se reporta
   antes de seguir; si termina en 1, no hay veredicto y tampoco se sigue.
3. **El respaldo** (§9.2).

**La operación:**

```bash
npx supabase db push --dry-run --db-url "$SUPABASE_DB_URL"   # tiene que listar EXACTAMENTE 0067..0072, en orden
npx supabase db push --yes --db-url "$SUPABASE_DB_URL"
npx supabase migration list --db-url "$SUPABASE_DB_URL"        # 0001..0072 iguales en los dos entornos
```

**Después, inmediatamente:**

```bash
npm run verify:remote                                          # 44/44, las tres del historial incluidas
npx tsx scripts/gate-snapshot.ts p1-despues --production --project-ref <REF> --base build/gate/foto-p1-antes-produccion-<instante>.json
npx tsx scripts/gate-compare.ts build/gate/foto-p1-antes-produccion-<instante>.json build/gate/foto-p1-despues-produccion-<instante>.json \
  --production --project-ref <REF> --operation migrations --migrations 0067,0068,0069,0070,0071,0072 \
  --expected-delta build/gate/delta-esperado-0067-0072.json --report informe-p1.json
npx tsx scripts/prize-awards-probe.ts p1-despues --production --project-ref <REF> --organization <ORG>
```

Esperado: CONTINUAR; `declared_prize_awards` **vacía**; ninguna fila de negocio tocada por las migraciones —ensayado:
en local **no tocan ni una fila**—; y en la sonda, los objetos del historial presentes y los **totales de hoy (T0)**
leídos ya con `prize_award_rows`.

**Qué cambian para lo que YA está en producción**, y por qué es seguro con el código servido hoy. No es el caso de la
`0057` (`DEPLOYMENT` §3.3): la `0068` **estrecha** una política, pero el código servido solo la usa desde el portal
del vendedor, con un vendedor activo, que no pierde nada.

| Migración | Efecto sobre lo desplegado |
|---|---|
| `0067` | Tabla nueva y funciones nuevas: nadie las usa todavía. **Y el cerrojo de BR-I16**: los números de una boleta con coincidencias ya no se pueden cambiar; hoy son **dos** boletas, y el personal recibe el mensaje de la base si lo intenta |
| `0068` | Las políticas de `lottery_ticket_matches` y `declared_prize_awards` exigen **rol de vendedor activo** (I-137). Un vendedor activo no pierde nada; quien fue vendedor y hoy es del personal deja de leer esas fotografías, que es la corrección |
| `0069`, `0071` | Cuerpos de dos funciones nuevas. Nada más |
| `0070` | Una función nueva de lectura para el personal |
| `0072` | Repite el permiso de `current_seller_org_ids()` nombrando a `service_role` y **comprueba la matriz exacta de las 15 funciones del historial**: si en el proyecto real algo no cuadra, **falla y no deja nada**. Ese fallo no se arregla relajando la comprobación (I-143) |

**Si una falla**, `db push` se detiene en esa: las anteriores quedan aplicadas y cada una tiene su nota de reversión
al final. **No se improvisa ni se reintenta a ciegas**: `migration list` y una foto dicen qué quedó; se compara con
el delta esperado de las que sí entraron y se decide con el dueño. Revertir la `0068` **amplía** el acceso (vuelve
I-137) y no se hace sin decidirlo. Ninguna de las seis escribe datos de negocio: el respaldo es para una
recuperación que no debería hacer falta.

### 9.4 El cargador en modo de producción (hecho y probado en la Etapa 4)

`scripts/record-prize-awards.ts` y su puerta, `scripts/record-prize-awards-guard.ts`, que **reutiliza** las
comprobaciones de destino de la transición (`raffle-prize-transition-guard.ts`) y el resolvedor
(`supabase-target.ts`) en vez de copiarlos. **Un solo flujo para local y producción**; solo cambia el destino.

| Condición | Cómo |
|---|---|
| Destino explícito, uno solo | `--local` o `--production`, nunca los dos; con `--production`, el destino resuelto tiene que ser `https://….supabase.co` y **nunca** local —ni por la URL, ni por `SUPABASE_TARGET=local`— |
| El proyecto esperado | `--project-ref <REF>` obligatorio con `--production` —prohibido con `--local`— y el host resuelto tiene que ser **exactamente** `<REF>.supabase.co` |
| Organización escrita dos veces | `--organization` y `--confirm-organization`, **idénticas** carácter por carácter, también en la vista previa; y la organización tiene que existir en el destino |
| Vista previa por omisión | Sin `--apply` no escribe nada, contra cualquier destino |
| Aplicar exige una vista previa anterior | `--apply` solo con `--preview-hash`, **en los dos destinos**; el script repite la vista previa y exige la misma huella. La huella es SHA-256 de una representación estable —claves ordenadas, nulos explícitos— del destino y su proyecto, la organización, el respaldo, las entradas y **todo** lo que respondió la vista previa |
| Entradas y respuestas contrastadas | Las entradas se validan antes de tocar la red; cada informe de la base se contrasta con ellas fila por fila —números, lotería, fecha, premio, importe y número fotografiado—, y cualquier fila rechazada o discrepante impide aplicar |
| Una errata no es otra orden | Opciones desconocidas, repetidas, sin valor o contradictorias —`--preview-hash` sin `--apply`, `--project-ref` con `--local`— se rechazan |
| Lo que imprime | El destino por su etiqueta (`PRODUCCIÓN (proyecto zqwu…)`), la organización, las entradas y el informe de la base: números de boleta, sorteo, premio e importe. **Ni claves, ni la dirección del proyecto, ni un dato de cliente** |
| Nada que escribir | Si todas las entradas **ya estaban**, lo dice y termina en 0 **sin llamar a aplicar**: repetir no duplica ni añade bitácora |
| Cómo termina | **0** bien o nada que hacer · **1** no se escribió nada · **2** se escribió y lo almacenado no cuadra: se detiene · **3** respuesta incierta: no se repite a ciegas (§9.7) |

La autoridad sigue siendo `record_declared_prize_awards` (`0068`): entera o nada, idempotente, serializada por
organización y con el informe de **lo almacenado**. Probado así (`TESTING` §4.12):

| Prueba | Qué demuestra |
|---|---|
| `tests/unit/record-prize-awards-guard.test.ts` (52) | Todas las negativas de la puerta y del **resolvedor aislado** —`dotenv` simulado, sin red—, la huella estable y lo que la cambia, la lectura del informe y su contraste |
| `tests/db/record-prize-awards-script.test.ts` (11) | El **script de verdad** con `--local` contra la situación de producción reproducida: negativas desde fuera sin escribir (también `--production` contra una base local), vista previa sin escrituras, huella ajena, aplicación completa con $1.000.000, repetición sin duplicados ni bitácora, importe discrepante sin cambios, otra ejecución adelantándose entre dos vistas previas; la **sonda** validada antes y después, y el **comparador** con una carga autorizada, una venta y un abono reales (CONTINUAR) y con cambios prohibidos (DETENER) |

### 9.5 Puerta 2 — reconocer los dos premios

**Antes, inmediatamente:** la ventana, `gate-snapshot.ts p2-antes`, `prize-awards-probe.ts p2-antes` —que ya lee con
`prize_award_rows`: son los **totales T0** y los **esperados** de la carga— y la comparación de `p1-despues` →
`p2-antes`, `--operation none`. La sonda tiene que repetir §9.1: las dos coincidencias con los mismos campos, **0**
reconocidas, un único «Premio diario» vigente y, entre las coincidencias vendidas del sistema de siempre, las dos y
—si aparece alguna más— **identificada como pendiente**, sin reconocerla ni ponerle importe: eso exige confirmación
del dueño y autorización propia.

**La vista previa:**

```bash
npx tsx scripts/record-prize-awards.ts --production --project-ref <REF> --organization <ORG> --confirm-organization <ORG>
```

Salida esperada del informe —y ninguna otra—:

```
se reconocería  3427 / 7702    bogota 2026-09-03          Premio diario    $500.000
se reconocería  9019 / 3294    cundinamarca 2026-09-14    Premio diario    $500.000

Se reconocerían: 2 · Ya estaban: 0 · Rechazadas: 0
Dinero de estas entradas: $1.000.000

Huella de la vista previa: <64 caracteres hexadecimales>
```

Una fila `rechazado`, una discrepancia o una salida 1 **detienen la puerta**: la frase dice por qué y se resuelve
antes de volver a empezar. El mensaje de un importe distinto nombra las dos cifras con el separador de miles de la
base («$400,000», I-144).

**Aplicar**, con la huella que imprimió:

```bash
npx tsx scripts/record-prize-awards.ts --production --project-ref <REF> --organization <ORG> --confirm-organization <ORG> \
  --apply --preview-hash <HUELLA>
```

Esperado: `reconocido` en las dos filas, «Reconocidos ahora: 2 · Ya estaban: 0 · Rechazadas: 0», «Conciliación: 2
de 2 entradas almacenadas con su importe · $1.000.000» y salida **0**. Si entre la vista previa y aplicar cambió
algo, dice «La vista previa cambió desde la que revisaste» y no escribe nada: se vuelve a la vista previa.

**Después, inmediatamente:** `gate-snapshot.ts p2-despues`, la comparación `p2-antes` → `p2-despues` con
`--operation awards --organization <ORG>` —**CONTINUAR**: `declared_prize_awards` +2 y `audit_logs` +1 explicadas por
la carga; ni boletas, ni clientes, ni pagos, ni fotografías, ni enlaces, ni avisos por ella— y la sonda (§9.6).

### 9.6 Conciliación (después de la puerta 2, solo lectura)

La sonda `p2-despues` lo dice sin un dato de cliente, y tiene que dar:

| Qué | Esperado |
|---|---|
| Las dos coincidencias | `reconocidos_vigentes` **1** cada una; 0 anulados |
| Los dos registros | Vigentes, «Premio diario», **$500.000** cada uno, sin especie, en Bogotá 2862 y Cundinamarca 4820, con el respaldo del dueño y sin actor —«Sistema»— |
| Totales del historial (T1) | **Los de T0, más**: premios **+2**; dinero conocido **+$1.000.000**; con valor pendiente, **igual**; y clientes distintos **recalculados** —el valor que la sonda `p2-antes` dio como esperado, **no** T0 + 2—. Si entre T0 y T1 entró un premio del motor por un turno programado, se explica en la comparación y se suma a lo esperado |
| Lo que ya no está por reconocer | `entradas_por_reconocer` **0** |

Y, si hace falta mirarlo a mano, en `begin transaction read only`:

```sql
select d.declared_title, d.amount, d.in_kind_description, d.voided_at, d.recorded_by is null as sistema,
       s.lottery_code, s.reference_date, s.draw_number, t.daily_number, t.weekly_number
  from declared_prize_awards d
  join lottery_ticket_matches m on m.id = d.match_id
  join lottery_results r on r.id = m.result_id
  join lottery_draw_schedules s on s.id = r.schedule_id
  join tickets t on t.id = m.ticket_id
 where d.organization_id = '<ORG>';

select count(*) as premios, count(distinct client_id) as clientes,
       coalesce(sum(known_amount), 0) as dinero_conocido, count(*) filter (where value_pending) as con_valor_pendiente
  from prize_award_rows(array['<ORG>'::uuid], null, null, null, null, null);
```

### 9.7 Si la respuesta es incierta, parcial o discrepa

| Situación | Qué se hace |
|---|---|
| **El cargador termina en 3** (se cortó la conexión, un tiempo agotado) | **No se repite a ciegas.** Primero la sonda o la consulta de §9.6. Si las dos filas están, ya se aplicó. Si no hay ninguna, no se aplicó. Después, repetir la **vista previa**: si todo «ya estaba», el script lo dice y termina sin escribir; si no, se revisa la nueva huella antes de aplicar |
| **El cargador termina en 2** | Se escribió algo que no corresponde a lo pedido. **Se detiene todo** y se investiga con la sonda y la comparación; no se completa ni se corrige a mano |
| **Ejecución parcial** —una fila de dos— | No puede ocurrir por el cargador: es **entero o nada**, en una transacción. Si se ve, algo distinto escribió: se detiene todo y se investiga |
| **Importe discrepante** —«Ese premio ya está reconocido con … y la petición trae …»— | Hay un reconocimiento **vigente** con otro importe. **No se escribe nada** y no se edita el importe (es inmutable). Se confirma con el dueño cuál es el correcto; corregir exige **anular** el vigente —`voided_at`, `voided_by`, `void_reason`, lo único que los disparadores dejan cambiar— y volver a reconocer, con autorización expresa. Esa anulación hoy no tiene RPC ni pantalla (**I-136**) |
| **`db push` cortado o fallido** | `migration list` y una foto dicen qué entró; no se relanza sin comparar con el delta esperado (§9.3) |
| **El despliegue no llega a READY o su respuesta es incierta** | Se mira el estado del despliegue en Vercel antes de volver a empujar nada; un segundo empuje no arregla un primero dudoso |
| **La comparación dice DETENER** | Se reporta al dueño con su clasificación, antes de seguir. Nada se corrige en producción |
| **La comparación termina en 1, sin veredicto** | Las fotos no sirven —de otro destino o proyecto, de un formato anterior, incompletas, la misma captura, al revés o con otra base— o la conexión con el proyecto no se pudo comprobar (I-145). **No es un CONTINUAR**: no se sigue. Se corrige la orden o se vuelven a tomar las fotos; nada se toca en producción |

### 9.8 Puerta 3 — el despliegue

El commit candidato es el **HEAD de `feature/premios-configurables`** al cerrar la preparación (su SHA, en el reporte
de la Etapa 4 y en `HANDOFF` §1.a). Es un **avance rápido** desde `origin/main` (`6da9bcb`): 8 commits, sin fusión,
sin `force`, **sin cambios** en `package.json`, `package-lock.json`, `vercel.json`, `next.config.ts`, `.github/` ni
`.env.example`.

```bash
git fetch origin
git merge-base --is-ancestor origin/main <SHA>     # tiene que ser cierto: avance rápido
git push origin <SHA>:refs/heads/main              # nunca con --force
```

**Antes**: la ventana y la foto «antes» con `--operation none`. **Después**: CI en verde sobre `<SHA>`, Vercel READY,
el identificador de versión de `<SHA>` servido por el dominio (`DEPLOYMENT` §6.1), las cabeceras, las rutas
protegidas en 307, **0** secretos en lo servido, `verify:remote` **44/44** y la foto «después» con
`--operation none`, que tiene que dar CONTINUAR.

**Deshacer el código** es seguro: *Instant Rollback* al despliegue **`dpl_CE4VvypDjs3nueph1g39Je9Lsya1` (`6da9bcb`)**
—no al de `da81663`, que ya no es el vigente— (`DEPLOYMENT` §4.1). Las pantallas desaparecen y la base se queda como
está: el código anterior no usa nada de lo nuevo.

### 9.9 Después: qué se comprueba y con quién

`npm run verify:remote` **44/44**. Y los recorridos, **cada uno con la sesión de su dueño**: el agente no entra con
cuentas de otros ni escribe contraseñas (Fase 8); da los pasos, espera la confirmación y verifica en solo lectura.

| Quién | Qué tiene que ver |
|---|---|
| Dueño y Administrador | «Premios ganados» en el menú; los **totales T1** de §9.6 —con los datos de hoy, 2 premios, 2 clientes, $1.000.000 y 0 con valor pendiente—; el vendedor de cada premio; **ningún** nombre de cliente; y el aviso de cobertura con los sorteos del 10/08 al 24/08 (**I-133**) y los que falten entonces, «con el resultado sin confirmar o por verificar» |
| El vendedor de las dos boletas | Sus dos premios con el nombre de cada cliente; la ficha de cada cliente con «1 premio · $500.000 en dinero» y «Ver premios» |
| Otro vendedor | **Lo que le corresponda**: si no tiene premios, «Todavía no hay premios registrados»; si el motor le escribió alguno entre tanto, ese. Y el mismo aviso de cobertura |
| `anon` | `401` en las cinco lecturas y en la cobertura |

Y queda en observación lo que ya estaba: el **primer premio del motor configurable** (I-087: Bogotá 2864 del 17/09 no
produjo ninguna coincidencia) y el tramo del **10/08 al 24/08**, que sigue pendiente de información del dueño.

### 9.10 Recuperación sin perder el historial

| Qué falla | Cómo se vuelve, conservando lo escrito |
|---|---|
| El código | *Instant Rollback* a `dpl_CE4VvypDjs3nueph1g39Je9Lsya1` (§9.8). La base no se toca |
| Un reconocimiento equivocado | Se **anula** —nunca se borra— con motivo y autorización (§9.7); la fila anulada queda en el historial |
| Una migración | Su nota de reversión, **a mano**, con autorización y sabiendo qué amplía o qué deja sin usar; ninguna migración aplicada se edita |
| Lo demás | Restaurar el respaldo es el **último recurso** y exige autorización expresa (§5.2): borra toda la actividad posterior al respaldo |

### 9.11 Lo que NO se hace nunca

* **No** se reconocen premios del tramo 10/08–24/08: no hay fotografía que reconocer, y hacerlo exige una
  ampliación autorizada aparte (D-208).
* **No** se reconoce una coincidencia que el dueño no haya confirmado, ni se le pone un importe, ni un valor
  desconocido se convierte en cero.
* **No** se fabrica ninguna fotografía, **no** se escribe a mano en `declared_prize_awards` y **no** se borra
  nada: lo que sobra se anula.
* **No** se editan migraciones aplicadas ni se retiran las comprobaciones de `verify:remote` para que pasen.
* **No** se amplía la lista de actividad normal de la «Opción A» por analogía: una actividad nueva se le pregunta
  al dueño.
* **No** se lee el historial con la clave de servicio desde la aplicación.
* **No** se confirma el resultado de un sorteo antiguo sin evidencia oficial; y si un día se confirma uno del
  sistema de siempre con coincidencias vendidas, **su premio no aparece solo**: hay que reconocerlo (I-142).

---

## 10. Publicar la configuración de ganancias (`0078` y `0079`, D-237, D-238 y D-239) — **EJECUTADA el 2026-09-30: P0–P10; EN PRODUCCIÓN desde las 18:00 UTC**

> **Publicada el 2026-09-30** con la autorización conjunta del dueño para P4–P10: `0078` y `0079` aplicadas a las
> 17:52 UTC y **`5f84e13`** servido (`dpl_Ai8D4euCmirhhtYvBqzWQKhG4ZEq`), con D-236 y D-240 dentro. La pausa estuvo
> **cerrada 12 min 5 s** —de 12:48 a 1:00 p. m. en Bogotá— y se retiró al terminar. P9, con la comparación en
> **CONTINUAR** y `verify:remote` **54/54**, y la revisión del dueño, conforme. Registro en `DEPLOYMENT` §3.2.u y
> `TEST_RESULTS`, P4–P10. **Desde ahora, volver atrás** es la recuperación de §10.5 **con la foto de P6**
> (`build/gate/foto-p6-antes-produccion-2026-09-30T17-48-58-227Z.json`) y el respaldo
> `Rifas-backups/2026-09-30-p6-ventana-0078-0079/`; y solo mientras nadie use la configuración nueva (§10.6). Lo que
> sigue es el registro de cómo se preparó.

> **Hecho en producción:** P0 y P1 en solo lectura (2026-09-29, conformes y sin nada que decidir) y **PB**: el puente
> de la pausa, `9a64986`, **servido desde el 2026-09-30 a las 01:16 UTC** (`DEPLOYMENT` §3.2.t). La pausa **no** está
> instalada. **P2**, el 2026-09-30: la rama `feature/detalle-boleta-admin` —con el puente fusionado— está en el remoto
> en `30e28c5`, con el **PR #9 en borrador** y su CI. **P3**, el mismo día: el ensayo sobre una copia de producción
> restaurada en local (respaldo en `Rifas-backups/2026-09-30-antes-0078-0079/`), con dos hallazgos (I-191, I-192) que el
> dueño decidió **corregir antes de la ventana**. **D-240**, ese mismo día: corregidos en `scripts/`, con el ensayo de P3
> **repetido entero** sobre la misma copia; el candidato pasa a ser el commit de D-240 —§10.2— y **P2 se repite sobre
> él**. Nada más se ha ejecutado: la `0078`, la `0079` y su código **no
> están en producción**. Publicar
> exige la **autorización expresa del dueño**, puerta por puerta; cada paso que escribe lo hace el dueño con su sesión o
> con autorización para ese paso, y quien prepara la puerta se detiene, le da los pasos y verifica en solo lectura.
>
> **Rehecho el 2026-09-29 (D-239).** Tres cosas cambian respecto de D-238: la ventana ya no depende de avisar y mirar
> una vez, la **controla la pausa de la API**; la migración **puede quedarse a medias** —la `0078` confirmada y la
> `0079` no— y cada estado tiene su salida; y la recuperación **se comprueba antes** de tocar el código. Todo está
> ensayado en local (`TEST_RESULTS`, D-239); lo que solo se puede comprobar en el proyecto alojado, en §10.10.

### 10.0 Por qué esta publicación tiene puerta propia

| Riesgo | Por qué | Medido en el ensayo |
|---|---|---|
| **Mueve cómo se calcula el dinero** | La `0078` recuenta todas las rifas y se detiene si cambia un peso; la `0079` también | Sin actividad: pasan; con una fila desfasada por I-180, se detienen diciendo cuál (D-238) |
| **No es aditiva, en ningún sentido** | Retira lo que lee el código publicado y el código nuevo necesita lo que crea | Código viejo con base nueva: el panel del vendedor y «Mi equipo» dan error (D-238) |
| **No es atómica entre archivos** (I-186) | La CLI confirma cada archivo con su fila de historial | Un fallo de la `0079` deja la base **en `0078`**, también por una causa corriente: una sesión que toma `seller_commissions` entre las dos |
| **Con tráfico se interbloquea** (I-182) | La `0078` sostiene `memberships` y pide `commission_tiers`, que lee el panel | Con la pausa cerrada no hay tráfico de la API que pueda cruzarse |
| **La recuperación puede negarse** | `0077` no puede guardar un acuerdo administrativo fijo o por tramos, ni una versión 2 de la lista | Se niega sin tocar nada; entonces no se vuelve al código anterior |

### 10.1 Las herramientas

| Herramienta | Qué hace | Escribe |
|---|---|---|
| `scripts/earning-precheck.ts --production --project-ref <REF>` | El diagnóstico previo sobre `0077` (D-238) | No |
| `scripts/maintenance-pause.ts <orden> --production --project-ref <REF>` | La pausa de la API: `estado`, `instalar`, `cerrar`, `permitir`, `abrir`, `retirar` (§10.3) | Solo su esquema `pausa` y la configuración de `authenticator` |
| `scripts/earning-recovery-check.ts --production --project-ref <REF>` | En qué estado está la base —`0077`, `0078`, `0079` o incoherente— y si se puede volver a `0077` con el **guardia del propio script** | No |
| `scripts/earning-recovery.ts <foto de P6> --production --project-ref <REF> --lock-timeout 5s` | **Volver a `0077`** (D-240): ejecuta `supabase/recovery/0079_a_0077.sql` tal cual —desde `0079` o desde `0078`, con su guardia— y devuelve a las funciones que recrea el permiso **exacto** de la foto de antes de migrar (I-192). Comprueba después todas las funciones de `public` contra la foto. `--solo-privilegios` repite solo los permisos | Sí: el script, en una transacción; los permisos, en otra |
| `supabase/recovery/0079_a_0077.sql` | El script que ejecuta la orden anterior (D-238). No se lanza suelto: dejaría 7 funciones sin `service_role` | — |
| `scripts/take-backup.ts <carpeta> --production --project-ref <REF>` | **Tomar el respaldo** de §5.1 en una orden, con manifiesto (D-250) | No: solo lee la base y escribe en la carpeta |
| `scripts/restore-backup.ts <carpeta> --production --project-ref <REF>` | **Restaurar el respaldo**, deteniéndose ante el primer fallo (§5.2, D-240). Ejecuta `restauracion_vaciar_public.sql`, los tres archivos y `restauracion_despues.sql` | Sí |
| `scripts/gate-snapshot.ts`, `gate-compare.ts`, `verify:remote` | Fotos, comparación fila por fila y de estructura, catálogo. Desde D-240 la foto guarda `hechos.ganancias`, y `gate-compare` comprueba con ellos los efectos de datos de `0078,0079` (`gate-data-effects.ts`) | No |

Todas conectan por la conexión **directa** (`SUPABASE_DB_URL`, *session pooler*): la pausa no las afecta, a propósito.
Ninguna usa `psql`: no está instalado en el equipo desde el que se opera. **Una foto tomada antes de D-240 no sirve
para P9** —no trae `hechos.ganancias`—: `gate-compare` lo dice y detiene.

### 10.2 El orden, con sus puertas

`<REF>` es la referencia del proyecto; `<SHA>`, el commit completo que se publica: **la cabeza del PR #9 con su CI
2/2**. Hasta D-240 era `30e28c56922940ab38611c64c16a7cceabf86b97`; **desde D-240 es `5f84e13b93ad58ad7b0f8f8676d959169bd010a2`**, con las correcciones de I-191 e I-192 y el CI **2/2**
(run `36723630637`) —anotado aquí, en el relevo local posterior, porque un commit no puede nombrarse a sí mismo—. Los commits de documentación posteriores se
quedan en local y **no** forman parte de él. `<PUENTE>`, el del puente:
**`9a64986c92dc60c4351ff58a1cb7db0ff7eb9259`**, servido hoy por `dpl_EWVDMtZTmjZmAo3N3wrmt53Qtpu8`.

| # | Puerta | Qué se hace | Se sigue solo si |
|---|---|---|---|
| P0 | Solo lectura | Producción en `0077` y ninguna posterior; el despliegue servido y el anterior; `verify:remote` **49 OK + 5 en rojo a propósito** (D-238); `select setconfig from pg_db_role_setting where setrole = 'authenticator'::regrole` **sin** `pgrst.db_pre_request` y sin esquema `pausa`; y `select 1` cronometrado, para estimar §10.8 | Todo como se espera |
| P1 | Diagnóstico previo | `earning-precheck.ts` | «limpio», o cada «decide» decidido por el dueño por escrito. «bloquea» detiene |
| PB | **El puente** (antes de la ventana; puede ser otro día) | `DEPLOYMENT` §3.3.c: `fix/puente-pausa-publicacion` a `main` por avance rápido desde `cac81e8`, CI 2/2, READY, identificador servido y `/mantenimiento` en 200; después se fusiona en la rama de la publicación (0 archivos cambiados) | El puente servido, el sitio igual que antes y el punto de reversión es `cac81e8`. **Hecha el 2026-09-30**: `dpl_EWVDMtZTmjZmAo3N3wrmt53Qtpu8`, 36/36 rutas y `verify:remote` 49/49; fusión local `0e268df`, 0 archivos (`DEPLOYMENT` §3.2.t). *Recomendación del agente, sin aprobar:* repetir la lectura de P0 al preparar P2, porque la de 2026-09-29 es anterior; P6 ya repite el diagnóstico |
| P2 | Rama y CI de la publicación | Empujar la rama —ya con el puente fusionado—, PR y CI **2/2** sobre `<SHA>` | 2/2. **Hecha el 2026-09-30**: `cac81e8..30e28c5` sin `force`, **PR #9 en borrador** —no se fusiona desde GitHub—, CI ✅ **2/2** (run `36660506172`: verificación 02:35:00–02:37:24, base de datos 02:35:00–02:41:25 UTC) sobre `30e28c5`; la vista previa en rojo por D-066. **`30e28c5` incluye D-236**, cuya publicación decide el dueño (`TEST_RESULTS`, P2). **Repetida el 2026-09-30 sobre el candidato de D-240**: `30e28c5..5f84e13` sin `force`, el PR #9 sigue **en borrador**, `main` intacto en `9a64986`, y CI ✅ **2/2** sobre `5f84e13b93ad58ad7b0f8f8676d959169bd010a2` (run `36723630637`: verificación 13:42:45–13:45:02, base de datos 13:42:44–13:49:25 UTC); la vista previa en rojo por D-066, comprobado en su registro (`TEST_RESULTS`, D-240 §i) |
| P3 | Ensayo sobre una copia | Un respaldo de §5.1 restaurado **en local** (§5.2) con `gate-mirror-privileges.ts`: diagnóstico `--local`, `db push`, `earning-recovery-check.ts --local`, la recuperación y el tiempo de cada paso | La copia migra y vuelve igual que en el ensayo, en un tiempo que cabe en la ventana. **Hecha el 2026-09-30** sobre `30e28c5`: copia fiel (12.360 filas, 0 ajustes de privilegios), migración en 8,8 s y recuperación en 0,43 s con el **dinero idéntico**; delta en `build/gate/delta-esperado-0078-0079.json`. Dos hallazgos, I-191 (P9) e I-192 (la recuperación), que el dueño decidió corregir (`TEST_RESULTS`, P3). **Repetida entera el 2026-09-30 con las herramientas de D-240**, sobre el mismo respaldo: restaurada con `restore-backup.ts` (0,8 s de SQL, las mismas 12.360 filas), migrada en 9,3 s, **P9 en CONTINUAR**, recuperada con `earning-recovery.ts` con la estructura **idéntica** a la de antes de migrar y el dinero con la misma huella; con los privilegios alojados y con los de la pila local. El delta esperado, regenerado, es **byte a byte** el de P3 (`TEST_RESULTS`, D-240) |
| P4 | Instalar la pausa (abierta) — **hecha el 2026-09-30, 17:47 UTC: PostgREST la usó a los 209 ms** | Unos minutos antes: `maintenance-pause.ts instalar` —no la da por buena hasta ver la cabecera «abierta»— y `estado`. El dueño avisa de la pausa | «PostgREST la usa»; ningún recordatorio en el horizonte; fuera de las horas del programador (UTC 3, 4, 5, 6, 12, 13, 15 y 16 = Bogotá 22, 23, 0, 1, 7, 8, 10 y 11: si cae dentro, pierde ese turno, no escribe nada). **Antes de instalar:** P0 y el diagnóstico otra vez, y una franja con **~90 minutos libres** hasta la siguiente hora del programador —la ventana entera más una eventual recuperación; estimado, no medido—. **Autorizada el 2026-09-30 y no ejecutada**: a las 09:10 de Bogotá quedaban 50 minutos; no se instaló nada (`TEST_RESULTS`, P4) |
| P5 | **Cerrar** — **17:48:45 UTC, drenada en 419 ms, 423 para `anon` y `service_role`** | `maintenance-pause.ts cerrar` —se niega si un recordatorio vence en los próximos 60 min—: cierra, **drena** y comprueba 423 con `anon` y `service_role` | «Drenada» y «La API responde 423». Si no drena en 30 s, se repite; no se sigue |
| P6 | Respaldo y foto de la ventana — **hecha: respaldo en 99 s, consistente con la foto (0 filas), diagnóstico limpio** | Los tres volcados de §5.1 **y** `npx tsx scripts/gate-snapshot.ts antes --production --project-ref <REF>` —con la pausa cerrada son el mismo estado—, y el diagnóstico previo otra vez. **Esa foto es la referencia de todo lo que sigue** (D-240): P9 deriva de ella lo que la migración debía hacer, y la recuperación, los permisos que devuelve. Se toma con las herramientas de `<SHA>` y se anota su ruta | El volcado de datos sin `"auth".`, el diagnóstico igual que en P1 y la foto guardada: «Guardada en build\gate\foto-antes-produccion-….json» |
| P7 | Migrar — **hecha: `0078` y `0079` en 36,0 s; estado `0079`** | `db push --dry-run` lista **exactamente** `0078` y `0079`; `db push --db-url "<SUPABASE_DB_URL>&lock_timeout=900ms"`; después `earning-recovery-check.ts` | Estado `0079`. **Cualquier otro: §10.4**, sin reintentar a ciegas |
| P8 | Código — **hecha: `9a64986..5f84e13`; `dpl_Ai8D4euCmirhhtYvBqzWQKhG4ZEq` READY a las 17:54 UTC** | `git ls-remote origin refs/heads/main`; `git push origin <SHA>:refs/heads/main` por avance rápido; **un** despliegue | READY sobre `<SHA>` |
| P9 | Comprobar sin abrir — **hecha: 0 problemas de acuerdos, 54/54, CONTINUAR con 4 filas explicadas; revisión del dueño conforme** | `commission_agreement_problems()` igual a lo anticipado en P1; `verify:remote` **54/54**; `npx tsx scripts/gate-snapshot.ts despues --production --project-ref <REF> --base <foto de P6>` y `npx tsx scripts/gate-compare.ts <foto de P6> <foto de después> --production --project-ref <REF> --operation migrations --migrations 0078,0079 --expected-delta build/gate/delta-esperado-0078-0079.json --report p9.json`: tiene que decir **CONTINUAR** y terminar en 0 (D-240, I-191). Comprueba los efectos de datos uno por uno contra la foto de P6 —los tramos de cada organización en su versión 1, el integrante por tramos en la lista de **su** organización con su fila de bitácora, las comisiones sin una cifra movida, y el ledger, los pagos, las asignaciones, las boletas y los clientes sin una fila tocada— y `efectos_de_datos` dice qué contó. **Un DETENER se lee y se reporta; no hay motivos «conocidos» que se acepten**; identificador servido (`DEPLOYMENT` §6.1). `maintenance-pause.ts permitir <perfil del Dueño>` y el dueño, con su sesión, **solo mira**: «Configuración» → «Ganancias de vendedores» con la versión 1, la ficha de un vendedor con «La mitad del precio…», «Mi equipo» de un jefe | Todo igual a lo ensayado. **No guardar la lista ni cambiar acuerdos**: haría imposible volver (§10.6) |
| P10 | Abrir y retirar — **hecha: abierta a las 18:00:50 UTC, retirada en 210 ms; 54/54 y registros sin errores** | `maintenance-pause.ts abrir --migracion 0079 --commit <SHA>` —comprueba que la base es `0079`, que `<SHA>` trae la `0079` y que el sitio sirve su build—; `retirar`; `estado` dice «Instalada: no». Los registros, dentro de la hora | Abierta, retirada y el uso normal del dueño sin errores |

### 10.3 La pausa: qué impide, cómo espera y qué deja pasar

| | Qué pasa con la pausa CERRADA |
|---|---|
| Vendedores y personal | Navegar lleva a `/mantenimiento` —«Estamos actualizando Rifas»— **con la sesión intacta**; una acción responde «Estamos actualizando Rifas. Vuelve a intentarlo en unos minutos.» y lo escrito sigue en el formulario. Al abrir, siguen donde estaban sin volver a entrar |
| Quien llame a la API por su cuenta —su sesión, `anon` o `service_role`— | HTTP 423 `RIFAS_PAUSA` en ~20 ms, lecturas, escrituras y RPC. Ninguna fila cambia |
| Peticiones que ya estaban dentro | `cerrar` las **espera**: toma en exclusiva el cerrojo que cada petición toma compartido, y vuelve cuando termina la última; mientras espera, nadie nuevo entra |
| Catálogo público | Su página de error de siempre, «No pudimos cargar los números disponibles» (límite: promete «unos segundos») |
| Programador de loterías y despachador de avisos | Sus peticiones reciben 423: el turno falla sin escribir nada, ni su candado, y el siguiente turno sigue |
| `pg_cron` (recordatorios) | Corre dentro de la base: por eso `cerrar` exige que ninguno venza en el horizonte, y durante la pausa nadie puede crear ni mover uno |
| Supabase Auth | Entrar funciona; la persona acaba en `/mantenimiento`. Invitaciones y altas, no: pasan por la aplicación |
| El Dueño **permitido** (`permitir`) | Pasa, salvo mientras alguien tiene el cerrojo del drenaje en exclusiva |
| Quien opera | Conexión directa: migrar, verificar, recuperar y restaurar |

El registro del servidor anota `RIFAS_PAUSA` de las pantallas que Next renderiza en paralelo con la guarda: es
esperado; lo que la persona ve es `/mantenimiento`. Si algo obliga a alargar la ventana, se vuelve a mirar `estado`: un
recordatorio que venza dentro corre igual y su transacción es corta —la migración o la recuperación, con su
`lock_timeout`, fallarían enteras antes que cruzarse—.

### 10.4 Si la migración falla: el estado manda (I-186)

La salida la decide `earning-recovery-check.ts`, que lee el historial **y** el esquema. **Nada se marca como aplicado
o revertido sin que el esquema lo diga.** La pausa sigue cerrada en todos los casos.

| Estado | Qué significa | Qué se hace (ensayado) |
|---|---|---|
| `0077` | No se aplicó ninguna: la `0078` es una transacción | Si fue un cerrojo (`55P03`): quién lo tenía, resolverlo y repetir P7 —`--dry-run` otra vez con `0078` y `0079`—. Si fue una comprobación propia: volver a P1. El código publicado sigue siendo el puente: abrir con `abrir --migracion 0077 --commit <PUENTE>` |
| `0078` | La `0078` quedó confirmada y la `0079` no | **Continuar**, si la `0079` falló por cerrojo, conexión o tráfico: `--dry-run` tiene que listar **solo** la `0079`, y `db push` con el mismo `lock_timeout`. **Volver**, si se detuvo por su comprobación de dinero (una fila desfasada: decide el dueño, BR-G35) o el dueño lo prefiere: `npx tsx scripts/earning-recovery.ts <foto de P6> --production --project-ref <REF> --lock-timeout 5s` y, si termina en 0, `npx supabase migration repair --status reverted 0078 --db-url "<SUPABASE_DB_URL>"` (ensayado desde `0078` sola, D-240) |
| `0079` | Las dos | P8 |
| `incoherente` | El historial y el esquema no dicen lo mismo | **Detener.** Ni reparar, ni marcar, ni desplegar: se compara con la foto de P6 (`gate-compare --structure-only`) y se decide con el dueño |

### 10.5 Si algo falla después de migrar

**Antes de abrir** (P8–P9, la pausa cerrada):

1. `earning-recovery-check.ts`: estado y si se puede volver.
2. **Si se puede**, primero el **esquema** y después el código, cada orden solo si la anterior terminó en 0:
   `npx tsx scripts/earning-recovery.ts <foto de P6> --production --project-ref <REF> --lock-timeout 5s` —el script
   de recuperación y, después, los permisos de la foto; tiene que decir «las N funciones de public … son las de la
   foto»—; `npx supabase migration repair --status reverted 0079 0078 --db-url "<SUPABASE_DB_URL>"`;
   `earning-recovery-check.ts` otra vez —tiene que decir `0077`—; y `gate-snapshot recuperada` con
   `gate-compare <foto de P6> <recuperada> --structure-only`, que tiene que dar el delta **vacío**, `{}`;
   **después** *Instant Rollback* al puente (lo pulsa el dueño; más tarde, «Undo Rollback» antes de volver a
   desplegar, `DEPLOYMENT` §4.1); por último `abrir --migracion 0077 --commit <PUENTE>` y `retirar`. En este orden
   porque el script es atómico: si falla, el código nuevo y la base nueva siguen siendo pareja. Al revés, un script que
   fallara dejaría código viejo sobre base nueva.
3. **Si no se puede**: §10.6.

**Si `earning-recovery.ts` se corta** entre el esquema y los permisos —dice «Esquema devuelto» y después un error—,
se repite con `--solo-privilegios`: el esquema ya es el de `0077` y la orden entera se negaría. **Si dice que las
funciones no son las de la foto**, no se sigue: se reporta la lista que imprime.

**Después de abrir**, con ventas y cobros ya hechos: primero `cerrar` otra vez —el diagnóstico no vale con gente
escribiendo— y el mismo camino. La recuperación **conserva** cada venta, cobro, asignación y reorganización posterior
y recuenta con el motor de `0077` sin mover un peso (ensayado).

### 10.6 Si la recuperación se niega

Pasa si alguien ya usó la configuración nueva —un fijo o unos tramos administrativos, una lista personalizada, otra
versión de la lista general—. La comprobación previa lo dice antes, **con cada condición** y sus identificadores, y
el script se negaría igual sin tocar nada (ensayado).

* **No** se vuelve al código anterior: con esa base rompe.
* Se conserva un **estado controlado**: la pausa cerrada y el código nuevo servido. El dueño decide si se reabre con
  esa pareja —que funciona— mientras se prepara la salida.
* La salida es una **corrección hacia delante** (código o migración nueva) o **restaurar** el respaldo de P6 con lo
  escrito después enumerado y conciliado (§10.7). **Nunca** se fuerza el script ni se transforman acuerdos para que
  pase.

### 10.7 Restaurar el respaldo de la ventana

Último recurso y **nunca sin conciliar**. El procedimiento es el de §5.2 —`restore-backup.ts`, que se detiene ante el
primer fallo—; para esta publicación, además:

| Lo escrito después del respaldo | Qué se hace |
|---|---|
| Ventas y cobros | Enumerados fila por fila (`gate-compare <foto de P6> <foto actual> --operation none`); se vuelven a registrar por las **mismas RPC**, por cada vendedor con su sesión (el personal no registra ventas ni abonos, D-198). El dinero cobrado tiene que cuadrar con la foto de antes de restaurar |
| Traslados y ganancias de equipo | Los decide el dueño, uno por uno; en `0077` se pueden repetir |
| Acuerdos administrativos, listas personalizadas, versiones nuevas | No caben en `0077`: se pierden hasta volver a publicar; los decide el dueño |
| Altas de personas | Su cuenta de Auth sigue —Auth no se restaura— pero sin perfil ni membresía: `select u.email from auth.users u where not exists (select 1 from profiles p where p.id = u.id)` las lista. Se vuelven a dar de alta o a invitar, por decisión del dueño |

Ensayado: sin conciliar se perdían las ventas y los cobros posteriores; conciliado, el dinero cobrado cuadró exacto y
solo difirió lo que `0077` no puede representar.

### 10.8 Tiempos, y bajo qué condiciones valen

| Paso | Medido en local | En producción |
|---|---|---|
| Instalar, cerrar y drenar | ~0,3 s instalar; drenar 3–4 ms sin peticiones | **Medido el 2026-09-30:** recarga del gancho 209 ms al instalar y 210 ms al retirar; drenaje 419 ms, con vendedores trabajando |
| `db push` de las dos | ~20 s con 4.893 boletas y ~34–37 s con 19.473, más ~3,3 s de la CLI. **En P3, sobre la copia de producción (1.321 boletas): 8,8 s de reloj; repetido en D-240: 9,3 s y 10,6 s** | ~150 sentencias: estimado **10–30 s** por la red, según cómo las envíe la CLI. No medido |
| Recuperación | ~0,05–0,1 s de SQL sin red, sin esperas y con el guardia en verde. **En P3: 0,43 s. Con `earning-recovery.ts` (D-240): 32–58 ms el script y 2,1–3,1 s de reloj la orden entera, con sus permisos y su comprobación** | El script va en **una** petición; después, una por permiso que devolver (7 en el ensayo con los privilegios alojados) y dos lecturas: del orden de **una docena de idas y vueltas** (~90 ms cada una en P0), más cualquier cerrojo. La estimación de ~10 s era para `psql`. No medido |
| Restauración completa | 10,6 s. **En P3, el respaldo de producción: 5,15 s. Con `restore-backup.ts` (D-240): 0,8 s de SQL y 2,6 s de reloj**, porque envía cada archivo entero en vez de sentencia a sentencia | Con `restore-backup.ts`, cinco peticiones —`schema.sql` (0,7 MB) y `data.sql` (5,8 MB), una cada uno—: manda la **transferencia**, no el número de sentencias. La estimación de ~3 min era para `psql`, sentencia a sentencia. No medido |
| Respaldo (P6) | — | **Medido contra producción en P3: ~1 min 46 s** (8,7 + 56,2 + 41,5 s). **En la ventana, 99 s** (8,3 + 52,0 + 38,9 s) |
| **La publicación real** (2026-09-30) | — | `db push` de las dos, **36,0 s**; del empuje a `main` a READY, 1 min 17 s; la comparación de P9, 3,2 s; **interrupción total, con la revisión del dueño, 12 min 5 s** |

Los 258 ms de D-238 eran la recuperación **en local**, con un ejecutor que manda el script de una vez; no son una
garantía para el proyecto alojado.

### 10.9 Lo que NO se hace nunca

* **No** se migra sin la pausa cerrada y drenada, ni sin `lock_timeout`.
* **No** se aplica la `0078` sin la `0079`, ni el código sin las dos.
* **No** se reintenta a ciegas ni se marca una migración como aplicada o revertida sin que el esquema lo diga.
* **No** se sirve el código anterior sin comprobar antes que la recuperación es posible, ni se abre la pausa con una
  pareja de código y base que `abrir` no acepte.
* **No** se fuerza la recuperación cuando se niega, ni se edita para que pase.
* **No** se restaura el respaldo sin enumerar y conciliar lo escrito después, ni con `DROP SCHEMA public` (§5.2).
* **No** se guarda nada nuevo desde la sesión permitida del dueño antes de abrir.
* **No** se desactivan cuentas, recordatorios ni tareas programadas para vaciar la ventana (D-208).
* **No** se corrige un par incompatible, un faltante o una fila desfasada sin la decisión del dueño: **cambia dinero**.

### 10.10 Lo que el ensayo local no puede comprobar

| Qué | Por qué queda pendiente |
|---|---|
| ~~Lo que el diagnóstico encuentre en los datos reales~~ | **Hecho** en P1 (limpio) y repetido sobre la copia en P3 (limpio) |
| ~~Que la PostgREST alojada recargue el gancho con `NOTIFY`~~ | **Medido el 2026-09-30**: 209 ms al instalar y 210 ms al retirar |
| Cuánto tardan ~~las migraciones~~, la recuperación y una restauración con la red real | Las migraciones, **medidas en P7**: 36,0 s. La recuperación y la restauración no hicieron falta y siguen sin medirse con la red (§10.8) |
| ~~Los privilegios del proyecto alojado sobre lo que recrea la recuperación (I-132)~~ | **Medido en P3** con los privilegios de producción: el script deja 7 funciones **sin** `service_role` (I-192). **Corregido en D-240**: `earning-recovery.ts` se los devuelve desde la foto de P6, y la estructura vuelve idéntica. Tras recuperar, se sigue comparando con esa foto |
| Que `schema.sql` y `data.sql`, enviados enteros, pasen por el *session pooler* como en local | En local se conecta a Postgres directo. Si el pooler rechazara una petición de ese tamaño, `restore-backup.ts` se detendría en ese paso sin cargar nada de ese archivo |
| Una restauración en el proyecto alojado | Solo se ensayó en local (I-183) |
| ~~Cuánto tarda el despliegue en Vercel~~ | **Medido en P8**: READY 1 min 17 s después del empuje |

---

## 11. Publicar el cierre de cuentas (`0080` y su código, D-241) — **EJECUTADA el 2026-10-01: C0–C7; EN PRODUCCIÓN desde las 01:03 UTC**

> **Ejecutada el 2026-10-01, de 00:49 a 01:07 UTC**, con la autorización expresa del dueño para C0–C7 —sin pedir
> permiso por paso mientras se cumplieran sus condiciones—. Producción sirve **`edbc778`**
> (`dpl_Gem4RUcLh5xzACmp2vQZ29cX48wZ`) sobre **`0080`**, sin pausa y sin interrupción. Registro en `DEPLOYMENT` §3.2.v
> y en `TEST_RESULTS`, «C0–C7 del cierre de cuentas». La revisión del dueño con su sesión (C7), **conforme**, de 01:36 a 01:40 UTC.

### 11.0 Por qué no lleva pausa, y qué la hace segura

| Hecho | Medido en el ensayo (§11.3) | Consecuencia |
|---|---|---|
| **Aditiva** | Crea 3 tablas, 4 tipos y 21 funciones; redefine `app_capability_catalog()` y `app_role_default_capabilities()` con la misma firma y un valor más. El código servido no nombra ninguna de las dos en tiempo de ejecución —resuelve las capacidades en TypeScript— ni nada del cierre | El código de hoy funciona igual con la base nueva: **la base va primero** y la pausa de D-239, que es para cambios incompatibles, no hace falta |
| **No toca datos** | `gate-compare` da **CONTINUAR** con **0 filas tocadas** y las tres tablas nuevas vacías | No hay efectos de datos que explicar ni que recuperar |
| **Una transacción** | La CLI aplica el archivo y su fila de historial juntos | Si falla, no queda nada aplicado: se repite |
| **Cerrojos** | Sus 19 llaves foráneas toman `SHARE ROW EXCLUSIVE` sobre `tickets`, `memberships`, `profiles`, `organizations`, `raffles`, `raffle_prizes` y `lottery_ticket_matches` hasta confirmar: **leer pasa, escribir espera**. La CLI envía el archivo **sentencia a sentencia** (visto en `pg_stat_activity`). Con las llaves dentro de cada `create table`, una escritura de boletas esperó **5,9 s** en local, y `authenticated` corta a los **8 s**: una venta o un abono podían fallar. Con las llaves **al final** del archivo (su sección 10), **288 ms** | Sin pausa, pero en una franja tranquila, fuera de las horas del programador y con `lock_timeout` en la conexión |
| **Código nuevo sin la base** | El menú ofrece «Cierre de cuentas» y la pantalla dice «No pudimos cargar las cuentas» | **Nunca** se despliega el código antes que la migración |

### 11.1 El orden, con sus puertas

`<SHA>` es el commit que se publique —la cabeza de la rama con su CI **2/2**—; `<REF>`, la referencia del proyecto;
`<SUPABASE_DB_URL>`, la conexión directa (*session pooler*), que nunca se escribe en un documento. Las herramientas son
las de §10.1 salvo la pausa y la recuperación, que aquí no se usan.

| # | Puerta | Qué se hace | Se sigue solo si |
|---|---|---|---|
| C0 | Solo lectura — **hecha (00:49–00:53 UTC): `0079` con la `0080` pendiente, `5f84e13` servido y candidato a reversión, 55 OK + 3 en rojo a propósito** | `npx supabase migration list --db-url "<SUPABASE_DB_URL>"`: la última aplicada es `0079` y no hay ninguna posterior. El despliegue servido es `5f84e13` y **el anterior de producción existe** (la reversión de Hobby solo va al anterior, `DEPLOYMENT` §4.1). `npm run verify:remote` **con el código de `<SHA>`**: **55 OK + 3 en rojo a propósito** —las tres del cierre: la matriz de funciones (21 «no existe»), las tablas (3) y la capacidad (2); la cuarta, «sin clasificar», en verde— | Exactamente eso. Otra roja, o una migración posterior a `0079`, detiene |
| C1 | Rama y CI — **hecha: `5f84e13..edbc778` sin `force`, PR #10 en borrador, CI ✅ 2/2 (run `36798406550`); la vista previa, exactamente D-066** | Empujar la rama, PR en borrador y CI **2/2** sobre `<SHA>`: su trabajo de base de datos aplica todas las migraciones desde cero y corre las 57 pruebas del cierre | 2/2. **Requiere autorización de push** |
| C2 | Franja — **hecha: a las 01:01 UTC (20:01 en Bogotá), dos horas libres hasta el programador; ningún recordatorio en 3 h** | Una hora tranquila, **fuera** de las del programador (UTC 3, 4, 5, 6, 12, 13, 15 y 16 = Bogotá 22, 23, 0, 1, 7, 8, 10 y 11): su turno escribe en `lottery_ticket_matches`, que la migración bloquea al final. `pg_cron` no escribe en ninguna de las siete tablas. No se desactiva ni se suspende nada (D-208) | Franja acordada con el dueño |
| C3 | Respaldo y foto — **hecha: respaldo en 97 s, sin `"auth".` ni credenciales; foto `antes-0080` con la estructura idéntica a la de P9** | Los tres volcados de §5.1 y `npx tsx scripts/gate-snapshot.ts antes-0080 --production --project-ref <REF>`; se anota la ruta de la foto | Respaldo sin `"auth".` y «Guardada en build\gate\foto-antes-0080-produccion-….json» |
| C4 | Migrar — **hecha: solo `0080`, en 24,7 s, sin `55P03`** | `npx supabase db push --dry-run --db-url "<SUPABASE_DB_URL>"` lista **solo** `0080`; después `npx supabase db push --db-url "<SUPABASE_DB_URL>?lock_timeout=900ms" --yes` —con `&` si la URL ya trae parámetros; la de `.env.local` no los trae— | «Finished supabase db push.». Un `55P03` es un cerrojo que no se consiguió: **no se aplicó nada**; se espera un minuto y se repite desde el `--dry-run`. Cualquier otro error detiene y se reporta |
| C5 | Comprobar — **hecha: 58/58 y CONTINUAR, 0 diferencias con lo ensayado y 0 filas tocadas** | `npm run verify:remote` **58/58**. `npx tsx scripts/gate-snapshot.ts despues-0080 --production --project-ref <REF> --base <foto de C3>` y `npx tsx scripts/gate-compare.ts <foto de C3> <foto de después> --production --project-ref <REF> --operation migrations --migrations 0080 --expected-delta build/gate/delta-esperado-0080.json --report c5.json` | 58/58 y **CONTINUAR**. Un DETENER se lee y se reporta: las ventas, los cobros y un turno programado de la franja son actividad normal de la lista; cualquier otra fila, no |
| C6 | Código — **hecha: `5f84e13..edbc778`; `dpl_Gem4RUcLh5xzACmp2vQZ29cX48wZ` READY a las 01:03:34 UTC** | `git ls-remote origin refs/heads/main`; `git push origin <SHA>:refs/heads/main` por avance rápido; **un** despliegue | READY sobre `<SHA>` y su identificador servido (`DEPLOYMENT` §6.1). **Requiere autorización de push y de despliegue** |
| C7 | Revisión — **hecha: en vivo, `verify:remote` y registros, conformes; la del dueño, conforme (01:36–01:40 UTC), sin un movimiento registrado** | El dueño, con su sesión: «Cierre de cuentas» en el menú, el listado de la rifa y la cuenta de un vendedor; un vendedor, «Mi cierre de cuentas». **Solo mirar**. Los registros de Vercel de esa hora, sin errores | Todo como en local. **No se confirma una entrega ni se registra un premio de prueba**: son hechos de dinero real, y solo se anulan, no se borran |

### 11.2 La puesta en marcha: la historia real, antes de cerrar ninguna cuenta (D-242, BR-Z19..BR-Z21)

> **Corregido el 2026-09-30 (D-242).** Esta sección ofrecía «empezar a contar desde ese día». **No existe esa salida**:
> la cuenta suma **todas** las boletas pagadas de la rifa, y empezar hoy dejaría como pendiente cada peso ya entregado
> y cada premio ya pagado (Z10-01). Lo anterior se registra **como ocurrió**.

El cierre **no conoce el pasado** y nada se marca solo (BR-Z07): el primer día se verá «Recibido $0» y cuentas en
«Falta información». Eso se corrige registrando los hechos reales, no poniendo saldos en cero.

**Lo que el dueño tiene que confirmar antes de empezar** —comprobado en producción, solo lectura, el 2026-09-30—:

| # | Información | Por qué | Si falta |
|---|---|---|---|
| 1 | Si se pagó algún premio en los **25 sorteos sin resultado guardado** de la rifa activa (12 del 27/07 al 08/08 y 13 del 10/08 al 24/08), y cuáles | Hubo ventas reales en ese tramo y el sistema no puede saberlo (I-194) | Las dos cuentas con el dueño **no se tratan como definitivas** (BR-Z20). Si hubo premios, antes hace falta la solución mínima de I-194, que no está construida |
| 2 | Cómo se entregó el dinero hasta hoy: ¿solo de boletas **pagadas por completo** y ya **descontada** la ganancia? | Una entrega mayor que el saldo no se puede registrar: abonos de boletas sin terminar o dinero bruto (I-197). Hay 222 boletas a medias | Esa historia no se registra hasta decidirlo; no se recorta para que quepa |
| 3 | Por cada vendedor: las entregas reales —fecha, importe, de quién a quién— y quién pagó cada premio ya ganado —los 4 del historial y los que confirme el punto 1— | Es lo que se va a registrar | La cuenta sigue pidiendo lo ya entregado |
| 4 | Que el acuerdo de ganancia de hoy es el que corresponde a **toda** la rifa | La cuenta calcula las ganancias con el acuerdo vigente (BR-G31) | «Total que debe entregar» no coincidirá con lo que el vendedor se quedó |
| 5 | Ningún vendedor a cargo desactivado con cosas sin registrar | Nadie confirma por él (I-196). Hoy no hay ninguno | Se reactiva un momento para que registre él lo que recibió, y el personal registra lo que él pagó, **antes** de reorganizar su equipo (BR-Z21) |

**En la rifa activa** (D-243, 2026-09-30):

| # | Estado |
|---|---|
| 1 | ✅ **Confirmado por el dueño: no hubo premios pagados** en esos 25 sorteos. No dice que no hubo premios ganados ni que el historial esté completo: I-194 sigue como límite. BR-Z20, cumplida |
| 2 | ✅ **Confirmado: los vendedores todavía no han entregado dinero al dueño.** «Recibido $0» es correcto y no hay entregas anteriores que registrar: I-197 no tiene ninguna historia que no quepa |
| 3 | Sin entregas que registrar —el único integrante no tiene ventas—. **Faltan los 4 premios del historial** (§11.2.a) |
| 4 | Se mantiene el motor de ganancias publicado: la cuenta usa el acuerdo vigente de cada vendedor (BR-G31). Si un vendedor dice haberse quedado otra ganancia, se para y se consulta |
| 5 | ✅ Ningún vendedor a cargo desactivado (lectura de D-242). Se mantienen los permisos y BR-Z21 |

**Cómo se registra** —con la aplicación y la sesión de quien corresponde; nunca por detrás ni con un script—:

| Paso | Qué | Quién |
|---|---|---|
| 1 | Cada premio ya pagado, con **su fecha real** («Registrar premio pagado») | Quien recibe las entregas de quien lo pagó (BR-Z07): lo del integrante, su vendedor a cargo; lo del vendedor directo, del vendedor a cargo o del dueño, el personal |
| 2 | Cada entrega de un integrante a su vendedor a cargo, con su fecha real («Registrar recibido») | Ese vendedor a cargo |
| 3 | Cada entrega de un vendedor directo o de un vendedor a cargo al dueño, con su fecha real | El Dueño o un Administrador |
| 4 | Comparar el saldo de cada cuenta con lo que el vendedor dice que todavía tiene | Los dos. **Si no coincide, se para** y se busca la diferencia; no se ajusta |
| 5 | Una equivocación se **anula** con su motivo y se registra bien (BR-Z14) | Quien la registró |

El orden no cambia el resultado (Z10-02). Una cuenta que llegue a $0 durante el registro se cierra sola, y un hecho
registrado después la deja en «Cambió después del cierre», sin borrar nada.

**Lo que la historia real demuestra en local** (Z10): con entregas del integrante al vendedor a cargo y de este al
dueño, premios pagados por el integrante, por el vendedor a cargo, por el dueño y por un vendedor directo, una
equivocación anulada y actividad posterior, cada saldo es exactamente lo que falta, y al final lo recibido por el dueño
es lo cobrado menos las ganancias y los premios que pagaron los vendedores.

### 11.2.a Los 4 premios del historial: dónde se ven y qué hace falta (D-243)

No se marcan pagados solos (BR-Z07). Mientras falte su información, la cuenta del vendedor queda en **«Falta
información»**, que es lo correcto.

| | |
|---|---|
| Dónde se ven hoy | «Premios ganados» (`/owner/prizes`), con la rifa activa en el filtro «Rifa»: la fecha del sorteo, el sorteo —lotería y número—, el vendedor, la boleta, el premio y su valor. Dos llevan «Reconocido por la organización» |
| Dónde se registran, después de publicar | «Cierre de cuentas» → la rifa → la cuenta del vendedor directo con equipo → «Premios de esta cuenta»: cada uno dice «Falta registrar quién lo pagó» y tiene **«Registrar premio pagado»** |
| Quién los registra | El Dueño o un Administrador, con su sesión: los cuatro son de boletas de un vendedor directo (BR-Z07) |
| Qué hace falta de cada uno | **Si se pagó.** Si se pagó: **quién lo pagó** —el vendedor o el dueño—, **la fecha de pago** —entre la del sorteo y hoy— y **el importe**, solo si la pantalla dice «Valor por confirmar» (en especie o con alternativas). Un premio en dinero se registra con su valor, que la aplicación no deja cambiar: si se pagó otro importe, **se para y se consulta** |
| Qué cambia al registrarlo | Si lo pagó el vendedor, se descuenta de lo que entrega y su ganancia no cambia. Si lo pagó el dueño, baja la ganancia del dueño y no cambia lo que se entrega |
| Si todavía no se pagó | Se deja así: la cuenta sigue en «Falta información», que es verdad |

### 11.3 El ensayo (hecho el 2026-09-30, en local, con los privilegios de producción)

Sobre la base local sembrada y con los privilegios de la foto de producción de P9 (`gate-mirror-privileges.ts`,
I-132), para que la matriz de la `0080` y su autocomprobación se ejercieran con el privilegio por defecto alojado
—`service_role` con `EXECUTE` en toda función nueva—:

```
npx supabase db reset --version 0079
npm run seed:local
npx tsx scripts/gate-mirror-privileges.ts build/gate/foto-p9-despues-produccion-2026-09-30T17-54-44-956Z.json
npx tsx scripts/gate-snapshot.ts ensayo-antes-0080 --local
npx supabase db push --dry-run --db-url "postgresql://postgres:postgres@127.0.0.1:54322/postgres"
npx supabase db push --db-url "postgresql://postgres:postgres@127.0.0.1:54322/postgres?lock_timeout=900ms"
npx tsx scripts/gate-snapshot.ts ensayo-despues-0080 --local --base <foto de antes>
npx tsx scripts/gate-compare.ts <antes> <después> --structure-only --save-delta build/gate/delta-esperado-0080.json
npx tsx scripts/gate-compare.ts <antes> <después> --local --operation migrations --migrations 0080 --expected-delta build/gate/delta-esperado-0080.json
```

| Resultado | |
|---|---|
| `--dry-run` | Lista solo `0080` |
| La migración | Aplicada por la CLI, con su autocomprobación en verde bajo los privilegios alojados |
| El delta de estructura | 3 tablas, 4 tipos, 21 funciones nuevas, 2 redefinidas, sus índices, disparadores y la fila de historial. Con las llaves al final **es byte a byte el mismo** que con las llaves dentro: el esquema que queda no cambia |
| La comparación | **CONTINUAR**, 0 diferencias con lo ensayado, 0 filas tocadas, las tres tablas nuevas vacías |
| Las comprobaciones de `verify:remote` del cierre, antes y después | Antes, 3 rojas (21, 3 y 2 filas) y 1 verde; después, las 4 en verde |
| Escrituras en boletas durante el `push` | 1.588 en 25 s, mediana 2,6 ms, máximo **288 ms** (5,9 s con las llaves dentro de cada tabla) |

El delta y las fotos quedan en `build/gate/`, **fuera de Git**. En otro equipo, o si cambia la `0080`, se repite el
ensayo con una foto de producción tomada en C0: la de P9 es de antes de cualquier cambio posterior.

### 11.4 Si algo falla

| Dónde | Qué se hace |
|---|---|
| C4 falla | No quedó nada: la migración es una transacción. `55P03` se repite; otro error se reporta sin tocar nada más |
| C5 dice DETENER | No se despliega. Se reporta cada motivo; el código servido sigue funcionando con la base nueva |
| El código nuevo falla después de C6 | *Instant Rollback* al despliegue anterior (`5f84e13`, `dpl_Ai8D4euCmirhhtYvBqzWQKhG4ZEq`), que funciona con la `0080` —no la nombra—. Lo pulsa el dueño; antes de volver a desplegar, «Undo Rollback» (`DEPLOYMENT` §4.1) |
| Hay que retirar la `0080` | Una **migración nueva**, según la nota del final de la `0080`: exacta mientras las tres tablas estén vacías. Con filas, primero se exportan: son la historia del dinero entregado |

### 11.5 Lo que NO se hace nunca

* **No** se despliega el código antes de la migración.
* **No** se migra sin `lock_timeout`, ni en una hora del programador.
* **No** se edita ni se vuelve a aplicar la `0080` una vez publicada: un cambio es una migración nueva.
* **No** se confirma una entrega ni se registra un premio de prueba en producción.
* **No** se cargan entregas ni pagos de premios históricos por detrás: los registra quien recibe, con su sesión.
* **No** se borra ninguna fila del cierre para corregir algo: se **anula**, con su motivo (BR-Z14).
* **No** se «empieza desde hoy» ni se pone un saldo en cero: lo anterior se registra como ocurrió (BR-Z19).
* **No** se reorganiza el equipo de un vendedor a cargo con hechos sin registrar —lo que recibió ni lo que pagó— (BR-Z21).

---

## 12. Actualizar el proyecto de Supabase para corregir I-202 — **EJECUTADA el 2026-10-05: 17.11.0.002, PostgREST 14.18 desde las 19:11:54 UTC; I-202, en seguimiento** (2026-10-02, D-246; resultado en §12.8)

El rechazo esporádico `PGRST303 «JWT issued at future»` (I-202) es un defecto de PostgREST que el proyecto alojado ejecuta
en **14.5**; la corrección llegó en **14.18** (2026-09-10, #5196). El incidente oficial
[`6q5902p2xd9f`](https://status.supabase.com/incidents/6q5902p2xd9f) se cerró el 2026-09-29 diciendo que los proyectos
afectados se corrigen **actualizando desde el dashboard**. Esta sección prepara esa actualización; **no se ejecuta sin
la autorización expresa del dueño**, y la hace el dueño con su sesión: el agente no entra al dashboard y solo lee.

### 12.0 Qué es y qué no es

| Es | No es |
|---|---|
| Cambiar la versión de **los servicios alojados** —PostgREST, y con ellos la imagen del proyecto— | Ni nuestras migraciones (`0001`–`0080`, sin cambios) ni los paquetes npm (`supabase-js`, `@supabase/ssr`) |
| Una operación del proveedor, con el proyecto **fuera de servicio** mientras dura | Un despliegue de Vercel: no hay código nuevo y no se toca el punto de reversión |
| **De un solo sentido**: no tiene «deshacer» | Un «Restart project»: no es lo que indicó Supabase al cerrar el incidente, y mientras la versión siga en 14.5 el defecto vuelve tras cualquier rato sin peticiones |
| La acción **«Upgrade project»** de Settings → General | **«Pausar y restaurar»**: la guía dice que un proyecto Free pasa a la última versión menor cuando se restaura tras pausarlo (§12.2.a.2). Es otra operación, más larga, **sin preparar y sin autorizar**; solo se estudiaría si el panel no ofrece la actualización y soporte no da otra salida |
| Hecho en el plan actual (Free) | Un cambio de plan: pasar a Pro no es necesario si el panel ofrece la actualización, y no está autorizado |

### 12.1 Condiciones previas (todas)

1. **Que se ofrezca, y a qué versión.** Es lo único que no se puede comprobar desde aquí: la CLI no tiene token de la
   API de gestión. Dos caminos, los dos de **solo lectura**:
   * El dueño abre los ajustes del proyecto en el dashboard —la guía de Supabase pone el botón en **Settings →
     General**; versiones anteriores del panel lo tenían en **Infrastructure**— y anota: versión actual, versión de
     destino, duración estimada y cualquier aviso o bloqueo que enseñe **antes** de confirmar.
   * O un token con permisos de solo lectura (`project_admin_read` y `database_read`) para
     `GET /v1/projects/zqwulwvkehjdbmshqytu/upgrade/eligibility`, que devuelve `eligible`, `current_app_version`,
     `latest_app_version`, `target_upgrade_versions`, `duration_estimate_hours`, `objects_to_be_dropped`,
     `unsupported_extensions`, `user_defined_objects_in_internal_schemas`, `validation_errors` y `warnings`. El token lo
     crea y lo guarda el dueño; nunca va al repositorio.

   **Que el destino traiga PostgREST ≥ 14.18.** Las dos imágenes publicadas esos días —**17.6.1.178** (28/09) y
   **17.11.0.002** (29/09, el día del cierre del incidente)— fijan `postgrest_release: "14.18"` en `ansible/vars.yml` de
   `supabase/postgres`. Si el destino es otra, se comprueba igual. Si no se ofrece ninguna actualización, no hay nada que
   autorizar: se envía el borrador de `build/i202/borrador-soporte-supabase.md`, revisado.

   > **Comprobado otra vez el 2026-10-05.** En este equipo sigue sin haber token de la API de gestión (ni
   > `~/.supabase/access-token` ni la variable): la versión ofrecida solo la lee el dueño. La guía vigente pone la acción
   > en **Settings → General** («Upgrade project»); qué anota allí y qué tiene que ver para seguir está en §12.3 (V0 y
   > la puerta). El borrador de soporte se actualizó con las cifras de ese día y **no se envía sin la autorización del
   > dueño**.

   > **Panel confirmado por el dueño, 2026-10-05.** Las capturas `Screenshot 2026-10-05 114007.png` y
   > `Screenshot 2026-10-05 114012.png` muestran imagen actual **17.6.1.155**, destinos **17.6.1.164 — Preview** y
   > **17.11.0.002**, caída de **hasta 1 hora**, imposibilidad de volver a la imagen anterior y ajuste del disco
   > asignado de **2 GB**. Después de las capturas, el dueño seleccionó **17.11.0.002** y comunicó que solo aparece
   > el botón de confirmación, sin avisos adicionales. Ese destino fija PostgREST **14.18** en su
   > [configuración oficial](https://github.com/supabase/postgres/blob/17.11.0.002/ansible/vars.yml).
   > El ajuste del disco es el documentado en
   > [Disk sizing](https://supabase.com/docs/guides/platform/upgrading#disk-sizing): se dimensiona según la base,
   > sin anunciar eliminación de datos; el panel no muestra la capacidad final. **La parte del panel de V0 está
   > comprobada; esto no autoriza confirmar la actualización ni extraer datos.** Quedan la custodia y la prueba
   > de la frase, el destino de la copia, Docker y las capturas de configuración de Auth de §12.3.
2. **La autorización**, para el respaldo, la actualización y las comprobaciones, con la franja acordada.
3. **El respaldo que el dueño elija en §12.2.b**: el habitual de §5.1 **no** recupera el proyecto entero —deja fuera las
   cuentas de acceso, entre otras cosas— y la actualización no se deshace. El plan Free no tiene copias automáticas
   (I-024).
4. **La franja**: sin actividad del negocio —de madrugada en Bogotá—, **fuera de las horas del programador** (en Bogotá,
   22, 23, 0, 1, 7, 8, 10 y 11) y lejos de un recordatorio programado. Importa por **I-115**: mientras la API no responde,
   quien abra o recargue una pantalla pierde la sesión **en todos sus dispositivos** y lee «Tu cuenta está inactiva». La
   pausa de D-239 **no** lo evita, porque lo que se detiene es la propia API. Si antes se **publica** la corrección de
   I-115 —hecha en local, D-248, `DEPLOYMENT` §3.3.f, sin autorizar—, ese riesgo desaparece: quien abra una pantalla
   verá «Algo salió mal» y «Reintentar», y conservará su sesión.

   > **Actualizado el 2026-10-05.** D-248 está **publicado desde el 2026-10-02**: el cierre de sesión en todos los
   > dispositivos ya no ocurre. Lo que verá quien entre durante la caída, leído en el código (`lib/supabase/proxy.ts`,
   > `lib/auth/session.ts` y `@supabase/auth-js` 2.109):
   >
   > | Situación | Qué pasa |
   > |---|---|
   > | Abre o recarga una pantalla con Auth caído | El proxy no puede comprobar la sesión y lo lleva a `/login` **sin borrar nada**. Al volver el servicio, recargar `/login` lo devuelve a su panel sin escribir la contraseña |
   > | Su token venció y Auth responde con un fallo de red o un 500–504 o 520–530 | `auth-js` **conserva** la sesión (son los códigos que trata como pasajeros) |
   > | Su token venció y Auth responde con **otro** código | `auth-js` **borra la sesión de ese dispositivo** —no de todos— y tendrá que volver a entrar. Qué código devuelve la API durante una actualización **no está documentado** (la guía solo explica 540, pausado, y 544, tiempo agotado) |
   > | Intenta entrar | «Ocurrió un error. Intenta de nuevo.» |
   > | Responde Auth pero no la base | «Algo salió mal» y «Reintentar» (D-248); una acción, «No pudimos comprobar tu acceso…», sin guardar nada |
   >
   > La pausa de D-239 sigue sin servir aquí: lo que se detiene es la propia API. Por eso la franja tiene que ser una en
   > la que nadie use la aplicación; la propuesta, medida con la bitácora, está en §12.3.
5. **Nada más en curso**: ningún despliegue, migración ni pausa instalada.

### 12.2 Antes, en solo lectura (agente)

En una transacción `read only` (como `scripts/gate-db.ts`, `--production --project-ref zqwulwvkehjdbmshqytu`):

```sql
select application_name, min(backend_start)
  from pg_stat_activity where application_name like 'PostgREST%' group by 1;   -- hoy: PostgREST 14.5
select version(), pg_postmaster_start_time();
select max(version) from supabase_migrations.schema_migrations;                -- hoy: 0080
select jobid, schedule, active from cron.job order by jobid;                   -- se anota tal cual
select max(created_at) from public.audit_logs;                                 -- nadie operando en la franja
```

Además: `GET /auth/v1/health` con la clave publicable (hoy **v2.197.0**), `npm run verify:remote` en verde y la lista
de agrupaciones de `get_runtime_errors` de 7 días.

> **Desde el 2026-10-05 lo hace una orden**, `npx tsx build/i202/ventana.mts <etiqueta> --production --project-ref
> zqwulwvkehjdbmshqytu` (fuera de Git; guarda su JSON en `build/i202/`): estas consultas y `/auth/v1/health`, más cada
> trabajo de `cron` con su dueño, su base y sus corridas de los últimos 15 minutos, el Vault —cuántos secretos **se
> descifran**, sin leerlos—, los ajustes de cada rol (nombres y una huella, sin valores), las cuentas y los perfiles
> huérfanos, los disparadores de `auth.users`, Storage, la actividad de personas y los recordatorios que vencen. Si
> `build/` se perdiera, sus consultas son las de este apartado y las de §12.4. `get_runtime_errors` de 7 días se lee
> **por tramos** (§12.6).

### 12.2.a Qué cambiaría y qué puede afectarnos (leído el 2026-10-02)

El inventario de solo lectura (`build/i204-i115/inventario-actualizacion.mts`, solo recuentos y nombres) frente a lo que
la guía de Supabase dice que bloquea o complica una actualización:

| Comprobación | En producción | Qué significa |
|---|---|---|
| Tamaño de la base | **31 MB** | Supabase calcula la duración por el tamaño (≈100 Mbps de copia): segundos de datos; el resto es reiniciar servicios. La cifra exacta la da su estimación |
| Extensiones | `pg_cron` 1.6.4, `pg_net` 0.20.4, `pg_stat_statements` 1.11, `pg_trgm` 1.6, `pgcrypto` 1.3, `supabase_vault` 0.3.1, `uuid-ossp` 1.1 | Ninguna de las obsoletas en PG 17 (`plcoffee`, `plls`, `plv8`, `timescaledb`, `pgjwt`). Qué versión trae la imagen de destino lo dirán sus avisos |
| Tipos `reg*` en tablas | Solo `realtime.subscription` | Es un esquema de Supabase, no nuestro |
| Ranuras de replicación lógica | Ninguna | — |
| Roles propios | Ninguno | Nada que migrar de md5 |
| `cron.job_run_details` | 22.432 filas, 4,5 MB | Lejos de «extremadamente grande». Limpiarla es opcional |
| Objetos propios en esquemas internos | 2 vistas de `postgres` en `extensions` | Las de `pg_stat_statements`, como en cualquier proyecto |
| PostgREST 14.5 → 14.18 | `CHANGELOG` oficial | **Solo correcciones y registros**, ningún cambio incompatible. Dos nos benefician: 14.6 deja de filtrar nombres de tablas en las pistas de error, y 14.11 recupera solo el canal `LISTEN` —el que usa la pausa de publicación para recargar su configuración— |
| Postgres 17.6 → 17.6 (otra compilación) o 17.11 | Según el destino | Versión menor, mismo formato; el proceso es el mismo `pg_upgrade` en los dos casos |
| Auth | v2.197.0 | Se despliega aparte de la imagen, que fija 2.190.0: se mira después de actualizar, sin suponer nada |
| Lo nuestro que toca PostgREST | El gancho `pgrst.db_pre_request` de la pausa (D-239), `raise sqlstate 'PGRST'` y `request.jwt.claims` | Sin cambios entre 14.5 y 14.18. Se vuelve a probar con `pausa-publicacion.spec.ts` si se prueba la imagen en local |

**Probarlo en local antes de pedir la autorización** exige descargar las imágenes de destino: PostgREST 14.18
(`public.ecr.aws/supabase/postgrest:v14.18`, **≈ 6 MB** comprimidos) y, si se quiere también Postgres,
`public.ecr.aws/supabase/postgres:17.11.0.002` (**≈ 351 MB**). Descargar necesita el permiso del dueño.

### 12.2.a.1 Contrastado otra vez con las fuentes oficiales (2026-10-04)

Antes de pedir la autorización se volvió a leer lo publicado, sin ningún token ni acceso al dashboard. En producción, en
solo lectura el mismo día: **PostgREST 14.5** (conexión abierta desde el 2026-08-28), Postgres 17.6, `0080`, 3 trabajos
programados activos y sin pausa instalada: **nada se ha actualizado**.

| Pregunta | Lo que dicen las fuentes | Fuente |
|---|---|---|
| ¿Dónde está la corrección? | En **PostgREST 14.18** (2026-09-10), #5196: el reloj se lee en cada comprobación en vez de en una caché que algunos hilos veían atrasada. La primera tentativa (#5159, en 14.17) no bastó. También está en 16.3 y 16.4. **No existe 14.19** ni se ha informado el error después de 14.18 | `CHANGELOG` y etiquetas de `PostgREST/postgrest` |
| ¿Qué imagen la trae? | Las imágenes 17.6.1.178, 17.11.0.002 y la más nueva, **17.11.0.003** (2026-10-02), fijan PostgREST **14.18** y Auth 2.190.0 en su `ansible/vars.yml`. Cuál se ofrece a este proyecto solo lo ve el dueño (`target_upgrade_versions`) | `supabase/postgres` |
| ¿Hay parche automático? | **No.** El incidente `6q5902p2xd9f` se cerró el 2026-09-29 diciendo que los afectados pueden actualizar desde el dashboard; no hay ninguna nota posterior. «Restart project» no sirve: en agosto Supabase probó 14.17 en toda la flota y lo retiró | `status.supabase.com` |
| ¿Dónde está el botón? | **Settings → General**, «Upgrade project». Las versiones de los servicios solo se ven ahí si el proyecto puede actualizarse. La guía no limita el botón por plan; que este proyecto Free pueda usarlo **no está confirmado** | Guía «Upgrading» de Supabase |
| ¿Cómo es la operación? | Supabase **crea una instancia nueva, copia los datos y ejecuta `pg_upgrade`**: no es estrictamente «en el sitio». Si falla, vuelve la base original; si termina, **no hay vuelta atrás documentada**. La duración la estima el dashboard por el tamaño de la base (≈100 Mbps de copia) y el número de objetos | Guía «Upgrading» |
| ¿Qué se conserva? | La base entera viaja con `pg_upgrade` —`auth` incluido—. Los guiones oficiales de la actualización vuelven a crear `pg_cron` y reponen `cron.job`, y migran los secretos de Vault con su clave. La guía no lo enumera: es lo que hacen los guiones publicados | `supabase/postgres`, `pg_upgrade_scripts` |
| ¿Cómo se comprueba después? | `select distinct application_name from pg_stat_activity where usename = 'authenticator'` debe decir **`PostgREST 14.18`** o posterior: es el método que documenta PostgREST, y el de §12.4. La API de gestión da versiones de **imagen**, no la de PostgREST | `docs.postgrest.org` (connection pool) |
| Notas de Postgres 17.11 | Reconstruir índices `ltree` y `btree_gist` con NaN (este proyecto no usa ninguna de las dos extensiones), una corrección de PGP en `pgcrypto`, y que los estimadores de selectividad propios exigen superusuario (no tenemos) | Guía «Upgrading» |

**Un incidente distinto, todavía abierto, que no corrige esta actualización:** «Intermittent latency in Eastern US»
(`w91bvbjhqf0f`), desde el 2026-09-29 a las 16:26 UTC, en **vigilancia** —no resuelto— a la fecha: latencia en la puerta
de la API de Supabase para clientes del este de EE. UU., **servidores y funciones incluidos, sea cual sea la región del
proyecto**, sobre todo en horas pico de oficina (EDT). Las funciones de Vercel de Rifas corren en `iad1`, así que puede
alargar la espera del servidor; no la conexión del navegador (I-203). Ver I-190 e I-198.

### 12.2.a.2 Contrastado el 2026-10-05, antes de pedir la autorización

Producción solo leída (`build/i202/ventana.mts` y `preparacion-2026-10-05.mts`, fuera de Git: una transacción
`repeatable read read only` con el proyecto esperado comprobado) y fuentes públicas. Detalle en `TEST_RESULTS`,
«I-202: preparación final de la actualización de Supabase».

| Pregunta | Lo leído | Fuente |
|---|---|---|
| ¿Sigue sin actualizar? | **Sí**: PostgREST **14.5** (la misma conexión desde el 2026-08-28 16:52:36 UTC), Postgres 17.6 (arrancado el 2026-08-02), Auth **v2.197.0**, `0080`, sin pausa | `pg_stat_activity`, `/auth/v1/health` |
| ¿Hay una imagen más nueva? | **No** desde 17.11.0.003 (2026-10-02): después solo hay compilaciones de prueba (`pr-…`). 17.6.1.178, 17.11.0.002, 17.11.0.003 y la rama `develop` fijan **PostgREST 14.18** y **Auth 2.190.0** | `supabase/postgres`: publicaciones y `ansible/vars.yml` |
| ¿Cambian nuestras extensiones? | **No**: esas imágenes traen `pg_net` 0.20.4, `pg_cron` 1.6.4 y Vault 0.3.1, las mismas instaladas. Tras actualizar, la estructura no debería cambiar en nada: **cualquier** diferencia es una señal (§12.4) | `nix/ext/versions.json` de cada imagen |
| ¿Hay un PostgREST posterior? | **No** en la rama 14: entre 14.17 y 14.18 entran «fix: sporadic JWT issued at future failures» (#5233, la copia en la rama 14 de #5208, que cierra #5196) y la hora de los registros tras ratos sin uso. Ninguna incidencia abierta de `PGRST303` posterior | `PostgREST/postgrest` |
| ¿Qué añade la guía vigente? | (1) Al terminar bien, Supabase toma un **`pg_basebackup`** y solo entonces devuelve el proyecto: es parte de la caída. (2) «Free projects will move to the latest minor version when their paused project is restored»: otra vía, no un sustituto (§12.0). (3) Para bases pequeñas recomienda un respaldo lógico con `pg_dump`, que es §12.2.c. (4) Cuatro avisos al pasar a 17.11 | Guía «Upgrading» |
| ¿Nos afectan los avisos de 17.11? | **No**: 0 operadores con estimador de selectividad propio; ni `ltree`, ni `btree_gist`, ni `pg_graphql` instalados; 0 funciones de `public` con cifrado PGP | Catálogo, solo lectura |
| ¿Qué enseña el panel antes de confirmar? | Lo que da la elegibilidad de la API de gestión (`GET /v1/projects/{ref}/upgrade/eligibility`, en Beta; permisos `project_admin_read` y `database_read`): versión actual y de destino, `duration_estimate_hours`, objetos que se eliminarían, extensiones sin soporte, objetos propios en esquemas internos y **cuatro tipos de aviso** —`pg_graphql_introspection_change`, `ltree_reindex_required`, `operator_estimator_gate` y `btree_gist_nan_reindex`—, ninguno aplicable aquí. El estado de la operación avanza de `0_requested` a `10_completed_post_physical_backup` (`…/upgrade/status`) | Especificación pública de la API de gestión |
| ¿Cuánto dura? | **Sin medir en este proyecto.** La guía no da cifras: copia a ≈ 100 Mbps (31 MB, segundos), más arrancar la instancia nueva, `pg_upgrade` y el `pg_basebackup`. La única cifra oficial, «around 15 minutes» para bases pequeñas, es del aviso de la actualización **mayor** 14→17 (2026-05-12), con el mismo proceso. Manda la estimación del panel | Changelog de Supabase |
| ¿Qué devuelve la API durante la caída? | **No está documentado**: la página de códigos solo explica 540 (pausado), 544 (tiempo agotado) y 546. Qué cambia para una sesión, en §12.1.4 | «HTTP status codes» |
| ¿Puede leer la opción A las cuentas en el alojado? | **Sí, por metadatos y sin leer una fila**: `auth.users`, `auth.identities` y `auth.mfa_factors` tienen RLS activada y ninguna política, y `postgres` —no es superusuario— tiene **`BYPASSRLS`** y `SELECT`. Para restaurar, tiene `INSERT`, `UPDATE` y `DELETE` en las tres y puede fijar `session_replication_role` (es miembro de `supabase_privileged_role`, y supautils lo permite) | `pg_roles`, `has_table_privilege`, `pg_settings` |
| ¿Sobrevive el Vault? | Hoy hay **2** secretos y **los 2 se descifran** dentro de la base (un recuento, sin leer su valor). Después tiene que dar lo mismo: si la clave no viajara, el recuento bajaría | `vault.decrypted_secrets` |
| Estado de Supabase | `6q5902p2xd9f`, resuelto el 2026-09-29 («upgrade from the dashboard»). `w91bvbjhqf0f`, latencia en el este de EE. UU. (API Gateway), **abierto** en «identified», sin nota desde el 2026-10-02 21:06 UTC: afecta a horas pico de oficina en EE. UU., no a la madrugada de §12.3. Programado: la página de estado cambia de plataforma el **2026-10-07, 15:00–17:00 UTC**; la dirección se mantiene | `status.supabase.com` |

### 12.2.b Lo que cubre el respaldo, y cómo quedan protegidas las cuentas

La actualización es un `pg_upgrade` **en el sitio**: conserva todos los esquemas —`auth`, `cron`, `vault`,
`supabase_migrations`— y, si falla, Supabase vuelve a levantar la base original. El respaldo es para lo que queda: que
termine «bien» y algo esté mal, sin posibilidad de deshacerla. **El respaldo habitual de §5.1 no es una recuperación
completa del proyecto**, y se dice así:

> **Precisado el 2026-10-04 (§12.2.a.1).** No es estrictamente «en el sitio»: Supabase crea una instancia nueva, copia
> los datos y ejecuta `pg_upgrade`. Lo demás se mantiene —se conservan los esquemas, la base original vuelve si falla y
> no hay vuelta atrás si termina—. Y el plan **Pro** no es por sí solo una recuperación completa: sus copias diarias son
> de la base entera, pero **excluyen los archivos de Storage** —este proyecto tiene 0— y las contraseñas de roles
> propios —no tiene—, y la configuración de Auth del panel, las variables de Vercel y el código siguen viviendo fuera de
> la base.

| Recurso | En producción | ¿En el respaldo de §5.1? | Cómo se protege o se rehace |
|---|---|---|---|
| Datos del negocio (`public`) | — | **Sí** (`data.sql`) | §5.1 |
| Estructura, extensiones y roles | — | **Sí** (`schema.sql`, `roles.sql`) | §5.1 |
| **Cuentas de acceso** (`auth.users`, `auth.identities`) | **7** cuentas, 7 identidades por correo, 0 factores MFA | **No**, a propósito: llevan contraseñas cifradas y tokens | Ver las opciones de abajo. Sin ellas, restaurar `public` ni siquiera recupera los perfiles: `profiles.id` apunta a `auth.users.id` |
| Sesiones abiertas | 3 (el 2026-10-05, **4**, de las 4 personas que entraron en 7 días) | No | Si se pierden, cada persona vuelve a entrar con su contraseña |
| Historial de migraciones (`supabase_migrations.schema_migrations`) | 80, hasta `0080` | No | Tras restaurar, marcarlas aplicadas (`supabase migration repair --status applied`) |
| Trabajos programados (`cron.job`) | 3 | No (son datos de `cron`) | Los crean las migraciones `0052` y `0054` |
| Secretos de Vault | 2, contados sin leerlos: los del despachador de avisos, que `0054` llama `push_dispatch_url` y `push_dispatch_secret` | No | Se vuelven a crear con `DEPLOYMENT` (despachador de avisos): la URL es la del dominio y el secreto vive en Vercel como `PUSH_DISPATCH_SECRET` |
| Configuración de Auth (URL del sitio, redirecciones, plantillas, correo, límites) | En el dashboard | No | El dueño la anota antes de actualizar |
| Claves de la API y de firma | Del proyecto | No | La actualización no las cambia; las del despliegue viven en Vercel |
| Storage | 0 buckets | — | Nada que proteger |

**Las cuentas**, tres opciones que decide el dueño:

* **A — Un volcado temporal y cifrado que incluya `auth`** (usuarios e identidades; sin sesiones, tokens de refresco ni
  flujos), además del de §5.1: cifrado con una frase que solo guarda el dueño, fuera del repositorio y fuera de este
  equipo, y **destruido** al cerrar la verificación de §12.6. Permite restaurar las 7 cuentas con sus mismos
  identificadores y contraseñas. Es una **excepción** a la regla de §5.1 de no guardar `auth`, y por eso necesita su
  decisión expresa. **Preparada y ensayada en local en §12.2.c**, sin extraer nada de producción.
* **B — Pasar a Pro** antes de actualizar, que trae copias automáticas de todo el proyecto (I-024). Tiene coste.
* **C — Asumir el riesgo** con el respaldo de §5.1: si hiciera falta restaurar, las 7 personas tendrían que volver a
  ser invitadas, y los perfiles, reconstruidos a mano para casar con las cuentas nuevas. Es la opción más barata y la de
  peor recuperación.

> **La recomendación, revisada el 2026-10-05: A.** Es la única que recupera las 7 cuentas con sus mismas contraseñas sin
> invitar a nadie y sin cambiar de plan; su procedimiento está ensayado en local y su permiso de lectura, comprobado en el
> alojado (§12.2.a.2). B tiene coste, es un cambio de plan —no autorizado— y su copia diaria puede llegar con horas de
> retraso respecto a la ventana; C deja sin salida a las cuentas. **Lo que ninguna cubre**: la configuración de Auth del
> panel, las variables de Vercel y el código viven fuera de la base (§12.2.c los aparta), y una restauración **en el
> proyecto alojado** no se ha ensayado nunca: todo ensayo fue en local.

### 12.2.c La opción A, preparada y ensayada en local — **AUTORIZADA, SIN EJECUTAR en producción**

El dueño pidió prepararla el 2026-10-02 **sin extraer todavía nada de Auth de producción**. Lo que sigue es el
procedimiento concreto y sus límites; se ejecuta solo con su autorización expresa, y lo ejecuta **él**, en su terminal.

> **Autorización vigente, 2026-10-05, 17:03 UTC.** Ante la petición de autorizar el respaldo cifrado de los datos y
> las cuentas, su restauración de prueba solo en local y la eliminación de esa copia al terminar, el dueño respondió
> **«1-Autorizo; 2-usb»**. La opción A queda autorizada para el ensayo E y el respaldo previo W2, con copia en **USB**.
> No volver a pedir esa autorización ni la elección de custodia. Falta identificar la unidad/carpeta concreta,
> completar la frase y su prueba y las capturas de Auth. Se conserva el procedimiento y la custodia: el dueño
> introduce la frase; el agente no lee el contenido del respaldo. Esto no autoriza restaurar en el proyecto alojado.
> El dueño pidió continuar **con Claude**, mediante un prompt de relevo; Codex no ejecutó ninguna extracción.

| Pieza | Cómo |
|---|---|
| Qué cubre | Lo de §5.1 —roles, esquema y datos de `public`— **y las cuentas**: `auth.users`, `auth.identities` y `auth.mfa_factors`, solo datos, con la lista exacta de tablas (`pg_dump --table`), que no se amplía sola si Auth añade tablas. Se restauran con los disparadores desactivados (`session_replication_role = replica`), para que `on_auth_user_created` no cree perfiles repetidos |
| Lo que deja fuera, a propósito | Sesiones, tokens de refresco, `mfa_amr_claims`, `flow_state`, `one_time_tokens` y el registro de auditoría de Auth: no hacen falta para entrar y son lo más delicado. Después de restaurar en otro proyecto, cada persona vuelve a entrar **con su misma contraseña**; no hay que invitar a nadie |
| Los demás recursos | **Historial de migraciones**: lo da el repositorio (80, hasta `0080`), y en un proyecto nuevo se aplica con las migraciones. **`cron.job`**: lo crean `0052` y `0054`. **Vault**: no se respalda —está cifrado con la clave del proyecto y no sirve en otro—; sus 2 secretos se vuelven a crear con la URL del despachador y `PUSH_DISPATCH_SECRET` de Vercel. **La configuración de Auth** (URL del sitio, redirecciones, plantillas, SMTP y límites): el dueño la anota del panel, **sin** la contraseña del SMTP, y la nota viaja dentro del mismo paquete cifrado. **Claves de la API y de firma**: no cambian con la actualización; en un proyecto nuevo serían otras y habría que cambiarlas en Vercel. **Storage**: 0 buckets |
| Cifrado | `gpg --symmetric --cipher-algo AES256` (GnuPG 2.4, el de Git para Windows), con frase de paso. El volcado de las cuentas va **por una tubería** de `pg_dump` a `gpg`: nunca existe en claro en el disco. Los tres archivos de §5.1 se empaquetan, se cifran igual y su copia en claro se borra al momento |
| La frase de paso (custodia) | La genera el dueño con su gestor de contraseñas —24 caracteres aleatorios, o 6 palabras— y la guarda **solo ahí**; si quiere, también en papel, en un lugar cerrado. La escribe él cuando `gpg` la pide. **El agente nunca la ve**: no va al repositorio, ni a un chat, ni a un archivo. Sin ella el respaldo no sirve; con ella y el archivo, alguien podría atacar fuera de línea los hashes de las contraseñas: por eso el plazo es corto |
| Dónde se guarda | **Fuera de este equipo**: una memoria USB o una carpeta **no compartida** del almacenamiento en la nube del dueño, con su `sha256` anotado para comprobar después que la copia no cambió. Ninguna copia en el repositorio ni en `build/` |
| Quién lo hace | El dueño, en su terminal, con las órdenes de abajo. El agente prepara las órdenes y comprueba en solo lectura los recuentos de producción (§12.4); nunca ve el contenido |
| Prueba de restauración | Antes de actualizar, en la pila **local** —nunca en el proyecto—: base nueva (`db:reset` sin siembra), `public` con `restore-backup.ts` (§5.2, con la pausa local instalada y cerrada) y después las cuentas; comprobar que los recuentos son los de producción, que no queda un perfil sin cuenta ni una cuenta sin perfil, que el dueño entra **en esa copia local** con su contraseña de siempre y que una cuenta nueva nace con su perfil; y al terminar, `db:reset` + `seed:local`, que borran la copia. Las columnas de Auth de producción y las de la pila local son **las mismas 57** (comparadas el 2026-10-02 en solo lectura, solo nombres); si un día difieren, la prueba se hace con la imagen de Auth de producción |
| Cuánto se guarda | Desde el respaldo hasta cerrar §12.4 y la observación de 14 días de §12.6, **como mucho 15 días** después de la actualización. Después se borra del almacenamiento —también de la papelera—, se elimina la frase del gestor y se anota la fecha aquí. Si la actualización se retrasa más de 7 días, el respaldo se rehace justo antes |

**Las órdenes** (en la terminal del dueño, desde `Rifas`, con `SUPABASE_DB_URL` cargada como en §5.1; `<DESTINO>` es la
memoria USB o la carpeta de la nube, **fuera** del repositorio). *Son las ensayadas el 2026-10-02; desde el 2026-10-05
las sustituyen las de §12.2.c.1, que toman `public` con `take-backup.ts` (D-250) y su manifiesto:*

```bash
# 1. Lo de §5.1, a una carpeta temporal fuera del repositorio; se empaqueta, se cifra y se borra en claro.
TMP=$(mktemp -d)
npx supabase db dump -f "$TMP/roles.sql" --role-only --db-url "$SUPABASE_DB_URL"
npx supabase db dump -f "$TMP/schema.sql" --db-url "$SUPABASE_DB_URL"
npx supabase db dump -f "$TMP/data.sql" --schema public --data-only --db-url "$SUPABASE_DB_URL"
grep -cE '"auth"[[:space:]]*\.' "$TMP/data.sql"   # debe imprimir 0
cp "<NOTA-CONFIGURACION-AUTH>.txt" "$TMP/configuracion-auth.txt"
tar -C "$TMP" -cf - . | gpg --symmetric --cipher-algo AES256 -o "<DESTINO>/respaldo-5-1-$(date -u +%Y%m%d).tar.gpg"
rm -rf "$TMP"
# 2. Las cuentas: del volcado al cifrado, sin pasar por el disco.
{ echo "SET session_replication_role = replica;"
  docker run --rm public.ecr.aws/supabase/postgres:17.6.1.156 pg_dump "$SUPABASE_DB_URL" --data-only \
    --quote-all-identifier --role postgres --table auth.users --table auth.identities --table auth.mfa_factors \
    --column-inserts --rows-per-insert 100000 | sed -E 's/^\\(un)?restrict .*$/-- &/'
  echo "RESET ALL;"; } | gpg --symmetric --cipher-algo AES256 -o "<DESTINO>/cuentas-$(date -u +%Y%m%d).sql.gpg"
# 3. La huella de los dos archivos, para comprobar las copias.
sha256sum "<DESTINO>"/*.gpg
```

**Límites que siguen**:

* Es **una foto**: lo de después —una cuenta nueva, un cambio de contraseña, una venta— no está. Restaurando en el mismo
  proyecto, §10.7 lista lo escrito después.
* Solo cubre lo que se puede rehacer: si el proyecto entero se perdiera, el proyecto nuevo tendría otras claves, otra
  URL y Vault vacío, y Vercel tendría que cambiar sus variables.
* La frase la pide `gpg` en la terminal del dueño; el ensayo usó una frase **sintética** en un archivo, que es lo único
  que no se ensayó igual.
* Es una **excepción** a la regla de §5.1 de no guardar `auth`, solo para esta actualización y con su plazo.

**Ensayado en local** el 2026-10-02 con los datos sintéticos de la siembra (`build/respaldo-opcion-a/`, fuera de Git):

| Paso | Resultado |
|---|---|
| El respaldo de §5.1, empaquetado y cifrado | ✅ 0 nombres `"auth".` en `data.sql` |
| Las cuentas, del volcado al cifrado | ✅ Solo `auth.users` y `auth.identities` (`mfa_factors`, vacía); **0** líneas de sesiones, tokens de refresco, flujos o auditoría; con otra frase **no** se descifra |
| Una base nueva | `db:reset` sin siembra: 0 cuentas y 0 filas en `public` |
| Restaurar | `restore-backup.ts` (§5.2, con la pausa local instalada y cerrada) terminó en «RESTAURADO»; las cuentas, sin un error |
| Comprobar | **Iguales** al origen en todo lo contado —cuentas, identidades, perfiles, membresías, clientes, boletas y pagos— y en la **huella** de cuentas e identidades (identificador, hash de la contraseña y correo); 0 perfiles sin cuenta y 0 cuentas sin perfil; **las 4 cuentas de la siembra entran con su contraseña de antes**; una cuenta nueva nace con su perfil y su cambio de correo llega a `profiles`, y se borra |
| Al terminar | `db:reset` + `seed:local`; las copias cifradas del ensayo y su frase sintética, **borradas** |

Dos cosas salieron por el camino, ninguna del procedimiento: `postgres` no puede fijar en un rol un parámetro inventado
(`app.*`), y el comprobador de cuentas necesitaba el transporte `ws` en Node 20, como `scripts/seed.ts`. Detalle en
`TEST_RESULTS`, «Opción A del respaldo, ensayada en local».

#### 12.2.c.1 Las órdenes vigentes (2026-10-05) — **sin ejecutar con datos reales**

Lo que cambia respecto a las de arriba: `public` lo toma **`take-backup.ts`** (D-250), que se detiene ante el primer
fallo, comprueba los tres archivos con la regla de la restauración y deja `manifiesto.json` —huellas y filas por tabla,
ningún dato de nadie— **dentro** del paquete cifrado; `restore-backup.ts` lo comprueba antes de cargar y al terminar.
Las cuentas, igual que el 2026-10-02. Se añaden la comprobación sin escribir nada en claro y la prueba de restauración.

| Antes de empezar | Cómo se comprueba |
|---|---|
| Docker Desktop abierto | `docker version` responde también el servidor. La imagen del volcado de cuentas, `public.ecr.aws/supabase/postgres:17.6.1.156`, es la que usa la CLI 2.111.0 del proyecto para la pila local, así que **debería** estar ya descargada (el 2026-10-05 no se pudo listar: Docker estaba apagado). `docker images` lo confirma en V0; si no estuviera, descargarla (≈ 350 MB) necesita permiso y se hace antes, nunca en la franja |
| La frase, probada | Con una frase **de prueba**, no la de verdad: `echo prueba \| gpg --symmetric --cipher-algo AES256 -o "$HOME/prueba-gpg.gpg" && gpg --decrypt "$HOME/prueba-gpg.gpg" && rm "$HOME/prueba-gpg.gpg"` tiene que pedirla en una **ventana de Windows** (el `pinentry` de Git para Windows) e imprimir `prueba`. Es lo único que el ensayo no hizo igual |
| El destino | La memoria USB o la carpeta privada de la nube, conectada, **fuera** del repositorio |
| La pila local, para la prueba | Ningún rango reservado por Windows sobre 54321–54327: `netsh interface ipv4 show excludedportrange protocol=tcp` (si lo hay, se reinicia `winnat` como administrador; ver `TEST_RESULTS`, 2026-10-04) |

**El respaldo** (terminal del dueño, Git Bash, desde `Rifas`; cada paso solo si el anterior terminó bien):

```bash
set -o pipefail
export SUPABASE_DB_URL=...            # la línea de §5.1 que la lee de .env.local, sin dotenv
DESTINO="<DESTINO>"; SELLO=$(date -u +%Y%m%dT%H%MZ); TMP=$(mktemp -d)
# 1. public, con su manifiesto. Tiene que terminar en COMPLETO; si no: rm -rf "$TMP" y se avisa al agente.
npx tsx scripts/take-backup.ts "$TMP/respaldo" --production --project-ref zqwulwvkehjdbmshqytu
# 2. Las capturas de la configuración de Auth (§12.3, V0) junto al respaldo, y todo cifrado; después, nada en claro.
mkdir "$TMP/configuracion-auth" && cp <CAPTURAS> "$TMP/configuracion-auth/"
tar -C "$TMP" -cf - respaldo configuracion-auth | gpg --symmetric --cipher-algo AES256 -o "$DESTINO/respaldo-public-$SELLO.tar.gpg" && rm -rf "$TMP"
# 3. Las cuentas: del volcado al cifrado, sin pasar por el disco.
{ echo "SET session_replication_role = replica;"
  docker run --rm public.ecr.aws/supabase/postgres:17.6.1.156 pg_dump "$SUPABASE_DB_URL" --data-only \
    --quote-all-identifier --role postgres --table auth.users --table auth.identities --table auth.mfa_factors \
    --column-inserts --rows-per-insert 100000 | sed -E 's/^\\(un)?restrict .*$/-- &/'
  echo "RESET ALL;"; } | gpg --symmetric --cipher-algo AES256 -o "$DESTINO/cuentas-$SELLO.sql.gpg"
# 4. Comprobar sin escribir nada en claro, anotar la huella y que gpg olvide la frase.
gpg --decrypt "$DESTINO/respaldo-public-$SELLO.tar.gpg" | tar -tvf -
gpg --decrypt "$DESTINO/cuentas-$SELLO.sql.gpg" | grep -oE '^INSERT INTO "auth"\."[a-z_]+"' | sort | uniq -c
gpg --decrypt "$DESTINO/cuentas-$SELLO.sql.gpg" | grep -cE '"auth"\."(sessions|refresh_tokens|flow_state|one_time_tokens|audit_log_entries|mfa_amr_claims)"'
(cd "$DESTINO" && sha256sum "respaldo-public-$SELLO.tar.gpg" "cuentas-$SELLO.sql.gpg" | tee "sha256-$SELLO.txt")
gpgconf --reload gpg-agent
```

Lo que se espera: el paso 1 dice **COMPLETO** con sus recuentos; la lista del paquete trae `respaldo/roles.sql`,
`schema.sql`, `data.sql`, `manifiesto.json` y las capturas; el volcado de cuentas, un `INSERT` en `"auth"."users"` y otro
en `"auth"."identities"` (`mfa_factors` está vacía) y **0** líneas de sesiones, tokens, flujos o auditoría. Un volcado
de cuentas que falle deja un archivo cifrado casi vacío: por eso el paso 4 no se salta. **Un límite que sigue:**
`public` pasa en claro unos segundos por la carpeta temporal del usuario y se borra con `rm`, sin borrado seguro —como
el respaldo de siempre de §5.1—; las cuentas no existen nunca en claro en el disco.

**La prueba de restauración**, con datos reales y **solo en la pila local** (nunca contra el proyecto). La hace el dueño
en su terminal —es quien escribe la frase—; el agente solo cuenta, con `ventana.mts --local`, y crea y borra una cuenta
de prueba:

```bash
npx supabase start && npm run db:reset              # base nueva, SIN siembra
# postgres no puede escribir en cron.job («permission denied for table job», visto el 2026-10-05): cron.alter_job
docker exec supabase_db_Rifas psql -U postgres -d postgres -qc "select cron.alter_job(jobid, active := false) from cron.job where jobname in ('payment-reminders-due', 'push-dispatch-wake')"
TMP=$(mktemp -d) && gpg --decrypt "$DESTINO/respaldo-public-$SELLO.tar.gpg" | tar -C "$TMP" -xf -
npx tsx scripts/maintenance-pause.ts instalar --local && npx tsx scripts/maintenance-pause.ts cerrar --local && npx tsx scripts/restore-backup.ts "$TMP/respaldo" --local
gpg --decrypt "$DESTINO/cuentas-$SELLO.sql.gpg" | docker exec -i supabase_db_Rifas psql -U postgres -d postgres -v ON_ERROR_STOP=1 -q
docker exec supabase_db_Rifas psql -U postgres -d postgres -qc "update pausa.estado set cerrada = false, permitidos = '{}' where id = 1" && npx tsx scripts/maintenance-pause.ts retirar --local
rm -rf "$TMP"
```

| Comprobación | Quién | Se espera |
|---|---|---|
| `restore-backup.ts` | Dueño | «RESTAURADO» y las filas de cada tabla iguales a las del manifiesto |
| `npx tsx build/i202/ventana.mts copia-local --local` | Agente | 7 usuarios, 7 identidades, 0 factores, 7 perfiles, 0 huérfanos y los 2 disparadores de `auth.users` |
| `npx tsx build/i202/comprobar-cuenta-nueva.mts` | Agente | Una cuenta **de prueba** nace con su perfil, su correo nuevo llega a `profiles` y se borra. **Nunca** `build/respaldo-opcion-a/comprobar-cuentas.mts` sobre una copia real: probaría la contraseña de la siembra contra cuentas que usan vendedores reales |
| `npm run dev:local` y entrar en `http://localhost:3000` | Dueño, con **su** contraseña | Su panel, con sus datos |
| Al terminar: `npm run db:reset && npm run seed:local` | Dueño o agente | La copia real desaparece de la pila local |

**Qué está ensayado y qué no** (2026-10-05):

| Pieza | Estado |
|---|---|
| `take-backup.ts`, su manifiesto y `restore-backup.ts` comprobándolo | Ensayado en local con datos sintéticos (D-250) |
| Cifrar con `gpg`, volcar las cuentas por una tubería, restaurarlas sin disparadores y entrar con la contraseña de antes | Ensayado en local con datos sintéticos y la frase en un archivo (2026-10-02) |
| Que `postgres` pueda leer las cuentas en el alojado pese a su RLS | **Comprobado por metadatos**, sin leer una fila (§12.2.a.2) |
| La frase escrita a mano en el diálogo de Windows | **Sin probar**: 2 minutos con datos de prueba (arriba) |
| `docker run … pg_dump` contra el *pooler* de producción, y todo lo anterior con datos reales | **Sin probar**: es el paso E de §12.3 |
| La copia fuera del equipo, su huella y su borrado al terminar el plazo | **Sin hacer**: el destino lo decide el dueño |
| Restaurar en el proyecto alojado | **Nunca ensayado**. Solo con autorización expresa (§5.2) |

### 12.3 La intervención — propuesta del 2026-10-05, **sin autorizar**

*Sustituye a la lista de cuatro pasos del 2026-10-02, que cabe entera en W2 y W4.*

**Quién.** El **dueño** hace todo lo que toca el panel de Supabase, la frase de paso y las copias, y lo que necesita su
sesión. El **agente** solo lee —la base en transacciones de solo lectura, Vercel con su conector, las fuentes
públicas—, prepara las órdenes y anota; nunca ve la frase ni el contenido de un respaldo. **Nada más ese día**: ningún
despliegue, migración, pausa ni empuje a `main`.

**La franja, medida** con la bitácora de los 28 días anteriores al 2026-10-05 (acciones de personas por hora de Bogotá)
y el programador. Los turnos del sincronizador de Vercel pueden caer en cualquier minuto de su hora (plan Hobby):

| Hora de Bogotá | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Acciones de personas | 23 | 43 | **0** | **0** | 3 | 5 | 71 | 156 |
| Pagos registrados | 9 | 33 | **0** | **0** | 0 | 5 | 4 | 4 |
| Programador | Sincronizador | Sincronizador | — | Limpieza de `cron` (3:17) | — | — | — | Sincronizador |

Los 2 recordatorios activos suenan los viernes a las 16:15 y los sábados a las 18:50; uno que cayera en la caída se
avisaría al volver si el atraso no pasa de 2 h (BR-S11).

| | Franja (Bogotá) | En UTC | Por qué |
|---|---|---|---|
| **A, recomendada** | **2:00–3:30** de una madrugada entre semana | 07:00–08:30 | 0 acciones y 0 pagos en 28 días; ningún turno del sincronizador entre las 2:00 y las 6:59. La limpieza de las 3:17 no estorba: si coincide con la caída, ese día no corre |
| B | 4:00–5:30 | 09:00–10:30 | 3 y 5 acciones en 28 días. Termina antes de las 6:00: el sábado a esa hora ya hay movimiento (41 acciones) |

> **Franja elegida por el dueño, 2026-10-05:** «La franja puede hacerse ya mismo, no se está utilizando en este
> momento el proyecto». Se prepara la intervención en esta sesión, en lugar de las franjas propuestas A/B. La
> lectura de las **11:56 de Bogotá** confirmó **0** acciones de personas en 15 min, **0** solicitudes de la API en
> curso y ningún recordatorio que venza en 3 h; `verify:remote`, **58/58**. El sincronizador de Vercel aún puede
> ejecutarse en la hora 11 (Hobby); desde las 12:00 queda fuera de sus horas hasta las 22:00. La actividad y las
> demás condiciones de W1 se comprueban de nuevo justo antes de actualizar, después del respaldo y el ensayo.
> **Elegir la franja no autoriza extraer cuentas y datos reales.** Siguen pendientes la autorización de la opción
> A, la custodia y el resto de V0. E se hará en esta sesión antes de W4, sin omitir su restauración local ni su
> limpieza; hasta que eso pase, el botón de confirmación espera. Docker y la imagen 17.6.1.156 ya están disponibles;
> el detalle de la preparación y las lecturas está en `TEST_RESULTS`, «I-202: franja actual elegida…».

> **Después, a las 17:03 UTC:** el dueño autorizó la opción A y eligió USB (§12.2.c). La franja actual permanece
> elegida y se continúa con Claude. Las frases anteriores sobre autorización pendiente son el estado previo a esa
> respuesta; el respaldo y el ensayo aún no se han ejecutado. La comprobación de las 11:56 no reemplaza W1/W3 justo
> antes del botón, que pulsa el dueño después de superar las puertas.

**Cuánto dura** (estimaciones; **nada medido en este proyecto**): V0, 15 min, días antes; E, unos 45 min la tarde
anterior; en la franja, W1–W3 unos 25 min, W4 lo que estime el panel —referencia oficial, «around 15 minutes» para bases
pequeñas, de otra actualización con el mismo proceso (§12.2.a.2)— y W5–W6 unos 20 min. Se reserva **hora y media**.

| Paso | Cuándo | Quién | Qué | Sigue si… | Se detiene si… |
|---|---|---|---|---|---|
| **V0** | Días antes | Dueño | En **Settings → General**, sin pulsar nada: versión actual, destino ofrecido, duración estimada y avisos. La frase, creada en su gestor y **probada** con datos de prueba (§12.2.c.1). El destino de la copia. Con Docker abierto, `docker images` lista `public.ecr.aws/supabase/postgres:17.6.1.156`. Capturas de la configuración de Auth —Authentication: URL Configuration, Emails y SMTP **sin** contraseña, Rate Limits y Sessions, y la duración del JWT— | El destino trae PostgREST ≥ 14.18 (17.6.1.178 o posterior, 17.11.0.002 o .003, u otra cuyo `ansible/vars.yml` lo diga); ningún aviso, objeto que se elimine ni extensión sin soporte —como mucho, las 2 vistas de `pg_stat_statements` en `extensions`, que son de Supabase—; estimación de 1 h o menos | No hay «Upgrade project», el destino trae PostgREST < 14.18 o aparece otro aviso: no se programa nada y se pasa al borrador de soporte, con autorización |
| **E** | La tarde anterior, entre las 12:00 y las 21:00 | Dueño; el agente cuenta | El respaldo de §12.2.c.1 **con datos reales** y su prueba de restauración en local; al terminar, la copia local se borra. Los archivos de E se borran cuando W2 quede comprobado | COMPLETO, «RESTAURADO» con las filas del manifiesto, 7/7/0 cuentas, 0 huérfanos, la cuenta de prueba nace con su perfil y el dueño entra en su copia | Cualquier paso en rojo: se corrige y se repite otro día. **Sin un respaldo restaurable no se actualiza** |
| **W1** | Al empezar la franja | Agente | `ventana.mts antes`; la base de I-202 por tramos (§12.6); `status.supabase.com`; ningún despliegue en curso | 0 acciones de personas en 15 min y 0 peticiones en curso; PostgREST todavía 14.5; ningún incidente **nuevo** de base de datos, API o ciclo de vida de proyectos (el de latencia del este de EE. UU. no cuenta: es de horas pico) | Actividad, un incidente nuevo, un despliegue o cualquier diferencia con la línea base: se aplaza |
| W1b | Opcional | Dueño | La prueba guiada «antes» (§12.6): 3 intentos | — | — |
| **W2** | — | Dueño | El respaldo de §12.2.c.1, los cuatro pasos, y su copia fuera del equipo | Lo mismo que en E: COMPLETO, el paquete y las cuentas como se espera, huellas anotadas | Cualquier diferencia: no se actualiza |
| **W3** | Justo antes de W4 | Agente | `npx tsx scripts/gate-snapshot.ts antes-actualizacion --production --project-ref zqwulwvkehjdbmshqytu` (13 s en el ensayo) | Foto completa | — |
| **W4** | — | Dueño | **Settings → General → «Upgrade project»**, con el destino de V0. Anota la hora de inicio, la estimación y lo que diga la página | La página avanza | Si muestra algo distinto de V0 —otro destino, un aviso nuevo—, **no confirma** |
| W4 en curso | Mientras dura | Agente | `/auth/v1/health` cada pocos minutos, con la hora; nada más | — | §12.5 |
| **W5** | Cuando el dueño avise | Agente | §12.4 | Todo como se espera | §12.5 |
| **W6** | Después de W5 | Dueño | Con su sesión: panel y «Mis boletas», sin registrar nada; la prueba guiada «después» (§12.6). Si los registros de Supabase lo permiten, la consulta de los 401 | — | — |

**Avisar a los vendedores** lo decide el dueño: en esa franja la bitácora no tiene a nadie. Si avisa, con sus palabras y
sin prometer una hora de vuelta, del estilo de la pausa de publicación (D-239): «Esta madrugada, entre las 2:00 y las
3:30, Rifas no va a funcionar mientras lo actualizamos. Lo que ya registraste sigue guardado.»

### 12.4 Después, en solo lectura (agente) y con la sesión del dueño

| Comprobación | Se espera |
|---|---|
| `application_name` de PostgREST | **14.18 o posterior** (o la versión corregida que indique Supabase). Si sigue en 14.5, **I-202 no está corregida**, aunque la página diga que terminó |
| Postgres, migraciones y `cron.job` | Las migraciones, igual (`0080`); los trabajos del programador, los mismos y activos |
| Extensiones y Vault | Las mismas extensiones (las versiones pueden subir: se anotan); 2 secretos en Vault, contados y sin leer su valor |
| Cuentas | 7 en `auth.users`; nadie tuvo que volver a entrar salvo por el reinicio |
| `/auth/v1/health`, `verify:remote`, `/login` | Responde; todo en verde; 200 |
| `get_runtime_errors` desde la franja | Ninguna agrupación nueva |
| El dueño, con su sesión de vendedor | Panel y «Mis boletas» se abren; **ningún** movimiento contable |

> **Ampliado el 2026-10-05.** Las mismas comprobaciones, con las herramientas que ya existen y el resultado exacto que
> se espera. Todas en solo lectura; las órdenes, contra `--production --project-ref zqwulwvkehjdbmshqytu`. La línea
> base de `ventana.mts` del 2026-10-05 dice lo de la columna «Se espera»; el ensayo de las dos fotos seguidas, el mismo
> día, dio estructura `{}` y CONTINUAR con 0 filas.
>
> | Qué protege | Cómo (agente) | Se espera |
> |---|---|---|
> | La corrección | `npx tsx build/i202/ventana.mts despues --production --project-ref zqwulwvkehjdbmshqytu` (en W1, la misma con `antes`) | PostgREST **≥ 14.18**. Postgres 17.x y Auth en 200: sus versiones se anotan —la imagen fija Auth 2.190.0 y hoy hay 2.197.0; Supabase lo despliega aparte— |
> | Historial de migraciones y pausa | La misma | 80, `0080`; sin esquema `pausa` ni gancho |
> | Estructura, permisos y funciones | `npx tsx scripts/gate-snapshot.ts despues-actualizacion --production --project-ref zqwulwvkehjdbmshqytu --base <foto de W3>` y `npx tsx scripts/gate-compare.ts <foto de W3> <foto de después> --structure-only` | **`{}`**: ninguna categoría cambia —tablas, RLS y ACL, columnas, restricciones, índices, disparadores, políticas, funciones con la huella de su cuerpo y su ACL, extensiones, `cron`, nombres del Vault, privilegios por defecto y los disparadores de `auth.users`—. Una extensión con otra versión se anota y se estudia antes de dar nada por bueno; **cualquier otra diferencia detiene** (§12.5) |
> | Datos del negocio y sus relaciones | `npx tsx scripts/gate-compare.ts <foto de W3> <foto de después> --production --project-ref zqwulwvkehjdbmshqytu --operation none` | **CONTINUAR**, con 0 filas tocadas o solo actividad explicada. Si la estructura cambió, esta orden dice DETENER por eso mismo: se lee junto con la anterior |
> | Invariantes del catálogo | `npm run verify:remote` | **58/58** |
> | Ajustes de los roles | `ventana.mts` (`ajustes_por_rol`: nombres y una huella por rol, **nunca** valores) | Las mismas huellas que en W1 —`statement_timeout` de `anon` y `authenticated`; `lock_timeout`, `session_preload_libraries` y `statement_timeout` de `authenticator`; `app.settings.jwt_exp` de la base…, 10 roles el 2026-10-05—. `gate-snapshot` no los guarda, y la actualización podría restablecerlos: si una cambia, se anota qué ajuste y se estudia antes de dar nada por bueno |
> | Tareas programadas | `ventana.mts` a los 15 minutos de volver | Los 3 trabajos, activos, de `postgres` en `postgres`; una corrida por minuto y **0 fallos** desde la vuelta |
> | Secretos | La misma | **2** en el Vault y **2 se descifran** |
> | Cuentas de acceso | La misma | 7 usuarios, 7 identidades, 0 factores; 7 perfiles y 0 huérfanos; los 2 disparadores de `auth.users`, habilitados; las sesiones, las de antes salvo las que vencieron |
> | Archivos | La misma | Storage: 0 y 0 |
> | La aplicación | `get_runtime_errors` desde W4, por tramos | Ninguna agrupación nueva |
> | El uso, con sesión (dueño) | W6 | Panel y «Mis boletas» abren; **ningún** movimiento contable |
>
> **Para después, no esa noche:** la pausa de publicación (D-239) entra por `pgrst.db_pre_request` y `raise sqlstate
> 'PGRST'`, que no cambian entre 14.5 y 14.18 según el `CHANGELOG`, pero **nunca se ha probado con 14.18**, y la pila
> local sigue en 14.15 (la CLI 2.111.0). La próxima publicación que necesite la pausa se ensaya antes en local con la
> versión que quede en producción.

### 12.5 Si algo falla

* **El proyecto no vuelve o la página informa un error**: soporte de Supabase de inmediato, con la hora. Volver a
  desplegar en Vercel no ayuda: el problema no es el código.
* **Faltan datos o están mal**: la única salida es el respaldo (§5.2: primero en local; en el proyecto real, solo con
  autorización expresa).
* **`PGRST303` vuelve con PostgREST ≥ 14.18**: es evidencia nueva. Se anota la hora exacta y se leen los registros de
  Supabase dentro del día que guardan (plan Free), antes de escribir a soporte.

> **Precisado el 2026-10-05**, caso por caso. En ninguno se escribe nada en producción sin autorización expresa, y
> escribir a soporte también la necesita (el borrador está listo en `build/i202/`).
>
> | Qué pasa | Qué se hace | Qué recuperación hay, y su límite |
> |---|---|---|
> | La página informa un fallo | El agente comprueba en solo lectura (`ventana.mts` y una foto contra la de W3, `--operation none`) que todo sigue como antes. **No se reintenta esa noche**; el dueño anota hora y mensaje | La guía: «your original database would be brought back up online». Si la foto difiere, se trata como la fila de abajo |
> | Pasa del doble de la estimación del panel, o de 60 min si eso es más | No se puede cancelar. Soporte, con la hora de inicio y el estado que muestre la página; el agente sigue leyendo `/auth/v1/health` | La de Supabase; la nuestra empieza cuando el proyecto vuelve |
> | Termina, pero PostgREST sigue por debajo de 14.18 | No es una emergencia: la aplicación funciona como antes. I-202 sigue abierta y se pregunta a soporte | — |
> | Termina, y la estructura o los datos difieren | **Se detiene todo.** El agente aísla qué difiere (`--save-delta`, tabla por tabla); el dueño decide | Si faltan o cambiaron datos, el respaldo de W2 (§5.2): primero en local; en el proyecto real **nunca se ha ensayado**, borra lo escrito después de W2 —que en la franja debería ser nada— y solo con autorización expresa |
> | Termina, pero las cuentas no entran | Primero Auth (`/auth/v1/health`) y la configuración del panel, contra las capturas de V0 | Restaurar las cuentas de W2 en el alojado es posible por permisos (§12.2.a.2), **nunca se ensayó** y necesita autorización expresa |
> | El proyecto se perdiera entero | Soporte | Un proyecto nuevo: las migraciones del repositorio, `public` y las cuentas de W2, los 2 secretos del Vault desde Vercel y `cron` por las migraciones; **otras claves y otra URL**, así que Vercel tendría que cambiar sus variables y redesplegar. Horas de trabajo, no minutos |

### 12.6 Seguimiento y cierre de I-202

I-202 **no se cierra** porque deje de verse. Una semana sin errores, por sí sola, no demuestra nada: la frecuencia de
antes es baja —4 apariciones en 7 días, de 2 personas, el 2026-10-02; 8, de 5, el 2026-10-05— y depende del uso. Se
cierra con **las tres pruebas juntas**:

| Prueba | Cómo | Qué la da por buena |
|---|---|---|
| **1. La versión corregida** | `application_name` de PostgREST en `pg_stat_activity`, en solo lectura (§12.4) | ≥ 14.18 en el proyecto |
| **2. El caso reproducido** | **En local**, el ensayo natural de D-246 (`build/i202/e0-natural.mts`, fuera de Git; el método está en `TEST_RESULTS`, D-246 §e: ratos sin peticiones, un inicio de sesión real y 4 consultas en paralelo) con la **misma** versión de PostgREST que quede en producción, frente a 14.15: ≥ 20 ciclos con cada una. Necesita descargar la imagen (§12.2.a). **En producción**, una prueba guiada del dueño: tras unos minutos sin uso, entra con su sesión de vendedor y abre «Mis boletas»; varias veces, en ratos distintos. El agente lee, **dentro del día**, los registros de Supabase (`build/i202/consultas-registros-supabase.md`) y la agrupación de Vercel | 0 rechazos con 14.18 en local, donde 14.15 los da; y ningún 401 `PGRST303` en la prueba guiada |
| **3. El uso real** | La misma agrupación de `get_runtime_errors` a los 7 y a los 14 días, frente a la base de antes (la más reciente, debajo de esta tabla); y, mientras guarden un día, los 401 de `/rest/v1` en los registros de Supabase | Ninguna aparición nueva con uso normal del negocio en ese tiempo |

> **La prueba 2, intentada el 2026-10-02 en local con la imagen oficial de 14.18 —y NO concluyente—** (`TEST_RESULTS`,
> «I-202: PostgREST 14.18 probado en local»). Dos PostgREST 14.15 y una 14.18 sobre la misma base y el mismo Auth, con los
> mismos ratos sin peticiones y el mismo token recién emitido: **52 ciclos**, y la 14.15 rechazó **1 vez**; la 14.18,
> ninguna. Con un fallo tan raro en esta máquina —en D-246 salió 2 de 10—, 1 frente a 0 no se distingue del azar. **Es la
> prueba del error corregido, no un ensayo de la actualización del proyecto**: ni Postgres, ni Auth, ni `pg_upgrade`
> cambian en ella. Para que sirva hace falta **otro método**: un disparador determinista, leído de las dos correcciones
> oficiales —#5159 en 14.17 y #5196 en 14.18—, o muchas más vueltas —cientos de ciclos por versión, varias horas—. Hasta
> entonces, la prueba 2 descansa en la parte **guiada en producción** y la 3, en el uso real.

**Qué señal sirve, antes y después (precisado el 2026-10-04).** El registro de D-251 **no**: escribe llamadas de 1 s
o más, 5xx y sin respuesta, y el `PGRST303` es un 401 rápido. Las señales son las de la tabla, y ya existen: la
agrupación de `get_runtime_errors` —`Error: {"code":"PGRST303",…,"message":"JWT issued at future"}`, digest
`364289065@E394`; y, si el rechazo cae en la lectura de la membresía, la línea `getActiveMembership: error
consultando memberships` con `code: 'PGRST303'` y el `MembershipCheckError` que la sigue (D-248)—, y los 401 de
`/rest/v1` en los registros de Supabase, que guardan un día. **Base de antes, leída el 2026-10-04 en solo lectura**
(`build/i202/senal-i202-2026-10-04.md`): en 7 días, **7** apariciones de **4** usuarios, en `/seller/tickets.rsc` y
también en **`/owner/tickets`**; **2**, de 2 usuarios, ya con D-248 publicado (`dpl_9vnY…`), la última el
2026-10-03 a las 03:49:32 UTC; ninguna agrupación de `MembershipCheckError`. La herramienta mira como mucho 7 días:
esta base **caduca**, así que se vuelve a leer justo antes de actualizar y se anota con su fecha.

> **La base, otra vez, el 2026-10-05 a las 15:42 UTC** (`build/i202/senal-i202-2026-10-05.md`): **8** apariciones en 7
> días, la última el 2026-10-05 a las 14:45:11 UTC en `/seller/tickets`, con `783b08f` ya servido; **ninguna**
> agrupación de `MembershipCheckError`. **La consulta de 7 días seguidos se agotó dos veces**: se lee por tramos —del día
> −7 al −4, del −4 al −1 y las últimas 24 h—, que dieron 3, 4 y 1. Los usuarios de cada tramo no se suman (la lectura
> entera de las 14:50 dijo 5). En W1 se repite igual, y a los 7 y 14 días, por los mismos tramos.
>
> **Los registros de Supabase**, que solo lee el dueño y guardan un día: los 401 de `/rest/v1` por hora, el día de la
> ventana antes de empezar y 24 h después. La consulta, con la sintaxis vigente del Logs Explorer:
>
> ```sql
> select toStartOfHour(timestamp) as hora_utc,
>   countIf(log_attributes['request.path'] like '/rest/v1/%') as peticiones_rest,
>   countIf(log_attributes['request.path'] like '/rest/v1/%' and log_attributes['response.status_code'] = '401') as rest_401
> from logs where source = 'edge_logs' group by hora_utc order by hora_utc limit 48;
> ```
>
> Un 401 de `/rest/v1` es casi siempre un `PGRST303`, pero el registro no trae el código: es una señal, no una prueba.
>
> **La prueba guiada, precisada el 2026-10-05.** El defecto necesita dos cosas a la vez: que PostgREST lleve un rato sin
> peticiones y un token **recién emitido** (`iat` de ese instante). De día, cualquier otra persona refresca el reloj de
> PostgREST; de madrugada, no. Por eso se hace **en la franja**, y en pareja:
>
> | | Cuándo | Qué hace el dueño | Qué lee el agente |
> |---|---|---|---|
> | «Antes» (W1b, opcional) | Con PostgREST 14.5, tras W1 | 3 veces, separadas al menos 3 minutos sin usar la aplicación: en una **ventana privada** del navegador, **entrar y abrir «Mis boletas»**, y cerrar la ventana **sin** pulsar «Cerrar sesión», que cierra la sesión en todos sus dispositivos (`logout` llama a `signOut()` con el alcance global por defecto). Anota la hora y si sale «Algo salió mal» | `get_runtime_errors` y `get_runtime_logs` de esa media hora: los `PGRST303` |
> | «Después» (W6) | Con PostgREST ≥ 14.18 | Lo mismo, 3 veces | Lo mismo: **ninguno** |
>
> Ni crea datos ni mueve dinero: entrar y leer. Si «antes» reproduce al menos una vez y «después» ninguna, la prueba 2
> gana el peso que en local no tuvo; si «antes» no reproduce, la pareja no decide nada y manda la prueba 3.

Si una de las tres falla, I-202 sigue abierta y lo nuevo se anota con su hora. Si la actualización no se ofrece o se
retrasa, ver D-246 (P2 y P3); P2 es ya D-248 (I-115), publicada el 2026-10-02. **Con D-248 publicada, la firma
de I-202 en los registros cambia**: tras el `console.error` de `getActiveMembership` ya no viene `/login?error=inactive`,
sino un `MembershipCheckError` («No pudimos comprobar tu acceso…»). La prueba 3 cuenta las dos.

### 12.7 Lo que NO se hace nunca

* **No** se actualiza sin respaldo, ni en una hora del programador, ni a la vez que un despliegue o una migración.
* **No** se usa «Restart project» como sustituto.
* **No** se toca la configuración de Auth ni la de los JWT: ni se desactiva la validación de `iat`, ni se alarga la vida
  de los tokens, ni se cambian claves.
* **No** se añaden reintentos generales en la aplicación para tapar el defecto.
* **No** se pausa y restaura el proyecto, ni se cambia de plan, como sustituto: cada una necesita su propia preparación y
  su autorización (§12.0).
* **No** se confirma en el panel un destino o un aviso distinto de lo anotado en V0.
* **No** se empuja nada a GitHub ese día: un empuje a `main` es un despliegue.
* **No** se ejecuta `build/respaldo-opcion-a/comprobar-cuentas.mts` sobre una copia con datos reales, ni se cierra la
  sesión de nadie para probar: la prueba guiada entra desde una ventana privada (§12.6).

### 12.8 La ejecución del 2026-10-05

Con la autorización del dueño, en la franja que él eligió —esa misma sesión, a mediodía en Bogotá, con la actividad
comprobada antes de cada paso—, siguiendo §12.3 de V0 a W5. Detalle en `TEST_RESULTS`, «I-202: la actualización de
Supabase, EJECUTADA».

| Paso | Hora (UTC) | Resultado |
|---|---|---|
| V0 | 17:28–17:46 | Destino **17.11.0.002** (PostgREST 14.18); USB `E:\Rifas-respaldos\2026-10-05`; la ventana de la frase, probada; 13 capturas y una nota de Auth |
| E | 17:51–18:16 | Respaldo COMPLETO; restauración local «RESTAURADO», 35 tablas iguales al manifiesto, 7/7/7 cuentas, 0 huérfanos, la cuenta de prueba con su perfil; **el dueño entró en su copia**; la copia, borrada |
| W1 | 18:17 | Todas las puertas en verde; `verify:remote` 58/58; I-202, 8 en 7 días |
| W2 y W3 | 18:19–18:22 | Respaldo COMPLETO y comprobado en el USB; los archivos de E, borrados; foto W3 |
| W4 | **19:05** | Botón pulsado por el dueño. API sin servicio de **19:06:17 a 19:12:54**; Auth estable a las 19:14:06; «Upgrade completed!» |
| W5 | 19:13–19:16 | **PostgREST 14.18**, Postgres 17.11, Auth v2.197.0; 0 filas tocadas; `verify:remote` 58/58; Vault 2/2; cuentas y sesiones intactas; `cron` en marcha. Dos diferencias de estructura **equivalentes** (I-205) |
| W6 | hacia las 23:30 | **Conforme**: el dueño abrió el panel y «Mis boletas» **sin volver a entrar**. En la última hora, 109 × 200 y ningún 4xx ni 5xx; escrituras normales; `cron`, 534 corridas sin fallos; **ningún `PGRST303`** desde la actualización (pronto para concluir: §12.6) |

**Lo aprendido para la próxima vez:**

* **La caída real fue de 6–8 minutos** frente a la estimación «hasta 1 hora». La API cerró unos 4 minutos **antes** de
  que se detuviera la base: `pg_cron` siguió corriendo hasta las 19:10 y solo faltó una corrida.
* **Tras `pg_upgrade`, `--operation none` dice DETENER por dos representaciones**, no por un cambio. La ACL explícita
  de `raffle_prize_transitions` pasa a `null`, que es la misma por defecto, y su restricción se escribe con los AND
  aplanados (I-205). Se comprueba con los privilegios efectivos, como en `build/i202/w5-investigar.mts`; cualquier otra
  diferencia sí detiene.
* **En la pila local, `cron.job` no se escribe con `update`**: se usa `cron.alter_job` (§12.2.c.1, corregido).
* **La ventana de la frase puede quedar detrás de otras**: la orden espera sin fallar, pero conviene avisar de que
  aparecerá, y lanzarla en segundo plano.

**Lo que queda:** el seguimiento de I-202 de §12.6, por los mismos tramos, el **2026-10-12** y el **2026-10-19**;
borrar la copia del USB (W2) y la frase del gestor **como mucho el 2026-10-20**, anotando aquí la fecha; e I-205 e
I-206, para decidir aparte.

---

## 13. Publicar el inventario común y los números de cada rifa (`0081`–`0084` y su código: D-257 a D-262) — **EJECUTADA el 2026-10-21: I0–I7; EN PRODUCCIÓN desde las 21:22 UTC**

> **Ejecutada el 2026-10-21** con la autorización del dueño, por la forma B, sin detenerse: §13.7 y `DEPLOYMENT` §3.2.ab.
> Lo de abajo es el procedimiento tal como se preparó, y sirve de modelo.

> Preparado y ensayado el 2026-10-20 sobre una copia de producción
> restaurada en local, con escrituras en curso y con la latencia de producción (D-262; `TEST_RESULTS`, «Preparación de
> la publicación de D-257 a D-261»). **Sustituye** a la preparación del 2026-10-19 para la `0081` y la `0082` solas
> (I-216, resuelta en local): su delta esperado, sus recuentos de `verify:remote` y la rama `publicar/inventario-comun` —renombrada
> `obsoleta/publicar-inventario-comun-d260`—
> **ya no sirven**. Publicar exige la **autorización expresa del dueño**, y cada puerta de §13.1 dice qué autorización
> necesita. Qué se publica y desde qué rama: `DEPLOYMENT` §3.3.j.

### 13.0 Por qué no lleva pausa, y qué la hace segura

| Hecho | Medido en el ensayo (§13.3) | Consecuencia |
|---|---|---|
| **El código servido funciona con la base nueva** | `b1f8dc1` con su E2E completa contra las 84 migraciones y el seed de la candidata —todas sus boletas «Diario» 4 + «Semanal» 4, como producción—: **1.059/1.063** en 56,2 min, y los 4 fallos explicados: I-075 (sola, ✅), I-090, la guarda de la pausa —que se niega a propósito porque código y base no son pareja— y `owner-tickets:236`, cuya preparación crea una boleta con el diario «7» y que la base nueva rechaza con «El número «Diario» lleva exactamente 4 cifras: escribe 0007.». Es la regla de D-261 (BR-N21): con el código servido, un número corto ya no entra, y quien lo escriba lee esa frase | **La base va primero**, y la pausa de D-239, que es para cambios incompatibles, no hace falta |
| **No toca datos, salvo la auditoría** | `gate-compare` da **CONTINUAR** con **0 filas tocadas** sobre las 1.321 boletas reales de la copia. Las rifas que ya existían quedan «Diario» 4 + «Semanal» 4 —columnas con valor constante, sin reescribir la tabla— y la `0084` escribe **una fila de auditoría por rifa** (2 en la copia, con **0 boletas fuera de formato**); las tablas del inventario nacen vacías. Con tres boletas fuera de formato sembradas antes —una disponible, un borrador y una vendida con $80.000 abonados—, también CONTINUAR y 0 filas tocadas: **ningún número se renumera** y la auditoría las cuenta por estado y por cifras | Nada que recuperar. Si en I3 aparece alguna fuera de formato, se queda como está (§13.1, I3) |
| **Cuatro transacciones, y la `0083` sola** | La CLI aplica cada archivo en su transacción, con su fila de historial. La `0083` añade `last_two` a un tipo y **tiene que estar confirmada** antes de la `0084`, que crea una función SQL que nombra ese valor: las dos en una sola transacción fallan con `unsafe use of new value "last_two"` y no aplican nada (comprobado) | Si una migración se rinde, no queda nada de ella y el `--dry-run` lista exactamente las que faltan. **Nunca** se pegan la `0083` y la `0084` juntas en el editor SQL |
| **Cerrojos** | La `0081`, la `0082` y la `0084` toman ACCESS EXCLUSIVE sobre `tickets` —**lecturas y escrituras**—, y la `0084` también sobre `raffles`, durante **0,93–1,62 s** cada una en directo —según lo lenta que vaya la CLI ese rato—, **1,41–1,49 s** con la ida y vuelta de producción (94 ms) y **1,81–1,96 s** con 200 ms; **0 peticiones caídas** entre 49.646 y 81.915 operaciones por pasada. El bloque de la `0084` tarda **14 ms** en el servidor: el resto es la CLI —el bloque, la fila del historial y el `COMMIT`—. La `0083` no toca ninguna tabla viva. La `0084` de D-261, antes de D-262, **acababa en un interbloqueo** (`40P01`) y tiraba creaciones de boleta | Una franja tranquila fuera del programador y `lock_timeout=900ms`: una venta que coincida espera unos 2 s como mucho |
| **`lock_timeout` con una tabla ocupada** | Con una lectura larga sobre `tickets`, la `0084` se rinde con `55P03` en su bloque final y no deja nada —ni sus funciones—: el historial queda en `0083`. Con una sobre `raffles`, igual, y `tickets` queda cerrada 0,87 s mientras espera, sin caídas. El reintento se aplica | Un `55P03` se repite (§13.1, I4) |
| **Código nuevo sin la base** | El filtro «Inventario», el generador, los lotes y los apartados llaman a funciones que la `0080` no tiene; los formularios de la rifa y de las boletas mandan los números de cada rifa a columnas que no existen (razonado sobre el código, no ensayado: no hace falta, porque no se hace) | **Nunca** se despliega el código antes de las cuatro migraciones |
| **Código viejo con rifas nuevas** (la reversión después de crear una rifa de un número, o con otros nombres o cifras) | Con una rifa de un número de 3 cifras y otra «Mayor» 4 + «Seco» 2, con boletas vendidas y una abonada, y un premio de las dos últimas cifras: **3/3** sin errores, sin 5xx y sin «Algo salió mal» en las pantallas del personal y del vendedor —rifas, premios, «Boletas», los dos detalles, el panel, los reportes, el cliente, los pagos y «Premios ganados»—, y el vendedor **vende** con el código viejo una boleta de un número (queda asignada a $120.000 y sin segundo número). **Lo que se ve mal**: la boleta de un número sale como «387 / —», con «Número semanal: Sin número»; los números se llaman siempre «Número diario» y «Número semanal», nunca «Mayor» ni «Seco»; y la columna «Cifras» de un premio de las dos últimas queda vacía. **Lo que no puede hacer** (razonado sobre el código): crear una boleta o corregir sus números en una rifa de un número —el formulario viejo pide los dos y la base rechaza el segundo— ni guardar un premio de dos cifras | §13.4 |

### 13.1 El orden, con sus puertas

`<SHA>` es el commit que se publique —la cabeza de la rama elegida en `DEPLOYMENT` §3.3.j, con su CI **2/2**—;
`<REF>`, la referencia del proyecto; `<SUPABASE_DB_URL>`, la conexión directa (*session pooler*), que nunca se escribe en
un documento. Las herramientas son las de §11.1; la pausa y la recuperación no se usan.

| # | Puerta | Qué se hace | Se sigue solo si |
|---|---|---|---|
| I0 | Solo lectura (agente; necesita que el dueño autorice leer producción) | `npx supabase migration list --db-url "<SUPABASE_DB_URL>"`: la última aplicada es `0080` y no hay ninguna posterior. El despliegue servido es `b1f8dc1` (`dpl_8v5s7XDzSeYvNYJcohpKo4Ue5AWp`) y **el anterior existe** (la reversión de Hobby solo va al anterior, `DEPLOYMENT` §4.1). `npm run verify:remote` **con el código de `<SHA>`**: **58 OK y 3 en rojo a propósito** —las 16 funciones del inventario («0 (esperado 16)»), la firma de orden («1 (esperado 2)») y los números de cada rifa («Los grupos de numeros de cada rifa y su formato exacto (0084): 1 (esperado 5)»)—. El tamaño de la base, `select pg_size_pretty(sum(pg_database_size(datname))) from pg_database;` (I-210) | Exactamente eso. Otra roja, una migración posterior a `0080` o un despliegue servido distinto detienen |
| I1 | Rama y CI — **requiere autorización de push** | Empujar la rama elegida **sin `force`**, PR en borrador y CI **2/2** sobre `<SHA>`: el trabajo de base de datos aplica las 84 migraciones desde cero y corre `test:db` | 2/2 |
| I2 | Franja — con el dueño | Una hora tranquila (§13.5), **fuera** de las del programador (UTC 3, 4, 5, 6, 12, 13, 15 y 16 = Bogotá 22, 23, 0, 1, 7, 8, 10 y 11): su turno lee boletas y escribe en `lottery_ticket_matches`, y la `0081` y la `0084` redefinen `match_lottery_result`. Ningún recordatorio en la hora siguiente. Se anotan, en solo lectura, las ventas y los abonos de los últimos 15 minutos. No se desactiva ni se suspende nada (D-208) | Franja acordada con el dueño |
| I3 | Respaldo y foto | `npx tsx scripts/take-backup.ts "<CARPETA-NUEVA-FUERA-DEL-REPO>" --production --project-ref <REF>` y `npx tsx scripts/gate-snapshot.ts antes-0081 --production --project-ref <REF>`; se anota la ruta de la foto **y su línea «Números (fuera de «Diario» 4 + «Semanal» 4)»**: `forma` «antes», las rifas, las boletas y `fuera_de_formato`, que es lo que la auditoría de la `0084` va a encontrar | Manifiesto **COMPLETO**, «Guardada en build\gate\foto-antes-0081-produccion-….json» y `forma` «antes». **Si `fuera_de_formato` no es 0** —la copia del 2026-10-01 tenía 0—, se le dice al dueño antes de I4, con el número. No impide publicar: la `0084` no renumera nada; esas boletas aparecen en la ficha de su rifa como «Boletas sin el formato de esta rifa», las vendidas se siguen cobrando y ninguna se aprueba ni se vuelve a vender hasta que se corrijan sus números (D-261) |
| I4 | Migrar — **requiere autorización de migrar** | `npx supabase db push --dry-run --db-url "<SUPABASE_DB_URL>"` lista **exactamente** `0081`, `0082`, `0083` y `0084`; después `npx supabase db push --db-url "<SUPABASE_DB_URL>?lock_timeout=900ms" --yes` —con `&` si la URL ya trae parámetros—. La CLI **no enseña** los avisos de la auditoría: lo que encontró lo dice I5 | «Finished supabase db push.». Un `55P03` es un cerrojo que no se consiguió: se mira `migration list` —la migración que se rindió **no está**, ni nada de ella—, se espera un minuto y se repite desde el `--dry-run`, que tiene que listar **exactamente** las que faltan. Cualquier otro error detiene y se reporta. **Nunca** se aplican a mano, ni la `0083` y la `0084` juntas |
| I5 | Comprobar | `npm run verify:remote` **61/61**. `npx tsx scripts/gate-snapshot.ts despues-0084 --production --project-ref <REF> --base <foto de I3>` y `npx tsx scripts/gate-compare.ts <foto de I3> <foto de después> --production --project-ref <REF> --operation migrations --migrations 0081,0082,0083,0084 --expected-delta build/gate/delta-esperado-0081-0084.json --report i5.json` | 61/61 y **CONTINUAR**, con `efectos_de_datos.comprobado` igual a la línea de I3 —las mismas rifas y boletas, y las mismas `fuera_de_formato`— y las tablas nuevas `raffle_hold_settings` 0, `raffle_number_format_audits` **una por rifa**, `ticket_generation_runs` 0 y `ticket_holds` 0. Un DETENER se lee y se reporta: las ventas, los cobros y un turno programado de la franja son actividad normal; cualquier otra fila, no |
| I6 | Código — **requiere autorización de push y de despliegue** | `git ls-remote origin refs/heads/main` (sigue en `b1f8dc1`); `git push origin <SHA>:refs/heads/main` por avance rápido; **un** despliegue | READY sobre `<SHA>` y su identificador servido (`DEPLOYMENT` §6.1) |
| I7 | En vivo y revisión | El agente: en vivo (§13.2), `verify:remote` 61/61 y los registros de Vercel de esa hora, sin errores. El dueño, con su sesión: **solo mirar** (§13.2) | Todo como en local. **No se crea ninguna rifa, ni se genera, se aparta o se entrega nada de prueba**: serían datos reales, y una rifa no cambia sus números después de creada |

### 13.2 Qué se comprueba en vivo (I7)

| Quién | Qué | Bien si |
|---|---|---|
| Agente, sin sesión | El identificador de versión de `<SHA>` (sha256 del commit, 12 hex) en los fragmentos de JavaScript de `/login`, **ausente antes y presente después** —el método de `DEPLOYMENT` §6.1: los textos nuevos viven en páginas con sesión—; `verify:remote` 61/61; registros de Vercel de la hora, sin 5xx ni errores de ejecución | Las tres cosas |
| Dueño, con su sesión | «Boletas»: el filtro «Inventario» y el listado de siempre; el detalle de una boleta vendida; «Crear en lote» ofrece «Escribir los números» y «Generar por rangos», y la vista previa de un rango **sin pulsar «Generar»**; la ficha de la rifa con su resumen de inventario y **sin** «Boletas sin el formato de esta rifa» si I3 dio 0. «Editar» la rifa —**sin guardar**—: «Números de cada boleta» en solo lectura, «Diario» y «Semanal» de 4 cifras, con «Los números de una rifa no se cambian después de crearla.». «Nueva rifa», **sin crearla**: la pregunta «¿Cuántos números tiene cada boleta?». Como vendedor —una cuenta de prueba, nunca la de un vendedor real—: «Mis boletas» y «Inventario común» en el menú, que dirá que no hay boletas libres | Todo se ve como en local; nada nuevo en los registros |
| Dueño, después y **cuando decida** | La primera rifa con otros números, y la primera generación real **solo con el plan decidido (I-210)**. Los lotes se pueden entregar en cuanto termina la generación (D-260, I-214) | — |

### 13.3 El ensayo (hecho el 2026-10-20, en local, sobre una copia de producción, con escrituras en curso y con la latencia de producción)

Las herramientas están **fuera de Git**, en `build/publicacion-inventario/` y `build/publicacion-d261/` de la copia
principal (`LEEME.md`); se ejecutan desde la raíz del repositorio y solo contra la base local.

```
RESPALDO=<respaldo de producción en 0079> SERVIDO=<árbol de b1f8dc1> FOTO=<foto de producción> \
  bash build/publicacion-inventario/reset-antes.sh
npx tsx scripts/gate-snapshot.ts ensayo-antes-0081 --local
npm run verify:remote          # con SUPABASE_DB_URL apuntando a la base local, ?sslmode=disable
node build/publicacion-inventario/latency-proxy.mjs 55432 45     # en otra terminal: ~94 ms de ida y vuelta
bash build/publicacion-inventario/run-push.sh <etiqueta> 54322   # directo; 55432 por el proxy
npx tsx scripts/gate-snapshot.ts ensayo-despues-0084 --local --base <foto de antes>
npx tsx scripts/gate-compare.ts <antes> <después> --structure-only --save-delta build/gate/delta-esperado-0081-0084.json
npx tsx scripts/gate-compare.ts <antes> <después> --local --operation migrations --migrations 0081,0082,0083,0084 --expected-delta build/gate/delta-esperado-0081-0084.json
```

| Resultado | |
|---|---|
| La base | El respaldo del 2026-10-01 (`0079`) más la `0080` aplicada con la CLI desde `b1f8dc1`: 1.321 boletas reales en dos rifas; privilegios alojados (`gate-mirror-privileges`) |
| `--dry-run` | Exactamente `0081`, `0082`, `0083` y `0084` |
| Cerrojos con escrituras en curso | La tabla de §13.0 y la de `TEST_RESULTS` §c: ninguna caída en las siete pasadas con la `0084` de D-262, la última con el archivo del commit; con la de D-261, un `40P01` y tres caídas |
| Una lectura larga sobre `tickets`, y otra sobre `raffles` | La `0084` se rinde con `55P03` en su bloque final, sin aplicar nada; las sondas esperan como mucho 0,9 s; el reintento termina |
| La `0083` y la `0084` en una transacción | `unsafe use of new value "last_two"`; nada aplicado |
| La comparación | **CONTINUAR**, 0 diferencias con lo ensayado, **0 filas tocadas**; efectos de datos `{"rifas": 2, "boletas": 1321, "fuera_de_formato": 0}`; con tres boletas fuera de formato sembradas, `{"rifas": 2, "boletas": 1323, "fuera_de_formato": 3}` y la auditoría por estado y por cifras. Con el comparador de `b1f8dc1`, DETENER: no conoce la auditoría |
| El delta | `build/gate/delta-esperado-0081-0084.json` (48 KB): tablas +4, columnas +58 ~1, restricciones +36 ~1, índices +15, disparadores +7 ~1, funciones +43 −1 ~17, tipos ~1, migraciones +4 |
| `verify:remote` | Antes, 57 OK y 4 en rojo —las tres esperadas y los cron que el ensayo apaga—; después, 60 OK y los cron |
| El almacenamiento | La `0084` ocupa 40 KB en `public`. Generar 100.000 boletas «Diario» 4 + «Semanal» 4, **74,2 MB**, frente a 74,0 MB sin D-261 (I-210) |
| El código servido | `b1f8dc1` contra las 84 migraciones y el seed de la candidata: E2E completa **1.059/1.063** en 56,2 min, cada fallo con su causa (`TEST_RESULTS`, «Preparación de la publicación de D-257 a D-261», e). Con rifas que no conoce —una de un número y otra «Mayor» 4 + «Seco» 2, vendidas y abonadas, y un premio de las dos últimas—, **3/3** sin errores ni 5xx, con los nombres de siempre y la columna «Cifras» vacía |
| El ensayo anterior | El del 2026-10-19 y el 2026-10-20 por la mañana, con la `0081` y la `0082` solas (D-259, D-260): ya no describe lo que se publica. Sus resultados siguen en `TEST_RESULTS` |

El delta y las fotos quedan en `build/gate/`, **fuera de Git**. **El delta vigente es
`build/gate/delta-esperado-0081-0084.json`** de la copia principal; `delta-esperado-0081-0082.json` ya no sirve para I5.
En otro equipo, o si cambia una de las cuatro migraciones, se repite el ensayo con una foto de producción tomada en I0:
la del 2026-10-05 es anterior a cualquier cambio posterior.

### 13.4 Si algo falla

| Dónde | Qué se hace |
|---|---|
| I4 falla en una de las cuatro | No quedó nada de esa: cada migración es una transacción. `55P03` se repite desde el `--dry-run`, que lista exactamente las que faltan; otro error se reporta sin tocar nada más |
| I4: la base queda a medias | El código servido sigue funcionando: no tiene pantallas de apartados, la `0083` solo añade un valor que nadie usa y nada suyo depende de la `0084`. Se repite lo que falta; si no entra, **no se despliega** y se reporta. El único hueco, el de antes: una venta desde un apartado hecha llamando a la API a mano antes de la `0082` quedaría sin la marca de D-258 |
| I5 dice DETENER | No se despliega. Se reporta cada motivo; el código servido sigue funcionando con la base nueva |
| El código nuevo falla después de I6 | *Instant Rollback* al despliegue anterior (`b1f8dc1`, `dpl_8v5s7XDzSeYvNYJcohpKo4Ue5AWp`), que funciona con las cuatro migraciones (§13.3). Lo pulsa el dueño; antes de volver a desplegar, «Undo Rollback» (`DEPLOYMENT` §4.1). Lo que se pierde al volver: el generador, los lotes, los apartados y **elegir los números al crear una rifa** —el código viejo no manda los números, así que crea siempre «Diario» 4 +
«Semanal» 4, los valores por omisión de la `0084`—. Los apartados abiertos vencen solos a los 30 minutos. **Con boletas sin vendedor ya generadas**, el código viejo las enseña con «Vendedor» como nombre y su tarjeta lleva a una ficha 404 (comprobado el 2026-10-19). **Con rifas de un número o con otros nombres o cifras** (comprobado el 2026-10-20, §13.0): el código viejo las enseña y las vende sin errores, pero las llama «Número diario» y «Número semanal», escribe «387 / —» en una boleta de un número y deja vacía la columna «Cifras» de un premio de las dos últimas; y no puede crear ni corregir boletas de un número ni guardar ese premio. Se avisa al personal de las dos cosas y se vuelve a publicar en cuanto se pueda |
| Hay que retirar la `0084` | Una **migración nueva**, según su nota final: **solo si ninguna rifa de un número ni de otras cifras tiene boletas**, porque las de un número romperían las reglas de antes. Los nombres y las cifras de cada rifa se pierden, y `last_two` se queda en el tipo, sin uso (la nota de la `0083`): antes hay que cambiar o archivar los premios que lo usen. Ninguna boleta, venta ni premio se toca para revertir |
| Hay que retirar la `0081` y la `0082` | Una **migración nueva**, según las notas del final de las dos: exacta mientras no haya boletas sin vendedor, apartados ni generaciones. Con filas, primero se exportan; las boletas sin vendedor se asignan o se eliminan antes (nunca hay una vendida: el CHECK lo impide) |

### 13.5 Cuándo, según el uso real

| Dato | Valor | De dónde |
|---|---|---|
| Horas del programador de loterías | UTC 3, 4, 5, 6, 12, 13, 15 y 16 —Bogotá 22, 23, 0, 1, 7, 8, 10 y 11—; en Hobby el turno cae en cualquier minuto de esa hora | `vercel.json`, sin cambios en esta entrega |
| Lo que la publicación hace a quien esté vendiendo | Tres esperas de **1,4 a 2 s**, una por migración que toca `tickets`, sin fallos (§13.0) | Ensayo con 94 ms y con 200 ms |
| Lo que tarda la publicación | `db push` de las cuatro: **127 s** con 94 ms y **149 s** con 200 ms, de los que `tickets` está cerrada **4,4 s** y **5,7 s** en total | Ensayo, `TEST_RESULTS` §c |
| Franja medida sin actividad | De 2:00 a 3:30 en Bogotá, **0 acciones en 28 días** (medido para I-202, `RUNBOOK` §12) | Bitácora de producción, 2026-10-05 |
| Publicaciones anteriores sin incidentes | 20:01 en Bogotá (la `0080`) y 13:12 en Bogotá (D-253 y D-254) | `DEPLOYMENT` §3.2.v y §3.2.aa |

**Recomendación:** una tarde entre semana, **de 19:00 a 21:30 en Bogotá** (00:00–02:30 UTC) —libre de programador
hasta las 22:00 y con el dueño disponible para I7—, o de **13:00 a 15:00** (18:00–20:00 UTC). La franja de 2:00 a 3:30
es la más vacía, pero exige que el dueño esté despierto para autorizar I4 e I6 y para la revisión. En I2 se mira la
actividad real de los últimos 15 minutos, las peticiones en curso y los recordatorios de la hora siguiente; si hay ventas
en curso, se espera: el cerrojo es corto, pero no hay prisa.

### 13.6 Lo que NO se hace nunca

* **No** se despliega el código antes de las cuatro migraciones, ni sobre una base a medias.
* **No** se aplican la `0083` y la `0084` en una sola transacción, ni a mano en el editor SQL.
* **No** se publican la `0081` y la `0082` de antes de D-259 (tiraban peticiones, I-212), ni la `0084` de antes de D-262
  (acababa en un interbloqueo).
* **No** se migra sin `lock_timeout`, ni en una hora del programador.
* **No** se usa el delta de la `0081` y la `0082` en I5: con él, la comparación dice DETENER.
* **No** se edita ni se vuelve a aplicar ninguna de las cuatro una vez publicada: un cambio es una migración nueva.
* **No** se crea ninguna rifa de prueba en producción, ni se genera, se aparta o se entrega nada de prueba; la primera
  generación real, con el plan decidido (I-210).
* **No** se empujan los commits de documentos por separado: cada empujón a `main` despliega y mueve el punto de
  reversión (`DEPLOYMENT` §3.3.j).

### 13.7 Lo que pasó el 2026-10-21

| Puerta | Hora (UTC) | Resultado |
|---|---|---|
| I0 | 21:03–21:07 | `0001`–`0080` y nada después; `b1f8dc1` servido y su anterior existente; `verify:remote` 58 OK y las 3 rojas esperadas; la base, 32 MB (47 MB todas las del servidor) |
| I1 | 21:07–21:15 | La rama B empujada sin `force`; PR #16; CI **2/2** sobre `1c7cfc4` (run `39676139491`). La vista previa, en rojo por D-066, como siempre |
| I3 | 21:08–21:13 | El primer respaldo se detuvo en `roles.sql`: **Docker no estaba abierto** —la CLI vuelca con Docker—. Con Docker en marcha, **COMPLETO** (21:08:45–21:10:47, sin escrituras durante el volcado) y **verificado** restaurándolo en local: 35 tablas con las mismas filas. La foto `antes-0081`, 0 boletas fuera de formato |
| I2 | 21:15:57 | Hora 21, el candado libre, ningún recordatorio en 24 h, 0 ventas, pagos ni bitácora en 15 min, 0 peticiones en curso |
| I4 | 21:16:09–21:16:44 | El `--dry-run`, exactamente las cuatro; aplicadas en 35 s, sin `55P03` |
| I5 | 21:16–21:18 | `verify:remote` **61/61**; **CONTINUAR**, 0 diferencias con lo ensayado, 0 filas tocadas, auditoría `{"rifas": 2, "boletas": 1329, "fuera_de_formato": 0}` |
| I6 | 21:20:35–21:22:20 | El código servido, igual sobre la base nueva; `main` `b1f8dc1..1c7cfc4` por avance rápido; `dpl_J7bcAc1tKF8i3HQHCsmor4wX5zvP` READY |
| I7 | 21:24 | `63ba58442624` servido y `60647d464acc` desaparecido; `verify:remote` 61/61; registros sin avisos ni errores; el punto de reversión, `dpl_8v5s7XD…`, el inmediatamente anterior |
| I7, el dueño | ~21:39–21:58 | La revisión con su sesión, solo mirando: **conforme**, y `NEXT_PUBLIC_SITE_URL` confirmada en el panel. Registros leídos al terminar (21:59): 38 líneas `info`, 0 avisos, 0 errores. La foto de las 22:00 frente a la de las 21:17: **0 filas tocadas** —la revisión no escribió nada— (`DEPLOYMENT` §3.2.ab) |

**Lo aprendido:** antes de I3, comprobar que Docker está abierto (`docker info`): `take-backup.ts` lo necesita y, si
no, se detiene limpio en el primer volcado. Con la CLI alojada, las cuatro migraciones tardaron 35 s —en el ensayo local,
de 87 a 149 s—.
