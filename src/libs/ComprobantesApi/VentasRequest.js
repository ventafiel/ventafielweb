'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllConsumos = async (params) => {
  try {

    const response = await fetch(
      `${ComprobantesApI}/comprobante/GetConsumos?rnc_empresa=${params.rnc}&fecha_desde=${params.fechaDesde}&fecha_hasta=${params.fechaHasta}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetAllConsumosCards = async (params) => {
    try {
      const response = await fetch(
        `${ComprobantesApI}/comprobante/GetConsumosCards?rnc_empresa=${params.rnc}`,
        {
          method: 'GET'
        }
      )
  
      return response.json()
    } catch (error) {
      throw new error(error)
    }
  }
