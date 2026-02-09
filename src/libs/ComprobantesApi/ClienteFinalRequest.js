'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetAllFinalClients = async params => {
  try {
    const response = await fetch(`${ComprobantesApI}/comprobante/GetClienteFinal?rnc=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const InsertClinteFinal = async params => {
  console.log('paramas: ', params)

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ComprobantesApI}/comprobante/InsertClienteFinal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        rnc: params.rnc,
        nombre: params.nombre,
        identificacion: params.identificacion,
        telefono: params.telefono,
        referencia: params.referencia,
        celular: params.celular,
        correo: params.correo
      })
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const EditClinteFinal = async params => {
  console.log('paramas: ', params)

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ComprobantesApI}/comprobante/EditClienteFinal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        clienteid: params.clienteid,
        empresaid: params.empresaid,
        usuarioid: params.usuarioid,
        rnc: params.rnc,
        nombre: params.nombre,
        identificacion: params.identificacion,
        telefono: params.telefono,
        referencia: params.referencia,
        celular: params.celular,
        correo: params.correo
      })
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
