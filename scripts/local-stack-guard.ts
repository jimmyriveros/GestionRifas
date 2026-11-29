/**
 * ¿Contra qué pila local de Supabase se va a escribir? (D-271)
 *
 * En este computador conviven DOS pilas locales, que usan los mismos puertos y por eso nunca
 * corren a la vez:
 *
 *   - la HABITUAL (`project_id = "Rifas"`), con los datos que el dueño usa para revisar a mano;
 *   - la de QA (`project_id = "RifasQA"`, `npm run qa:start`), desechable: ahí se reinicia, se
 *     siembra y se ejecutan las pruebas.
 *
 * Todo lo que REINICIA, SIEMBRA o ejecuta pruebas contra la base local pasa por
 * `assertDisposableLocalStack`: se niega si la pila que escucha es la habitual, para que un
 * `db:reset` o una E2E no se lleven por delante los datos de revisión.
 *
 * La salida es explícita y dice cómo seguir. `RIFAS_ALLOW_HABITUAL_DB=1` lo permite a propósito
 * —por ejemplo, para sembrar la habitual por primera vez—, y `CI` también: en la integración
 * continua la única pila es la del propio trabajo, recién creada.
 */
import { spawnSync } from 'node:child_process'

export const HABITUAL_PROJECT_ID = 'Rifas'
export const QA_PROJECT_ID = 'RifasQA'
export const LOCAL_DB_PORT = 54322

export type LocalStack = 'qa' | 'habitual' | 'none' | 'unknown'

/** El nombre del contenedor de Postgres que publica el puerto de la base local, si hay alguno. */
export function runningDbContainer(): string | null | undefined {
  const result = spawnSync(
    'docker',
    ['ps', '--filter', `publish=${LOCAL_DB_PORT}`, '--format', '{{.Names}}'],
    { encoding: 'utf8' },
  )
  if (result.error || result.status !== 0) return undefined
  const names = result.stdout
    .split(/\r?\n/)
    .map((name) => name.trim())
    .filter((name) => name.startsWith('supabase_db_'))
  return names[0] ?? null
}

export function stackOfContainer(container: string | null | undefined): LocalStack {
  if (container === undefined) return 'unknown'
  if (container === null) return 'none'
  if (container === `supabase_db_${QA_PROJECT_ID}`) return 'qa'
  if (container === `supabase_db_${HABITUAL_PROJECT_ID}`) return 'habitual'
  return 'unknown'
}

export function currentLocalStack(): LocalStack {
  return stackOfContainer(runningDbContainer())
}

export type GuardVerdict = { allowed: true; stack: LocalStack; reason: string } | { allowed: false; stack: LocalStack; message: string }

/**
 * La decisión, separada de sus efectos para poder probarla: qué pila hay y qué dice el entorno.
 */
export function disposableStackVerdict(
  action: string,
  stack: LocalStack,
  env: Readonly<Record<string, string | undefined>>,
): GuardVerdict {
  if (stack === 'qa') return { allowed: true, stack, reason: 'pila de QA' }
  if (env.RIFAS_ALLOW_HABITUAL_DB === '1') {
    return { allowed: true, stack, reason: 'RIFAS_ALLOW_HABITUAL_DB=1' }
  }
  if (env.CI) return { allowed: true, stack, reason: 'integración continua' }

  const what =
    stack === 'habitual'
      ? 'La pila local que está corriendo es la HABITUAL, la de los datos de revisión.'
      : stack === 'none'
        ? 'No hay ninguna pila local de Supabase corriendo.'
        : 'No se pudo comprobar qué pila local de Supabase está corriendo (¿Docker está arriba?).'
  return {
    allowed: false,
    stack,
    message:
      `No se ejecutó «${action}». ${what}\n` +
      'Las pruebas, el reinicio y la siembra van contra la pila de QA:\n' +
      '  npm run qa:start    (detiene la habitual sin borrar nada y arranca la de QA)\n' +
      '  npm run qa:reset    (reinicia y siembra la de QA)\n' +
      '  npm run qa:stop     (detiene la de QA y vuelve a arrancar la habitual)\n' +
      'Para hacerlo a propósito contra la habitual: RIFAS_ALLOW_HABITUAL_DB=1.',
  }
}

/** Termina el proceso si la pila local que escucha no es desechable. */
export function assertDisposableLocalStack(action: string): void {
  const verdict = disposableStackVerdict(action, currentLocalStack(), process.env)
  if (verdict.allowed) return
  console.error(verdict.message)
  process.exit(1)
}
