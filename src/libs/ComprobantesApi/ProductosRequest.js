'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllProductos = async (params) => {
  try {

    const response = await fetch(
      `${ComprobantesApI}/comprobante/GetProductos?rnc=${params}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
