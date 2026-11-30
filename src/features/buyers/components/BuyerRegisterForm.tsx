'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheckIcon } from 'lucide-react'
import Link from 'next/link'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { Notice } from '@/components/feedback/Notice'
import { PasswordInput } from '@/components/form/PasswordInput'
import { Checkbox } from '@/components/ui/checkbox'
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

import { registerBuyer } from '../auth-actions'
import { BUYER_COPY } from '../copy'
import { allLocalCartItems, rememberReturnPath } from '../local-cart'
import { BUYER_CART_MERGE_MAX_ITEMS, DEFAULT_BUYER_PHONE_COUNTRY } from '../rules'
import { buyerRegisterSchema, type BuyerRegisterInput } from '../schemas'
import { BuyerPhoneField } from './BuyerPhoneField'

const C = BUYER_COPY.register

/**
 * Crear la cuenta de comprador (BR-Y02..BR-Y04, BR-Y08).
 *
 * El correo es obligatorio y siempre se escribe aqui, tambien con una sesion del
 * personal abierta (D-265): una cuenta de comprador por correo, y escribir uno
 * que ya existe no lo usa ni se vincula con el.
 *
 * Lo que eligio en el catalogo viaja con el registro y queda en la cuenta antes
 * de confirmar el correo: asi sigue ahi aunque abra el correo en otro telefono.
 * Lo aceptado se guarda con su version; la autorizacion comercial es aparte y
 * no hace falta para crear la cuenta.
 */
export function BuyerRegisterForm({
  next,
  onRegistered,
}: {
  next?: string
  /**
   * Dentro del checkout (D-279), «Revisa tu correo» lo pinta el propio paso
   * «Tu cuenta», con la selección al lado; aquí solo se avisa del correo.
   */
  onRegistered?: (email: string) => void
}) {
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState<{ email: string; carried: boolean } | null>(null)
  const [isPending, startTransition] = useTransition()

  const form = useForm<BuyerRegisterInput>({
    resolver: zodResolver(buyerRegisterSchema),
    defaultValues: {
      fullName: '',
      email: '',
      country: DEFAULT_BUYER_PHONE_COUNTRY,
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
      acceptPrivacy: false,
      marketing: false,
    },
  })

  function onSubmit(values: BuyerRegisterInput) {
    setServerError(null)
    startTransition(async () => {
      const cart = allLocalCartItems().slice(0, BUYER_CART_MERGE_MAX_ITEMS)
      if (next) rememberReturnPath(next)
      const result = await registerBuyer({ ...values, next, cart })
      if ('error' in result) {
        setServerError(result.error)
        // Por seguridad, las contraseñas no se conservan tras un error (D-279).
        form.resetField('password')
        form.resetField('confirmPassword')
        return
      }
      if (onRegistered) {
        onRegistered(result.data.email)
        return
      }
      setDone({ email: result.data.email, carried: cart.length > 0 })
    })
  }

  if (done) {
    return (
      <div className="space-y-3" role="status">
        <p className="flex items-start gap-2 font-medium">
          <MailCheckIcon className="text-secondary mt-0.5 size-5 shrink-0" aria-hidden />
          {C.doneTitle}
        </p>
        <p className="text-sm">{C.doneBody(done.email)}</p>
        {done.carried ? <p className="text-muted-foreground text-sm">{C.doneCart}</p> : null}
        {/* Igual para todos: no dice si el correo ya tenia cuenta (BR-Y03, D-265). */}
        <p className="text-muted-foreground text-sm">{C.doneExisting}</p>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <Link
            href={
              next ? `/comprador/ingresar?next=${encodeURIComponent(next)}` : '/comprador/ingresar'
            }
            className="text-foreground font-medium underline underline-offset-2"
          >
            {C.login}
          </Link>
          <Link
            href="/comprador/recuperar"
            className="text-foreground font-medium underline underline-offset-2"
          >
            {C.doneRecover}
          </Link>
        </p>
      </div>
    )
  }

  return (
    <Form {...form}>
      <form method="post" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError ? (
          <p
            role="alert"
            className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm"
          >
            {serverError}
          </p>
        ) : null}

        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{C.nameLabel}</FormLabel>
              <FormControl>
                <Input
                  size="touch"
                  autoComplete="name"
                  placeholder={C.namePlaceholder}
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
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{C.emailLabel}</FormLabel>
              <FormControl>
                <Input
                  size="touch"
                  type="email"
                  autoComplete="email"
                  placeholder={C.emailPlaceholder}
                  disabled={isPending}
                  {...field}
                />
              </FormControl>
              <FormDescription>{C.emailHint}</FormDescription>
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

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{C.passwordLabel}</FormLabel>
              <FormControl>
                <PasswordInput
                  size="touch"
                  autoComplete="new-password"
                  disabled={isPending}
                  {...field}
                />
              </FormControl>
              <FormDescription>{C.passwordHint}</FormDescription>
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

        <fieldset className="space-y-3">
          <legend className="sr-only">Lo que aceptas</legend>
          <ConsentCheckbox
            control={form.control}
            name="acceptTerms"
            label={C.termsLabel}
            href="/comprador/terminos"
            linkLabel={C.readTerms}
            disabled={isPending}
          />
          <ConsentCheckbox
            control={form.control}
            name="acceptPrivacy"
            label={C.privacyLabel}
            href="/comprador/datos-personales"
            linkLabel={C.readPrivacy}
            disabled={isPending}
          />
          <ConsentCheckbox
            control={form.control}
            name="marketing"
            label={C.marketingLabel}
            disabled={isPending}
          />
          <Notice tone="neutral" density="compact">
            {C.draftNotice}
          </Notice>
        </fieldset>

        <p className="text-muted-foreground text-xs">{C.notIdentification}</p>

        <AuthSubmitButton pending={isPending} pendingLabel={C.submitting} className="w-full">
          {C.submit}
        </AuthSubmitButton>
      </form>
    </Form>
  )
}

function ConsentCheckbox({
  control,
  name,
  label,
  href,
  linkLabel,
  disabled,
}: {
  control: ReturnType<typeof useForm<BuyerRegisterInput>>['control']
  name: 'acceptTerms' | 'acceptPrivacy' | 'marketing'
  label: string
  href?: string
  linkLabel?: string
  disabled?: boolean
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex items-start gap-3 space-y-0">
          <FormControl>
            <Checkbox
              checked={field.value === true}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              disabled={disabled}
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
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  )
}
