/**
 * `npm run verify:fast` — la comprobación rápida mientras se trabaja (D-291, CLAUDE.md §37).
 *
 *   tipos      `tsc --noEmit` del proyecto entero (incremental: los tipos cruzan archivos)
 *   lint       ESLint solo de los archivos cambiados
 *   unitarias  las que el cambio puede romper (`qa/selection.ts`); todas si cambió algo compartido
 *
 * NO compila la aplicación ni toca la base: eso es `npm run verify` y `npm run qa:affected`.
 * `--base <rama>` compara contra una rama en vez de contra `HEAD`.
 */
import { existsSync } from 'node:fs'

import { changedFiles, removedStrings } from './qa/working-tree'
import { diskRepo } from './qa/repo'
import { selectTests } from './qa/selection'
import { BIN, printSteps, step, type Step } from './qa/run'

const args = process.argv.slice(2)
const baseIndex = args.indexOf('--base')
const base = baseIndex === -1 ? 'HEAD' : args[baseIndex + 1]
if (!base) {
  console.error('--base necesita una rama o un commit.')
  process.exit(1)
}

const started = Date.now()
const changed = changedFiles(base)
const selection = selectTests(changed, diskRepo(), removedStrings(base, changed))
console.log(
  `verify:fast — ${changed.length} archivos cambiados frente a ${base}; nivel sugerido: ${selection.level}`,
)

const steps: Step[] = []
let ok = step(steps, 'Tipos', BIN.tsc, ['--noEmit'])

const lintable = changed.filter(
  (file) => /\.(ts|tsx|mts|js|mjs|cjs)$/.test(file) && !file.endsWith('.d.ts'),
)
const present = lintable.filter((file) => existsSync(file))
if (selection.broadReasons.some((reason) => reason.startsWith('configuración'))) {
  ok = step(steps, 'Lint', BIN.eslint, ['.'], 'todo: cambió la configuración') && ok
} else if (present.length > 0) {
  ok =
    step(
      steps,
      'Lint',
      BIN.eslint,
      ['--no-warn-ignored', ...present],
      `${present.length} archivos`,
    ) && ok
} else {
  console.log('\n▶ Lint: ningún archivo de código cambiado.')
}

if (selection.unit.all) {
  ok =
    step(steps, 'Unitarias', BIN.vitest, ['run'], `todas: ${selection.broadReasons.join(', ')}`) &&
    ok
} else if (selection.unit.files.length > 0) {
  ok =
    step(
      steps,
      'Unitarias',
      BIN.vitest,
      ['run', ...selection.unit.files],
      `${selection.unit.files.length} archivos relacionados`,
    ) && ok
} else {
  console.log('\n▶ Unitarias: ninguna relacionada con el cambio.')
}

printSteps('verify:fast', steps, Date.now() - started)
if (selection.unmapped.length > 0) {
  console.log(
    `\n⚠️  Sin prueba identificada: ${selection.unmapped.join(', ')}. Corre \`npm run qa:affected\` para ver el alcance ampliado.`,
  )
}
process.exit(ok ? 0 : 1)
