import { CrmApi } from '../ApiConfi'

export const GetComisionesReportList = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Comisiones/GetComisionesReportList?YEAR=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
