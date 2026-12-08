# ARQUITECTURA

- **Versión:** 1.60 · **Estado:** implementado · **Actualizado:** 2026-11-23, al final (§6.1: compartir la boleta promocional desde la solicitud y la ficha —`PromoShareView`, `usePosterImage` y `RequestShareCoordinator`—, D-269, **solo en local**). Antes, ese mismo día, más tarde (§6.1: la boleta promocional —rutas del Dueño y del vendedor, `features/promo-posters` y el motor de imágenes reutilizado—, D-268, **solo en local**). Antes, ese mismo día (§6.1: «Cómo pagar» en el detalle de la
  solicitud del comprador y `useNowSyncedWith`, D-267, **solo en local**). Antes, 2026-10-26 (**§6.1 nueva**: las rutas y módulos del
  portal del comprador y de «Carritos», D-263 y D-264, **solo en local y apagado por omisión**). Antes, 2026-10-20
  (**§8.34 nueva**: los números de cada
  rifa —`lib/ticket-number-format.ts`, el mapa de formatos que cada página carga una vez y lo que cambia en las
  pantallas—, D-261, **solo en local**). Antes, 2026-10-19, más tarde (§8.33: liberar lo vendido
  desde un apartado lo devuelve al inventario común y la pantalla sale a «Mis boletas» —D-258, **solo en local**—).
  Antes, ese mismo día (§5, §6 y **§8.33 nueva**: el módulo
  `features/inventory/`, las rutas `/owner/tickets/generate`, `/owner/tickets/generate/[runId]` y `/seller/inventory`
  —D-257, **solo en local**—). Antes, 2026-10-02, 17:45 UTC (**EN PRODUCCIÓN** con
  `0490d69`: §8.31 y `MembershipCheckError` están publicados, `DEPLOYMENT` §3.2.x). Antes, ese mismo día (§8.31:
  `MembershipCheckError`, un fallo
  al leer la membresía no cierra la sesión —I-115, D-248—, **solo en local**). Antes, 2026-10-01 (**EN PRODUCCIÓN** con
  `edbc778`: §8.32 y
  las cuatro rutas del cierre de cuentas están publicadas, `DEPLOYMENT` §3.2.v). Antes, 2026-09-30, más tarde (**§8.32
  nueva**: el cierre de
  cuentas —D-241, `0080`, **solo en local**—: la base calcula y la pantalla explica, cuatro rutas nuevas en §6 y el
  módulo `features/settlements/` en §5). Antes, ese mismo día (**EN PRODUCCIÓN desde las 18:00 UTC**,
  con `5f84e13`: lo que las entradas de 2026-09-28 y 2026-09-29 marcan «solo en local» —D-236 a D-239— está publicado,
  `DEPLOYMENT` §3.2.u). Antes, 2026-09-29, al final (**§8.31 nueva**: la pausa de
  publicación vista desde la aplicación —D-239, **solo en local**—: la lectura de la membresía lanza, las pantallas van a
  `/mantenimiento` conservando la sesión y las acciones devuelven su texto). Antes, ese mismo día (**§8.30 nueva**: la configuración de
  ganancias —D-237, **solo en local**—: un solo editor de tramos, los dos acuerdos leídos en una petición, el campo
  «Cómo le vas a pagar» sin textos propios y la «Configuración» del personal). Antes, 2026-09-19, más tarde (**§8.2.c**: campos
  que comparten fila, `FormItem` con `content-start`, D-210). Antes, ese mismo día (**§8.23**: el código de
  Bre-B y «Otros» **servido en producción**, `6401bd0`; la arquitectura no cambia). Antes, ese mismo día (**§8.23**: Bre-B y «Otros» —D-209,
  **solo en local**—: `accountShape` decide el campo, la llave va en un `Input` de texto y no en `PhoneInput`, y un
  texto largo dentro de un diálogo lleva `[overflow-wrap:anywhere]`, I-146). Antes, el 2026-09-18 (**§8.28**: la Etapa 3 del historial —el desplegable del personal lee también `admin_prize_award_sellers` (`0070`) y el aviso de cobertura aclara el alcance con cualquier filtro—). Antes, el 2026-09-17 (**§6** y **§8.28**: «Premios
  ganados» en los dos portales y los resúmenes de las fichas —D-208, Etapa 2, migración `0069`, **solo en
  local**—). Antes, ese mismo día (**§8.27.a** y **§8.27.b**:
  premios configurables **en producción** —`0058`–`0066` aplicadas, `da81663` desplegado y la rifa real
  convertida, con sus seis premios—). Antes, el 2026-09-16 (**§8.27.b**: el aviso de
  las fechas de una rifa activa llega **también a quien las cambia**, y su actor sale solo de la sesión
  —D-206 corregida, migración `0065`, **solo en local**—). Antes, ese mismo día (**§8.27.b**: el
  **instante efectivo** y la frontera que decide con qué sistema juega cada rifa cada sorteo, y el
  aviso de las fechas de una rifa activa —D-206, migración `0064`, **solo en local**—). Antes, ese
  mismo día (**§8.27.b**: la
  transición de una rifa existente —operación interna con vista previa, módulo puro con los seis
  premios confirmados y un script solo local—, D-204, migración `0063`, **solo en local**). Antes, ese
  mismo día (**§8.27 y §8.27.a**: el
  corte de un sorteo se escribe una sola vez, `raffle_prize_draw_cutoff`, en la corrección de la
  Entrega 3 —D-203 Decisión 9, migración `0062`, I-125—). Antes, ese mismo día (**§8.27.a**: el motor
  de coincidencias de los premios configurables y la coexistencia `legacy` / `configurable` al
  confirmar un resultado, D-203, migración `0061`, **solo en local**; §7.3). Antes, ese mismo día
  (**§8.27**: la corrección de la Entrega 2 —el **resolvedor central de capacidades**, el origen cerrado de la
  edición y la activación solo desde la revisión—, D-202, **sin migración**). Antes, el 2026-09-15
  (§7.3 y **§8.27**: premios configurables por rifa, su **panel** y la capacidad central, D-199 a
  **D-202**, migraciones `0058`, `0059` y `0060`, **solo en local**). Antes, el 2026-09-13 (§7.3 y §8.25: el mensaje
  propio de «Resultados de la semana», D-197)
- Documentos relacionados: `docs/DATA_MODEL.md`, `docs/SECURITY.md`, `docs/IMPLEMENTATION_PLAN.md`
- **§8.23** («Configuración» del vendedor con subrutas) está **implementada** desde el 2026-09-12
  (D-188), y **§8.24** (motor de recordatorios y cron) desde ese mismo día (`0052`, D-189). ⚠️ De
  §8.24 **existe entero** desde la Etapa 5 (`0054`, D-191): cron, ocurrencias, campana,
  suscripciones, oyentes del service worker, **outbox, despachador, firma VAPID y cifrado**. Todo
  sobre el `crypto` de Node, sin una sola dependencia nueva. **§8.15.a lleva una corrección**: las
  notificaciones **no** van con Firebase, sino con Web Push estándar (D-187).

---

## 1. Principios arquitectónicos

1. **La base de datos es la última frontera de seguridad.** RLS + restricciones `CHECK`/`UNIQUE`/FK
   garantizan las invariantes aunque falle todo lo demás. El frontend nunca es frontera de seguridad.
2. **Defensa en tres capas.** Toda regla crítica se valida en cliente (UX), servidor (autorización y
   Zod) y base de datos (restricción o función). Ninguna capa confía en la anterior.
3. **El dinero se calcula en SQL.** El frontend formatea; no decide saldos ni estados.
4. **Server-first.** React Server Components para lectura; Server Actions para escritura. El cliente
   se usa solo donde hay interactividad real (formularios, tablas, filtros).
5. **Operaciones compuestas = una función de base de datos.** Todo lo que deba ser atómico
   (pagos, creación masiva, asignación) se ejecuta en una RPC de PostgreSQL, nunca como una secuencia
   de llamadas desde el navegador.
6. **Módulos por dominio (feature-first).** El código se agrupa por capacidad de negocio, no por tipo
   de archivo.
7. **Tipos generados, no escritos a mano.** Los tipos de base de datos se generan desde el esquema.

---

## 2. Stack y versiones

Versiones estables verificadas en el registro de npm el 2026-08-02. Se fijan con `^` salvo indicación.

| Componente | Paquete | Versión objetivo | Nota |
|------------|---------|------------------|------|
| Runtime | Node.js | `>=20.19.0` | Requisito declarado en `package.json` |
| Framework | `next` | `16.3.0` | App Router. Subido en F7: resuelve 3 avisos altos de `npm audit` (DT-12) |
| UI | `react`, `react-dom` | `19.2.8` | |
| Lenguaje | `typescript` | `5.9.3` | **No** 7.x — ver D-002 |
| Estilos | `tailwindcss` | `4.3.3` | Motor v4, configuración CSS-first |
| Componentes | `shadcn` (CLI) | `4.16.1` | Genera componentes en el repo, no es dependencia runtime |
| Backend | `@supabase/supabase-js` | `2.109.0` | **No** 2.110+ — ver D-029 |
| Sesiones SSR | `@supabase/ssr` | `0.12.0` | Cookies en proxy y servidor — ver D-029 |
| CLI/BD local | `supabase` (devDep) | `2.111.0` | Migraciones y entorno local |
| Formularios | `react-hook-form` | `7.84.0` | |
| Validación | `zod` | `4.4.3` | Esquemas compartidos cliente/servidor |
| Puente RHF/Zod | `@hookform/resolvers` | `5.7.1` | |
| Tablas | `@tanstack/react-table` | `8.21.3` | Instalado en F3 |
| Virtualización | `@tanstack/react-virtual` | `3.14.9` | Instalado en F3 (carga masiva) |
| Fechas | `date-fns` + `@date-fns/tz` | `4.4.0` | Manejo de `America/Bogota` |
| Notificaciones | `sonner` | `2.0.7` | Toasts (usado por shadcn/ui) |
| Pruebas unitarias | `vitest` | `4.1.10` (entorno `jsdom@29.1.1`) | jsdom 30 exige Node 22+ — ver D-030 |
| Pruebas E2E | `@playwright/test` | `1.62.1` | Chromium; 213 pruebas (escritorio y móvil) |
| Lint | `eslint` + `eslint-config-next` | `9.39.5` / `16.3.0` | **No** ESLint 10 — ver D-031 |
| Formato | `prettier` + `prettier-plugin-tailwindcss` | `3.9.6` | |
| WebSocket (Node 20) | `ws` | `8.21.1` | Runtime dep — ver D-033 |

**Restricciones de compatibilidad detectadas en la Fase 0 y la Fase 1** (mismo patrón en los tres
casos: la versión `latest` de un paquete se adelantó a sus propias dependencias o a sus peers):

| Paquete fijado | Versión | Motivo | Decisión |
|---|---|---|---|
| `typescript` | `5.9.3`, no 7.x | `typescript-eslint@8` exige `typescript <6.1.0` | D-002 |
| `@supabase/supabase-js` | `2.109.0`, no 2.110+ | 2.110+ exige Node ≥22; el proyecto usa Node 20.19+ | D-029 |
| `@supabase/ssr` | `0.12.0`, no 0.12.4 | Única versión cuyo peer acepta `supabase-js@2.109.0` | D-029 |
| `jsdom` | `29.1.1`, no 30.x | jsdom 30 exige Node ≥22.22 / ≥24.15 / ≥26 | D-030 |
| `eslint` | `9.39.5`, no 10.x | `eslint-plugin-react` interno de `eslint-config-next` no admite ESLint 10 | D-031 |

No se usarán versiones `beta`, `rc`, `canary` ni `next` de ningún paquete.

---

## 3. Topología del sistema

```
┌──────────────┐   HTTPS    ┌───────────────────────────┐   postgres   ┌──────────────────┐
│  Navegador   │──────────▶ │  Next.js en Vercel        │─────────────▶│  Supabase        │
│ (móvil/desk) │            │  · RSC (lectura)          │              │  · PostgreSQL    │
└──────────────┘            │  · Server Actions (escr.) │              │  · RLS           │
                            │  · Proxy (sesión)         │              │  · Auth          │
                            └───────────────────────────┘              │  · RPC / SQL     │
                                                                       └──────────────────┘
```

- El navegador **nunca** recibe la `SUPABASE_SERVICE_ROLE_KEY`.
- El cliente del navegador usa la clave pública y queda sujeto a RLS.
- Las operaciones sensibles pasan por Server Actions que revalidan sesión, organización y rol.

---

## 4. Clientes de Supabase

| Cliente | Archivo | Contexto | Clave | Uso |
|---------|---------|----------|-------|-----|
| Browser | `src/lib/supabase/client.ts` | Componentes cliente | Publishable | Lecturas reactivas puntuales |
| Server | `src/lib/supabase/server.ts` | RSC y Server Actions | Publishable + cookies de sesión | Uso principal, sujeto a RLS |
| Proxy | `src/lib/supabase/proxy.ts` | `src/proxy.ts` | Publishable | Refresco de sesión y guardas de ruta — ver D-027. Lo que Supabase escribe en `setAll` —cookies y cabeceras de caché— va en la respuesta que deja pasar la petición **y en la redirección a `/login`** (D-236) |
| Admin | `src/lib/supabase/admin.ts` | **Solo servidor**, invitaciones y seed | `SERVICE_ROLE` | Marcado `import 'server-only'` |

**Nota (D-027):** Next.js 16 renombró `middleware.ts`/`export function middleware()` a `proxy.ts`/
`export function proxy()`. El archivo de nivel raíz es `src/proxy.ts`; el helper de este cliente vive
en `src/lib/supabase/proxy.ts` (antes documentado como `middleware.ts`).

`src/lib/supabase/admin.ts` incluirá `import 'server-only'` para que el build falle si alguna vez se
importa desde un componente cliente.

---

## 5. Arquitectura de carpetas

```
/
├── AGENTS.md                     # Instrucciones operativas para Codex
├── CLAUDE.md                     # Especificación original e instrucciones para Claude Code
├── README.md
├── .env.example
├── .gitignore
├── next.config.ts
├── vercel.json                   # `fluid: true` (D-106) y crons Hobby de loterías (D-149). Las cabeceras NO van aquí
├── tsconfig.json
├── eslint.config.mjs
├── vitest.config.mts
├── vitest.db.config.mts
├── playwright.config.ts
├── docs/                         # Fuentes del proyecto; mapa en HANDOFF.md §5
├── supabase/
│   ├── config.toml
│   └── migrations/               # 0001–0021; inmutables una vez aplicadas
├── scripts/
│   ├── seed.ts                   # Seed unificado e idempotente; local o remoto explícito
│   └── check-env.ts              # Verifica variables requeridas antes de build
├── tests/
│   ├── unit/                     # Vitest: dinero, validadores, cálculo de estados
│   ├── db/                       # Vitest: restricciones, RLS, RPC (contra Supabase local)
│   └── e2e/                      # Playwright
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── globals.css
    │   ├── error.tsx / not-found.tsx
    │   ├── (public)/
    │   │   ├── login/page.tsx
    │   │   ├── forgot-password/page.tsx
    │   │   └── reset-password/page.tsx
    │   ├── (protected)/
    │   │   ├── layout.tsx                 # Verifica sesión + membresía activa
    │   │   ├── account/password/page.tsx  # Cambio de contraseña (todos los roles)
    │   │   ├── owner/                     # Guard: rol owner|admin
    │   │   │   ├── layout.tsx
    │   │   │   ├── dashboard/page.tsx
    │   │   │   ├── raffles/…
    │   │   │   ├── users/…                # Administradores
    │   │   │   ├── sellers/…
    │   │   │   ├── tickets/…              # incluye bulk/
    │   │   │   ├── clients/…
    │   │   │   ├── payments/…
    │   │   │   └── reports/…
    │   │   └── seller/                    # Guard: rol seller
    │   │       ├── layout.tsx
    │   │       ├── dashboard/page.tsx
    │   │       ├── tickets/…
    │   │       ├── clients/…
    │   │       ├── payments/…
    │   │       └── settings/page.tsx     # Configuración del vendedor (D-176)
    │   ├── api/reports/export/route.ts    # CSV; sesión + rol (D-060)
    │   ├── api/lottery/sync/route.ts      # Tick de loterías; secreto, sin sesión (D-148)
    │   ├── auth/callback/route.ts         # Intercambio de código de Supabase Auth (enlaces de la plantilla por defecto)
    │   ├── auth/confirm/route.ts          # Enlace de invitación y de contraseña: token_hash → sesión (D-254)
    │   └── denied/page.tsx                # Acceso denegado
    ├── components/
    │   ├── ui/                   # shadcn/ui generado
    │   ├── layout/               # AppShell, AppSidebar, NavLinks, BottomNav, UserMenu
    │   ├── data/                 # DataTable, Pagination, MetricCard, StatusBadge, EmptyState
    │   ├── feedback/             # Skeletons y ConfirmDialog
    │   └── form/                 # MoneyInput, TicketNumberInput, OptionList, SelectionCheckbox
    ├── features/
    │   ├── auth/                 # actions.ts y schemas.ts
    │   ├── raffles/
    │   ├── users/                # admins + perfiles
    │   ├── sellers/
    │   ├── clients/
    │   ├── tickets/              # incluye bulk/
    │   ├── payments/
    │   ├── reports/
    │   ├── lottery/              # Constantes, adaptadores, sync, recuadro del Panel, tick y plan de cron (D-149)
    │   │                         # parse/pdf.ts y parse/acta-cundinamarca.ts: acta oficial (D-153)
    │   ├── search/               # Búsqueda híbrida compartida
    │   ├── settlements/          # Cierre de cuentas: lecturas, escrituras, frases y pantallas (D-241)
    │   ├── inventory/            # Inventario común: generador, apartados, catálogo interno y frases (D-257)
    │   ├── whatsapp/               # Invitación al grupo del vendedor: config, diálogo y textos (D-176)
    │   └── tour/                 # Recorridos guiados
    ├── lib/
    │   ├── supabase/             # client | server | proxy | admin | paginate (fetchAllRows, I-011)
    │   ├── auth/                 # getAuthUser, getActiveMembership y guardas de servidor
    │   ├── money.ts              # formatCOP, parseCOP — enteros
    │   ├── dates.ts              # zona America/Bogota; distingue día calendario de instante (I-017)
    │   ├── errors.ts             # mapeo de códigos PG a mensajes en español (D-044)
    │   ├── csv.ts                # exportación: separador ;, BOM, anti-inyección de fórmulas (D-056)
    │   ├── rate-limit.ts         # limitación de intentos, en memoria (D-062)
    │   ├── security-headers.ts   # CSP con nonce + cabeceras estáticas (D-061)
    │   └── constants.ts          # DEFAULT_TICKET_PRICE = 120000 (D-098), límites, etiquetas
    ├── types/
    │   └── database.types.ts     # Generado con supabase gen types typescript
    └── proxy.ts                  # Antes middleware.ts — ver D-027
```

**Convención de módulo de feature** (aplicada según lo que necesite cada dominio):

```
features/<dominio>/
├── schemas.ts      # Zod, compartido cliente/servidor. Única fuente de validación.
├── queries.ts      # Lecturas para RSC ('server-only')
├── actions.ts      # Server Actions ('use server'): auth → zod → RPC/DML → revalidate
└── components/     # UI del dominio
```

No se crea por defecto una capa paralela de `services`, `repositories`, estado global o `hooks`
genéricos. Primero se reutilizan las consultas, acciones y componentes existentes; una abstracción
nueva solo se justifica cuando resuelve repetición real en más de un consumidor (D-086).

---

## 6. Rutas de Next.js

Grupo `(public)` — sin sesión, armazón estrecho de las pantallas de autenticación.
Grupo `(catalogo)` — sin sesión, armazón ancho del catálogo público (D-159): son dos pantallas
públicas que no se parecen en nada, y por eso no comparten layout.
Grupo `(protected)` — exige sesión y membresía activa.

| Ruta | Rol | Fase | Descripción |
|------|-----|------|-------------|
| `/` | — | 1 | Redirige a `/login` o al dashboard según rol |
| `/login` | público | 1 | Única página de autenticación |
| `/forgot-password` | público | 1 | Solicitud de recuperación |
| `/reset-password` | público (con token) | 1 | Definir nueva contraseña |
| `/auth/callback` | público | 1 | Route Handler de intercambio de código PKCE; destino validado con `safeNextPath` (D-253) |
| `/auth/confirm` | público | post-9 | Route Handler del enlace de los correos de Auth: `verifyOtp` con `token_hash`, solo `invite` y `recovery`, a `/reset-password` (D-254) |
| `/denied` | autenticado | 1 | Acceso denegado |
| `/catalogo/[slug]` | **público, sin sesión** | post-9 | Catálogo público de un vendedor (BR-K01, D-159). Grupo `(catalogo)`, `force-dynamic`, `noindex`. Un corte pasajero de Supabase se reintenta una vez y, si sigue, lo recoge su propio `error.tsx` (BR-K15, D-196) |
| `/account/password` | todos | 1 | Cambio de contraseña |
| `/owner/dashboard` | owner, admin | 1 → 3 → **6 ✅** · post-9 | Inventario de la organización y resumen por vendedor, en boletas; **sin dinero** desde D-198 (§8.26) |
| `/owner/raffles` | owner, admin | **3 ✅** | Listado de rifas |
| `/owner/raffles/new` | owner, admin | **3 ✅** · post-9 | **Paso 1 de 3**: los datos de la rifa. Desde D-202 la rifa nace en borrador y en modo `configurable`, y el proceso sigue en sus premios |
| `/owner/raffles/[raffleId]` | owner, admin | **3 ✅** · post-9 | Detalle con su inventario, sin la sección «Dinero» desde D-198 (la edición está en `/edit`). Desde D-202 lleva sus **premios vigentes** cuando la rifa es configurable |
| `/owner/raffles/[raffleId]/edit` | owner, admin | **3 ✅** | Edición (bloqueada en rifas cerradas o anuladas) |
| `/owner/raffles/[raffleId]/prizes` | owner, admin **con la capacidad** | post-9 | **Paso 2 de 3** y panel de premios: crear, editar, archivar, restaurar, ordenar e historial (D-202) |
| `/owner/raffles/[raffleId]/review` | owner, admin **con la capacidad** | post-9 | **Paso 3 de 3**: la configuración entera y la activación de la rifa (D-202) |
| `/owner/users` | owner, admin | **3 ✅** | Administradores |
| `/owner/sellers` | owner, admin | **3 ✅** | Vendedores |
| `/owner/sellers/[sellerId]` | owner, admin | **3 ✅** · post-9 | Detalle del vendedor: contacto, inventario, su equipo y con qué regla se le paga (BR-E08). Sin lo vendido ni lo ganado desde D-198. Desde D-208, sus **premios ganados** —cuatro indicadores, sin un dato de cliente— y «Ver sus premios», también de un vendedor desactivado (§8.28) |
| `/owner/tickets` | owner, admin | **3 ✅** · post-9 | Tabla global de boletas por `admin_list_tickets`: sin cliente ni dinero, búsqueda solo por número y pago en dos estados (D-198) |
| `/owner/tickets/new` | owner, admin | **3 ✅** | Creación individual |
| `/owner/tickets/bulk` | owner, admin | **3 ✅** · post-9 | Creación masiva (1–1.000). Desde D-257 abre con dos modos, «Escribir los números» y «Generar por rangos», que son enlaces a sus dos rutas |
| `/owner/tickets/generate` | owner, admin | post-9 (local) | **Generar por rangos** (D-257, §8.33): rifa en `?raffleId=`, dos rangos, vista previa con muestra y la creación por bloques con su avance; debajo, las generaciones recientes |
| `/owner/tickets/generate/[runId]` | owner, admin | post-9 (local) | Una generación: sus recuentos, «Continuar generación» si quedó a medias y las combinaciones que ya existían, paginadas (BR-N17) |
| `/owner/tickets/[ticketId]` | owner, admin | **3 ✅** · post-9 | Detalle por `admin_ticket_detail`, edición de números, aprobación y anulación de las no vendidas (D-198). Cuatro tarjetas desde D-234 (§8.7) |
| ~~`/owner/clients`~~ | — | 3 → **retirada post-9** | La cartera es del vendedor (D-198): la ruta ya no existe |
| ~~`/owner/clients/[clientId]`~~ | — | 3 → **retirada post-9** | Ídem |
| ~~`/owner/payments`~~ | — | 5 → **retirada post-9** | Ídem: sin consulta global de pagos ni anulación |
| `/owner/prizes` | owner, admin | post-9 (local) | **Premios ganados** de la organización (D-208, §8.28): rifa, vendedor y fechas del sorteo en la URL, los cuatro indicadores y la lista **sin un solo dato de cliente**. Un `clientId` en la dirección se descarta |
| `/owner/settlements` | owner, admin **con la capacidad** | post-9 | **Cierre de cuentas** (D-241, §8.32): la rifa en `?raffleId=`, lo recibido, lo que falta y las cuentas cerradas, y las cuentas con el dueño con búsqueda, estado y página en la URL. Sin la capacidad, `/denied` |
| `/owner/settlements/[sellerId]` | owner, admin **con la capacidad** | post-9 | La cuenta de un vendedor directo con su equipo dentro: el saldo, el cálculo línea a línea, los premios y las entregas. Cifras agregadas, **sin un solo cliente** (BR-Z13) |
| `/owner/reports` | owner, admin | **6 ✅** · post-9 | Tres reportes de recuentos —por vendedor, por estado y por rifa— con filtros y CSV; sin dinero ni clientes (D-198) |
| `/seller/dashboard` | seller | 1 → 4 → **6 ✅** | Métricas propias (`CLAUDE.md` §23 completo) |
| `/seller/tickets` | seller | **4 ✅** · post-9 | Boletas propias. Desde D-257, si hay boletas libres en el inventario común, un aviso con «Buscar y apartar» |
| `/seller/inventory` | seller | post-9 (local) | **Inventario común** (D-257, §8.33): «Tus apartados» con su cuenta atrás y sus tres acciones, y el buscador por número diario, semanal o los dos; `?raffleId=`, `?daily=`, `?weekly=`, `?show=all` y la página en la URL. En el menú, no en la barra inferior |
| `/seller/tickets/new` | seller | **4 ✅** | Crear boletas (si la rifa lo permite) |
| `/seller/tickets/[ticketId]` | seller | **4 ✅** | Detalle y asignación |
| `/seller/clients` | seller | **4 ✅** | Clientes propios |
| `/seller/clients/new` | seller | **4 ✅** | Crear cliente |
| `/seller/clients/[clientId]` | seller | **4 ✅** · post-9 | Perfil con boletas. Desde D-208, un resumen de sus **premios ganados** y «Ver premios» (§8.28) |
| `/seller/clients/[clientId]/edit` | seller | **4 ✅** | Edición del cliente |
| `/seller/team` | seller | post-9 ✅ | **Mi equipo.** Siempre en el menú, tenga equipo o no (BR-E01) |
| `/seller/team/[sellerId]` | seller | post-9 ✅ | Detalle de un integrante y sus ventas. Un id ajeno responde «no encontrada», no «denegado» (BR-E05) |
| `/seller/payments` | seller | **5 ✅** | Historial de pagos |
| `/seller/payments/new` | seller | **5 ✅** | Registrar abono. `?clientId=` elige el cliente; `?from=` (D-135) dice a dónde volver (`ticket`, `client`, `payments`, `dashboard`); `?ticketId=` marca la boleta del reparto y, sin `from`, también el destino (D-133) |
| `/seller/prizes` | seller | post-9 (local) | **Premios ganados** de sus clientes (D-208, §8.28): rifa —también cerradas—, fechas del sorteo y cliente en la URL; `?clientId=` llega desde la ficha, y uno ajeno responde «no encontrada» |
| `/seller/settlement` | seller | post-9 | **Mi cierre de cuentas** (D-241, §8.32): lo que entrega —al dueño o a su vendedor a cargo—, su cálculo, sus premios con su cliente y sus entregas; al vendedor a cargo, además, «Cuentas con tu equipo» |
| `/seller/settlement/team/[memberId]` | seller | post-9 | La cuenta de un integrante vista por su vendedor a cargo de hoy, para confirmar lo recibido y registrar sus premios. Un id ajeno responde «no encontrada» |
| `/seller/reports` | seller | **6 ✅** · post-9 | Sus reportes, sin el que compara vendedores (D-059). Abre en **«Ventas por fecha»** con las ventas de hoy, sin redirección (D-151) |
| `/seller/settings` | seller | post-9 ✅ | **Configuración.** Un resumen con cuatro tarjetas —cuentas para recibir pagos, grupo de WhatsApp, recordatorios de pago y resultados de la semana (D-176, D-188, D-194)—, cada una con su subruta (§8.23). Se entra por el menú del avatar, que **solo la ofrece al vendedor**; el personal que escriba la ruta cae en `/denied` por el layout del portal |
| `/seller/settings/weekly-results` | seller | post-9 ✅ | **Resultados de la semana** (D-194, §8.25): los seis números mayores de la última semana terminada, la imagen para el grupo y su mensaje. La imagen la pide el navegador a `/api/weekly-results/image` |
| `/api/reports/export` | según rol | **6 ✅** | Descarga CSV. **Fuera de `(protected)` a propósito**: un Route Handler no pasa por el layout, así que se protege a mano (D-060) |
| `/api/weekly-results/image` | seller | post-9 ✅ | PNG 1080 × 1350 de la semana. Protegido a mano como la exportación (D-060), `private, no-store` y sin identificadores en la URL (BR-H05, `SECURITY` §5.3) |
| `/api/lottery/sync` | secreto de servidor | post-9 ✅ | Tick de loterías (D-148, D-149). **Sin sesión.** El proxy lo deja pasar; Vercel Cron envía `CRON_SECRET` |

**Nota de nomenclatura:** el prefijo de ruta es `/owner` para Owner **y** Admin, tal como exige
`CLAUDE.md` §21. El segmento de URL no implica que el usuario sea Owner; el rol se verifica en cada
operación.

### 6.1 El portal del comprador (D-263, D-264; **solo en local y apagado por omisión**)

Todas estas rutas existen solo con `RIFAS_BUYER_PORTAL=on` en el servidor (`lib/buyer-portal.ts`); apagado, el layout
de `(comprador)` responde `notFound` y el menú del vendedor no ofrece «Carritos». La base, además, no hace nada sin su
bandera (BR-Y30).

| Ruta | Quién | Qué |
|---|---|---|
| `/catalogo/[slug]` | público | Con el portal encendido **en el servidor y en la base** (`catalogCartEnabled`, `lib/buyer-portal-flag.ts`, leído en cada petición), cada boleta dice «Agregar al carrito» y hay una barra con el recuento; sin sesión de comprador lo elegido vive en el navegador (`local-cart.ts`). Con la bandera apagada, el de siempre |
| `/catalogo/[slug]/carrito` | público | El carrito sin sesión, con «Crear cuenta» e «Ingresar» que guardan la vuelta |
| `/comprador/ingresar`, `/registro`, `/recuperar`, `/nueva-contrasena`, `/bienvenida`, `/activar` | público (las cuatro primeras) o con sesión | Grupo `(entrada)`, con `BuyerAuthCard`. La bienvenida pasa lo elegido a la cuenta (`LocalCartSync`); activar es para quien ya tiene acceso interno |
| `/comprador/terminos`, `/datos-personales` | público | Grupo `(textos)`: los dos borradores legales (BR-Y04) |
| `/comprador/boletas` y `/[purchaseId]` | comprador | «Mis boletas» y su detalle, con filtros en la URL y las propuestas de compras anteriores |
| `/comprador/solicitudes` y `/[requestId]` | comprador | «Mis solicitudes»; `?enviada=1` pinta solo el aviso de envío. El detalle lleva **«Cómo pagar»** (D-267): las cuentas del vendedor, leídas en cada visita con `buyer_request_payment_accounts` mientras la solicitud invita a pagar, y el único contacto por WhatsApp de la pantalla |
| `/comprador/carritos` y `/[cartId]` | comprador | Sus carritos y el envío; `?catalogo=` redirige al de ese catálogo |
| `/comprador/cuenta` | comprador | «Mi cuenta»: datos, autorización comercial y contraseña |
| `/seller/carritos` y `/[requestId]` | seller | «Carritos»: las solicitudes de su catálogo, filtradas por estado y rifa, y la atención por boleta (`RequestLinesProcessor`) |
| `/owner/raffles/[raffleId]/promo` y `/[versionId]` | owner (`raffles.promo.manage`) | **Boleta promocional** (D-268): la plantilla, las versiones, cuál está en uso, y el editor de una versión con su vista previa de ejemplo. Se llega desde la tarjeta «Boleta promocional» de la ficha de la rifa |
| `/seller/clients/[clientId]` | seller | La ficha del cliente gana la sección **«Boleta promocional»** (D-268): por cada rifa activa con boletas asignadas, **«Preparar para compartir»** (D-269): la imagen, el mensaje con el enlace al portal, descargar, copiar y compartir |
| `/seller/carritos/[requestId]` | seller | Desde D-269, después de confirmar: **«Operación guardada»** arriba de la lista y, si se asignó algo, «Preparar para compartir»; la tarjeta **«Boleta promocional para compartir»** se queda mientras la solicitud tenga cliente y boletas |
| `/api/promo-poster/preview` y `/client` | owner / seller | Los dos PNG de 1080 × 1620, protegidos a mano, `private, no-store` (`SECURITY` §5.3.b) |

