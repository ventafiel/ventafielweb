import { cardManagerApi } from '../../ApiConfi'

const baseUrl = `${cardManagerApi}/TarjetasOrden`

const authHeaders = () => {
  // const token = localStorage.getItem('Token')

  return {
    'Content-Type': 'application/json',

    // Authorization: `Bearer ${token.slice(1, -1)}`
  }
}

export const listarOrdenesTarjetas = async params => {
  const query = new URLSearchParams()

  if (params?.empresaId != null) query.append('empresaId', String(params.empresaId))
  if (params?.clienteId != null) query.append('clienteId', String(params.clienteId))
  if (params?.incluirEliminados != null) query.append('incluirEliminados', String(params.incluirEliminados))

  const response = await fetch(`${baseUrl}/ordenes?${query.toString()}`, {
    method: 'GET',
    headers: authHeaders()
  })

  if (!response.ok) throw new Error('No se pudieron cargar las órdenes')

  return response.json()
}

export const obtenerOrdenTarjeta = async ordenId => {
  const response = await fetch(`${baseUrl}/orden/${ordenId}`, {
    method: 'GET',
    headers: authHeaders()
  })

  if (!response.ok) throw new Error('Orden no encontrada')

  return response.json()
}

export const crearOrdenTarjetaCompleta = async body => {
  const response = await fetch(`${baseUrl}/orden/completa`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(body)
  })

  if (!response.ok) {
    const text = await response.text()

    throw new Error(text || 'No se pudo crear la orden')
  }

  return response.json()
}

export const actualizarOrdenTarjetaCompleta = async (ordenId, body) => {
  const response = await fetch(`${baseUrl}/orden/${ordenId}/completa`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(body)
  })

  if (!response.ok) {
    const text = await response.text()

    throw new Error(text || 'No se pudo actualizar la orden')
  }

  return response.json()
}

export const actualizarOrdenTarjeta = async (ordenId, body) => {
  const response = await fetch(`${baseUrl}/orden/${ordenId}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(body)
  })

  if (!response.ok) {
    const text = await response.text()

    throw new Error(text || 'No se pudo actualizar la orden')
  }

  return response.text()
}

export const eliminarOrdenTarjeta = async ordenId => {
  const response = await fetch(`${baseUrl}/orden/${ordenId}`, {
    method: 'DELETE',
    headers: authHeaders()
  })

  if (!response.ok) {
    const text = await response.text()

    throw new Error(text || 'No se pudo eliminar la orden')
  }

  return response.text()
}

export const listarEstatusOrdenTarjeta = async () => {
  const response = await fetch(`${baseUrl}/estatus`, {
    method: 'GET',
    headers: authHeaders()
  })

  if (!response.ok) throw new Error('No se pudo cargar el catálogo de estatus')

  return response.json()
}

export const listarTarjetahabientesOrden = async ordenId => {
  const response = await fetch(`${baseUrl}/orden/${ordenId}/tarjetahabientes`, {
    method: 'GET',
    headers: authHeaders()
  })

  if (!response.ok) throw new Error('No se pudieron cargar los tarjetahabientes')

  return response.json()
}

export const agregarTarjetahabientesOrden = async (ordenId, body) => {
  const response = await fetch(`${baseUrl}/orden/${ordenId}/tarjetahabientes`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(body)
  })

  if (!response.ok) {
    const text = await response.text()

    throw new Error(text || 'No se pudieron agregar los tarjetahabientes')
  }

  return response.json()
}
