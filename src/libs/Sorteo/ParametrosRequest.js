'use client'

import { SorteoApI } from '../ApiConfi'

export const GetParametrosInfo = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${SorteoApI}/sorteos/GetParametroSorteos?empresaid=${params}`, {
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

export const UpdateParametroSorteos = async params => {
  try {
    const token = localStorage.getItem('Token');

    console.log('Estos son los parametros de updateparmas', params)

    const response = await fetch(`${SorteoApI}/sorteos/UpdateParametroSorteos`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        secuencia_premio_instantaneo: params.secuencia_premio_instantaneo,
        secuencia_premio_actual: params.secuencia_premio_actual,
        fecha_limite_sorteo_instantaneo: params.fecha_limite_sorteo_instantaneo,
        fecha_limite_sorteo_boletos: params.fecha_limite_sorteo_boletos,
        monto_minimo_instantaneo: params.monto_minimo_instantaneo,
        sorteo_mensaje1: params.sorteo_mensaje1,
        sorteo_mensaje2: params.sorteo_mensaje2,
        sorteo_mensaje3: params.sorteo_mensaje3,
        sorteo_mensaje4: params.sorteo_mensaje4,
        sorteo_mensaje5: params.sorteo_mensaje5,
        sorteo_mensaje_perdedor1: params.sorteo_mensaje_perdedor1,
        sorteo_mensaje_perdedor2: params.sorteo_mensaje_perdedor2,
        sorteo_mensaje_perdedor3: params.sorteo_mensaje_perdedor3,
        sorteo_mensaje_perdedor4: params.sorteo_mensaje_perdedor4,
        sorteo_mensaje_perdedor5: params.sorteo_mensaje_perdedor5,
        sorteo_mensaje_ganador1: params.sorteo_mensaje_ganador1,
        sorteo_mensaje_ganador2: params.sorteo_mensaje_ganador2,
        sorteo_mensaje_ganador3: params.sorteo_mensaje_ganador3,
        sorteo_mensaje_ganador4: params.sorteo_mensaje_ganador4,
        sorteo_mensaje_ganador5: params.sorteo_mensaje_ganador5,
        sorteo_imprime_boletos: params.sorteo_imprime_boletos,
        usuarioid: params.usuarioid
      })
    })

    return response.json()
  } catch (error) {
    console.log(error)
  }
}
