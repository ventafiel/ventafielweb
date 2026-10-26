import { Ecommerce } from '../ApiConfi'

export const GetOrdersByClients = async params => {
  try {    
    const respuesta = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetPurchasesByClients`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params)
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}
