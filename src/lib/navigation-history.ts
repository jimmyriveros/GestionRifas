/**
 * Cuenta cuantas veces cambio la ruta DENTRO de esta instancia de documento,
 * sin contar la primera carga. Variable de modulo a proposito: una carga
 * dura (URL escrita a mano, marcador, refrescar) reinicia todo el contexto de
 * JavaScript y la deja en 0 sola; una navegacion propia de la aplicacion (un
 * enlace, una fila de tabla) no recarga el documento, asi que el valor
 * sobrevive (D-089).
 *
 * Por que NO `sessionStorage`: sobrevive a una carga dura, que es justo lo
 * contrario de lo que hace falta aqui. Con una marca en `sessionStorage`,
 * abrir una boleta por URL directa justo despues de iniciar sesion parecia
 * tener una pantalla anterior real -la habia, pero era el panel del login,
 * no nada relacionado con la boleta- y la flecha mandaba al usuario a un
 * sitio inesperado en vez de al listado. Sin persistencia, cada carga dura
 * empieza limpia y esa confusion no puede ocurrir.
 */
let routeChanges = 0

export function registerRouteChange() {
  routeChanges += 1
}

export function hasInternalHistory(): boolean {
  return routeChanges > 0
}

/**
 * La dirección completa —ruta y parámetros— de la entrada anterior del
 * historial, cuando se sabe con certeza (V2-P-16, D-278).
 *
 * La flecha CONTEXTUAL de una tarea conoce su destino —«Ventas pendientes», la
 * boleta de la que salió el abono— y solo vuelve atrás en el historial si la
 * pantalla anterior ES ese destino: así conserva sus filtros y su
 * desplazamiento. Si no lo es, o no se sabe, va al destino.
 *
 * Se apunta en cada cambio de dirección hecho por la aplicación, también de
 * solo parámetros (elegir un cliente en «Registrar abono» cambia `?clientId=`
 * y añade una entrada). Un movimiento con los botones del navegador deja la
 * anterior en «no se sabe»: el historial ya no es el que se fue apuntando.
 */
let currentUrl: string | null = null
let previousUrl: string | null = null
let traversed = false

export function registerUrl(url: string) {
  if (url === currentUrl) return
  previousUrl = traversed ? null : currentUrl
  traversed = false
  currentUrl = url
}

/** Atrás o adelante con el navegador: la entrada anterior deja de conocerse. */
export function registerHistoryTraversal() {
  traversed = true
}

export function previousInternalUrl(): string | null {
  return hasInternalHistory() ? previousUrl : null
}

/** La ruta de una dirección interna, sin parámetros ni fragmento. */
function pathOf(href: string): string {
  const end = href.search(/[?#]/)
  return end === -1 ? href : href.slice(0, end)
}

/**
 * ¿Volver atrás en el historial lleva justo a `href`? Compara rutas: la
 * pantalla anterior puede llevar sus filtros (`/seller/payments?status=…`) y
 * volver a ella con ellos es mejor que abrirla de cero.
 */
export function previousEntryIs(href: string): boolean {
  const previous = previousInternalUrl()
  return previous !== null && pathOf(previous) === pathOf(href)
}
