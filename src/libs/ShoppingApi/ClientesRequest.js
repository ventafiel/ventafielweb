'use client'

import { Ecommerce } from '../ApiConfi'

const getSessionToken = () => {
  const stored = sessionStorage.getItem('token') ?? sessionStorage.getItem('Token') ?? ''

  if (!stored) return ''

  return stored.startsWith('"') && stored.endsWith('"') ? stored.slice(1, -1) : stored
}

export const GetClientes = async params => {
  try {
    // Aceptar ambos nombres de parámetro para compatibilidad
    const empresaIdParam = params?.empresaid ?? params?.empresaId ?? params?.empresaid ?? params?.empresaID

    const url = `${Ecommerce}/Ecommerce/Clientes/GetClientes?empresaid=${empresaIdParam}`

    const response = await fetch(url, { method: 'GET' })

    if (!response.ok) {
      const txt = await response.text().catch(() => '')
      
      throw new Error(`Error HTTP: ${response.status} - ${response.statusText}${txt ? `: ${txt}` : ''}`)
    }

    const text = await response.text()

    if (!text) return []

    try {
      return JSON.parse(text)
    } catch (err) {
      return []
    }
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertarCliente = async params => {
  try {
    const data = JSON.stringify({
      empresaId: params.empresaId,
      nombre: params.nombre,
      apellido: params.apellido,
      correo: params.correo,
      contraseña: params.contraseña,
      telefono: params.telefono,
      direccion: params.direccion,
      isEnable: params.isEnable,
      cedula: params.cedula,
      imageUrl: params.imageUrl,
      pais: params.pais,
      estado: params.estados
    })

    const response = await fetch(`${Ecommerce}/Ecommerce/Clientes/InsertarCliente`, {
      method: 'POST',

      headers: {
        
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getSessionToken()}`
      },
      body: data
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const EditarCliente = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Ecommerce/Clientes/EditarCliente`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getSessionToken()}`
      },
      body: JSON.stringify({
        usuarioid: params.usuarioid,
        IdProfile: params.idProfile,
        empresaId: params.empresaId,
        nombre: params.nombre,
        apellido: params.apellido,
        correo: params.correo,
        contraseña: params.contraseña,
        telefono: params.telefono,
        direccion: params.direccion,
        isEnable: params.isEnable,
        cedula: params.cedula,
        imageUrl: params.imageUrl,
        pais: params.pais,
        estado: params.estado
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const EditIsEnable = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Ecommerce/Clientes/EditIsEnable`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getSessionToken()}`
      },
      body: JSON.stringify({
        IdProfile: params.idProfile,
        usuarioid: params.usuarioid,
        empresaId: params.empresaId,
        nombre: params.nombre,
        apellido: params.apellido,
        correo: params.correo,
        contraseña: params.contraseña,
        telefono: params.telefono,
        direccion: params.direccion,
        isEnable: params.isEnable,
        cedula: params.cedula,
        imageUrl: params.imageUrl
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
