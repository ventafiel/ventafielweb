'use client'

import { FidelizacionAPI } from '../ApiConfi'

export const getAllCustomers = async () => {
  try {
    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetClients?EmpresaId=8`, {
      method: 'POST'
    })

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}
