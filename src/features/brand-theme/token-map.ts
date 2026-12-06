/**
 * Del registro aprobado (B03-T) a los tokens que el código YA consume (B04.1, D-294).
 *
 * El JSON habla con nombres de intercambio (`surface-canvas`, `action-link`); el código, con
 * los del contrato de Figma (`--ds-background-default`, `--ds-text-brand`) y con las
 * variables de shadcn que aún usan muchos componentes (`--background`, `--primary`). Esta
 * tabla es el ÚNICO sitio donde se cruzan: no se renombra nada en los componentes y no
 * nace ninguna semántica duplicada (B03-T §2.3).
 *
 * Cada rol del registro está en una de dos listas: `ROLE_TO_PROPERTIES` (se emite) o
 * `ROLES_NOT_EMITTED` (no se emite, con su razón). Una prueba comprueba que no queda
 * ninguno fuera, así que un rol nuevo en el registro obliga a decidir qué hacer con él.
 */

/** Rol del registro → propiedades CSS que toman su valor, en cada identidad y apariencia. */
export const ROLE_TO_PROPERTIES = {
  // Superficies y texto
  'surface-canvas': ['--ds-background-default', '--ds-focus-ring-offset', '--background'],
  'surface-card': ['--ds-surface-card', '--ds-surface-popover', '--card', '--popover'],
  'surface-muted': [
    '--ds-surface-muted',
    '--ds-surface-accent',
    '--ds-action-secondary',
    '--ds-surface-disabled',
    '--ds-surface-skeleton',
    '--muted',
    '--accent',
  ],
  'surface-selected': ['--ds-brand-subtle', '--ds-navigation-selected', '--ds-selection-surface'],
  'text-primary': [
    '--ds-text-default',
    '--ds-text-on-card',
    '--ds-text-on-popover',
    '--ds-text-on-accent',
    '--ds-text-on-secondary',
    '--foreground',
    '--card-foreground',
    '--popover-foreground',
    '--accent-foreground',
  ],
  'text-secondary': ['--ds-text-muted'],

  // Bordes. `--ds-surface-pressed` toma el borde sutil: es el gris un paso más oscuro que
  // la superficie apagada, el mismo papel que tenía en el modo heredado.
  'border-subtle': [
    '--ds-border-default',
    '--ds-border-disabled',
    '--ds-surface-pressed',
    '--border',
  ],
  'border-control': ['--ds-border-input', '--input'],

  // Acción. `--ds-brand-*` es, en el código vigente, el color de ACCIÓN (el verde de los
  // botones), no la paleta: por eso toma la acción y no `brand-primary`.
  'action-primary': [
    '--ds-brand-default',
    '--ds-action-primary',
    '--ds-border-brand',
    '--ds-navigation-indicator',
    '--ds-progress-value',
    '--primary',
  ],
  'action-hover': ['--ds-brand-hover', '--ds-action-primary-hover'],
  'action-active': ['--ds-action-primary-active'],
  'action-on': ['--ds-brand-foreground', '--ds-text-on-primary', '--primary-foreground'],
  // El enlace es un rol propio, ajustado aparte para leerse sobre tarjeta, superficie
  // apagada y selección. `--catalog-link` es el enlace del checkout (D-279).
  'action-link': ['--ds-text-brand', '--ds-brand-strong', '--catalog-link'],
  'focus-ring': ['--ds-focus-ring', '--ring'],

  // Paleta primitiva de la identidad. No se exporta a Tailwind: un componente ordinario
  // nunca la pide; existe para las escenas y los recursos de marca (B04.2).
  'brand-deep': ['--ds-palette-deep'],
  'brand-primary': ['--ds-palette-brand'],
  'brand-accent': ['--ds-palette-accent'],
  'brand-soft': ['--ds-palette-soft'],
  'brand-canvas': ['--ds-palette-canvas'],

  // Contrato de escena para B04.2 (luz, patrón y superficies orgánicas). Solo las
  // superficies promocionales lo consumen.
  'scene-light': ['--ds-scene-light'],
  'scene-ambient': ['--ds-scene-ambient'],
  'scene-core': ['--ds-scene-core'],
  'scene-bg': ['--ds-scene-bg'],
  'scene-text': ['--ds-scene-text'],
  'scene-subtext': ['--ds-scene-subtext'],
  'scene-action': ['--ds-scene-action'],
  'scene-action-on': ['--ds-scene-action-on'],
} as const satisfies Record<string, readonly string[]>

export type EmittedRole = keyof typeof ROLE_TO_PROPERTIES

/**
 * Los roles de estado NO se emiten: su significado no cambia con la marca (B03-T §2.1) y
 * sus valores, en las cuatro identidades, son exactamente los de `globals.css`. Una prueba
 * lo comprueba rol por rol; si un día difirieran, la prueba falla antes de que un «Pagada»
 * cambie de color al cambiar de identidad.
 */
export const ROLES_NOT_EMITTED: Record<string, string> = {
  'status-success-surface': 'estado: igual en toda identidad (--ds-status-success-surface)',
  'status-success-text': 'estado: igual en toda identidad (--ds-status-success-text)',
  'status-success-border': 'estado: igual en toda identidad (--ds-status-success-border)',
  'status-info-surface': 'estado: igual en toda identidad (--ds-status-info-surface)',
  'status-info-text': 'estado: igual en toda identidad (--ds-status-info-text)',
  'status-info-border': 'estado: igual en toda identidad (--ds-status-info-border)',
  'status-warn-surface': 'estado: igual en toda identidad (--ds-status-warning-surface)',
  'status-warn-text': 'estado: igual en toda identidad (--ds-status-warning-text)',
  'status-warn-border': 'estado: igual en toda identidad (--ds-status-warning-border)',
  'status-error-surface': 'estado: igual en toda identidad (--ds-status-error-surface)',
  'status-error-text': 'estado: igual en toda identidad (--ds-status-error-text)',
  'status-error-border': 'estado: igual en toda identidad (--ds-status-error-border)',
  'status-neutral-surface': 'estado: igual en toda identidad (--ds-status-neutral-surface)',
  'status-neutral-text': 'estado: igual en toda identidad (--ds-status-neutral-text)',
  'status-neutral-border': 'estado: igual en toda identidad (--ds-status-neutral-border)',
}

/** El nombre del rol de estado del registro en `globals.css` (`warn` → `warning`). */
export function statusRoleToProperty(role: string): string {
  return `--ds-${role.replace(/^status-warn-/, 'status-warning-')}`
}
