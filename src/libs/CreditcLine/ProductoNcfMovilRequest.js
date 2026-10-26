import { EmpresaApI } from '../ApiConfi'

export const GetProductosNcfMovil = async (rnc) => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${EmpresaApI}/ProductoNcfMovil/GetProductos?rnc=${rnc}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CrearProducto = async criteria => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${EmpresaApI}/ProductoNcfMovil/CrearProducto`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(criteria)
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ActualizarProducto = async criteria => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${EmpresaApI}/ProductoNcfMovil/UpdateProducto`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(criteria)
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const EliminarProducto = async ({ rnc, codigo }) => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(
      `${EmpresaApI}/ProductoNcfMovil/DeleteProductById?rnc=${rnc}&codigo=${codigo}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetSucursalesNCFMovil = async (rnc) => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${EmpresaApI}/ProductoNcfMovil/GetSucursales?rnc=${rnc}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
