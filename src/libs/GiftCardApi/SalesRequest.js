'use client'

import { GiftCardApi } from '../ApiConfi'

export const GetAllTrans = async params => {
  try {
    const response = await fetch(
      `${GiftCardApi}/giftcard/getventas?empresaid=${params.empresaid}${params.month == '0' ? '' : `&month=${params.month}`}${params.year == '0' ? '' : `&year=${params.year}`}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetAllCardsTrans = async params => {
  try {
    const response = await fetch(`${GiftCardApi}/giftcard/getventascard?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
