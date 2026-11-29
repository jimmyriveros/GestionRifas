/**
 * Antes de la primera prueba de base: que la pila local que escucha sea desechable (D-271).
 * Estas pruebas escriben, y varias dejan datos de volumen; contra la pila habitual se llevarían
 * por delante los datos de revisión.
 */
import { assertDisposableLocalStack } from '../../scripts/local-stack-guard'

export default function setup(): void {
  assertDisposableLocalStack('las pruebas de base de datos')
}
