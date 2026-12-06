/**
 * `npm run qa:e2e` — las pruebas de navegador contra una COMPILACIÓN OPTIMIZADA LOCAL (D-291).
 *
 *   npm run qa:e2e                          la suite completa
 *   npm run qa:e2e -- --smoke               el conjunto esencial (= npm run test:e2e:smoke)
 *   npm run qa:e2e -- payments compra-v2    solo esos archivos (con o sin «.spec.ts»)
 *   npm run qa:e2e -- --no-reset …          sin reiniciar la base (solo para repetir una prueba)
 *   npm run qa:e2e -- --rebuild …           compila aunque la huella del código no haya cambiado
 *   npm run qa:e2e -- --timeout-min=40 …    tope total de la pasada de Playwright
 *   npm run qa:e2e -- payments -- --repeat-each=3 --project=movil   lo que va tras `--` es de Playwright
 *
 * «Compilación optimizada» quiere decir `next build` + `next start` EN ESTE COMPUTADOR, contra la
 * pila local de QA. No publica nada ni habla con ningún servicio remoto.
 *
 * En orden, y deteniéndose al primer problema:
 *   1. Identidad del entorno (`qa/e2e-guard.ts`): pila de QA en marcha, la habitual parada, el
 *      puerto 3000 libre y ningún otro qa:e2e. Sin excepciones ni variables que lo salten.
 *   2. Reinicio y siembra de la base de QA (`qa-stack.ts reset`, que vuelve a exigir la de QA).
 *   3. Foto del código (`qa/working-tree.ts`) y compilación con el entorno de `dev:local`; si la
 *      huella coincide con la última compilación local, se reutiliza.
 *   4. Revisión de la compilación: ningún fragmento nombra un Supabase remoto y alguno lleva el local.
 *   5. `next start` propio, con espera acotada, y comprobación de que sirve ESA compilación.
 *   6. Playwright sin servidor propio (`RIFAS_E2E_EXTERNAL_SERVER=1`), con tope total.
 *   7. Pase lo que pase, detiene SOLO el servidor que arrancó y suelta el candado.
 *
 * Deja en `build/qa-runs/<fecha>/` los registros, el informe de Playwright y `tiempos.json`.
 */
import { spawn, spawnSync, type ChildProcess } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import net from 'node:net'
import path from 'node:path'

import { parse as parseDotenv } from 'dotenv'

import { LOCAL_APP_PORT, localAppEnv } from './local-app-env'
import { currentLocalStack } from './local-stack-guard'
import { buildIdFor, siteServesBuild } from './maintenance-pause'
import {
  LOCAL_SUPABASE_MARK,
  bundleProblem,
  preflightProblem,
  remoteHit,
  remoteMarks,
  withoutRemote,
  type BundleScan,
} from './qa/e2e-guard'
import { SMOKE_SPECS } from './qa/test-map'
import { workingTreeCommit } from './qa/working-tree'

const ROOT = process.cwd()
const NEXT_BIN = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next')
const PLAYWRIGHT_CLI = path.join(ROOT, 'node_modules', '@playwright', 'test', 'cli.js')
const TSX_CLI = path.join(ROOT, 'node_modules', 'tsx', 'dist', 'cli.mjs')
const DIST = path.join(ROOT, '.next')
const STAMP = path.join(DIST, 'rifas-qa-build.json')
const RUNS = path.join(ROOT, 'build', 'qa-runs')
const LOCK = path.join(RUNS, 'qa-e2e.lock')
const SITE = `http://localhost:${LOCAL_APP_PORT}`
const MINUTE = 60_000

type Options = {
  specs: string[] | 'full'
  label: string
  reset: boolean
  rebuild: boolean
  timeoutMin: number
  passthrough: string[]
}

