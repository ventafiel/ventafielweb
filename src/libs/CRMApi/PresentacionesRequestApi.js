import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'

export const GetPresentationsReport = async (params) => {
  try {
    const token = await getToken()

    const sellerParam = params.sellerId ? `&SalesCode=${params.sellerId}` : ''
    const productId = params.productId ? `&ProductId=${params.productId}` : ''

    const url = `https://apicloud.magycorp.com:48028/api/deals/DealReportByCotizaciones?CompanyId=TB&year=${params.year}&Deteals=Presentaciones&deparmentId=${params.department || 'null'}&currentUserId=${params.currentUserId}&CompanySelected=${params.companySelected}${sellerParam}${productId}`

    // const url = `http://localhost:44308/api/deals/DealReportByCotizaciones?CompanyId=TB&year=${params.year}&Deteals=Presentaciones&deparmentId=${params.department || 'null'}&currentUserId=${params.currentUserId}&CompanySelected=${params.companySelected}${sellerParam}${productId}`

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

    if (Array.isArray(data)) return data

    return data?.data || data?.result || data?.items || []
  } catch (error) {
    throw error
  }
}

export const GetPresentationsDetails = async (params) => {
  try {
    const token = await getToken()

    const url = `https://apicloud.magycorp.com:48028/api/deals/DealReportByCotizacionesDetals?CompanyId=TB&year=${params.year}&Deteals=Presentaciones&month=${params.month}&deparmentId=null&SalesCode=${params.sellerId || 0}&currentUserId=${params.currentUserId || 0}&CompanySelected=TB`

    // const url = `http://localhost:44308/api/deals/DealReportByCotizacionesDetals?CompanyId=TB&year=${params.year}&Deteals=Presentaciones&month=${params.month}&deparmentId=null&SalesCode=${params.sellerId || 0}&currentUserId=${params.currentUserId || 0}&CompanySelected=TB`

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
