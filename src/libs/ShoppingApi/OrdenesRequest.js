'use client'

import { Ecommerce } from '../ApiConfi'

export const GetOrders = async params => {
  console.log(params)

  try {
    console.log({ params })

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetOrders?empresaid=${params.empresaid}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetSatisfaccion = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetSatisfaccion?empresaid=${params.empresaid}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
