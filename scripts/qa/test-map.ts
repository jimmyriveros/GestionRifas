/**
 * El mapa de pruebas de Rifas (D-291): lo que el grafo de importaciones NO puede ver solo.
 *
 * `qa:affected` y `verify:fast` deciden qué pruebas corren siguiendo las importaciones reales
 * (`import-graph.ts`) y las rutas que cada prueba de navegador visita. Este archivo añade las
 * reglas que ese recorrido no deduce:
 *
 *   - SMOKE_SPECS: el conjunto esencial del navegador (`npm run test:e2e:smoke`).
 *   - BROAD_RULES: archivos compartidos —autenticación, sesión, base, configuración— que, si
 *     cambian, AMPLÍAN el alcance: todas las unitarias, todas las de base y el conjunto esencial.
 *   - AREAS: dependencias que no pasan por un `import` (una plantilla de correo, una carpeta de
 *     SQL de mantenimiento, el service worker).
 *   - CRITICAL_RULES: qué rutas convierten una tarea en CRITICAL (CLAUDE.md §37).
 *
 * Mantenerlo es parte de crear una función nueva: si una prueba nueva depende de algo que no se
 * importa, se añade aquí. Lo que no aparece ni en el grafo ni en el mapa NO se da por cubierto:
 * `qa:affected` lo marca «sin mapa» y amplía el alcance.
 */

/** El conjunto esencial: ingreso y roles, aislamiento, dinero, compra y venta. ~10 min. */
export const SMOKE_SPECS = [
  'destino-tras-ingresar.spec.ts',
  'membresia-sin-comprobar.spec.ts',
  'security.spec.ts',
  'privacidad-admin.spec.ts',
  'owner-ciclo.spec.ts',
  'seller-ciclo-movil.spec.ts',
  'payments.spec.ts',
  'compra-v2.spec.ts',
  'ventas-pendientes.spec.ts',
  'cierre-cuentas.spec.ts',
  'navegacion-movil.spec.ts',
] as const

export type BroadRule = { pattern: RegExp; reason: string }

