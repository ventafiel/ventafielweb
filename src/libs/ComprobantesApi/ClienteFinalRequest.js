'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllFinalClients = async (params) => {
  try {

    const response = await fetch(
      `${ComprobantesApI}/comprobante/GetClienteFinal?rnc=${params}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
