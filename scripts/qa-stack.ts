/**
 * LA PILA LOCAL DE QA (D-271): una segunda instalación local de Supabase, con sus propios
 * contenedores y su propio volumen, exclusiva para pruebas automatizadas.
 *
 *   npm run qa:start     detiene la pila habitual SIN borrar su volumen y arranca la de QA
 *   npm run qa:reset     reinicia la base de QA con todas las migraciones y la siembra
 *   npm run qa:migrate   aplica en la de QA las migraciones nuevas, sin reiniciar
 *   npm run qa:status    dice qué pila está corriendo
 *   npm run qa:stop      detiene la de QA y vuelve a arrancar la habitual
 *   npm run db:reset     lo mismo que `qa:reset` sin sembrar; se niega contra la habitual
 *
 * Las dos pilas usan los mismos puertos —así ninguna prueba ni script cambia— y por eso no corren
 * a la vez. Lo que las separa es el `project_id`: contenedores y volúmenes distintos. Los datos de
 * revisión del dueño viven en el volumen de la habitual, que estas órdenes nunca tocan.
 *
 * La de QA se arranca desde `.qa/` (fuera de Git), una copia de `supabase/` con otro `project_id`;
 * la copia se rehace en cada orden, así que las migraciones son siempre las del árbol de trabajo.
 *
 * Solo local: nada de aquí acepta un destino remoto ni lee `.env.local`.
 */
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import {
  HABITUAL_PROJECT_ID,
  QA_PROJECT_ID,
  assertDisposableLocalStack,
  currentLocalStack,
} from './local-stack-guard'

/** La clave pública de TODA instalación local de Supabase: no es un secreto (`supabase-target.ts`). */
const LOCAL_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const ROOT = process.cwd()
const SOURCE = path.join(ROOT, 'supabase')
const WORKDIR = path.join(ROOT, '.qa')
const TARGET = path.join(WORKDIR, 'supabase')
/** Lo que la pila de QA necesita de `supabase/`. Nada más se copia. */
const COPIED = ['migrations', 'templates'] as const

function run(command: string, args: readonly string[], env?: NodeJS.ProcessEnv): number {
  const result = spawnSync(command, [...args], {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: env ?? process.env,
  })
  return result.status ?? 1
}

function supabase(args: readonly string[], qa: boolean): number {
  return run('npx', ['supabase', ...args, ...(qa ? ['--workdir', WORKDIR] : [])])
}

/** Rehace `.qa/supabase` a partir de `supabase/`, con el `project_id` de QA. */
function syncWorkdir(): void {
  const config = readFileSync(path.join(SOURCE, 'config.toml'), 'utf8')
  const pattern = new RegExp(`^project_id\\s*=\\s*"${HABITUAL_PROJECT_ID}"\\s*$`, 'm')
  if (!pattern.test(config)) {
    throw new Error(`supabase/config.toml no declara project_id = "${HABITUAL_PROJECT_ID}".`)
  }
  mkdirSync(TARGET, { recursive: true })
  writeFileSync(path.join(TARGET, 'config.toml'), config.replace(pattern, `project_id = "${QA_PROJECT_ID}"`))
  for (const name of COPIED) {
    const destination = path.join(TARGET, name)
    rmSync(destination, { recursive: true, force: true })
    if (existsSync(path.join(SOURCE, name))) cpSync(path.join(SOURCE, name), destination, { recursive: true })
  }
}

function requireQa(action: string): void {
  if (currentLocalStack() !== 'qa') {
    console.error(`No se ejecutó «${action}»: la pila de QA no está corriendo. Usa \`npm run qa:start\`.`)
    process.exit(1)
  }
}

function start(): number {
  const stack = currentLocalStack()
  if (stack === 'unknown') {
    console.error('No se pudo comprobar qué pila local está corriendo. ¿Docker está arriba?')
    return 1
  }
  if (stack === 'qa') {
    console.log('La pila de QA ya está corriendo.')
    return 0
  }
  if (stack === 'habitual') {
    console.log('Deteniendo la pila habitual (su volumen y sus datos se conservan)…')
    // Sin `--no-backup`: `supabase stop` conserva el volumen de la base.
    const stopped = supabase(['stop'], false)
    if (stopped !== 0) return stopped
  }
  syncWorkdir()
  console.log('Arrancando la pila de QA…')
  return supabase(['start'], true)
}

function stop(): number {
  const stack = currentLocalStack()
  if (stack === 'qa') {
    console.log('Deteniendo la pila de QA (su volumen se conserva)…')
    const stopped = supabase(['stop'], true)
    if (stopped !== 0) return stopped
  } else if (stack === 'habitual') {
    console.log('La pila habitual ya está corriendo.')
    return 0
  } else if (stack === 'unknown') {
    console.error('No se pudo comprobar qué pila local está corriendo. ¿Docker está arriba?')
    return 1
  }
  console.log('Arrancando la pila habitual…')
  return supabase(['start'], false)
}

/** `supabase db reset` contra la pila que corresponde: la de QA, o la habitual solo a propósito. */
function resetDb(): number {
  const stack = currentLocalStack()
  if (stack === 'qa') {
    syncWorkdir()
    return supabase(['db', 'reset'], true)
  }
  assertDisposableLocalStack('reiniciar la base local')
  return supabase(['db', 'reset'], false)
}

/**
 * Después de un reinicio, Kong puede responder 502 a Auth aunque Auth esté sano (visto desde
 * D-263): se reinicia y se espera a que Auth conteste antes de sembrar.
 */
async function waitForAuth(): Promise<boolean> {
  run('docker', ['restart', `supabase_kong_${QA_PROJECT_ID}`])
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch('http://127.0.0.1:54321/auth/v1/health', {
        headers: { apikey: LOCAL_ANON_KEY },
      })
      if (response.ok) return true
    } catch {
      // Kong todavía no escucha.
    }
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  return false
}

async function reset(): Promise<number> {
  requireQa('qa:reset')
  const done = resetDb()
  if (done !== 0) return done
  if (!(await waitForAuth())) {
    console.error('Auth no respondió después de reiniciar la base de QA. Vuelve a intentar `npm run qa:reset`.')
    return 1
  }
  return run('npm', ['run', 'seed:local'])
}

function migrate(): number {
  requireQa('qa:migrate')
  syncWorkdir()
  return supabase(['migration', 'up'], true)
}

function status(): number {
  const stack = currentLocalStack()
  const text = {
    qa: `Corre la pila de QA (${QA_PROJECT_ID}): desechable.`,
    habitual: `Corre la pila HABITUAL (${HABITUAL_PROJECT_ID}): datos de revisión. Las pruebas no se ejecutan aquí.`,
    none: 'No corre ninguna pila local de Supabase.',
    unknown: 'No se pudo comprobar (¿Docker está arriba?).',
  }[stack]
  console.log(text)
  return 0
}

const [order] = process.argv.slice(2)
const orders: Record<string, () => number | Promise<number>> = {
  start,
  stop,
  reset,
  migrate,
  status,
  'reset-db': resetDb,
}
const chosen = order ? orders[order] : undefined
if (!chosen) {
  console.error('Uso: qa-stack.ts <start|stop|reset|migrate|status|reset-db>')
  process.exit(1)
}
Promise.resolve(chosen()).then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  },
)
