import { CrmApi } from '../ApiConfi'

export const GetVentasList = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Ventas/GetSalesReportList?year=${params.year}&CompanyId=${params.CompanyId}&CodeProductSales=${params.CodeProductSales}&sellerId=${params.seller == '' ? '0' : params.seller}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetSalesDetailsByMoths = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Ventas/GetSalesDetailsByMoths?sellerCode=${params.sellerCode}&Month=${params.month}&year=${params.year}&CompanyId=${params.CompanyId}&CodeProductSales=${params.CodeProductSales}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
