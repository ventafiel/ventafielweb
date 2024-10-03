'use client'

import { Ecommerce } from '../ApiConfi'

export const GetProducts = async params => {
  console.log(params)

  try {
    console.log({ params })

    const response = await fetch(
      `${Ecommerce}/Products/GetProducts?empresaid=${params.empresaid}&statusId=${params.status}&categoriaId=${params.statusCategoria}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetProductsSizes = async () => {

  try {

    const response = await fetch(
      `${Ecommerce}/Products/Get_Products_Configurations_Sizes`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetProductsColors = async () => {

  try {

    const response = await fetch(
      `${Ecommerce}/Products/Get_Products_Configurations_Colors`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertProducts = async params => {
  try {
    await fetch(`${Ecommerce}/Products/PostProductos`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        categoryId: params.categoryId,
        code: params.code,
        empresaid: params.empresaid,
        nombre: params.nombre,
        descripcion: params.descripcion,
        precio: params.precio,
        itbis: params.itbis,
        quantity: params.quantity,
        sku: params.sku,
        ImagenUrl: params.imagenUrl,
        productoPics: params.productoPics,
        dateCreated: new Date(),
        isEnable: params.isEnable,
        puntos: params.puntos,
        estadoId: params.estadoId,

        productImages: [
          {
            date: new Date(),
            imageUrl: params.imagenUrl,
            empresaid: params.empresaid
          }
        ],
        productConfg: params.productConfg

      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateProductos = async (params) => {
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
        itbis: params.itbis,
        imageUrl: params.imagenUrl,
        dateCreated: new Date(),
        estadoId: params.estadoId,
        purchasePrice: params.purchasePrice

      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const EditIsEnable = async params => {
  try {
    console.log("entre al fetch isEnable: ", params)
    await fetch(`${Ecommerce}/Products/EditIsEnable`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        categoryId: params.categoryId,
        code: params.code,
        empresaid: params.empresaid,
        nombre: params.nombre,
        descripcion: params.descripcion,
        precio: params.precio,
        quantity: params.quantity,
        sku: params.sku,
        imageUrl: params.imagenUrl,
        dateCreated: new Date(),
        estadoId: params.estadoId,
        IsEnable: params.IsEnable
      })
    })
  } catch (error) {
    console.error("error al inhabilitar: ", error)
    throw new Error(error)

  }
}


export const InsertVariants = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Products/InserttVariantsFromProducts`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        config_id: params.config_id,
        product_id: params.product_id,
        eneable: params.eneable,
        color: params.color,
        size: params.size,
        quantity: params.quantity

      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteVariants = async (params) => {
  await fetch(`${Ecommerce}/Products/DeleteVariantsFromProducts?variantsIds=${params}`, {
    method: 'DELETE',

    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      variantsIds: params
    })
  })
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

export const GetProductsCards = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Products/GetProductsCards?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
