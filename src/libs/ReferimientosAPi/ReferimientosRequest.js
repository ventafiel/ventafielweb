'use client'

import { ReferimientosApi } from '../ApiConfi'

export const GetReferimientos = async (params) => {
  try {
    const response = await fetch(
      `${ReferimientosApi}/Referimientos/GetReferimientos?empresaid=${params}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetReferimientosCards = async (params) => {
    try {
      const response = await fetch(
        `${ReferimientosApi}/giftcard/getbalancescard?empresaid=${params}`,
        {
          method: 'GET'
        }
      )
  
      return response.json()
    } catch (error) {
      throw new error(error)
    }
  }
