'use client'

import { Ecommerce } from '../ApiConfi'

export const GetClientes = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Ecommerce/Clientes/GetClientes?empresaid=${params.empresaid}`, {
      method: 'GET'
    })

    return response.json()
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
      estado: params.estado
    })

    const response = await fetch(`${Ecommerce}/Ecommerce/Clientes/InsertarCliente`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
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
        'Content-Type': 'application/json'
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
        'Content-Type': 'application/json'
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