`proxy.ts` deja públicas las de entrada y los textos, y manda a `/comprador/ingresar?next=` cualquier otra de
`/comprador` sin sesión. Una persona sin membresía que es compradora activa va a `/comprador/boletas` desde `/`,
`/login` y las guardas internas, **sin cerrar su sesión** (`lib/auth/buyer-session.ts`).

**Módulos.** `features/buyers` (reglas, copia, esquemas, sesión, acciones, consultas, carrito local y componentes) y
`features/buyer-requests` (lo del vendedor y la ficha de la rifa). Reutilizan `ClientOptionsPicker`, `useRemoteSearch`,
`MoneyInput`, `DataTablePagination`, `EmptyState`, `Notice`, `ConfirmDialog`, `ReservationCountdown` sobre `use-now` de
D-257 y el tema del catálogo (`CatalogBackdrop`, extraído del layout del catálogo). Nuevo y compartido:
`components/data/UrlSelectFilters.tsx`, filtros de desplegable en la URL; «Todos» va arriba o, con `allPosition:
'last'`, al final («Mostrar» de «Mis boletas», D-265). El carrito de quien no ingresó (D-266) reutiliza
`CatalogHeader` sin su proveedor (`useOptionalCatalogSticky`, `narrow`), añade `CartSteps` y guarda el orden de sus filas y
el «Deshacer» en `features/buyers/anonymous-cart.ts`, puro. «Cómo pagar» (D-267) decide qué enseñar en
`features/buyers/request-payment.ts`, puro; lo pinta `RequestPaymentPanel` con una `PaymentAccountCard` por cuenta,
que reutiliza `useClipboard` del catálogo y `accountDestination` de `features/payment-accounts/accounts.ts`; vuelve a
leer con `CatalogRefreshOnFocus` —desde D-280, `SyncScope` (`features/realtime`), que hace lo mismo y además escucha las señales de Realtime Sync: `purchase-sales-v2/ARCHITECTURE.md` §13— y `RetryButton`, y juzga el vencimiento con `useNowSyncedWith` de `use-now`.

**La boleta promocional (D-268)** vive en `features/promo-posters`: `rules.ts`, `copy.ts`, `schemas.ts` y `payload.ts`
son puros —las reglas, TODOS los textos, el contrato de las acciones y la lectura de lo que devuelve la base—;
`queries.ts` y `actions.ts`, el patrón de siempre; `upload.ts` re-codifica las imágenes con `sharp`. La composición,
`image/PromoPosterImage.tsx`, es pura como la semanal y **reutiliza su motor**: las fuentes (`loadImageFonts` de
`weekly-results/image/assets.ts`), las medidas (`readFontMetrics`, `textWidth`, `raffleNameForImage`), el ajuste de
texto (`fitRaffleName`, ampliado con `FitTextOptions`), `svgIcon`, `gradientText` y el `sharp` de `lib/og-renderer`. La
vista previa (`PromoPosterPreview`) pide el PNG una vez y descarga ese `Blob` con `saveFile` de `weekly-results/share.ts`,
como `WeeklyResultsShare`.

**Compartirla (D-269)** es una sola vista, `PromoShareView`, para la ficha del cliente y para el detalle de una
solicitud. Pide el PNG con `usePosterImage` —el mismo `Blob` se ve, se descarga y se comparte— y lo pinta con
`PosterImageFrame`, los dos compartidos con la vista previa. El mensaje y el enlace salen de `share.ts`, puro
(`defaultShareBody`, `composeShareMessage`, `portalTicketsUrl`, `shareModeFor`, `whatsappChatUrl`), que reutiliza
`canShare`/`ShareCapableNavigator` y `saveFile` de `weekly-results/share.ts`, `isShareCancelled` de `catalog/share.ts`,
`useClipboard` y `lib/whatsapp.ts`. En la solicitud, `RequestShareCoordinator` —un contexto en la **página**, no en el
formulario— recibe de `RequestLinesProcessor` lo que respondió `processBuyerRequest` y pinta el resultado
(`RequestOperationResult`) y la tarjeta (`RequestSharePanel`): sobrevive a `router.refresh()` y a que la lista se
desmonte. Los datos de a quién y cuántas los arma el servidor (`readShareTarget`, con `seller_promo_client_raffles` y
`seller_client_portal_status` de la `0090`), y la vista no se abre hasta que llega la página recargada
(`renderedAt`).

---

## 7. Flujo de datos

### 7.1 Lectura
```
RSC (page.tsx)
  └─ features/<dom>/queries.ts   ('server-only')
       └─ createServerClient() con cookies de sesión
            └─ SELECT sujeto a RLS  ─────▶  solo filas visibles para el usuario
```
No se filtran datos "a mano" en el frontend por seguridad: se filtra por RLS y, adicionalmente, por
cláusulas explícitas para eficiencia y claridad.

### 7.2 Escritura
```
Componente cliente (RHF + Zod)
  └─ Server Action ('use server')
       1. authorizeAction([...])    → sesión, membresía activa y rol
       2. schema.safeParse(input)   → Zod, sin mass assignment (allowlist de campos)
       3. createClient()            → cliente de la sesión, sujeto a RLS
       4. supabase.rpc(...) o DML   → RLS + CHECK + FK como red final
       5. mapPgError(e)             → mensaje comprensible en español
       6. revalidatePath(...)
       7. return { ok } | { error }
```

### 7.3 Funciones transaccionales (RPC)

Definidas en Fase 2; su interfaz se congela aquí. Todas son `SECURITY DEFINER` con
`SET search_path = public, pg_temp` y validan permisos internamente.

| Función | Fase | Responsabilidad | Atomicidad |
|---------|------|-----------------|-----------|
| `create_payment(p_client_id, p_total_amount, p_payment_date, p_payment_method, p_notes, p_allocations jsonb)` | 2 (fn) / 5 (UI) | Crea pago + asignaciones, valida sobrepago con bloqueo de filas, audita | Sí — una transacción |
| `void_payment(p_payment_id, p_reason)` | 2 / 5 | Marca anulación, recalcula saldos, audita | Sí |
| `update_payment_allocation(pago, boleta, importe, importe_esperado)` | post-9 | Corrige el valor de UN abono vigente, **cero incluido** (D-158). Recalculo, ganancia y bitácora salen de los disparadores vigentes (D-134, BR-F16, BR-F17) | Sí |
| `update_ticket_sale_price(boleta, precio, precio_esperado)` | post-9 | Corrige el `sale_price` de UNA boleta asignada. Recalculo, ganancia y bitácora salen de los disparadores vigentes (D-137, BR-P13) | Sí |
| `reassign_ticket_client(boleta, cliente_esperado, cliente_nuevo, motivo)` | post-9 | Corrige el `client_id` de UNA boleta vendida, dentro de la cartera de su mismo vendedor y solo si no tiene ninguna fila en `payment_allocations` ni en `lottery_ticket_matches`. No pasa por `available` ni repite el aviso de venta (D-168, BR-I13) | Sí |
| `release_ticket_client(boleta, cliente_esperado, motivo)` | post-9 | Deshace la venta de UNA boleta que nadie ha abonado: la devuelve a `available` y borra cliente, precio, precio base, fecha de venta y `assigned_at`. Exige rifa activa, cero filas en `payment_allocations` y cero en `lottery_ticket_matches`. No anula ni elimina: los números siguen siendo suyos (D-169, BR-I14) | Sí |
| `set_ticket_clearance_delivery(boleta, entregado, fecha_esperada)` | post-9 | Registra o retira la entrega FÍSICA del paz y salvo de UNA boleta vendida. **Solo el vendedor dueño**; la fecha la pone el servidor. No consulta ni cambia dinero y no exige rifa activa. Devuelve el estado resultante (D-170, BR-I15) | Sí |
| `set_seller_whatsapp_settings(enlace, usa_mensaje_propio, mensaje)` | post-9 | Guarda el grupo de WhatsApp y el mensaje de invitación **del vendedor que llama**. No recibe identificador de vendedor: sale de `auth.uid()`. Solo escribe tres columnas de su propia membresía; la auditoría la pone `audit_memberships` (D-176, BR-W01..BR-W03, BR-W07) | Sí |
| `set_seller_weekly_results_message(usa_mensaje_propio, mensaje)` | post-9 | Guarda el mensaje propio de «Resultados de la semana» **del vendedor que llama**: si lo usa y el texto, recortado. No recibe vendedor, perfil, organización ni membresía. Solo escribe dos columnas de su propia membresía y **no toca las de WhatsApp**; la auditoría la pone `audit_memberships` (D-197, BR-H09, BR-H10) | Sí |
| `create_raffle_prize(rifa, título, categoría, modo de recompensa, alternativas, número, períodos, …)` | post-9 | Crea un premio con su versión 1 en una rifa **configurable**. Autoriza por la capacidad `raffles.prizes.manage`; no recibe organización ni actor. Valida calendario, **conflictos con otros premios** y corte, audita y avisa (D-199, D-201) | Sí |
| `publish_raffle_prize_version(premio, versión esperada, …)` | post-9 | Publica una versión nueva con **control optimista**. Sin cambios no escribe nada; en una rifa activa solo afecta a los sorteos no bloqueados (BR-J09) | Sí |
| `archive_raffle_prize(premio, versión esperada)` · `restore_raffle_prize(premio, versión esperada)` | post-9 | Archivan y restauran **con una versión nueva**. No borran nada; una rifa activa conserva al menos un premio vigente | Sí |
| `reorder_raffle_prizes(rifa, premios)` | post-9 | Reordena los vigentes. **No crea versión y no avisa**: es presentación (BR-J11) | Sí |
| `raffle_prize_history(premio, límite, desplazamiento)` | post-9 | Historial paginado desde las **versiones**, con actor, recompensa, períodos y **vigencia** (`starts_on`, `ends_on`). Solo con la capacidad; a los demás, cero filas | — |
| `match_lottery_result(result_id)` | post-9 | Coincidencias set-based de un resultado confirmado. **Sin EXECUTE para `authenticated`** (D-141, D-142). Desde `0061`, dos ramas: el comparador fijo para rifas heredadas y los **premios configurables** con su versión y la prioridad por cliente, con sus enlaces (D-203) | Sí — inserciones idempotentes; falla entero ante una configuración imposible |
| `sync_lottery_schedules` · `confirm_lottery_result` · `notify_lottery_schedule_changes` | post-9 | Sincronización, confirmación+matching+avisos y avisos de programación. **Sin EXECUTE para `authenticated`** (D-145, D-146) | Sí — upserts e inserciones idempotentes |
| `try_acquire_lottery_sync_lock` · `release_lottery_sync_lock` | post-9 | Cerrojo de una fila del tick. **Sin EXECUTE para `authenticated`** (D-148) | Un UPDATE condicional |
| `assign_ticket(p_ticket_id, p_client_id, p_sale_date)` | 2 / 4 | Valida disponibilidad y propiedad, copia `sale_price`, cambia estado, audita | Sí |
| `bulk_create_tickets(p_raffle_id, p_seller_id, p_rows jsonb)` | 2 / 3 | Inserta lote, devuelve filas insertadas y conflictos por índice | Sí por lote |
| `approve_tickets(p_ticket_ids uuid[])` | 2 / 3 | `pending_approval` → `available`, audita | Una transacción, pero omite inelegibles (I-044) |
| `cancel_ticket(p_ticket_id, p_reason)` | 2 / 3 | Anula boleta si no tiene pagos activos, audita | Sí |
| ~~`create_user_membership(...)`~~ | — | **Descartada en la Fase 3 (D-045).** Una función SQL no puede llamar a `auth.admin`, así que el alta necesitaba igualmente la service role desde el servidor. El alta la hace `features/users/actions.ts`: invitación por correo + inserción de la membresía **sujeta a RLS** | — |
| `bulk_assign_tickets(ids, client, date)` · `bulk_cancel_tickets(ids, reason)` · `bulk_change_ticket_seller(ids, seller)` · `bulk_delete_tickets(ids, reason)` | post-9 | Acciones masivas (BR-B01..BR-B08). Bloquean las filas en orden de id, revalidan todo y aplican o abortan | Sí — **todo o nada** |
| `ticket_bulk_eligibility(ids)` | post-9 | Qué admite cada boleta seleccionada. **`SECURITY INVOKER`**: solo lee y hereda `tickets_select` | — |
| `import_tickets_with_clients(raffle, seller, rows)` | post-9 | Importación Owner/Admin: crea boletas, resuelve un cliente conservadoramente y reutiliza `assign_ticket_row`. Desde `0033`, una fila puede traer `abono` y se cobra reutilizando `create_payment` (BR-N14) | Sí — clientes, boletas, asignaciones, pagos y contador |
| `match_ticket_import_clients(raffle, seller, clients)` | post-9 | Coincidencias acotadas a una cartera para la vista previa; no escribe | — |

**`assign_ticket` y `cancel_ticket` ya no llevan las reglas dentro: delegan** (D-083). Su cuerpo se
extrajo a `assign_ticket_row` y `cancel_ticket_row`, que también usan las versiones masivas en bucle.
Firma, resultado y mensajes no cambian. El cambio de vendedor recorrió el camino inverso: sus reglas
vivían en la Server Action y ahora están en `bulk_change_ticket_seller`, que usan tanto el cambio
individual como el masivo.

Funciones auxiliares de seguridad (`STABLE`, `SECURITY DEFINER`): `current_profile_id()`,
`current_org_ids()`, `has_org_role(org uuid, roles app_role[])`. Detalle en `docs/SECURITY.md` §4.1.

El flujo anterior es la norma de las acciones parametrizadas de negocio. Autenticación y `logout`
usan guardas propias; I-051 registra una acción auxiliar que todavía no valida con Zod.

---

## 8. Arquitectura de UI

### 8.1 Estructura visual
- **Escritorio:** `AppShell` con barra lateral, nombre de la organización y menú de usuario. La barra
  **dejó de ser fija el 2026-08-28** (§8.16, D-131): mide entre 208 y 232 px abierta, y 56 px —solo
  iconos— cuando la persona la cierra o cuando la ventana baja de 1.360 px.
- **Móvil (mobile-first):** header compacto + **barra de navegación inferior** (§8.8, D-106);
  acciones primarias accesibles con el pulgar; las tablas conservan su estructura y ocultan columnas
  secundarias (D-048). El **drawer** que había hasta el 2026-08-23 ya no existe. La cabecera fija
  muestra el nombre de la organización; al bajar, lo reemplaza el título de la pantalla (§8.20, D-150).

Las dos barras **nunca conviven**: la lateral es `hidden md:flex` y la inferior, `md:hidden`.

### 8.2 Componentes transversales

| Componente | Propósito |
|------------|-----------|
| `DataTable` | Envoltura de TanStack Table: ordenamiento, paginación, selección, estado vacío, skeleton y **fila seleccionable** (`rowHref` / `onRowActivate`, D-076). En modo selección, `onRowSelect` hace que la fila marque en vez de abrir, y `onRowLongPress` da el atajo táctil (D-085) |
| `DataTablePagination` | La paginación de los **ocho** listados. Servidor: escribe `page` en la URL. Dice qué cuenta —«1–25 de 118 boletas», con el nombre de `LIST_ITEM_LABELS`— y bajo `md` reparte la fila de otra forma: botones de 44 px en los dos márgenes e indicador centrado entre ellos (§8.12, D-111) |
| `TicketsList` | El envoltorio de la lista de boletas: **una fuente de datos, dos presentaciones** (§8.9, D-107). Escritorio recibe `TicketsTable`; el teléfono, `TicketCardList`. Lo elige Tailwind, no JavaScript |
| `TicketCardList` | La lista de boletas en el teléfono (D-107): una tarjeta de 95–115 px por boleta con sus **seis** datos. Sin consulta, sin efecto, sin estado propio; reutiliza `row-activation.ts` y `useLongPress`, igual que `DataTable` |
| `ClientsList` | El envoltorio de la lista de clientes: **una fuente de datos, dos presentaciones** (§8.17, D-136). Escritorio recibe `ClientsTable`; el teléfono, `ClientCardList`. Lo elige Tailwind, no JavaScript |
| `ClientCardList` | La lista de clientes en el teléfono (D-136): una tarjeta por persona con nombre, alias, celular, boletas y saldo. Sin consulta, sin efecto, sin estado propio; reutiliza `row-activation.ts`, igual que `DataTable` |
| `PaymentAllocationCards` | Las boletas del abono en el teléfono (D-138): una tarjeta por boleta con Debe, Abonar ahora y el saldo que quedará. Misma colección y mismos `amounts` que la tabla de `PaymentForm`. Lo elige Tailwind |
| `row-activation.ts` | Reglas de la fila seleccionable: qué clic la abre y cuál ya lo atiende otro elemento (D-076) |
| `use-long-press.ts` | Pulsación larga con el dedo: solo táctil, se cancela si el dedo se mueve, y anula el `click` posterior (D-085) |
| `SelectionCheckbox` | Casilla de 20 px con diana de 44 px. Cuadrada, nunca circular: un círculo se lee como «elige uno» (D-085) |
| `useMediaQuery` / `useIsCompactScreen` | Consulta de medios sin romper la hidratación. Solo para decidir **comportamiento**; lo que se ve lo decide Tailwind |
| `OptionList` / `OptionListItem` | Lista de opciones elegibles (clientes). Estados **excluyentes** normal/hover/foco/elegido/elegido+hover/deshabilitado, con visto además del color (D-077) |
| `SearchInput` | Campo de búsqueda compartido: etiqueta, limpiar, indicador retrasado, `aria-busy` (D-078). `touchSize` sube campo y botón a 44 px **solo bajo `md`** (D-108) |
| `PageHeader` | Título, descripción y acciones de cada pantalla. `inlineActions` sube la acción a la fila del título en el teléfono; sin esa bandera, la disposición de siempre (§8.10, D-108). **No impone tamaño a sus acciones**: la pantalla que quiera la fila táctil se lo pide a sus botones (§8.11, D-109). `compactAction` marca el CTA que puede subir a la cabecera fija (§8.20, D-150). `stackActions` deja las acciones en **su propia fila bajo el título hasta `lg`** y oculta esa fila si queda vacía: es para una pantalla con muchas acciones —el detalle administrativo de una boleta, hasta cinco—, que en una tableta partían el título (§8.7, D-234). Sin ella, ni una clase cambia |
| `RecordLinkCard` | Una fila pulsable que lleva a la ficha de **otro registro**: icono en su círculo, rótulo, nombre, línea opcional, flecha, y una `action` opcional **fuera** del enlace (D-168). Salió de `ClientLinkCard` en D-234, que ahora la compone con el mismo HTML; el detalle administrativo la usa para el vendedor y la rifa. `wrap` **parte** el nombre en vez de recortarlo, para un nombre que identifica. No lee nada, y el portal administrativo puede importarla: está fuera de `features/clients` |
| `TicketDetailParts` | Las piezas de presentación de los **dos** detalles de boleta (D-234): la densidad `TICKET_DETAIL_CARD`, `TicketDetailCard` con su `h2`, `TicketNumbersCard` —los dos números con sus tonos de D-233, y «Sin número» para quien escucha una raya—, `DetailLine` —con `long` para un texto de varias frases—, `DateTime` y `InternalCodeNote`. Salieron **sin cambiar una clase** de la página del vendedor: sus capturas son idénticas byte a byte. **No leen datos**, y una prueba estructural lo vigila (`admin-privacy.test.ts`) |
| `TicketSelectionModeButton` | Enciende y apaga el modo selección del teléfono: «Seleccionar varias» / «Cancelar». Se pinta en la fila de «Filtros», no en la barra de selección (§8.10, D-108) |
| `useUrlSearch` | Búsqueda híbrida para listas paginadas: el término va a la URL y el RSC reconsulta. Desde D-245, una navegación que **sale** de la pantalla —o Atrás/Adelante— descarta la búsqueda pendiente **al empezar**, y una que se queda —un filtro, el orden, la página— no la cancela: la búsqueda se construye sobre la dirección a la que va (I-199). Lo heredan sus cuatro consumidores; ninguna lista lleva un arreglo propio |
| `lib/navigation-start.ts` + `src/instrumentation-client.ts` | El aviso de que el router **empieza** una navegación (D-245). Next 16.3.6 llama a `onRouterTransitionStart` de forma síncrona al despachar cualquier navegación —un `Link`, `router.push`/`replace`, Atrás/Adelante—, antes de pedir el destino; el archivo de instrumentación solo reenvía y corre en **todas** las páginas antes de hidratar, así que no lleva nada más. `leavesPage` decide si una navegación sale de la pantalla. Abrir en otra pestaña no pasa por aquí. Desde D-252 guarda además **la última navegación pedida**, y `searchParamsToBuildOn(pathname, pintada)` da los parámetros sobre los que construir un orden, un filtro o una página: los de esa navegación si es de la misma pantalla y sigue en camino —`window.location` no cambia hasta que llega—, o los pintados (I-200). Toda pieza que arme una dirección al pulsar parte de ahí |
| `useRemoteSearch` | Búsqueda híbrida para diálogos y selectores, contra una Server Action, con testigo de secuencia |
| `lib/search.ts` | Normalización del término y valores por defecto (pausa, mínimos). Lo usan navegador y servidor |
| Filtros de cada dominio | Controles en URL, paginación y acción «Limpiar filtros» |
| `FormItem` | Contenedor de un campo (`src/components/ui/form.tsx`): etiqueta, control, ayuda y error en una pila. **`grid content-start gap-2`** para que, en una fila de dos, una ayuda o un error no desnivelen el control vecino (§8.2.c, D-210) |
| `MoneyInput` / `formatCOP` | Entrada y presentación de enteros COP |
| `TicketNumberInput` | Solo dígitos, máx. 4, preserva ceros, `inputMode="numeric"` |
| `PasswordInput` | El **único** campo de contraseña (D-255, D-256): el ojo para mostrar u ocultar lo escrito, con el cursor en su sitio. Lo usan los tres formularios de acceso que piden una contraseña (ingresar, definir y cambiar); `subject` da nombre a cada ojo cuando hay dos en la misma pantalla. Desactivado —el formulario se envía—, se tapa solo |
| `PhoneInput` / `lib/phone.ts` | El **único** campo de teléfono (§8.22, D-184): «300 123 4567» y «+57 300 123 4567» mientras se escribe, `type`/`inputMode` `tel`, cursor recolocado a mano. Lo que se ve se deriva de `value`; **formatear no guarda nada** |
| `StatusBadge` | Badge **con texto** (nunca solo color) para estados de inventario y pago. `AdminPaymentStateBadge` es la del portal administrativo: solo «Pagada» y «Sin pagar» (D-198) |
| Encabezados de columna | Los cuatro con acciones llevan rótulo: **«Acción»** con una sola acción (pagos, rifas) y **«Acciones»** con menú (vendedores, administradores). Los dos números se ven abreviados —«Núm. diario»— y conservan el nombre entero en `sr-only`, así que la columna se sigue llamando «Número diario» para un lector de pantalla (D-114) |
| `DonutChart` / `TrendChart` | Los dos gráficos del panel del vendedor: SVG dibujado en el servidor, **sin librería y sin JavaScript** en el navegador. Escalan con `viewBox`, igual que `ProgressRing` (§8.13, D-112). En el centro del anillo va un porcentaje, nunca un importe (D-124) |
| ~~`CollectionSummaryCard`~~ | **Retirado en D-198.** Era el «Resumen de cobranza» del panel administrativo (D-090), y su único consumidor dejó de ver dinero. Vuelve desde Git si se reactiva el acceso |
| `LotteryResultsCard` | Recuadro de resultados oficiales de los dos Paneles (D-147, §8.19). Server Component **puro**: recibe `data` ya leído, no consulta nada. Su prop `variant` elige entre las dos formas: `full` —el portal administrativo— y `compact` —el panel del vendedor, dos filas y el resto tras un `<details>` nativo (D-180)— |
| `LotteryResultsSection` | Lo que ponen las dos páginas (D-155, §8.19.d): hace la lectura local dentro de un `<Suspense>` propio, con `LotteryResultsFallback` como hueco, para que el Panel no la espere. Propaga `variant` a los dos, de modo que el hueco tenga la forma y el título de la tarjeta que va a llegar |
| `LotteryCompactCard` | El armazón de la forma compacta (D-181). **Único componente cliente del recuadro**, y solo por dos cosas que el HTML no da: que el detalle se despliegue **encima** del contenido y que se cierre al tocar fuera. Recibe el detalle ya dibujado en el servidor; no consulta, no calcula y no conoce ninguna regla |
| `CommissionCard` | «Tu ganancia» del panel del vendedor (D-095). No calcula nada: recibe la fila de `commission_summary`. Separa **lo ganado** de **la proyección** deliberadamente, y la barra lleva su valor en `aria-valuetext`. **Desmontada** desde D-112 (I-068), y sus textos dan por hecha la regla anterior a D-237 |
| `TierListEditor` / `TierTable` / `CommissionModelField` | Escribir y leer una lista de tramos, y elegir cómo se le paga a un vendedor en las dos altas y los dos cambios (§8.30, D-237) |
| `NotificationBell` / `NotificationMenu` | Campanita del encabezado (D-093). El servidor lee la bandeja al pintar la pantalla; sin peticiones desde el navegador ni tiempo real. El contador va también en el `aria-label`, no solo en el punto rojo |
| `TableSection` | Tarjeta con título —y acción opcional— que envuelve un listado (§8.14, D-113). La tabla de dentro se aplana con `SECTION_TABLE_CLASSES` para no pintar dos bordes concéntricos; el relleno está calculado para que la primera columna quede alineada con el título |
| `ConfirmDialog` | Confirmación de acciones sensibles (anular, desactivar, aprobar). Sus dos botones traen el **suelo táctil de 44 px** en el teléfono —36 desde `sm`— porque lo pone `AlertDialogAction`/`AlertDialogCancel`, no esta pantalla ni sus consumidores (D-177). **No le pases `size` a los botones de un diálogo de confirmación.** ⚠️ En la familia `Dialog` es al revés: su pie es un `div` que **no** renderiza los botones, así que ahí **sí** hay que pasar `size="touch"` en cada uno (D-178). La «X» de la esquina la traen ya `ui/dialog.tsx` y `ui/sheet.tsx` |
| `EmptyState` | Estado vacío con acción sugerida |
| `RowLink` | Enlace de una **fila** de tabla: un `Link` con `prefetch={false}`. Veinticinco filas precargadas son veinticinco invocaciones del servidor que casi nadie usa, y en Vercel enfrían la función que atenderá el clic siguiente (D-104) |
| `RowLinkPending` | El aviso de «se está abriendo» **dentro** de un `RowLink`, con `useLinkStatus`, como el icono del menú (D-104, D-244). `RowLinkPendingLabel`: el texto de un enlace con forma de botón pasa a su `pendingLabel` con el icono girando, y los dos textos ocupan la misma celda para que nada se mueva. `RowLinkPendingChevron`: la flecha de `RowChevron` se convierte en el icono girando, y el enlace puede cambiar de fondo con `has-[[data-link-pending=true]]`. Los dos traen una región `role="status"` vacía que recibe el anuncio, porque estos enlaces llevan `aria-label` y cambiar su contenido no se oiría. **No cambia la precarga.** Hoy, en las dos listas que abren cuentas: la del personal y «Cuentas con tu equipo» del vendedor a cargo (D-245) |
| `AppSidebar` | La barra lateral de escritorio (§8.16, D-131): ancho fluido, botón de abrir y cerrar, y globos con el nombre de cada icono cuando está cerrada. El ancho lo decide el CSS; React solo pone los globos |
| `NavLinks` → `NavIcon` | El menú lateral y su aviso de «se está abriendo», con `useLinkStatus`. Sustituye a los `loading.tsx`, que costaban ~300 ms de espera por fallback de Suspense (D-104). Desde D-131 el aviso ocupa **el sitio del icono**, como en `BottomNav`: al final del enlace no cabe con la barra cerrada |
| `sidebar-preference.ts` | La preferencia (cookie) y el sitio disponible (`matchMedia`) como **dos cosas distintas**, y la regla que las combina (§8.16, D-131) |
| `BottomNav` | La barra de navegación del teléfono (§8.8, D-106). Solo las entradas `primary`, solo bajo `md`. No consulta nada: `usePathname()` y ya. Conserva el aviso de «se está abriendo» de `NavPending`, en el sitio del icono |
| `nav-active.ts` | `isNavItemActive(pathname, href)`: qué entrada se enciende. La comparten la barra lateral y la inferior, para que no puedan discrepar (D-106) |
| `ProgressRing` | Anillo de progreso accesible (D-105): un `<svg>` con `stroke-dasharray`, sin librería de gráficas. Lleva el porcentaje **escrito** en el centro y `role="progressbar"`; es la versión compacta de una barra de progreso lineal, para cuando el porcentaje comparte fila con cifras de dinero. **Dentro solo va el porcentaje**, medido en `cqw` contra el propio anillo (D-124) |
| `TicketPaymentSummary` | Estado, estado de pago y —si ya se vendió— anillo, abonado y pendiente de UNA boleta (D-105). No consulta ni calcula: recibe `sale_price` y `paid_amount` y pide el porcentaje a `calculateCollectionSummary`, la misma cuenta del panel. Dos bloques apilados y separados por una línea; el anillo se pone encima de las cifras en el teléfono y a su izquierda desde 400 px de tarjeta (D-124). Desde D-231 lleva su propio título, «Estado y resumen de pago», y la pantalla le pasa la densidad por `className`. Desde D-235 los dos estados van en una columna hasta 22 rem de tarjeta y en dos desde ahí (`@container`), la regla de «Estado y venta» del detalle administrativo (I-173) |
| `PageHeader` | Título, descripción y acciones de toda pantalla. `backHref` activa la flecha de volver de las pantallas de detalle (§8.6, D-089). `compactAction` es el contrato del CTA compacto (§8.20) |
| `BackButton` | Flecha de volver: historial real con destino de repuesto. La usa `PageHeader` y la cabecera compacta, no se llama suelta |
| `CompactHeader` | Isla cliente de la cabecera contextual (§8.20, D-150): observer del `PageHeader`, título compacto y portal del CTA |
| `navigation-history.ts` | Cuenta los cambios de ruta reales de esta pestaña, para que `BackButton` sepa si el historial es de fiar (D-089) |

**Búsqueda — dónde y con qué valores** (D-078). No hay capa de fetch en el navegador: en las listas
la búsqueda **es** una navegación al Server Component, y por eso no hay ni hace falta
`AbortController`.

