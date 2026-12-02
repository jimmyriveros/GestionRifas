/**
 * El grafo de importaciones de Rifas (D-291): quién depende de quién, para elegir las pruebas que
 * un cambio puede romper.
 *
 * Es deliberadamente sencillo y conservador: lee `import … from`, `export … from`, `import('…')` y
 * `require('…')` con expresiones regulares, resuelve `@/` a `src/` y las rutas relativas, y descarta
 * solo `import type` (no existe en tiempo de ejecución). Lo que no sabe resolver lo ignora, y por eso
 * la selección NUNCA se apoya solo en él: suma las rutas visitadas, el mapa y la ampliación.
 */
export type RepoView = {
  /** Todas las rutas del repositorio que interesan, con `/`. */
  files: readonly string[]
  read: (file: string) => string
}

const CODE_FILE = /\.(ts|tsx|mts|cts|js|mjs|cjs)$/
const EXTENSIONS = [
  '.ts',
  '.tsx',
  '.mts',
  '.js',
  '.mjs',
  '.cjs',
  '/index.ts',
  '/index.tsx',
  '/index.js',
]

export function isCodeFile(file: string): boolean {
  return CODE_FILE.test(file) && !file.endsWith('.d.ts')
}

const IMPORT_PATTERNS = [
  /(?:^|[\s;])import\s+(?!type\s)(?:[^'"`;]*?\sfrom\s*)?['"]([^'"]+)['"]/g,
  /(?:^|[\s;])export\s+(?!type\s)[^'"`;]*?\sfrom\s*['"]([^'"]+)['"]/g,
  /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g,
  /\brequire\(\s*['"]([^'"]+)['"]\s*\)/g,
]

export function importSpecifiers(source: string): string[] {
  const found = new Set<string>()
  for (const pattern of IMPORT_PATTERNS) {
    for (const match of source.matchAll(pattern)) found.add(match[1]!)
  }
  return [...found]
}

function normalize(parts: string[]): string {
  const out: string[] = []
  for (const part of parts) {
    if (part === '' || part === '.') continue
    if (part === '..') out.pop()
    else out.push(part)
  }
  return out.join('/')
}

export function resolveSpecifier(
  from: string,
  specifier: string,
  known: ReadonlySet<string>,
): string | null {
  let base: string
  if (specifier.startsWith('@/')) base = `src/${specifier.slice(2)}`
  else if (specifier.startsWith('.'))
    base = normalize([...from.split('/').slice(0, -1), ...specifier.split('/')])
  else return null
  base = normalize(base.split('/'))
  if (known.has(base)) return base
  for (const extension of EXTENSIONS) {
    if (known.has(base + extension)) return base + extension
  }
  // `import x from './a.js'` que en realidad es `a.ts`.
  const withoutJs = base.replace(/\.js$/, '')
  if (withoutJs !== base) {
    for (const extension of EXTENSIONS)
      if (known.has(withoutJs + extension)) return withoutJs + extension
  }
  return null
}

export type ImportGraph = {
  /** archivo → archivos que lo importan */
  dependents: Map<string, Set<string>>
}

export function buildImportGraph(repo: RepoView): ImportGraph {
  const known = new Set(repo.files)
  const dependents = new Map<string, Set<string>>()
  for (const file of repo.files) {
    if (!isCodeFile(file)) continue
    let source: string
    try {
      source = repo.read(file)
    } catch {
      continue
    }
    for (const specifier of importSpecifiers(source)) {
      const target = resolveSpecifier(file, specifier, known)
      if (!target || target === file) continue
      let set = dependents.get(target)
      if (!set) dependents.set(target, (set = new Set()))
      set.add(file)
    }
  }
  return { dependents }
}

/** Todo lo que depende, directa o indirectamente, de alguno de `roots` (incluidos ellos). */
export function dependentClosure(graph: ImportGraph, roots: Iterable<string>): Set<string> {
  const seen = new Set<string>()
  const queue = [...roots]
  while (queue.length > 0) {
    const file = queue.pop()!
    if (seen.has(file)) continue
    seen.add(file)
    for (const dependent of graph.dependents.get(file) ?? [])
      if (!seen.has(dependent)) queue.push(dependent)
  }
  return seen
}

const ROUTE_FILE =
  /^src\/app\/(.*\/)?(page|layout|route|loading|error|not-found|template|default)\.(tsx|ts)$/

/**
 * La parte fija de la dirección que sirve un archivo de `src/app`, o `null` si no es una ruta.
 * Los grupos `(x)` no cuentan y la dirección se corta en el primer segmento dinámico `[x]`:
 * `src/app/(protected)/seller/tickets/[ticketId]/page.tsx` → `/seller/tickets`.
 */
export function routePrefix(file: string): string | null {
  const match = ROUTE_FILE.exec(file)
  if (!match) return null
  const segments: string[] = []
  for (const segment of (match[1] ?? '').split('/').filter(Boolean)) {
    if (/^\(.*\)$/.test(segment) || segment.startsWith('@')) continue
    if (segment.startsWith('[')) break
    segments.push(segment)
  }
  return `/${segments.join('/')}`
}
