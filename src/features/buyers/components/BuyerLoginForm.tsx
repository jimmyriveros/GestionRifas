'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { PasswordInput } from '@/components/form/PasswordInput'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton'

import { loginBuyer, resendBuyerConfirmation } from '../auth-actions'
import { BUYER_COPY } from '../copy'

const C = BUYER_COPY.login

const formSchema = z.object({
  identifier: z.string().trim().min(1, 'Escribe tu correo o tu celular.'),
  password: z.string().min(1, 'Ingresa tu contraseña.'),
})
type FormValues = z.infer<typeof formSchema>

/**
 * «Correo o celular» y la contraseña (BR-Y03). El celular se resuelve en el
 * servidor: el navegador nunca recibe el correo de la cuenta, y un dato que no
 * existe recibe el mismo error que una contraseña equivocada.
 */
export function BuyerLoginForm({
  next,
  initialError,
  submitLabel = C.submit,
  onForgotPassword,
  forgotLabel = C.forgot,
}: {
  next?: string
  initialError?: string | null
  /** «Iniciar sesión» dentro del checkout (D-279); «Ingresar» en su página. */
  submitLabel?: string
  /** Dentro del checkout, recuperar el acceso se abre en el mismo paso, sin salir. */
  onForgotPassword?: () => void
  forgotLabel?: string
}) {
  const [serverError, setServerError] = useState<string | null>(initialError ?? null)
  const [unconfirmed, setUnconfirmed] = useState(false)
  const [resent, setResent] = useState(false)
  const [isPending, startTransition] = useTransition()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { identifier: '', password: '' },
  })

  function onSubmit(values: FormValues) {
    setServerError(null)
    setUnconfirmed(false)
    setResent(false)
    startTransition(async () => {
      const result = await loginBuyer({ ...values, next })
      if (result && 'error' in result) {
        setServerError(result.error)
        setUnconfirmed(Boolean(result.unconfirmed))
      }
    })
  }

  function resend() {
    startTransition(async () => {
      await resendBuyerConfirmation({ identifier: form.getValues('identifier') })
      setResent(true)
    })
  }

  return (
    <Form {...form}>
      {/* `method="post"`: antes de hidratar, nada de lo escrito puede ir en la URL (I-204). */}
      <form method="post" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError ? (
          <div
            role="alert"
            className="bg-destructive/10 text-destructive space-y-2 rounded-md px-3 py-2 text-sm"
          >
            <p>{serverError}</p>
            {unconfirmed ? (
              resent ? (
                <p className="text-foreground">{C.resent}</p>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resend}
                  disabled={isPending}
                >
                  {C.resend}
                </Button>
              )
            ) : null}
          </div>
        ) : null}

        <FormField
          control={form.control}
          name="identifier"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{C.identifierLabel}</FormLabel>
              <FormControl>
                <Input
                  size="touch"
                  autoComplete="username"
                  inputMode="email"
                  placeholder={C.identifierPlaceholder}
                  disabled={isPending}
                  {...field}
                />
              </FormControl>
              <FormDescription>{C.identifierHint}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between gap-2">
                <FormLabel>{C.passwordLabel}</FormLabel>
                {onForgotPassword ? (
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    className="ui-focus focus-visible:ring-ring/50 -my-2 inline-flex min-h-11 items-center rounded-md px-1 text-sm font-semibold text-[var(--catalog-link)] underline-offset-2 outline-none hover:underline focus-visible:ring-[3px]"
                  >
                    {forgotLabel}
                  </button>
                ) : (
                  <Link
                    href="/comprador/recuperar"
                    className="text-muted-foreground hover:text-foreground text-sm underline-offset-2 hover:underline"
                  >
                    {forgotLabel}
                  </Link>
                )}
              </div>
              <FormControl>
                <PasswordInput
                  size="touch"
                  autoComplete="current-password"
                  disabled={isPending}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <AuthSubmitButton pending={isPending} pendingLabel={C.submitting} className="w-full">
          {submitLabel}
        </AuthSubmitButton>
      </form>
    </Form>
  )
}
