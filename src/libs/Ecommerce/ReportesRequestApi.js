import { Ecommerce } from '../ApiConfi'

export const GetCantidadOrdenesSemanaPasada = async params => {
  try {
    
    const response = await fetch(`${Ecommerce}Ecommerce/Reportes/GetCantidadOrdenesSemanaPasada?empresaId=${params}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetCantidadOrdenesPorMes = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}Ecommerce/Reportes/GetCantidadOrdenesPorMes?empresaId=${params}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetTotalTransaccionesAñoPasado = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${Ecommerce}Ecommerce/Reportes/GetTotalTransaccionesAñoPasado?rnc_empresa=${params}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetTotalTransaccionesSemanaPasada = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${Ecommerce}Ecommerce/Reportes/GetTotalTransaccionesSemanaPasada?rnc_empresa=${params}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetTransaccionesPorMes = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}Ecommerce/Reportes/GetTransaccionesPorMes?rnc_empresa=${params}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetUltimasTransacciones = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Reportes/GetUltimasTransacciones?empresaid=${params}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetReportsDataEcommerce = async params => {
  try {
    const token = localStorage.getItem('Token');
    const queryParams = new URLSearchParams()
    const requestParams = typeof params === 'object' && params !== null ? params : { empresaId: params }

    queryParams.set('empresaid', requestParams.empresaId ?? requestParams.empresaid)

    if (requestParams.sucursalId && Number(requestParams.sucursalId) > 0) {
      queryParams.set('sucursalId', requestParams.sucursalId)
    }

    if (requestParams.fechaDesde) {
      queryParams.set('fechaDesde', requestParams.fechaDesde)
    }

    if (requestParams.fechaHasta) {
      queryParams.set('fechaHasta', requestParams.fechaHasta)
    }
    
    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetReportsDataEcommerce?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