| Pantalla | Tipo | Busca en | Pausa | Mínimo |
|---|---|---|---|---|
| `/seller/tickets` | URL → RSC | número diario y semanal (parcial), por relevancia; **y el cliente que tiene la boleta** (BR-N13). **No** el código interno (BR-N11) | 350 ms | 2 |
| `/owner/tickets` | URL → RSC | **solo** número diario y semanal (parcial), por relevancia, dentro de `admin_list_tickets`; cualquier otro término devuelve vacío sin consultar (BR-Q05, D-198) | 350 ms | 2 |
| `/seller/clients` | URL → RSC | nombre, alias, teléfono, correo | 350 ms | 2 |
| Asignar boleta → «Cliente existente» | Server Action | nombre, alias, teléfono | 350 ms | 2 |
| Registrar abono → selector de cliente | Server Action | nombre, alias, teléfono | 350 ms | 2 |

`Enter` y el botón «Buscar» se saltan el mínimo.

**Boletas** (BR-N11, D-080): se busca por los dos números, por coincidencia **parcial** y siempre
como **texto** —«123» encuentra `1234` y `0123`; «00» encuentra `0017`—, nunca convertidos a entero,
que perdería los ceros de delante (BR-N03). El orden lo decide SQL, no el navegador: la función
`search_tickets` de la migración `0018` pone las coincidencias del número diario por delante de las
del semanal. Reordenar en el cliente no serviría, porque la lista está paginada en servidor.

**El mismo campo encuentra también por el cliente** (BR-N13, D-100, migración `0029`): si lo escrito
no son de 1 a 4 dígitos, se busca contra `clients.search_text` —la **misma** columna del buscador de
clientes— y se devuelven las boletas de quien coincida, ordenadas por relevancia del nombre. No hay
un segundo buscador ni un selector: la consulta distingue sola. El resultado sigue siendo una lista
de boletas, y el código interno sigue sin participar en ninguna de las dos ramas.

**Fila seleccionable — a qué tablas se aplica** (D-076): boletas, clientes, rifas y vendedores abren
su detalle; pagos abre su diálogo. `UsersTable` **no** la lleva: no hay pantalla de detalle de
usuario. El enlace de la primera columna se conserva siempre: es lo único que da menú contextual,
«abrir en otra pestaña» y una parada de teclado con nombre.

### 8.2.b Selección múltiple de boletas (`src/features/tickets/selection/`, D-082 a D-085)

```
TicketSelectionProvider          contexto: ids marcados, modo, «ver seleccionadas»
├── selection-store.ts           donde vive la lista, fuera de React (sessionStorage)
├── eligibility.ts               recuentos, incompatibles y el porqué. Código puro
├── queries.ts / actions.ts      elegibilidad, resolver «todas», y las cuatro acciones
├── TicketSelectionToolbar       contar, ver, limpiar, «seleccionar todas» y las acciones
│   ├── (escritorio) botones en línea
│   └── (teléfono) «Seleccionar» arriba + barra pegada abajo con menú
├── TicketListSlot               cambia la lista por «solo las seleccionadas»
└── Bulk*Dialog                  aprobar · anular · cambiar vendedor · eliminar · asignar
```

| Decisión | Dónde |
|---|---|
| La selección se guarda por `ticket.id`, tope 1.000, fuera de React | `selection-store.ts` (D-082) |
| La regla de qué se puede hacer está en SQL; aquí solo se cuenta y se explica | `eligibility.ts` (D-083) |
| En escritorio la columna de casillas está siempre; en el teléfono, solo en modo selección | `TicketsTable` con `hideOnMobile` (D-085) |
| La fila entera marca solo en modo selección; el resto del tiempo abre el detalle | `DataTable.onRowSelect` (D-085) |
| Asignar una boleta o veinte usa **un solo** formulario | `AssignTicketsForm` |

`TicketsTable` funciona **con y sin** proveedor: la usan también las fichas de cliente, donde no hay
selección múltiple y por tanto no aparece la columna de casillas.

### 8.2.c Campos que comparten una fila (D-210)

Cuando dos `FormItem` van en una rejilla de columnas, el ítem más bajo **se estira** hasta la altura
del que tiene ayuda o error. `FormItem` es `display: grid`. Sin `align-content: start`, ese hueco extra
se reparte entre etiqueta y control, y el control vecino baja. Medido: **14 px** con «Hora de
Colombia.» y más con una ayuda larga.

La corrección vive **una sola vez** en `FormItem`: `grid content-start gap-2`. Las ayudas y los
errores siguen en el flujo, debajo de su campo. No hay alturas rígidas, textos invisibles ni
posicionamiento absoluto.

Los interruptores que le pasan `flex` (recordatorios, rifas) siguen en horizontal: `cn` sustituye
`grid` por `flex` y `content-start` no cambia `items-center` / `items-start`. Las composiciones
propias con `space-y-*` —`PaymentForm`, `PrizeScheduleField`, `SellerTicketForm`,
`BulkTicketCreator`— ya empaquetan hacia arriba y no se tocaron.

Si las etiquetas de una misma fila tuvieran alturas distintas, `content-start` no bastaría: los
controles quedarían a distinta altura. En las pantallas reales las etiquetas de cada pareja caben en
una línea; no se recortan.

Figma (`Pattern / Form`, nodo `130:6282`) apila etiqueta, control y ayuda hacia abajo, y no declara
aún la alineación entre campos contiguos. El contrato técnico es este apartado; reflejarlo en Figma
queda pendiente y no se abre otra fuente.

### 8.3 Etiquetas en español (fuente única: `lib/constants.ts`)

Esta tabla fija **solo** las etiquetas de estado. La redacción del resto de la interfaz —botones,
errores, confirmaciones, estados vacíos, ayudas de formulario— se rige por
[`UX_COPY_GUIDELINES.md`](UX_COPY_GUIDELINES.md), importada desde `CLAUDE.md` §35.

| Valor en BD | Etiqueta |
|-------------|----------|
| `draft` | Borrador |
| `pending_approval` | Pendiente de aprobación |
| `available` | Disponible |
| `assigned` | Asignada |
| `cancelled` | Anulada |
| `unpaid` | Sin pagar |
| `partial` | Abonada |
| `paid` | Pagada |

**Estado de una persona** (`accountStatus()` + `ACCOUNT_STATUS_LABELS`, BR-E14). No sale de una sola
columna: lo derivan `memberships.is_active` y `profiles.activated_at`, en este orden.

| Situación | Etiqueta |
|---|---|
| `is_active` en falso | Inactivo |
| Activo, `activated_at` nulo | Invitación pendiente |
| Activo y con `activated_at` | Cuenta activa |

Lo pinta `AccountStatusBadge`, que sustituyó a `ActiveBadge` en todas las pantallas que muestran
personas: aquella decía «Activo» de alguien que nunca había entrado. `ActiveBadge` sigue existiendo
para lo que de verdad es un interruptor y no tiene invitación de por medio.

**Estado de un cliente** (`CLIENT_STATUS_LABELS`, D-113). Sale de `clients.archived_at`: con fecha,
**Archivado**; sin ella, **Activo**. Lo pinta `ClientStatusBadge` —verde y gris pizarra, los mismos
de una rifa en marcha y cerrada— y va junto al nombre en la ficha (§8.14). Archivar no es anular: por
eso no lleva el rojo de «Anulada».

### 8.4 Recorrido guiado (`src/features/tour/`)

Onboarding por pantalla: resalta un elemento y lo explica en un globo. Sin librería de tours (D-074).

| Archivo | Responsabilidad |
|---|---|
| `tours.ts` | **Configuración central**: qué recorrido corre en cada ruta y rol, y **todo** su texto |
| `storage.ts` | Qué recorridos ya vio cada perfil (`localStorage`, D-075) |
| `use-tour.ts` | Lógica: paso actual, descarte de pasos sin elemento, scroll y seguimiento de posición |
| `components/TourProvider.tsx` | Arranque automático, contexto y reinicio |
| `components/TourOverlay.tsx` | Presentación: foco sobre el elemento y globo (Radix Popover) |
| `components/TourLauncher.tsx` | «Ver recorrido guiado» en el menú de usuario |

Los pasos apuntan a atributos **`data-tour`**, nunca a clases ni a la estructura del HTML. El
vocabulario (`TourTarget`) está puesto en componentes compartidos —`PageHeader`, `DataTable`, los
tres componentes de filtros, `AppShell`—, así que una pantalla nueva hereda los puntos de anclaje sin
escribir nada.

Un paso cuyo elemento no exista o no esté visible **se descarta al arrancar**: así el paso de la
barra lateral desaparece solo en el teléfono y cede el turno al del botón de menú, sin preguntar por
el ancho de la pantalla. Por eso el contador dice «Paso 2 de 5» y no siempre el mismo total.

### 8.5 Accesibilidad
Contraste AA · foco visible · etiquetas asociadas a inputs · errores anunciados con `aria-live` ·
navegación por teclado · nunca depender solo del color (siempre texto o icono acompañante).

### 8.6 Flecha de volver en las pantallas de detalle (D-089)

Toda pantalla de detalle —boleta, cliente, vendedor, rifa, editar rifa, editar cliente, crear
boletas del vendedor, cambiar contraseña— usa `<PageHeader backHref="…">` en vez de un botón o
enlace de texto «Volver a…». La flecha vive **dentro** de `PageHeader`, a la izquierda del título; no
es una pieza suelta que cada pantalla arme por su cuenta.

```
BackButton (src/components/data/BackButton.tsx)
  · Botón de icono, 44 px de diana (mismo patrón que SelectionCheckbox, D-085)
  · onClick: hasInternalHistory() ? router.back() : router.push(fallbackHref)

navigation-history.ts (src/lib/)
  · Un contador de MÓDULO, no de sessionStorage
  · NavigationHistoryTracker (montado una vez en el layout raíz) lo incrementa
    cada vez que cambia el pathname, salvo el primer montaje
```

**Por qué el historial se conserva solo, sin código nuevo.** Búsqueda, filtros, página y orden ya
viven en la URL (§6.b). Cuando el usuario entra a un detalle desde una lista filtrada, esa URL
filtrada queda como la entrada anterior real del historial del navegador: `router.back()` vuelve
exactamente ahí, con el scroll que el propio navegador restaura en una navegación atrás. No hay
ningún sistema nuevo de estado para recordar filtros o posición; sería redundante con lo que la URL
y el historial ya hacen.

**Por qué el contador es una variable de módulo y no `sessionStorage`.** La primera versión usaba una
marca en `sessionStorage` («cuántas entradas de historial había al llegar a esta pestaña»), y parecía
correcta hasta probarla contra el login real: `sessionStorage` sobrevive a una carga dura, así que
abrir una boleta por URL directa justo después de iniciar sesión heredaba el historial *del login* y
la flecha mandaba al panel en vez de al listado de boletas. Una variable de módulo no tiene ese
problema: una carga dura (URL escrita a mano, marcador, refrescar) reinicia todo el contexto de
JavaScript y dejaba el contador en 0 sola, sin código adicional. El costo aceptado: si alguien
refresca la página de detalle y *entonces* pulsa la flecha, usa el destino de repuesto en vez del
historial exacto —el botón físico Atrás del navegador sigue funcionando perfecto en ese caso, porque
ese no depende de JavaScript—.

**Destino de repuesto por entidad**, usado solo cuando no hay historial real en esta pestaña:

| Detalle | `backHref` |
|---|---|
| Boleta (Owner/Admin) | `/owner/tickets?raffleId=<rifa de la boleta>` |
| Boleta (Seller) | `/seller/tickets` |
| Cliente (Seller) | `/seller/clients` — el portal administrativo ya no tiene ficha de cliente (D-198) |
| Editar cliente (Seller) | El detalle de ese cliente, no el listado |
| Vendedor (Owner/Admin) | `/owner/sellers` |
| Rifa (Owner/Admin) | `/owner/raffles` |
| Editar rifa (Owner/Admin) | El detalle de esa rifa, no el listado |
| Crear boletas (Seller) | `/seller/tickets` |
| Cambiar contraseña | El panel del rol (`dashboardPathForRole`) |
| Registrar abono (Seller) | El origen validado: boleta, cliente, «Mis pagos» o el panel; si no hay, `/seller/payments` (D-135) |

**Deliberadamente sin tocar:** el botón «Volver a los resultados» de `TicketSelectionToolbar` (D-082)
alterna un estado local —qué lista se ve, seleccionadas o todas—, no navega entre pantallas. Los
botones «Cancelar» de `RaffleForm`/`ClientForm`/`PaymentForm`/`TicketForm` cancelan una edición en
curso con `router.back()` directo, un propósito distinto al de esta flecha; no se tocaron porque nadie
pidió endurecerlos y este proyecto no tiene protección de cambios sin guardar que preservar ni romper.
`forgot-password` es una pantalla pública fuera del portal, no una pantalla de detalle.

### 8.7 Disposición del detalle de una boleta (D-105, recompuesta en D-231; la administrativa, en D-234)

Un solo árbol de HTML para todos los tamaños. El orden del marcado es el del **teléfono**, y desde
D-231 es también el orden de lectura y de foco en tableta y en escritorio; no hay bloques `hidden` que
repitan el mismo texto ni una tabla encogida.

**Seis tarjetas, cada una con su `h2`** (D-231): Números de la boleta → Cliente → Información de
venta → Estado y resumen de pago → Abonos de esta boleta → Detalles de la boleta. La página las
compone; los componentes no deciden su sitio (`className`).

| Ancho | Disposición |
|---|---|
| Teléfono | Una columna, en ese orden |
| `md` | Rejilla de dos columnas por filas: números \| cliente, venta \| estado; abonos y detalles a lo ancho (`md:col-span-2`). Las tarjetas de una fila igualan su altura |
| `xl` | Dos columnas que se apilan cada una por su cuenta: la boleta (`minmax(0,22.5rem)`: números, cliente, venta) y el cobro (estado, abonos, detalles) |

**Los envoltorios de columna son `display: contents` hasta `xl`.** En tableta las seis tarjetas
tienen que ser hijas de la misma rejilla para emparejarse por filas; en escritorio cada columna crece
sola, sin el hueco que dejaría una tarjeta corta por compartir fila con una larga. Reordenar con
`order` habría separado el orden de foco del de lectura. Son `div` sin rol.

**Por qué el corte grande es `xl` y no `lg`.** Con la barra de 56 px, a 1.024 px la columna del cobro
mediría 540 px y el historial de abonos, a lo ancho en la rejilla de tableta, se lee mejor en
columnas. Desde `xl` la columna del cobro mide entre 676 px de contenido (a 1.360, con la barra
abierta) y 748.

**Densidad de la pantalla, no del primitivo.** Las seis tarjetas llevan `gap-4 py-4 md:py-5` —la de
`SellerCatalogCard`— y la página se la pasa también a `TicketPaymentSummary` y `TicketPaymentsCard`.

**Los dos números, con dos tonos de índigo** (D-233). El diario, intenso (`accent/indigo/surface-strong`,
`foreground`, `border-strong`); el semanal, suave (`accent/indigo/surface`, `foreground-subtle`,
`border`). Es una decisión visual: lo que dice cuál es cuál es su rótulo, no el color, y BR-N11 no pide
que se vean iguales. Los tonos viven en `TICKET_NUMBER_TONES`, dentro de `TicketDetailParts` desde D-234
—antes, en la página del vendedor—, y son solo roles.

**«Estado y cobro» tiene una sola forma** (D-124): estados arriba, cobro debajo, y lo único que
cambia con el ancho **de la tarjeta** es de qué lado cae el anillo (400 px). Dentro del anillo va
solo el porcentaje; el dinero se lee fuera, con su «de $120.000» debajo.

**Las rejillas declaran `grid-cols-1`, y no se puede quitar** (D-125, I-076). Una rejilla
que declara columnas solo a partir de `sm:` está declarando `auto` en el teléfono, y **una columna
`auto` nunca baja del tamaño mínimo de su contenido**. El nombre del cliente lleva `truncate`, que es
`white-space: nowrap`: un texto que no se puede partir tiene por mínimo la frase entera. Un nombre de
28 caracteres pedía 341 px dentro de una tarjeta de 286 y arrastraba a los bloques hermanos, con la
página desplazándose de lado a 320 px. `grid-cols-1` es `repeat(1, minmax(0, 1fr))`, y ese `0` es lo
que deja a la pista ignorar el mínimo para que `truncate` pueda actuar. `min-w-0` **no** sustituye a
esto: sirve para que un elemento pueda encogerse, no para rebajar lo que aporta al mínimo de la
columna. Las columnas de escritorio de D-231 son `minmax(0, …)` por lo mismo. Vale para las dos
pantallas de detalle, la del vendedor y la administrativa.

**Las dos cifras quedan a la misma altura** (D-231): a 320 px «Número semanal» ocupa dos líneas, y
por eso la cifra va al pie de su caja —las dos cajas miden lo mismo— y no pegada al rótulo.

**En «Detalles», la hora no se parte** entre «a.» y «m.»: va en un `whitespace-nowrap`, la regla de
D-181. El texto es exactamente el de `formatDateTimeEs`.

**El historial de abonos se reordena por el ancho de SU TARJETA** (`@container` y `@2xl`, 672 px de
contenido), no por el de la ventana: desde `xl` vive en una columna más estrecha que la ventana. El
encabezado de columnas va `aria-hidden`, y cada fila lleva su propio rótulo `@2xl:sr-only`
(«Registrado por», «Nota»): con columnas el rótulo se oculta a la vista pero el lector de pantalla lo
sigue leyendo, que es justo lo que un `<div>` en rejilla no da gratis.

**La tarjeta del cliente puede llevar una acción, y va FUERA del enlace** (D-168). `ClientLinkCard`
es una fila pulsable entera: meter un `<button>` dentro de su `<a>` es HTML inválido y parte la diana
grande en dos comportamientos según dónde caiga el dedo. La ranura `action` se pinta como **hermana**
de la fila, dentro de un contenedor `flex flex-col gap-2`; el enlace cambia entonces `h-full` por
`flex-1`, porque con un hermano debajo `height: 100 %` lo desbordaría. **Sin `action`, el árbol de
HTML es exactamente el de antes**: las pantallas que no la usan no cambian ni un nodo.

Esa ranura la llena **`TicketClientActions`**, uno solo para los dos portales (D-169): antes cada
`page.tsx` montaba el diálogo con sus propias clases, y con dos acciones eso se habría duplicado.
Dentro puede haber dos botones, uno, o ninguno con un aviso en su lugar:

| Acción | Condición | Módulo puro |
|---|---|---|
| «Cambiar cliente» (`ReassignTicketClientDialog`) | Vendida, sin abonos y sin coincidencia. **La rifa puede estar cerrada** (D-168) | `features/tickets/reassign-client.ts` |
| «Liberar boleta» (`ReleaseTicketDialog`) | Lo mismo **y** la rifa activa (D-169) | `features/tickets/release-ticket.ts` |

Los dos módulos son puros y reciben lo que `getTicketDetail` ya trae: `hasPaymentHistory` (cualquier
fila en `payment_allocations`), `hasLotteryMatch` y `raffleStatus`. **La página no consulta nada
más** —liberar no necesita clientes—, y las RPC vuelven a comprobarlo todo (BR-I13, BR-I14).

Se pinta **una sola** explicación, nunca dos: los abonos y la coincidencia cierran las dos puertas a
la vez, así que sus frases nombran las dos consecuencias, y solo la rifa cerrada tiene una propia. La
elige `ticketClientNotice`, que reutiliza `reassignBlockedReason` en vez de repetir sus textos. Desde
D-231 se pinta como `Notice` informativo compacto, con su icono. En el
teléfono los botones van uno debajo de otro a lo ancho, con sus 44 px; desde `sm` comparten fila.

⚠️ **La página pregunta por `hasTicketClientActions` ANTES de montar el componente**, y no es
decorativo: un elemento de React es «verdadero» aunque su componente devuelva `null`, así que pasarlo
siempre haría que `ClientLinkCard` tomara su rama con `action` para una boleta **anulada** —que
conserva su `client_id` y no tiene ni botones ni aviso— y le colgara un hermano vacío. Es la garantía
del párrafo anterior, y se rompe sola si alguien quita esa condición.

**El paz y salvo vive en «Información de venta»** (D-170; desde D-231, como última fila de esa
tarjeta, sin caja propia), junto al precio y a la fecha de venta. Es una tarea diaria, no un dato de
archivo, así que no baja a «Detalles de la boleta»; y no
entra en la ranura `action` de `ClientLinkCard`, que es de las acciones **sobre el cliente** de la
boleta. Tres formas, una sola fuente de textos (`features/tickets/clearance-receipt.ts`):

| Dónde | Qué se ve | Por qué |
|---|---|---|
| Detalle del **vendedor**, boleta vendida | `ClearanceReceiptField`: título, estado, fecha o nota, y un interruptor con **44 px** de diana | Es su entrega. La etiqueta asociada es el **título visible** (`aria-labelledby`), no un `sr-only` que repetiría la frase |
| Detalle del **vendedor**, boleta anulada · detalle **administrativo** | `ClearanceReceiptReadOnly`: estado, tipo de registro y, solo si es manual, la fecha | El personal consulta pero no cambia (BR-I15); una boleta anulada ya no tiene nada que entregar |
| Las **dos** listas de boletas | `ClearanceReceiptIndicator`, dentro de la celda «Cliente» (escritorio) o de la fila de estados (teléfono) | Ver de un vistazo a quién le falta su desprendible |

⚠️ **El `ClearanceReceiptField` necesita un `key` con el valor del servidor.** Guarda en estado lo
que le respondió la RPC —para no parpadear mientras llega la revalidación—, pero el dato cambia
**también sin tocarlo**: cambiar de cliente y liberar la boleta lo devuelven a pendiente desde la
base. Sin `key`, React conserva el estado viejo y la pantalla miente. Es la forma que documenta React
para reiniciar estado al cambiar una prop, sin efectos ni `setState` en render (D-085).

**La tabla no gana una columna, y la tarjeta no gana una línea** (D-170). La tabla ya está al límite de
ancho (D-130), así que el icono entra **dentro** del `max-w` de «Cliente» y la columna no crece; en el
teléfono el indicador comparte la fila de la insignia de pago con «Asignada». En los dos sitios se
abrevia **lo visible** y el término completo viaja en un `sr-only` (D-114), y ningún significado se
fía solo al color: los dos iconos tienen forma distinta y los dos llevan su texto.

La ayuda emergente del icono es un **`title`**, el mismo mecanismo que ya usan las otras cuatro
celdas de esa tabla. No es una preferencia de estilo: son hasta veinticinco por página en la
pantalla que más se abre, y un componente de globo montaría veinticinco raíces de JavaScript para
enseñar una frase que el navegador enseña gratis (D-170).

#### 8.7.a El detalle administrativo (D-234)

Mismas piezas que el del vendedor (`TicketDetailParts`), **otra composición**: el personal no ve la
venta ni el cobro (D-198), así que son **cuatro** tarjetas y no seis. El HTML va en el orden del
teléfono, que es también el de lectura y de foco en todos los anchos:

| Tarjeta | Qué lleva |
|---|---|
| Números de la boleta | `TicketNumbersCard`, la misma del vendedor |
| Vendedor y rifa | Dos `RecordLinkCard` con `wrap`, a la ficha del vendedor y a la de la rifa. Lado a lado cuando la tarjeta mide 36 rem o más |
| Estado y venta | Estado y estado de pago —«Pagada», «Sin pagar» o «Sin venta»—; si está vendida, una línea y debajo la fecha de venta y el paz y salvo (`ClearanceReceiptReadOnly`). Una columna hasta 22 rem de tarjeta y dos desde ahí |
| Detalles de la boleta | Creada, Aprobada —solo con fecha, o «Todavía no» en una pendiente—, Anulada y el motivo —`DetailLine long`— si se anuló, el código interno y `InternalCodeNote` |

| Ancho | Disposición |
|---|---|
| Hasta `lg` | Una columna, con las tarjetas a lo ancho |
| Desde `lg` | Dos columnas que se apilan cada una por su cuenta: la boleta (`minmax(0,22.5rem)`: números, vendedor y rifa) y su estado y su registro |

**Por qué no se emparejan tarjetas en tableta**, a diferencia del vendedor: la pareja natural sería
números | vendedor y rifa, y miden distinto. La fila estiraba «Números» con 60 px en blanco —140 con un
nombre largo—, y hacer crecer sus cajas los convertía en bloques de color vacíos: se probó y se
descartó. **Por qué las dos columnas empiezan en `lg` y no en `xl`**: en el vendedor el corte lo pone
su tabla de abonos, que aquí no existe; a 1.024 px la columna derecha tiene 492 px de contenido.

**Por qué las columnas de «Estado y venta» dependen de la tarjeta y no de la ventana:** «Pendiente de
aprobación» mide 154 px, y en dos columnas de una tarjeta de teléfono cabían 147. A partir de 22 rem de
contenido caben las dos insignias; por debajo van una debajo de otra. El detalle del vendedor tenía el
mismo par en dos columnas fijas y ahí la insignia se montaba sobre «Sin venta» a 320 y 360 px (I-173);
desde D-235 `TicketPaymentSummary` usa esta misma regla, así que los dos portales reparten igual los dos
estados con el mismo ancho de tarjeta.

**Las acciones** siguen siendo `TicketActions`, con sus condiciones, en el encabezado. En el teléfono
miden 44 px y llenan cada fila (`size="touch"` y `grow`, la receta de D-109); hasta `lg` van en su
propia fila bajo el título (`PageHeader stackActions`), porque a 834 px cinco botones junto al título
lo partían en dos líneas. «Aprobar boleta» sigue subiendo a la cabecera compacta (D-150).

### 8.8 Navegación del teléfono: barra inferior (D-106)

En móvil no hay barra lateral ni drawer. Hay una **barra inferior fija** con cuatro opciones, y el
resto del menú se lee desde el menú de usuario.

```
                 navItems  (una sola lista por portal)
                     │
        ┌────────────┼──────────────┐
        │            │              │
   NavLinks      BottomNav      UserMenu
   (todas)       (primary)      (el resto, md:hidden)
   hidden md:flex  md:hidden
```

| Portal | Barra inferior (`primary`) | Menú de usuario, solo en móvil |
|---|---|---|
| Owner / Admin | Panel · Boletas · Clientes · Pagos | Rifas · Vendedores · Reportes · Administradores |
| Seller | Panel · Boletas · Clientes · Pagos | Mi equipo · Reportes |

**Las rutas y los permisos no cambiaron**: solo cambió desde dónde se entra en el teléfono.

| Regla | Dónde vive |
|---|---|
| Qué entrada es primaria y su etiqueta corta | `NavItem.primary` / `NavItem.shortLabel`, declarados en el `layout.tsx` de cada portal |
| Qué entrada se enciende | `isNavItemActive` (`nav-active.ts`), compartida con la barra lateral |
| Alto de la barra y hueco que debe dejar el contenido | `--bottom-nav-height` / `--bottom-nav-space` (`globals.css`) |
| Reserva de ese hueco | `AppShell`, **una vez**; ninguna pantalla añade margen por su cuenta |
| Altura de la barra de selección múltiple | `bottom: var(--bottom-nav-space)`: se apila encima, no la sustituye |
| Hueco de esa segunda barra | `--selection-bar-space`, que vale 0 hasta que la barra aparece (D-110) |

**Dos barras apiladas, un solo sitio donde se reserva su hueco (D-110).** La de selección múltiple
solo existe mientras hay boletas marcadas, así que su hueco tampoco es fijo: la barra se marca
`data-selection-bar`, `globals.css` traduce esa marca a `--selection-bar-space` bajo `md`, y
`AppShell` la suma al `padding-bottom` del contenido junto a la de navegación. **Ninguna pantalla
dibuja un elemento vacío para hacerse sitio**: uno en flujo se queda donde está escrito —en medio de
la lista— y el hueco hace falta al final. Además, la barra va envuelta en un `display: contents`,
porque el margen de un `space-y-*` cuenta para colocar un elemento fijo y la levantaba 24 px sobre la
navegación.

En el portal del vendedor la barra dice **«Boletas»**, **«Clientes»** y **«Pagos»** (`shortLabel`),
mientras el título de la pantalla sigue diciendo «Mis boletas». A 320 px cada opción dispone de
~72 px y el posesivo no cabe; el término del glosario es el mismo.

**En una pantalla que no está en la barra —Mi equipo, Rifas, Reportes— no se enciende ninguna
opción.** Es lo correcto: la barra dice dónde estás, no dónde estuviste.

**Área segura.** `env(safe-area-inset-bottom, 0px)`. No se activó `viewport-fit=cover`: sin ella el
navegador ya mantiene los elementos fijos por encima del indicador del iPhone, y activarla metería el
contenido bajo la muesca en **todas** las pantallas. El valor de repuesto deja el cambio preparado
por si algún día se activa.

**El icono llega sin tamaño** desde el `layout.tsx`: lo pone quien lo pinta —16 px en la lateral y en
el menú de usuario, 24 px en la barra inferior—, porque el mismo elemento de React se usa en los
tres sitios.

---

### 8.9 La lista de boletas: una fuente de datos, dos presentaciones (D-107)

```
                     listTickets()   ← filtra, ordena y pagina en SQL
                          │
                   TicketListItem[]  ← el MISMO arreglo para las dos
                          │
                    TicketsList      ← data-tour="data-table"
                    ┌─────┴─────┐
              md:hidden      hidden md:block
            TicketCardList   TicketsTable
              (teléfono)      (escritorio)
```

**Ni una consulta más.** `TicketCardList` no consulta, no tiene efectos y no guarda estado: pinta lo
que el listado ya traía. El cliente, el estado de pago y el precio salen de las mismas columnas que
alimentaban las celdas que la tabla ocultaba bajo `md`. **No hay N+1**: 25 boletas siguen siendo una
sola lectura.

**Quién elige cuál se ve:** Tailwind. Las dos se renderizan y el navegador oculta una con
`display:none`, que además la saca del árbol de accesibilidad —un lector encuentra **una** lista, no
dos—. `useIsCompactScreen()` **no** decide esto: el servidor no conoce el ancho y habría un parpadeo
en cada carga. La consulta de medios sigue decidiendo solo comportamiento (si tocar marca o abre).

| Dato | En la tabla | En la tarjeta |
|---|---|---|
| Números diario y semanal | **una** columna, «Boleta», con la leyenda «Diario · Semanal» debajo (D-130) | primera línea, `1234 / 5678`, y la leyenda en la segunda |
| Precio | columna a la derecha, `—` si no hay | primera línea a la derecha; **se omite** si no hay venta |
| Cliente | columna, recortada con `truncate` | tercera línea; «Sin cliente» cuando no lo tiene |
| Estado y estado de pago | dos columnas; «Estado» solo desde `lg` | cuarta línea: insignia del **pago** y, en gris, «Asignada» |
| Abonado, falta y progreso | tres columnas (D-130) | **pie financiero**, solo si la boleta está vendida |
| Rifa y vendedor | columnas; «Vendedor» desde `lg`, «Rifa» desde `2xl` | en la leyenda, truncadas (`R001 · Ana Torres`) |

**Comportamiento:** el mismo de la fila, reutilizando `row-activation.ts` y `useLongPress`. Toda la
tarjeta abre el detalle; en modo selección marca, y entonces la flecha desaparece. La casilla de
«toda esta página» —el equivalente al encabezado de la tabla— va en una barra propia sobre la lista,
y sin ella se perdería también la oferta «Seleccionar las N boletas del filtro».

**Filtros en el teléfono:** el buscador siempre visible; los desplegables detrás de «Filtros (n)», en
una hoja inferior (`components/ui/sheet.tsx`). Se escriben una vez y se pintan en los dos sitios con
`idPrefix` distinto; la hoja solo existe en el DOM mientras está abierta, así que en escritorio no
hay etiquetas duplicadas. El contador cuenta filtros, **no** la búsqueda: esa ya se ve escrita.

**Dónde se usa:** los dos listados de boletas y «Ver seleccionadas». `TicketsTable` ya no se llama
directamente desde ninguna pantalla. Las boletas de la ficha de un cliente dejaron de usar esta
lista en D-130 y tienen la suya (§8.14.b).

