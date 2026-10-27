import { LegalDraftPage } from '@/features/buyers/components/LegalDraftPage'
import { BUYER_CONSENT_VERSIONS } from '@/features/buyers/rules'

export const metadata = { title: 'Cómo se usan tus datos' }

/** Borrador para el recorrido local (BR-Y04): no es un texto aprobado. */
export default function BuyerPrivacyPage() {
  return (
    <LegalDraftPage title="Cómo se usan tus datos" version={BUYER_CONSENT_VERSIONS.privacy}>
      <ul className="list-disc space-y-2 ps-5">
        <li>
          Guardamos tus nombres, tu correo y tu celular para que puedas entrar y para contactarte.
        </li>
        <li>
          Cuando envías una solicitud a un vendedor, ese vendedor ve tus nombres, tu correo y tu
          celular tal como estaban ese día. Ningún otro vendedor ve tus solicitudes ni tus compras.
        </li>
        <li>
          Las compras que hiciste antes a un vendedor solo se ven en tu cuenta si él lo propone y tú
          lo aceptas.
        </li>
        <li>
          La autorización para recibir novedades y promociones es aparte y opcional. Puedes
          cambiarla en «Mi cuenta».
        </li>
        <li>
          Para corregir tus datos, cámbialos en «Mi cuenta» o escríbele al vendedor que te atiende.
        </li>
      </ul>
    </LegalDraftPage>
  )
}
