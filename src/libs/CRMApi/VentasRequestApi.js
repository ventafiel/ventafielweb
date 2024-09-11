import { CrmApi } from '../ApiConfi'

export const GetVentasList = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Vendedores/GetSalesReportList?year=${params.year}&CompanyId=${params.CompanyId}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
