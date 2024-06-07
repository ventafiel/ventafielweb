'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllConsumos = async (params) => {
  try {
    console.log(params)
    let url = `${ComprobantesApI}/comprobante/GetConsumos?rnc_empresa=${params.rnc}&fecha_desde=${params.fechaDesde}&fecha_hasta=${params.fechaHasta}`

    if(params.operario)
      url +=`&operario=${params.operario}`
    if(params.terminal)
      url +=`&terminal=${params.terminal}`
    if(params.producto)
      url +=`&producto=${params.producto}`
    if(params.tipofactura)
      url +=`&tipofactura=${params.tipofactura}`
    if(params.nombre_cliente)
      url +=`&nombre_cliente=${params.nombre_cliente}`;
    
    const response = await fetch(url,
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
