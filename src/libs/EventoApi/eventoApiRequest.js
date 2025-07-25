'use client'

import { evento } from '../ApiConfi'

export const GetEventos = async params => {
    try {
      const response = await fetch(`${evento}/Soporte/GetEventos?empresaId=${params}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new error(error)
    }
  }



export const CreateReferido = async (params) => {
    try{
        const response = await fetch(`${eventos}/Referimientos/InsertReferido`,{
           method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
            body: JSON.stringify(params)
        })
        
        return response.json()
    }catch(error){
        throw new error(error)
    }
}