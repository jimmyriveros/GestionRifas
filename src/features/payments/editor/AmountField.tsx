'use client'

import { forwardRef, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

type AmountFieldProps = {
  id: string
  /** La etiqueta visible: «Recibido hoy». */
  label: string
  /** Lo que se oye después de la etiqueta y no se ve: « por la boleta 0301 / 3001». */
  labelSuffix?: string
  /** Lo que la persona escribió, tal cual. */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  /** El error, debajo del campo. Mientras exista, el campo se marca inválido. */
  error?: string | null
  /**
   * El texto del error lo pinta quien usa el campo (con el id `${id}-error`), fuera
   * de él: así un botón al lado del campo no baja con el error.
   */
  errorOutside?: boolean
  /** Ayuda que se lee con el campo; va debajo, después del error. */
  hint?: ReactNode
  disabled?: boolean
  className?: string
  inputClassName?: string
}

/**
 * Campo de dinero del editor (P02.1 §7.3): «$» a la izquierda, la cifra en
 * 18 px, 46 px de alto (prototipo P02.1).
 *
 * GUARDA LO ESCRITO, NO LO INTERPRETA. A diferencia de `MoneyInput`, que se
 * queda con los dígitos, aquí un «-5» o un «12,5» se conservan para que el error
 * diga qué pasa y la persona lo corrija (§8.5: no convertir, no perder). La
 * lectura y los errores los hace `parseAmountInput`, fuera de este componente.
 *
 * El valor se deriva SOLO de `value`: sin estado propio ni reformateo mientras
 * tiene el foco (la trampa de I-016). Quien lo usa puede reescribirlo al salir.
 */
export const AmountField = forwardRef<HTMLInputElement, AmountFieldProps>(function AmountField(
  {
    id,
    label,
    labelSuffix,
    value,
    onChange,
    onBlur,
    error,
    errorOutside = false,
    hint,
    disabled,
    className,
    inputClassName,
  },
  ref,
) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ')
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold">
        {label}
        {labelSuffix ? <span className="sr-only">{labelSuffix}</span> : null}
      </label>
      <div
        className={cn(
          'bg-card flex min-h-[2.875rem] items-center gap-[0.4375rem] overflow-hidden rounded-lg border px-2.5',
          'border-border-input focus-within:outline-focus-ring focus-within:outline-2 focus-within:outline-offset-1',
          error && 'border-status-error-text border-2 px-[0.5625rem]',
        )}
      >
        <span aria-hidden className="text-muted-foreground font-semibold">
          $
        </span>
        <input
          ref={ref}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className={cn(
            'text-foreground w-full min-w-0 bg-transparent py-2 text-lg font-semibold tabular-nums outline-none disabled:opacity-60',
            // Que el campo enfocado no quede detrás de la barra inferior del teléfono.
            'scroll-mb-[calc(var(--bottom-nav-space)+5rem)]',
            inputClassName,
          )}
        />
      </div>
      {error && !errorOutside ? (
        <p id={errorId} className="text-status-error-text mt-1.5 text-xs">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-muted-foreground mt-1.5 text-xs">
          {hint}
        </p>
      ) : null}
    </div>
  )
})
