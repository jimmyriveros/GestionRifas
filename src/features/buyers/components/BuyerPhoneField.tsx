'use client'

import type { Control, FieldValues, Path } from 'react-hook-form'

import { PhoneInput } from '@/components/form/PhoneInput'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { BUYER_COPY } from '../copy'
import { BUYER_PHONE_COUNTRIES } from '../rules'

/**
 * El celular del comprador: su pais y su numero (BR-Y03). Colombia viene
 * elegida; el indicativo se pone solo al guardar, y un numero escrito con `+`
 * manda sobre el pais. Reutiliza `PhoneInput`, que agrupa las cifras mientras se
 * escribe (D-184).
 */
export function BuyerPhoneField<T extends FieldValues>({
  control,
  countryName,
  phoneName,
  disabled,
  hint = BUYER_COPY.register.phoneHint,
}: {
  control: Control<T>
  countryName: Path<T>
  phoneName: Path<T>
  disabled?: boolean
  hint?: string
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-[9rem_1fr]">
      <FormField
        control={control}
        name={countryName}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{BUYER_COPY.register.countryLabel}</FormLabel>
            <Select value={field.value} onValueChange={field.onChange} disabled={disabled}>
              <FormControl>
                <SelectTrigger size="touch" className="w-full">
                  <SelectValue />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {BUYER_PHONE_COUNTRIES.map((country) => (
                  <SelectItem key={country.code} value={country.code}>
                    {`${country.name} (+${country.dial})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={phoneName}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{BUYER_COPY.register.phoneLabel}</FormLabel>
            <FormControl>
              <PhoneInput
                size="touch"
                autoComplete="tel"
                disabled={disabled}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
              />
            </FormControl>
            <FormDescription>{hint}</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
