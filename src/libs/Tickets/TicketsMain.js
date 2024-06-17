'use client'

import { TicketsApi } from '../ApiConfi'

export const GetTickets = async (params) => {
  try {
    const response = await fetch(`${TicketsApi}/tickets/GetTickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
    },
      body: JSON.stringify(params)
    })

    return response.json()
  }
  catch (err) {
    throw new Error(err)
  }
}

export const GetTicketsCards = async (params) => {
  try {
    const response = await fetch(`${TicketsApi}/tickets/GetTicketsCard?empresaid=${params}`, {
      method: 'POST'
    })

    return response.json()
  }
  catch (err) {
    throw new Error(err)
  }
}
