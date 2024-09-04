import { CrmApi } from '../ApiConfi'

export const GetVendedoresList = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetVendedoresList?companyId=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
