import { FidelizacionAPI } from '../ApiConfi'

export const GetPuntosRedimidos = async params => {
    try {
      const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetPuntosRedimidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(params)
      })
  
      return await response.json()
    } catch (err) {
      throw new Error(err)
    }
  }