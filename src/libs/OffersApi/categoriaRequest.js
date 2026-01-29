'use client'

import { OffertsApi } from '../ApiConfi'

export const GetOffertas = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${OffertsApi}/offert/getcategories?empresaid=${params}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetcategoriesWithOffers = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${OffertsApi}/offert/getcatoriesWithOffers?empresaid=${params}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertCategory = async params => {
  const { nombre, empresaid, descripcion, estado } = params

  const param = {
    nombre,
    empresaid,
    descripcion,
    estado
  }

  try {
    const response = await fetch(`${OffertsApi}/offert/insertcategory`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(param)
    })

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ActiveCategory = async params => {
  const { id, empresaId } = params

  console.log(params)

  try {
    const response = await fetch(`${OffertsApi}/offert/activecategory?ofertaid=${id}&empresaid=${empresaId}`, {
      method: 'PUT'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const InactivarCategory = async params => {
  const { id, empresaId, usuarioid } = params

  console.log(params)

  try {
    const response = await fetch(
      `${OffertsApi}/offert/inactivecategory?ofertaid=${id}&empresaid=${empresaId}&usuarioid=${usuarioid}`,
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

export const UpdateCategory = async params => {
  try {
    const response = await fetch(`${OffertsApi}/offert/updatecategory`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}
