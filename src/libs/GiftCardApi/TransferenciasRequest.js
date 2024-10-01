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
