/**
 * Antes de la primera prueba de navegador: que la pila local que escucha sea desechable (D-271).
 * Las E2E crean rifas, personas, boletas y pagos de verdad en la base local.
 */
import { assertDisposableLocalStack } from '../../scripts/local-stack-guard'

export default function globalSetup(): void {
  assertDisposableLocalStack('las pruebas de navegador')
}
