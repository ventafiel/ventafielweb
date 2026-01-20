'use client'

import { ComprobantesApI } from '../ApiConfi'

export const ActivarNuevaGeneracion = async params => {
  try {
    const token = localStorage.getItem('Token');
    
    const response = await fetch(`${ComprobantesApI}/NcfIds/NuevaGeneracion?rnc=${params}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