function parseArgs(argv: readonly string[]): Options {
  const split = argv.indexOf('--')
  const own = split === -1 ? [...argv] : argv.slice(0, split)
  const passthrough = split === -1 ? [] : argv.slice(split + 1)
  let smoke = false
  let reset = true
  let rebuild = false
  let timeoutMin: number | null = null
  const names: string[] = []
  for (const arg of own) {
    if (arg === '--smoke') smoke = true
    else if (arg === '--no-reset') reset = false
    else if (arg === '--rebuild') rebuild = true
    else if (arg.startsWith('--timeout-min='))
      timeoutMin = Number(arg.slice('--timeout-min='.length))
    else if (arg.startsWith('--files='))
      names.push(...arg.slice('--files='.length).split(',').filter(Boolean))
    else if (arg.startsWith('--'))
      fail(`Opción desconocida: ${arg}. Lo que es de Playwright va después de «--».`)
    else names.push(arg)
  }
  if (timeoutMin !== null && !(timeoutMin > 0))
    fail('--timeout-min necesita un número de minutos mayor que cero.')
  const chosen = smoke ? [...SMOKE_SPECS, ...names] : names
  const specs = chosen.length === 0 ? ('full' as const) : resolveSpecs(chosen)
  return {
    specs,
    label: smoke
      ? 'conjunto esencial'
      : specs === 'full'
        ? 'suite completa'
        : `${specs.length} archivos`,
    reset,
    rebuild,
    timeoutMin: timeoutMin ?? (specs === 'full' ? 150 : 45),
    passthrough,
  }
}

function resolveSpecs(names: readonly string[]): string[] {
  const dir = path.join(ROOT, 'tests', 'e2e')
  const out = new Set<string>()
  for (const raw of names) {
    let name = raw.replace(/\\/g, '/').split('/').pop()!
    if (!name.endsWith('.spec.ts')) name = `${name}.spec.ts`
    if (!existsSync(path.join(dir, name))) fail(`No existe tests/e2e/${name}.`)
    out.add(name)
  }
  return [...out]
}

/** Una negativa: se lanza para que la limpieza de `main` corra siempre (detener lo propio, soltar el candado). */
class Refusal extends Error {}

function fail(message: string): never {
  throw new Refusal(message)
}

// -----------------------------------------------------------------------------
// Medición
// -----------------------------------------------------------------------------

const timings: { phase: string; ms: number; note?: string }[] = []
async function timed<T>(phase: string, work: () => Promise<T> | T, note?: string): Promise<T> {
  const started = Date.now()
  console.log(`\n▶ ${phase}…`)
  try {
    return await work()
  } finally {
    const ms = Date.now() - started
    timings.push({ phase, ms, note })
    console.log(`  ${phase}: ${formatMs(ms)}`)
  }
}

