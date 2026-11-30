import { Ecommerce } from '@/libs/ApiConfi'

export type PaymentMethod = {
  id: number
  name: string
}

export const getPaymentMethods = async (companyId: number, signal: AbortSignal): Promise<PaymentMethod[]> => {
  const query = new URLSearchParams({ companyId: String(companyId) })
  const response = await fetch(`${Ecommerce}/palapizza/methodPay?${query}`, {
    headers: { Accept: 'application/json' },
    signal
  })

  if (!response.ok) {
    throw new Error(`No se pudieron cargar los métodos de pago (${response.status})`)
  }

  return response.json()
}
