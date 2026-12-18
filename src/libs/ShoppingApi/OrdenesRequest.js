'use client'

import { Ecommerce, AzulMethodPayAPi } from '../ApiConfi'

const restriccionesVentaEndpoint = `${Ecommerce}/Ecommerce/RestrincionVenta`

const fetchRestriccionesVenta = async (path, options = {}) => {
  const response = await fetch(`${restriccionesVentaEndpoint}${path}`, options)

  if (!response.ok) {
    let message = 'Error procesando solicitud de restricciones de venta'

    try {
      const text = await response.text()

      if (text) message = text
    } catch (parseError) {
      // Ignorar errores de parseo del mensaje
    }

    throw new Error(message)
  }

  return response.json()
}

export const GetOrders = async params => {
  console.log(params)

  try {
    console.log({ params })

    //const token = localStorage.getItem('token');

    const query = new URLSearchParams()

    query.append('empresaid', params.empresaid)

    if (params.sucursalid !== undefined && params.sucursalid !== null && params.sucursalid !== '') query.append('sucursalid', params.sucursalid)
    if (params.year !== undefined && params.year !== null && params.year !== '') query.append('year', params.year)
    if (params.month !== undefined && params.month !== null && params.month !== '') query.append('month', params.month)
    if (params.day !== undefined && params.day !== null && params.day !== '') query.append('day', params.day)

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetOrders?${query.toString()}`, {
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

export const GetDeliveryResumen = async params => {
  try {
    const query = new URLSearchParams({
      empresaid: params.empresaid,
      pageNumber: params.pageNumber ?? 1,
      pageSize: params.pageSize ?? 10
    })

    if (params.anio) query.append('anio', params.anio)
    if (params.mes) query.append('mes', params.mes)
    if (params.dia) query.append('dia', params.dia)
    if (params.nombre) query.append('nombre', params.nombre)
    if (params.sucursalId && params.sucursalId !== '0') query.append('sucursalId', params.sucursalId)

    const response = await fetch(`${Ecommerce}/Ecommerce/Delevery/GetResumen?${query.toString()}`, {
      method: 'GET'
    })

    if (!response.ok) throw new Error('Error al obtener el resumen de delivery')

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetCajeraResumen = async params => {
  try {
    const token = localStorage.getItem('Token')

    const query = new URLSearchParams({
      EmpresaId: params.empresaId,
      PageNumber: params.pageNumber ?? 1,
      PageSize: params.pageSize ?? 10
    })

    if (params.nombre) query.append('Nombre', params.nombre)
    if (params.anio) query.append('Anio', params.anio)
    if (params.mes) query.append('Mes', params.mes)
    if (params.dia) query.append('Dia', params.dia)
    if (params.sucursalId && params.sucursalId !== '0') query.append('SucursalId', params.sucursalId)

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetCajeraResumen?${query.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) throw new Error('Error al obtener el resumen de cajeras')

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetDeliveryOrders = async params => {
  try {
    const query = new URLSearchParams({
      empresaid: params.empresaid,
      deliveryId: params.deliveryId,
      pageNumber: params.pageNumber ?? 1,
      pageSize: params.pageSize ?? 10
    })

    if (params.anio) query.append('anio', params.anio)
    if (params.mes) query.append('mes', params.mes)
    if (params.dia) query.append('dia', params.dia)
    if (params.sucursalId && params.sucursalId !== '0') query.append('sucursalId', params.sucursalId)

    const response = await fetch(`${Ecommerce}/Ecommerce/Delevery/GetOrders?${query.toString()}`, {
      method: 'GET'
    })

    if (!response.ok) throw new Error('Error al obtener las órdenes del delivery')

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetSatisfaccion = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetSatisfaccion?empresaid=${params.empresaid}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

// Obtiene las reseñas asociadas a la empresa para la pantalla de satisfacción.
export const GetProductReviewsByEmpresa = async params => {
  try {
    const query = new URLSearchParams({
      empresaid: String(params.empresaid)
    })

    const response = await fetch(
      `${Ecommerce}/Ecommerce/Ordenes/GetProductReviewsByEmpresa?${query.toString()}`,
      { method: 'GET' }
    )

    if (!response.ok) {
      throw new Error(`Error al obtener las reseñas. Estado: ${response.status}`)
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CountReviews = async params => {
  try {
    const token = localStorage.getItem('Token');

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
    const token = localStorage.getItem('Token');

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
    const token = localStorage.getItem('Token');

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
    const token = localStorage.getItem('Token');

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
    const token = localStorage.getItem('Token');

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
    const token = localStorage.getItem('Token');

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
    const token = localStorage.getItem('Token');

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

export const GetAllRestrincionesVenta = async params => {
  try {
    return fetchRestriccionesVenta(`/GetAll?empresaId=${params.empresaId}`, {
      method: 'GET'
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const GetRestrincionVentaById = async params => {
  try {
    return fetchRestriccionesVenta(`/GetById?id=${params.id}&empresaId=${params.empresaId}`, {
      method: 'GET'
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const AddRestrincionVenta = async params => {
  try {
    return fetchRestriccionesVenta('/Add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateRestrincionVenta = async params => {
  try {
    return fetchRestriccionesVenta('/Update', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteRestrincionVenta = async params => {
  try {
    return fetchRestriccionesVenta(`/Delete?id=${params.id}&empresaId=${params.empresaId}`, {
      method: 'DELETE'
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const GetRestrincionesVenta = async params => {
  return GetAllRestrincionesVenta(params)
}

export const UpdateRestrincionesVenta = async params => {
  if (params?.id || params?.ID) {
    return UpdateRestrincionVenta(params)
  }

  return AddRestrincionVenta(params)
}

export const SaveRestrincionesVenta = async params => {
  if (params?.id || params?.ID) {
    return UpdateRestrincionVenta(params)
  }

  return AddRestrincionVenta(params)
}

export const UpsertRestrincionesVenta = async params => {
  if (params?.id || params?.ID) {
    return UpdateRestrincionVenta(params)
  }

  return AddRestrincionVenta(params)
}

export const UpdateRestrincionesVentaLegacy = async params => {
  try {
    const response = await fetch(`${restriccionesVentaEndpoint}/Update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

// Orden con sucursal (dirección y coordenadas de retiro) y coordenadas de entrega del cliente.
export const GetOrderWithOrderDetail = async orderId => {
  const response = await fetch(
    `${Ecommerce}/Ecommerce/Ordenes/GetOrderWithOrderDetail?orderId=${encodeURIComponent(orderId)}`,
    { method: 'GET' }
  )

  if (!response.ok) throw new Error((await response.text()) || 'No se pudo cargar el detalle de la orden')

  return response.json()
}

// historial de cambios de estado de la orden, incluyendo fecha, hora y usuario que realizó el cambio.
export const GetOrderStatusHistory = async orderId => {
  const response = await fetch(
    `${Ecommerce}/Ecommerce/Ordenes/GetOrderStatusHistory?orderId=${encodeURIComponent(orderId)}`,
    { method: 'GET' }
  )

  if (!response.ok) throw new Error((await response.text()) || 'No se pudo cargar el historial de la orden')

  return response.json()
}

// Envía una orden a PedidosYa manualmente. Si algo falla, el backend devuelve { success: false, message }.
export const SendOrderToPedidosYaManual = async (empresaId, orderId) => {
  const response = await fetch(
    `${Ecommerce}/Ecommerce/Ordenes/SendOrderToPedidosYaManual?empresaId=${encodeURIComponent(empresaId)}&orderId=${encodeURIComponent(orderId)}`,
    { method: 'POST' }
  )

  const body = await response.json().catch(() => null)

  if (!response.ok || !body?.success) throw new Error(body?.message || 'No se pudo enviar la orden a PedidosYa')

  return body
}

// Envía una orden a Speedy manualmente. Si algo falla, el backend devuelve { success: false, message }.
export const SendOrderToSpeedyManual = async (empresaId, orderId) => {
  const response = await fetch(
    `${Ecommerce}/Ecommerce/Ordenes/SendOrderToSpeedyManual?empresaId=${encodeURIComponent(empresaId)}&orderId=${encodeURIComponent(orderId)}`,
    { method: 'POST' }
  )

  const body = await response.json().catch(() => null)

  if (!response.ok || !body?.success) throw new Error(body?.message || 'No se pudo enviar la orden a Speedy')

  return body
}