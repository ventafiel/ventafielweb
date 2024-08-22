'use client'

import { ComprobantesApI } from '../ApiConfi'

export const ActivarNuevaGeneracion = async params => {
  try {
    const response = await fetch(`${ComprobantesApI}/NcfIds/NuevaGeneracion?rnc=${params}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
