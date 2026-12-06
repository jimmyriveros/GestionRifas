'use client'

import { useState } from 'react'

import { PaletteIcon } from 'lucide-react'
import Link from 'next/link'

import { Notice } from '@/components/feedback/Notice'
import { OptionList, OptionListItem } from '@/components/form/OptionList'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

import {
  BRAND_CONTEXT_LABELS,
  BRAND_LAB_COOKIE,
  BRAND_THEME_IDS,
  BRAND_THEMES,
  DEFAULT_BRAND_THEME,
  serializeBrandLabCookie,
  type BrandAppearance,
  type BrandContext,
  type BrandThemeId,
} from '../themes'

/**
 * Selector de prueba de la identidad de marca (B04.1, D-294). SOLO LOCAL O QA.
 *
 * Lo monta el layout raíz únicamente con `RIFAS_BRAND_ENGINE=lab`, que nunca se honra en el
 * despliegue de producción. No es una preferencia de nadie: escribe una cookie de este
 * navegador y recarga, para que el servidor vuelva a pintar `<html>` con la elección —así
 * se prueba también que no hay parpadeo—. No guarda nada en la base.
 *
 * Reutiliza `Popover`, `OptionList`, `Button` y `Notice`: el propio selector es una muestra
 * de que un componente compartido cambia con la identidad y de que un panel portalizado la
 * hereda.
 */

const APPEARANCE_OPTIONS: { value: BrandAppearance | null; title: string; description: string }[] =
  [
    {
      value: null,
      title: 'Según la pantalla',
      description: 'Clara en el panel, oscura en el catálogo. Es lo de siempre.',
    },
    { value: 'light', title: 'Clara', description: 'Fuerza la apariencia clara.' },
    { value: 'dark', title: 'Oscura', description: 'Fuerza la apariencia oscura.' },
  ]

const CONTEXT_LABELS = BRAND_CONTEXT_LABELS

const THIRTY_DAYS = 60 * 60 * 24 * 30

function writeChoice(value: string | null) {
  document.cookie =
    value === null
      ? `${BRAND_LAB_COOKIE}=; path=/; max-age=0; samesite=lax`
      : `${BRAND_LAB_COOKIE}=${value}; path=/; max-age=${THIRTY_DAYS}; samesite=lax`
  window.location.reload()
}

/** El contexto más interno de la pantalla abierta. Solo se lee con el panel abierto. */
function currentContext(): string {
  const nodes = document.querySelectorAll('[data-context]')
  const value = nodes[nodes.length - 1]?.getAttribute('data-context')
  return value && value in CONTEXT_LABELS
    ? CONTEXT_LABELS[value as BrandContext]
    : 'Sin contexto declarado'
}

export function BrandLab({
  brand,
  appearance,
  configuredBrand,
  fellBack,
}: {
  brand: BrandThemeId
  appearance: BrandAppearance | null
  configuredBrand: BrandThemeId
  fellBack: boolean
}) {
  const [open, setOpen] = useState(false)
  const [nextBrand, setNextBrand] = useState<BrandThemeId>(brand)
  const [nextAppearance, setNextAppearance] = useState<BrandAppearance | null>(appearance)
  const [context, setContext] = useState('')

  const changed = nextBrand !== brand || nextAppearance !== appearance

  return (
    // Una franja EN EL FLUJO, arriba de todo, y no un botón flotante: empuja la página en vez
    // de taparla. Flotando abajo a la izquierda tapaba «Crear rifa» y «Crear cliente» (lo
    // encontró la E2E esencial con el laboratorio encendido).
    <div
      data-brand-lab
      className="bg-surface-muted text-text-default flex flex-wrap items-center gap-x-3 gap-y-1 border-b py-1.5 ps-[max(1rem,var(--safe-left))] pe-[max(1rem,var(--safe-right))] print:hidden"
    >
      <p className="text-body-small flex min-w-0 items-center gap-2">
        <PaletteIcon aria-hidden className="size-4 shrink-0" />
        {/* En el teléfono, una sola línea con el botón: el nombre largo, desde `sm`. */}
        <span>
          <span className="sm:hidden">Identidad: </span>
          <span className="hidden sm:inline">Prueba de identidad: </span>
          <strong className="font-medium">{brand}</strong>
          <span className="hidden sm:inline">
            {' · '}
            {BRAND_THEMES[brand].name}
          </span>
          {appearance ? ` · ${appearance === 'dark' ? 'Oscura' : 'Clara'}` : null}
        </span>
      </p>
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (next) {
            setNextBrand(brand)
            setNextAppearance(appearance)
            setContext(currentContext())
          }
          setOpen(next)
        }}
      >
        <PopoverTrigger asChild>
          <Button variant="outline" size="touch">
            Probar otra identidad
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" side="bottom" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-heading-h4">Prueba de identidad</h2>
            <p className="text-body-small text-muted-foreground">
              Solo cambia lo que ves en este navegador. Nadie más lo nota y no se guarda nada.
            </p>
          </div>

          {fellBack ? (
            <Notice tone="warning" density="compact">
              La configuración pide una identidad que no existe. Se usa {DEFAULT_BRAND_THEME}.
            </Notice>
          ) : null}

          <div className="flex flex-col gap-2">
            <h3 className="text-label-medium">Identidad</h3>
            <OptionList label="Identidad">
              {BRAND_THEME_IDS.map((id) => (
                <OptionListItem
                  key={id}
                  title={`${id} · ${BRAND_THEMES[id].name}`}
                  description={
                    [
                      id === DEFAULT_BRAND_THEME ? 'Principal' : null,
                      id === configuredBrand ? 'La de la configuración' : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || undefined
                  }
                  selected={nextBrand === id}
                  onSelect={() => setNextBrand(id)}
                />
              ))}
            </OptionList>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-label-medium">Apariencia</h3>
            <OptionList label="Apariencia">
              {APPEARANCE_OPTIONS.map((option) => (
                <OptionListItem
                  key={option.value ?? 'auto'}
                  title={option.title}
                  description={option.description}
                  selected={nextAppearance === option.value}
                  onSelect={() => setNextAppearance(option.value)}
                />
              ))}
            </OptionList>
            <p className="text-caption-regular text-muted-foreground">
              El catálogo y las pantallas de tus clientes se ven siempre en oscuro por ahora.
            </p>
          </div>

          <p className="text-body-small">
            <span className="text-muted-foreground">Contexto de esta pantalla: </span>
            <span data-brand-lab-context>{context}</span>
          </p>

          <Button asChild variant="link" className="h-auto self-start p-0">
            <Link href="/laboratorio/efectos">Ver los efectos de marca</Link>
          </Button>

          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button
              size="touch"
              disabled={!changed}
              onClick={() =>
                writeChoice(
                  serializeBrandLabCookie({ brand: nextBrand, appearance: nextAppearance }),
                )
              }
            >
              Aplicar y recargar
            </Button>
            <Button variant="outline" size="touch" onClick={() => writeChoice(null)}>
              Volver a la configuración
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
