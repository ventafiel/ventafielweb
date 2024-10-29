import { CrmApi } from '../ApiConfi'

export const GetComisionesReportList = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Comisiones/GetComisionesReportList?Year=${params.year}&SellerCode=${params.seller == '' ? '0' : params.seller}&AccountNumber=${params.CodeProductSales}`,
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
      `${CrmApi}/CRM/Comisiones/GetDetalleComisionPorMes?sellerid=${params.sellerId}&Year=${params.year}&Month=${params.month}&AccountNumber=${params.CodeProductSales}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
