'use client'

import { OffertsApi } from '../ApiConfi'

export const GetOfferta = async params => {
  try {
    const response = await fetch(`${OffertsApi}/offert/getofferts?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const inactivarOfferta = async params => {
  const { id, empresaId, usuarioid } = params

  try {
    const response = await fetch(
      `${OffertsApi}/offert/inactiveoffert?empresaid=${empresaId}&ofertaid=${id}&usuarioid=${usuarioid}`,
      {
        method: 'PUT'
      }
    )

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const activarOfferta = async params => {
  const { id, empresaId, usuarioid } = params

  try {
    const response = await fetch(
      `${OffertsApi}/offert/activeoffert?empresaid=${empresaId}&ofertaid=${id}&usuarioid=${usuarioid}`,
      {
        method: 'PUT'
      }
    )

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const InsertOffert = async params => {
  // const {} = params

  // const param = {}

  try {
    const response = await fetch(`${OffertsApi}/offert/insertOfferts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateOffert = async params => {
  // const {} = params

  // const param = {}

  try {
    const response = await fetch(`${OffertsApi}/offert/updateoffert`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const RemoveOfferta = async params => {
  const { id, empresaId } = params

  try {
    const response = await fetch(`${OffertsApi}/offert/removeoffert?empresaid=${empresaId}&ofertaid=${id}`, {
      method: 'DELETE'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}
