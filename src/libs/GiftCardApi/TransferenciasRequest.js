'use client'

import { GiftCardApi } from '../ApiConfi'

export const GetTransferenciaCard = async params => {
  try {
    const response = await fetch(`${GiftCardApi}/giftcard/GetTransferenciaCard?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetTransferenciaByEmpresa = async params => {
  try {
    const response = await fetch(
      `${GiftCardApi}/giftcard/GetTransferenciaByEmpresa?empresaid=${params.empresaid}${params.month == '0' ? '' : `&month=${params.month}`}${params.year == '0' ? '' : `&year=${params.year}`}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
