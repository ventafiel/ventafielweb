import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { GetNegotiationbyId } from '@/libs/CRMApi/NegotiationsRequests'
import { MagyNetApi } from '@/libs/ApiConfi.js'

type CreateInteractionParams = {
  dealId: number

  /** Objetivo de la interacción (Subject). */
  subject: string

  /** Conclusión de la interacción (Description). */
  conclusion: string
  type?: 'LLAMADA' | 'VISITA'

  /** 0 = Tennos Business, 1 = Cliente / Contacto. */
  initiatedBy?: number
}

/**
 * Registra una interacción en la negociación, con los mismos datos que envía NewInteractionDialog.
 * Lanza un error si no se puede cargar la negociación o el servidor rechaza la interacción.
 */
export const createDealInteraction = async ({
  dealId,
  subject,
  conclusion,
  type = 'LLAMADA',
  initiatedBy = 0
}: CreateInteractionParams) => {
  const negotiation = await GetNegotiationbyId(dealId)

  if (!negotiation?.contactDocument) throw new Error('No se pudo cargar la negociación para crear la interacción.')

  const token = await getToken()
  const currentDate = new Date().toISOString()

  const response = await fetch(`${MagyNetApi}/interactions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ContactNumber: negotiation.contactDocument,
      ContactCompanyNumber: negotiation.contactDocument,
      Date: currentDate,
      Description: conclusion.replace(/<p>/g, '').replace(/<\/p>/g, ''),
      InitiatedBy: initiatedBy,
      InteractionTemplate: type,
      Subject: subject,
      UserName: 'Ventafiel web',
      Time: currentDate,
      ProductCode: '28',
      UserID: 0,
      CustomerServiceExec_: negotiation.customerServiceExecContact,
      SalesPersonCode: String(negotiation.sellerId ?? ''),
      CompanyId: 'TB',
      DealId: negotiation.dealsId || dealId
    })
  })

  if (!response.ok) throw new Error('No se pudo crear la interacción de la llamada.')
}
