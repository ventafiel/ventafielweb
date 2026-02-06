'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllConsumos = async params => {
  try {
    let url = `${ComprobantesApI}/comprobante/GetConsumos?rnc_empresa=${params.rnc.allSelected ? '' : params.rnc.rnc}&mes=${params.mes}&anio=${params.anio}`

    if (params.operario) {
      url += params.operario.allSelected ? `&operario=` : `&operario=${params.operario.operario}`
    }

    if (params.terminal) {
      url += params.terminal.allSelected ? `&terminal=` : `&terminal=${params.terminal.terminal}`
    }

    if (params.producto) {
      url += params.producto.allSelected ? `&producto=` : `&producto=${params.producto.producto}`
    }

    if (params.tipofactura) {
      url += params.tipofactura.tipos.allSelected ? `&tipofactura=` : `&tipofactura=${params.tipofactura.nombre}`
    }

    url += params.nombre_cliente.allSelected ? `&nombre_cliente=` : `&nombre_cliente=${params.nombre_cliente.nombre_cliente}`

    const response = await fetch(url, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetAllConsumosCards = async params => {
  try {
    
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ComprobantesApI}/comprobante/GetConsumosCards?rnc_empresa=${params}`, {
      method: 'GET',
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

export const GetAllFiltrosConsumos = async params => {
  try {
    const token = localStorage.getItem('Token');
    
    const response = await fetch(`${ComprobantesApI}/comprobante/GetFiltrosConsumos?rnc_empresa=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw error
  }
}