**El dinero de cada fila (D-130).** «Abonado», «Falta» y «Progreso» salen de `ticketFinancials()`
—`features/tickets/financials.ts`—, una función pura que reutiliza `calculateCollectionSummary` y
que usan **las cuatro** presentaciones de una boleta con dinero: estas dos, las dos de la ficha del
cliente y el resumen del detalle. Sigue sin haber una consulta por fila: `sale_price` y
`paid_amount` ya venían en `TicketListItem`. Las columnas de dinero se ordenan por la **cifra**
(`accessorFn`), no por el texto formateado.

**Anchos (D-130).** La tabla pasó de 8 a 12 columnas, así que `DataTable` gana `meta.showFrom`
(`'lg' | 'xl' | '2xl'`), que **manda sobre** `hideOnMobile` —las dos clases juntas se pisaban—:

| Ancho | Columnas |
|---|---|
| < 768 px | tarjetas, sin tabla |
| 768–1023 | Boleta · Cliente · Pago · Abonado · Falta · Progreso · Precio |
| 1024–1535 | \+ Vendedor · Estado |
| ≥ 1536 | \+ Rifa |

Medido en el navegador: a 1.280 px la tabla mide 959 px en 959 de hueco, en los dos portales. El
nombre del cliente se recorta con `max-w` + `truncate` porque las celdas llevan `whitespace-nowrap`
y un nombre largo se llevaba 409 px de ancho mínimo (la trampa de D-125).

`meta.align` acepta además `center`, y lo usa **«Progreso»**: «Falta» va pegada a la derecha de su
celda, así que una barra alineada a la izquierda de la suya quedaba a 16 px de la cifra —solo el
relleno de las dos celdas— y las dos columnas se leían como una. Centrada y con `px-2` propio, la
separación sube a **31 px**; lo paga la barra, que baja a 56 px hasta `2xl`, porque a 1.280 px la
tabla del portal administrativo no tiene ni un píxel de sobra.

### 8.10 La cabecera de «Boletas»: un bloque con ritmo (D-108)

Lo que hay entre el título y la primera boleta ocupaba **376 px de 844** en un teléfono de 390 px.
Ahora ocupa **322**, con este orden y sin ningún dato menos:

```
Mis boletas                       [ + Crear boletas ]   ← misma fila (inlineActions)
Busca por el número de la boleta o por el nombre…       ← ancho completo, fila propia
[ Número de boleta o cliente            ] [ 🔍 ]        ← 44 px (touchSize)
[ ⚙ Filtros ] [ ☑ Seleccionar varias ]                  ← 44 px, `grow`, md:hidden
─── las tarjetas ───
```

| Pieza | Qué cambió | Alcance |
|---|---|---|
| `PageHeader` | Nueva variante **opcional** `inlineActions`: rejilla donde el título y la acción comparten fila 1 y la descripción ocupa entera la fila 2. **Sin la bandera, el árbol de siempre, intacto** | `/seller/tickets` (D-108) y `/seller/clients` (D-136); el resto no cambia |
| `SearchInput` | Nueva bandera **opcional** `touchSize`: campo y botón de 44 px bajo `md`, 36 px a partir de ahí | Solo la lista de boletas |
| `TicketFilters` | El recuadro (`border` + `p-4`) pasa a ser **de escritorio**: bajo `md` no hay caja. Nuevo hueco `secondaryAction` para el segundo botón de la fila | Los dos listados de boletas |
| `TicketSelectionModeButton` | **Nuevo.** Lo único que necesita el contexto de selección para encender o apagar el modo | Los dos listados de boletas |
| `TicketSelectionToolbar` | Deja de dibujar el botón de modo. Cuando no tiene nada que decir se queda en **`sr-only`**, no desmontado | Los dos listados, también en escritorio |

**Por qué el botón de modo salió de la barra de selección.** Su sitio en pantalla está junto a
«Filtros» —las dos preparan la lista— pero ese botón lo dibuja `TicketFilters`, que no vive dentro
del proveedor de selección en todos sus usos posibles. En vez de hacerle llamar al contexto, recibe
el nodo ya construido. Quien lo pasa decide además cuándo **no** pasarlo: `rows.length > 0`, la misma
condición que tenía la barra.

**Por qué la barra vacía queda en `sr-only` y no desmontada.** Contiene la región `aria-live` del
recuento, que debe estar montada **antes** de cambiar para que un lector la anuncie. Visible con
texto vacío costaba dos huecos de 24 px; `sr-only` la saca del flujo y la conserva anunciable.

**Por qué los botones usan `grow` y no mitades.** A 320 px una mitad son 140 px y «Seleccionar
varias» necesita 160. Con `grow` cada uno parte de su texto y se reparte lo que sobre. Peor caso
medido —320 px, «Filtros (5)»—: 114 + 8 + 166 = **288 px**, justo el ancho disponible.

**Escritorio no cambió**, salvo dos detalles que mejoran: el recuadro y sus desplegables siguen
igual, y desaparecen los 24 px muertos que dejaba la barra de selección vacía entre el recuadro y la
tabla.

### 8.11 Dos cabeceras de boletas, dos disposiciones (D-108, D-109)

Las dos pantallas que listan boletas comparten todo menos el encabezado: el buscador, el recuadro que
desaparece bajo `md` y la fila «Filtros» + «Seleccionar varias» salen de `TicketFilters`, que es la
misma pieza. Lo que cambia es **cuántas acciones tiene cada una**.

| | `/seller/tickets` | `/owner/tickets` |
|---|---|---|
| Título | «Mis boletas» (125 px) | «Boletas» (79 px) |
| Acciones | **1** — «Crear boletas» (132 px) | **2** — «Crear en lote» + «Nueva boleta» (272 px) |
| Disposición en el teléfono | Acción **en la fila del título** (`inlineActions`) | Acciones en **fila propia de 44 px**, de lado a lado |
| Cabe a 320 px | 125 + 12 + 132 = **269** ≤ 288 ✅ | 79 + 12 + 272 = **363** > 288 ❌ |
| Cómo se pide | Bandera `inlineActions` de `PageHeader` | `h-11 grow md:h-9 md:grow-0` en cada botón |

**Por qué la de dos acciones no usa una bandera.** `PageHeader` lo comparten 27 pantallas y esto
afecta a una: las clases van en los botones, donde se leen junto a lo que modifican, igual que
`touchSize` en `SearchInput` y `h-11 grow` en la fila de «Filtros». `PageHeader` no impone tamaño a
sus acciones y no debe empezar a hacerlo.

**Escritorio es idéntico en las dos**: acciones a la derecha del título, 36 px, ancho de contenido.

---

### 8.12 La paginación: un componente, dos repartos del ancho (D-111)

`DataTablePagination` es el **único** sitio donde se pagina: lo usan los ocho listados (boletas,
clientes y pagos de los dos portales, y dos reportes). Sigue siendo paginación de servidor —`page` en
la URL, el RSC reconsulta con `range()`— y eso no cambió. Lo que cambió es cómo reparte el ancho.

```
Teléfono (< md)                          Escritorio (≥ md, sin cambios)

      1–25 de 118 boletas                1–25 de 118 boletas   [‹ Anterior][Página 1 de 5][Siguiente ›]

[‹ Anterior]    1 de 5    [Siguiente ›]
```

| Regla | Dónde vive |
|---|---|
| Nombre de lo que cuenta cada lista, en singular y plural | `LIST_ITEM_LABELS` (`src/lib/constants.ts`); el parámetro `items` es **obligatorio** |
| Alto táctil y aire lateral solo en el teléfono | `h-11 has-[>svg]:px-3 md:h-8 md:has-[>svg]:px-2.5` en los dos botones |
| Que el indicador quede centrado entre los botones | `flex-1 text-center md:flex-none` |
| Que «Página» se anuncie aunque no se vea | `sr-only md:not-sr-only` |

**Tres cosas que no son evidentes:**

1. **El reporte de recaudo pagina días, no pagos.** Una fila es un día con su total. Por eso `items`
   no tiene valor por defecto: un genérico habría escondido el error.
2. **12 px de aire lateral, no 16.** A 320 px, con 16 px el indicador se queda con 48 px y «1 de 257»
   se parte en dos líneas. Con 12 px quedan 64, suficientes hasta para «1 de 1024».
3. **El corte es `md`, no `sm`.** Era el último componente que cambiaba de forma en 640 px, cuando la
   aplicación entera se vuelve teléfono en 768 (§8.8, §8.9). El tope de 448 px (`max-w-md`) evita que
   entre 448 y 768 los botones se separen a los extremos de una ventana ancha.

### 8.13 El panel del vendedor: ocho regiones y UN orden (D-112, D-171, D-175, D-180)

Rediseñado el 2026-08-25 (D-112), recompuesto en tres niveles el 2026-09-08 (D-175) y con la parte
superior rehecha el 2026-09-09 (D-180). **Una sola rejilla de 12 columnas** desde `md`, y desde
D-180 **un solo orden**: el del documento, que es también el visual en el teléfono.

```
Escritorio (≥ lg)                              Teléfono y tableta

Hola, X                                        Hola, X
[aviso ámbar de pendientes]                    [aviso ámbar de pendientes]
[Comparte tu catálogo 7][Loterías 5]           Comparte tu catálogo
[          Estado de cobro 12          ]       Loterías
[ Mis boletas 7 ][ Ganancia 5 ]                Estado de cobro
[ Recaudado 7   ][ Actividad reciente 5 ]      Mis boletas · Ganancia
[             Instalar 12              ]       Recaudado · Actividad reciente
[          Accesos rápidos 12          ]       Instalar · Accesos rápidos
```

**Se acabaron las clases `order-*`** (D-180). Hasta D-175 el teléfono reordenaba para subir los
accesos rápidos por encima del dinero; con el catálogo y las loterías abriendo la pantalla eso ya
está resuelto para los dos, así que el orden del documento vuelve a ser el visual — que es además el
único que puede seguir quien escucha la pantalla. Lo vigila `panel-vendedor-movil.spec.ts`, que
compara las dos listas.

El recuadro de **resultados oficiales** (D-147, §8.19) es ahora una región más de la rejilla, en
forma **compacta** (`variant="compact"`), y conserva íntegro su límite de Suspense: el hueco viaja en
el armazón y el recuadro llega después, por el mismo flujo (§8.19.d).

> **Los anchos están medidos, no supuestos** (D-180). A 1360 px el contenido son 1089, así que 7
> columnas dan 625 px de tarjeta —575 de contenido— y 5 dan 440. El catálogo va a 7 porque necesita
> **512 px de contenido** para poner sus tres botones en línea; las loterías, a 5, porque en compacto
> son dos filas de texto. Por debajo de `lg` los dos se apilan: a 768 px el contenido son 656 —la
> barra lateral ya está, encogida a iconos— y repartirlo 7/5 dejaría la tarjeta de loterías en 259 px,
> donde «Bogotá · mañana, 10:30 p. m.» se parte en tres renglones.

**Qué hay dentro de «Estado de cobro»** (`CollectionStateCard`, D-171). Encabezado con el inventario
**operativo**, el resumen del dinero (Total vendido · Ya cobraste · Falta cobrar · Avance del cobro,
con `LinearProgress`) y, bajo una línea, «Boletas vendidas según su pago»: el grupo **Falta cobrar**
con sus dos columnas enlazadas —«Sin pagos» y «Con abonos»— más la igualdad escrita, y el bloque
**Pagadas**. Los tres bloques son enlaces a `/seller/tickets` ya filtrado, como lo eran las tres
columnas de la «Cobranza» anterior.

**La insignia del encabezado dice «boletas activas», y es `disponibles + vendidas`** (D-173). **No**
es `tickets_total`: esa columna de `v_seller_summary` es `count(*)` sobre todas las boletas del
vendedor —borradores, pendientes de aprobación y anuladas incluidas—, así que las dos cifras que se
enseñan al lado no la alcanzan y la tarjeta dejaba una diferencia sin explicar. El recuento completo
sigue existiendo, en «Mis boletas», con su propio nombre: **«Registradas»**. Las pendientes de
aprobación no se pierden: las nombra y las cuenta el aviso ámbar de arriba de la misma pantalla.

**El detalle por estado de pago es OPCIONAL, y por una razón concreta** (D-173). `pending_amount` se
reparte entre «Sin pagos» y «Con abonos» por una identidad que garantizan `payment_status` (columna
generada), `tickets_paid_amount_range` y `tickets_assigned_requires_sale`; el desarrollo está en la
cabecera de `collection-breakdown.ts`. Lo que la base **no** garantiza es que las dos consultas que
alimentan la sección describan el mismo instante, así que `buildCollectionBreakdown` comprueba la
identidad y, si no se cumple, devuelve `detail: null`: la pantalla conserva el total autoritativo y
**no escribe la ecuación ni ninguna cifra por estado**. Nunca acota una cifra para que la suma cuadre.

**Cómo se consigue con una sola rejilla.** El contenedor es `grid grid-cols-1` en el teléfono y
`md:grid-cols-12 md:items-start` desde ahí arriba; cada región declara sus columnas en su propio
`className` (`md:col-span-12 lg:col-span-7`, etc.). `items-start` es una decisión, no un descuido: en
una fila de dos, estirar la corta hasta la larga solo produce un hueco.

> Esta rejilla sustituyó (D-175) a la de dos columnas con envoltorios `contents` y clases `order-*`
> que describía D-112, y **la descripción anterior sobrevivió aquí hasta D-180**: es la clase de
> desfase que `AGENTS.md` §1 manda reportar en vez de arrastrar. Lo que se conserva de D-110 —el
> recurso de `contents` para que un envoltorio desaparezca bajo un breakpoint— sigue vigente en §8.8;
> aquí ya no hace falta porque no hay envoltorios.

**Container queries, no `sm:`.** Estas tarjetas ocupan media pantalla en escritorio, así que el
tamaño de la **ventana** no dice nada sobre el espacio que tienen dentro. Dos piezas responden al
ancho de su tarjeta con `@container`:

| Pieza | Umbral | Por qué |
|---|---|---|
| «Estado de cobro» (`CollectionStateCard`) | `@min-[280px]` y `@min-[640px]/estado` el resumen del dinero (1 → 2 → 4 columnas) · `@min-[400px]` y `@min-[820px]/estado` el tamaño de sus cifras · `@min-[380px]/estado` las dos columnas de «Falta cobrar», el aire de los bloques y la fila de «Pagadas» | Una consulta de contenedor mide la **caja de contenido**, así que los 48 px de `px-6` ya están descontados: 240 px en una pantalla de 320, 293 en una de 375, 416 en una tableta y 1039 en escritorio. Medido en la aplicación, no deducido (D-171) |
| «Mis boletas» de 3×2 a seis en fila (`TicketsOverviewCard`) | `@min-[400px]/tickets` | Con `sm:` eran seis columnas de 43 px dentro de una tarjeta de media pantalla |
| «Comparte tu catálogo»: icono encima del texto → icono al lado (`SellerCatalogCard`) | `@lg/acciones` (512 px) | «Copiar enlace» mide 96 px a 14 px/500 + 16 de icono + 8 de hueco + 24 de aire = 144 px de botón; con el reparto 1,4 / 1 / 1 la fila necesita 144 × 3,4 + 16 = 506. A 448 los tres cabían pero el texto se partía **dentro** del botón (D-180) |
| El detalle de las loterías, de una columna a dos (`LotteryResultsBody`) | `@3xl/detalle` (768 px) | Solo en `variant="compact"`. El recuadro completo conserva `lg:` —consulta de ventana—; dentro de una tarjeta de 440 px eso partiría en dos columnas de 190 (D-180) |

> **Y una altura que NO es de contenedor** (D-181): «Comparte tu catálogo» y «Loterías» llevan `lg:self-stretch` para medir lo mismo mientras comparten fila. Es la excepción a `items-start`, y solo para estas dos: abren la pantalla juntas, y dos bordes inferiores desalineados a 40 px se leen como un descuadre. El aire sobrante del catálogo va **encima** de sus botones (`mt-auto`), no debajo.

> El anillo de `FinancialSummaryCard` ocupaba esta tabla hasta D-171 con `@min-[280px]` / `@min-[400px]`
> / `@min-[560px]`. Esa tarjeta ya no existe.

**`cn` sabe distinguir un rol tipográfico de un color, y hubo que enseñárselo** (D-172, `I-099`
cerrada). `cn` es `twMerge(clsx(...))`, y `tailwind-merge` decide qué es un `text-*` por su valor: si
está en la escala `text` del tema es un tamaño, y si no, lo da por color. Los 14 roles se declaran
como `--text-<rol>` en el `@theme` de `globals.css`, así que caían del lado de los colores y **un rol
y un color en la misma lista fusionada se descartaban entre sí, en silencio** —los botones salían a
16 px en vez de 14, los errores de formulario no salían en rojo—. `src/lib/utils.ts` extiende esa
escala con los roles, que es describir lo que ya son; ese tema alimenta **un solo** grupo,
`font-size`, comprobado sobre `getDefaultConfig()`. **No se usa `clsx` a secas en ningún consumidor**:
hay un único ayudante de composición. La lista de roles vive junto a `cn` y una prueba lee
`globals.css` para que no se separen (`tests/unit/cn.test.ts`).

> La fila de cuatro indicadores que miraba la ventana (`sm:grid-cols-2 xl:grid-cols-4`) **ya no
> existe**: D-175 la retiró —tres de sus cuatro cifras las decía «Estado de cobro» treinta píxeles
> más abajo— y la cuarta, «Ganancia por boleta», tiene región propia.

**Gráficos: SVG en el servidor, sin librería.**

| Componente | Cómo escala |
|---|---|
| `DonutChart` | `stroke-dasharray` sobre un lienzo 100 × 100. **El tamaño lo pasa quien lo usa**: crecer con la ventana se comía lo que va al lado. En el centro va **solo el porcentaje recaudado**, dimensionado en `cqw` contra el propio anillo, así que no se sale nunca; el dinero se lee fuera (D-124). Un segmento diminuto conserva un arco mínimo: una parte que vale dinero no puede ser invisible. **Desde D-171 no lo usa ninguna pantalla**: era exclusivo de `FinancialSummaryCard`; se conserva como pieza del sistema de diseño (`I-100`) |
| `TrendChart` | `viewBox` con proporción conservada y `vector-effect="non-scaling-stroke"`. Los textos del eje van **fuera** del SVG, en la misma rejilla: dentro crecerían con él. Cada punto lleva `<title>` (globo nativo, cero JavaScript) y debajo va la misma información en una lista `sr-only` |

**Qué depende del período y qué no.** El selector escribe `range` en la URL (`7d`, `30d`, `month`,
`last-month`; el valor por defecto no se escribe). Manda sobre el dinero recaudado, su comparación
con el período inmediatamente anterior y la tendencia diaria. El inventario y la cobranza son la foto
de hoy: la base guarda el estado **actual** de cada boleta, no el que tenía hace siete días.

**Consultas.** Dos nuevas, dentro del mismo `Promise.all` que ya existía:

| Función | Fuente | Nota |
|---|---|---|
| `getSellerPartialTicketTotals` | `v_ticket_balances`, boletas `assigned` + `partial` | La **única** cifra que `v_seller_summary` no da. Todo el reparto por estado de pago se deduce de ella (`collection-breakdown.ts`), y por eso **no hizo falta migración** — tampoco en D-171, que solo añadió `pendingBy` al mismo módulo puro. Tope de 5.000 filas: por encima devuelve `null` y los grupos se quedan con sus recuentos y el pendiente total, sin repartirlo |
| `getSellerActivity` | `report_payments_by_day` y `report_payment_totals` (migración `0013`) | Las mismas que alimentan el reporte de recaudo. Se lee `active_amount`: un pago anulado permanece en el historial pero no es dinero recibido |

**Y una cifra más de la MISMA lectura, sin consulta nueva** (D-180). `getSellerDashboard` devuelve
además `availableByRaffle`: las boletas disponibles **por rifa**, agrupadas desde las filas de
`v_seller_summary` que ya leía —esa vista agrupa por `raffle_id`— y usadas por «Comparte tu catálogo»
para decir cuántas publica el catálogo. **No** se usa `totals.ticketsAvailable`, que suma todas las
rifas mientras el catálogo publica una sola (`memberships.public_raffle_id`, BR-K08): serían dos
cifras distintas para lo mismo en dos pantallas del mismo vendedor. Ninguna consulta añadida, ningún
`fetch` nuevo, y el recuento público (`public_catalog_seller`) sigue sin llamarse desde el panel.

Y **tres menos**: `getSellerDashboard` dejó de pedir el recuento de clientes, los clientes recientes y
las ventas recientes, que ninguna pantalla pinta ya y se pedían también en `/seller/payments`.

**Reglas de negocio: ninguna cambió.** Los estados de pago siguen saliendo de `v_seller_summary`, la
comisión de `commission_summary` y el precio de `raffles.ticket_price`. Sin migraciones y sin
dependencias nuevas.

---

### 8.14 La ficha del cliente: una tira de datos y dos listados con tarjeta (D-113)

Rediseñada el 2026-08-25. **La misma pantalla en los dos portales**, con las diferencias que impone
el rol y ninguna más.

```
[←] Nombre  (Activo)              [+ Registrar abono] [Editar] [Archivar cliente]
[ Teléfono │ Correo │ Alta │ Estado ]      ← una fila en lg; 2 x 2 en el teléfono
[ Boletas ][ Total comprado ][ Total pagado ][ Saldo pendiente ]   ← KpiCard, 4 en xl
┌ Boletas de este cliente ─────────────────────────────┐
│  tabla (escritorio) / tarjetas (teléfono), sin borde │
└──────────────────────────────────────────────────────┘
┌ Historial de abonos ──────────────[+ Registrar abono]┐
│  tabla de pagos, sin borde                           │
└──────────────────────────────────────────────────────┘
```

| Pieza | Dónde vive | Qué hace |
|---|---|---|
| `ClientInfoCard` | `features/clients/components/` | Teléfono, correo, alta y estado —más el vendedor en el portal administrativo—, cada uno con su icono en cuadrado. **Cuadrícula 2 × 2 en el teléfono** y una sola fila desde `lg`; lo que separa las celdas son bordes, no `gap`, y por eso la tarjeta mide 167 px y no 262. Las notas, cuando las hay, bajan a su propia línea |
| `ClientTotals` | `features/clients/components/` | Las cuatro cifras de `v_client_balances` en `KpiCard`, la tarjeta del panel (D-112) |
| `TableSection` | `components/data/` | La tarjeta con título y acción que envuelve cada listado. `SECTION_TABLE_CLASSES` aplana la tabla de dentro para no dibujar dos bordes |

**Qué se oculta y qué no.** Solo se esconde lo que es **constante por construcción**: la lista está
filtrada por `clientId`, así que no hay columna «Cliente» —repetiría el mismo nombre en todas las
filas—. «Rifa» y «Vendedor» existen solo en el portal administrativo, porque ahí sí pueden variar;
en el del vendedor la rifa es siempre la misma (D-088).

**Desde D-130 el listado de boletas de esta ficha es suyo** (`ClientTicketsList`), no la lista larga
de «Mis boletas». Ver §8.14.b.

**Acciones.** «Registrar abono» es la única de color y aparece dos veces —encabezado e historial—
bajo la **misma** condición de siempre: saldo pendiente mayor que cero y cliente no archivado. El
portal administrativo no la tiene: registrar abonos es del vendedor. La del encabezado lleva
`aria-label` con el nombre del cliente, para que quien la oiga sepa de quién es el abono.

**Sin consultas nuevas:** `getClientDetail`, `listTickets({ clientId })` y `listClientPayments`, las
mismas tres de antes y en el mismo `Promise.all`.

### 8.14.b «Boletas de este cliente»: la otra lista de boletas (D-130)

Mismo dato, otra pantalla, otro diseño. La ficha de un cliente enseña tres o cuatro boletas y lo
que se hace con ellas es decidir cuánto cobrarle; «Mis boletas» enseña veinticinco y lo que se hace
es encontrar una. Forzar una sola fila para las dos obliga a elegir una densidad y estropear la
otra, así que se comparte la lógica y no la disposición.

```
            listTickets({ clientId })   ← la MISMA consulta de siempre
                      │
               TicketListItem[]
                      │
              ClientTicketsList
              ┌───────┴────────┐
          md:hidden       hidden md:block
   ClientTicketCardList   ClientTicketsTable
```

| | «Mis boletas» | «Boletas de este cliente» |
|---|---|---|
| Volumen | cientos | tres o cuatro |
| Fila de escritorio | 57 px, cifras de 14 px | 81 px, cifras de 16 px con «de $120.000» debajo |
| La barra | columna propia, «Progreso» | dentro de «Estado de pago», bajo su insignia |
| Saldo | columna «Falta» | columna «Saldo pendiente» |
| Tarjeta de teléfono | fila con pie financiero (166 px) | tarjeta con borde y cifras de 20 px (227 px) |
| Cliente | una columna | no se repite: es el dueño de la ficha |

**Lo que sí se comparte:** `ticketFinancials()`, `PaymentStatusBadge`, `InventoryStatusBadge`,
`PaymentProgressBar`, `RowChevron`, `TicketNumbersCell` y `formatCOP`. Es lo que garantiza que la
misma boleta diga lo mismo en las dos pantallas y en el detalle: hay **una** resta, no tres.

**Sin selección múltiple:** esta ficha no ofrece acciones en lote, así que no hay casillas ni
pulsación larga. La fila y la tarjeta sí abren el detalle, con las reglas de `row-activation.ts`.

### 8.15 Aplicación instalable: manifiesto, service worker y actualización (D-115 a D-119)

La misma aplicación web, con otra puerta de entrada. **No hay un segundo enrutador, ni un segundo
inicio de sesión, ni un segundo juego de tokens.** El manifiesto arranca en `/`, que es el reparto por
rol que ya existía.

| Pieza | Archivo | Qué es |
|---|---|---|
| Manifiesto | `src/app/manifest.ts` | Ruta de metadatos de Next; se sirve estática en `/manifest.webmanifest` |
| Service worker | `public/sw.js` | Archivo **estático**, sin build. Lo sirve el CDN |
| Registro y aviso de versión | `src/features/pwa/components/ServiceWorkerManager.tsx` | Montado una vez en el armazón raíz |
| Ofrecimiento de instalar | `InstallPrompt.tsx` (tarjeta, **arriba** de los dos paneles) + `InstallMenuItem.tsx` (menú de usuario) | Los textos, en `copy.ts`; quién puede instalar, en `install-store.ts`; las reglas puras, en `install-state.ts` (D-123) |
| Pantalla sin conexión | `src/app/offline/page.tsx` + `components/OfflineRetry.tsx` | `force-dynamic`, pública, precargada por el worker |
| Constantes compartidas | `src/lib/pwa.ts` | Nombre, descripción, color y versión |
| Iconos | `public/icons/` | Seis PNG **generados**, nunca editados a mano |
| Logo, y cómo se cambia | `public/icons/source/*.svg` + `scripts/generate-icons.ts` | `npm run icons`. Soltar los SVG nuevos y ejecutar; los nombres de salida no cambian, así que el manifiesto no se toca (D-122) |

**Qué guarda el worker y qué no** está en D-116, en una tabla, con la razón de cada línea. La regla
corta: **archivos con huella de contenido, sí; cualquier cosa que lleve datos de una persona, no** —ni
el HTML de una pantalla, ni un payload RSC, ni `/api`, ni nada que no sea `GET`.

**Cómo se entera de una versión nueva.** El worker es un archivo estático, así que sus bytes no
cambian con un despliegue. Se registra como `/sw.js?v=<versión>`, y esa versión la calcula
`next.config.ts` en tiempo de build a partir del commit (resumida con sha256, para no publicar el
commit) y la inyecta con `env`. Cada despliegue cambia la dirección → el navegador instala el worker
nuevo → **se queda esperando** → la persona pulsa «Actualizar» y solo entonces se activa y se recarga.

**Dos invariantes que conviene no romper:**

1. **Ninguna respuesta autenticada entra en Cache Storage.** Por eso no hay nada que limpiar al
   cerrar sesión. El día que algo empiece a guardarse, hay que añadir el borrado a la vez.
2. **El HTML nunca sale de la caché**, así que no puede haber una mezcla de «documento de la versión
   N+1 con fragmentos de la versión N». Cada navegación trae el documento vigente, que pide los
   fragmentos de su propio despliegue.

#### 8.15.a Por dónde entrará Firebase Cloud Messaging

> ⚠️ **CORREGIDO EL 2026-09-11 (D-187): NO se va a usar Firebase.** Las notificaciones se hacen con
> **Web Push estándar** —VAPID (RFC 8292) y cifrado `aes128gcm` (RFC 8291)—, implementado sobre el
> `crypto` de Node, **sin SDK y sin dependencia nueva**. El diseño vigente está en **§8.24** y en
> D-187; esta sección se conserva por dos razones: es el contexto histórico de D-115, y **su
> advertencia central sigue siendo exactamente igual de válida** —hay un solo service worker, su
> alcance es la raíz, y los oyentes van **al final de `public/sw.js`**—.
>
> Lo que cambia respecto a lo que sigue: **no entra `importScripts()` de Firebase**, no hay
> `getToken()` ni `vapidKey` de FCM, y **la CSP no se abre a ningún dominio nuevo** —ni
> `fcmregistrations.googleapis.com`, ni `firebaseinstallations.googleapis.com`, ni `gstatic.com`—,
> porque al servicio de push lo llama el **servidor**, no el navegador. De la tabla de «cuatro cosas
> que habrá que tocar» siguen en pie las **dos últimas**: la versión del worker y el permiso de
> notificaciones, que se pide **en una pantalla y nunca al cargar**.
>
> El comentario de cabecera de `public/sw.js` («SITIO RESERVADO PARA LAS NOTIFICACIONES (Firebase
> Cloud Messaging)») queda **desactualizado** y se corrige en la Etapa 4, cuando se toque el archivo.

Todavía **no se implementa nada** de notificaciones —ni SDK, ni tokens, ni permisos, ni `push`, ni
`notificationclick`—, pero la arquitectura se eligió para que quepan sin reescribir nada. Lo que hay
que saber cuando llegue el momento:

**Hay UN service worker y su alcance es la raíz.** Ese es el punto entero. La trampa clásica de FCM en
web es que su documentación te lleva a crear un `firebase-messaging-sw.js` en la raíz del sitio: eso
sería un **segundo** worker compitiendo por el mismo alcance `/`, y el navegador solo deja uno
controlando cada página. El resultado habitual es que uno de los dos deja de recibir eventos, de forma
intermitente y muy difícil de depurar.

**La salida correcta, en tres pasos:**

1. Los oyentes `push` y `notificationclick` se añaden **al final de `public/sw.js`**, en su propia
   sección. Ese archivo ya separa por responsabilidad —caché de archivos, actualización de la
   aplicación, reserva sin conexión— y las notificaciones son una cuarta sección, no un remiendo
   dentro de `fetch`.
2. Si se usa el SDK de Firebase dentro del worker, entra con `importScripts()` de los paquetes
   `firebase-app-compat` / `firebase-messaging-compat`, **al principio del archivo**. Si se decide
   manejar `push` a mano —el evento es estándar y el cuerpo es el que envíe el backend—, no hace falta
   ni el SDK, y la CSP no tendría que abrirse a `gstatic.com`.
3. En la página, `getToken()` recibe **la registración que ya existe**, nunca una nueva:

   ```ts
   const registration = await navigator.serviceWorker.getRegistration()
   await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration })
   ```

**Cuatro cosas que habrá que tocar y conviene tener localizadas desde ahora:**

| Qué | Dónde | Por qué |
|---|---|---|
| `connect-src` de la CSP | `src/lib/security-headers.ts` | FCM habla con `fcmregistrations.googleapis.com` y `firebaseinstallations.googleapis.com` |
| `script-src`, solo si se usa el SDK | mismo archivo | `importScripts` desde `www.gstatic.com` |
| La versión del worker | `?v=` de `src/lib/pwa.ts` | Cambiar el worker cambia sus bytes; el ciclo de actualización ya está montado y funciona |
| El permiso de notificaciones | Una pantalla, **nunca** al cargar | Pedirlo sin contexto es la forma más rápida de que lo denieguen para siempre |

