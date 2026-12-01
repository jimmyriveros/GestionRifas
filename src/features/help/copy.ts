/**
 * Los textos del propio Help Engine (D-282): los rótulos de sus controles. El
 * contenido de cada ayuda vive en `registry.ts`.
 */
export const HELP_COPY = {
  /** El botón de ayuda. Es el mismo texto del patrón aprobado en P02.1. */
  toggle: 'Ayuda',
  toggleAria: (topic: string) => `Ayuda: ${topic}`,
  /** El título del panel cuando reúne varias ayudas de una pantalla. */
  panelTitle: 'Ayuda',
  panelDescription: 'Elige lo que quieres consultar.',
  /** Al final de una ayuda abierta en el sitio: lleva a las demás de la pantalla. */
  more: 'Ver más ayuda de esta pantalla',
  tip: {
    label: 'Sugerencia',
    dismiss: 'Entendido',
    dismissAria: (title: string) => `Descartar la sugerencia: ${title}`,
  },
  center: {
    title: 'Ayuda',
    description: 'Lo que necesitas saber para usar Rifas, por tema. Toca una pregunta para leerla.',
    link: 'Ver toda la ayuda',
    menu: 'Ayuda',
    stepsLabel: 'Pasos',
  },
} as const
