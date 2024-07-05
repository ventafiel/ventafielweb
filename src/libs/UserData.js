import { EmpresaApI } from './ApiConfi'

export const GetClienteByEmpresaid = async params => {
  try {
    // const response = await fetch(`${EmpresaApI}/Empresas/GetClienteByEmpresaid?empresaid=${params}`, {
    const response = await fetch(`${EmpresaApI}/Filtros/GetClienteByEmpresaid?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetEmpresasByEmpresaid = async params => {
  try {
    // const response = await fetch(`${EmpresaApI}/Empresas/GetClienteByEmpresaid?empresaid=${params}`, {
    const response = await fetch(`${EmpresaApI}/Filtros/GetEmpresasByEmpresaid?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
