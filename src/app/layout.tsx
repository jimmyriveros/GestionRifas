import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import { Suspense } from 'react'

import { FocusReveal } from '@/components/layout/FocusReveal'
import { NavigationHistoryTracker } from '@/components/layout/NavigationHistoryTracker'
import { Toaster } from '@/components/ui/sonner'
import { BrandLab } from '@/features/brand-theme/components/BrandLab'
import { brandViewport, resolveBrandRoot } from '@/features/brand-theme/resolve'
import { brandRootAttributes } from '@/features/brand-theme/themes'
import { ServiceWorkerManager } from '@/features/pwa/components/ServiceWorkerManager'
import { APP_DESCRIPTION, APP_NAME, APP_SHORT_NAME, THEME_COLOR } from '@/lib/pwa'

import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

/*
 * `Geist_Mono` SE RETIRÓ el 2026-08-26 (D-118).
 *
 * Estaba declarado desde el principio y el navegador lo descargaba y lo
 * precargaba —28,6 KB en la ruta crítica—, pero no lo usaba NADIE: `globals.css`
 * declara `--font-sans` dentro de `@theme inline` y nunca declaró `--font-mono`,
 * así que las diez apariciones de `font-mono` de la aplicación se pintan, y se
 * pintaban ya antes de este cambio, con la pila monoespaciada del sistema.
 *
 * Quitarlo NO cambia ni un píxel de lo que se ve. Si algún día se quiere que
 * esos números salgan en Geist Mono, hay que volver a declarar la fuente Y
 * añadir `--font-mono: var(--font-geist-mono)` al bloque `@theme inline`; sin lo
 * segundo, lo primero solo pesa. Ver `docs/KNOWN_ISSUES.md` I-070.
 */

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  /**
   * Iconos de la pestaña y de la pantalla de inicio de iOS. El manifiesto
   * (`src/app/manifest.ts`) lleva los de Android; iOS lo ignora y usa este.
   */
  icons: {
    icon: '/favicon.ico',
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    title: APP_SHORT_NAME,
    /**
     * `default`, no `black-translucent`. Con la barra de estado translúcida el
     * contenido pasa POR DEBAJO de la hora y la batería, y el encabezado de la
     * aplicación quedaría medio tapado en cuanto alguien no llevara la cuenta de
     * un `env(safe-area-inset-top)`. Con `default`, iOS reserva esa franja y la
     * pinta del color del tema, que aquí es el mismo blanco del encabezado: se
     * ve como una continuación de la aplicación y no hay nada que corregir.
     */
    statusBarStyle: 'default',
  },
  /**
   * Las dos etiquetas que Next NO escribe, y hacen falta las dos.
   *
   * Se comprobó sobre el build de producción (2026-08-26): con
   * `appleWebApp.capable: true`, Next 16.3 emite `apple-mobile-web-app-title` y
   * `apple-mobile-web-app-status-bar-style`, pero **no** la de `capable`. Sin
   * ella, un iPhone con iOS anterior al soporte de `display: standalone` del
   * manifiesto agrega el icono a la pantalla de inicio y al tocarlo abre Safari
   * CON su barra: justo lo que la instalación venía a evitar.
   *
   * `mobile-web-app-capable` es la versión estándar de la misma etiqueta, la que
   * recomienda hoy la documentación web; la de Apple se conserva porque los iOS
   * viejos solo entienden esa. Si una versión futura de Next las escribiera,
   * sobraría una etiqueta repetida, que es inofensivo.
   */
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
  },
  formatDetection: {
    /**
     * iOS convierte en enlaces de llamada cualquier cosa que le parezca un
     * teléfono, y esta aplicación está llena de números de cuatro cifras. Un
     * número de boleta subrayado en azul que abre el marcador no es un detalle
     * estético: es un toque perdido en la pantalla que más se usa.
     */
    telephone: false,
  },
}

/**
 * El `viewport` de la raíz. Con el motor de marca, su `theme-color` es el lienzo de la identidad
 * en la apariencia que se pinta (B05.6, D-301; I-242 punto 3): `brandViewport('app')`, la misma
 * resolución que ya usan el catálogo y el portal del comprador para su superficie, que la pisan
 * con la suya. Sin motor, `brandViewport` no devuelve nada y se queda `THEME_COLOR`, el blanco de
 * siempre. Solo el laboratorio lee su cookie (`resolveBrandRoot`): con el motor apagado o en
 * `on`, las rutas estáticas lo siguen siendo.
 */
export async function generateViewport(): Promise<Viewport> {
  return {
    width: 'device-width',
    initialScale: 1,
    themeColor: THEME_COLOR,
    /**
     * `viewport-fit: cover` (D-119).
     *
     * Sin esto, un iPhone con la aplicación instalada deja franjas del color de
     * fondo arriba y abajo y la pantalla no llega a los bordes. Con esto llega, y
     * a cambio hay que apartar el contenido de la muesca y del indicador
     * inferior. Ya estaba medio hecho: `globals.css` reservaba desde D-106 el
     * `env(safe-area-inset-bottom)` de la barra de navegación con valor de
     * repuesto 0 «por si algún día se activa esta opción». Es este día.
     *
     * NO se toca el zoom: ni `maximumScale` ni `userScalable`. Impedir ampliar
     * rompe la accesibilidad de quien no ve bien, y el problema que suele
     * empujar a prohibirlo —iOS amplía solo al enfocar un campo con letra menor
     * de 16 px— aquí no existe: `Input` y `Textarea` ya son `text-base` (16 px)
     * en el teléfono y bajan a `text-sm` solo desde `md`, y los desplegables no
     * son `<select>` nativos, así que tampoco enfocan nada (D-119).
     */
    viewportFit: 'cover',
    ...(await brandViewport('app')),
  }
}

/**
 * La identidad de marca y la apariencia se resuelven AQUÍ, en el servidor, y salen ya en
 * `<html>` (B04.1, D-294): sin parpadeo al cargar, sin desajuste al hidratar, y los paneles
 * que Radix pinta en `body` las heredan solos. Con el motor apagado no se pinta ningún
 * atributo y la aplicación se ve como siempre. Ver `features/brand-theme/themes.ts`.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const brand = await resolveBrandRoot()
  const { className: brandClassName, ...brandAttributes } = brandRootAttributes(brand)

  return (
    <html lang="es" suppressHydrationWarning className={brandClassName} {...brandAttributes}>
      <body className={`${geistSans.variable} antialiased`}>
        {/* Lee los parámetros de la dirección (D-278): sin `Suspense`, una página
            estática no se podría prerenderizar. No pinta nada. */}
        <Suspense fallback={null}>
          <NavigationHistoryTracker />
        </Suspense>
        {/* Lo enfocado con el teclado dentro de algo que se desplaza se ve entero (I-246). */}
        <FocusReveal />
        {/* Solo local o QA: una franja arriba, en el flujo, para no tapar nada. */}
        {brand.mode === 'lab' ? (
          <BrandLab
            brand={brand.brand}
            appearance={brand.appearance}
            configuredBrand={brand.configuredBrand}
            fellBack={brand.fellBack}
          />
        ) : null}
        {children}
        <Toaster />
        <ServiceWorkerManager />
      </body>
    </html>
  )
}