/** Cambiar uno de estos amplía el alcance: todas las unitarias, todas las de base y el esencial. */
export const BROAD_RULES: readonly BroadRule[] = [
  { pattern: /^package(-lock)?\.json$/, reason: 'dependencias' },
  {
    pattern: /^(next\.config\.ts|tsconfig\.json|postcss\.config\.mjs)$/,
    reason: 'configuración de la aplicación',
  },
  {
    pattern: /^(playwright\.config\.ts|vitest(\.db)?\.config\.mts|eslint\.config\.mjs)$/,
    reason: 'configuración de las pruebas',
  },
  { pattern: /^src\/proxy\.ts$/, reason: 'proxy de sesión' },
  { pattern: /^src\/instrumentation(-client)?\.ts$/, reason: 'instrumentación' },
  { pattern: /^src\/lib\/(auth|supabase)\//, reason: 'autenticación y acceso a datos' },
  {
    pattern: /^src\/lib\/(security-headers|site-url|errors|action-result)\.ts$/,
    reason: 'seguridad y errores compartidos',
  },
  {
    pattern: /^src\/app\/(layout|error|not-found)\.tsx$/,
    reason: 'esqueleto de toda la aplicación',
  },
  { pattern: /^src\/app\/\([a-z]+\)\/layout\.tsx$/, reason: 'esqueleto de un portal' },
  { pattern: /^src\/types\//, reason: 'tipos de la base' },
  { pattern: /^public\/sw\.js$/, reason: 'service worker' },
  { pattern: /^supabase\/(config\.toml|seed)/, reason: 'configuración o siembra de la base' },
  {
    pattern: /^scripts\/(seed|local-stack-guard|supabase-target|local-app-env|qa-stack)\.ts$/,
    reason: 'siembra o guardas de la pila local',
  },
  {
    pattern: /^tests\/(e2e\/(fixtures|db-setup|global-setup)|db\/(helpers|global-setup))\.ts$/,
    reason: 'utilidades comunes de las pruebas',
  },
] as const

export type Area = {
  name: string
  /** Prefijos de ruta (con `/`) que activan el área. */
  paths: readonly string[]
  unit?: readonly string[]
  db?: readonly string[]
  e2e?: readonly string[]
}

/** Dependencias que no pasan por un `import`. */
export const AREAS: readonly Area[] = [
  {
    name: 'pausa de publicación',
    paths: [
      'supabase/maintenance/',
      'scripts/maintenance-pause.ts',
      'src/lib/maintenance-pause.ts',
      'src/app/mantenimiento/',
    ],
    unit: ['maintenance-pause.test.ts'],
    db: ['maintenance-pause.test.ts'],
    e2e: ['pausa-publicacion.spec.ts'],
  },
  {
    name: 'respaldo y recuperación',
    paths: [
      'supabase/recovery/',
      'scripts/take-backup.ts',
      'scripts/restore-backup.ts',
      'scripts/backup-manifest.ts',
      'scripts/earning-recovery',
    ],
    unit: [
      'take-backup.test.ts',
      'restore-backup.test.ts',
      'earning-recovery.test.ts',
      'earning-recovery-check.test.ts',
    ],
    db: ['restore-backup.test.ts'],
  },
  {
    name: 'correos de acceso',
    paths: ['supabase/templates/'],
    unit: ['auth-confirm.test.ts'],
    e2e: ['invitaciones.spec.ts', 'portal-comprador-registro.spec.ts'],
  },
  {
    name: 'avisos en el teléfono',
    paths: ['public/sw.js', 'src/features/push/'],
    unit: ['service-worker-push.test.ts', 'push-subscription.test.ts', 'webpush-rfc.test.ts'],
    db: ['push-dispatch.test.ts', 'push-outbox.test.ts', 'push-subscriptions.test.ts'],
    e2e: ['push-dispatch.spec.ts'],
  },
  {
    name: 'compuerta de producción',
    paths: ['scripts/gate-'],
    unit: ['gate-tools.test.ts', 'gate-data-effects.test.ts', 'gate-number-groups.test.ts'],
    db: ['gate-provenance.test.ts'],
  },
  {
    name: 'loterías',
    paths: ['scripts/lottery-sync.ts', 'src/features/lottery/'],
    db: ['lottery-sync.test.ts', 'lottery-cron.test.ts', 'lottery-horizon.test.ts'],
    e2e: ['loterias-cron.spec.ts'],
  },
  {
    // B04.1 (D-294): el CSS generado entra por `globals.css`, no por un `import` de TypeScript.
    // B04.2 (D-295): los efectos (`effects/`) y su galería de laboratorio.
    // B05.1 (D-296): los tokens de componente y los componentes compartidos que los piden; su
    // E2E fija además lo que se ve con el motor apagado.
    name: 'motor de identidad de marca',
    paths: [
      'src/features/brand-theme/',
      'scripts/generate-brand-themes.ts',
      'src/app/laboratorio/',
      'src/components/ui/',
      'tests/e2e/brand-components.spec.ts-snapshots/',
    ],
    unit: [
      'brand-theme.test.ts',
      'brand-effects.test.tsx',
      'color-system-v2.test.ts',
      'brand-components.test.ts',
    ],
    e2e: ['brand-theme.spec.ts', 'brand-effects.spec.ts', 'brand-components.spec.ts'],
  },
  {
    // B05.6 (D-301): `FocusReveal` va en el layout raíz y no lo importa ninguna prueba; lo prueban
    // el teclado (I-246) y la alineación de formularios, donde un error devuelve el foco a un campo
    // dentro de un diálogo que se desplaza (cierre de B05.6).
    name: 'foco que se trae a la vista',
    paths: ['src/components/layout/FocusReveal.tsx', 'src/lib/focus-reveal.ts'],
    unit: ['focus-reveal.test.ts'],
    e2e: ['accesibilidad-teclado.spec.ts', 'formularios-alineacion.spec.ts'],
  },
  {
    name: 'herramientas de QA',
    paths: ['scripts/qa/', 'scripts/qa-e2e.ts', 'scripts/qa-affected.ts', 'scripts/verify-fast.ts'],
    unit: ['qa-selection.test.ts', 'qa-e2e-guard.test.ts'],
  },
] as const

/** Lo que convierte una tarea en CRITICAL (CLAUDE.md §37): dinero, permisos, seguridad, datos. */
export const CRITICAL_RULES: readonly BroadRule[] = [
  { pattern: /^supabase\/migrations\//, reason: 'migración' },
  { pattern: /^supabase\/(recovery|maintenance)\//, reason: 'recuperación o pausa de la base' },
  { pattern: /^src\/lib\/(auth|supabase)\//, reason: 'autenticación y acceso a datos' },
  { pattern: /^src\/proxy\.ts$/, reason: 'proxy de sesión' },
  { pattern: /^src\/lib\/(security-headers|money)\.ts$/, reason: 'seguridad o dinero' },
  {
    pattern:
      /^src\/features\/(payments|settlements|commissions|inventory|buyer-requests|team|users|sellers)\//,
    reason: 'dinero, ganancias, inventario o permisos',
  },
  {
    pattern:
      /^scripts\/(gate-|take-backup|restore-backup|earning-|maintenance-pause|local-stack-guard|qa-stack|qa-e2e)/,
    reason: 'protección de datos',
  },
] as const

/** Lo que no cambia el comportamiento de la aplicación ni de las pruebas. */
export const INERT_PATTERNS: readonly RegExp[] = [
  /\.md$/,
  /^docs\//,
  /^(design|designs|build)\//,
  /^\.claude\//,
  /^[^/]+\.(txt|csv|pdf|png|jpg)$/,
  /^\.env\.example$/,
  /^\.prettierignore$/,
] as const
