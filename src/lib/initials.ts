/**
 * Las iniciales de un nombre, como en un avatar: «Darío López» → «DL»,
 * «Camila» → «C». Las usan el cliente de una tarea del vendedor
 * (`CustomerContext`) y la cuenta del checkout del comprador (D-279).
 */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const letters = parts.length > 1 ? [parts[0]![0], parts[parts.length - 1]![0]] : [parts[0]?.[0]]
  return letters.filter(Boolean).join('').toLocaleUpperCase('es-CO')
}
