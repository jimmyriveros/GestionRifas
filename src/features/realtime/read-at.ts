import 'server-only'

/**
 * La hora —del servidor, en milisegundos— en que se lee una pantalla que lleva
 * Realtime Sync (revisión de P03, D-283).
 *
 * Quien monta un `RealtimeSyncProvider` la pasa en `readAt`: al unirse al canal,
 * el navegador pide las señales publicadas desde entonces (Broadcast replay), y
 * así lo confirmado entre esta lectura y la unión también llega. Es la hora del
 * servidor y no la del teléfono: la de la base, que pone la hora a cada señal,
 * corre en la misma infraestructura.
 *
 * Se llama al renderizar el servidor; en el navegador no significa nada.
 */
export function syncReadAt(): number {
  return Date.now()
}
