import { FidelizacionAPI } from '../ApiConfi'

export const GetPuntosRedimidos = async params => {
    try {
      const token = localStorage.getItem('Token');
      
      const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetPuntosRedimidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
        },
        body: JSON.stringify(params)
      })
  
      return await response.json()
    } catch (err) {
      throw new Error(err)
    }
  }