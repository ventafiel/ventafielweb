import { TicketsApi, lineacredito } from '../ApiConfi'

export const GetCreditLineRechargeCards = async params => {
  try {
    const respuesta = await fetch(`${TicketsApi}/tickets/GetCreditLineRechargeCards`, {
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

export async function getTarjetasPorClienteID(clienteID) {
  try {
    const response = await fetch(`${lineacredito}/perfilCliente/GetTarjetasPorClienteID?clienteID=${clienteID}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(await response.text())
    }

    return await response.json()
  } catch (error) {
    console.error('Error obteniendo tarjetas:', error)

    return null
  }
}

export const ReporteRecarga = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilProveedor/ReporteRecargas`, {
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
