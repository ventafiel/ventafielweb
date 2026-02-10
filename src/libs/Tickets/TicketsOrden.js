'use client'

import { TicketsApi } from '../ApiConfi'

export const GetTicketOrden = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetTicketOrden`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetClienteTickets = async params => {
  try {
    const { token } = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetClientes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetTicketOrdenCards = async params => {
  try {
    const { token } = localStorage.getItem('Token');

    const response = await fetch(
      `${TicketsApi}/tickets/GetTicketOrdenCards?empresaid=${params.empresaid}&clienteid=${params.clienteid}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}
