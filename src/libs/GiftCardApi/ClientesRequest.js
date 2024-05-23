'use client'

import { GiftCardApi } from '../ApiConfi'

export const GetAllClients = async (params) => {
  try {
    const response = await fetch(
      `${GiftCardApi}/giftcard/getclients?empresaid=${params}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetAllCardsClients = async (params) => {
    try {
      const response = await fetch(
        `${GiftCardApi}/giftcard/getclientscards?empresaid=${params}`,
        {
          method: 'GET'
        }
      )
  
      return response.json()
    } catch (error) {
      throw new error(error)
    }
  }
