'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllProductos = async (params) => {
  try {
    const token = localStorage.getItem('Token');
    
    const response = await fetch(
      `${ComprobantesApI}/comprobante/GetProductos?rnc=${params}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
