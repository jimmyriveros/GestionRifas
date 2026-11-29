import { redirect } from 'next/navigation'

export const metadata = { title: 'Mis boletas' }

/**
 * «Mis solicitudes» ya no es una sección (D-272): las compras en proceso viven
 * en «Mis boletas». La dirección se conserva —hay enlaces guardados y mensajes
 * ya enviados— y lleva allí; cada compra sigue abriendo en
 * `/comprador/solicitudes/{id}`.
 */
export default function BuyerRequestsRedirect() {
  redirect('/comprador/boletas')
}
