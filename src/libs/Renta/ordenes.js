import { RentaApi } from '../ApiConfi'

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

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}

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
