'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { Notice } from '@/components/feedback/Notice'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthSubmitButton } from '@/features/auth/components/AuthSubmitButton'

import { activateBuyerAccount } from '../auth-actions'
import { BUYER_COPY } from '../copy'
import { buyerActivateSchema, type BuyerActivateInput } from '../schemas'
import { BuyerPhoneField } from './BuyerPhoneField'

const C = BUYER_COPY.activate
const R = BUYER_COPY.register

/**
 * Una persona con acceso interno activa su cuenta de comprador con la misma
 * identidad (BR-Y01): mismo correo y misma contraseña, sin otro usuario. No toca
 * su perfil ni su membresia. El correo se ve y no se escribe (D-265): es el de la
 * sesion, como en «Mi cuenta».
 */
export function BuyerActivateForm({
  next,
  email,
  defaults,
}: {
  next?: string
  email: string
  defaults: { fullName: string; phone: string }
}) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const form = useForm<BuyerActivateInput>({
    resolver: zodResolver(buyerActivateSchema),
    defaultValues: {
      fullName: defaults.fullName,
      country: 'CO',
      phone: defaults.phone,
      acceptTerms: false,
      acceptPrivacy: false,
      marketing: false,
    },
  })

  function onSubmit(values: BuyerActivateInput) {
    setError(null)
    startTransition(async () => {
      const result = await activateBuyerAccount({ ...values, next })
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
        <Notice tone="info" density="compact">
          {C.note}
        </Notice>
        <div className="space-y-1.5">
          <Label htmlFor="correo-activar">{R.emailLabel}</Label>
          <Input id="correo-activar" size="touch" value={email} readOnly disabled />
          <p className="text-muted-foreground text-xs">{C.emailNote}</p>
        </div>
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{R.nameLabel}</FormLabel>
              <FormControl>
                <Input size="touch" autoComplete="name" disabled={isPending} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <BuyerPhoneField
          control={form.control}
          countryName="country"
          phoneName="phone"
          disabled={isPending}
        />
        {(
          [
            ['acceptTerms', R.termsLabel, '/comprador/terminos', R.readTerms],
            ['acceptPrivacy', R.privacyLabel, '/comprador/datos-personales', R.readPrivacy],
            ['marketing', R.marketingLabel, null, null],
          ] as const
        ).map(([name, label, href, linkLabel]) => (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <FormItem className="flex items-start gap-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value === true}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                    disabled={isPending}
                    className="mt-0.5"
                  />
                </FormControl>
                <div className="space-y-1">
                  <FormLabel className="text-sm leading-snug font-normal">{label}</FormLabel>
                  {href && linkLabel ? (
                    <Link
                      href={href}
                      target="_blank"
                      className="text-primary text-xs underline underline-offset-2"
                    >
                      {linkLabel}
                    </Link>
                  ) : null}
                </div>
              </FormItem>
            )}
          />
        ))}
        <Notice tone="neutral" density="compact">
          {R.draftNotice}
        </Notice>
        <AuthSubmitButton pending={isPending} pendingLabel={C.submitting} className="w-full">
          {C.submit}
        </AuthSubmitButton>
      </form>
    </Form>
  )
}
