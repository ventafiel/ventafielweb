'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllComprobantes = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${ComprobantesApI}/comprobante/GetComprobantes?rnc_empresa=${params.rnc}&clienteid=${params.clienteId}&month=${params.month}&year=${params.year}&rows=${params.rows}&page=${params.page}&forma_pago=${params.forma_pago}&nombre_cliente=${params.nombre_cliente}&rnc_cliente=${params.rnc_cliente}&tipoFactura=${params.tipofactura}&producto=${params.producto}&terminal=${params.terminal}&operario=${params.operario}`,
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

export const GetAllComprobantesCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${ComprobantesApI}/comprobante/GetComprobantesCards?rnc_empresa=${params.rnc}&clienteid=${params.clienteId}&month=${params.month}&year=${params.year}`,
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
    throw error
  }
}

export const FindCredenciales = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ComprobantesApI}/comprobante/FindCredenciales?rnc=${params}`, {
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

export const PostFactura = async params => {
  try {
    
const token = localStorage.getItem('Token');

    const Response = await fetch(`${ComprobantesApI}/comprobante/GenerateFactura`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        rnc: params.rnc,
        tipoFactura: params.tipoFactura,
        monto: params.monto,
        itbis: params.itbis,
        rnc_cliente: params.rnc_cliente,
        codigoProducto: params.codigoProducto,
        terminal: params.terminal,
        operario: params.operario,
        concepto: params.concepto,
        formapago: params.formapago
      })
    })

    return Response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const ActivarComprobanteElectronico = async params => {
  try {
    const token = localStorage.getItem('Token');  
    
    const response = await fetch(`${ComprobantesApI}/comprobante/ActivarElectronico?rnc_empresa=${params}`, {
      method: 'PUT',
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
