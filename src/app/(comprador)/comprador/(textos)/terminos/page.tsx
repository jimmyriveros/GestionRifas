import { LegalDraftPage } from '@/features/buyers/components/LegalDraftPage'
import { BUYER_CONSENT_VERSIONS } from '@/features/buyers/rules'

export const metadata = { title: 'Términos de las compras por catálogo' }

/** Borrador para el recorrido local (BR-Y04): no es un texto aprobado. */
export default function BuyerTermsPage() {
  return (
    <LegalDraftPage
      title="Términos de las compras por catálogo"
      version={BUYER_CONSENT_VERSIONS.terms}
    >
      <ul className="list-disc space-y-2 ps-5">
        <li>
          Con tu cuenta pides boletas a un vendedor desde su catálogo. Pedirlas no es pagarlas.
        </li>
        <li>
          Agregar boletas al carrito no las aparta. Al enviar la solicitud quedan reservadas por un
          tiempo limitado, que se te muestra antes de enviarla, para que el vendedor te confirme.
        </li>
        <li>
          Cada vendedor decide si te asigna las boletas y te confirma cómo pagarle. Los pagos se
          hacen directamente con el vendedor; esta aplicación no recibe dinero.
        </li>
        <li>
          Un abono cuenta cuando el vendedor lo registra después de verificarlo. Enviar un
          comprobante no lo registra.
        </li>
        <li>
          Si una boleta coincide con un resultado de lotería, eso no es un premio confirmado: el
          vendedor te confirmará lo que corresponda según las condiciones de su rifa.
        </li>
      </ul>
    </LegalDraftPage>
  )
}
