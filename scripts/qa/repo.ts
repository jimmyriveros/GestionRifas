/** La vista del repositorio en disco que usa la selección de pruebas (D-291). */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

import type { RepoView } from './import-graph'
import { CODE_PATHSPECS } from './working-tree'

export function diskRepo(root = process.cwd()): RepoView {
  const listing = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', '--', ...CODE_PATHSPECS],
    { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  )
  const files = [
    ...new Set(
      listing
        .split(/\r?\n/)
        .map((line) => line.trim().replace(/\\/g, '/'))
        .filter(Boolean),
    ),
  ].filter((file) => existsSync(path.join(root, file))) // un archivo borrado sin preparar sigue en el índice
  const cache = new Map<string, string>()
  return {
    files,
    read(file) {
      let text = cache.get(file)
      if (text === undefined) {
        text = readFileSync(path.join(root, file), 'utf8')
        cache.set(file, text)
      }
      return text
    },
  }
}
