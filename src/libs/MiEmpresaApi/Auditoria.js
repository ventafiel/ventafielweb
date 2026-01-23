'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetAuditoria = async params => {
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch(
      `${EmpresaApI}/Auditoria/GetAudit?submoduloid=${params.submoduloid}&moduloid=${params.moduloid}&usuarioid=${params.usuarioid}&year=${params.year}&month=${params.mes}&evento=${params.evento}&empresaid=${params.empresaid}`,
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
