'use client'

import { ReferimientosApi } from '../ApiConfi'

export const GetMisReferidos = async params => {
    try {
      const response = await fetch(`${ReferimientosApi}/Referimientos/GetReferidos?usuarioId=${params}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new error(error)
    }
  }