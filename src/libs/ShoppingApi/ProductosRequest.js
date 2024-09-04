'use client'

import { Ecommerce } from '../ApiConfi'

export const GetProducts = async params => {
  console.log(params)

  try {
    console.log({ params })

    const response = await fetch(`${Ecommerce}/Products/GetProducts?empresaid=${params.empresaid}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertProducts = async params => {
  try {
    const data = JSON.stringify({
      categoryId: params.categoria,
      code: params.code,
      empresaid: params.empresaid,
      nombre: params.producto,
      descripcion: params.productoSub,
      precio: params.precio,
      itbis: params.itbis,
      quantity: params.qty,
      sku: params.sku,
      imagenUrl: params.imagenUrl,
      productoPics: params.productoPics,
      dateCreated: new Date(),
      isEnable: params.isEnable,
      puntos: params.puntos,
      estadoId: params.status
    })

    console.log(data)

    await fetch(`${Ecommerce}/Products/PostProductos`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        categoryId: params.categoria,
        code: params.code,
        empresaid: params.empresaid,
        nombre: params.producto,
        descripcion: params.productoSub,
        precio: params.precio,
        itbis: params.itbis,
        quantity: params.qty,
        sku: params.sku,
        imagenUrl: params.imagenUrl,
        productoPics: params.productoPics,
        dateCreated: new Date(),
        isEnable: params.isEnable,
        puntos: params.puntos,
        estadoId: params.status
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateProductos = async params => {
  console.log('Estos son los parametros', params)

  try {
    await fetch(`${Ecommerce}/Products/PutProductos`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        categoryId: params.categoryId,
        code: '' + params.code + '',
        empresaid: params.empresaid,
        nombre: params.nombre,
        descripcion: params.descripcion,
        precio: params.precio,
        quantity: params.quantity,
        sku: params.sku,
        imageUrl: params.imageUrl,
        dateCreated: new Date(),
        estadoId: params.estadoId
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const EditIsEnable = async params => {
  try {
    await fetch(`${Ecommerce}/Products/EditIsEnable`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        categoryId: params.categoria,
        code: params.code,
        empresaid: params.empresaid,
        nombre: params.producto,
        descripcion: params.productoSub,
        precio: params.precio,
        quantity: params.qty,
        sku: params.sku,
        imageUrl: params.avatar,
        dateCreated: new Date(),
        estadoId: params.status,
        IsEnable: params.IsEnable
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const GetStatusOrder = async params => {
  console.log(params)

  try {
    console.log({ params })

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetStatusOrder`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
