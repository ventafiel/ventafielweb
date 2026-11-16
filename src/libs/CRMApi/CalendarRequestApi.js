import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { MagyNetApi } from '@/libs/ApiConfi.js'

export const GetCalendarList = async params => {
  try {
    const token = await getToken()

    const response = await fetch(

      `${MagyNetApi}/Calendar/getAll?year=${params.year}&currentUserId=${params.currentUserId}&CompanySelected=${params.companySelected ?? 'TB'}&sellerId=${params.sellerId}`,

      // `http://localhost:44308/api/Calendar/getAll?year=${params.year}&currentUserId=${params.currentUserId}&CompanySelected=${params.companySelected ?? 'TB'}&sellerId=${params.sellerId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    )

    if (!response.ok) {
      throw new Error('Error fetching calendar list')
    }

    return await response.json()
  } catch (error) {
    throw new Error(error.message)
  }
}

export const GetAllAgendaDetails = async params => {
  try {
    const token = await getToken()

    const response = await fetch(
      `${MagyNetApi}/Calendar/GetAllAgendaDetails?Year=${params.year}&Month=${params.month}&DepartmentId=${params.departmentId}&IdEmployee=${params.idEmployee}&currentUserId=${params.currentUserId}&CompanySelected=${params.companySelected ?? 'TB'}`,
      {
        method: 'GET',
        signal: params.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    )

    if (!response.ok) {
      throw new Error('Error fetching agenda details')
    }

    return await response.json()
  } catch (error) {
    throw new Error(error.message)
  }
}

// A diferencia del reporte mensual, conserva AgendaType, AllDay, IsClose y DealId.
export const GetAgendaByUser = async params => {
  const token = await getToken()
  const query = new URLSearchParams({
    UserId: String(params.userId),
    currentUserId: String(params.currentUserId),
    CompanySelected: params.companySelected ?? 'TB'
  })
  const response = await fetch(`${MagyNetApi}/Calendar/getByuser?${query}`, {
    method: 'GET',
    signal: params.signal,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  })

  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  return response.json()
}
