import { renta } from '../ApiConfi'

export const GetOrdenes = async empresaId => {
  try {
    const response = await fetch(`${renta}/ActivoRenta/GetAllByEmpresaId?empresaId=${empresaId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetClientesRenta = async empresaId => {
  try {
    const response = await fetch(`${renta}/ActivoRenta/GetClients?empresaId=${empresaId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}
