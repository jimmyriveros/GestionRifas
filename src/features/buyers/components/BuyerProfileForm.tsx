'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Notice } from '@/components/feedback/Notice'
import { HydratedSubmitButton } from '@/components/form/HydratedSubmitButton'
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
import { Switch } from '@/components/ui/switch'

import { setBuyerMarketingConsent, updateBuyerProfile } from '../actions'
import { BUYER_COPY } from '../copy'
import { buyerProfileSchema, type BuyerProfileInput } from '../schemas'
import { BuyerPhoneField } from './BuyerPhoneField'

const C = BUYER_COPY.account

/**
 * Nombre y celular del comprador (BR-Y06). Cambiarlos cambia SU cuenta: los
 * clientes que los vendedores guardaron y las solicitudes ya enviadas conservan
 * los datos de entonces, y la pantalla lo dice antes de guardar.
 */
export function BuyerProfileForm({
  defaults,
  email,
  phoneStatus,
}: {
  defaults: { fullName: string; country: string; phone: string }
  email: string
  phoneStatus: string
}) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const form = useForm<BuyerProfileInput>({
    resolver: zodResolver(buyerProfileSchema),
    defaultValues: defaults,
  })

  function onSubmit(values: BuyerProfileInput) {
    setError(null)
    startTransition(async () => {
      const result = await updateBuyerProfile(values)
      if ('error' in result) {
        setError(result.error)
        return
      }
      toast.success(C.saved)
      router.refresh()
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
        <div className="space-y-1.5">
          <Label htmlFor="correo-cuenta">{BUYER_COPY.register.emailLabel}</Label>
          <Input id="correo-cuenta" size="touch" value={email} readOnly disabled />
          <p className="text-muted-foreground text-xs">{C.emailHint}</p>
        </div>
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{BUYER_COPY.register.nameLabel}</FormLabel>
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
          hint={phoneStatus}
        />
        <Notice tone="info" density="compact">
          {C.dataHint}
        </Notice>
        <HydratedSubmitButton size="touch" pending={isPending} pendingLabel={C.saving}>
          {C.save}
        </HydratedSubmitButton>
      </form>
    </Form>
  )
}

/** La autorizacion comercial: opcional, aparte y reversible (BR-Y04). */
export function BuyerMarketingSwitch({ accepted }: { accepted: boolean }) {
  const router = useRouter()
  const [value, setValue] = useState(accepted)
  const [isPending, startTransition] = useTransition()

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-1">
        <Label htmlFor="autorizacion-comercial">{C.marketingLabel}</Label>
        <p className="text-muted-foreground text-xs">{C.marketingHint}</p>
      </div>
      <Switch
        id="autorizacion-comercial"
        checked={value}
        disabled={isPending}
        onCheckedChange={(checked) => {
          setValue(checked)
          startTransition(async () => {
            const result = await setBuyerMarketingConsent(checked)
            if ('error' in result) {
              setValue(!checked)
              toast.error(result.error)
              return
            }
            toast.success(C.marketingSaved)
            router.refresh()
          })
        }}
      />
    </div>
  )
}
