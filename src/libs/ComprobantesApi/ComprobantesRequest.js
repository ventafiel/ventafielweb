'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllComprobantes = async params => {
  try {
    const response = await fetch(
      `${ComprobantesApI}/comprobante/GetComprobantes?rnc_empresa=${params.rnc}&clienteid=${params.clienteId}&month=${params.month}&year=${params.year}&rows=${params.rows}&page=${params.page}&forma_pago=${params.forma_pago}&nombre_cliente=${params.nombre_cliente}&rnc_cliente=${params.rnc_cliente}&tipoFactura=${params.tipofactura}&producto=${params.producto}&terminal=${params.terminal}&operario=${params.operario}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetAllComprobantesCards = async params => {
  try {
    const response = await fetch(
      `${ComprobantesApI}/comprobante/GetComprobantesCards?rnc_empresa=${params.rnc}&clienteid=${params.clienteId}&month=${params.month}&year=${params.year}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const FindCredenciales = async params => {
  try {
    const response = await fetch(`${ComprobantesApI}/comprobante/FindCredenciales?rnc=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const PostFactura = async params => {
  try {
    const Response = await fetch(`${ComprobantesApI}/comprobante/GenerateFactura`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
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
    const response = await fetch(`${ComprobantesApI}/comprobante/ActivarElectronico?rnc_empresa=${params}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
