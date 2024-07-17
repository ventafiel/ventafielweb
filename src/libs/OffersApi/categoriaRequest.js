'use client'

import { OffertsApi } from '../ApiConfi'

export const GetOffertas = async params => {
  try {
    const response = await fetch(`${OffertsApi}/offert/getcategories?empresaid=${params}`, {
      method: 'GET'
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
    const response = await fetch(`${OffertsApi}/offert/activecategory?ofertaid=${id}&empresaid${empresaId}`, {
      method: 'PUT'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}
