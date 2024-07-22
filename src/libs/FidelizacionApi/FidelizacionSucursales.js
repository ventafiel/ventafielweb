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
      method: 'GET',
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
