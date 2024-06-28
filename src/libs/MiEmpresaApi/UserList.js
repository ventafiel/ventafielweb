'use client'

import { ComprobantesApI } from '../ApiConfi'

export const GetUserList = async params => {
    try {
      const response = await fetch(`${ComprobantesApI}/Users/GetUsers?EmpresaID=${params}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new Error(error)
    }
  }

  export const GetRolesList = async params => {
    try {
      const response = await fetch(`${ComprobantesApI}/Roles/GetRoles?EmpresaID=${params}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new Error(error)
    }
  }

  export const GetRol = async params => {
    try {
      const response = await fetch(`${ComprobantesApI}/Roles/GetRol?EmpresaID=${params.empresaId}&RolID=${params.RolId}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new Error(error)
    }
  }
  
