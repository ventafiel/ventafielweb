import { lineacredito } from '../ApiConfi'

export const GetClientes = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/consumos/GetClientes`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}
