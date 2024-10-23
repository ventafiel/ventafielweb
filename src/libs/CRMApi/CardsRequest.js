import { CrmApi } from '../ApiConfi'

export const GetCards = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Cards/CardsGeneralesVentaFiel?vendorCode=${params.vendorCode}&year=${params.year}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
