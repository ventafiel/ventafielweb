'use client'

import { ReferimientosApi } from '../ApiConfi'

export const GetMisReferidos = async params => {
    try {
      const token = localStorage.getItem('Token');

      const response = await fetch(`${ReferimientosApi}/Referimientos/GetReferidos?usuarioId=${params}`, {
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



export const CreateReferido = async (params) => {
    try{
      const token = localStorage.getItem('token');

        const response = await fetch(`${ReferimientosApi}/Referimientos/InsertReferido`,{
           method: 'POST',
          headers: {
            'Content-Type': 'application/json',
             Authorization: `Bearer ${token.slice(1, -1)}`
          },
            body: JSON.stringify(params)
        })
        
        return response.json()
    }catch(error){
        throw new error(error)
    }
}