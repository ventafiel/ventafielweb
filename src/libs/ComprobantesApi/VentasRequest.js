'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllConsumos = async (params) => {
  try {
    console.log(params)
    const response = await fetch(
      `${ComprobantesApI}/comprobante/GetConsumos?rnc_empresa=${params.rnc}&fecha_desde=${params.fechaDesde}&fecha_hasta=${params.fechaHasta}&operario=${params.operario}&terminal=${params.terminal}&producto=${params.producto}&tipofactura=${params.tipofactura}&nombre_cliente=${params.nombre_cliente}`,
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
        `${ComprobantesApI}/comprobante/GetConsumosCards?rnc_empresa=${params}`,
        {
          method: 'GET'
        }
      )
  
      return response.json()
    } catch (error) {
      throw new error(error)
    }
  }

  export const GetAllFiltrosConsumos = async (params) => {
    try {
      const response = await fetch(
        `${ComprobantesApI}/comprobante/GetFiltrosConsumos?rnc_empresa=${params}`,
        {
          method: 'GET'
        }
      )
  
      return response.json()
    } catch (error) {
      throw new error(error)
    }
  }
