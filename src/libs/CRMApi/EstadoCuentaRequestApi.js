import { CrmApi } from '../ApiConfi'

export const GetEstadoCuenta = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/EstadoCuenta/GetEstadoCuenta?SellerId=${params.sellerId}${params.closed !== 'null' ? `&closed=${params.closed}` : ''}${params.month !== '0' ? `&month=${params.month}` : ''}${params.year !== '0' ? `&year=${params.year}` : ''}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
