import { RentaApi } from '../ApiConfi'

export const GetAllActivosByEmpresaId = async empresaId => {
  const token = localStorage.getItem('Token')

  if (!token) {
    throw new Error('Token no encontrado en el almacenamiento local.')
  }

  try {
    if (!empresaId) {
      throw new Error('El parámetro empresaId es requerido.')
    }

    const url = `${RentaApi}/Activo/GetAllActivosByEmpresaId?empresaId=${empresaId}`

    const token = localStorage.getItem('Token')
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
       Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      // Try to get text for better error messages
      const txt = await response.text().catch(() => '')

      throw new Error(`Error HTTP: ${response.status} - ${response.statusText}${txt ? `: ${txt}` : ''}`)
    }

    // Some endpoints may return empty body or non-JSON; handle gracefully
    const text = await response.text()

    if (!text) return []

    try {
      const data = JSON.parse(text)
      
      return data
    } catch (parseErr) {
      // If JSON parsing fails, return empty array to avoid crashes
      return []
    }
  } catch (error) {
    throw error
  }
}

export const PostCreateActivos = async params => {
  const token = localStorage.getItem('Token')

  if (!token) {
    throw new Error('Token no encontrado. Inicia sesión nuevamente.')
  }

  try {
    const url = `${RentaApi}/Activo/CreateActivo`

    const token = localStorage.getItem('Token')

    const respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText || '[Respuesta vacía]'}`)
    }

    return 'ok'
  } catch (error) {
    throw error
  }
}

export const DeleteActivosById = async params => {
 // const { token } = localStorage.getItem('Token')

  try {
    const url = `${RentaApi}/Activo/DeleteActivo?id=${params.id}&empresaid=${params.empresaid}&usuarioid=${params.usuarioid}`

    const token = localStorage.getItem('Token')

    const respuesta = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    return { success: true, message: 'Categoría eliminada correctamente' }
  } catch (error) {
    throw new Error(`Hubo un problema al eliminar la categoría de activo: ${error.message}`)
  }
}

export const PutActivoUpdate = async params => {
  const token = localStorage.getItem('Token')

  if (!token) {
    throw new Error('Token no encontrado. Inicia sesión nuevamente.')
  }

  if (!params.id) {
    throw new Error('El ID del activo es obligatorio para actualizar.')
  }

  const url = `${RentaApi}/Activo/UpdateActivo?id=${params.id}`

  try {
    const token = localStorage.getItem('Token')

    const respuesta = await fetch(url, {
      method: 'PUT',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    if (!respuesta.ok) {
      throw new Error(`Error en la respuesta del servidor: ${(await respuesta.text()) || '[Respuesta vacía]'}`)
    }

    return 'ok'
  } catch (error) {
    throw error
  }
}

export const ActivoCategoriaUpdate = async (Id, empresaId, nombre, description) => {
  //const token = localStorage.getItem('Token')?.token

  try {
    const url = `${RentaApi}/Activo/UpdateActivo?id=${Id}`

    const token = localStorage.getItem('Token')

    const respuesta = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({ empresaId, nombre, description })
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const contentType = respuesta.headers.get('Content-Type')

    if (contentType && contentType.includes('application/json')) {
      const resp = await respuesta.json()

      return resp
    } else {
      return { id: Id, success: true }
    }
  } catch (error) {
    throw new Error(`Hubo un problema al actualizar la categoría de activo: ${error.message}`)
  }
}

export const GetActivoById = async Id => {
  const token = localStorage.getItem('Token')

  if (!token) {
    throw new Error('Token no encontrado en el almacenamiento local.')
  }

  try {
    if (!Id) {
      throw new Error('El parámetro Id es requerido.')
    }

    const url = `${RentaApi}/Activo/GetActivoById?id=${Id}`

    const token = localStorage.getItem('Token')

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status} - ${response.statusText}`)
    }

    const data = await response.json()

    return data
  } catch (error) {
    throw error
  }
}