**Lo que NO hay que hacer:** registrar un segundo worker «solo para las notificaciones», mover el
alcance a un subdirectorio, o cachear respuestas del backend «ya que estamos». Las tres rompen algo
que hoy funciona.

### 8.16 La barra lateral de escritorio: tres anchos y un interruptor de CSS (D-131)

Hasta el 2026-08-28 la barra medía **256 px fijos** desde `md`. Ahora tiene tres estados y el punto
de corte está **medido**, no elegido:

| Ancho de ventana | Barra | Por qué |
|---|---|---|
| ≥ 100rem (1.600 px) | **232 px**, abierta | Máximo cómodo |
| 85rem–100rem | de **208** a **232 px**, de forma continua | `clamp(13rem, calc(10vw + 4.5rem), 14.5rem)` |
| < 85rem (1.360 px) | **56 px**, solo iconos — y **208 px flotando** si se pulsa el botón (D-132) | Abierta en el flujo le quitaría a la tabla un ancho que no le sobra |
| < 48rem (`md`) | **no existe** | Manda la barra inferior (§8.8, D-106). **Sin cambios** |

**De dónde salen las dos cifras.** 208 px es lo mínimo con lo que cabe entera la etiqueta más larga
de los dos portales, «Administradores» (105 px): 24 + 24 + 16 + 12 + 105 = 181 px, con 27 px de
margen. 85rem es donde caben a la vez la barra abierta y la tabla más ancha de la aplicación
—«Boletas» del portal administrativo, **1.050 px** medidos en el navegador—: 1.050 + 208 + 48 + 15 =
1.321, redondeado a 1.360.

**El interruptor.** Cinco variables (`--sidebar-width`, `--sidebar-padding`, `--sidebar-item-px`,
`--sidebar-item-gap`, `--sidebar-content-justify`) se declaran **tres veces** en `globals.css` —en la
consulta de medios, en `[data-sidebar='collapsed']` y en `aside[data-sidebar-overlay]` (D-132)— y las
reglas que las consumen se escriben **una sola vez**, en los componentes. Así se llega al mismo
aspecto por los tres caminos sin duplicar una clase. La única duplicación real son las dos reglas que
vuelven `sr-only` las etiquetas, porque una consulta de medios no cabe en una lista de selectores.

| Quién decide | Qué |
|---|---|
| **CSS** | El ancho, los rellenos, el centrado y si los nombres se ven. Conoce el ancho de la ventana en el **primer pintado**: no hay parpadeo |
| **Cookie `rifas.sidebar`** | La preferencia de la persona. La lee `AppShell` en el servidor, así que el HTML ya sale con el ancho correcto |
| **React** | Solo los globos de ayuda y el estado del botón. Se entera del ancho con **`matchMedia`**, no con un escucha de `resize` |

**Preferencia y sitio son dos cosas distintas** (`sidebar-preference.ts`). La falta de sitio manda
sobre la preferencia **en un solo sentido**: cierra una barra que se dejó abierta, nunca abre una que
se dejó cerrada, y **no borra** la preferencia — al recuperar el ancho, la barra vuelve como estaba.
Por eso `data-sidebar` lleva la preferencia y no el estado efectivo: si llevara el estado efectivo,
una barra cerrada por falta de sitio se quedaría clavada hasta que React se enterase de que la
ventana creció.

**Cuando no cabe abierta, el botón la abre FLOTANDO** (D-132). No empuja el contenido: la barra pasa a
`fixed` y un hueco del mismo ancho —56 px— se queda en el flujo para que nada se mueva. Es temporal y
**no toca la preferencia guardada**; se cierra por cinco caminos: elegir una opción, pulsar fuera
(capa a `z-[45]`, entre el encabezado y la barra), `Escape`, llevarse el foco fuera, o cruzar de
vuelta los 1.360 px. No es un diálogo: sin `aria-modal`, sin cepo de foco y sin `aria-hidden` sobre el
resto, porque es un menú que se asoma. Hasta el 2026-08-28 el botón se quedaba inerte ahí (D-131 §5,
revocada).

**Las etiquetas no se borran, se vuelven `sr-only`**: cada enlace conserva su nombre para quien
escucha la pantalla, y el globo (Radix `Tooltip`, `delayDuration` 200 ms) aparece con el ratón **y**
con el foco del teclado. El aviso de «se está abriendo» de `NavPending` se mudó al sitio del icono,
como ya hacía `BottomNav`: al final del enlace no cabe con la barra cerrada.

### 8.17 La lista de clientes: una fuente de datos, dos presentaciones (D-136)

```
                     listClients()   ← filtra, ordena y pagina en SQL
                          │
                   ClientListItem[]  ← el MISMO arreglo para las dos
                          │
                    ClientsList      ← data-tour="data-table"
                    ┌─────┴─────┐
              md:hidden      hidden md:block
            ClientCardList   ClientsTable
              (teléfono)      (escritorio)
```

**Ni una consulta más.** `ClientCardList` no consulta, no tiene efectos y no guarda estado: pinta lo
que el listado ya traía. Nombre, alias, celular, boletas y saldo salen de las mismas columnas que
alimentaban la tabla. **No hay N+1**: 25 clientes siguen siendo una sola lectura.

**Quién elige cuál se ve:** Tailwind. Las dos se renderizan y el navegador oculta una con
`display:none`, que además la saca del árbol de accesibilidad —un lector encuentra **una** lista, no
dos—. Es el mismo criterio de §8.9. `useIsCompactScreen()` **no** decide esto.

| Dato | En la tabla | En la tarjeta |
|---|---|---|
| Nombre | columna «Cliente», enlace | primera línea, a la izquierda; baja de línea si no cabe |
| Alias | debajo del nombre, solo si existe | debajo del nombre, solo si existe |
| Teléfono | columna | a la derecha del nombre, no repetido debajo |
| Boletas y saldo | columnas a la derecha | pie, dos columnas, valores más pesados que los rótulos |
| Comprado, pagado, estado | columnas; estado y los dos totales solo desde `md` | no: el encargo no los pide en el teléfono |
| Vendedor | columna, solo portal administrativo | línea gris bajo el alias, solo si `showSeller` |
| Archivado | columna «Estado» | «Archivado» en gris, solo cuando aplica |

**Comportamiento:** el mismo de la fila, reutilizando `row-activation.ts`. Toda la tarjeta abre el
detalle; el enlace del nombre se conserva para el menú contextual y el teclado. No hay selección
múltiple: esta lista no ofrece acciones en lote.

**Cabecera (solo «Mis clientes»).** Título y **«Nuevo cliente»** en la misma fila (`inlineActions`,
D-108). El recuadro de `ClientFilters` es de escritorio; el buscador mide 44 px bajo `md`
(`touchSize`). El portal administrativo no tiene esa acción y su encabezado no cambia.

**Dónde se usa:** los dos listados de clientes. `ClientsTable` ya no se llama directamente desde
ninguna pantalla.

### 8.18 «Registrar abono» en el teléfono: tarjetas y un bloque fijo (D-138)

```
                     listPayableTickets()   ← ya consultado en el servidor
                              │
                    PayableTicketDetail[]  ← el MISMO arreglo
                              │
                         PaymentForm       ← un solo estado, un solo createPayment
                    ┌─────────┴─────────┐
              md:hidden            hidden md:block
        PaymentAllocationCards         tabla
              (teléfono)            (escritorio)
```

**El título ya no lleva el nombre.** `PageHeader` dice solo «Registrar abono». El cliente vive en
`PaymentClientBanner`: icono, «Abono para», el nombre (hasta dos líneas, `min-w-0`) y **Cambiar**,
el mismo `href` que antes tenía «Cambiar de cliente».

**Los botones van al fondo, no fijos.** El formulario es un flex con `min-h` de la zona visible. Con
pocas boletas, resumen y botones (52 px, ancho completo) se sientan encima de la barra inferior; con
muchas, quedan debajo de la última tarjeta. Un bloque `fixed` tapaba Fecha en altos cortos. En
escritorio los botones vuelven a su tamaño de siempre, en fila.

**Precio y Abonado de la tabla** pasan a `lg:table-cell`: entre `md` y `lg` el input de «Abona ahora»
necesita el ancho que esas dos columnas le quitaban.

**Fecha no se monta encima de Método (D-139).** En iPhone, Android y la PWA el `input type=date`
nativo se pinta como `menulist-button` y su ancho mínimo (la fecha más el cromo interno) desborda
la celda del 50 %. En el navegador de escritorio, al estrechar la ventana, el mismo input sí
respeta `width: 100 %`, y por eso la prueba en Chromium no lo veía. El arreglo no es apilar los
campos ni subir el corte de 360 px: es `appearance: none` más `min-width: 0` en los
pseudoelementos de WebKit, una sola vez en `globals.css`, para todos los `type=date`.

### 8.19 Resultados oficiales en el Panel (D-147)

Un recuadro compartido, Server Component, en `/owner/dashboard` y `/seller/dashboard`. Lee
solo tablas locales (`getLotteryDashboard`). No descarga páginas oficiales.

> Desde el 2026-09-01 (**D-155**, §8.19.d) **ya no** va dentro del `Promise.all` de cada
> página: vive en su propio límite de Suspense. El resto de esta sección no cambia.

**Qué sorteo es «hoy».** La fecha de `official_scheduled_at` en `America/Bogota`, no el día
nominal de la lotería. Pueden coincidir dos. Si no hay ninguno, el recuadro lo dice y
muestra el próximo. Un resultado confirmado anterior va en su propia tarjeta y no ocupa el
lugar del pendiente.

> **Presentación desde el 2026-09-03 (D-167).** El reparto de sorteos —qué es «hoy», cuál es
> el último confirmado, qué avisos salen— **no cambió**: sigue entero en
> `buildLotteryDashboard`. Lo que cambió es cómo se pinta. `LotteryResultsCard` clasifica lo
> que recibe en dos columnas según **tenga número publicado o no**: azul lo que va a jugarse
> —con la hora como dato grande— y verde lo ya jugado —con el número mayor y la franja de
> coincidencias—. Dos columnas desde `lg`, una debajo de otra por debajo; dentro de cada
> tarjeta manda su propio ancho (`@container/draw`), no el de la ventana. El día de cada
> tarjeta se calcula con `relativeDayLabel` («Hoy», «Ayer», «Mañana» o el día de la semana):
> nunca se escribe fijo. La hora de la última verificación dejó de pintarse; la **línea de
> procedencia** (D-162, BR-L26) sigue al pie de la tarjeta que tiene número.

> **Dos formas del mismo recuadro desde el 2026-09-09 (D-180).** `LotteryResultsCard` acepta
> `variant`: `full` es lo descrito arriba y es lo que sigue viendo `/owner/dashboard`;
> `compact` es lo que abre `/seller/dashboard` — dos filas, «Próxima» y «Último resultado»,
> con el reparto completo detrás de un `<details>` nativo («Ver detalle»). **No son dos
> componentes ni dos consultas:** los mismos datos, el mismo límite de Suspense y el mismo
> cuerpo (`LotteryResultsBody`, extraído para las dos). El reparto de sorteos tampoco cambia;
> `LotteryDashboardReady` **añade** `nextScheduled` —el próximo sorteo sin el recorte de
> `nextDraw`— porque la fila «Próxima» es fija y `nextDraw` se calla cuando hoy hay sorteo.
> Dentro del detalle, las dos columnas se reparten por **contenedor** (`@3xl/detalle`) y no
> por ventana: `lg:` partiría en dos columnas de 190 px una tarjeta de 440.

> **El detalle se SUPERPONE desde el 2026-09-09 (D-181).** El `<details>` nativo creció en el flujo
> y empujaba media pantalla hacia abajo al abrirse; ahora el panel es `position: absolute` sobre
> `CardContent` —arranca bajo el encabezado, mide lo que las filas que tapa y se sale por abajo sobre
> lo que haya— y **no mueve ni un píxel del resto**. `z-30`: por encima del contenido y por debajo
> del encabezado pegajoso y de la barra inferior (`z-40`). El botón **«Ver detalle» vive en el
> encabezado**, arriba a la derecha, donde su sitio no depende de cuánto mida el contenido; en el
> encabezado compacto **no hay icono decorativo**, que es el ancho que el botón necesita a 320 px.
>
> El precio es real y se dice: **cerrar al tocar fuera exige JavaScript**, así que el armazón de esta
> forma pasa a `LotteryCompactCard`, un componente **cliente** que solo lleva el estado de abierto y
> el cierre por `pointerdown` / `Escape`. `LotteryResultsCard` **sigue siendo Server Component** y le
> baja el detalle ya dibujado como un nodo. **Sin JavaScript el detalle ya no se puede abrir**;
> sigue montado y oculto, así que no hay segunda petición ni segunda pintura.

**Ámbito.** Programación y resultado son nacionales. Las coincidencias las recorta la RLS
de `lottery_ticket_matches`: el vendedor ve las suyas; el personal, las de su organización.
`tickets_select` no se toca.

**Textos.** Los avisos de programación reutilizan `notificationMessage`. La serie, si
existe, se llama «Serie informativa». No se usa «ganador».

### 8.19.a Lo que un tick puede hacer hacia afuera (D-152, BR-L22)

El cronograma de CNJSA es **anual**: al sincronizarlo nacen del orden de trescientos sorteos.
La **programación** se guarda entera —hace falta para avisar de cambios y festivos—, pero la
**consulta de resultados** está acotada por tres límites que viven en la consulta, no en un
filtro posterior:

| Límite | Valor | Dónde |
|---|---|---|
| Horizonte | sorteos jugados en los últimos **10 días**, hasta `now` | `resultSyncHorizon()` en `publication.ts` |
| Descargas por tick | **6**, una por lotería | `LOTTERY_RESULT_SYNC.maxFetchesPerTick` |
| Candidatos examinados | **60** | `LOTTERY_RESULT_SYNC.maxCandidates` |

Los diez son los mismos que mira el Panel hacia atrás (`LOTTERY_DASHBOARD_LOOKBEHIND_DAYS`); hay
una prueba unitaria que ata los dos números para que no diverjan. El orden es determinista
—`official_scheduled_at desc`, `lottery_code asc`—, así que dos ticks con los mismos datos eligen
los mismos sorteos. Lo que no cabe en el presupuesto se informa como `deferred` y lo atiende el
tick siguiente; un sorteo que no toca consultar no gasta presupuesto, de modo que los atrasados
heredan el turno en cuanto los recientes se confirman.

Los **reintentos se cuentan por sorteo** (`lottery_sync_runs.schedule_id`, migración `0041`), no
por lotería: Cundinamarca juega todos los lunes y contarlos por código mezclaba fechas.

Las dos etapas del tick son independientes. La programación se guarda en su propia transacción
(`sync_lottery_schedules`); si la etapa de resultados se cae entera, el tick devuelve
`results.errorCode` y **conserva** lo que la primera dejó hecho.

### 8.19.b El acta oficial de Cundinamarca (D-153, BR-L23)

Cundinamarca no se lee de una página: se lee de su **acta oficial en PDF**. La URL se arma con
el año y el número de sorteo que vienen de la programación —nunca de una entrada del cliente— y
es una sola petición por sorteo.

| Pieza | Dónde | Qué hace |
|---|---|---|
| URL y allowlist de ruta | `sources.ts` | `cundinamarcaActaUrl(year, draw)` y `ALLOWED_SOURCE_PATHS` |
| Descarga validada | `fetch.ts` | HTTPS, host **y ruta**, estado, tipo, **firma `%PDF-`**, tamaño, timeout, redirecciones |
| Lector de PDF | `parse/pdf.ts` | Flujos de contenido y operadores de texto. Sin librería, sin OCR |
| Fila del premio mayor | `parse/acta-cundinamarca.ts` | Una fila **inequívoca**, o no se publica |
| Adaptador | `adapters.ts` | `downloadCundinamarcaActa(year, draw)` |

**El host de Azure no queda autorizado entero.** `plataformaweb.blob.core.windows.net` es
almacenamiento compartido: cualquiera puede tener una cuenta ahí. Por eso el host va con su
ruta —`/files/results-records/{año}/{sorteo}.pdf`— y la comprobación se repite en **cada
redirección**, no solo en la URL inicial.

**Estados que devuelve, y por qué importan.** `not_published` (404) significa «la autoridad aún
no la subió» y se reintenta con la escalera de siempre, incluida la conciliación de la mañana;
`scanned_document` significa «el PDF es una imagen, no hay texto que leer» y **no se hace OCR**;
`ambiguous` cubre dos filas de premio mayor distintas, un acta de otro sorteo, o un número que no
son cuatro dígitos. Ninguno inventa un resultado.

**Del documento no se guarda nada.** URL final, autoridad, hash y evidencia **estructurada**
—etiqueta, páginas, operadores de texto, filas candidatas—: ni el PDF ni su texto (BR-L16).

> **Hoy esto no confirma a Cundinamarca, y no es un fallo del adaptador.** Las actas que publica
> la autoridad son escaneos de CamScanner sin capa de texto (**I-086**), así que el tick registra
> `scanned_document` y el resultado queda para revisión manual. El adaptador leería el acta el día
> que se publique con texto; las pruebas lo demuestran con un PDF representativo.

### 8.19.c Cómo se lee un resultado de una página oficial (D-154, BR-L24)

Las cinco loterías que publican en HTML se leen con la **misma** forma, y la razón está en lo
que pasó cuando no era así: la Lotería del Meta publicaba el número mayor `6262`, concatenado
de los nombres de clase `.tdi_62,.tdi_62` de su hoja de estilos, cuando el oficial era `8134`
(**I-088**). El sorteo y la fecha sí eran correctos, así que nada aguas abajo podía frenarlo.

El orden es siempre este:

1. **Limpiar.** `stripTags` borra `<script>`, `<style>`, `<noscript>`, `<template>` y los
   comentarios **antes** de quitar etiquetas. Lo que un usuario no lee no es texto. Y las
   etiquetas se quitan respetando las comillas: un atributo puede contener `>` —lo tiene la
   página de la Cruz Roja— y con `<[^>]+>` medio atributo se colaba como contenido.
2. **Anclar.** `anchorSection` busca un encabezado que traiga **sorteo y fecha juntos** y
   devuelve los 240 caracteres siguientes. Una hoja de estilos no reproduce ese encabezado; un
   desplegable de fechas viejas, tampoco.
3. **Leer dentro de la ventana.** `labeledDigits` toma los dígitos que siguen a una etiqueta,
   admite que vengan separados por espacios —`7 6 6 0`, un dígito por elemento, es como los
   pintan Boyacá y Cruz Roja— y **se corta en la primera letra**. Si la tirada no mide
   exactamente lo esperado, se falla. La serie se busca **después** del número mayor, para que
   no pueda capturarse la de un seco.
4. **Fechar con el encabezado**, nunca con la página.

| Lotería | Encabezado real que ancla la lectura | Etiqueta del número mayor |
|---|---|---|
| Meta | `Sorteo 3313 26/08/2026` | `Número` |
| Cruz Roja | `SORTEO 3 1 6 8 FECHA 25/08/2026` (y su gemelo `SORTEO 3168 DEL …`) | `Premio mayor` |
| Medellín | `Sorteo número 4850 del 28 de Agosto de 2026` | `Número` |
| Boyacá | `Resultado sorteo #4639 Sábado 29 de agosto de 2026` | `Número ganador` |
| Bogotá | `Sorteo 2861 27 de agosto de 2026` | `Premio mayor` |

**Un señuelo no es un muro.** Imunify360 inyecta en las páginas que **sí** entrega un enlace
oculto a `/imunify-bot-check` para cazar robots que siguen enlaces invisibles. No se sigue —y no
se seguía—, pero buscarlo como marca de desafío dejaba a la Cruz Roja marcada como bloqueada
teniendo el resultado delante (**I-089**). Las marcas que quedan solo aparecen en un interstitial
real, y se añade `cf-mitigated: challenge`, que Cloudflare manda con el desafío sea cual sea el
estado.

**«Todavía no publicado» tiene su propio código.** `classifyOfficialResultFit` devuelve `match`,
`not_published` o `ambiguous`. Un resultado de un sorteo **anterior** y de fecha **anterior** es
la portada que aún no se actualizó: se reintenta. `officialResultFitsSchedule` se conserva como
el caso `match` de esa función.

> **Estado el 2026-09-01.** Cuatro loterías se confirman solas —Cruz Roja, Meta, Medellín y
> Boyacá, comprobadas contra la fuente y contra el cronograma—. **Cundinamarca** no, porque sus
> actas son escaneos (I-086). **Bogotá** tampoco: su sitio entero está tras un desafío de
> Cloudflare y su único API de resultados exige un pase de Turnstile (**I-087**). Ninguna de las
> dos se elude; su resultado queda para revisión manual.

### 8.19.d El recuadro no bloquea el Panel (D-155, BR-L25)

El recuadro se dibuja dentro de **su propio límite de Suspense**, aportado por
`LotteryResultsSection`. Las dos páginas lo colocan donde antes ponían la tarjeta y **no importan
`getLotteryDashboard`**: es el componente el que lo espera.

```
page.tsx  ──►  await getAdminDashboard() / Promise.all(...)   ← el armazón sale con esto
               └── <LotteryResultsSection>
                     └── <Suspense fallback={<LotteryResultsFallback/>}>
                           └── async LotteryResultsContent  ← llega después, mismo flujo HTTP
```

**Por qué así.** Es el patrón «Granular streaming with `<Suspense>`» de la guía de Next.js 16
(`node_modules/next/dist/docs/01-app/02-guides/streaming.md`). El armazón —encabezado,
indicadores, tablas, listas— se envía en cuanto responden sus propias consultas; el recuadro
llega en un trozo posterior del **mismo** flujo, sin una segunda petición y sin JavaScript de
cliente. Medido con PostgREST retrasado 1,5 s solo en las rutas de loterías, el primer byte del
Panel pasa de **1.628 ms a 131 ms** (dueño) y de **1.634 a 138 ms** (vendedor); cifras completas
en `TEST_RESULTS`.

**El límite vive en el componente, no en cada `page.tsx`.** Los dos portales comparten recuadro,
hueco y decisión; duplicar el `<Suspense>` permitiría que un portal quedara sin aislar sin
síntoma visible. **No hay `loading.tsx`**: sería un límite de pantalla entera y reintroduciría la
espera mínima de React que D-104 midió y descartó.

**El hueco.** `LotteryResultsFallback` es la misma tarjeta con el **título real** —así el título
va en el armazón— y cuatro barras medidas contra un bloque de sorteo: 234 px en escritorio,
entre los 210 px de un sorteo pendiente y los 306 px de uno confirmado. `aria-busy` más un texto
para lector de pantalla. No se reserva la altura del caso más alto: el recuadro mide entre 210 y
578 px según cuántos sorteos y coincidencias haya (D-155 d).

> **El hueco también tiene dos formas (D-180).** `LotteryResultsFallback` recibe el mismo
> `variant` que la tarjeta y lo propaga `LotteryResultsSection`: en `compact` dibuja **dos filas**
> con icono, rótulo y dato, más el hueco del botón, y escribe `COPY.compactTitle`. Si escribiera
> el título largo, el título cambiaría de golpe al resolverse la consulta — que es justo lo que
> este hueco existe para evitar.

**El plazo.** Las dos consultas comparten `LOTTERY_DASHBOARD_TIMEOUT_MS` (3 s) mediante un único
`AbortSignal.timeout`. Con el límite puesto, la respuesta HTTP no se cierra hasta que el recuadro
resuelve; el plazo evita que una lectura colgada la deje abierta, y cae en el aviso de error que
ya existía. Es un presupuesto para la lectura **entera**, no uno por consulta.

**Consultas e índices.** Constantes: una de programación y, solo si hay resultados en la ventana,
una de coincidencias (`in('result_id', …)`). Ni una más por sorteo, resultado, vendedor o boleta.
No hace falta ningún índice nuevo: la ventana es un barrido de una tabla **nacional** que crece
~312 filas al año para toda la aplicación, y las coincidencias por sorteo las sirve el índice
único `(result_id, ticket_id, match_field)` —`organization_id`/`seller_id` empiezan por otra
columna y no pueden resolver esa búsqueda—. Planes medidos en `TEST_RESULTS`.

**Autorización.** Las guardas (`requireStaff`, `requireRole`) corren **antes** de que la página
devuelva su árbol, así que se resuelven antes de emitir el armazón. Un límite de Suspense por
debajo de la guarda no puede convertir un redirect en un 200 a medias (`SECURITY.md` §4.8).

### 8.20 Cabecera contextual al hacer scroll (D-150)

La cabecera de `AppShell` ya era `sticky` (`h-14`, `z-40`). El encabezado de cada
pantalla —`PageHeader`— desaparecía al bajar. No se añade una segunda barra ni se
hace sticky el `PageHeader`: el título, la flecha y **una** acción principal suben
a la cabecera que ya existía.

**Cruce.** Un `IntersectionObserver` mira el bloque entero del `PageHeader` con
`rootMargin` igual a la altura de la cabecera (56 px, `--app-header-height`). El
estado cambia solo al cruzar ese umbral. No hay listener de `scroll`, ni
`requestAnimationFrame`, ni `setState` por píxel. El scroll sigue siendo el del
documento.

**Contrato del CTA.** No se adivina por la variante del botón. La pantalla pasa
`compactAction` a `PageHeader` o envuelve el botón con `CompactActionSlot`. La
misma instancia se mueve con un portal: no hay dos copias, ni dos diálogos, ni
dos destinos de teclado. Lo destructivo, lo `outline`, los filtros y los menús
de tres puntos no suben.

**Disposición compacta.** Escritorio: `[←] [título] … [avisos] [CTA] [avatar + nombre]`.
Móvil: el nombre de `organizations.name` se reemplaza por `[←] título`; el CTA
queda junto al avatar y puede ser solo icono bajo `md`, con nombre accesible y
diana de 44 px. El `<h1>` se queda en el `PageHeader` original. Los objetivos del
recorrido guiado (`page-header`, `page-actions`) no se duplican.

**Fuera de `AppShell`.** «Cambiar contraseña» no monta el proveedor: el encabezado
se pinta igual y no se observa nada.

### 8.21 Reportes: un catálogo, dos portales, un predeterminado cada uno (D-151)

`ReportsView` sigue siendo **una** pantalla para los dos portales. Lo que cambió al añadir «Ventas
por fecha» es de dónde sale el reporte inicial.

| Constante | Qué es |
|---|---|
| `REPORT_KEYS` | El **catálogo completo**: la unión de los dos portales. Es el dominio del parámetro `report` de la URL, no lo que ve nadie |
| `OWNER_REPORT_KEYS` | Lo que ofrece `/owner/reports`. Desde D-198 son **tres** —`sellers`, `ticket-status` y `raffles`— y se pintan en su variante de recuentos (`audience="staff"`, §8.26). **No incluye** «Ventas por fecha» |
| `SELLER_REPORT_KEYS` | Lo que ofrece `/seller/reports`. Empieza por «Ventas por fecha» |
| `resolveReport(report, allowed)` | **El primero de la lista es el predeterminado de ese portal.** Un reporte que el portal no ofrece cae ahí en vez de romper la pantalla |
| `reportKeysForRole(role)` | La lista de un rol. La usa el Route Handler del CSV para el 403 |

No hay un predeterminado global, y por eso no puede haber un cambio en un portal que mueva el otro:
antes el fallback era `reports[0]` escrito en línea dentro de `ReportsView`, ahora es una función
pura con pruebas propias.

**Las fechas efectivas se resuelven una sola vez, arriba.** `resolveSalesDateRange(filters)` decide
el rango —hoy si falta un extremo— y `ReportsView` lo baja a los **tres** sitios que tienen que
coincidir: los campos «Desde» y «Hasta» (`dateDefaults`), la consulta, y el enlace de exportación,
que lleva las fechas ya resueltas y no las crudas de la URL. `buildReportCsv` llama a la misma
función pura, de modo que un archivo pedido sin fechas trae el mismo día que muestra la pantalla.

**Reutilización, sin una segunda lista de boletas.** La tabla es `ReportTable` con
`TicketNumbersCell`, `PaymentStatusBadge`, `ticketFinancials`, `formatCOP`, `formatDateEs` y
`DataTablePagination`: las mismas piezas de «Mis boletas». Lo único que hubo que abrir fue el tipo de
`TicketNumbersCell`, que exigía un `TicketListItem` entero cuando solo usa dos campos; ahora acepta
`TicketNumbersSource` y los llamadores de siempre encajan sin cambiar.

**Ancho.** Siete columnas. Bajo `md` se retiran «Precio» y «Abonado», y **lo abonado no desaparece**:
baja a una línea pequeña dentro de la celda de «Falta», que sí se ve. El bloque de la tabla conserva
su `overflow-x-auto`; la página no se desplaza de lado ni a 320 px.

---


### 8.19.d Fuentes alternativas y consenso (D-162, BR-L26)

El módulo de loterías gana una **segunda vía**, no una segunda arquitectura. Se extiende lo que ya
había; no hay capa de servicios nueva ni un flujo paralelo.

| Pieza | Qué hace |
|---|---|
| `alternative-sources.ts` | Declara las cuatro fuentes, su **dominio** —que es su identidad para el consenso—, su forma (`index` o `per_lottery`) y su allowlist propia |
| `parse/alternative.ts` | Un lector por fuente. Anclados a la **fila o tarjeta** de la lotería, nunca a la página entera |
| `alternative-adapters.ts` | Descarga con `fetchOfficialDocument` —**la misma función**, con la lista alternativa inyectada— y devuelve observaciones sin juzgarlas |
| `consensus.ts` | Recorre las fuentes con el presupuesto del tick, para al llegar a dos dominios de acuerdo y entrega lo leído a la base |
| `0045` | `lottery_source_observations` y `record_lottery_observations`, que es **quien decide**: contar dominios distintos y confirmar tiene que pasar dentro de una transacción |

**Dónde se decide qué:** el TypeScript descarga y lee; **PostgreSQL decide**. Es la misma división
que ya tenía el matching, y por el mismo motivo: la unicidad y la atomicidad las da el motor.

**El caché de página del tick** (`TickPageCache`) vive en memoria y muere con la ejecución. No es un
caché de red: existe solo para que seis sorteos pendientes no pidan seis veces la misma página
`index`.

**El interruptor.** `syncDueLotteryResults` recibe `enableAlternativeSources`, **apagado por
omisión**. El único sitio que lo enciende es `job.ts`, y hay una prueba que lo fija: esta etapa sale
a internet y el único autorizado es el tick (BR-L20).

**El Panel no cambia de forma:** sigue con dos consultas locales, su límite de Suspense y su plazo
compartido. La procedencia viaja en el `select` que ya existía (`source_kind`, `evidence`).

### 8.22 El teléfono se escribe con separadores (D-184)

| Pieza | Qué hace |
|---|---|
| `lib/phone.ts` | Las reglas, **puras**: `formatPhone` (lo que se ve), `applyPhoneEdit` (valor y cursor tras una edición) y `phoneDeletionRange` (borrar junto a un separador). También los dos textos de ejemplo, para que ninguna pantalla los escriba |
| `components/form/PhoneInput.tsx` | El **único** campo de teléfono. Traduce eventos del navegador a las tres funciones y no decide nada. Misma familia que `MoneyInput` y `TicketNumberInput` |
| Consumidores | `ClientFormFields`, `UserDialog` y `CatalogSettingsDialog`. **Los tres, no uno por pantalla** |

Cuatro invariantes, y las cuatro tienen prueba:

1. **Lo que se ve se deriva de `value`, sin estado propio, y formatear NO dispara `onChange`.** Es
   D-053 otra vez: la versión con estado «enfocado/crudo/formateado» es la que costó I-016.
2. **Mostrar no es guardar.** Un teléfono guardado con otro formato se ve legible y se envía tal
   cual; solo una edición explícita del campo adopta la forma nueva. No hubo migración de datos.
3. **La máscara no cambia lo que la aplicación acepta.** Agrupa solo desde el octavo dígito porque
   `PHONE_REGEX` cuenta caracteres, no dígitos (I-108), y un separador de más aceptaría teléfonos de
   seis cifras.
