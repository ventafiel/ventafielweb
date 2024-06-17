'use client'

import { SorteoApI } from '../ApiConfi'

export const GetPuntosRedimidos = async params => {
  try {
    console.log({ params })

    const response = await fetch(`${SorteoApI}/sorteos/GetPremiosInstantaneos?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}
