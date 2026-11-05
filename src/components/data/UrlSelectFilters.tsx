'use client'

import { XIcon } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTransition } from 'react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { searchParamsToBuildOn } from '@/lib/navigation-start'

const ALL = '__todos__'

export type UrlSelectFilter = {
  /** El parametro de la direccion: los filtros viven en la URL. */
  param: string
  label: string
  /** «Todos» o «Todas», segun el nombre del filtro. */
  allLabel: string
  /**
   * Donde va «Todos» en la lista: arriba, como siempre, o al final cuando el
   * filtro se lee mejor empezando por sus grupos (D-265, «Mostrar» de «Mis
   * boletas»). Sigue siendo lo que se elige sin parametro en la direccion.
   */
  allPosition?: 'first' | 'last'
  options: { value: string; label: string }[]
}

/**
 * Unos pocos desplegables que filtran una lista desde la direccion (D-263).
 *
 * Es la forma corta de los filtros de «Boletas»: sin busqueda ni orden, para las
 * listas del portal del comprador y de «Carritos» del vendedor. Cambiar un filtro
 * vuelve a la primera pagina; «Limpiar filtros» los quita todos y solo aparece
 * cuando hay alguno puesto. Se construye sobre la ULTIMA direccion pedida, no
 * sobre la pintada (D-252).
 */
export function UrlSelectFilters({
  filters,
  clearLabel,
}: {
  filters: UrlSelectFilter[]
  clearLabel: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const active = filters.some((filter) => searchParams.get(filter.param))

  function navigate(next: URLSearchParams) {
    next.delete('page')
    const query = next.toString()
    startTransition(() =>
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }),
    )
  }

  function change(param: string, value: string) {
    const next = searchParamsToBuildOn(pathname, searchParams)
    if (value === ALL) next.delete(param)
    else next.set(param, value)
    navigate(next)
  }

  function clear() {
    const next = searchParamsToBuildOn(pathname, searchParams)
    for (const filter of filters) next.delete(filter.param)
    navigate(next)
  }

  return (
    <div className="flex flex-wrap items-end gap-3" aria-busy={isPending || undefined}>
      {filters.map((filter) => {
        const id = `filtro-${filter.param}`
        const all = <SelectItem value={ALL}>{filter.allLabel}</SelectItem>
        return (
          <div key={filter.param} className="grid min-w-40 flex-1 gap-1.5 sm:flex-none">
            <Label htmlFor={id}>{filter.label}</Label>
            <Select
              value={searchParams.get(filter.param) ?? ALL}
              onValueChange={(value) => change(filter.param, value)}
            >
              <SelectTrigger id={id} size="touch" className="w-full sm:w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {filter.allPosition === 'last' ? null : all}
                {filter.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
                {filter.allPosition === 'last' ? all : null}
              </SelectContent>
            </Select>
          </div>
        )
      })}
      {active ? (
        <Button type="button" variant="ghost" size="touch" onClick={clear} className="gap-1.5">
          <XIcon className="size-4" aria-hidden />
          {clearLabel}
        </Button>
      ) : null}
    </div>
  )
}
