'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetEmpresaInfo = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetEmpresaInfo?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}



export const GetUsuariosTerminales = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetUsuariosTermianl?rncEmpresa=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetUsuariosPlataforma = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetUsuariosPlataforma?rncEmpresa=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetTerminales = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetTerminales?rncEmpresa=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetTerminalesCards = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetTerminalesCard?rncEmpresa=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}


