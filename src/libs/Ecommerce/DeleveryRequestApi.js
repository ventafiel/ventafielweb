import { Ecommerce, AuthApI } from '../ApiConfi'

export const GetDelivery = async params => {
  try {
    const token = localStorage.getItem('Token'); 
    const isObjectParams = params && typeof params === 'object'
    const query = new URLSearchParams()
    const empresaid = isObjectParams ? (params.empresaid ?? params.empresaId) : params

    query.append('empresaid', empresaid)

    if (isObjectParams) {
      if (params.incluirAsociadosMarketplace !== undefined) {
        query.append('incluirAsociadosMarketplace', String(params.incluirAsociadosMarketplace))
      }

      if (params.empresaIdMarketplace !== undefined && params.empresaIdMarketplace !== null && params.empresaIdMarketplace !== '') {
        query.append('empresaIdMarketplace', String(params.empresaIdMarketplace))
      }

      if (params.tiendaMarketplaceId !== undefined && params.tiendaMarketplaceId !== null && params.tiendaMarketplaceId !== '') {
        query.append('tiendaMarketplaceId', String(params.tiendaMarketplaceId))
      }
    }

    const response = await fetch(`${Ecommerce}/Ecommerce/Delevery/GetDelivery?${query.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}` 
      },
      
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetDeliveryDisponible = async params => {
  try {
    const token = localStorage.getItem('Token'); 
    const isObjectParams = params && typeof params === 'object'
    const query = new URLSearchParams()
    const empresaid = isObjectParams ? (params.empresaid ?? params.empresaId) : params

    query.append('empresaid', empresaid)

    if (isObjectParams) {
      if (params.incluirAsociadosMarketplace !== undefined) {
        query.append('incluirAsociadosMarketplace', String(params.incluirAsociadosMarketplace))
      }

      if (params.empresaIdMarketplace !== undefined && params.empresaIdMarketplace !== null && params.empresaIdMarketplace !== '') {
        query.append('empresaIdMarketplace', String(params.empresaIdMarketplace))
      }

      if (params.tiendaMarketplaceId !== undefined && params.tiendaMarketplaceId !== null && params.tiendaMarketplaceId !== '') {
        query.append('tiendaMarketplaceId', String(params.tiendaMarketplaceId))
      }
    }

    const response = await fetch(`${Ecommerce}/Ecommerce/Delevery/GetDeliveryDisponible?${query.toString()}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}` 
      },
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateNewDelivery = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${AuthApI}/Fidelizacion/customer/newCustomer`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}` 
      },
      body: JSON.stringify(params)
    })

    const data = await respuesta.json()

    if (!respuesta.ok) {
      throw new Error(data?.message || data?.mensaje || data?.title || String(data))
    }

    return data
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateDelivery = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${Ecommerce}/Ecommerce/Delevery/UpdateDelivery`, {
      method: 'PUT',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}` 
      },

      body: JSON.stringify(params)
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteDelivery = async params => {
  try {
    const token = localStorage.getItem('Token');
    
    const respuesta = await fetch(
      `${Ecommerce}/Ecommerce/Delevery/DeleteDelivery?Id=${params.id}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}` 
        }
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}
