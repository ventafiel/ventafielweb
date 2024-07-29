'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetSucursales = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetSucursal?rncReal=${params.rnc}&status=${params.status}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertNewSucursal = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/InsertNewSucursal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        nombre: params.nombre,
        nuevornc: params.nuevornc,
        realrnc: params.realrnc,
        direccion1: params.direccion1,
        direccion2: params.direccion2,
        direccion3: params.direccion3,
        pais: params.pais,
        estado: params.estado,
        ciudad: params.ciudad,
        telefono: params.telefono
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateSucursal = async params => {
  console.log(params)

  try {
    const response = await fetch(`${EmpresaApI}/Empresas/UpdateSucursal`, {
      method: 'put',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sucursalid: params.empresaid,
        direccion1: params.direccion1,
        direccion2: params.direccion2,
        direccion3: params.direccion3,
        pais: params.paisid,
        estado: params.estadoid,
        ciudad: params.ciudadid,
        telefono: params.direccion3
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InactivarSucursal = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/InactivarSucursal=${params}`, {
      method: 'put',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
