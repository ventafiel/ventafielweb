import { CrmApi } from '../ApiConfi'

export const GetClientesList = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Clientes/GetClientesList?companyId=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
