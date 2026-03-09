import { Ecommerce } from '../ApiConfi'

export const GetCuponesPlantilla = async ({ empresaId, estado, search, page, pageSize }) => {
  try {
    //const token = localStorage.getItem('Token')
    const params = new URLSearchParams({ empresaId, page, pageSize })

    if (estado) params.append('estado', estado)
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

    if (!response.ok) throw new Error('Error al crear cupón')

    return response.json()
  } 
  catch (error) {
    throw new Error(error)
  }
}
