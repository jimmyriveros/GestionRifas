/** Lo que comparten `qa:affected` y `verify:fast` para ejecutar y medir (D-291). */
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const ROOT = process.cwd()
export const BIN = {
  tsc: path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'),
  eslint: path.join(ROOT, 'node_modules', 'eslint', 'bin', 'eslint.js'),
  vitest: path.join(ROOT, 'node_modules', 'vitest', 'vitest.mjs'),
  tsx: path.join(ROOT, 'node_modules', 'tsx', 'dist', 'cli.mjs'),
}

export type Step = { name: string; ms: number; ok: boolean; note?: string }

export function formatMs(ms: number): string {
  const seconds = Math.round(ms / 1000)
  return seconds < 90 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`
}

/** Ejecuta con Node, a la vista, y mide. */
export function step(
  steps: Step[],
  name: string,
  script: string,
  args: readonly string[],
  note?: string,
): boolean {
  console.log(`\n▶ ${name}${note ? ` — ${note}` : ''}`)
  const started = Date.now()
  const result = spawnSync(process.execPath, [script, ...args], { cwd: ROOT, stdio: 'inherit' })
  const ok = result.status === 0
  steps.push({ name, ms: Date.now() - started, ok, note })
  console.log(`  ${ok ? '✅' : '❌'} ${name}: ${formatMs(Date.now() - started)}`)
  return ok
}

export function printSteps(title: string, steps: readonly Step[], totalMs: number): void {
  console.log(`\n──── ${title} ────`)
  for (const s of steps)
    console.log(`  ${s.ok ? '✅' : '❌'} ${s.name.padEnd(40)} ${formatMs(s.ms)}`)
  console.log(`  ${'Total'.padEnd(43)} ${formatMs(totalMs)}`)
}