function formatMs(ms: number): string {
  const seconds = Math.round(ms / 1000)
  return seconds < 90 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`
}

// -----------------------------------------------------------------------------
// Procesos: solo se detiene lo que se arrancó aquí
// -----------------------------------------------------------------------------

const owned: ChildProcess[] = []
let lockOwned = false

/** Detiene lo que arrancó esta pasada y suelta SU candado; nunca el de otra. */
function cleanup(): void {
  for (const child of owned) killTree(child)
  if (lockOwned) {
    rmSync(LOCK, { force: true })
    lockOwned = false
  }
}

function killTree(child: ChildProcess): void {
  if (child.pid === undefined || child.exitCode !== null || child.signalCode !== null) return
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
  } else {
    try {
      process.kill(-child.pid, 'SIGTERM')
    } catch {
      child.kill('SIGTERM')
    }
  }
}

function runLogged(
  command: string,
  args: readonly string[],
  env: NodeJS.ProcessEnv,
  logFile: string,
  timeoutMs: number,
  echo: boolean,
): Promise<number> {
  return new Promise((resolve) => {
    const log = createWriteStream(logFile, { flags: 'a' })
    const child = spawn(command, [...args], {
      cwd: ROOT,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: process.platform !== 'win32',
    })
    owned.push(child)
    const write = (chunk: Buffer) => {
      log.write(chunk)
      if (echo) process.stdout.write(chunk)
    }
    child.stdout?.on('data', write)
    child.stderr?.on('data', write)
    const timer = setTimeout(() => {
      log.write(`\n[qa:e2e] Superó ${formatMs(timeoutMs)}: se detiene.\n`)
      console.error(`\n⏱  Superó su tope de ${formatMs(timeoutMs)}: se detiene.`)
      killTree(child)
    }, timeoutMs)
    child.on('close', (code) => {
      clearTimeout(timer)
      log.end()
      resolve(code ?? 1)
    })
  })
}

function tail(file: string, count = 30): string {
  if (!existsSync(file)) return ''
  return readFileSync(file, 'utf8').split(/\r?\n/).slice(-count).join('\n')
}

// -----------------------------------------------------------------------------
// Comprobaciones del entorno
// -----------------------------------------------------------------------------

function runningContainers(): string[] | null {
  const result = spawnSync('docker', ['ps', '--format', '{{.Names}}'], { encoding: 'utf8' })
  if (result.error || result.status !== 0) return null
  return result.stdout
    .split(/\r?\n/)
    .map((name) => name.trim())
    .filter(Boolean)
}

function portBusy(port: number): Promise<boolean> {
  const probe = (host: string) =>
    new Promise<boolean>((resolve) => {
      const socket = net.connect({ host, port })
      const done = (busy: boolean) => {
        socket.destroy()
        resolve(busy)
      }
      socket.setTimeout(1000, () => done(false))
      socket.once('connect', () => done(true))
      socket.once('error', () => done(false))
    })
  return Promise.all([probe('127.0.0.1'), probe('::1')]).then((answers) => answers.some(Boolean))
}

function lockHolder(): number | null {
  if (!existsSync(LOCK)) return null
  const pid = Number(readFileSync(LOCK, 'utf8').trim())
  if (!Number.isInteger(pid) || pid <= 0) return null
  try {
    process.kill(pid, 0)
    return pid
  } catch {
    return null // el candado quedó de una pasada que ya no existe
  }
}

// -----------------------------------------------------------------------------
// Compilación
// -----------------------------------------------------------------------------

function* jsFiles(dir: string): Generator<string> {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* jsFiles(full)
    else if (entry.name.endsWith('.js')) yield full
  }
}

function scanBundle(marks: readonly string[]): BundleScan {
  const remoteHits: string[] = []
  let localFound = false
  let scanned = 0
  for (const dir of [path.join(DIST, 'static'), path.join(DIST, 'server')]) {
    for (const file of jsFiles(dir)) {
      if (statSync(file).size > 20 * 1024 * 1024) continue
      const text = readFileSync(file, 'utf8')
      scanned += 1
      if (dir.endsWith('static') && text.includes(LOCAL_SUPABASE_MARK)) localFound = true
      const hit = remoteHit(text, marks)
      if (hit) remoteHits.push(`${path.relative(ROOT, file)} (${hit})`)
    }
  }
  return { localFound, remoteHits, scanned }
}

function readStamp(): { fingerprint?: string } {
  try {
    return JSON.parse(readFileSync(STAMP, 'utf8')) as { fingerprint?: string }
  } catch {
    return {}
  }
}

// -----------------------------------------------------------------------------
// La pasada
// -----------------------------------------------------------------------------

type PlaywrightStats = {
  expected: number
  unexpected: number
  flaky: number
  skipped: number
  duration: number
}

async function main(): Promise<number> {
  const options = parseArgs(process.argv.slice(2))
  const startedAt = new Date()
  const runDir = path.join(RUNS, startedAt.toISOString().replace(/[:.]/g, '-'))
  console.log(`qa:e2e — ${options.label}.`)

  // 1. Identidad del entorno.
  const problem = await timed('Comprobar el entorno', async () =>
    preflightProblem({
      stack: currentLocalStack(),
      containers: runningContainers(),
      portBusy: await portBusy(LOCAL_APP_PORT),
      port: LOCAL_APP_PORT,
      lockHolder: lockHolder(),
    }),
  )
  if (problem) fail(problem)
  mkdirSync(runDir, { recursive: true })
  writeFileSync(LOCK, String(process.pid))
  lockOwned = true
  console.log(`  Registros en ${path.relative(ROOT, runDir)}`)

  // `supabase-target` carga `.env.local` (el proyecto real) en este proceso: a los hijos no les
  // llega nada que apunte fuera de este computador.
  const baseEnv = withoutRemote(process.env)
  const env = localAppEnv({ ...baseEnv, NEXT_TELEMETRY_DISABLED: '1' })
  let server: ChildProcess | null = null
  let exitCode = 1
  let stats: PlaywrightStats | null = null
  try {
    // 2. Base de QA recién sembrada.
    if (options.reset) {
      const code = await timed('Reiniciar y sembrar la base de QA', () =>
        runLogged(
          process.execPath,
          [TSX_CLI, 'scripts/qa-stack.ts', 'reset'],
          baseEnv,
          path.join(runDir, 'reset.log'),
          10 * MINUTE,
          false,
        ),
      )
      if (code !== 0) {
        console.error(tail(path.join(runDir, 'reset.log')))
        fail('El reinicio de la base de QA falló (arriba, el final de su registro).')
      }
    } else {
      console.log(
        '\n▶ Sin reiniciar la base (--no-reset): los resultados pueden depender de pasadas anteriores.',
      )
    }

    // 3. La foto del código y su compilación.
    const snapshot = await timed('Fotografiar el código', () => workingTreeCommit())
    const buildId = buildIdFor(snapshot.commit)
    const buildEnv: NodeJS.ProcessEnv = { ...env, APP_BUILD_ID: buildId, NODE_ENV: 'production' }
    const nextVersion = (
      JSON.parse(readFileSync(path.join(ROOT, 'node_modules', 'next', 'package.json'), 'utf8')) as {
        version: string
      }
    ).version
    const fingerprint = createHash('sha256')
      .update(
        JSON.stringify([
          snapshot.tree,
          buildId,
          env.NEXT_PUBLIC_SUPABASE_URL,
          env.NEXT_PUBLIC_SITE_URL,
          env.RIFAS_BUYER_PORTAL,
          // El motor de marca (D-294): `lab` vuelve dinámicas las pantallas estáticas, así que una
          // compilación hecha con otra configuración no se reutiliza.
          env.RIFAS_BRAND_ENGINE,
          env.RIFAS_BRAND_THEME,
          nextVersion,
          process.version,
        ]),
      )
      .digest('hex')
    const reusable =
      !options.rebuild &&
      readStamp().fingerprint === fingerprint &&
      existsSync(path.join(DIST, 'BUILD_ID'))
    if (reusable) {
      timings.push({
        phase: 'Compilar',
        ms: 0,
        note: 'reutilizada: la huella del código no cambió',
      })
      console.log('\n▶ Compilación reutilizada: el código no cambió desde la última.')
    } else {
      const code = await timed('Compilar (next build, entorno local)', () =>
        runLogged(
          process.execPath,
          [NEXT_BIN, 'build'],
          buildEnv,
          path.join(runDir, 'build.log'),
          25 * MINUTE,
          false,
        ),
      )
      if (code !== 0) {
        console.error(tail(path.join(runDir, 'build.log'), 40))
        fail('La compilación falló (arriba, el final de su registro).')
      }
    }

    // 4. La compilación apunta a la base local y a ninguna remota.
    const productionUrl = (() => {
      try {
        return parseDotenv(readFileSync(path.join(ROOT, '.env.local'))).NEXT_PUBLIC_SUPABASE_URL
      } catch {
        return undefined
      }
    })()
    const bundle = await timed('Revisar que la compilación sea local', () =>
      scanBundle(remoteMarks(productionUrl)),
    )
    const bundleIssue = bundleProblem(bundle)
    if (bundleIssue) {
      rmSync(STAMP, { force: true })
      fail(bundleIssue)
    }
    writeFileSync(
      STAMP,
      JSON.stringify(
        {
          fingerprint,
          commit: snapshot.commit,
          tree: snapshot.tree,
          buildId,
          at: new Date().toISOString(),
        },
        null,
        2,
      ),
    )

    // 5. El servidor propio.
    await timed('Arrancar el servidor (next start)', async () => {
      const log = createWriteStream(path.join(runDir, 'server.log'))
      server = spawn(
        process.execPath,
        [NEXT_BIN, 'start', '-p', String(LOCAL_APP_PORT), '-H', 'localhost'],
        {
          cwd: ROOT,
          env: buildEnv,
          stdio: ['ignore', 'pipe', 'pipe'],
          detached: process.platform !== 'win32',
        },
      )
      owned.push(server)
      server.stdout?.pipe(log)
      server.stderr?.pipe(log)
      const deadline = Date.now() + 3 * MINUTE
      for (;;) {
        if (server.exitCode !== null) {
          console.error(tail(path.join(runDir, 'server.log')))
          fail('El servidor se cerró al arrancar (arriba, el final de su registro).')
        }
        try {
          const response = await fetch(`${SITE}/login`, { cache: 'no-store' })
          if (response.status === 200) break
        } catch {
          // todavía no escucha
        }
        if (Date.now() > deadline) fail('El servidor no respondió en 3 min.')
        await new Promise((resolve) => setTimeout(resolve, 1000))
      }
      const served = await siteServesBuild(SITE, buildId)
      if (!served.found)
        fail(
          `El puerto ${LOCAL_APP_PORT} no sirve la compilación ${buildId}: no se prueba otra cosa.`,
        )
    })

    // 6. Playwright, sin servidor propio y con tope.
    const report = path.join(runDir, 'playwright.json')
    const filters =
      options.specs === 'full'
        ? []
        : options.specs.map((name) => `[\\\\/]${name.replace(/\./g, '\\.')}$`)
    exitCode = await timed(`Pruebas de navegador (${options.label})`, () =>
      runLogged(
        process.execPath,
        [
          PLAYWRIGHT_CLI,
          'test',
          ...filters,
          '--reporter=list,json',
          `--global-timeout=${options.timeoutMin * MINUTE}`,
          ...options.passthrough,
        ],
        {
          ...baseEnv,
          RIFAS_E2E_EXTERNAL_SERVER: '1',
          RIFAS_SERVED_COMMIT: snapshot.commit,
          PLAYWRIGHT_JSON_OUTPUT_NAME: report,
        },
        path.join(runDir, 'playwright.log'),
        (options.timeoutMin + 5) * MINUTE,
        true,
      ),
    )
    try {
      stats = (JSON.parse(readFileSync(report, 'utf8')) as { stats: PlaywrightStats }).stats
    } catch {
      stats = null
    }
  } finally {
    // 7. Solo lo propio.
    cleanup()
  }

  const total = Date.now() - startedAt.getTime()
  const summary = {
    run: options.label,
    startedAt: startedAt.toISOString(),
    totalMs: total,
    phases: timings,
    tests: stats,
    exitCode,
  }
  writeFileSync(path.join(runDir, 'tiempos.json'), JSON.stringify(summary, null, 2))
  console.log('\n──── qa:e2e ────')
  for (const phase of timings)
    console.log(
      `  ${phase.phase.padEnd(46)} ${formatMs(phase.ms)}${phase.note ? ` (${phase.note})` : ''}`,
    )
  console.log(`  ${'Total'.padEnd(46)} ${formatMs(total)}`)
  if (stats) {
    console.log(
      `  Resultado: ${stats.expected} ✅, ${stats.unexpected} ❌, ${stats.flaky} intermitentes, ${stats.skipped} omitidas, en ${formatMs(stats.duration)}`,
    )
  }
  return exitCode
}

process.on('exit', cleanup)
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    cleanup()
    process.exit(130)
  })
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    cleanup()
    if (error instanceof Refusal) console.error(`\n✋ qa:e2e se detuvo: ${error.message}\n`)
    else console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  },
)