4. **La máscara no toca los dígitos**, así que `searchNeedle` / `search_normalize()`,
   `normalizeWhatsappNumber` y `ticket_import_phone_key` reciben exactamente lo mismo que antes.

El cursor se recoloca a mano —un campo controlado que se reescribe lo mandaría al final— escribiendo
el valor en el DOM **antes** de que React vuelva a pintar: cuando React confirma el mismo texto ve que
el nodo ya lo tiene y no lo reescribe. La posición se mide en **dígitos a la izquierda**, no en
caracteres.

**Donde el teléfono se LEE —tablas, fichas, CSV, catálogo público— no cambia nada:** ahí se muestra el
dato guardado, y formatearlo esconderían que en la base conviven varios formatos.

### 8.23 «Configuración» del vendedor: un resumen y tres subrutas (D-185, D-188)

> **IMPLEMENTADO el 2026-09-12** (Etapa 2). Existe y está probado: 15 pruebas de escritorio y 4 a
> 320 px. ✅ **En producción desde el 2026-09-12** (Etapa 7, D-193), con la `0051` aplicada al
> proyecto real.
>
> **Desde el 2026-09-13 son cuatro tarjetas** (D-194): «Resultados de la semana» lleva a
> `/seller/settings/weekly-results` (§8.25) con una **línea fija**, así que el resumen sigue sin leer
> nada de esa sección ni generar su imagen.

La pantalla que D-176 dejó «pensada para crecer, sin arquitectura de más» crece ahora, y lo hace como
aquel comentario anticipó: *«cuando haya tres o cuatro y no quepan de un vistazo, será el momento de
partirla —y entonces se sabrá por qué secciones, en vez de adivinarlo ahora»*. Ya se sabe.

```
/seller/settings                 resumen: tres tarjetas con su estado y su enlace
/seller/settings/accounts        Cuentas para recibir pagos      (BR-M)
/seller/settings/whatsapp        Grupo de WhatsApp e invitación  (D-176, se muda aquí)
/seller/settings/reminders       Recordatorios de pago           (BR-S)
```

**La página principal es un resumen ligero y no carga ningún formulario ni sus datos.** Lee tres
recuentos cortos —cuántas cuentas activas, si hay grupo configurado, cuántos recordatorios activos— y
nada más: ni la lista de cuentas, ni los mensajes, ni las ocurrencias. Cada tarjeta lleva a su
subruta, que es donde vive su formulario.

**Tres reglas de rendimiento que esta función no puede romper** —están en el contrato y valen la pena
repetirlas donde se van a olvidar:

1. **Ningún layout consulta nada de esto.** Ni el armazón del portal, ni `/seller/dashboard`, ni la
   campanita. Es la misma regla que hizo que el recuadro de loterías viviera en su propio límite de
   Suspense (§8.19.d, D-155): una consulta en un layout la paga **cada** navegación.
2. **Sin sondeo del navegador y sin Realtime.** Lo que hay que saber por sorpresa llega por la
   campana, que ya se lee en cada carga.
3. **La composición del mensaje ocurre al abrirlo o copiarlo**, no al pintar la lista. Una lista de
   catorce recordatorios no arma catorce mensajes con las cuentas dentro.

**Lo que se reutilizó**, y conviene mirarlo antes de tocar nada: la convención de módulo de
`features/` —`schemas.ts`, `queries.ts`, `actions.ts`, `components/`—, `ConfirmDialog` para archivar,
`EmptyState` para las listas vacías, `PhoneInput` para el teléfono de una cuenta de Nequi o Daviplata
(**D-184: mostrar no es guardar**), `StatusBadge` para el estado de un recordatorio, y la mecánica de
mensaje propio con interruptor y vista previa que ya estaba escrita y probada en
`features/whatsapp/invite.ts`. **No hay `MoneyInput`**: aquí no hay dinero.

**Los dos módulos nuevos:**

| Módulo | Qué contiene |
|---|---|
| `features/payment-accounts/` | `accounts.ts` (PURO: cómo se escribe una cuenta y **todos** sus textos), `schemas.ts`, `queries.ts`, `actions.ts`, `components/` |
| `features/payment-reminders/` | `reminders.ts` (PURO: el compositor del mensaje, el predeterminado y **todos** sus textos), y los mismos cuatro |

**`reminders.ts` importa de `accounts.ts` y no al revés.** El mensaje necesita las cuentas; las
cuentas no saben nada de recordatorios. Esa dirección es lo que permite que la Etapa 3 use
`buildReminderMessage` tal cual, sin tocar ninguna de las dos pantallas.

**Dos diálogos, un formulario cada uno**, parametrizados por el registro que editan —el patrón de
`UserDialog`—: los campos, sus mensajes y su validación son los mismos para crear y para corregir.

⚠️ **No le pongas `id` a un `SelectTrigger` dentro de un `FormControl`.** Pisa el que inyecta
`FormControl`, y con él se va el `htmlFor` de la etiqueta: el desplegable deja de tener nombre
accesible —no lo anuncia un lector de pantalla y no lo encuentra `getByRole('combobox', { name })`—.
Lo encontró una prueba de esta etapa (D-188).

**Bre-B y «Otros» (D-209, en producción desde el 2026-09-19).** Qué campo se pinta lo decide **`accountShape(kind)`**
(`accounts.ts`): `phone` —Nequi y Daviplata, con `PhoneInput`—, `bank` y `identifier` —Bre-B y «Otros»—. Es un
`switch` **sin `default`**, así que una forma nueva que no decida su rama no compila, igual que en la base cae en
`else false`. La rama `identifier` es un **`Input` de texto**, nunca `PhoneInput` ni `inputMode="numeric"`, que
esconden el «@» y las letras: `type="text"`, `inputMode="text"`, y `autoCapitalize="none"`, `autoCorrect="off"` y
`spellCheck={false}` para que el teléfono no cambie lo escrito. La regla del texto está **una vez por capa**:
`identifierProblem` e `IDENTIFIER_FORBIDDEN_RANGES` en TypeScript —rangos numéricos, sin un carácter invisible en el
archivo— y dos funciones inmutables en SQL; las pruebas comparan las dos.

⚠️ **Un texto que puede traer una palabra larga, dentro de un diálogo, lleva `[overflow-wrap:anywhere]`, no
`break-words`.** `DialogContent` es una rejilla y sus filas no bajan de su ancho mínimo: `break-words` no lo reduce, y
un identificador de cien caracteres sin espacios ensanchaba «Crear recordatorio» 317 px a 320 (I-146). Fuera de una
rejilla —«Para enviar ahora»— `break-words` basta, y se midió.

**La pantalla de recordatorios, en dos columnas** (mantenimiento solo de presentación, 2026-09-12).
Ningún texto, dato, consulta ni regla cambió. Lo que conviene saber antes de moverla:

| Pieza | Cómo quedó, y por qué |
|---|---|
| Crear | **Una sola** acción, en `PageHeader.actions`. `CreatePaymentReminderButton` lleva el botón **y** el diálogo de crear —el patrón de `CreateUserButton`—, así que `page.tsx` sigue siendo Server Component. A ancho completo en el teléfono. **No va en `compactAction`**: con el tope alcanzado, la cabecera compacta dejaría un «+» desactivado sin la frase que lo explica |
| Editar | Sigue en `PaymentRemindersSection`, con **su propia instancia** del mismo `PaymentReminderDialog`. Cerrado, un diálogo no monta nada, y ninguno se duplica por ancho de pantalla |
| Estado vacío | **Sin botón**: con el del encabezado habría dos «Crear recordatorio» a la vista. Conserva su título y su explicación |
| Rejilla | `grid-cols-1` y, desde `lg`, 12 columnas: **8** para «Para enviar ahora» y la lista, **4** para «Avisos en este dispositivo». El orden del DOM es el visual en los dos tamaños —**sin `order-*`**— y el foco del teclado lo recorre igual |
| Columna lateral | **Reservada aunque la tarjeta no se pinte.** La tarjeta decide en el navegador después de pintar (D-190): si la principal ocupara todo el ancho hasta entonces, se estrecharía de golpe al aparecer. El precio, aceptado: **sin clave VAPID queda un hueco a la derecha** en escritorio. `empty:hidden` solo quita el hueco de la pila del teléfono |
| Ocurrencia pendiente | Tarjeta con `status-success` —el verde de la marca, en claro y en oscuro— al **40 %**, para que el texto secundario conserve su contraste; el mensaje, sobre `surface-card` y con `break-words`. Botones **apilados** en el teléfono y **en fila a partes iguales** desde `sm` (`sm:flex-1` con `flex-wrap`: el que no cabe baja entero). La fecha lleva `text-balance`, porque a 320 px se partía entre «p.» y «m.» |
| Lo que se perdió, y se dice | Crear ya **no se desactiva** durante la fracción de segundo en que se pausa, reanuda o archiva: esa transición es de la sección, y el encabezado no la ve sin un estado compartido. El tope de 14 no cambia y lo sigue imponiendo la base (BR-S05) |

⚠️ **`text-heading-h5` no existe** en el sistema de diseño —los roles son `heading-h1` a `heading-h4`— y
Tailwind ignora la clase en silencio: el título se pinta como texto normal. En esta pantalla se pasó a
`text-heading-h4`; queda uno en «Cuentas archivadas» (**I-113**).

### 8.24 El motor de recordatorios: cron, ocurrencias y salida de avisos (`0052`, D-186, D-189)

> **EL DIBUJO ENTERO EXISTE** desde el 2026-09-12, en tres etapas: `0052` (cron, ocurrencias y
> campana), `0053` (suscripciones y service worker) y `0054` (outbox, despachador, firma y cifrado).
> ✅ **En producción desde ese mismo día** (Etapa 7, D-193): el proyecto real tiene las tres, más la
> `0055` que instala `pg_net` (I-112).
>
> **Y todo es opcional hasta que se configura**: sin claves VAPID no se ofrecen los avisos ni se
> envía nada, y sin secreto el despachador falla cerrado. La campana no depende de nada de eso.
>
> **La pieza que la Etapa 1 dejó puesta** (`0051`) es la que lo sostiene: **`next_run_at`
> materializado con su índice parcial**, mantenido por un trigger que **solo recalcula cuando cambia
> el horario o se reactiva** — nunca en cualquier `UPDATE`—. Esa es la mitad importante: el motor
> adelanta `next_run_at` al procesar, y un trigger que recalculara siempre pisaría ese avance y
> dejaría el recordatorio disparando en bucle. Lo defienden dos pruebas, S-25 y E-02.

```
  pg_cron (cada minuto)                       ┌──────────────────────────┐
        │                                     │  notifications  (D-093)  │  ← fuente DURABLE
        ▼                                     │  la campanita de siempre │
  process_due_payment_reminders()  ──────────►└──────────────────────────┘
   · toma las vencidas con SKIP LOCKED                    ▲
   · materializa la ocurrencia (única)                    │  misma transacción
   · avanza next_run_at                                   │
   · encola el push  ─────────────────────────►┌──────────┴───────────────┐
                                               │  push_outbox  (queued)   │
  pg_cron (2.º job) ── pg_net ──► POST /api/push/dispatch                 │
                                               └──────────┬───────────────┘
                                                          ▼
                                            Web Push cifrado (VAPID + aes128gcm)
                                                          ▼
                                            public/sw.js  → oyente `push`
                                                          ▼
                                            Notificación GENÉRICA en el sistema
```

**Por qué `pg_cron` y no Vercel Cron**, después de que D-148 lo descartara para las loterías: está
argumentado entero en **D-186**. En una línea: aquel rechazo era para **parsers en Node**, y aquí no
hay ninguno; y Vercel Hobby da **una corrida diaria por job con ±59 min de precisión**, que no puede
servir una recurrencia **con precisión de minuto**.

**El reloj.** Cada recordatorio guarda `next_run_at` materializado —el instante UTC de su próximo
disparo, calculado en `America/Bogota`—, y el cron mira **un índice**
`(next_run_at) WHERE status = 'active'`. No recorre recordatorios ni calcula husos por fila.

**Idempotencia y concurrencia**, que es lo que hay que no romper:

| Riesgo | Lo que lo impide |
|---|---|
| El cron corre dos veces sobre el mismo vencimiento | Índice único `(reminder_id, scheduled_for)` + `on conflict do nothing` (BR-S10) |
| Dos ejecuciones a la vez se pisan | `for update skip locked`: trabajan sobre conjuntos disjuntos (BR-S12) |
| Se avisa pero no se adelanta el reloj, o al revés | Las cuatro escrituras van en **una** transacción |
| Un reintento reenvía un push ya enviado | El estado de la fila de outbox, tomada también con `skip locked` |

**El atraso.** ≤ 2 h se recupera con campana y push; > 2 h se registra **omitida**, sin avisar, y el
reloj salta al próximo instante futuro **sin disparar las semanas perdidas** (BR-S11). Un recordatorio
de las 7 p. m. que llega a las 2 a. m. no sirve, y despertar a alguien con él es peor que callarse.

**La outbox no es una optimización, es lo que protege el aviso interno.** La campana se escribe con
la ocurrencia; el push se **encola**. Un servicio de push caído, un endpoint muerto o un dispatcher
que no arranca no participan en escribir el aviso, así que no pueden perderlo (BR-V02).

**Lo que se construyó en la Etapa 3, y lo que se dejó fuera.** Existen: la tabla de ocurrencias con
su índice único, el `kind` `payment_reminder.due`, el motor, la RPC de atender y **dos** jobs — el
de cada minuto y uno que purga `cron.job_run_details` a los 7 días, porque el primero escribe 1.440
filas diarias en un proyecto Free de 500 MB (D-189, Decisión 4)—. **No existe nada de push**, y por
eso este cron **no habla con internet**: escribe en tres tablas propias y ahí termina.

**El flujo del vendedor vive en `/seller/settings/reminders`, no en el panel.** El contrato prohíbe
consultar esto desde un layout o un panel (D-185, decisión 10), así que la pantalla tiene dos
mitades: arriba **«Para enviar ahora»** —el mensaje compuesto al pintarlo, con las cuentas vigentes
(BR-S08), y los tres botones de copiar, abrir y atender—, y debajo la configuración de siempre. La
**campanita enlaza ahí** mediante `notificationHref`, que devuelve `null` para todos los demás
avisos: los otros cuentan algo que ya pasó y no hay nada que hacer con ellos.

**El service worker — ya está escrito** (`0053`, D-190). Los oyentes `push` y `notificationclick`
viven **al final de `public/sw.js`**, en su propia sección, junto a los que ya tenía —caché de
archivos, actualización, reserva sin conexión—. **Queda prohibido crear un segundo service worker**
(BR-V04, y ya lo advertía §8.15.a). Tocar el archivo cambia sus bytes, así que el ciclo de
actualización de §8.15 se encarga solo: se registra como `/sw.js?v=<versión>` y espera a que la
persona pulse «Actualizar».

Tres detalles suyos que no se pueden quitar sin romper algo:

* **Siempre enseña una notificación**, incluso si el aviso llega sin cuerpo o con uno ilegible. La
  suscripción se pide con `userVisibleOnly`, y callarse hace que el navegador muestre la suya y
  acabe retirando el permiso.
* **La dirección del aviso se comprueba que sea del mismo origen** antes de abrirla.
* **Al tocarlo trae al frente una ventana existente**, y solo abre otra si no hay ninguna: tres
  recordatorios no pueden dejar tres pestañas de la misma aplicación.

Se prueban cargando `public/sw.js` **de verdad** en un contexto de Node y disparándole eventos
(`tests/unit/service-worker-push.test.ts`), porque **la suite E2E no puede verlos**: el worker solo
se registra en producción (D-116) y Playwright corre contra `next dev`. Es la ceguera de I-074.

**La suscripción es de un DISPOSITIVO y de una PERSONA** (D-190). `push_subscriptions` no lleva
organización —es transporte, no un dato de negocio— y su `endpoint` es único en toda la tabla, de
modo que activar los avisos en un teléfono compartido **cambia el dueño** de la fila en vez de
duplicarla. El permiso se pide **en la pantalla de los recordatorios y solo al pulsar** (BR-V06):
nunca al cargar, porque un permiso denegado no se puede volver a pedir desde la página.

**Y el canal entero es opcional.** Sin `NEXT_PUBLIC_VAPID_PUBLIC_KEY` la tarjeta no se pinta y la
campana no cambia (BR-V01), así que `check:env` lo dice pero no falla.

**Lo que el worker sigue sin hacer:** guardar respuestas con datos de negocio. Recibir un push no
cambia D-116 ni una coma, y el push **no trae contenido que guardar** (BR-V05).

**Riesgo operativo conocido, y no escondido:** el proyecto Supabase real está en plan **Free**
(I-024), que **pausa un proyecto a los 7 días sin tráfico**, y un proyecto pausado no corre
`pg_cron`. El producto se usa a diario y los diez cron de loterías tocan la base todos los días, así
que el escenario es improbable; sigue siendo **un motivo más para subir a Pro**, junto a los backups
que I-024 ya reclama. La ocurrencia **omitida** deja ver el hueco en vez de esconderlo (D-186).


### 8.25 «Resultados de la semana»: una imagen que se compone al pedirla (D-194, D-195, D-197)

> **IMPLEMENTADO y DESPLEGADO el 2026-09-13**, sin migraciones: lee lo que ya guardan las tablas de
> loterías y la configuración del catálogo. **El mensaje propio** (D-197) se añadió el mismo día con
> la migración **`0056`**, **aplicada al proyecto real y desplegada** ese mismo día (`6dd23e5`): es lo
> único de esta sección que guarda algo.

```
/seller/settings                    cuarta tarjeta, línea fija: no lee nada (BR-H08)
/seller/settings/weekly-results     Server Component; la sección va en su propio Suspense
  ├─ getWeeklyResultsRaffle(profileId)   → getCatalogSettings (RLS)
  ├─ getWeeklyResults(week)              → lottery_draw_schedules + lottery_results (RLS, 1 consulta)
  ├─ getWhatsappSettings()
  └─ getWeeklyResultsMessageSettings()   → memberships de la sesión (RLS): ready | error
        │   solo con rifa válida y seis confirmados
        ▼
navegador: fetch(/api/weekly-results/image?week=…) → Blob → vista previa · compartir · descargar
        ▼
Route Handler (Node): sesión → rol → week → las mismas dos lecturas → ImageResponse → PNG entero

«Guardar cambios» del mensaje → saveWeeklyResultsMessage → set_seller_weekly_results_message (0056)
                                 (no toca la imagen ni la ruta; revalida solo esta pantalla)
```

| Pieza | Qué contiene |
|---|---|
| `features/weekly-results/week.ts` | PURO: la semana, el día nominal de cada lotería, la semana en corto y en largo, el nombre del archivo |
| `results.ts` | PURO: tipos, `buildWeeklyResults` (listo o pendiente) y qué rifa vale |
| `copy.ts` | **Todos** los textos y el mensaje predeterminado. `share` son solo cadenas: viaja entero al componente cliente |
| `message.ts` | PURO y **sin importaciones** (D-197): el tope de 1.000, la configuración vacía y `activeWeeklyResultsMessage`, que elige el mensaje que se ve, se copia y se comparte. No importa `copy.ts`, para no arrastrar las loterías al navegador |
| `share.ts` | PURO: la URL del PNG, si se puede compartir un archivo, y guardar uno que ya está en memoria |
| `schemas.ts` · `actions.ts` | El esquema del mensaje propio y `saveWeeklyResultsMessage`: `authorizeAction` → Zod → `set_seller_weekly_results_message` → `mapPgError` → revalida esta pantalla → `{ ok, data } \| { error }` (D-197) |
| `queries.ts` | `server-only`: las dos lecturas de la semana, con el plazo del recuadro de loterías, y la del mensaje propio, que devuelve `ready` o `error` y **nunca** convierte un fallo en «sin personalizar» |
| `image/WeeklyResultsImage.tsx` | PURO: el árbol que dibuja Satori y el ajuste del nombre |
| `image/font-metrics.ts` | PURO: `cmap` y `hmtx` de un TrueType, sin dependencias |
| `image/icons.ts` | Los trazos de lucide que usan las tarjetas |
| `image/assets.ts` · `image/render.ts` | `server-only`: fondo y fuentes del disco —una vez por proceso— y el PNG completo |
| `components/` | `WeeklyResultsSection` (Suspense y error) · `WeeklyResultsSummary` (servidor) · `WeeklyResultsShare` (cliente; guarda el texto del mensaje, porque lo leen la vista previa, copiar y compartir) · `WeeklyResultsMessageEditor` (cliente; interruptor, área, volver y guardar) |
| `app/api/weekly-results/image/route.ts` | La ruta protegida (`SECURITY` §5.3) |
| `lib/og-renderer.ts` · `instrumentation.ts` | **D-223, D-224, D-226.** `instrumentation` registra, una vez y solo en Node, un gancho de módulos que le da a `@vercel/og` —y solo a él— `sharpForOg` en lugar de `sharp`. Hace la misma llamada que `@vercel/og` (`sharp(svg).resize(w).png().toBuffer()`, sin opciones), así que recibe el SVG ya saneado por su Satori (GHSA-vcvr-r3jv-pc5j) y no rodea el parche. **`sharp` se carga al generar la primera imagen, nunca al importar el archivo** (I-167, D-224): un `import` estático de `sharp` aquí haría que una instancia sin `sharp` respondiera 500 en todas las rutas; lo vigila `og-renderer-sin-sharp.test.ts`. Sin `sharp`, la imagen falla: no se cae a resvg (D-224). **Ya no hay proceso hijo** (D-226): existía por I-163, y desde Next 16.3.6 el optimizador de `/_next/image` vuelve a habilitar el cargador SVG; la vigía de `weekly-results-image-sharp.test.ts` falla si una versión futura lo quita otra vez, y entonces se reevalúa I-163 en vez de relajar la prueba. **No se desbloquea ningún cargador** desde nuestro código |

**Lo que Satori impone, y cuesta caro olvidar** (D-195). Cada fila salió de un render que falló:

| Trampa | Qué se hace |
|---|---|
| No decodifica WebP | El fondo es `public/images/weekly-results/weekly-results-background.jpg` |
| Solo trae Geist Regular y no inventa negritas | Tres pesos en `image/fonts/` (OFL), incluidos en el trazado con `outputFileTracingIncludes` |
| Mide sin interletraje y dibuja con él: huecos dobles tras «RESULTADOS» | Ningún texto lleva espacios normales: `'\u00A0'`. Las líneas del nombre las calcula `fitRaffleName` |
| De dos capas de fondo recortadas al texto pinta una | Un solo degradado horizontal con corte duro |
| `textShadow` tiñe de violeta un texto recortado a su degradado | El resplandor va en otra capa con el mismo texto, debajo (`glowingText`) |
| Pide a internet los glifos que la fuente no trae | Se omiten del nombre en la imagen (`raffleNameForImage`) |
| No pinta componentes `forwardRef` como los de lucide | `__iconNode` de cada icono, dentro de un `<svg>` propio |
| No existe `grid` | Flex y posiciones absolutas; filas de dos tarjetas explícitas |

**El mensaje propio (D-197).** Es lo único de esta sección que se guarda, y no toca nada de lo de
arriba: ni la imagen, ni su ruta, ni la semana, ni los resultados. Tres reglas que no hay que romper:

| Regla | Por qué |
|---|---|
| El predeterminado se compone **en el servidor** y viaja como cadena (`defaultMessage`) | `message.ts` no importa `copy.ts`, que arrastra las constantes de loterías: el navegador solo elige entre dos cadenas |
| El texto vive en `WeeklyResultsShare`, **no** en el editor | La vista previa, «Copiar mensaje» y «Compartir imagen» leen **la misma** cadena, guardada o no. Un estado propio del editor dejaría compartir un texto distinto del que se ve |
| Con la lectura en `error`, **no hay editor** | Guardar desde la configuración vacía pisaría un mensaje propio que no se ha visto: se usa el predeterminado y se dice |

Guardar llama a `saveWeeklyResultsMessage`, que revalida **solo** `/seller/settings/weekly-results`, y
la pantalla adopta lo que devolvió el servidor. El editor funciona también con la semana pendiente:
lo que espera a los seis resultados son la vista previa, copiar y compartir (BR-H03, BR-H09).

**Rendimiento.** Una imagen pesa ~1,7 MB y tarda ~0,6 s en caliente. Ningún layout ni el resumen de
«Configuración» consultan nada de esto; la página lee **cuatro** cosas en paralelo —la cuarta, dos
columnas de la membresía de la sesión (D-197)— y el PNG lo pide el navegador después, una sola vez.
**Sin caché compartida**: la respuesta es `private, no-store`.

**Para verla sin levantar la aplicación**, el render se puede ejecutar desde un guion de Node que
precargue un sustituto de `server-only` (`TEST_RESULTS`, 2026-09-13). ⚠️ **No uses la condición
`react-server` para eso**: carga el `Icon.mjs` de lucide fuera de su frontera `"use client"` y
revienta en `createContext`.

### 8.26 La cartera es del vendedor: el portal administrativo lee inventario (D-198)

Desde `0057` el personal no puede leer las tablas de la cartera (`SECURITY.md` §4.19), así que el
portal administrativo **no oculta columnas: no las pide**. El vendedor no cambia: sus lecturas, sus
componentes y sus rutas son los de siempre.

| Pieza | Qué es |
|---|---|
| `src/features/tickets/admin-queries.ts` | La lectura de boletas del personal: `listAdminTickets`, `listAdminTicketIds`, `listAdminTicketsByIds`, `getAdminTicketDetail`, `listAdminTicketEligibility` y `readAdminTicketInventory`, memoizada por petición con `cache`. Sus tipos **no declaran** cliente, precio, abonado ni saldo |
| `audience` en `TicketsList`, `TicketsTable`, `TicketCardList` y `TicketFilters` | Unión discriminada: sin ella, o con `'seller'`, se pinta lo de siempre; con `'staff'` reciben `AdminTicketListItem` y pintan la variante sin cartera con el mismo esqueleto. No hay tablas copiadas |
| `AdminPaymentStateBadge` y `ADMIN_TICKET_PAYMENT_STATE_*` | «Pagada» y «Sin pagar», con las palabras y los tonos de las constantes del vendedor |
| `adminTicketSearchHint` y `adminTicketSearchEmptyDescription` | Las pistas del buscador del personal: solo números, y la misma respuesta para cualquier texto |
| `AdminTicketEligibility` y su `whyNot` | Explica por qué una boleta no admite una acción de lote sin nombrar abonos, clientes ni precios |
| `listSellersWithInventory`, `getSellerWithInventory`, `getAdminDashboard`, `listAdminRaffleSummaries` y `getAdminRaffleDetail` | Panel, «Vendedores», ficha del vendedor y «Rifas»: todo sale de `readAdminTicketInventory`, y ninguna lee `v_seller_summary`, `v_raffle_summary` ni `commission_summary` |
| `ReportsView` con `audience`, `getStaff*Report` y `buildReportCsv(filters, audience)` | Tres reportes de recuentos para el personal. La pantalla y el CSV salen de las mismas lecturas, y el Route Handler toma el público del rol de la sesión, nunca de la petición |
| `getLotteryDashboard(now, audience)` | Con `'staff'`, las coincidencias llegan por `admin_lottery_matches`, con `client: null` |
| Server Actions de clientes, pagos, asignación, precio, cambio y liberación de cliente | `authorizeAction(['seller'])`. Las de pagos siguen revalidando `/owner/dashboard` y `/owner/tickets`, cuyos recuentos cambian con un abono |
| Importador | `unsupportedRowsError` rechaza cliente y abono en `checkImportPreview` e `importTickets`; la revisión pura conserva `allowClientAssignments` para poder reactivarla. `ColumnMapper` pregunta **solo por los números** y deja pasar las columnas de cliente y abono que se reconocieron solas, cuyas filas se apartan en la vista previa; `needsManualMapping` sigue en `columns.ts` para reactivar |

**Lo que se retiró:** `/owner/clients`, `/owner/clients/[clientId]` y `/owner/payments` con sus
entradas del menú, `CollectionSummaryCard`, `PaymentFilters`, `voidPayment` y `voidPaymentSchema`, el
recorrido `owner-payments`, `getSellerReport` y `getRaffleDetail`. **Nada queda comentado**: vuelve
desde Git con el procedimiento de D-198.

**Una prueba estructural lo sostiene** (`tests/unit/admin-privacy.test.ts`): falla si vuelven a existir
las rutas de clientes o pagos bajo `owner/`, si un archivo del portal administrativo importa
`@/features/clients/`, `@/features/payments/`, `listTickets`, `getTicketDetail` o las vistas del
vendedor, o si una Server Action de la cartera deja de exigir el rol `seller`.

### 8.27 Premios configurables y la capacidad central (`0058` + `0059`; D-199, D-200, D-201)

> **ENTREGA 1 DE 5: el contrato.** Hay modelo, RPC, autorización, auditoría y avisos; **no hay
> pantalla** (Entrega 2) ni **motor de coincidencias** (Entrega 3). Las migraciones están **solo en
> local**, y ninguna rifa cambió de sistema.
>
> **Estado al 2026-09-16:** ya existen el panel (Entrega 2, D-202) y **el motor** (Entrega 3, D-203,
> §8.27.a). Todo sigue **solo en local**, y las rifas que ya existían siguen en modo heredado hasta la
> Entrega 4.
>
> **Estado al 2026-09-17:** todo está **en producción** —`0058`–`0066` y `da81663`— y la rifa real «SORTEO
> CAMIONETA KIA 2027» es **configurable** desde las 17:40:12.566 UTC (§8.27.b).

**Lo que se añadió, y dónde vive:**

| Pieza | Qué es |
|---|---|
| `supabase/migrations/0058_raffle_prizes.sql` | Tres tablas, seis RPC, la capacidad y los disparadores que protegen el modo, las fechas y la activación de una rifa |
| `supabase/migrations/0059_raffle_prize_reward_options.sql` | La **recompensa normalizada** en alternativas, `reward_mode`, el **conflicto** entre dos premios y la **vigencia** de una versión. Retira las tres columnas de recompensa de la `0058` **sin reescribirla** (D-201) |
| `supabase/migrations/0060_configurable_raffle_creation.sql` | **Solo el disparador**: una rifa NUEVA puede nacer `configurable` desde una sesión con la capacidad, y en borrador. Convertir una existente sigue prohibido (D-202) |
| `src/features/raffle-prizes/queries.ts` | Las dos lecturas del panel, con `server-only`: los premios de una rifa **en una consulta embebida** y el contexto de la rifa. El historial **no** entra aquí |
| `src/features/raffle-prizes/actions.ts` | Las cinco escrituras y la lectura del historial, todas con `authorizeCapability` |
| `src/features/raffle-prizes/review.ts` | Lo que impide activar una rifa, **puro**. PostgreSQL vuelve a comprobarlo |
| `src/features/raffle-prizes/components/` | `PrizeList` (tabla + tarjetas), `PrizeDialog` con `PrizeRewardField` y `PrizeScheduleField`, `PrizeHistoryDialog`, `RafflePrizesPanel` y `RaffleReview` |
| `src/features/raffles/components/RaffleWizardSteps.tsx` | Los tres pasos de crear una rifa. Dice dónde estás; no navega |
| `src/lib/auth/capabilities.ts` | El catálogo de capacidades y la **política predeterminada** por rol, espejo de PostgreSQL. **Solo lo lee el resolvedor** (y las pruebas que lo comparan con la base): ninguna pantalla ni acción mira esta tabla (D-202, corrección) |
| `hasCapability()` en `src/lib/auth/capability-resolver.ts` | **El resolvedor central** (`server-only`, asíncrono). Recibe la **membresía completa** y decide si tiene una capacidad; hoy delega en la política predeterminada. Lo llaman la guarda y las páginas de detalle, premios, revisión y nueva rifa. El módulo de permisos por administrador reemplazará **su cuerpo** —y el de `has_org_capability`— y nada más |
| `authorizeCapability()` en `src/lib/auth/guards.ts` | `authorizeAction` con la pregunta cambiada: capacidad en vez de rol, resuelta por `hasCapability`. Admite `roles` —quién puede llegar a preguntar— y la frase para quien no la tiene. La usan las seis acciones de premios y `createRaffle` (personal **y** capacidad) |
| `src/features/raffles/edit-origin.ts` | A dónde vuelve «Editar rifa»: el detalle o los premios del proceso, con `?from=` contrastado con una **lista cerrada** y el destino compuesto con el id de la rifa. Sin redirecciones abiertas (patrón de D-135) |
| `src/features/raffle-prizes/schedule.ts` | El calendario, **puro**: expansión, forma canónica, solapes, los tres modos de la pantalla y el payload de la RPC |
| `src/features/raffle-prizes/matching.ts` | La semántica de las cifras, la prioridad de cuatro sobre tres **por cliente** y **qué versión aplica a un sorteo**. Es el espejo puro del motor de la `0061`, que es quien decide (§8.27.a) |
| `supabase/migrations/0061_configurable_prize_matching.sql` | **El motor** (Entrega 3, D-203): `lottery_ticket_match_prizes`, las dos ramas de `match_lottery_result`, las defensas y los avisos que cuentan boletas (§8.27.a) |
| `supabase/migrations/0062_raffle_prize_draw_cutoff.sql` | **El corte de un sorteo**, escrito una sola vez (corrección de la Entrega 3, D-203 Decisión 9, I-125): `raffle_prize_draw_cutoff` y las tres funciones que lo usan. Sin datos ni tablas (§8.27.a) |
| `src/features/raffle-prizes/copy.ts` | **Todos** los textos: etiquetas, el resumen del calendario en español y la vista previa del premio |
| `src/features/raffle-prizes/schemas.ts` | Zod para cliente y servidor, `PRIZE_LIMITS` y los mapeadores a los argumentos de las RPC |

