'use client'

import { OffertsApi } from '../ApiConfi'

export const GetOfferta = async params => {
  try {
    const response = await fetch(`${OffertsApi}/offert/getcategories?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
