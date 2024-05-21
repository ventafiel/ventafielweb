'use client'

import { GiftCardApi } from '../ApiConfi'

export const GetAllCardsBalance = async (params) => {
  try {
    const response = await fetch(
      `${GiftCardApi}/giftcard/Getbalances?empresaid=${params}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetAllCardsBalanceCards = async (params) => {
    try {
      const response = await fetch(
        `${GiftCardApi}/giftcard/getbalancescard?empresaid=${params}`,
        {
          method: 'GET'
        }
      )
  
      return response.json()
    } catch (error) {
      throw new error(error)
    }
  }
