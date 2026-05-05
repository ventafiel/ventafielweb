import { Ecommerce } from '../ApiConfi'

export const GetCuponesPlantilla = async ({ empresaId, estado, tipoCupon, search, page, pageSize }) => {
  try {
    //const token = localStorage.getItem('Token')
    const params = new URLSearchParams({ empresaId, page, pageSize })

    if (estado) params.append('estado', estado)
    if (tipoCupon) params.append('tipoCupon', tipoCupon)
    if (search) params.append('search', search)

    const response = await fetch(`${Ecommerce}/cupones/plantilla?${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',

        //Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) throw new Error('Error al obtener cupones')

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateCuponPlantilla = async params => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${Ecommerce}/cupones/plantilla`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })


    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const message = errorData.message || errorData.error || errorData.title || 'Error al crear cupón'

      throw new Error(message)
    }

    return response.json()
  }
  catch (error) {
    throw error
  }
}

export const ReclamarCupon = async ({ empresaId, clienteId, codigoCupon }) => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${Ecommerce}/cupones/reclamar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({ empresaId, clienteId, codigoCupon })
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const message = errorData.message || errorData.error || errorData.title || 'Error al reclamar cupón'

      throw new Error(message)
    }

    return response.json()
  } catch (error) {
    throw error
  }
}
