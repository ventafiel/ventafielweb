'use client'

import { SorteoApI } from '../ApiConfi'

export const GetPremiosInstantaneos = async params => {
  try {
    const token = localStorage.getItem('Token');

    console.log({ params })

    const response = await fetch(`${SorteoApI}/sorteos/GetPremiosInstantaneos?empresaid=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const GetEmpresaAcceso = async params => {
  try {
    const token = localStorage.getItem('Token');

    console.log({ params })

    const response = await fetch(`${SorteoApI}/Empresa/GetEmpresaAcceso?empresaid=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const DeletePremiosInstantaneos = async params => {
  const { empresaid, premioid, usuarioid } = params

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${SorteoApI}/sorteos/DeletePremiosInstantaneos?empresaid=${empresaid}&premioid=${premioid}&usuarioid=${usuarioid}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const InsertPremiosInstantaneos = async params => {
  const { empresaid, premioid, nombre, grupoid, cantidad } = params

  const param = {
    empresaid,
    premioid,
    nombre,
    grupoid,
    cantidad
  }

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${SorteoApI}/sorteos/InsertPremiosInstantaneos`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(param)
    })

    if (!response.ok) {
      const errorData = await response.json()

      if (errorData == 'Este codigo ya existe') {
        return true
      }

      throw new Error(response)
    }

    return await response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const UpdatePremiosInstantaneos = async params => {
  const { empresaid, premioid, nombre, grupoid, cantidad, usuarioid } = params

  const param = {
    empresaid,
    premioid,
    nombre,
    grupoid,
    cantidad,
    usuarioid
  }

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${SorteoApI}/sorteos/UpdatePremiosInstantaneos`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(param)
    })

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}
