import type { AppRole } from '@/lib/constants'

/**
 * Capacidades de la aplicacion (D-200, BR-J10).
 *
 * EL CATALOGO Y LA POLITICA PREDETERMINADA, nada mas. Quien necesita saber si
 * una persona puede hacer algo NO lee esta tabla: pregunta al resolvedor central
 * (`hasCapability`, en `lib/auth/capability-resolver.ts`), que recibe la
 * membresia completa. Las Server Actions llegan a el por `authorizeCapability` y
 * las paginas lo llaman directamente. Asi, el dia que exista el modulo de
 * permisos por administrador se reemplaza el resolvedor y no hay que tocar
 * ninguna accion ni ninguna pantalla (D-202). Una prueba estructural impide que
 * alguien vuelva a leer esta tabla desde fuera de `lib/auth`.
 *
 * ESTE ARCHIVO ES EL ESPEJO DE LA BASE DE DATOS. En PostgreSQL viven
 * `app_capability_catalog()`, `app_role_default_capabilities(role)` y
 * `has_org_capability(org, capability)` (migracion `0058`), y las RPC se
 * autorizan alli: la comprobacion de la aplicacion es la primera linea, no la
 * unica (`docs/SECURITY.md` §1). Una prueba de base de datos compara las dos
 * tablas para que no puedan separarse.
 *
 * PURO Y SIN `server-only`: lo importan el resolvedor y esas pruebas.
 */

/**
 * Catalogo cerrado. Una capacidad que no este aqui es «no» para todo el mundo.
 *
 *   * `raffles.prizes.manage`   — configurar los premios de una rifa (D-200).
 *   * `sellers.earnings.manage` — la lista general de tramos y los acuerdos de
 *     ganancia de los vendedores (D-237). La ganancia de un integrante la sigue
 *     eligiendo su vendedor padre, que no necesita esta capacidad.
 *   * `settlements.manage`      — el cierre de cuentas con los vendedores
 *     directos: ver sus cuentas y confirmar el dinero que se recibe de ellos
 *     (D-241). La cuenta de un integrante la cierra su vendedor a cargo, que no
 *     necesita esta capacidad.
 *   * `raffles.holds.manage`    — la duracion y el cupo de los apartados de una
 *     rifa (D-257, BR-I27). SOLO el Dueño por defecto: el encargo pidio no
 *     ampliarla a otros roles por conveniencia.
 *   * `raffles.promo.manage`    — la boleta promocional de una rifa: crear,
 *     duplicar, editar y activar sus versiones (D-268, BR-Y33). SOLO el Dueño
 *     por defecto, como la anterior: el encargo la pide para el y delimita los
 *     permisos antes de abrirla a otros roles.
 *   * `members.suspend`         — la suspensión inmediata de una persona por
 *     seguridad (D-274, BR-Y61). SOLO el Dueño por defecto: el dueño la pidió
 *     para sí, respetando la jerarquía de permisos.
 *   * `sellers.handover`        — pasar los clientes y las boletas de un vendedor
 *     sin acceso a otro vendedor, y resolver antes sus compras protegidas a su
 *     nombre (V2-P-15, D-292, BR-TP01). SOLO el Dueño por defecto: delegarla
 *     después es asignarla, sin migración.
 */
export const APP_CAPABILITIES = [
  'raffles.prizes.manage',
  'sellers.earnings.manage',
  'settlements.manage',
  'raffles.holds.manage',
  'raffles.promo.manage',
  'members.suspend',
  'sellers.handover',
] as const

export type AppCapability = (typeof APP_CAPABILITIES)[number]

/**
 * La politica inicial:
 *
 *   * el Dueno tiene TODAS las capacidades del catalogo;
 *   * el Administrador recibe las tres primeras, mientras no exista el modulo
 *     de permisos: ya configuraba premios y ya daba de alta vendedores, y el
 *     dueño pidio que tambien reciba el dinero de los vendedores (D-241). Ni la
 *     de los apartados (D-257) ni la de la boleta promocional (D-268);
 *   * el Vendedor no tiene ninguna.
 */
export const ROLE_DEFAULT_CAPABILITIES: Record<AppRole, readonly AppCapability[]> = {
  owner: APP_CAPABILITIES,
  admin: ['raffles.prizes.manage', 'sellers.earnings.manage', 'settlements.manage'],
  seller: [],
}
