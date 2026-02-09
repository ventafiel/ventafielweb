'use client'

import { SorteoApI } from '../ApiConfi'

export const GetBoletosAutomaticos = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${SorteoApI}/sorteos/GetBoletosAutomaticos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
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
