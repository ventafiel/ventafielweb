import { RentaApi } from '../ApiConfi'

// Obtiene todas las rentas/órdenes de un cliente o empresa para mostrarlas en el calendario.
export const GetOrdenes = async empresaId => {
  try {
    const token = localStorage.getItem('Token');
    
    const response = await fetch(`${RentaApi}/ActivoRenta/GetAllByEmpresaId?empresaId=${empresaId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}

// Crea una nueva renta en el backend usando el contrato esperado por ActivoRenta/Create.
export const CreateOrder = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${RentaApi}/ActivoRenta/Create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      const txt = await response.text().catch(() => '')
      
      // Devuelve el detalle HTTP para facilitar depuración cuando el backend rechaza el payload.
      throw new Error(`Error HTTP: ${response.status} - ${response.statusText}${txt ? `: ${txt}` : ''}`)
    }

    // Si el backend responde sin cuerpo, se devuelve un objeto vacío para evitar errores de parseo.
    const text = await response.text()

    if (!text) return {}

    try {
      return JSON.parse(text)
    } catch (err) {
      return {}
    }
  } catch (err) {
    throw new Error(err)
  }
}

// Actualiza una renta existente por id con el mismo contrato usado al crear.
export const UpdateOrder = async (id, params) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${RentaApi}/ActivoRenta/Update?id=${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const text = await response.text()

    return text ? JSON.parse(text) : {}
  } catch (err) {
    console.error('UpdateOrder error:', err)
    throw err
  }
}

// Elimina una renta existente enviando id, empresa y usuario que ejecuta la acción.
export const DeleteActivoRenta = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${RentaApi}/ActivoRenta/DeleteById?id=${params.id}&usuarioid=${params.usuarioid}&empresaid=${params.empresaid}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`

        }
      }
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const text = await response.text()

    return text ? JSON.parse(text) : { success: true }
  } catch (err) {
    console.error('DeleteActivoRenta error:', err)
    throw err
  }
}

// Obtiene los clientes disponibles para asociarlos a una renta.
export const GetClientesRenta = async empresaId => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${RentaApi}/ActivoRenta/GetClients?empresaId=${empresaId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}
