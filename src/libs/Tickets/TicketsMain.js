'use client'

import { TicketsApi } from '../ApiConfi'

export const GetTickets = async params => {
  try {
    const response = await fetch(`${TicketsApi}/tickets/GetTickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetTicketsCards = async params => {
  try {
    const response = await fetch(`${TicketsApi}/tickets/GetTicketsCard?empresaid=${params}`, {
      method: 'POST'
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetDenominaciones = async params => {
  try {
    const response = await fetch(`${TicketsApi}/tickets/GetConfigDenominaciones?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const AddNewDemoninacion = async params => {
  try {
    const response = await fetch(`${TicketsApi}/tickets/AgregarDenominacion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        valor: params.valor
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const EliminarDenominacion = async params => {
  try {
    const response = await fetch(
      `${TicketsApi}/tickets/EliminarDenominacion?empresaid=${params.empresaid}&valor=${params.valor}`,
      {
        method: 'DELETE'
      }
    )

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}
