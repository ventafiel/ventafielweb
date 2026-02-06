import { Ecommerce } from '../ApiConfi'

export const GetOrdersByClients = async params => {
  try {
    const token = localStorage.getItem('token');
    
    const respuesta = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetPurchasesByClients`, {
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
