import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'

export const GetPresentationsReport = async (params) => {
  try {
    const token = await getToken()

    const sellerParam = params.sellerId ? `&SalesCode=${params.sellerId}` : ''
    const url = `https://apicloud.magycorp.com:48028/api/deals/PresentationsReport?year=${params.year}&Deparment=${params.department || ''}&currentUserId=${params.currentUserId}&CompanySelected=${params.companySelected}${sellerParam}`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    return data
  } catch (error) {
    throw error
  }
}

export const GetPresentationsDetails = async (params) => {
  try {
    const token = await getToken()

    const url = `https://apicloud.magycorp.com:48028/api/deals/GetSalesSupervisorDetails?CompanyId=TB&year=${params.year}&Deteals=Presentación&month=${params.month}&deparmentId=0&SalesCode=${params.sellerId || 0}&currentUserId=${params.currentUserId || 0}&CompanySelected=TB`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    return data
  } catch (error) {
    throw error
  }
}
