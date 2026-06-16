import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'

export const GetCalendarList = async params => {
  try {
    const token = await getToken()

    const response = await fetch(

      `https://apicloud.magycorp.com:48028/api/Calendar/getAll?year=${params.year}&currentUserId=${params.currentUserId}&CompanySelected=${params.companySelected ?? 'TB'}&sellerId=${params.sellerId}`,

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
      `https://apicloud.magycorp.com:48028/api/Calendar/GetAllAgendaDetails?Year=${params.year}&Month=${params.month}&DepartmentId=${params.departmentId}&IdEmployee=${params.idEmployee}&currentUserId=${params.currentUserId}&CompanySelected=${params.companySelected ?? 'TB'}`,
      {
        method: 'GET',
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
