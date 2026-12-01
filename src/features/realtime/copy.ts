/**
 * Los textos de Realtime Sync (D-280). Son pocos a propósito: una actualización
 * automática no interrumpe a nadie.
 */
export const SYNC_COPY = {
  /** Lo oye quien usa un lector de pantalla cuando la pantalla se actualizó sola. */
  updated: 'La información de esta pantalla se actualizó.',
  /** Un borrador abierto y un cambio que llegó mientras tanto (BR-Y96). */
  draft: {
    sale: {
      title: 'Esta compra cambió',
      body: 'Hubo un cambio mientras la editabas. Actualiza para verlo antes de confirmar. Si cambiaron sus boletas, tendrás que escribir los valores otra vez.',
      action: 'Actualizar ahora',
    },
    installment: {
      title: 'Los saldos cambiaron',
      body: 'Se registró un cambio en estas boletas mientras escribías. Actualiza para ver los saldos al día antes de registrar el abono.',
      action: 'Actualizar ahora',
    },
  },
} as const
