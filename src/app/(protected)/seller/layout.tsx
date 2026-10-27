import {
  AwardIcon,
  BarChart3Icon,
  BoxesIcon,
  HandCoinsIcon,
  LayoutDashboardIcon,
  ShoppingCartIcon,
  TicketIcon,
  UserRoundIcon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { AppShell } from '@/components/layout/AppShell'
import type { NavItem } from '@/components/layout/nav-items'
import { ClientCreatedProvider } from '@/features/whatsapp/components/ClientCreatedProvider'
import { requireRole } from '@/lib/auth/guards'
import { buyerPortalEnabled } from '@/lib/buyer-portal'

// Una sola lista para las tres barras del portal (D-106). En la barra inferior
// del telefono cada opcion dispone de unos 72 px, asi que las cuatro primarias
// llevan `shortLabel` sin el posesivo: el termino del glosario sigue siendo el
// mismo —boleta, cliente, pago—, solo se cae el «Mis» que ahi no cabe.
const NAV_ITEMS: NavItem[] = [
  {
    href: '/seller/dashboard',
    label: 'Panel',
    icon: <LayoutDashboardIcon />,
    primary: true,
  },
  {
    href: '/seller/tickets',
    label: 'Mis boletas',
    shortLabel: 'Boletas',
    icon: <TicketIcon />,
    primary: true,
  },
  // El catalogo interno (D-257): buscar boletas libres de la rifa y apartarlas.
  // No es `primary`: la barra inferior sigue con sus cuatro (D-106); en el
  // telefono se llega desde el menu de usuario y desde «Mis boletas».
  { href: '/seller/inventory', label: 'Inventario común', icon: <BoxesIcon /> },
  // Las solicitudes que llegan desde su catalogo publico (D-263). Solo con el
  // portal del comprador encendido; tampoco es `primary` (D-106).
  { href: '/seller/carritos', label: 'Carritos', icon: <ShoppingCartIcon /> },
  {
    href: '/seller/clients',
    label: 'Mis clientes',
    shortLabel: 'Clientes',
    icon: <UserRoundIcon />,
    primary: true,
  },
  // Siempre visible, tenga equipo o no (BR-E01): que un vendedor descubra que
  // puede armar equipo no puede depender de que ya lo tenga.
  { href: '/seller/team', label: 'Mi equipo', icon: <UsersIcon /> },
  {
    href: '/seller/payments',
    label: 'Mis pagos',
    shortLabel: 'Pagos',
    icon: <WalletIcon />,
    primary: true,
  },
  // No es `primary`: la barra inferior sigue con sus cuatro (D-106). En el
  // teléfono se llega desde el menú de usuario, como a «Mi equipo» (D-208).
  { href: '/seller/prizes', label: 'Premios ganados', icon: <AwardIcon /> },
  // Lo que entrega —al dueño o a su vendedor a cargo— y, si tiene equipo, lo que
  // le entrega cada integrante (D-241). Tampoco es `primary`.
  { href: '/seller/settlement', label: 'Mi cierre de cuentas', icon: <HandCoinsIcon /> },
  { href: '/seller/reports', label: 'Reportes', icon: <BarChart3Icon /> },
]

export default async function SellerLayout({ children }: { children: ReactNode }) {
  const membership = await requireRole(['seller'])

  return (
    <AppShell
      orgName={membership.organizationName}
      role={membership.role}
      profileId={membership.profileId}
      fullName={membership.fullName}
      email={membership.email}
      navItems={
        buyerPortalEnabled()
          ? NAV_ITEMS
          : NAV_ITEMS.filter((item) => item.href !== '/seller/carritos')
      }
    >
      {/*
        El dialogo de exito al crear un cliente vive AQUI y no dentro de la
        pantalla que lo dispara (D-179). Vivia dentro de `AssignTicketDialog`,
        que el propio exito de la venta hacia desaparecer —la boleta deja de
        estar `available`, `canAssign` pasa a `false`— y se cerraba solo. Este
        layout no se desmonta al navegar entre las pantallas del vendedor ni al
        refrescar el arbol de servidor, asi que nada puede apagarlo salvo el
        boton que la persona pulse.
      */}
      <ClientCreatedProvider>{children}</ClientCreatedProvider>
    </AppShell>
  )
}
