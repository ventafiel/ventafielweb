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
      EmpresaId: params.EmpresaId,
      Nombre: params.Nombre,
      Correo: params.Correo,
      Password: params.Password,
      Tarjetaid: params.Tarjetaid,
      CreateAt: new Date(),
      IsEnable: params.isEnable
    })

    console.log('data', data)

    await fetch(`${Ecommerce}/Ecommerce/Clientes/InsertarCliente`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        EmpresaId: params.EmpresaId,
        nombre: params.nombre,
        correo: params.correo,
        password: params.password,
        tarjetaid: params.tarjetaid,
        CreateAt: new Date(),
        isEnable: params.isEnable
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const EditarCliente = async params => {
  console.log('Estos son los parametros', params)

  try {
    await fetch(`${Ecommerce}/Ecommerce/Clientes/EditarCliente`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        EmpresaId: params.EmpresaId,
        nombre: params.nombre,
        correo: params.correo,
        password: params.password,
        tarjetaid: params.tarjetaid,
        CreateAt: new Date(),
        isEnable: params.isEnable
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const EditIsEnable = async params => {
  try {
    await fetch(`${Ecommerce}/Ecommerce/Clientes/EditIsEnable`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        empresaId: params.empresaId,
        nombre: params.nombre,
        correo: params.correo,
        password: params.password,
        tarjetaid: params.tarjetaid,
        CreateAt: new Date(),
        isEnable: params.isEnable
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}