**Cinco decisiones que conviene no deshacer sin leer D-199 y D-201:**

1. **El estado es parte de la versión.** Archivar y restaurar insertan versión, y el premio apunta a
   la suya con una FK que **incluye el estado**: no puede haber un premio «vigente» apuntando a una
   versión archivada.
2. **El calendario se guarda canónico en filas**, nunca en JSON: el JSON solo es el parámetro de la
   RPC. Por eso se puede saber que un guardado **no cambió nada** comparando dos representaciones.
3. **La versión que aplica a un sorteo se calcula**, no se escribe: es la última publicada antes del
   **corte** del sorteo. De ahí sale sola la regla de «solo afecta a lo que no se ha jugado». Desde la
   `0062` el corte es la hora más temprana entre la original y la oficial, y lo calcula **solo**
   `raffle_prize_draw_cutoff` (D-203, Decisión 9): no escribas `least` en otra función.
4. **La recompensa son alternativas con posición**, y el modo (`fixed` / `winner_choice`) es
   **explícito**: no se deduce contando filas. Cada alternativa lleva especie, dinero o las dos
   cosas, y su texto **es** su componente en especie: no hay un título aparte que pueda
   contradecirlo (D-201).
5. **Dos premios que se cruzan son un error, no una suma.** Mismo día, mismo número, mismas cifras y
   misma lotería se rechaza nombrando los dos y el día; cuatro cifras y últimas tres **sí** conviven
   (D-201).

**Lo que la Entrega 2 usó tal cual, y la 3 debería seguir usando:** los esquemas y los mapeadores de
`schemas.ts`, la lectura por PostgREST del premio con su versión vigente, su recompensa y sus
períodos en **una** consulta —hay una prueba de base de datos que fija ese contrato— y
`authorizeCapability` en cada Server Action nueva.

**El panel, en una frase por pieza (D-202).** El listado tiene **dos caras** —tabla desde `md`,
tarjetas debajo— y **una sola fuente**: `PrizeList`, que también pinta la revisión y el detalle de
la rifa en modo lectura. El formulario es **uno** para crear y para publicar una versión nueva. El
**historial se pide al abrirlo**, paginado, por una Server Action. Y **nada se vuelve a consultar
desde el cliente**: lo que cambia lo refresca `revalidatePath` desde cada acción, más un
`router.refresh()` al terminar.

**Tres reglas de la corrección del 2026-09-16 (D-202, Decisiones 7 a 11).** Un borrador
**configurable** se activa **solo desde la revisión**: su detalle ofrece «Revisar y activar» en lugar
de «Activar rifa» (`draftActivation`), y las heredadas siguen igual. Una lectura que se puede
reintentar identifica **cada petición** con un objeto nuevo, y lo que se pinta se deduce de si la
respuesta contesta a la vigente (`PrizeHistoryDialog`). Y en el teléfono, un desplegable metido en
cajas con relleno **parte su valor** en vez de ensanchar la rejilla: la columna de un `grid` que
solo declara columnas desde `sm` es `auto` y no baja del texto más largo (D-125, I-122).

#### 8.27.a El motor de coincidencias: confirmar un resultado con dos motores (Entrega 3, `0061`, D-203)

> ✅ **En producción desde el 2026-09-17.** La rifa real es configurable desde las 17:40:12.566 UTC de ese
> día; el motor **todavía no ha resuelto** ningún sorteo posterior a ese instante.
>
> **Nota (2026-09-16, D-204):** la Entrega 4 construyó la transición (§8.27.b) y **se niega** mientras
> quede un sorteo de la ventana sin confirmar, que es la trampa de la fila «Con qué motor». La rifa
> real sigue siendo heredada hasta la Entrega 5.

El flujo **no cambia de forma**: el tick de loterías llama a `confirm_lottery_result`, que guarda el
número mayor, llama a `match_lottery_result`, avisa y marca el sorteo `completed` en **una**
transacción (D-145). Lo que cambia es lo que ocurre dentro del motor:

```
confirm_lottery_result ──► match_lottery_result(resultado)
                             │  cerrojo del resultado (FOR UPDATE)
                             ├─ A. rifas legacy       → comparador fijo de 0036 → fotografías, sin enlaces
                             └─ B. rifas configurable → cerrojo de su configuración (raffle_prize_lock)
                                   │  corte = raffle_prize_draw_cutoff(programación)   (0062)
                                   │  falla si no hay corte o hay dos premios con la misma firma
                                   └─ UNA sentencia: premios que juegan (raffle_prize_draw_prizes)
                                        → boletas que coinciden (una rama por número y cifras)
                                        → elegibilidad de siempre → prioridad por cliente
                                        → fotografías + lottery_ticket_match_prizes
                                        └─ disparadores de sentencia: validan con las definiciones canónicas
                         ◄── avisos: cuentan boletas distintas
```

| Pieza | Dónde | Qué decide |
|---|---|---|
| Qué rifas participan y qué boletas son elegibles | Las dos ramas de `match_lottery_result`, **con las mismas expresiones** | BR-L05, BR-L09, BR-L10. No hay una segunda definición: una prueba compara las dos ramas lado a lado |
| Con qué motor | `raffles.prize_mode`, **leído al buscar** | Una transición de rifa (Entrega 4) no debe dejar sorteos de su ventana sin confirmar |
| Cuál es el corte de un sorteo | `raffle_prize_draw_cutoff` (`0062`); espejo puro `prizeDrawCutoff` | La hora más temprana entre la original y la oficial; NULL si falta una (BR-J09, D-203 Decisión 9). **La única definición**: la usan el motor, `lottery_ticket_match_prizes_check` y `raffle_prize_cutoff_problem` |
| Qué premios juegan un sorteo | `raffle_prize_draw_prizes` → `raffle_prize_versions_at` | La versión publicada **estrictamente antes del corte** (BR-J09), vigente, con el sorteo en su calendario y su lotería |
| Si un número coincide | Expresiones en línea del motor; espejo puro `prizeNumberMatches` | Cuatro cifras = igualdad textual; tres últimas = sufijo con al menos tres caracteres (BR-J06) |
| Quién conserva qué | Ventana `bool_or` del motor; espejo puro `resolvePrizeLinks` + `prizeClaimantKey` | Cuatro cifras mandan sobre tres **por cliente fotografiado y rifa** (BR-J07, D-203) |
| Que lo escrito sea verdad | `lottery_ticket_match_prizes_check` y `lottery_ticket_matches_prize_links_check` | Versión, número, calendario y prioridad contra las definiciones canónicas; ninguna fotografía configurable sin su premio |
| Cuántas boletas coincidieron | `confirm_lottery_result` (avisos) y `toDrawView` (Panel) | Boletas distintas: una boleta configurable puede tener dos fotografías en un sorteo |

**Coexistencia `legacy` / `configurable`.** Las dos ramas corren en la misma transacción y sobre la
misma tabla de fotografías, y una rifa heredada **nunca** recibe enlaces. Si la rama configurable
falla, **no queda nada escrito, tampoco lo heredado ni el resultado**: se prefiere un sorteo sin
confirmar —que el tick vuelve a intentar— a un sorteo a medias. `admin_lottery_matches` y la lectura
del vendedor no cambian; el Panel solo deja de contar dos veces una boleta.

**Lo que TypeScript no hace.** No carga boletas ni premios para decidir nada: `matching.ts` es la
regla pura, y las pruebas de base de datos comparan el motor con ella **enlace por enlace** con 5.000
boletas. Ninguna pantalla nueva: la ausencia de una interfaz de premios para vendedores y clientes es
alcance de entregas posteriores.

#### 8.27.b La transición de una rifa existente (Entrega 4, `0063`, D-204)

> ✅ **Ejecutada en producción el 2026-09-17** (`RUNBOOK` §8, puerta 3): transición `af9cdbe2-0d50-43db-b12a-42ded57b1cae`
> de «SORTEO CAMIONETA KIA 2027», con seis premios, instante efectivo 17:40:12.566 UTC y **45** sorteos
> anteriores que conservan el sistema de siempre.

**No hay pantalla, a propósito.** Una rifa que ya existía pasa a premios configurables **una vez**, y
lo hace un proceso con la service role. Tres piezas, cada una con un solo trabajo:

```
scripts/raffle-prize-transition.ts        (--local | --production; puerta en raffle-prize-transition-guard.ts, D-205)
  │  lee la programación oficial ─► confirmedPrizeStarts   primer sorteo pendiente, cancelados
  │                               ─► confirmedRafflePrizes  los SEIS premios confirmados
  │                                  (src/features/raffle-prizes/transition.ts, puro)
  ├─ rpc transition_raffle_prize_mode(..., p_apply = false)  ── VISTA PREVIA
  │        └─ raffle_prize_transition_apply dentro de un subbloque que se deshace (SQLSTATE RP204)
  └─ rpc transition_raffle_prize_mode(..., p_apply = true)   ── TRANSICIÓN
           └─ raffle_prize_transition_apply, en UNA transacción:
                cerrojo de la fila de la rifa → raffle_prize_lock
                → lo esperado (organización, nombre, estado, fechas)
                → el estado (parcial, anterior, ya configurable, premios sueltos)
                → configuración normalizada (las piezas de las RPC) y su huella → ¿reintento?
                → raffle_prize_transition_check_window (con el reloj): ¿corte desconocido en una
                  semana ya empezada? (activa o borrador; desde la 0064 ya no espera resultados)
                → por premio: versión, período, alternativas → version_problem → ocurrencia jugada
                              → cutoff_problem → raffle_prizes
                → SET CONSTRAINTS … IMMEDIATE (las diferidas, ahora)
                → INSTANTE EFECTIVO = la última publicación → ocurrencias y check_window otra vez
                → raffle_prize_transition_legacy_summary: los sorteos que conservan el de siempre
                → raffle_prize_transitions (la puerta, con este xact_id y su effective_at)
                → UPDATE raffles.prize_mode ─► raffles_guard_prize_config revalida por la puerta
                → un aviso por membresía activa → una fila de bitácora
  └─ transitionPreviewLines: la vista previa o el resultado, en español (PRIZE_TRANSITION_COPY)
```

| Pieza | Dónde | Qué decide |
|---|---|---|
| Qué premios, con qué recompensa, número, cifras, calendario y lotería | `confirmedRafflePrizes` (`transition.ts`) | La configuración confirmada, escrita **una vez**; la usan el script, las pruebas de base y la de navegador |
| Desde cuándo juegan el diario y el de los sábados | `confirmedPrizeStarts`, con la programación oficial y un instante | El primer sorteo que no alcanzó su corte, desde hoy o desde el inicio de la rifa; salta y devuelve los cancelados, y `periodsAvoiding` parte los períodos a su alrededor |
| Si la transición se puede hacer | `raffle_prize_transition_apply`, en la base | Todo lo de D-204: la aplicación no decide nada que la base no vuelva a comprobar |
| Qué se ve antes de aplicar | La **misma** ejecución, deshecha | La vista previa no puede decir que sí donde la base dice que no |
| Si una orden del script se ejecuta, y contra qué | `raffle-prize-transition-guard.ts` (puro, D-205) | Destino explícito y de verdad remoto para `--production`; para aplicar, huella de una vista previa anterior igual a la que se repite, `--apply` e identificador de la rifa escrito dos veces. Una respuesta incierta no se repite |
| Que ninguna otra vía cambie el modo | `raffles_guard_prize_config` + `raffle_prize_transitions` | Una sesión nunca; la service role, solo por la puerta de la transacción que escribió la fila |
| Qué se lee después | `raffle_prize_draw_mode` (D-206) | El motor elige, rifa por rifa y sorteo por sorteo, el sistema de siempre o los premios; el panel, la revisión, el historial y la campana usan lo de las entregas 1 a 3 sin un cambio |

**Coste.** Proporcional a los **premios** —seis versiones, siete períodos y nueve alternativas— y a
los **días de la ventana** de la rifa, que recorre una vez buscando sorteos pendientes con dos
búsquedas por índice único. **No recorre boletas**, ni clientes, ni pagos.

**Qué NO hace la aplicación.** No hay Server Action, Route Handler ni botón: la transición no es una
operación del negocio, es un cambio de sistema que se hace una vez por rifa. El script no se ejecuta
en ningún despliegue.

**Después de la transición: con qué sistema juega cada sorteo** (D-206, `0064`). Una rifa
transformada juega con **los dos** sistemas, separados por el instante efectivo, y la decisión es de la
base, en una sola definición:

```
confirm_lottery_result ─► match_lottery_result(resultado)
  cerrojos: resultado → programación → raffle_prize_lock de TODAS las rifas del sorteo, en orden
            (una transición en curso lo tiene: el motor espera y decide con ella confirmada)
  por rifa: raffle_prize_draw_mode(rifa, programación)
     heredada ─────────────────────────────────► sistema de siempre
     configurable sin transición ──────────────► premios configurables (como antes de la 0064)
     transformada ─► raffle_prize_transition_draw_mode(effective_at, programación)
                        corte <= instante ─► sistema de siempre, SIN enlaces
                        corte  > instante ─► premios configurables, con enlaces
                        corte desconocido ─► falla sin escribir nada
  defensa: ¿fotografías de esa rifa guardadas con el OTRO sistema? ─► falla sin escribir nada
```

El corte es siempre `raffle_prize_draw_cutoff`, así que un sorteo aplazado corta en su hora original y
uno adelantado en la oficial. Las defensas de los enlaces preguntan a la misma función. **Coste:** una
llamada por rifa del sorteo y otra por par resultado–rifa en la defensa —materializada, para que no sea
una por fotografía—; 5.000 boletas se resuelven en 4–15 ms (`TEST_RESULTS`, 2026-09-16).

**El aviso de las fechas de una rifa activa** (BR-R12) también vive en la base:
`raffles_notify_dates_changed`, un disparador de `raffles`. Lo dispara igual la pantalla de editar
—`updateRaffle`, con RLS— que un proceso con la service role, y es atómico con el cambio. Avisa a **cada
membresía activa, también a quien hizo el cambio** (`0065`), y el actor de los avisos y de la bitácora es
`auth.uid()`: con la sesión de `updateRaffle` queda la persona; con la service role, «Sistema». **No hay
parámetro de actor**, así que un cambio que deba quedar a nombre de alguien se hace con su sesión
(`RUNBOOK` §8.3). La pantalla solo lo **anuncia** antes de guardar (`raffles/date-change.ts`); el texto de
la campana está en `notifications/text.ts`.

### 8.28 «Premios ganados»: una pantalla, dos públicos, y la base cuenta todo (D-208, Etapas 2 y 3)

> **Solo en local** hasta que se promuevan `0067`–`0072` y se despliegue el código (`RUNBOOK` §9).

```
/seller/prizes ──► readSellerPrizeAwards ─┬─ seller_prize_awards        (la página, con su cliente)
                                          └─ seller_prize_award_totals  (los cuatro indicadores)
/owner/prizes  ──► readAdminPrizeAwards  ─┬─ admin_prize_awards         (la página, SIN cliente)
                                          └─ admin_prize_award_totals
               ──► listAdminPrizeAwardSellers ── admin_prize_award_sellers (quién puede elegirse, 0070)
las dos        ──► readPrizeAwardCoverage ── prize_award_coverage       (de la organización)
                              │
                              ▼
                PrizeAwardsView (audience) ─┬─ ReportFilters (fields, dateLabels, extraKeys)
                                            ├─ PrizeAwardsSummary (MetricCard ×4)
                                            ├─ PrizeAwardsList ─┬─ tarjetas  (< xl)
                                            │                   └─ ReportTable (≥ xl)
                                            └─ DataTablePagination (items="prizes")
```

| Pieza | Qué decide |
|---|---|
| `src/features/prize-awards/queries.ts` | Las lecturas, con `server-only`: dos fijas por página —filas e indicadores, en paralelo— y la cobertura. Cada una devuelve `{ kind: 'error' }` en vez de ceros. `AdminPrizeAward` no declara cliente y su mapeo copia columna a columna |
| `src/features/prize-awards/schemas.ts` | La URL, **pura**: el vendedor acepta `clientId` y nunca `sellerId`; el personal, al revés. Una fecha que no existe se descarta. `prizeAwardsHref` arma cada enlace |
| `src/features/prize-awards/copy.ts` | **Todos** los textos y el valor de cada premio —cierto o pendiente—, **puro**. Reutiliza `rewardOptionText` de los premios configurables y la frase de conflicto del recuadro de loterías |
| `components/PrizeAwardsView` | La pantalla entera; las páginas le pasan lo ya leído. Distingue error, vacío, cobertura pendiente, fechas al revés y página inexistente |
| `components/PrizeAwardsList` | Una consulta, dos presentaciones (el patrón de D-107). Server Component, sin orden en el navegador (D-058) y con enlaces sin precarga (D-104) |
| `components/ClientPrizeSummary` y `SellerPrizeSummary` | Los resúmenes de las fichas: una línea y un enlace; los cuatro indicadores y un enlace |

**Tres reglas que no se ven en el diagrama:**

* **La interfaz no suma.** Totales, recuento de clientes distintos, importe conocido y pendientes los
  calcula PostgreSQL sobre todo el filtro (BR-J20). Rehacerlos con la página visible daría las cifras de
  veinticinco filas.
* **La celda de `ReportTable` no parte líneas** (`whitespace-nowrap` del primitivo). Las columnas del
  historial vuelven a `whitespace-normal` en su contenido: sin eso, un nombre largo se montaba sobre la
  columna siguiente.
* **El desplegable «Vendedor» del personal no sale solo del rol de hoy** (Etapa 3, `0070`): suma a quien
  aparece como vendedor en el historial y hoy tiene otro rol, como «Nombre (ya no vende)», sin enlace a una
  ficha. Si esa lectura falla, la página falla —como `listOrgMembers`—: un desplegable más corto sin aviso
  haría creer que esa persona no tiene premios.
* **La rejilla de `ReportFilters` declara su columna del teléfono** (`grid-cols-[minmax(0,1fr)]`, D-125).
  Sin ella, el nombre de la rifa elegida estiraba la columna implícita y la pantalla se desplazaba 9 px a
  320 (I-139).

### 8.29 Roles de color v2 (D-230, cerrados en D-232)

Los 28 roles de la propuesta «Color System v2» de Figma —32 desde que D-233 suma cuatro de
`accent/indigo` para los números de la boleta— viven en **su propio bloque** al final de
`globals.css`, con los tres ámbitos (`:root`, `.dark`, `.catalog-theme`) y su `@theme static inline`. El detalle
—qué rol es para qué y por qué Catalog lleva los valores de Dark— está en D-230; las decisiones del dueño que lo
cerraron —el dorado de la serie 6, el modo Catalog y el enlace a las primitivas—, en D-232. Aquí, solo las reglas
de uso:

| Regla | Por qué |
|---|---|
| Un componente pide el **rol** (`bg-accent-indigo-surface`), nunca una primitiva: no hay `indigo-50` en el código | Las primitivas no se exportan; recolorear es mover un token |
| `accent/*` no dice un estado. Si un color comunica algo, lleva texto al lado | CLAUDE.md §27; la propuesta lo repite |
| `status/discovery` y `status/attention` **no** son tonos de `StatusBadge` ni de `Notice` | Se convierten en estados solo cuando un caso real lo pida |
| En Figma cada rol es un **alias** de su primitiva; el código escribe el literal | `tests/unit/color-system-v2.test.ts` guarda la tabla rol → primitiva y falla si un literal no es el de su primitiva (D-232) |
| Las seis series `data/category/*` se usan igual: todas cumplen 3:1 en los tres ámbitos | Desde D-232 la 6 es `gold/700` en claro (4,92:1); la excepción y el bloqueo de I-172 se retiraron |
| `accent/indigo` tiene dos tonos: el de siempre (`surface`, `foreground`) y uno intenso (`surface-strong`, `border-strong`), con `foreground-subtle` y `border` para el suave | Nacieron para los números de la boleta (D-233), pero son del acento, no de la pantalla: un tono se elige con sus tres roles juntos |
| `bg-accent` (shadcn, gris de hover) y `bg-accent-<familia>-surface` son cosas distintas | Los nombres son los de Figma, que no se renombran |

### 8.30 Configuración de ganancias: una lista general, dos acuerdos y un solo editor (D-237)

> 🧪 **Solo en local**, con la migración `0078` (`DATA_MODEL` §4.24, `SECURITY` §4.25).

**El dinero sigue en PostgreSQL** (BR-G05). Ninguna pantalla calcula una ganancia: leen `commission_summary`
—que ahora trae `tier_tickets_paid`— y el acuerdo de cada vendedor, y escriben por cuatro RPC. Lo único que la
interfaz «calcula» es lo que se lee de una regla: el «hasta» de un tramo y la tarifa de la primera boleta de quien
todavía no ha cobrado ninguna (`firstTicketRate`).

| Pieza | Qué es |
|---|---|
| `src/features/commissions/tiers.ts` | **Puro**: el tipo de un tramo, los límites y la validación de una lista con **las frases de la base**, el «hasta» derivado y la forma `{min_tickets, rate}` de las RPC. Lo usan el editor, los esquemas y sus pruebas |
| `src/features/commissions/agreement.ts` | **Puro**: `Agreement` y `SellerAgreement` —los dos acuerdos y el que rige—, `firstTicketRate` y de dónde salen unos tramos (`tierListOrigin`) |
| `src/features/commissions/queries.ts` | `server-only`. `getSellerAgreement` lee **los dos acuerdos con sus listas embebidas en UNA petición** (las FK `memberships_direct_tier_list_fk` y `memberships_team_tier_list_fk`); `getCommissionTemplate`, la versión vigente; `getTeamCommissionLimits`, lo que un jefe puede ofrecer. La RLS decide quién ve qué |
| `src/features/commissions/schemas.ts` | Los campos del acuerdo y sus reglas, compartidos por las **dos** altas y los **dos** cambios. Una versión «de formulario» admite tramos a medio escribir; la del servidor, solo completos |
| `src/features/commissions/actions.ts` | `saveCommissionTemplate` y `setSellerAgreement`, con `authorizeCapability('sellers.earnings.manage')`. Devuelven `changed` para que la pantalla diga si hubo cambio |
| `src/features/commissions/copy.ts` | **Todos** sus textos (`EARNINGS_COPY`, Anexo B de la guía) |
| `TierListEditor` | **Un solo editor** de tramos, controlado —recibe y devuelve la lista entera—, para la lista general y para personalizar. En el teléfono cada fila se parte en dos líneas |
| `TierTable` | La lista para **leerla**; sustituye a la tabla privada que tenía `CommissionModelField` |
| `AgreementTiersBlock` | Debajo de «Cómo le vas a pagar», solo del personal: la lista que se aplicará —general, «sus tramos de ahora» o personalizada— y la salida para personalizar |
| `CommissionModelField` | Sigue siendo **el** campo de las dos altas y los dos cambios: dos tarjetas, un radio de verdad. Desde D-237 no escribe textos ni tramos; recibe lo que va dentro de la tarjeta de tramos, lo que va debajo, la nota, el tope y **por qué no se pueden elegir los tramos**, si no se puede |
| `SellerAgreementCard` / `SellerAgreementDialog` | La ficha administrativa «Cómo se le paga» y su cambio explícito, con el aviso de qué rifas recalcula —recuentos de `admin_ticket_inventory`, **sin dinero**— |
| `CommissionTemplateForm` | La lista general, en `/owner/settings/earnings`. La página la monta con `key` = versión |
| `SettingsCard` | La tarjeta-enlace de un resumen de «Configuración», extraída de la del vendedor (D-188) para que las dos se lean igual |

**El alta del personal** sigue siendo `UserDialog` + `inviteMember` (D-045): con `agreement`, la membresía no se
inserta, nace en `staff_create_seller_membership` junto con su lista; si falla, la cuenta se borra igual. La
capacidad se comprueba **antes** de enviar la invitación, y el alta del equipo valida la oferta con
`team_commission_limits` también antes del correo y del cupo (D-062).

**«Configuración» del personal** vive, como la del vendedor, en el menú del avatar (`UserMenu`), y es un resumen
que no carga formularios (§8.23).

### 8.31 La pausa de publicación, vista desde la aplicación (D-239)

La base es la que impide operar (`SECURITY` §4.26); la aplicación solo decide qué ve cada quien. Todo pasa por la
lectura de la membresía, que ya es lo primero de cada pantalla y de cada acción:

| Pieza | Qué hace |
|---|---|
| `src/lib/maintenance-pause.ts` | El código (`RIFAS_PAUSA`), el estado (423), la ruta (`/mantenimiento`), el texto de una acción y `isMaintenancePause` —por el código, y un HEAD sin cuerpo por el estado—. `MaintenancePauseError` |
| `getActiveMembership` (`lib/auth/session.ts`) | Con la pausa, **lanza** `MaintenancePauseError`: no devuelve «sin membresía», que las guardas tomarían por una cuenta inactiva (I-115) |
| `MembershipCheckError` (`lib/auth/membership-check.ts`, D-248) | Cualquier OTRO fallo al leer la membresía —el 401 `PGRST303` de I-202, un 5xx, la red—: `getActiveMembership` lo **lanza**, y `null` queda solo para «sin membresía activa». Las pantallas lo dejan subir a la página de error general; `authorizeAction`, el inicio de sesión y las dos rutas de la API responden un fallo temporal. Nadie llama a `signOut()` por él (I-115) |
| `getActiveMembershipOrMaintenance` (`lib/auth/guards.ts`) | Para PANTALLAS: redirige a `/mantenimiento`. La usan `requireActiveMembership` —y con ella todo el layout protegido—, la portada, el login y su acción |
| `authorizeAction` | Para ACCIONES: devuelve el texto de la pausa, sin redirigir, para no perder lo escrito. Toda Server Action pasa por ella |
| Las dos rutas de API con sesión | 503 con el texto |
| `mapPgError` | El texto de la pausa para lo que falle después de la guarda |
| `/mantenimiento` | Prerenderizada, pública (`PUBLIC_PATHS`), sin consultas ni JavaScript: un enlace «Reintentar» a `/`, que vuelve a repartir por rol |

Nada de esto cuesta una petición cuando no hay pausa: reacciona al error, no pregunta el estado. El catálogo público
no se tocó —cae en su página de error de siempre— y desde D-248 el resto de I-115 tampoco cierra sesiones: un corte que
no es la pausa lanza `MembershipCheckError` (fila de arriba). Es el mismo código en el puente (`cac81e8` + esto) y en la
publicación.

### 8.32 Cierre de cuentas: la base calcula, la pantalla explica (D-241)

> ✅ **En producción desde el 2026-10-01**, con la migración `0080` (`DATA_MODEL` §4.26, `SECURITY` §4.27).

**Ninguna pantalla suma ni resta dinero.** Las cuatro rutas leen cuentas ya calculadas por `settlement_account_rows`
—que lee `seller_commissions`, el motor publicado— y escriben HECHOS por cinco RPC. Lo único que la interfaz decide
es **qué frase** acompaña a una cifra.

| Pieza | Qué es |
|---|---|
| `src/features/settlements/queries.ts` | `server-only`. Una función por RPC de lectura, tipada con `Database` y con el `Loaded<T>` de siempre: un fallo de lectura se enseña como fallo, nunca como $0 |
| `src/features/settlements/actions.ts` | Las cinco escrituras, con `authorizeAction(['owner', 'admin', 'seller'])`, Zod y `mapPgError`. **No autorizan nada más**: quién recibe lo decide la base con la relación de hoy. Una entrega devuelve `{ ok }`, `{ changed: { before, now } }` o `{ error }` |
| `src/features/settlements/schemas.ts` | Las escrituras y los parámetros de la URL (`raffleId`, `q`, `status`, `page`) |
| `src/features/settlements/view.ts` | **Puro**: las frases de un premio y de su estado, quién pudo pagarlo según quien mira (`staffPrizePayers`, `headPrizePayers`) y quién puede anular. Lo prueba `tests/unit/settlements.test.ts` |
| `src/features/settlements/copy.ts` | **Todos** sus textos (`SETTLEMENT_COPY`, Anexo B de la guía) |
| `ReceiverHero` | El saldo para **quien recibe**, con el botón de confirmar o la explicación de por qué no hay botón. `audience` decide solo el posesivo: «Ya recibiste» al vendedor a cargo, «Recibido» al personal (D-182) |
| `BalanceRows` | Las líneas del cálculo: etiqueta y cifra en un `<dl>`, el signo de una resta escrito **y** en `sr-only`. Es la «Balance Row» de la propuesta, local del módulo (§10.55 del relevo del sistema de diseño) |
| `SettlementAccountsList` | Las cuentas con el dueño: una consulta, dos presentaciones —tarjetas hasta `lg`, tabla desde ahí—, el patrón de `PrizeAwardsList` |
| `RecordTransferDialog` · `RecordPrizePaymentDialog` · `VoidRecordButton` · `ConfirmCloseButton` | Las escrituras. Los dos primeros crean un identificador de solicitud **por apertura** (el de entregas, uno nuevo tras cada éxito) y el de entregas manda además el saldo que se tenía a la vista; `ConfirmCloseButton` manda la huella que se tenía a la vista. Los cuatro devuelven el foco al botón que los abrió, o al contenido si ya no está (I-152) |
| `SettlementPrizesCard` · `SettlementTransfersCard` · `TeamAccountsCard` · `SettlementParts` | Lo que comparten las tres pantallas de una cuenta |
| `SettlementRaffleSelect` · `SettlementListFilters` | La rifa, la búsqueda y el estado, en la URL |

**Cómo se confirma una entrega.** El diálogo manda el importe, la fecha, **el saldo que la persona tenía a la vista** y
un identificador de solicitud creado al abrirlo. La RPC toma el cerrojo de la cuenta, recalcula y compara: si el saldo
cambió, no guarda nada y la acción responde `changed`; el diálogo enseña el antes y el ahora y la persona decide con la
cifra nueva. El mismo identificador hace inofensivo un doble toque o un reintento de red. Después, `revalidatePath` de
las cuatro rutas: los contadores del listado salen de lo confirmado, no de lo que la pantalla crea.

**Reutilizado del sistema de diseño**: `PageHeader`, `MetricCard`, `TableSection`, `EmptyState`, `Notice`,
`StatusBadge` (con `SettlementStatusBadge` y sus etiquetas en `constants.ts`), `RowLink`, `RowChevron`, `Card`,
`Dialog`, `ConfirmDialog`, `MoneyInput`, `SearchInput` con `useUrlSearch`, `Select` y `Button` en su tamaño táctil. Lo
único nuevo son las piezas de arriba, locales del módulo; ninguna entró en `components/`.

