//import { lineacredito } from '../ApiConfi'
import {TicketsApi} from '../ApiConfi'

export const GetClientes = async params => {
  try {
    const respuesta = await fetch(`${TicketsApi}/tickets/GetClientes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
        
      },
      body: JSON.stringify(params)
    })
    
    return respuesta.json()
  } catch (error) {
    console.log('error detectado')
    throw new Error(error)
  }
}
