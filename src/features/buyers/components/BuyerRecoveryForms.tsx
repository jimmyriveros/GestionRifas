'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { PasswordInput } from '@/components/form/PasswordInput'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton'

import { requestBuyerPasswordReset, setBuyerNewPassword } from '../auth-actions'
import { BUYER_COPY } from '../copy'
import { buyerNewPasswordSchema } from '../schemas'

const C = BUYER_COPY.recovery

const requestSchema = z.object({
  identifier: z.string().trim().min(1, 'Escribe tu correo o tu celular.'),
})

/**
 * Pedir el enlace para elegir otra contraseña. La respuesta es la misma exista
 * o no la cuenta: nadie puede usar esta pantalla para saber si un correo o un
 * celular estan registrados.
 */
export function BuyerRecoveryRequestForm() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const form = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
    defaultValues: { identifier: '' },
  })

  function onSubmit(values: z.infer<typeof requestSchema>) {
    setError(null)
    startTransition(async () => {
      const result = await requestBuyerPasswordReset(values)
      if ('error' in result) {
        setError(result.error)
        return
      }
      setSent(true)
    })
  }

  if (sent) {
    return (
      <p role="status" className="text-sm">
        {C.sent}
      </p>
    )
  }

  return (
    <Form {...form}>
      <form method="post" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {error ? (
          <p
            role="alert"
            className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm"
          >
            {error}
          </p>
        ) : null}
        <FormField
          control={form.control}
          name="identifier"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{BUYER_COPY.login.identifierLabel}</FormLabel>
              <FormControl>
                <Input
                  size="touch"
                  autoComplete="username"
                  placeholder={BUYER_COPY.login.identifierPlaceholder}
                  disabled={isPending}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <AuthSubmitButton pending={isPending} pendingLabel={C.submitting} className="w-full">
          {C.submit}
        </AuthSubmitButton>
      </form>
    </Form>
  )
}

type NewPasswordValues = z.infer<typeof buyerNewPasswordSchema>

/** La contraseña nueva, con la sesion que abrio el enlace del correo. */
export function BuyerNewPasswordForm() {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const form = useForm<NewPasswordValues>({
    resolver: zodResolver(buyerNewPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  function onSubmit(values: NewPasswordValues) {
    setError(null)
    startTransition(async () => {
      const result = await setBuyerNewPassword(values)
      if (result && 'error' in result) setError(result.error)
    })
  }

  return (
    <Form {...form}>
      <form method="post" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {error ? (
          <p
            role="alert"
            className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm"
          >
            {error}
          </p>
        ) : null}
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{C.newLabel}</FormLabel>
              <FormControl>
                <PasswordInput
                  size="touch"
                  autoComplete="new-password"
                  subject="nueva contraseña"
                  disabled={isPending}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{C.confirmLabel}</FormLabel>
              <FormControl>
                <PasswordInput
                  size="touch"
                  autoComplete="new-password"
                  subject="confirmación de contraseña"
                  disabled={isPending}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <AuthSubmitButton pending={isPending} pendingLabel={C.saving} className="w-full">
          {C.save}
        </AuthSubmitButton>
      </form>
    </Form>
  )
}
