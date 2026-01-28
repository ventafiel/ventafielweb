import { Ecommerce, AuthApI } from '../ApiConfi'

export const GetDelivery = async params => {
  try {
    const token = localStorage.getItem('Token'); 

    const response = await fetch(`${Ecommerce}/Ecommerce/Delevery/GetDelivery?empresaid=${params}`, {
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

    const response = await fetch(`${Ecommerce}/Ecommerce/Delevery/GetDeliveryDisponible?empresaid=${params}`, {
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

    return respuesta.json()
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
