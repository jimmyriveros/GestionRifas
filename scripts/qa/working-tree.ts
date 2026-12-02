/**
 * Lo que la selección de pruebas y `qa:e2e` necesitan saber de Git (D-291), SIN tocar nada:
 * ni el índice, ni las ramas, ni el árbol de trabajo.
 *
 *   changedFiles(base)  qué archivos difieren de `base`: lo confirmado desde ahí, lo preparado,
 *                       lo modificado y lo nuevo que Git no ignora.
 *   workingTreeCommit() un commit que fotografía el código del árbol de trabajo, para que la
 *                       prueba de la pausa compare la base con el código que de verdad se sirve
 *                       sin exigir un commit previo (D-291, antes el «segundo commit» de cada fase).
 *
 * El commit de `workingTreeCommit` es un objeto suelto: se escribe con un índice TEMPORAL
 * (`GIT_INDEX_FILE`) y `git commit-tree`, no lo apunta ninguna rama y Git lo recoge solo con el
 * tiempo. Si el árbol no difiere de `HEAD` en las rutas servidas, devuelve `HEAD` tal cual.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

/**
 * Las rutas que definen el código SERVIDO y las migraciones que espera. La foto del árbol solo toma
 * estas del árbol de trabajo (lo demás, de `HEAD`): así, cambiar una prueba o un script no cambia la
 * foto ni obliga a recompilar.
 */
export const SERVED_PATHSPECS = [
  'src',
  'public',
  'supabase',
  'package.json',
  'package-lock.json',
  'next.config.ts',
  'tsconfig.json',
  'postcss.config.mjs',
  'components.json',
  'vercel.json',
] as const

/** Las rutas que mira la selección de pruebas: el código servido, las pruebas y los scripts. */
export const CODE_PATHSPECS = [
  ...SERVED_PATHSPECS,
  'scripts',
  'tests',
  'eslint.config.mjs',
  'playwright.config.ts',
  'vitest.config.mts',
  'vitest.db.config.mts',
] as const

function git(args: readonly string[], env: NodeJS.ProcessEnv = process.env): string {
  return execFileSync('git', [...args], {
    encoding: 'utf8',
    env,
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()
}

function lines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export function headCommit(): string {
  return git(['rev-parse', 'HEAD'])
}

/**
 * Archivos que difieren de `base` (por defecto `HEAD`): con una rama base, lo confirmado desde que
 * se separó de ella; siempre, lo preparado, lo modificado y lo nuevo no ignorado. Con barras `/`.
 */
export function changedFiles(base = 'HEAD'): string[] {
  const files = new Set<string>()
  if (base !== 'HEAD') {
    const mergeBase = git(['merge-base', base, 'HEAD'])
    for (const file of lines(git(['diff', '--name-only', `${mergeBase}..HEAD`]))) files.add(file)
  }
  for (const file of lines(git(['diff', '--name-only', 'HEAD']))) files.add(file)
  for (const file of lines(git(['ls-files', '--others', '--exclude-standard']))) files.add(file)
  return [...files].map((file) => file.replace(/\\/g, '/')).sort()
}

/**
 * Los textos entre comillas que el cambio quitó o reescribió, frente a `base`: una prueba que
 * todavía los cita se rompe aunque no importe el archivo (D-291).
 */
export function removedStrings(base: string, files: readonly string[]): string[] {
  const code = files.filter((file) => /\.(ts|tsx|mts|js|mjs|sql)$/.test(file))
  if (code.length === 0) return []
  let diff: string
  try {
    const from = base === 'HEAD' ? 'HEAD' : git(['merge-base', base, 'HEAD'])
    diff = git(['diff', '--unified=0', from, '--', ...code])
  } catch {
    return []
  }
  const found = new Set<string>()
  for (const line of diff.split(/\r?\n/)) {
    if (!line.startsWith('-') || line.startsWith('---')) continue
    for (const match of line.matchAll(/'([^'\\\n]{8,})'|"([^"\\\n]{8,})"|`([^`$\\\n]{8,})`/g)) {
      found.add((match[1] ?? match[2] ?? match[3])!)
    }
  }
  return [...found]
}

export type WorkingTreeSnapshot = {
  /** El commit que representa el código servido: `HEAD` si no hay cambios de código. */
  commit: string
  /** El árbol de ese commit: su huella identifica el código, y con ella la compilación. */
  tree: string
  /** ¿El código del árbol de trabajo es exactamente el de `HEAD`? */
  clean: boolean
}

export function workingTreeCommit(): WorkingTreeSnapshot {
  const head = headCommit()
  const headTree = git(['rev-parse', 'HEAD^{tree}'])
  const dir = mkdtempSync(path.join(os.tmpdir(), 'rifas-arbol-'))
  const env: NodeJS.ProcessEnv = { ...process.env, GIT_INDEX_FILE: path.join(dir, 'index') }
  try {
    git(['read-tree', 'HEAD'], env)
    git(['add', '--all', '--', ...SERVED_PATHSPECS], env)
    const tree = git(['write-tree'], env)
    if (tree === headTree) return { commit: head, tree, clean: true }
    // Fecha e identidad fijas (las de `HEAD`): el mismo código da SIEMPRE el mismo commit, y con él la misma
    // huella de compilación. Sin esto, cada pasada recompilaba (lo vio el piloto de D-291).
    const headDate = git(['log', '-1', '--format=%cI', 'HEAD'])
    Object.assign(env, {
      GIT_AUTHOR_NAME: 'qa:e2e',
      GIT_AUTHOR_EMAIL: 'qa-e2e@rifas.local',
      GIT_AUTHOR_DATE: headDate,
      GIT_COMMITTER_NAME: 'qa:e2e',
      GIT_COMMITTER_EMAIL: 'qa-e2e@rifas.local',
      GIT_COMMITTER_DATE: headDate,
    })
    const commit = git(
      [
        'commit-tree',
        tree,
        '-p',
        head,
        '-m',
        'qa:e2e — foto del árbol de trabajo servido (objeto temporal, sin rama; D-291)',
      ],
      env,
    )
    return { commit, tree, clean: false }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
