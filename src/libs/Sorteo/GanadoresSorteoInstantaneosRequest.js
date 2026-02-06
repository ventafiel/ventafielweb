'use client'

import { SorteoApI, EmpresaApI } from '../ApiConfi'

export const GetGanadoresInstantaneos = async params => {
  try {
    const token = localStorage.getItem('Token');

    console.log('parametros: ', params)

    const response = await fetch(
      `${SorteoApI}/sorteos/GetGanadoresInstantaneos?rnc=${params.rnc}&fechaIni=${params.fechaInit}&fechaFin=${params.fechaEnd}&operario=${params.operario}&Terminal=${params.Terminal}`,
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
    throw new Error(error)
  }
}

export const GetSucursales = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${EmpresaApI}/Empresas/GetSucursal?rncReal=${params.realRNC}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetOperators = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetUsuariosTermianl?rncEmpresa=${params.realRNC}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetTerminals = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${EmpresaApI}/Empresas/GetTerminales?rncEmpresa=${params.realRNC}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
