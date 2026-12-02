/**
 * `npm run qa:affected` — las pruebas que un cambio puede romper, y nada más (D-291).
 *
 *   npm run qa:affected                       el plan para lo que no está confirmado (frente a HEAD)
 *   npm run qa:affected -- --base main        frente a una rama: todo lo de la rama más lo pendiente
 *   npm run qa:affected -- --files a.ts,b.ts  el plan para esos archivos (para simular)
 *   npm run qa:affected -- --run              además, lo ejecuta: unitarias, base y navegador
 *   npm run qa:affected -- --json             el plan en JSON
 *
 * Al ejecutar: unitarias → `qa:reset` + pruebas de base → `qa:e2e` (que vuelve a reiniciar, porque
 * las pruebas de base dejan datos que confunden a las de navegador). Las de base y las de navegador
 * exigen la pila de QA; contra la habitual se niegan (D-271).
 *
 * El alcance se AMPLÍA solo (`qa/selection.ts`): archivos compartidos, autenticación, migraciones y
 * código sin cobertura identificada suman el conjunto esencial, todas las de base o la E2E completa.
 */
import { diskRepo } from './qa/repo'
import { BIN, printSteps, step, type Step } from './qa/run'
import { selectTests, type Selection } from './qa/selection'
import { changedFiles, removedStrings } from './qa/working-tree'

function option(name: string): string | undefined {
  const args = process.argv.slice(2)
  const index = args.indexOf(name)
  if (index !== -1) return args[index + 1]
  const inline = args.find((arg) => arg.startsWith(`${name}=`))
  return inline?.slice(name.length + 1)
}
const flag = (name: string) => process.argv.slice(2).includes(name)

const base = option('--base') ?? 'HEAD'
const files = option('--files')
const changed = files
  ? files
      .split(',')
      .map((file) => file.trim().replace(/\\/g, '/'))
      .filter(Boolean)
  : changedFiles(base)
const selection = selectTests(changed, diskRepo(), removedStrings(base, changed))

if (flag('--json')) {
  console.log(JSON.stringify(selection, null, 2))
  process.exit(0)
}

printPlan(selection, files ? 'archivos indicados' : `frente a ${base}`)
if (!flag('--run')) process.exit(0)

const started = Date.now()
const steps: Step[] = []
let ok = true
if (selection.unit.all) ok = step(steps, 'Unitarias (todas)', BIN.vitest, ['run']) && ok
else if (selection.unit.files.length > 0)
  ok = step(steps, 'Unitarias', BIN.vitest, ['run', ...selection.unit.files]) && ok

if (selection.db.all || selection.db.files.length > 0) {
  if (step(steps, 'Reiniciar la base de QA', BIN.tsx, ['scripts/qa-stack.ts', 'reset'])) {
    const dbArgs = [
      'run',
      '--config',
      'vitest.db.config.mts',
      ...(selection.db.all ? [] : selection.db.files),
    ]
    ok =
      step(
        steps,
        selection.db.all ? 'Base de datos (todas)' : 'Base de datos',
        BIN.vitest,
        dbArgs,
      ) && ok
  } else ok = false
}

if (selection.e2e.mode !== 'none') {
  const e2eArgs =
    selection.e2e.mode === 'full'
      ? []
      : selection.e2e.files.map((file) => file.slice(file.lastIndexOf('/') + 1))
  ok =
    step(steps, selection.e2e.mode === 'full' ? 'Navegador (completa)' : 'Navegador', BIN.tsx, [
      'scripts/qa-e2e.ts',
      ...e2eArgs,
    ]) && ok
}

printSteps('qa:affected', steps, Date.now() - started)
process.exit(ok ? 0 : 1)

function printPlan(plan: Selection, against: string): void {
  console.log(`qa:affected — ${plan.changed.length} archivos cambiados (${against})`)
  if (plan.inert.length > 0)
    console.log(
      `  Sin efecto en la aplicación: ${plan.inert.length} (documentación, notas, diseños)`,
    )
  console.log(`\nNivel sugerido: ${plan.level}`)
  for (const reason of plan.levelReasons) console.log(`  · ${reason}`)
  if (plan.broadReasons.length > 0)
    console.log(`\nAlcance AMPLIADO por: ${plan.broadReasons.join(', ')}`)
  if (plan.unmapped.length > 0)
    console.log(
      `\n⚠️  Sin prueba identificada (amplía el alcance si es código de la aplicación):\n  ${plan.unmapped.join('\n  ')}`,
    )
  if (plan.routes.length > 0) console.log(`\nPantallas alcanzadas: ${plan.routes.join(', ')}`)
  const list = (items: readonly string[]) =>
    items.length === 0 ? '  (ninguna)' : items.map((item) => `  ${item}`).join('\n')
  console.log(`\nUnitarias: ${plan.unit.all ? 'TODAS' : plan.unit.files.length}`)
  if (!plan.unit.all) console.log(list(plan.unit.files))
  console.log(`\nBase de datos: ${plan.db.all ? 'TODAS' : plan.db.files.length}`)
  if (!plan.db.all) console.log(list(plan.db.files))
  console.log(`\nNavegador: ${plan.e2e.mode === 'full' ? 'SUITE COMPLETA' : plan.e2e.files.length}`)
  for (const reason of plan.e2e.reasons) console.log(`  · ${reason}`)
  if (plan.e2e.mode === 'selected') console.log(list(plan.e2e.files))
  console.log('\nPara ejecutarlo: npm run qa:affected -- --run')
}
