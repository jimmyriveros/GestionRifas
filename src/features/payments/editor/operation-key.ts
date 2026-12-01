/**
 * El identificador de operación de un abono (V2-P-17, D-286).
 *
 * Se genera UNA vez por abono —por sus datos— y se conserva entre reintentos,
 * también si la pantalla se cierra y se vuelve a abrir en este navegador: así un
 * reintento después de una respuesta perdida devuelve el abono original en vez
 * de registrarlo otra vez (`register_payment`, 0098).
 *
 * Lo que se guarda en el navegador es el identificador y una HUELLA de los datos,
 * nunca los datos: ni importes ni boletas quedan escritos en el almacenamiento.
 * Al guardar el abono, la clave se borra; un abono nuevo con los mismos datos
 * tendrá otro identificador y el servidor preguntará «¿Es un nuevo abono?».
 */

/** Los datos que hacen que un abono sea «el mismo». */
export type PaymentOperationData = {
  clientId: string
  totalAmount: number
  allocations: readonly { ticketId: string; amount: number }[]
  paymentDate: string
  paymentMethod: string
  notes: string
}

const PREFIX = 'rifas:abono-operacion:'
/** Cuánto se conserva un identificador sin usar. No es la vida del de la base, que no caduca. */
export const OPERATION_KEY_TTL_MS = 24 * 60 * 60 * 1000

/** FNV-1a de 32 bits, en hexadecimal: basta para distinguir borradores, no es seguridad. */
function hash(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

/** La huella de los datos: el mismo abono da la misma, en cualquier orden de boletas. */
export function paymentOperationFingerprint(data: PaymentOperationData): string {
  const allocations = [...data.allocations]
    .filter((allocation) => allocation.amount > 0)
    .map((allocation) => `${allocation.ticketId.toLowerCase()}:${allocation.amount}`)
    .sort()
    .join(',')
  return hash(
    [
      data.clientId.toLowerCase(),
      data.totalAmount,
      data.paymentDate,
      data.paymentMethod,
      data.notes.trim(),
      allocations,
    ].join('|'),
  )
}

type Stored = { fingerprint: string; id: string; at: number }

/** Lo mínimo de `Storage` que se usa: así se prueba sin navegador. */
export type KeyStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Si el navegador no deja guardar (modo privado estricto), el identificador vive en memoria. */
const memory = new Map<string, string>()
const memoryStorage: KeyStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => void memory.set(key, value),
  removeItem: (key) => void memory.delete(key),
}

function storageOrNull(): KeyStorage | null {
  try {
    if (typeof window === 'undefined') return null
    const storage = window.localStorage
    storage.getItem(PREFIX)
    return storage
  } catch {
    return memoryStorage
  }
}

function read(storage: KeyStorage, clientId: string): Stored | null {
  try {
    const raw = storage.getItem(PREFIX + clientId)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Stored>
    if (
      typeof parsed.fingerprint !== 'string' ||
      typeof parsed.id !== 'string' ||
      typeof parsed.at !== 'number'
    ) {
      return null
    }
    return parsed as Stored
  } catch {
    return null
  }
}

/**
 * El identificador para ESTOS datos: el guardado si es de la misma huella y no
 * venció; si no, uno nuevo, que queda guardado.
 */
export function operationIdFor(
  data: PaymentOperationData,
  options: { storage?: KeyStorage | null; now?: number; newId?: () => string } = {},
): string {
  const storage = options.storage === undefined ? storageOrNull() : options.storage
  const now = options.now ?? Date.now()
  const fingerprint = paymentOperationFingerprint(data)
  const stored = storage ? read(storage, data.clientId) : null
  if (stored && stored.fingerprint === fingerprint && now - stored.at < OPERATION_KEY_TTL_MS) {
    return stored.id
  }
  const id = (options.newId ?? (() => crypto.randomUUID()))()
  try {
    storage?.setItem(PREFIX + data.clientId, JSON.stringify({ fingerprint, id, at: now }))
  } catch {
    // Sin espacio o bloqueado: sigue funcionando, solo que sin sobrevivir a la recarga.
  }
  return id
}

/** El abono quedó guardado: su identificador ya no se reutiliza. */
export function forgetOperationId(clientId: string, storage: KeyStorage | null = storageOrNull()) {
  try {
    storage?.removeItem(PREFIX + clientId)
  } catch {
    // Nada que hacer: el siguiente abono con otros datos tendrá otra huella.
  }
}
