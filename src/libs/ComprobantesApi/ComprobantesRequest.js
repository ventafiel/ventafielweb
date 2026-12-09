'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllComprobantes = async params => {
  const token = localStorage.getItem('Token')

  const query = new URLSearchParams({
    rnc_empresa: params.rnc,
    clienteid: params.clienteId,
    month: params.month,
    year: params.year,
    rows: params.rows,
    page: params.page,
    forma_pago: params.forma_pago,
    nombre_cliente: params.nombre_cliente,
    rnc_cliente: params.rnc_cliente,
    tipoFactura: params.tipofactura,
    producto: params.producto,
    terminal: params.terminal,
    operario: params.operario
  })

  const response = await fetch(`${ComprobantesApI}/comprobante/GetComprobantes?${query}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token.slice(1, -1)}`
    }
  })

  if (!response.ok) throw new Error(`Error al consultar comprobantes (${response.status})`)

  return response.json()
}

/** @returns {Promise<import('@/types/apps/Comprobantes/ComprobantesTypes').FacturaType[]>} */
export const GetComprobantesParaExportar = async params => {
  const rows = 50
  const invoices = []
  let total = 0

  for (let page = 1; page === 1 || invoices.length < total; page++) {
    const result = await GetAllComprobantes({ ...params, rows, page })
    const reportedTotal = Number(result?.total)

    if (page === 1) total = reportedTotal

    if (
      result?.total == null ||
      !Number.isSafeInteger(total) ||
      total < 0 ||
      reportedTotal !== total ||
      !Array.isArray(result.comprobantes) ||
      result.comprobantes.length !== Math.min(rows, total - invoices.length)
    ) {
      throw new Error('No se pudieron cargar todas las páginas de comprobantes.')
    }

    invoices.push(...result.comprobantes)
  }

  return invoices
}

export const GetComprobantesKpis = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${ComprobantesApI}/comprobante/getComprobantesKpis?rnc_empresa=${params.rnc}&month=${params.month}&year=${params.year}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token.slice(1, -1)}` } : {})
        }
      }
    )

    return response.json()
  } catch (error) {
    throw error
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
    const token = localStorage.getItem('Token')

    const response = await fetch(`${ComprobantesApI}/comprobante/GenerateFactura`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        rnc: params.rnc,
        empresaid: params.empresaid ?? null,
        tipoFactura: params.tipoFactura,
        monto: params.monto,
        itbis: params.itbis,
        rnc_cliente: params.rnc_cliente,
        date: params.date ?? null,
        codigoProducto: params.codigoProducto,
        terminal: params.terminal,
        operario: params.operario,
        concepto: params.concepto,
        formapago: params.formapago,
        fechaEmision: params.fechaEmision ?? null,
        tipoMoneda: params.tipoMoneda ?? 'RD',
        tipoCambio: params.tipoCambio ?? null,
        NCFModificado: params.NCFModificado ?? null,
        FechaNCFModificado: params.FechaNCFModificado ?? null,
        CodigoModificacion: params.CodigoModificacion ?? null
      })
    })

    const data = await response.json()

    if (!response.ok) {
      const errorMessage =
        data?.response?.Message || data?.Message || data?.message || data?.error || JSON.stringify(data)

      throw new Error(errorMessage)
    }

    if (data?.response?.Message && (data?.status === false || data?.success === false || data?.error)) {
      const errorMessage = data.response.Message || data.Message || data.message || 'Error al generar factura'
      
      throw new Error(errorMessage)
    }

    return data
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : String(error))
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

export const GetComprobanteEstatus = async ({ rnc, ncf }) => {
  const token = localStorage.getItem('Token')
  const cleanToken = token && token.startsWith('"') && token.endsWith('"') ? token.slice(1, -1) : token

  const query = new URLSearchParams({
    rnc: String(rnc ?? '').trim(),
    ncf: String(ncf ?? '').trim()
  })

  const response = await fetch(`${ComprobantesApI}/comprobante/GetComprobanteEstatus?${query.toString()}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(cleanToken ? { Authorization: `Bearer ${cleanToken}` } : {})
    }
  })

  const data = await response.json().catch(() => null)

  if (response.status !== 200) {
    const errorMessage =
      data?.response?.Message || data?.Message || data?.message || data?.error || `Error HTTP ${response.status}`

    const err = new Error(errorMessage)

    err.status = response.status
    throw err
  }

  return data
}

export const ReenviarComprobante = async ({ rncEmpresa, ncf }) => {
  const token = localStorage.getItem('Token')
  const cleanToken = token && token.startsWith('"') && token.endsWith('"') ? token.slice(1, -1) : token

  const response = await fetch(`${ComprobantesApI}/comprobante/Reenviar`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cleanToken ? { Authorization: `Bearer ${cleanToken}` } : {})
    },
    body: JSON.stringify({
      rncEmpresa: String(rncEmpresa ?? '').trim(),
      ncf: String(ncf ?? '').trim()
    })
  })

  const text = await response.text()
  let data = null

  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }

  if (!response.ok) {
    const errorMessage =
      (typeof data === 'string' && data) ||
      data?.response?.Message ||
      data?.Message ||
      data?.message ||
      data?.error ||
      `Error HTTP ${response.status}`

    const err = new Error(errorMessage)

    err.status = response.status
    throw err
  }

  return data
}
