'use client'

import { CheckIcon, PlusIcon, ShoppingCartIcon } from 'lucide-react'
import Link from 'next/link'
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  useTransition,
  type ReactNode,
} from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { addToCart, removeFromCatalogCart } from '../actions'
import { BUYER_COPY } from '../copy'
import { localItemKey, readLocalCart, subscribeLocalCart, toggleLocalCartItem } from '../local-cart'

const C = BUYER_COPY.catalog

/**
 * El carrito dentro del catalogo publico (D-263, BR-Y07..BR-Y10).
 *
 * DOS MODOS Y NINGUNO RESERVA. Sin sesion de comprador, lo elegido vive en el
 * navegador, por catalogo (`local-cart.ts`). Con sesion, va directo a su carrito
 * de la cuenta, y la pagina llega ya marcada desde el servidor. En los dos, una
 * boleta se reconoce por sus numeros —lo unico que publica el catalogo— y tocar
 * dos veces la quita.
 */

type Mode = 'anonymous' | 'buyer'

type CatalogCartState = {
  mode: Mode
  slug: string
  has: (key: string) => boolean
  toggle: (numbers: { daily: string; weekly: string | null }) => void
  pendingKey: string | null
  count: number
}

const CatalogCartContext = createContext<CatalogCartState | null>(null)

const EMPTY: never[] = []

function useLocalKeys(slug: string, enabled: boolean): string[] {
  const subscribe = useCallback(
    (onChange: () => void) => (enabled ? subscribeLocalCart(onChange) : () => {}),
    [enabled],
  )
  // La lista se guarda como texto: el mismo texto es la misma instantanea, y
  // React no vuelve a pintar por una lectura que no cambio.
  const snapshot = useSyncExternalStore(
    subscribe,
    () => (enabled ? JSON.stringify(readLocalCart(slug).map(localItemKey)) : '[]'),
    () => '[]',
  )
  return useMemo(() => (snapshot === '[]' ? EMPTY : (JSON.parse(snapshot) as string[])), [snapshot])
}

export function CatalogCartProvider({
  mode,
  slug,
  initialKeys,
  initialCount,
  children,
}: {
  mode: Mode
  slug: string
  /** Solo con sesion: las boletas de esta pagina que ya estan en su carrito. */
  initialKeys?: string[]
  initialCount?: number
  children: ReactNode
}) {
  const localKeys = useLocalKeys(slug, mode === 'anonymous')
  const [serverKeys, setServerKeys] = useState(() => new Set(initialKeys ?? []))
  const [serverCount, setServerCount] = useState(initialCount ?? 0)
  const [pendingKey, setPendingKey] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  const keySet = useMemo(
    () => (mode === 'anonymous' ? new Set(localKeys) : serverKeys),
    [mode, localKeys, serverKeys],
  )

  const toggle = useCallback(
    (numbers: { daily: string; weekly: string | null }) => {
      const key = localItemKey(numbers)
      if (mode === 'anonymous') {
        toggleLocalCartItem(slug, numbers)
        return
      }
      const removing = serverKeys.has(key)
      setPendingKey(key)
      // Se marca ya: la respuesta solo la corrige si la base dijo otra cosa.
      setServerKeys((current) => {
        const next = new Set(current)
        if (removing) next.delete(key)
        else next.add(key)
        return next
      })
      setServerCount((count) => count + (removing ? -1 : 1))
      startTransition(async () => {
        const input = { slug, daily: numbers.daily, weekly: numbers.weekly }
        let failure: string | null = null
        if (removing) {
          const result = await removeFromCatalogCart(input)
          if ('error' in result) failure = result.error
        } else {
          const result = await addToCart(input)
          if ('error' in result) failure = result.error
          else if (result.data.outcome !== 'added' && result.data.outcome !== 'already') {
            failure = C.unavailable
          }
        }
        setPendingKey(null)
        if (failure) {
          setServerKeys((current) => {
            const next = new Set(current)
            if (removing) next.add(key)
            else next.delete(key)
            return next
          })
          setServerCount((count) => count + (removing ? 1 : -1))
          toast.error(failure)
        }
      })
    },
    [mode, slug, serverKeys],
  )

  const value = useMemo<CatalogCartState>(
    () => ({
      mode,
      slug,
      has: (key) => keySet.has(key),
      toggle,
      pendingKey,
      count: mode === 'anonymous' ? localKeys.length : serverCount,
    }),
    [mode, slug, keySet, toggle, pendingKey, localKeys.length, serverCount],
  )

  return <CatalogCartContext.Provider value={value}>{children}</CatalogCartContext.Provider>
}

function useCatalogCart(): CatalogCartState {
  const value = useContext(CatalogCartContext)
  if (!value) throw new Error('CatalogCart fuera de su proveedor')
  return value
}

/** El boton de cada boleta: «Agregar al carrito» o «En tu carrito». */
export function CatalogCartToggle({
  daily,
  weekly,
  ticketName,
}: {
  daily: string
  weekly: string | null
  /** Cómo se oye la boleta: «la boleta 1234 / 5678». */
  ticketName: string
}) {
  const cart = useCatalogCart()
  const key = localItemKey({ daily, weekly })
  const inCart = cart.has(key)
  const pending = cart.pendingKey === key

  return (
    <Button
      type="button"
      size="touch"
      variant={inCart ? 'outline' : 'default'}
      aria-pressed={inCart}
      disabled={pending}
      onClick={() => cart.toggle({ daily, weekly })}
      className={cn('mt-1 w-full gap-1.5', inCart && 'border-(--ui-catalog-accent-border)')}
    >
      {inCart ? (
        <CheckIcon className="size-4 text-(--ui-catalog-accent)" aria-hidden />
      ) : (
        <PlusIcon className="size-4" aria-hidden />
      )}
      <span>{pending ? C.adding : inCart ? C.added : C.add}</span>
      <span className="sr-only">{` ${ticketName}`}</span>
    </Button>
  )
}

/** La barra fija con lo que lleva elegido y el camino al carrito. */
export function CatalogCartBar() {
  const cart = useCatalogCart()
  if (cart.count <= 0) return null
  const href =
    cart.mode === 'buyer'
      ? `/comprador/carritos?catalogo=${encodeURIComponent(cart.slug)}`
      : `/catalogo/${cart.slug}/carrito`

  return (
    <div className="border-border-glass bg-background/94 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom,0px)] [box-shadow:var(--ui-shadow-catalog-bar)] backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <p className="flex items-center gap-2 text-sm font-medium" aria-live="polite">
          <ShoppingCartIcon className="text-primary size-5" aria-hidden />
          {C.cartBar(cart.count)}
        </p>
        <Button asChild size="touch">
          <Link href={href}>{C.viewCart}</Link>
        </Button>
      </div>
    </div>
  )
}
