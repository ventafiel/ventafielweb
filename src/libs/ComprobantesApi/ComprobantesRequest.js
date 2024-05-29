'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllComprobantes = async (params) => {
  try {
    console.log(params)
    const response = await fetch(
      `${ComprobantesApI}/comprobante/GetComprobantes?rnc_empresa=${params.rnc}&month=${params.month}&year=${params.year}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetAllComprobantesCards = async (params) => {
    try {
      const response = await fetch(
        `${ComprobantesApI}/comprobante/GetComprobantesCards?rnc_empresa=${params.rnc}&month=${params.month}&year=${params.year}`,
        {
          method: 'GET'
        }
      )
  
      return response.json()
    } catch (error) {
      throw new error(error)
    }
  }
