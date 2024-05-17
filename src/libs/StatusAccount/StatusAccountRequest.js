'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetStatusAccount = async params => {
  try {
    const response = await fetch(
      `${EmpresaApI}/Empresas/GetStatusAccount?clientCode=${params.clientCode}&company=${params.company}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