**El menú.** «Cierre de cuentas» (`HandCoins`) aparece en el portal administrativo solo con la capacidad, y «Mi cierre
de cuentas» en el del vendedor, para todos: uno sin boletas pagadas ve su estado vacío.

### 8.33 Inventario común: la base decide, la pantalla pregunta y se refresca (D-257)

> 🟡 **Solo en local**, con la migración `0081` (`DATA_MODEL` §4.27, `SECURITY` §4.28).

**El módulo.** `src/features/inventory/`: `rules.ts` (constantes, rangos, muestra y recuentos, el espejo de lo que hace
la base), `copy.ts` (todos los textos), `schemas.ts`, `queries.ts` (lecturas de servidor), `actions.ts` (las Server
Actions) y `components/`. Las listas, los lotes y el detalle del personal siguen en `features/tickets/`, ampliados con la
custodia: `admin-queries.ts`, `selection/` (dos acciones de lote más, `BulkAssignToSellerDialog` y
`BulkRecoverDialog`), `TicketFilters` (el filtro «Inventario») y `TicketActions`.

| Pieza | Qué hace |
|---|---|
| `TicketGenerator` + `use-generation-runner` | Calcula la muestra en el navegador, pide los recuentos a la base y crea **un bloque por petición**, desde el último avance confirmado; si algo falla, se detiene y ofrece continuar. La generación es una fila: recargar la pantalla no la pierde (`GenerationRunContinue`) |
| `CreationModeSwitch` | Los dos modos de «Crear en lote», como enlaces con `aria-current` |
| `RaffleInventorySection` + `HoldSettingsDialog` | En la ficha de la rifa: libres, apartadas y con vendedores sin vender, y la duración y el cupo; «Cambiar» solo si la base dice que quien mira puede (`can_manage`) |
| `SellerHoldsPanel` | «Tus apartados»: vender con el mismo `AssignTicketsForm` de siempre y un `holdId`, pedir los 30 minutos y devolver |
| `TakeHoldButton` | Apartar, con la confirmación que nombra los dos números. Su `requestId` solo se renueva cuando la base respondió |
| `InventorySearchForm` + `InventoryResults` | El buscador va por la URL (un formulario `GET`): atrás, adelante y un enlace guardado funcionan |
| `use-now` | Un solo temporizador de 15 s para todas las cuentas atrás, ajustado a la hora de la base con `server_now`. Solo informa. `useNowSyncedWith(serverNow)` (D-267) da 0 hasta ajustarse con ESA hora: para quien cambia algo visible con ella |

**El refresco.** La página del vendedor monta `CatalogRefreshOnFocus` (hoy `SyncScope`, D-280) —el del catálogo, ampliado con un intervalo y una
lista de horas—: se refresca al volver a la pestaña, cada 30 s y en el vencimiento de cada apartado. Eso es solo para
la vista: **la validación es de la base** en cada operación, y una pantalla vieja recibe su frase. Las pantallas del
personal no se refrescan solas, como antes de D-257: se actualizan al navegar.

**El menú.** «Inventario común» (`Boxes`) va en el menú del vendedor sin ser `primary`: la barra inferior sigue con
sus cuatro (D-106). En el teléfono se llega desde el menú de usuario y desde el aviso de «Mis boletas».

**Liberar lo vendido desde un apartado (D-258, `0082`).** El detalle de la boleta lee `sold_from_hold` y
`ReleaseTicketDialog` lo usa solo para el texto que se lee antes de confirmar. Lo que pasó lo dice la base:
`releaseTicket` vuelve a leer la boleta **después** de la RPC, con la misma sesión, y devuelve `toCommonInventory`
—`tickets_select` solo enseña las propias, así que si ya no aparece, volvió al inventario común—. Entonces el diálogo
sale a «Mis boletas» en vez de refrescar un detalle que ya no se podría abrir; si esa lectura falla (`null`), usa lo
que sabía al abrirse.

### 8.34 Los números de cada rifa: una ranura, un nombre y un mapa por página (D-261)

**La identidad es la ranura.** El primer número vive en `tickets.daily_number` y el segundo en `weekly_number`, las
mismas ranuras de `lottery_match_field`, del motor y de los premios. El nombre que el dueño eligió solo se pinta: nada
decide por él. Por eso no se renombró ninguna columna ni ninguna función.

| Pieza | Qué hace | Quién la usa |
|---|---|---|
| `src/lib/ticket-number-format.ts` | El tipo `RaffleNumberFormat`, `LEGACY_NUMBER_FORMAT` (Diario 4 + Semanal 4), `numberFormatFromRow` y las reglas puras con las MISMAS frases que la base: `numberGroupsProblem` y `ticketNumbersProblem`. Y cómo se nombra un número: `numberGroupTitle`, `numberGroupPhrase`, `numberGroupDescription`, `numberFormatLegend` | Formularios, acciones, listas, catálogo, premios, generador, importador. Puro: lo importa también el navegador |
| `src/features/raffles/number-formats.ts` (`server-only`) | `listRaffleNumberFormats`: el mapa rifa → formato de la organización, **una consulta por petición** (`cache` de React), y `withNumberFormat`, que lo adjunta a cada fila | Las páginas y consultas que listan boletas de varias rifas. Sin consultas por fila (§10) |
| `src/features/raffles/number-groups.ts` | El formulario de la rifa: valores por omisión, de formulario a fila y a formato, y todos sus textos | `RaffleForm` y `RaffleNumberGroupsField` |
| `ticketLabel(numbers, groupCount?)` (`lib/tickets.ts`) | Con un número, solo ese; con dos, «d / w». Sin `groupCount`, una boleta sin segundo número se nombra por el primero | Toda pantalla que nombra una boleta |
| `TicketNumberFields` (`features/tickets/components/`) | Un campo por número, con su título y su tope de cifras | Corregir números (los dos portales) |

**La base es la frontera.** El formato exacto lo valida `tickets_enforce_number_format` en la tabla, y las acciones lo
comprueban antes para dar la frase en el campo; la estructura de la rifa la protege `raffles_guard_number_groups`. La
pantalla de editar la rifa enseña los números en solo lectura y ni siquiera manda esos campos.

**Lo que no se adapta a propósito**: el comparador fijo de las rifas `legacy` y la transición de D-204, que solo existen
para rifas de dos números de cuatro cifras; y la plantilla del importador de la rifa de siempre, que conserva las
columnas de su Excel (`importColumns`, `UX_COPY_GUIDELINES` Anexo B).

### 8.35 Brand Theme Engine: cuatro identidades, un solo sistema (B04.1, D-294)

El detalle —registro, mapa, cómo activar y añadir una identidad, pendientes para B05 y contrato de B04.2— vive en
[`ux-evolution/B04.1_BRAND_THEME_ENGINE.md`](ux-evolution/B04.1_BRAND_THEME_ENGINE.md). Aquí, las reglas:

| Regla | Por qué |
|---|---|
| Los valores salen de `src/features/brand-theme/registry.json` (copia del JSON de B03-T) y `brand-themes.css` se **genera**; nadie escribe un color de identidad a mano | Una sola fuente; `tests/unit/brand-theme.test.ts` falla si el CSS no es el que da el registro |
| Un componente pide **roles** (`bg-action-primary`, `text-text-brand`), nunca una identidad. No hay `if (brand === …)` en el código | Las cuatro identidades comparten componentes; cambiar de identidad es cambiar valores |
| La identidad y la apariencia viven en `<html>` y las pinta el servidor (`resolveBrandRoot` en el layout raíz) | Sin parpadeo; diálogos, menús, popovers y tooltips heredan sin hacer nada |
| Todo selector del motor empieza por `:root[data-brand=…]`; con `RIFAS_BRAND_ENGINE` sin definir no aplica ninguno | Producción se ve como siempre mientras el dueño no lo encienda |
| Los estados (`status-*`) no cambian con la identidad | Un «Pagada» significa lo mismo en las cuatro |
| Un armazón nuevo declara su `data-context` (`catalog`, `buyer`, `operational`, `payment`); una parte de pago dentro de otro armazón usa `SurfaceContext` | El contexto limita los efectos de B04.2: 0 en pago y en lo portalizado |
| El layout raíz lee la cookie del laboratorio **solo** con `RIFAS_BRAND_ENGINE=lab` | Con `off` y `on` las rutas estáticas siguen estáticas |

### 8.36 Brand Effects Engine: luz, patrones y materia sin un color propio (B04.2, D-295)

El detalle —los cuatro recursos, los tokens, cómo usarlo en una pantalla nueva, el rendimiento y lo que queda para
B05— vive en [`ux-evolution/B04.2_BRAND_EFFECTS_ENGINE.md`](ux-evolution/B04.2_BRAND_EFFECTS_ENGINE.md). Aquí, las
reglas:

| Regla | Por qué |
|---|---|
| Los efectos viven en `src/features/brand-theme/effects/`: geometría sin color (`geometry.ts`), estilos sin un color propio (`effects.css`, solo `--ds-scene-*` y `--ds-palette-soft`) y piezas de marcado puro (`primitives.tsx`) | Las cuatro identidades comparten piezas y estilos; una prueba falla ante un color escrito a mano |
| La opacidad de toda capa **es** `--ds-effect-intensity`; lo que depende del registro (pago en 0, el motivo de cada identidad) se **genera** en `brand-themes.css` | El contexto decide cuánto se ve; en pago y en lo portalizado, nada |
| Un armazón usa `BrandScene` (`server-only`), que devuelve `null` con el motor apagado; un componente de cliente la recibe por prop (`BuyerHeader.decoration`) | Apagado, el DOM es el de antes y las rutas siguen estáticas |
| Las escenas de página (`data-fx-scope="page"`) desaparecen mientras haya un contexto de pago en pantalla | El carrito del catálogo y el pago del cliente se ven sin luz alrededor |
| Nunca detrás de un importe, un precio, un estado, un error, un aviso financiero ni un campo de pago. Un uso nuevo se añade a la lista de `tests/unit/brand-effects.test.tsx` | Los estados conservan su significado; la lista obliga a decidirlo |
| Estático: sin `@keyframes`; transiciones solo con `--ds-motion-duration-*`; capas fuera del flujo, con `pointer-events: none`, `contain: strict` y `aria-hidden` | Nada estorba, se mueve sin pedirlo ni hace saltar el diseño; con movimiento reducido, 0 ms |
| Sin efectos al imprimir, con colores forzados ni con contraste alto | Quien pide más contraste no recibe decoración encima |

### 8.37 Tokens de componente: los componentes compartidos y el registro de marca (B05.1, D-296; B05.2, D-297; B05.3, D-298; B05.4, D-299; B05.5, D-300; B05.6, D-301)

El detalle —inventario, tabla de tokens, estados que solo existen con el motor y lo que no cambia— vive en
[`ux-evolution/B05.1_GLOBAL_UI_FOUNDATION.md`](ux-evolution/B05.1_GLOBAL_UI_FOUNDATION.md); las extensiones del
contrato y el portal del vendedor, en [`ux-evolution/B05.2_SELLER_EXPERIENCE.md`](ux-evolution/B05.2_SELLER_EXPERIENCE.md);
el catálogo, su apariencia clara y su vidrio, en [`ux-evolution/B05.3_CATALOG_EXPERIENCE.md`](ux-evolution/B05.3_CATALOG_EXPERIENCE.md);
el portal del comprador, el foco de los controles propios y el velo de la portada, en
[`ux-evolution/B05.4_BUYER_EXPERIENCE.md`](ux-evolution/B05.4_BUYER_EXPERIENCE.md); el portal del dueño y del
administrador, en [`ux-evolution/B05.5_MANAGEMENT_EXPERIENCE.md`](ux-evolution/B05.5_MANAGEMENT_EXPERIENCE.md); la
conformidad entre portales y el foco con el teclado, en
[`ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`](ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md). Aquí,
las reglas:

| Regla | Por qué |
|---|---|
| Un componente de `src/components/ui/` pide su superficie, sombra, radio de capa y duración con un token `--ui-*` de `src/features/brand-theme/component-tokens.css` (`bg-(--ui-field-surface)`, `shadow-(--ui-shadow-card)`); no escribe un color, una sombra ni un `dark:` para corregir su superficie | Una identidad nueva se añade en el registro y los componentes la heredan sin tocarlos |
| Cada token tiene dos valores con el mismo nombre: sin motor, el exacto de la clase que sustituyó; con el motor (`:root[data-brand]`), **solo** `var(--ds-…)` —un adaptador, nunca un valor propio; la única excepción es el plano de los controles, `0 0 #0000`—. Los dos se declaran en la raíz, `.dark` y `.catalog-theme` | Apagado no cambia un píxel; una variable con `var()` se resuelve en el elemento que la declara; ni el registro, ni `--ds-*`, ni `--ui-*` repiten un valor |
| Los valores técnicos que el registro aprobado (`registry.json`, B03-T.1, intocable) no trae —elevaciones `raised`, `floating` y `bar` y el contorno de foco— viven, versionados, en `src/features/brand-theme/registry-extensions.json` (`extends` = la versión del registro). El generador los escribe como `--ds-elevation-*` y `--ds-focus-outline-*`; se regenera con `npm run design:brand-themes` | Una ampliación se ve y se revisa en un solo archivo, y puede llevarse a una versión nueva del registro sin buscarla en el código (D-297) |
| El foco (contorno de 3 px del color de foco, separado 3, desde `--ds-focus-outline-*`) y el pulsado son **reglas solo con el motor**, por `data-slot`. Un control nuevo añade el suyo a la regla; un campo dentro de `FormControl` lleva `form-control`, que pisa el del campo | Nadie puede quitar el foco desde fuera; sin `form-control`, ningún campo de formulario lo recibía |
| Foco con el motor, además (D-299): el `Button` dentro de un disparador o un cierre `asChild` (Radix le pisa el `data-slot`) entra por `[data-slot][data-variant][data-size]` —solo `Button` pone las dos—; un control propio que no es una pieza de `ui/` lleva la marca `.ui-focus`; uno pegado a un borde con desplazamiento (filas de un menú, la X de un diálogo) lleva `.ui-focus-inset`, el mismo contorno por dentro. Nunca un contorno a mano. Desde B05.5 (D-300), un enlace dentro de una celda de tabla (`[data-slot='table-cell'] a`) entra por la regla sin marca, y las piezas compartidas llevan la suya en el origen (`DataTable`: botón de orden fuera, fila seleccionable dentro; `NavLinks`, `BottomNav`, `TicketCardList`, `ReportNav`, dentro) | Las dos marcas no hacen nada sin motor; el contorno de fuera se corta dentro de un `overflow` |
| Lo que pasa quien llama (`className`) sigue ganando: `cn` reconoce `bg-(--ui-…)`, `shadow-(--ui-…)`, `rounded-(--ui-…)` y `duration-(--ui-…)` como su utilidad | Las pantallas conservan sus excepciones (los diálogos de pago y venta, `rounded-2xl`) |
| La variante `dark:` es la apariencia oscura del motor: `.dark` y, con el motor, la página del catálogo **salvo que la raíz traiga `data-appearance="light"`**. Sin motor no aplica en ningún sitio | Un solo significado de «oscuro» |
| Apariencia con el motor (D-298): (1) la de la cookie del laboratorio, solo con `lab`; (2) no hay otra fuente —ni variable, ni preferencia del usuario, ni `prefers-color-scheme`—; (3) por superficie: `.catalog-theme` (catálogo y portal del comprador) oscura, los portales internos claros. Un bloque oscuro nuevo del catálogo se escribe `.catalog-theme:where(:not([data-appearance='light'] *))` (misma especificidad que `.catalog-theme`), y un ámbito oscuro con motor excluye la raíz clara con `:not([data-appearance='light'])` **sobre `:root`**, nunca como ancestro suelto (`body` lo cumple siempre) | Lo decide el servidor en `<html>`: sin parpadeo ni cambios de hidratación, y sin un segundo mecanismo |
| El vidrio (translucidez sobre la escena) es un papel de las extensiones (`glass.surface`, `glass.field`, `glass.border-brand` → `--ds-glass-*`), con un valor por apariencia y otro opaco para «más contraste» o «menos transparencia»; nunca un `bg-white/…` o un `bg-primary/…` en la pantalla. Sin desenfoque donde hay números o dinero | Legible sin `backdrop-filter`; una identidad nueva lo hereda |
| Donde no hay escena detrás (el portal del comprador) y hay importes, formularios o textos legales, la superficie es la **tarjeta opaca** de la identidad (`--ui-buyer-*` → `--ds-surface-card`), no el vidrio. El velo de la portada del catálogo es un papel por apariencia de las extensiones (`foundations.heroVeil`), con su forma escrita una vez por el generador | D-299: legibilidad primero; la foto del premio no se toca |
| `theme-color` con el motor: `brandViewport(surface)` (`resolve.ts`) en el `generateViewport` del layout; da el lienzo de la identidad en la apariencia que se ve. Lo usan la raíz (`'app'`, B05.6), `(catalogo)` y `(comprador)`. El manifiesto, `brandManifestColor()`: el lienzo claro de la identidad **configurada**, nunca la cookie del laboratorio (se guarda en caché). Sin motor, el blanco de `pwa.ts` | La barra del navegador del teléfono continúa la pantalla (I-242, punto 3) |
| Foco, con el motor y sin él (D-301): una pieza que dibuja su foco con `outline-none` y `focus-visible:outline-*` añade `focus-visible:outline-solid` (en Tailwind 4, `outline-none` deja el estilo en `none`). Lo enfocado con el teclado dentro de algo que se desplaza lo trae entero `FocusReveal` (`components/layout/`, montado una vez en el layout raíz): una pieza no añade su `scrollIntoView`. Su reajuste al terminar la transición del contorno solo corre si nada se desplazó desde el primero: no devuelve lo que el usuario movió con la rueda o el dedo (D-301 punto 13). Solo un control pegado al borde de una fila **sin relleno** lleva su contorno por dentro | I-245 e I-246: el foco se ve y se ve entero |
| Un menú con filas que se activan (la campana) hace de cada fila una opción de Radix (`DropdownMenuPrimitive.Item asChild`, o `DropdownMenuItem` si su aspecto lo admite); la lista y lo que no se activa, `role="none"` | I-244: las flechas, `Inicio`, `Fin`, `Intro` y `Escape` funcionan; Radix bloquea `Tab` en un menú |
| Los estados de negocio y el color de error no dependen de la identidad; ningún componente compartido lleva efectos | B03-T §2.1 y §5 |
| Una pantalla de un portal tampoco escribe sombras (`shadow-lg`, `shadow-[…]`): pide la de su papel (`shadow-(--ui-shadow-panel)`, `--ui-shadow-bar`…). Una ruta donde se registra dinero declara el contexto de pago en su **layout** (`SurfaceContext context="payment"`). La cifra principal de una operación de dinero pide `text-(--ui-money-emphasis)`, nunca el color de la marca: con el motor es el texto de la superficie, y la jerarquía la dan el tamaño y el peso (D-301, decisión C del dueño); los colores de estado, solo para estados reales | El vendedor (B05.2), el catálogo con su carrito (B05.3), el comprador —pago, abono y checkout— (B05.4) y el dueño —la cuenta de un vendedor, y su selector de modo por token— (B05.5) ya lo cumplen |
| Tipografía con el motor (D-301 punto 15): una pieza pide su **rol de uso** con la clase `type-<uso>` (`task-title`, `dialog-title`, `section-title`, `ticket-number`, `ticket-price`, `ticket-caption`, `money-total`, `money-figure`, `money-secondary`, `label`, `body`) **delante** de sus clases de siempre. Los roles viven en `registry-extensions.json` (`foundations.type`, B05.6-X.4): cada uno toma un escalón de la escala de B03-T o una variante compacta medida, por ancho (base, ≥ 361 px, ≥ 48rem). El generador emite `--ds-type-<uso>-*` en rem y la clase solo bajo `:root[data-brand]`, fuera de las capas de Tailwind. **Un rol por elemento** (dos los decide el orden del CSS). Un uso nuevo se añade como rol, no como tamaño en la pantalla | Una sola escala para todos los portales; sin motor la clase no tiene regla y la tipografía legacy queda exacta. El resto de la aplicación sigue con los roles de Figma de la Wave 2 (`text-heading-h1`…) |
| Texto agrandado, con el motor y sin él (D-301 punto 16, I-247): una fila que junta un dato y su valor, sus estados o un botón es `flex flex-wrap` con el segundo elemento `ms-auto` y los hijos `max-w-full`; el contenedor hereda `wrap-break-word`; un botón de texto variable es `h-auto min-h-11 whitespace-normal` (y `min-w-fit` si es `flex-1`); una cifra no se trunca ni se achica. Una barra fija inferior que puede tapar el foco publica su alto (`--mobile-review-bar-height`) y la reserva con una regla CSS `:has()` (`TransactionSummary`), nunca con código al recibir el foco. Una tarjeta que recorta lo que sobresale usa `overflow-clip`, no `overflow-hidden` | Al 100 % no cambia nada (el salto solo ocurre si no cabe); al 200 % nada se sale de la pantalla. El navegador desplaza **antes** de `focusin`, y una caja `overflow-hidden` es desplazable: el foco la corre |

## 9. Configuración regional

- **Dinero:** entero de pesos. `formatCOP(100000) === "$100.000"` usando
  `Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })`
  con normalización del separador. Nunca se usa `toFixed` ni aritmética flotante.
- **Fechas de negocio** (`sale_date`, `payment_date`): tipo `date`, interpretadas en `America/Bogota`.
  El valor por defecto en el servidor se obtiene con la función SQL `today_bogota()`.
- **Marcas de tiempo técnicas** (`created_at`, `updated_at`, `voided_at`, …): `timestamptz` en UTC,
  presentadas en `America/Bogota`.
- El proceso de Node se ejecuta con `TZ=UTC`; la conversión a hora local es explícita en la capa de
  presentación (`lib/dates.ts`). Así el resultado no depende del reloj del servidor de Vercel.

---

## 10. Rendimiento

- Índices para todo filtro frecuente **y para todo orden por defecto** (ver `docs/DATA_MODEL.md` §5).
- Sin N+1: las vistas de listado consultan con `join`/vistas agregadas, no en bucle.
- `paid_amount` **materializado** en `tickets` y mantenido por trigger → los listados no agregan en
  tiempo real y los saldos son indexables.
- Paginación en servidor (`range`) para todas las tablas grandes.
- Creación masiva: virtualización de filas + envío en lotes de 100 con indicador de progreso.
- `revalidatePath` selectivo tras cada mutación; sin sobre-invalidar.

### 10.1 Reglas que salieron de medir con volumen real (D-102, D-103)

La auditoría del 2026-08-22 cargó una base local con 100.000 clientes, 300.000 boletas y 1.000.000
de abonos y midió cada pantalla. Cuatro reglas para no repetir lo que encontró:

0. **La métrica es lo que espera una persona, no lo que tarda el servidor.** Un TTFB de 150 ms
   convive perfectamente con tres segundos de espera. Se mide en un build de producción, desde el
   clic hasta que la pantalla se puede usar (D-104).
1. **Un `order by` sin índice es un barrido de la tabla, aunque haya `limit 25`.** Paginar en
   servidor no basta: PostgreSQL tiene que ordenar todo lo que cumple el filtro antes de recortar.
   Toda columna por la que un listado ordene **por defecto** necesita su índice.
2. **Los índices de orden no pueden empezar por `organization_id`.** La política compara esa columna
   contra un conjunto y eso rompe el orden del índice. Es la contrapartida de D-063.
3. **Agregar y luego recortar es al revés.** Una vista que agrupe la tabla entera para devolver 25
   filas se paga entera en cada carga. Con `left join lateral`, el agregado depende de la fila
   exterior y el planificador recorta primero (`v_client_balances`, D-102).
4. **Memoización por PETICIÓN, nunca entre peticiones.** `cache()` de React evita que una pantalla
   pida dos veces la misma lista dentro de la misma pasada y desaparece al terminar la respuesta.
   Cachear entre peticiones está prohibido para dinero, saldos y estados de boleta.
5. **Nada de `loading.tsx` en este proyecto** (D-104). Un fallback de Suspense obliga a React a
   mantenerlo unos 300 ms aunque los datos ya hayan llegado. El aviso de «se está abriendo» lo da
   `useLinkStatus` dentro de la entrada del menú, que no crea ningún fallback. Medido: 352 → 106 ms.
6. **Los enlaces de FILA no precargan** (`RowLink`). Veinticinco filas son veinticinco invocaciones
   del servidor que casi nadie va a usar, y en Vercel esa ráfaga reparte el trabajo entre instancias
   nuevas que luego atienden el clic siguiente en frío. El menú lateral sí precarga: son ocho
   destinos predecibles.

**Lo que sigue sin resolver, con el volumen al que empieza a doler:** I-062 (la búsqueda por texto no
puede usar su índice bajo RLS, ~1 s con 1.000.000 de clientes), I-063 (los agregados por rifa y
vendedor son lineales, ~500 ms con 1.000.000 de boletas), I-064 (conteo exacto del historial de
pagos) e I-065 (actualizaciones masivas sobre `tickets` y los índices GIN).

### 10.1.b Reglas del bundle del navegador (D-118, D-120)

Hasta el 2026-08-26 la §10 solo hablaba de consultas y de servidor. Estas tres son del otro lado:

7. **Una fuente declarada es una fuente descargada, la use alguien o no.** `Geist_Mono` se precargó
   en todas las páginas durante meses sin que ni una clase la usara, porque `--font-mono` nunca se
   declaró en `@theme inline`. Declarar una familia en `layout.tsx` **no** la conecta con Tailwind:
   hacen falta las dos mitades, y si falta la segunda solo queda el peso (I-072).
8. **Lo que solo se usa a veces no viaja con lo que se usa siempre.** Un diálogo que se abre después
   de dos decisiones, o un recorrido guiado que se ve una vez, van en `next/dynamic`. El criterio no
   es el tamaño del archivo sino **cuántas pantallas lo arrastran**: `TourOverlay` pesaba poco y
   estaba en las treinta y siete.
9. **Diferir algo obliga a decir cuándo se pide.** Al pulsar es tarde en una conexión lenta. Se pide
   en la **señal de intención** anterior —marcar la primera boleta, en el caso de los diálogos
   masivos—, que deja segundos de margen. Y si el componente tiene animación de salida, se **deja
   montado** tras cerrarlo o desaparecerá de golpe.

### 10.2 Cómo se mide

`docs/TEST_RESULTS.md` guarda las cifras y el procedimiento. En resumen: base **local** cargada con
volumen sintético, `explain (analyze, buffers)` con la sesión real de cada rol para el porqué, y
tiempo de respuesta del servidor por pantalla completa para el cuánto. Nunca contra el proyecto real.

---

## 11. Estrategia de datos de desarrollo (seed)

El seed vive en una sola pieza: **`scripts/seed.ts`** (D-042). Usa la clave de servicio únicamente
en servidor, crea usuarios de Auth y luego los datos de negocio requeridos por las pruebas. Contra
el remoto, la contraseña viene de `SEED_DEFAULT_PASSWORD`; contra local usa la constante pública de
desarrollo `LOCAL_SEED_PASSWORD`, válida solo para `127.0.0.1`.

Ejecución local: `npm run db:reset && npm run seed:local`. El primer comando aplica las 21
migraciones; el segundo siembra el estado conocido. `supabase/config.toml` todavía menciona un
`supabase/seed.sql` inexistente y por eso la CLI muestra una advertencia inocua (I-048). El seed real
es idempotente: si el dato existe, no lo duplica.

Detalle y datos exactos: `docs/IMPLEMENTATION_PLAN.md` Fase 2 y `docs/TESTING.md` §6.

---

## 12. Estrategia de despliegue

**Actualizado en la Fase 8 (D-066).** El diseño original de esta sección (Fase 0) separaba un
proyecto Supabase de "staging" para los Preview de Vercel de uno de producción. En la práctica, desde
la Fase 2 hasta la Fase 7 solo existió un proyecto Supabase remoto — "el proyecto real" — usado para
todas las verificaciones contra datos reales. La Fase 8 decidió, de forma explícita y consciente,
**no** aprovisionar un segundo proyecto: mantener uno solo y usarlo como producción.

| Entorno | Frontend | Base de datos | Propósito |
|---------|----------|---------------|-----------|
| Local | `next dev` (`npm run dev:local`) | Supabase local (Docker) | Desarrollo y pruebas de BD/RLS/E2E |
| Producción | Vercel Production (proyecto `gestion-rifas`) | El proyecto Supabase real | Operación real |

No hay un entorno de Preview con base de datos propia. Riesgo aceptado y documentado en
`docs/KNOWN_ISSUES.md` I-022: si alguna vez se activan las variables de Supabase en el scope
"Preview" de Vercel, un Pull Request escribiría sobre la misma base que usan las personas reales.
Mitigación actual: esas variables solo están puestas en el scope "Production" (`docs/DEPLOYMENT.md`
§3.1).

**Migraciones:** versionadas en `supabase/migrations`, inmutables una vez aplicadas a producción.
Cambios posteriores se hacen con una migración nueva. Promoción manual con el procedimiento de tres
pasos de `docs/DEPLOYMENT.md` §2.2 (`--dry-run`, `--yes`, `verify:remote`) — no hay CI que la aplique
sola todavía; el job `db` del pipeline (`.github/workflows/ci.yml`) valida que las migraciones se
aplican limpias desde cero, pero contra una instancia efímera, no contra el proyecto real.

**Variables de entorno:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (públicas,
D-028), `SUPABASE_SERVICE_ROLE_KEY` (solo servidor, marcada como sensible en Vercel) y
`NEXT_PUBLIC_SITE_URL`/`TZ`. `LOTTERY_SYNC_SECRET` (o `CRON_SECRET`) autoriza `/api/lottery/sync`;
no es obligatoria en el build. **`CRON_SECRET` la crea una persona**: Vercel la envía como
`Authorization: Bearer` en cada tick, pero **no la genera sola al declarar `crons`** (D-152
corrige lo que D-149 dio por hecho). Sin ninguno de los dos, el Route Handler falla cerrado —y el
programador recibe 401 en cada ejecución, que es exactamente lo que pasó del 2026-08-30 al
2026-09-01.
`scripts/check-env.ts` falla el build si falta alguna de las tres primeras. Detalle completo en
`docs/DEPLOYMENT.md` §3.1.

**Reversión:** cada migración incluye una nota de reversión documentada (manual, no ejecutable); los
despliegues de Vercel se revierten con "Instant Rollback" o un `git revert`.

**Backups:** el proyecto real está en el plan **Free** de Supabase — confirmado en el dashboard
(2026-08-04): sin scheduled backups, sin Point-in-Time Recovery, sin restore-to-new-project (D-070,
I-024). Mientras siga en ese plan, la recuperación ante desastres depende de un **respaldo lógico
manual** (`supabase db dump`, tres archivos: roles/schema/datos de `public`, guardados fuera del repo
y fuera de Supabase) que hay que generar a mano antes de cualquier migración o cambio riesgoso.
Procedimiento exacto, verificado, y sus dos advertencias reales (el aviso de `dotenv` que corrompe la
variable de conexión, y por qué el volcado de datos necesita `--schema public` mientras que el de
esquema no) en `docs/RUNBOOK.md` §5.

---

## 13. Riesgos arquitectónicos

Registro completo con probabilidad, impacto y mitigación en `docs/KNOWN_ISSUES.md` §2.
Los tres principales:

1. **Recursión de RLS** al consultar `memberships` dentro de políticas de `memberships`.
   Mitigación: funciones `SECURITY DEFINER` que omiten RLS, marcadas `STABLE`.
2. **Sobrepago bajo concurrencia** (dos abonos simultáneos sobre la misma boleta).
   Mitigación: `SELECT … FOR UPDATE` ordenado por `ticket_id` dentro de la RPC + `CHECK` sobre la
   columna materializada `paid_amount`.
3. **Congelamiento del navegador con 1.000 filas.**
   Mitigación: virtualización, validación diferida (debounce), envío por lotes y trabajo en el
   servidor para la detección de duplicados existentes.
