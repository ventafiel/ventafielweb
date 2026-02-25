'use client'

import { Ecommerce, AzulMethodPayAPi } from '../ApiConfi'

export const GetOrders = async params => {
  console.log(params)

  try {
    console.log({ params })

    //const token = localStorage.getItem('token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetOrders?empresaid=${params.empresaid}`, {
      method: 'GET',

     /* headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }*/
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetSatisfaccion = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetSatisfaccion?empresaid=${params.empresaid}`, {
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

export const CountReviews = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/CountReviews?empresaid=${params.empresaid}`, {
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

export const CountReviewsByWeek = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/CountReviewsByWeek?empresaid=${params.empresaid}`, {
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

export const CountReviewsByStars = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/CountReviewsByStars?empresaid=${params.empresaid}`, {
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

export const CountReviewsByStarsFromCurrentWeek = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(
      `${Ecommerce}/Ecommerce/Ordenes/CountReviewsByStarsFromCurrentWeek?empresaid=${params.empresaid}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CountReviewsByDay = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/CountReviewsByDay?empresaid=${params.empresaid}`, {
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

export const CountOrdersByStatus = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${Ecommerce}/Ecommerce/OrdenesByStatus?empresaid=${params.empresaid}`, {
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

export const GetOrdenesDetalles = async params => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetOrdenesDetalles?ordenid=${params}`, {
      method: 'GET',

      // headers: {
      //   Authorization: `Bearer ${token.slice(1, -1)}`
      // }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CountOrdersByClient = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/CountOrdersByClient?empresaid=${params.empresaid}`, {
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

export const UpdateStatusOrden = async params => {
  try {
    const token = localStorage.getItem('token');

    const response  = await fetch(`${Ecommerce}/Ecommerce/Ordenes/UpdateStatusOrder?Empresaid=${params.Empresaid}&StatusId=${params.StatusId}&usuarioID=${params.usuarioID}&Descripcion=${params.Descripcion}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(
        params.orders
      )
    })

    return response.json()

  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateDeliveryOrder = async (params, deliveryid) => {
  try {
    const token = localStorage.getItem('token');

    const response  = await fetch(`${Ecommerce}/Ecommerce/Ordenes/UpdateDeliveryOrder?Empresaid=${params.Empresaid}&deliveryid=${deliveryid}&usuarioId=${params.usuarioID}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(
        params.orders
      )
    })

    return response.json()

  } catch (error) {
    throw new Error(error)
  }
}



export const CaptureHoldAZulPayment = async (params) => {
  try {
    const token = localStorage.getItem('Token');

    console.log( "el token!! "+ token.slice(1, -1))

    const response  = await fetch(`${AzulMethodPayAPi}/datavault/capture-hold`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
    body: JSON.stringify(params)
    })

    return response.json()

  } catch (error) {
    throw new Error(error)
  }
}

export const CancelHoldAZulPayment = async (params) => {
  try {
    const token = localStorage.getItem('Token');

    const response  = await fetch(`${AzulMethodPayAPi}/datavault/cancel-hold`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
    body: JSON.stringify(params)
    })

    return response.json()

  } catch (error) {
    throw new Error(error)
  }
}
