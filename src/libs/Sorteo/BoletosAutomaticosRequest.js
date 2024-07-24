'use client'

import { SorteoApI } from '../ApiConfi'

export const GetBoletosAutomaticos = async params => {
  try {
    const response = await fetch(`${SorteoApI}/sorteos/GetBoletosAutomaticos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        fechaIni: params.fechaIni,
        fechaFin: params.fechaFin,
        identif: params.identif,
        status: params.status,
        usuario: params.usuario,
        terminal: params.terminal
      })
    })

    return response.json()
  } catch (error) {
    console.log(error)
  }
}
