/**
 * Si el portal del comprador esta encendido en ESTE servidor (D-263).
 *
 * Hay dos interruptores y hacen falta los dos: este, en el entorno del servidor
 * (`RIFAS_BUYER_PORTAL=on`, que solo pone `npm run dev:local`), y la bandera
 * `buyer_portal` de la base, que nace apagada y enciende solo la siembra local.
 * Con este apagado no se pinta ninguna pantalla del comprador ni cambia el
 * catalogo publico; con la de la base apagada, ninguna funcion responde aunque
 * se la llame por la API. En produccion no esta encendido ninguno de los dos.
 */
export function buyerPortalEnabled(): boolean {
  return process.env.RIFAS_BUYER_PORTAL === 'on'
}
