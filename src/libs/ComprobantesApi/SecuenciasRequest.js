'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetSecuencias = async params => {
  try {
    const response = await fetch(`${ComprobantesApI}/comprobante/GetSecuencias?rnc=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetTiposNcf = async params => {
  try {
    const token = localStorage.getItem('Token');
    
    const response = await fetch(`${ComprobantesApI}/comprobante/GetTiposNcf?rnc_empresa=${params}`, {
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

export const CreateSecuencia = async params => {
  try {
    const response = await fetch(`${ComprobantesApI}/comprobante/CreateSecuencia`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        rnc: params.rnc,
        tipo: params.tipo,
        fijo: params.fijo.toString(),
        desde: params.desde,
        hasta: params.hasta,
        secuencia: params.secuencia,
        detener: params.detener,
        createdAt: params.createdAt,
        fechaVence: params.fechaVence,
        estatus: params.estatus,
        nombre: "",
        ncfids: 0
      })
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const UpdateSecuencia = async params => {
  try {
    const response = await fetch(`${ComprobantesApI}/comprobante/UpdateSecuencia`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ncfids: params.ncfids,
        empresaid: params.empresaid,
        usuarioid: params.usuarioid,
        rnc: params.rnc,
        tipo: params.tipo,
        fijo: params.fijo.toString(),
        desde: params.desde,
        hasta: params.hasta,
        secuencia: params.secuencia,
        createdAt: params.createdAt,
        fechaVence: params.fechaVence,
        estatus: params.estatus
      })
    })

    return response.json()
  } catch (error) {
    console.error('Error in UpdateSecuencia:', error)
    throw new Error(error.message || 'Unknown error')
  }
}

export const DeleteSecuencia = async params => {
  try {
    const response = await fetch(
      `${ComprobantesApI}/comprobante/DeleteSecuencia?ncfids=${params.ncfids}&rnc_empresa=${params.rnc}&Tipo=${params.tipo}&empresaid=${params.empresaid}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
