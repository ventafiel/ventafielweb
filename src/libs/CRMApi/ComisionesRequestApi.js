import { CrmApi } from '../ApiConfi'

export const GetComisionesReportList = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Comisiones/GetComisionesReportList?Year=${params.year}&SellerCode=${String(params.seller)}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetDetalleComisionPorMes = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Comisiones/GetDetalleComisionPorMes?sellerid=${params.sellerId}&Year=${params.year}&Month=${params.month}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAllSupervisor = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetAllSupervisor`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
