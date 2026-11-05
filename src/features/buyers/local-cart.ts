import type { LocalCartItem } from './schemas'

/**
 * Lo que un visitante elige SIN SESION, guardado en su navegador (D-263, BR-Y08).
 *
 * Una lista por catalogo, con los numeros de cada boleta —lo unico que el
 * catalogo publica (BR-K07)—. No reserva nada y no llega a ninguna parte hasta
 * que la persona ingresa o se registra: entonces la cuenta lo recoge y esto se
 * borra. Elegir en otro catalogo no toca esta lista.
 *
 * El almacenamiento del navegador puede no estar —ventana privada, datos
 * bloqueados—: cada lectura y escritura va en un `try` y, sin el, el carrito
 * vive solo mientras la pagina este abierta.
 */

const PREFIX = 'rifas:carrito:'
const RETURN_KEY = 'rifas:comprador:volver'
const CHANGE_EVENT = 'rifas:carrito'

type StoredItem = { daily: string; weekly: string | null }

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function key(slug: string): string {
  return `${PREFIX}${slug}`
}

function parse(raw: string | null): StoredItem[] {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    return value.filter(
      (item): item is StoredItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as StoredItem).daily === 'string' &&
        ((item as StoredItem).weekly === null || typeof (item as StoredItem).weekly === 'string'),
    )
  } catch {
    return []
  }
}

function itemKey(item: StoredItem): string {
  return item.weekly === null ? item.daily : `${item.daily}/${item.weekly}`
}

export function readLocalCart(slug: string): StoredItem[] {
  return parse(storage()?.getItem(key(slug)) ?? null)
}

function writeLocalCart(slug: string, items: StoredItem[]): void {
  const store = storage()
  try {
    if (items.length === 0) store?.removeItem(key(slug))
    else store?.setItem(key(slug), JSON.stringify(items))
  } catch {
    // Sin espacio o sin permiso: la seleccion sigue en la pantalla.
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Agrega o quita una boleta. Un numero no se repite dentro del mismo catalogo. */
export function toggleLocalCartItem(slug: string, item: StoredItem): boolean {
  const items = readLocalCart(slug)
  const target = itemKey(item)
  const exists = items.some((current) => itemKey(current) === target)
  writeLocalCart(
    slug,
    exists ? items.filter((current) => itemKey(current) !== target) : [...items, item],
  )
  return !exists
}

export function removeLocalCartItems(slug: string, keys: string[]): void {
  const remove = new Set(keys)
  writeLocalCart(
    slug,
    readLocalCart(slug).filter((item) => !remove.has(itemKey(item))),
  )
}

/**
 * Vuelve a poner una boleta que se quito, en el sitio que tenia (D-266, «Deshacer»).
 * Son los MISMOS numeros que habia: nunca otra boleta. Si ya estaba —se volvio a
 * agregar desde el catalogo en otra pestaña— no hace nada y devuelve `false`.
 */
export function insertLocalCartItem(slug: string, item: StoredItem, index: number): boolean {
  const items = readLocalCart(slug)
  const target = itemKey(item)
  if (items.some((current) => itemKey(current) === target)) return false
  const at = Math.min(Math.max(index, 0), items.length)
  writeLocalCart(slug, [
    ...items.slice(0, at),
    { daily: item.daily, weekly: item.weekly },
    ...items.slice(at),
  ])
  return true
}

/** Todo lo elegido sin sesion, de todos los catalogos, para pasarlo a la cuenta. */
export function allLocalCartItems(): LocalCartItem[] {
  const store = storage()
  if (!store) return []
  const result: LocalCartItem[] = []
  try {
    for (let index = 0; index < store.length; index += 1) {
      const name = store.key(index)
      if (!name?.startsWith(PREFIX)) continue
      const slug = name.slice(PREFIX.length)
      for (const item of parse(store.getItem(name))) result.push({ slug, ...item })
    }
  } catch {
    return []
  }
  return result
}

/** Borra de un tiron lo que ya se paso a la cuenta. */
export function clearAllLocalCarts(): void {
  const store = storage()
  if (!store) return
  try {
    const names: string[] = []
    for (let index = 0; index < store.length; index += 1) {
      const name = store.key(index)
      if (name?.startsWith(PREFIX)) names.push(name)
    }
    for (const name of names) store.removeItem(name)
  } catch {
    // Nada que hacer: la proxima vez se vuelve a intentar.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function localItemKey(item: StoredItem): string {
  return itemKey(item)
}

/** Escucha los cambios de la lista, tambien los de otra pestaña. */
export function subscribeLocalCart(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/**
 * A donde volver despues de ingresar, registrarse, confirmar el correo o elegir
 * una contraseña nueva. Solo se guarda una ruta de Rifas; quien la lee la vuelve
 * a comprobar con `safeNextPath`.
 */
export function rememberReturnPath(path: string): void {
  try {
    storage()?.setItem(RETURN_KEY, path)
  } catch {
    // Sin almacenamiento, se vuelve a «Carritos».
  }
}

export function takeReturnPath(): string | null {
  const store = storage()
  try {
    const value = store?.getItem(RETURN_KEY) ?? null
    store?.removeItem(RETURN_KEY)
    return value
  } catch {
    return null
  }
}
