/**
 * Las comprobaciones de `npm run qa:e2e` (D-291), separadas de sus efectos para poder probarlas.
 *
 * `qa:e2e` reinicia la base y arranca un servidor; antes de hacer NADA exige:
 *   - que la pila local que escucha sea la de QA —sin excepciones: aquí no vale
 *     `RIFAS_ALLOW_HABITUAL_DB`, que existe para sembrar la habitual a propósito—;
 *   - que el contenedor de la base habitual no esté corriendo;
 *   - que el puerto de la aplicación esté libre —no detiene un servidor ajeno—;
 *   - que no haya otro `qa:e2e` en marcha.
 * Y antes de servir la compilación, que apunte a la base local y a ninguna remota.
 */
import { HABITUAL_PROJECT_ID, QA_PROJECT_ID, type LocalStack } from '../local-stack-guard'

export type PreflightInput = {
  stack: LocalStack
  /** Nombres de los contenedores en marcha, o `null` si Docker no respondió. */
  containers: readonly string[] | null
  portBusy: boolean
  port: number
  /** El `qa:e2e` que tiene el candado, si hay uno vivo. */
  lockHolder: number | null
}

export function preflightProblem(input: PreflightInput): string | null {
  if (input.containers === null || input.stack === 'unknown') {
    return 'No se pudo comprobar qué pila local de Supabase está corriendo. ¿Docker está arriba?'
  }
  if (
    input.containers.includes(`supabase_db_${HABITUAL_PROJECT_ID}`) ||
    input.stack === 'habitual'
  ) {
    return (
      'La pila que corre es la HABITUAL, la de los datos de revisión: qa:e2e no reinicia ni prueba nada ahí.\n' +
      'Arranca la de QA con `npm run qa:start` (detiene la habitual sin borrar nada) y vuelve a intentarlo.'
    )
  }
  if (input.stack !== 'qa' || !input.containers.includes(`supabase_db_${QA_PROJECT_ID}`)) {
    return 'La pila de QA no está corriendo. Arráncala con `npm run qa:start`.'
  }
  if (input.lockHolder !== null) {
    return `Ya hay un qa:e2e en marcha (proceso ${input.lockHolder}). Espera a que termine: comparten la base.`
  }
  if (input.portBusy) {
    return (
      `Hay algo escuchando en el puerto ${input.port} (¿un \`npm run dev:local\`?). qa:e2e no detiene ` +
      'procesos que no arrancó él: ciérralo y vuelve a intentarlo.'
    )
  }
  return null
}

export type BundleScan = {
  /** ¿Algún fragmento del navegador lleva la dirección local de Supabase? */
  localFound: boolean
  /** Fragmentos que nombran un Supabase remoto. */
  remoteHits: readonly string[]
  scanned: number
}

export const LOCAL_SUPABASE_MARK = '127.0.0.1:54321'

/**
 * La dirección de CUALQUIER proyecto alojado de Supabase (su referencia tiene 20 caracteres). No se
 * busca `.supabase.co` a secas: la propia librería `supabase-js` lo lleva escrito (lo comprobó el
 * primer piloto, D-291).
 */
export const REMOTE_PROJECT_URL = /https?:\/\/[a-z0-9]{20}\.supabase\.(co|in)\b/

/** Las direcciones remotas concretas que una compilación local NUNCA puede llevar. */
export function remoteMarks(productionUrl: string | undefined): string[] {
  if (!productionUrl) return []
  try {
    const host = new URL(productionUrl).host
    return host && !/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host) ? [host] : []
  } catch {
    return [] // una dirección mal escrita no se puede buscar; queda REMOTE_PROJECT_URL
  }
}

/** ¿Este fragmento nombra un Supabase remoto? Devuelve qué encontró. */
export function remoteHit(text: string, marks: readonly string[]): string | null {
  const mark = marks.find((candidate) => text.includes(candidate))
  if (mark) return mark
  const match = REMOTE_PROJECT_URL.exec(text)
  return match ? match[0] : null
}

/**
 * El entorno sin nada que apunte fuera de este computador: ni la base remota, ni las cuentas de
 * las pruebas contra el proyecto real, ni ningún valor que nombre un Supabase remoto.
 */
export function withoutRemote(
  env: Readonly<Record<string, string | undefined>>,
): NodeJS.ProcessEnv {
  const clean: Record<string, string | undefined> = {}
  for (const [key, value] of Object.entries(env)) {
    if (/^(SUPABASE_DB_URL|E2E_)/.test(key)) continue
    if (typeof value === 'string' && /\.supabase\.(co|in)\b/.test(value)) continue
    clean[key] = value
  }
  return clean as NodeJS.ProcessEnv
}

export function bundleProblem(scan: BundleScan): string | null {
  if (scan.scanned === 0) return 'La compilación no tiene fragmentos que revisar: no se sirve.'
  if (scan.remoteHits.length > 0) {
    return (
      `La compilación nombra un Supabase remoto (${scan.remoteHits.slice(0, 3).join(', ')}): no se sirve. ` +
      'Se reconstruye con el entorno local la próxima vez.'
    )
  }
  if (!scan.localFound) {
    return `La compilación no lleva la dirección local (${LOCAL_SUPABASE_MARK}): no se sirve.`
  }
  return null
}
