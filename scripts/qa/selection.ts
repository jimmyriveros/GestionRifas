/**
 * Qué pruebas pueden romperse con un cambio (D-291). Función pura sobre una vista del repositorio:
 * `qa:affected` y `verify:fast` la usan con el disco, y las pruebas unitarias, con un repositorio
 * inventado.
 *
 * La selección suma cinco fuentes y nunca resta:
 *   1. el grafo de importaciones (pruebas que importan, aunque sea de lejos, lo que cambió);
 *   2. las rutas de `src/app` alcanzadas → las pruebas de navegador que visitan esas direcciones;
 *   3. las funciones de la base (`.rpc('…')`) que cambió el código → las pruebas de base que las nombran;
 *   4. el mapa (`test-map.ts`) para lo que no pasa por un `import`;
 *   5. la ampliación: archivos compartidos, migraciones o código sin cobertura identificada.
 */
import {
  buildImportGraph,
  dependentClosure,
  isCodeFile,
  routePrefix,
  type RepoView,
} from './import-graph'
import { AREAS, BROAD_RULES, CRITICAL_RULES, INERT_PATTERNS, SMOKE_SPECS } from './test-map'

export type Level = 'AUDIT' | 'FAST' | 'STANDARD' | 'CRITICAL'

export type Selection = {
  changed: string[]
  inert: string[]
  level: Level
  levelReasons: string[]
  broadReasons: string[]
  /** Archivos que cambiaron y ninguna prueba identificada cubre. */
  unmapped: string[]
  routes: string[]
  unit: { all: boolean; files: string[] }
  db: { all: boolean; files: string[] }
  e2e: { mode: 'none' | 'selected' | 'full'; files: string[]; reasons: string[] }
}

const UNIT_TEST = /^tests\/unit\/.+\.test\.(ts|tsx)$/
const DB_TEST = /^tests\/db\/.+\.test\.ts$/
const E2E_SPEC = /^tests\/e2e\/.+\.spec\.ts$/
const SCANNER = /readFileSync|readdirSync|globSync/
const COPY_ONLY = /(^|\/|-)(copy|text|messages)\.ts$|\.css$|^public\/.+\.(png|svg|ico|webp|jpg)$/
/** Una ampliación por estas razones exige la E2E completa: tocan todas las pantallas. */
const FULL_E2E_REASONS = new Set([
  'dependencias',
  'configuración de la aplicación',
  'proxy de sesión',
  'autenticación y acceso a datos',
  'esqueleto de toda la aplicación',
  'service worker',
])
/** Con más de esta fracción de archivos E2E elegidos, sale más barato y más seguro correrla entera. */
const FULL_E2E_FRACTION = 0.5
/** …siempre que haya suficientes archivos para que la fracción diga algo. */
const MIN_SPECS_FOR_FRACTION = 20

const base = (file: string) => file.slice(file.lastIndexOf('/') + 1)

/**
 * `oldStrings`: los textos entre comillas que el cambio quitó o reescribió (`git diff`). Una prueba
 * que todavía los cita se rompe aunque no importe nada de lo cambiado: se elige también.
 */
