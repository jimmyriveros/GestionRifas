import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { SurfaceContext } from '@/features/brand-theme/components/SurfaceContext'
import {
  AmbientLight,
  BrandFxLayer,
  GlowProgress,
  InteractionField,
  NeonCurve,
  OrganicPattern,
  OrganicSurface,
} from '@/features/brand-theme/effects/primitives'
import registry from '@/features/brand-theme/registry.json'
import { brandEngineMode } from '@/features/brand-theme/resolve'
import {
  BRAND_CONTEXT_LABELS,
  BRAND_CONTEXTS,
  type BrandContext,
} from '@/features/brand-theme/themes'

/**
 * Galería del Brand Effects Engine (B04.2, D-295). SOLO CON EL LABORATORIO
 * (`RIFAS_BRAND_ENGINE=lab`, que nunca existe en producción): fuera de él responde «no
 * encontrado». Muestra cada pieza en los cuatro contextos y en claro y oscuro, con la
 * identidad que elijas arriba. No lee ni escribe datos.
 */
export const metadata: Metadata = {
  title: 'Efectos de marca',
  robots: { index: false, follow: false },
}

const intensity = registry.foundations.effects as Record<BrandContext, number>

function format(value: number): string {
  return value.toLocaleString('es-CO', { maximumFractionDigits: 2 })
}

const PIECES: { key: string; title: string; render: () => React.ReactNode }[] = [
  {
    key: 'neon',
    title: 'Neón',
    render: () => (
      <BrandFxLayer variant="tile">
        <NeonCurve />
      </BrandFxLayer>
    ),
  },
  {
    key: 'pattern',
    title: 'Patrón orgánico',
    render: () => (
      <BrandFxLayer variant="tile">
        <OrganicPattern />
      </BrandFxLayer>
    ),
  },
  {
    key: 'ambient',
    title: 'Luz ambiental',
    render: () => (
      <BrandFxLayer variant="tile">
        <AmbientLight />
        <InteractionField />
      </BrandFxLayer>
    ),
  },
  {
    key: 'surface',
    title: 'Materia',
    render: () => (
      <BrandFxLayer variant="tile">
        <OrganicSurface shape="materia" />
      </BrandFxLayer>
    ),
  },
  {
    key: 'all',
    title: 'Todo junto',
    render: () => (
      <BrandFxLayer variant="tile">
        <AmbientLight />
        <InteractionField />
        <OrganicPattern />
        <NeonCurve />
      </BrandFxLayer>
    ),
  },
]

function ContextRow({ context }: { context: BrandContext }) {
  const value = intensity[context]
  return (
    <SurfaceContext context={context}>
      <section data-fx-gallery={context} className="flex flex-col gap-3">
        <h3 className="text-heading-h4">
          {BRAND_CONTEXT_LABELS[context]} · intensidad {format(value)}
        </h3>
        {value === 0 ? (
          <p className="text-body-small text-muted-foreground">
            Sin efectos: así se ve un pago. Las piezas no se pintan.
          </p>
        ) : null}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {PIECES.map((piece) => (
            <figure
              key={piece.key}
              data-fx-piece={piece.key}
              className="brand-fx-host bg-card relative isolate flex min-h-32 flex-col justify-end overflow-hidden rounded-xl border p-3"
            >
              {piece.render()}
              <figcaption className="text-label-medium">{piece.title}</figcaption>
            </figure>
          ))}
          <figure
            data-fx-piece="progress"
            className="bg-card flex min-h-32 flex-col justify-end gap-3 rounded-xl border p-3"
          >
            <GlowProgress value={64} label="Progreso de ejemplo" />
            <figcaption className="text-label-medium">Progreso luminoso</figcaption>
          </figure>
        </div>
      </section>
    </SurfaceContext>
  )
}

function Appearance({ dark }: { dark: boolean }) {
  return (
    <div
      data-fx-appearance={dark ? 'dark' : 'light'}
      className={
        dark
          ? 'dark bg-background text-foreground flex flex-col gap-6 rounded-2xl p-4'
          : 'flex flex-col gap-6'
      }
    >
      <h2 className="text-heading-h3">{dark ? 'Oscura' : 'Según la pantalla'}</h2>
      {BRAND_CONTEXTS.map((context) => (
        <ContextRow key={context} context={context} />
      ))}
    </div>
  )
}

export default function BrandEffectsGalleryPage() {
  if (brandEngineMode() !== 'lab') notFound()

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-heading-h2">Efectos de marca</h1>
        <p className="text-body-medium text-muted-foreground">
          Cada pieza en los cuatro contextos, con la identidad elegida arriba. Son decorativas y
          estáticas: no muestran estados ni reciben toques. Solo en este equipo.
        </p>
      </header>
      <Appearance dark={false} />
      <Appearance dark />
    </main>
  )
}
