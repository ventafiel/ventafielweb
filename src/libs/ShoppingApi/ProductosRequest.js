'use client'

import { EcommerceApI } from '../ApiConfi'

export const GetProducts = async params => {
  console.log(params)

  try {
    console.log({ params })

    const response = await fetch(`${EcommerceApI}/Products/GetProducts?empresaid=${params.empresaid}`, {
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
      imageUrl: params.avatar,
      productoPics: params.productoPics,
      dateCreated: new Date(),
      isEnable: params.isEnable,
      puntos: params.puntos,
      estadoId: params.status
    })

    console.log(data)

    await fetch(`${EcommerceApI}/Products/PostProductos`, {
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
        imageUrl: params.avatar,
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
    await fetch(`${EcommerceApI}/Products/PutProductos`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        categoryId: params.categoria,
        code: '' + params.code + '',
        empresaid: params.empresaid,
        nombre: params.producto,
        descripcion: params.productoSub,
        precio: params.precio,
        quantity: params.qty,
        sku: params.sku,
        imageUrl: params.avatar,
        dateCreated: new Date(),
        estadoId: params.status
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const EditIsEnable = async params => {
  try {
    await fetch(`${EcommerceApI}/Products/EditIsEnable`, {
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