export function selectTests(
  changedInput: readonly string[],
  repo: RepoView,
  oldStrings: readonly string[] = [],
): Selection {
  const changed = [...new Set(changedInput)].sort()
  const known = new Set(repo.files)
  const inert = changed.filter((file) => INERT_PATTERNS.some((pattern) => pattern.test(file)))
  const active = changed.filter((file) => !inert.includes(file))

  const unitTests = repo.files.filter((file) => UNIT_TEST.test(file))
  const dbTests = repo.files.filter((file) => DB_TEST.test(file))
  const specs = repo.files.filter((file) => E2E_SPEC.test(file))

  const empty: Selection = {
    changed,
    inert,
    level: 'AUDIT',
    levelReasons:
      active.length === 0 ? ['solo documentación o archivos sin efecto en la aplicación'] : [],
    broadReasons: [],
    unmapped: [],
    routes: [],
    unit: { all: false, files: [] },
    db: { all: false, files: [] },
    e2e: { mode: 'none', files: [], reasons: [] },
  }
  if (active.length === 0) return empty

  const levelReasons = new Set<string>()
  const broadReasons = new Set<string>()
  for (const file of active) {
    // Un archivo de textos no cambia el dinero ni los permisos aunque viva junto a ellos.
    if (!COPY_ONLY.test(file)) {
      for (const rule of CRITICAL_RULES)
        if (rule.pattern.test(file)) levelReasons.add(`${rule.reason}: ${file}`)
    }
    for (const rule of BROAD_RULES) if (rule.pattern.test(file)) broadReasons.add(rule.reason)
    if (isCodeFile(file) && !known.has(file) && /^(src|scripts)\//.test(file))
      broadReasons.add('archivo de código borrado')
  }

  const graph = buildImportGraph(repo)
  const closure = dependentClosure(
    graph,
    active.filter((file) => known.has(file)),
  )

  const unit = new Set<string>()
  const db = new Set<string>()
  const e2e = new Set<string>()
  const e2eReasons = new Set<string>()

  for (const file of closure) {
    if (UNIT_TEST.test(file)) unit.add(file)
    if (DB_TEST.test(file)) db.add(file)
    if (E2E_SPEC.test(file)) e2e.add(file)
  }

  // 2. Rutas alcanzadas → pruebas de navegador que visitan esas direcciones.
  const routes = new Set<string>()
  for (const file of closure) {
    const prefix = routePrefix(file)
    if (prefix !== null) routes.add(prefix)
  }
  const specText = new Map(specs.map((spec) => [spec, safeRead(repo, spec)]))
  for (const route of routes) {
    if (route === '/') {
      e2eReasons.add('cambia la página raíz')
      continue
    }
    const escaped = route.replace(/\//g, '\\/')
    for (const [spec, text] of specText) {
      if (text.includes(route) || text.includes(escaped)) e2e.add(spec)
    }
  }

  // 3. Funciones de la base que nombra el código cambiado.
  const rpcNames = new Set<string>()
  for (const file of active) {
    if (!/^src\//.test(file) || !known.has(file)) continue
    for (const match of safeRead(repo, file).matchAll(/\.rpc\(\s*['"`]([a-z0-9_]+)['"`]/g))
      rpcNames.add(match[1]!)
  }
  if (rpcNames.size > 0) {
    for (const test of dbTests) {
      const text = safeRead(repo, test)
      if ([...rpcNames].some((name) => new RegExp(`\\b${name}\\b`).test(text))) db.add(test)
    }
  }

  // 3.b Las pruebas que citan un texto que el cambio quitó.
  const quoted = [...new Set(oldStrings)].filter((text) => text.trim().length >= 8)
  if (quoted.length > 0) {
    const helpers: string[] = []
    for (const test of repo.files.filter(
      (file) => /^tests\/(unit|e2e)\//.test(file) && isCodeFile(file),
    )) {
      const text = safeRead(repo, test)
      if (!quoted.some((old) => text.includes(old))) continue
      if (UNIT_TEST.test(test)) unit.add(test)
      else if (E2E_SPEC.test(test)) e2e.add(test)
      else helpers.push(test)
    }
    // Un ayudante que cita el texto viejo arrastra a las pruebas que lo usan.
    for (const file of dependentClosure(graph, helpers)) {
      if (E2E_SPEC.test(file)) e2e.add(file)
      if (UNIT_TEST.test(file)) unit.add(file)
    }
  }

  // 4. El mapa.
  for (const area of AREAS) {
    if (!active.some((file) => area.paths.some((path) => file.startsWith(path)))) continue
    for (const name of area.unit ?? []) addByName(unit, unitTests, name)
    for (const name of area.db ?? []) addByName(db, dbTests, name)
    for (const name of area.e2e ?? []) addByName(e2e, specs, name)
  }

  // Las pruebas que leen el código del disco (listas de funciones, textos prohibidos, guardas).
  const touchesApp = active.some((file) => /^(src|supabase|public|scripts)\//.test(file))
  if (touchesApp)
    for (const test of unitTests) if (SCANNER.test(safeRead(repo, test))) unit.add(test)
  const migrations = active.some((file) => file.startsWith('supabase/migrations/'))
  if (migrations || rpcNames.size > 0)
    for (const test of dbTests) if (SCANNER.test(safeRead(repo, test))) db.add(test)

  // 5. Lo que no cubre nada identificado amplía el alcance.
  const unmapped: string[] = []
  for (const file of active) {
    if (UNIT_TEST.test(file) || DB_TEST.test(file) || E2E_SPEC.test(file)) continue
    if (
      BROAD_RULES.some((rule) => rule.pattern.test(file)) ||
      file.startsWith('supabase/migrations/')
    )
      continue
    if (AREAS.some((area) => area.paths.some((path) => file.startsWith(path)))) continue
    const reach = dependentClosure(graph, known.has(file) ? [file] : [])
    const covered = [...reach].some(
      (dependent) =>
        UNIT_TEST.test(dependent) ||
        DB_TEST.test(dependent) ||
        E2E_SPEC.test(dependent) ||
        routePrefix(dependent) !== null,
    )
    if (!covered) unmapped.push(file)
  }
  const unmappedApp = unmapped.filter(
    (file) => /^(src|public|supabase)\//.test(file) || !file.includes('/'),
  )
  if (unmappedApp.length > 0) broadReasons.add('código sin cobertura identificada')

  // Lo que se pide desde el mismo cambio: una prueba tocada corre siempre.
  for (const file of active) {
    if (UNIT_TEST.test(file) && known.has(file)) unit.add(file)
    if (DB_TEST.test(file) && known.has(file)) db.add(file)
    if (E2E_SPEC.test(file) && known.has(file)) e2e.add(file)
  }

  const broad = broadReasons.size > 0
  const unitAll = broad
  const dbAll = broad || migrations

  // Pareja escritorio / teléfono: una pantalla se prueba en los dos tamaños.
  for (const spec of [...e2e]) {
    const sibling = spec.endsWith('-movil.spec.ts')
      ? spec.replace(/-movil\.spec\.ts$/, '.spec.ts')
      : spec.replace(/\.spec\.ts$/, '-movil.spec.ts')
    if (known.has(sibling)) e2e.add(sibling)
  }

  let e2eMode: Selection['e2e']['mode'] = e2e.size > 0 ? 'selected' : 'none'
  if (broad || migrations || levelReasons.size > 0 || e2eReasons.has('cambia la página raíz')) {
    for (const name of SMOKE_SPECS) addByName(e2e, specs, name)
    e2eMode = 'selected'
    e2eReasons.add('se suma el conjunto esencial')
  }
  const fullBy = [...broadReasons].filter((reason) => FULL_E2E_REASONS.has(reason))
  if (fullBy.length > 0) {
    e2eMode = 'full'
    e2eReasons.add(`E2E completa por: ${fullBy.join(', ')}`)
  } else if (
    specs.length >= MIN_SPECS_FOR_FRACTION &&
    e2e.size / specs.length >= FULL_E2E_FRACTION
  ) {
    e2eMode = 'full'
    e2eReasons.add(`el cambio alcanza ${e2e.size} de ${specs.length} archivos E2E`)
  }

  let level: Level
  if (levelReasons.size > 0) level = 'CRITICAL'
  else if (broad) {
    level = 'STANDARD'
    levelReasons.add(`ampliación: ${[...broadReasons].join(', ')}`)
  } else if (active.every((file) => COPY_ONLY.test(file))) {
    level = 'FAST'
    levelReasons.add('solo textos, estilos o imágenes')
  } else {
    level = 'STANDARD'
    levelReasons.add('cambio funcional acotado')
  }

  return {
    changed,
    inert,
    level,
    levelReasons: [...levelReasons],
    broadReasons: [...broadReasons],
    unmapped,
    routes: [...routes].sort(),
    unit: { all: unitAll, files: unitAll ? [] : [...unit].sort() },
    db: { all: dbAll, files: dbAll ? [] : [...db].sort() },
    e2e: {
      mode: e2eMode,
      files: e2eMode === 'full' ? [] : [...e2e].sort(),
      reasons: [...e2eReasons],
    },
  }
}

function addByName(target: Set<string>, pool: readonly string[], name: string): void {
  for (const file of pool) if (base(file) === name) target.add(file)
}

function safeRead(repo: RepoView, file: string): string {
  try {
    return repo.read(file)
  } catch {
    return ''
  }
}
