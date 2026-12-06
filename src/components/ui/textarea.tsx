import * as React from 'react'

import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'border-border-input placeholder:text-muted-foreground focus-visible:border-focus-ring focus-visible:ring-focus-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 text-body-medium md:text-body-small flex field-sizing-content min-h-16 w-full rounded-md border bg-(--ui-field-surface) px-3 py-2 shadow-(--ui-shadow-control) transition-[color,box-shadow] duration-(--ui-motion-feedback) outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
